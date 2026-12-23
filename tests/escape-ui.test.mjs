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

function mount(content) {
  mountSeq += 1;
  const viewer = createViewer(createJsonTree);
  disposeViewer = viewer.dispose;
  return render(
    React.createElement(viewer.SidebarJsonViewer, {
      content: JSON.stringify(content),
      path: `D:/tmp/escape-${mountSeq}.json`,
      scope: { sessionId: `ui-escape-${mountSeq}` },
      mtimeMs: 1,
      onReload: () => {},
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

async function openPanel(container) {
  fireEvent.click(await moreTool(container, '[data-escape-toggle]'));
  return waitFor(() => {
    const panel = container.querySelector('[data-escape-panel]');
    assert.ok(panel);
    return panel;
  });
}

test('escape opens from the toolbar, converts both directions, copies exact output and closes', async () => {
  const clipboard = captureClipboard();
  try {
    const raw = 'line1\n"quoted"\\end';
    const wrapped = JSON.stringify(raw);
    const { container } = mount({ message: raw });
    const toggle = await moreTool(container, '[data-escape-toggle]');
    assert.equal(toggle.getAttribute('aria-pressed'), 'false');
    assert.equal(Boolean(container.querySelector('[data-escape-panel]')), false);

    const panel = await openPanel(container);
    const openedToggle = await moreTool(container, '[data-escape-toggle]');
    assert.equal(openedToggle.getAttribute('aria-pressed'), 'true');
    assert.equal(openedToggle.getAttribute('aria-expanded'), 'true');
    const pane = panel.closest('[data-result-pane]');
    const dock = panel.closest('[data-result-dock]');
    assert.equal(pane.getAttribute('data-result-pane'), 'escape');
    assert.equal(pane.hidden, false);
    assert.equal(dock.getAttribute('data-active-result'), 'escape');
    assert.ok(dock.classList.contains('json-tree-kit-resultdock'));
    assert.ok(panel.classList.contains('json-tree-kit-resultpanel'));
    const body = panel.querySelector('[data-result-body]');
    assert.ok(body.classList.contains('json-tree-kit-resultbody'));

    const input = panel.querySelector('[data-escape-input]');
    const output = panel.querySelector('[data-escape-output]');
    const copy = panel.querySelector('[data-escape-copy]');
    const status = panel.querySelector('[data-escape-status]');
    const unescape = panel.querySelector('[data-escape-mode="unescape"]');
    const quotes = panel.querySelector('[data-escape-quotes]');
    assert.equal(panel.querySelector('[data-escape-mode="escape"]').getAttribute('aria-pressed'), 'true');
    assert.equal(quotes.checked, true);
    assert.equal(output.textContent, '');
    assert.equal(output.getAttribute('data-error'), 'false');
    assert.ok(output.getAttribute('data-placeholder'));
    assert.equal(copy.disabled, true);

    fireEvent.change(input, { target: { value: raw } });
    await waitFor(() => assert.equal(output.textContent, wrapped));
    assert.equal(copy.disabled, false);
    fireEvent.click(copy);
    assert.deepEqual(clipboard.writes, [wrapped]);
    assert.match(status.textContent, /已复制到剪贴板|Copied to clipboard/);

    fireEvent.change(input, { target: { value: wrapped } });
    fireEvent.click(unescape);
    await waitFor(() => {
      assert.equal(unescape.getAttribute('aria-pressed'), 'true');
      assert.equal(output.textContent, raw);
    });
    fireEvent.click(copy);
    assert.deepEqual(clipboard.writes, [wrapped, raw]);

    fireEvent.click(quotes);
    await waitFor(() => assert.equal(output.getAttribute('data-error'), 'true'));
    assert.equal(quotes.checked, false);
    assert.equal(copy.disabled, true);
    assert.match(output.textContent, /cannot appear|characters or escape sequences|不能作为|非法转义/);

    fireEvent.change(input, { target: { value: wrapped.slice(1, -1) } });
    await waitFor(() => {
      assert.equal(output.getAttribute('data-error'), 'false');
      assert.equal(output.textContent, raw);
    });
    fireEvent.click(copy);
    assert.equal(clipboard.writes[2], raw);

    fireEvent.click(quotes);
    await waitFor(() => assert.equal(output.getAttribute('data-error'), 'true'));
    assert.match(output.textContent, /complete JSON string|完整 JSON 字符串/);
    assert.equal(copy.disabled, true);

    fireEvent.change(input, { target: { value: '"plain\\nnext"' } });
    await waitFor(() => assert.equal(output.textContent, 'plain\nnext'));
    fireEvent.change(input, { target: { value: 'kept' } });
    fireEvent.click(panel.querySelector('[data-escape-close]'));
    await waitFor(() => {
      assert.equal(dock.getAttribute('data-collapsed'), 'true');
      assert.equal(pane.hidden, true);
      assert.equal(pane.getAttribute('data-active'), 'false');
    });
    const closedToggle = await moreTool(container, '[data-escape-toggle]');
    assert.equal(closedToggle.getAttribute('aria-pressed'), 'false');
    fireEvent.click(closedToggle);
    const reopened = await waitFor(() => {
      assert.equal(dock.getAttribute('data-collapsed'), 'false');
      assert.equal(pane.hidden, false);
      return pane.querySelector('[data-escape-panel]');
    });
    assert.equal(reopened, panel);
    assert.equal(reopened.querySelector('[data-escape-input]').value, 'kept');
    assert.equal(reopened.querySelector('[data-escape-quotes]').checked, true);
  } finally {
    clipboard.restore();
  }
});

test('escape fills only from a selected string value and keeps manual input when the selection is not usable', async () => {
  const content = { greeting: 'Hello\n"世界"', count: 7, nested: 'line\\nnext' };
  const { container } = mount(content);
  const tree = await screen.findByRole('tree');
  const panel = await openPanel(container);
  const input = panel.querySelector('[data-escape-input]');
  const output = panel.querySelector('[data-escape-output]');
  const fill = panel.querySelector('[data-escape-use-selection]');
  assert.equal(fill.disabled, true);
  assert.match(fill.getAttribute('title'), /Select a string value|请先在树中选择字符串值/);

  fireEvent.click(within(tree).getByText('"greeting"').closest('[role="treeitem"]'));
  await waitFor(() => assert.equal(fill.disabled, false));
  fireEvent.click(fill);
  await waitFor(() => assert.equal(input.value, content.greeting));
  assert.equal(output.textContent, JSON.stringify(content.greeting));

  fireEvent.change(input, { target: { value: 'manual text' } });
  fireEvent.click(within(tree).getByText('"count"').closest('[role="treeitem"]'));
  await waitFor(() => assert.equal(fill.disabled, true));
  assert.equal(input.value, 'manual text');

  fireEvent.click(within(tree).getByText('"nested"').closest('[role="treeitem"]'));
  await waitFor(() => assert.equal(fill.disabled, false));
  fireEvent.click(fill);
  await waitFor(() => assert.equal(input.value, content.nested));
  assert.equal(output.textContent, JSON.stringify(content.nested));
  assert.equal(input.value, 'line\\nnext');
  assert.equal(output.textContent, '"line\\\\nnext"');
});

test('escape keeps strict errors, empty string results and copy failure explicit', async () => {
  const clipboard = captureClipboard();
  try {
    const { container } = mount({ ok: true });
    await screen.findByRole('tree');
    const panel = await openPanel(container);
    const input = panel.querySelector('[data-escape-input]');
    const output = panel.querySelector('[data-escape-output]');
    const copy = panel.querySelector('[data-escape-copy]');
    const status = panel.querySelector('[data-escape-status]');
    const quotes = panel.querySelector('[data-escape-quotes]');

    fireEvent.change(input, { target: { value: '   ' } });
    await waitFor(() => assert.equal(output.textContent, '"   "'));
    fireEvent.click(panel.querySelector('[data-escape-mode="unescape"]'));
    await waitFor(() => assert.equal(output.getAttribute('data-error'), 'true'));
    assert.match(output.textContent, /complete JSON string|完整 JSON 字符串/);
    assert.equal(copy.disabled, true);
    assert.deepEqual(clipboard.writes, []);

    fireEvent.change(input, { target: { value: '"line\nbreak"' } });
    await waitFor(() => assert.match(output.textContent, /valid complete JSON string literal|合法的完整 JSON 字符串/));
    assert.equal(copy.disabled, true);

    fireEvent.click(quotes);
    await waitFor(() => assert.equal(quotes.checked, false));
    fireEvent.change(input, { target: { value: 'bad"quote' } });
    await waitFor(() =>
      assert.match(output.textContent, /cannot appear|characters or escape sequences|不能作为|非法转义/),
    );
    assert.equal(copy.disabled, true);

    fireEvent.change(input, { target: { value: 'line\\nnext' } });
    await waitFor(() => {
      assert.equal(output.getAttribute('data-error'), 'false');
      assert.equal(output.textContent, 'line\nnext');
    });
    fireEvent.click(copy);
    assert.deepEqual(clipboard.writes, ['line\nnext']);

    fireEvent.click(quotes);
    await waitFor(() => assert.equal(output.getAttribute('data-error'), 'true'));
    fireEvent.change(input, { target: { value: '""' } });
    await waitFor(() => {
      assert.equal(output.getAttribute('data-error'), 'false');
      assert.equal(output.textContent, '');
      assert.match(status.textContent, /结果为空字符串|The result is an empty string/);
    });
    assert.ok(output.getAttribute('data-placeholder'));
    assert.equal(copy.disabled, false);
    fireEvent.click(copy);
    assert.deepEqual(clipboard.writes, ['line\nnext', '']);

    fireEvent.change(input, { target: { value: 'plain' } });
    fireEvent.change(input, { target: { value: '"hello"' } });
    await waitFor(() => assert.equal(output.textContent, 'hello'));
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: () => {
          throw new Error('blocked for test');
        },
      },
    });
    fireEvent.click(copy);
    assert.match(status.textContent, /复制失败|Copy failed/);
    assert.equal(status.getAttribute('data-error'), 'true');

    fireEvent.change(input, { target: { value: '' } });
    await waitFor(() => {
      assert.equal(output.textContent, '');
      assert.equal(copy.disabled, true);
      assert.match(output.getAttribute('data-placeholder'), /result appears here|结果将在这里显示/);
    });
  } finally {
    clipboard.restore();
  }
});

test('escape caps large previews, copies the complete result and can show the full preview on demand', async () => {
  const clipboard = captureClipboard();
  try {
    const LIMIT = 100000;
    const { container } = mount({ ok: true });
    await screen.findByRole('tree');
    const panel = await openPanel(container);
    const input = panel.querySelector('[data-escape-input]');
    const output = panel.querySelector('[data-escape-output]');
    const copy = panel.querySelector('[data-escape-copy]');
    const quotes = panel.querySelector('[data-escape-quotes]');
    const raw = ('line "quoted" \\path\t\n' + 'x'.repeat(40)).repeat(Math.ceil(120000 / 60)).slice(0, 120007);
    const expected = JSON.stringify(raw);
    assert.ok(expected.length > LIMIT);

    fireEvent.change(input, { target: { value: raw } });
    const note = await waitFor(() => {
      const value = panel.querySelector('[data-escape-preview-note]');
      assert.ok(value);
      return value;
    });
    assert.equal(output.textContent, expected.slice(0, LIMIT));
    assert.equal(output.getAttribute('data-preview'), 'true');
    assert.equal(output.getAttribute('aria-describedby'), note.id);
    assert.ok(note.textContent.includes(String(LIMIT)));
    assert.ok(note.textContent.includes(String(expected.length)));
    assert.match(note.textContent, /Copy still copies the full result|复制仍会得到完整结果/);
    const toggle = panel.querySelector('[data-escape-preview-toggle]');
    assert.ok(toggle);
    assert.equal(toggle.getAttribute('aria-pressed'), 'false');
    assert.match(toggle.textContent, /Show full preview|显示完整预览/);
    assert.equal(panel.querySelector('[data-escape-status]').textContent, '');

    fireEvent.click(copy);
    assert.deepEqual(clipboard.writes, [expected]);

    fireEvent.click(toggle);
    await waitFor(() => {
      assert.equal(output.textContent, expected);
      assert.equal(output.getAttribute('data-preview'), 'false');
      assert.equal(Boolean(panel.querySelector('[data-escape-preview-note]')), false);
      assert.equal(toggle.getAttribute('aria-pressed'), 'true');
      assert.match(toggle.textContent, /Collapse preview|收起预览/);
    });

    fireEvent.click(toggle);
    await waitFor(() => {
      assert.equal(output.textContent, expected.slice(0, LIMIT));
      assert.equal(output.getAttribute('data-preview'), 'true');
      assert.equal(toggle.getAttribute('aria-pressed'), 'false');
    });

    fireEvent.click(toggle);
    await waitFor(() => assert.equal(output.textContent, expected));
    fireEvent.change(input, { target: { value: raw + '!' } });
    const nextExpected = JSON.stringify(raw + '!');
    await waitFor(() => {
      assert.equal(output.textContent, nextExpected.slice(0, LIMIT));
      assert.equal(output.getAttribute('data-preview'), 'true');
      assert.equal(toggle.getAttribute('aria-pressed'), 'false');
      assert.ok(panel.querySelector('[data-escape-preview-note]').textContent.includes(String(nextExpected.length)));
    });

    /* A capped unescape result that is still valid JSON content keeps the
       "Open in main tree" action, which works on the complete result. */
    const jsonText = '{"items":[' + Array.from({ length: 20000 }, (_, i) => '"item-' + i + '"').join(',') + ']}';
    assert.ok(jsonText.length > LIMIT);
    fireEvent.change(input, { target: { value: JSON.stringify(jsonText) } });
    fireEvent.click(panel.querySelector('[data-escape-mode="unescape"]'));
    await waitFor(() => {
      assert.equal(output.getAttribute('data-error'), 'false');
      assert.equal(output.textContent, jsonText.slice(0, LIMIT));
      assert.ok(panel.querySelector('[data-escape-open-tree]'));
      assert.ok(panel.querySelector('[data-escape-preview-note]'));
    });

    /* With quotes off only `{` / `[` results (after optional whitespace) can be
       opened in the tree; other valid JSON scalars never offer the action. */
    fireEvent.click(quotes);
    const contentCases = [
      ['123', '123', false],
      ['true', 'true', false],
      ['plain', 'plain', false],
      ['  \\n {\\"a\\":1}', '  \n {"a":1}', true],
      ['[1,2]', '[1,2]', true],
    ];
    for (const [content, decoded, opensInTree] of contentCases) {
      fireEvent.change(input, { target: { value: content } });
      await waitFor(() => {
        assert.equal(output.getAttribute('data-error'), 'false');
        assert.equal(output.textContent, decoded);
        assert.equal(Boolean(panel.querySelector('[data-escape-open-tree]')), opensInTree);
      });
    }
  } finally {
    clipboard.restore();
  }
});
