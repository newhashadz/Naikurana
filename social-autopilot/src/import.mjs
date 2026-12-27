#!/usr/bin/env node
// Sends a client's queue and its files to the running autopilot. Safe to run again: posts it already has are skipped.
//   AUTOPILOT_URL=https://social.example.com/autopilot STUDIO_TOKEN=... node src/import.mjs naikurana /folder/with/media [/another/folder]
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './config.mjs';

const [client, ...dirs] = process.argv.slice(2), { AUTOPILOT_URL: url, STUDIO_TOKEN: token } = process.env;
if (!client || !dirs.length || !url || !token) { console.error('Usage: AUTOPILOT_URL=... STUDIO_TOKEN=... node src/import.mjs <client> <media folder> [more folders]'); process.exit(2); }
const call = async (path, opt = {}) => { const r = await fetch(url.replace(/\/$/, '') + path, { ...opt, headers: { authorization: `Bearer ${token}`, ...opt.headers } }); const j = await r.json().catch(() => ({})); return { ok: r.ok, status: r.status, ...(Array.isArray(j) ? { list: j } : j) }; };

const have = await call(`/items/${client}`); if (!have.ok) { console.error(`The autopilot answered ${have.status}`); process.exit(1); }
const known = new Set(have.list.map((i) => i.key)); let sent = 0, skipped = 0, failed = 0;
for (const item of JSON.parse(readFileSync(join(ROOT, 'content', client, 'queue.json'), 'utf8'))) {
  if (known.has(item.key)) { skipped++; continue; }
  try {
    for (const name of [...item.media, ...(item.cover ? [item.cover] : [])]) {
      const file = dirs.map((d) => join(d, name)).find(existsSync); if (!file) throw new Error(`${name} was not found`);
      const r = await call(`/media/${name}`, { method: 'PUT', body: readFileSync(file), headers: { 'content-length': String(statSync(file).size) } }); if (!r.ok) throw new Error(`${name}: ${r.error || r.status}`);
    }
    const r = await call(`/items/${client}`, { method: 'POST', body: JSON.stringify(item) }); if (!r.ok) throw new Error(r.error || r.problems?.join('; ') || r.status);
    sent++; console.log(`✓ ${item.key}${r.holds?.length ? ` (on hold: ${r.holds.join('; ')})` : ''}`);
  } catch (e) { failed++; console.log(`✗ ${item.key}: ${e.message}`); }
}
console.log(`${sent} sent, ${skipped} already there, ${failed} failed`); process.exitCode = failed ? 1 : 0;
