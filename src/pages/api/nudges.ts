import type { APIRoute } from 'astro';
import { db, safeRead } from '../../lib/db';
import { json, body, str } from '../../lib/http';
import { rateLimit, clientIp } from '../../lib/ratelimit';

const match = (path: string, patterns: string) => patterns.split(',').map((p) => p.trim()).filter(Boolean).some((p) =>
  p === '*' || p === path || (p.endsWith('*') && path.startsWith(p.slice(0, -1))));

// Active nudges for a page. Cached at the CDN for a minute per path.
export const GET: APIRoute = async ({ url }) => {
  const path = str(url.searchParams.get('path'), 200) || '/';
  const rows = await safeRead((sql) => sql`select id, kind, title, body, cta_label, cta_url, trigger, trigger_value, pages, exclude, audience, utm_match, device, frequency, collect_lead, priority
    from nudges where active and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at > now()) order by priority desc limit 20`, [] as any[]);
  const nudges = rows.filter((n: any) => match(path, n.pages) && !match(path, n.exclude)).map(({ pages, exclude, ...n }: any) => n);
  return json({ nudges }, 200, { 'cache-control': 'public, max-age=60', 'netlify-cdn-cache-control': 'public, s-maxage=60', 'netlify-cache-tag': 'nudges' });
};

// View/click/close/lead counters.
export const POST: APIRoute = async ({ request }) => {
  const sql = db(); const b = await body(request, 512);
  if (!sql || !b) return new Response(null, { status: 204 });
  if (!(await rateLimit('ng:' + clientIp(request), 60, 60))) return new Response(null, { status: 204 });
  const id = str(b.id, 40); const col = ({ view: 'views', click: 'clicks', lead: 'leads' } as Record<string, string>)[str(b.action, 10)];
  if (col && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id)) await sql`update nudges set ${sql(col)} = ${sql(col)} + 1 where id = ${id}`.catch(() => {});
  return new Response(null, { status: 204 });
};
