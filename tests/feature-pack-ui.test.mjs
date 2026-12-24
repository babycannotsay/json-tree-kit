import test, { afterEach, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { setupUi, createViewer } from './ui-setup.mjs';

const { React, rtl, createJsonTree } = await setupUi();
const { render, screen, fireEvent, cleanup, within, waitFor } = rtl;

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

function mount(content, props = {}, options) {
  mountSeq += 1;
  const viewer = createViewer(createJsonTree, options);
  disposeViewer = viewer.dispose;
  const View = viewer.SidebarJsonViewer;
  return render(
    React.createElement(View, {
      content: typeof content === 'string' ? content : JSON.stringify(content),
      path: `D:/tmp/sample-${mountSeq}.json`,
      scope: { sessionId: `ui-feature-pack-${mountSeq}` },
      mtimeMs: 1,
      onReload: () => {},
      ...props,
    }),
  );
}

async function moreTool(container, selector) {
  const trigger = container.querySelector('[data-toolbar-more]');
  assert.ok(trigger, 'toolbar More trigger should exist');
  if (trigger.getAttribute('aria-expanded') !== 'true') fireEvent.click(trigger);
  return waitFor(() => {
    const element = container.querySelector(selector);
    assert.ok(element);
    return element;
  });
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

async function selectStringField(container, key, expectedKind) {
  const tree = await waitFor(() => {
    const el = container.querySelector('[role="tree"].json-tree-kit-scroll');
    assert.ok(el);
    return el;
  });
  const row = within(tree)
    .getByText('"' + key + '"')
    .closest('[role="treeitem"]');
  fireEvent.click(row);
  return waitFor(() => {
    const panel = container.querySelector('[data-json-tree-strings]');
    assert.ok(panel);
    if (expectedKind)
      assert.ok(panel.querySelector(`[data-string-kind="${expectedKind}"]`), 'missing row ' + expectedKind);
    return panel;
  });
}

function readBlobText(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(blob);
  });
}

function captureDownloads() {
  const originalCreate = URL.createObjectURL;
  const originalRevoke = URL.revokeObjectURL;
  const originalClick = window.HTMLAnchorElement.prototype.click;
  const items = [];
  let currentBlob = null;
  URL.createObjectURL = (blob) => {
    currentBlob = blob;
    return 'blob:download-' + (items.length + 1);
  };
  URL.revokeObjectURL = () => {};
  window.HTMLAnchorElement.prototype.click = function click() {
    items.push({ blob: currentBlob, download: this.download, href: this.href });
  };
  return {
    items,
    restore() {
      URL.createObjectURL = originalCreate;
      URL.revokeObjectURL = originalRevoke;
      window.HTMLAnchorElement.prototype.click = originalClick;
    },
  };
}

test('jsonl files render as an array of parsed lines', async () => {
  const { container } = mount('{"a":1}\n\n{"a":2}\n', { path: 'D:/tmp/sample.jsonl' });
  await screen.findByRole('tree');
  const labels = Array.from(container.querySelectorAll('.json-tree-kit-index')).map((el) => el.textContent);
  assert.deepEqual(labels, ['0', '1']);
  assert.equal(container.querySelectorAll('.json-tree-kit-state-msg').length, 0);
});

test('jsonl parse errors show the original file line number', async () => {
  const { container } = mount('{"a":1}\n{bad}\n', { path: 'D:/tmp/sample.jsonl' });
  await waitFor(() => assert.ok(container.querySelector('.json-tree-kit-state-msg')));
  assert.match(container.querySelector('.json-tree-kit-state-msg').textContent, /Line 2/);
  assert.match(container.querySelector('.json-tree-kit-state-at').textContent, /2/);
});

test('query toolbar evaluates a JSONPath query and renders path/value pairs as an interactive JSON tree', async () => {
  const { container } = mount({
    items: [
      { name: 'a', price: 5 },
      { name: 'b', price: 20 },
    ],
  });
  const input = await waitFor(() => container.querySelector('[data-json-tree-query-input]'));
  assert.ok(input);
  fireEvent.change(input, { target: { value: '$.items[?(@.price > 10)].name' } });
  await waitFor(() => {
    const panel = container.querySelector('[data-json-tree-query]');
    assert.ok(panel);
    const tree = panel.querySelector('[data-json-tree-query-tree]');
    assert.ok(tree);
    assert.equal(tree.getAttribute('role'), 'tree');
    assert.ok(tree.querySelectorAll('[role="treeitem"]').length > 0);
    assert.deepEqual(JSON.parse(tree.getAttribute('data-json')), [{ path: '$.items[1].name', value: 'b' }]);
    assert.ok(tree.textContent.includes('"path"'));
    assert.ok(tree.textContent.includes('$.items[1].name'));
    assert.ok(tree.textContent.includes('"value"'));
    assert.ok(tree.textContent.includes('"b"'));
    assert.equal(Boolean(panel.querySelector('[data-query-path]')), false);
    assert.deepEqual(
      Array.from(panel.querySelectorAll('[data-json-tree-query-view]')).map((button) =>
        button.getAttribute('data-json-tree-query-view'),
      ),
      ['tree', 'table'],
    );
  });
});

test('sorting keys while a JSONPath query is open keeps the query text out of the search filter', async () => {
  const { container } = mount({
    items: [
      { name: 'a', price: 5 },
      { name: 'b', price: 20 },
      { name: 'c', price: 30 },
    ],
    note: { z: 1, a: 2 },
  });
  const input = await waitFor(() => container.querySelector('[data-json-tree-query-input]'));
  fireEvent.change(input, { target: { value: '$.items[?(@.price > 10)].name' } });
  await waitFor(() => assert.ok(container.querySelector('[data-json-tree-query-tree]')));

  const sortButton = Array.from(container.querySelectorAll('button')).find((button) =>
    /^(Sort keys|键名排序)/.test(button.getAttribute('aria-label') || ''),
  );
  assert.ok(sortButton);
  fireEvent.click(sortButton);

  await waitFor(() => assert.equal(sortButton.getAttribute('aria-pressed'), 'true'));
  const tree = container.querySelector('.json-tree-kit-scroll');
  await waitFor(() => assert.ok(tree.querySelector('[role="treeitem"]')));
  assert.equal(Boolean(within(tree).queryByText('No matching nodes')), false);
  assert.equal(container.querySelector('[data-json-tree-search]').value, '');
  const text = tree.textContent;
  assert.ok(text.includes('"a":2'));
  assert.ok(text.includes('"z":1'));
  assert.ok(text.indexOf('"a":2') < text.indexOf('"z":1'));
  assert.equal(input.value, '$.items[?(@.price > 10)].name');
  const resultTree = container.querySelector('[data-json-tree-query-tree]');
  assert.ok(resultTree);
  assert.ok(resultTree.textContent.includes('$.items[1].name'));
  assert.equal(resultTree.textContent.includes('$.items[0].name'), false);
});

test('query result JSON tree expands and collapses nested values', async () => {
  const { container } = mount({ items: [{ nested: { deep: 111 } }] });
  const input = await waitFor(() => container.querySelector('[data-json-tree-query-input]'));
  fireEvent.change(input, { target: { value: '$.items[*].nested' } });
  const tree = await waitFor(() => {
    const element = container.querySelector('[data-json-tree-query-tree]');
    assert.ok(element);
    return element;
  });
  assert.equal(Boolean(within(tree).queryByText('"deep"')), false);
  const valueRow = within(tree).getByText('"value"').closest('[role="treeitem"]');
  assert.ok(valueRow);
  assert.equal(valueRow.getAttribute('aria-expanded'), 'false');
  fireEvent.click(valueRow);
  await waitFor(() => assert.ok(within(tree).getByText('"deep"')));
  assert.equal(valueRow.getAttribute('aria-expanded'), 'true');
  fireEvent.keyDown(valueRow, { key: 'Enter' });
  await waitFor(() => assert.equal(Boolean(within(tree).queryByText('"deep"')), false));
  assert.equal(valueRow.getAttribute('aria-expanded'), 'false');
});

test('query results with more than 2000 JSON nodes still render the interactive tree', async () => {
  const items = Array.from({ length: 21 }, (_, i) => ({
    expId: String(i + 2),
    values: Array.from({ length: 150 }, (_, j) => j),
  }));
  const { container } = mount({ data: { businessConfigDTO: { typInfSnapList: items } } });
  const input = await waitFor(() => container.querySelector('[data-json-tree-query-input]'));
  fireEvent.change(input, { target: { value: '$.data.businessConfigDTO.typInfSnapList[?(@.expId > "1")]' } });
  const tree = await waitFor(() => {
    const element = container.querySelector('[data-json-tree-query-tree]');
    assert.ok(element);
    return element;
  });
  assert.ok(tree.querySelectorAll('[role="treeitem"]').length > 0);
  assert.ok(tree.textContent.includes('$.data.businessConfigDTO.typInfSnapList[0]'));
  assert.equal(Boolean(container.querySelector('[data-json-tree-query] pre')), false);
});

test('array query results render as a table with shared columns, index paths and a tree/table switch', async () => {
  const { container } = mount({
    items: [{ name: 'a', price: 5 }, { name: 'b', price: 20 }, { name: 'c' }],
  });
  const input = await waitFor(() => container.querySelector('[data-json-tree-query-input]'));
  fireEvent.change(input, { target: { value: '$.items[*]' } });
  await waitFor(() => assert.ok(container.querySelector('[data-json-tree-query-tree]')));
  const panel = container.querySelector('[data-json-tree-query]');
  assert.equal(panel.getAttribute('data-query-view'), 'tree');

  const tableButton = panel.querySelector('[data-json-tree-query-view="table"]');
  const treeButton = panel.querySelector('[data-json-tree-query-view="tree"]');
  assert.ok(tableButton);
  assert.equal(tableButton.getAttribute('aria-pressed'), 'false');
  assert.equal(treeButton.getAttribute('aria-pressed'), 'true');

  fireEvent.click(tableButton);
  const table = await waitFor(() => {
    const element = panel.querySelector('[data-json-tree-query-table] table');
    assert.ok(element);
    return element;
  });
  assert.equal(panel.getAttribute('data-query-view'), 'table');
  assert.equal(Boolean(panel.querySelector('[data-json-tree-query-tree]')), false);
  assert.equal(tableButton.getAttribute('aria-pressed'), 'true');

  const headers = Array.from(table.querySelectorAll('thead th')).map((th) =>
    th.getAttribute('data-query-table-column'),
  );
  assert.deepEqual(headers, [null, 'name', 'price']);
  const rows = Array.from(table.querySelectorAll('tbody tr'));
  assert.equal(rows.length, 3);
  assert.equal(rows[0].children[0].textContent, '$.items[0]');
  assert.equal(rows[0].children[1].textContent, '"a"');
  assert.equal(rows[0].children[2].textContent, '5');
  assert.equal(rows[1].children[0].textContent, '$.items[1]');
  assert.equal(rows[1].children[2].textContent, '20');
  assert.equal(rows[2].children[1].textContent, '"c"');
  assert.equal(rows[2].children[2].textContent, '—');
  assert.equal(rows[2].children[2].getAttribute('data-missing'), 'true');
  assert.equal(rows[0].children[1].getAttribute('data-kind'), 'string');
  assert.equal(rows[1].children[2].getAttribute('data-kind'), 'number');
  assert.equal(rows[0].children[0].querySelector('[data-query-path]').getAttribute('data-query-path'), '$.items[0]');

  fireEvent.click(treeButton);
  await waitFor(() => assert.ok(panel.querySelector('[data-json-tree-query-tree]')));
  assert.equal(Boolean(panel.querySelector('[data-json-tree-query-table]')), false);
  assert.equal(panel.getAttribute('data-query-view'), 'tree');

  fireEvent.click(tableButton);
  const locate = await waitFor(() => {
    const button = panel.querySelector('tbody tr[data-query-table-row="1"] [data-query-path]');
    assert.ok(button);
    return button;
  });
  fireEvent.click(locate);
  await waitFor(() => {
    const mainRows = Array.from(container.querySelectorAll('.json-tree-kit-row'));
    const selected = mainRows.find((row) => row.getAttribute('data-selected') === 'true');
    assert.ok(selected);
    assert.equal(selected.getAttribute('data-branch'), 'true');
    assert.equal(selected.getAttribute('data-open'), 'true');
    const depth = Number(selected.getAttribute('data-depth'));
    const childText = mainRows
      .slice(mainRows.indexOf(selected) + 1)
      .filter((row) => Number(row.getAttribute('data-depth')) > depth)
      .map((row) => row.textContent)
      .join(' | ');
    assert.match(childText, /price/);
    assert.match(childText, /20/);
  });
  assert.equal(
    container.querySelector('[data-json-tree-query-table] tbody tr[data-query-table-row="1"] [data-query-path]') ===
      locate,
    true,
  );
});

test('a single array match expands into one table row per element with indexed paths', async () => {
  const { container } = mount({
    orders: [
      {
        id: 'o1',
        lines: [
          { sku: 'x', qty: 2 },
          { sku: 'y', qty: 1 },
        ],
      },
    ],
  });
  const input = await waitFor(() => container.querySelector('[data-json-tree-query-input]'));
  fireEvent.change(input, { target: { value: '$.orders[*].lines' } });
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
  const headers = Array.from(table.querySelectorAll('thead th'))
    .slice(1)
    .map((th) => th.textContent);
  assert.deepEqual(headers, ['sku', 'qty']);
  const rows = Array.from(table.querySelectorAll('tbody tr'));
  assert.deepEqual(
    rows.map((row) => row.querySelector('[data-query-path]').getAttribute('data-query-path')),
    ['$.orders[0].lines[0]', '$.orders[0].lines[1]'],
  );
  assert.deepEqual(
    rows.map((row) => row.children[1].textContent),
    ['"x"', '"y"'],
  );
  assert.deepEqual(
    rows.map((row) => row.children[2].textContent),
    ['2', '1'],
  );
});

test('scalar query results offer a value column table while empty results stay message-only', async () => {
  const { container } = mount({
    items: [
      { name: 'a', price: 5 },
      { name: 'b', price: 20 },
    ],
  });
  const input = await waitFor(() => container.querySelector('[data-json-tree-query-input]'));
  fireEvent.change(input, { target: { value: '$.items[*].name' } });
  await waitFor(() => assert.ok(container.querySelector('[data-json-tree-query-tree]')));
  let panel = container.querySelector('[data-json-tree-query]');
  assert.equal(panel.getAttribute('data-query-view'), 'tree');
  const tableButton = panel.querySelector('[data-json-tree-query-view="table"]');
  const treeButton = panel.querySelector('[data-json-tree-query-view="tree"]');
  assert.ok(tableButton);
  assert.ok(treeButton);
  assert.equal(tableButton.getAttribute('aria-pressed'), 'false');
  assert.equal(Boolean(panel.querySelector('[data-json-tree-query-table]')), false);

  fireEvent.click(tableButton);
  const table = await waitFor(() => {
    const element = panel.querySelector('[data-json-tree-query-table] table');
    assert.ok(element);
    return element;
  });
  assert.equal(panel.getAttribute('data-query-view'), 'table');
  assert.equal(Boolean(panel.querySelector('[data-json-tree-query-tree]')), false);
  assert.equal(tableButton.getAttribute('aria-pressed'), 'true');
  assert.deepEqual(
    Array.from(table.querySelectorAll('thead th')).map((th) => th.getAttribute('data-query-table-column')),
    [null, 'value'],
  );
  const rows = Array.from(table.querySelectorAll('tbody tr'));
  assert.deepEqual(
    rows.map((row) => row.children[0].textContent),
    ['$.items[0].name', '$.items[1].name'],
  );
  assert.deepEqual(
    rows.map((row) => row.children[1].textContent),
    ['"a"', '"b"'],
  );
  assert.deepEqual(
    rows.map((row) => row.children[1].getAttribute('data-kind')),
    ['string', 'string'],
  );
  assert.equal(rows[0].children[1].getAttribute('data-missing'), null);
  assert.equal(
    rows[0].children[0].querySelector('[data-query-path]').getAttribute('data-query-path'),
    '$.items[0].name',
  );

  fireEvent.click(treeButton);
  await waitFor(() => assert.ok(panel.querySelector('[data-json-tree-query-tree]')));
  assert.equal(Boolean(panel.querySelector('[data-json-tree-query-table]')), false);

  fireEvent.change(input, { target: { value: '$.items[?(@.price > 100)]' } });
  await waitFor(() => assert.match(panel.textContent, /No match|没有匹配/));
  panel = container.querySelector('[data-json-tree-query]');
  assert.equal(Boolean(panel.querySelector('[data-json-tree-query-view]')), false);
  assert.equal(Boolean(panel.querySelector('[data-json-tree-query-table]')), false);
});

test('query table caps only displayed rows and keeps wide nested columns collapsed', async () => {
  const items = Array.from({ length: 205 }, (_, i) => ({
    index: i,
    wide: Object.fromEntries(Array.from({ length: 120 }, (__, j) => ['k' + j, j])),
  }));
  const { container } = mount({ items });
  const input = await waitFor(() => container.querySelector('[data-json-tree-query-input]'));
  fireEvent.change(input, { target: { value: '$.items' } });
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
  assert.equal(table.querySelectorAll('tbody tr').length, 200);
  assert.equal(table.querySelectorAll('thead th').length, 3);
  const note = panel.querySelector('[data-query-table-truncated]');
  assert.ok(note);
  assert.match(note.textContent, /rows are shown/);
  assert.doesNotMatch(note.textContent, /columns are shown/);
  assert.match(panel.querySelector('[data-query-table-rows]').textContent, /^205\b/);
});

