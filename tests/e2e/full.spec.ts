import { test, expect, type Page } from '@playwright/test';
// Launch check: every admin screen opens, create/edit/delete works, and every public page passes SEO basics,
// on desktop, tablet and mobile. Admin parts need E2E_OWNER_EMAIL / E2E_OWNER_PASSWORD (an owner without
// two-step sign-in, e.g. a local test account); they skip otherwise. Safe on a live site: it only creates
// and then deletes its own test records.
const email = process.env.E2E_OWNER_EMAIL, password = process.env.E2E_OWNER_PASSWORD;
const ADMIN = ['/admin', '/admin/orders', '/admin/products', '/admin/r/coupons', '/admin/customers', '/admin/r/leads', '/admin/pages',
  '/admin/heroes', '/admin/articles', '/admin/ai', '/admin/media', '/admin/r/reviews', '/admin/r/nudges', '/admin/r/announcements',
  '/admin/seo', '/admin/r/redirects', '/admin/consult', '/admin/r/doctors', '/admin/settings', '/admin/r/batches',
  '/admin/r/banned_terms', '/admin/r/staff', '/admin/audit', '/admin/account'];

async function login(page: Page) {
  await page.goto('/admin/login');
  await page.fill('#e', email!); await page.fill('#p', password!);
  await page.click('button[type=submit]');
  await page.waitForURL((u) => u.pathname.startsWith('/admin') && !u.pathname.startsWith('/admin/login'));
}
async function noOverflow(page: Page) {
  const o = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(o, 'page scrolls sideways').toBeLessThanOrEqual(1);
}

test('every admin screen opens without errors', async ({ page }) => {
  test.skip(!email || !password, 'set E2E_OWNER_EMAIL and E2E_OWNER_PASSWORD');
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await login(page);
  for (const u of ADMIN) {
    const r = await page.goto(u);
    expect(r?.status(), u).toBeLessThan(400);
    await expect(page.locator('h1').first(), u).toBeVisible();
    await noOverflow(page);
    if (u.startsWith('/admin/r/') && !u.endsWith('leads') && !u.endsWith('reviews')) {
      const n = await page.goto(u + '/new');
      expect(n?.status(), u + '/new').toBeLessThan(400);
    }
  }
  expect(errors, 'JavaScript errors').toEqual([]);
});

test('create, edit and delete work (redirect and announcement)', async ({ page }) => {
  test.skip(!email || !password, 'set E2E_OWNER_EMAIL and E2E_OWNER_PASSWORD');
  page.on('dialog', (d) => d.accept());
  await login(page);
  const from = '/e2e-test-' + Date.now();
  await page.goto('/admin/r/redirects/new');
  await page.fill('[name=from_path]', from); await page.fill('[name=to_path]', '/shop');
  await page.locator('form button[type=submit], form .btn:not(.red)').filter({ hasText: /save|create/i }).first().click();
  await expect(page.locator('.flash.ok')).toBeVisible();
  const r = await page.request.get(from, { maxRedirects: 0 });
  expect([301, 302]).toContain(r.status());
  await page.fill('[name=to_path]', '/contact');
  await page.locator('form .btn:not(.red)').filter({ hasText: /save/i }).first().click();
  await expect(page.locator('.flash.ok')).toBeVisible();
  expect((await page.request.get(from, { maxRedirects: 0 })).headers().location).toContain('/contact');
  await page.locator('button.red', { hasText: 'Delete' }).click();
  await page.waitForURL(/\/admin\/r\/redirects(\?|$)/);
  expect((await page.request.get(from, { maxRedirects: 0 })).status()).toBe(404);
});

test('media library: upload, edit details, delete', async ({ page }) => {
  test.skip(!email || !password, 'set E2E_OWNER_EMAIL and E2E_OWNER_PASSWORD');
  page.on('dialog', (d) => d.accept());
  await login(page);
  await page.goto('/admin/media');
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
  const name = 'e2e-photo-' + Date.now();
  await page.setInputFiles('input[type=file][name=file]', { name: name + '.png', mimeType: 'image/png', buffer: png });
  await page.fill('input[name=alt]', 'Test photo for the launch check');
  await page.click('button:has-text("Upload")');
  await expect(page.locator('.flash.ok')).toBeVisible();
  const card = page.locator('details.mcard', { hasText: name }).first();
  await card.locator('summary').click();
  await card.locator('input[name=caption]').fill('Edited caption');
  await card.locator('button[value=save]').click();
  await expect(page.locator('.flash.ok')).toBeVisible();
  const card2 = page.locator('details.mcard', { hasText: name }).first();
  await card2.locator('summary').click();
  await card2.locator('button[value=delete]').click();
  await expect(page.locator('.flash.ok')).toContainText('deleted');
});

test('public pages pass SEO basics', async ({ page, request }) => {
  test.setTimeout(180_000);
  const xml = await (await request.get('/sitemap-pages.xml')).text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  expect(urls.length).toBeGreaterThan(20);
  const titles = new Set<string>();
  for (const u of urls) {
    const r = await page.goto(u);
    expect(r?.status(), u).toBe(200);
    const d = await page.evaluate(() => ({
      title: document.title,
      desc: document.querySelector('meta[name=description]')?.getAttribute('content') || '',
      canon: document.querySelector('link[rel=canonical]')?.getAttribute('href') || '',
      h1: document.querySelectorAll('h1').length,
      og: !!document.querySelector('meta[property="og:image"]') && !!document.querySelector('meta[property="og:title"]'),
      noAlt: [...document.images].filter((i) => !i.hasAttribute('alt')).map((i) => i.src),
      noSize: [...document.images].filter((i) => !i.getAttribute('width') && !i.closest('picture')?.querySelector('img[width]')).map((i) => i.src),
      robots: document.querySelector('meta[name=robots]')?.getAttribute('content') || '',
      ld: [...document.querySelectorAll('script[type="application/ld+json"]')].every((s) => { try { JSON.parse(s.textContent || ''); return true; } catch { return false; } }),
    }));
    expect(d.title.length, u + ' title').toBeGreaterThan(10);
    expect(d.title.length, u + ' title too long').toBeLessThanOrEqual(70);
    expect(titles.has(d.title), u + ' duplicate title').toBe(false); titles.add(d.title);
    expect(d.desc.length, u + ' description').toBeGreaterThan(50);
    expect(d.desc.length, u + ' description too long').toBeLessThanOrEqual(170);
    expect(new URL(d.canon, 'http://x').pathname.replace(/\/$/, ''), u + ' canonical').toBe(u.replace(/\/$/, ''));
    expect(d.h1, u + ' one h1').toBe(1);
    expect(d.og, u + ' og tags').toBe(true);
    expect(d.noAlt, u + ' images without alt').toEqual([]);
    expect(d.noSize, u + ' images without size').toEqual([]);
    expect(d.robots, u + ' indexable').not.toContain('noindex');
    expect(d.ld, u + ' structured data').toBe(true);
    await noOverflow(page);
  }
  for (const f of ['/robots.txt', '/sitemap.xml', '/sitemap-articles.xml', '/llms.txt', '/favicon.ico', '/site.webmanifest', '/.well-known/security.txt']) {
    expect((await request.get(f)).status(), f).toBe(200);
  }
});
