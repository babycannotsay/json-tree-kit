import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateJsonPath } from '../src/client/query-model.js';
import {
  KEY_SUMMARY_STORE,
  aggregateMatches,
  deleteTemplateFromStore,
  evaluateTemplate,
  fileKeyFromStorageKey,
  locateOriginalPath,
  nextTemplateId,
  normalizeItem,
  normalizeStore,
  normalizeTemplate,
  resolveConfig,
  structureSignature,
  toJsonPath,
} from '../src/models/key-summary-model.js';

const pathEval = (root, expression) => evaluateJsonPath(root, expression);

test('structureSignature describes root fields and value types deterministically', () => {
  assert.equal(
    structureSignature({ user: { name: 'Ann' }, id: 7, tags: ['a'] }),
    '{"id":number,"tags":array,"user":object}',
  );
  assert.equal(
    structureSignature({ b: 'text', a: 1 }),
    structureSignature({ a: 3, b: 'other' }),
    'key order and actual scalar values must not change the signature',
  );
  assert.equal(structureSignature([{ id: 1, name: 'a', extra: null }]), '[{"extra":null,"id":number,"name":string}]');
  assert.equal(structureSignature(['a', 'b']), '[string]');
  assert.equal(structureSignature([]), '[]');
  assert.equal(structureSignature([null, { ok: true }]), '[{"ok":boolean}]');
  assert.equal(structureSignature([null, null]), '[null]');
  assert.equal(structureSignature('x'), 'string');
  assert.equal(structureSignature(42), 'number');
  assert.equal(structureSignature(null), 'null');
  assert.equal(
    structureSignature({ user: { name: 'Ann' } }),
    structureSignature({ user: { id: 1 } }),
    'the signature is deliberately only the root type and root field types',
  );
});

test('normalizeTemplate keeps label/path items and drops malformed input', () => {
  const template = normalizeTemplate({
    id: 't1',
    name: '  订单  ',
    signature: ' {"a":"number"} ',
    items: [
      { label: '金额', path: ' $.amount ' },
      { label: '多路径', paths: ['$.a', ' $.b ', '$.a', 3] },
      { label: ' 金额 ', path: '$.amount' },
      null,
      { label: 1 },
    ],
  });
  assert.equal(template.id, 't1');
  assert.equal(template.name, '订单');
  assert.equal(template.signature, '{"a":"number"}');
  assert.deepEqual(template.items, [
    { id: 'item-1', label: '金额', paths: [' $.amount ', '$.amount'] },
    { id: 'item-2', label: '多路径', paths: ['$.a', ' $.b ', '$.a'] },
    { id: 'item-3', label: '', paths: [] },
  ]);
  assert.equal(normalizeItem(null).id, 'item-1');
  assert.deepEqual(normalizeItem({ id: 'x', label: 'A', path: '$.a' }), { id: 'x', label: 'A', paths: ['$.a'] });
  assert.deepEqual(normalizeItem({ id: 'y', label: 'A', paths: ['$.a', '$.b', 3] }), {
    id: 'y',
    label: 'A',
    paths: ['$.a', '$.b'],
  });
  assert.equal(nextTemplateId(new Set(['template-1', 'template-2'])), 'template-3');
});

test('normalizeTemplate folds repeated labels from older templates into one item', () => {
  const template = normalizeTemplate({
    id: 'old',
    name: 'Zipkin',
    signature: 'sig',
    items: [
      { id: 'a', label: '费用实例', path: '$.a' },
      { id: 'b', label: '参与人', path: '$.b' },
      { id: 'c', label: '费用实例', paths: ['$.c', '$.a', '$.d'] },
      { id: 'd', label: ' 费用实例 ', path: '$.e' },
      { id: 'e', label: '', path: '$.x' },
      { id: 'f', label: '  ', path: '$.y' },
    ],
  });
  assert.deepEqual(template.items, [
    { id: 'a', label: '费用实例', paths: ['$.a', '$.c', '$.d', '$.e'] },
    { id: 'b', label: '参与人', paths: ['$.b'] },
    { id: 'e', label: '', paths: ['$.x'] },
    { id: 'f', label: '  ', paths: ['$.y'] },
  ]);
});

test('normalizeStore filters dangling bindings and recent picks; recent must match the template signature', () => {
  const sig = '{"id":number}';
  const store = normalizeStore({
    templates: [
      { id: 't1', name: 'ID', signature: sig, items: [{ label: 'ID', path: '$.id' }] },
      { id: 't1', name: 'duplicate', signature: sig, items: [] },
      null,
    ],
    files: {
      'doc.json': { templateId: 't1', signature: sig },
      missing: { templateId: 'gone', signature: sig },
    },
    recent: { [sig]: 't1', other: 't1' },
  });
  assert.equal(store.version, 2);
  assert.equal(store.templates.length, 1);
  assert.equal(store.templates[0].name, 'ID');
  assert.deepEqual(store.files, { 'doc.json': { templateId: 't1', signature: sig } });
  assert.deepEqual(store.recent, { [sig]: 't1' });
  assert.deepEqual(normalizeStore(null), { version: 2, templates: [], files: {}, recent: {} });
  assert.equal(KEY_SUMMARY_STORE, 'json-tree-kit:key-summary:v2');
});

