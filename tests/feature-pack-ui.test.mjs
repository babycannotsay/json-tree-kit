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

function mount(content, props = {}) {
  mountSeq += 1;
  const viewer = createViewer(createJsonTree);
  disposeViewer = viewer.dispose;
  const View = viewer.SidebarJsonViewer;
  return render(React.createElement(View, {
    content: typeof content === 'string' ? content : JSON.stringify(content),
    path: `D:/tmp/sample-${mountSeq}.json`,
    scope: { sessionId: `ui-feature-pack-${mountSeq}` },
    mtimeMs: 1,
    onReload: () => {},
    ...props,
  }));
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
  const { container } = mount({ items: [{ name: 'a', price: 5 }, { name: 'b', price: 20 }] });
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
    assert.equal(panel.querySelector('[data-query-path]'), null);
    assert.equal(panel.querySelectorAll('button').length, 0);
  });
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
  assert.equal(within(tree).queryByText('"deep"'), null);
  const valueRow = within(tree).getByText('"value"').closest('[role="treeitem"]');
  assert.ok(valueRow);
  assert.equal(valueRow.getAttribute('aria-expanded'), 'false');
  fireEvent.click(valueRow);
  await waitFor(() => assert.ok(within(tree).getByText('"deep"')));
  assert.equal(valueRow.getAttribute('aria-expanded'), 'true');
  fireEvent.keyDown(valueRow, { key: 'Enter' });
  await waitFor(() => assert.equal(within(tree).queryByText('"deep"'), null));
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
  assert.equal(container.querySelector('[data-json-tree-query] pre'), null);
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
  const { container } = mount({ items: [{ name: 'a', price: 5 }, { name: 'b', price: 20 }] });
  const input = await waitFor(() => container.querySelector('[data-json-tree-query-input]'));
  fireEvent.change(input, { target: { value: '$.items[*].name' } });
  const box = input.parentElement;
  const help = box.querySelector('[data-json-tree-query-help]');
  assert.ok(help);
  assert.ok(help.querySelector('svg'));
  assert.equal(help.textContent.trim(), '');
  assert.equal(box.lastElementChild, help);
  assert.equal(help.getAttribute('aria-expanded'), 'false');
  fireEvent.click(help);
  await waitFor(() => assert.ok(container.querySelector('[data-json-tree-query-help-panel]')));
  const panel = container.querySelector('[data-json-tree-query-help-panel]');
  assert.equal(help.getAttribute('aria-expanded'), 'true');
  for (const token of ['$.key', '[*]', '[0:2]', '..key', '[?(@.price > 10)]', '@.field', '&&', '||', '==', 'true', 'null']) {
    assert.ok(panel.textContent.includes(token), 'help lists ' + token);
  }
  fireEvent.keyDown(document, { key: 'Escape' });
  await waitFor(() => assert.equal(container.querySelector('[data-json-tree-query-help-panel]'), null));
  assert.equal(input.value, '$.items[*].name');
  assert.equal(help.getAttribute('aria-expanded'), 'false');
});

