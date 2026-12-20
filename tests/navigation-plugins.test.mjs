import test from 'node:test';
import assert from 'node:assert/strict';
import shortcuts from '../plugins/shortcuts.js';
import sortKeys from '../plugins/sort-keys.js';

function createShortcutsCore() {
  const nodes = [
    { id: 0, parentId: -1, kind: 'object', childCount: 2, childIds: [1, 2] },
    { id: 1, parentId: 0, kind: 'string', childCount: 0, childIds: [] },
    { id: 2, parentId: 0, kind: 'array', childCount: 1, childIds: [3] },
    { id: 3, parentId: 2, kind: 'number', childCount: 0, childIds: [] },
    { id: 4, parentId: 0, kind: 'object', childCount: 0, childIds: [] },
  ];
  const tree = { nodes, rootId: 0 };
  const open = new Set([0]);
  const visible = [0, 1, 2, 3];
  const bindings = new Map();
  const calls = [];
  const stopped = [];
  const state = { selected: 0, tree, visible, selectResult: true, open };
  const core = {
    keybindings: {
      add(entry) {
        bindings.set(entry.id, entry);
        return () => {
          stopped.push(entry.id);
          bindings.delete(entry.id);
          if (entry.id === 'tree-nav-first') throw new Error('cleanup failure is ignored');
        };
      },
    },
    getTree: () => state.tree,
    getSelectedNode: () => nodes[state.selected],
    getVisibleNodeIds: () => state.visible,
    selectNode(id, focus) {
      calls.push({ id, focus });
      if (state.selectResult) state.selected = id;
      return state.selectResult;
    },
    isNodeOpen: (id) => open.has(id),
    toggleNode(id) {
      if (open.has(id)) open.delete(id);
      else open.add(id);
    },
  };
  const press = (key, target) => {
    const entry = Array.from(bindings.values()).find((item) => item.key === key);
    assert.ok(entry, 'missing binding for ' + key);
    return entry.handler(core, target ? { target } : {});
  };
  return { state, open, bindings, calls, stopped, core, press };
}

test('shortcuts move through visible nodes, clamp at ends and respect focus targets', () => {
  const h = createShortcutsCore();
  const cleanup = shortcuts.activate(h.core);
  assert.equal(h.bindings.size, 8);
  assert.equal(typeof cleanup, 'function');
  assert.equal(h.press('ArrowDown', { tagName: 'INPUT' }), false);
  assert.equal(h.press('ArrowDown', { tagName: 'select' }), false);
  assert.equal(h.press('ArrowDown', { tagName: 'textarea' }), false);
  assert.equal(h.press('ArrowDown', { isContentEditable: true }), false);
  assert.equal(h.press('ArrowDown', { tagName: 'SPAN', closest: (sel) => (sel === 'button' ? {} : null) }), false);
  assert.equal(h.calls.length, 0);

  assert.equal(h.press('ArrowDown'), true);
  assert.deepEqual(h.calls.at(-1), { id: 1, focus: true });
  assert.equal(h.press('ArrowDown'), true);
  assert.equal(h.state.selected, 2);
  assert.equal(h.press('ArrowDown'), true);
  assert.equal(h.state.selected, 3);
  assert.equal(h.press('ArrowDown'), true);
  assert.equal(h.state.selected, 3, 'down clamps at the last visible node');
  assert.equal(h.press('ArrowUp'), true);
  assert.equal(h.state.selected, 2);
  assert.equal(h.press('Home'), true);
  assert.equal(h.state.selected, 0);
  assert.equal(h.press('End'), true);
  assert.equal(h.state.selected, 3);

  h.state.selected = null;
  assert.equal(h.press('ArrowDown'), true);
  assert.equal(h.state.selected, 0, 'down without a selection starts at the first row');
  h.state.selected = null;
  assert.equal(h.press('ArrowUp'), true);
  assert.equal(h.state.selected, 3, 'up without a selection starts at the last row');

  const savedTree = h.state.tree;
  h.state.tree = null;
  assert.equal(h.press('Home'), false);
  h.state.tree = savedTree;
  h.state.visible = [];
  assert.equal(h.press('End'), false);
  h.state.visible = [0, 1, 2, 3];
  h.state.selectResult = false;
  assert.equal(h.press('Home'), false, 'a rejected selection reports false');

  cleanup();
  assert.equal(h.stopped.length, 8);
  assert.equal(h.bindings.size, 0);
});

