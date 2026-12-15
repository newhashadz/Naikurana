import { test, expect } from '@playwright/test';
// Needs an editor account: E2E_EDITOR_EMAIL / E2E_EDITOR_PASSWORD (skips otherwise). Uses a fresh draft page, never a live one.
const email = process.env.E2E_EDITOR_EMAIL, password = process.env.E2E_EDITOR_PASSWORD;
test('editor creates a draft page with the visual editor and previews it', async ({ page, isMobile }) => {
  test.skip(!email || !password || !!isMobile, 'set E2E_EDITOR_EMAIL and E2E_EDITOR_PASSWORD');
  await page.goto('/admin/login');
  await page.fill('#e', email!); await page.fill('#p', password!);
  await page.click('button[type=submit]');
  await page.waitForURL(/\/admin(\?|$|\/)/);
  await page.goto('/admin/pages');
  const title = 'E2E draft ' + Date.now();
  await page.fill('input[name=title]', title);
  await page.selectOption('select[name=template]', 'info');
  await page.click('text=Create draft');
  await page.waitForURL(/\/admin\/pages\/[0-9a-f-]{36}/);
  const first = page.locator('#blocked details.blk').first();
  await first.locator('input').nth(1).fill('Hello from the visual editor');
  await page.locator('#blocked select').last().selectOption('callout');
  await page.click('text=+ Add section');
  await expect(page.locator('#blocked details.blk')).toHaveCount(6);
  await page.click('button[value=save]');
  await expect(page.locator('.flash.ok')).toBeVisible();
  const url = page.url().split('?')[0];
  const slug = await page.locator('input[name=slug]').inputValue();
  const preview = await page.request.get('/' + slug + '?preview=1');
  expect(await preview.text()).toContain('Hello from the visual editor');
  const anon = await page.context().browser()!.newContext();
  const ap = await anon.newPage();
  const r = await ap.goto('/' + slug);
  expect(r?.status()).toBe(404); // drafts are not public
  await anon.close();
});
