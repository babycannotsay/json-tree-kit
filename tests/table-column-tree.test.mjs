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

function mount(content) {
  const viewer = createViewer(createJsonTree);
  disposeViewer = viewer.dispose;
  const View = viewer.SidebarJsonViewer;
  return render(
    React.createElement(View, {
      content: JSON.stringify(content),
      path: 'D:/tmp/table-column-tree.json',
      scope: { sessionId: 'ui-table-column-tree' },
      mtimeMs: 1,
      onReload: () => {},
    }),
  );
}

function tearDown() {
  cleanup();
  if (disposeViewer) disposeViewer();
  disposeViewer = null;
  document.body.innerHTML = '';
}

async function openTable(container) {
  const tree = await screen.findByRole('tree');
  fireEvent.click(within(tree).getByRole('button', { name: 'Table' }));
  await waitFor(() => assert.ok(container.querySelector('.json-tree-kit-table-panel')));
  await waitFor(() => assert.ok(container.querySelector('.json-tree-kit-table [data-col-filter-toggle]')));
  return container.querySelector('.json-tree-kit-table');
}

function labels(table) {
  return Array.from(table.querySelectorAll('thead th .json-tree-kit-th-label')).map((node) => node.textContent);
}

function headerFor(table, label) {
  return Array.from(table.querySelectorAll('thead th')).find(
    (th) => th.querySelector('.json-tree-kit-th-label')?.textContent === label,
  );
}

function captureClipboard() {
  const descriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
  const writes = [];
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: {
      writeText: (text) => {
        writes.push(text);
        return Promise.resolve();
      },
    },
  });
  return {
    writes,
    restore() {
      if (descriptor) Object.defineProperty(navigator, 'clipboard', descriptor);
      else delete navigator.clipboard;
    },
  };
}

const nestedData = {
  items: [
    {
      id: 1,
      profile: { name: 'Ada', address: { city: 'Paris', zip: '75001' } },
      mixed: { tag: 'm', nested: { k: 1 } },
    },
    {
      id: 2,
      profile: { name: 'Bob', address: { city: 'Rome', zip: '00100' } },
      mixed: 'plain',
    },
  ],
};

test('object columns collapse by default, expand in place, and mixed columns stay visible', async () => {
  const { container } = mount(nestedData);
  const table = await openTable(container);
  const profileId = headerFor(table, 'profile').getAttribute('data-col-id');
  assert.deepEqual(labels(table), ['id', 'profile', 'mixed']);
  assert.equal(headerFor(table, 'profile').querySelector('[data-col-expand]').getAttribute('aria-expanded'), 'false');

  fireEvent.click(headerFor(table, 'profile').querySelector('.json-tree-kit-th-btn'));
  await waitFor(() => assert.deepEqual(labels(table), ['id', 'profile.name', 'profile.address', 'mixed']));
  assert.ok(table.textContent.includes('Ada'));
  assert.equal(Boolean(headerFor(table, 'profile')), false, 'pure object parent is replaced');
  assert.equal(
    headerFor(table, 'profile.address').querySelector('[data-col-expand]').getAttribute('aria-expanded'),
    'false',
  );

  fireEvent.click(headerFor(table, 'profile.address').querySelector('[data-col-expand]'));
  await waitFor(() =>
    assert.deepEqual(labels(table), ['id', 'profile.name', 'profile.address.city', 'profile.address.zip', 'mixed']),
  );
  assert.ok(table.textContent.includes('Paris'));
  assert.equal(Boolean(headerFor(table, 'profile.address')), false, 'expanded pure object parent is replaced');

  fireEvent.click(headerFor(table, 'mixed').querySelector('.json-tree-kit-th-btn'));
  await waitFor(() =>
    assert.deepEqual(labels(table), [
      'id',
      'profile.name',
      'profile.address.city',
      'profile.address.zip',
      'mixed',
      'mixed.tag',
      'mixed.nested',
    ]),
  );
  assert.ok(table.textContent.includes('m'), 'scalar values of a mixed column remain visible');

  const expandedBar = container.querySelector('[data-table-expanded="true"]');
  assert.ok(expandedBar, 'expanded branches expose a way to collapse them after the parent header is replaced');
  const collapseProfile = Array.from(expandedBar.querySelectorAll('[data-collapse-column]')).find(
    (button) => button.getAttribute('data-collapse-column') === profileId,
  );
  assert.ok(collapseProfile);
  fireEvent.click(collapseProfile);
  await waitFor(() => assert.deepEqual(labels(table), ['id', 'profile', 'mixed', 'mixed.tag', 'mixed.nested']));
});