test('query panel shows a readable error for malformed expressions', async () => {
  const { container } = mount({ a: 1 });
  const input = await waitFor(() => container.querySelector('[data-json-tree-query-input]'));
  fireEvent.change(input, { target: { value: '$.a[' } });
  await waitFor(() => {
    const panel = container.querySelector('[data-json-tree-query]');
    assert.ok(panel);
    assert.ok(panel.querySelector('[data-error="true"]'));
  });
});

test('query syntax help opens from the rightmost ? icon and Escape closes only the help', async () => {
  const { container } = mount({
    items: [
      { name: 'a', price: 5 },
      { name: 'b', price: 20 },
    ],
  });
  const input = await waitFor(() => container.querySelector('[data-json-tree-query-input]'));
  fireEvent.change(input, { target: { value: '$.items[*].name' } });
  const box = input.parentElement;
  const help = box.querySelector('[data-json-tree-query-help]');
  assert.ok(help);
  assert.ok(help.querySelector('svg'));
  assert.equal(help.textContent.trim(), '');
  assert.equal(box.lastElementChild === help, true);
  assert.equal(help.getAttribute('aria-expanded'), 'false');
  fireEvent.click(help);
  await waitFor(() => assert.ok(container.querySelector('[data-json-tree-query-help-panel]')));
  const panel = container.querySelector('[data-json-tree-query-help-panel]');
  assert.equal(help.getAttribute('aria-expanded'), 'true');
  for (const token of [
    '$.key',
    '[*]',
    '[0:2]',
    '..key',
    '[?(@.price > 10)]',
    '@.field',
    '&&',
    '||',
    '==',
    'true',
    'null',
  ]) {
    assert.ok(panel.textContent.includes(token), 'help lists ' + token);
  }
  const extended = panel.querySelector('[data-json-tree-query-help-ext="true"]');
  assert.ok(extended, 'help includes an extended-syntax section');
  const extendedIds = Array.from(extended.querySelectorAll('[data-query-help-ext]')).map((item) =>
    item.getAttribute('data-query-help-ext'),
  );
  assert.deepEqual(extendedIds, ['regex', 'function', 'root-ref', 'in', 'recursive']);
  const samples = (id) =>
    Array.from(extended.querySelectorAll('[data-query-help-ext="' + id + '"] [data-query-help-example]')).map(
      (item) => item.textContent,
    );
  assert.deepEqual(samples('regex'), ['@.title =~ /^A/', '@.title !~ /draft/i']);
  assert.deepEqual(samples('function'), [
    'length(@.tags) > 0',
    '@.tags.length()',
    'count(@.tags[*]) == 2',
    'match(@.name, /^A.*/)',
    'search(@.name, /Ada/)',
    'value(@.tags) == value($.expected)',
    'sum(@.prices) >= 100',
    'avg(@.scores) > 60',
  ]);
  assert.deepEqual(samples('root-ref'), ['@.price < $.maxPrice']);
  assert.deepEqual(samples('in'), ['@.name in ["alpha","beta"]', '@.id in $.allowedIds']);
  assert.deepEqual(samples('recursive'), ['$..[?(@.price < 10)]', '$..[0]', '$..[0:2]']);
  assert.equal(extended.querySelectorAll('[data-query-help-bad], [data-query-help-good]').length, 0);
  for (const sample of extended.querySelectorAll('[data-query-help-example]')) {
    assert.equal(sample.getAttribute('title'), 'Supported');
    assert.equal(sample.getAttribute('aria-label'), 'Supported: ' + sample.textContent);
  }
  assert.match(panel.textContent, /JSONPath syntax & features/i);
  assert.equal(Boolean(panel.querySelector('[data-json-tree-query-help-functions]')), false);
  assert.equal(Boolean(panel.querySelector('[data-query-help-function]')), false);
  assert.doesNotMatch(panel.textContent, /Available functions|Registered custom functions appear below/i);
  fireEvent.keyDown(document, { key: 'Escape' });
  await waitFor(() => assert.equal(Boolean(container.querySelector('[data-json-tree-query-help-panel]')), false));
  assert.equal(input.value, '$.items[*].name');
  assert.equal(help.getAttribute('aria-expanded'), 'false');
});

test('query panel evaluates regex filters, functions, root references and recursive selectors', async () => {
  const { container } = mount({
    max: 10,
    catalog: {
      sections: [
        {
          name: 'fruits',
          things: [
            { title: 'Apricot', price: 4, tags: ['fresh', 'sweet'] },
            { title: 'Blueberry', price: 3, tags: ['sweet'] },
          ],
        },
        {
          name: 'more',
          things: [
            { title: 'Apple', price: 12, tags: ['fresh'] },
            { title: 'Avocado', price: 6, tags: [] },
          ],
        },
      ],
    },
  });
  const input = await waitFor(() => container.querySelector('[data-json-tree-query-input]'));
  const titlesFor = async (expression, expected) => {
    fireEvent.change(input, { target: { value: expression } });
    await waitFor(() => {
      const panel = container.querySelector('[data-json-tree-query]');
      assert.ok(panel, expression);
      assert.equal(Boolean(panel.querySelector('[data-error="true"]')), false, expression);
      const tree = panel.querySelector('[data-json-tree-query-tree]');
      assert.ok(tree, expression);
      const rows = JSON.parse(tree.getAttribute('data-json'));
      assert.deepEqual(
        rows.map((row) => (row.value && typeof row.value === 'object' ? row.value.title : row.value)),
        expected,
        expression,
      );
    });
  };

  await titlesFor('$..[?(@.title =~ /^A/ && @.price < $.max)]', ['Apricot', 'Avocado']);
  await titlesFor('$.catalog.sections[*].things[?(@.title.match("^A.*") && @.tags.length() > 0)]', [
    'Apricot',
    'Apple',
  ]);
  await titlesFor('$..things[0].title', ['Apricot', 'Apple']);
  await titlesFor('$.catalog.sections[*].things[?(length(@.tags) == 1)].title', ['Blueberry', 'Apple']);

  fireEvent.change(input, { target: { value: '$..[?(@.title =~ /A/g)]' } });
  await waitFor(() => {
    const panel = container.querySelector('[data-json-tree-query]');
    assert.ok(panel);
    const error = panel.querySelector('[data-error="true"]');
    assert.ok(error);
    assert.match(error.textContent, /flag "g"/);
  });
});

test('query help lists only custom functions and the query panel evaluates registered functions', async () => {
  const { container } = mount(
    {
      rows: [
        { name: 'Ada', score: 2 },
        { name: 'Bob', score: 3 },
      ],
    },
    {},
    {
      jsonPathFunctions: {
        startsWith: {
          fn: ([text, prefix]) => typeof text === 'string' && text.startsWith(prefix),
          minArgs: 2,
          maxArgs: 2,
          description: { en: 'Prefix test', zh: '前缀测试' },
          example: 'startsWith(@.name, "A")',
        },
        double: { fn: ([value]) => value * 2, minArgs: 1, maxArgs: 1, description: 'Double a number' },
      },
    },
  );
  const input = await waitFor(() => container.querySelector('[data-json-tree-query-input]'));
  fireEvent.change(input, { target: { value: '$.rows[?(startsWith(@.name, "A"))].name' } });
  await waitFor(() => {
    const tree = container.querySelector('[data-json-tree-query-tree]');
    assert.ok(tree);
    assert.deepEqual(
      JSON.parse(tree.getAttribute('data-json')).map((row) => row.value),
      ['Ada'],
    );
  });
  fireEvent.click(container.querySelector('[data-json-tree-query-help]'));
  const panel = await waitFor(() => {
    const element = container.querySelector('[data-json-tree-query-help-panel]');
    assert.ok(element);
    return element;
  });
  const functions = panel.querySelector('[data-json-tree-query-help-functions="true"]');
  assert.ok(functions);
  assert.match(functions.textContent, /^Custom functions/);
  assert.match(panel.textContent, /Registered custom functions appear below\./);
  assert.deepEqual(
    Array.from(functions.querySelectorAll('[data-query-help-function]')).map((item) =>
      item.getAttribute('data-query-help-function'),
    ),
    ['startsWith', 'double'],
  );
  const startsWith = panel.querySelector('[data-query-help-function="startsWith"]');
  assert.ok(startsWith);
  assert.match(startsWith.textContent, /startsWith\(2\)/);
  assert.match(startsWith.textContent, /Prefix test/);
  assert.equal(startsWith.querySelector('[data-query-help-function-example]').textContent, 'startsWith(@.name, "A")');
  const double = panel.querySelector('[data-query-help-function="double"]');
  assert.ok(double);
  assert.match(double.textContent, /double\(1\)/);
  assert.match(double.textContent, /Double a number/);
  assert.equal(Boolean(panel.querySelector('[data-query-help-function="sum"]')), false);
  assert.doesNotMatch(functions.textContent, /built-in/i);
});

test('selecting a node does not add a duplicate Copy JSONPath footer action', async () => {
  const { container } = mount([{ name: 'Ada' }]);
  const tree = await screen.findByRole('tree');
  assert.equal(Boolean(container.querySelector('[data-json-tree-query-copy-jsonpath]')), false);
  const row = within(tree).getByText('"name"').closest('[role="treeitem"]');
  assert.ok(row);
  fireEvent.click(row);
  await waitFor(() => assert.ok(container.querySelector('[data-json-tree-generate-jsonpath]')));
  assert.equal(Boolean(container.querySelector('[data-json-tree-query-copy-jsonpath]')), false);
  assert.doesNotMatch(container.textContent, /Copy JSONPath|复制 JSONPath/);
});

test('Generate JSONPath creates a numeric array filter and applies it to the query', async () => {
  const { container } = mount([{ taxFreeAmount: 5 }, { taxFreeAmount: 150 }]);
  const tree = await screen.findByRole('tree');
  const keys = within(tree).getAllByText('"taxFreeAmount"');
  assert.ok(keys.length >= 2);
  fireEvent.click(keys[0]);
  const generate = await waitFor(() => {
    const button = container.querySelector('[data-json-tree-generate-jsonpath]');
    assert.ok(button);
    return button;
  });
  assert.equal(generate.textContent, 'Generate JSONPath');
  assert.equal(generate.getAttribute('aria-expanded'), 'false');
  fireEvent.click(generate);
  const panel = await waitFor(() => {
    const el = container.querySelector('[data-json-tree-generate-panel]');
    assert.ok(el);
    return el;
  });
  const operator = panel.querySelector('[data-json-tree-generate-op]');
  assert.equal(operator.value, '>');
  const value = panel.querySelector('[data-json-tree-generate-value]');
  assert.ok(value);
  assert.equal(value.value, '');
  const apply = panel.querySelector('[data-json-tree-generate-apply]');
  assert.equal(apply.disabled, true);
  fireEvent.change(value, { target: { value: '100' } });
  const preview = panel.querySelector('[data-json-tree-generate-preview]');
  await waitFor(() => assert.equal(preview.textContent, '$[?(@.taxFreeAmount > 100)].taxFreeAmount'));
  assert.equal(apply.disabled, false);
  fireEvent.click(panel.querySelector('[data-json-tree-generate-mode="element"]'));
  await waitFor(() => assert.equal(preview.textContent, '$[?(@.taxFreeAmount > 100)]'));
  assert.equal(panel.querySelector('[data-json-tree-generate-mode="element"]').getAttribute('aria-pressed'), 'true');
  fireEvent.click(panel.querySelector('[data-json-tree-generate-mode="value"]'));
  await waitFor(() => assert.equal(preview.textContent, '$[?(@.taxFreeAmount > 100)].taxFreeAmount'));
  fireEvent.click(apply);
  await waitFor(() => {
    assert.equal(container.querySelector('[data-find-slot="query-box"]').hidden, false);
    assert.equal(container.querySelector('[data-find-slot="search-box"]').hidden, true);
    assert.equal(container.querySelector('[data-find-mode="query"]').getAttribute('aria-pressed'), 'true');
    const input = container.querySelector('[data-json-tree-query-input]');
    assert.equal(input.value, '$[?(@.taxFreeAmount > 100)].taxFreeAmount');
    const queryPanel = container.querySelector('[data-json-tree-query]');
    assert.ok(queryPanel);
    const tree = queryPanel.querySelector('[data-json-tree-query-tree]');
    assert.ok(tree);
    assert.deepEqual(JSON.parse(tree.getAttribute('data-json')), [{ path: '$[1].taxFreeAmount', value: 150 }]);
    assert.ok(tree.textContent.includes('$[1].taxFreeAmount'));
    assert.equal(Boolean(queryPanel.querySelector('[data-query-path]')), false);
  });
  assert.equal(Boolean(container.querySelector('[data-json-tree-generate-panel]')), false);
});

test('Generate JSONPath adapts to string, boolean and null values, including nested paths', async () => {
  const { container } = mount({ items: [{ name: 'Ada', active: true, note: null }] });
  const tree = await screen.findByRole('tree');
  const index = Array.from(tree.querySelectorAll('.json-tree-kit-index')).find((el) => el.textContent === '0');
  assert.ok(index);
  fireEvent.click(index.closest('[role="treeitem"]'));
  await waitFor(() => assert.ok(within(tree).getByText('"name"')));
  fireEvent.click(within(tree).getByText('"name"'));
  await waitFor(() => assert.ok(container.querySelector('[data-json-tree-generate-jsonpath]')));
  fireEvent.click(container.querySelector('[data-json-tree-generate-jsonpath]'));
  let panel = await waitFor(() => {
    const el = container.querySelector('[data-json-tree-generate-panel]');
    assert.ok(el);
    return el;
  });
  const options = (root) =>
    Array.from(root.querySelectorAll('[data-json-tree-generate-op] option')).map((el) => el.value);
  assert.deepEqual(options(panel), ['>', '>=', '<', '<=', '==', '!=', '=~', '!~', 'in']);
  assert.equal(panel.querySelector('[data-json-tree-generate-op]').value, '==');
  let value = panel.querySelector('[data-json-tree-generate-value]');
  assert.ok(value);
  assert.equal(value.tagName, 'INPUT');
  assert.equal(value.type, 'text');
  fireEvent.change(value, { target: { value: 'Ada' } });
  await waitFor(() =>
    assert.equal(
      panel.querySelector('[data-json-tree-generate-preview]').textContent,
      '$.items[?(@.name == "Ada")].name',
    ),
  );
  fireEvent.click(within(tree).getByText('"active"'));
  await waitFor(() => assert.equal(Boolean(container.querySelector('[data-json-tree-generate-panel]')), false));
  fireEvent.click(container.querySelector('[data-json-tree-generate-jsonpath]'));
  panel = await waitFor(() => {
    const el = container.querySelector('[data-json-tree-generate-panel]');
    assert.ok(el);
    return el;
  });
  assert.deepEqual(options(panel), ['==', '!=']);
  value = panel.querySelector('[data-json-tree-generate-value]');
  assert.ok(value);
  assert.equal(value.tagName, 'SELECT');
  assert.equal(value.value, 'true');
  await waitFor(() =>
    assert.equal(
      panel.querySelector('[data-json-tree-generate-preview]').textContent,
      '$.items[?(@.active == true)].active',
    ),
  );
  fireEvent.click(within(tree).getByText('"note"'));
  await waitFor(() => assert.equal(Boolean(container.querySelector('[data-json-tree-generate-panel]')), false));
  fireEvent.click(container.querySelector('[data-json-tree-generate-jsonpath]'));
  panel = await waitFor(() => {
    const el = container.querySelector('[data-json-tree-generate-panel]');
    assert.ok(el);
    return el;
  });
  assert.equal(Boolean(panel.querySelector('[data-json-tree-generate-value]')), false);
  assert.equal(panel.querySelector('[data-json-tree-generate-preview]').textContent, '$.items[?(@.note == null)].note');
  assert.equal(panel.querySelector('[data-json-tree-generate-apply]').disabled, false);
});

