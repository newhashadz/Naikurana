// Netlify Scheduled Function: every 15 minutes, runs scheduled publishing, cleanup and the AI writer queue.
import type { Config } from '@netlify/functions';
export default async () => {
  const base = process.env.URL; const secret = process.env.CRON_SECRET;
  if (!base || !secret) { console.log('cron: URL or CRON_SECRET missing'); return; }
  const r = await fetch(`${base}/api/cron/run`, { method: 'POST', headers: { 'x-cron-secret': secret } });
  console.log('cron', r.status, (await r.text()).slice(0, 500));
};
export const config: Config = { schedule: '*/15 * * * *' };
