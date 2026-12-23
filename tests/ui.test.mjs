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

function ksStubConfirm(...answers) {
  const original = window.confirm;
  const calls = [];
  let index = 0;
  window.confirm = (message) => {
    calls.push(message);
    return answers[Math.min(index++, answers.length - 1)];
  };
  const restore = () => {
    window.confirm = original;
  };
  restore.calls = calls;
  return restore;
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
  const labelInput = row.querySelector('[data-ks-label-input]');
  fireEvent.click(labelInput);
  fireEvent.change(labelInput, { target: { value: label } });
  const pathInput = card.querySelector('[data-ks-path-input]');
  assert.ok(pathInput, 'path editor should show the selected item');
  fireEvent.change(pathInput, { target: { value: path } });
}

function ksSelectItem(card, index) {
  const row = card.querySelectorAll('[data-ks-item]')[index];
  assert.ok(row, 'item row ' + index + ' should exist');
  fireEvent.click(row.querySelector('[data-ks-label-input]'));
}

function ksDetailText(card) {
  const detail = card.querySelector('[data-ks-detail]');
  return detail ? detail.textContent : '';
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

function ksOpenTemplateMenu(card) {
  const toggle = card.querySelector('[data-ks-template-menu]');
  assert.ok(toggle, 'the template actions button should be rendered');
  if (toggle.getAttribute('aria-expanded') !== 'true') fireEvent.click(toggle);
  const menu = card.querySelector('[data-ks-template-menu-popup]');
  assert.ok(menu, 'the template actions menu should be open');
  return menu;
}

/* The guide has a direct button while no template exists; once templates
   exist, creating another one goes through the "+" menu on the tab bar. */
function ksNewTemplate(card) {
  const direct = card.querySelector('[data-ks-new-template]');
  if (direct) {
    fireEvent.click(direct);
    return;
  }
  fireEvent.click(ksOpenTemplateMenu(card).querySelector('[data-ks-new-template]'));
}

function ksTemplateTabs(card) {
  return Array.from(card.querySelectorAll('[data-ks-template-tab]'));
}

function ksSelectedTemplate(card) {
  const selected = card.querySelector('[data-ks-template-tab][aria-selected="true"]');
  return selected ? selected.getAttribute('data-ks-template-tab') : null;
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

    ksNewTemplate(card);
    await waitFor(() => assert.ok(card.querySelector('[data-ks-editor]')));
    assert.equal(card.querySelector('[data-ks-template-name]').value, 'Orders');
    assert.equal(
      card.querySelector('[data-ks-signature]').textContent,
      '{"items":array,"secret":string,"user":object}',
    );
    let stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v3'));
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
      assert.equal(card.querySelectorAll('[data-ks-item]').length, 1);
      assert.equal(card.querySelector('[data-ks-item]').querySelector('[data-ks-label-input]').value, 'Name');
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
      assert.equal(card.querySelector('[data-ks-path-input]').value, '$.secret');
    });
    fireEvent.click(card.querySelector('[data-key-summary-configure]'));
    await waitFor(() => assert.equal(card.querySelectorAll('[data-ks-result]').length, 2));
    ksSelectLabel(card, 1);
    await waitFor(() => {
      assert.equal(card.querySelectorAll('[data-ks-result]')[1].getAttribute('aria-selected'), 'true');
      assert.match(ksDetailText(card), /hidden/);
      assert.equal(card.querySelector('[data-ks-agg-path]').textContent, '$.secret');
    });
    stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v3'));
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
    ksNewTemplate(card);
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
    ksNewTemplate(card);
    await waitFor(() => assert.ok(card.querySelector('[data-ks-editor]')));
    const configButton = card.querySelector('[data-key-summary-configure]');
    assert.equal(configButton.textContent, '', 'the configure button is icon-only');
    assert.ok(configButton.querySelector('svg'), 'the configure button shows an icon');
    assert.equal(configButton.getAttribute('title'), 'Done');
    assert.equal(configButton.getAttribute('aria-label'), 'Done');
    fireEvent.click(card.querySelector('[data-ks-add]'));
    await waitFor(() => assert.equal(card.querySelectorAll('[data-ks-item]').length, 1));
    ksSetItem(card, 0, 'Name', '$.user.name');
    await waitFor(() => assert.match(ksDetailText(card), /Ann/));

    fireEvent.click(card.querySelector('[data-ks-add]'));
    await waitFor(() => assert.equal(card.querySelectorAll('[data-ks-item]').length, 2));
    ksSetItem(card, 1, 'Prices', '$.items[*].price');
    await waitFor(() => assert.match(card.querySelector('[data-ks-count]').textContent, /3 matches/));
    ksSelectItem(card, 1);
    await waitFor(() => {
      const rows = card.querySelectorAll('[data-ks-item]');
      assert.equal(rows.length, 2);
      assert.match(rows[1].className, /-ks-editrow-selected\b/);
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

    const pathInput = () => card.querySelector('[data-ks-path-input]');
    fireEvent.change(pathInput(), { target: { value: '$.items[' } });
    await waitFor(() => {
      const rows = card.querySelectorAll('[data-ks-item]');
      assert.equal(rows.length, 2, 'the invalid row stays editable next to a valid one');
      assert.equal(rows[1].querySelector('[data-ks-label-count]').textContent, '!');
      assert.match(card.querySelector('[data-ks-detail] [data-ks-error]').textContent, /Invalid JSONPath/);
      assert.equal(Boolean(card.querySelector('[data-ks-detail] [data-ks-tree]')), false);
      assert.match(card.querySelector('[data-ks-count]').textContent, /1 matches/);
    });
    ksSelectItem(card, 0);
    await waitFor(() => {
      assert.match(ksDetailText(card), /Ann/);
      assert.match(card.querySelectorAll('[data-ks-item]')[0].className, /-ks-editrow-selected\b/);
    });

    ksSelectItem(card, 1);
    fireEvent.change(pathInput(), { target: { value: '   ' } });
    await waitFor(() => {
      assert.equal(card.querySelectorAll('[data-ks-item]').length, 2, 'blank rows stay editable');
      assert.equal(Boolean(card.querySelector('[data-ks-detail] [data-ks-agg-path]')), false);
      assert.equal(card.querySelectorAll('[data-ks-item]')[1].querySelector('[data-ks-label-count]').textContent, '—');
      assert.equal(
        Boolean(card.querySelector('[data-ks-detail] [data-ks-miss]')),
        false,
        'a blank row is not reported as a miss',
      );
    });
    fireEvent.change(pathInput(), { target: { value: '$.nope' } });
    await waitFor(() => {
      const rows = card.querySelectorAll('[data-ks-item]');
      assert.equal(rows.length, 2);
      assert.equal(rows[1].querySelector('[data-ks-label-count]').textContent, '0');
      assert.ok(card.querySelector('[data-ks-detail] [data-ks-miss]'));
      assert.match(card.querySelector('[data-ks-miss]').textContent, /No matches|未命中/);
      assert.equal(Boolean(card.querySelector('[data-ks-detail] [data-ks-tree]')), false);
    });

    fireEvent.change(card.querySelector('[data-ks-template-name]'), { target: { value: 'Renamed' } });
    await waitFor(() => assert.match(card.querySelector('[data-ks-count]').textContent, /^Renamed · 1 matches$/));
    let stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v3'));
    assert.equal(stored.templates[0].name, 'Renamed');
    assert.deepEqual(stored.templates[0].items[1].paths, ['$.nope']);

    fireEvent.click(card.querySelectorAll('[data-ks-item]')[1].querySelector('[data-ks-remove-item]'));
    await waitFor(() => assert.equal(card.querySelectorAll('[data-ks-item]').length, 1));
    fireEvent.change(card.querySelector('[data-ks-path-input]'), { target: { value: '' } });
    await waitFor(() => {
      assert.equal(card.querySelectorAll('[data-ks-item]').length, 1, 'the blank row stays visible in edit mode');
      assert.equal(Boolean(card.querySelector('[data-ks-detail] [data-ks-tree]')), false);
    });
    fireEvent.click(card.querySelector('[data-key-summary-configure]'));
    await waitFor(() => assert.ok(card.querySelector('[data-ks-empty]')));
    assert.equal(card.querySelector('[data-key-summary-configure]').getAttribute('title'), 'Configure');
    assert.equal(card.querySelector('[data-key-summary-configure]').textContent, '');
    assert.equal(card.querySelectorAll('[data-ks-result]').length, 0);
    stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v3'));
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
  const restoreConfirm = ksStubConfirm(false, true);
  try {
    const { container } = mount({ data: { name: 'Ann' } });
    await screen.findByRole('tree');
    const card = await ksOpen(container);
    ksNewTemplate(card);
    await waitFor(() => assert.equal(card.querySelector('[data-ks-template-name]').value, 'Orders'));
    fireEvent.click(card.querySelector('[data-ks-add]'));
    await waitFor(() => assert.equal(card.querySelectorAll('[data-ks-item]').length, 1));
    ksSetItem(card, 0, 'Name', '$.data.name');
    await waitFor(() => assert.match(ksDetailText(card), /Ann/));

    let stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v3'));
    const orders = stored.templates[0];
    assert.equal(stored.templates.length, 1);

    ksNewTemplate(card);
    await waitFor(() => {
      stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v3'));
      assert.equal(stored.templates.length, 2);
      assert.equal(stored.templates[1].name, 'Copy');
    });
    const copy = stored.templates[1];
    assert.equal(ksSelectedTemplate(card), copy.id, 'creating a template selects it');
    const deleteButtons = card.querySelectorAll('[data-ks-delete-template]');
    assert.equal(deleteButtons.length, 1, 'only the selected tab offers a delete button');
    assert.ok(
      card.querySelector('[data-ks-template-tab="' + copy.id + '"]').parentElement.contains(deleteButtons[0]),
      'the delete button sits on the selected tab',
    );
    assert.deepEqual(
      ksTemplateTabs(card).map((tab) => tab.textContent),
      ['Orders', 'Copy'],
      'every template gets one tab, matching or not',
    );
    fireEvent.click(card.querySelector('[data-ks-template-tab="' + orders.id + '"]'));
    await waitFor(() => {
      stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v3'));
      assert.equal(stored.files['D:/tmp/sample.json'].templateId, orders.id);
      assert.equal(ksSelectedTemplate(card), orders.id);
      assert.equal(card.querySelector('[data-ks-template-name]').value, 'Orders');
      assert.match(ksDetailText(card), /Ann/);
      assert.equal(
        card.querySelector('[data-ks-template-tab="' + orders.id + '"]').getAttribute('data-ks-template-matched'),
        'true',
      );
    });

    const deleteOrders = card
      .querySelector('[data-ks-template-tab="' + orders.id + '"]')
      .parentElement.querySelector('[data-ks-delete-template]');
    assert.ok(deleteOrders, 'the newly selected tab exposes its delete button');
    assert.equal(deleteOrders.getAttribute('aria-label'), 'Delete template: Orders');
    fireEvent.click(deleteOrders);
    await waitFor(() => {
      stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v3'));
      assert.deepEqual(
        stored.templates.map((template) => template.name),
        ['Orders', 'Copy'],
        'cancelling the confirmation keeps the template',
      );
    });
    assert.equal(restoreConfirm.calls.length, 1);
    assert.equal(restoreConfirm.calls[0], 'Delete template "Orders"?');
    fireEvent.click(deleteOrders);
    await waitFor(() => {
      stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v3'));
      assert.deepEqual(
        stored.templates.map((template) => template.name),
        ['Copy'],
      );
      assert.deepEqual(stored.files, {}, 'deleting a template removes file bindings that referenced it');
      assert.deepEqual(
        ksTemplateTabs(card).map((tab) => tab.textContent),
        ['Copy'],
      );
      assert.equal(ksSelectedTemplate(card), copy.id, 'the remaining auto-matched template becomes active');
      assert.equal(card.querySelector('[data-ks-template-name]').value, 'Copy');
      assert.ok(card.querySelector('[data-ks-empty]'), 'the auto-matched copy has no items yet');
    });
    assert.equal(restoreConfirm.calls.length, 2);
    assert.equal(card.querySelector('[data-ks-status]').textContent, 'Template deleted');
    await waitFor(
      () => assert.equal(card.querySelector('[data-ks-status]') === null, true, 'the success notice dismisses itself'),
      { timeout: 5000 },
    );
  } finally {
    restorePrompt();
    restoreConfirm();
  }
});

