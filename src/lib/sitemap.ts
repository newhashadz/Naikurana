import { listPublishedPages, getArticles } from './content';
import { img } from './media';
import { siteUrl } from './env';
import { escapeHtml } from './util';

const PRIORITY: Record<string, number> = { home: 1, product: 0.9, hub: 0.8, benefit: 0.8, info: 0.6, legal: 0.2 };
export async function pageEntries() {
  const base = siteUrl();
  const pages = (await listPublishedPages()).filter((p) => p.template !== 'landing' && !String(p.seo?.robots || '').includes('noindex'));
  return Promise.all(pages.map(async (p) => {
    const refs = [...new Set(p.blocks.flatMap((b: any) => [b.image, ...(b.items || []).map((i: any) => i?.image)]).filter(Boolean))].slice(0, 8) as string[];
    const imgs = (await Promise.all(refs.map((r) => img(r)))).filter(Boolean);
    return { loc: base + (p.slug ? '/' + p.slug : '/'), lastmod: p.updated_at, priority: PRIORITY[p.template] ?? 0.5, images: imgs.map((i) => ({ loc: base + i!.src, title: i!.alt })) };
  }));
}
export async function articleEntries() {
  const base = siteUrl();
  const arts = await getArticles({ limit: 1000 });
  return Promise.all(arts.map(async (a) => { const c = await img(a.cover_media_id || a.cover); return { loc: `${base}/learn/${a.slug}`, lastmod: a.updated_at || a.published_at, priority: 0.6, images: c ? [{ loc: base + c.src, title: a.title }] : [] }; }));
}
export function urlset(entries: { loc: string; lastmod?: string; priority?: number; images?: { loc: string; title?: string }[] }[]) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n` +
    entries.map((e) => `<url><loc>${escapeHtml(e.loc)}</loc>${e.lastmod ? `<lastmod>${new Date(e.lastmod).toISOString()}</lastmod>` : ''}${e.priority != null ? `<priority>${e.priority.toFixed(1)}</priority>` : ''}${(e.images || []).map((i) => `<image:image><image:loc>${escapeHtml(i.loc)}</image:loc>${i.title ? `<image:title>${escapeHtml(i.title)}</image:title>` : ''}</image:image>`).join('')}</url>`).join('\n') + '\n</urlset>';
}
export const xmlHeaders = (tag = 'sitemap') => ({ 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=0, must-revalidate', 'netlify-cdn-cache-control': 'public, durable, s-maxage=3600', 'netlify-cache-tag': `site,${tag}` });
