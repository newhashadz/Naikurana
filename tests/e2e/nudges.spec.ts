import { test, expect, type Page } from '@playwright/test';
// The guide popup must sit fully on screen at every size. The nudge list and the lead call are faked, so nothing is saved.
const GUIDE = {
  id: '00000000-0000-4000-8000-000000000001', kind: 'popup', title: 'Free: Kerala Health Food Guide',
  body: '20 foods and habits for energy, strength and family health. We send it on WhatsApp.', cta_label: 'Send me the guide', cta_url: '',
  trigger: 'time', trigger_value: 0, audience: 'all', utm_match: null, device: 'all', frequency: 'always', collect_lead: true, priority: 3,
};
async function open(page: Page, width: number, height: number) {
  await page.setViewportSize({ width, height });
  await page.route('**/api/nudges*', (r) => r.fulfill({ json: r.request().method() === 'GET' ? { nudges: [GUIDE] } : { ok: true } }));
  await page.goto('/learn');
  const box = page.locator('.ndg-popup.on');
  await expect(box).toBeVisible();
  await box.evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)));
  return box;
}

for (const [w, h] of [[320, 568], [360, 740], [393, 851], [430, 932], [740, 360], [820, 1180], [1366, 768]]) {
  test(`guide popup fits a ${w}x${h} screen`, async ({ page }) => {
    const box = await open(page, w, h);
    const b = (await box.boundingBox())!;
    expect(b.x, 'left edge').toBeGreaterThanOrEqual(8);
    expect(b.x + b.width, 'right edge').toBeLessThanOrEqual(w - 8);
    expect(b.y, 'top edge').toBeGreaterThanOrEqual(8);
    expect(b.y + b.height, 'bottom edge').toBeLessThanOrEqual(h - 8);
    expect(Math.abs(b.x + b.width / 2 - w / 2), 'centred').toBeLessThanOrEqual(1);
    if (w < 700 && h > 700) expect(b.height / h, 'share of the screen covered').toBeLessThan(0.6);
    const x = (await box.getByRole('button', { name: 'Close' }).boundingBox())!;
    expect(Math.min(x.width, x.height), 'close button size').toBeGreaterThanOrEqual(44);
    expect(await box.evaluate((el) => el.scrollWidth - el.clientWidth), 'content cut off sideways').toBeLessThanOrEqual(0);
    await expect(box.locator('.pod')).toBeVisible();
  });
}

test('guide popup closes from the button, the backdrop and Escape', async ({ page }) => {
  for (const how of ['button', 'backdrop', 'escape']) {
    const box = await open(page, 393, 851);
    if (how === 'button') await box.getByRole('button', { name: 'Close' }).click();
    else if (how === 'backdrop') await page.mouse.click(20, 100);
    else await page.keyboard.press('Escape');
    await expect(page.locator('.ndg'), how).toHaveCount(0);
  }
});

test('guide popup sends the number and thanks the visitor', async ({ page }) => {
  let sent: any;
  await page.route('**/api/leads', (r) => { sent = r.request().postDataJSON(); return r.fulfill({ json: { ok: true, message: 'Thank you. We will send the guide on WhatsApp shortly.' } }); });
  const box = await open(page, 393, 851);
  await box.getByLabel('WhatsApp number').fill('9876543210');
  await box.getByRole('button', { name: 'Send me the guide' }).click();
  await expect(box).toContainText('Thank you');
  await expect(box.locator('form')).toHaveCount(0);
  expect(sent).toMatchObject({ kind: 'popup', phone: '9876543210', consent: true });
});
