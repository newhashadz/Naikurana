// Daily ranking sync (from the scheduler). Reads real positions, clicks and impressions from Google Search Console
// and Bing Webmaster Tools, keeps a history (seo_rank_history), updates the keyword plan (seo_keywords) and adds new
// "striking distance" searches (people already find us at position 4-20) to the plan so the writer targets them.
//
// Connections live in the settings row 'seo_secrets' (never sent to the browser, never in getSettings()):
//   bing_api_key        Bing Webmaster Tools → Settings → API access → API key
//   gsc_service_account the JSON key of a Google Cloud service account that was added as a user in Search Console
import { createSign } from 'node:crypto';
import { requireDb } from './db';
import { getSettings, saveSetting } from './settings';
import { isProd, siteUrl } from './env';

type Row = { query: string; page: string; position: number; clicks: number; impressions: number };
export type SeoSecrets = { bing_api_key?: string; gsc_service_account?: string; gsc_property?: string };

export async function readSecrets(): Promise<SeoSecrets> {
  const sql = requireDb();
  const [r] = await sql<{ value: SeoSecrets }[]>`select value from settings where key = 'seo_secrets'`;
  return r?.value || {};
}
export async function saveSecrets(v: SeoSecrets, by: string) {
  const sql = requireDb();
  await sql`insert into settings (key, value, updated_by) values ('seo_secrets', ${sql.json(v as never)}, ${by})
    on conflict (key) do update set value = excluded.value, updated_at = now(), updated_by = excluded.updated_by`;
}

const b64u = (b: Buffer | string) => Buffer.from(b).toString('base64url');

