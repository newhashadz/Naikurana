import { test, expect } from '@playwright/test';
test('gallery has YouTube and Instagram buttons that open our own channels', async ({ page }) => {
  await page.goto('/gallery');
  const yt = page.locator('.chan .youtube a.btn'), ig = page.locator('.chan .instagram a.btn');
  await expect(yt).toHaveAttribute('href', /youtube\.com\/@Naikurana/i); await expect(ig).toHaveAttribute('href', /instagram\.com\/naikurana/i);
  for (const a of [yt, ig]) { await expect(a).toHaveAttribute('rel', /noopener/); await a.scrollIntoViewIfNeeded(); await expect(a).toBeVisible(); }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
});
test('adding a video needs the robot token', async ({ request }) => {
  const r = await request.post('/api/videos/add', { data: { url: 'https://www.instagram.com/reel/ABC12345678/', title: 'x' } });
  expect(r.status()).toBe(403);
});
