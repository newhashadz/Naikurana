import type { APIRoute } from 'astro';
import { getArticles } from '../../lib/content';
import { siteUrl } from '../../lib/env';
import { escapeHtml } from '../../lib/util';
export const GET: APIRoute = async () => {
  const base = siteUrl(); const arts = await getArticles({ limit: 30 });
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Naikurana articles</title><link>${base}/learn</link><description>Plain-English guides on Naikurana, the velvet bean, from our Kerala farm.</description><language>en-in</language>
${arts.map((a) => `<item><title>${escapeHtml(a.title)}</title><link>${base}/learn/${a.slug}</link><guid>${base}/learn/${a.slug}</guid><description>${escapeHtml(a.excerpt)}</description>${a.published_at ? `<pubDate>${new Date(a.published_at).toUTCString()}</pubDate>` : ''}<category>${escapeHtml(a.category)}</category></item>`).join('\n')}
</channel></rss>`;
  return new Response(xml, { headers: { 'content-type': 'application/rss+xml; charset=utf-8', 'cache-control': 'public, max-age=0, must-revalidate', 'netlify-cdn-cache-control': 'public, durable, s-maxage=3600', 'netlify-cache-tag': 'site,articles' } });
};
