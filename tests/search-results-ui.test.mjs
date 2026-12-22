import test, { afterEach, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { setupUi, createViewer } from './ui-setup.mjs';

const { React, rtl, createJsonTree } = await setupUi();
const { render, screen, fireEvent, cleanup, waitFor } = rtl;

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
      path: `D:/tmp/search-results-${mountSeq}.json`,
      scope: { sessionId: `search-results-${mountSeq}` },
      mtimeMs: 1,
      onReload: () => {},
    }),
  );
}

async function searchFor(container, needle, expectedCount) {
  const search = container.querySelector('[data-json-tree-search="true"]');
  fireEvent.change(search, { target: { value: needle } });
  await waitFor(() => {
    const count = container.querySelector('[data-search-result-count]');
    assert.ok(count, 'result count should be rendered');
    assert.match(count.textContent, new RegExp('^' + expectedCount + ' '));
  });
  return Array.from(container.querySelectorAll('.json-tree-kit-result'));
}

const REIMBURSE = {
  data: {
    values: {
      TripReimburseExpense: {
        value: {
          expenseList: [
            { amount: 'needle-one', remark: 'first' },
            { amount: 'needle-two', remark: 'second' },
            { amount: 'needle-three', remark: 'third' },
          ],
        },
      },
    },
    businessDataDTO: {
      assistantValidResultList: [
        { expenseNo: 'EXP-1', payload: { expenseType: 'needle-four', cents: 158228917944320 } },
        { expenseNo: 'EXP-2', payload: { expenseType: 'needle-five', cents: 158228917944320 } },
      ],
    },
  },
};

const EXPENSE_PATH_1 = 'data.values.TripReimburseExpense.value.expenseList[0].amount';
const EXPENSE_PATH_2 = 'data.values.TripReimburseExpense.value.expenseList[1].amount';
const RESULT_PATH_1 = 'data.businessDataDTO.assistantValidResultList[0].payload.expenseType';

test('filter results split long paths into a shrinkable head and a leaf-keeping tail', async () => {
  const { container } = mount(REIMBURSE);
  await screen.findByRole('tree');
  const rows = await searchFor(container, 'needle-', 5);
  assert.equal(rows.length, 5);

  const first = rows[0];
  const path = first.querySelector('.json-tree-kit-result-path');
  assert.equal(path.textContent, EXPENSE_PATH_1, 'head and tail still spell the full path');
  const head = path.querySelector('.json-tree-kit-result-head');
  const tail = path.querySelector('.json-tree-kit-result-tail');
  assert.ok(head && tail, 'long paths render a head and a tail');
  assert.equal(head.textContent + tail.textContent, EXPENSE_PATH_1);
  assert.match(tail.textContent, /expenseList\[0\]\.amount$/, 'tail keeps the leaf key and its index');
  assert.equal(first.getAttribute('title'), EXPENSE_PATH_1, 'native tooltip still exposes the full path');

  const deep = rows.find((row) => row.querySelector('.json-tree-kit-result-path').textContent === RESULT_PATH_1);
  assert.ok(deep, 'deep DTO path is rendered');
  const deepTail = deep.querySelector('.json-tree-kit-result-tail');
  assert.ok(deepTail.textContent.endsWith('.payload.expenseType'), 'tail keeps the last segments');
  assert.equal(
    deepTail.textContent,
    '[0].payload.expenseType',
    'tail pulls in the array index so sibling rows stay distinguishable',
  );
  assert.equal(
    deep.querySelector('.json-tree-kit-result-head').textContent,
    'data.businessDataDTO.assistantValidResultList',
    'head keeps the shared prefix that may be ellipsized',
  );
});

