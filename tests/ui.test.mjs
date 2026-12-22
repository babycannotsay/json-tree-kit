import test, { afterEach, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { setupUi, createViewer } from './ui-setup.mjs';

const { React, rtl, createJsonTree } = await setupUi();
const { render, screen, fireEvent, cleanup, within, waitFor } = rtl;

let disposeViewer = null;

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  cleanup();
  if (disposeViewer) disposeViewer();
  disposeViewer = null;
  document.body.innerHTML = '';
});

function mount(content, props = {}) {
  const viewer = createViewer(createJsonTree);
  disposeViewer = viewer.dispose;
  const View = viewer.SidebarJsonViewer;
  return render(
    React.createElement(View, {
      content: JSON.stringify(content),
      path: 'D:/tmp/sample.json',
      scope: { sessionId: 'ui-test' },
      mtimeMs: 1,
      onReload: () => {},
      ...props,
    }),
  );
}

function remount(content, props = {}) {
  cleanup();
  if (disposeViewer) {
    disposeViewer();
    disposeViewer = null;
  }
  return mount(content, props);
}

function openToolbarMenu() {
  const trigger = document.querySelector('[data-toolbar-more]');
  assert.ok(trigger, 'the more-tools trigger should be rendered');
  fireEvent.click(trigger);
}

function openKeyInfoConfig(container) {
  openToolbarMenu();
  const toggle = container.querySelector('[data-key-summary-toggle]');
  assert.ok(toggle, 'the key-info toggle should live in the more-tools menu');
  fireEvent.click(toggle);
}

test('renders the tree, expands a branch and selects a scalar', async () => {
  mount({ alpha: 1, nested: { beta: 2 } });
  const tree = await screen.findByRole('tree');
  const root = document.querySelector('[data-json-tree-root]');
  assert.ok(
    root && root.classList.contains('json-tree-kit'),
    'root must carry the base class so modebar controls inherit theme variables',
  );
  assert.equal(document.querySelector('[data-sidebar-paste]').getAttribute('data-mode-action'), 'true');
  assert.equal(Boolean(within(tree).queryByText('"alpha"')), true);
  assert.equal(Boolean(within(tree).queryByText('"beta"')), true);

  const nestedRow = within(tree).getByText('"nested"').closest('[role="treeitem"]');
  assert.ok(nestedRow, 'nested branch row should be rendered');
  fireEvent.click(nestedRow);
  await waitFor(() => assert.equal(Boolean(within(screen.getByRole('tree')).queryByText('"beta"')), false));
  fireEvent.click(nestedRow);
  const betaLabel = await waitFor(() => within(screen.getByRole('tree')).getByText('"beta"'));
  fireEvent.click(betaLabel);
  const crumbs = Array.from(document.querySelectorAll('.json-tree-kit-crumb')).map((el) => el.textContent);
  assert.deepEqual(crumbs, ['$', 'nested', 'beta']);
});

test('filters the tree from the search box and jumps to a result', async () => {
  const { container } = mount({ alpha: 1, beta: { needle: 'found' }, gamma: 3 });
  const tree = await screen.findByRole('tree');
  assert.ok(within(tree).getByText('"alpha"'));

  const input = screen.getByPlaceholderText('Filter keys and values');
  fireEvent.change(input, { target: { value: 'needle' } });

  await waitFor(() => {
    const dock = container.querySelector('[data-result-dock]');
    assert.ok(dock, 'search results should live in the shared result dock');
    assert.equal(dock.getAttribute('data-active-result'), 'search');
    assert.equal(container.querySelectorAll('.json-tree-kit-results').length, 1);
    assert.ok(dock.querySelector('.json-tree-kit-results'), 'the result list should render inside the dock');
    assert.match(dock.querySelector('[data-search-result-count]').textContent, /1 matches/);
    assert.equal(dock.querySelector('[data-json-tree-search-results]').getAttribute('data-result-panel'), 'search');
  });
  const keyButton = (key) => within(screen.getByRole('tree')).queryByText('"' + key + '"');
  const rowOf = (key) => keyButton(key).closest('[role="treeitem"]');
  await waitFor(() => assert.equal(rowOf('needle').getAttribute('data-match'), 'true'));
  assert.equal(rowOf('alpha').getAttribute('data-match'), 'false');
  assert.equal(rowOf('gamma').getAttribute('data-match'), 'false');

  const result = container.querySelector('.json-tree-kit-result');
  assert.ok(result, 'search result item should render');
  assert.match(result.textContent, /beta\.needle/);
  fireEvent.click(result);

  await waitFor(() => {
    const crumbs = Array.from(document.querySelectorAll('.json-tree-kit-crumb')).map((el) => el.textContent);
    assert.deepEqual(crumbs, ['$', 'beta', 'needle']);
  });
  const activeMatch = screen.getByRole('tree').querySelector('[data-match="true"][data-active="true"]');
  assert.equal(Boolean(activeMatch), true, 'selected search match should be highlighted in the tree');

  fireEvent.keyDown(input, { key: 'Escape', code: 'Escape' });
  await waitFor(() => {
    assert.equal(input.value, '');
    const dock = container.querySelector('[data-result-dock]');
    assert.equal(
      Boolean(dock.querySelector('[data-result-tab="search"]')),
      true,
      'the filter results tab stays in the dock even when empty',
    );
    assert.equal(dock.getAttribute('data-active-result'), 'search');
    const pane = dock.querySelector('[data-result-pane="search"]');
    assert.ok(pane.querySelector('[data-search-empty]'), 'an empty filter shows a hint inside the same tab');
    assert.equal(pane.querySelectorAll('.json-tree-kit-result').length, 0);
  });
  assert.equal(Boolean(within(screen.getByRole('tree')).queryByText('"alpha"')), true);
  assert.equal(Boolean(within(screen.getByRole('tree')).queryByText('"gamma"')), true);
});

