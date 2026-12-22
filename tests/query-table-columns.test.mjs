import test, { afterEach, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { setupUi, createViewer } from './ui-setup.mjs';

const { React, rtl, createJsonTree } = await setupUi();
const { render, fireEvent, cleanup, waitFor } = rtl;

let disposeViewer = null;
let mountSeq = 0;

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
      path: 'D:/tmp/query-table-columns-' + mountSeq + '.json',
      scope: { sessionId: 'ui-query-table-columns-' + ++mountSeq },
      mtimeMs: 1,
      onReload: () => {},
    }),
  );
}

async function openQueryTable(container, expression) {
  const input = await waitFor(() => container.querySelector('[data-json-tree-query-input]'));
  fireEvent.change(input, { target: { value: expression } });
  const panel = await waitFor(() => {
    const element = container.querySelector('[data-json-tree-query]');
    assert.ok(element);
    return element;
  });
  fireEvent.click(panel.querySelector('[data-json-tree-query-view="table"]'));
  const table = await waitFor(() => {
    const element = panel.querySelector('[data-json-tree-query-table] table');
    assert.ok(element);
    return element;
  });
  return { panel, table };
}

function headers(table) {
  return Array.from(table.querySelectorAll('thead th')).map((th) => th.getAttribute('data-query-table-column'));
}

function headerFor(table, label) {
  return Array.from(table.querySelectorAll('thead th')).find(
    (th) => th.getAttribute('data-query-table-column') === label,
  );
}

