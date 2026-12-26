import type { APIRoute } from 'astro';
import { json } from '../../../lib/http';
import { pushAuthorized, pushVideo } from '../../../lib/videos';
import { rateLimit, clientIp } from '../../../lib/ratelimit';
import { purge } from '../../../lib/cache';

// The social posting robot calls this after a video is live, so it appears in the website gallery.
export const POST: APIRoute = async ({ request }) => {
  if (!(await rateLimit('videos:' + clientIp(request), 30, 3600))) return json({ error: 'Too many requests' }, 429);
  if (!(await pushAuthorized(request))) return json({ error: 'Forbidden' }, 403);
  const text = await request.text(); if (text.length > 10_000) return json({ error: 'Too large' }, 413);
  let b: any; try { b = JSON.parse(text); } catch { return json({ error: 'Send JSON' }, 400); }
  try { const r = await pushVideo(b || {}); if (r.shown) await purge(['site']); return json(r); } catch (e) { return json({ ok: false, error: (e as Error).message }, 400); }
};
