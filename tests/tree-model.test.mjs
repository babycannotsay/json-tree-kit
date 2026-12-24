import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseDocument,
  buildTree,
  computeRows,
  findNodeByPath,
  encodeStoredExpansion,
  decodeStoredExpansion,
  compactOpenIds,
  intersectSets,
  buildSourceMap,
  findSourceOffset,
} from '../src/models/tree-model.js';
import {
  createExpansionState,
  effectiveOpenSet,
  toggleExpansion,
  expandAllExpansion,
  collapseAllExpansion,
  expandToLevelExpansion,
  revealExpansion,
  resetFilterOverrides,
} from '../src/models/expansion-state.js';

function treeOf(value) {
  const parsed = parseDocument(JSON.stringify(value), true);
  assert.equal(parsed.ok, true);
  return buildTree(parsed.value);
}

test('syntax tolerance and error location', () => {
  const tolerant = parseDocument('{/* c */"a": [1,2,],}', true);
  assert.equal(tolerant.ok, true);
  assert.deepEqual(tolerant.value, { a: [1, 2] });
  const strict = parseDocument('{/* c */"a": 1}', false);
  assert.equal(strict.ok, false);
  assert.ok(strict.at && strict.at.line >= 1);
});

test('tolerant parsing accepts JSON5 syntax while strict parsing rejects it', () => {
  const json5 = parseDocument("{ // comment\n unquoted: 'single', hex: 0x10, inf: Infinity, tail: [1, 2,], }", true);
  assert.equal(json5.ok, true);
  assert.equal(json5.value.unquoted, 'single');
  assert.equal(json5.value.hex, 16);
  assert.equal(json5.value.inf, Infinity);
  assert.deepEqual(json5.value.tail, [1, 2]);
  const strict = parseDocument('{unquoted: 1}', false);
  assert.equal(strict.ok, false);
  assert.ok(strict.at && strict.at.line === 1);
  const empty = parseDocument('  // only a comment\n', true);
  assert.equal(empty.ok, false);
});

test('invalid input reports a readable message and position', () => {
  const bad = parseDocument('{\n  "a": [1, 2,\n  "b" }\n', true);
  assert.equal(bad.ok, false);
  assert.equal(typeof bad.message, 'string');
  assert.ok(bad.message.length > 0);
  assert.ok(bad.at && bad.at.line >= 2);
  assert.ok(bad.position >= 0);
});

test('buildSourceMap handles JSONC offsets and path grammar', () => {
  const text = '{\n  /* note */\n  "a b": [1, {"c": 2}],\n  "plain": 3,\n}';
  const map = buildSourceMap(text);
  assert.equal(map.get('$'), 0);
  assert.equal(map.get('["a b"]'), text.indexOf('"a b"'));
  assert.equal(map.get('["a b"][0]'), text.indexOf('1'));
  assert.equal(map.get('["a b"][1].c'), text.indexOf('"c"'));
  assert.equal(map.get('plain'), text.indexOf('"plain"'));
});

test('buildSourceMap tolerates JSON5 syntax that jsonc-parser cannot recover', () => {
  const text =
    "{\n  // lead\n  unquoted: 'a\\n b',\n  nested: { done: true, },\n  'quoted key': [10, {\"x-y\": null,}],\n}";
  const map = buildSourceMap(text);
  assert.equal(map.get('$'), 0);
  assert.equal(map.get('unquoted'), text.indexOf('unquoted'));
  assert.equal(map.get('nested'), text.indexOf('nested'));
  assert.equal(map.get('nested.done'), text.indexOf('done'));
  assert.equal(map.get('["quoted key"]'), text.indexOf("'quoted key'"));
  assert.equal(map.get('["quoted key"][0]'), text.indexOf('10'));
  assert.equal(map.get('["quoted key"][1]["x-y"]'), text.indexOf('"x-y"'));
  // every JSON5 value has a position, and paths match nodePath grammar
  assert.equal(map.size, 8);
});