test('Generate JSONPath builds set membership filters and custom return fields', async () => {
  const { container } = mount({
    items: [
      { name: 'alpha', sub: { x: 1 } },
      { name: 'beta', sub: { x: 2 } },
      { name: 'gamma', sub: { x: 3 } },
      { name: 'alpha', sub: { x: 4 } },
    ],
  });
  const tree = await screen.findByRole('tree');
  const index = Array.from(tree.querySelectorAll('.json-tree-kit-index')).find((el) => el.textContent === '0');
  assert.ok(index);
  fireEvent.click(index.closest('[role="treeitem"]'));
  await waitFor(() => assert.ok(within(tree).getByText('"name"')));
  fireEvent.click(within(tree).getByText('"name"'));
  const generate = await waitFor(() => {
    const button = container.querySelector('[data-json-tree-generate-jsonpath]');
    assert.ok(button);
    return button;
  });
  fireEvent.click(generate);
  const panel = await waitFor(() => {
    const el = container.querySelector('[data-json-tree-generate-panel]');
    assert.ok(el);
    return el;
  });
  const operator = panel.querySelector('[data-json-tree-generate-op]');
  assert.deepEqual(
    Array.from(operator.options).map((el) => el.value),
    ['>', '>=', '<', '<=', '==', '!=', '=~', '!~', 'in'],
  );
  fireEvent.change(operator, { target: { value: 'in' } });
  const values = await waitFor(() => {
    const el = panel.querySelector('[data-json-tree-generate-values]');
    assert.ok(el);
    return el;
  });
  assert.equal(values.tagName, 'TEXTAREA');
  assert.equal(Boolean(panel.querySelector('[data-json-tree-generate-value]')), false);
  const preview = () => panel.querySelector('[data-json-tree-generate-preview]').textContent;
  const apply = panel.querySelector('[data-json-tree-generate-apply]');
  assert.equal(preview(), '—');
  assert.equal(apply.disabled, true);
  fireEvent.change(values, { target: { value: ' alpha \nbeta\n\nalpha\n' } });
  await waitFor(() => assert.equal(preview(), '$.items[?(@.name in ["alpha","beta"])].name'));
  assert.equal(apply.disabled, false);
  assert.equal(Boolean(panel.querySelector('[data-json-tree-generate-values-error]')), false);
  fireEvent.click(panel.querySelector('[data-json-tree-generate-mode="custom"]'));
  const returnInput = await waitFor(() => {
    const el = panel.querySelector('[data-json-tree-generate-return-input]');
    assert.ok(el);
    return el;
  });
  assert.equal(returnInput.value, 'name');
  assert.equal(preview(), '$.items[?(@.name in ["alpha","beta"])].name');
  fireEvent.change(returnInput, { target: { value: 'sub.x' } });
  await waitFor(() => assert.equal(preview(), '$.items[?(@.name in ["alpha","beta"])].sub.x'));
  assert.equal(apply.disabled, false);
  fireEvent.change(returnInput, { target: { value: 'sub[x]' } });
  await waitFor(() => {
    assert.equal(preview(), '—');
    assert.ok(panel.querySelector('[data-json-tree-generate-return-error]'));
    assert.equal(returnInput.getAttribute('aria-invalid'), 'true');
    assert.equal(apply.disabled, true);
  });
  fireEvent.change(returnInput, { target: { value: 'sub.x' } });
  await waitFor(() => {
    assert.equal(preview(), '$.items[?(@.name in ["alpha","beta"])].sub.x');
    assert.equal(Boolean(panel.querySelector('[data-json-tree-generate-return-error]')), false);
    assert.equal(returnInput.getAttribute('aria-invalid'), 'false');
    assert.equal(apply.disabled, false);
  });
  fireEvent.click(apply);
  await waitFor(() => {
    const queryTree = container.querySelector('[data-json-tree-query-tree]');
    assert.ok(queryTree);
    assert.deepEqual(JSON.parse(queryTree.getAttribute('data-json')), [
      { path: '$.items[0].sub.x', value: 1 },
      { path: '$.items[1].sub.x', value: 2 },
      { path: '$.items[3].sub.x', value: 4 },
    ]);
  });
});

test('Generate JSONPath validates numeric values for set membership', async () => {
  const { container } = mount([{ taxFreeAmount: 5 }, { taxFreeAmount: 15 }]);
  const tree = await screen.findByRole('tree');
  fireEvent.click(within(tree).getAllByText('"taxFreeAmount"')[0]);
  fireEvent.click(
    await waitFor(() => {
      const button = container.querySelector('[data-json-tree-generate-jsonpath]');
      assert.ok(button);
      return button;
    }),
  );
  const panel = await waitFor(() => {
    const el = container.querySelector('[data-json-tree-generate-panel]');
    assert.ok(el);
    return el;
  });
  fireEvent.change(panel.querySelector('[data-json-tree-generate-op]'), { target: { value: 'in' } });
  const values = await waitFor(() => {
    const el = panel.querySelector('[data-json-tree-generate-values]');
    assert.ok(el);
    return el;
  });
  const preview = () => panel.querySelector('[data-json-tree-generate-preview]').textContent;
  const apply = panel.querySelector('[data-json-tree-generate-apply]');
  fireEvent.change(values, { target: { value: '5\nabc' } });
  await waitFor(() => {
    assert.equal(preview(), '—');
    assert.ok(panel.querySelector('[data-json-tree-generate-values-error]'));
    assert.equal(apply.disabled, true);
  });
  fireEvent.change(values, { target: { value: '5\n10.5\n5' } });
  await waitFor(() => {
    assert.equal(preview(), '$[?(@.taxFreeAmount in [5,10.5])].taxFreeAmount');
    assert.equal(Boolean(panel.querySelector('[data-json-tree-generate-values-error]')), false);
    assert.equal(apply.disabled, false);
  });
  fireEvent.click(apply);
  await waitFor(() => {
    const queryTree = container.querySelector('[data-json-tree-query-tree]');
    assert.ok(queryTree);
    assert.deepEqual(JSON.parse(queryTree.getAttribute('data-json')), [{ path: '$[0].taxFreeAmount', value: 5 }]);
  });
});

test('Generate JSONPath supports regex operators with validation', async () => {
  const { container } = mount([{ name: 'Ada' }, { name: 'adams' }, { name: 'Bob' }]);
  const tree = await screen.findByRole('tree');
  fireEvent.click(within(tree).getAllByText('"name"')[0]);
  fireEvent.click(
    await waitFor(() => {
      const button = container.querySelector('[data-json-tree-generate-jsonpath]');
      assert.ok(button);
      return button;
    }),
  );
  const panel = await waitFor(() => {
    const el = container.querySelector('[data-json-tree-generate-panel]');
    assert.ok(el);
    return el;
  });
  const operator = panel.querySelector('[data-json-tree-generate-op]');
  const preview = () => panel.querySelector('[data-json-tree-generate-preview]').textContent;
  const apply = panel.querySelector('[data-json-tree-generate-apply]');
  fireEvent.change(operator, { target: { value: '=~' } });
  const value = await waitFor(() => {
    const el = panel.querySelector('[data-json-tree-generate-value]');
    assert.ok(el);
    return el;
  });
  assert.equal(value.placeholder, 'e.g. /^Ada/i or ^Ada');
  fireEvent.change(value, { target: { value: '^A' } });
  await waitFor(() => assert.equal(preview(), '$[?(@.name =~ /^A/)].name'));
  assert.equal(apply.disabled, false);
  fireEvent.change(value, { target: { value: '/(/' } });
  await waitFor(() => {
    assert.equal(preview(), '—');
    assert.ok(panel.querySelector('[data-json-tree-generate-pattern-error]'));
    assert.equal(value.getAttribute('aria-invalid'), 'true');
    assert.equal(apply.disabled, true);
  });
  fireEvent.change(value, { target: { value: '/^a/i' } });
  await waitFor(() => {
    assert.equal(preview(), '$[?(@.name =~ /^a/i)].name');
    assert.equal(Boolean(panel.querySelector('[data-json-tree-generate-pattern-error]')), false);
    assert.equal(value.getAttribute('aria-invalid'), 'false');
    assert.equal(apply.disabled, false);
  });
  fireEvent.change(operator, { target: { value: '!~' } });
  await waitFor(() => assert.equal(preview(), '$[?(@.name !~ /^a/i)].name'));
  fireEvent.click(apply);
  await waitFor(() => {
    const queryTree = container.querySelector('[data-json-tree-query-tree]');
    assert.ok(queryTree);
    assert.deepEqual(JSON.parse(queryTree.getAttribute('data-json')), [{ path: '$[2].name', value: 'Bob' }]);
  });
});

test('Generate JSONPath compares against field references and searches recursive descendants', async () => {
  const { container } = mount({
    items: [
      { name: 'alpha', sub: { x: 1 }, parts: [{ name: 'gamma', sub: { x: 3 } }] },
      { name: 'beta', sub: { x: 2 }, parts: [{ name: 'alpha', sub: { x: 4 } }] },
    ],
    config: { allowed: ['alpha', 'gamma'] },
  });
  const tree = await screen.findByRole('tree');
  const index = Array.from(tree.querySelectorAll('.json-tree-kit-index')).find((el) => el.textContent === '0');
  assert.ok(index);
  fireEvent.click(index.closest('[role="treeitem"]'));
  await waitFor(() => assert.ok(within(tree).getByText('"name"')));
  fireEvent.click(within(tree).getByText('"name"'));
  fireEvent.click(
    await waitFor(() => {
      const button = container.querySelector('[data-json-tree-generate-jsonpath]');
      assert.ok(button);
      return button;
    }),
  );
  const panel = await waitFor(() => {
    const el = container.querySelector('[data-json-tree-generate-panel]');
    assert.ok(el);
    return el;
  });
  const preview = () => panel.querySelector('[data-json-tree-generate-preview]').textContent;
  const apply = panel.querySelector('[data-json-tree-generate-apply]');
  fireEvent.change(panel.querySelector('[data-json-tree-generate-op]'), { target: { value: 'in' } });
  fireEvent.click(
    await waitFor(() => {
      const button = panel.querySelector('[data-json-tree-generate-source="reference"]');
      assert.ok(button);
      return button;
    }),
  );
  const reference = await waitFor(() => {
    const input = panel.querySelector('[data-json-tree-generate-reference]');
    assert.ok(input);
    return input;
  });
  assert.equal(Boolean(panel.querySelector('[data-json-tree-generate-values]')), false);
  fireEvent.change(reference, { target: { value: 'config.allowed' } });
  await waitFor(() => assert.equal(preview(), '$.items[?(@.name in $.config.allowed)].name'));
  assert.equal(apply.disabled, false);
  fireEvent.click(panel.querySelector('[data-json-tree-generate-recursive="true"]'));
  await waitFor(() => {
    assert.equal(preview(), '$.items..[?(@.name in $.config.allowed)].name');
    assert.equal(
      panel.querySelector('[data-json-tree-generate-recursive="true"]').getAttribute('aria-pressed'),
      'true',
    );
  });
  fireEvent.change(reference, { target: { value: 'items[' } });
  await waitFor(() => {
    assert.equal(preview(), '—');
    assert.ok(panel.querySelector('[data-json-tree-generate-reference-error]'));
    assert.equal(reference.getAttribute('aria-invalid'), 'true');
    assert.equal(apply.disabled, true);
  });
  fireEvent.change(reference, { target: { value: 'config.allowed' } });
  await waitFor(() => {
    assert.equal(preview(), '$.items..[?(@.name in $.config.allowed)].name');
    assert.equal(Boolean(panel.querySelector('[data-json-tree-generate-reference-error]')), false);
    assert.equal(reference.getAttribute('aria-invalid'), 'false');
  });
  fireEvent.click(panel.querySelector('[data-json-tree-generate-mode="custom"]'));
  const returnInput = await waitFor(() => {
    const input = panel.querySelector('[data-json-tree-generate-return-input]');
    assert.ok(input);
    return input;
  });
  fireEvent.change(returnInput, { target: { value: 'sub.x' } });
  await waitFor(() => assert.equal(preview(), '$.items..[?(@.name in $.config.allowed)].sub.x'));
  fireEvent.click(apply);
  await waitFor(() => {
    const queryTree = container.querySelector('[data-json-tree-query-tree]');
    assert.ok(queryTree);
    assert.deepEqual(JSON.parse(queryTree.getAttribute('data-json')), [
      { path: '$.items[0].sub.x', value: 1 },
      { path: '$.items[0].parts[0].sub.x', value: 3 },
      { path: '$.items[1].parts[0].sub.x', value: 4 },
    ]);
  });
});

test('Generate JSONPath applies built-in functions with result-aware inputs', async () => {
  const { container } = mount({
    items: [
      { name: 'Ada', active: true },
      { name: 'Bo', active: false },
      { name: 'adam', active: true },
    ],
  });
  const tree = await screen.findByRole('tree');
  const index = Array.from(tree.querySelectorAll('.json-tree-kit-index')).find((el) => el.textContent === '0');
  assert.ok(index);
  fireEvent.click(index.closest('[role="treeitem"]'));
  await waitFor(() => assert.ok(within(tree).getByText('"name"')));
  fireEvent.click(within(tree).getByText('"name"'));
  fireEvent.click(
    await waitFor(() => {
      const button = container.querySelector('[data-json-tree-generate-jsonpath]');
      assert.ok(button);
      return button;
    }),
  );
  const panel = await waitFor(() => {
    const el = container.querySelector('[data-json-tree-generate-panel]');
    assert.ok(el);
    return el;
  });
  const preview = () => panel.querySelector('[data-json-tree-generate-preview]').textContent;
  const apply = panel.querySelector('[data-json-tree-generate-apply]');
  const fn = panel.querySelector('[data-json-tree-generate-function]');
  assert.ok(fn);
  assert.equal(fn.value, '');
  assert.deepEqual(
    Array.from(fn.options).map((el) => el.value),
    ['', 'length', 'match', 'search', 'value'],
  );
  assert.equal(Boolean(panel.querySelector('[data-json-tree-generate-function-hint]')), false);
  fireEvent.change(fn, { target: { value: 'value' } });
  await waitFor(() =>
    assert.equal(
      panel.querySelector('[data-json-tree-generate-function-hint]').textContent,
      'Returns the argument value unchanged; a missing path stays missing. == / != compare arrays and objects structurally.',
    ),
  );
  let value = panel.querySelector('[data-json-tree-generate-value]');
  assert.equal(value.type, 'text');
  fireEvent.change(value, { target: { value: 'Ada' } });
  await waitFor(() => assert.equal(preview(), '$.items[?(value(@.name) == "Ada")].name'));
  fireEvent.change(fn, { target: { value: 'length' } });
  await waitFor(() => {
    value = panel.querySelector('[data-json-tree-generate-value]');
    assert.equal(value.type, 'number');
    assert.equal(value.value, '');
    assert.equal(panel.querySelector('[data-json-tree-generate-op]').value, '==');
    assert.deepEqual(
      Array.from(panel.querySelector('[data-json-tree-generate-op]').options).map((el) => el.value),
      ['>', '>=', '<', '<=', '==', '!=', 'in'],
    );
    assert.equal(preview(), '—');
  });
  fireEvent.change(value, { target: { value: '3' } });
  await waitFor(() => assert.equal(preview(), '$.items[?(length(@.name) == 3)].name'));
  assert.equal(apply.disabled, false);
  fireEvent.click(apply);
  await waitFor(() => {
    const queryTree = container.querySelector('[data-json-tree-query-tree]');
    assert.ok(queryTree);
    assert.deepEqual(JSON.parse(queryTree.getAttribute('data-json')), [{ path: '$.items[0].name', value: 'Ada' }]);
  });
});

test('Generate JSONPath builds match and search predicates with regex validation', async () => {
  const { container } = mount([{ name: 'Ada' }, { name: 'adams' }, { name: 'Bob' }]);
  const tree = await screen.findByRole('tree');
  fireEvent.click(within(tree).getAllByText('"name"')[0]);
  fireEvent.click(
    await waitFor(() => {
      const button = container.querySelector('[data-json-tree-generate-jsonpath]');
      assert.ok(button);
      return button;
    }),
  );
  const panel = await waitFor(() => {
    const el = container.querySelector('[data-json-tree-generate-panel]');
    assert.ok(el);
    return el;
  });
  const preview = () => panel.querySelector('[data-json-tree-generate-preview]').textContent;
  const apply = panel.querySelector('[data-json-tree-generate-apply]');
  const fn = panel.querySelector('[data-json-tree-generate-function]');
  fireEvent.change(fn, { target: { value: 'match' } });
  await waitFor(() => {
    assert.equal(Boolean(panel.querySelector('[data-json-tree-generate-op]')), false);
    assert.equal(Boolean(panel.querySelector('[data-json-tree-generate-source]')), false);
  });
  const value = panel.querySelector('[data-json-tree-generate-value]');
  assert.equal(value.type, 'text');
  assert.equal(value.placeholder, 'e.g. /^Ada/i or ^Ada');
  assert.equal(preview(), '—');
  assert.equal(apply.disabled, true);
  fireEvent.change(value, { target: { value: '^A.*' } });
  await waitFor(() => assert.equal(preview(), '$[?(match(@.name, /^A.*/))].name'));
  assert.equal(apply.disabled, false);
  fireEvent.change(value, { target: { value: '/(/' } });
  await waitFor(() => {
    assert.equal(preview(), '—');
    assert.ok(panel.querySelector('[data-json-tree-generate-pattern-error]'));
    assert.equal(apply.disabled, true);
  });
  fireEvent.change(fn, { target: { value: 'search' } });
  await waitFor(() => assert.equal(Boolean(panel.querySelector('[data-json-tree-generate-op]')), false));
  fireEvent.change(value, { target: { value: 'da' } });
  await waitFor(() => assert.equal(preview(), '$[?(search(@.name, /da/))].name'));
  assert.equal(apply.disabled, false);
  fireEvent.click(apply);
  await waitFor(() => {
    const queryTree = container.querySelector('[data-json-tree-query-tree]');
    assert.ok(queryTree);
    assert.deepEqual(JSON.parse(queryTree.getAttribute('data-json')), [
      { path: '$[0].name', value: 'Ada' },
      { path: '$[1].name', value: 'adams' },
    ]);
  });
});

