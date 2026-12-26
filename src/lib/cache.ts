// CDN cache control. Public pages are cached at Netlify's edge with cache tags; publishing in the admin purges
// the affected tags so edits go live within seconds, without a redeploy.
import { env } from './env';
import { flushPages } from './pagecache';

export function cachePublic(headers: Headers, tags: string[], maxAge = 3600) {
  headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
  headers.set('Netlify-CDN-Cache-Control', `public, durable, s-maxage=${maxAge}, stale-while-revalidate=604800`);
  headers.set('Netlify-Cache-Tag', ['site', ...tags].join(','));
}
export function noStore(headers: Headers) {
  headers.set('Cache-Control', 'private, no-store');
  headers.set('Netlify-CDN-Cache-Control', 'no-store');
}

export async function purge(tags: string[] = ['site']) {
  flushPages();
  if (!env('NETLIFY') && !env('NETLIFY_PURGE_API_TOKEN')) return { skipped: true };
  try {
    const { purgeCache } = await import('@netlify/functions');
    await purgeCache({ tags });
    return { ok: true };
  } catch (e) {
    console.error('[purge]', (e as Error).message);
    return { ok: false };
  }
}