test('buildSourceMap maps escaped keys, BOM and JSONL record lines', () => {
  const bom = '\uFEFF{"\\u0061": 1}';
  const bomMap = buildSourceMap(bom);
  assert.equal(bomMap.get('$'), 1);
  assert.equal(bomMap.get('a'), bom.indexOf('"\\u0061"'));

  const jsonl = '{"a":1}\r\n\n[10, {"b": 2}]\r\n';
  const map = buildSourceMap(jsonl, { jsonl: true });
  assert.equal(map.get('$'), 0);
  assert.equal(map.get('[0]'), 0);
  assert.equal(map.get('[0].a'), jsonl.indexOf('"a"'));
  assert.equal(map.get('[1]'), jsonl.indexOf('[10'));
  assert.equal(map.get('[1][0]'), jsonl.indexOf('10'));
  assert.equal(map.get('[1][1].b'), jsonl.indexOf('"b"'));
});

test('findSourceOffset matches full map offsets and lets callers fall back for JSON5', () => {
  const jsonc = '{\n  /* note */\n  "a b": [1, {"c": 2}],\n  "plain": 3,\n}';
  const jsoncMap = buildSourceMap(jsonc);
  for (const path of ['$', '["a b"]', '["a b"][0]', '["a b"][1].c', 'plain']) {
    assert.equal(findSourceOffset(jsonc, path), jsoncMap.get(path), path);
  }
  assert.equal(findSourceOffset(jsonc, '["a b"][1].missing'), -1);
  assert.equal(findSourceOffset("{unquoted: 'x'}", 'unquoted'), null, 'JSON5 falls back to buildSourceMap');

  const jsonl = '{"a":1}\r\n\n[10, {"b": 2}]\r\n';
  const jsonlMap = buildSourceMap(jsonl, { jsonl: true });
  for (const path of ['$', '[0]', '[0].a', '[1]', '[1][0]', '[1][1].b']) {
    assert.equal(findSourceOffset(jsonl, path, { jsonl: true }), jsonlMap.get(path), path);
  }
  assert.equal(findSourceOffset(jsonl, '[2]', { jsonl: true }), -1);
});

test('path lookup is cached per tree and supports JSON path syntax', () => {
  const tree = treeOf({ 'a b': [{ c: 1 }], plain: { x: true } });
  assert.ok(findNodeByPath(tree, '["a b"][0].c') >= 0);
  assert.ok(findNodeByPath(tree, 'plain.x') >= 0);
  assert.equal(findNodeByPath(tree, 'missing'), -1);
  assert.equal(findNodeByPath(tree, '$'), tree.rootId);
});

test('filter stack intersections and active order', () => {
  assert.equal(intersectSets([]), null);
  assert.equal(intersectSets([null]), null);
  assert.deepEqual([...intersectSets([new Set([1, 2, 3]), new Set([2, 3, 4])])], [2, 3]);
  assert.deepEqual([...intersectSets([new Set([1]), new Set([2])])], []);
});

test('expansion reducer: plain mode', () => {
  const tree = treeOf({ a: { b: { c: 1 } }, d: [1, 2], e: 3 });
  const a = findNodeByPath(tree, 'a');
  const b = findNodeByPath(tree, 'a.b');
  const d = findNodeByPath(tree, 'd');
  let state = createExpansionState([a]);
  assert.equal(effectiveOpenSet(state, null).has(a), true);
  state = toggleExpansion(state, b, false, false);
  assert.equal(state.userExpanded.has(b), true);
  state = toggleExpansion(state, a, false, true);
  assert.equal(state.userExpanded.has(a), false);
  state = expandAllExpansion(state, tree, false);
  assert.equal(state.userExpanded.has(a) && state.userExpanded.has(b) && state.userExpanded.has(d), true);
  state = collapseAllExpansion(state, tree, false);
  assert.equal(state.userExpanded.size, 0);
  state = expandToLevelExpansion(state, tree, 2, false);
  assert.equal(state.userExpanded.has(a), true);
  assert.equal(state.userExpanded.has(b), false);
  assert.equal(state.userExpanded.has(d), true);
});