test('Generate JSONPath applies length and aggregate functions to container nodes', async () => {
  const { container } = mount({
    items: [
      { name: 'Ada', tags: ['a', 'b'], scores: [10, 20], meta: { x: 1, y: 2 } },
      { name: 'Bo', tags: ['a'], scores: [5, 5], meta: { x: 1 } },
      { name: 'adam', tags: ['a', 'b', 'c'], scores: [3, 4], meta: { x: 1 } },
    ],
  });
  const tree = await screen.findByRole('tree');
  const index = Array.from(tree.querySelectorAll('.json-tree-kit-index')).find((el) => el.textContent === '0');
  assert.ok(index);
  fireEvent.click(index.closest('[role="treeitem"]'));
  await waitFor(() => assert.ok(within(tree).getByText('"tags"')));
  fireEvent.click(within(tree).getByText('"tags"'));
  fireEvent.click(
    await waitFor(() => {
      const button = container.querySelector('[data-json-tree-generate-jsonpath]');
      assert.ok(button);
      return button;
    }),
  );
  let panel = await waitFor(() => {
    const el = container.querySelector('[data-json-tree-generate-panel]');
    assert.ok(el);
    return el;
  });
  const preview = () => panel.querySelector('[data-json-tree-generate-preview]').textContent;
  let fn = panel.querySelector('[data-json-tree-generate-function]');
  assert.equal(fn.value, 'length');
  assert.deepEqual(
    Array.from(fn.options).map((el) => el.value),
    ['length'],
  );
  assert.equal(panel.querySelector('[data-json-tree-generate-op]').value, '>');
  let value = panel.querySelector('[data-json-tree-generate-value]');
  assert.equal(value.type, 'number');
  fireEvent.change(value, { target: { value: '1' } });
  await waitFor(() => assert.equal(preview(), '$.items[?(length(@.tags) > 1)].tags'));
  fireEvent.click(panel.querySelector('[data-json-tree-generate-recursive="true"]'));
  await waitFor(() => assert.equal(preview(), '$.items..[?(length(@.tags) > 1)].tags'));
  fireEvent.click(panel.querySelector('[data-json-tree-generate-recursive="false"]'));
  await waitFor(() => assert.equal(preview(), '$.items[?(length(@.tags) > 1)].tags'));
  fireEvent.click(panel.querySelector('[data-json-tree-generate-apply]'));
  await waitFor(() => {
    const queryTree = container.querySelector('[data-json-tree-query-tree]');
    assert.ok(queryTree);
    assert.deepEqual(JSON.parse(queryTree.getAttribute('data-json')), [
      { path: '$.items[0].tags', value: ['a', 'b'] },
      { path: '$.items[2].tags', value: ['a', 'b', 'c'] },
    ]);
  });
  fireEvent.click(within(tree).getByText('"scores"'));
  await waitFor(() => assert.equal(Boolean(container.querySelector('[data-json-tree-generate-panel]')), false));
  fireEvent.click(container.querySelector('[data-json-tree-generate-jsonpath]'));
  panel = await waitFor(() => {
    const el = container.querySelector('[data-json-tree-generate-panel]');
    assert.ok(el);
    return el;
  });
  fn = panel.querySelector('[data-json-tree-generate-function]');
  assert.equal(fn.value, 'length');
  assert.deepEqual(
    Array.from(fn.options).map((el) => el.value),
    ['length', 'sum', 'min', 'max', 'avg'],
  );
  fireEvent.change(fn, { target: { value: 'sum' } });
  value = panel.querySelector('[data-json-tree-generate-value]');
  assert.equal(value.value, '');
  fireEvent.change(value, { target: { value: '20' } });
  await waitFor(() => assert.equal(preview(), '$.items[?(sum(@.scores) > 20)].scores'));
  fireEvent.click(panel.querySelector('[data-json-tree-generate-apply]'));
  await waitFor(() => {
    const queryTree = container.querySelector('[data-json-tree-query-tree]');
    assert.ok(queryTree);
    assert.deepEqual(JSON.parse(queryTree.getAttribute('data-json')), [{ path: '$.items[0].scores', value: [10, 20] }]);
  });
  fireEvent.click(within(tree).getByText('"meta"'));
  await waitFor(() => assert.equal(Boolean(container.querySelector('[data-json-tree-generate-panel]')), false));
  fireEvent.click(container.querySelector('[data-json-tree-generate-jsonpath]'));
  panel = await waitFor(() => {
    const el = container.querySelector('[data-json-tree-generate-panel]');
    assert.ok(el);
    return el;
  });
  fn = panel.querySelector('[data-json-tree-generate-function]');
  assert.equal(fn.value, 'length');
  assert.deepEqual(
    Array.from(fn.options).map((el) => el.value),
    ['length'],
  );
  value = panel.querySelector('[data-json-tree-generate-value]');
  fireEvent.change(value, { target: { value: '1' } });
  await waitFor(() => assert.equal(preview(), '$.items[?(length(@.meta) > 1)].meta'));
});

test('export bar offers all scopes and formats, with CSV flattening opt-in for arrays', async () => {
  const { container } = mount([
    { a: 1, b: { c: 'x' } },
    { a: 2, b: { c: 'y' } },
  ]);
  const select = await waitFor(() => container.querySelector('[data-export-format]'));
  const options = Array.from(select.querySelectorAll('option')).map((el) => el.value);
  assert.deepEqual(options, ['json-pretty', 'json-min', 'jsonl', 'ndjson', 'csv', 'tsv', 'yaml']);
  const scope = container.querySelector('[data-export-scope]');
  assert.ok(scope);
  assert.deepEqual(
    Array.from(scope.querySelectorAll('option')).map((el) => el.value),
    ['document', 'selection', 'table'],
  );
  assert.equal(Boolean(container.querySelector('[data-export-flatten]')), false);
  assert.equal(Boolean(container.querySelector('[data-export-csv-hint]')), false);
  fireEvent.change(select, { target: { value: 'csv' } });
  const flatten = await waitFor(() => {
    const current = container.querySelector('[data-export-flatten]');
    assert.ok(current);
    return current;
  });
  assert.equal(flatten.type, 'checkbox');
  assert.equal(flatten.disabled, false);
  fireEvent.click(flatten);
  await waitFor(() => assert.equal(flatten.checked, true));
  fireEvent.change(select, { target: { value: 'tsv' } });
  await waitFor(() => assert.equal(Boolean(container.querySelector('[data-export-flatten]')), false));
  assert.ok(container.querySelector('[data-export-copy]'));
  assert.ok(container.querySelector('[data-export-download]'));
});

test('export bar disables CSV/TSV for a single object and enables them for a selected array', async () => {
  const clipboard = captureClipboard();
  try {
    const content = {
      a: 1,
      users: [
        { id: 1, name: 'Ada' },
        { id: 2, name: 'Bob' },
      ],
    };
    const { container } = mount(content);
    const select = await waitFor(() => container.querySelector('[data-export-format]'));
    const option = (value) => select.querySelector(`option[value="${value}"]`);
    assert.equal(option('csv').disabled, true);
    assert.equal(option('tsv').disabled, true);
    assert.equal(option('json-pretty').disabled, false);
    assert.match(option('csv').textContent, /needs array\/table scope/i);
    assert.match(option('tsv').textContent, /needs array\/table scope/i);
    assert.match(select.getAttribute('title'), /single object or scalar/i);
    assert.match(select.getAttribute('title'), /JSON\/YAML/);
    assert.equal(Boolean(container.querySelector('[data-export-csv-hint]')), false);
    assert.equal(Boolean(container.querySelector('[data-export-flatten]')), false);

    fireEvent.change(select, { target: { value: 'json-min' } });
    fireEvent.click(container.querySelector('[data-export-copy]'));
    await waitFor(() => assert.equal(clipboard.writes.length, 1));
    assert.deepEqual(JSON.parse(clipboard.writes[0]), content);

    const tree = await screen.findByRole('tree');
    const usersRow = within(tree).getByText('"users"').closest('[role="treeitem"]');
    fireEvent.click(usersRow);
    fireEvent.change(container.querySelector('[data-export-scope]'), { target: { value: 'selection' } });
    await waitFor(() => {
      const current = container.querySelector('[data-export-format]');
      assert.equal(current.querySelector('option[value="csv"]').disabled, false);
      assert.equal(current.querySelector('option[value="tsv"]').disabled, false);
      assert.equal(current.querySelector('option[value="csv"]').textContent, 'CSV table');
      assert.equal(current.getAttribute('title'), 'Format');
    });
    assert.equal(Boolean(container.querySelector('[data-export-csv-hint]')), false);
    const format = container.querySelector('[data-export-format]');
    fireEvent.change(format, { target: { value: 'csv' } });
    await waitFor(() => {
      const flatten = container.querySelector('[data-export-flatten]');
      assert.ok(flatten);
      assert.equal(flatten.disabled, false);
    });
    fireEvent.change(format, { target: { value: 'tsv' } });
    await waitFor(() => assert.equal(Boolean(container.querySelector('[data-export-flatten]')), false));
    fireEvent.click(container.querySelector('[data-export-copy]'));
    await waitFor(() => assert.equal(clipboard.writes.length, 2));
    assert.equal(clipboard.writes[1], 'id\tname\n1\tAda\n2\tBob');
  } finally {
    clipboard.restore();
  }
});

test('export bar disables CSV/TSV for a scalar document', async () => {
  const { container } = mount(42);
  const select = await waitFor(() => container.querySelector('[data-export-format]'));
  assert.equal(select.querySelector('option[value="csv"]').disabled, true);
  assert.equal(select.querySelector('option[value="tsv"]').disabled, true);
  assert.match(select.querySelector('option[value="csv"]').textContent, /needs array\/table scope/i);
  assert.match(select.getAttribute('title'), /single object or scalar/i);
  assert.equal(Boolean(container.querySelector('[data-export-csv-hint]')), false);
  assert.equal(Boolean(container.querySelector('[data-export-flatten]')), false);
});

test('export bar falls back from CSV when a selection is not tabular', async () => {
  const clipboard = captureClipboard();
  try {
    const { container } = mount([
      { id: 1, name: 'Ada', meta: { tier: 'gold' } },
      { id: 2, name: 'Bob', meta: { tier: 'silver' } },
    ]);
    const format = await waitFor(() => container.querySelector('[data-export-format]'));
    fireEvent.change(format, { target: { value: 'csv' } });
    await waitFor(() => {
      const flatten = container.querySelector('[data-export-flatten]');
      assert.ok(flatten);
      assert.equal(flatten.disabled, false);
    });
    const tree = await screen.findByRole('tree');
    const firstElement = Array.from(tree.querySelectorAll('[role="treeitem"]')).find(
      (row) => row.querySelector('.json-tree-kit-index')?.textContent === '0',
    );
    assert.ok(firstElement);
    fireEvent.click(firstElement);
    fireEvent.change(container.querySelector('[data-export-scope]'), { target: { value: 'selection' } });
    await waitFor(() => assert.equal(container.querySelector('[data-export-format]').value, 'json-pretty'));
    const current = container.querySelector('[data-export-format]');
    assert.equal(current.querySelector('option[value="csv"]').disabled, true);
    assert.equal(current.querySelector('option[value="tsv"]').disabled, true);
    assert.match(current.querySelector('option[value="csv"]').textContent, /needs array\/table scope/i);
    assert.match(current.getAttribute('title'), /single object or scalar/i);
    assert.equal(Boolean(container.querySelector('[data-export-flatten]')), false);
    assert.equal(Boolean(container.querySelector('[data-export-csv-hint]')), false);
    fireEvent.click(container.querySelector('[data-export-copy]'));
    await waitFor(() => assert.equal(clipboard.writes.length, 1));
    assert.deepEqual(JSON.parse(clipboard.writes[0]), { id: 1, name: 'Ada', meta: { tier: 'gold' } });
  } finally {
    clipboard.restore();
  }
});

test('export scope copies the selected subtree and CSV flattens nested objects when enabled', async () => {
  const clipboard = captureClipboard();
  try {
    const { container, unmount } = mount({
      user: { name: 'Ada', roles: ['admin'] },
      other: 1,
    });
    const tree = await screen.findByRole('tree');
    const userRow = within(tree).getByText('"user"').closest('[role="treeitem"]');
    fireEvent.click(userRow);
    const scope = container.querySelector('[data-export-scope]');
    const format = container.querySelector('[data-export-format]');
    fireEvent.change(scope, { target: { value: 'selection' } });
    fireEvent.change(format, { target: { value: 'json-min' } });
    fireEvent.click(container.querySelector('[data-export-copy]'));
    await waitFor(() => assert.equal(clipboard.writes.length, 1));
    assert.deepEqual(JSON.parse(clipboard.writes[0]), { name: 'Ada', roles: ['admin'] });
    unmount();
    cleanup();

    const second = mount([
      { id: 1, user: { name: 'Ada', contact: { city: 'Paris' } } },
      { id: 2, user: { name: 'Bob' } },
    ]);
    const secondFormat = await waitFor(() => second.container.querySelector('[data-export-format]'));
    fireEvent.change(secondFormat, { target: { value: 'csv' } });
    const flatten = await waitFor(() => {
      const current = second.container.querySelector('[data-export-flatten]');
      assert.ok(current);
      return current;
    });
    assert.equal(flatten.disabled, false);
    fireEvent.click(flatten);
    fireEvent.click(second.container.querySelector('[data-export-copy]'));
    await waitFor(() => assert.equal(clipboard.writes.length, 2));
    assert.equal(clipboard.writes[1], 'id,user.name,user.contact.city\n1,Ada,Paris\n2,Bob,');
  } finally {
    clipboard.restore();
  }
});

test('query results copy and export raw matches by default, following the chosen format', async () => {
  const clipboard = captureClipboard();
  const downloads = captureDownloads();
  try {
    const { container } = mount(
      {
        items: [
          { name: 'a', price: 5 },
          { name: 'b', price: 20 },
          { name: 'c', price: 30 },
        ],
      },
      { path: 'D:/tmp/query-raw.json' },
    );
    const input = await waitFor(() => container.querySelector('[data-json-tree-query-input]'));
    fireEvent.change(input, { target: { value: '$.items[?(@.price > 10)].name' } });
    const panel = await waitFor(() => {
      const element = container.querySelector('[data-json-tree-query]');
      assert.ok(element && element.querySelector('[data-json-tree-query-tree]'));
      return element;
    });
    const mergeBox = panel.querySelector('[data-query-merge]');
    assert.ok(mergeBox, 'the merge toggle should be shown on query results');
    assert.equal(mergeBox.checked, false, 'raw JSONPath matches are the default');
    assert.equal(Boolean(panel.querySelector('[data-query-merged-root]')), false);
    assert.equal(panel.querySelector('[data-query-scope]').getAttribute('data-query-scope'), 'document');
    const headerActions = panel.querySelector('.json-tree-kit-resultactions');
    assert.ok(headerActions, 'query controls should live in the result header actions');
    assert.ok(headerActions.contains(mergeBox));
    assert.ok(headerActions.contains(panel.querySelector('[data-json-tree-query-view="table"]')));
    assert.ok(headerActions.contains(panel.querySelector('[data-query-export-toggle]')));
    assert.equal(Boolean(panel.querySelector('[data-query-actions]')), false, 'no extra body toolbar row');
    assert.equal(Boolean(panel.querySelector('[data-query-export-popover]')), false);

    const openExport = async () => {
      if (!panel.querySelector('[data-query-export-popover]')) {
        fireEvent.click(panel.querySelector('[data-query-export-toggle]'));
      }
      await waitFor(() => assert.ok(panel.querySelector('[data-query-export-popover]')));
    };
    await openExport();
    assert.equal(panel.querySelector('[data-query-export-toggle]').getAttribute('aria-expanded'), 'true');
    fireEvent.change(panel.querySelector('[data-query-export-format]'), { target: { value: 'json-min' } });
    fireEvent.click(panel.querySelector('[data-query-copy]'));
    await waitFor(() => assert.equal(clipboard.writes.length, 1));
    assert.deepEqual(JSON.parse(clipboard.writes[0]), [
      { path: '$.items[1].name', value: 'b' },
      { path: '$.items[2].name', value: 'c' },
    ]);
    assert.match(panel.querySelector('[data-query-export-status]').textContent, /Copied|已复制/);

    fireEvent.click(panel.querySelector('[data-query-export]'));
    await waitFor(() => assert.equal(downloads.items.length, 1));
    assert.equal(downloads.items[0].download, 'query-raw.query.json');
    assert.deepEqual(JSON.parse(await readBlobText(downloads.items[0].blob)), JSON.parse(clipboard.writes[0]));
    assert.match(panel.querySelector('[data-query-export-status]').textContent, /Exported|已导出/);

    fireEvent.change(panel.querySelector('[data-query-export-format]'), { target: { value: 'csv' } });
    fireEvent.click(panel.querySelector('[data-query-copy]'));
    await waitFor(() => assert.equal(clipboard.writes.length, 2));
    assert.equal(clipboard.writes[1], 'path,value\n$.items[1].name,b\n$.items[2].name,c');

    /* The export popover closes on Escape and on outside pointer input. */
    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() => assert.equal(Boolean(panel.querySelector('[data-query-export-popover]')), false));
    await openExport();
    fireEvent.mouseDown(document.body);
    await waitFor(() => assert.equal(Boolean(panel.querySelector('[data-query-export-popover]')), false));

    /* The export toolbar no longer duplicates the query-result scope. */
    const exportScopes = Array.from(container.querySelectorAll('[data-export-scope] option')).map(
      (option) => option.value,
    );
    assert.deepEqual(exportScopes, ['document', 'selection', 'table']);
    assert.equal(Boolean(container.querySelector('[data-export-scope] option[value="query"]')), false);
  } finally {
    downloads.restore();
    clipboard.restore();
  }
});