test('key info lists every template as a top tab, flags mismatches and remembers the picked tab per file', async () => {
  const restorePrompt = ksStubPrompt('用户', '订单');
  try {
    const first = mount({ user: { name: 'Ann' }, items: [{ price: 10 }, { price: 20 }] });
    await screen.findByRole('tree');
    const card = await ksOpen(first.container);
    assert.equal(
      Boolean(card.querySelector('[data-ks-template-bar]')),
      false,
      'the tab bar only appears once a template exists',
    );
    ksNewTemplate(card);
    await waitFor(() => assert.ok(card.querySelector('[data-ks-editor]')));
    fireEvent.click(card.querySelector('[data-ks-add]'));
    await waitFor(() => assert.equal(card.querySelectorAll('[data-ks-item]').length, 1));
    ksSetItem(card, 0, 'Name', '$.user.name');
    let stored;
    let userTemplate;
    await waitFor(() => {
      stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v3'));
      userTemplate = stored.templates[0].id;
      assert.deepEqual(
        ksTemplateTabs(card).map((tab) => tab.textContent),
        ['用户'],
      );
      assert.equal(ksSelectedTemplate(card), userTemplate);
      assert.equal(
        card.querySelector('[data-ks-template-tab="' + userTemplate + '"]').getAttribute('data-ks-template-matched'),
        'true',
      );
      assert.equal(card.querySelector('[data-ks-template-tabs]').getAttribute('role'), 'tablist');
      assert.equal(card.querySelector('[data-ks-template-tab="' + userTemplate + '"]').getAttribute('role'), 'tab');
      assert.equal(Boolean(card.querySelector('[data-ks-mismatch]')), false);
    });

    const second = remount({ order: { id: 7 } });
    await screen.findByRole('tree');
    const card2 = await ksOpen(second.container);
    await waitFor(() => assert.ok(card2.querySelector('[data-ks-guide]')));
    const loneTab = card2.querySelector('[data-ks-template-tab="' + userTemplate + '"]');
    assert.ok(loneTab, 'a template for another shape is still listed');
    assert.equal(loneTab.getAttribute('data-ks-template-matched'), 'false');
    assert.equal(loneTab.getAttribute('aria-selected'), 'false');
    assert.equal(loneTab.getAttribute('title'), '用户 · does not match this data');
    assert.equal(
      Boolean(card2.querySelector('[data-ks-mismatch]')),
      false,
      'nothing is flagged while no template is active',
    );

    fireEvent.click(loneTab);
    await waitFor(() => {
      assert.equal(ksSelectedTemplate(card2), userTemplate);
      assert.ok(
        card2.querySelector('[data-ks-mismatch]'),
        'an explicitly picked template for another shape is flagged',
      );
      assert.match(card2.querySelector('[data-ks-mismatch]').textContent, /different data structure/);
      assert.equal(Boolean(card2.querySelector('[data-ks-editor]')), false);
    });

    const menu = ksOpenTemplateMenu(card2);
    assert.deepEqual(
      Array.from(menu.querySelectorAll('[data-ks-menuitem]')).map((item) => item.textContent),
      ['New template from this data', 'Import template…'],
    );
    const addButton = card2.querySelector('[data-ks-template-menu]');
    assert.equal(addButton.textContent, '', 'the add button is icon-only');
    assert.ok(addButton.querySelector('svg'), 'the add button shows an icon');
    assert.equal(addButton.getAttribute('title'), 'Add template');
    assert.equal(addButton.getAttribute('aria-label'), 'Add template');
    assert.equal(menu.querySelectorAll('[data-ks-delete-template]').length, 0);
    fireEvent.click(menu.querySelector('[data-ks-new-template]'));
    await waitFor(() => assert.ok(card2.querySelector('[data-ks-editor]')));
    assert.equal(
      Boolean(card2.querySelector('[data-ks-template-menu-popup]')),
      false,
      'choosing a menu item closes the menu',
    );
    fireEvent.click(card2.querySelector('[data-ks-add]'));
    await waitFor(() => assert.equal(card2.querySelectorAll('[data-ks-item]').length, 1));
    ksSetItem(card2, 0, 'Id', '$.order.id');
    let orderTemplate;
    await waitFor(() => {
      stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v3'));
      assert.equal(stored.templates.length, 2);
      orderTemplate = stored.templates[1].id;
      assert.deepEqual(
        ksTemplateTabs(card2).map((tab) => tab.textContent),
        ['用户Unmatched', '订单'],
        'the unmatched tab carries a badge, the matching one does not',
      );
      const unmatchedTag = card2.querySelector(
        '[data-ks-template-tab="' + userTemplate + '"] [data-ks-template-unmatched-tag]',
      );
      assert.ok(unmatchedTag);
      assert.equal(unmatchedTag.textContent, 'Unmatched');
      assert.equal(
        Boolean(card2.querySelector('[data-ks-template-tab="' + orderTemplate + '"] [data-ks-template-unmatched-tag]')),
        false,
      );
      assert.equal(ksSelectedTemplate(card2), orderTemplate);
      assert.equal(
        card2.querySelector('[data-ks-template-tab="' + orderTemplate + '"]').getAttribute('data-ks-template-matched'),
        'true',
      );
      assert.equal(
        Boolean(card2.querySelector('[data-ks-mismatch]')),
        false,
        'the fresh template matches the current data',
      );
      assert.match(ksDetailText(card2), /7/);
    });

    let pickerClicks = 0;
    const fileInput = card2.querySelector('[data-ks-import-file]');
    const originalClick = fileInput.click;
    fileInput.click = () => {
      pickerClicks += 1;
    };
    fireEvent.click(ksOpenTemplateMenu(card2).querySelector('[data-ks-import]'));
    assert.equal(pickerClicks, 1, 'the import item opens the file picker');
    assert.equal(Boolean(card2.querySelector('[data-ks-template-menu-popup]')), false);
    fileInput.click = originalClick;

    fireEvent.click(card2.querySelector('[data-ks-template-tab="' + userTemplate + '"]'));
    await waitFor(() => {
      stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v3'));
      assert.equal(stored.files['D:/tmp/sample.json'].templateId, userTemplate);
      assert.equal(ksSelectedTemplate(card2), userTemplate);
      assert.ok(card2.querySelector('[data-ks-mismatch]'));
      assert.equal(card2.querySelector('[data-ks-template-name]').value, '用户');
    });

    const third = remount({ order: { id: 9 } });
    await screen.findByRole('tree');
    const card3 = await ksOpen(third.container);
    await waitFor(() => {
      assert.equal(ksSelectedTemplate(card3), userTemplate, 'the manually picked tab is remembered for this file');
      assert.equal(Boolean(card3.querySelector('[data-ks-mismatch]')), true);
    });

    const fourth = remount({ order: { id: 11 } }, { path: 'D:/tmp/other.json' });
    await screen.findByRole('tree');
    const card4 = await ksOpen(fourth.container);
    await waitFor(() => {
      assert.equal(ksSelectedTemplate(card4), orderTemplate, 'another file auto-matches the template with its shape');
      assert.equal(
        card4.querySelector('[data-ks-template-tab="' + orderTemplate + '"]').getAttribute('data-ks-template-matched'),
        'true',
      );
      assert.equal(Boolean(card4.querySelector('[data-ks-mismatch]')), false);
      assert.match(ksDetailText(card4), /11/);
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
    ksNewTemplate(card);
    await waitFor(() => assert.ok(card.querySelector('[data-ks-editor]')));
    fireEvent.click(card.querySelector('[data-ks-add]'));
    await waitFor(() => assert.equal(card.querySelectorAll('[data-ks-item]').length, 1));
    ksSetItem(card, 0, 'Name', '$.data.name');
    await waitFor(() => assert.match(ksDetailText(card), /Ann/));
    let stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v3'));
    const templateId = stored.templates[0].id;
    assert.equal(stored.templates[0].signature, '{"data":object,"extra":number}');

    const second = remount({ data: { name: 'Bob' } });
    await screen.findByRole('tree');
    const card2 = await ksOpen(second.container);
    await waitFor(
      () => assert.ok(card2.querySelector('[data-ks-guide]')),
      'a different shape does not reuse the old match',
    );
    assert.equal(Boolean(card2.querySelector('[data-ks-editor]')), false, 'normal view hides the editor');
    const otherTab = card2.querySelector('[data-ks-template-tab="' + templateId + '"]');
    assert.ok(otherTab, 'templates for other shapes stay visible so they can be picked');
    assert.equal(otherTab.getAttribute('data-ks-template-matched'), 'false');
    assert.equal(otherTab.getAttribute('aria-selected'), 'false');
    assert.equal(
      Boolean(card2.querySelector('[data-ks-mismatch]')),
      false,
      'nothing is mismatched while no template is active',
    );

    fireEvent.click(card2.querySelector('[data-key-summary-configure]'));
    await waitFor(() =>
      assert.ok(card2.querySelector('[data-ks-guide]'), 'configure without an active template offers the templates'),
    );
    fireEvent.click(card2.querySelector('[data-ks-template-tab="' + templateId + '"]'));
    await waitFor(() => {
      assert.equal(card2.querySelector('[data-ks-template-name]').value, 'Shape');
      assert.ok(card2.querySelector('[data-ks-use-signature]'));
      assert.match(ksDetailText(card2), /Bob/);
      assert.equal(
        card2.querySelector('[data-ks-template-tab="' + templateId + '"]').getAttribute('data-ks-template-matched'),
        'false',
      );
      assert.equal(
        card2.querySelector('[data-ks-template-tab="' + templateId + '"]').getAttribute('aria-selected'),
        'true',
      );
      assert.ok(card2.querySelector('[data-ks-mismatch]'), 'picking a template for another shape flags it');
    });
    fireEvent.click(card2.querySelector('[data-ks-use-signature]'));
    await waitFor(() => {
      stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v3'));
      assert.equal(stored.templates[0].signature, '{"data":object}');
      assert.equal(Boolean(card2.querySelector('[data-ks-use-signature]')), false);
      assert.equal(Boolean(card2.querySelector('[data-ks-mismatch]')), false);
      assert.equal(
        card2.querySelector('[data-ks-template-tab="' + templateId + '"]').getAttribute('data-ks-template-matched'),
        'true',
      );
    });

    const third = remount({ data: { name: 'Cara' } }, { path: 'D:/tmp/third.json' });
    await screen.findByRole('tree');
    const card3 = await ksOpen(third.container);
    await waitFor(() => {
      assert.match(ksDetailText(card3), /Cara/);
      assert.equal(ksSelectedTemplate(card3), templateId, 'the reshaped template auto-matches the next document');
      assert.equal(
        card3.querySelector('[data-ks-template-tab="' + templateId + '"]').getAttribute('data-ks-template-matched'),
        'true',
      );
      assert.equal(Boolean(card3.querySelector('[data-ks-mismatch]')), false);
    });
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
    ksNewTemplate(card);
    await waitFor(() => assert.ok(card.querySelector('[data-ks-editor]')));
    fireEvent.click(card.querySelector('[data-ks-add]'));
    await waitFor(() => assert.equal(card.querySelectorAll('[data-ks-item]').length, 1));
    ksSetItem(card, 0, '关注', '$.user.name\n$.items[*].price\n$.user.name');
    await waitFor(() => {
      const rows = card.querySelectorAll('[data-ks-item]');
      assert.equal(rows.length, 1);
      assert.equal(rows[0].querySelector('[data-ks-label-input]').value, '关注');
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
    let stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v3'));
    assert.deepEqual(stored.templates[0].items[0].paths, ['$.user.name', '$.items[*].price', '$.user.name']);

    const textarea = () => card.querySelector('[data-ks-path-input]');
    assert.equal(textarea().tagName, 'TEXTAREA');
    fireEvent.change(textarea(), { target: { value: '$.user.name\n$.user[' } });
    await waitFor(() => {
      const rows = card.querySelectorAll('[data-ks-item]');
      assert.equal(rows.length, 1);
      assert.match(card.querySelector('[data-ks-detail] [data-ks-error]').textContent, /Invalid JSONPath/);
      assert.match(ksDetailText(card), /Ann/);
      assert.match(card.querySelector('[data-ks-count]').textContent, /^Multi · 1 matches$/);
    });

    fireEvent.change(textarea(), { target: { value: '   ' } });
    await waitFor(() => {
      assert.equal(card.querySelectorAll('[data-ks-item]').length, 1);
      assert.equal(card.querySelector('[data-ks-item] [data-ks-label-count]').textContent, '—');
      assert.equal(Boolean(card.querySelector('[data-ks-agg-path]')), false);
    });
    fireEvent.click(card.querySelector('[data-key-summary-configure]'));
    await waitFor(() => assert.ok(card.querySelector('[data-ks-empty]')));
    assert.equal(card.querySelectorAll('[data-ks-result]').length, 0);
    stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v3'));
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
    const stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v3'));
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
    const rows = Array.from(card.querySelectorAll('[data-ks-item]'));
    assert.equal(rows.length, 3);
    assert.match(rows[0].className, /-ks-editrow-selected\b/);
    assert.equal(card.querySelector('[data-ks-agg-path]').textContent, '$.data.businessDataDTO.expBillInsDto');
    assert.match(ksDetailText(card), /COMMON_REIM/);
    assert.match(ksDetailText(card), /"aplSeqId"\s*:\s*7/);
    assert.equal(card.querySelector('[data-ks-path-input]').value.split('\n').length, 2);
    const storedTemplate = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v3')).templates[0];
    assert.equal(ksSelectedTemplate(card), storedTemplate.id);
    assert.equal(
      card.querySelector('[data-ks-template-tab="' + storedTemplate.id + '"]').getAttribute('data-ks-template-matched'),
      'true',
    );
    const menu = ksOpenTemplateMenu(card);
    const importItem = menu.querySelector('[data-ks-import]');
    assert.equal(importItem.getAttribute('title'), null, 'the import item carries no hard-coded title');
    assert.match(importItem.textContent, /^(Import template…|导入模板…)$/);
    fireEvent.keyDown(document, { key: 'Escape' });
    assert.equal(Boolean(card.querySelector('[data-ks-template-menu-popup]')), false, 'Escape closes the menu');
  });
  ksSelectItem(card, 1);
  await waitFor(() => {
    assert.equal(
      card.querySelector('[data-ks-agg-path]').textContent,
      '$.data.values.TripReimburseExpense.value.expenseList[0].businessDataDTO.expBodyInsDto',
    );
    assert.match(ksDetailText(card), /住宿/);
    assert.match(ksDetailText(card), /"reimAmt"\s*:\s*3/);
  });
  ksSelectItem(card, 2);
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
  const stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v3'));
  assert.equal(stored.templates.length, 1);
  assert.equal(stored.templates[0].items.length, 3);
});

test('key info asks before overwriting a same-name import and saves a copy when cancelled', async () => {
  const restoreConfirm = ksStubConfirm(false, true);
  try {
    const { container } = mount({ user: { name: 'Ann' }, items: [{ price: 10 }] });
    await screen.findByRole('tree');
    const card = await ksOpen(container);
    const fileInput = card.querySelector('[data-ks-import-file]');
    assert.ok(fileInput);
    const read = () => JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v3'));
    const importTemplate = (body) => {
      fireEvent.change(fileInput, {
        target: {
          files: [new File([JSON.stringify(body)], 'orders.json', { type: 'application/json' })],
        },
      });
    };

    importTemplate({ name: 'Orders', items: [{ label: 'Name', path: '$.user.name' }] });
    await waitFor(() => assert.equal(read().templates.length, 1));
    const firstId = read().templates[0].id;
    assert.equal(restoreConfirm.calls.length, 0, 'a unique name imports without asking');

    importTemplate({ name: 'Orders', items: [{ label: 'Price', paths: ['$.items[0].price'] }] });
    await waitFor(() => {
      const stored = read();
      assert.equal(stored.templates.length, 2);
      assert.equal(stored.templates[0].name, 'Orders');
      assert.deepEqual(
        stored.templates[0].items.map((item) => item.label),
        ['Name'],
        'cancelling the prompt keeps the original template untouched',
      );
      assert.equal(stored.templates[1].name, 'Orders (2)');
      assert.deepEqual(
        stored.templates[1].items.map((item) => item.label),
        ['Price'],
      );
      assert.equal(ksSelectedTemplate(card), stored.templates[1].id);
      assert.equal(stored.files['D:/tmp/sample.json'].templateId, stored.templates[1].id);
      assert.match(card.querySelector('[data-ks-status]').textContent, /Imported template: Orders \(2\) \(1 items\)/);
    });
    assert.equal(restoreConfirm.calls.length, 1);
    assert.equal(
      restoreConfirm.calls[0],
      'A template named "Orders" already exists. OK overwrites it; Cancel saves it as "Orders (2)".',
    );

    importTemplate({ name: 'Orders', items: [{ label: 'Renamed', path: '$.user.name' }] });
    await waitFor(() => {
      const stored = read();
      assert.equal(stored.templates.length, 2, 'overwriting keeps one template per name');
      assert.equal(stored.templates[0].id, firstId, 'overwriting reuses the existing template id');
      assert.equal(stored.templates[0].name, 'Orders');
      assert.deepEqual(
        stored.templates[0].items.map((item) => item.label),
        ['Renamed'],
      );
      assert.equal(stored.templates[1].name, 'Orders (2)');
      assert.equal(ksSelectedTemplate(card), firstId);
      assert.equal(stored.files['D:/tmp/sample.json'].templateId, firstId);
    });
    assert.equal(restoreConfirm.calls.length, 2);
  } finally {
    restoreConfirm();
  }
});

test('key info folds repeated labels from an older stored template into one tab with all its paths', async () => {
  const signature = '{"items":array,"user":object}';
  window.localStorage.setItem(
    'json-tree-kit:key-summary:v3',
    JSON.stringify({
      version: 2,
      templates: [
        {
          id: 'legacy',
          name: '旧模板',
          signature,
          items: [
            { id: 'a', label: '重点', path: '$.user.name' },
            { id: 'b', label: '价格', path: '$.items[*].price' },
            { id: 'c', label: '重点', path: '$.items[0].price' },
          ],
        },
      ],
      files: {},
      recent: { [signature]: 'legacy' },
    }),
  );
  const { container } = mount({ user: { name: 'Ann' }, items: [{ price: 10 }] });
  await screen.findByRole('tree');
  const card = await ksOpen(container);
  const rows = await waitFor(() => {
    const elements = card.querySelectorAll('[data-ks-result]');
    assert.equal(elements.length, 2, 'repeated labels collapse into one tab');
    return elements;
  });
  assert.deepEqual(
    Array.from(rows).map((row) => row.querySelector('[data-ks-row-label]').textContent),
    ['重点', '价格'],
  );
  assert.equal(rows[0].getAttribute('data-ks-path'), '$.user.name\n$.items[0].price');
  assert.equal(rows[0].querySelector('[data-ks-label-count]').textContent, '2');
  await waitFor(() => {
    const detail = ksDetailText(card);
    assert.match(detail, /Ann/);
    assert.match(detail, /10/);
  });
});

test('key info shows arrays as a table by default and switches to JSON, field tables and text on demand', async () => {
  const restorePrompt = ksStubPrompt('Views');
  try {
    const { container } = mount({
      user: { name: 'Ann' },
      items: [{ price: 10, name: 'A' }, { price: 20 }],
      note: 'plain text',
    });
    await screen.findByRole('tree');
    const card = await ksOpen(container);
    ksNewTemplate(card);
    await waitFor(() => assert.ok(card.querySelector('[data-ks-editor]')));
    fireEvent.click(card.querySelector('[data-ks-add]'));
    await waitFor(() => assert.equal(card.querySelectorAll('[data-ks-item]').length, 1));
    ksSetItem(card, 0, 'Items', '$.items');
    await waitFor(() => {
      assert.equal(card.querySelectorAll('[data-ks-item]').length, 1);
      assert.equal(card.querySelector('[data-ks-detail]').getAttribute('data-ks-view'), 'table');
      const headers = Array.from(card.querySelectorAll('[data-ks-table] thead th')).map((el) => el.textContent);
      assert.deepEqual(headers, ['#', 'price', 'name']);
      assert.equal(card.querySelectorAll('[data-ks-table-row]').length, 2);
      const table = card.querySelector('[data-ks-table]');
      assert.match(table.textContent, /10/);
      assert.match(table.textContent, /A/);
      assert.match(table.textContent, /20/);
      assert.equal(
        Boolean(card.querySelector('[data-ks-detail] [data-ks-tree]')),
        false,
        'table replaces the JSON tree',
      );
      assert.ok(ksLocatePaths(card).includes('$.items[0].price'));
      assert.ok(ksLocatePaths(card).includes('$.items[0].name'));
      assert.ok(ksLocatePaths(card).includes('$.items[1].price'));
      const viewTabs = Array.from(card.querySelectorAll('[data-ks-view-tab]'));
      assert.deepEqual(
        viewTabs.map((tab) => tab.getAttribute('data-ks-view-tab')),
        ['table', 'json'],
      );
      assert.equal(viewTabs[0].getAttribute('aria-selected'), 'true');
      assert.equal(viewTabs[0].textContent, 'Table');
    });

    fireEvent.click(card.querySelector('[data-ks-table] [data-locate-path="$.items[1].price"]'));
    await waitFor(() => {
      const crumbs = Array.from(document.querySelectorAll('.json-tree-kit-crumb')).map((el) => el.textContent);
      assert.deepEqual(crumbs, ['$', 'items', '[1]', 'price']);
    });

    fireEvent.click(card.querySelector('[data-ks-view-tab="json"]'));
    await waitFor(() => {
      assert.equal(card.querySelector('[data-ks-detail]').getAttribute('data-ks-view'), 'json');
      assert.ok(card.querySelector('[data-ks-detail] [data-ks-tree]'));
      assert.equal(Boolean(card.querySelector('[data-ks-table]')), false);
      assert.match(ksDetailText(card), /"price"\s*:\s*10/);
    });

    fireEvent.click(card.querySelector('[data-ks-add]'));
    await waitFor(() => assert.equal(card.querySelectorAll('[data-ks-item]').length, 2));
    ksSetItem(card, 1, 'User', '$.user');
    ksSelectItem(card, 1);
    await waitFor(() => {
      const detail = card.querySelector('[data-ks-detail]');
      assert.equal(detail.getAttribute('data-ks-detail-label'), 'User');
      assert.equal(detail.getAttribute('data-ks-view'), 'json');
      assert.ok(card.querySelector('[data-ks-detail] [data-ks-tree]'));
      assert.deepEqual(
        Array.from(card.querySelectorAll('[data-ks-view-tab]')).map((tab) => tab.getAttribute('data-ks-view-tab')),
        ['json', 'table'],
      );
    });
    fireEvent.click(card.querySelector('[data-ks-view-tab="table"]'));
    await waitFor(() => {
      const headers = Array.from(card.querySelectorAll('[data-ks-table] thead th')).map((el) => el.textContent);
      assert.deepEqual(headers, ['Field', 'Value']);
      const cells = Array.from(card.querySelectorAll('[data-ks-table] tbody td')).map((el) => el.textContent);
      assert.deepEqual(cells, ['name', 'Ann']);
      assert.ok(ksLocatePaths(card).includes('$.user.name'));
    });

    fireEvent.click(card.querySelector('[data-ks-add]'));
    await waitFor(() => assert.equal(card.querySelectorAll('[data-ks-item]').length, 3));
    ksSetItem(card, 2, 'Note', '$.note');
    ksSelectItem(card, 2);
    await waitFor(() => {
      assert.equal(card.querySelector('[data-ks-detail]').getAttribute('data-ks-view'), 'json');
      assert.deepEqual(
        Array.from(card.querySelectorAll('[data-ks-view-tab]')).map((tab) => tab.getAttribute('data-ks-view-tab')),
        ['json', 'text'],
      );
    });
    fireEvent.click(card.querySelector('[data-ks-view-tab="text"]'));
    await waitFor(() => {
      assert.equal(card.querySelector('[data-ks-detail]').getAttribute('data-ks-view'), 'text');
      assert.equal(card.querySelector('[data-ks-detail] [data-ks-text] pre').textContent, 'plain text');
      assert.equal(Boolean(card.querySelector('[data-ks-detail] [data-ks-tree]')), false);
      assert.deepEqual(ksLocatePaths(card), ['$.note']);
    });

    ksSelectItem(card, 0);
    await waitFor(() => {
      assert.equal(card.querySelector('[data-ks-detail]').getAttribute('data-ks-detail-label'), 'Items');
      assert.equal(
        card.querySelector('[data-ks-detail]').getAttribute('data-ks-view'),
        'json',
        'each label remembers its chosen mode',
      );
    });
  } finally {
    restorePrompt();
  }
});

async function ksAddVarRow(card, kind) {
  const before = card.querySelectorAll('[data-ks-var-row]').length;
  fireEvent.click(card.querySelector('[data-ks-add-var="' + kind + '"]'));
  await waitFor(() => assert.equal(card.querySelectorAll('[data-ks-var-row]').length, before + 1));
  return card.querySelectorAll('[data-ks-var-row]')[before];
}

async function ksEditVar(card, index, name, value) {
  const row = card.querySelectorAll('[data-ks-var-row]')[index];
  if (name != null) {
    const input = row.querySelector('[data-ks-var-name]');
    fireEvent.change(input, { target: { value: name } });
    fireEvent.blur(input);
  }
  if (value != null) {
    fireEvent.change(card.querySelectorAll('[data-ks-var-row]')[index].querySelector('[data-ks-var-value]'), {
      target: { value },
    });
  }
  await waitFor(() => {
    const current = card.querySelectorAll('[data-ks-var-row]')[index];
    if (name != null) assert.equal(current.querySelector('[data-ks-var-name]').value, name);
    if (value != null) assert.equal(current.querySelector('[data-ks-var-value]').value, value);
  });
}

test('key info stages shared variables and applies them only after Save', async () => {
  const restorePrompt = ksStubPrompt('Vars');
  try {
    const { container } = mount({
      data: {
        businessDataDTO: { expBillInsDto: { eventType: 'COMMON_REIM', apiSeqId: 76353, other: 'ignored' } },
        expBillInsDto: { eventType: 'SECOND', apiSeqId: 42 },
      },
    });
    await screen.findByRole('tree');
    const card = await ksOpen(container);
    ksNewTemplate(card);
    await waitFor(() => assert.ok(card.querySelector('[data-ks-editor]')));
    fireEvent.click(card.querySelector('[data-ks-add]'));
    await waitFor(() => assert.equal(card.querySelectorAll('[data-ks-item]').length, 1));
    const labelInput = card.querySelector('[data-ks-item] [data-ks-label-input]');
    fireEvent.click(labelInput);
    fireEvent.change(labelInput, { target: { value: 'expBillInsDto' } });

    fireEvent.click(card.querySelector('[data-ks-vars-toggle]'));
    await waitFor(() => assert.ok(card.querySelector('[data-ks-vars-panel]')));
    assert.ok(card.querySelector('[data-ks-vars-empty]'));
    assert.equal(card.querySelector('[data-ks-vars-save]').disabled, true);
    assert.equal(card.querySelector('[data-ks-vars-cancel]').disabled, true);

    await ksAddVarRow(card, 'keys');
    await ksEditVar(card, 0, 'coreFields', 'eventType, apiSeqId');
    await ksAddVarRow(card, 'fragment');
    await ksEditVar(card, 1, 'biz', '$.data.businessDataDTO');
    await waitFor(() => {
      assert.ok(card.querySelector('[data-ks-vars-dirty]'));
      assert.equal(card.querySelector('[data-ks-vars-save]').disabled, false);
      assert.equal(
        card.querySelectorAll('[data-ks-insert-var]').length,
        0,
        'unsaved variables are not offered as saved-variable chips',
      );
    });
    let stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v3'));
    assert.deepEqual(stored.templates[0].vars, [], 'adding and editing variables stays in the draft until Save');

    const textarea = () => card.querySelector('[data-ks-path-input]');
    fireEvent.change(textarea(), {
      target: { value: '${biz}.expBillInsDto[${coreFields}]\n$.data.expBillInsDto[${coreFields}]' },
    });
    await waitFor(() => {
      assert.equal(card.querySelectorAll('[data-ks-expanded-error]').length, 2);
      assert.match(ksDetailText(card), /unknown variable "biz"/);
      assert.equal(Boolean(card.querySelector('[data-ks-agg-path]')), false);
      assert.equal(card.querySelector('[data-ks-item] [data-ks-label-count]').textContent, '!');
    });
    stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v3'));
    assert.deepEqual(stored.templates[0].items[0].paths, [
      '${biz}.expBillInsDto[${coreFields}]',
      '$.data.expBillInsDto[${coreFields}]',
    ]);
    assert.deepEqual(stored.templates[0].vars, [], 'path edits alone do not install draft variables');

    fireEvent.click(card.querySelector('[data-ks-vars-save]'));
    await waitFor(() => {
      assert.deepEqual(
        Array.from(card.querySelectorAll('[data-ks-expanded-line]')).map((el) => el.textContent),
        [
          '$.data.businessDataDTO.expBillInsDto["eventType","apiSeqId"]',
          '$.data.expBillInsDto["eventType","apiSeqId"]',
        ],
      );
      const detail = ksDetailText(card);
      assert.match(detail, /COMMON_REIM/);
      assert.match(detail, /76353/);
      assert.match(detail, /SECOND/);
      assert.match(detail, /42/);
      assert.doesNotMatch(detail, /ignored/);
      assert.match(card.querySelector('[data-ks-count]').textContent, /^Vars · 4 matches$/);
      assert.equal(Boolean(card.querySelector('[data-ks-vars-dirty]')), false);
      assert.match(card.querySelector('[data-ks-status]').textContent, /Variables saved/);
      assert.deepEqual(
        Array.from(card.querySelectorAll('[data-ks-insert-var]')).map((node) =>
          node.getAttribute('data-ks-insert-var'),
        ),
        ['coreFields', 'biz'],
      );
    });
    stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v3'));
    assert.deepEqual(stored.templates[0].vars, [
      { name: 'coreFields', kind: 'keys', value: ['eventType', 'apiSeqId'] },
      { name: 'biz', kind: 'fragment', value: '$.data.businessDataDTO' },
    ]);
    assert.deepEqual(stored.templates[0].items[0].paths, [
      '${biz}.expBillInsDto[${coreFields}]',
      '$.data.expBillInsDto[${coreFields}]',
    ]);

    /* Editing a saved field set is also staged: evaluation and storage keep
       the old value until Save. */
    fireEvent.change(card.querySelectorAll('[data-ks-var-row]')[0].querySelector('[data-ks-var-value]'), {
      target: { value: 'eventType' },
    });
    await waitFor(() => {
      assert.ok(card.querySelector('[data-ks-vars-dirty]'));
      assert.match(card.querySelector('[data-ks-count]').textContent, /^Vars · 4 matches$/);
      assert.deepEqual(
        Array.from(card.querySelectorAll('[data-ks-expanded-line]')).map((el) => el.textContent),
        [
          '$.data.businessDataDTO.expBillInsDto["eventType","apiSeqId"]',
          '$.data.expBillInsDto["eventType","apiSeqId"]',
        ],
      );
    });
    stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v3'));
    assert.deepEqual(stored.templates[0].vars[0].value, ['eventType', 'apiSeqId']);
    fireEvent.click(card.querySelector('[data-ks-vars-save]'));
    await waitFor(() => {
      assert.deepEqual(
        Array.from(card.querySelectorAll('[data-ks-expanded-line]')).map((el) => el.textContent),
        ['$.data.businessDataDTO.expBillInsDto["eventType"]', '$.data.expBillInsDto["eventType"]'],
      );
      const detail = ksDetailText(card);
      assert.match(detail, /COMMON_REIM/);
      assert.match(detail, /SECOND/);
      assert.doesNotMatch(detail, /76353/);
      assert.match(card.querySelector('[data-ks-count]').textContent, /^Vars · 2 matches$/);
    });
    stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v3'));
    assert.deepEqual(stored.templates[0].vars[0], { name: 'coreFields', kind: 'keys', value: ['eventType'] });

    /* Renaming is staged and can be discarded with Cancel. */
    const nameInput = card.querySelectorAll('[data-ks-var-row]')[0].querySelector('[data-ks-var-name]');
    fireEvent.change(nameInput, { target: { value: 'columns' } });
    fireEvent.blur(nameInput);
    await waitFor(() => {
      assert.equal(card.querySelectorAll('[data-ks-var-row]')[0].querySelector('[data-ks-var-name]').value, 'columns');
      assert.equal(
        textarea().value,
        '${biz}.expBillInsDto[${coreFields}]\n$.data.expBillInsDto[${coreFields}]',
        'an unsaved rename leaves the saved paths untouched',
      );
      assert.equal(Boolean(card.querySelector('[data-ks-insert-var="columns"]')), false);
      assert.ok(card.querySelector('[data-ks-vars-dirty]'));
    });
    fireEvent.click(card.querySelector('[data-ks-vars-cancel]'));
    await waitFor(() => {
      assert.equal(
        card.querySelectorAll('[data-ks-var-row]')[0].querySelector('[data-ks-var-name]').value,
        'coreFields',
      );
      assert.equal(
        card.querySelectorAll('[data-ks-var-row]')[0].querySelector('[data-ks-var-value]').value,
        'eventType',
      );
      assert.equal(Boolean(card.querySelector('[data-ks-vars-dirty]')), false);
      assert.equal(card.querySelector('[data-ks-vars-save]').disabled, true);
    });
    stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v3'));
    assert.equal(stored.templates[0].vars[0].name, 'coreFields');

    /* Rename again and Save: every path reference is rewritten at Save and
       the variable chips follow the saved names. */
    const renameInput = card.querySelectorAll('[data-ks-var-row]')[0].querySelector('[data-ks-var-name]');
    fireEvent.change(renameInput, { target: { value: 'columns' } });
    fireEvent.blur(renameInput);
    await waitFor(() => assert.ok(card.querySelector('[data-ks-vars-dirty]')));
    assert.equal(textarea().value.includes('${coreFields}'), true);
    fireEvent.click(card.querySelector('[data-ks-vars-save]'));
    await waitFor(() => {
      assert.equal(textarea().value, '${biz}.expBillInsDto[${columns}]\n$.data.expBillInsDto[${columns}]');
      assert.equal(card.querySelector('[data-ks-insert-var="columns"]').textContent, '${columns}');
      assert.equal(Boolean(card.querySelector('[data-ks-insert-var="coreFields"]')), false);
      assert.deepEqual(
        Array.from(card.querySelectorAll('[data-ks-var-usage]')).map((el) => el.textContent),
        ['2 paths', '1 paths'],
      );
      assert.match(card.querySelector('[data-ks-count]').textContent, /^Vars · 2 matches$/);
    });
    stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v3'));
    assert.equal(stored.templates[0].vars[0].name, 'columns');
    assert.deepEqual(stored.templates[0].items[0].paths, [
      '${biz}.expBillInsDto[${columns}]',
      '$.data.expBillInsDto[${columns}]',
    ]);

    /* Variable chips insert saved variables into the selected label's paths. */
    fireEvent.click(card.querySelector('[data-ks-add]'));
    await waitFor(() => assert.equal(card.querySelectorAll('[data-ks-item]').length, 2));
    assert.equal(textarea().value, '');
    fireEvent.click(card.querySelector('[data-ks-insert-var="columns"]'));
    await waitFor(() => assert.equal(textarea().value, '${columns}'));

    /* Deleting a variable only edits the draft: no extra confirmation dialog,
       and nothing is saved until Save. */
    const restoreConfirm = ksStubConfirm(false);
    try {
      fireEvent.click(card.querySelectorAll('[data-ks-var-row]')[1].querySelector('[data-ks-remove-var]'));
      await waitFor(() => {
        assert.equal(card.querySelectorAll('[data-ks-var-row]').length, 1);
        assert.ok(card.querySelector('[data-ks-vars-dirty]'));
      });
      assert.equal(restoreConfirm.calls.length, 0, 'deleting a draft variable must not ask for confirmation');
      stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v3'));
      assert.equal(stored.templates[0].vars.length, 2, 'removal is not saved until Save');
      assert.ok(stored.templates[0].items[0].paths[0].includes('${biz}'));
      fireEvent.click(card.querySelector('[data-ks-vars-save]'));
      await waitFor(() => {
        stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v3'));
        assert.deepEqual(stored.templates[0].vars, [{ name: 'columns', kind: 'keys', value: ['eventType'] }]);
        /* The first label's first line now has an unknown variable, its
           second line still matches; the selected second label compiles
           "${columns}" to a bare quoted key list, which is not a full path. */
        assert.equal(
          card.querySelectorAll('[data-ks-item]')[0].querySelector('[data-ks-label-count]').textContent,
          '1',
        );
        assert.match(ksDetailText(card), /Invalid JSONPath/);
      });
    } finally {
      restoreConfirm();
    }
  } finally {
    restorePrompt();
  }
});

test('key info keeps draft rows bound to their own variable after a staged deletion', async () => {
  const restorePrompt = ksStubPrompt('Shift');
  try {
    const { container } = mount({ data: { a: 1, b: 2, c: 3 } });
    await screen.findByRole('tree');
    const card = await ksOpen(container);
    ksNewTemplate(card);
    await waitFor(() => assert.ok(card.querySelector('[data-ks-editor]')));
    fireEvent.click(card.querySelector('[data-ks-vars-toggle]'));
    await waitFor(() => assert.ok(card.querySelector('[data-ks-vars-panel]')));
    await ksAddVarRow(card, 'keys');
    await ksEditVar(card, 0, 'first', 'a, b');
    await ksAddVarRow(card, 'keys');
    await ksEditVar(card, 1, 'second', 'b, c');
    await ksAddVarRow(card, 'keys');
    await ksEditVar(card, 2, 'third', 'c');

    /* Delete the first draft row: the remaining rows must show "second" and
       "third" with their own values, not the removed row's drafts. */
    fireEvent.click(card.querySelectorAll('[data-ks-var-row]')[0].querySelector('[data-ks-remove-var]'));
    await waitFor(() => {
      const rows = card.querySelectorAll('[data-ks-var-row]');
      assert.deepEqual(
        Array.from(rows).map((row) => row.querySelector('[data-ks-var-name]').value),
        ['second', 'third'],
      );
      assert.deepEqual(
        Array.from(rows).map((row) => row.querySelector('[data-ks-var-value]').value),
        ['b, c', 'c'],
      );
    });
    let stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v3'));
    assert.deepEqual(stored.templates[0].vars, [], 'draft deletion alone does not save');

    /* Editing the row showing "second" changes second; deleting the "third"
       row then saving keeps only the edited "second". */
    fireEvent.change(card.querySelectorAll('[data-ks-var-row]')[0].querySelector('[data-ks-var-value]'), {
      target: { value: 'a' },
    });
    await waitFor(() =>
      assert.equal(card.querySelectorAll('[data-ks-var-row]')[0].querySelector('[data-ks-var-value]').value, 'a'),
    );
    fireEvent.click(card.querySelectorAll('[data-ks-var-row]')[1].querySelector('[data-ks-remove-var]'));
    await waitFor(() => assert.equal(card.querySelectorAll('[data-ks-var-row]').length, 1));
    fireEvent.click(card.querySelector('[data-ks-vars-save]'));
    await waitFor(() => {
      stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v3'));
      assert.deepEqual(stored.templates[0].vars, [{ name: 'second', kind: 'keys', value: ['a'] }]);
      assert.equal(card.querySelector('[data-ks-var-row] [data-ks-var-name]').value, 'second');
      assert.equal(card.querySelector('[data-ks-var-row] [data-ks-var-value]').value, 'a');
    });
  } finally {
    restorePrompt();
  }
});

test('key info stages repeated-field extraction until Save', async () => {
  const signature = '{"data":object}';
  window.localStorage.setItem(
    'json-tree-kit:key-summary:v3',
    JSON.stringify({
      version: 3,
      templates: [
        {
          id: 't1',
          name: 'Zipkin',
          signature,
          vars: [],
          items: [
            {
              id: 'i1',
              label: 'expBillInsDto',
              paths: [
                '$.data.businessDataDTO.expBillInsDto["eventType","apiSeqId"]',
                '$.data.expBillInsDto["eventType","apiSeqId"]',
              ],
            },
          ],
        },
      ],
      files: {},
      recent: { [signature]: 't1' },
    }),
  );
  const { container } = mount({
    data: {
      businessDataDTO: { expBillInsDto: { eventType: 'COMMON_REIM', apiSeqId: 76353 } },
      expBillInsDto: { eventType: 'SECOND', apiSeqId: 42 },
    },
  });
  await screen.findByRole('tree');
  const card = await ksOpen(container);
  await waitFor(() => assert.match(ksDetailText(card), /COMMON_REIM/));
  fireEvent.click(card.querySelector('[data-key-summary-configure]'));
  await waitFor(() => assert.ok(card.querySelector('[data-ks-editor]')));
  fireEvent.click(card.querySelector('[data-ks-vars-toggle]'));
  await waitFor(() => assert.ok(card.querySelector('[data-ks-vars-panel]')));
  assert.ok(card.querySelector('[data-ks-vars-empty]'));

  fireEvent.click(card.querySelector('[data-ks-extract-vars]'));
  await waitFor(() => {
    const rows = card.querySelectorAll('[data-ks-var-row]');
    assert.equal(rows.length, 1);
    assert.equal(rows[0].querySelector('[data-ks-var-name]').value, 'fields');
    assert.equal(rows[0].querySelector('[data-ks-var-value]').value, 'eventType, apiSeqId');
    assert.equal(rows[0].querySelector('[data-ks-var-usage]').textContent, '2 paths');
    assert.match(card.querySelector('[data-ks-status]').textContent, /Staged 1 shared field set/);
    assert.ok(card.querySelector('[data-ks-vars-dirty]'));
    assert.equal(card.querySelectorAll('[data-ks-expanded-line]').length, 0);
  });
  assert.equal(
    card.querySelector('[data-ks-path-input]').value,
    '$.data.businessDataDTO.expBillInsDto["eventType","apiSeqId"]\n$.data.expBillInsDto["eventType","apiSeqId"]',
    'the unsaved extraction does not rewrite the paths yet',
  );
  let stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v3'));
  assert.deepEqual(stored.templates[0].vars, []);
  assert.deepEqual(stored.templates[0].items[0].paths, [
    '$.data.businessDataDTO.expBillInsDto["eventType","apiSeqId"]',
    '$.data.expBillInsDto["eventType","apiSeqId"]',
  ]);

  /* A second click before Save must not stage a duplicate extraction. */
  fireEvent.click(card.querySelector('[data-ks-extract-vars]'));
  await waitFor(() =>
    assert.match(card.querySelector('[data-ks-status]').textContent, /No repeated quoted field lists/),
  );
  assert.equal(card.querySelectorAll('[data-ks-var-row]').length, 1);

  fireEvent.click(card.querySelector('[data-ks-vars-save]'));
  await waitFor(() => {
    assert.equal(
      card.querySelector('[data-ks-path-input]').value,
      '$.data.businessDataDTO.expBillInsDto[${fields}]\n$.data.expBillInsDto[${fields}]',
    );
    assert.deepEqual(
      Array.from(card.querySelectorAll('[data-ks-expanded-line]')).map((el) => el.textContent),
      ['$.data.businessDataDTO.expBillInsDto["eventType","apiSeqId"]', '$.data.expBillInsDto["eventType","apiSeqId"]'],
    );
    assert.match(card.querySelector('[data-ks-count]').textContent, /^Zipkin · 4 matches$/);
    assert.equal(Boolean(card.querySelector('[data-ks-vars-dirty]')), false);
    assert.match(card.querySelector('[data-ks-status]').textContent, /Variables saved/);
    assert.equal(card.querySelector('[data-ks-insert-var="fields"]').textContent, '${fields}');
  });
  stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v3'));
  assert.deepEqual(stored.templates[0].vars, [{ name: 'fields', kind: 'keys', value: ['eventType', 'apiSeqId'] }]);
  assert.deepEqual(stored.templates[0].items[0].paths, [
    '$.data.businessDataDTO.expBillInsDto[${fields}]',
    '$.data.expBillInsDto[${fields}]',
  ]);

  fireEvent.click(card.querySelector('[data-ks-extract-vars]'));
  await waitFor(() =>
    assert.match(card.querySelector('[data-ks-status]').textContent, /No repeated quoted field lists/),
  );
  assert.equal(card.querySelectorAll('[data-ks-var-row]').length, 1);
});

test('key info asks before discarding unsaved variable drafts', async () => {
  const restorePrompt = ksStubPrompt('Guard');
  try {
    const { container } = mount({ data: { a: 1, b: 2 } });
    await screen.findByRole('tree');
    const card = await ksOpen(container);
    ksNewTemplate(card);
    await waitFor(() => assert.ok(card.querySelector('[data-ks-editor]')));
    fireEvent.click(card.querySelector('[data-ks-vars-toggle]'));
    await waitFor(() => assert.ok(card.querySelector('[data-ks-vars-panel]')));
    await ksAddVarRow(card, 'keys');
    await ksEditVar(card, 0, 'kept', 'a, b');

    const restoreConfirm = ksStubConfirm(false, false, true);
    try {
      /* Closing the variables panel: declining keeps the panel and its draft. */
      fireEvent.click(card.querySelector('[data-ks-vars-toggle]'));
      await waitFor(() => assert.equal(restoreConfirm.calls.length, 1));
      assert.ok(card.querySelector('[data-ks-vars-panel]'));
      assert.equal(card.querySelectorAll('[data-ks-var-row]').length, 1);

      /* Clicking Done with unsaved changes also asks; declining keeps settings open. */
      fireEvent.click(card.querySelector('[data-key-summary-configure]'));
      await waitFor(() => assert.equal(restoreConfirm.calls.length, 2));
      assert.ok(card.querySelector('[data-ks-editor]'));

      /* Confirming discards: the panel closes and reopening starts from the saved (empty) variables. */
      fireEvent.click(card.querySelector('[data-ks-vars-toggle]'));
      await waitFor(() => assert.equal(Boolean(card.querySelector('[data-ks-vars-panel]')), false));
      assert.equal(restoreConfirm.calls.length, 3);
      restoreConfirm();
      fireEvent.click(card.querySelector('[data-ks-vars-toggle]'));
      await waitFor(() => assert.ok(card.querySelector('[data-ks-vars-panel]')));
      assert.equal(card.querySelectorAll('[data-ks-var-row]').length, 0);
      assert.ok(card.querySelector('[data-ks-vars-empty]'));
      const stored = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v3'));
      assert.deepEqual(stored.templates[0].vars, []);
    } finally {
      restoreConfirm();
    }
  } finally {
    restorePrompt();
  }
});

test('key info migrates a legacy v2 stored config to v3 when variables are saved', async () => {
  const signature = '{"name":string}';
  window.localStorage.setItem(
    'json-tree-kit:key-summary:v2',
    JSON.stringify({
      version: 2,
      templates: [
        {
          id: 'legacy',
          name: '旧配置',
          signature,
          items: [{ id: 'i1', label: '姓名', path: '$.name' }],
        },
      ],
      files: {},
      recent: { [signature]: 'legacy' },
    }),
  );
  const { container } = mount({ name: 'Ann' });
  await screen.findByRole('tree');
  const card = await ksOpen(container);
  await waitFor(() => {
    assert.equal(card.querySelectorAll('[data-ks-result]').length, 1);
    assert.match(ksDetailText(card), /Ann/);
  });
  assert.equal(
    window.localStorage.getItem('json-tree-kit:key-summary:v3'),
    null,
    'loading alone does not rewrite storage',
  );

  fireEvent.click(card.querySelector('[data-key-summary-configure]'));
  await waitFor(() => assert.ok(card.querySelector('[data-ks-editor]')));
  fireEvent.click(card.querySelector('[data-ks-vars-toggle]'));
  await waitFor(() => assert.ok(card.querySelector('[data-ks-vars-panel]')));
  await ksAddVarRow(card, 'keys');
  assert.equal(
    window.localStorage.getItem('json-tree-kit:key-summary:v3'),
    null,
    'an unsaved variable draft still does not rewrite storage',
  );
  fireEvent.click(card.querySelector('[data-ks-vars-save]'));
  await waitFor(() => {
    const raw = window.localStorage.getItem('json-tree-kit:key-summary:v3');
    assert.ok(raw, 'saving the draft writes the v3 store');
    const stored = JSON.parse(raw);
    assert.equal(stored.version, 3);
    assert.equal(stored.templates[0].name, '旧配置');
    assert.deepEqual(stored.templates[0].items, [{ id: 'i1', label: '姓名', paths: ['$.name'] }]);
    assert.deepEqual(stored.templates[0].vars, [{ name: 'fields', kind: 'keys', value: [] }]);
  });
  const legacy = JSON.parse(window.localStorage.getItem('json-tree-kit:key-summary:v2'));
  assert.equal(legacy.version, 2, 'the legacy copy stays untouched as a fallback');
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
