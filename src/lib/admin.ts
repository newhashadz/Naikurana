// Admin page helpers: permission guard, CSRF-checked form handling, flash messages.
import type { AstroGlobal } from 'astro';
import { can, checkCsrf, type Perm, type SessionInfo } from './auth';
import { clientIp } from './ratelimit';

/** Returns the session, or a Response to return straight away (not signed in / no permission). */
export function guard(Astro: AstroGlobal, perm?: Perm | Perm[]): SessionInfo | Response {
  const s = Astro.locals.staff;
  if (!s) return Astro.redirect('/admin/login');
  if (perm && !(Array.isArray(perm) ? perm.some((p) => can(s.user.role, p)) : can(s.user.role, perm))) return new Response('You do not have access to this page.', { status: 403 });
  return s;
}
export const has = (s: SessionInfo, p: Perm) => can(s.user.role, p);
export const actor = (s: SessionInfo) => ({ id: s.user.id, label: `${s.user.name} <${s.user.email}>` });

/** Parses a POST form and verifies the CSRF token. Returns null for GET. */
export async function postForm(Astro: AstroGlobal, s: SessionInfo): Promise<FormData | Response | null> {
  if (Astro.request.method !== 'POST') return null;
  const ct = Astro.request.headers.get('content-type') || '';
  if (!/form-data|x-www-form-urlencoded/.test(ct)) return new Response('Bad request', { status: 400 });
  const fd = await Astro.request.formData();
  if (!checkCsrf(s, String(fd.get('_csrf') || ''))) return new Response('Your session expired. Please go back and reload the page.', { status: 403 });
  return fd;
}
export const ip = (Astro: AstroGlobal) => clientIp(Astro.request);
export const f = (fd: FormData, k: string, n = 500) => String(fd.get(k) ?? '').replace(/\u0000/g, '').trim().slice(0, n);
export const fnum = (fd: FormData, k: string) => { const v = String(fd.get(k) ?? '').trim(); return v === '' ? null : Number(v); };
export const fbool = (fd: FormData, k: string) => fd.get(k) === 'on' || fd.get(k) === 'true' || fd.get(k) === '1';
export const rupeesToPaise = (v: string) => { const n = Math.round(parseFloat(v.replace(/[₹,\s]/g, '')) * 100); return Number.isFinite(n) ? n : null; };
/** Redirect after POST with a one-line message shown at the top of the page. */
export const done = (Astro: AstroGlobal, path: string, msg: string, kind: 'ok' | 'err' = 'ok') => {
  const [p, hash] = path.split('#');
  return Astro.redirect(`${p}${p.includes('?') ? '&' : '?'}${kind}=${encodeURIComponent(msg)}${hash ? '#' + hash : ''}`, 303);
};
export const isUuid = (v: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
export const flash = (Astro: AstroGlobal) => ({ ok: Astro.url.searchParams.get('ok'), err: Astro.url.searchParams.get('err') });