test('selecting a node shows a Copy JSONPath footer action', async () => {
  const descriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
  const writes = [];
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText: (text) => { writes.push(text); return Promise.resolve(); } },
  });
  try {
    const { container } = mount({ name: 'Ada' });
    const tree = await screen.findByRole('tree');
    assert.equal(container.querySelector('[data-json-tree-query-copy-jsonpath]'), null);
    const row = within(tree).getByText('"name"').closest('[role="treeitem"]');
    assert.ok(row);
    fireEvent.click(row);
    const copy = await waitFor(() => {
      const button = container.querySelector('[data-json-tree-query-copy-jsonpath]');
      assert.ok(button);
      return button;
    });
    assert.equal(copy.textContent, 'Copy JSONPath');
    fireEvent.click(copy);
    await waitFor(() => assert.deepEqual(writes, ['$.name']));
    await waitFor(() => assert.match(copy.textContent, /Copied|已复制/));
  } finally {
    if (descriptor) Object.defineProperty(navigator, 'clipboard', descriptor);
    else delete navigator.clipboard;
  }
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
    const input = container.querySelector('[data-json-tree-query-input]');
    assert.equal(input.value, '$[?(@.taxFreeAmount > 100)].taxFreeAmount');
    const queryPanel = container.querySelector('[data-json-tree-query]');
    assert.ok(queryPanel);
    const tree = queryPanel.querySelector('[data-json-tree-query-tree]');
    assert.ok(tree);
    assert.deepEqual(JSON.parse(tree.getAttribute('data-json')), [{ path: '$[1].taxFreeAmount', value: 150 }]);
    assert.ok(tree.textContent.includes('$[1].taxFreeAmount'));
    assert.equal(queryPanel.querySelector('[data-query-path]'), null);
  });
  assert.equal(container.querySelector('[data-json-tree-generate-panel]'), null);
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
  const options = (root) => Array.from(root.querySelectorAll('[data-json-tree-generate-op] option')).map((el) => el.value);
  assert.deepEqual(options(panel), ['>', '>=', '<', '<=', '==', '!=']);
  assert.equal(panel.querySelector('[data-json-tree-generate-op]').value, '==');
  let value = panel.querySelector('[data-json-tree-generate-value]');
  assert.ok(value);
  assert.equal(value.tagName, 'INPUT');
  assert.equal(value.type, 'text');
  fireEvent.change(value, { target: { value: 'Ada' } });
  await waitFor(() => assert.equal(panel.querySelector('[data-json-tree-generate-preview]').textContent, '$.items[?(@.name == "Ada")].name'));
  fireEvent.click(within(tree).getByText('"active"'));
  await waitFor(() => assert.equal(container.querySelector('[data-json-tree-generate-panel]'), null));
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
  await waitFor(() => assert.equal(panel.querySelector('[data-json-tree-generate-preview]').textContent, '$.items[?(@.active == true)].active'));
  fireEvent.click(within(tree).getByText('"note"'));
  await waitFor(() => assert.equal(container.querySelector('[data-json-tree-generate-panel]'), null));
  fireEvent.click(container.querySelector('[data-json-tree-generate-jsonpath]'));
  panel = await waitFor(() => {
    const el = container.querySelector('[data-json-tree-generate-panel]');
    assert.ok(el);
    return el;
  });
  assert.equal(panel.querySelector('[data-json-tree-generate-value]'), null);
  assert.equal(panel.querySelector('[data-json-tree-generate-preview]').textContent, '$.items[?(@.note == null)].note');
  assert.equal(panel.querySelector('[data-json-tree-generate-apply]').disabled, false);
});

test('export bar offers JSON, CSV and YAML output', async () => {
  const { container } = mount({ a: 1, b: 'x' });
  const select = await waitFor(() => container.querySelector('[data-export-format]'));
  const options = Array.from(select.querySelectorAll('option')).map((el) => el.value);
  assert.deepEqual(options, ['json-pretty', 'json-min', 'csv', 'yaml']);
  assert.ok(container.querySelector('[data-export-copy]'));
  assert.ok(container.querySelector('[data-export-download]'));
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
  assert.equal(panel.querySelector('[data-json-embedded-node="$.nested.deep.tail"]'), null);
  assert.equal(panel.querySelector('[data-str-json-expand-all]'), null);
  assert.equal(panel.querySelector('[data-str-json-collapse-all]'), null);
  assert.equal(panel.querySelector('[data-str-json-copy-path]'), null);
  assert.equal(panel.querySelector('[data-str-json-copy-value]'), null);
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
    assert.equal(container.querySelector('[data-json-embedded-node="$.nested.deep.tail"]'), null);
  });
});

