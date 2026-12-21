import test from 'node:test';
import assert from 'node:assert/strict';
import { buildQueryTable, QUERY_TABLE_MAX_ROWS, QUERY_TABLE_VALUE_COLUMN } from '../src/models/query-table-model.js';
import { resolveVisibleColumns } from '../src/models/table-model.js';

function column(model, label) {
  return model.columns.find((entry) => entry.label === label);
}

function cell(model, rowIndex, label) {
  const entry = column(model, label);
  return entry ? model.rows[rowIndex].cells.get(entry.id) : undefined;
}

function labels(model, expanded = []) {
  return resolveVisibleColumns(model.columns, { expanded: new Set(expanded) }).visible.map((entry) => entry.label);
}

test('object matches keep nested objects collapsed until their column is expanded', () => {
  const model = buildQueryTable([
    { path: '$.items[0]', value: { id: 1, profile: { name: 'Ann', address: { city: 'Paris' } }, tags: ['a'] } },
    { path: '$.items[2]', value: { id: 2, profile: { name: 'Bob' }, extra: true } },
  ]);
  assert.ok(model);
  assert.deepEqual(
    model.columns.map((entry) => entry.label),
    ['id', 'profile', 'profile.name', 'profile.address', 'profile.address.city', 'tags', 'extra'],
  );
  assert.deepEqual(labels(model), ['id', 'profile', 'tags', 'extra']);
  const profile = column(model, 'profile');
  assert.equal(profile.pureObject, true);
  assert.deepEqual(labels(model, [profile.id]), ['id', 'profile.name', 'profile.address', 'tags', 'extra']);
  const address = column(model, 'profile.address');
  assert.deepEqual(labels(model, [profile.id, address.id]), [
    'id',
    'profile.name',
    'profile.address.city',
    'tags',
    'extra',
  ]);
  assert.equal(model.rowCount, 2);
  assert.equal(model.truncatedRows, false);
  assert.equal(model.truncatedColumns, false);
  assert.deepEqual(
    model.rows.map((row) => row.path),
    ['$.items[0]', '$.items[2]'],
  );
  assert.equal(cell(model, 0, 'id'), 1);
  assert.equal(cell(model, 0, 'profile.name'), 'Ann');
  assert.equal(cell(model, 0, 'profile.address.city'), 'Paris');
  assert.deepEqual(cell(model, 0, 'tags'), ['a']);
  assert.equal(cell(model, 0, 'extra'), undefined);
  assert.equal(model.rows[0].cells.has(column(model, 'extra').id), false);
  assert.equal(cell(model, 1, 'profile.name'), 'Bob');
  assert.equal(cell(model, 1, 'profile.address.city'), undefined);
  assert.equal(cell(model, 1, 'extra'), true);
});

test('an array match is expanded into one row per element with indexed paths', () => {
  const model = buildQueryTable([
    {
      path: '$.items',
      value: [
        { name: 'a', price: 5 },
        { name: 'b', price: 20 },
      ],
    },
  ]);
  assert.ok(model);
  assert.deepEqual(
    model.columns.map((entry) => entry.label),
    ['name', 'price'],
  );
  assert.deepEqual(
    model.rows.map((row) => row.path),
    ['$.items[0]', '$.items[1]'],
  );
  assert.equal(model.rowCount, 2);
  assert.equal(cell(model, 0, 'name'), 'a');
  assert.equal(cell(model, 1, 'price'), 20);
});

test('multiple array matches flatten into shared rows', () => {
  const model = buildQueryTable([
    { path: '$.a', value: [{ id: 1 }, { id: 2 }] },
    { path: '$.b', value: [{ id: 3 }] },
  ]);
  assert.ok(model);
  assert.deepEqual(
    model.columns.map((entry) => entry.label),
    ['id'],
  );
  assert.deepEqual(
    model.rows.map((row) => row.path),
    ['$.a[0]', '$.a[1]', '$.b[0]'],
  );
  assert.deepEqual(
    model.rows.map((row) => cell(model, row.index, 'id')),
    [1, 2, 3],
  );
});

test('empty results are not tabular', () => {
  assert.equal(buildQueryTable([]), null);
  assert.equal(buildQueryTable([{ path: '$.items', value: [] }]), null);
  assert.equal(buildQueryTable(null), null);
});

test('scalar-only matches share a synthetic value column with their own paths', () => {
  const model = buildQueryTable([
    { path: '$.items[0].name', value: 'a' },
    { path: '$.items[1].name', value: 'b' },
    { path: '$.items[2].name', value: null },
  ]);
  assert.ok(model);
  assert.equal(model.columns.length, 1);
  assert.equal(model.columns[0].synthetic, true);
  assert.equal(model.columns[0].id, QUERY_TABLE_VALUE_COLUMN);
  assert.equal(model.columns[0].label, 'value');
  assert.equal(model.rowCount, 3);
  assert.equal(model.truncatedRows, false);
  assert.equal(model.truncatedColumns, false);
  assert.deepEqual(
    model.rows.map((row) => row.path),
    ['$.items[0].name', '$.items[1].name', '$.items[2].name'],
  );
  assert.deepEqual(
    model.rows.map((row) => row.cells.get(QUERY_TABLE_VALUE_COLUMN)),
    ['a', 'b', null],
  );
  assert.deepEqual(
    model.rows.map((row) => row.value),
    ['a', 'b', null],
  );
});

