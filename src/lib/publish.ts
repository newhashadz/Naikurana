// Publishing side effects: CDN purge + IndexNow ping (Bing, Yandex, Seznam, Naver; Google ignores IndexNow but
// picks changes up from the sitemap lastmod).
import { purge } from './cache';
import { getSettings, saveSetting } from './settings';
import { pageEntries, articleEntries } from './sitemap';
import { randomBytes } from 'node:crypto';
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

/** Daily (from the scheduler): makes sure an IndexNow key exists, then sends every page or article that changed
 *  since the last run (all of them the first time). Bing feeds ChatGPT search and Copilot, so this matters for AI answers. */
export async function indexNowSync() {
  if (!isProd()) return { skipped: 'not production' };
  const st = await getSettings();
  const last = Date.parse(String((st as any).seo_sync?.indexnow_at || '')) || 0;
  if (Date.now() - last < 20 * 3600_000) return { skipped: 'ran today' };
  if (!String(st.analytics.indexnow_key || '').trim()) {
    await saveSetting('analytics', { ...st.analytics, indexnow_key: randomBytes(16).toString('hex') }, 'Scheduler');
    return { created_key: true }; // the key file must be live before the first ping; the next run sends URLs
  }
  const base = siteUrl();
  const all = [...await pageEntries(), ...await articleEntries()];
  const changed = all.filter((e) => !last || !e.lastmod || Date.parse(e.lastmod) > last).map((e) => e.loc.replace(base, '') || '/');
  const r = changed.length ? await indexNow(changed) : { skipped: true };
  await saveSetting('seo_sync' as never, { ...((st as any).seo_sync || {}), indexnow_at: new Date().toISOString(), last_count: changed.length, last_result: r }, 'Scheduler');
  return { sent: changed.length, r };
}

/** Weekly (from the scheduler): checks every live backlink still links to naikurana.com; marks lost ones. */
export async function checkBacklinks() {
  if (!isProd()) return { skipped: 'not production' };
  const st = await getSettings();
  const last = Date.parse(String((st as any).seo_sync?.backlinks_at || '')) || 0;
  if (Date.now() - last < 6.5 * 864e5) return { skipped: 'checked this week' };
  const { requireDb } = await import('./db');
  const sql = requireDb();
  const rows = await sql<{ id: string; live_url: string }[]>`select id, live_url from backlinks where status = 'live' and live_url like 'https://%' limit 100`;
  let lost = 0;
  for (const r of rows) {
    let ok = false;
    try { const res = await fetch(r.live_url, { signal: AbortSignal.timeout(12_000), headers: { 'user-agent': 'Mozilla/5.0 (compatible; NaikuranaLinkCheck/1.0)' } }); ok = res.ok && (await res.text()).toLowerCase().includes('naikurana.com'); } catch { ok = false; }
    await sql`update backlinks set checked_at = now(), status = ${ok ? 'live' : 'lost'}, updated_at = now() where id = ${r.id}`;
    if (!ok) lost++;
  }
  const fresh = await getSettings();
  await saveSetting('seo_sync', { ...(fresh as any).seo_sync, backlinks_at: new Date().toISOString() } as never, 'Scheduler');
  return { checked: rows.length, lost };
}
