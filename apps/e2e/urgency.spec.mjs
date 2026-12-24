import { expect, test } from '@playwright/test';

const text = async (link) => new URL(await link.getAttribute('href')).searchParams.get('text');

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`an urgency reaches WhatsApp from the first screen and from every point of the page (${viewport.width})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('.');
    const inSight = page.locator('a[data-urgency]:visible');
    await expect(inSight.first()).toBeInViewport();
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += viewport.height) {
      await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
      await expect.poll(() => inSight.evaluateAll((links) => links.some((link) => {
        const box = link.getBoundingClientRect();
        return box.top >= 0 && box.bottom <= innerHeight && box.height >= 44;
      })), { message: `urgency in reach at ${y}` }).toBe(true);
    }
    for (const link of await page.locator('a[data-urgency]').all()) {
      expect(await link.getAttribute('href')).toContain('https://wa.me/5491155550142?text=');
      expect(await text(link)).toContain('urgencia');
    }
  });
}

test('each sign of alarm has its own message', async ({ page }) => {
  await page.goto('.');
  const signs = page.locator('#urgencia a[data-sign]');
  await expect(signs).toHaveCount(4);
  const messages = await Promise.all((await signs.all()).map(text));
  expect(new Set(messages).size).toBe(4);
  await expect(page.locator('#urgencia')).toContainText('107');
});

test('it says whether someone answers now', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-23T10:00:00-03:00'));
  await page.goto('.');
  await expect(page.locator('[data-urgency-status]')).toContainText('Ahora te contestamos');
  await page.clock.setFixedTime(new Date('2026-12-26T23:00:00-03:00'));
  await page.reload();
  await expect(page.locator('[data-urgency-status]')).toContainText('el lunes a las 8');
});
