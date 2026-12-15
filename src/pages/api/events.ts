import type { APIRoute } from 'astro';
import { db } from '../../lib/db';
import { body, str } from '../../lib/http';
import { rateLimit, clientIp } from '../../lib/ratelimit';

const ALLOWED = new Set(['page_view', 'wa_click', 'add_to_cart', 'begin_checkout', 'purchase', 'lead', 'contact_submit', 'nudge_view', 'nudge_click', 'consult_book', 'search']);
// First-party, cookieless analytics. No IPs or personal data are stored.
export const POST: APIRoute = async ({ request }) => {
  const sql = db();
  const b = await body(request, 4096);
  if (!sql || !b || !ALLOWED.has(str(b.name, 40))) return new Response(null, { status: 204 });
  if (!(await rateLimit('ev:' + clientIp(request), 120, 60))) return new Response(null, { status: 204 });
  const ua = request.headers.get('user-agent') || '';
  if (/bot|crawl|spider|lighthouse|headless/i.test(ua) && !/HeadlessChrome.*nk-test/.test(ua)) return new Response(null, { status: 204 });
  const device = /mobile|android|iphone/i.test(ua) ? 'mobile' : 'desktop';
  const ref = str(b.ref, 200); let refHost = '';
  try { refHost = ref ? new URL(ref).host : ''; } catch {}
  const host = new URL(request.url).host;
  const ENGINES: [RegExp, string][] = [[/gemini\.google\.com$/, 'gemini'], [/(^|\.)google\./, 'google'], [/(^|\.)bing\.com$/, 'bing'], [/duckduckgo\.com$/, 'duckduckgo'], [/yahoo\./, 'yahoo'], [/chatgpt\.com$|openai\.com$/, 'chatgpt'], [/perplexity\.ai$/, 'perplexity'], [/copilot\.microsoft\.com$/, 'copilot'], [/(facebook|fb)\.com$/, 'facebook'], [/instagram\.com$/, 'instagram'], [/youtube\.com$/, 'youtube'], [/whatsapp\.com$|wa\.me$/, 'whatsapp']];
  const source = str(b.src, 60).toLowerCase() || (refHost && refHost !== host ? (ENGINES.find(([re]) => re.test(refHost))?.[1] ?? 'referral') : '');
  const data = b.data && typeof b.data === 'object' ? Object.fromEntries(Object.entries(b.data as Record<string, unknown>).slice(0, 6).map(([k, v]) => [k.slice(0, 30), str(v, 120)])) : {};
  await sql`insert into events (type, path, ref, source, device, sid, meta) values (${str(b.name, 40)}, ${str(b.path, 200) || '/'}, ${refHost || null}, ${source || null}, ${device}, ${str(b.sid, 40) || null}, ${sql.json(data)})`.catch(() => {});
  return new Response(null, { status: 204 });
};
