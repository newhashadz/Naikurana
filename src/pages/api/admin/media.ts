import type { APIRoute } from 'astro';
import { can, checkCsrf } from '../../../lib/auth';
import { requireDb } from '../../../lib/db';
import { saveUpload } from '../../../lib/upload';
import { audit } from '../../../lib/audit';
import { json } from '../../../lib/http';
import { rateLimit, clientIp } from '../../../lib/ratelimit';

export const GET: APIRoute = async ({ locals, url }) => {
  const s = locals.staff;
  if (!s || !(can(s.user.role, 'content.edit') || can(s.user.role, 'media.edit') || can(s.user.role, 'products.edit'))) return json({ error: 'Not allowed' }, 403);
  const q = (url.searchParams.get('q') || '').trim().slice(0, 60);
  const sql = requireDb();
  const rows = await sql<any[]>`select id, filename, alt, variants, path, collection from media
    where ${q ? sql`(filename ilike ${'%' + q + '%'} or alt ilike ${'%' + q + '%'} or collection = ${q})` : sql`true`} order by created_at desc limit 120`;
  return json(rows.map((m) => {
    const v = [...(m.variants || [])].sort((a: any, b: any) => a.w - b.w);
    return { id: m.id, filename: m.filename, alt: m.alt, collection: m.collection, thumb: (v.find((x: any) => x.w >= 300) || v[0])?.src || m.path };
  }), 200, { 'cache-control': 'no-store' });
};

export const POST: APIRoute = async ({ locals, request }) => {
  const s = locals.staff;
  if (!s || !can(s.user.role, 'media.edit')) return json({ error: 'You do not have permission to upload photos.' }, 403);
  if (!(await rateLimit('upload:' + s.user.id, 60, 3600))) return json({ error: 'Too many uploads. Try again later.' }, 429);
  const fd = await request.formData().catch(() => null);
  if (!fd || !checkCsrf(s, String(fd.get('_csrf') || ''))) return json({ error: 'Your session expired. Reload the page.' }, 403);
  try {
    const r = await saveUpload(fd.get('file') as File, { alt: String(fd.get('alt') || ''), collection: String(fd.get('collection') || ''), caption: String(fd.get('caption') || ''), by: s.user.email, watermark: fd.get('watermark') !== 'off' });
    await audit({ id: s.user.id, label: s.user.email }, 'media_upload', 'media', r.id, undefined, { filename: r.filename }, clientIp(request));
    return json(r, 201);
  } catch (e) {
    return json({ error: (e as Error).message }, 400);
  }
};
