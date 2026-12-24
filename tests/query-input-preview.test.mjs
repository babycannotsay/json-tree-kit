import test, { afterEach, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { setupUi, createViewer } from './ui-setup.mjs';

const { React, rtl, createJsonTree } = await setupUi();
const { render, fireEvent, waitFor, cleanup } = rtl;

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
  const View = viewer.SidebarJsonViewer;
  return render(
    React.createElement(View, {
      content: JSON.stringify(content),
      path: `D:/tmp/query-preview-${mountSeq}.json`,
      scope: { sessionId: `query-preview-${mountSeq}` },
      mtimeMs: 1,
      onReload: () => {},
    }),
  );
}

async function queryInputOf(container) {
  return waitFor(() => {
    const input = container.querySelector('[data-json-tree-query-input]');
    assert.ok(input);
    return input;
  });
}

test('typing a query prefix updates the input immediately and evaluates after the pause', async () => {
  const { container } = mount({ items: [{ name: 'a' }, { name: 'b' }] });
  const input = await queryInputOf(container);
  fireEvent.change(input, { target: { value: '$' } });
  assert.equal(input.value, '$');
  assert.equal(
    Boolean(container.querySelector('[data-json-tree-query]')),
    false,
    'the pending prefix should not flash an empty result panel',
  );
  const tree = await waitFor(() => {
    const element = container.querySelector('[data-json-tree-query-tree]');
    assert.ok(element);
    return element;
  });
  assert.deepEqual(JSON.parse(tree.getAttribute('data-json')), [
    { path: '$', value: { items: [{ name: 'a' }, { name: 'b' }] } },
  ]);
});

test('clearing the query returns to the empty state without waiting for the debounce', async () => {
  const { container } = mount({ items: [{ name: 'a' }] });
  const input = await queryInputOf(container);
  fireEvent.change(input, { target: { value: '$.items[0].name' } });
  await waitFor(() => assert.ok(container.querySelector('[data-json-tree-query-tree]')));
  fireEvent.change(input, { target: { value: '' } });
  assert.equal(input.value, '');
  assert.ok(container.querySelector('[data-query-empty]'));
  assert.equal(Boolean(container.querySelector('[data-json-tree-query-tree]')), false);
});

test('an oversized intermediate result is previewed with bounded text and no giant attribute', async () => {
  /* 60,002 tree nodes: the root value crossed the 50,000-node interactive limit
     that a `$` prefix matches on the way to the user's real query. */
  const items = Array.from({ length: 60000 }, (_, index) => index);
  const { container } = mount({ items });
  const input = await queryInputOf(container);
  fireEvent.change(input, { target: { value: '$' } });
  const pre = await waitFor(
    () => {
      const element = container.querySelector('[data-json-tree-query] pre');
      assert.ok(element);
      return element;
    },
    { timeout: 5000 },
  );
  assert.equal(pre.textContent.length, 100000);
  assert.match(pre.textContent, /^\[\n {2}\{\n {4}"path": "\$",\n {4}"value": \{\n {6}"items": \[\n {8}0,/);
  assert.equal(pre.getAttribute('data-json'), null, 'do not serialize the whole value into an attribute');
  assert.equal(Boolean(container.querySelector('[data-json-tree-query-tree]')), false);
  const note = container.querySelector('[data-json-preview-note]');
  assert.ok(note);
  assert.match(note.textContent, /100000/);
  assert.match(note.textContent, /Copy or export/i);
});
