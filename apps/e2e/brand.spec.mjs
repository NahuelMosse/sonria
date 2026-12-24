import { expect, test } from '@playwright/test';

test('the brand sheet shows the mark on objects', async ({ page }) => {
  await page.goto('design/marca/');
  await expect(page.locator('h1')).toBeVisible();
  expect(await page.locator('[data-object]').count()).toBeGreaterThanOrEqual(8);
  for (const image of await page.locator('img').all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((node) => node.naturalWidth)).toBeGreaterThan(0);
  }
  await expect(page.locator('[data-colour]')).toHaveCount(4);
});

test('the horse closes its mouth and laughs again when it is touched', async ({ page }) => {
  await page.goto('.');
  const horse = page.locator('[data-horse]');
  await expect(horse).toHaveAttribute('data-frame', '6');
  const seen = await horse.evaluate((node) => new Promise((done) => {
    const frames = [];
    const watch = new MutationObserver(() => {
      frames.push(Number(node.dataset.frame));
      if (frames.includes(0) && frames.at(-1) === 6) {
        watch.disconnect();
        clearInterval(clicks);
        done(frames);
      }
    });
    watch.observe(node, { attributes: true, attributeFilter: ['data-frame'] });
    // A click while the opening laugh still runs is ignored.
    const clicks = setInterval(() => node.click(), 100);
  }));
  expect(Math.min(...seen)).toBe(0);
  expect(seen.at(-1)).toBe(6);
});

test('with reduced motion the horse is already laughing and stays so', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('.');
  const horse = page.locator('[data-horse]');
  await expect(horse).toHaveAttribute('data-frame', '6');
  await horse.click();
  await page.waitForTimeout(200);
  await expect(horse).toHaveAttribute('data-frame', '6');
});

test('one owned pink covers the first screen', async ({ page }) => {
  await page.goto('.');
  const colour = await page.locator('main > section').first().evaluate((node) => getComputedStyle(node).backgroundColor);
  expect(colour).toBe('rgb(255, 157, 176)');
});
