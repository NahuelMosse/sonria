import assert from 'node:assert/strict';
import { test } from 'node:test';
import '../../assets/js/hours.js';

const { status } = globalThis.Sonria.hours;
const at = (local) => status(new Date(`${local}:00-03:00`));

test('says when the urgency line reopens, in Buenos Aires time', () => {
  assert.deepEqual(at('2026-12-23T10:00'), { office: true, urgency: true, opens: '' });
  assert.deepEqual(at('2026-12-23T21:59'), { office: false, urgency: true, opens: '' });
  assert.deepEqual(at('2026-12-23T22:00'), { office: false, urgency: false, opens: 'mañana a las 8' });
  assert.deepEqual(at('2026-12-23T07:59'), { office: false, urgency: false, opens: 'hoy a las 8' });
  assert.deepEqual(at('2026-12-23T08:00'), { office: true, urgency: true, opens: '' });
});

test('Saturday closes the practice at one and Sunday closes everything', () => {
  assert.deepEqual(at('2026-12-26T12:59'), { office: true, urgency: true, opens: '' });
  assert.deepEqual(at('2026-12-26T13:00'), { office: false, urgency: true, opens: '' });
  assert.deepEqual(at('2026-12-26T22:30'), { office: false, urgency: false, opens: 'el lunes a las 8' });
  assert.deepEqual(at('2026-12-27T11:00'), { office: false, urgency: false, opens: 'mañana a las 8' });
});
