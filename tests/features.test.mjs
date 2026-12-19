import test from 'node:test';
import assert from 'node:assert/strict';
import { parseDocument, parseJsonl, buildTree, findNodeByPath, nodePath } from '../src/models/tree-model.js';
import { evaluateJsonPath, parseQueryAst, parseLooseDocument } from '../src/client/query-model.js';
import { toCsv, toYaml, serializeForExport } from '../src/client/export-model.js';
import { analyzeLiteral, decodeBase64, decodeUrl, parseJwt, parseTimestamp } from '../src/client/strings-model.js';
import { diffJson, formatJsonLines, sortJsonKeys } from '../src/client/diff-model.js';

test('parseJsonl parses one value per non-empty line and reports real line numbers', () => {
  const result = parseJsonl('{"a":1}\r\n\r\n[1,2]\n"x"\n', false);
  assert.equal(result.ok, true);
  assert.deepEqual(result.value, [{ a: 1 }, [1, 2], 'x']);
  assert.equal(parseJsonl('', false).value.length, 0);
  const bad = parseJsonl('{"a":1}\n\n{bad}\n', false);
  assert.equal(bad.ok, false);
  assert.equal(bad.at.line, 3);
  assert.match(bad.message, /^Line 3: /);
  assert.ok(bad.position > 0);
  assert.equal(parseDocument('{bad}', false).ok, false);
  assert.ok(parseDocument('{bad}', false).message.length > 0);
});

test('parseDocument keeps JSON5 tolerant parsing separate from JSONL', () => {
  const json5 = parseDocument("{ a: 1, b: 'x', /* c */ }", true);
  assert.equal(json5.ok, true);
  assert.deepEqual(json5.value, { a: 1, b: 'x' });
  const lines = parseDocument('{"a":1}\n{"a":2}', false);
  assert.equal(lines.ok, false);
});

test('JSONPath evaluates properties, indexes, slices, unions and recursive descent', () => {
  const doc = {
    user: { name: 'Ada', tags: ['a', 'b', 'c', 'd'] },
    items: [{ name: 'x', price: 5 }, { name: 'y', price: 12 }, { name: 'z', price: 12 }],
    meta: { status: 'ok' },
  };
  const paths = (expr) => evaluateJsonPath(doc, expr).matches.map((m) => m.path);
  assert.deepEqual(paths('$.user.name'), ['$.user.name']);
  assert.deepEqual(paths('$.user.tags[1]'), ['$.user.tags[1]']);
  assert.deepEqual(paths('$.user.tags[-1]'), ['$.user.tags[3]']);
  assert.deepEqual(paths('$.user.tags[0:2]'), ['$.user.tags[0]', '$.user.tags[1]']);
  assert.deepEqual(paths('$.items[*].price'), ['$.items[0].price', '$.items[1].price', '$.items[2].price']);
  assert.deepEqual(paths("$.meta['status']"), ['$.meta.status']);
  assert.deepEqual(paths('$..name'), ['$.user.name', '$.items[0].name', '$.items[1].name', '$.items[2].name']);
  const values = evaluateJsonPath(doc, '$.items[?(@.price > 10)].name').matches.map((m) => m.value);
  assert.deepEqual(values, ['y', 'z']);
  assert.deepEqual(evaluateJsonPath(doc, '$.user.tags[0,2]').matches.map((m) => m.value), ['a', 'c']);
  assert.deepEqual(evaluateJsonPath(doc, '$["user"]["name"]').matches[0].value, 'Ada');
  assert.equal(evaluateJsonPath(doc, '$.missing').matches.length, 0);
});

test('JSONPath filters support comparisons, boolean logic and existence checks', () => {
  const doc = { rows: [
    { n: 1, s: 'a', ok: true, meta: { id: 1 } },
    { n: 2, s: 'b', ok: false, meta: { id: 2 } },
    { n: 3, s: 'c', ok: true },
    { n: 4, s: 'd', ok: true, meta: { id: 4 } },
  ] };
  const names = (expr) => evaluateJsonPath(doc, expr).matches.map((m) => m.value);
  assert.deepEqual(names('$.rows[?(@.n >= 3)].n'), [3, 4]);
  assert.deepEqual(names('$.rows[?(@.n < 3)].n'), [1, 2]);
  assert.deepEqual(names('$.rows[?(@.ok == true && @.n > 1)].n'), [3, 4]);
  assert.deepEqual(names('$.rows[?(@.ok == true || @.s == "b")].n'), [1, 2, 3, 4]);
  assert.deepEqual(names('$.rows[?(@.ok && @.meta)].n'), [1, 4]);
  assert.deepEqual(names('$.rows[?(@.meta)].n'), [1, 2, 4]);
  assert.deepEqual(names('$.rows[?(!@.ok)].n'), [2]);
  assert.deepEqual(names('$.rows[?(@.meta.id == 4)].n'), [4]);
  assert.deepEqual(names('$.rows[?(@.s != "a" && (@.n == 2 || @.n == 3))].n'), [2, 3]);
});

