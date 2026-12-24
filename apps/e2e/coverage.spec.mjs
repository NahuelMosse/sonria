import { expect, test } from '@playwright/test';

test('the insurer search answers a match and an unlisted one', async ({ page }) => {
  await page.goto('.');
  const section = page.locator('#cobertura');
  const search = section.getByLabel('Tu obra social o prepaga');
  const answer = section.locator('[data-coverage-answer]');

  await expect(section.locator('[data-insurer]')).toHaveCount(14);
  await search.fill('empleados de comercio');
  await expect(answer).toContainText('OSECAC');
  await answer.getByRole('link', { name: /turno/i }).click();
  await expect(page.locator('#turno').getByLabel('Cobertura')).toHaveValue('OSECAC');

  await search.fill('PAMI');
  await expect(answer).toContainText('PAMI');
  await expect(answer).toContainText('no la tenemos');
  await expect(answer).toContainText('$ 25.000');
  const ask = answer.getByRole('link', { name: /WhatsApp/ });
  expect(new URL(await ask.getAttribute('href')).searchParams.get('text')).toContain('PAMI');
});

test('what is typed is shown as text, never as markup', async ({ page }) => {
  await page.goto('.');
  await page.locator('#cobertura').getByLabel('Tu obra social o prepaga').fill('<img src=x onerror=alert(1)>');
  await expect(page.locator('[data-coverage-answer] img')).toHaveCount(0);
  await expect(page.locator('[data-coverage-answer]')).toContainText('<img');
});
