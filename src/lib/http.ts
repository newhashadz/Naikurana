// Small helpers for JSON API routes.
export const json = (data: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers } });
export const fail = (message: string, status = 400, extra: Record<string, unknown> = {}) => json({ ok: false, message, ...extra }, status);

/** Reads a JSON body with a size cap (default 16 KB). Returns null on bad input. */
export async function body<T = Record<string, unknown>>(req: Request, max = 16_384): Promise<T | null> {
  const len = +(req.headers.get('content-length') || 0);
  if (len > max) return null;
  const text = await req.text().catch(() => '');
  if (!text || text.length > max) return null;
  try { const v = JSON.parse(text); return v && typeof v === 'object' ? (v as T) : null; } catch { return null; }
}
export const str = (v: unknown, n = 200) => (typeof v === 'string' || typeof v === 'number' ? String(v).replace(/\u0000/g, '').trim().slice(0, n) : '');
export const isPhone = (p: string) => /^\+?\d{10,15}$/.test(p.replace(/[\s-]/g, ''));
export const isEmail = (e: string) => /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i.test(e);
export const isPin = (p: string) => /^[1-9]\d{5}$/.test(p);
