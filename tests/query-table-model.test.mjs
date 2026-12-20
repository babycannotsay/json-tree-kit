import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildQueryTable,
  QUERY_TABLE_MAX_COLUMNS,
  QUERY_TABLE_MAX_ROWS,
  QUERY_TABLE_VALUE_COLUMN,
} from '../src/models/query-table-model.js';

function cell(model, rowIndex, label) {
  const column = model.columns.find((entry) => entry.label === label);
  return column ? model.rows[rowIndex].cells.get(column.id) : undefined;
}

test('object matches become rows with union columns and flattened nested objects', () => {
  const model = buildQueryTable([
    { path: '$.items[0]', value: { id: 1, profile: { name: 'Ann', address: { city: 'Paris' } }, tags: ['a'] } },
    { path: '$.items[2]', value: { id: 2, profile: { name: 'Bob' }, extra: true } },
  ]);
  assert.ok(model);
  assert.deepEqual(
    model.columns.map((column) => column.label),
    ['id', 'profile.name', 'profile.address.city', 'tags', 'extra'],
  );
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
    model.columns.map((column) => column.label),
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
    model.columns.map((column) => column.label),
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

test('scalar-only matches and empty results are not tabular', () => {
  assert.equal(buildQueryTable([]), null);
  assert.equal(
    buildQueryTable([
      { path: '$.a', value: 1 },
      { path: '$.b', value: 'x' },
    ]),
    null,
  );
  assert.equal(buildQueryTable([{ path: '$.items', value: [] }]), null);
  assert.equal(buildQueryTable(null), null);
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
    model.columns.map((column) => column.label),
    ['id', 'value', 'value'],
  );
  assert.equal(model.columns[2].id, QUERY_TABLE_VALUE_COLUMN);
  assert.equal(model.columns[2].synthetic, true);
  assert.equal(cell(model, 0, 'id'), 1);
  assert.equal(cell(model, 0, 'value'), 'inner');
  assert.equal(model.rows[1].cells.get(QUERY_TABLE_VALUE_COLUMN), 'plain');
  assert.equal(model.rows[1].cells.has(model.columns[1].id), false);
});

test('columns with non-identifier keys use bracket notation labels', () => {
  const model = buildQueryTable([{ path: '$.a', value: { 'first name': 'Ann', ok: true } }]);
  assert.ok(model);
  assert.deepEqual(
    model.columns.map((column) => column.label),
    ['["first name"]', 'ok'],
  );
});

test('row and column caps are reported and depth limits stop flattening', () => {
  const rows = Array.from({ length: 5 }, (_, i) => ({ path: '$[' + i + ']', value: { id: i } }));
  const cappedRows = buildQueryTable(rows, { maxRows: 3 });
  assert.equal(cappedRows.rows.length, 3);
  assert.equal(cappedRows.rowCount, 5);
  assert.equal(cappedRows.truncatedRows, true);

  const wide = { a: { b: { c: { d: 1 } } } };
  const shallow = buildQueryTable([{ path: '$.x', value: wide }], { maxDepth: 2 });
  assert.deepEqual(
    shallow.columns.map((column) => column.label),
    ['a.b'],
  );
  assert.deepEqual(shallow.rows[0].cells.get(shallow.columns[0].id), { c: { d: 1 } });

  const many = {};
  for (let i = 0; i < QUERY_TABLE_MAX_COLUMNS + 5; i++) many['k' + i] = i;
  const cappedColumns = buildQueryTable([{ path: '$.x', value: many }]);
  assert.equal(cappedColumns.columns.length, QUERY_TABLE_MAX_COLUMNS);
  assert.equal(cappedColumns.truncatedColumns, true);

  const manyRows = Array.from({ length: QUERY_TABLE_MAX_ROWS + 2 }, (_, i) => ({ id: i }));
  const cappedDefault = buildQueryTable([{ path: '$.x', value: manyRows }]);
  assert.equal(cappedDefault.rows.length, QUERY_TABLE_MAX_ROWS);
  assert.equal(cappedDefault.truncatedRows, true);
});