test('embedded JSON keys can be sorted by character', async () => {
  const embedded = JSON.stringify({ beta: 1, A: 2, a: 3, nested: { z: 1, a: 2, '10': 3, '2': 4 } });
  const { container } = mount({ payload: embedded });
  const tree = await screen.findByRole('tree');
  const row = within(tree).getByText('"payload"').closest('[role="treeitem"]');
  fireEvent.click(row);
  let panel;
  await waitFor(() => {
    panel = container.querySelector('[data-json-tree-strings]');
    assert.ok(panel && panel.querySelector('[data-json-embedded-tree]'));
  });
  const keysAtDepth = (depth) => Array.from(panel.querySelectorAll(`[data-json-embedded-depth="${depth}"]`))
    .map((el) => el.getAttribute('data-json-embedded-key'));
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

test('diff view compares against pasted JSON in git-style HTML', async () => {
  const { container } = mount({ a: 1 });
  const toggle = await waitFor(() => {
    const button = Array.from(container.querySelectorAll('button')).find((item) => /JSON diff|JSON 对比/.test(item.textContent || ''));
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
    const button = Array.from(container.querySelectorAll('button')).find((item) => /JSON diff|JSON 对比/.test(item.textContent || ''));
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
      assert.equal(container.querySelector('[data-mode="source"]'), null);
    });
    fireEvent.click(container.querySelector('[data-sidebar-paste-back]'));
    await waitFor(() => {
      assert.equal(container.querySelector('[data-sidebar-pasted]'), null);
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
    assert.ok(container.firstElementChild.classList.contains('json-tree-kit'), 'paste tab must carry the base class for theme variables');
    assert.equal(container.querySelector('[data-paste-tab-open]').getAttribute('data-mode-action'), 'true');
    fireEvent.click(container.querySelector('[data-paste-tab-start]'));
    await waitFor(() => assert.ok(container.querySelector('[data-paste-modal]')));
    fireEvent.change(container.querySelector('[data-paste-input]'), { target: { value: '{"standalone":{"ok":true}}' } });
    fireEvent.click(container.querySelector('[data-paste-submit]'));
    await waitFor(() => {
      const pasted = container.querySelector('[data-pasted-view]');
      assert.ok(pasted);
      assert.match(pasted.textContent, /standalone/);
      assert.equal(container.querySelector('[data-mode="source"]'), null);
      assert.equal(container.querySelector('[data-mode]'), null);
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
  fireEvent.change(container.querySelector('[data-paste-input]'), { target: { value: '{X:1}' } });
  fireEvent.click(container.querySelector('[data-paste-submit]'));
  await waitFor(() => assert.ok(container.querySelector('[data-paste-error]')));
  assert.equal(container.querySelector('[data-sidebar-pasted]'), null);

  select = container.querySelector('[data-paste-format]');
  fireEvent.change(select, { target: { value: 'json5' } });
  fireEvent.click(container.querySelector('[data-paste-submit]'));
  await waitFor(() => {
    const pasted = container.querySelector('[data-sidebar-pasted]');
    assert.ok(pasted);
    assert.match(pasted.textContent, /X/);
    assert.equal(container.querySelector('[data-paste-modal]'), null);
  });
  fireEvent.click(container.querySelector('[data-sidebar-paste-back]'));
  await waitFor(() => assert.equal(container.querySelector('[data-sidebar-pasted]'), null));

  fireEvent.click(container.querySelector('[data-sidebar-paste]'));
  await waitFor(() => assert.ok(container.querySelector('[data-paste-modal]')));
  select = container.querySelector('[data-paste-format]');
  assert.equal(select.value, 'json');
  fireEvent.change(select, { target: { value: 'jsonc' } });
  fireEvent.change(container.querySelector('[data-paste-input]'), { target: { value: '{/* note */ X: 1,}' } });
  fireEvent.click(container.querySelector('[data-paste-submit]'));
  await waitFor(() => assert.match(container.querySelector('[data-sidebar-pasted]').textContent, /X/));
  fireEvent.click(container.querySelector('[data-sidebar-paste-back]'));
  await waitFor(() => assert.equal(container.querySelector('[data-sidebar-pasted]'), null));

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
    const labels = Array.from(container.querySelectorAll('[data-pasted-view] .json-tree-kit-index')).map((el) => el.textContent);
    assert.deepEqual(labels, ['0', '1']);
  });

  fireEvent.click(container.querySelector('[data-paste-tab-edit]'));
  await waitFor(() => assert.ok(container.querySelector('[data-paste-modal]')));
  assert.equal(container.querySelector('[data-paste-format]').value, 'jsonl');
  fireEvent.click(container.querySelector('[data-paste-close]'));
  await waitFor(() => assert.equal(container.querySelector('[data-paste-modal]'), null));
  await waitFor(() => assert.ok(container.querySelector('[data-paste-tab-empty]')));
  fireEvent.click(container.querySelector('[data-paste-tab-start]'));
  await waitFor(() => assert.ok(container.querySelector('[data-paste-modal]')));
  assert.equal(container.querySelector('[data-paste-format]').value, 'json');
});

test('schema plugin validates the current document and lists errors', async () => {
  const { container } = mount({ a: 'x' });
  await screen.findByRole('tree');
  const toggle = await waitFor(() => {
    const button = container.querySelector('[data-schema-toggle]');
    assert.ok(button);
    return button;
  });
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
  fireEvent.change(input, { target: { value: '{"type":"object","required":["a"],"properties":{"a":{"type":"string"}}}' } });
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

test('diff view exposes patch copy and filters visible diff lines from search', async () => {
  const { container } = mount({ a: 1 });
  const toggle = await waitFor(() => {
    const button = Array.from(container.querySelectorAll('button')).find((item) => /JSON diff|JSON 对比/.test(item.textContent || ''));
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
    const hidden = Array.from(container.querySelectorAll('[data-diff-html] tr')).filter((row) => row.style.display === 'none');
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
