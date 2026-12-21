// Scheduled blog writer API (used by the Claude scheduled task that writes articles three times a week).
// It can read the topic queue, save NEW articles and publish its own AI articles: nothing else. Every article goes
// through the same banned-word check as the editor; anything with a banned word is refused (422). Since 21 Dec 2026
// the owner (Ewin) runs the blog fully automatic: clean articles, sensitive ones included, go live at once and the
// owner monitors and archives in admin if needed.
import { createHash, timingSafeEqual } from 'node:crypto';
import { requireDb } from './db';
import { getSettings } from './settings';
import { check, terms } from './compliance';
import { slugify } from './util';
import { CATEGORIES } from './articles';
import { pickCover } from './aiblog';
import { afterPublish } from './publish';
import { rankReport } from './ranksync';

export async function writerAuthorized(req: Request) {
  const st = await getSettings();
  const want = String((st as any).seo_sync?.writer_token_hash || '');
  const got = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (want.length !== 64 || got.length < 32) return false;
  const h = createHash('sha256').update(got).digest('hex');
  return timingSafeEqual(Buffer.from(h), Buffer.from(want));
}

export async function writerContext() {
  const sql = requireDb();
  const st = await getSettings();
  const [topic] = await sql<any[]>`select t.id, t.topic, t.keyword, t.category, t.related_page, k.priority, k.demand, k.target_url, k.compliance
    from ai_blog_topics t left join seo_keywords k on lower(k.keyword) = lower(t.keyword) where t.status = 'queued'
    order by case k.priority when 'P1' then 1 when 'P2' then 2 else 3 end, coalesce(k.demand, 0) desc, t.created_at limit 1`;
  const planned = await sql<any[]>`select keyword, cluster, priority, demand, target_url, compliance, notes from seo_keywords where status = 'planned' order by priority, coalesce(demand,0) desc limit 40`;
  const pages = await sql<any[]>`select '/' || slug path, title, seo->>'keyword' keyword from pages where status = 'published' and template not in ('landing','legal') order by slug`;
  const articles = await sql<any[]>`select '/learn/' || slug path, title, target_keyword keyword, status from articles where status in ('published','in_review') order by created_at desc`;
  const [{ queued }] = await sql<any[]>`select count(*)::int queued from ai_blog_topics where status = 'queued'`;
  const t = await terms();
  return {
    topic: topic || null, queued, planned_keywords: planned, pages, articles, categories: CATEGORIES,
    banned: { never_use: t.filter(([, k]) => k === 'block').map(([w]) => w), general_wellbeing_only: t.filter(([, k]) => k === 'review').map(([w]) => w) },
    product: { dosage: st.dosage, voice: st.ai_blog.voice },
    rankings: await rankReport().catch(() => null),
  };
}

type In = { topic_id?: string; keyword?: string; title?: string; slug?: string; excerpt?: string; category?: string; tags?: string[]; body_md?: string;
  faqs?: { q: string; a: string }[]; sources?: { label: string; url: string }[]; seo_title?: string; seo_description?: string; related_page?: string; new_topics?: { topic: string; keyword: string; category: string; related_page?: string }[] };

