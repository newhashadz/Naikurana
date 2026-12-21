import { test, expect } from '@playwright/test';
// Only monthly packs are sold (the 15-day trial and 45-day packs were dropped on 2026-12-21).
const GONE = /NKR-0(15|45)|\b(15|45)[- ]days?\b|₹700\b|₹1,900\b/i;

test('dropped packs appear nowhere: pages, feeds, llms.txt', async ({ request }) => {
  for (const p of ['/', '/shop', '/shop/naikurana', '/shop/compare-packs', '/benefits', '/how-to-use', '/lp/3-months', '/lp/not-the-pod', '/lp/ask-a-doctor',
    '/feeds/google-merchant.xml', '/feeds/chatgpt-products.jsonl', '/llms.txt', '/llms-full.txt', '/sitemap.xml']) {
    const r = await request.get(p);
    expect(r.status(), p).toBe(200);
    expect((await r.text()).match(GONE)?.[0], p).toBeUndefined();
  }
});

test('old trial landing page goes to the shop and keeps ad tags', async ({ page }) => {
  await page.goto('/lp/sample?utm_source=test');
  await expect(page).toHaveURL(/\/shop\/naikurana\?utm_source=test/);
});

test('a dropped pack left in an old cart is removed, the rest stays', async ({ page }) => {
  await page.goto('/shop/naikurana');
  await page.evaluate(() => (window as any).nkCart.set([{ sku: 'NKR-015', qty: 1 }, { sku: 'NKR-030', qty: 1 }]));
  await page.goto('/cart');
  await expect(page.locator('#lines')).toContainText('no longer sold');
  await expect(page.locator('#lines')).toContainText('1 Month Pack');
  await expect(page.locator('#go')).toBeVisible();
  expect(await page.evaluate(() => (window as any).nkCart.get().map((x: any) => x.sku))).toEqual(['NKR-030']);
});

test('an old buy link for a dropped pack offers the current packs', async ({ page }) => {
  await page.goto('/checkout?sku=NKR-015');
  await expect(page.locator('#er')).toContainText('no longer sold');
  await expect(page.locator('#ol')).toContainText('Choose a pack');
  await expect(page.locator('#pay')).toBeDisabled();
});