test('toJsonPath turns tree selection paths into absolute JSONPath', () => {
  assert.equal(toJsonPath(''), '$');
  assert.equal(toJsonPath('$'), '$');
  assert.equal(toJsonPath('items[0].price'), '$.items[0].price');
  assert.equal(toJsonPath('["a b"].x'), '$["a b"].x');
  assert.equal(toJsonPath('$.user.name'), '$.user.name');
  assert.equal(fileKeyFromStorageKey('json-tree-kit:D:/x.json', 'json-tree-kit:'), 'D:/x.json');
  assert.equal(fileKeyFromStorageKey('', 'json-tree-kit:'), 'untitled');
});

test('resolveConfig auto-matches by signature, remembers recent picks and scopes explicit picks to that structure', () => {
  const sig = structureSignature({ id: 1, name: 'a' });
  const store = normalizeStore({
    templates: [
      { id: 'a', name: 'A', signature: sig, items: [] },
      { id: 'b', name: 'B', signature: sig, items: [] },
      { id: 'c', name: 'C', signature: '{"id":number}', items: [] },
    ],
    recent: { [sig]: 'b' },
    files: { doc: { templateId: 'c', signature: sig } },
  });
  const docResolved = resolveConfig(store, 'doc', sig);
  assert.equal(docResolved.autoTemplate.id, 'b');
  assert.equal(docResolved.explicitTemplateId, 'c', 'an explicit pick overrides the automatic match for this document');
  assert.equal(docResolved.template.id, 'c');

  const other = resolveConfig(store, 'other', sig);
  assert.equal(other.explicitTemplateId, '');
  assert.equal(other.template.id, 'b', 'the recently chosen template wins ties between matching signatures');

  const changed = resolveConfig(store, 'doc', '{"id":number}');
  assert.equal(changed.explicitTemplateId, '', 'an explicit pick from another structure must not leak');
  assert.equal(changed.template.id, 'c');

  assert.equal(resolveConfig(store, 'other', '{"x":"string"}').template, null);
  assert.equal(resolveConfig(store, 'doc', '').template, null);
});

test('deleteTemplateFromStore removes the template, its file bindings and recent picks', () => {
  const sig = '{"id":number}';
  const store = normalizeStore({
    templates: [
      { id: 't1', name: 'one', signature: sig, items: [] },
      { id: 't2', name: 'two', signature: sig, items: [] },
    ],
    files: { doc: { templateId: 't1', signature: sig }, other: { templateId: 't2', signature: sig } },
    recent: { [sig]: 't1' },
  });
  const result = deleteTemplateFromStore(store, 't1');
  assert.equal(result.ok, true);
  assert.deepEqual(
    result.store.templates.map((template) => template.id),
    ['t2'],
  );
  assert.deepEqual(result.store.files, { other: { templateId: 't2', signature: sig } });
  assert.deepEqual(result.store.recent, {});
  assert.equal(deleteTemplateFromStore(result.store, 't1').ok, false);
});

test('evaluateTemplate evaluates label → JSONPath rows, merges multiple paths and counts unique hits', () => {
  const doc = { user: { name: 'Ann', id: 7 }, items: [{ price: 10 }, { price: 20 }], secret: 'hidden' };
  const template = {
    items: [
      { id: 'name', label: '姓名', paths: [' $.user.name '] },
      { id: 'prices', label: '价格', paths: ['$.items[*].price'] },
      { id: 'missing', label: '缺失', paths: ['$.nope'] },
      { id: 'bad', label: '坏路径', paths: ['$.user['] },
      { id: 'blank', label: '空', paths: ['   ', ''] },
      { id: 'deep', label: '所有价格', paths: ['$..price', '$.items[0].price'] },
      { id: 'mixed', label: '姓名与价格', paths: ['$.user.name', '$.items[*].price', '$.user['] },
    ],
  };
  const result = evaluateTemplate(doc, template, pathEval);
  assert.equal(result.rows.length, 7);
  assert.equal(result.rows[0].status, 'ok');
  assert.equal(result.rows[0].label, '姓名');
  assert.deepEqual(result.rows[0].paths, [' $.user.name ']);
  assert.deepEqual(result.rows[0].matches, [{ value: 'Ann', path: '$.user.name' }]);
  assert.equal(result.rows[1].status, 'ok');
  assert.deepEqual(
    result.rows[1].matches.map((match) => match.value),
    [10, 20],
  );
  assert.deepEqual(
    result.rows[1].matches.map((match) => match.path),
    ['$.items[0].price', '$.items[1].price'],
  );
  assert.equal(result.rows[2].status, 'empty');
  assert.deepEqual(result.rows[2].matches, []);
  assert.deepEqual(result.rows[2].errors, []);
  assert.equal(result.rows[3].status, 'invalid');
  assert.equal(result.rows[3].matches.length, 0);
  assert.equal(result.rows[3].errors.length, 1);
  assert.equal(result.rows[3].errors[0].path, '$.user[');
  assert.ok(result.rows[3].errors[0].error.length > 0);
  assert.equal(result.rows[4].status, 'blank');
  assert.deepEqual(result.rows[4].matches, []);
  assert.equal(result.rows[5].status, 'ok');
  assert.deepEqual(
    result.rows[5].matches.map((match) => match.value),
    [10, 20],
    'the same node reached by two lines of one item is counted once',
  );
  assert.equal(result.rows[6].status, 'ok');
  assert.deepEqual(
    result.rows[6].matches.map((match) => match.value),
    ['Ann', 10, 20],
  );
  assert.equal(result.rows[6].errors.length, 1);
  assert.equal(result.totalHits, 8);
});

