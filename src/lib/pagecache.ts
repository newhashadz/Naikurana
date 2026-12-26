// In-memory page cache for the VPS (one Node process). Public pages are the same for every visitor, so the finished
// HTML is kept and sent at once. After FRESH_MS the old copy is still sent at once while a new one is made in the
// background. Any publish or edit in the admin empties the cache, so changes show immediately. Turn off: NK_PAGE_CACHE=0.
import { randomBytes } from 'node:crypto';
import { env } from './env';
import { dbFailedSince } from './db';

type Entry = { at: number; body: string; headers: [string, string][] };
const FRESH_MS = 5 * 60_000;
const STALE_MS = 24 * 3600_000;
const MAX = 400;
const store = new Map<string, Entry>();
const busy = new Set<string>();
let generation = 0;
const TOKEN = randomBytes(24).toString('hex');
export const REFRESH_HEADER = 'x-nk-refresh';

const on = () => !env('NETLIFY') && env('NK_PAGE_CACHE') !== '0';
export const cacheable = (req: Request, url: URL) => on() && req.method === 'GET' && !url.search && !/^\/(admin|api|media|_|order|cart|checkout|track|consult\/book)/.test(url.pathname);
export const isRefresh = (req: Request) => req.headers.get(REFRESH_HEADER) === TOKEN;

export function flushPages() { store.clear(); generation++; }
export const cacheGeneration = () => generation;

export function cached(path: string): Response | null {
  const e = store.get(path);
  if (!e) return null;
  const age = Date.now() - e.at;
  if (age > STALE_MS) { store.delete(path); return null; }
  if (age > FRESH_MS) refresh(path);
  const h = new Headers(e.headers);
  h.set('X-Page-Cache', age > FRESH_MS ? 'stale' : 'hit');
  return new Response(e.body, { status: 200, headers: h });
}

/** Keeps a finished public response. Pages that did not ask for public caching, or were made while the database was failing, are not kept. */
export async function keep(path: string, res: Response, gen: number, startedAt: number): Promise<Response> {
  const h = res.headers;
  if (res.status !== 200 || h.has('set-cookie') || !/s-maxage/.test(h.get('Netlify-CDN-Cache-Control') || '') || !/html|xml|text\/plain/.test(h.get('content-type') || '')) return res;
  const body = await res.text();
  if (gen === generation && !dbFailedSince(startedAt)) {
    if (store.size >= MAX && !store.has(path)) store.delete(store.keys().next().value!);
    store.set(path, { at: Date.now(), body, headers: [...h.entries()] });
  }
  const out = new Headers(h);
  out.set('X-Page-Cache', 'miss');
  return new Response(body, { status: 200, headers: out });
}

async function load(path: string) {
  if (busy.has(path)) return;
  busy.add(path);
  try {
    const r = await fetch(`http://127.0.0.1:${env('PORT') || 4321}${path}`, { headers: { [REFRESH_HEADER]: TOKEN }, redirect: 'manual', signal: AbortSignal.timeout(20_000) });
    if (r.status >= 300 && r.status < 500) store.delete(path); // page was unpublished or moved
    await r.arrayBuffer();
  } catch { /* keep the old copy; the next visit tries again */ } finally { busy.delete(path); }
}
function refresh(path: string) { void load(path); }

/** Loads pages that are not in the cache yet, one at a time, so the first visitor (or Googlebot) never waits. */
export async function warm(paths: string[]) {
  if (!on()) return 0;
  let n = 0;
  for (const p of paths) if (!store.has(p)) { await load(p); n++; }
  return n;
}