test('filter results use the remaining row width instead of a fixed path cap', async () => {
  const { container } = mount(REIMBURSE);
  await screen.findByRole('tree');
  await searchFor(container, 'needle-', 5);
  const css = Array.from(container.querySelectorAll('style'))
    .map((style) => style.textContent)
    .join('\n');
  assert.ok(css.includes('.json-tree-kit-result-path{flex:1 1 auto;min-width:0;'), 'path grows and may shrink');
  assert.equal(css.includes('max-width:55%'), false, 'the fixed 55% path cap is gone');
  assert.ok(
    css.includes('.json-tree-kit-result-val{flex:0 0 auto;min-width:0;max-width:38%;margin-left:auto;'),
    'value keeps its natural width up to 38% and sits at the row end',
  );
  assert.ok(
    css.includes('.json-tree-kit-result-head{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;'),
  );
  assert.ok(
    css.includes(
      '.json-tree-kit-result-tail{flex:0 0 auto;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    ),
  );
  assert.ok(
    css.includes(
      '.json-tree-kit-searchpeek{display:block;min-width:0;max-width:100%;max-height:56px;overflow-x:hidden;overflow-y:auto;white-space:normal;overflow-wrap:anywhere;line-height:16px}',
    ),
    'the peek footer overrides the single-line status so long paths wrap and scroll',
  );
  assert.ok(css.includes('.json-tree-kit-peek-path{color:var(--jt-label-primary);overflow-wrap:anywhere}'));
  assert.ok(
    css.includes('.json-tree-kit-peek-val{color:var(--jt-label-secondary);margin-left:6px;white-space:nowrap}'),
  );
});

test('filter result footer previews the hovered row, then falls back to the active match', async () => {
  const { container } = mount(REIMBURSE);
  await screen.findByRole('tree');
  const rows = await searchFor(container, 'needle-', 5);
  const peek = () => container.querySelector('[data-search-peek]');
  assert.ok(peek(), 'footer shows the active match by default');
  assert.equal(peek().querySelector('.json-tree-kit-peek-label').textContent, 'Full path');
  assert.equal(peek().querySelector('.json-tree-kit-peek-path').textContent, EXPENSE_PATH_1);
  assert.match(peek().querySelector('.json-tree-kit-peek-val').textContent, /needle-one/);
  const activeId = peek().getAttribute('data-peek-id');

  fireEvent.mouseEnter(rows[1]);
  assert.equal(peek().querySelector('.json-tree-kit-peek-path').textContent, EXPENSE_PATH_2, 'hover previews');
  assert.match(peek().querySelector('.json-tree-kit-peek-val').textContent, /needle-two/);
  assert.notEqual(peek().getAttribute('data-peek-id'), activeId);
  const secondId = peek().getAttribute('data-peek-id');

  fireEvent.mouseLeave(rows[1]);
  assert.equal(peek().querySelector('.json-tree-kit-peek-path').textContent, EXPENSE_PATH_1, 'leave restores active');
  assert.equal(peek().getAttribute('data-peek-id'), activeId);

  fireEvent.focus(rows[1]);
  assert.equal(peek().getAttribute('data-peek-id'), secondId, 'keyboard focus previews the focused row');
  fireEvent.blur(rows[1]);
  assert.equal(peek().getAttribute('data-peek-id'), activeId, 'blur restores active');

  fireEvent.click(rows[1]);
  await waitFor(() => assert.equal(rows[1].getAttribute('data-active'), 'true'));
  assert.equal(
    peek().querySelector('.json-tree-kit-peek-path').textContent,
    EXPENSE_PATH_2,
    'clicked row becomes active',
  );
  assert.equal(peek().getAttribute('data-peek-id'), secondId);
});

test('short and single-segment result paths stay whole without a tail split', async () => {
  const { container } = mount({ needleTop: 'value', 'odd.key': { leafNeedle: 'x' }, list: ['needle'] });
  await screen.findByRole('tree');
  const rows = await searchFor(container, 'needle', 3);
  const byPath = new Map(
    rows.map((row) => [
      row.querySelector('.json-tree-kit-result-head').textContent +
        (row.querySelector('.json-tree-kit-result-tail')
          ? row.querySelector('.json-tree-kit-result-tail').textContent
          : ''),
      row,
    ]),
  );
  assert.deepEqual(Array.from(byPath.keys()).sort(), ['["odd.key"].leafNeedle', 'list[0]', 'needleTop'].sort());
  for (const row of rows) {
    const path = row.querySelector('.json-tree-kit-result-path');
    const head = path.querySelector('.json-tree-kit-result-head');
    const tail = path.querySelector('.json-tree-kit-result-tail');
    assert.ok(head, 'every row renders a head span');
    assert.equal(path.textContent, head.textContent + (tail ? tail.textContent : ''));
  }
});

test('tail reaches past its character budget for the nearest array index', async () => {
  const { container } = mount({
    data: { items: [{ longPayloadField: { detailedExpenseType: 'needle-unique' } }] },
  });
  await screen.findByRole('tree');
  const rows = await searchFor(container, 'needle-unique', 1);
  const path = rows[0].querySelector('.json-tree-kit-result-path');
  assert.equal(path.querySelector('.json-tree-kit-result-head').textContent, 'data.items');
  assert.equal(
    path.querySelector('.json-tree-kit-result-tail').textContent,
    '[0].longPayloadField.detailedExpenseType',
  );
  assert.equal(path.textContent, 'data.items[0].longPayloadField.detailedExpenseType');
});