test('shortcuts expand/enter, collapse/parent and toggle the current container', () => {
  const h = createShortcutsCore();
  const cleanup = shortcuts.activate(h.core);
  h.state.selected = 2;
  assert.equal(h.core.isNodeOpen(2), false);
  assert.equal(h.press('ArrowRight'), true, 'closed container expands');
  assert.equal(h.core.isNodeOpen(2), true);
  assert.equal(h.press('ArrowRight'), true, 'open container selects its first child');
  assert.equal(h.state.selected, 3);

  h.state.selected = 1;
  assert.equal(h.press('ArrowRight'), false, 'scalar cannot expand');
  h.state.selected = 4;
  assert.equal(h.press('ArrowRight'), false, 'empty container cannot expand');

  h.state.selected = 2;
  assert.equal(h.press('ArrowLeft'), true, 'open container collapses');
  assert.equal(h.core.isNodeOpen(2), false);
  assert.equal(h.press('ArrowLeft'), true, 'closed container selects its parent');
  assert.equal(h.state.selected, 0);
  h.open.delete(0);
  assert.equal(h.press('ArrowLeft'), false, 'root has no parent');
  h.state.selected = null;
  assert.equal(h.press('ArrowLeft'), false);

  h.state.selected = 2;
  assert.equal(h.press('Enter'), true);
  assert.equal(h.core.isNodeOpen(2), true);
  assert.equal(h.press(' '), true);
  assert.equal(h.core.isNodeOpen(2), false);
  h.state.selected = 1;
  assert.equal(h.press('Enter'), false);
  h.state.selected = 4;
  assert.equal(h.press(' '), false);
  assert.equal(h.press('Enter', { tagName: 'INPUT' }), false);
  cleanup();
});

function createSortHarness() {
  let hookValue;
  let hookReady = false;
  let transform = null;
  let toolbarEntry = null;
  let refreshes = 0;
  const stopped = [];
  const React = {
    useState(initial) {
      if (!hookReady) {
        hookValue = initial;
        hookReady = true;
      }
      return [
        hookValue,
        (next) => {
          hookValue = next;
        },
      ];
    },
  };
  const h = (type, props, ...children) =>
    typeof type === 'function' ? type(props || {}) : { type, props: props || {}, children };
  const core = {
    h,
    prefix: 'json-tree-kit',
    React,
    translate: (key) => 'T:' + key,
    treeTransforms: {
      add(fn) {
        transform = fn;
        return () => stopped.push('transform');
      },
    },
    toolbar: {
      add(entry) {
        toolbarEntry = entry;
        return () => stopped.push('toolbar');
      },
    },
    refreshTree() {
      refreshes += 1;
    },
  };
  const tree = {
    rootId: 0,
    nodes: [
      { id: 0, key: 'root', kind: 'object', childIds: [1, 2, 3] },
      { id: 1, key: 'b', kind: 'string' },
      { id: 2, key: 'a', kind: 'string' },
      { id: 3, key: 'c', kind: 'string' },
      { id: 4, key: 'arr', kind: 'array', childIds: [6, 5] },
      { id: 5, key: 'z', kind: 'string' },
      { id: 6, key: 'y', kind: 'string' },
      { id: 7, key: 'numeric', kind: 'object', childIds: [8, 9] },
      { id: 8, key: 'a10', kind: 'string' },
      { id: 9, key: 'a2', kind: 'string' },
      { id: 10, key: 'solo', kind: 'object', childIds: [1] },
    ],
  };
  return {
    core,
    tree,
    get transform() {
      return transform;
    },
    get toolbar() {
      return toolbarEntry;
    },
    get refreshes() {
      return refreshes;
    },
    stopped,
    render: () => toolbarEntry.render(),
  };
}

test('sort-keys cycles raw, ascending and descending order through tree transforms and toolbar button', () => {
  const h = createSortHarness();
  const cleanup = sortKeys.activate(h.core);
  assert.equal(h.toolbar.id, 'sort-keys');
  assert.equal(h.toolbar.group, 'tree');
  assert.equal(h.toolbar.order, 20);
  assert.equal(h.transform(h.tree), h.tree, 'raw mode returns the original tree');

  let button = h.render();
  assert.equal(button.type, 'button');
  assert.equal(button.props['aria-pressed'], 'false');
  assert.equal(button.props['data-active'], 'false');
  assert.match(button.props.title, /T:sortOff/);
  button.props.onClick();
  assert.equal(h.refreshes, 1);

  button = h.render();
  assert.equal(button.props['aria-pressed'], 'true');
  assert.equal(button.props['data-active'], 'true');
  assert.match(button.props.title, /T:sortAsc/);
  const ascending = h.transform(h.tree);
  assert.notEqual(ascending, h.tree);
  assert.deepEqual(ascending.nodes[0].childIds, [2, 1, 3]);
  assert.deepEqual(ascending.nodes[4].childIds, [6, 5], 'arrays keep their element order');
  assert.deepEqual(ascending.nodes[7].childIds, [9, 8], 'numeric-aware key sort');
  assert.deepEqual(ascending.nodes[10].childIds, [1]);
  assert.deepEqual(h.tree.nodes[0].childIds, [1, 2, 3], 'original tree is not mutated');
  assert.equal(h.transform(null), null);
  assert.deepEqual(h.transform({}), {});

  button.props.onClick();
  button = h.render();
  assert.match(button.props.title, /T:sortDesc/);
  const descending = h.transform(h.tree);
  assert.deepEqual(descending.nodes[0].childIds, [3, 1, 2]);
  assert.deepEqual(descending.nodes[7].childIds, [8, 9]);

  button.props.onClick();
  button = h.render();
  assert.equal(button.props['aria-pressed'], 'false');
  assert.match(button.props.title, /T:sortOff/);
  assert.equal(h.transform(h.tree), h.tree);

  cleanup();
  assert.deepEqual(h.stopped, ['transform', 'toolbar']);
});
