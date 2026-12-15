// Netlify Background Function (runs up to 15 minutes): writes AI blog drafts from the topic queue.
// Started by the admin "Write now" button and by the scheduler. Protected by CRON_SECRET.
import { timingSafeEqual } from 'node:crypto';
import { runQueue } from '../../src/lib/aiblog';

export default async (req: Request) => {
  const secret = process.env.CRON_SECRET || '';
  const got = req.headers.get('x-cron-secret') || '';
  if (secret.length < 24 || got.length !== secret.length || !timingSafeEqual(Buffer.from(got), Buffer.from(secret))) return new Response('Forbidden', { status: 403 });
  const opts = await req.json().catch(() => ({}));
  const r = await runQueue({ force: !!opts.force, max: Math.min(3, Number(opts.max) || 1) });
  console.log('ai-blog', JSON.stringify(r));
};