function managerItem(panel, label) {
  return Array.from(panel.querySelectorAll('[data-query-col-manager-id]')).find(
    (item) => item.querySelector('[data-query-col-manager-label]')?.textContent === label,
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

test('query table objects expand in place, mixed columns stay visible, and expanded chips collapse them', async () => {
  const { container } = mount({
    items: [
      { id: 1, profile: { name: 'Ann', address: { city: 'Paris' } }, mixed: { tag: 'm' } },
      { id: 2, profile: { name: 'Bob' }, mixed: 'plain' },
    ],
  });
  const { table } = await openQueryTable(container, '$.items[*]');
  assert.deepEqual(headers(table), [null, 'id', 'profile', 'mixed']);

  fireEvent.click(headerFor(table, 'profile').querySelector('.json-tree-kit-querytable-th-label-btn'));
  await waitFor(() => assert.deepEqual(headers(table), [null, 'id', 'profile.name', 'profile.address', 'mixed']));
  assert.equal(table.querySelectorAll('tbody tr')[0].children[2].textContent, '"Ann"');
  assert.equal(table.querySelectorAll('tbody tr')[0].children[3].textContent, '{"city":"Paris"}');

  fireEvent.click(headerFor(table, 'profile.address').querySelector('[data-col-expand]'));
  await waitFor(() => assert.deepEqual(headers(table), [null, 'id', 'profile.name', 'profile.address.city', 'mixed']));
  assert.equal(table.querySelectorAll('tbody tr')[0].children[3].textContent, '"Paris"');
  assert.equal(table.querySelectorAll('tbody tr')[1].children[3].textContent, '—');

  fireEvent.click(headerFor(table, 'mixed').querySelector('.json-tree-kit-querytable-th-label-btn'));
  await waitFor(() =>
    assert.deepEqual(headers(table), [null, 'id', 'profile.name', 'profile.address.city', 'mixed', 'mixed.tag']),
  );
  assert.equal(table.querySelectorAll('tbody tr')[0].children[4].textContent, '{"tag":"m"}');
  assert.equal(table.querySelectorAll('tbody tr')[1].children[4].textContent, '"plain"');
  assert.equal(table.querySelectorAll('tbody tr')[0].children[5].textContent, '"m"');

  const expandedBar = container.querySelector('[data-query-table-expanded]');
  assert.ok(expandedBar);
  const profileId = headerFor(table, 'profile.name')
    .getAttribute('data-col-id')
    .replace(/\.name.*/, '');
  const collapseProfile = Array.from(expandedBar.querySelectorAll('[data-collapse-column]')).find((button) =>
    button.getAttribute('data-collapse-column').startsWith('p:["profile"]'),
  );
  assert.ok(collapseProfile, 'profile has a collapse chip even though its header was replaced');
  assert.equal(profileId.startsWith('p:["profile"'), true);
  fireEvent.click(collapseProfile);
  await waitFor(() => assert.deepEqual(headers(table), [null, 'id', 'profile', 'mixed', 'mixed.tag']));
});

test('query column manager hides and restores columns and both copy actions copy full column names', async () => {
  const clipboard = captureClipboard();
  try {
    const { container } = mount({
      items: [
        { id: 1, profile: { name: 'Ann', address: { city: 'Paris' } } },
        { id: 2, profile: { name: 'Bob', address: { city: 'Lyon' } } },
      ],
    });
    const { panel, table } = await openQueryTable(container, '$.items[*]');
    fireEvent.click(headerFor(table, 'profile').querySelector('[data-col-copy]'));
    await waitFor(() => assert.deepEqual(clipboard.writes, ['profile']));

    fireEvent.click(panel.querySelector('[data-query-table-column-manager]'));
    let profileItem = managerItem(panel, 'profile');
    assert.ok(profileItem);
    assert.equal(managerItem(panel, 'profile.name'), undefined, 'collapsed children are not listed in the manager');
    assert.equal(profileItem.querySelector('input[type="checkbox"]').checked, true);
    fireEvent.click(profileItem.querySelector('input[type="checkbox"]'));
    await waitFor(() => assert.deepEqual(headers(table), [null, 'id']));

    profileItem = managerItem(panel, 'profile');
    assert.equal(profileItem.querySelector('input[type="checkbox"]').checked, false);
    fireEvent.click(profileItem.querySelector('input[type="checkbox"]'));
    await waitFor(() => assert.deepEqual(headers(table), [null, 'id', 'profile']));

    fireEvent.click(managerItem(panel, 'profile').querySelector('[data-query-col-manager-toggle]'));
    await waitFor(() => assert.ok(managerItem(panel, 'profile.address')));
    assert.equal(managerItem(panel, 'profile.address.city'), undefined, 'address is still collapsed');
    fireEvent.click(managerItem(panel, 'profile.address').querySelector('[data-query-col-manager-toggle]'));
    await waitFor(() => assert.ok(managerItem(panel, 'profile.address.city')));

    const cityItem = managerItem(panel, 'profile.address.city');
    assert.ok(cityItem);
    assert.equal(cityItem.getAttribute('data-reachable'), 'true');
    assert.equal(cityItem.querySelector('input[type="checkbox"]').checked, true);
    fireEvent.click(cityItem.querySelector('input[type="checkbox"]'));
    await waitFor(() => assert.deepEqual(headers(table), [null, 'id', 'profile.name']));
    assert.equal(managerItem(panel, 'profile.address.city').querySelector('input[type="checkbox"]').checked, false);
    fireEvent.click(managerItem(panel, 'profile.address.city').querySelector('input[type="checkbox"]'));
    await waitFor(() => assert.deepEqual(headers(table), [null, 'id', 'profile.name', 'profile.address.city']));
    assert.equal(managerItem(panel, 'profile').querySelector('input[type="checkbox"]').checked, true);
    assert.equal(managerItem(panel, 'profile.address').querySelector('input[type="checkbox"]').checked, true);

    fireEvent.click(managerItem(panel, 'profile.address.city').querySelector('[data-query-col-manager-copy]'));
    await waitFor(() => assert.deepEqual(clipboard.writes, ['profile', 'profile.address.city']));
  } finally {
    clipboard.restore();
  }
});

test('query table manager lazily lists more than 200 columns without capping the table', async () => {
  const wide = {};
  for (let i = 0; i < 450; i++) wide['k' + i] = i;
  const { container } = mount({ items: [wide] });
  const { panel, table } = await openQueryTable(container, '$.items[*]');
  assert.equal(headers(table).length, 451);
  assert.equal(table.querySelectorAll('tbody tr')[0].children.length, 451);

  fireEvent.click(panel.querySelector('[data-query-table-column-manager]'));
  assert.equal(panel.querySelectorAll('[data-query-col-manager-id]').length, 200);
  fireEvent.click(panel.querySelector('[data-query-col-manager-more]'));
  await waitFor(() => assert.equal(panel.querySelectorAll('[data-query-col-manager-id]').length, 400));
  fireEvent.click(panel.querySelector('[data-query-col-manager-more]'));
  await waitFor(() => assert.equal(panel.querySelectorAll('[data-query-col-manager-id]').length, 450));
  assert.equal(Boolean(panel.querySelector('[data-query-col-manager-more]')), false);

  fireEvent.click(panel.querySelector('[data-query-col-manager-invert="true"]'));
  await waitFor(() => assert.deepEqual(headers(table), [null], 'all 450 columns are hidden at once'));
  fireEvent.click(panel.querySelector('[data-query-col-manager-select-all="true"]'));
  await waitFor(() => assert.equal(headers(table).length, 451));
  assert.equal(panel.querySelectorAll('[data-query-col-manager-id]').length, 450);
});

test('query column manager select all and invert follow the column tree and the active search', async () => {
  const { container } = mount({
    items: [
      { id: 1, profile: { name: 'Ann', address: { city: 'Paris', zip: '75001' } }, mixed: { tag: 'm' } },
      { id: 2, profile: { name: 'Bob', address: { city: 'Lyon', zip: '69001' } }, mixed: 'plain' },
    ],
  });
  const { panel, table } = await openQueryTable(container, '$.items[*]');
  fireEvent.click(panel.querySelector('[data-query-table-column-manager]'));
  const selectAll = () => panel.querySelector('[data-query-col-manager-select-all]');
  const invert = () => panel.querySelector('[data-query-col-manager-invert]');
  const checkbox = (label) => managerItem(panel, label).querySelector('input[type="checkbox"]');

  assert.ok(selectAll());
  assert.equal(selectAll().disabled, true, 'select all is disabled while every listed column is shown');
  assert.equal(invert().disabled, false);

  fireEvent.click(invert());
  await waitFor(() => assert.deepEqual(headers(table), [null]));
  assert.equal(checkbox('id').checked, false);
  assert.equal(selectAll().disabled, false);
  fireEvent.click(selectAll());
  await waitFor(() => assert.deepEqual(headers(table), [null, 'id', 'profile', 'mixed']));
  assert.equal(selectAll().disabled, true);

  fireEvent.click(managerItem(panel, 'profile').querySelector('[data-query-col-manager-toggle]'));
  await waitFor(() => assert.ok(managerItem(panel, 'profile.address')));
  assert.equal(managerItem(panel, 'profile.address.city'), undefined, 'collapsed grandchildren stay unlisted');
  fireEvent.click(checkbox('profile.address'));
  await waitFor(() => assert.deepEqual(headers(table), [null, 'id', 'profile.name', 'mixed']));

  fireEvent.click(invert());
  await waitFor(() => assert.deepEqual(headers(table), [null, 'profile.address']));
  assert.equal(checkbox('profile').checked, true, 'the parent stays on for the child it had to reveal');
  assert.equal(checkbox('profile.name').checked, false);
  assert.equal(checkbox('profile.address').checked, true);

  fireEvent.click(selectAll());
  await waitFor(() => assert.deepEqual(headers(table), [null, 'id', 'profile.name', 'profile.address', 'mixed']));
  assert.equal(checkbox('profile.name').checked, true);
  assert.equal(selectAll().disabled, true);

  const search = (value) =>
    fireEvent.change(panel.querySelector('[data-query-col-manager-search]'), { target: { value } });
  search('name');
  await waitFor(() => assert.ok(managerItem(panel, 'profile.name')));
  assert.equal(managerItem(panel, 'profile.address'), undefined);
  assert.equal(selectAll().disabled, true);
  fireEvent.click(invert());
  await waitFor(() => assert.deepEqual(headers(table), [null, 'id', 'profile.address', 'mixed']));
  assert.equal(checkbox('profile').checked, true, 'ancestor context is not part of the inverted matches');
  assert.equal(checkbox('profile.name').checked, false);
  assert.equal(selectAll().disabled, false);
  fireEvent.click(selectAll());
  await waitFor(() => assert.deepEqual(headers(table), [null, 'id', 'profile.name', 'profile.address', 'mixed']));
  assert.equal(selectAll().disabled, true);

  search('city');
  await waitFor(() => assert.ok(managerItem(panel, 'profile.address.city')));
  assert.equal(checkbox('profile.address.city').checked, false);
  fireEvent.click(selectAll());
  await waitFor(() =>
    assert.deepEqual(headers(table), [
      null,
      'id',
      'profile.name',
      'profile.address.city',
      'profile.address.zip',
      'mixed',
    ]),
  );
  assert.equal(checkbox('profile.address').checked, true);
  assert.equal(checkbox('profile.address.city').checked, true);

  search('no-such-column');
  await waitFor(() => assert.equal(Boolean(panel.querySelector('[data-query-col-manager-select-all]')), false));
  assert.equal(Boolean(panel.querySelector('[data-query-col-manager-invert]')), false);
});