test('JSONPath rejects malformed queries with readable errors', () => {
  const doc = { a: 1 };
  assert.equal(evaluateJsonPath(doc, '').ok, false);
  assert.match(evaluateJsonPath(doc, 'a.b').error, /\$ 开头/);
  assert.equal(evaluateJsonPath(doc, '$.a[?(@.x > 1)').ok, false);
  assert.equal(evaluateJsonPath(doc, '$.a[').ok, false);
  assert.equal(evaluateJsonPath(doc, '$.[]').ok, false);
  assert.equal(evaluateJsonPath(doc, '$.a[?(@.x == )]').ok, false);
  const ast = parseQueryAst('$.a.b[0]');
  assert.equal(ast.ok, true);
  assert.equal(ast.segments.length, 3);
});

test('parseLooseDocument accepts JSON, JSONC, JSON5 and JSONL', () => {
  assert.deepEqual(parseLooseDocument('{"a":1}').value, { a: 1 });
  assert.deepEqual(parseLooseDocument('{ /* x */ "a": 1, }').value, { a: 1 });
  assert.deepEqual(parseLooseDocument("{a:'x'}").value, { a: 'x' });
  assert.deepEqual(parseLooseDocument('{"a":1}\n{"a":2}').value, [{ a: 1 }, { a: 2 }]);
  assert.equal(parseLooseDocument('').ok, false);
});

test('export converts values to CSV and YAML', () => {
  const rows = [{ a: 1, b: 'x,y' }, { a: 2, c: { d: 3 } }];
  const csv = toCsv(rows);
  assert.equal(csv.ok, true);
  assert.deepEqual(csv.columns, ['a', 'b', 'c']);
  assert.equal(csv.csv, 'a,b,c\n1,"x,y",\n2,,"{""d"":3}"');
  assert.equal(toCsv([1, 2, 3]).csv, '1\n2\n3');
  assert.equal(toCsv([['a', 'b'], [1, 2]]).csv, 'a,b\n1,2');
  assert.equal(toCsv({ a: 'line1\nline2' }).csv, 'a\n"line1\nline2"');
  assert.equal(toCsv('scalar').ok, false);
  assert.equal(toCsv([]).csv, '');
  const yaml = toYaml({ a: 1, b: [{ c: 'x' }, { d: 2 }], e: [], f: {}, g: null });
  assert.equal(yaml, 'a: 1\nb:\n  - c: "x"\n  - d: 2\ne: []\nf: {}\ng: null\n');
  assert.equal(toYaml('a: "x"'), '"a: \\"x\\""\n');
});

test('serializeForExport returns text, extension and MIME per format', () => {
  const value = { b: 1, a: [1, 2] };
  const pretty = serializeForExport(value, 'json-pretty');
  const min = serializeForExport(value, 'json-min');
  const csv = serializeForExport([{ a: 1 }], 'csv');
  const yaml = serializeForExport(value, 'yaml');
  assert.equal(pretty.ok, true);
  assert.equal(pretty.text, JSON.stringify(value, null, 2));
  assert.equal(pretty.extension, 'json');
  assert.equal(min.text, JSON.stringify(value));
  assert.equal(csv.extension, 'csv');
  assert.equal(csv.mime, 'text/csv');
  assert.equal(yaml.extension, 'yaml');
  assert.equal(yaml.text, 'b: 1\na:\n  - 1\n  - 2\n');
  assert.equal(serializeForExport(undefined, 'json-pretty').ok, false);
});