test('column manager hides/shows columns, restores ancestors, and both copy buttons copy full names', async () => {
  const clipboard = captureClipboard();
  try {
    const { container } = mount(nestedData);
    const table = await openTable(container);
    fireEvent.click(headerFor(table, 'profile').querySelector('[data-col-copy]'));
    await waitFor(() => assert.equal(clipboard.writes[0], 'profile'));
    await waitFor(() =>
      assert.ok(headerFor(table, 'profile').querySelector('[data-col-copy]').textContent.includes('✓')),
    );

    fireEvent.click(container.querySelector('[data-table-column-manager="true"]'));
    const manager = await waitFor(() => {
      const node = container.querySelector('[data-table-column-manager-popover="true"]');
      assert.ok(node);
      return node;
    });
    const managerLabels = () =>
      Array.from(manager.querySelectorAll('[data-col-manager-label]')).map((node) => node.textContent);
    const managerItem = (label) =>
      manager.querySelector('[data-col-manager-label="' + label + '"]').closest('[data-col-manager-id]');
    const managerCheckbox = (label) => managerItem(label).querySelector('input[type="checkbox"]');
    const managerToggle = (label) => managerItem(label).querySelector('[data-col-manager-toggle]');

    assert.deepEqual(managerLabels(), ['id', 'profile', 'mixed'], 'manager starts folded to root columns');
    const managerSearch = manager.querySelector('[data-table-column-search]');
    fireEvent.change(managerSearch, { target: { value: 'city' } });
    await waitFor(() => assert.deepEqual(managerLabels(), ['profile', 'profile.address', 'profile.address.city']));
    fireEvent.change(managerSearch, { target: { value: '' } });
    await waitFor(() => assert.deepEqual(managerLabels(), ['id', 'profile', 'mixed']));

    fireEvent.click(managerToggle('profile'));
    await waitFor(() =>
      assert.deepEqual(managerLabels(), ['id', 'profile', 'profile.name', 'profile.address', 'mixed']),
    );
    fireEvent.click(managerToggle('profile.address'));
    await waitFor(() =>
      assert.deepEqual(managerLabels(), [
        'id',
        'profile',
        'profile.name',
        'profile.address',
        'profile.address.city',
        'profile.address.zip',
        'mixed',
      ]),
    );
    assert.deepEqual(labels(table), ['id', 'profile.name', 'profile.address.city', 'profile.address.zip', 'mixed']);

    const cityCheckbox = managerCheckbox('profile.address.city');
    assert.equal(cityCheckbox.checked, true);
    fireEvent.click(managerItem('profile.address.city').querySelector('[data-col-manager-copy]'));
    await waitFor(() => assert.equal(clipboard.writes[1], 'profile.address.city'));

    fireEvent.click(cityCheckbox);
    await waitFor(() => assert.deepEqual(labels(table), ['id', 'profile.name', 'profile.address.zip', 'mixed']));
    fireEvent.click(managerCheckbox('profile.address.city'));
    await waitFor(() =>
      assert.deepEqual(labels(table), ['id', 'profile.name', 'profile.address.city', 'profile.address.zip', 'mixed']),
    );

    fireEvent.click(managerCheckbox('profile'));
    await waitFor(() => assert.deepEqual(labels(table), ['id', 'mixed']));
    assert.equal(managerCheckbox('profile.address.zip').checked, false);

    fireEvent.click(managerCheckbox('profile.address.zip'));
    await waitFor(() =>
      assert.deepEqual(labels(table), ['id', 'profile.name', 'profile.address.city', 'profile.address.zip', 'mixed']),
    );
    assert.equal(managerCheckbox('profile').checked, true);

    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() =>
      assert.equal(Boolean(container.querySelector('[data-table-column-manager-popover="true"]')), false),
    );
  } finally {
    clipboard.restore();
  }
});