test('query results merge matches by path, switch to a merged table and copy/export merged JSON', async () => {
  const clipboard = captureClipboard();
  const downloads = captureDownloads();
  try {
    const { container } = mount(
      {
        users: [
          { id: 1, name: 'Alice', secret: 'hidden' },
          { id: 2, name: 'Bob' },
        ],
      },
      { path: 'D:/tmp/query-merged.json' },
    );
    const input = await waitFor(() => container.querySelector('[data-json-tree-query-input]'));
    fireEvent.change(input, { target: { value: '$.users[*]["id","name"]' } });
    const panel = await waitFor(() => {
      const element = container.querySelector('[data-json-tree-query]');
      assert.ok(element && element.querySelector('[data-json-tree-query-tree]'));
      return element;
    });

    fireEvent.click(panel.querySelector('[data-query-merge]'));
    await waitFor(() => {
      assert.equal(panel.getAttribute('data-query-merged'), 'true');
      const tree = panel.querySelector('[data-query-merged-tree]');
      assert.ok(tree);
      assert.deepEqual(JSON.parse(tree.getAttribute('data-json')), [
        { id: 1, name: 'Alice' },
        { id: 2, name: 'Bob' },
      ]);
      assert.equal(panel.querySelector('[data-query-merged-root]').textContent.includes('$.users'), true);
      assert.match(tree.textContent, /Alice/);
      assert.doesNotMatch(tree.textContent, /hidden/);
      assert.match(panel.querySelector('[data-query-match-count]').textContent, /4 matches/);
    });
    assert.ok(panel.querySelector('.json-tree-kit-resultactions').contains(panel.querySelector('[data-query-merge]')));

    fireEvent.click(panel.querySelector('[data-json-tree-query-view="table"]'));
    await waitFor(() => {
      const table = panel.querySelector('[data-query-merged-table]');
      assert.ok(table, 'the merged view expects a record table');
      assert.deepEqual(
        Array.from(table.querySelectorAll('thead th')).map((th) => th.textContent),
        ['#', 'id', 'name'],
      );
      assert.equal(table.querySelectorAll('tbody tr').length, 2);
      assert.deepEqual(
        Array.from(table.querySelectorAll('tbody [data-locate-path]')).map((el) => el.getAttribute('data-locate-path')),
        ['$.users[0]', '$.users[0].id', '$.users[0].name', '$.users[1]', '$.users[1].id', '$.users[1].name'],
      );
    });

    fireEvent.click(panel.querySelector('[data-query-export-toggle]'));
    await waitFor(() => assert.ok(panel.querySelector('[data-query-export-popover]')));
    fireEvent.change(panel.querySelector('[data-query-export-format]'), { target: { value: 'json-min' } });
    fireEvent.click(panel.querySelector('[data-query-copy]'));
    await waitFor(() => assert.equal(clipboard.writes.length, 1));
    assert.deepEqual(JSON.parse(clipboard.writes[0]), [
      { id: 1, name: 'Alice' },
      { id: 2, name: 'Bob' },
    ]);
    assert.deepEqual(
      JSON.parse(clipboard.writes[0]),
      [
        { id: 1, name: 'Alice' },
        { id: 2, name: 'Bob' },
      ],
      'the copied payload is the merged value only, without a prefix wrapper',
    );
    fireEvent.click(panel.querySelector('[data-query-export]'));
    await waitFor(() => assert.equal(downloads.items.length, 1));
    assert.equal(downloads.items[0].download, 'query-merged.merged.json');
    assert.deepEqual(JSON.parse(await readBlobText(downloads.items[0].blob)), JSON.parse(clipboard.writes[0]));

    fireEvent.change(panel.querySelector('[data-query-export-format]'), { target: { value: 'csv' } });
    fireEvent.click(panel.querySelector('[data-query-copy]'));
    await waitFor(() => assert.equal(clipboard.writes.length, 2));
    assert.equal(clipboard.writes[1], 'id,name\n1,Alice\n2,Bob');

    /* Turning merge off restores the standard match table and export payload. */
    fireEvent.click(panel.querySelector('[data-query-merge]'));
    await waitFor(() => {
      assert.equal(panel.getAttribute('data-query-merged'), 'false');
      assert.equal(Boolean(panel.querySelector('[data-query-merged-table]')), false);
      assert.ok(panel.querySelector('[data-json-tree-query-table]'));
      assert.equal(Boolean(panel.querySelector('[data-query-merged-root]')), false);
    });
    if (!panel.querySelector('[data-query-export-popover]')) {
      fireEvent.click(panel.querySelector('[data-query-export-toggle]'));
    }
    await waitFor(() => assert.ok(panel.querySelector('[data-query-export-popover]')));
    fireEvent.change(panel.querySelector('[data-query-export-format]'), { target: { value: 'json-min' } });
    fireEvent.click(panel.querySelector('[data-query-copy]'));
    await waitFor(() => assert.equal(clipboard.writes.length, 3));
    assert.deepEqual(JSON.parse(clipboard.writes[2]), [
      { path: '$.users[0].id', value: 1 },
      { path: '$.users[0].name', value: 'Alice' },
      { path: '$.users[1].id', value: 2 },
      { path: '$.users[1].name', value: 'Bob' },
    ]);
  } finally {
    downloads.restore();
    clipboard.restore();
  }
});

test('merged query results that are not arrays disable CSV and use field rows in table view', async () => {
  const clipboard = captureClipboard();
  try {
    const { container } = mount({ user: { id: 1, name: 'Ada' }, other: true });
    const input = await waitFor(() => container.querySelector('[data-json-tree-query-input]'));
    fireEvent.change(input, { target: { value: '$.user' } });
    const panel = await waitFor(() => {
      const element = container.querySelector('[data-json-tree-query]');
      assert.ok(element && element.querySelector('[data-json-tree-query-tree]'));
      return element;
    });
    fireEvent.click(panel.querySelector('[data-query-export-toggle]'));
    await waitFor(() => assert.ok(panel.querySelector('[data-query-export-popover]')));
    fireEvent.change(panel.querySelector('[data-query-export-format]'), { target: { value: 'csv' } });
    await waitFor(() =>
      assert.equal(panel.querySelector('[data-query-export-format] option[value="csv"]').disabled, false),
    );
    fireEvent.click(panel.querySelector('[data-query-merge]'));
    await waitFor(() => {
      assert.equal(panel.getAttribute('data-query-merged'), 'true');
    });
    if (!panel.querySelector('[data-query-export-popover]')) {
      fireEvent.click(panel.querySelector('[data-query-export-toggle]'));
    }
    await waitFor(() => {
      assert.ok(panel.querySelector('[data-query-export-popover]'));
      assert.equal(panel.querySelector('[data-query-export-format]').value, 'json-pretty');
      assert.equal(panel.querySelector('[data-query-export-format] option[value="csv"]').disabled, true);
      assert.equal(panel.querySelector('[data-query-export-format] option[value="tsv"]').disabled, true);
      assert.match(panel.querySelector('[data-query-export-format]').getAttribute('title'), /CSV|array/i);
      assert.equal(panel.querySelector('[data-query-merged-root]').textContent.includes('$.user'), true);
    });

    fireEvent.click(panel.querySelector('[data-json-tree-query-view="table"]'));
    await waitFor(() => {
      const table = panel.querySelector('[data-query-merged-table]');
      assert.ok(table);
      assert.deepEqual(
        Array.from(table.querySelectorAll('thead th')).map((th) => th.textContent),
        ['Field', 'value'],
      );
      assert.deepEqual(
        Array.from(table.querySelectorAll('tbody tr')).map((tr) => tr.textContent),
        ['id1', 'nameAda'],
      );
    });
    if (!panel.querySelector('[data-query-export-popover]')) {
      fireEvent.click(panel.querySelector('[data-query-export-toggle]'));
    }
    await waitFor(() => assert.ok(panel.querySelector('[data-query-export-popover]')));
    fireEvent.change(panel.querySelector('[data-query-export-format]'), { target: { value: 'json-min' } });
    fireEvent.click(panel.querySelector('[data-query-copy]'));
    await waitFor(() => assert.equal(clipboard.writes.length, 1));
    assert.deepEqual(JSON.parse(clipboard.writes[0]), { id: 1, name: 'Ada' });
  } finally {
    clipboard.restore();
  }
});

test('query copy and export include all evaluated matches beyond the 200-row view limit', async () => {
  const clipboard = captureClipboard();
  try {
    const items = Array.from({ length: 250 }, (_, index) => ({ value: index + 1 }));
    const { container } = mount({ items });
    const input = await waitFor(() => container.querySelector('[data-json-tree-query-input]'));
    fireEvent.change(input, { target: { value: '$.items[*].value' } });
    const panel = await waitFor(() => {
      const element = container.querySelector('[data-json-tree-query]');
      assert.ok(element && element.querySelector('[data-json-tree-query-tree]'));
      return element;
    });
    assert.match(panel.querySelector('[data-query-match-count]').textContent, /250 matches/);
    fireEvent.click(panel.querySelector('[data-query-export-toggle]'));
    await waitFor(() => assert.ok(panel.querySelector('[data-query-export-popover]')));
    const note = panel.querySelector('[data-query-export-note]');
    assert.ok(note);
    assert.match(note.textContent, /all 250 evaluated matches/);
    assert.match(note.textContent, /first 200/);

    fireEvent.change(panel.querySelector('[data-query-export-format]'), { target: { value: 'json-min' } });
    fireEvent.click(panel.querySelector('[data-query-copy]'));
    await waitFor(() => assert.equal(clipboard.writes.length, 1));
    const raw = JSON.parse(clipboard.writes[0]);
    assert.equal(raw.length, 250);
    assert.deepEqual(raw[249], { path: '$.items[249].value', value: 250 });

    fireEvent.click(panel.querySelector('[data-query-merge]'));
    await waitFor(() => assert.equal(panel.getAttribute('data-query-merged'), 'true'));
    if (!panel.querySelector('[data-query-export-popover]')) {
      fireEvent.click(panel.querySelector('[data-query-export-toggle]'));
    }
    await waitFor(() => assert.ok(panel.querySelector('[data-query-export-popover]')));
    fireEvent.click(panel.querySelector('[data-query-copy]'));
    await waitFor(() => assert.equal(clipboard.writes.length, 2));
    const merged = JSON.parse(clipboard.writes[1]);
    assert.equal(merged.length, 250, 'merged export also uses all evaluated matches');
    assert.deepEqual(merged[0], { value: 1 });
    assert.deepEqual(merged[249], { value: 250 });

    fireEvent.click(panel.querySelector('[data-json-tree-query-view="table"]'));
    await waitFor(
      () => {
        const table = panel.querySelector('[data-query-merged-table]');
        assert.ok(table);
        assert.equal(table.querySelectorAll('tbody tr').length, 200);
        assert.match(panel.querySelector('[data-query-table-rows]').textContent, /250 rows/);
        assert.ok(panel.querySelector('[data-query-table-truncated]'));
      },
      { timeout: 4000 },
    );
  } finally {
    clipboard.restore();
  }
});

test('export scope copies current table rows after search filtering and sorting', async () => {
  const clipboard = captureClipboard();
  try {
    const { container } = mount([
      { name: 'item beta', score: 2, meta: { tier: 'b' } },
      { name: 'item alpha', score: 1, meta: { tier: 'a' } },
      { name: 'other gamma', score: 3, meta: { tier: 'c' } },
    ]);
    const tree = await screen.findByRole('tree');
    fireEvent.click(within(tree).getByRole('button', { name: 'Table' }));
    await waitFor(() => assert.ok(container.querySelector('.json-tree-kit-table-panel')));
    const search = await waitFor(() => container.querySelector('[data-json-tree-search="true"]'));
    fireEvent.change(search, { target: { value: 'item' } });
    const table = container.querySelector('.json-tree-kit-table');
    await waitFor(() => assert.equal(table.querySelectorAll('tbody tr').length, 2));
    const nameHeader = Array.from(table.querySelectorAll('th')).find((th) => th.textContent.includes('name'));
    fireEvent.click(nameHeader.querySelector('.json-tree-kit-th-btn'));
    await waitFor(() => assert.equal(nameHeader.getAttribute('aria-sort'), 'ascending'));
    const scope = await waitFor(() => {
      const el = container.querySelector('[data-export-scope]');
      assert.ok(el);
      return el;
    });
    fireEvent.change(scope, { target: { value: 'table' } });
    fireEvent.change(container.querySelector('[data-export-format]'), { target: { value: 'json-min' } });
    fireEvent.click(container.querySelector('[data-export-copy]'));
    await waitFor(() => assert.equal(clipboard.writes.length, 1));
    assert.deepEqual(JSON.parse(clipboard.writes[0]), [
      { name: 'item alpha', score: 1, meta: { tier: 'a' } },
      { name: 'item beta', score: 2, meta: { tier: 'b' } },
    ]);
  } finally {
    clipboard.restore();
  }
});

test('export scope reports unavailable selection and table data', async () => {
  const clipboard = captureClipboard();
  try {
    const { container } = mount({ a: 1 });
    const scope = await waitFor(() => container.querySelector('[data-export-scope]'));
    const copy = container.querySelector('[data-export-copy]');
    fireEvent.change(scope, { target: { value: 'selection' } });
    fireEvent.click(copy);
    await waitFor(() =>
      assert.match(container.querySelector('[data-export-status], [role="alert"]').textContent, /select a tree node/i),
    );
    fireEvent.change(scope, { target: { value: 'table' } });
    fireEvent.click(copy);
    await waitFor(() => assert.match(container.querySelector('[role="alert"]').textContent, /table view/i));
    assert.equal(clipboard.writes.length, 0);
  } finally {
    clipboard.restore();
  }
});

test('selected Base64 strings are decoded in the strings panel', async () => {
  const { container } = mount({ token: '5L2g5aW9' });
  const tree = await screen.findByRole('tree');
  const row = within(tree).getByText('"token"').closest('[role="treeitem"]');
  fireEvent.click(row);
  await waitFor(() => {
    const panel = container.querySelector('[data-json-tree-strings]');
    assert.ok(panel);
    assert.match(panel.textContent, /Base64/);
    assert.match(panel.textContent, /你好/);
  });
});

test('embedded JSON in selected strings renders a complete expandable tree', async () => {
  const big = 'x'.repeat(600);
  const embedded = JSON.stringify({ long: big, nested: { deep: { tail: 'end-value' } } });
  const { container } = mount({ payload: embedded });
  const tree = await screen.findByRole('tree');
  const row = within(tree).getByText('"payload"').closest('[role="treeitem"]');
  fireEvent.click(row);
  await waitFor(() => {
    assert.ok(container.querySelector('[data-json-embedded-tree]'));
  });
  const panel = container.querySelector('[data-json-tree-strings]');
  assert.ok(panel.textContent.includes(big));
  assert.ok(!panel.textContent.includes('xxx…'));
  assert.equal(Boolean(panel.querySelector('[data-json-embedded-node="$.nested.deep.tail"]')), false);
  assert.equal(Boolean(panel.querySelector('[data-str-json-expand-all]')), false);
  assert.equal(Boolean(panel.querySelector('[data-str-json-collapse-all]')), false);
  assert.equal(Boolean(panel.querySelector('[data-str-json-copy-path]')), false);
  assert.equal(Boolean(panel.querySelector('[data-str-json-copy-value]')), false);
  const deepToggle = panel.querySelector('[data-json-embedded-node="$.nested.deep"] [data-str-json-toggle]');
  assert.ok(deepToggle);
  fireEvent.click(deepToggle);
  await waitFor(() => {
    const tail = container.querySelector('[data-json-embedded-node="$.nested.deep.tail"]');
    assert.ok(tail);
    assert.match(tail.textContent, /end-value/);
  });
  fireEvent.click(panel.querySelector('[data-json-embedded-node="$.nested.deep"] [data-str-json-toggle]'));
  await waitFor(() => {
    assert.equal(Boolean(container.querySelector('[data-json-embedded-node="$.nested.deep.tail"]')), false);
  });
});

test('embedded JSON keys can be sorted by character', async () => {
  const embedded = JSON.stringify({ beta: 1, A: 2, a: 3, nested: { z: 1, a: 2, 10: 3, 2: 4 } });
  const { container } = mount({ payload: embedded });
  const tree = await screen.findByRole('tree');
  const row = within(tree).getByText('"payload"').closest('[role="treeitem"]');
  fireEvent.click(row);
  let panel;
  await waitFor(() => {
    panel = container.querySelector('[data-json-tree-strings]');
    assert.ok(panel && panel.querySelector('[data-json-embedded-tree]'));
  });
  const keysAtDepth = (depth) =>
    Array.from(panel.querySelectorAll(`[data-json-embedded-depth="${depth}"]`)).map((el) =>
      el.getAttribute('data-json-embedded-key'),
    );
  assert.deepEqual(keysAtDepth(1), ['beta', 'A', 'a', 'nested']);
  assert.deepEqual(keysAtDepth(2), ['2', '10', 'z', 'a']);
  const sortButton = panel.querySelector('[data-str-json-sort-keys]');
  assert.ok(sortButton);
  assert.equal(sortButton.getAttribute('aria-pressed'), 'false');
  fireEvent.click(sortButton);
  await waitFor(() => {
    assert.deepEqual(keysAtDepth(1), ['A', 'a', 'beta', 'nested']);
  });
  assert.equal(panel.querySelector('[data-str-json-sort-keys]').getAttribute('aria-pressed'), 'true');
  assert.deepEqual(keysAtDepth(2), ['10', '2', 'a', 'z']);
  fireEvent.click(panel.querySelector('[data-str-json-sort-keys]'));
  await waitFor(() => {
    assert.deepEqual(keysAtDepth(1), ['beta', 'A', 'a', 'nested']);
    assert.deepEqual(keysAtDepth(2), ['2', '10', 'z', 'a']);
  });
});

function stringRowKinds(panel) {
  return Array.from(panel.querySelectorAll('[data-string-kind]')).map((el) => el.getAttribute('data-string-kind'));
}

