import test, { afterEach, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { setupUi, createViewer } from './ui-setup.mjs';
import { createPluginStore, createViewSession } from '../src/client/plugin-kernel.js';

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
      content: typeof content === 'string' ? content : JSON.stringify(content),
      path: `D:/tmp/result-dock-${mountSeq}.json`,
      scope: { sessionId: `result-dock-${mountSeq}` },
      mtimeMs: 1,
      onReload: () => {},
    }),
  );
}

function waitForElement(getElement, label = 'element') {
  return waitFor(() => {
    const element = getElement();
    assert.ok(element, `${label} should be mounted`);
    return element;
  });
}

function makeHost() {
  const store = createPluginStore({ bundledPlugins: [], win: window });
  let ui = {};
  const session = createViewSession({
    store,
    live: () => null,
    isAlive: () => true,
    onUiChange: (next) => {
      ui = next;
    },
    onErrorsChange: () => {},
    react: { createElement: () => null },
    h: () => null,
    classPrefix: 'jt',
    copyText: () => {},
    readState: () => null,
    writeState: () => {},
  });
  const removers = {};
  const activate = () => session.syncFeatures();
  const feature = (owner, id, item) => {
    store.state.loadingOwner = owner;
    store.registerPluginFeature({
      id,
      activate(core) {
        removers[item.id] = core.results.add(item);
      },
    });
    store.state.loadingOwner = null;
    if (session) activate();
  };
  return { store, session, controller: session.results, feature, removers, getUi: () => ui };
}

test('result controller activates a late default, respects explicit choices and falls back on removal', () => {
  const host = makeHost();
  const { controller, feature, removers } = host;
  assert.equal(controller.activate('missing'), false);
  assert.equal(controller.getState().activeId, null);
  feature('a', 'alpha', { id: 'alpha', order: 5 });
  assert.equal(controller.getState().activeId, 'alpha');
  feature('b', 'beta', { id: 'beta', order: 20, default: true });
  feature('c', 'gamma', { id: 'gamma', order: 30 });
  assert.equal(controller.getState().activeId, 'beta');
  assert.equal(host.getUi().results.length, 3);

  assert.equal(controller.activate('gamma'), true);
  assert.equal(controller.getState().activeId, 'gamma');
  /* A later default contribution must not steal an explicitly chosen pane. */
  feature('d', 'delta', { id: 'delta', order: 1, default: true });
  assert.equal(controller.getState().activeId, 'gamma');
  assert.deepEqual(
    host.getUi().results.map((entry) => entry.id),
    ['delta', 'alpha', 'beta', 'gamma'],
  );
  assert.deepEqual(
    controller.getEntries().map((entry) => entry.id),
    ['delta', 'alpha', 'beta', 'gamma'],
  );

  assert.equal(controller.collapse(), true);
  assert.equal(controller.getState().collapsed, true);
  assert.equal(controller.activate('gamma'), true);
  assert.equal(controller.getState().collapsed, false);
  controller.toggle();
  assert.equal(controller.getState().collapsed, true);
  controller.toggle();
  assert.equal(controller.getState().collapsed, false);

  assert.equal(controller.setHeight(10), true);
  assert.equal(controller.getState().height, 96);
  assert.equal(controller.setHeight(5000), true);
  assert.equal(controller.getState().height, 900);
  assert.equal(controller.setHeight(222.6), true);
  assert.equal(controller.getState().height, 223);
  assert.equal(controller.setHeight(NaN), false);
  assert.equal(controller.setHeight(null), true);
  assert.equal(controller.getState().height, null);

  const changed = [];
  const unsubscribe = controller.subscribe(() => changed.push(controller.getState()));
  assert.equal(controller.activate('alpha'), true);
  removers.alpha();
  assert.equal(changed.length, 2);
  assert.deepEqual(
    changed.map((state) => state.activeId),
    ['alpha', 'delta'],
  );
  assert.equal(controller.reconcile(['beta', 'gamma']), true);
  assert.equal(controller.getState().activeId, 'beta');
  assert.equal(controller.reconcile([]), true);
  assert.equal(controller.getState().activeId, null);

  unsubscribe();
  host.session.dispose();
  assert.equal(controller.getState().activeId, null);
  assert.equal(controller.getState().height, null);
  assert.equal(controller.activate('beta'), false);
});

