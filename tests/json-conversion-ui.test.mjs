import test, { afterEach, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { parseYaml, isStructuredYaml } from '../src/models/yaml-model.js';
import { setupUi, createViewer } from './ui-setup.mjs';

const { React, rtl, createJsonTree } = await setupUi();
const { render, screen, fireEvent, cleanup, within, waitFor } = rtl;
const { createPastedEntry, detectPasteFormat, pastePath } = await import('../src/client/app-paste.js');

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
  const text = typeof content === 'string' ? content : JSON.stringify(content);
  return render(
    React.createElement(viewer.SidebarJsonViewer, {
      content: text,
      text,
      path: `D:/tmp/conversion-${mountSeq}.json`,
      scope: { sessionId: `ui-conversion-${mountSeq}` },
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

function mainTree(container) {
  return container.querySelector('[role="tree"].json-tree-kit-scroll');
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

test('YAML safe loader produces JSON values and rejects unsafe or ambiguous input', () => {
  const parsed = parseYaml(
    'title: json-tree\nenabled: true\nsize: 0x10\nword: yes\nitems:\n  - one\n  - 2\nnested:\n  text: "你好"\n  empty: null\n',
  );
  assert.equal(parsed.ok, true);
  assert.deepEqual(parsed.value, {
    title: 'json-tree',
    enabled: true,
    size: 16,
    word: 'yes',
    items: ['one', 2],
    nested: { text: '你好', empty: null },
  });
  assert.equal(isStructuredYaml('title: json-tree\n'), true);
  assert.deepEqual(parseYaml('# comment only\n'), { ok: true, value: null });
  const scalar = parseYaml('hello\n');
  assert.deepEqual(scalar, { ok: true, value: 'hello' });
  assert.equal(isStructuredYaml('hello\n'), false);
  assert.equal(parseYaml('when: 2020-01-01\n').value.when, '2020-01-01');

  const proto = parseYaml('__proto__: 1\nnormal: ok\n');
  assert.equal(proto.ok, true);
  assert.equal(Object.getPrototypeOf(proto.value), Object.prototype);
  assert.equal(Object.prototype.hasOwnProperty.call(proto.value, '__proto__'), true);
  assert.equal(JSON.stringify(proto.value), '{"__proto__":1,"normal":"ok"}');

  const unsafe = [
    ['base: &b {a: 1}\ncopy: *b\n', /anchor|alias|别名|锚点/i],
    ['value: !!binary aGk=\n', /tag|标签/i],
    ['when: !!timestamp 2020-01-01\n', /tag|标签/i],
    ['limit: .inf\n', /finite|有限|Infinity/i],
    ['a: 1\na: 2\n', /unique|unique/i],
    ['? [a, b]\n: value\n', /keys|键/i],
    ['a: 1\n---\nb: 2\n', /document|文档/i],
  ];
  for (const [text, expected] of unsafe) {
    const result = parseYaml(text);
    assert.equal(result.ok, false, text);
    assert.match(result.message, expected, text);
  }
  const duplicate = parseYaml('a: 1\na: 2\n');
  assert.deepEqual(duplicate.at, { line: 2, column: 1 });
  const indentation = parseYaml('a:\n  b: 1\n c: 2\n');
  assert.equal(indentation.ok, false);
  assert.deepEqual(indentation.at, { line: 3, column: 1 });
});

test('JSON arrays export as JSONL/NDJSON and reopen as a JSON array', async () => {
  const clipboard = captureClipboard();
  try {
    const values = [
      { id: 1, nested: { ok: true }, text: 'line\nbreak' },
      { id: 2, items: { first: 2, second: 3 } },
      'tail',
    ];
    const first = mount(values);
    const format = await waitFor(() => {
      const found = first.container.querySelector('[data-export-format]');
      assert.ok(found);
      return found;
    });
    fireEvent.change(format, { target: { value: 'jsonl' } });
    fireEvent.click(first.container.querySelector('[data-export-copy]'));
    await waitFor(() => assert.equal(clipboard.writes.length, 1));
    const jsonl = clipboard.writes[0];
    assert.equal(jsonl, values.map((value) => JSON.stringify(value)).join('\n'));
    assert.equal(jsonl.split('\n').length, values.length);
    fireEvent.change(format, { target: { value: 'ndjson' } });
    fireEvent.click(first.container.querySelector('[data-export-copy]'));
    await waitFor(() => assert.equal(clipboard.writes.length, 2));
    assert.equal(clipboard.writes[1], jsonl);

    disposeViewer();
    disposeViewer = null;
    cleanup();
    const second = mount(jsonl, { path: 'D:/tmp/roundtrip.ndjson' });
    const tree = await waitFor(() => {
      const found = mainTree(second.container);
      assert.ok(found);
      return found;
    });
    assert.match(tree.textContent, /"id"/);
    assert.match(tree.textContent, /"nested"/);
    assert.deepEqual(
      Array.from(second.container.querySelectorAll('.json-tree-kit-index')).map((el) => el.textContent),
      ['0', '1', '2'],
    );

    const formatBack = await waitFor(() => {
      const found = second.container.querySelector('[data-export-format]');
      assert.ok(found);
      return found;
    });
    fireEvent.change(formatBack, { target: { value: 'json-pretty' } });
    fireEvent.click(second.container.querySelector('[data-export-copy]'));
    await waitFor(() => assert.equal(clipboard.writes.length, 3));
    assert.deepEqual(JSON.parse(clipboard.writes[2]), values);
    assert.match(clipboard.writes[2], /\n  /);
  } finally {
    clipboard.restore();
  }
});

test('YAML participates in manual paste imports and safe auto-detection', () => {
  const yaml = 'title: demo\nitems:\n  - id: 1\n    ok: true\n';
  assert.equal(detectPasteFormat(yaml, 'json'), 'yaml');
  assert.equal(detectPasteFormat('{"a": 1}', 'yaml'), 'yaml');
  assert.equal(detectPasteFormat('plain prose', 'json'), null);
  const entry = createPastedEntry(yaml, 'yaml');
  assert.equal(entry.ok, true);
  assert.equal(entry.entry.format, 'yaml');
  assert.match(pastePath(entry.entry), /\.yaml$/);
  const scalar = createPastedEntry('hello', 'yaml');
  assert.equal(scalar.ok, true);
  assert.equal(createPastedEntry('a: 1\na: 2', 'yaml').ok, false);
  assert.equal(createPastedEntry('a: 1', 'json').ok, false);
});

test('escaping result opens its decoded JSON as the main tree and returns to the original document', async () => {
  const rawJson = '{"nested":{"answer":42},"items":["a","b"]}';
  const { container } = mount({ original: 'keep', value: rawJson });
  const tree = await screen.findByRole('tree');
  fireEvent.click(within(tree).getByText('"value"').closest('[role="treeitem"]'));
  await waitFor(() => assert.ok(screen.getByRole('button', { name: 'Locate in source' })));

  fireEvent.click(await moreTool(container, '[data-escape-toggle]'));
  const panel = await waitFor(() => {
    const found = container.querySelector('[data-escape-panel]');
    assert.ok(found);
    return found;
  });
  const input = panel.querySelector('[data-escape-input]');
  fireEvent.change(input, { target: { value: JSON.stringify(rawJson) } });
  fireEvent.click(panel.querySelector('[data-escape-mode="unescape"]'));
  const open = await waitFor(() => {
    const button = panel.querySelector('[data-escape-open-tree]');
    assert.ok(button);
    return button;
  });
  assert.equal(panel.querySelector('[data-escape-output]').textContent, rawJson);
  fireEvent.click(open);
  await waitFor(() => {
    assert.ok(container.querySelector('[data-opened-json="true"]'));
    assert.match(mainTree(container).textContent, /"nested"/);
    assert.match(mainTree(container).textContent, /42/);
    assert.doesNotMatch(mainTree(container).textContent, /"original"/);
  });
  assert.equal(Boolean(screen.queryByRole('button', { name: 'Locate in source' })), false);

  fireEvent.change(input, { target: { value: 'plain text' } });
  await waitFor(() => assert.equal(Boolean(panel.querySelector('[data-escape-open-tree]')), false));
  fireEvent.change(input, { target: { value: JSON.stringify(rawJson) } });
  await waitFor(() => assert.ok(panel.querySelector('[data-escape-open-tree]')));

  fireEvent.click(container.querySelector('[data-opened-back="true"]'));
  await waitFor(() => {
    assert.equal(Boolean(container.querySelector('[data-opened-json="true"]')), false);
    assert.match(mainTree(container).textContent, /"original"/);
    assert.doesNotMatch(mainTree(container).textContent, /"nested"/);
  });
  fireEvent.click(within(mainTree(container)).getByText('"original"').closest('[role="treeitem"]'));
  await waitFor(() => assert.ok(screen.getByRole('button', { name: 'Locate in source' })));
});

test('string inspection can open embedded JSON as the main tree', async () => {
  const embedded = JSON.stringify({ deep: { marker: 'main-view-value' } });
  const { container } = mount({ payload: embedded, untouched: 'keep-me' });
  const tree = await screen.findByRole('tree');
  fireEvent.click(within(tree).getByText('"payload"').closest('[role="treeitem"]'));
  const open = await waitFor(() => {
    const button = container.querySelector('[data-str-json-open-main]');
    assert.ok(button);
    return button;
  });
  fireEvent.click(open);
  await waitFor(() => {
    assert.ok(container.querySelector('[data-opened-json="true"]'));
    assert.match(mainTree(container).textContent, /marker/);
    assert.match(mainTree(container).textContent, /main-view-value/);
    assert.doesNotMatch(mainTree(container).textContent, /untouched/);
  });
  fireEvent.click(container.querySelector('[data-opened-back="true"]'));
  await waitFor(() => {
    assert.equal(Boolean(container.querySelector('[data-opened-json="true"]')), false);
    assert.match(mainTree(container).textContent, /untouched/);
  });
});

test('paste tab opens YAML, reports duplicate keys and keeps the YAML choice for editing', async () => {
  const viewer = createViewer(createJsonTree);
  disposeViewer = viewer.dispose;
  const { container } = render(React.createElement(viewer.PasteTab, {}));
  await waitFor(() => assert.ok(container.querySelector('[data-paste-tab-start]')));
  fireEvent.click(container.querySelector('[data-paste-tab-start]'));
  const modal = await waitFor(() => {
    const found = container.querySelector('[data-paste-modal]');
    assert.ok(found);
    return found;
  });
  const input = modal.querySelector('[data-paste-input]');
  fireEvent.change(input, { target: { value: 'title: demo\nitems:\n  - one\n  - two\n' } });
  await waitFor(() => assert.equal(container.querySelector('[data-paste-format]').value, 'yaml'));
  fireEvent.click(container.querySelector('[data-paste-submit]'));
  await waitFor(() => {
    const pasted = container.querySelector('[data-pasted-view]');
    assert.ok(pasted);
    assert.match(pasted.textContent, /"title"/);
    assert.match(pasted.textContent, /demo/);
    assert.match(pasted.textContent, /two/);
  });
  fireEvent.click(container.querySelector('[data-paste-tab-edit]'));
  await waitFor(() => assert.ok(container.querySelector('[data-paste-modal]')));
  assert.equal(container.querySelector('[data-paste-format]').value, 'yaml');
  fireEvent.change(container.querySelector('[data-paste-input]'), { target: { value: 'a: 1\na: 2\n' } });
  fireEvent.click(container.querySelector('[data-paste-submit]'));
  await waitFor(() => {
    const error = container.querySelector('[data-paste-error]');
    assert.ok(error);
    assert.match(error.textContent, /unique/i);
  });
});

test('YAML files render as trees, reject invalid YAML and disable source offsets', async () => {
  const { container } = mount('title: config\nenabled: true\nitems:\n  - first\n  - 2\n', {
    path: 'D:/tmp/config.yaml',
  });
  const tree = await waitFor(() => {
    const found = mainTree(container);
    assert.ok(found);
    return found;
  });
  assert.ok(within(tree).getByText('"title"'));
  assert.ok(within(tree).getByText('"config"'));
  assert.ok(within(tree).getByText('"items"'));
  fireEvent.click(within(tree).getByText('"enabled"').closest('[role="treeitem"]'));
  await waitFor(() => assert.ok(tree.querySelector('[data-selected="true"]')));
  assert.equal(Boolean(screen.queryByRole('button', { name: 'Locate in source' })), false);

  cleanup();
  const invalid = mount('server:\n  port: 8080\nserver:\n  port: 9090\n', { path: 'D:/tmp/broken.yaml' });
  const message = await waitFor(() => {
    const found = invalid.container.querySelector('.json-tree-kit-state-msg');
    assert.ok(found);
    return found;
  });
  assert.match(message.textContent, /unique/i);
  assert.match(invalid.container.textContent, /Line 3|行 3/);
});
