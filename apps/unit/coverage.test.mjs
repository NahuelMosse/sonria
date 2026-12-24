import assert from 'node:assert/strict';
import { test } from 'node:test';
import '../../assets/js/coverage.js';

const { find, insurers } = globalThis.Sonria.coverage;
const names = (query) => find(query).matches.map((insurer) => insurer.name);

test('finds an insurer by name, plan or trade and says when it is not on the list', () => {
  assert.equal(insurers.length, 14);
  assert.deepEqual(names('galeno'), ['Galeno']);
  assert.deepEqual(names('MEDIFE'), ['Medifé']);
  assert.deepEqual(names('empleados de comercio'), ['OSECAC']);
  assert.deepEqual(names('petroleros'), ['OSPE']);
  assert.deepEqual(names('union'), ['Unión Personal']);
  assert.deepEqual(find('pami'), { state: 'unlisted', matches: [] });
  assert.deepEqual(find('IOMA'), { state: 'unlisted', matches: [] });
});

test('one mistyped letter still finds it, two do not', () => {
  assert.deepEqual(names('galemo'), ['Galeno']);
  assert.deepEqual(names('swis medical'), ['Swiss Medical']);
  assert.equal(find('galimo').state, 'unlisted');
});

test('a plan of OSDE is answered as a plan', () => {
  assert.deepEqual(find('osde 310').state, 'match');
  assert.equal(find('osde 310').plan, '310');
  assert.equal(find('OSDE 999').state, 'plan');
  assert.deepEqual(names('OSDE 999'), ['OSDE']);
});

test('nothing is answered before there is something to look for', () => {
  assert.equal(find('').state, 'empty');
  assert.equal(find(' o ').state, 'empty');
  assert.equal(find('os').state, 'several');
});