test('opens table view from the array-of-objects row icon and returns to the tree', async () => {
  const { container } = mount({
    items: [
      { name: 'beta', score: 2, meta: { ok: true }, links: [{ label: 'x' }, { label: 'y' }] },
      { name: 'alpha', score: 1, meta: { ok: false }, links: [{ label: 'z' }] },
    ],
    other: 1,
  });
  const tree = await screen.findByRole('tree');
  const itemsRow = within(tree).getByText('"items"').closest('[role="treeitem"]');
  assert.ok(itemsRow, 'items row should exist');
  const rowIcon = within(itemsRow).getByRole('button', { name: 'Table' });
  assert.equal(Boolean(rowIcon), true);

  fireEvent.click(rowIcon);
  await waitFor(() => {
    assert.equal(Boolean(container.querySelector('.json-tree-kit-table-panel')), true, 'table panel should open');
    assert.equal(Boolean(screen.queryByRole('tree')), false, 'tree should be replaced by table view');
  });

  const table = container.querySelector('.json-tree-kit-table');
  assert.ok(table, 'table element should render');
  const headers = () =>
    Array.from(table.querySelectorAll('th')).map((th) => {
      const label = th.querySelector('.json-tree-kit-th-label');
      return label ? label.textContent.trim() : th.textContent.trim();
    });
  assert.deepEqual(headers(), ['#', 'name', 'score', 'meta', 'links']);
  const metaHeader = Array.from(table.querySelectorAll('th')).find(
    (th) => th.querySelector('.json-tree-kit-th-label')?.textContent === 'meta',
  );
  assert.ok(metaHeader, 'object column header should render');
  fireEvent.click(metaHeader.querySelector('[data-col-expand]'));
  await waitFor(() => assert.deepEqual(headers(), ['#', 'name', 'score', 'meta.ok', 'links']));
  const rows = Array.from(table.querySelectorAll('tbody tr')).map((tr) => tr.textContent);
  assert.equal(rows.length, 2);
  assert.match(rows[0], /beta/);
  assert.match(rows[0], /2/);

  const back = within(container.querySelector('.json-tree-kit-table-head')).getByRole('button', {
    name: /Back to tree/,
  });
  fireEvent.click(back);
  await waitFor(() => assert.equal(Boolean(screen.queryByRole('tree')), true));
  assert.equal(Boolean(container.querySelector('.json-tree-kit-table-panel')), false);
});

test('sorts table rows and opens/closes a nested subtable', async () => {
  const { container } = mount({
    items: [
      { name: 'beta', score: 2, links: [{ label: 'x' }, { label: 'y' }] },
      { name: 'alpha', score: 1, links: [{ label: 'z' }] },
    ],
  });
  const tree = await screen.findByRole('tree');
  fireEvent.click(within(tree).getByRole('button', { name: 'Table' }));
  await waitFor(() => assert.equal(Boolean(container.querySelector('.json-tree-kit-table-panel')), true));

  const table = container.querySelector('.json-tree-kit-table');
  const nameHeader = Array.from(table.querySelectorAll('th')).find((th) => th.textContent.includes('name'));
  assert.ok(nameHeader, 'name column header should exist');
  const nameSortButton = nameHeader.querySelector('.json-tree-kit-th-btn');
  assert.ok(nameSortButton, 'name sort button should exist');
  fireEvent.click(nameSortButton);
  await waitFor(() => assert.equal(nameHeader.getAttribute('aria-sort'), 'ascending'));
  let rows = Array.from(table.querySelectorAll('tbody tr')).map((tr) => tr.textContent);
  assert.ok(rows[0].includes('alpha') && rows[1].includes('beta'), 'ascending sort should put alpha first');

  fireEvent.click(nameSortButton);
  await waitFor(() => assert.equal(nameHeader.getAttribute('aria-sort'), 'descending'));
  rows = Array.from(table.querySelectorAll('tbody tr')).map((tr) => tr.textContent);
  assert.ok(rows[0].includes('beta') && rows[1].includes('alpha'), 'descending sort should put beta first');

  const subtableButton = container.querySelector('button[data-subtable="true"]');
  assert.ok(subtableButton, 'object-array cell should expose a subtable button');
  fireEvent.click(subtableButton);
  await waitFor(() => {
    assert.equal(container.querySelectorAll('.json-tree-kit-table-pane').length, 2);
    const activePane = container.querySelector('.json-tree-kit-table-pane[data-active="true"]');
    assert.ok(activePane, 'nested pane should become active');
    const nestedRows = Array.from(activePane.querySelectorAll('tbody tr')).map((tr) => tr.textContent);
    assert.equal(nestedRows.length, 2);
    assert.ok(nestedRows[0].includes('"x"') || nestedRows[0].includes('x'));
  });

  const activePane = container.querySelector('.json-tree-kit-table-pane[data-active="true"]');
  fireEvent.click(within(activePane).getByRole('button', { name: /Back to parent/ }));
  await waitFor(() => assert.equal(container.querySelectorAll('.json-tree-kit-table-pane').length, 1));
});

