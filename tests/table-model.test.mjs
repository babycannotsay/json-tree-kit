import test from 'node:test';
import assert from 'node:assert/strict';
import { buildTree } from '../src/models/tree-model.js';
import {
  buildTableModel,
  filterTableRows,
  invertColumnsVisibility,
  isObjectArray,
  moveColumn,
  moveColumnWithinGroup,
  normalizeTableLayout,
  reconcileColumnOrder,
  resolveVisibleColumns,
  serializeTableRows,
  showAllColumns,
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

test('table model builds a column tree with collapsed pure objects and mixed parents', () => {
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

  assert.deepEqual(
    model.columns.map((column) => column.label),
    [
      'id',
      'profile',
      'profile.name',
      'profile.address',
      'profile.address.city',
      'profile.address.zip',
      'tags',
      'items',
      'mixed',
      'mixed.v',
      'extra',
    ],
  );
  assert.equal(model.truncated, false);
  const id = (label) => model.columns.find((column) => column.label === label).id;
  const visibleLabels = (layout) => resolveVisibleColumns(model.columns, layout).visible.map((column) => column.label);
  assert.deepEqual(visibleLabels(), ['id', 'profile', 'tags', 'items', 'mixed', 'extra']);
  assert.deepEqual(visibleLabels({ expanded: new Set([id('profile')]) }), [
    'id',
    'profile.name',
    'profile.address',
    'tags',
    'items',
    'mixed',
    'extra',
  ]);
  assert.deepEqual(visibleLabels({ expanded: new Set([id('profile'), id('profile.address')]) }), [
    'id',
    'profile.name',
    'profile.address.city',
    'profile.address.zip',
    'tags',
    'items',
    'mixed',
    'extra',
  ]);
  assert.deepEqual(visibleLabels({ expanded: new Set([id('profile'), id('mixed')]) }), [
    'id',
    'profile.name',
    'profile.address',
    'tags',
    'items',
    'mixed',
    'mixed.v',
    'extra',
  ]);
  assert.deepEqual(visibleLabels({ expanded: new Set([id('profile')]), hidden: new Set([id('profile')]) }), [
    'id',
    'tags',
    'items',
    'mixed',
    'extra',
  ]);
  assert.equal(model.columns.find((column) => column.label === 'profile').pureObject, true);
  assert.equal(model.columns.find((column) => column.label === 'mixed').pureObject, false);
  assert.equal(valueOf(model, 0, 'profile.name'), 'Ann');
  assert.equal(valueOf(model, 1, 'profile.name'), 'Bob');
  assert.equal(valueOf(model, 2, 'profile.name'), undefined);
  assert.deepEqual(valueOf(model, 1, 'mixed'), { v: 7 });
  assert.equal(valueOf(model, 1, 'mixed.v'), 7);
  assert.equal(valueOf(model, 0, 'mixed'), 5);
  assert.equal(valueOf(model, 0, 'items').length, 1);
});

test('table model keeps deep and wide column trees without depth or column caps', () => {
  const data = [{ profile: { address: { city: 'Paris' } } }];
  const shallow = modelFor(data, { maxDepth: 2 }).model;
  assert.deepEqual(
    shallow.columns.map((column) => column.label),
    ['profile', 'profile.address', 'profile.address.city'],
  );
  assert.equal(shallow.truncated, false);

  const limited = modelFor(data, { maxDepth: 4, maxColumns: 1 }).model;
  assert.deepEqual(
    limited.columns.map((column) => column.label),
    ['profile', 'profile.address', 'profile.address.city'],
  );
  assert.equal(limited.truncated, false);

  const narrow = modelFor([{ a: 1, b: 2 }], { maxColumns: 1 }).model;
  assert.deepEqual(
    narrow.columns.map((column) => column.label),
    ['a', 'b'],
  );
  assert.equal(narrow.truncated, false);

  let deepValue = 1;
  for (let i = 0; i < 120; i++) deepValue = { ['level' + i]: deepValue };
  const deep = modelFor([deepValue]).model;
  assert.equal(deep.columns.length, 120);
  assert.equal(deep.truncated, false);
  const wide = {};
  for (let i = 0; i < 450; i++) wide['k' + i] = i;
  const wideModel = modelFor([wide], { maxColumns: 10 }).model;
  assert.equal(wideModel.columns.length, 450);
  assert.equal(wideModel.truncated, false);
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
  assert.deepEqual(
    sorted.map((row) => row.index),
    [1, 0, 3, 2],
  );
  const name = model.columns.find((column) => column.label === 'name');
  const byName = sortTableRows(model.rows, name.id, 1);
  assert.deepEqual(
    byName.map((row) => row.index),
    [1, 3, 0, 2],
  );
});

test('table column filters are case-insensitive, trimmed and combined with AND', () => {
  const { model } = modelFor([
    { name: 'Alpha', score: 10, note: null, tags: ['red', 'blue'] },
    { name: 'beta', score: 2, note: 'Alpha note', tags: [] },
    { name: 'gamma', score: 21, note: false },
  ]);
  const id = (label) => model.columns.find((column) => column.label === label).id;
  const indexes = (filters, options) => filterTableRows(model.rows, filters, options).map((row) => row.index);

  assert.deepEqual(indexes({ [id('name')]: '  ALP  ' }), [0]);
  assert.deepEqual(indexes({ [id('note')]: 'alpha' }), [1]);
  assert.deepEqual(indexes({ [id('note')]: 'null' }), [0]);
  assert.deepEqual(indexes({ [id('tags')]: 'red' }), [0]);
  assert.deepEqual(indexes({ [id('name')]: 'a', [id('score')]: '2' }), [1, 2]);
  assert.deepEqual(indexes({ [id('name')]: 'ALPHA' }, { caseSensitive: true }), []);
  assert.deepEqual(indexes({ [id('name')]: '   ' }), [0, 1, 2]);
  assert.deepEqual(indexes({ [id('name')]: 'not-there' }), []);
});

test('table export serializes current column order as CSV or TSV with proper quoting', () => {
  const { model } = modelFor([
    { name: 'alpha', score: 1, note: 'a,b\tc', tags: ['x', 'y'], flag: true },
    { name: 'be"ta', score: 2, note: 'line\nbreak', extra: null },
  ]);
  const byLabel = (label) => model.columns.find((column) => column.label === label);
  const columns = ['name', 'score', 'note', 'tags', 'flag', 'extra'].map(byLabel);
  const rows = sortTableRows(model.rows, byLabel('score').id, -1);

  const csv = serializeTableRows(rows, columns, 'csv');
  assert.equal(
    csv,
    'name,score,note,tags,flag,extra\n' +
      '"be""ta",2,"line\nbreak",,,null\n' +
      'alpha,1,"a,b\tc","[""x"",""y""]",true,',
  );
  const tsv = serializeTableRows(rows, columns, 'tsv');
  assert.equal(
    tsv,
    'name\tscore\tnote\ttags\tflag\textra\n' +
      '"be""ta"\t2\t"line\nbreak"\t\t\tnull\n' +
      'alpha\t1\t"a,b\tc"\t"[""x"",""y""]"\ttrue\t',
  );
  assert.equal(serializeTableRows([], columns, 'csv'), 'name,score,note,tags,flag,extra');
  assert.equal(serializeTableRows(rows, [], 'csv'), '');
});

test('stored table layouts drop unknown columns, group pinned columns and clamp widths', () => {
  const columns = [{ id: 'a', hasChildren: true }, { id: 'b' }, { id: 'c' }];
  const layout = normalizeTableLayout(
    {
      order: ['c', 'unknown', 'a', 'c'],
      pinned: ['c', 'unknown', 'a'],
      widths: { a: 20, b: 2000, c: 120.4, unknown: 100, '#': 80, bad: 'wide' },
      hidden: ['c', 'unknown', 'c'],
      expanded: ['a', 'unknown', 'c', 'a'],
    },
    columns,
  );
  assert.deepEqual(layout.order, ['c', 'a', 'b']);
  assert.deepEqual(layout.pinned, ['c', 'a']);
  assert.deepEqual(layout.widths, { a: 56, b: 900, c: 120, '#': 80 });
  assert.deepEqual(layout.hidden, ['c']);
  assert.deepEqual(layout.expanded, ['a']);
  assert.equal(normalizeTableLayout(null, columns), null);
  assert.deepEqual(
    normalizeTableLayout({ order: 'bad', pinned: {}, widths: [], hidden: 'bad', expanded: {} }, columns),
    {
      order: ['a', 'b', 'c'],
      pinned: [],
      widths: {},
      hidden: [],
      expanded: [],
    },
  );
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

test('bulk column actions keep ancestor chains reachable and only touch the given manager rows', () => {
  const { model } = modelFor([
    {
      id: 1,
      profile: { name: 'Ann', address: { city: 'Paris', zip: '75001' } },
      mixed: 'plain',
    },
  ]);
  const id = (label) => model.columns.find((column) => column.label === label).id;
  const visibleLabels = (layout) => resolveVisibleColumns(model.columns, layout).visible.map((column) => column.label);
  const managerRows = (layout) => {
    const labels = [];
    const expand = (parentId, prefix) => {
      for (const column of model.columns) {
        if (column.parentId !== parentId) continue;
        labels.push(column.id);
        if (layout.expanded.has(column.id)) expand(column.id, prefix + column.label + '.');
      }
    };
    expand(null, '');
    return labels;
  };

  const collapsed = { hidden: new Set([id('profile')]), expanded: new Set() };
  const shownAll = showAllColumns(model.columns, collapsed, managerRows(collapsed));
  assert.deepEqual([...shownAll.hidden], []);
  assert.deepEqual([...shownAll.expanded], []);
  assert.deepEqual(visibleLabels(shownAll), ['id', 'profile', 'mixed']);

  const partiallyHidden = {
    hidden: new Set([id('profile.name'), id('profile.address.city')]),
    expanded: new Set([id('profile')]),
  };
  assert.deepEqual(visibleLabels(partiallyHidden), ['id', 'profile.address', 'mixed']);
  assert.deepEqual(visibleLabels(showAllColumns(model.columns, partiallyHidden, managerRows(partiallyHidden))), [
    'id',
    'profile.name',
    'profile.address',
    'mixed',
  ]);
  const withSearchScope = showAllColumns(model.columns, partiallyHidden, [id('profile.address.city')]);
  assert.deepEqual([...withSearchScope.hidden], [id('profile.name')]);
  assert.deepEqual(visibleLabels(withSearchScope), ['id', 'profile.address.city', 'profile.address.zip', 'mixed']);

  const mixed = {
    hidden: new Set([id('profile.address')]),
    expanded: new Set([id('profile')]),
  };
  const inverted = invertColumnsVisibility(model.columns, mixed, managerRows(mixed));
  assert.deepEqual([...inverted.hidden].sort(), [id('id'), id('mixed'), id('profile.name')].sort());
  assert.deepEqual(visibleLabels(inverted), ['profile.address']);

  const clean = { hidden: new Set(), expanded: new Set() };
  const noneShown = invertColumnsVisibility(model.columns, clean, managerRows(clean));
  assert.deepEqual([...noneShown.hidden].sort(), [id('id'), id('profile'), id('mixed')].sort());
  assert.deepEqual(visibleLabels(noneShown), []);
  const restored = invertColumnsVisibility(model.columns, noneShown, managerRows(noneShown));
  assert.deepEqual([...restored.hidden], []);
  assert.deepEqual([...restored.expanded], []);
  assert.deepEqual(visibleLabels(restored), ['id', 'profile', 'mixed']);
});
