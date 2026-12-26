import { test, expect } from '@playwright/test';
// v3 additions: Products menu + page, social icons, scroll story, wandering pods, admin hero images, product details, enquiries badge.
test('menu has Products and the Products page lists the product', async ({ page, isMobile }) => {
  await page.goto('/');
  if (isMobile) { await page.click('#mb'); await page.locator('.mnav summary', { hasText: 'Products' }).click(); await expect(page.locator('.mnav a[href="/shop"]')).toBeVisible(); }
  else await expect(page.locator('.nav a.tl[href="/shop"]')).toHaveText(/Products/);
  await page.goto('/shop');
  await expect(page.locator('h1')).toHaveText('Naikurana Products');
  await expect(page.locator('form[data-pack]').first()).toBeVisible();
});
test('six social icons link out (footer), header strip on desktop', async ({ page, isMobile }) => {
  await page.goto('/');
  const foot = page.locator('.fbrand .soc a');
  await expect(foot).toHaveCount(6);
  for (const n of ['YouTube', 'Facebook', 'Instagram', 'Pinterest', 'LinkedIn', 'X']) await expect(page.locator(`.fbrand .soc a[aria-label="Naikurana on ${n}"]`)).toHaveAttribute('href', /^https:\/\//);
  if (!isMobile) await expect(page.locator('.util .soc a')).toHaveCount(6);
});
test('scroll story pins and steps through as you scroll', async ({ page }) => {
  await page.goto('/');
  const st = page.locator('.story');
  await expect(st).toHaveClass(/live/);
  const box = await st.evaluate((e) => ({ top: e.getBoundingClientRect().top + scrollY, h: e.offsetHeight, vh: innerHeight }));
  await page.evaluate((y) => scrollTo(0, y), box.top + 10);
  await page.waitForTimeout(600);
  await expect(page.locator('.story .st.on h3')).toHaveText('It grows on our farm');
  await page.evaluate((y) => scrollTo(0, y), box.top + (box.h - box.vh) * 0.99);
  await page.waitForTimeout(1500);
  await expect(page.locator('.story .st.on h3')).toHaveText('Into your warm cup');
});
test('wandering pods appear on the homepage only, and not with reduced motion', async ({ browser }) => {
  const ctx = await browser.newContext(); const page = await ctx.newPage();
  await page.goto('/'); await page.evaluate(() => scrollTo(0, 2500)); await page.waitForTimeout(1200);
  expect(await page.locator('#wander img').count()).toBeGreaterThan(0);
  await page.goto('/about'); expect(await page.locator('#wander').count()).toBe(0);
  await ctx.close();
  const rm = await browser.newContext({ reducedMotion: 'reduce' }); const p2 = await rm.newPage();
  await p2.goto('/'); await expect(p2.locator('.story')).not.toHaveClass(/live/); expect(await p2.locator('#wander img').count()).toBe(0);
  await rm.close();
});
const email = process.env.E2E_OWNER_EMAIL, password = process.env.E2E_OWNER_PASSWORD;
test('admin: hero images, product details and enquiries badge', async ({ page, isMobile }) => {
  test.skip(!email || !password || !!isMobile, 'set E2E_OWNER_EMAIL and E2E_OWNER_PASSWORD (account without two-step, test server only)');
  await page.goto('/admin/login');
  await page.fill('#e', email!); await page.fill('#p', password!); await page.click('button[type=submit]');
  await page.waitForURL(/\/admin(\?|$|\/)/);
  await expect(page.locator('.side nav a', { hasText: 'Enquiries' })).toBeVisible();
  await expect(page.locator('.side nav a', { hasText: 'Hero images' })).toBeVisible();
  await expect(page.locator('.side nav a', { hasText: 'Users and roles' })).toBeVisible();
  // swap the homepage hero to a library photo, publish, check the live page, then put it back
  await page.goto('/admin/heroes');
  const row = page.locator('form.hero-row').first();
  await expect(row.locator('h2')).toContainText('Homepage');
  await row.locator('input[name=image]').fill('farm');
  page.once('dialog', (d) => d.accept());
  await row.locator('button[value=publish]').click();
  await expect(page.locator('.flash.ok')).toContainText('live now');
  await page.goto('/'); await expect(page.locator('.hero-media img.bg')).toHaveAttribute('src', /\/(media|img)\//);
  expect(await page.locator('.hero-media source').count()).toBe(0);
  await page.goto('/admin/heroes');
  await page.locator('form.hero-row').first().locator('input[name=image]').fill('');
  page.once('dialog', (d) => d.accept());
  await page.locator('form.hero-row').first().locator('button[value=publish]').click();
  await page.goto('/'); expect(await page.locator('.hero-media source').count()).toBe(1);
  // product description + details
  await page.goto('/admin/products');
  await page.fill('textarea[name=description]', 'De-haired Naikurana seed from our farm in Kannur, made into a simple health drink.');
  await page.fill('input[name=d_storage]', 'Cool, dry place.');
  await page.locator('form:has(textarea[name=description]) button.btn.sm', { hasText: 'Save' }).click();
  await expect(page.locator('.flash.ok')).toBeVisible();
  await page.goto('/shop/naikurana');
  await expect(page.locator('.pdesc')).toContainText('De-haired Naikurana seed');
  await expect(page.locator('.pdet')).toContainText('Cool, dry place.');
  await expect(page.locator('.pdet')).not.toContainText('[');
});