test('disables and re-enables the table-view plugin from the plugin panel', async () => {
  const { container } = mount({ items: [{ id: 1 }, { id: 2 }] });
  await screen.findByRole('tree');
  const findRowTableIcon = () =>
    within(within(screen.getByRole('tree')).getByText('"items"').closest('[role="treeitem"]')).queryByRole('button', {
      name: 'Table',
    });
  assert.equal(Boolean(findRowTableIcon()), true);

  openToolbarMenu();
  fireEvent.click(screen.getByRole('button', { name: 'Plugins' }));
  await waitFor(() => assert.equal(Boolean(container.querySelector('[data-json-tree-plugins="true"]')), true));

  const checkbox = screen.getByRole('checkbox', { name: 'Enable plugin: table-view' });
  assert.equal(checkbox.checked, true);
  fireEvent.click(checkbox);
  await waitFor(() =>
    assert.equal(Boolean(findRowTableIcon()), false, 'table row icon should disappear after disabling'),
  );
  assert.equal(checkbox.checked, false);
  openToolbarMenu();
  assert.equal(screen.getByRole('button', { name: 'Plugins' }).getAttribute('aria-expanded'), 'true');
  fireEvent.click(document.querySelector('[data-toolbar-more]'));

  fireEvent.click(checkbox);
  await waitFor(() =>
    assert.equal(Boolean(findRowTableIcon()), true, 'table row icon should return after re-enabling'),
  );
  assert.equal(checkbox.checked, true);

  const panel = container.querySelector('[data-json-tree-plugins="true"]');
  assert.ok(panel, 'plugin panel should stay open while toggling plugins');
  fireEvent.click(within(panel).getByRole('button', { name: 'Close' }));
  await waitFor(() => assert.equal(Boolean(container.querySelector('[data-json-tree-plugins="true"]')), false));
  assert.equal(Boolean(findRowTableIcon()), true);
});

test('switches between the tree and the source editor mode', async () => {
  globalThis.__dshJsonTreeEditorExports__ = {
    TextEditor: (props) => React.createElement('pre', { 'data-testid': 'mock-editor' }, props.content),
  };
  try {
    const { container } = mount({ alpha: 1 });
    const tree = await screen.findByRole('tree');
    assert.ok(tree, 'tree should render first');

    const sourceButton = screen.getByRole('button', { name: 'Source' });
    fireEvent.click(sourceButton);
    await waitFor(() => {
      assert.equal(Boolean(screen.queryByTestId('mock-editor')), true, 'mock host editor should mount');
      assert.equal(Boolean(screen.queryByRole('tree')), false, 'tree should be hidden in source mode');
      assert.equal(sourceButton.getAttribute('data-active'), 'true');
    });
    assert.match(screen.getByTestId('mock-editor').textContent, /"alpha"\s*:\s*1/);

    const treeButton = screen.getByRole('button', { name: 'Tree' });
    fireEvent.click(treeButton);
    await waitFor(() => {
      assert.equal(Boolean(screen.queryByRole('tree')), true, 'tree should return');
      assert.equal(Boolean(screen.queryByTestId('mock-editor')), false);
    });
    assert.equal(Boolean(container.querySelector('.json-tree-kit-table-panel')), false);
  } finally {
    delete globalThis.__dshJsonTreeEditorExports__;
  }
});

test('locate source switches to the built-in editor and moves the caret to the node', async () => {
  const data = {};
  for (let i = 0; i < 40; i += 1) data['padding' + i] = i;
  data.target = 'here';
  const text = JSON.stringify(data, null, 2);
  const { container } = mount(data, { text });
  const tree = await screen.findByRole('tree');
  const targetLabel = within(tree).getByText('"target"');
  fireEvent.click(targetLabel);
  const locate = await screen.findByRole('button', { name: 'Locate in source' });
  fireEvent.click(locate);
  await waitFor(() => {
    const area = container.querySelector('[data-source-textarea]');
    assert.ok(area, 'built-in source editor should open');
    const expectedOffset = text.indexOf('"target"');
    assert.equal(area.selectionStart, expectedOffset);
    assert.equal(area.selectionEnd, expectedOffset);
    assert.ok(area.scrollTop > 0, 'editor should scroll toward the target line');
  });
});

test('keeps expanded branches and selection when returning from source mode', async () => {
  globalThis.__dshJsonTreeEditorExports__ = {
    TextEditor: (props) => React.createElement('pre', { 'data-testid': 'mock-editor' }, props.content),
  };
  try {
    mount({ alpha: { beta: 1 }, gamma: 2, delta: { epsilon: 3 } });
    let tree = await screen.findByRole('tree');
    const alphaRow = within(tree).getByText('"alpha"').closest('[role="treeitem"]');
    const deltaRowBefore = within(tree).getByText('"delta"').closest('[role="treeitem"]');
    const deltaExpandedBefore = deltaRowBefore.getAttribute('aria-expanded');
    assert.equal(alphaRow.getAttribute('aria-expanded'), 'true');
    fireEvent.click(alphaRow);
    await waitFor(() => assert.equal(Boolean(within(screen.getByRole('tree')).queryByText('"beta"')), false));
    fireEvent.click(alphaRow);
    const betaLabel = await waitFor(() => within(screen.getByRole('tree')).getByText('"beta"'));
    fireEvent.click(betaLabel);

    fireEvent.click(screen.getByRole('button', { name: 'Source' }));
    await waitFor(() => assert.equal(Boolean(screen.queryByTestId('mock-editor')), true));
    fireEvent.click(screen.getByRole('button', { name: 'Tree' }));

    tree = await screen.findByRole('tree');
    assert.ok(within(tree).getByText('"beta"'), 'expanded branch should still be open after returning');
    assert.equal(Boolean(within(tree).getByText('"delta"')), true, 'collapsed branch row should still be present');
    const deltaRowAfter = within(tree).getByText('"delta"').closest('[role="treeitem"]');
    assert.equal(
      deltaRowAfter.getAttribute('aria-expanded'),
      deltaExpandedBefore,
      'delta expansion state should be unchanged',
    );
    const selected = tree.querySelector('[data-rid][data-selected="true"]');
    assert.ok(selected, 'previous selection should be preserved');
    assert.match(selected.textContent, /"beta"/);
  } finally {
    delete globalThis.__dshJsonTreeEditorExports__;
  }
});

function ksStubPrompt(...answers) {
  const original = window.prompt;
  let index = 0;
  window.prompt = () => answers[Math.min(index++, answers.length - 1)];
  return () => {
    window.prompt = original;
  };
}

async function ksOpen(container) {
  openKeyInfoConfig(container);
  return waitFor(() => {
    const element = container.querySelector('.json-tree-kit-ks');
    assert.ok(element, 'key info panel should render');
    return element;
  });
}

