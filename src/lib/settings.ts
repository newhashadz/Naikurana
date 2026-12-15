import { DEFAULT_SETTINGS } from '../data/settings.js';
import { db, safeRead } from './db';

export type Settings = typeof DEFAULT_SETTINGS;
let cache: { at: number; value: Settings } | null = null;
const TTL = 30_000;

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
function merge<T>(base: T, over: unknown): T {
  if (!isObj(base) || !isObj(over)) return (over === undefined ? base : over) as T;
  const out: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(over)) out[k] = k in out ? merge((base as Record<string, unknown>)[k], v) : v;
  return out as T;
}

export async function getSettings(): Promise<Settings> {
  if (cache && Date.now() - cache.at < TTL) return cache.value;
  const rows = await safeRead((sql) => sql<{ key: string; value: unknown }[]>`select key, value from settings`, []);
  let value = structuredClone(DEFAULT_SETTINGS) as Settings;
  for (const r of rows) if (r.key in value) (value as Record<string, unknown>)[r.key] = merge((value as Record<string, unknown>)[r.key], r.value);
  cache = { at: Date.now(), value };
  return value;
}

export async function saveSetting(key: keyof Settings, value: unknown, by: string) {
  const sql = db();
  if (!sql) throw new Error('Database is not configured');
  await sql`insert into settings (key, value, updated_by) values (${key}, ${sql.json(value as never)}, ${by})
    on conflict (key) do update set value = excluded.value, updated_at = now(), updated_by = excluded.updated_by`;
  cache = null;
}
export const clearSettingsCache = () => { cache = null; };
