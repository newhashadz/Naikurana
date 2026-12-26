import postgres from 'postgres';
import { databaseUrl } from './env';

type Sql = ReturnType<typeof postgres>;
let client: Sql | null = null;
let failedAt = 0;
let lastErrorAt = 0;
/** True when a read fell back to built-in content since `t` (used to keep such pages out of the page cache). */
export const dbFailedSince = (t: number) => lastErrorAt >= t || (failedAt > 0 && Date.now() - failedAt < 20_000);

/** Shared Postgres client, or null when no database is configured (public pages then use built-in seed content). */
export function db(): Sql | null {
  const url = databaseUrl();
  if (!url) return null;
  if (client) return client;
  const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
  client = postgres(url, {
    max: 4,
    idle_timeout: 20,
    connect_timeout: 8,
    prepare: false, // safe behind PgBouncer / Neon / Supabase poolers
    ssl: local ? false : 'require',
    onnotice: () => {},
    transform: { undefined: null },
  });
  return client;
}

/** Runs a read and returns `fallback` if the database is missing or unreachable (keeps public pages up). */
export async function safeRead<T, F = T>(fn: (sql: Sql) => PromiseLike<T>, fallback: F): Promise<T | F> {
  const sql = db();
  if (!sql || Date.now() - failedAt < 15_000) return fallback;
  try {
    return await fn(sql);
  } catch (e) {
    lastErrorAt = Date.now();
    // Only connection problems pause the database for 15 s; a bad query (e.g. odd user input) must not.
    const code = String((e as { code?: string }).code || '');
    const connection = /^(08|57P|53)/.test(code) || /ECONN|ETIMEDOUT|ENOTFOUND|CONNECT_TIMEOUT|CONNECTION_|EAI_AGAIN/.test(code + ' ' + (e as Error).message);
    if (connection) failedAt = Date.now();
    console.error('[db] read failed, using fallback:', (e as Error).message);
    return fallback;
  }
}

export function requireDb(): Sql {
  const sql = db();
  if (!sql) throw new Response('Database is not configured', { status: 503 });
  return sql;
}
export type { Sql };