test('strings panel copies complete decoded text while the preview stays clipped', async () => {
  const clipboard = captureClipboard();
  try {
    const longText = 'hello world '.repeat(60).trimEnd();
    const { container } = mount({ token: Buffer.from(longText).toString('base64') });
    const panel = await selectStringField(container, 'token', 'base64');
    assert.deepEqual(stringRowKinds(panel), ['base64']);
    const row = panel.querySelector('[data-string-kind="base64"]');
    const preview = row.querySelector('[class*="strvalue"]');
    assert.ok(preview.textContent.length <= 400);
    assert.ok(preview.textContent.endsWith('…'));
    assert.ok(!preview.textContent.includes(longText));
    fireEvent.click(row.querySelector('button'));
    await waitFor(() => assert.equal(clipboard.writes.length, 1));
    assert.equal(clipboard.writes[0], longText);
  } finally {
    clipboard.restore();
  }
});

test('strings panel renders decoded query params as an embedded JSON tree', async () => {
  const { container } = mount({ query: 'q=json%20tree&tag=a&tag=b&city=%E5%8C%97%E4%BA%AC' });
  const panel = await selectStringField(container, 'query', 'query');
  assert.deepEqual(stringRowKinds(panel), ['url', 'query']);
  const tree = panel.querySelector('[data-string-kind="query"] [data-json-embedded-tree]');
  assert.ok(tree);
  const city = tree.querySelector('[data-json-embedded-node="$.city"]');
  assert.ok(city);
  assert.match(city.textContent, /北京/);
  assert.ok(tree.querySelector('[data-json-embedded-node="$.tag"]'));
});

test('strings panel renders hex, HTML entity and escape decodings', async () => {
  const { container } = mount({
    hex_text: 'E4BDA0E5A5BD',
    hex_json: '7b2268656c6c6f223a22776f726c64227d',
    html_entities: '&lt;div class=&quot;card&quot;&gt;Tom &amp; Jerry&#33;&lt;/div&gt;',
    escaped_text: '\\u4f60\\u597d',
  });

  let panel = await selectStringField(container, 'hex_text', 'hex');
  assert.deepEqual(stringRowKinds(panel), ['hex']);
  assert.equal(panel.querySelector('[data-string-kind="hex"] [class*="strvalue"]').textContent, '你好');

  panel = await selectStringField(container, 'hex_json', 'hex-json');
  assert.deepEqual(stringRowKinds(panel), ['hex', 'hex-json']);
  assert.ok(panel.querySelector('[data-string-kind="hex-json"] [data-json-embedded-node="$.hello"]'));

  panel = await selectStringField(container, 'html_entities', 'html');
  assert.deepEqual(stringRowKinds(panel), ['html']);
  assert.equal(
    panel.querySelector('[data-string-kind="html"] [class*="strvalue"]').textContent,
    '<div class="card">Tom & Jerry!</div>',
  );

  panel = await selectStringField(container, 'escaped_text', 'escaped');
  assert.deepEqual(stringRowKinds(panel), ['escaped']);
  assert.equal(panel.querySelector('[data-string-kind="escaped"] [class*="strvalue"]').textContent, '你好');
});

test('strings panel renders Data URI metadata, decoded text and embedded JSON', async () => {
  const { container } = mount({
    plain: 'data:text/plain;charset=utf-8,Hello%20World%21',
    doc: 'data:application/json;base64,eyJoZWxsbyI6IndvcmxkIn0=',
    image:
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  });

  let panel = await selectStringField(container, 'image', 'datauri-meta');
  assert.deepEqual(stringRowKinds(panel), ['datauri-meta']);
  const imageMeta = panel.querySelector('[data-string-kind="datauri-meta"] [class*="strvalue"]').textContent;
  assert.match(imageMeta, /image\/png/);
  assert.match(imageMeta, /70 B/);
  assert.match(imageMeta, /Base64/);
  assert.equal(Boolean(panel.querySelector('[data-json-embedded-tree]')), false);

  panel = await selectStringField(container, 'plain', 'datauri-text');
  assert.deepEqual(stringRowKinds(panel), ['datauri-meta', 'datauri-text']);
  assert.equal(
    panel.querySelector('[data-string-kind="datauri-text"] [class*="strvalue"]').textContent,
    'Hello World!',
  );

  panel = await selectStringField(container, 'doc', 'datauri-json');
  assert.deepEqual(stringRowKinds(panel), ['datauri-meta', 'datauri-text', 'datauri-json']);
  assert.ok(panel.querySelector('[data-string-kind="datauri-json"] [data-json-embedded-node="$.hello"]'));
});

test('strings panel shows JWT issued-at, not-before and expiry times', async () => {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(
    JSON.stringify({ sub: 'demo', iat: 1700000000, nbf: 1700000000, exp: 2000000000 }),
  ).toString('base64url');
  const { container } = mount({ token: header + '.' + payload + '.signature' });
  const panel = await selectStringField(container, 'token', 'jwt-iat');
  assert.deepEqual(stringRowKinds(panel), ['jwt', 'jwt-exp', 'jwt-iat', 'jwt-nbf']);
  assert.equal(
    panel.querySelector('[data-string-kind="jwt-exp"] [class*="strvalue"]').textContent,
    '2033-05-18T03:33:20.000Z',
  );
  assert.equal(
    panel.querySelector('[data-string-kind="jwt-iat"] [class*="strvalue"]').textContent,
    '2023-11-14T22:13:20.000Z',
  );
  assert.equal(
    panel.querySelector('[data-string-kind="jwt-nbf"] [class*="strvalue"]').textContent,
    '2023-11-14T22:13:20.000Z',
  );
  assert.ok(panel.querySelector('[data-string-kind="jwt"] [data-json-embedded-node="$.sub"]'));
});

test('strings panel stays mounted as a dock through selections and empty states', async () => {
  const { container } = mount({ plain: 'ok', token: '5L2g5aW9', nested: { a: 1 } });
  const tree = await screen.findByRole('tree');
  const panel = container.querySelector('[data-json-tree-strings]');
  assert.ok(panel, 'strings dock should be mounted before any selection');
  const body = panel.querySelector('[data-json-tree-strings-body]');
  assert.ok(body, 'strings dock should expose its own scroll body');
  const clickRow = (key) =>
    fireEvent.click(
      within(tree)
        .getByText('"' + key + '"')
        .closest('[role="treeitem"]'),
    );

  clickRow('plain');
  await waitFor(() => {
    assert.equal(panel.getAttribute('data-strings-empty'), 'true');
    assert.match(body.textContent, /Nothing to decode/);
  });
  clickRow('token');
  await waitFor(() => {
    assert.equal(panel.getAttribute('data-strings-empty'), 'false');
    assert.match(body.textContent, /Base64/);
    assert.match(body.textContent, /你好/);
  });
  clickRow('nested');
  await waitFor(() => {
    assert.equal(panel.getAttribute('data-strings-empty'), 'true');
    assert.match(body.textContent, /Select a string or number/);
  });
  assert.equal(container.querySelectorAll('[data-json-tree-strings]').length, 1);
  assert.equal(container.querySelector('[data-json-tree-strings]') === panel, true);
  assert.equal(container.querySelector('[data-json-tree-strings-body]') === body, true);
  assert.equal(Boolean(panel.querySelector('[data-string-kind]')), false);
});

test('strings pane shares the result dock scrolling body and resets its scroll per selection', async () => {
  const { container } = mount({ token: '5L2g5aW9', plain: 'x'.repeat(120) });
  const tree = await screen.findByRole('tree');
  const styleText = Array.from(container.querySelectorAll('style'))
    .map((item) => item.textContent)
    .join('\n');
  const dockRule = styleText.match(/\.json-tree-kit-resultdock\{([^}]*)\}/);
  assert.ok(dockRule, 'missing result dock rule');
  assert.match(dockRule[1], /height:clamp\(144px,30%,300px\)/);
  const bodyRule = styleText.match(/\.json-tree-kit-resultbody\{([^}]*)\}/);
  assert.ok(bodyRule, 'missing shared result body rule');
  assert.match(bodyRule[1], /min-height:0/);
  assert.match(bodyRule[1], /overflow:auto/);
  const stringsBodyRule = styleText.match(/\.json-tree-kit-strbody\{([^}]*)\}/);
  assert.ok(stringsBodyRule, 'missing strings body styling');
  assert.doesNotMatch(stringsBodyRule[1], /overflow|height/);
  assert.equal(styleText.match(/\.json-tree-kit-strpanel\{/), null);

  const panel = container.querySelector('[data-json-tree-strings]');
  const body = panel.querySelector('[data-json-tree-strings-body]');
  assert.ok(body.classList.contains('json-tree-kit-resultbody'));
  fireEvent.click(within(tree).getByText('"token"').closest('[role="treeitem"]'));
  await waitFor(() => assert.equal(panel.getAttribute('data-strings-empty'), 'false'));
  body.scrollTop = 80;
  assert.equal(body.scrollTop, 80);
  fireEvent.click(within(tree).getByText('"plain"').closest('[role="treeitem"]'));
  await waitFor(() => {
    assert.equal(panel.getAttribute('data-strings-empty'), 'true');
    assert.equal(body.scrollTop, 0);
  });
});

test('diff view compares against pasted JSON in git-style HTML', async () => {
  const { container } = mount({ a: 1 });
  const toggle = await waitFor(() => {
    const button = Array.from(container.querySelectorAll('button')).find((item) =>
      /JSON diff|JSON 对比/.test(item.textContent || ''),
    );
    assert.ok(button);
    return button;
  });
  fireEvent.click(toggle);
  const textarea = await waitFor(() => container.querySelector('[data-diff-input]'));
  fireEvent.change(textarea, { target: { value: '{"a":1,"b":2}' } });
  await waitFor(() => {
    const view = container.querySelector('[data-json-tree-diff]');
    assert.ok(view);
    const html = view.querySelector('[data-diff-html]');
    assert.ok(html);
    assert.ok(html.querySelector('.d2h-ins'));
    assert.match(html.textContent, /"b": 2/);
  });
  fireEvent.click(container.querySelector('[data-diff-layout="line"]'));
  await waitFor(() => {
    assert.ok(container.querySelector('[data-json-tree-diff] .d2h-file-diff'));
  });
  fireEvent.change(container.querySelector('[data-diff-input]'), { target: { value: '{bad' } });
  await waitFor(() => {
    assert.ok(container.querySelector('[data-diff-error]'));
  });
  fireEvent.change(container.querySelector('[data-diff-input]'), { target: { value: '{"a":1}' } });
  await waitFor(() => {
    assert.ok(container.querySelector('[data-diff-identical]'));
  });
});

test('diff view ignores object key order by default and can show reorderings', async () => {
  const { container } = mount({ a: 1, b: { x: 10, y: 20 } });
  const toggle = await waitFor(() => {
    const button = Array.from(container.querySelectorAll('button')).find((item) =>
      /JSON diff|JSON 对比/.test(item.textContent || ''),
    );
    assert.ok(button);
    return button;
  });
  fireEvent.click(toggle);
  const textarea = await waitFor(() => container.querySelector('[data-diff-input]'));
  fireEvent.change(textarea, { target: { value: '{"b":{"y":20,"x":10},"a":1}' } });
  await waitFor(() => {
    assert.ok(container.querySelector('[data-diff-identical]'));
  });
  assert.equal(container.querySelector('[data-diff-ignore-order]').getAttribute('data-diff-ignore-order'), 'true');
  fireEvent.click(container.querySelector('[data-diff-ignore-order]'));
  await waitFor(() => {
    const html = container.querySelector('[data-diff-html]');
    assert.ok(html);
    assert.ok(html.querySelector('.d2h-del'));
    assert.ok(html.querySelector('.d2h-ins'));
  });
  assert.equal(container.querySelector('[data-diff-ignore-order]').getAttribute('data-diff-ignore-order'), 'false');
});

test('diff view tree mode lists path-level moves, filters rows and locates the old path', async () => {
  const { container } = mount({ user: { name: 'Ada', address: { city: 'Paris' } } });
  const toggle = await waitFor(() => {
    const button = Array.from(container.querySelectorAll('button')).find((item) =>
      /JSON diff|JSON 对比/.test(item.textContent || ''),
    );
    assert.ok(button);
    return button;
  });
  fireEvent.click(toggle);
  const textarea = await waitFor(() => container.querySelector('[data-diff-input]'));
  fireEvent.change(textarea, { target: { value: '{"user":{"name":"Ada","location":{"city":"Paris"}}}' } });
  await waitFor(() => assert.ok(container.querySelector('[data-diff-html]')));

  fireEvent.click(container.querySelector('[data-diff-mode="tree"]'));
  const row = await waitFor(() => {
    const tree = container.querySelector('[data-diff-tree]');
    assert.ok(tree);
    const rows = tree.querySelectorAll('[data-diff-row]');
    assert.equal(rows.length, 1);
    return rows[0];
  });
  assert.equal(row.getAttribute('data-diff-type'), 'moved');
  assert.match(row.textContent, /\$\.user\.location/);
  assert.match(row.textContent, /\$\.user\.address/);
  assert.equal(Boolean(container.querySelector('[data-diff-html]')), false);
  assert.equal(Boolean(container.querySelector('[data-diff-layout]')), false);
  assert.equal(Boolean(container.querySelector('[data-diff-copy-patch]')), false);
  assert.equal(container.querySelector('[data-diff-mode="tree"]').getAttribute('aria-pressed'), 'true');
  const stats = container.querySelector('[data-diff-stats-mode="tree"]');
  assert.ok(stats);
  assert.match(stats.textContent, /↔1/);

  const search = container.querySelector('[data-json-tree-search="true"]');
  fireEvent.change(search, { target: { value: 'location' } });
  await waitFor(() => {
    const filterStats = container.querySelector('[data-diff-filter-stats]');
    assert.ok(filterStats);
    assert.match(filterStats.textContent, /1 \/ 1/);
    assert.notEqual(row.style.display, 'none');
  });
  fireEvent.change(search, { target: { value: 'zzz-no-match' } });
  await waitFor(() => {
    assert.equal(row.style.display, 'none');
    assert.match(container.querySelector('[data-diff-filter-stats]').textContent, /No changes match|没有匹配/);
  });
  fireEvent.change(search, { target: { value: '' } });

  fireEvent.click(container.querySelector('[data-diff-locate="$.user.address"]'));
  await waitFor(() => {
    assert.equal(Boolean(container.querySelector('[data-json-tree-diff]')), false);
    const selected = container.querySelector('[role="treeitem"][data-selected="true"]');
    assert.ok(selected);
    assert.match(selected.textContent, /"address"/);
  });
});

test('paste JSON modal renders pasted document and returns to original', async () => {
  globalThis.__dshJsonTreeEditorExports__ = {
    TextEditor: (props) => React.createElement('pre', { 'data-testid': 'mock-editor' }, props.content),
  };
  try {
    const { container } = mount({ original: 1 });
    await screen.findByRole('tree');
    assert.ok(container.querySelector('[data-mode="source"]'));
    fireEvent.click(container.querySelector('[data-sidebar-paste]'));
    await waitFor(() => assert.ok(container.querySelector('[data-paste-modal]')));
    fireEvent.change(container.querySelector('[data-paste-input]'), { target: { value: '{bad' } });
    fireEvent.click(container.querySelector('[data-paste-submit]'));
    await waitFor(() => assert.ok(container.querySelector('[data-paste-error]')));
    fireEvent.change(container.querySelector('[data-paste-input]'), { target: { value: '{"pasted":{"value":42}}' } });
    fireEvent.click(container.querySelector('[data-paste-submit]'));
    await waitFor(() => {
      const pasted = container.querySelector('[data-sidebar-pasted]');
      assert.ok(pasted);
      assert.match(pasted.textContent, /pasted/);
      assert.match(pasted.textContent, /42/);
      // While a pasted document is open, the source editor of the original file is unreachable.
      assert.equal(Boolean(screen.queryByRole('button', { name: 'Source' })), false);
    });
    fireEvent.click(container.querySelector('[data-sidebar-paste-back]'));
    await waitFor(() => {
      assert.equal(Boolean(container.querySelector('[data-sidebar-pasted]')), false);
      assert.match(container.textContent, /original/);
      assert.ok(container.querySelector('[data-mode="source"]'));
    });
  } finally {
    delete globalThis.__dshJsonTreeEditorExports__;
  }
});