test('result dock renders ordered tabs, starts on strings and keeps query state across tab switches', async () => {
  const { container } = mount({
    rows: [
      { id: 1, label: 'alpha' },
      { id: 2, label: 'beta' },
    ],
    token: '5L2g5aW9',
  });
  await screen.findByRole('tree');
  const dock = await waitForElement(() => container.querySelector('[data-result-dock]'), 'result dock');
  assert.equal(dock.getAttribute('data-active-result'), 'strings');
  assert.equal(dock.getAttribute('data-collapsed'), 'false');
  const tabs = Array.from(dock.querySelectorAll('[role="tab"]'));
  assert.deepEqual(
    tabs.map((tab) => tab.getAttribute('data-result-tab')),
    ['strings', 'query', 'typegen', 'escape', 'search', 'key-summary'],
  );
  assert.equal(tabs[0].getAttribute('aria-selected'), 'true');
  assert.equal(tabs[0].tabIndex, 0);
  assert.ok(dock.querySelector('[data-json-tree-strings]'));

  fireEvent.click(tabs[1]);
  const queryInput = await waitForElement(() => container.querySelector('[data-json-tree-query-input]'), 'query input');
  assert.equal(dock.getAttribute('data-active-result'), 'query');
  assert.equal(tabs[1].getAttribute('aria-selected'), 'true');
  fireEvent.change(queryInput, { target: { value: '$.rows[*].label' } });
  assert.equal(queryInput.value, '$.rows[*].label');
  await waitFor(() => assert.ok(dock.querySelector('[data-json-tree-query-tree]')));
  const queryResult = dock.querySelector('[data-result-pane="query"]').firstElementChild;

  fireEvent.keyDown(tabs[1], { key: 'ArrowRight' });
  await waitFor(() => assert.equal(dock.getAttribute('data-active-result'), 'typegen'));
  assert.equal(document.activeElement === tabs[2], true);
  fireEvent.click(tabs[1]);
  await waitFor(() => assert.equal(dock.getAttribute('data-active-result'), 'query'));
  assert.equal(container.querySelector('[data-json-tree-query-input]').value, '$.rows[*].label');
  assert.equal(dock.querySelector('[data-result-pane="query"]').firstElementChild === queryResult, true);
  fireEvent.keyDown(tabs[1], { key: 'Home' });
  await waitFor(() => assert.equal(dock.getAttribute('data-active-result'), 'strings'));
  assert.equal(dock.querySelector('[data-json-tree-strings]').closest('[data-result-pane]').hidden, false);
});

test('typegen toolbar toggle activates the pane and collapsing preserves non-default format state', async () => {
  const { container } = mount({ order: { id: 1, note: null } });
  await screen.findByRole('tree');
  const dock = await waitForElement(() => container.querySelector('[data-result-dock]'));
  fireEvent.click(container.querySelector('[data-toolbar-more]'));
  const toggle = await waitForElement(() => container.querySelector('[data-typegen-toggle]'));
  assert.equal(toggle.getAttribute('aria-expanded'), 'false');
  fireEvent.click(toggle);
  const pane = await waitFor(() => {
    const item = dock.querySelector('[data-result-pane="typegen"]');
    assert.equal(item.hidden, false);
    return item;
  });
  assert.equal(dock.getAttribute('data-active-result'), 'typegen');
  fireEvent.click(container.querySelector('[data-toolbar-more]'));
  const openedToggle = await waitForElement(() => container.querySelector('[data-typegen-toggle]'));
  assert.equal(openedToggle.getAttribute('aria-expanded'), 'true');
  fireEvent.click(pane.querySelector('[data-typegen-format="jsonschema"]'));
  await waitFor(() =>
    assert.equal(pane.querySelector('[data-typegen-output]').getAttribute('data-typegen-output-format'), 'jsonschema'),
  );
  fireEvent.click(pane.querySelector('[data-typegen-close]'));
  await waitFor(() => {
    assert.equal(dock.getAttribute('data-collapsed'), 'true');
    assert.equal(openedToggle.getAttribute('aria-expanded'), 'false');
    assert.equal(pane.hidden, true);
  });
  fireEvent.click(openedToggle);
  await waitFor(() => {
    assert.equal(dock.getAttribute('data-collapsed'), 'false');
    assert.equal(pane.hidden, false);
  });
  assert.equal(pane.querySelector('[data-typegen-output]').getAttribute('data-typegen-output-format'), 'jsonschema');
});

