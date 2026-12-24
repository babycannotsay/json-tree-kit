import test from 'node:test';
import assert from 'node:assert/strict';
import { stringifyJsonPreview } from '../src/models/json-preview.js';

const sample = {
  title: 'line\n"quoted"\\slash',
  mixed: [0, -0, 1.5, true, false, null, 'text', { nested: [] }, {}],
  numbers: { infinity: Infinity, nan: NaN },
  empty: { list: [], map: {} },
  skipped: { keep: 1, gone: undefined, alsoGone: () => 1 },
  emptyArrayValue: [1, undefined, null],
};

test('stringifyJsonPreview matches the JSON.stringify prefix at every cut position', () => {
  const full = JSON.stringify(sample, null, 2);
  for (const limit of [0, 1, 2, 7, 20, 50, 120, full.length - 1, full.length, full.length + 5]) {
    const preview = stringifyJsonPreview(sample, limit);
    assert.equal(preview.text, full.slice(0, limit), 'limit ' + limit);
    assert.equal(preview.truncated, full.length > limit, 'truncated at ' + limit);
  }
  const whole = stringifyJsonPreview(sample, Infinity);
  assert.equal(whole.text, full);
  assert.equal(whole.truncated, false);
});

test('stringifyJsonPreview stops at the budget for a huge value', () => {
  const value = { items: Array.from({ length: 200000 }, (_, index) => index), tail: 'unreachable' };
  const full = JSON.stringify(value, null, 2);
  assert.ok(full.length > 1000000);
  const preview = stringifyJsonPreview(value, 100000);
  assert.equal(preview.text.length, 100000);
  assert.equal(preview.text, full.slice(0, 100000));
  assert.equal(preview.truncated, true);
});

test('stringifyJsonPreview rejects circular input like JSON.stringify', () => {
  const value = {};
  value.self = value;
  assert.throws(() => stringifyJsonPreview(value, 1000), /circular/i);
  assert.throws(() => JSON.stringify(value, null, 2), /circular/i);
});
