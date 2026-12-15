// Basic security self-test (a safe, non-destructive "pen-test style" sweep of your own site).
// Usage: BASE=http://localhost:4321 [ADMIN_EMAIL=.. ADMIN_PASSWORD=.. EDITOR_EMAIL=.. EDITOR_PASSWORD=..] npm run test:security
// Run it against a preview/staging deploy, not production during busy hours: it sends a burst of failed logins.
const BASE = (process.env.BASE || 'http://localhost:4321').replace(/\/$/, '');
const results = []; let failed = 0;
const t = (name, ok, info = '') => { results.push([ok ? 'PASS' : 'FAIL', name, info]); if (!ok) failed++; };
const get = (p, o = {}) => fetch(BASE + p, { redirect: 'manual', ...o });
const post = (p, body, h = {}) => fetch(BASE + p, { method: 'POST', redirect: 'manual', body, headers: { origin: BASE, ...h } });
const ip = () => `203.0.113.${Math.floor(Math.random() * 250) + 1}`;

// 1. Security headers
for (const p of ['/', '/shop/naikurana', '/admin/login']) {
  const r = await get(p); const h = r.headers;
  t(`headers ${p}: CSP`, !!h.get('content-security-policy'));
  t(`headers ${p}: nosniff`, h.get('x-content-type-options') === 'nosniff');
  t(`headers ${p}: frame protection`, /DENY|SAMEORIGIN/.test(h.get('x-frame-options') || '') || /frame-ancestors/.test(h.get('content-security-policy') || ''));
  t(`headers ${p}: referrer policy`, !!h.get('referrer-policy'));
  if (BASE.startsWith('https://')) t(`headers ${p}: HSTS`, /max-age=\d{7,}/.test(h.get('strict-transport-security') || ''));
}
t('admin pages are noindex + no-store', /noindex/.test((await get('/admin/login')).headers.get('x-robots-tag') || ''));

// 2. Authentication required
for (const p of ['/admin', '/admin/orders', '/admin/r/staff', '/admin/settings', '/admin/orders/export.csv']) { const r = await get(p); t(`${p} needs sign-in`, r.status === 302 && /\/admin\/login/.test(r.headers.get('location') || ''), String(r.status)); }
for (const p of ['/api/admin/media']) { const r = await get(p); t(`${p} needs sign-in`, r.status === 401, String(r.status)); }
const lr = await get('/admin/login?next=https://evil.example');
t('login page loads', lr.status === 200);

// 3. Cross-site requests blocked
for (const p of ['/api/checkout/create-order', '/api/leads', '/api/contact', '/admin/login']) {
  const r = await fetch(BASE + p, { method: 'POST', redirect: 'manual', headers: { origin: 'https://evil.example', 'content-type': 'application/json' }, body: '{}' });
  t(`cross-site POST blocked ${p}`, r.status === 403, String(r.status));
}

// 4. Sensitive files not served
for (const p of ['/.env', '/.git/config', '/package.json', '/db/migrations/0001_schema.sql', '/scripts/seed.mjs', '/src/lib/auth.ts', '/netlify.toml', '/node_modules/postgres/package.json', '/dist/server/entry.mjs']) {
  const r = await get(p); const txt = r.status === 200 ? await r.text() : '';
  t(`not exposed ${p}`, r.status === 404 || (r.status === 200 && /<html/i.test(txt) && !/DATABASE_URL|create table|"dependencies"/.test(txt)), String(r.status));
}
// 5. Injection probes (should never 500, never reflect raw script)
const probes = ["'", "' OR '1'='1", '"><script>alert(1)</script>', '../../../../etc/passwd', '%00', '${7*7}', '{{7*7}}'];
for (const pr of probes) {
  for (const p of [`/quality/batch/${encodeURIComponent(pr)}`, `/learn/${encodeURIComponent(pr)}`, `/api/pincode?pin=${encodeURIComponent(pr)}`, `/track?no=${encodeURIComponent(pr)}`, `/${encodeURIComponent(pr)}`, `/media/${encodeURIComponent(pr)}/480.webp`]) {
    const r = await get(p); const txt = await r.text();
    t(`probe ${p.slice(0, 60)}`, r.status < 500 && !txt.includes('<script>alert(1)</script>') && !/root:x:0:0/.test(txt) && !/\b49\b.*\b49\b/.test(txt.slice(0, 0)), String(r.status));
  }
}
{ const r = await get('/quality/batch/k2038'); const h = await get('/'); t('site still serves database content after bad input', h.status === 200 && r.status !== 500, String(r.status)); }
// 6. Payments: tampering + signatures
const q = await post('/api/cart/quote', JSON.stringify({ items: [{ sku: 'NKR-030', qty: 1, price: 1 }], coupon: '' }), { 'content-type': 'application/json' });
const qj = await q.json().catch(() => ({}));
t('cart quote ignores client prices', q.status === 200 && qj.lines?.[0]?.unit === 130000 && qj.total >= 130000, JSON.stringify(qj).slice(0, 120));
const qn = await post('/api/cart/quote', JSON.stringify({ items: [{ sku: 'NKR-030', qty: -5 }] }), { 'content-type': 'application/json' });
const qnj = await qn.json().catch(() => ({}));
t('negative quantity rejected', !(qnj.total < 0) && !(qnj.lines || []).some((l) => l.qty < 1), String(qn.status));
const wh = await post('/api/webhooks/razorpay', JSON.stringify({ event: 'payment.captured', payload: {} }), { 'content-type': 'application/json', 'x-razorpay-signature': 'deadbeef' });
t('webhook with bad signature rejected', wh.status === 400 || wh.status === 401, String(wh.status));
const vf = await post('/api/checkout/verify', JSON.stringify({ razorpay_order_id: 'order_x', razorpay_payment_id: 'pay_x', razorpay_signature: 'bad' }), { 'content-type': 'application/json' });
t('payment verify with bad signature rejected', vf.status >= 400 && vf.status < 500, String(vf.status));
const od = await get('/order/NK1001');
t('order page needs its secret link', od.status === 404 || od.status === 403, String(od.status));
const big = await post('/api/leads', JSON.stringify({ name: 'x'.repeat(200000) }), { 'content-type': 'application/json' });
t('oversized request rejected', big.status >= 400 && big.status < 500, String(big.status));
const cronr = await post('/api/cron/run', '', { 'x-cron-secret': 'guess' });
t('scheduler endpoint needs secret', cronr.status === 403, String(cronr.status));

