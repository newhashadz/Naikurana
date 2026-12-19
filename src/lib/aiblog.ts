// AI blog writer (Doc 50 §5.4). Claude drafts articles from a topic queue; a human always reviews before anything
// is published (or, if "auto publish" is switched on, a clean draft is scheduled 48 hours ahead so an editor can stop it).
// Needs ANTHROPIC_API_KEY. Model: Claude Opus 5.5 with server-side refusal fallbacks enabled.
import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import * as z from 'zod/v4';
import { env } from './env';
import { requireDb } from './db';
import { getSettings } from './settings';
import { check, terms } from './compliance';
import { slugify } from './util';
import { CATEGORIES } from './articles';

export const aiConfigured = () => !!env('ANTHROPIC_API_KEY');

const ArticleOut = z.object({
  title: z.string().describe('Plain, specific title, 45-65 characters, includes the main keyword naturally'),
  excerpt: z.string().describe('One or two sentences, under 160 characters'),
  seo_title: z.string().describe('Under 60 characters'),
  seo_description: z.string().describe('Under 155 characters'),
  quick_answer: z.string().describe('A 40-60 word direct answer to the main question, for the top of the article'),
  body_md: z.string().describe('The article body in Markdown. Use ## and ### headings, short paragraphs, lists. No H1. Include 2-4 internal links from the list given, as [text](/path).'),
  faqs: z.array(z.object({ q: z.string(), a: z.string() })).describe('3 to 5 questions people really search for, answered in 2-4 sentences each'),
  tags: z.array(z.string()).describe('2 to 5 short tags'),
  sources: z.array(z.object({ label: z.string(), url: z.string() })).describe('Only real, well-known sources you are confident exist (PubMed, NIH, FSSAI, ICMR). Empty list if unsure.'),
  share_kit: z.object({
    whatsapp: z.string().describe('A friendly 2-3 line WhatsApp message in English sharing the article, ending with {link}'),
    whatsapp_ml: z.string().describe('The same WhatsApp message in simple Malayalam script, ending with {link}'),
    instagram: z.string().describe('An Instagram caption: hook line, 3-4 short lines, "Link in bio", then 5-8 relevant hashtags'),
    facebook: z.string().describe('A Facebook post of 3-5 short lines ending with {link}'),
    youtube_short: z.string().describe('A 30-45 second YouTube Shorts / Reels script: hook (first 3 seconds), 3 beats, closing line. Spoken English, simple words.'),
  }).describe('Ready-to-post social copy that follows the same wording rules as the article'),
});
type ArticleOut = z.infer<typeof ArticleOut>;

const TopicsOut = z.object({ topics: z.array(z.object({ topic: z.string(), keyword: z.string(), category: z.string(), related_page: z.string() })) });

function client() {
  const key = env('ANTHROPIC_API_KEY');
  if (!key) throw new Error('ANTHROPIC_API_KEY is not set. Add it in Netlify → Site configuration → Environment variables.');
  return new Anthropic({ apiKey: key, maxRetries: 2, timeout: 9 * 60_000 });
}

async function rules() {
  const st = await getSettings();
  const t = await terms();
  const never = t.filter(([, k]) => k === 'block').map(([w]) => w);
  const careful = t.filter(([, k]) => k === 'review').map(([w]) => w);
  return `ABOUT THE PRODUCT
Naikurana is an herbal food supplement (FSSAI licensed) made from Mucuna pruriens (kapikachu / naikurana) seed grown on the family's own farm in Kerala, India. It is a food supplement, never a medicine.
How to take it: ${st.dosage.sub} Morning: ${st.dosage.morning} Night: ${st.dosage.night} Not for: ${st.dosage.not_for} Children: ${st.dosage.children}

STRICT WORDING RULES (Indian food-supplement law; breaking these is not allowed)
- Never claim it treats, cures, prevents or heals any disease or condition. Use "supports", "helps", "traditionally used", "may help as part of a healthy routine".
- Never use these words or phrases at all: ${never.join(', ')}.
- Be careful with these topics; mention them only as general wellbeing, never as a claim about a condition: ${careful.join(', ')}.
- Do not invent studies, numbers, doctors, customers or testimonials. If you cite research, describe it cautiously ("a small study suggested") and only cite sources you are sure exist.
- Always advise people who take prescribed medicines, have a health condition, or are pregnant or breastfeeding to speak with their doctor first.
- No comparisons that attack other brands. No before/after promises. No timelines promised as results.

VOICE
${st.ai_blog.voice}`;
}

async function linkList() {
  const sql = requireDb();
  const rows = await sql<{ slug: string; title: string }[]>`select slug, title from pages where status = 'published' and template <> 'landing' and slug not like 'policies/%' order by slug`;
  return rows.map((r) => `- /${r.slug} : ${r.title}`).join('\n');
}