test('dock tabs support roving selection and resizer pointer, keyboard and reset controls', async () => {
  const { container } = mount({ a: 1 });
  const tree = await screen.findByRole('tree');
  const dock = await waitForElement(() => container.querySelector('[data-result-dock]'));
  const tabs = Array.from(dock.querySelectorAll('[role="tab"]'));
  fireEvent.keyDown(tabs[0], { key: 'End' });
  await waitFor(() => assert.equal(dock.getAttribute('data-active-result'), 'key-summary'));
  assert.equal(dock.querySelector('[data-result-tab="key-summary"]').tabIndex, 0);
  fireEvent.keyDown(dock.querySelector('[data-result-tab="key-summary"]'), { key: 'ArrowRight' });
  await waitFor(() => assert.equal(dock.getAttribute('data-active-result'), 'strings'));
  const resizer = dock.querySelector('[data-result-resizer]');
  fireEvent.keyDown(resizer, { key: 'ArrowUp' });
  await waitFor(() => assert.equal(dock.style.height, '244px'));
  fireEvent.keyDown(resizer, { key: 'ArrowDown' });
  await waitFor(() => assert.equal(dock.style.height, '220px'));
  fireEvent.keyDown(resizer, { key: 'Home' });
  await waitFor(() => assert.equal(dock.style.height, '96px'));
  fireEvent.doubleClick(resizer);
  await waitFor(() => assert.equal(dock.style.height, ''));
  assert.equal(tree.isConnected, true);
});

test('filter results live in a permanent dock tab without shifting other tabs', async () => {
  const { container } = mount({ alpha: 1, beta: { needle: 'found' }, gamma: { needle: 'second' } });
  await screen.findByRole('tree');
  const dock = await waitForElement(() => container.querySelector('[data-result-dock]'), 'result dock');
  const tabIds = () =>
    Array.from(dock.querySelectorAll('[data-result-tab]')).map((tab) => tab.getAttribute('data-result-tab'));
  assert.deepEqual(tabIds(), ['strings', 'query', 'typegen', 'escape', 'search', 'key-summary']);
  assert.equal(dock.getAttribute('data-active-result'), 'strings');
  const searchTab = dock.querySelector('[data-result-tab="search"]');
  assert.equal(searchTab.textContent, 'Filter results');
  fireEvent.click(searchTab);
  await waitFor(() => {
    assert.equal(dock.getAttribute('data-active-result'), 'search');
    const pane = dock.querySelector('[data-result-pane="search"]');
    assert.ok(pane);
    assert.ok(pane.querySelector('[data-search-empty]'), 'an empty filter should show a hint in its permanent tab');
    assert.equal(pane.querySelectorAll('.json-tree-kit-result').length, 0);
  });
  fireEvent.click(dock.querySelector('[data-result-tab="strings"]'));
  await waitFor(() => assert.equal(dock.getAttribute('data-active-result'), 'strings'));
  fireEvent.keyDown(dock.querySelector('[data-result-resizer]'), { key: 'ArrowUp' });
  await waitFor(() => assert.equal(dock.style.height, '244px'));

  const input = await waitForElement(() => container.querySelector('[data-json-tree-search="true"]'), 'search input');
  fireEvent.change(input, { target: { value: 'needle' } });
  await waitFor(() => {
    assert.equal(dock.getAttribute('data-active-result'), 'search');
    assert.deepEqual(
      tabIds(),
      ['strings', 'query', 'typegen', 'escape', 'search', 'key-summary'],
      'typing must not insert, remove or reorder tabs',
    );
    const tab = dock.querySelector('[data-result-tab="search"]');
    assert.equal(tab.getAttribute('aria-selected'), 'true');
    const pane = dock.querySelector('[data-result-pane="search"]');
    assert.ok(pane);
    assert.equal(pane.hidden, false);
    assert.equal(pane.querySelector('[data-result-panel]').getAttribute('data-json-tree-search-results'), 'true');
    assert.match(pane.querySelector('[data-search-result-count]').textContent, /2 matches/);
    assert.equal(pane.querySelectorAll('.json-tree-kit-result').length, 2);
    assert.ok(dock.contains(pane.querySelector('.json-tree-kit-results')));
    assert.equal(
      container.querySelectorAll('.json-tree-kit-results').length,
      1,
      'the list should not render above the tree',
    );
    assert.equal(dock.style.height, '244px');
  });

  const chosen = dock.querySelectorAll('.json-tree-kit-result')[1];
  assert.match(chosen.querySelector('.json-tree-kit-result-path').textContent, /^gamma\.needle$/);
  fireEvent.click(chosen);
  await waitFor(() => {
    const crumbs = Array.from(container.querySelectorAll('.json-tree-kit-crumb')).map((el) => el.textContent);
    assert.deepEqual(crumbs, ['$', 'gamma', 'needle']);
    assert.match(dock.querySelector('.json-tree-kit-result[data-active="true"]').textContent, /gamma\.needle/);
    assert.equal(container.querySelectorAll('[data-match="true"][data-active="true"]').length, 1);
  });
  assert.equal(dock.style.height, '244px');

  fireEvent.keyDown(input, { key: 'Escape', code: 'Escape' });
  await waitFor(() => {
    const cleared = container.querySelector('[data-json-tree-search="true"]');
    assert.equal(cleared.value, '');
    assert.deepEqual(
      tabIds(),
      ['strings', 'query', 'typegen', 'escape', 'search', 'key-summary'],
      'clearing keeps the permanent tab set unchanged',
    );
    const pane = dock.querySelector('[data-result-pane="search"]');
    assert.ok(pane, 'the search pane remains mounted after clearing');
    assert.ok(pane.querySelector('[data-search-empty]'), 'clearing shows the hint inside the same tab');
    assert.equal(pane.querySelectorAll('.json-tree-kit-result').length, 0);
    assert.equal(dock.getAttribute('data-active-result'), 'search');
    assert.equal(dock.style.height, '244px');
  });
});

