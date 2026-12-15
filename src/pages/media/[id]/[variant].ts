import type { APIRoute } from 'astro';
import { safeRead } from '../../../lib/db';
// Serves images uploaded in the admin (stored in Postgres). Cached for a year at the CDN and in browsers: URLs are immutable.
export const GET: APIRoute = async ({ params }) => {
  const id = String(params.id || ''), variant = String(params.variant || '').replace(/\.webp$/, '');
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id) || !/^(\d{2,4}|orig)$/.test(variant)) return new Response('Not found', { status: 404 });
  const row = await safeRead(async (sql) => (await sql<{ mime: string; data: Buffer }[]>`select mime, data from media_blobs where media_id = ${id} and variant = ${variant}`)[0] || null, null);
  if (!row) {
    // Built-in (static) photos have no stored blob: send the closest static size instead.
    const m = await safeRead(async (sql) => (await sql<{ variants: { w: number; src: string }[]; path: string | null }[]>`select variants, path from media where id = ${id}`)[0] || null, null);
    if (!m) return new Response('Not found', { status: 404 });
    const want = Number(variant) || 9999; const v = [...(m.variants || [])].sort((a, b) => a.w - b.w);
    const pick = v.find((x) => x.w >= want) || v[v.length - 1];
    const to = pick?.src || m.path;
    return to ? new Response(null, { status: 302, headers: { location: to, 'cache-control': 'public, max-age=3600' } }) : new Response('Not found', { status: 404 });
  }
  return new Response(new Uint8Array(row.data), { headers: { 'content-type': row.mime, 'cache-control': 'public, max-age=31536000, immutable', 'netlify-cdn-cache-control': 'public, durable, max-age=31536000, immutable', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'" } });
};
