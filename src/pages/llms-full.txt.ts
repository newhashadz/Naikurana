import type { APIRoute } from 'astro';
import { siteUrl } from '../lib/env';
import { listPublishedPages, getArticles } from '../lib/content';
import { getSettings } from '../lib/settings';
import { mdText } from '../lib/md';
import { scrubBlocks } from '../lib/scrub';
import { flatten } from '../data/compliance.js';
// The full public text of the site in one plain file (llmstxt.org "llms-full.txt"), so AI assistants that answer
// questions about Naikurana can quote accurate facts and link to the right page. Private pages are never included.
export const GET: APIRoute = async () => {
  const base = siteUrl(); const s = await getSettings();
  const pages = (await listPublishedPages()).filter((p) => !['landing'].includes(p.template) && !String(p.seo?.robots || '').includes('noindex'));
  const arts = await getArticles({ limit: 300, lang: 'all' });
  const faq = (blocks: any[]) => blocks.filter((b) => b.type === 'faq').flatMap((b) => b.items || []).filter((x: any) => x.q && x.a && !/\[/.test(x.a)).map((x: any) => `Q: ${x.q}\nA: ${mdText(x.a)}`).join('\n\n');
  const clean = (t: string) => t.replace(/\[[A-Z][A-Z _:,.0-9-]{3,}\]/g, '').replace(/\n{3,}/g, '\n\n').trim();
  const out = [`# ${s.site.brand_full}: full site text\n\n> ${s.site.descriptor} ${s.site.disclaimer}\n\nSource: ${base}. Short version: ${base}/llms.txt`];
  for (const raw of pages) {
    const p = { ...raw, blocks: scrubBlocks((raw.blocks as any[]).filter((b) => !b.hidden)) };
    const body = clean(mdText(flatten((p.blocks as any[]).filter((b) => b.type !== 'faq'))).slice(0, 6000));
    const q = faq(p.blocks as any[]);
    out.push(`---\n\n## ${p.seo?.title || p.slug || 'Home'}\nURL: ${base}${p.slug ? '/' + p.slug : '/'}\n${p.seo?.description ? `Summary: ${p.seo.description}\n` : ''}\n${body}${q ? `\n\n### Questions\n${q}` : ''}`);
  }
  for (const a of arts) {
    const q = (a.faqs || []).map((x) => `Q: ${x.q}\nA: ${mdText(x.a)}`).join('\n\n');
    out.push(`---\n\n## ${a.title}\nURL: ${base}/learn/${a.slug}\nSummary: ${a.excerpt}\n${a.published_at ? `Published: ${new Date(a.published_at).toISOString().slice(0, 10)}\n` : ''}\n${clean(a.body_md)}${q ? `\n\n### Questions\n${q}` : ''}`);
  }
  return new Response(out.join('\n\n') + '\n', { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=0, must-revalidate', 'netlify-cdn-cache-control': 'public, durable, s-maxage=3600', 'netlify-cache-tag': 'site,articles' } });
};
