import test from 'node:test';
import assert from 'node:assert/strict';
import { buildTree } from '../src/models/tree-model.js';
import {
  buildTableModel,
  isObjectArray,
  moveColumn,
  moveColumnWithinGroup,
  reconcileColumnOrder,
  sortTableRows,
  toggleColumnPinned,
} from '../src/models/table-model.js';

function modelFor(data, options) {
  const tree = buildTree(data);
  const node = tree.nodes[tree.rootId];
  return { tree, node, model: buildTableModel(tree, node, options) };
}

function valueOf(model, rowIndex, label) {
  const column = model.columns.find((entry) => entry.label === label);
  const row = model.rows[rowIndex];
  const node = column && row.cells.get(column.id);
  return node ? node.value : undefined;
}

test('table model expands pure object columns and keeps mixed parents', () => {
  const { model } = modelFor([
    {
      id: 1,
      profile: { name: 'Ann', address: { city: 'Paris', zip: '75001' } },
      tags: ['a', 'b'],
      items: [{ n: 1 }],
      mixed: 5,
    },
    {
      id: 2,
      profile: { name: 'Bob', address: { city: 'Lyon' } },
      items: [],
      mixed: { v: 7 },
    },
    { id: 3, tags: [], extra: true },
  ]);

  assert.deepEqual(model.columns.map((column) => column.label), [
    'id',
    'profile.name',
    'profile.address.city',
    'profile.address.zip',
    'tags',
    'items',
    'mixed',
    'mixed.v',
    'extra',
  ]);
  assert.equal(model.truncated, false);
  assert.equal(valueOf(model, 0, 'profile.name'), 'Ann');
  assert.equal(valueOf(model, 1, 'profile.name'), 'Bob');
  assert.equal(valueOf(model, 2, 'profile.name'), undefined);
  assert.deepEqual(valueOf(model, 1, 'mixed'), { v: 7 });
  assert.equal(valueOf(model, 1, 'mixed.v'), 7);
  assert.equal(valueOf(model, 0, 'mixed'), 5);
  assert.equal(valueOf(model, 0, 'items').length, 1);
});

test('table model respects depth and column limits', () => {
  const data = [{ profile: { address: { city: 'Paris' } } }];
  const shallow = modelFor(data, { maxDepth: 2 }).model;
  assert.deepEqual(shallow.columns.map((column) => column.label), [
    'profile.address',
  ]);
  assert.equal(shallow.truncated, false);

  const limited = modelFor(data, { maxDepth: 4, maxColumns: 1 }).model;
  assert.deepEqual(limited.columns.map((column) => column.label), ['profile.address.city']);
  assert.equal(limited.truncated, false);

  const narrow = modelFor([{ a: 1, b: 2 }], { maxColumns: 1 }).model;
  assert.deepEqual(narrow.columns.map((column) => column.label), ['a']);
  assert.equal(narrow.truncated, true);
});

test('table model detects object arrays and stable column ids', () => {
  const { tree, node, model } = modelFor([{ a: { b: 1 } }, { a: { b: 2 } }]);
  assert.equal(isObjectArray(tree, node), true);
  const emptyTree = buildTree([]);
  assert.equal(isObjectArray(emptyTree, emptyTree.nodes[emptyTree.rootId]), false);
  const mixedTree = buildTree([{ a: 1 }, 2]);
  assert.equal(isObjectArray(mixedTree, mixedTree.nodes[mixedTree.rootId]), false);
  const column = model.columns.find((entry) => entry.label === 'a.b');
  assert.match(column.id, /^p:\["a","b"\]$/);
  assert.deepEqual(column.path, ['a', 'b']);
});

test('table row sorting is stable and handles missing cells', () => {
  const { model } = modelFor([
    { name: 'b', score: 2 },
    { name: 'a', score: 3 },
    { name: 'c' },
    { name: 'a', score: 1 },
  ]);
  const score = model.columns.find((column) => column.label === 'score');
  const sorted = sortTableRows(model.rows, score.id, -1);
  assert.deepEqual(sorted.map((row) => row.index), [1, 0, 3, 2]);
  const name = model.columns.find((column) => column.label === 'name');
  const byName = sortTableRows(model.rows, name.id, 1);
  assert.deepEqual(byName.map((row) => row.index), [1, 3, 0, 2]);
});

test('column order reconciliation, pinning and movement', () => {
  const columns = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }];
  assert.deepEqual(reconcileColumnOrder(columns, ['c', 'x', 'c']), ['c', 'a', 'b', 'd']);

  let pinned = new Set();
  let order = ['a', 'b', 'c', 'd'];
  let state = toggleColumnPinned(order, pinned, 'c');
  order = state.order;
  pinned = state.pinned;
  assert.deepEqual(order, ['c', 'a', 'b', 'd']);
  assert.equal(pinned.has('c'), true);

  state = toggleColumnPinned(order, pinned, 'd');
  order = state.order;
  pinned = state.pinned;
  assert.deepEqual(order, ['c', 'd', 'a', 'b']);

  state = toggleColumnPinned(order, pinned, 'c');
  order = state.order;
  pinned = state.pinned;
  assert.deepEqual(order, ['d', 'c', 'a', 'b']);
  assert.equal(pinned.has('c'), false);

  assert.deepEqual(moveColumn(['d', 'c', 'a', 'b'], 'a', 'd', true), ['a', 'd', 'c', 'b']);
  assert.deepEqual(moveColumn(['d', 'c', 'a', 'b'], 'b', 'c', false), ['d', 'c', 'b', 'a']);
  assert.deepEqual(moveColumnWithinGroup(['d', 'c', 'a', 'b'], new Set(['d']), 'd', 1), ['d', 'c', 'a', 'b']);
  assert.deepEqual(moveColumnWithinGroup(['d', 'c', 'a', 'b'], new Set(['d']), 'a', -1), ['d', 'a', 'c', 'b']);
});