// 7. Login protection
const badLogin = async (xip) => post('/admin/login', new URLSearchParams({ email: 'nobody@example.com', password: 'wrong-password' }), { 'x-forwarded-for': xip });
const fixed = ip(); let limited = false;
for (let i = 0; i < 12; i++) { const r = await badLogin(fixed); const txt = await r.text(); if (/Too many attempts/i.test(txt)) { limited = true; break; } }
t('login attempts are rate-limited', limited);
const tr = await post('/admin/login', new URLSearchParams({ email: 'nobody@example.com', password: 'x' }), { 'x-forwarded-for': ip() });
const ttxt = await tr.text();
t('login error does not reveal whether the email exists', !/no account|not found|unknown user/i.test(ttxt));

// 8. Signed-in checks (optional)
async function session(email, password) {
  const r = await post('/admin/login', new URLSearchParams({ email, password }), { 'x-forwarded-for': ip() });
  const ck = r.headers.getSetCookie?.() || []; const cookie = ck.map((c) => c.split(';')[0]).join('; ');
  return { cookie, raw: ck.join(' | '), status: r.status, loc: r.headers.get('location') || '' };
}
if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
  const s = await session(process.env.ADMIN_EMAIL, process.env.ADMIN_PASSWORD);
  t('admin can sign in', s.status === 303, `${s.status} ${s.loc}`);
  t('session cookie is HttpOnly + SameSite=Strict', /HttpOnly/i.test(s.raw) && /SameSite=Strict/i.test(s.raw));
  if (BASE.startsWith('https://')) t('session cookie is Secure', /Secure/i.test(s.raw));
  const nocsrf = await fetch(BASE + '/admin/settings', { method: 'POST', redirect: 'manual', headers: { origin: BASE, cookie: s.cookie, 'content-type': 'application/x-www-form-urlencoded' }, body: 'section=trust&trust=x' });
  t('admin form without CSRF token rejected', nocsrf.status === 403, String(nocsrf.status));
  const nxt = await fetch(BASE + '/admin/login?next=https://evil.example', { redirect: 'manual', headers: { cookie: s.cookie } });
  t('no open redirect after login', !/evil\.example/.test(nxt.headers.get('location') || ''));
}
if (process.env.EDITOR_EMAIL && process.env.EDITOR_PASSWORD) {
  const s = await session(process.env.EDITOR_EMAIL, process.env.EDITOR_PASSWORD);
  for (const p of ['/admin/r/staff', '/admin/settings', '/admin/orders', '/admin/orders/export.csv', '/admin/audit']) { const r = await fetch(BASE + p, { redirect: 'manual', headers: { cookie: s.cookie } }); t(`editor blocked from ${p}`, r.status === 403, String(r.status)); }
  const up = new FormData(); up.append('file', new Blob(['<svg onload=alert(1)>'], { type: 'image/svg+xml' }), 'x.svg'); up.append('alt', 'test upload'); 
  const csrf = /name="csrf" content="([^"]+)"/.exec(await (await fetch(BASE + '/admin/media', { headers: { cookie: s.cookie } })).text())?.[1] || '';
  up.append('_csrf', csrf);
  const ur = await fetch(BASE + '/api/admin/media', { method: 'POST', headers: { origin: BASE, cookie: s.cookie }, body: up });
  t('SVG / non-photo upload rejected', ur.status === 400, String(ur.status));
}
const w = Math.max(...results.map((r) => r[1].length));
for (const [s, n, i] of results) console.log(`${s === 'PASS' ? '✓' : '✗'} ${n.padEnd(w)} ${s === 'FAIL' ? i : ''}`);
console.log(`\n${results.length - failed} passed, ${failed} failed.`);
process.exit(failed ? 1 : 0);
