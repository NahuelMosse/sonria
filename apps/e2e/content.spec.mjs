import { expect, test } from '@playwright/test';

const treatments = {
  limpieza: ['Limpieza y control', '$ 38.000', 'Ferraro'],
  caries: ['Arreglo de caries', '$ 45.000', 'Sosa'],
  endodoncia: ['Endodoncia', '$ 160.000', 'Sosa'],
  ortodoncia: ['Ortodoncia', '$ 95.000', 'Iturralde'],
  implantes: ['Implantes', '$ 850.000', 'Sosa'],
  blanqueamiento: ['Blanqueamiento', '$ 120.000', 'Sosa'],
  odontopediatria: ['Odontopediatría', '$ 30.000', 'Ferraro'],
  consulta: ['Consulta particular', '$ 25.000', 'Ferraro'],
};

test.beforeEach(({ page }) => page.goto('.'));

test('the seven treatments show their price and start their booking', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('[data-treatment]')).toHaveCount(8);
  for (const [id, [name, price]] of Object.entries(treatments)) {
    const row = page.locator(`[data-treatment="${id}"]`);
    await expect(row).toContainText(name);
    await expect(row).toContainText(price);
    await row.getByRole('button', { name }).first().click();
    await row.locator('[data-book]').click();
    await expect(page.locator('#turno').getByLabel('Tratamiento')).toHaveValue(id);
    await expect(page.locator('#turno')).toBeInViewport();
  }
});

test('each treatment names who does it', async ({ page }) => {
  for (const [id, [name, , who]] of Object.entries(treatments)) {
    const row = page.locator(`[data-treatment="${id}"]`);
    if (id !== 'limpieza') await row.getByRole('button', { name }).first().click();
    await expect(row.getByText(who).first()).toBeVisible();
  }
});

test('children and the urgency line have their hours and their first visit', async ({ page }) => {
  await expect(page.locator('#chicos')).toContainText('desde el primer diente');
  await expect(page.locator('#chicos')).toContainText('año');
  await expect(page.locator('#urgencia')).toContainText('lunes a sábado de 8 a 22');
  await expect(page.locator('#donde')).toContainText('Lunes a viernes de 8 a 20');
  await expect(page.locator('#donde')).toContainText('Sábados de 8 a 13');
});

test('team, hours, address, transport and questions are the ones of the practice', async ({ page }) => {
  const team = page.locator('#equipo');
  for (const fact of ['Dra. Lucía Ferraro', 'M.N. 31.482', 'Dra. Valeria Sosa', 'M.N. 28.915', 'Dr. Martín Iturralde', 'M.N. 24.307']) {
    await expect(team).toContainText(fact);
  }
  const address = page.locator('#donde');
  for (const fact of ['Rosario 680, 1.º B', 'Primera Junta', 'Acoyte', '1, 2, 25, 26, 52, 84, 86 y 132', 'ascensor', 'sin escalones']) {
    await expect(address).toContainText(fact);
  }
  const questions = page.locator('#preguntas details');
  expect(await questions.count()).toBeGreaterThanOrEqual(6);
  const closed = questions.nth(1);
  await closed.locator('summary').click();
  await expect(closed).toHaveAttribute('open', '');
  await expect(page.locator('#preguntas')).toContainText('efectivo, transferencia o tarjeta');
  await expect(page.locator('#preguntas')).toContainText('DNI');
});

test('no photograph is presented as a professional', async ({ page }) => {
  const alts = await page.locator('img').evaluateAll((images) => images.map((image) => image.alt));
  expect(alts.length).toBeGreaterThan(5);
  for (const alt of alts) expect(alt).not.toMatch(/Ferraro|Sosa|Iturralde/);
  await expect(page.locator('footer')).toContainText('consultorio de ficción');
});
