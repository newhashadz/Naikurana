#!/usr/bin/env node
// Checks every post in content/<client>/queue.json before it is sent anywhere.   node src/check-content.mjs [client]
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, loadClients } from './config.mjs';
import { checkItem, holdsFor } from './rules.mjs';
import { captionFor } from './engine.mjs';

const clients = loadClients(), only = process.argv[2]; let bad = 0;
for (const c of Object.values(clients)) {
  const f = join(ROOT, 'content', c.id, 'queue.json'); if ((only && only !== c.id) || !existsSync(f)) continue;
  const items = JSON.parse(readFileSync(f, 'utf8')), keys = new Set(); let held = 0;
  for (const i of items) {
    const p = checkItem(i, c.rules);
    if (keys.has(i.key)) p.push('This key is used twice'); keys.add(i.key);
    if (/https?:|naikurana\.com/.test(i.captions.x || '')) p.push('No links in X posts: they cost about 13 times more');
    if ((i.captions.x || '').length > 270) p.push('The X text is too long');
    for (const n of Object.keys(c.platforms)) if (captionFor(i, n).endsWith('…')) p.push(`The ${n} caption gets cut off`);
    if (holdsFor(i).length) held++;
    if (p.length) { bad++; console.log(`✗ ${i.key}: ${p.join('; ')}`); }
  }
  console.log(`${c.name}: ${items.length} posts, ${items.length - held} ready to ask about, ${held} waiting for a paper or permission, ${bad} with problems`);
}
process.exitCode = bad ? 1 : 0;
