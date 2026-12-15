import { db } from './db';

const mem = new Map<string, { start: number; count: number }>();

/** Fixed-window rate limit. Uses the database so limits hold across serverless instances; falls back to memory. */
export async function rateLimit(key: string, max: number, windowSec = 60): Promise<boolean> {
  const sql = db();
  if (sql) {
    try {
      const [r] = await sql<{ count: number }[]>`
        insert into rate_limits (key, window_start, count) values (${key}, now(), 1)
        on conflict (key) do update set
          count = case when rate_limits.window_start < now() - make_interval(secs => ${windowSec}) then 1 else rate_limits.count + 1 end,
          window_start = case when rate_limits.window_start < now() - make_interval(secs => ${windowSec}) then now() else rate_limits.window_start end
        returning count`;
      return r.count <= max;
    } catch { /* fall through */ }
  }
  const now = Date.now(), e = mem.get(key);
  if (!e || now - e.start > windowSec * 1000) { mem.set(key, { start: now, count: 1 }); return true; }
  e.count++;
  return e.count <= max;
}

export function clientIp(req: Request) {
  return (req.headers.get('x-nf-client-connection-ip') || req.headers.get('x-forwarded-for')?.split(',')[0] || req.headers.get('x-real-ip') || 'local').trim().slice(0, 64);
}