function ksSetItem(card, index, label, path) {
  const row = card.querySelectorAll('[data-ks-item]')[index];
  assert.ok(row, 'item row ' + index + ' should exist');
  fireEvent.change(row.querySelector('[data-ks-label-input]'), { target: { value: label } });
  fireEvent.change(row.querySelector('[data-ks-path-input]'), { target: { value: path } });
}

function ksDetailText(card) {
  const tree = card.querySelector('[data-ks-detail] [data-ks-tree]');
  return tree ? tree.textContent : '';
}

function ksLocatePaths(card) {
  return Array.from(card.querySelectorAll('[data-ks-detail] [data-locate-path]')).map((el) =>
    el.getAttribute('data-locate-path'),
  );
}

function ksSelectLabel(card, index) {
  const tabs = card.querySelectorAll('[data-ks-result]');
  assert.ok(tabs[index], 'label tab ' + index + ' should exist');
  fireEvent.click(tabs[index]);
}

test('key info opens in the result dock, creates a template from the data and shows label → value rows', async () => {
  const restorePrompt = ksStubPrompt('Orders');
  try {
    const { container } = mount({
      user: { name: 'Ann', id: 7 },
      items: [{ price: 10 }, { price: 20 }],
      secret: 'hidden',
    });
    await screen.findByRole('tree');
    openToolbarMenu();
    const toggle = container.querySelector('[data-key-summary-toggle]');
    assert.equal(toggle.getAttribute('aria-pressed'), 'false');
    assert.equal(
      Boolean(container.querySelector('.json-tree-kit-ks')),
      false,
      'closed key info should not mount or evaluate',
    );
    fireEvent.click(toggle);
    const card = await waitFor(() => {
      const element = container.querySelector('.json-tree-kit-ks');
      assert.ok(element, 'key info panel should render');
      return element;
    });
    const dock = card.closest('[data-result-dock]');
    assert.ok(dock, 'key info should live in the shared result dock below the tree');
    assert.equal(dock.getAttribute('data-active-result'), 'key-summary');
    assert.equal(dock.querySelector('[data-result-tab="key-summary"]').getAttribute('aria-selected'), 'true');
    assert.ok(screen.getByRole('tree').isConnected, 'the JSON tree should remain mounted above the dock');
    assert.equal(container.querySelectorAll('[data-ks-result]').length, 0);
    assert.ok(card.querySelector('[data-ks-guide]'), 'no template yet: show the guide');
    assert.equal(Boolean(card.querySelector('.json-tree-kit-ks-count')), false);

    fireEvent.click(card.querySelector('[data-ks-new-template]'));
    await waitFor(() => assert.ok(card.querySelector('[data-ks-editor]')));
    assert.equal(card.querySelector('[data-ks-template-name]').value, 'Orders');
    assert.equal(
      card.querySelector('[data-ks-signature]').textContent,
      '{"items":array,"secret":string,"user":object}',
    );
    let stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v2'));
    assert.equal(stored.templates.length, 1);
    assert.equal(stored.templates[0].name, 'Orders');
    assert.equal(stored.templates[0].signature, '{"items":array,"secret":string,"user":object}');
    assert.deepEqual(stored.files['D:/tmp/sample.json'], {
      templateId: stored.templates[0].id,
      signature: '{"items":array,"secret":string,"user":object}',
    });

    fireEvent.click(card.querySelector('[data-ks-add]'));
    await waitFor(() => assert.equal(card.querySelectorAll('[data-ks-item]').length, 1));
    ksSetItem(card, 0, 'Name', '$.user.name');
    await waitFor(() => {
      const rows = card.querySelectorAll('[data-ks-result]');
      assert.equal(rows.length, 1);
      assert.equal(rows[0].querySelector('[data-ks-row-label]').textContent, 'Name');
      assert.equal(rows[0].getAttribute('aria-selected'), 'true');
      assert.equal(rows[0].getAttribute('data-ks-path'), '$.user.name');
      assert.equal(card.querySelector('[data-ks-agg-path]').textContent, '$.user.name');
      assert.match(ksDetailText(card), /Ann/);
      assert.deepEqual(ksLocatePaths(card), ['$.user.name']);
      assert.match(card.querySelector('[data-ks-count]').textContent, /Orders · 1 matches/);
    });

    const tree = screen.getAllByRole('tree')[0];
    fireEvent.click(within(tree).getByText('"secret"'));
    await waitFor(() => {
      const crumbs = Array.from(document.querySelectorAll('.json-tree-kit-crumb')).map((el) => el.textContent);
      assert.deepEqual(crumbs, ['$', 'secret']);
    });
    fireEvent.click(card.querySelector('[data-ks-add-selected]'));
    await waitFor(() => {
      const rows = card.querySelectorAll('[data-ks-item]');
      assert.equal(rows.length, 2);
      assert.equal(rows[1].querySelector('[data-ks-label-input]').value, 'secret');
      assert.equal(rows[1].querySelector('[data-ks-path-input]').value, '$.secret');
    });
    await waitFor(() => assert.equal(card.querySelectorAll('[data-ks-result]').length, 2));
    ksSelectLabel(card, 1);
    await waitFor(() => {
      assert.equal(card.querySelectorAll('[data-ks-result]')[1].getAttribute('aria-selected'), 'true');
      assert.match(ksDetailText(card), /hidden/);
      assert.equal(card.querySelector('[data-ks-agg-path]').textContent, '$.secret');
    });
    stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v2'));
    assert.deepEqual(
      stored.templates[0].items.map((item) => ({ label: item.label, paths: item.paths })),
      [
        { label: 'Name', paths: ['$.user.name'] },
        { label: 'secret', paths: ['$.secret'] },
      ],
    );

    ksSelectLabel(card, 0);
    await waitFor(() =>
      assert.equal(card.querySelectorAll('[data-ks-result]')[0].getAttribute('aria-selected'), 'true'),
    );
    fireEvent.click(card.querySelector('[data-ks-detail] [data-locate-path="$.user.name"]'));
    await waitFor(() => {
      const crumbs = Array.from(document.querySelectorAll('.json-tree-kit-crumb')).map((el) => el.textContent);
      assert.deepEqual(crumbs, ['$', 'user', 'name']);
    });
    assert.ok(screen.getAllByRole('tree')[0].isConnected);
    assert.equal(card.closest('[data-result-dock]').getAttribute('data-active-result'), 'key-summary');
  } finally {
    restorePrompt();
  }
});