test('paste tab lets JSON be viewed without opening a file first', async () => {
  globalThis.__dshJsonTreeEditorExports__ = {
    TextEditor: (props) => React.createElement('pre', { 'data-testid': 'mock-editor' }, props.content),
  };
  try {
    const viewer = createViewer(createJsonTree);
    disposeViewer = viewer.dispose;
    assert.ok(viewer.PasteTab);
    const { container } = render(React.createElement(viewer.PasteTab, {}));
    await waitFor(() => assert.ok(container.querySelector('[data-paste-tab-empty]')));
    assert.ok(
      container.firstElementChild.classList.contains('json-tree-kit'),
      'paste tab must carry the base class for theme variables',
    );
    assert.equal(container.querySelector('[data-paste-tab-open]').getAttribute('data-mode-action'), 'true');
    fireEvent.click(container.querySelector('[data-paste-tab-start]'));
    await waitFor(() => assert.ok(container.querySelector('[data-paste-modal]')));
    fireEvent.change(container.querySelector('[data-paste-input]'), {
      target: { value: '{"standalone":{"ok":true}}' },
    });
    fireEvent.click(container.querySelector('[data-paste-submit]'));
    await waitFor(() => {
      const pasted = container.querySelector('[data-pasted-view]');
      assert.ok(pasted);
      assert.match(pasted.textContent, /standalone/);
      assert.equal(Boolean(container.querySelector('[data-mode="source"]')), false);
      assert.equal(container.querySelector('[data-mode="tree"]').getAttribute('aria-pressed'), 'true');
      assert.equal(Boolean(container.querySelector('[data-mode="source"]')), false);
    });
    fireEvent.click(container.querySelector('[data-paste-tab-edit]'));
    await waitFor(() => assert.ok(container.querySelector('[data-paste-modal]')));
    const input = container.querySelector('[data-paste-input]');
    assert.match(input.value, /standalone/);
    fireEvent.change(input, { target: { value: '{"edited":2}' } });
    fireEvent.click(container.querySelector('[data-paste-submit]'));
    await waitFor(() => assert.match(container.querySelector('[data-pasted-view]').textContent, /edited/));
    fireEvent.click(container.querySelector('[data-paste-tab-clear]'));
    await waitFor(() => assert.ok(container.querySelector('[data-paste-tab-empty]')));
  } finally {
    delete globalThis.__dshJsonTreeEditorExports__;
  }
});

test('paste dialog validates input with the selected format', async () => {
  const { container } = mount({ original: 1 });
  await screen.findByRole('tree');
  fireEvent.click(container.querySelector('[data-sidebar-paste]'));
  await waitFor(() => assert.ok(container.querySelector('[data-paste-modal]')));
  let select = container.querySelector('[data-paste-format]');
  assert.equal(select.value, 'json');
  fireEvent.change(container.querySelector('[data-paste-input]'), { target: { value: '{bad' } });
  fireEvent.click(container.querySelector('[data-paste-submit]'));
  await waitFor(() => assert.ok(container.querySelector('[data-paste-error]')));
  assert.equal(Boolean(container.querySelector('[data-sidebar-pasted]')), false);

  select = container.querySelector('[data-paste-format]');
  assert.equal(select.value, 'json');
  fireEvent.change(select, { target: { value: 'json5' } });
  fireEvent.change(container.querySelector('[data-paste-input]'), { target: { value: '{X:1}' } });
  await waitFor(() => assert.equal(select.value, 'json5'));
  fireEvent.click(container.querySelector('[data-paste-submit]'));
  await waitFor(() => {
    const pasted = container.querySelector('[data-sidebar-pasted]');
    assert.ok(pasted);
    assert.match(pasted.textContent, /X/);
    assert.equal(Boolean(container.querySelector('[data-paste-modal]')), false);
  });
  fireEvent.click(container.querySelector('[data-sidebar-paste-back]'));
  await waitFor(() => assert.equal(Boolean(container.querySelector('[data-sidebar-pasted]')), false));

  fireEvent.click(container.querySelector('[data-sidebar-paste]'));
  await waitFor(() => assert.ok(container.querySelector('[data-paste-modal]')));
  select = container.querySelector('[data-paste-format]');
  assert.equal(select.value, 'json');
  fireEvent.change(select, { target: { value: 'jsonc' } });
  fireEvent.change(container.querySelector('[data-paste-input]'), { target: { value: '{/* note */ "X": 1,}' } });
  fireEvent.click(container.querySelector('[data-paste-submit]'));
  await waitFor(() => assert.match(container.querySelector('[data-sidebar-pasted]').textContent, /X/));
  fireEvent.click(container.querySelector('[data-sidebar-paste-back]'));
  await waitFor(() => assert.equal(Boolean(container.querySelector('[data-sidebar-pasted]')), false));

  fireEvent.click(container.querySelector('[data-sidebar-paste]'));
  await waitFor(() => assert.ok(container.querySelector('[data-paste-modal]')));
  fireEvent.change(container.querySelector('[data-paste-format]'), { target: { value: 'jsonl' } });
  fireEvent.change(container.querySelector('[data-paste-input]'), { target: { value: '{"a":1}\n\n{"a":2}\n' } });
  fireEvent.click(container.querySelector('[data-paste-submit]'));
  await waitFor(() => {
    const pasted = container.querySelector('[data-sidebar-pasted]');
    assert.ok(pasted);
    const labels = Array.from(pasted.querySelectorAll('.json-tree-kit-index')).map((el) => el.textContent);
    assert.deepEqual(labels, ['0', '1']);
  });
});

test('paste dialog auto-switches to a format that parses the input', async () => {
  const { container } = mount({ original: 1 });
  await screen.findByRole('tree');
  fireEvent.click(container.querySelector('[data-sidebar-paste]'));
  await waitFor(() => assert.ok(container.querySelector('[data-paste-modal]')));
  const input = container.querySelector('[data-paste-input]');
  const select = () => container.querySelector('[data-paste-format]');
  assert.equal(select().value, 'json');

  fireEvent.change(input, { target: { value: '{"a":1, /* note */}' } });
  await waitFor(() => assert.equal(select().value, 'jsonc'));
  fireEvent.change(input, { target: { value: '{"a":1}\n{"a":2}\n' } });
  await waitFor(() => assert.equal(select().value, 'jsonl'));

  // Unparseable text leaves the current selection alone.
  fireEvent.change(input, { target: { value: '{bad' } });
  await waitFor(() => assert.equal(select().value, 'jsonl'));
  fireEvent.change(input, { target: { value: '// note\n{a: 1,}' } });
  await waitFor(() => assert.equal(select().value, 'json5'));

  // The detected format is used by submit without a manual selection.
  fireEvent.change(input, { target: { value: '{"a":1}\n{"a":2}\n' } });
  await waitFor(() => assert.equal(select().value, 'jsonl'));
  fireEvent.click(container.querySelector('[data-paste-submit]'));
  await waitFor(() => {
    const labels = Array.from(container.querySelectorAll('[data-sidebar-pasted] .json-tree-kit-index')).map(
      (el) => el.textContent,
    );
    assert.deepEqual(labels, ['0', '1']);
  });
});

test('paste tab keeps the selected format when editing and restores JSON for new input', async () => {
  const viewer = createViewer(createJsonTree);
  disposeViewer = viewer.dispose;
  const { container } = render(React.createElement(viewer.PasteTab, {}));
  await waitFor(() => assert.ok(container.querySelector('[data-paste-tab-empty]')));
  fireEvent.click(container.querySelector('[data-paste-tab-start]'));
  await waitFor(() => assert.ok(container.querySelector('[data-paste-modal]')));
  fireEvent.change(container.querySelector('[data-paste-format]'), { target: { value: 'json5' } });
  fireEvent.change(container.querySelector('[data-paste-input]'), { target: { value: '{X:1}' } });
  fireEvent.click(container.querySelector('[data-paste-submit]'));
  await waitFor(() => assert.match(container.querySelector('[data-pasted-view]').textContent, /X/));

  fireEvent.click(container.querySelector('[data-paste-tab-edit]'));
  await waitFor(() => assert.ok(container.querySelector('[data-paste-modal]')));
  assert.equal(container.querySelector('[data-paste-format]').value, 'json5');
  fireEvent.change(container.querySelector('[data-paste-format]'), { target: { value: 'jsonl' } });
  fireEvent.change(container.querySelector('[data-paste-input]'), { target: { value: '{"a":1}\n{"a":2}\n' } });
  fireEvent.click(container.querySelector('[data-paste-submit]'));
  await waitFor(() => {
    const labels = Array.from(container.querySelectorAll('[data-pasted-view] .json-tree-kit-index')).map(
      (el) => el.textContent,
    );
    assert.deepEqual(labels, ['0', '1']);
  });

  fireEvent.click(container.querySelector('[data-paste-tab-edit]'));
  await waitFor(() => assert.ok(container.querySelector('[data-paste-modal]')));
  assert.equal(container.querySelector('[data-paste-format]').value, 'jsonl');
  fireEvent.click(container.querySelector('[data-paste-close]'));
  await waitFor(() => assert.equal(Boolean(container.querySelector('[data-paste-modal]')), false));
  await waitFor(() => assert.ok(container.querySelector('[data-paste-tab-empty]')));
  fireEvent.click(container.querySelector('[data-paste-tab-start]'));
  await waitFor(() => assert.ok(container.querySelector('[data-paste-modal]')));
  assert.equal(container.querySelector('[data-paste-format]').value, 'json');
});

test('schema plugin validates the current document and lists errors', async () => {
  const { container } = mount({ a: 'x' });
  await screen.findByRole('tree');
  const toggle = await moreTool(container, '[data-schema-toggle]');
  fireEvent.click(toggle);
  const input = await waitFor(() => {
    const el = container.querySelector('[data-schema-input]');
    assert.ok(el);
    return el;
  });
  fireEvent.change(input, { target: { value: '{"type":"object","required":["a","id"]}' } });
  fireEvent.click(container.querySelector('[data-schema-validate]'));
  await waitFor(() => {
    assert.ok(container.querySelector('[data-schema-invalid]'));
    const items = container.querySelectorAll('[data-schema-error-item]');
    assert.ok(items.length >= 1);
    assert.match(items[0].textContent, /id/);
  });
  fireEvent.change(input, {
    target: { value: '{"type":"object","required":["a"],"properties":{"a":{"type":"string"}}}' },
  });
  fireEvent.click(container.querySelector('[data-schema-validate]'));
  await waitFor(() => assert.ok(container.querySelector('[data-schema-valid]')));
  fireEvent.change(input, { target: { value: '{bad' } });
  fireEvent.click(container.querySelector('[data-schema-validate]'));
  await waitFor(() => assert.ok(container.querySelector('[data-schema-error]')));
  // A non-object schema must be rejected as an invalid schema, not reported as passing.
  fireEvent.change(input, { target: { value: '["not","a","schema"]' } });
  fireEvent.click(container.querySelector('[data-schema-validate]'));
  await waitFor(() => {
    assert.ok(container.querySelector('[data-schema-error]'));
    assert.match(container.querySelector('[data-schema-error]').textContent, /schema/i);
  });
  // A schema with no constraints and one with unsupported keywords must not silently claim full validity.
  fireEvent.change(input, { target: { value: '{"title":"no rules"}' } });
  fireEvent.click(container.querySelector('[data-schema-validate]'));
  await waitFor(() => {
    assert.ok(container.querySelector('[data-schema-warning="no-constraints"]'));
    assert.ok(container.querySelector('[data-schema-warn]'));
  });
  fireEvent.change(input, { target: { value: '{"type":"object","unevaluatedProperties":false}' } });
  fireEvent.click(container.querySelector('[data-schema-validate]'));
  await waitFor(() => {
    assert.ok(container.querySelector('[data-schema-warning="unsupported"]'));
    assert.ok(container.querySelector('[data-schema-warn]'));
  });
});