test('filter results keep an already collapsed dock collapsed until the user expands it', async () => {
  const { container } = mount({ alpha: 1, needle: 2, other: { needle: 3 } });
  await screen.findByRole('tree');
  const dock = await waitForElement(() => container.querySelector('[data-result-dock]'), 'result dock');
  fireEvent.click(dock.querySelector('[data-result-toggle]'));
  await waitFor(() => assert.equal(dock.getAttribute('data-collapsed'), 'true'));

  const input = await waitForElement(() => container.querySelector('[data-json-tree-search="true"]'), 'search input');
  fireEvent.change(input, { target: { value: 'needle' } });
  await waitFor(() => {
    assert.equal(dock.getAttribute('data-collapsed'), 'true');
    assert.equal(dock.getAttribute('data-active-result'), 'search');
    assert.equal(dock.querySelector('[data-result-tab="search"]').getAttribute('aria-selected'), 'true');
    assert.equal(dock.querySelector('[data-result-pane="search"]').hidden, true);
  });

  fireEvent.click(dock.querySelector('[data-result-toggle]'));
  await waitFor(() => {
    assert.equal(dock.getAttribute('data-collapsed'), 'false');
    assert.equal(dock.querySelector('[data-result-pane="search"]').hidden, false);
    assert.match(dock.querySelector('[data-result-pane="search"]').textContent, /2 matches/);
  });
});

test('filter results do not steal focus from active JSONPath or typegen tools', async () => {
  const { container } = mount({ rows: [{ label: 'needle' }, { label: 'other' }] });
  await screen.findByRole('tree');
  const dock = await waitForElement(() => container.querySelector('[data-result-dock]'), 'result dock');
  const tabIds = () =>
    Array.from(dock.querySelectorAll('[data-result-tab]')).map((tab) => tab.getAttribute('data-result-tab'));
  const initialTabs = tabIds();
  assert.deepEqual(initialTabs, ['strings', 'query', 'typegen', 'escape', 'search', 'key-summary']);

  fireEvent.click(container.querySelector('[data-find-mode="query"]'));
  const queryInput = await waitForElement(() => container.querySelector('[data-json-tree-query-input]'), 'query input');
  fireEvent.change(queryInput, { target: { value: '$.rows[*].label' } });
  await waitFor(() => assert.equal(dock.getAttribute('data-active-result'), 'query'));

  fireEvent.click(container.querySelector('[data-find-mode="filter"]'));
  const input = container.querySelector('[data-json-tree-search="true"]');
  fireEvent.change(input, { target: { value: 'needle' } });
  await waitFor(() => {
    const tab = dock.querySelector('[data-result-tab="search"]');
    assert.ok(tab);
    assert.equal(tab.getAttribute('aria-selected'), 'false');
    assert.equal(dock.getAttribute('data-active-result'), 'query');
    assert.equal(dock.querySelector('[data-result-pane="query"]').hidden, false);
    assert.equal(
      Boolean(dock.querySelector('[data-result-pane="search"]')),
      false,
      'a non-active search pane should not mount yet',
    );
    assert.deepEqual(tabIds(), initialTabs, 'filtering leaves the tab bar stable');
  });
  fireEvent.click(dock.querySelector('[data-result-tab="search"]'));
  await waitFor(() => {
    assert.equal(dock.getAttribute('data-active-result'), 'search');
    assert.match(dock.querySelector('[data-result-pane="search"]').textContent, /needle/);
  });

  fireEvent.click(container.querySelector('[data-toolbar-more]'));
  const typegenToggle = await waitForElement(() => container.querySelector('[data-typegen-toggle]'), 'typegen toggle');
  fireEvent.click(typegenToggle);
  await waitFor(() => assert.equal(dock.getAttribute('data-active-result'), 'typegen'));
  fireEvent.change(input, { target: { value: 'row' } });
  await waitFor(() => {
    assert.ok(dock.querySelector('[data-result-tab="search"]'));
    assert.equal(dock.querySelector('[data-result-tab="search"]').getAttribute('aria-selected'), 'false');
    assert.equal(dock.getAttribute('data-active-result'), 'typegen');
    assert.equal(dock.querySelector('[data-result-pane="typegen"]').hidden, false);
    assert.deepEqual(tabIds(), initialTabs);
  });
});