test('key info toolbar, dock tabs and close control share one open state', async () => {
  const { container } = mount({ user: { name: 'Ann' }, other: true });
  const tree = await screen.findByRole('tree');
  openKeyInfoConfig(container);
  const card = await waitFor(() => {
    const element = container.querySelector('[data-key-summary]');
    assert.ok(element);
    return element;
  });
  const dock = card.closest('[data-result-dock]');
  assert.equal(dock.getAttribute('data-active-result'), 'key-summary');
  assert.equal(dock.getAttribute('data-collapsed'), 'false');

  openToolbarMenu();
  let toggle = container.querySelector('[data-key-summary-toggle]');
  assert.ok(toggle, 'the toolbar item should render when the more menu opens');
  assert.equal(toggle.getAttribute('aria-pressed'), 'true');
  assert.equal(toggle.getAttribute('aria-expanded'), 'true');
  fireEvent.click(toggle);
  await waitFor(() => assert.equal(dock.getAttribute('data-collapsed'), 'true'));
  assert.equal(tree.isConnected, true);
  assert.equal(dock.querySelector('[data-result-pane="key-summary"]').hidden, true);

  openToolbarMenu();
  toggle = container.querySelector('[data-key-summary-toggle]');
  assert.ok(toggle);
  assert.equal(toggle.getAttribute('aria-pressed'), 'false', 'the toolbar toggle must follow dock collapse');
  fireEvent.click(toggle);
  await waitFor(() => {
    assert.equal(dock.getAttribute('data-collapsed'), 'false');
    assert.equal(dock.getAttribute('data-active-result'), 'key-summary');
    assert.equal(dock.querySelector('[data-result-pane="key-summary"]').hidden, false);
  });

  fireEvent.click(dock.querySelector('[data-result-tab="strings"]'));
  await waitFor(() => {
    assert.equal(dock.getAttribute('data-active-result'), 'strings');
    assert.equal(dock.querySelector('[data-result-pane="key-summary"]').hidden, true);
  });
  assert.ok(dock.querySelector('[data-key-summary]'), 'its pane should stay mounted while another tab is active');

  fireEvent.click(dock.querySelector('[data-result-tab="key-summary"]'));
  await waitFor(() => {
    assert.equal(dock.getAttribute('data-active-result'), 'key-summary');
    assert.equal(dock.querySelector('[data-result-pane="key-summary"]').hidden, false);
  });
  fireEvent.click(dock.querySelector('[data-key-summary-close]'));
  await waitFor(() => assert.equal(dock.getAttribute('data-collapsed'), 'true'));
  assert.equal(tree.isConnected, true, 'closing key info must leave the JSON tree in place');
});

test('key info auto-applies a signature template to later documents with fresh values', async () => {
  const restorePrompt = ksStubPrompt('Orders');
  try {
    const first = mount({ data: { name: 'Ann', note: 'x' }, items: [{ price: 10 }] });
    await screen.findByRole('tree');
    const card = await ksOpen(first.container);
    fireEvent.click(card.querySelector('[data-ks-new-template]'));
    await waitFor(() => assert.ok(card.querySelector('[data-ks-editor]')));
    fireEvent.click(card.querySelector('[data-ks-add]'));
    await waitFor(() => assert.equal(card.querySelectorAll('[data-ks-item]').length, 1));
    ksSetItem(card, 0, 'Name', '$.data.name');
    await waitFor(() => assert.match(ksDetailText(card), /Ann/));

    const second = remount({ data: { name: 'Bob', note: 'y' }, items: [{ price: 99 }] }, { path: 'D:/tmp/other.json' });
    await screen.findByRole('tree');
    const card2 = await ksOpen(second.container);
    await waitFor(() => {
      assert.match(ksDetailText(card2), /Bob/);
      assert.match(card2.querySelector('[data-ks-count]').textContent, /Orders · 1 matches/);
    });
    assert.equal(
      Boolean(card2.querySelector('[data-ks-editor]')),
      false,
      'an automatic match does not open the editor',
    );

    const third = remount({ somethingElse: true }, { path: 'D:/tmp/third.json' });
    await screen.findByRole('tree');
    const card3 = await ksOpen(third.container);
    await waitFor(() => assert.ok(card3.querySelector('[data-ks-guide]')));
    assert.equal(card3.querySelectorAll('[data-ks-result]').length, 0);

    const fourth = remount({ data: { name: 'Dora' }, items: [] }, { path: 'D:/tmp/fourth.json' });
    await screen.findByRole('tree');
    const card4 = await ksOpen(fourth.container);
    await waitFor(() => assert.match(ksDetailText(card4), /Dora/));
  } finally {
    restorePrompt();
  }
});

