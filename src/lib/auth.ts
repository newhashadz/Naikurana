// Staff authentication and role-based access (Doc 50 §2).
// • Passwords: scrypt (N=2^15) with per-user salt. • Sessions: random 256-bit token in an HttpOnly,
//   SameSite=Strict cookie; only its SHA-256 is stored. • CSRF: per-session token on every admin form and
//   same-origin check on every unsafe request. • Lockout after 5 failed logins (15 min). • TOTP two-factor with
//   up to 5 authenticator apps per user, and an optional "trust this device for 30 days" cookie.
import crypto from 'node:crypto';
import { verifyTotp } from './totp';
import type { AstroCookies } from 'astro';
import { db, requireDb } from './db';
import { env, isProd } from './env';

export type Role = 'owner' | 'admin' | 'editor' | 'ops' | 'finance' | 'support' | 'viewer' | 'doctor';
export const ROLES: Role[] = ['owner', 'admin', 'editor', 'ops', 'finance', 'support', 'viewer', 'doctor'];
export const ROLE_LABEL: Record<Role, string> = {
  owner: 'Owner', admin: 'Admin', editor: 'Editor', ops: 'Ops (packing & dispatch)', finance: 'Finance', support: 'Support', viewer: 'Viewer (reports)', doctor: 'Doctor',
};

export type Perm =
  | 'dashboard' | 'orders.view' | 'orders.fulfil' | 'orders.refund' | 'pii.reveal' | 'products.edit' | 'prices.request' | 'prices.approve'
  | 'stock.edit' | 'coupons.edit' | 'customers.view' | 'leads.view' | 'content.edit' | 'content.publish' | 'content.legal_ok' | 'media.edit'
  | 'seo.edit' | 'nudges.edit' | 'reviews.moderate' | 'ai.run' | 'settings.edit' | 'users.manage' | 'audit.view' | 'consult.manage' | 'consult.own' | 'export';

const ALL: Perm[] = ['dashboard', 'orders.view', 'orders.fulfil', 'orders.refund', 'pii.reveal', 'products.edit', 'prices.request', 'prices.approve', 'stock.edit', 'coupons.edit',
  'customers.view', 'leads.view', 'content.edit', 'content.publish', 'content.legal_ok', 'media.edit', 'seo.edit', 'nudges.edit', 'reviews.moderate', 'ai.run',
  'settings.edit', 'users.manage', 'audit.view', 'consult.manage', 'export'];

export const PERMS: Record<Role, Perm[]> = {
  owner: ALL,
  admin: ALL.filter((p) => p !== 'content.legal_ok'),
  editor: ['dashboard', 'content.edit', 'media.edit', 'seo.edit', 'nudges.edit', 'reviews.moderate', 'ai.run'],
  ops: ['dashboard', 'orders.view', 'orders.fulfil', 'stock.edit'],
  finance: ['dashboard', 'orders.view', 'orders.refund', 'coupons.edit', 'prices.request', 'export', 'customers.view'],
  support: ['dashboard', 'orders.view', 'customers.view', 'leads.view', 'consult.manage'],
  viewer: ['dashboard'],
  doctor: ['consult.own'],
};
export const can = (role: Role | undefined, p: Perm) => !!role && PERMS[role]?.includes(p);
export const MFA_REQUIRED: Role[] = ['owner', 'admin', 'finance'];

export interface Staff {
  id: string; email: string; name: string; role: Role; mfa_enabled: boolean; mfa_secret: string | null; doctor_id: string | null; must_change_password: boolean;
}
export interface SessionInfo { user: Staff; csrf: string; mfaOk: boolean; sid: string }

const COOKIE = 'nk_admin';
const TRUST_COOKIE = 'nk_trust';
export const TRUST_DAYS = 30;
export const MAX_MFA_DEVICES = 5;
const sha256 = (s: string) => crypto.createHash('sha256').update(s).digest('hex');

