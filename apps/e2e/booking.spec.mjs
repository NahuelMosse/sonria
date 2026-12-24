import { expect, test } from '@playwright/test';

async function openForm(page) {
  await page.context().route('https://wa.me/**', (route) => route.fulfill({ body: 'WhatsApp' }));
  await page.goto('.');
  return page.locator('#turno');
}

async function send(page, form) {
  const [chat] = await Promise.all([
    page.waitForEvent('popup'),
    form.getByRole('button', { name: 'Mandar por WhatsApp' }).click(),
  ]);
  await chat.waitForURL('https://wa.me/**');
  return new URL(chat.url());
}

test('the booking ends in WhatsApp with the message written', async ({ page }) => {
  const form = await openForm(page);
  await form.getByLabel('Tratamiento').selectOption('caries');
  await form.getByLabel('Profesional').selectOption('sosa');
  await form.getByLabel('Día', { exact: true }).selectOption('martes');
  await form.getByLabel('Momento del día').selectOption('mañana');
  await form.getByLabel('Cobertura').selectOption('Galeno');
  await form.getByLabel('Tu nombre').fill('Ana Ruiz');
  await form.getByLabel('Tu celular').fill('11 5555-1234');
  await form.getByLabel('Me da miedo el dentista').check();

  const url = await send(page, form);
  expect(url.pathname).toBe('/5491155550142');
  expect(url.searchParams.get('text')).toBe(
    'Hola, soy Ana Ruiz. Quiero un turno para arreglar una caries con la Dra. Valeria Sosa, el martes a la mañana. '
      + 'Tengo Galeno. Mi celular es 11 5555-1234. Me da miedo el dentista.',
  );
});

test('a missing name or phone is said next to the field and nothing opens', async ({ page }) => {
  const form = await openForm(page);
  let opened = 0;
  page.on('popup', () => { opened += 1; });
  await form.getByRole('button', { name: 'Mandar por WhatsApp' }).click();
  await expect(form.locator('[data-error="name"]')).toHaveText('Nos falta tu nombre.');
  await expect(form.locator('[data-error="phone"]')).toHaveText('Nos falta un celular para confirmarte.');
  await expect(form.getByLabel('Tu nombre')).toBeFocused();
  await form.getByLabel('Tu nombre').fill('Ana');
  await expect(form.locator('[data-error="name"]')).toBeHidden();
  await form.getByLabel('Tu celular').fill('5555');
  await form.getByRole('button', { name: 'Mandar por WhatsApp' }).click();
  await expect(form.locator('[data-error="phone"]')).toHaveText('A ese celular le faltan números.');
  expect(opened).toBe(0);
});

test('the blanks only offer what the professional does', async ({ page }) => {
  const form = await openForm(page);
  await form.getByLabel('Tratamiento').selectOption('ortodoncia');
  await expect(form.getByLabel('Profesional').locator('option')).toHaveText(['el Dr. Martín Iturralde']);
  await expect(form.getByLabel('Día', { exact: true }).locator('option')).toHaveText(['cualquier día', 'el martes', 'el jueves', 'el sábado']);
  await expect(form.getByLabel('Momento del día').locator('option')).toHaveText(['a la mañana']);
});
