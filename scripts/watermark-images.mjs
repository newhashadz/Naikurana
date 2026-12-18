// Puts the Naikurana logo watermark (50%, centred near the bottom; see src/data/settings.js → watermark) on every site photo and video.
// Originals live in assets/originals/img (never served); this writes the marked copies to public/img.
// Safe to re-run: it always starts from the originals, so marks never stack.
//   node scripts/watermark-images.mjs              all files
//   node scripts/watermark-images.mjs hero-1600     only names containing "hero-1600"
// New photos uploaded in the admin are watermarked automatically (src/lib/upload.ts).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import sharp from 'sharp';
import { watermarkComposite } from '../src/lib/watermark.mjs';
import { DEFAULT_SETTINGS } from '../src/data/settings.js';
const WM = DEFAULT_SETTINGS.watermark;

const SRC = 'assets/originals/img', OUT = 'public/img';
const only = process.argv[2] || '';
let n = 0;
for (const f of fs.readdirSync(SRC).sort()) {
  if (only && !f.includes(only)) continue;
  const src = path.join(SRC, f), out = path.join(OUT, f);
  if (f.endsWith('.webp')) {
    const img = sharp(src);
    const { width, height } = await img.metadata();
    const c = await watermarkComposite(width, height, WM);
    await (c ? img.composite([c]) : img).webp({ quality: 72, effort: 6 }).toFile(out);
  } else if (f.endsWith('.mp4')) {
    const probe = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', src]).toString().trim();
    const [w, h] = probe.split(',').map(Number);
    const c = await watermarkComposite(w, h, WM);
    if (!c) { fs.copyFileSync(src, out); continue; }
    const tmp = path.join('/tmp', 'nk-wm-' + process.pid + '.png');
    fs.writeFileSync(tmp, c.input);
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', src, '-i', tmp, '-filter_complex', `[0:v][1:v]overlay=${c.left}:${c.top}`,
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '30', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', out]);
    fs.unlinkSync(tmp);
  } else continue;
  n++; console.log('marked', f);
}
console.log(`${n} files watermarked into ${OUT}/`);
