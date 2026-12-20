import test from 'node:test';
import assert from 'node:assert/strict';
import { diffJson, diffLineRows, formatJsonLines, inlineChangeRange, sortJsonKeys } from '../src/client/diff-model.js';

test('diffJson covers nested objects, arrays, special keys and NaN equality', () => {
  const left = {
    'a.b': 1,
    'x y': { z: [1, 2, 3] },
    same: Number.NaN,
    removed: true,
  };
  const right = {
    'a.b': 2,
    'x y': { z: [1, 4] },
    same: Number.NaN,
    added: 'new',
  };
  const result = diffJson(left, right);
  assert.equal(result.ok, true);
  assert.equal(result.truncated, false);
  assert.deepEqual(result.counts, { added: 1, removed: 2, changed: 2, total: 5 });
  const byPath = new Map(result.changes.map((change) => [change.path, change]));
  assert.deepEqual(byPath.get('$["a.b"]'), { path: '$["a.b"]', type: 'changed', left: 1, right: 2 });
  assert.deepEqual(byPath.get('$["x y"].z[1]'), { path: '$["x y"].z[1]', type: 'changed', left: 2, right: 4 });
  assert.deepEqual(byPath.get('$["x y"].z[2]'), { path: '$["x y"].z[2]', type: 'removed', left: 3 });
  assert.deepEqual(byPath.get('$.removed'), { path: '$.removed', type: 'removed', left: true });
  assert.deepEqual(byPath.get('$.added'), { path: '$.added', type: 'added', right: 'new' });
  assert.equal(byPath.has('$.same'), false, 'NaN equals NaN for diffing');

  const identical = diffJson({ a: [1, { b: null }], n: Number.NaN }, { a: [1, { b: null }], n: Number.NaN });
  assert.equal(identical.counts.total, 0);
  assert.deepEqual(diffJson(1, 2).changes, [{ path: '$', type: 'changed', left: 1, right: 2 }]);
  assert.deepEqual(diffJson({ a: 1 }, [1]).changes, [{ path: '$', type: 'changed', left: { a: 1 }, right: [1] }]);
  assert.deepEqual(diffJson([1], [1, 2]).changes, [{ path: '$[1]', type: 'added', right: 2 }]);
  assert.deepEqual(diffJson([1, 2], [1]).changes, [{ path: '$[1]', type: 'removed', left: 2 }]);
});

test('diffJson honors positive limits and floors fractional limits', () => {
  const left = { a: 1, b: 2, c: 3 };
  const right = { a: 9, b: 9, c: 9 };
  const limited = diffJson(left, right, { limit: 2 });
  assert.equal(limited.truncated, true);
  assert.equal(limited.changes.length, 2);
  assert.deepEqual(limited.counts, { added: 0, removed: 0, changed: 2, total: 2 });
  const floored = diffJson(left, right, { limit: 1.9 });
  assert.equal(floored.changes.length, 1);
  assert.equal(floored.truncated, true);
  const zero = diffJson(left, right, { limit: 0 });
  assert.equal(zero.changes.length, 3);
  assert.equal(zero.truncated, false);
  const rootLimited = diffJson({ a: 1 }, { a: 2 }, { limit: 0.5 });
  assert.equal(rootLimited.truncated, true);
});

test('diffJson detectMoves pairs renamed subtrees as moves while staying key-order independent', () => {
  const left = { user: { name: 'Ada', address: { city: 'Paris', zip: '75001' } } };
  const right = { user: { address: { zip: '75001', city: 'Paris' }, name: 'Ada' } };
  const reordered = diffJson(left, right, { detectMoves: true });
  assert.deepEqual(reordered.changes, []);
  assert.deepEqual(reordered.counts, { added: 0, removed: 0, changed: 0, total: 0, moved: 0 });

  const renamed = diffJson(
    { user: { name: 'Ada', address: { city: 'Paris', zip: '75001' } } },
    { user: { name: 'Ada', location: { zip: '75001', city: 'Paris' } } },
    { detectMoves: true },
  );
  assert.deepEqual(renamed.changes, [
    {
      path: '$.user.location',
      type: 'moved',
      from: '$.user.address',
      value: { zip: '75001', city: 'Paris' },
    },
  ]);
  assert.equal(renamed.counts.moved, 1);
  assert.equal(renamed.counts.total, 1);

  const plain = diffJson(left, { user: { name: 'Ada', location: { city: 'Paris', zip: '75001' } } });
  assert.deepEqual(plain.counts, { added: 1, removed: 1, changed: 0, total: 2 });
});

test('diffJson detectMoves aligns arrays before reporting changed, added and moved elements', () => {
  const reordered = diffJson(['a', 'b', 'c'], ['c', 'a', 'b'], { detectMoves: true });
  assert.deepEqual(reordered.changes, [{ path: '$[0]', type: 'moved', from: '$[2]', value: 'c' }]);
  assert.deepEqual(reordered.counts, { added: 0, removed: 0, changed: 0, total: 1, moved: 1 });

  const inserted = diffJson(['a', 'b'], ['x', 'a', 'b'], { detectMoves: true });
  assert.deepEqual(inserted.changes, [{ path: '$[0]', type: 'added', right: 'x' }]);
  assert.equal(inserted.counts.moved, 0);

  const edited = diffJson([1, 2, 3], [1, 4, 3], { detectMoves: true });
  assert.deepEqual(edited.changes, [{ path: '$[1]', type: 'changed', left: 2, right: 4 }]);

  const objects = diffJson([{ id: 1 }, { id: 2 }], [{ id: 2 }, { id: 1 }], { detectMoves: true });
  assert.deepEqual(objects.changes, [{ path: '$[1]', type: 'moved', from: '$[0]', value: { id: 1 } }]);
});