test('key info stays live while editing items, flags invalid JSONPath and persists changes', async () => {
  const restorePrompt = ksStubPrompt('Orders');
  try {
    const { container } = mount({ user: { name: 'Ann' }, items: [{ price: 10 }, { price: 20 }] });
    await screen.findByRole('tree');
    const card = await ksOpen(container);
    fireEvent.click(card.querySelector('[data-ks-new-template]'));
    await waitFor(() => assert.ok(card.querySelector('[data-ks-editor]')));
    fireEvent.click(card.querySelector('[data-ks-add]'));
    await waitFor(() => assert.equal(card.querySelectorAll('[data-ks-item]').length, 1));
    ksSetItem(card, 0, 'Name', '$.user.name');
    await waitFor(() => assert.match(ksDetailText(card), /Ann/));

    fireEvent.click(card.querySelector('[data-ks-add]'));
    await waitFor(() => assert.equal(card.querySelectorAll('[data-ks-item]').length, 2));
    ksSetItem(card, 1, 'Prices', '$.items[*].price');
    await waitFor(() => assert.match(card.querySelector('[data-ks-count]').textContent, /3 matches/));
    ksSelectLabel(card, 1);
    await waitFor(() => {
      const rows = card.querySelectorAll('[data-ks-result]');
      assert.equal(rows.length, 2);
      assert.equal(rows[1].getAttribute('aria-selected'), 'true');
      assert.equal(rows[1].querySelector('[data-ks-label-count]').textContent, '2');
      assert.equal(card.querySelector('[data-ks-agg-path]').textContent, '$.items');
      assert.match(ksDetailText(card), /10/);
      assert.match(ksDetailText(card), /20/);
      assert.ok(ksLocatePaths(card).includes('$.items[0].price'));
      assert.ok(ksLocatePaths(card).includes('$.items[1].price'));
    });
    fireEvent.click(card.querySelector('[data-ks-detail] [data-locate-path="$.items[1].price"]'));
    await waitFor(() => {
      const crumbs = Array.from(document.querySelectorAll('.json-tree-kit-crumb')).map((el) => el.textContent);
      assert.deepEqual(crumbs, ['$', 'items', '[1]', 'price']);
    });

    const pathInput = () => card.querySelectorAll('[data-ks-item]')[1].querySelector('[data-ks-path-input]');
    fireEvent.change(pathInput(), { target: { value: '$.items[' } });
    await waitFor(() => {
      const rows = card.querySelectorAll('[data-ks-result]');
      assert.equal(rows.length, 2, 'the valid row must stay visible next to an invalid one');
      assert.equal(rows[1].querySelector('[data-ks-label-count]').textContent, '!');
      assert.match(card.querySelector('[data-ks-detail] [data-ks-error]').textContent, /Invalid JSONPath/);
      assert.equal(Boolean(card.querySelector('[data-ks-detail] [data-ks-tree]')), false);
      assert.match(card.querySelector('[data-ks-count]').textContent, /1 matches/);
    });
    ksSelectLabel(card, 0);
    await waitFor(() => {
      assert.match(ksDetailText(card), /Ann/);
      assert.equal(card.querySelectorAll('[data-ks-result]')[0].getAttribute('aria-selected'), 'true');
    });

    fireEvent.change(pathInput(), { target: { value: '   ' } });
    await waitFor(() => {
      assert.equal(card.querySelectorAll('[data-ks-result]').length, 1, 'blank paths stay out of the result list');
    });
    fireEvent.change(pathInput(), { target: { value: '$.nope' } });
    await waitFor(() => {
      const rows = card.querySelectorAll('[data-ks-result]');
      assert.equal(rows.length, 2);
      assert.equal(rows[1].querySelector('[data-ks-label-count]').textContent, '—');
    });
    ksSelectLabel(card, 1);
    await waitFor(() => {
      assert.ok(card.querySelector('[data-ks-detail] [data-ks-miss]'));
      assert.match(card.querySelector('[data-ks-miss]').textContent, /No matches|未命中/);
      assert.equal(Boolean(card.querySelector('[data-ks-detail] [data-ks-tree]')), false);
    });

    fireEvent.change(card.querySelector('[data-ks-template-name]'), { target: { value: 'Renamed' } });
    await waitFor(() => assert.match(card.querySelector('[data-ks-count]').textContent, /^Renamed · 1 matches$/));
    let stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v2'));
    assert.equal(stored.templates[0].name, 'Renamed');
    assert.deepEqual(stored.templates[0].items[1].paths, ['$.nope']);

    fireEvent.click(card.querySelectorAll('[data-ks-item]')[1].querySelector('[data-ks-remove-item]'));
    await waitFor(() => assert.equal(card.querySelectorAll('[data-ks-item]').length, 1));
    fireEvent.change(card.querySelector('[data-ks-path-input]'), { target: { value: '' } });
    await waitFor(() => assert.ok(card.querySelector('[data-ks-empty]')));
    assert.equal(card.querySelectorAll('[data-ks-result]').length, 0);
    stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v2'));
    assert.deepEqual(
      stored.templates[0].items.map((item) => item.paths),
      [['']],
    );
  } finally {
    restorePrompt();
  }
});

test('key info template selection is remembered per structure, and templates can be deleted', async () => {
  const restorePrompt = ksStubPrompt('Orders', 'Copy');
  try {
    const { container } = mount({ data: { name: 'Ann' } });
    await screen.findByRole('tree');
    const card = await ksOpen(container);
    fireEvent.click(card.querySelector('[data-ks-new-template]'));
    await waitFor(() => assert.equal(card.querySelector('[data-ks-template-name]').value, 'Orders'));
    fireEvent.click(card.querySelector('[data-ks-add]'));
    await waitFor(() => assert.equal(card.querySelectorAll('[data-ks-item]').length, 1));
    ksSetItem(card, 0, 'Name', '$.data.name');
    await waitFor(() => assert.match(ksDetailText(card), /Ann/));

    let stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v2'));
    const orders = stored.templates[0];
    assert.equal(stored.templates.length, 1);

    fireEvent.click(card.querySelector('[data-ks-new-template]'));
    await waitFor(() => {
      stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v2'));
      assert.equal(stored.templates.length, 2);
      assert.equal(stored.templates[1].name, 'Copy');
    });
    const copy = stored.templates[1];
    const select = () => card.querySelector('[data-ks-template-select]');
    assert.equal(select().value, copy.id);

    fireEvent.change(select(), { target: { value: orders.id } });
    await waitFor(() => {
      stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v2'));
      assert.equal(stored.files['D:/tmp/sample.json'].templateId, orders.id);
      assert.equal(card.querySelector('[data-ks-template-name]').value, 'Orders');
      assert.match(ksDetailText(card), /Ann/);
    });

    fireEvent.click(card.querySelector('[data-ks-delete-template]'));
    await waitFor(() => {
      stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v2'));
      assert.deepEqual(
        stored.templates.map((template) => template.name),
        ['Copy'],
      );
      assert.deepEqual(stored.files, {}, 'deleting a template removes file bindings that referenced it');
      assert.equal(card.querySelector('[data-ks-template-name]').value, 'Copy');
      assert.ok(card.querySelector('[data-ks-empty]'), 'the auto-matched copy has no items yet');
    });
  } finally {
    restorePrompt();
  }
});

