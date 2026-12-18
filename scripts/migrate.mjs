// Applies db/migrations/*.sql in order, once each. Usage: DATABASE_URL=... npm run db:migrate
import fs from 'node:fs';
import path from 'node:path';
import postgres from 'postgres';

const url = process.env.DATABASE_URL || process.env.NETLIFY_DATABASE_URL;
if (!url) {
  if (process.argv.includes('--optional')) { console.log('No DATABASE_URL: skipping migrations (the site will use its built-in content).'); process.exit(0); }
  console.error('Set DATABASE_URL (or NETLIFY_DATABASE_URL).'); process.exit(1);
}
const sql = postgres(url, { max: 1, onnotice: () => {}, ssl: /localhost|127\.0\.0\.1/.test(url) ? false : 'require' });
const dir = path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'db', 'migrations');
await sql`create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())`;
const done = new Set((await sql`select name from schema_migrations`).map((r) => r.name));
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.sql')).sort()) {
  if (done.has(f)) continue;
  const text = fs.readFileSync(path.join(dir, f), 'utf8');
  await sql.begin(async (tx) => { await tx.unsafe(text); await tx`insert into schema_migrations(name) values (${f})`; });
  console.log('applied', f);
}
// Run every time (idempotent): e.g. keep Supabase's public API locked out of new tables too.
const always = path.join(dir, '..', 'always');
if (fs.existsSync(always)) for (const f of fs.readdirSync(always).filter((f) => f.endsWith('.sql')).sort()) await sql.unsafe(fs.readFileSync(path.join(always, f), 'utf8'));
console.log('migrations up to date');
await sql.end();