test('diffJson detectMoves keeps raw records before pairing and applies the public limit afterwards', () => {
  const left = { a: { x: 1 }, b: { y: 2 }, c: { z: 3 } };
  const right = { d: { x: 1 }, e: { y: 2 }, f: { z: 3 } };
  const limited = diffJson(left, right, { detectMoves: true, limit: 2 });
  assert.equal(limited.truncated, true);
  assert.equal(limited.changes.length, 2);
  assert.deepEqual(
    limited.changes.map((change) => [change.type, change.path, change.from]),
    [
      ['moved', '$.d', '$.a'],
      ['moved', '$.e', '$.b'],
    ],
  );
  assert.deepEqual(limited.counts, { added: 0, removed: 0, changed: 0, total: 2, moved: 2 });
});

test('formatJsonLines handles spacing, undefined and unserializable values', () => {
  assert.deepEqual(formatJsonLines({ a: 1 }, 0), ['{"a":1}']);
  assert.deepEqual(formatJsonLines([1], 2), ['[', '  1', ']']);
  assert.deepEqual(formatJsonLines(undefined), ['null']);
  assert.deepEqual(formatJsonLines(10n), ['10']);
  const circular = {};
  circular.self = circular;
  assert.deepEqual(formatJsonLines(circular), ['[object Object]']);
});

test('diffLineRows pairs changes, handles insert/remove-only hunks and counts rows', () => {
  assert.deepEqual(diffLineRows(null, []), {
    rows: [],
    counts: { added: 0, removed: 0, changed: 0, equal: 0, total: 0 },
  });
  const diff = diffLineRows(['a', 'b', 'c'], ['a', 'x', 'c', 'd']);
  assert.deepEqual(
    diff.rows.map((row) => row.kind),
    ['equal', 'changed', 'equal', 'added'],
  );
  assert.deepEqual(diff.counts, { added: 1, removed: 0, changed: 1, equal: 2, total: 4 });
  assert.deepEqual(diff.rows[1].left, { number: 2, text: 'b' });
  assert.deepEqual(diff.rows[1].right, { number: 2, text: 'x' });
  assert.deepEqual(diff.rows[3].right, { number: 4, text: 'd' });

  const removed = diffLineRows(['a', 'b'], ['a']);
  assert.equal(removed.rows[1].kind, 'removed');
  assert.deepEqual(removed.rows[1].left, { number: 2, text: 'b' });
  assert.equal(removed.rows[1].right, null);

  const added = diffLineRows(['a'], ['a', 'b']);
  assert.equal(added.rows[1].kind, 'added');
  assert.equal(added.rows[1].left, null);
  assert.deepEqual(added.rows[1].right, { number: 2, text: 'b' });

  const unbalanced = diffLineRows(['a', 'old1', 'old2'], ['a', 'new1']);
  assert.deepEqual(
    unbalanced.rows.map((row) => row.kind),
    ['equal', 'changed', 'removed'],
  );
  assert.equal(unbalanced.counts.changed, 1);
  assert.equal(unbalanced.counts.removed, 1);
});

test('inlineChangeRange trims common prefix and suffix and normalizes nullish input', () => {
  assert.equal(inlineChangeRange('same', 'same'), null);
  assert.equal(inlineChangeRange(null, undefined), null);
  assert.deepEqual(inlineChangeRange('abc', 'axc'), { left: [1, 2], right: [1, 2] });
  assert.deepEqual(inlineChangeRange('hello', 'hello world'), { left: [5, 5], right: [5, 11] });
  assert.deepEqual(inlineChangeRange('', 'x'), { left: [0, 0], right: [0, 1] });
  assert.deepEqual(inlineChangeRange('prefix-a-suffix', 'prefix-b-suffix'), { left: [7, 8], right: [7, 8] });
});

test('sortJsonKeys recurses through arrays and defines prototype-looking keys safely', () => {
  const value = { b: [{ d: 2, c: 1 }], a: 1, ['__proto__']: { z: 1, y: 2 } };
  const sorted = sortJsonKeys(value);
  assert.deepEqual(Object.keys(sorted), ['__proto__', 'a', 'b']);
  assert.deepEqual(Object.keys(sorted.b[0]), ['c', 'd']);
  assert.equal(Object.getPrototypeOf(sorted), Object.prototype);
  assert.deepEqual(Object.keys(sorted['__proto__']), ['y', 'z']);
  assert.equal(sortJsonKeys('scalar'), 'scalar');
  assert.equal(sortJsonKeys(null), null);
  assert.deepEqual(sortJsonKeys([{ b: 1, a: 2 }]), [{ a: 2, b: 1 }]);
});
