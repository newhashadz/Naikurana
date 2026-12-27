// Reads clients/*.json (one file per brand). Secrets come from the environment only.
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const PLATFORMS = ['youtube', 'instagram', 'facebook', 'linkedin', 'x', 'pinterest'];

export const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

export function normaliseClient(c) {
  if (!/^[a-z0-9-]{2,40}$/.test(c.id || '')) throw new Error('client id must be lowercase letters, digits and dashes');
  for (const p of Object.keys(c.platforms || {})) if (!PLATFORMS.includes(p)) throw new Error(`${c.id}: unknown platform ${p}`);
  for (const [p, v] of Object.entries(c.platforms || {})) if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(v.time || '')) throw new Error(`${c.id}: ${p} needs a time like 19:30`);
  for (const [d, t] of Object.entries(c.week || {})) if (!DAYS.includes(d) || !Array.isArray(t)) throw new Error(`${c.id}: week needs days like "mon": ["doctor"]`);
  return {
    name: c.id, postiz_group: c.name || c.id, utc_offset_minutes: 330, ask_time: '10:00', ask_days_ahead: 2, low_stock_below: 5,
    repost_every: 0, repost_after_days: 45, report_weekday: 1, report_time: '09:10', ...c,
    platforms: c.platforms || {},
    rules: { blocked: [], education_only: [], product_words: [], safety_line_any: [], never_link: [], ...(c.rules || {}) },
  };
}

export function loadClients(dir = join(ROOT, 'clients')) {
  const list = readdirSync(dir).filter((f) => f.endsWith('.json') && !f.startsWith('example')).map((f) => normaliseClient(JSON.parse(readFileSync(join(dir, f), 'utf8'))));
  return Object.fromEntries(list.map((c) => [c.id, c]));
}
