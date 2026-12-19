// Naikurana photo watermark: the white logo with a soft shadow, so it reads on light and dark photos.
// Default: 50% visible, centred near the bottom edge (Admin → Settings → Photo watermark changes it for new uploads).
// Used by the upload pipeline and by scripts/watermark-images.mjs.
import sharp from 'sharp';
import { LOGO_B64 } from './watermark-logo.mjs';

export const WM_DEFAULTS = { opacity: 0.5, position: 'bottom-center', size: 0.24 };
const logo = Buffer.from(LOGO_B64, 'base64');
const cache = new Map();

const clamp = (v, lo, hi, d) => (Number.isFinite(+v) ? Math.min(hi, Math.max(lo, +v)) : d);
export function wmOptions(o = {}) {
  return {
    opacity: clamp(o.opacity, 0.4, 0.6, WM_DEFAULTS.opacity),
    position: o.position === 'bottom-right' ? 'bottom-right' : 'bottom-center',
    size: clamp(o.size, 0.15, 0.35, WM_DEFAULTS.size),
  };
}

/** Logo layer (PNG with alpha) sized for an image `w` pixels wide. */
export async function watermarkLayer(w, opts = {}) {
  const o = wmOptions(opts);
  const lw = Math.round(Math.min(420, Math.max(110, w * o.size)));
  const ck = `${lw}|${o.opacity}`;
  if (cache.has(ck)) return cache.get(ck);
  const mark = await sharp(logo).resize({ width: lw }).png().toBuffer({ resolveWithObject: true });
  const { width, height } = mark.info;
  const pad = Math.max(2, Math.round(lw * 0.02));
  const W = width + pad * 2, H = height + pad * 2;
  const black = { input: { create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 1 } } }, blend: 'in' };
  const shadow = await sharp({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: mark.data, left: pad, top: pad + 1 }]).png().toBuffer()
    .then((b) => sharp(b).composite([black]).png().toBuffer())
    .then((b) => sharp(b).blur(Math.max(0.6, lw / 160)).png().toBuffer());
  const shadowSoft = await sharp(shadow).composite([{ input: Buffer.from([0, 0, 0, Math.round(255 * 0.45)]), raw: { width: 1, height: 1, channels: 4 }, tile: true, blend: 'dest-in' }]).png().toBuffer();
  const layer = await sharp({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: shadowSoft, left: 0, top: 0 }, { input: mark.data, left: pad, top: pad }]).png().toBuffer()
    .then((b) => sharp(b).composite([{ input: Buffer.from([255, 255, 255, Math.round(255 * o.opacity)]), raw: { width: 1, height: 1, channels: 4 }, tile: true, blend: 'dest-in' }]).png().toBuffer());
  const out = { data: layer, width: W, height: H };
  cache.set(ck, out);
  return out;
}

/** Composite options that place the mark near the bottom edge of a w×h image (centred, or bottom-right). */
export async function watermarkComposite(w, h, opts = {}) {
  if (w < 240 || h < 120) return null; // too small to carry a readable mark (icons, thumbnails)
  const o = wmOptions(opts);
  const l = await watermarkLayer(w, o);
  if (l.width > w * 0.6 || l.height > h * 0.4) return null;
  const m = Math.round(Math.max(8, Math.min(w, h) * 0.045));
  const left = o.position === 'bottom-right' ? w - l.width - m : Math.round((w - l.width) / 2);
  return { input: l.data, left: Math.max(0, left), top: Math.max(0, h - l.height - m) };
}

/** Returns a watermarked copy of an image buffer (keeps format via the caller's encoder). */
export async function applyWatermark(buf, opts = {}) {
  const img = sharp(buf);
  const { width, height } = await img.metadata();
  const c = await watermarkComposite(width, height, opts);
  return c ? img.composite([c]) : img;
}