test('filter result tab shows zero-match, regex-error and empty hints in place', async () => {
  const { container } = mount({ alpha: 1, needle: 'found' });
  await screen.findByRole('tree');
  const dock = await waitForElement(() => container.querySelector('[data-result-dock]'), 'result dock');
  const input = await waitForElement(() => container.querySelector('[data-json-tree-search="true"]'), 'search input');
  const tabIds = () =>
    Array.from(dock.querySelectorAll('[data-result-tab]')).map((tab) => tab.getAttribute('data-result-tab'));
  assert.deepEqual(tabIds(), ['strings', 'query', 'typegen', 'escape', 'search', 'key-summary']);

  fireEvent.change(input, { target: { value: 'needle' } });
  await waitFor(() => {
    assert.equal(dock.getAttribute('data-active-result'), 'search');
    assert.match(dock.querySelector('[data-search-result-count]').textContent, /1 matches/);
  });
  fireEvent.change(input, { target: { value: 'zzz-no-match' } });
  await waitFor(() => {
    assert.equal(dock.getAttribute('data-active-result'), 'search');
    const pane = dock.querySelector('[data-result-pane="search"]');
    assert.ok(pane.querySelector('[data-search-no-match]'));
    assert.match(pane.querySelector('[data-search-result-count]').textContent, /0 matches/);
    assert.equal(pane.querySelectorAll('.json-tree-kit-result').length, 0);
    assert.deepEqual(tabIds(), ['strings', 'query', 'typegen', 'escape', 'search', 'key-summary']);
  });

  fireEvent.click(container.querySelector('[data-search-options]'));
  const regexButton = await waitForElement(() => {
    const panel = container.querySelector('[data-search-options-panel]');
    assert.ok(panel);
    return Array.from(panel.querySelectorAll('button')).find((button) => button.title === 'Regex');
  }, 'regex toggle');
  fireEvent.click(regexButton);
  fireEvent.change(input, { target: { value: '[' } });
  await waitFor(() => {
    const pane = dock.querySelector('[data-result-pane="search"]');
    assert.ok(pane);
    assert.equal(dock.getAttribute('data-active-result'), 'search');
    assert.ok(pane.querySelector('[data-search-error]'));
    assert.match(pane.textContent, /Invalid regular expression/);
    assert.equal(Boolean(pane.querySelector('[data-search-result-count]')), false);
    assert.equal(pane.querySelectorAll('.json-tree-kit-result').length, 0);
    assert.deepEqual(tabIds(), ['strings', 'query', 'typegen', 'escape', 'search', 'key-summary']);
  });
  fireEvent.keyDown(input, { key: 'Escape', code: 'Escape' });
  await waitFor(() => {
    assert.equal(input.value, '');
    assert.ok(dock.querySelector('[data-result-tab="search"]'));
    assert.equal(dock.getAttribute('data-active-result'), 'search');
    assert.ok(dock.querySelector('[data-search-empty]'));
    assert.equal(dock.getAttribute('data-collapsed'), 'false');
    assert.deepEqual(tabIds(), ['strings', 'query', 'typegen', 'escape', 'search', 'key-summary']);
  });
});
