import type { APIRoute } from 'astro';
import { timingSafeEqual } from 'node:crypto';
import { env } from '../../../lib/env';
import { runCron } from '../../../lib/cron';
import { json } from '../../../lib/http';

export const POST: APIRoute = async ({ request }) => {
  const secret = env('CRON_SECRET') || '';
  const got = request.headers.get('x-cron-secret') || '';
  const ok = secret.length >= 24 && got.length === secret.length && timingSafeEqual(Buffer.from(got), Buffer.from(secret));
  if (!ok) return json({ error: 'Forbidden' }, 403);
  try { return json({ ok: true, ...(await runCron()) }); } catch (e) { console.error('[cron]', e); return json({ ok: false, error: (e as Error).message }, 500); }
};