test('schema help explains unsupported keywords and hints appear inline', async () => {
  const { container } = mount({ a: 'x' });
  await screen.findByRole('tree');
  const toggle = await moreTool(container, '[data-schema-toggle]');
  fireEvent.click(toggle);
  const input = await waitFor(() => {
    const el = container.querySelector('[data-schema-input]');
    assert.ok(el);
    return el;
  });
  const help = await waitFor(() => {
    const el = container.querySelector('[data-schema-help="true"]');
    assert.ok(el);
    return el;
  });
  assert.equal(help.getAttribute('aria-expanded'), 'false');
  assert.equal(help.getAttribute('aria-label'), 'Schema syntax and limits');
  fireEvent.click(help);
  await waitFor(() => assert.ok(container.querySelector('[data-schema-help-panel="true"]')));
  const panel = container.querySelector('[data-schema-help-panel="true"]');
  assert.equal(help.getAttribute('aria-expanded'), 'true');
  assert.ok(panel.querySelector('[data-schema-help-supported="true"]'));
  const limitIds = Array.from(panel.querySelectorAll('[data-schema-help-limit]')).map((item) =>
    item.getAttribute('data-schema-help-limit'),
  );
  assert.deepEqual(limitIds, ['remote-ref', 'unevaluated-properties', 'unevaluated-items', 'yaml']);
  for (const token of [
    '#/$defs/user',
    'unevaluatedProperties: false',
    'unevaluatedItems: false',
    'properties + additionalProperties: false',
    'prefixItems + items: false',
    'JSON Schema',
  ]) {
    assert.ok(panel.textContent.includes(token), 'schema help mentions ' + token);
  }
  const remoteLimit = panel.querySelector('[data-schema-help-limit="remote-ref"]');
  assert.equal(remoteLimit.querySelector('[data-schema-help-bad="true"]').textContent, '"$ref": "https://…/user.json"');
  assert.equal(remoteLimit.querySelector('[data-schema-help-good="true"]').textContent, '"$ref": "#/$defs/user"');
  // Escape closes only the help; the schema panel and the pasted schema stay open.
  const schemaText = '{"type":"object","properties":{"a":{"type":"string"}}}';
  fireEvent.change(input, { target: { value: schemaText } });
  fireEvent.keyDown(document, { key: 'Escape' });
  await waitFor(() => assert.equal(Boolean(container.querySelector('[data-schema-help-panel="true"]')), false));
  assert.equal(help.getAttribute('aria-expanded'), 'false');
  assert.equal(container.querySelector('[data-schema-input]').value, schemaText);
  // Reopen, then click outside: only the help closes.
  fireEvent.click(help);
  await waitFor(() => assert.ok(container.querySelector('[data-schema-help-panel="true"]')));
  fireEvent.mouseDown(document.body);
  await waitFor(() => assert.equal(Boolean(container.querySelector('[data-schema-help-panel="true"]')), false));
  assert.equal(container.querySelector('[data-schema-input]').value, schemaText);
  // A remote $ref fails validation and the error carries an inline explanation.
  fireEvent.change(input, {
    target: {
      value: '{"type":"object","properties":{"a":{"$ref":"https://example.com/user.json"}}}',
    },
  });
  fireEvent.click(container.querySelector('[data-schema-validate]'));
  await waitFor(() => {
    assert.ok(container.querySelector('[data-schema-invalid]'));
    const item = container.querySelector('[data-schema-error-item]');
    assert.ok(item);
    assert.match(item.textContent, /cannot resolve reference/);
    const hint = item.querySelector('[data-schema-error-hint="true"]');
    assert.ok(hint);
    assert.match(hint.textContent, /#\/\$defs\/name/);
  });
  // Unsupported unevaluated* keywords are ignored with a warning and an inline workaround.
  fireEvent.change(input, {
    target: { value: '{"type":"object","unevaluatedProperties":false,"unevaluatedItems":false}' },
  });
  fireEvent.click(container.querySelector('[data-schema-validate]'));
  await waitFor(() => {
    assert.ok(container.querySelector('[data-schema-warning="unsupported"]'));
    const hints = container.querySelectorAll('[data-schema-warning-hint="true"]');
    assert.equal(hints.length, 2);
    assert.match(hints[0].textContent, /additionalProperties: false/);
    assert.match(hints[1].textContent, /prefixItems \+ items: false/);
  });
});

test('diff view exposes patch copy and filters visible diff lines from search', async () => {
  const { container } = mount({ a: 1 });
  const toggle = await waitFor(() => {
    const button = Array.from(container.querySelectorAll('button')).find((item) =>
      /JSON diff|JSON 对比/.test(item.textContent || ''),
    );
    assert.ok(button);
    return button;
  });
  fireEvent.click(toggle);
  const textarea = await waitFor(() => container.querySelector('[data-diff-input]'));
  fireEvent.change(textarea, { target: { value: '{"a":1,"needle":2}' } });
  await waitFor(() => {
    assert.ok(container.querySelector('[data-diff-copy-patch]'));
    assert.ok(container.querySelector('[data-diff-pick]'));
    assert.ok(container.querySelector('[data-diff-file]'));
  });
  const search = await waitFor(() => container.querySelector('[data-json-tree-search="true"]'));
  fireEvent.change(search, { target: { value: 'needle' } });
  await waitFor(() => {
    const stats = container.querySelector('[data-diff-filter-stats]');
    assert.ok(stats);
    assert.match(stats.textContent, /1 \/ \d+/);
    const hidden = Array.from(container.querySelectorAll('[data-diff-html] tr')).filter(
      (row) => row.style.display === 'none',
    );
    assert.ok(hidden.length >= 1);
  });
  fireEvent.change(search, { target: { value: 'zzz-no-match' } });
  await waitFor(() => {
    const stats = container.querySelector('[data-diff-filter-stats]');
    assert.ok(stats);
    assert.match(stats.textContent, /No diff lines|没有匹配/);
  });
});

test('table view supports column resizing and shared search filtering', async () => {
  const { container } = mount({
    items: [
      { name: 'beta', score: 2 },
      { name: 'alpha', score: 1 },
    ],
  });
  const tree = await screen.findByRole('tree');
  fireEvent.click(within(tree).getByRole('button', { name: 'Table' }));
  await waitFor(() => assert.ok(container.querySelector('.json-tree-kit-table-panel')));
  const table = container.querySelector('.json-tree-kit-table');
  const firstHeader = table.querySelector('th');
  const initialWidth = firstHeader.style.width;
  const handle = table.querySelector('[data-col-resize]');
  assert.ok(handle);
  fireEvent.pointerDown(handle, { clientX: 100, pointerId: 1, button: 0 });
  fireEvent.pointerMove(window, { clientX: 180, pointerId: 1 });
  fireEvent.pointerUp(window, { clientX: 180, pointerId: 1 });
  await waitFor(() => {
    assert.notEqual(firstHeader.style.width, initialWidth);
  });
  const search = await waitFor(() => container.querySelector('[data-json-tree-search="true"]'));
  fireEvent.change(search, { target: { value: 'alpha' } });
  await waitFor(() => {
    const rows = Array.from(table.querySelectorAll('tbody tr')).map((row) => row.textContent);
    assert.ok(rows.some((text) => /alpha/.test(text)));
    assert.ok(!rows.some((text) => /beta/.test(text)));
  });
});

test('typegen opens from the toolbar, generates merged TypeScript, switches to JSON Schema and closes', async () => {
  const { container } = mount({
    order: { id: 1, note: null },
    rows: [
      { id: 1, tags: ['a'], email: 'a@example.test' },
      { id: 2, tags: ['b', 2] },
    ],
    nothing: null,
  });
  const toggle = await moreTool(container, '[data-typegen-toggle]');
  assert.equal(toggle.getAttribute('aria-expanded'), 'false');
  assert.equal(Boolean(container.querySelector('[data-typegen-panel]')), false);

  fireEvent.click(toggle);
  const panel = await waitFor(() => container.querySelector('[data-typegen-panel]'));
  const openedToggle = await moreTool(container, '[data-typegen-toggle]');
  assert.equal(openedToggle.getAttribute('aria-expanded'), 'true');
  assert.equal(panel.querySelector('[data-typegen-scope="root"]').getAttribute('aria-pressed'), 'true');
  assert.equal(panel.querySelector('[data-typegen-scope="selected"]').disabled, true);
  assert.match(
    panel.querySelector('[data-typegen-scope="selected"]').getAttribute('title'),
    /Select a tree node first|请先在树中选择节点/,
  );
  assert.equal(panel.querySelector('[data-typegen-path]').textContent.endsWith('$'), true);
  assert.ok(container.querySelector('[data-typegen-copy]'));
  assert.ok(container.querySelector('[data-typegen-download]'));

  const output = panel.querySelector('[data-typegen-output]');
  assert.equal(output.getAttribute('data-typegen-output-format'), 'typescript');
  const ts = output.textContent;
  assert.match(ts, /^export interface Root \{/);
  assert.match(ts, /\n  order: RootOrder;\n/);
  assert.match(ts, /\n  rows: Array<RootRowsItem>;\n/);
  assert.match(ts, /\n  nothing: null;\n/);
  assert.match(ts, /export interface RootOrder \{\n  id: number;\n  note: null;\n\}/);
  assert.match(
    ts,
    /export interface RootRowsItem \{\n  id: number;\n  tags: Array<string \| number>;\n  email\?: string;\n\}/,
  );

  fireEvent.click(panel.querySelector('[data-typegen-format="jsonschema"]'));
  await waitFor(() => assert.equal(output.getAttribute('data-typegen-output-format'), 'jsonschema'));
  assert.equal(panel.querySelector('[data-typegen-format="jsonschema"]').getAttribute('aria-pressed'), 'true');
  const schema = JSON.parse(output.textContent);
  assert.equal(schema.$schema, 'https://json-schema.org/draft/2020-12/schema');
  assert.equal(schema.title, 'Root');
  assert.deepEqual(schema.required, ['order', 'rows', 'nothing']);
  assert.deepEqual(schema.properties.nothing, { type: 'null' });
  assert.deepEqual(schema.$defs.RootRowsItem.required, ['id', 'tags']);
  assert.deepEqual(schema.$defs.RootRowsItem.properties.tags, {
    type: 'array',
    items: { type: ['string', 'number'] },
  });
  assert.deepEqual(schema.$defs.RootRowsItem.properties.email, { type: 'string' });

  fireEvent.click(panel.querySelector('[data-typegen-format="typescript"]'));
  await waitFor(() => assert.equal(output.getAttribute('data-typegen-output-format'), 'typescript'));
  assert.equal(output.textContent, ts);
  fireEvent.click(panel.querySelector('[data-typegen-close]'));
  await waitFor(() => {
    assert.equal(container.querySelector('[data-result-dock]').getAttribute('data-collapsed'), 'true');
    const pane = panel.closest('[data-result-pane]');
    assert.equal(pane.hidden, true);
    assert.equal(pane.getAttribute('data-active'), 'false');
  });
  /* Collapsing keeps the pane mounted so reopening preserves its state. */
  const reopenToggle = await moreTool(container, '[data-typegen-toggle]');
  assert.equal(reopenToggle.getAttribute('aria-expanded'), 'false');
  fireEvent.click(reopenToggle);
  const reopened = await waitFor(() => {
    assert.equal(container.querySelector('[data-result-dock]').getAttribute('data-collapsed'), 'false');
    const pane = container.querySelector('[data-json-tree-result="typegen"]').closest('[data-result-pane]');
    assert.equal(pane.hidden, false);
    return pane.querySelector('[data-typegen-panel]');
  });
  assert.equal(reopened === panel, true);
  assert.equal(
    reopened.querySelector('[data-typegen-output]').getAttribute('data-typegen-output-format'),
    'typescript',
  );
  assert.equal(reopened.querySelector('[data-typegen-output]').textContent, ts);
});

test('typegen defaults to the selected subtree, follows selection changes and can switch back to the root', async () => {
  const { container } = mount({
    user: { name: 'Ada', contact: { city: 'Paris' }, tags: ['admin', 'owner'] },
    audit: [{ action: 'login' }, { action: 'logout', ok: true }],
    other: { count: 1 },
  });
  const tree = await screen.findByRole('tree');
  fireEvent.click(within(tree).getByText('"user"').closest('[role="treeitem"]'));
  fireEvent.click(await moreTool(container, '[data-typegen-toggle]'));
  const panel = await waitFor(() => container.querySelector('[data-typegen-panel]'));
  const output = panel.querySelector('[data-typegen-output]');
  await waitFor(() =>
    assert.equal(panel.querySelector('[data-typegen-scope="selected"]').getAttribute('aria-pressed'), 'true'),
  );
  assert.equal(panel.querySelector('[data-typegen-scope="selected"]').disabled, false);
  assert.equal(panel.querySelector('[data-typegen-path]').textContent.trim().endsWith('user'), true);
  assert.match(
    output.textContent,
    /^export interface Root \{\n  name: string;\n  contact: RootContact;\n  tags: Array<string>;\n\}/,
  );
  assert.ok(!output.textContent.includes('audit'));
  assert.ok(!output.textContent.includes('other'));

  fireEvent.click(within(tree).getByText('"audit"').closest('[role="treeitem"]'));
  await waitFor(() => {
    assert.equal(panel.querySelector('[data-typegen-path]').textContent.trim().endsWith('audit'), true);
    assert.match(
      output.textContent,
      /^export type Root = Array<RootItem>;\n\nexport interface RootItem \{\n  action: string;\n  ok\?: boolean;\n\}/,
    );
  });

  fireEvent.click(panel.querySelector('[data-typegen-scope="root"]'));
  await waitFor(() =>
    assert.equal(panel.querySelector('[data-typegen-scope="root"]').getAttribute('aria-pressed'), 'true'),
  );
  assert.equal(panel.querySelector('[data-typegen-path]').textContent.trim().endsWith('$'), true);
  assert.match(output.textContent, /\n  user: RootUser;\n  audit: Array<RootAuditItem>;\n  other: RootOther;\n/);

  fireEvent.click(panel.querySelector('[data-typegen-scope="selected"]'));
  await waitFor(() => {
    assert.equal(panel.querySelector('[data-typegen-scope="selected"]').getAttribute('aria-pressed'), 'true');
    assert.match(output.textContent, /^export type Root = Array<RootItem>;/);
    assert.equal(panel.querySelector('[data-typegen-path]').textContent.trim().endsWith('audit'), true);
  });
});

test('typegen copies and downloads TypeScript and JSON Schema with matching content and names', async () => {
  const clipboard = captureClipboard();
  const originalCreate = URL.createObjectURL;
  const originalRevoke = URL.revokeObjectURL;
  const originalClick = window.HTMLAnchorElement.prototype.click;
  const blobs = [];
  const downloads = [];
  URL.createObjectURL = (blob) => {
    blobs.push(blob);
    return 'blob:typegen-' + blobs.length;
  };
  URL.revokeObjectURL = () => {};
  window.HTMLAnchorElement.prototype.click = function click() {
    downloads.push({ href: this.href, download: this.download, blob: blobs[blobs.length - 1] });
  };
  try {
    const { container } = mount(
      { records: [{ x: 1 }, { x: 2, y: 'z' }], missing: null },
      { path: 'D:/tmp/api-reply.json' },
    );
    fireEvent.click(await moreTool(container, '[data-typegen-toggle]'));
    const panel = await waitFor(() => container.querySelector('[data-typegen-panel]'));
    const output = panel.querySelector('[data-typegen-output]');
    const status = panel.querySelector('[data-typegen-status]');
    const ts = output.textContent;

    fireEvent.click(panel.querySelector('[data-typegen-copy]'));
    await waitFor(() => assert.match(status.textContent, /Copied|已复制/));
    assert.equal(clipboard.writes.length, 1);
    assert.equal(clipboard.writes[0], ts);
    fireEvent.click(panel.querySelector('[data-typegen-download]'));
    await waitFor(() => assert.equal(downloads.length, 1));
    assert.equal(downloads[0].download, 'api-reply.ts');
    assert.equal(downloads[0].href, 'blob:typegen-' + blobs.length);
    assert.match(downloads[0].blob.type, /^text\/typescript/);
    assert.equal(await readBlobText(downloads[0].blob), ts);
    await waitFor(() => assert.match(status.textContent, /Downloaded|已下载/));
    assert.equal(container.querySelectorAll('a[download]').length, 0);

    fireEvent.click(panel.querySelector('[data-typegen-format="jsonschema"]'));
    await waitFor(() => assert.equal(output.getAttribute('data-typegen-output-format'), 'jsonschema'));
    const schemaText = output.textContent;
    fireEvent.click(panel.querySelector('[data-typegen-copy]'));
    await waitFor(() => assert.equal(clipboard.writes.length, 2));
    assert.equal(clipboard.writes[1], schemaText);
    fireEvent.click(panel.querySelector('[data-typegen-download]'));
    await waitFor(() => assert.equal(downloads.length, 2));
    assert.equal(downloads[1].download, 'api-reply.schema.json');
    assert.match(downloads[1].blob.type, /^application\/schema\+json/);
    assert.equal(await readBlobText(downloads[1].blob), schemaText);
    const schema = JSON.parse(schemaText);
    assert.deepEqual(schema.required, ['records', 'missing']);
    assert.deepEqual(schema.$defs.RootRecordsItem.required, ['x']);
    assert.deepEqual(schema.properties.records.items, { $ref: '#/$defs/RootRecordsItem' });
    await new Promise((resolve) => setTimeout(resolve, 1100));
  } finally {
    URL.createObjectURL = originalCreate;
    URL.revokeObjectURL = originalRevoke;
    window.HTMLAnchorElement.prototype.click = originalClick;
    clipboard.restore();
  }
});

test('typegen names selected downloads after the subtree and falls back to copying when download is unavailable', async () => {
  const clipboard = captureClipboard();
  const originalCreate = URL.createObjectURL;
  const originalRevoke = URL.revokeObjectURL;
  const originalClick = window.HTMLAnchorElement.prototype.click;
  const blobs = [];
  const downloads = [];
  URL.createObjectURL = (blob) => {
    blobs.push(blob);
    return 'blob:typegen-selected-' + blobs.length;
  };
  URL.revokeObjectURL = () => {};
  window.HTMLAnchorElement.prototype.click = function click() {
    downloads.push({ href: this.href, download: this.download, blob: blobs[blobs.length - 1] });
  };
  try {
    const { container } = mount(
      {
        'user profile': { name: 'Ada', tags: ['a', 2] },
        other: { enabled: true },
      },
      { path: 'D:/tmp/order list.json' },
    );
    const tree = await screen.findByRole('tree');
    fireEvent.click(within(tree).getByText('"user profile"').closest('[role="treeitem"]'));
    fireEvent.click(await moreTool(container, '[data-typegen-toggle]'));
    const panel = await waitFor(() => container.querySelector('[data-typegen-panel]'));
    const output = panel.querySelector('[data-typegen-output]');
    const status = panel.querySelector('[data-typegen-status]');
    await waitFor(() =>
      assert.equal(panel.querySelector('[data-typegen-scope="selected"]').getAttribute('aria-pressed'), 'true'),
    );
    assert.equal(panel.querySelector('[data-typegen-path]').textContent.includes('user profile'), true);
    assert.match(
      output.textContent,
      /^export interface Root \{\n  name: string;\n  tags: Array<string \| number>;\n\}/,
    );
    fireEvent.click(panel.querySelector('[data-typegen-download]'));
    await waitFor(() => assert.equal(downloads.length, 1));
    assert.equal(downloads[0].download, 'order list.user_profile.ts');
    assert.equal(await readBlobText(downloads[0].blob), output.textContent);

    URL.createObjectURL = undefined;
    const text = output.textContent;
    fireEvent.click(panel.querySelector('[data-typegen-download]'));
    await waitFor(() => assert.equal(clipboard.writes.length, 1));
    assert.equal(clipboard.writes[0], text);
    await waitFor(() => assert.match(status.textContent, /Download unavailable; copied|下载不可用，已复制/));
    await new Promise((resolve) => setTimeout(resolve, 1100));
  } finally {
    URL.createObjectURL = originalCreate;
    URL.revokeObjectURL = originalRevoke;
    window.HTMLAnchorElement.prototype.click = originalClick;
    clipboard.restore();
  }
});

test('typegen renders in the shared result dock with its output inside the common scrolling body', async () => {
  const { container } = mount({ service: 'billing', items: [{ id: 1 }, { id: 2, name: 'two' }] });
  const tree = await screen.findByRole('tree');
  fireEvent.click(await moreTool(container, '[data-typegen-toggle]'));
  const panel = await waitFor(() => container.querySelector('[data-typegen-panel]'));
  const pane = panel.closest('[data-result-pane]');
  const dock = pane.closest('[data-result-dock]');
  assert.equal(pane.getAttribute('data-result-pane'), 'typegen');
  assert.equal(pane.hidden, false);
  assert.equal(dock.getAttribute('data-active-result'), 'typegen');
  assert.ok(dock.classList.contains('json-tree-kit-resultdock'));
  assert.ok(panel.classList.contains('json-tree-kit-resultpanel'));
  assert.ok(panel.classList.contains('json-tree-kit-tg'));

  // The dock owns folding and resizing; typegen only fills the pane and the
  // common overflow:auto body instead of positioning itself over the tree.
  const body = panel.querySelector('[data-result-body]');
  assert.ok(body.classList.contains('json-tree-kit-resultbody'));
  assert.ok(body.classList.contains('json-tree-kit-tg-body'));

  const output = panel.querySelector('[data-typegen-output]');
  const codeStyle = window.getComputedStyle(output);
  assert.equal(codeStyle.minHeight, '140px');

  const css = Array.from(container.querySelectorAll('style'))
    .map((node) => node.textContent)
    .join('\n');
  assert.ok(css.includes('.json-tree-kit-resultdock{position:relative;z-index:5;flex:none;'));
  assert.ok(css.includes('height:clamp(144px,30%,300px)'));
  assert.ok(css.includes('.json-tree-kit-resultbody{flex:1 1 auto;min-height:0;min-width:0;'));
  assert.ok(css.includes('.json-tree-kit-tg-code{display:block;'));
  assert.ok(!css.includes('.json-tree-kit-tg{position:absolute'));

  // The drawer is non-modal: the tree stays available for changing the selected subtree.
  const node = within(tree).getByText('"service"').closest('[role="treeitem"]');
  fireEvent.click(node);
  await waitFor(() =>
    assert.equal(panel.querySelector('[data-typegen-scope="selected"]').getAttribute('aria-pressed'), 'true'),
  );
  assert.equal(panel.querySelector('[data-typegen-path]').textContent.includes('service'), true);
  assert.match(output.textContent, /^export type Root = string;/);
});

test('large result sets render incrementally without auto-expanding every match', async () => {
  const items = Array.from({ length: 2100 }, (_, index) => ({ id: index, label: 'item-' + index }));
  const { container } = mount({ items });
  await screen.findByRole('tree');

  const search = container.querySelector('[data-json-tree-search="true"]');
  fireEvent.change(search, { target: { value: 'item-' } });
  await waitFor(() => {
    const count = container.querySelector('[data-search-result-count]');
    assert.ok(count);
    assert.match(count.textContent, /2100 matches/);
  });

  /* More matches than the auto-open limit: the tree keeps its own expansion
     instead of opening 2100 records, while matches stay highlighted. */
  const tree = screen.getByRole('tree');
  assert.equal(Boolean(within(tree).queryByText('"label"')), false);
  assert.ok(container.querySelector('.json-tree-kit-result'));
  assert.equal(container.querySelectorAll('.json-tree-kit-result').length, 200);
  const more = container.querySelector('[data-search-more]');
  assert.ok(more, 'truncated result lists should say how many rows are shown');
  assert.match(more.textContent, /200/);
  assert.match(more.textContent, /2100/);

  /* Jumping to a result still reveals its path. */
  fireEvent.click(container.querySelector('.json-tree-kit-result'));
  await waitFor(() => {
    const crumbs = Array.from(container.querySelectorAll('.json-tree-kit-crumb')).map((el) => el.textContent);
    assert.deepEqual(crumbs, ['$', 'items', '[0]', 'label']);
    assert.equal(Boolean(within(screen.getByRole('tree')).queryByText('"label"')), true);
  });
});
