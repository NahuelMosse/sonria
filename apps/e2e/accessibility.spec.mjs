import { createRequire } from 'node:module';
import { expect, test } from '@playwright/test';

const axe = createRequire(import.meta.url).resolve('axe-core/axe.min.js');

for (const path of ['.', 'design/marca/']) {
  for (const width of [390, 1440]) {
    test(`axe finds nothing to fix in ${path} at ${width}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await page.addScriptTag({ path: axe });
      const violations = await page.evaluate(() => window.axe.run().then((result) => result.violations
        .map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.target.join(' ')).join(', ')}`)));
      expect(violations).toEqual([]);
    });
  }
}
