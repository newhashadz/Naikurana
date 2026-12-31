import { defineMiddleware } from 'astro:middleware';
import { safeRead, db } from './lib/db';
import { getSession, needsMfaStep, mustEnrollMfa, can } from './lib/auth';
import { isProd } from './lib/env';
import { clientIp } from './lib/ratelimit';
import { isProbe, strike, isBlocked } from './lib/shield';
import { cacheable, cached, cacheGeneration, flushPages, isRefresh, keep } from './lib/pagecache';

// Security headers for every response (CSP allows only our own scripts plus Razorpay Checkout and YouTube embeds).
function securityHeaders(h: Headers, admin: boolean) {
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' https://checkout.razorpay.com https://www.googletagmanager.com https://*.clarity.ms https://c.bing.com https://connect.facebook.net",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://*.razorpay.com https://i.ytimg.com https://*.google-analytics.com https://*.googletagmanager.com https://*.g.doubleclick.net https://*.clarity.ms https://c.bing.com https://www.facebook.com",
    "font-src 'self'",
    "media-src 'self'",
    "connect-src 'self' https://*.razorpay.com https://lumberjack.razorpay.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.g.doubleclick.net https://*.clarity.ms https://c.bing.com https://www.facebook.com https://connect.facebook.net",
    "frame-src https://api.razorpay.com https://checkout.razorpay.com https://www.youtube-nocookie.com https://www.youtube.com https://www.instagram.com https://www.facebook.com https://www.google.com",
    "object-src 'none'", "base-uri 'self'", "form-action 'self'", admin ? "frame-ancestors 'none'" : "frame-ancestors 'self'",
    'upgrade-insecure-requests',
  ].join('; ');
  h.set('Content-Security-Policy', csp);
  h.set('X-Content-Type-Options', 'nosniff');
  h.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  h.set('X-Frame-Options', admin ? 'DENY' : 'SAMEORIGIN');
  h.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(self "https://checkout.razorpay.com")');
  h.set('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  if (isProd()) h.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
  if (admin) { h.set('X-Robots-Tag', 'noindex, nofollow'); h.set('Cache-Control', 'private, no-store'); h.set('Netlify-CDN-Cache-Control', 'no-store'); }
}

let redirectCache: { at: number; map: Map<string, { to: string; code: number }> } | null = null;
async function redirects() {
  if (redirectCache && Date.now() - redirectCache.at < 60_000) return redirectCache.map;
  if (redirectCache) { const old = redirectCache; old.at = Date.now(); void loadRedirects(); return old.map; } // refresh in the background
  return loadRedirects();
}
async function loadRedirects() {
  const rows = await safeRead((sql) => sql<{ from_path: string; to_path: string; code: number }[]>`select from_path, to_path, code from redirects where active`, []);
  redirectCache = { at: Date.now(), map: new Map(rows.map((r) => [r.from_path.toLowerCase(), { to: r.to_path, code: r.code }] as [string, { to: string; code: number }])) };
  return redirectCache.map;
}
export const clearRedirectCache = () => { redirectCache = null; flushPages(); };

const plain = (body: string, status: number) => {
  const h = new Headers({ 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' });
  securityHeaders(h, false);
  return new Response(body, { status, headers: h });
};

const ADMIN_OPEN = ['/admin/login', '/admin/logout'];
const UNSAFE = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export const onRequest = defineMiddleware(async (ctx, next) => {
  const url = ctx.url;
  const path = url.pathname;
  const isAdmin = path === '/admin' || path.startsWith('/admin/') || path.startsWith('/api/admin/');

  // Bot shield: scanner probes get a tiny 404 (no page render, no database work); IPs that keep probing are
  // blocked from /admin and /api for an hour. Overlong URLs are refused outright.
  const ip = clientIp(ctx.request);
  if (path.length > 2048 || url.search.length > 4096) return plain('URI too long', 414);
  if (isProbe(path)) {
    if (strike(ip)) console.warn(`[shield] blocked ${ip} for 1 hour after repeated probes (last: ${path.slice(0, 120)})`);
    return plain('Not found', 404);
  }
  if ((isAdmin || path.startsWith('/api/')) && !path.startsWith('/api/webhooks/') && isBlocked(ip)) return plain('Forbidden', 403);

  // Same-origin check for every unsafe request except signed webhooks/cron (they carry their own HMAC/secret).
  if (UNSAFE.has(ctx.request.method) && !path.startsWith('/api/webhooks/') && !path.startsWith('/api/cron/')) {
    const origin = ctx.request.headers.get('origin');
    const host = ctx.request.headers.get('x-forwarded-host') || ctx.request.headers.get('host');
    if (origin && host && new URL(origin).host !== host) return new Response('Cross-site request blocked', { status: 403 });
  }

  if (!isAdmin && !path.startsWith('/api/') && ctx.request.method === 'GET') {
    // Normalise: lowercase + no trailing slash (one URL per page for SEO)
    if (path.length > 1 && (path.endsWith('/') || /[A-Z]/.test(path)) && !/^\/(media|_|order\/|consult\/booking\/)/.test(path)) {
      return ctx.redirect(path.replace(/\/+$/, '').toLowerCase() + url.search, 301);
    }
    const r = (await redirects()).get(path.toLowerCase());
    if (r) {
      db() && db()!`update redirects set hits = hits + 1 where from_path = ${path.toLowerCase()}`.catch(() => {});
      return ctx.redirect(r.to + (r.to.includes('?') ? '' : url.search), r.code as 301);
    }
  }

  // Public pages: send the finished copy at once when there is one (see lib/pagecache.ts).
  const useCache = !isAdmin && cacheable(ctx.request, url);
  if (useCache && !isRefresh(ctx.request)) {
    const hit = cached(path);
    if (hit) return hit;
  }
  const gen = cacheGeneration(), startedAt = Date.now();

  if (isAdmin) {
    const s = await getSession(ctx.cookies);
    ctx.locals.staff = s;
    if (!ADMIN_OPEN.includes(path)) {
      if (!s) {
        if (path.startsWith('/api/admin/')) return new Response(JSON.stringify({ error: 'UNAUTHENTICATED' }), { status: 401, headers: { 'content-type': 'application/json' } });
        return ctx.redirect('/admin/login?next=' + encodeURIComponent(path), 302);
      }
      if (needsMfaStep(s) && path !== '/admin/mfa') return ctx.redirect('/admin/mfa', 302);
      if (!needsMfaStep(s) && mustEnrollMfa(s) && !['/admin/account', '/admin/mfa'].includes(path)) return ctx.redirect('/admin/account?enroll=1', 302);
      if (!needsMfaStep(s) && s.user.must_change_password && !['/admin/account', '/admin/mfa', '/admin/logout'].includes(path)) return ctx.redirect('/admin/account', 302);
      if (s.user.role === 'doctor' && !path.startsWith('/admin/consult') && !['/admin/account', '/admin/mfa', '/admin'].includes(path) && !path.startsWith('/api/admin/consult'))
        return new Response('Not allowed for your role', { status: 403 });
      if (path === '/admin' && s.user.role === 'doctor') return ctx.redirect('/admin/consult', 302);
      if (path === '/admin' && !can(s.user.role, 'dashboard')) return new Response('Not allowed', { status: 403 });
    }
  }

  const res = await next();
  const h = res.headers;
  securityHeaders(h, isAdmin);
  if (path.startsWith('/api/') && !h.has('Cache-Control')) { h.set('Cache-Control', 'no-store'); h.set('Netlify-CDN-Cache-Control', 'no-store'); }
  return useCache ? keep(path, res, gen, startedAt) : res;
});
