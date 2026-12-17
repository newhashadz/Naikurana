import { test, expect } from '@playwright/test';
const PAGES = ['/', '/benefits', '/benefits/mens-health', '/benefits/womens-health', '/how-to-use', '/shop/naikurana', '/shop/compare-packs', '/quality', '/about', '/faq', '/contact', '/learn', '/consult', '/consult/book', '/policies/privacy', '/policies/terms', '/policies/refunds', '/policies/shipping', '/cart', '/track', '/gallery', '/real-naikurana'];

for (const path of PAGES) {
  test(`page ${path} renders cleanly`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !/razorpay|googletagmanager|net::ERR_/i.test(m.text())) errors.push(m.text()); });
    const res = await page.goto(path, { waitUntil: 'load' });
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1').first()).toBeVisible();
    expect(await page.locator('h1').count()).toBe(1);
    // Scroll through the page so lazy images load, then check every image decoded.
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } window.scrollTo(0, 0); });
    await page.waitForLoadState('networkidle');
    const broken = await page.evaluate(() => [...document.images].filter((i) => i.complete && i.naturalWidth === 0 && i.getAttribute('src')).map((i) => i.getAttribute('src')));
    expect(broken, 'broken images').toEqual([]);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, 'no sideways scrolling').toBeLessThanOrEqual(1);
    expect(errors, 'no script errors').toEqual([]);
  });
}

test('home page is light: small HTML, little JavaScript', async ({ page }) => {
  let js = 0; let html = 0;
  page.on('response', async (r) => { const t = r.headers()['content-type'] || ''; const len = Number(r.headers()['content-length'] || (await r.body().catch(() => Buffer.alloc(0))).length); if (t.includes('javascript')) js += len; if (t.includes('text/html')) html += len; });
  await page.goto('/', { waitUntil: 'networkidle' });
  expect(html).toBeLessThan(160_000);
  expect(js).toBeLessThan(60_000);
});

test('reduced motion: no drifting shapes', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto('/');
  await page.evaluate(() => window.scrollTo(0, 2500));
  await page.waitForTimeout(400);
  expect(await page.locator('.drift i, #wander img').count()).toBe(0);
  await ctx.close();
});

test('wandering pods appear with normal motion', async ({ page, isMobile }) => {
  test.skip(!!isMobile, 'desktop check is enough');
  await page.goto('/');
  await page.evaluate(async () => { for (let y = 0; y < 4000; y += 400) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 80)); } });
  expect(await page.locator('#wander img, .drift i').count()).toBeGreaterThan(0);
});

test('structured data is valid JSON on key pages', async ({ page }) => {
  for (const p of ['/', '/shop/naikurana', '/benefits/mens-health', '/faq']) {
    await page.goto(p);
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(blocks.length).toBeGreaterThan(0);
    for (const b of blocks) expect(() => JSON.parse(b)).not.toThrow();
  }
});