test('hidden columns and expanded branches persist only while remembered', async () => {
  const storeKey = 'json-tree-kit:table-view:layouts:v1';
  const first = mount(nestedData);
  let table = await openTable(first.container);
  const idColumnId = headerFor(table, 'id').getAttribute('data-col-id');
  const profileColumnId = headerFor(table, 'profile').getAttribute('data-col-id');
  fireEvent.click(first.container.querySelector('[data-table-column-manager="true"]'));
  await waitFor(() => assert.ok(first.container.querySelector('[data-col-manager-label="id"]')));
  fireEvent.click(
    first.container
      .querySelector('[data-col-manager-label="id"]')
      .closest('[data-col-manager-id]')
      .querySelector('input'),
  );
  await waitFor(() => assert.deepEqual(labels(table), ['profile', 'mixed']));
  fireEvent.click(headerFor(table, 'profile').querySelector('[data-col-expand]'));
  await waitFor(() => assert.deepEqual(labels(table), ['profile.name', 'profile.address', 'mixed']));
  assert.equal(window.localStorage.getItem(storeKey), null);

  const remember = first.container.querySelector('[data-table-persist-layout="true"]');
  fireEvent.click(remember);
  await waitFor(() => assert.equal(remember.checked, true));
  const saved = JSON.parse(window.localStorage.getItem(storeKey));
  const layout = Object.values(saved.tables)[0];
  assert.deepEqual(layout.hidden, [idColumnId]);
  assert.deepEqual(layout.expanded, [profileColumnId]);

  tearDown();
  const second = mount(nestedData);
  table = await openTable(second.container);
  assert.deepEqual(labels(table), ['profile.name', 'profile.address', 'mixed']);
  assert.equal(second.container.querySelector('[data-table-persist-layout="true"]').checked, true);
  const restored = second.container.querySelector('[data-table-column-manager="true"]');
  assert.match(restored.textContent, /\(3\/10\)/);
  fireEvent.click(second.container.querySelector('[data-table-persist-layout="true"]'));
  await waitFor(() => assert.equal(window.localStorage.getItem(storeKey), null));
});

test('column manager select all and invert keep the column tree consistent, including while searching', async () => {
  const { container } = mount(nestedData);
  const table = await openTable(container);
  fireEvent.click(container.querySelector('[data-table-column-manager="true"]'));
  const manager = await waitFor(() => {
    const node = container.querySelector('[data-table-column-manager-popover="true"]');
    assert.ok(node);
    return node;
  });
  const managerLabels = () =>
    Array.from(manager.querySelectorAll('[data-col-manager-label]')).map((node) => node.textContent);
  const managerItem = (label) =>
    manager.querySelector('[data-col-manager-label="' + label + '"]').closest('[data-col-manager-id]');
  const managerCheckbox = (label) => managerItem(label).querySelector('input[type="checkbox"]');
  const managerToggle = (label) => managerItem(label).querySelector('[data-col-manager-toggle]');
  const selectAll = () => manager.querySelector('[data-table-column-select-all]');
  const invert = () => manager.querySelector('[data-table-column-invert]');
  const search = (value) =>
    fireEvent.change(manager.querySelector('[data-table-column-search]'), { target: { value } });

  assert.equal(selectAll().disabled, true, 'select all is disabled while every listed column is shown');
  assert.equal(invert().disabled, false);

  fireEvent.click(invert());
  await waitFor(() => assert.deepEqual(labels(table), []));
  assert.equal(managerCheckbox('id').checked, false);
  assert.equal(selectAll().disabled, false);
  fireEvent.click(selectAll());
  await waitFor(() => assert.deepEqual(labels(table), ['id', 'profile', 'mixed']));
  assert.equal(managerCheckbox('id').checked, true);
  assert.equal(selectAll().disabled, true);

  fireEvent.click(managerToggle('profile'));
  await waitFor(() => assert.deepEqual(managerLabels(), ['id', 'profile', 'profile.name', 'profile.address', 'mixed']));
  fireEvent.click(managerCheckbox('profile.address'));
  await waitFor(() => assert.deepEqual(labels(table), ['id', 'profile.name', 'mixed']));
  assert.equal(managerCheckbox('profile.address').checked, false);

  fireEvent.click(invert());
  await waitFor(() => assert.deepEqual(labels(table), ['profile.address']));
  assert.equal(managerCheckbox('profile').checked, true, 'the parent stays on for the child it had to reveal');
  assert.equal(managerCheckbox('profile.name').checked, false);
  assert.equal(managerCheckbox('profile.address').checked, true);

  fireEvent.click(selectAll());
  await waitFor(() => assert.deepEqual(labels(table), ['id', 'profile.name', 'profile.address', 'mixed']));
  assert.equal(managerCheckbox('profile').checked, true);
  assert.equal(managerCheckbox('profile.name').checked, true);
  assert.equal(selectAll().disabled, true);

  search('name');
  await waitFor(() => assert.deepEqual(managerLabels(), ['profile', 'profile.name']));
  assert.equal(selectAll().disabled, true);
  fireEvent.click(invert());
  await waitFor(() => assert.deepEqual(labels(table), ['id', 'profile.address', 'mixed']));
  assert.equal(managerCheckbox('profile').checked, true, 'searching keeps ancestor context out of the inversion');
  assert.equal(managerCheckbox('profile.name').checked, false);
  assert.equal(selectAll().disabled, false);
  fireEvent.click(selectAll());
  await waitFor(() => assert.deepEqual(labels(table), ['id', 'profile.name', 'profile.address', 'mixed']));
  assert.equal(managerCheckbox('profile.name').checked, true);
  assert.equal(selectAll().disabled, true);

  search('city');
  await waitFor(() => assert.deepEqual(managerLabels(), ['profile', 'profile.address', 'profile.address.city']));
  assert.equal(managerCheckbox('profile.address.city').checked, false);
  fireEvent.click(selectAll());
  await waitFor(() =>
    assert.deepEqual(labels(table), ['id', 'profile.name', 'profile.address.city', 'profile.address.zip', 'mixed']),
  );
  assert.equal(managerCheckbox('profile.address.city').checked, true);
  assert.equal(managerCheckbox('profile.address').checked, true);

  search('no-such-column');
  await waitFor(() => assert.equal(Boolean(manager.querySelector('[data-table-column-select-all]')), false));
  assert.equal(Boolean(manager.querySelector('[data-table-column-invert]')), false);
});

