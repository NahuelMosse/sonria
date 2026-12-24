import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { expect, test } from '@playwright/test';

const root = resolve(fileURLToPath(new URL('../..', import.meta.url)));

test('it works from a file and under a subpath', async ({ page, baseURL }) => {
  const problems = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (entry) => { if (entry.type() === 'error') problems.push(entry.text()); });
  for (const home of [baseURL, pathToFileURL(`${root}/index.html`).href]) {
    await page.goto(home);
    await page.locator('#cobertura input').fill('galeno');
    await expect(page.locator('[data-coverage-answer]')).toContainText('Galeno');
    for (const image of await page.locator('img:visible').all()) {
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate((node) => node.naturalWidth)).toBeGreaterThan(0);
    }
    expect(await page.evaluate(() => document.fonts.ready.then((fonts) => [...fonts].filter((font) => font.status === 'loaded').length)))
      .toBeGreaterThanOrEqual(2);
  }
  expect(problems).toEqual([]);
});

for (const viewport of [{ width: 1920, height: 950 }, { width: 1440, height: 900 }]) {
  test(`each section fits in about one screen (${viewport.width}x${viewport.height})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('.');
    await page.evaluate(() => document.fonts.ready);
    const screens = await page.locator('main > section, body > footer').evaluateAll((sections) => sections
      .map((section) => [section.id || section.tagName, section.getBoundingClientRect().height / innerHeight]));
    expect(screens.length).toBeGreaterThan(8);
    expect(screens.filter(([, height]) => height > 1.05)).toEqual([]);
  });
}

test('nothing scrolls sideways at 390', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ['.', 'design/marca/']) {
    await page.goto(path);
    await expect(page.locator('h1')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  }
});
