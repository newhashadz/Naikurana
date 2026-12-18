import type { APIRoute } from 'astro';
import { siteUrl, isProd, env } from '../lib/env';
const PRIVATE = 'Allow: /\nDisallow: /admin\nDisallow: /api/\nDisallow: /cart\nDisallow: /checkout\nDisallow: /order/\nDisallow: /consult/booking/\nDisallow: /*?preview';
const AI_BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot', 'CCBot', 'Meta-ExternalAgent'];
// Non-production deploys (Netlify deploy previews, branch deploys) are never indexed.
export const GET: APIRoute = () => {
  const live = isProd() || env('ALLOW_INDEXING') === '1';
  const body = live
    ? `User-agent: *\n${PRIVATE}\n\n# AI search and answer engines are welcome to read and cite our public pages (GEO).\n${AI_BOTS.map((b) => `User-agent: ${b}`).join('\n')}\nAllow: /\nAllow: /llms.txt\nAllow: /llms-full.txt\n${PRIVATE.replace('Allow: /\n', '')}\n\nSitemap: ${siteUrl()}/sitemap.xml\n`
    : 'User-agent: *\nDisallow: /\n';
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
};