export async function generateArticle(topic: { topic: string; keyword?: string | null; category?: string; related_page?: string | null }) {
  const st = await getSettings();
  const model = st.ai_blog.model || 'claude-opus-5-5';
  const words = Number(st.ai_blog.words) || 1100;
  const system = `You write articles for naikurana.com, read mostly by Indian adults aged 40 and over and their families.\n\n${await rules()}\n\nINTERNAL PAGES YOU MAY LINK TO\n${await linkList()}\n- /shop/naikurana : the product page`;
  const user = `Write one article.\nTopic: ${topic.topic}\nMain keyword: ${topic.keyword || topic.topic}\nCategory: ${topic.category || 'Family'}\nMost relevant page to link to: ${topic.related_page || '/shop/naikurana'}\nLength: about ${words} words in the body.
Structure (built for Google, Google AI Overviews, ChatGPT, Gemini and Perplexity answers):
1. The quick answer: 40-60 words that answer the main question directly, naming Naikurana (Mucuna pruriens, velvet bean, kapikachu) where it fits.
2. A short "Key facts" table (2 columns) with plain facts only.
3. 3-5 sections whose ## headings are the real questions people ask, each opening with a one-sentence answer, then detail.
4. Practical tips as a numbered or bulleted list.
5. A short "What we don't claim" note (one or two sentences).
6. A gentle "Where Naikurana fits" paragraph linking to /shop/naikurana, and a link to /consult for a private doctor call.
7. A one-line note to speak with a doctor if they take prescribed tablets, have a health condition, or are pregnant or breastfeeding.
Mention Kerala or Malayalam context where it is natural. Write the main keyword in the first 100 words and in one ## heading. Use the exact page paths given for internal links.`;
  const req = {
    model, max_tokens: 16000,
    thinking: { type: 'adaptive' as const },
    output_config: { effort: 'high' as const, format: betaZodOutputFormat(ArticleOut) },
    betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const,
    system, messages: [{ role: 'user' as const, content: user }],
  };
  const c = client();
  const msg = await c.beta.messages.parse(req as never) as any;
  if (msg.stop_reason === 'refusal') throw new Error('The AI declined this topic. Try rewording it.');
  if (msg.stop_reason === 'max_tokens') throw new Error('The draft was cut off. Lower the word count in AI settings.');
  let out = msg.parsed_output as ArticleOut | null;
  if (!out) throw new Error('The AI reply could not be read.');
  // One repair pass if any banned word slipped in.
  let comp = await check(out);
  if (comp.blocked.length) {
    const fix = await c.beta.messages.parse({ ...req, messages: [...req.messages, { role: 'assistant', content: JSON.stringify(out) }, { role: 'user', content: `Rewrite the article to remove these words completely, keeping everything else: ${comp.blocked.map((b) => b.term).join(', ')}. Return the full article again.` }] } as never) as any;
    if (fix.stop_reason !== 'refusal' && fix.parsed_output) { out = fix.parsed_output as ArticleOut; comp = await check(out); }
  }
  return { out, comp, model: msg.model as string, usage: msg.usage };
}

/** Saves a generated article as an AI draft. Returns the new article id. */
export async function saveDraft(t: { id?: string; topic: string; keyword?: string | null; category?: string; related_page?: string | null }, by = 'AI writer') {
  const sql = requireDb();
  const st = await getSettings();
  const { out, comp } = await generateArticle(t);
  let slug = slugify(out.title).slice(0, 80) || 'article';
  const [ex] = await sql`select 1 from articles where slug = ${slug}`;
  if (ex) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
  const body = `**Quick answer:** ${out.quick_answer}\n\n${out.body_md}`;
  const clean = !comp.blocked.length;
  const autoAt = st.ai_blog.auto_publish && clean && !comp.review.length ? new Date(Date.now() + 48 * 3600_000) : null;
  const category = CATEGORIES.includes(t.category || '') ? t.category! : 'Family';
  const cover = await pickCover(category);
  const [a] = await sql<{ id: string }[]>`insert into articles (slug, title, excerpt, category, tags, body_md, faqs, sources, related_page, target_keyword, seo, status, origin, requires_legal_review, publish_at, reviewed_by, updated_by, cover_media_id, share_kit)
    values (${slug}, ${out.title.slice(0, 140)}, ${out.excerpt.slice(0, 300)}, ${category}, ${out.tags.slice(0, 5)}, ${body},
      ${sql.json(out.faqs.slice(0, 6))}, ${sql.json(out.sources.filter((x) => /^https:\/\//.test(x.url)).slice(0, 8))}, ${t.related_page || null}, ${t.keyword || null},
      ${sql.json({ title: out.seo_title.slice(0, 70), description: out.seo_description.slice(0, 170) })}, 'in_review', 'ai', ${comp.review.length > 0}, ${autoAt}, ${autoAt ? 'Naikurana editorial (auto, 48h hold)' : null}, ${by}, ${cover}, ${sql.json(out.share_kit || {})}) returning id`;
  if (t.keyword) await sql`update seo_keywords set status = 'written', target_url = ${'/learn/' + slug}, updated_at = now()
    where lower(keyword) = lower(${t.keyword}) and (target_url is null or target_url like '/learn/%')`.catch(() => {});
  return { id: a.id, blocked: comp.blocked.map((b) => b.term), review: comp.review, scheduled: autoAt };
}

