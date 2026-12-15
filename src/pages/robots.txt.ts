import type { APIRoute } from 'astro';
import { siteUrl, isProd, env } from '../lib/env';
// Non-production deploys (Netlify deploy previews, branch deploys) are never indexed.
export const GET: APIRoute = () => {
  const live = isProd() || env('ALLOW_INDEXING') === '1';
  const body = live
    ? `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nDisallow: /cart\nDisallow: /checkout\nDisallow: /order/\nDisallow: /consult/booking/\nDisallow: /*?preview\n\nSitemap: ${siteUrl()}/sitemap.xml\n`
    : 'User-agent: *\nDisallow: /\n';
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
};