// ───── passwords ─────
const SCRYPT = { N: 1 << 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
export async function hashPassword(pw: string) {
  const salt = crypto.randomBytes(16);
  const hash = await new Promise<Buffer>((res, rej) => crypto.scrypt(pw, salt, 64, SCRYPT, (e, k) => (e ? rej(e) : res(k))));
  return `scrypt$${SCRYPT.N}$${SCRYPT.r}$${SCRYPT.p}$${salt.toString('base64')}$${hash.toString('base64')}`;
}
export async function verifyPassword(pw: string, stored: string) {
  const [alg, N, r, p, salt, hash] = stored.split('$');
  if (alg !== 'scrypt') return false;
  const expected = Buffer.from(hash, 'base64');
  const got = await new Promise<Buffer>((res, rej) =>
    crypto.scrypt(pw, Buffer.from(salt, 'base64'), expected.length, { N: +N, r: +r, p: +p, maxmem: 64 * 1024 * 1024 }, (e, k) => (e ? rej(e) : res(k))));
  return crypto.timingSafeEqual(got, expected);
}
export function passwordProblem(pw: string) {
  if (pw.length < 12) return 'Use at least 12 characters.';
  if (!/[a-z]/i.test(pw) || !/\d/.test(pw)) return 'Use letters and at least one number.';
  if (/^(password|naikurana|admin)/i.test(pw)) return 'That password is too easy to guess.';
  return null;
}
// A fixed dummy hash so unknown emails take the same time as wrong passwords (no user enumeration).
let DUMMY: string | null = null;
const dummyHash = async () => (DUMMY ??= await hashPassword(crypto.randomBytes(12).toString('hex')));

// ───── sessions ─────
export async function login(email: string, password: string, ip: string, ua: string, trustToken?: string) {
  const sql = requireDb();
  const e = email.trim().toLowerCase();
  const [u] = await sql<(Staff & { password_hash: string; active: boolean; failed_logins: number; locked_until: Date | null })[]>`
    select * from staff_users where email = ${e} limit 1`;
  if (!u || !u.active) { await verifyPassword(password, await dummyHash()); return { ok: false as const, error: 'Email or password is wrong.' }; }
  if (u.locked_until && new Date(u.locked_until) > new Date()) return { ok: false as const, error: 'Too many attempts. Try again in 15 minutes.' };
  if (!(await verifyPassword(password, u.password_hash))) {
    const n = u.failed_logins + 1;
    await sql`update staff_users set failed_logins = ${n >= 5 ? 0 : n}, locked_until = ${n >= 5 ? new Date(Date.now() + 15 * 60_000) : null} where id = ${u.id}`;
    return { ok: false as const, error: 'Email or password is wrong.' };
  }
  await sql`update staff_users set failed_logins = 0, locked_until = null, last_login_at = now() where id = ${u.id}`;
  const token = crypto.randomBytes(32).toString('base64url');
  const csrf = crypto.randomBytes(24).toString('base64url');
  await sql`delete from staff_sessions where user_id = ${u.id} and expires_at < now()`;
  // A browser this user marked as trusted skips the 6-digit code (the password is still needed).
  const trusted = u.mfa_enabled && !!trustToken && (await isTrustedDevice(u.id, trustToken));
  await sql`insert into staff_sessions (id, user_id, csrf, mfa_ok, ip, user_agent, expires_at)
    values (${sha256(token)}, ${u.id}, ${csrf}, ${trusted}, ${ip}, ${ua.slice(0, 200)}, now() + interval '12 hours')`;
  return { ok: true as const, token, user: u as Staff, trusted };
}

export function setSessionCookie(cookies: AstroCookies, token: string) {
  cookies.set(COOKIE, token, { httpOnly: true, secure: isProd(), sameSite: 'strict', path: '/', maxAge: 12 * 3600 });
}
export function clearSessionCookie(cookies: AstroCookies) {
  cookies.delete(COOKIE, { path: '/' });
}

export async function getSession(cookies: AstroCookies): Promise<SessionInfo | null> {
  const token = cookies.get(COOKIE)?.value;
  const sql = db();
  if (!token || !sql || token.length > 100) return null;
  const sid = sha256(token);
  const rows = await sql<(Staff & { csrf: string; mfa_ok: boolean; active: boolean })[]>`
    select u.id, u.email, u.name, u.role, u.mfa_enabled, u.mfa_secret, u.doctor_id, u.must_change_password, u.active, s.csrf, s.mfa_ok
    from staff_sessions s join staff_users u on u.id = s.user_id
    where s.id = ${sid} and s.expires_at > now() limit 1`.catch(() => []);
  const r = rows[0];
  if (!r || !r.active) return null;
  // sliding expiry, at most once a minute
  sql`update staff_sessions set last_seen_at = now(), expires_at = now() + interval '12 hours' where id = ${sid} and last_seen_at < now() - interval '1 minute'`.catch(() => {});
  return { user: r, csrf: r.csrf, mfaOk: r.mfa_ok, sid };
}

export async function logout(cookies: AstroCookies) {
  const token = cookies.get(COOKIE)?.value;
  const sql = db();
  if (token && sql) await sql`delete from staff_sessions where id = ${sha256(token)}`.catch(() => {});
  clearSessionCookie(cookies);
}
export async function markMfaOk(sid: string) {
  await requireDb()`update staff_sessions set mfa_ok = true where id = ${sid}`;
}
export async function revokeAllSessions(userId: string) {
  const sql = requireDb();
  await sql`delete from staff_sessions where user_id = ${userId}`;
  await sql`delete from staff_trusted_devices where user_id = ${userId}`;
}

// ───── two-step: several authenticator apps per user ─────
/** Checks a 6-digit code against every confirmed authenticator of the user (and the original one, if not moved yet). */
export async function verifyMfaCode(userId: string, code: string) {
  const sql = requireDb();
  const devs = await sql<{ id: string; secret: string }[]>`select id, secret from staff_mfa_devices where user_id = ${userId} and confirmed`.catch(() => []);
  for (const d of devs) if (verifyTotp(d.secret, code)) {
    await sql`update staff_mfa_devices set last_used_at = now() where id = ${d.id}`;
    return true;
  }
  if (!devs.length) {
    const [u] = await sql<{ mfa_secret: string | null }[]>`select mfa_secret from staff_users where id = ${userId}`;
    if (u?.mfa_secret && verifyTotp(u.mfa_secret, code)) return true;
  }
  return false;
}

// ───── trusted devices ─────
export async function isTrustedDevice(userId: string, token: string) {
  if (!token || token.length > 100) return false;
  const sql = requireDb();
  const r = await sql`update staff_trusted_devices set last_used_at = now() where id = ${sha256(token)} and user_id = ${userId} and expires_at > now() returning id`.catch(() => []);
  return r.length > 0;
}
export async function trustThisDevice(cookies: AstroCookies, userId: string, ip: string, ua: string) {
  const sql = requireDb();
  const token = crypto.randomBytes(32).toString('base64url');
  await sql`delete from staff_trusted_devices where user_id = ${userId} and expires_at < now()`;
  await sql`insert into staff_trusted_devices (id, user_id, ip, user_agent, expires_at) values (${sha256(token)}, ${userId}, ${ip}, ${ua.slice(0, 200)}, now() + make_interval(days => ${TRUST_DAYS}))`;
  cookies.set(TRUST_COOKIE, token, { httpOnly: true, secure: isProd(), sameSite: 'strict', path: '/admin', maxAge: TRUST_DAYS * 86400 });
}
export const trustToken = (cookies: AstroCookies) => cookies.get(TRUST_COOKIE)?.value || '';
export const trustId = (token: string) => (token ? sha256(token) : '');

export function needsMfaStep(s: SessionInfo) {
  if (s.user.mfa_enabled) return !s.mfaOk;
  return false;
}
export function mustEnrollMfa(s: SessionInfo) {
  return !s.user.mfa_enabled && MFA_REQUIRED.includes(s.user.role) && (isProd() || env('ADMIN_REQUIRE_MFA') !== 'false');
}

export function checkCsrf(s: SessionInfo, token: string | null | undefined) {
  if (!token) return false;
  const a = Buffer.from(s.csrf), b = Buffer.from(String(token));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
