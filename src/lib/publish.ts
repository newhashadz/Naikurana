// Publishing side effects: CDN purge + IndexNow ping (Bing, Yandex, Seznam, Naver; Google ignores IndexNow but
// picks changes up from the sitemap lastmod).
import { purge } from './cache';
import { getSettings } from './settings';
import { isProd, siteUrl } from './env';

export const pagePath = (slug: string) => (slug ? '/' + slug : '/');

export async function indexNow(paths: string[]) {
  const st = await getSettings();
  const key = String(st.analytics.indexnow_key || '').trim();
  if (!key || !isProd() || !paths.length) return { skipped: true };
  const base = siteUrl();
  try {
    const r = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: new URL(base).host, key, keyLocation: `${base}/indexnow-key.txt`, urlList: paths.map((p) => base + p) }),
      signal: AbortSignal.timeout(6000),
    });
    return { ok: r.ok, status: r.status };
  } catch (e) { return { ok: false, error: (e as Error).message }; }
}

export async function afterPublish(tags: string[], paths: string[]) {
  await Promise.allSettled([purge(['site', ...tags]), indexNow(paths)]);
}
