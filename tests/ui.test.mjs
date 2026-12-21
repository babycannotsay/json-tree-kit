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

test('key info opens in the result dock, keeps the tree visible and shows JSON after expanding rules', async () => {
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
    'closed key info should not mount or scan the tree',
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
  assert.match(card.querySelector('.json-tree-kit-ks-count').textContent, /4 matches/);
  const headers = () => Array.from(card.querySelectorAll('.json-tree-kit-ks-rulehead'));
  await waitFor(() => assert.ok(headers().length >= 3));
  assert.ok(headers().every((head) => head.getAttribute('aria-expanded') === 'false'));
  assert.equal(Boolean(within(card).queryByText('$.user.name')), false, 'rule summaries should start collapsed');

  fireEvent.click(within(card).getByRole('button', { name: /名称\/标题/ }));
  fireEvent.click(within(card).getByRole('button', { name: /标识/ }));
  fireEvent.click(within(card).getByRole('button', { name: /数量\/金额/ }));
  await waitFor(() => {
    assert.ok(within(card).getByText('$.user.name'));
    assert.ok(within(card).getByText('$.user.id'));
    assert.ok(within(card).getByText('$.items'));
  });
  assert.equal(Boolean(within(card).queryByText('$.secret')), false, 'unmatched paths should stay out of the summary');
  const jsonBlocks = Array.from(card.querySelectorAll('.json-tree-kit-ks-hitjson')).map((el) =>
    JSON.parse(el.getAttribute('data-json')),
  );
  assert.ok(jsonBlocks.includes('Ann'));
  assert.ok(jsonBlocks.includes(7));
  const itemsJson = jsonBlocks.find((value) => Array.isArray(value));
  assert.ok(itemsJson);
  assert.deepEqual(itemsJson, [10, 20]);
  const itemsTree = Array.from(card.querySelectorAll('.json-tree-kit-ks-summarytree')).find((el) =>
    Array.isArray(JSON.parse(el.getAttribute('data-json'))),
  );
  assert.ok(itemsTree, 'summary JSON should render as an interactive tree');
  assert.deepEqual(
    Array.from(itemsTree.querySelectorAll('.json-tree-kit-prim')).map((el) => el.textContent),
    ['10', '20'],
  );

  fireEvent.click(within(card).getByText('$.user.name').closest('button'));
  await waitFor(() => {
    const crumbs = Array.from(document.querySelectorAll('.json-tree-kit-crumb')).map((el) => el.textContent);
    assert.deepEqual(crumbs, ['$', 'user', 'name']);
  });

  fireEvent.click(within(card).getByRole('button', { name: /名称\/标题/ }));
  await waitFor(() => assert.equal(Boolean(within(card).queryByText('$.user.name')), false));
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

test('key info rule summaries render structured JSON for matched containers', async () => {
  const { container } = mount({ user: { name: 'Ann', id: 7 }, other: true });
  await screen.findByRole('tree');
  openKeyInfoConfig(container);
  const card = await waitFor(() => {
    const element = container.querySelector('.json-tree-kit-ks');
    assert.ok(element);
    return element;
  });
  fireEvent.click(within(card).getByRole('button', { name: 'Configure' }));
  const rows = () => Array.from(container.querySelectorAll('.json-tree-kit-ks-rule'));
  await waitFor(() => assert.ok(rows().length > 0));
  const row = rows()[0];
  fireEvent.change(within(row).getByLabelText('Regular expression'), { target: { value: '\\$\\.user' } });
  fireEvent.change(within(row).getByLabelText('Match against'), { target: { value: 'path' } });
  fireEvent.click(within(row).getByRole('button', { name: 'Toggle summary' }));
  await waitFor(() => {
    const summary = card.querySelector('.json-tree-kit-ks-hitjson');
    assert.ok(summary);
    assert.deepEqual(JSON.parse(summary.getAttribute('data-json')), { name: 'Ann', id: 7 });
    assert.deepEqual(
      Array.from(summary.querySelectorAll('.json-tree-kit-key')).map((el) => el.textContent),
      ['"name"', '"id"'],
    );
  });
});

test('editing key info rules updates the summary, flags invalid regex and persists', async () => {
  const content = { user: { name: 'Ann' }, secret: 'hidden' };
  const { container } = mount(content);
  await screen.findByRole('tree');
  openKeyInfoConfig(container);
  fireEvent.click(within(container.querySelector('.json-tree-kit-ks')).getByRole('button', { name: 'Configure' }));
  const rows = () => Array.from(container.querySelectorAll('.json-tree-kit-ks-rule'));
  await waitFor(() => assert.ok(rows().length > 0));

  const pattern = () => within(rows()[0]).getByLabelText('Regular expression');
  fireEvent.change(pattern(), { target: { value: 'secret' } });
  fireEvent.click(within(rows()[0]).getByRole('button', { name: 'Toggle summary' }));
  await waitFor(() => {
    assert.ok(within(container.querySelector('.json-tree-kit-ks')).getByText('$.secret'));
  });
  const stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v1'));
  const entry = stored.files['D:/tmp/sample.json'];
  assert.ok(entry && Array.isArray(entry.rules));
  assert.equal(entry.rules[0].pattern, 'secret');
  assert.equal(entry.templateId, 'builtin-common');

  fireEvent.change(pattern(), { target: { value: '[' } });
  await waitFor(() => {
    assert.equal(rows()[0].getAttribute('data-invalid'), 'true');
    assert.match(container.querySelector('.json-tree-kit-ks').textContent, /Invalid regular expression/);
  });
  fireEvent.click(within(rows()[1]).getByRole('button', { name: 'Toggle summary' }));
  await waitFor(() => {
    const cardAfterInvalid = container.querySelector('.json-tree-kit-ks');
    assert.ok(within(cardAfterInvalid).getByText('$.user.name'), 'other rules should keep matching');
  });

  fireEvent.change(pattern(), { target: { value: 'secret' } });
  const second = remount(content);
  await screen.findByRole('tree');
  openKeyInfoConfig(second.container);
  const reloaded = await waitFor(() => {
    const element = second.container.querySelector('.json-tree-kit-ks');
    assert.ok(element);
    return element;
  });
  assert.ok(reloaded.closest('[data-result-dock]'));
  fireEvent.click(within(reloaded).getByRole('button', { name: /标识/ }));
  await waitFor(() => {
    assert.ok(within(reloaded).getByText('$.secret'), 'custom rules should survive a remount');
    assert.equal(Boolean(within(reloaded).queryByText('$.user.id')), false, 'the edited rule should stay in effect');
  });
});

test('key info panel auto-applies structure templates and allows template switch', async () => {
  const { container } = mount(
    [
      { name: 'a', price: 1 },
      { name: 'b', price: 2 },
    ],
    { path: 'D:/tmp/list.json' },
  );
  await screen.findByRole('tree');
  openKeyInfoConfig(container);
  const card = await waitFor(() => {
    const element = container.querySelector('.json-tree-kit-ks');
    assert.ok(element);
    return element;
  });
  fireEvent.click(within(card).getByRole('button', { name: /标识\/名称/ }));
  fireEvent.click(within(card).getByRole('button', { name: /数值/ }));
  await waitFor(() => {
    const blocks = Array.from(card.querySelectorAll('.json-tree-kit-ks-hitjson')).map((el) =>
      JSON.parse(el.getAttribute('data-json')),
    );
    assert.ok(blocks.some((value) => JSON.stringify(value) === JSON.stringify(['a', 'b'])));
    assert.ok(blocks.some((value) => JSON.stringify(value) === JSON.stringify([1, 2])));
  });
  fireEvent.click(within(card).getByRole('button', { name: 'Configure' }));
  await waitFor(() => {
    const select = within(container.querySelector('.json-tree-kit-ks')).getByLabelText('Template');
    assert.equal(select.value, '');
    assert.match(select.options[select.selectedIndex].textContent, /Auto-match \(列表字段\)/);
  });
  const matchValue = (field) => container.querySelector('.json-tree-kit-ks [data-match-field="' + field + '"]');
  await waitFor(() => assert.equal(matchValue('rootType').textContent, 'Array root'));

  fireEvent.change(within(container.querySelector('.json-tree-kit-ks')).getByLabelText('Template'), {
    target: { value: 'builtin-config' },
  });
  await waitFor(() => {
    const current = container.querySelector('.json-tree-kit-ks');
    assert.equal(matchValue('fileName').textContent, 'package.json, *config*.json, *.config.*, tsconfig*.json');
    assert.equal(matchValue('rootKeys').textContent, 'Any');
    assert.equal(matchValue('rootType').textContent, 'Any root type');
    assert.ok(within(current).getByText('Built-in match conditions (read-only)'));
  });
  const rows = () => Array.from(container.querySelectorAll('.json-tree-kit-ks-rule'));
  await waitFor(() => assert.ok(rows().length > 0));
  fireEvent.click(within(rows()[0]).getByRole('button', { name: 'Toggle summary' }));
  await waitFor(() => {
    const current = container.querySelector('.json-tree-kit-ks');
    const blocks = Array.from(current.querySelectorAll('.json-tree-kit-ks-hitjson')).map(
      (el) => el.getAttribute('data-json') || '',
    );
    assert.ok(blocks.includes('["a","b"]'));
    assert.equal(
      blocks.some((text) => text.includes('"price"')),
      false,
    );
  });
  fireEvent.change(within(container.querySelector('.json-tree-kit-ks')).getByLabelText('Template'), {
    target: { value: 'builtin-api' },
  });
  await waitFor(() => {
    assert.equal(matchValue('rootKeys').textContent, 'code, message, msg, data, success, status, error, errors');
  });
});

test('key info supports path expressions and aggregated JSON', async () => {
  const { container } = mount({
    analysis: { exact_five_arms_present: true, all_context_contracts_passed: true, extra: 1 },
    items: [
      { price: 10, size: 'S' },
      { price: 20, size: 'M' },
    ],
  });
  await screen.findByRole('tree');
  openKeyInfoConfig(container);
  const card = () => container.querySelector('.json-tree-kit-ks');
  await waitFor(() => assert.ok(card()));
  fireEvent.click(within(card()).getByRole('button', { name: 'Configure' }));
  const rows = () => Array.from(container.querySelectorAll('.json-tree-kit-ks-rule'));
  await waitFor(() => assert.ok(rows().length >= 6));

  const row0 = rows()[0];
  fireEvent.change(within(row0).getByLabelText('Match syntax'), { target: { value: 'path' } });
  assert.equal(within(row0).getByLabelText('Match against').disabled, true);
  assert.equal(within(row0).getByLabelText('Match mode').disabled, true);
  fireEvent.change(within(row0).getByLabelText('Path expression'), {
    target: { value: 'analysis.[all_context_contracts_passed,exact_five_arms_present,missing]' },
  });

  fireEvent.click(within(card()).getByRole('button', { name: 'Add rule' }));
  await waitFor(() => assert.equal(rows().length, 7));
  const row6 = rows()[6];
  fireEvent.change(within(row6).getByLabelText('Match syntax'), { target: { value: 'path' } });
  fireEvent.change(within(row6).getByLabelText('Path expression'), {
    target: { value: 'items[*].[price,size]' },
  });

  fireEvent.click(within(card()).getByRole('button', { name: 'Configure' }));
  const section = (index) => container.querySelector('.json-tree-kit-ks-rulesection[data-rule-index="' + index + '"]');
  await waitFor(() => assert.ok(section(0) && section(6)));
  fireEvent.click(section(0).querySelector('.json-tree-kit-ks-rulehead'));
  fireEvent.click(section(6).querySelector('.json-tree-kit-ks-rulehead'));
  await waitFor(() => {
    assert.ok(within(section(0)).getByText('$.analysis'));
    assert.ok(within(section(6)).getByText('$.items'));
  });
  const analysisJson = JSON.parse(section(0).querySelector('.json-tree-kit-ks-hitjson').getAttribute('data-json'));
  assert.deepEqual(analysisJson, {
    all_context_contracts_passed: true,
    exact_five_arms_present: true,
  });
  assert.deepEqual(Object.keys(analysisJson), ['all_context_contracts_passed', 'exact_five_arms_present']);
  const itemsSummary = section(6).querySelector('.json-tree-kit-ks-hitjson');
  const itemsJson = JSON.parse(itemsSummary.getAttribute('data-json'));
  assert.deepEqual(itemsJson, [
    { price: 10, size: 'S' },
    { price: 20, size: 'M' },
  ]);
  assert.deepEqual(Object.keys(itemsJson[0]), ['price', 'size']);

  const itemsTree = section(6).querySelector('.json-tree-kit-ks-summarytree');
  assert.ok(itemsTree, 'path summary should use the interactive JSON tree');
  assert.deepEqual(
    Array.from(itemsTree.querySelectorAll('.json-tree-kit-key')).map((el) => el.textContent),
    ['"price"', '"size"', '"price"', '"size"'],
  );
  const rootRow = itemsTree.querySelector('.json-tree-kit-row[data-branch="true"]');
  assert.ok(rootRow);
  assert.equal(rootRow.getAttribute('data-open'), 'true');
  fireEvent.click(rootRow);
  await waitFor(() => {
    assert.equal(rootRow.getAttribute('data-open'), 'false');
    assert.equal(itemsTree.querySelectorAll('.json-tree-kit-key').length, 0);
  });
  fireEvent.click(rootRow);
  await waitFor(() => assert.equal(itemsTree.querySelectorAll('.json-tree-kit-key').length, 4));
});

test('key info templates can be saved, deleted and imported', async () => {
  const originalPrompt = window.prompt;
  window.prompt = () => '我的模板';
  try {
    const { container } = mount({ user: { name: 'Ann' } });
    await screen.findByRole('tree');
    openKeyInfoConfig(container);
    fireEvent.click(within(container.querySelector('.json-tree-kit-ks')).getByRole('button', { name: 'Configure' }));
    const panel = () => container.querySelector('.json-tree-kit-ks');
    const deleteButton = () => within(panel()).getByRole('button', { name: 'Delete template' });
    const resetBuiltinsButton = () => within(panel()).getByRole('button', { name: 'Reset built-in templates' });
    const templateSelect = () => within(panel()).getByLabelText('Template');
    const hasTemplateOption = (id) => Array.from(templateSelect().options).some((option) => option.value === id);
    assert.equal(deleteButton().disabled, false, 'built-in templates can be deleted');
    assert.equal(resetBuiltinsButton().disabled, true);

    fireEvent.click(deleteButton());
    await waitFor(() => {
      const stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v1'));
      assert.deepEqual(stored.deletedBuiltins, ['builtin-common']);
      assert.equal(hasTemplateOption('builtin-common'), false);
      assert.equal(resetBuiltinsButton().disabled, false);
    });

    fireEvent.click(resetBuiltinsButton());
    await waitFor(() => {
      const stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v1'));
      assert.deepEqual(stored.deletedBuiltins, []);
      assert.equal(hasTemplateOption('builtin-common'), true);
      assert.equal(resetBuiltinsButton().disabled, true);
    });

    fireEvent.click(within(panel()).getByRole('button', { name: 'Save as template' }));
    await waitFor(() => {
      const stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v1'));
      assert.equal(stored.templates.length, 1);
      assert.equal(stored.templates[0].name, '我的模板');
      assert.equal(stored.files['D:/tmp/sample.json'].templateId, stored.templates[0].id);
      assert.equal(deleteButton().disabled, false);
    });

    fireEvent.click(deleteButton());
    await waitFor(() => {
      const stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v1'));
      assert.equal(stored.templates.length, 0);
      assert.equal(deleteButton().disabled, false);
    });

    const payload = {
      format: 'dsh-json-key-summary',
      version: 1,
      templates: [
        {
          name: '订单模板',
          match: { rootKeys: ['orders'] },
          rules: [{ label: '名称', pattern: 'name', target: 'key', mode: 'full', enabled: true }],
        },
      ],
    };
    const file = new File([JSON.stringify(payload)], 'templates.json', { type: 'application/json' });
    const fileInput = container.querySelector('input[type="file"]');
    assert.ok(fileInput);
    fireEvent.change(fileInput, { target: { files: [file] } });
    await waitFor(
      () => {
        const stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v1'));
        assert.equal(stored.templates.length, 1);
        assert.equal(stored.templates[0].name, '订单模板');
        assert.equal(stored.files['D:/tmp/sample.json'].templateId, stored.templates[0].id);
        const current = container.querySelector('.json-tree-kit-ks');
        assert.ok(current);
      },
      { timeout: 3000 },
    );
    const importedRow = container.querySelector('.json-tree-kit-ks-rule');
    fireEvent.click(within(importedRow).getByRole('button', { name: 'Toggle summary' }));
    await waitFor(() => {
      const current = container.querySelector('.json-tree-kit-ks');
      assert.ok(within(current).getByText('$.user.name'));
      assert.equal(JSON.parse(current.querySelector('.json-tree-kit-ks-hitjson').getAttribute('data-json')), 'Ann');
    });

    const rootKeysInput = () =>
      within(container.querySelector('.json-tree-kit-ks')).getByLabelText('Match root keys (comma separated)');
    assert.equal(rootKeysInput().value, 'orders');
    fireEvent.change(rootKeysInput(), { target: { value: 'user, userInfo' } });
    await waitFor(() => {
      const stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v1'));
      assert.deepEqual(stored.templates[0].match.rootKeys, ['user', 'userInfo']);
      assert.equal(rootKeysInput().value, 'user, userInfo');
    });
    fireEvent.change(within(container.querySelector('.json-tree-kit-ks')).getByLabelText('Match root type'), {
      target: { value: 'array' },
    });
    await waitFor(() => {
      const stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v1'));
      assert.equal(stored.templates[0].match.rootType, 'array');
    });
  } finally {
    window.prompt = originalPrompt;
  }
});

test('key info supports manually adding a template and editing its match and rules', async () => {
  const originalPrompt = window.prompt;
  window.prompt = () => '手工模板';
  try {
    const { container } = mount({ user: { name: 'Ann' } });
    await screen.findByRole('tree');
    const panel = () => container.querySelector('.json-tree-kit-ks');
    openKeyInfoConfig(container);
    fireEvent.click(within(panel()).getByRole('button', { name: 'Configure' }));
    fireEvent.click(within(panel()).getByRole('button', { name: 'New template' }));
    await waitFor(() => {
      const stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v1'));
      assert.equal(stored.templates.length, 1);
      assert.equal(stored.templates[0].name, '手工模板');
      assert.deepEqual(stored.templates[0].rules, []);
      assert.equal(stored.files['D:/tmp/sample.json'].templateId, stored.templates[0].id);
    });

    fireEvent.change(within(panel()).getByLabelText('Match root keys (comma separated)'), {
      target: { value: 'user' },
    });
    fireEvent.click(within(panel()).getByRole('button', { name: 'Add rule' }));
    const ruleRow = () => panel().querySelector('.json-tree-kit-ks-rule');
    await waitFor(() => assert.ok(ruleRow()));
    fireEvent.change(within(ruleRow()).getByLabelText('Regular expression'), { target: { value: 'name' } });
    fireEvent.change(within(ruleRow()).getByLabelText('Match against'), { target: { value: 'key' } });
    await waitFor(() => {
      const stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v1'));
      assert.equal(stored.templates.length, 1);
      assert.deepEqual(stored.templates[0].match.rootKeys, ['user']);
      assert.equal(stored.templates[0].rules.length, 1);
      assert.equal(stored.templates[0].rules[0].pattern, 'name');
      assert.equal(stored.templates[0].rules[0].target, 'key');
      assert.equal(stored.files['D:/tmp/sample.json'].templateId, stored.templates[0].id);
      assert.equal(stored.files['D:/tmp/sample.json'].rules, undefined);
    });

    const stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v1'));
    const templateId = stored.templates[0].id;
    fireEvent.change(within(panel()).getByLabelText('Template'), { target: { value: '' } });
    await waitFor(() => {
      const changed = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v1'));
      assert.equal(changed.files['D:/tmp/sample.json'], undefined);
    });
    fireEvent.change(within(panel()).getByLabelText('Template'), { target: { value: templateId } });
    await waitFor(() => {
      const row = ruleRow();
      assert.ok(row);
      assert.equal(within(row).getByLabelText('Regular expression').value, 'name');
    });
  } finally {
    window.prompt = originalPrompt;
  }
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
