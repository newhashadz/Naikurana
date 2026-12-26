// Scheduled housekeeping (every 15 minutes via netlify/functions/cron.mts).
import { requireDb } from './db';
import { getSettings } from './settings';
import { check } from './compliance';
import { afterPublish, pagePath, indexNowSync, checkBacklinks } from './publish';
import { kickAiQueue } from './jobs';
import { audit } from './audit';
import { importYoutubeFeed } from './videos';
import { autoCoverForArticles } from './aiblog';
import { rankSync } from './ranksync';
import { warm } from './pagecache';
import { pageEntries, articleEntries } from './sitemap';
import { siteUrl, isProd } from './env';

const SYS = { id: null, label: 'Scheduler' };

export async function runCron() {
  const sql = requireDb();
  const st = await getSettings();
  const out: Record<string, unknown> = {};
  // 1. Scheduled pages
  const pages = await sql<any[]>`select * from pages where publish_at is not null and publish_at <= now() and status <> 'archived'`;
  const pub: string[] = []; const held: string[] = [];
  for (const p of pages) {
    const d = p.draft ? { ...p, ...p.draft } : p;
    const comp = await check({ title: d.title, seo: d.seo, blocks: d.blocks });
    if (comp.blocked.length || (p.requires_legal_review && !p.legal_ok_by)) { held.push(p.slug); await sql`update pages set publish_at = null where id = ${p.id}`; continue; }
    await sql`update pages set title = ${d.title}, seo = ${sql.json(d.seo || {})}, blocks = ${sql.json(d.blocks)}, template = ${d.template}, page_code = ${d.page_code}, draft = null, status = 'published', publish_at = null, published_at = now(), updated_at = now() where id = ${p.id}`;
    await audit(SYS, 'page_publish_scheduled', 'page', p.id, undefined, { slug: p.slug });
    pub.push(p.slug);
  }
  if (pub.length) await afterPublish(pub.map((s) => 'page:' + s), pub.map(pagePath));
  // 2. Scheduled articles
  const arts = await sql<any[]>`select * from articles where publish_at is not null and publish_at <= now() and status <> 'archived'`;
  const apub: string[] = [];
  for (const a of arts) {
    const d = a.draft ? { ...a, ...a.draft } : a;
    const comp = await check({ title: d.title, body: d.body_md, faqs: d.faqs, excerpt: d.excerpt });
    if (comp.blocked.length) { held.push('learn/' + a.slug); await sql`update articles set publish_at = null where id = ${a.id}`; continue; }
    await sql`update articles set title = ${d.title}, excerpt = ${d.excerpt}, body_md = ${d.body_md}, faqs = ${sql.json(d.faqs || [])}, sources = ${sql.json(d.sources || [])}, seo = ${sql.json(d.seo || {})},
      cover_media_id = ${d.cover_media_id || null}, reviewed_by = ${d.reviewed_by || null}, draft = null, status = 'published', publish_at = null, published_at = coalesce(published_at, now()), updated_at = now() where id = ${a.id}`;
    await audit(SYS, 'article_publish_scheduled', 'article', a.id, undefined, { slug: a.slug });
    apub.push(a.slug);
  }
  if (apub.length) await afterPublish([...apub.map((s) => 'article:' + s), 'articles'], [...apub.map((s) => '/learn/' + s), '/learn']);
  out.published = [...pub, ...apub.map((s) => 'learn/' + s)]; out.held = held;
  // 3. Housekeeping
  await sql`delete from staff_sessions where expires_at < now()`;
  await sql`delete from rate_limits where window_start < now() - interval '1 day'`;
  await sql`delete from events where at < now() - make_interval(days => ${Number(st.analytics.retention_days) || 395})`;
  const c = await sql`update consultations set status = 'payment_failed', updated_at = now() where status = 'pending_payment' and created_at < now() - interval '30 minutes'`;
  const o = await sql`update orders set status = 'payment_failed', updated_at = now() where status = 'pending_payment' and created_at < now() - interval '48 hours'`;
  out.expired = { consultations: c.count, orders: o.count };
  // 4. New YouTube uploads → Admin → Videos (at most every 6 hours)
  try { out.videos = await importYoutubeFeed(); } catch (e) { out.videos = (e as Error).message; }
  // 5. Articles without a cover photo get one from the media library (better for Google Discover and sharing)
  try { out.covers = await autoCoverForArticles(); } catch (e) { out.covers = (e as Error).message; }
  // 6. Tell Bing / ChatGPT search (IndexNow) about every changed URL, once a day
  try { out.indexnow = await indexNowSync(); } catch (e) { out.indexnow = (e as Error).message; }
  // Daily rankings from Google Search Console and Bing (when connected in Admin → SEO)
  try { out.ranks = await rankSync(); } catch (e) { out.ranks = (e as Error).message; }
  try { out.backlinks = await checkBacklinks(); } catch (e) { out.backlinks = (e as Error).message; }
  // 7. AI writer (respects the weekly limit)
  if (st.ai_blog.enabled) { try { await kickAiQueue({ max: 1 }); out.ai = 'started'; } catch (e) { out.ai = (e as Error).message; } }
  // 8. Keep every public page ready in memory, so Google and first visitors get a fast answer (does not hold up the job)
  if (isProd()) void (async () => { const base = siteUrl(); await warm([...await pageEntries(), ...await articleEntries()].map((e) => e.loc.replace(base, '') || '/')); })().catch(() => {});
  return out;
}