test('scalar array matches become a single value column', () => {
  const model = buildQueryTable([{ path: '$.names', value: ['a', 'b', null] }]);
  assert.ok(model);
  assert.equal(model.columns.length, 1);
  assert.equal(model.columns[0].synthetic, true);
  assert.equal(model.columns[0].id, QUERY_TABLE_VALUE_COLUMN);
  assert.deepEqual(
    model.rows.map((row) => row.cells.get(QUERY_TABLE_VALUE_COLUMN)),
    ['a', 'b', null],
  );
  assert.deepEqual(
    model.rows.map((row) => row.path),
    ['$.names[0]', '$.names[1]', '$.names[2]'],
  );
});

test('mixed object and scalar rows keep object columns and a trailing value column', () => {
  const model = buildQueryTable([
    { path: '$.items[0]', value: { id: 1, value: 'inner' } },
    { path: '$.items[1]', value: 'plain' },
  ]);
  assert.ok(model);
  assert.deepEqual(
    model.columns.map((entry) => entry.label),
    ['id', 'value', 'value'],
  );
  assert.equal(model.columns[2].id, QUERY_TABLE_VALUE_COLUMN);
  assert.equal(model.columns[2].synthetic, true);
  assert.equal(cell(model, 0, 'id'), 1);
  assert.equal(cell(model, 0, 'value'), 'inner');
  assert.equal(model.rows[1].cells.get(QUERY_TABLE_VALUE_COLUMN), 'plain');
  assert.equal(model.rows[1].cells.has(model.columns[1].id), false);
  assert.equal(model.rows[0].cells.has(QUERY_TABLE_VALUE_COLUMN), false);
});

test('columns with non-identifier keys use bracket notation labels', () => {
  const model = buildQueryTable([{ path: '$.a', value: { 'first name': 'Ann', ok: true } }]);
  assert.ok(model);
  assert.deepEqual(
    model.columns.map((entry) => entry.label),
    ['["first name"]', 'ok'],
  );
});

test('nested objects are not cut off by a depth limit and wide objects are not capped', () => {
  const deep = { a: { b: { c: { d: { e: { f: { g: { h: 1 } } } } } } } };
  const model = buildQueryTable([{ path: '$.x', value: deep }]);
  assert.deepEqual(
    model.columns.map((entry) => entry.label),
    ['a', 'a.b', 'a.b.c', 'a.b.c.d', 'a.b.c.d.e', 'a.b.c.d.e.f', 'a.b.c.d.e.f.g', 'a.b.c.d.e.f.g.h'],
  );
  const expanded = ['a', 'a.b', 'a.b.c', 'a.b.c.d', 'a.b.c.d.e', 'a.b.c.d.e.f', 'a.b.c.d.e.f.g'].map(
    (label) => column(model, label).id,
  );
  assert.deepEqual(labels(model, expanded), ['a.b.c.d.e.f.g.h']);
  assert.equal(cell(model, 0, 'a.b.c.d.e.f.g.h'), 1);

  const many = {};
  for (let i = 0; i < 450; i++) many['k' + i] = i;
  const wide = buildQueryTable([{ path: '$.x', value: many }]);
  assert.equal(wide.columns.length, 450);
  assert.equal(wide.truncatedColumns, false);
  assert.equal(wide.rows[0].cells.get(wide.columns[449].id), 449);
});

test('only the row display limit remains and it is reported as truncated rows', () => {
  const rows = Array.from({ length: 5 }, (_, i) => ({ path: '$[' + i + ']', value: { id: i } }));
  const cappedRows = buildQueryTable(rows, { maxRows: 3 });
  assert.equal(cappedRows.rows.length, 3);
  assert.equal(cappedRows.rowCount, 5);
  assert.equal(cappedRows.truncatedRows, true);

  const manyRows = Array.from({ length: QUERY_TABLE_MAX_ROWS + 2 }, (_, i) => ({ id: i }));
  const cappedDefault = buildQueryTable([{ path: '$.x', value: manyRows }]);
  assert.equal(cappedDefault.rows.length, QUERY_TABLE_MAX_ROWS);
  assert.equal(cappedDefault.rowCount, QUERY_TABLE_MAX_ROWS + 2);
  assert.equal(cappedDefault.truncatedRows, true);
  assert.equal(cappedDefault.truncatedColumns, false);
});