test('recursive JSONPath finds the same field at any depth, and a throwing evaluator becomes an invalid row', () => {
  const nested = { data: { status: 'paid', nested: { status: 'done' } }, status: 'ok' };
  const template = { items: [{ id: 's', label: '状态', path: '$..status' }] };
  const result = evaluateTemplate(nested, template, pathEval);
  assert.equal(result.rows[0].status, 'ok');
  assert.deepEqual(
    result.rows[0].matches.map((match) => match.value),
    ['paid', 'done', 'ok'],
  );

  const failed = evaluateTemplate(nested, template, () => {
    throw new Error('boom');
  });
  assert.equal(failed.rows[0].status, 'invalid');
  assert.equal(failed.rows[0].errors[0].error, 'boom');
  assert.equal(failed.totalHits, 0);
  assert.deepEqual(evaluateTemplate(nested, null, pathEval), { rows: [], totalHits: 0 });
});

test('aggregateMatches rebuilds a label value as nested JSON with the shared path prefix stripped', () => {
  const root = {
    data: {
      user: { name: 'Ann', age: 30 },
      items: [
        { price: 10, name: 'a' },
        { price: 20, name: 'b' },
        { price: 30, name: 'c' },
      ],
    },
  };
  const template = {
    items: [{ id: 'i1', label: '关注', paths: ['$.data.user.name', '$.data.user.age', '$.data.items[*].price'] }],
  };
  const row = evaluateTemplate(root, template, pathEval).rows[0];
  const aggregate = aggregateMatches(row.matches);
  assert.equal(aggregate.prefix, '$.data');
  assert.deepEqual(aggregate.value, {
    user: { name: 'Ann', age: 30 },
    items: [{ price: 10 }, { price: 20 }, { price: 30 }],
  });
  assert.equal(aggregate.locate['$'], '$.data');
  assert.equal(locateOriginalPath(aggregate.locate, '$.user.name'), '$.data.user.name');
  assert.equal(locateOriginalPath(aggregate.locate, '$.items[2]'), '$.data.items[2]');
  assert.equal(locateOriginalPath(aggregate.locate, '$.items[2].price'), '$.data.items[2].price');
  assert.equal(locateOriginalPath(aggregate.locate, '$.user.missing'), '$.data.user.missing');
  assert.equal(locateOriginalPath(aggregate.locate, '$.nope'), '$.data.nope');
  assert.equal(locateOriginalPath(null, '$.a'), '');
  assert.equal(aggregateMatches([]), null);
});

test('aggregateMatches compacts sparse array picks and maps them back to the original indices', () => {
  const matches = [
    { path: '$.data.items[2].price', value: 30 },
    { path: '$.data.items[1].price', value: 20 },
  ];
  const aggregate = aggregateMatches(matches);
  assert.equal(aggregate.prefix, '$.data.items');
  assert.deepEqual(aggregate.value, [{ price: 20 }, { price: 30 }]);
  assert.equal(locateOriginalPath(aggregate.locate, '$[0]'), '$.data.items[1]');
  assert.equal(locateOriginalPath(aggregate.locate, '$[1]'), '$.data.items[2]');
});

test('aggregateMatches keeps a matched object whole and handles keys that need bracket quoting', () => {
  const whole = aggregateMatches([
    { path: '$.data.obj', value: { a: 1, b: { c: 2 } } },
    { path: '$.data.obj.a', value: 1 },
  ]);
  assert.deepEqual(whole.value, { a: 1, b: { c: 2 } });
  assert.equal(whole.prefix, '$.data.obj');
  assert.equal(locateOriginalPath(whole.locate, '$.b.c'), '$.data.obj.b.c');

  const odd = aggregateMatches([
    { path: "$['odd key']['x-y']", value: 5 },
    { path: "$['odd key'].plain", value: 'text' },
  ]);
  assert.equal(odd.prefix, '$["odd key"]');
  assert.deepEqual(odd.value, { 'x-y': 5, plain: 'text' });
  assert.equal(locateOriginalPath(odd.locate, '$["x-y"]'), '$["odd key"]["x-y"]');
  assert.equal(locateOriginalPath(odd.locate, '$.plain'), '$["odd key"].plain');
});