export async function writerSave(b: In) {
  const sql = requireDb();
  const s = (v: unknown, n: number) => (typeof v === 'string' ? v.replace(/\u0000/g, '').trim().slice(0, n) : '');
  const out: Record<string, unknown> = {};
  // Optional: top up the topic queue.
  if (Array.isArray(b.new_topics) && b.new_topics.length) {
    let n = 0;
    for (const t of b.new_topics.slice(0, 12)) {
      const topic = s(t.topic, 200), keyword = s(t.keyword, 120);
      if (!topic || !keyword) continue;
      const cat = CATEGORIES.includes(t.category) ? t.category : 'Family';
      const r = await sql`insert into ai_blog_topics (topic, keyword, category, related_page, created_by) select ${topic}, ${keyword}, ${cat}, ${s(t.related_page, 200) || null}, 'Scheduled writer'
        where not exists (select 1 from ai_blog_topics where lower(keyword) = lower(${keyword}))`;
      n += r.count;
    }
    out.topics_added = n;
  }
  if (!b.title && !b.body_md) return out;
  const title = s(b.title, 140), body = s(b.body_md, 60_000), excerpt = s(b.excerpt, 300);
  if (title.length < 20 || body.split(/\s+/).length < 500) throw new Error('Article too short: needs a title and at least 500 words.');
  if (!/^\*\*Quick answer:?\*\*/i.test(body)) throw new Error('body_md must start with **Quick answer:**');
  const faqs = (Array.isArray(b.faqs) ? b.faqs : []).map((f) => ({ q: s(f?.q, 300), a: s(f?.a, 1500) })).filter((f) => f.q && f.a).slice(0, 6);
  const sources = (Array.isArray(b.sources) ? b.sources : []).map((x) => ({ label: s(x?.label, 200), url: s(x?.url, 500) })).filter((x) => /^https:\/\//.test(x.url)).slice(0, 8);
  const comp = await check({ title, body, faqs, excerpt });
  if (comp.blocked.length) return { ...out, ok: false, blocked: comp.blocked.map((x) => x.term), message: 'Remove these words and send again.' };
  let slug = slugify(s(b.slug, 80) || title).slice(0, 80) || 'article';
  const [ex] = await sql`select 1 from articles where slug = ${slug}`;
  if (ex) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
  const keyword = s(b.keyword, 120) || null;
  const [kw] = keyword ? await sql<any[]>`select compliance from seo_keywords where lower(keyword) = lower(${keyword})` : [];
  const sensitive = comp.review.length > 0 || kw?.compliance === 'high';
  const category = CATEGORIES.includes(b.category || '') ? b.category! : 'Family';
  const cover = await pickCover(category);
  const tags = (Array.isArray(b.tags) ? b.tags : []).map((t) => s(t, 40)).filter(Boolean).slice(0, 5);
  const [a] = await sql<{ id: string }[]>`insert into articles (slug, title, excerpt, category, tags, body_md, faqs, sources, related_page, target_keyword, seo, status, origin, requires_legal_review, publish_at, reviewed_by, updated_by, cover_media_id)
    values (${slug}, ${title}, ${excerpt}, ${category}, ${tags}, ${body}, ${sql.json(faqs)}, ${sql.json(sources)}, ${s(b.related_page, 200) || null}, ${keyword},
      ${sql.json({ title: s(b.seo_title, 70), description: s(b.seo_description, 170), keyword })}, 'published', 'ai', ${sensitive}, null,
      'Naikurana editorial (auto)', 'Scheduled writer', ${cover}) returning id`;
  await sql`update articles set published_at = now() where id = ${a.id}`;
  if (b.topic_id && /^[0-9a-f-]{36}$/i.test(b.topic_id)) await sql`update ai_blog_topics set status = 'done', article_id = ${a.id}, done_at = now(), error = null where id = ${b.topic_id}`;
  if (keyword) await sql`update seo_keywords set status = 'written', target_url = ${'/learn/' + slug}, updated_at = now() where lower(keyword) = lower(${keyword})`;
  await afterPublish(['article:' + slug, 'articles'], ['/learn/' + slug, '/learn']);
  return { ...out, ok: true, id: a.id, slug, url: `/learn/${slug}`, status: 'published', published_at: new Date().toISOString(),
    sensitive_words: sensitive ? (comp.review.length ? comp.review : ['sensitive keyword']) : [] };
}

/** POST {"action":"publish_pending"}: publishes every AI article still waiting (in_review or draft) that passes the
 *  banned-word check. Articles a person wrote, and archived ones, are never touched. */
export async function writerPublishPending() {
  const sql = requireDb();
  const rows = await sql<any[]>`select * from articles where origin = 'ai' and status in ('in_review','draft')`;
  const published: string[] = [], held: { url: string; blocked: string[] }[] = [];
  for (const a of rows) {
    const d = a.draft ? { ...a, ...a.draft } : a;
    const comp = await check({ title: d.title, body: d.body_md, faqs: d.faqs, excerpt: d.excerpt });
    if (comp.blocked.length) { held.push({ url: '/learn/' + a.slug, blocked: comp.blocked.map((x) => x.term) }); continue; }
    await sql`update articles set status = 'published', publish_at = null, published_at = coalesce(published_at, now()), updated_at = now(),
      reviewed_by = coalesce(reviewed_by, 'Naikurana editorial (auto)') where id = ${a.id}`;
    published.push(a.slug);
  }
  if (published.length) await afterPublish([...published.map((s) => 'article:' + s), 'articles'], [...published.map((s) => '/learn/' + s), '/learn']);
  return { ok: true, published: published.map((s) => '/learn/' + s), held };
}

/** POST {"action":"refresh_article", slug, body_md?, faqs?, title?, excerpt?, seo_title?, seo_description?}: improves an
 *  article the writer made (origin 'ai') that ranks at 4-20, so it climbs to the top 3. Articles a person wrote are never
 *  touched. Same banned-word check as new articles. */
export async function writerRefresh(b: { slug?: string; title?: string; excerpt?: string; body_md?: string; faqs?: { q: string; a: string }[]; seo_title?: string; seo_description?: string }) {
  const sql = requireDb();
  const s = (v: unknown, n: number) => (typeof v === 'string' ? v.replace(/\u0000/g, '').trim().slice(0, n) : '');
  const [a] = await sql<any[]>`select * from articles where slug = ${s(b.slug, 120)} and origin = 'ai' and status = 'published'`;
  if (!a) throw new Error('Only published articles written by the scheduled writer can be refreshed.');
  const title = s(b.title, 140) || a.title, excerpt = s(b.excerpt, 300) || a.excerpt, body = s(b.body_md, 60_000) || a.body_md;
  if (body.split(/\s+/).length < 500) throw new Error('Article too short: at least 500 words.');
  if (!/^\*\*Quick answer:?\*\*/i.test(body)) throw new Error('body_md must start with **Quick answer:**');
  const faqs = Array.isArray(b.faqs) && b.faqs.length ? b.faqs.map((f) => ({ q: s(f?.q, 300), a: s(f?.a, 1500) })).filter((f) => f.q && f.a).slice(0, 6) : a.faqs;
  const comp = await check({ title, body, faqs, excerpt });
  if (comp.blocked.length) return { ok: false, blocked: comp.blocked.map((x) => x.term), message: 'Remove these words and send again.' };
  const seo = { ...(a.seo || {}), ...(s(b.seo_title, 70) ? { title: s(b.seo_title, 70) } : {}), ...(s(b.seo_description, 170) ? { description: s(b.seo_description, 170) } : {}) };
  await sql`update articles set title = ${title}, excerpt = ${excerpt}, body_md = ${body}, faqs = ${sql.json(faqs)}, seo = ${sql.json(seo)}, updated_at = now(), updated_by = 'Scheduled SEO review' where id = ${a.id}`;
  await afterPublish(['article:' + a.slug, 'articles'], ['/learn/' + a.slug]);
  return { ok: true, url: '/learn/' + a.slug, refreshed_at: new Date().toISOString() };
}