/** Works through the topic queue (cron). Respects the weekly limit unless `force`. */
export async function runQueue({ force = false, max = 1 } = {}) {
  const sql = requireDb();
  const st = await getSettings();
  if (!force && !st.ai_blog.enabled) return { skipped: 'disabled' };
  if (!aiConfigured()) return { skipped: 'no api key' };
  if (!force) {
    const [{ n }] = await sql<any[]>`select count(*)::int n from articles where origin = 'ai' and created_at > now() - interval '7 days'`;
    if (n >= (Number(st.ai_blog.per_week) || 0)) return { skipped: 'weekly limit reached' };
  }
  // Release topics stuck in "generating" for more than 20 minutes.
  await sql`update ai_blog_topics set status = 'queued' where status = 'generating' and created_at < now() - interval '20 minutes' and done_at is null and error is null`;
  const results: Record<string, unknown>[] = [];
  for (let i = 0; i < max; i++) {
    const [t] = await sql<any[]>`update ai_blog_topics set status = 'generating' where id = (select id from ai_blog_topics where status = 'queued' order by created_at limit 1 for update skip locked) returning *`;
    if (!t) break;
    try {
      const r = await saveDraft(t);
      await sql`update ai_blog_topics set status = 'done', article_id = ${r.id}, done_at = now(), error = null where id = ${t.id}`;
      results.push({ topic: t.topic, ...r });
    } catch (e) {
      await sql`update ai_blog_topics set status = 'failed', error = ${(e as Error).message.slice(0, 500)}, done_at = now() where id = ${t.id}`;
      results.push({ topic: t.topic, error: (e as Error).message });
    }
  }
  return { results };
}

/** Asks Claude for new topic ideas around the site's keywords, skipping what is already covered. */
export async function suggestTopics(n = 8) {
  const sql = requireDb();
  const existing = await sql<{ title: string }[]>`select title from articles union all select topic as title from ai_blog_topics where status in ('queued','generating','done')`;
  const st = await getSettings();
  const msg = await client().beta.messages.parse({
    model: st.ai_blog.model || 'claude-opus-5-5', max_tokens: 4000,
    thinking: { type: 'adaptive' }, output_config: { effort: 'medium', format: betaZodOutputFormat(TopicsOut) },
    betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default',
    system: `You plan blog content for naikurana.com (an herbal food supplement made from Mucuna pruriens / kapikachu grown in Kerala; readers are Indian adults 40+ and families).\n${await rules()}\n\nPages that articles can support:\n${await linkList()}`,
    messages: [{ role: 'user', content: `Suggest ${n} new article topics that real people in India search for (English, some Kerala and Malayalam context welcome), each aimed at one search keyword with realistic demand, and each supporting one of the pages listed. Categories must be one of: ${CATEGORIES.join(', ')}. Avoid anything already covered:\n${existing.map((e) => '- ' + e.title).join('\n')}` }],
  } as never) as any;
  if (msg.stop_reason === 'refusal' || !msg.parsed_output) throw new Error('No suggestions this time. Try again.');
  return (msg.parsed_output as z.infer<typeof TopicsOut>).topics.slice(0, n);
}

// ───── Cover photos ─────
// Each category maps to fitting photos in the media library; the least-used one is picked so covers vary.
const COVER_BY_CATEGORY: Record<string, string[]> = {
  Men: ['b-men', 'b-gym', 'grower', 'b-testo'], Women: ['b-women', 'family', 'b-family'], Family: ['b-family', 'family', 'cta', 'founders'],
  Fitness: ['b-gym', 'b-men', 'pods'], Science: ['seeds', 'pods-closeup', 'seeds-processing', 'pods'], Farm: ['farm', 'vines-farm-rows', 'hand-harvest', 'farm-in-bloom', 'canopy', 'rows'],
  Recipes: ['cta', 'family', 'seeds'],
};
export async function pickCover(category: string): Promise<string | null> {
  const sql = requireDb();
  const names = COVER_BY_CATEGORY[category] || COVER_BY_CATEGORY.Family;
  const [m] = await sql<{ id: string }[]>`select m.id from media m where m.filename in ${sql(names)} and m.mime like 'image/%'
    order by (select count(*) from articles a where a.cover_media_id = m.id), array_position(${names}::text[], m.filename) limit 1`.catch(() => []);
  return m?.id || null;
}
/** Gives every article that has no cover photo a fitting one (runs in the 15-minute cron). */
export async function autoCoverForArticles() {
  const sql = requireDb();
  const rows = await sql<{ id: string; category: string }[]>`select id, category from articles where cover_media_id is null and status <> 'archived' limit 20`;
  let n = 0;
  for (const r of rows) { const c = await pickCover(r.category); if (c) { await sql`update articles set cover_media_id = ${c} where id = ${r.id}`; n++; } }
  return { covered: n };
}
