import assert from 'node:assert/strict';
import { test } from 'node:test';
import '../../assets/js/booking.js';

const { days, link, message, missing, professionals, times } = globalThis.Sonria.booking;

const ana = { treatment: 'caries', name: 'Ana Ruiz', phone: '11 5555-1234' };

test('the message says what was chosen and nothing that was not', () => {
  assert.equal(
    message({ ...ana, professional: 'sosa', day: 'martes', time: 'mañana', insurer: 'OSDE 210', fear: true }),
    'Hola, soy Ana Ruiz. Quiero un turno para arreglar una caries con la Dra. Valeria Sosa, el martes a la mañana. '
      + 'Tengo OSDE 210. Mi celular es 11 5555-1234. Me da miedo el dentista.',
  );
  assert.equal(
    message(ana),
    'Hola, soy Ana Ruiz. Quiero un turno para arreglar una caries, cualquier día. '
      + 'Voy de manera particular. Mi celular es 11 5555-1234.',
  );
  assert.equal(
    message({ ...ana, time: 'tarde' }),
    'Hola, soy Ana Ruiz. Quiero un turno para arreglar una caries, cualquier día a la tarde. '
      + 'Voy de manera particular. Mi celular es 11 5555-1234.',
  );
});

test('the message travels whole inside the WhatsApp link', () => {
  const url = new URL(link('Hola & chau, ¿cómo va?'));
  assert.equal(url.origin + url.pathname, 'https://wa.me/5491155550142');
  assert.equal(url.searchParams.get('text'), 'Hola & chau, ¿cómo va?');
});

test('a name and a phone that can be called are needed', () => {
  assert.deepEqual(missing({ name: '  ', phone: '' }), ['name', 'phone']);
  assert.deepEqual(missing({ name: 'Ana', phone: '5555-14' }), ['phone']);
  assert.deepEqual(missing({ name: 'Ana', phone: '5555-1423' }), []);
  assert.deepEqual(missing({ name: 'Ana', phone: '+54 9 11 5555-0142' }), []);
});

test('the orthodontist offers three mornings and Saturday has no afternoon', () => {
  assert.deepEqual(days('iturralde'), ['martes', 'jueves', 'sábado']);
  assert.deepEqual(days('sosa'), ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']);
  assert.deepEqual(times('iturralde', 'martes'), ['mañana']);
  assert.deepEqual(times('sosa', 'sábado'), ['mañana']);
  assert.deepEqual(times('sosa', 'viernes'), ['mañana', 'tarde']);
  assert.deepEqual(times('sosa', ''), ['mañana', 'tarde']);
});

test('each treatment is offered by who does it', () => {
  assert.deepEqual(professionals('limpieza').map((p) => p.id), ['ferraro']);
  assert.deepEqual(professionals('implantes').map((p) => p.id), ['sosa']);
  assert.deepEqual(professionals('ortodoncia').map((p) => p.id), ['iturralde']);
  assert.deepEqual(professionals('consulta').map((p) => p.id), ['ferraro', 'sosa']);
});
