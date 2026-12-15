// Creates (or resets) the first owner account.  Usage:
//   DATABASE_URL=... npm run admin:create -- owner@example.com "Owner Name"
// Prints a one-time password. The owner must change it and set up two-step sign-in on first login.
import postgres from 'postgres';
import crypto from 'node:crypto';
const url = process.env.DATABASE_URL || process.env.NETLIFY_DATABASE_URL;
if (!url) { console.error('Set DATABASE_URL first.'); process.exit(1); }
const [email, name = 'Owner', role = 'owner'] = process.argv.slice(2);
if (!email || !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(email)) { console.error('Usage: npm run admin:create -- you@example.com "Your Name" [role]'); process.exit(1); }
const sql = postgres(url, { ssl: /localhost|127\.0\.0\.1/.test(url) ? false : 'require', prepare: false });
const pw = process.env.ADMIN_PASSWORD || crypto.randomBytes(12).toString('base64url') + '7';
const salt = crypto.randomBytes(16); const N = 1 << 15;
const hash = crypto.scryptSync(pw, salt, 64, { N, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
const stored = `scrypt$${N}$8$1$${salt.toString('base64')}$${hash.toString('base64')}`;
await sql`insert into staff_users (email, name, role, password_hash, must_change_password) values (${email.toLowerCase()}, ${name}, ${role}, ${stored}, ${!process.env.ADMIN_PASSWORD})
  on conflict (email) do update set password_hash = excluded.password_hash, role = excluded.role, active = true, failed_logins = 0, locked_until = null, must_change_password = excluded.must_change_password`;
console.log(`\n  Admin ready: ${email} (${role})\n  Password: ${pw}\n  Sign in at /admin/login, then change it under My account.\n`);
await sql.end();
