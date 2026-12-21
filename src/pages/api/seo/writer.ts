import type { APIRoute } from 'astro';
import { json } from '../../../lib/http';
import { writerAuthorized, writerContext, writerSave, writerPublishPending } from '../../../lib/writer';
import { rateLimit, clientIp } from '../../../lib/ratelimit';

const guard = async (request: Request) => {
  if (!(await rateLimit('writer:' + clientIp(request), 30, 3600))) return json({ error: 'Too many requests' }, 429);
  if (!(await writerAuthorized(request))) return json({ error: 'Forbidden' }, 403);
  return null;
};
export const GET: APIRoute = async ({ request }) => (await guard(request)) || json(await writerContext());
export const POST: APIRoute = async ({ request }) => {
  const g = await guard(request); if (g) return g;
  const text = await request.text();
  if (text.length > 200_000) return json({ error: 'Too large' }, 413);
  let b: any; try { b = JSON.parse(text); } catch { return json({ error: 'Send JSON' }, 400); }
  if (b?.action === 'publish_pending') { try { return json(await writerPublishPending()); } catch (e) { return json({ ok: false, error: (e as Error).message }, 400); } }
  try { const r = await writerSave(b); return json(r, (r as any).ok === false ? 422 : 200); } catch (e) { return json({ ok: false, error: (e as Error).message }, 400); }
};
