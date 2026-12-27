#!/usr/bin/env node
// Makes the running autopilot match a client's posting folder. Only what is in the folder can be posted. Safe to run again.
//   AUTOPILOT_URL=https://social.example.com/autopilot STUDIO_TOKEN=... node src/import.mjs naikurana /path/ready-to-post
// The subfolder a file sits in (poster, doctor, animated, farm, long) is its kind in the weekly plan.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, basename } from 'node:path';
import { ROOT } from './config.mjs';

const [client, folder] = process.argv.slice(2), { AUTOPILOT_URL: url, STUDIO_TOKEN: token } = process.env;
if (!client || !folder || !url || !token) { console.error('Usage: AUTOPILOT_URL=... STUDIO_TOKEN=... node src/import.mjs <client> <posting folder>'); process.exit(2); }
const call = async (path, opt = {}) => { const r = await fetch(url.replace(/\/$/, '') + path, { ...opt, headers: { authorization: `Bearer ${token}`, ...opt.headers } }); const j = await r.json().catch(() => ({})); return { ok: r.ok, status: r.status, ...(Array.isArray(j) ? { list: j } : j) }; };

const files = new Map(); // file name → { path, type }
for (const d of readdirSync(folder, { withFileTypes: true })) if (d.isDirectory()) for (const f of readdirSync(join(folder, d.name))) if (/\.(mp4|jpe?g|png|webp)$/i.test(f)) files.set(f, { path: join(folder, d.name, f), type: d.name });
if (!files.size) { console.error('The posting folder is empty, so nothing was changed.'); process.exit(1); }

const have = await call(`/items/${client}`); if (!have.ok) { console.error(`The autopilot answered ${have.status}`); process.exit(1); }
const live = new Map(have.list.map((i) => [i.key, i])), used = new Set(), keep = new Set(); let sent = 0, same = 0, out = 0, failed = 0, pos = 0;
for (const raw of JSON.parse(readFileSync(join(ROOT, 'content', client, 'queue.json'), 'utf8'))) {
  const names = [...raw.media, ...(raw.cover ? [raw.cover] : [])]; pos++;
  if (!raw.media.every((m) => files.has(m))) continue; // not in the folder: not for posting
  names.forEach((n) => used.add(n)); keep.add(raw.key);
  const item = { ...raw, type: files.get(raw.media[0]).type, pos }, old = live.get(item.key);
  try {
    if (old && !['queued', 'parked'].includes(old.status)) { same++; continue; } // already asked, approved or posted
    let changed = false;
    for (const n of names) {
      const f = files.get(n); if (!f) throw new Error(`${n} is missing from the folder`);
      const bytes = statSync(f.path).size, there = await call(`/media/${n}`); if (there.ok && there.bytes === bytes) continue;
      const r = await call(`/media/${n}`, { method: 'PUT', body: readFileSync(f.path), headers: { 'content-length': String(bytes) } }); if (!r.ok) throw new Error(`${n}: ${r.error || r.status}`); changed = true;
    }
    const sig = createHash('sha256').update(JSON.stringify(item)).digest('hex');
    if (old?.status === 'queued' && (old.edited || old.sig === sig)) { if (changed) { sent++; console.log(`✓ ${item.key} (new file)`); } else same++; continue; }
    const r = await call(`/items/${client}`, { method: 'POST', body: JSON.stringify(item) }); if (!r.ok) throw new Error(r.error || r.problems?.join('; ') || r.status);
    sent++; console.log(`✓ ${item.type}: ${item.key}${r.holds?.length ? ` (on hold: ${r.holds.join('; ')})` : ''}`);
  } catch (e) { failed++; console.log(`✗ ${item.key}: ${e.message}`); }
}
for (const i of have.list) if (!keep.has(i.key) && !i.repost_of && ['queued', 'asked'].includes(i.status)) { const r = await call(`/items/${client}/${i.key}`, { method: 'DELETE' }); if (r.ok) { out++; console.log(`– ${i.key} taken out of the line`); } else { failed++; console.log(`✗ ${i.key}: ${r.error}`); } }
for (const f of files.keys()) if (!used.has(f)) console.log(`? ${basename(f)} has no caption in queue.json yet`);
console.log(`${sent} sent, ${same} unchanged, ${out} taken out, ${failed} failed`); process.exitCode = failed ? 1 : 0;