/** Google OAuth access token for a service account (JWT bearer grant), scope: Search Console read-only. */
async function googleToken(saJson: string) {
  const sa = JSON.parse(saJson) as { client_email: string; private_key: string; token_uri?: string };
  if (!sa.client_email || !sa.private_key) throw new Error('The Google key is missing client_email or private_key.');
  const now = Math.floor(Date.now() / 1000);
  const head = b64u(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = b64u(JSON.stringify({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/webmasters.readonly', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }));
  const sig = createSign('RSA-SHA256').update(`${head}.${claim}`).sign(sa.private_key);
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${head}.${claim}.${b64u(sig)}` }), signal: AbortSignal.timeout(20_000),
  });
  const j = await r.json() as { access_token?: string; error_description?: string; error?: string };
  if (!j.access_token) throw new Error('Google sign-in failed: ' + (j.error_description || j.error || r.status));
  return j.access_token;
}

const ymd = (d: Date) => d.toISOString().slice(0, 10);

/** Google Search Console: last 28 days by query + page (Google's data lags about 3 days). */
export async function fetchGsc(sec: SeoSecrets): Promise<Row[]> {
  const token = await googleToken(sec.gsc_service_account!);
  const prop = sec.gsc_property || siteUrl() + '/';
  const end = new Date(Date.now() - 2 * 864e5), start = new Date(end.getTime() - 27 * 864e5);
  const out: Row[] = [];
  for (let startRow = 0; startRow < 5000; startRow += 1000) {
    const r = await fetch(`https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(prop)}/searchAnalytics/query`, {
      method: 'POST', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, signal: AbortSignal.timeout(30_000),
      body: JSON.stringify({ startDate: ymd(start), endDate: ymd(end), dimensions: ['query', 'page'], rowLimit: 1000, startRow, dataState: 'all' }),
    });
    if (!r.ok) throw new Error(`Search Console said ${r.status}: ${(await r.text()).slice(0, 200)}`);
    const j = await r.json() as { rows?: { keys: string[]; clicks: number; impressions: number; position: number }[] };
    for (const x of j.rows || []) out.push({ query: x.keys[0], page: x.keys[1].replace(siteUrl(), '') || '/', clicks: x.clicks, impressions: x.impressions, position: x.position });
    if ((j.rows || []).length < 1000) break;
  }
  return out;
}

/** Bing Webmaster Tools: query stats (weekly buckets) summed over the last 28 days. Bing also feeds ChatGPT search and Copilot. */
export async function fetchBing(sec: SeoSecrets): Promise<Row[]> {
  const u = `https://ssl.bing.com/webmaster/api.svc/json/GetQueryStats?siteUrl=${encodeURIComponent(siteUrl() + '/')}&apikey=${encodeURIComponent(sec.bing_api_key!)}`;
  const r = await fetch(u, { signal: AbortSignal.timeout(30_000) });
  if (!r.ok) throw new Error(`Bing said ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const j = await r.json() as { d?: { Query: string; Date: string; Clicks: number; Impressions: number; AvgImpressionPosition: number }[] };
  const since = Date.now() - 28 * 864e5;
  const agg = new Map<string, { c: number; i: number; p: number }>();
  for (const x of j.d || []) {
    const t = Number(/\d+/.exec(x.Date || '')?.[0] || 0); // "/Date(1700000000000-0800)/"
    if (t && t < since) continue;
    const a = agg.get(x.Query) || { c: 0, i: 0, p: 0 };
    a.c += x.Clicks || 0; a.i += x.Impressions || 0; a.p += (x.AvgImpressionPosition || 0) * (x.Impressions || 0);
    agg.set(x.Query, a);
  }
  return [...agg].map(([query, a]) => ({ query, page: '', clicks: a.c, impressions: a.i, position: a.i ? a.p / a.i : 0 })).filter((x) => x.position > 0);
}

/** Saves one day's rows, updates the keyword plan and adds striking-distance searches. */
export async function storeRanks(source: 'google' | 'bing', rows: Row[]) {
  const sql = requireDb();
  const day = ymd(new Date());
  await sql`delete from seo_rank_history where day = ${day} and source = ${source}`;
  for (let i = 0; i < rows.length; i += 500) {
    const part = rows.slice(i, i + 500).map((r) => ({ day, source, query: r.query.slice(0, 300), page: r.page.slice(0, 300), position: Math.round(r.position * 10) / 10, clicks: Math.round(r.clicks), impressions: Math.round(r.impressions) }));
    await sql`insert into seo_rank_history ${sql(part, 'day', 'source', 'query', 'page', 'position', 'clicks', 'impressions')} on conflict do nothing`;
  }
  // Best page per query (most impressions) for the keyword plan.
  const best = new Map<string, Row & { tc: number; ti: number }>();
  for (const r of rows) {
    const k = r.query.toLowerCase(); const b = best.get(k);
    if (!b) best.set(k, { ...r, tc: r.clicks, ti: r.impressions });
    else { b.tc += r.clicks; b.ti += r.impressions; if (r.impressions > b.impressions) Object.assign(b, { page: r.page, position: r.position, impressions: r.impressions, clicks: r.clicks }); }
  }
  let updated = 0, added = 0;
  const kws = await sql<{ id: string; keyword: string; status: string }[]>`select id, keyword, status from seo_keywords`;
  const known = new Set(kws.map((k) => k.keyword.toLowerCase()));
  for (const k of kws) {
    const b = best.get(k.keyword.toLowerCase()); if (!b) continue;
    // Google is the main ranking; Bing only fills keywords Google has no data for.
    if (source === 'bing') { const [g] = await sql`select 1 from seo_rank_history where source = 'google' and day = ${day} and lower(query) = lower(${k.keyword}) limit 1`; if (g) continue; }
    await sql`update seo_keywords set position = ${Math.round(b.position * 10) / 10}::numeric, clicks_28d = ${Math.round(b.tc)}, impressions_28d = ${Math.round(b.ti)},
      status = case when status in ('written','planned','queued') and ${b.position}::numeric <= 10 then 'ranking' else status end, checked_at = now(), updated_at = now() where id = ${k.id}`;
    updated++;
  }
  // Striking distance: real searches where we already show at 4-20 with some demand → add to the plan (max 10 a day).
  const strike = [...best.values()].filter((b) => b.position >= 4 && b.position <= 20 && b.ti >= 10 && !known.has(b.query.toLowerCase()) && b.query.length <= 80)
    .sort((a, b) => b.ti - a.ti).slice(0, 10);
  for (const b of strike) {
    const r = await sql`insert into seo_keywords (keyword, cluster, intent, demand, demand_source, target_url, priority, status, position, clicks_28d, impressions_28d, compliance, notes, checked_at)
      values (${b.query}, 'Found in search', 'informational', ${Math.round(b.ti)}, ${source + ' impressions, 28 days'}, ${b.page || null}, 'P1', 'planned', ${Math.round(b.position * 10) / 10}::numeric,
        ${Math.round(b.tc)}, ${Math.round(b.ti)}, 'medium', 'Added automatically: we already show at this position. Strengthen the ranking page or write a focused article.', now())
      on conflict (keyword) do nothing`;
    added += r.count;
  }
  return { rows: rows.length, keywords_updated: updated, striking_added: added };
}

/** Called from the scheduler every 15 minutes; does the work at most once a day. */
export async function rankSync(force = false) {
  if (!isProd() && !force) return { skipped: 'not production' };
  const st = await getSettings();
  const last = Date.parse(String((st as any).seo_sync?.ranks_at || '')) || 0;
  if (!force && Date.now() - last < 20 * 3600_000) return { skipped: 'ran today' };
  const sec = await readSecrets();
  const out: Record<string, unknown> = {};
  if (sec.gsc_service_account) { try { out.google = await storeRanks('google', await fetchGsc(sec)); } catch (e) { out.google = (e as Error).message; } }
  else out.google = 'not connected';
  if (sec.bing_api_key) { try { out.bing = await storeRanks('bing', await fetchBing(sec)); } catch (e) { out.bing = (e as Error).message; } }
  else out.bing = 'not connected';
  const fresh = await getSettings();
  await saveSetting('seo_sync', { ...(fresh as any).seo_sync, ranks_at: new Date().toISOString(), ranks_result: out } as never, 'Scheduler');
  return out;
}

/** Summary for the weekly SEO report and the writer: what ranks, what is close, what moved. */
export async function rankReport() {
  const sql = requireDb();
  const top = await sql<any[]>`select keyword, cluster, priority, position, clicks_28d, impressions_28d, target_url from seo_keywords where position is not null order by position limit 40`;
  const striking = await sql<any[]>`select keyword, position, impressions_28d, target_url from seo_keywords where position between 4 and 20 order by impressions_28d desc nulls last limit 15`;
  const notRanking = await sql<any[]>`select keyword, priority, target_url, status from seo_keywords where position is null and priority = 'P1' and status <> 'parked' order by keyword limit 40`;
  // Movement: this week's best Google position vs the same query a week earlier.
  const moves = await sql<any[]>`with d as (select max(day) d from seo_rank_history where source = 'google'),
    now_ as (select lower(query) q, min(position) p, sum(impressions) i from seo_rank_history, d where source = 'google' and day = d.d group by 1),
    prev as (select lower(query) q, min(position) p from seo_rank_history, d where source = 'google' and day between d.d - 9 and d.d - 6 group by 1)
    select now_.q query, prev.p before, now_.p now, now_.i impressions from now_ join prev using (q) where abs(prev.p - now_.p) >= 2 order by (prev.p - now_.p) desc limit 20`;
  const st = await getSettings();
  return { last_sync: (st as any).seo_sync?.ranks_at || null, sync_result: (st as any).seo_sync?.ranks_result || null, top, striking, not_ranking_p1: notRanking, movement: moves };
}
