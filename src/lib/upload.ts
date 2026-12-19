// Image upload pipeline: validate, strip metadata (EXIF/GPS), add the logo watermark, make WebP sizes, store in Postgres.
import sharp from 'sharp';
import { requireDb } from './db';
import { clearMediaCache } from './media';
import { watermarkComposite } from './watermark.mjs';
import { getSettings } from './settings';

export const MAX_UPLOAD = 12 * 1024 * 1024;
const OK_MIME = ['image/jpeg', 'image/png', 'image/webp'];
const WIDTHS = [480, 960, 1600];
export const COLLECTIONS = ['farm', 'founders', 'product-box', 'usage', 'process', 'lab', 'team', 'doctors', 'benefits', 'blog', 'video', 'other'];

export async function saveUpload(file: File, meta: { alt: string; collection?: string; caption?: string; by: string; watermark?: boolean }) {
  if (!file || typeof file.arrayBuffer !== 'function') throw new Error('Choose a photo to upload.');
  if (file.size > MAX_UPLOAD) throw new Error('That photo is larger than 12 MB. Please use a smaller one.');
  if (!OK_MIME.includes(file.type)) throw new Error('Please upload a JPG, PNG or WebP photo.');
  const alt = meta.alt.trim();
  if (alt.length < 4) throw new Error('Please describe the photo (alt text).');
  const buf = Buffer.from(await file.arrayBuffer());
  // Decode with sharp: this also rejects files that only pretend to be images.
  let info: Awaited<ReturnType<ReturnType<typeof sharp>['metadata']>>;
  try { info = await sharp(buf, { limitInputPixels: 60_000_000 }).metadata(); } catch { throw new Error('That file is not a readable image.'); }
  if (!info.width || !info.height || !['jpeg', 'png', 'webp'].includes(String(info.format))) throw new Error('That file is not a readable image.');
  const base = sharp(buf, { limitInputPixels: 60_000_000 }).rotate(); // apply EXIF orientation; metadata is dropped on output
  const W = info.orientation && info.orientation >= 5 ? info.height : info.width;
  const H = info.orientation && info.orientation >= 5 ? info.width : info.height;
  const widths = WIDTHS.filter((w) => w < W);
  if (!widths.length || W <= 1600) widths.push(Math.min(W, 1600));
  const uniq = [...new Set(widths)].sort((a, b) => a - b);
  const wm = (await getSettings() as any).watermark || {};
  const out: { w: number; h: number; data: Buffer }[] = [];
  for (const w of uniq) {
    let img = base.clone().resize({ width: w, withoutEnlargement: true });
    if (meta.watermark !== false) {
      const r = await img.png().toBuffer({ resolveWithObject: true }); // resize first, then mark at the final size
      const c = await watermarkComposite(r.info.width, r.info.height, wm);
      img = c ? sharp(r.data).composite([c]) : sharp(r.data);
    }
    const data = await img.webp({ quality: 74, effort: 5 }).toBuffer();
    out.push({ w, h: Math.round((H / W) * w), data });
  }
  const sql = requireDb();
  const collection = COLLECTIONS.includes(meta.collection || '') ? meta.collection! : 'other';
  const filename = (file.name || 'photo').toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'photo';
  const row = await sql.begin(async (tx) => {
    const [m] = await tx<{ id: string }[]>`insert into media (storage, filename, mime, width, height, bytes, alt, caption, collection, created_by)
      values ('db', ${filename}, 'image/webp', ${out[out.length - 1].w}, ${out[out.length - 1].h}, ${out.reduce((a, x) => a + x.data.length, 0)}, ${alt.slice(0, 200)}, ${meta.caption?.slice(0, 300) || null}, ${collection}, ${meta.by}) returning id`;
    for (const v of out) await tx`insert into media_blobs (media_id, variant, mime, data) values (${m.id}, ${String(v.w)}, 'image/webp', ${v.data})`;
    const variants = out.map((v) => ({ w: v.w, h: v.h, src: `/media/${m.id}/${v.w}.webp` }));
    await tx`update media set variants = ${tx.json(variants)}, path = ${variants[variants.length - 1].src} where id = ${m.id}`;
    return { id: m.id, filename, alt, thumb: variants[0].src, variants };
  });
  clearMediaCache();
  return row;
}