test('expansion reducer: filter mode uses overrides and reset restores user state', () => {
  const tree = treeOf({ a: { b: { c: 1 } }, d: [1, 2], e: 3 });
  const a = findNodeByPath(tree, 'a');
  const b = findNodeByPath(tree, 'a.b');
  const d = findNodeByPath(tree, 'd');
  const filterOpen = new Set([a, d]);
  let state = createExpansionState([d]);
  assert.equal(effectiveOpenSet(state, filterOpen).has(b), false);
  state = toggleExpansion(state, b, true, false);
  assert.equal(effectiveOpenSet(state, filterOpen).has(b), true);
  state = toggleExpansion(state, a, true, true);
  assert.equal(effectiveOpenSet(state, filterOpen).has(a), false);
  state = expandAllExpansion(state, tree, true);
  assert.equal(effectiveOpenSet(state, filterOpen).has(b), true);
  state = collapseAllExpansion(state, tree, true);
  assert.equal(effectiveOpenSet(state, filterOpen).size, 0);
  state = expandToLevelExpansion(state, tree, 1, true);
  assert.equal(effectiveOpenSet(state, filterOpen).has(a), false);
  assert.equal(effectiveOpenSet(state, filterOpen).has(b), false);
  state = resetFilterOverrides(state);
  assert.equal(effectiveOpenSet(state, filterOpen).has(a), true);
  assert.equal(effectiveOpenSet(state, filterOpen).has(b), false);
});

test('reveal expansion opens ancestors and optionally the target', () => {
  const tree = treeOf({ a: { b: { c: 1 } } });
  const a = findNodeByPath(tree, 'a');
  const b = findNodeByPath(tree, 'a.b');
  const c = findNodeByPath(tree, 'a.b.c');
  let state = revealExpansion(createExpansionState([]), tree, c, false, false);
  assert.equal(state.userExpanded.has(a), true);
  assert.equal(state.userExpanded.has(b), true);
  assert.equal(state.userExpanded.has(c), false);
  state = revealExpansion(createExpansionState([]), tree, b, true, true);
  assert.equal(state.filterAdded.has(b), true);
  assert.equal(effectiveOpenSet(state, new Set([a])).has(b), true);
});

test('persistence schema v2, legacy arrays and truncation flag', () => {
  const raw = encodeStoredExpansion(new Set([1, 2, 3]), 2);
  const parsed = JSON.parse(raw);
  assert.equal(parsed.version, 2);
  assert.deepEqual(parsed.expanded, [1, 2]);
  assert.equal(parsed.truncated, true);
  assert.deepEqual([...decodeStoredExpansion(raw)], [1, 2]);
  assert.deepEqual([...decodeStoredExpansion('[4,5]')], [4, 5]);
  assert.equal(decodeStoredExpansion('not json'), null);
  assert.deepEqual(compactOpenIds([1, 'x', NaN, 2], 5), [1, 2]);
});

test('100k-node array builds and resolves paths without a full scan regression', () => {
  const value = Array.from({ length: 100000 }, (_, i) => ({ i, nested: { deep: i } }));
  const started = performance.now();
  const tree = treeOf(value);
  assert.equal(tree.nodes.length, 400001);
  const id = findNodeByPath(tree, '[99999].nested.deep');
  assert.ok(id >= 0);
  const again = findNodeByPath(tree, '[42].nested');
  assert.ok(again >= 0);
  const elapsed = performance.now() - started;
  assert.ok(elapsed < 15000, '100k build+lookup took ' + elapsed.toFixed(0) + 'ms');
  const rows = computeRows(tree, new Set([0]), null);
  assert.ok(rows.length >= 1);
});

test('buildTree stops at maxNodes and reports truncation', () => {
  const value = { items: [1, 2, 3], other: { a: 1 } };
  const full = buildTree(value);
  assert.equal(full.truncated, undefined);
  assert.equal(full.nodes.length, 7);

  const exact = buildTree(value, { maxNodes: full.nodes.length });
  assert.equal(exact.truncated, undefined);
  assert.equal(exact.nodes.length, full.nodes.length);

  const partial = buildTree(value, { maxNodes: 3 });
  assert.equal(partial.nodes.length, 3);
  assert.equal(partial.truncated, true);
  assert.equal(partial.rootId, 0);

  const none = buildTree(value, { maxNodes: 0 });
  assert.equal(none.nodes.length, 0);
  assert.equal(none.truncated, true);
  assert.equal(none.rootId, -1);
});
