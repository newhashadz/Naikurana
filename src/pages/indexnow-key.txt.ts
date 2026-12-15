import type { APIRoute } from 'astro';
import { getSettings } from '../lib/settings';
export const GET: APIRoute = async () => {
  const key = String((await getSettings()).analytics.indexnow_key || '').trim();
  return key ? new Response(key, { headers: { 'content-type': 'text/plain; charset=utf-8' } }) : new Response('Not found', { status: 404 });
};
