// Naikurana photo watermark: the white logo, 40% visible, in the bottom-right corner with a soft shadow
// so it reads on light and dark photos. Used by the upload pipeline and by scripts/watermark-images.mjs.
import sharp from 'sharp';
import { LOGO_B64 } from './watermark-logo.mjs';

export const WM_OPACITY = 0.4;
const logo = Buffer.from(LOGO_B64, 'base64');
const cache = new Map();

/** Logo layer (PNG with alpha) sized for an image `w` pixels wide. */
export async function watermarkLayer(w) {
  const lw = Math.round(Math.min(320, Math.max(100, w * 0.18)));
  if (cache.has(lw)) return cache.get(lw);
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
    .then((b) => sharp(b).composite([{ input: Buffer.from([255, 255, 255, Math.round(255 * WM_OPACITY)]), raw: { width: 1, height: 1, channels: 4 }, tile: true, blend: 'dest-in' }]).png().toBuffer());
  const out = { data: layer, width: W, height: H };
  cache.set(lw, out);
  return out;
}

/** Composite options that place the mark in the bottom-right corner of a w×h image. */
export async function watermarkComposite(w, h) {
  if (w < 240 || h < 120) return null; // too small to carry a readable mark (icons, thumbnails)
  const l = await watermarkLayer(w);
  if (l.width > w * 0.6 || l.height > h * 0.4) return null;
  const m = Math.round(Math.max(8, w * 0.03));
  return { input: l.data, left: Math.max(0, w - l.width - m), top: Math.max(0, h - l.height - m) };
}

/** Returns a watermarked copy of an image buffer (keeps format via the caller's encoder). */
export async function applyWatermark(buf) {
  const img = sharp(buf);
  const { width, height } = await img.metadata();
  const c = await watermarkComposite(width, height);
  return c ? img.composite([c]) : img;
}