test('key info can adopt the current structure signature and then auto-match that shape', async () => {
  const restorePrompt = ksStubPrompt('Shape');
  try {
    const first = mount({ data: { name: 'Ann' }, extra: 1 });
    await screen.findByRole('tree');
    const card = await ksOpen(first.container);
    fireEvent.click(card.querySelector('[data-ks-new-template]'));
    await waitFor(() => assert.ok(card.querySelector('[data-ks-editor]')));
    fireEvent.click(card.querySelector('[data-ks-add]'));
    await waitFor(() => assert.equal(card.querySelectorAll('[data-ks-item]').length, 1));
    ksSetItem(card, 0, 'Name', '$.data.name');
    await waitFor(() => assert.match(ksDetailText(card), /Ann/));
    let stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v2'));
    const templateId = stored.templates[0].id;
    assert.equal(stored.templates[0].signature, '{"data":object,"extra":number}');

    const second = remount({ data: { name: 'Bob' } });
    await screen.findByRole('tree');
    const card2 = await ksOpen(second.container);
    await waitFor(
      () => assert.ok(card2.querySelector('[data-ks-guide]')),
      'a different shape does not reuse the old match',
    );
    assert.equal(Boolean(card2.querySelector('[data-ks-template-select]')), false, 'normal view hides the editor');

    fireEvent.click(card2.querySelector('[data-key-summary-configure]'));
    await waitFor(() => assert.ok(card2.querySelector('[data-ks-editor]')));
    fireEvent.change(card2.querySelector('[data-ks-template-select]'), { target: { value: templateId } });
    await waitFor(() => {
      assert.equal(card2.querySelector('[data-ks-template-name]').value, 'Shape');
      assert.ok(card2.querySelector('[data-ks-use-signature]'));
      assert.match(ksDetailText(card2), /Bob/);
    });
    fireEvent.click(card2.querySelector('[data-ks-use-signature]'));
    await waitFor(() => {
      stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v2'));
      assert.equal(stored.templates[0].signature, '{"data":object}');
      assert.equal(Boolean(card2.querySelector('[data-ks-use-signature]')), false);
    });

    const third = remount({ data: { name: 'Cara' } }, { path: 'D:/tmp/third.json' });
    await screen.findByRole('tree');
    const card3 = await ksOpen(third.container);
    await waitFor(() => assert.match(ksDetailText(card3), /Cara/));
    assert.equal(Boolean(card3.querySelector('[data-ks-editor]')), false);
  } finally {
    restorePrompt();
  }
});

test('key info merges several JSONPath lines under one label and shows errors next to valid values', async () => {
  const restorePrompt = ksStubPrompt('Multi');
  try {
    const { container } = mount({
      user: { name: 'Ann' },
      items: [{ price: 10 }, { price: 20 }],
      secret: 'hidden',
    });
    await screen.findByRole('tree');
    const card = await ksOpen(container);
    fireEvent.click(card.querySelector('[data-ks-new-template]'));
    await waitFor(() => assert.ok(card.querySelector('[data-ks-editor]')));
    fireEvent.click(card.querySelector('[data-ks-add]'));
    await waitFor(() => assert.equal(card.querySelectorAll('[data-ks-item]').length, 1));
    ksSetItem(card, 0, '关注', '$.user.name\n$.items[*].price\n$.user.name');
    await waitFor(() => {
      const rows = card.querySelectorAll('[data-ks-result]');
      assert.equal(rows.length, 1);
      assert.equal(rows[0].querySelector('[data-ks-row-label]').textContent, '关注');
      assert.equal(rows[0].querySelector('[data-ks-label-count]').textContent, '3');
      assert.equal(card.querySelector('[data-ks-agg-path]').textContent, '$');
      const detail = ksDetailText(card);
      assert.match(detail, /Ann/);
      assert.match(detail, /10/);
      assert.match(detail, /20/);
      assert.ok(ksLocatePaths(card).includes('$.user.name'));
      assert.ok(ksLocatePaths(card).includes('$.items[1].price'));
      assert.match(card.querySelector('[data-ks-count]').textContent, /^Multi · 3 matches$/);
    });
    fireEvent.click(card.querySelector('[data-ks-detail] [data-locate-path="$.items[1].price"]'));
    await waitFor(() => {
      const crumbs = Array.from(document.querySelectorAll('.json-tree-kit-crumb')).map((el) => el.textContent);
      assert.deepEqual(crumbs, ['$', 'items', '[1]', 'price']);
    });
    let stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v2'));
    assert.deepEqual(stored.templates[0].items[0].paths, ['$.user.name', '$.items[*].price', '$.user.name']);

    const textarea = () => card.querySelector('[data-ks-path-input]');
    assert.equal(textarea().tagName, 'TEXTAREA');
    fireEvent.change(textarea(), { target: { value: '$.user.name\n$.user[' } });
    await waitFor(() => {
      const rows = card.querySelectorAll('[data-ks-result]');
      assert.equal(rows.length, 1);
      assert.match(card.querySelector('[data-ks-detail] [data-ks-error]').textContent, /Invalid JSONPath/);
      assert.match(ksDetailText(card), /Ann/);
      assert.match(card.querySelector('[data-ks-count]').textContent, /^Multi · 1 matches$/);
    });

    fireEvent.change(textarea(), { target: { value: '   ' } });
    await waitFor(() => assert.ok(card.querySelector('[data-ks-empty]')));
    assert.equal(card.querySelectorAll('[data-ks-result]').length, 0);
    stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v2'));
    assert.deepEqual(stored.templates[0].items[0].paths, ['   ']);
  } finally {
    restorePrompt();
  }
});