test('string analysis detects Base64, URL, embedded JSON, ISO dates, timestamps and JWT', () => {
  assert.deepEqual(decodeBase64('5L2g5aW9'), '你好');
  assert.equal(decodeBase64('5L2g5aW9'.replace(/=+$/, '')), '你好');
  assert.equal(decodeBase64('not base64 at all'), null);
  assert.equal(decodeBase64('////'), null);
  assert.equal(decodeBase64('AA=='), null);
  assert.equal(decodeBase64('bad!'), null);
  assert.equal(decodeBase64('abc'), null);
  assert.equal(decodeUrl('a%20b%2Fc'), 'a b/c');
  assert.equal(decodeUrl('%E0%A4%A'), null);
  const ts = parseTimestamp(1700000000);
  assert.equal(ts.iso, '2023-11-14T22:13:20.000Z');
  assert.equal(parseTimestamp(1700000000000).seconds, 1700000000);
  assert.equal(parseTimestamp('1700000000').iso, '2023-11-14T22:13:20.000Z');
  assert.equal(parseTimestamp(12345), null);
  assert.equal(parseTimestamp('not-a-time'), null);
  const payload = Buffer.from(JSON.stringify({ sub: '123', exp: 9999999999 })).toString('base64url');
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const jwt = parseJwt(header + '.' + payload + '.sig');
  assert.equal(jwt.payload.sub, '123');
  assert.equal(jwt.expired, false);
  assert.equal(parseJwt('a.b'), null);
  assert.equal(parseJwt('a.b.c'), null);
  const expired = parseJwt(header + '.' + Buffer.from(JSON.stringify({ exp: 1 })).toString('base64url') + '.sig');
  assert.equal(expired.expired, true);
  const kinds = (value) => analyzeLiteral(value, 1700000000000).map((entry) => entry.kind);
  assert.deepEqual(kinds('5L2g5aW9'), ['base64']);
  assert.deepEqual(kinds('a%20b'), ['url']);
  assert.deepEqual(kinds('{"a":1}'), ['json']);
  const base64Json = Buffer.from('{"a":1}').toString('base64');
  const base64Entry = analyzeLiteral(base64Json, 1700000000000)[0];
  assert.equal(base64Entry.kind, 'base64');
  assert.deepEqual(base64Entry.json, { a: 1 });
  assert.deepEqual(kinds('2023-11-14T22:13:20Z'), ['isoDate']);
  assert.deepEqual(kinds(1700000000), ['timestamp']);
  assert.deepEqual(kinds(header + '.' + payload + '.sig'), ['jwt']);
  assert.deepEqual(kinds(42), []);
  assert.deepEqual(kinds('plain sentence'), []);
  const headerOnly = analyzeLiteral(header, 1700000000000);
  assert.ok(!headerOnly.some((entry) => entry.kind === 'jwt'));
});

test('diffJson reports added, removed and changed values with viewer paths', () => {
  const left = { a: 1, b: [1, 2], c: { d: 'x', e: true }, 'k.e y': 1 };
  const right = { a: 2, b: [1, 3, 4], c: { d: 'x', f: null }, 'k.e y': 2 };
  const result = diffJson(left, right);
  assert.equal(result.ok, true);
  assert.deepEqual(result.counts, { added: 2, removed: 1, changed: 3, total: 6 });
  const byPath = new Map(result.changes.map((change) => [change.path, change]));
  assert.deepEqual(byPath.get('$.a'), { path: '$.a', type: 'changed', left: 1, right: 2 });
  assert.deepEqual(byPath.get('$.b[1]'), { path: '$.b[1]', type: 'changed', left: 2, right: 3 });
  assert.deepEqual(byPath.get('$.b[2]'), { path: '$.b[2]', type: 'added', right: 4 });
  assert.deepEqual(byPath.get('$.c.e'), { path: '$.c.e', type: 'removed', left: true });
  assert.deepEqual(byPath.get('$.c.f'), { path: '$.c.f', type: 'added', right: null });
  assert.deepEqual(byPath.get('$["k.e y"]'), { path: '$["k.e y"]', type: 'changed', left: 1, right: 2 });
  const identical = diffJson({ a: [1, { b: null }] }, { a: [1, { b: null }] });
  assert.equal(identical.changes.length, 0);
  assert.equal(identical.counts.total, 0);
  const typeChange = diffJson({ a: { b: 1 } }, { a: [1] });
  assert.deepEqual(typeChange.changes, [{ path: '$.a', type: 'changed', left: { b: 1 }, right: [1] }]);
  const rootChange = diffJson(1, 2);
  assert.deepEqual(rootChange.changes, [{ path: '$', type: 'changed', left: 1, right: 2 }]);
  const limited = diffJson({ a: 1, b: 2, c: 3 }, { a: 9, b: 9, c: 9 }, { limit: 2 });
  assert.equal(limited.changes.length, 2);
  assert.equal(limited.truncated, true);
});

test('sortJsonKeys canonicalizes object key order recursively without reordering arrays', () => {
  const value = { z: 1, a: [{ d: 4, b: 2 }, 3], m: null };
  const sorted = sortJsonKeys(value);
  assert.deepEqual(Object.keys(sorted), ['a', 'm', 'z']);
  assert.deepEqual(Object.keys(sorted.a[0]), ['b', 'd']);
  assert.deepEqual(sorted.a[0], { b: 2, d: 4 });
  assert.equal(sorted.a[1], 3);
  assert.deepEqual(formatJsonLines(sorted), formatJsonLines({ a: [{ b: 2, d: 4 }, 3], m: null, z: 1 }));
  assert.notDeepEqual(formatJsonLines(sortJsonKeys({ b: 2, a: 1 })), formatJsonLines(sortJsonKeys({ a: 2, b: 1 })));
});

test('tree helpers used by query/diff navigation stay compatible', () => {
  const parsed = parseJsonl('{"user":{"name":"a"}}\n{"user":{"name":"b"}}\n', false);
  const tree = buildTree(parsed.value);
  const path = nodePath(tree, tree.nodes[tree.nodes[tree.rootId].childIds[1]]);
  assert.equal(path, '[1]');
  const found = findNodeByPath(tree, '[1].user.name');
  assert.ok(found);
  assert.equal(tree.nodes[found].value, 'b');
});
