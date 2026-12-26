#!/usr/bin/env node
// Turns a small text file into a finished Reel (1080x1920 mp4 + cover) or poster (1080x1350 jpg).
//   node make.mjs card.json out-folder
// Card: { key, type: "reel"|"poster", scenes: [{ photo?, look?, num?, big, sub?, sec?, at? }], end?, phone?, site?, safety?, voice?: "file.mp3" }
// *stars* colour a word. Needs Playwright with Chromium, and ffmpeg.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync, rmSync } from 'node:fs';
import { spawn, execFileSync } from 'node:child_process';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { music } from './music.mjs';

const require = createRequire(import.meta.url), { chromium } = require('playwright');
const here = dirname(fileURLToPath(import.meta.url)), FPS = 25, WORKERS = 4;

export async function make(cardFile, outDir) {
  const d = JSON.parse(readFileSync(cardFile, 'utf8')); d.photo_dir = d.photo_dir || '../../assets/originals/img';
  mkdirSync(outDir, { recursive: true });
  const reel = d.type === 'reel', out = join(resolve(outDir), d.key + (reel ? '.mp4' : '.jpg')), size = { width: 1080, height: reel ? 1920 : 1350 };
  const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
  const open = async () => { const p = await browser.newPage({ viewport: size }); await p.goto('file://' + join(here, 'template.html')); const secs = await p.evaluate((x) => window.build(x), d); await p.waitForLoadState('networkidle'); await p.evaluate(async () => { await document.fonts.load('700 80px Mj', 'അ'); await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); }); return [p, secs]; };
  try {
    const [first, secs] = await open();
    const over = await first.evaluate(() => [...document.querySelectorAll('.big,.sub')].filter((e) => e.scrollWidth > e.clientWidth + 2).map((e) => e.textContent));
    if (over.length) throw new Error('Text is too wide: ' + over.join(' | '));
    if (!reel) { await first.screenshot({ path: out, type: 'jpeg', quality: 92 }); return { file: out }; }
    await first.evaluate(() => window.seek(1.2)); const cover = out.replace('.mp4', '-cover.jpg'); await first.screenshot({ path: cover, type: 'jpeg', quality: 90 });
    const pages = [first, ...(await Promise.all(Array.from({ length: WORKERS - 1 }, open))).map((x) => x[0])], total = Math.round(secs * FPS);
    const tmp = join(outDir, '.' + d.key + '.wav'); music(tmp, secs);
    const voice = d.voice ? ['-i', resolve(dirname(cardFile), d.voice)] : [];
    const mix = d.voice ? '[1:a]volume=0.22[m];[2:a]adelay=250|250,apad[v];[m][v]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-15:TP=-1.5[a]' : '[1:a]loudnorm=I=-18:TP=-2[a]';
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', String(FPS), '-i', '-', '-i', tmp, ...voice, '-filter_complex', mix, '-map', '0:v', '-map', '[a]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-maxrate', '6M', '-bufsize', '12M', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-t', String(secs), '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise((ok, no) => ff.on('close', (c) => (c ? no(new Error('ffmpeg ' + c)) : ok())));
    for (let i = 0; i < total; i += WORKERS) {
      const shots = await Promise.all(pages.map(async (p, k) => { if (i + k >= total) return null; await p.evaluate((t) => window.seek(t), (i + k) / FPS); return p.screenshot({ type: 'jpeg', quality: 90 }); }));
      for (const s of shots) if (s && !ff.stdin.write(s)) await new Promise((r) => ff.stdin.once('drain', r));
    }
    ff.stdin.end(); await done; rmSync(tmp);
    return { file: out, cover, seconds: secs };
  } finally { await browser.close(); }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [, , card, dir = 'out'] = process.argv;
  if (!card) { console.error('node make.mjs card.json out-folder'); process.exit(1); }
  execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' });
  console.log(JSON.stringify(await make(card, dir)));
}