test('key info imports a Zipkin path-query config, including visible:false entries', async () => {
  const { container } = mount({
    data: {
      businessDataDTO: { expBillInsDto: { eventType: 'COMMON_REIM', aplSeqId: 7 } },
      values: {
        TripReimburseExpense: {
          value: {
            expenseList: [
              {
                businessDataDTO: { expBodyInsDto: { expNam: '住宿', reimAmt: 3 } },
                values: { TripExpReimAmount: { reimAmt: 3 } },
              },
            ],
          },
        },
      },
    },
    message: null,
    success: true,
  });
  await screen.findByRole('tree');
  const card = await ksOpen(container);
  fireEvent.click(card.querySelector('[data-key-summary-configure]'));
  await waitFor(() => assert.ok(card.querySelector('[data-ks-editor]')));
  const fileInput = card.querySelector('[data-ks-import-file]');
  assert.ok(fileInput);
  const config = {
    zipkin_replay_config: { enabled: true, rules: [] },
    zipkin_responsePaths: [
      {
        id: 1,
        name: 'expBillInsDto',
        path: '(businessDataDTO.expBillInsDto|expBillInsDto).[eventType,aplSeqId]',
        visible: true,
      },
      {
        id: 2,
        name: '费用实例',
        path: 'values.TripReimburseExpense.value.expenseList[number].businessDataDTO.expBodyInsDto.[expNam,reimAmt]',
        visible: true,
      },
      {
        id: 3,
        name: '隐藏字段',
        path: 'businessDataDTO.expBillInsDto.eventType',
        visible: false,
      },
    ],
  };
  fireEvent.change(fileInput, {
    target: {
      files: [new File([JSON.stringify(config)], 'zipkin-query.json', { type: 'application/json' })],
    },
  });
  await waitFor(() => {
    const stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v2'));
    assert.equal(stored.templates.length, 1);
    const template = stored.templates[0];
    assert.equal(template.name, 'zipkin-query');
    assert.equal(template.signature, '{"data":object,"message":null,"success":boolean}');
    assert.deepEqual(
      template.items.map((item) => item.label),
      ['expBillInsDto', '费用实例', '隐藏字段'],
      'visible:false entries are imported too',
    );
    assert.equal(template.items[0].paths.length, 2);
    assert.deepEqual(stored.files['D:/tmp/sample.json'], {
      templateId: template.id,
      signature: template.signature,
    });
  });
  await waitFor(() => {
    assert.equal(card.querySelectorAll('[data-ks-item]').length, 3);
    assert.match(card.querySelector('[data-ks-status]').textContent, /Imported template: zipkin-query \(3 items\)/);
    assert.match(card.querySelector('[data-ks-count]').textContent, /^zipkin-query · 5 matches$/);
    const rows = Array.from(card.querySelectorAll('[data-ks-result]'));
    assert.equal(rows.length, 3);
    assert.equal(rows[0].getAttribute('aria-selected'), 'true');
    assert.equal(card.querySelector('[data-ks-agg-path]').textContent, '$.data.businessDataDTO.expBillInsDto');
    assert.match(ksDetailText(card), /COMMON_REIM/);
    assert.match(ksDetailText(card), /"aplSeqId"\s*:\s*7/);
    assert.equal(card.querySelector('[data-ks-path-input]').value.split('\n').length, 2);
    const importButton = card.querySelector('[data-ks-import]');
    assert.equal(importButton.getAttribute('title'), null);
    assert.match(importButton.textContent, /^(Import|导入)$/);
  });
  ksSelectLabel(card, 1);
  await waitFor(() => {
    assert.equal(
      card.querySelector('[data-ks-agg-path]').textContent,
      '$.data.values.TripReimburseExpense.value.expenseList[0].businessDataDTO.expBodyInsDto',
    );
    assert.match(ksDetailText(card), /住宿/);
    assert.match(ksDetailText(card), /"reimAmt"\s*:\s*3/);
  });
  ksSelectLabel(card, 2);
  await waitFor(() => {
    assert.equal(
      card.querySelector('[data-ks-agg-path]').textContent,
      '$.data.businessDataDTO.expBillInsDto.eventType',
    );
    assert.match(ksDetailText(card), /COMMON_REIM/);
  });

  fireEvent.change(fileInput, {
    target: { files: [new File(['not json'], 'bad.json', { type: 'application/json' })] },
  });
  await waitFor(() => assert.match(card.querySelector('[data-ks-status]').textContent, /Import failed/));
  const stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v2'));
  assert.equal(stored.templates.length, 1);
  assert.equal(stored.templates[0].items.length, 3);
});

test('createJsonTree filters excluded bundled plugins and appends extra plugins', () => {
  const extra = { id: 'custom-extra', title: 'Extra', activate() {} };
  const app = createJsonTree({
    excludePlugins: ['source-editor', 'search'],
    extraPlugins: [extra],
  });
  try {
    app.pluginStore.ensurePluginsLoaded();
    const ids = app.pluginStore.state.records.filter((record) => record.bundled).map((record) => record.id);
    assert.ok(ids.includes('custom-extra'), 'extra plugin is bundled in');
    assert.ok(ids.includes('table-view'), 'other core plugins are kept');
    assert.equal(ids.includes('source-editor'), false, 'excluded bundled plugin is dropped');
    assert.equal(ids.includes('search'), false, 'excluded bundled plugin is dropped');
  } finally {
    app.dispose();
  }
});
