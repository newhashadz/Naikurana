import type { APIRoute } from 'astro';
import { getArticles } from '../../lib/content';
import { siteUrl } from '../../lib/env';
import { img } from '../../lib/media';
import { escapeHtml } from '../../lib/util';
// Article feed. Each item carries its cover photo (media:content + enclosure), so Pinterest's RSS auto-publish can
// turn every new article into a pin by itself, and feed readers show a picture.
const biggest = (i: { src: string; srcset: string }) => {
  const best = i.srcset.split(',').map((x) => x.trim().split(/\s+/)).filter((x) => x[0]).sort((a, b) => parseInt(b[1] || '0') - parseInt(a[1] || '0'))[0];
  return best?.[0] || i.src;
};
const mime = (u: string) => (/\.png($|\?)/i.test(u) ? 'image/png' : /\.webp($|\?)/i.test(u) ? 'image/webp' : 'image/jpeg');
export const GET: APIRoute = async () => {
  const base = siteUrl(); const arts = await getArticles({ limit: 30 });
  const items = await Promise.all(arts.map(async (a) => {
    const c = await img(a.cover_media_id || a.cover || 'seeds');
    const u = c ? new URL(biggest(c), base).href : '';
    const pic = u ? `<media:content url="${escapeHtml(u)}" medium="image" type="${mime(u)}"/><enclosure url="${escapeHtml(u)}" type="${mime(u)}" length="0"/>` : '';
    return `<item><title>${escapeHtml(a.title)}</title><link>${base}/learn/${a.slug}</link><guid>${base}/learn/${a.slug}</guid><description>${escapeHtml(a.excerpt)}</description>${a.published_at ? `<pubDate>${new Date(a.published_at).toUTCString()}</pubDate>` : ''}<category>${escapeHtml(a.category)}</category>${pic}</item>`;
  }));
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Naikurana articles</title><link>${base}/learn</link><atom:link href="${base}/learn/rss.xml" rel="self" type="application/rss+xml"/><description>Plain-English guides on Naikurana, the velvet bean, from our Kerala farm.</description><language>en-in</language>
${items.join('\n')}
</channel></rss>`;
  return new Response(xml, { headers: { 'content-type': 'application/rss+xml; charset=utf-8', 'cache-control': 'public, max-age=0, must-revalidate', 'netlify-cdn-cache-control': 'public, durable, s-maxage=3600', 'netlify-cache-tag': 'site,articles' } });
};
