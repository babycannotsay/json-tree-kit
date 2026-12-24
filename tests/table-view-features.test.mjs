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
      path: 'D:/tmp/table-feature.json',
      scope: { sessionId: 'ui-table-feature' },
      mtimeMs: 1,
      onReload: () => {},
      ...props,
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
  const table = container.querySelector('.json-tree-kit-table');
  await waitFor(() => assert.ok(table.querySelector('[data-col-filter-toggle]')));
  return table;
}

function filterToggle(table, label) {
  const header = Array.from(table.querySelectorAll('thead th')).find(
    (th) => th.querySelector('.json-tree-kit-th-label')?.textContent === label,
  );
  return header ? header.querySelector('[data-col-filter-toggle]') : null;
}

async function openColumnFilter(table, label) {
  const trigger = filterToggle(table, label);
  assert.ok(trigger, `filter trigger exists for ${label}`);
  fireEvent.click(trigger);
  let input = null;
  await waitFor(() => {
    input = table.querySelector(`[data-col-filter-label="${label}"]`);
    assert.ok(input);
  });
  return input;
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

function dataColumnLabels(table) {
  return Array.from(table.querySelectorAll('thead tr:first-child th'))
    .slice(1)
    .map((th) => th.querySelector('.json-tree-kit-th-label').textContent);
}

test('table column filters feed sorting and CSV/TSV export of every matching row', async () => {
  const clipboard = captureClipboard();
  const originalCreate = URL.createObjectURL;
  const originalRevoke = URL.revokeObjectURL;
  const anchorProto = window.HTMLAnchorElement.prototype;
  const originalClick = anchorProto.click;
  const downloads = [];
  URL.createObjectURL = () => 'blob:table-export';
  URL.revokeObjectURL = () => {};
  anchorProto.click = function click() {
    downloads.push({ download: this.download, href: this.href });
  };
  try {
    const { container } = mount({
      items: [
        { name: 'beta', score: 2, note: 'plain' },
        { name: 'alpha', score: 1, note: 'a,b' },
        { name: 'alpine', score: 3, note: 'line\nbreak' },
        { name: 'gamma', score: 4, note: 'other' },
      ],
    });
    const table = await openTable(container);
    assert.equal(table.querySelectorAll('thead tr').length, 1);
    assert.equal(Boolean(table.querySelector('[data-col-filter]')), false);
    assert.equal(Boolean(container.querySelector('[data-table-clear-filters="true"]')), false);
    const nameFilter = await openColumnFilter(table, 'name');
    fireEvent.change(nameFilter, { target: { value: '  ALP  ' } });
    await waitFor(() => {
      const rows = Array.from(table.querySelectorAll('tbody tr')).map((row) => row.textContent);
      assert.equal(rows.length, 2);
      assert.ok(rows.some((text) => text.includes('alpha')));
      assert.ok(rows.some((text) => text.includes('alpine')));
    });
    const scoreHeader = Array.from(table.querySelectorAll('thead tr:first-child th')).find((th) =>
      th.textContent.includes('score'),
    );
    fireEvent.click(scoreHeader.querySelector('.json-tree-kit-th-btn'));
    await waitFor(() => assert.equal(scoreHeader.getAttribute('aria-sort'), 'ascending'));

    fireEvent.click(container.querySelector('[data-table-export-copy="true"]'));
    await waitFor(() => assert.equal(clipboard.writes.length, 1));
    assert.equal(clipboard.writes[0], 'name,score,note\nalpha,1,"a,b"\nalpine,3,"line\nbreak"');
    fireEvent.click(container.querySelector('[data-table-export-download="true"]'));
    await waitFor(() => assert.equal(downloads.length, 1));
    assert.equal(downloads[0].download, 'table-feature.csv');
    assert.equal(downloads[0].href, 'blob:table-export');

    fireEvent.change(container.querySelector('[data-table-export-format="true"]'), {
      target: { value: 'tsv' },
    });
    fireEvent.click(container.querySelector('[data-table-export-copy="true"]'));
    await waitFor(() => assert.equal(clipboard.writes.length, 2));
    assert.equal(clipboard.writes[1], 'name\tscore\tnote\nalpha\t1\ta,b\nalpine\t3\t"line\nbreak"');
    fireEvent.click(container.querySelector('[data-table-export-download="true"]'));
    await waitFor(() => assert.equal(downloads.length, 2));
    assert.equal(downloads[1].download, 'table-feature.tsv');

    const scoreFilter = await openColumnFilter(table, 'score');
    fireEvent.change(scoreFilter, { target: { value: '3' } });
    await waitFor(() => {
      const rows = Array.from(table.querySelectorAll('tbody tr')).map((row) => row.textContent);
      assert.equal(rows.length, 1);
      assert.match(rows[0], /alpine/);
    });
    const clear = container.querySelector('[data-table-clear-filters="true"]');
    const exportGroup = container.querySelector('[data-table-export="true"]');
    assert.ok(clear);
    assert.equal(clear.disabled, false);
    assert.equal(exportGroup.nextElementSibling === clear, true, 'clear button sits right after the export controls');
    fireEvent.click(clear);
    await waitFor(() => {
      assert.equal(table.querySelectorAll('tbody tr').length, 4);
      assert.equal(Boolean(container.querySelector('[data-table-clear-filters="true"]')), false);
    });
  } finally {
    clipboard.restore();
    if (originalCreate) URL.createObjectURL = originalCreate;
    else delete URL.createObjectURL;
    if (originalRevoke) URL.revokeObjectURL = originalRevoke;
    else delete URL.revokeObjectURL;
    anchorProto.click = originalClick;
  }
});

test('the export bar table scope uses column filters and the current column order for CSV', async () => {
  const clipboard = captureClipboard();
  try {
    const { container } = mount({
      items: [
        { name: 'beta', score: 2, note: 'plain' },
        { name: 'alpha', score: 1, note: 'a,b' },
        { name: 'alpine', score: 3, note: 'line\nbreak' },
      ],
    });
    const table = await openTable(container);
    const nameFilter = await openColumnFilter(table, 'name');
    fireEvent.change(nameFilter, { target: { value: 'alp' } });
    await waitFor(() => assert.equal(table.querySelectorAll('tbody tr').length, 2));
    const noteHeader = Array.from(table.querySelectorAll('thead tr:first-child th')).find((th) =>
      th.textContent.includes('note'),
    );
    fireEvent.click(noteHeader.querySelector('.json-tree-kit-th-pin-btn'));
    await waitFor(() => assert.deepEqual(dataColumnLabels(table), ['note', 'name', 'score']));
    const scoreHeader = Array.from(table.querySelectorAll('thead tr:first-child th')).find((th) =>
      th.textContent.includes('score'),
    );
    fireEvent.click(scoreHeader.querySelector('.json-tree-kit-th-btn'));
    fireEvent.click(scoreHeader.querySelector('.json-tree-kit-th-btn'));
    await waitFor(() => assert.equal(scoreHeader.getAttribute('aria-sort'), 'descending'));

    const scope = container.querySelector('[data-export-scope]');
    const format = container.querySelector('[data-export-format]');
    fireEvent.change(scope, { target: { value: 'table' } });
    await waitFor(() => {
      assert.equal(format.querySelector('option[value="csv"]').disabled, false);
      assert.equal(format.querySelector('option[value="tsv"]').disabled, false);
    });
    assert.equal(Boolean(container.querySelector('[data-export-csv-hint]')), false);
    assert.equal(Boolean(container.querySelector('[data-export-flatten]')), false);
    fireEvent.change(format, { target: { value: 'csv' } });
    await waitFor(() => assert.equal(format.value, 'csv'));
    assert.equal(Boolean(container.querySelector('[data-export-flatten]')), false);
    fireEvent.click(container.querySelector('[data-export-copy]'));
    await waitFor(() => assert.equal(clipboard.writes.length, 1));
    assert.equal(clipboard.writes[0], 'note,name,score\n"line\nbreak",alpine,3\n"a,b",alpha,1');
  } finally {
    clipboard.restore();
  }
});

test('column filters open from a single header popover with active state and keyboard dismissal', async () => {
  const { container } = mount({
    items: [
      { name: 'alpha', score: 1 },
      { name: 'beta', score: 2 },
      { name: 'alpine', score: 3 },
    ],
  });
  const table = await openTable(container);
  assert.equal(table.querySelectorAll('thead tr').length, 1);
  assert.equal(table.querySelectorAll('[data-col-filter]').length, 0);
  const controls = container.querySelector('[data-table-controls="true"]');
  const persistLabel = container.querySelector('[data-table-persist-layout="true"]').closest('label');
  const exportGroup = container.querySelector('[data-table-export="true"]');
  const download = container.querySelector('[data-table-export-download="true"]');
  assert.ok(controls && persistLabel && exportGroup && download);
  assert.equal(exportGroup.lastElementChild === download, true, 'Download CSV is the last export button');
  assert.equal(Boolean(controls.querySelector('[data-table-clear-filters="true"]')), false);
  assert.equal(persistLabel.nextElementSibling === exportGroup, true);

  const nameToggle = filterToggle(table, 'name');
  const scoreToggle = filterToggle(table, 'score');
  assert.equal(nameToggle.getAttribute('aria-expanded'), 'false');
  assert.equal(nameToggle.getAttribute('data-active'), 'false');
  fireEvent.click(nameToggle);
  await waitFor(() => assert.equal(filterToggle(table, 'name').getAttribute('aria-expanded'), 'true'));
  const nameInput = table.querySelector('[data-col-filter-label="name"]');
  assert.ok(nameInput);
  assert.equal(document.activeElement === nameInput, true, 'opening a filter focuses its input');
  assert.equal(table.querySelectorAll('[data-col-filter-popover]').length, 1);

  fireEvent.click(scoreToggle);
  await waitFor(() => assert.equal(filterToggle(table, 'score').getAttribute('aria-expanded'), 'true'));
  assert.equal(table.querySelectorAll('[data-col-filter-popover]').length, 1);
  assert.equal(Boolean(table.querySelector('[data-col-filter-label="name"]')), false);
  assert.ok(table.querySelector('[data-col-filter-label="score"]'));
  assert.equal(filterToggle(table, 'name').getAttribute('aria-expanded'), 'false');

  fireEvent.click(filterToggle(table, 'name'));
  await waitFor(() => assert.ok(table.querySelector('[data-col-filter-label="name"]')));
  const editableName = table.querySelector('[data-col-filter-label="name"]');
  fireEvent.change(editableName, { target: { value: 'alp' } });
  await waitFor(() => {
    assert.equal(table.querySelectorAll('tbody tr').length, 2);
    assert.equal(filterToggle(table, 'name').getAttribute('data-active'), 'true');
  });
  assert.match(filterToggle(table, 'name').getAttribute('title'), /alp/);
  assert.ok(table.querySelector('[data-col-filter-clear="true"]'));
  const clearAll = container.querySelector('[data-table-clear-filters="true"]');
  assert.ok(clearAll);
  assert.equal(clearAll.disabled, false);
  assert.equal(
    exportGroup.nextElementSibling === clearAll,
    true,
    'clear button appears immediately after the export controls',
  );
  assert.equal(
    persistLabel.nextElementSibling === exportGroup,
    true,
    'remember-layout stays before the unchanged export controls',
  );

  fireEvent.keyDown(editableName, { key: 'Enter' });
  await waitFor(() => assert.equal(Boolean(table.querySelector('[data-col-filter-popover]')), false));
  assert.equal(table.querySelectorAll('tbody tr').length, 2, 'Enter keeps the active filter');

  const activeNameToggle = filterToggle(table, 'name');
  fireEvent.click(activeNameToggle);
  await waitFor(() => assert.ok(table.querySelector('[data-col-filter-label="name"]')));
  const retainedInput = table.querySelector('[data-col-filter-label="name"]');
  assert.equal(retainedInput.value, 'alp');
  assert.equal(document.activeElement === retainedInput, true);
  fireEvent.keyDown(retainedInput, { key: 'Escape' });
  await waitFor(() => assert.equal(Boolean(table.querySelector('[data-col-filter-popover]')), false));
  assert.equal(document.activeElement === filterToggle(table, 'name'), true);
  assert.equal(table.querySelectorAll('tbody tr').length, 2);

  fireEvent.click(filterToggle(table, 'name'));
  await waitFor(() => assert.ok(table.querySelector('[data-col-filter-label="name"]')));
  fireEvent.click(table.querySelector('[data-col-filter-clear="true"]'));
  await waitFor(() => assert.equal(table.querySelectorAll('tbody tr').length, 3));
  assert.ok(table.querySelector('[data-col-filter-popover]'), 'inline clear keeps the input open');
  assert.equal(table.querySelector('[data-col-filter-label="name"]').value, '');
  assert.equal(Boolean(table.querySelector('[data-col-filter-clear="true"]')), false);
  assert.equal(filterToggle(table, 'name').getAttribute('data-active'), 'false');
  assert.equal(Boolean(container.querySelector('[data-table-clear-filters="true"]')), false);
  assert.equal(persistLabel.nextElementSibling === exportGroup, true);

  fireEvent.mouseDown(document.body);
  await waitFor(() => assert.equal(Boolean(table.querySelector('[data-col-filter-popover]')), false));

  fireEvent.click(filterToggle(table, 'name'));
  await waitFor(() => assert.ok(table.querySelector('[data-col-filter-label="name"]')));
  fireEvent.click(document.body);
  await waitFor(() => assert.equal(Boolean(table.querySelector('[data-col-filter-popover]')), false));
});

test('table layouts persist widths, pinned columns and order only when remembered', async () => {
  const data = {
    items: [
      { name: 'alpha', score: 1, note: 'a' },
      { name: 'beta', score: 2, note: 'b' },
    ],
  };
  const storeKey = 'json-tree-kit:table-view:layouts:v1';
  const first = mount(data);
  let table = await openTable(first.container);
  const headerFor = (label) =>
    Array.from(table.querySelectorAll('thead tr:first-child th')).find(
      (th) => th.querySelector('.json-tree-kit-th-label')?.textContent === label,
    );
  const nameId = headerFor('name').getAttribute('data-col-id');
  const noteId = headerFor('note').getAttribute('data-col-id');
  assert.deepEqual(dataColumnLabels(table), ['name', 'score', 'note']);

  const remember = first.container.querySelector('[data-table-persist-layout="true"]');
  assert.equal(remember.checked, false);
  const nameHandle = headerFor('name').querySelector('[data-col-resize]');
  fireEvent.pointerDown(nameHandle, { clientX: 100, pointerId: 1, button: 0 });
  fireEvent.pointerMove(window, { clientX: 180, pointerId: 1 });
  fireEvent.pointerUp(window, { clientX: 180, pointerId: 1 });
  await waitFor(() => assert.equal(headerFor('name').style.width, '200px'));

  fireEvent.click(headerFor('note').querySelector('.json-tree-kit-th-pin-btn'));
  await waitFor(() => assert.deepEqual(dataColumnLabels(table), ['note', 'name', 'score']));
  const nameGrip = headerFor('name').querySelector('.json-tree-kit-th-grip');
  fireEvent.keyDown(nameGrip, { key: 'ArrowRight', altKey: true });
  await waitFor(() => assert.deepEqual(dataColumnLabels(table), ['note', 'score', 'name']));
  assert.equal(window.localStorage.getItem(storeKey), null, 'layout is not stored until opted in');

  fireEvent.click(remember);
  await waitFor(() => assert.equal(remember.checked, true));
  const saved = JSON.parse(window.localStorage.getItem(storeKey));
  assert.equal(saved.version, 1);
  const savedIds = Object.keys(saved.tables);
  assert.equal(savedIds.length, 1);
  assert.deepEqual(saved.tables[savedIds[0]].order, [noteId, headerFor('score').getAttribute('data-col-id'), nameId]);
  assert.deepEqual(saved.tables[savedIds[0]].pinned, [noteId]);
  assert.equal(saved.tables[savedIds[0]].widths[nameId], 200);

  tearDown();
  const second = mount(data);
  table = await openTable(second.container);
  await waitFor(() => assert.deepEqual(dataColumnLabels(table), ['note', 'score', 'name']));
  const restoredRemember = second.container.querySelector('[data-table-persist-layout="true"]');
  assert.equal(restoredRemember.checked, true);
  assert.equal(Boolean(headerFor('note').querySelector('.json-tree-kit-th-pin-btn[aria-pressed="true"]')), true);
  assert.equal(headerFor('name').style.width, '200px');

  fireEvent.click(restoredRemember);
  await waitFor(() => assert.equal(restoredRemember.checked, false));
  assert.equal(window.localStorage.getItem(storeKey), null);
  tearDown();

  const third = mount(data);
  table = await openTable(third.container);
  assert.deepEqual(dataColumnLabels(table), ['name', 'score', 'note']);
  assert.equal(third.container.querySelector('[data-table-persist-layout="true"]').checked, false);
  assert.notEqual(headerFor('name').style.width, '200px');
});

test('JSONPath in a table follows the shown table node and locating returns to the tree', async () => {
  const { container } = mount(
    {
      items: [
        { name: 'a', tags: [{ label: 'x' }, { label: 'y' }] },
        { name: 'b', tags: [{ label: 'z' }] },
      ],
    },
    { path: 'D:/tmp/table-feature-query-scope.json' },
  );
  await openTable(container);
  assert.equal(
    Boolean(container.querySelector('[data-result-dock]')),
    false,
    'the default result pane must not shrink the table view',
  );

  fireEvent.click(container.querySelector('[data-find-mode="query"]'));
  const input = await waitFor(() => {
    const element = container.querySelector('[data-json-tree-query-input]');
    assert.ok(element);
    return element;
  });
  assert.equal(
    Boolean(container.querySelector('[data-result-dock]')),
    false,
    'an empty JSONPath must not open the result dock',
  );
  fireEvent.change(input, { target: { value: '$[*]' } });
  const queryPanel = await waitFor(() => {
    const panel = container.querySelector('[data-result-dock] [data-json-tree-query]');
    assert.ok(panel, 'query results should be visible below the active table');
    return panel;
  });
  assert.ok(container.querySelector('.json-tree-kit-table-panel'), 'the table view stays active while reading results');
  assert.equal(Boolean(queryPanel.querySelector('[data-query-error]')), false);
  const scope = () => {
    const bar = queryPanel.querySelector('[data-query-scope]');
    assert.ok(bar, 'the query panel states its root');
    return { kind: bar.getAttribute('data-query-scope'), text: bar.textContent };
  };
  const resultPaths = () =>
    Array.from(queryPanel.querySelectorAll('tbody [data-query-path]')).map((element) =>
      element.getAttribute('data-query-path'),
    );
  await waitFor(() => {
    assert.equal(scope().kind, 'table');
    assert.ok(scope().text.includes('$.items'), 'the top-level table is the query root, not the document root');
  });

  fireEvent.click(queryPanel.querySelector('[data-json-tree-query-view="table"]'));
  await waitFor(() => assert.deepEqual(resultPaths(), ['$.items[0]', '$.items[1]']));

  const subtableButton = container.querySelector('button[data-subtable="true"]');
  assert.ok(subtableButton, 'object-array cell should expose a subtable button');
  fireEvent.click(subtableButton);
  await waitFor(() => assert.equal(container.querySelectorAll('.json-tree-kit-table-pane').length, 2));
  /* The drilled subtable becomes the query root without retyping: the same
     `$[*]` now lists only the two tags of the first row. */
  await waitFor(() => {
    assert.equal(scope().kind, 'table');
    assert.ok(scope().text.includes('$.items[0].tags'), 'the drilled subtable should be the query root');
    assert.deepEqual(resultPaths(), ['$.items[0].tags[0]', '$.items[0].tags[1]']);
  });
  assert.ok(container.querySelector('.json-tree-kit-table-panel'), 'the table view still stays active');

  fireEvent.click(queryPanel.querySelector('tbody [data-query-path]'));
  await waitFor(() => assert.ok(screen.queryByRole('tree'), 'locating a query result returns to the tree view'));
  assert.equal(Boolean(container.querySelector('.json-tree-kit-table-panel')), false);
  await waitFor(() => {
    assert.equal(scope().kind, 'document');
    assert.ok(scope().text.includes('$'));
  });
  const selected = container.querySelector('[role="treeitem"][data-selected="true"]');
  assert.ok(selected, 'the matched node should be selected in the tree');
  assert.ok(
    container.querySelector('[role="tree"]').textContent.includes('"label":"x"'),
    'locating reveals the matched tag inside the expanded tree',
  );
  assert.equal(container.querySelector('[data-json-tree-query-input]').value, '$[*]');
});

test('copied JSONPath results in a drilled subtable use the same scope as the query panel', async () => {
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
  try {
    const { container } = mount(
      [
        { name: 'a', tags: [{ label: 'x' }, { label: 'y' }] },
        { name: 'b', tags: [{ label: 'z' }] },
      ],
      { path: 'D:/tmp/table-feature-export-scope.json' },
    );
    await screen.findByRole('tree');
    fireEvent.click(container.querySelector('[data-view="table"]'));
    await waitFor(() => assert.ok(container.querySelector('.json-tree-kit-table-panel')));
    const subtableButton = container.querySelector('button[data-subtable="true"]');
    assert.ok(subtableButton, 'object-array cell should expose a subtable button');
    fireEvent.click(subtableButton);
    await waitFor(() => assert.equal(container.querySelectorAll('.json-tree-kit-table-pane').length, 2));

    fireEvent.click(container.querySelector('[data-find-mode="query"]'));
    const input = await waitFor(() => {
      const element = container.querySelector('[data-json-tree-query-input]');
      assert.ok(element);
      return element;
    });
    fireEvent.change(input, { target: { value: '$[*].label' } });
    const queryPanel = await waitFor(() => {
      const panel = container.querySelector('[data-result-dock] [data-json-tree-query]');
      assert.ok(panel);
      return panel;
    });
    assert.equal(queryPanel.querySelector('[data-query-scope]').getAttribute('data-query-scope'), 'table');

    fireEvent.click(queryPanel.querySelector('[data-query-export-toggle]'));
    await waitFor(() => assert.ok(queryPanel.querySelector('[data-query-export-popover]')));
    fireEvent.change(queryPanel.querySelector('[data-query-export-format]'), { target: { value: 'json-min' } });
    fireEvent.click(queryPanel.querySelector('[data-query-copy]'));
    await waitFor(() => assert.equal(writes.length, 1));
    const exported = JSON.parse(writes[0]);
    assert.deepEqual(exported, [
      { path: '$[0].tags[0].label', value: 'x' },
      { path: '$[0].tags[1].label', value: 'y' },
    ]);
  } finally {
    if (descriptor) Object.defineProperty(navigator, 'clipboard', descriptor);
    else delete navigator.clipboard;
  }
});