test('wide tables render every column and the manager lazily renders more than 200 entries', async () => {
  const row = {};
  for (let i = 0; i < 450; i++) row['c' + i] = i;
  const { container } = mount({ items: [row, { ...row, c0: 999 }] });
  const table = await openTable(container);
  assert.equal(labels(table).length, 450);
  assert.equal(table.querySelectorAll('thead th').length, 451, 'index column plus all data columns');

  fireEvent.click(container.querySelector('[data-table-column-manager="true"]'));
  const manager = await waitFor(() => {
    const node = container.querySelector('[data-table-column-manager-popover="true"]');
    assert.ok(node);
    return node;
  });
  assert.equal(manager.querySelectorAll('[data-col-manager-id]').length, 200);
  assert.equal(Boolean(manager.querySelector('[data-col-manager-label="c449"]')), false);
  fireEvent.click(manager.querySelector('[data-table-column-more="true"]'));
  await waitFor(() => assert.equal(manager.querySelectorAll('[data-col-manager-id]').length, 400));
  fireEvent.click(manager.querySelector('[data-table-column-more="true"]'));
  await waitFor(() => assert.equal(manager.querySelectorAll('[data-col-manager-id]').length, 450));
  assert.ok(manager.querySelector('[data-col-manager-label="c449"]'));
  assert.equal(Boolean(manager.querySelector('[data-table-column-more="true"]')), false);

  fireEvent.click(manager.querySelector('[data-table-column-invert="true"]'));
  await waitFor(() => assert.equal(table.querySelectorAll('thead th').length, 1, 'all 450 columns are hidden at once'));
  fireEvent.click(manager.querySelector('[data-table-column-select-all="true"]'));
  await waitFor(() => assert.equal(table.querySelectorAll('thead th').length, 451));
  assert.equal(manager.querySelectorAll('[data-col-manager-id]').length, 450);
});

test('object headers expand while a dedicated sort button changes sort order', async () => {
  const { container } = mount(nestedData);
  const table = await openTable(container);
  const idSort = () => headerFor(table, 'id').querySelector('[data-col-sort]');
  assert.equal(idSort().textContent, '↕');
  assert.equal(idSort().getAttribute('aria-pressed'), 'false');

  fireEvent.click(idSort());
  await waitFor(() => {
    assert.equal(idSort().textContent, '↑');
    assert.equal(idSort().getAttribute('aria-pressed'), 'true');
  });
  fireEvent.click(idSort());
  await waitFor(() => {
    assert.equal(idSort().textContent, '↓');
    assert.ok(table.querySelector('tbody tr').textContent.includes('Bob'), 'descending sort puts id 2 first');
  });

  fireEvent.click(headerFor(table, 'profile').querySelector('.json-tree-kit-th-btn'));
  await waitFor(() => assert.deepEqual(labels(table), ['id', 'profile.name', 'profile.address', 'mixed']));
  assert.equal(idSort().textContent, '↓', 'expanding an object column does not change the sort');
  assert.equal(idSort().getAttribute('aria-pressed'), 'true');
});
