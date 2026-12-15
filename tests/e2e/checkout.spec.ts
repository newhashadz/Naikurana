import { test, expect } from '@playwright/test';
// Needs the server in test mode (RAZORPAY_MOCK=1, never on the live site). Skips itself otherwise.
test('buy a pack: cart → checkout → paid order page', async ({ page, request }) => {
  const probe = await request.post('/api/checkout/create-order', { data: {}, headers: { origin: test.info().project.use.baseURL! } });
  test.skip(probe.status() === 503, 'online payments not configured on this server');
  await page.goto('/shop/naikurana');
  await page.locator('form[data-pack] input[name=sku]').first().check({ force: true });
  await page.locator('form[data-pack] button[type=submit]').first().click();
  await expect(page.locator('body')).toContainText('Added to your cart');
  await page.goto('/cart');
  await expect(page.locator('main')).toContainText('Naikurana');
  await page.goto('/checkout');
  await page.fill('#name', 'Test Buyer');
  await page.fill('#phone', '9876543210');
  await page.fill('#email', 'buyer@example.com');
  await page.fill('#line1', '12 Test Street');
  await page.fill('#city', 'Kannur');
  await page.fill('#pincode', '670593');
  await page.selectOption('#state', 'Kerala');
  await page.check('#consent');
  await expect(page.locator('#tt')).not.toHaveText('₹0');
  const key = await (await request.post('/api/cart/quote', { data: { items: [{ sku: 'NKR-030', qty: 1 }] }, headers: { origin: test.info().project.use.baseURL! } })).json();
  expect(key.ok).toBeTruthy();
  await page.click('#pay');
  await page.waitForURL(/\/order\//, { timeout: 20_000 });
  await expect(page.locator('body')).toContainText(/Thank you|payment received|Paid/i);
});
