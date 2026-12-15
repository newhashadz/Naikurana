// Starts long jobs (AI writing) without making the admin wait. On Netlify this calls a Background Function
// (up to 15 minutes); elsewhere it runs in the same Node process after the response is sent.
import { env, siteUrl } from './env';
import { runQueue } from './aiblog';

export async function kickAiQueue(opts: { force?: boolean; max?: number } = {}) {
  if (env('NETLIFY')) {
    const secret = env('CRON_SECRET');
    if (!secret) throw new Error('CRON_SECRET is not set.');
    const r = await fetch(`${siteUrl()}/.netlify/functions/ai-blog-background`, { method: 'POST', headers: { 'x-cron-secret': secret, 'content-type': 'application/json' }, body: JSON.stringify(opts) });
    if (r.status >= 400) throw new Error('Could not start the AI writer (' + r.status + ').');
    return;
  }
  setTimeout(() => { runQueue(opts).then((r) => console.log('[ai-queue]', JSON.stringify(r))).catch((e) => console.error('[ai-queue]', e)); }, 0);
}
