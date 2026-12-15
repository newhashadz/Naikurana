// Crawls the running site and reports broken images, broken internal links and images without alt text.
// Usage: BASE=http://localhost:4321 npm run check:images
const BASE = (process.env.BASE || 'http://localhost:4321').replace(/\/$/, '');
const seen = new Set(); const queue = ['/']; const bad = []; const checkedAssets = new Map();
const sm = await fetch(BASE + '/sitemap-pages.xml').then((r) => (r.ok ? r.text() : '')).catch(() => '');
for (const m of sm.matchAll(/<loc>([^<]+)<\/loc>/g)) { try { queue.push(new URL(m[1]).pathname); } catch {} }
for (const p of ['/learn', '/cart', '/checkout', '/track', '/consult/book', '/sitemap', '/404-check-' + Date.now()]) queue.push(p);
async function asset(u, from, kind) {
  if (checkedAssets.has(u)) { if (!checkedAssets.get(u)) bad.push(`${kind} broken: ${u} (on ${from})`); return; }
  const r = await fetch(BASE + u, { method: 'GET', redirect: 'follow' }).catch(() => null);
  const ok = !!r && r.ok && (kind !== 'image' || /^image\//.test(r.headers.get('content-type') || ''));
  checkedAssets.set(u, ok); if (!ok) bad.push(`${kind} broken: ${u} (${r?.status}) on ${from}`);
}
let pages = 0, imgs = 0;
while (queue.length) {
  const p = queue.shift(); if (seen.has(p)) continue; seen.add(p);
  const r = await fetch(BASE + p, { redirect: 'manual' }).catch(() => null);
  if (!r) { bad.push(`page unreachable: ${p}`); continue; }
  if (p.startsWith('/404-check')) { if (r.status !== 404) bad.push(`missing pages should return 404, got ${r.status}`); continue; }
  if (r.status >= 300 && r.status < 400) continue;
  if (r.status !== 200) { bad.push(`page ${r.status}: ${p}`); continue; }
  if (!(r.headers.get('content-type') || '').includes('text/html')) continue;
  pages++;
  const html = await r.text();
  for (const m of html.matchAll(/<img\b[^>]*>/g)) {
    imgs++;
    const tag = m[0]; const src = /\ssrc="([^"]+)"/.exec(tag)?.[1]; const alt = /\salt(=|\s|>|\/)/.exec(tag);
    if (!alt) bad.push(`image without alt attribute: ${src} on ${p}`);
    if (src && src.startsWith('/')) await asset(src, p, 'image');
    const srcset = /\ssrcset="([^"]+)"/.exec(tag)?.[1];
    if (srcset) for (const part of srcset.split(',')) { const u = part.trim().split(/\s+/)[0]; if (u.startsWith('/')) await asset(u, p, 'image'); }
  }
  for (const m of html.matchAll(/<source\b[^>]*srcset="([^"]+)"/g)) for (const part of m[1].split(',')) { const u = part.trim().split(/\s+/)[0]; if (u.startsWith('/')) await asset(u, p, 'image'); }
  for (const m of html.matchAll(/(?:poster|data-poster)="(\/[^"]+)"/g)) await asset(m[1], p, 'image');
  for (const m of html.matchAll(/<(?:link|script)\b[^>]*(?:href|src)="(\/[^"#?]+\.(?:css|js|svg|woff2|png|webp|ico|xml|webmanifest))"/g)) await asset(m[1], p, 'asset');
  for (const m of html.matchAll(/<use\s+href="(\/icons\.svg)#([\w-]+)"/g)) { const sprite = checkedAssets.get('sprite-text') ?? await fetch(BASE + '/icons.svg').then((x) => x.text()); checkedAssets.set('sprite-text', sprite); if (!sprite.includes(`id="${m[2]}"`)) bad.push(`icon missing in sprite: ${m[2]} on ${p}`); }
  for (const m of html.matchAll(/<a\b[^>]*href="(\/[^"#?]*)/g)) { const u = m[1].replace(/\/$/, '') || '/'; if (!seen.has(u) && !u.startsWith('/admin') && !u.startsWith('/api') && !/\.(xml|txt|pdf)$/.test(u) && !u.startsWith('/order/') && !u.startsWith('/media/')) queue.push(u); }
}
const uniq = [...new Set(bad)];
console.log(`Checked ${pages} pages, ${imgs} images, ${checkedAssets.size} files.`);
if (uniq.length) { console.log(`\n${uniq.length} problem(s):\n` + uniq.map((x) => ' - ' + x).join('\n')); process.exit(1); }
console.log('No broken images, links or files found.');
