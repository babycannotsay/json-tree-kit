import test, { afterEach, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { setupUi, createViewer } from './ui-setup.mjs';

const { React, rtl, createJsonTree } = await setupUi();
const { render, screen, fireEvent, cleanup, within, waitFor, act } = rtl;

let disposeViewer = null;
let mountSeq = 0;

beforeEach(() => {
  window.localStorage.clear();
  window.innerWidth = 1024;
});

afterEach(() => {
  cleanup();
  if (disposeViewer) disposeViewer();
  disposeViewer = null;
  document.body.innerHTML = '';
  window.innerWidth = 1024;
});

function mount(content, props = {}, options = {}) {
  mountSeq += 1;
  const viewer = createViewer(createJsonTree, options);
  disposeViewer = viewer.dispose;
  const View = viewer.SidebarJsonViewer;
  return render(
    React.createElement(View, {
      content: JSON.stringify(content),
      path: `D:/tmp/toolbar-${mountSeq}.json`,
      scope: { sessionId: `toolbar-${mountSeq}` },
      mtimeMs: 1,
      onReload: () => {},
      ...props,
    }),
  );
}

const toolbarOf = (container) => {
  const toolbar = container.querySelector('[data-toolbar]');
  assert.ok(toolbar, 'toolbar should be rendered');
  return toolbar;
};

test('all views share one view switch and the toolbar survives table and source views', async () => {
  const { container } = mount([{ id: 1 }, { id: 2 }]);
  const tree = await screen.findByRole('tree');
  assert.ok(tree);
  const toolbar = toolbarOf(container);
  const viewSwitch = await waitFor(() => {
    const group = toolbar.querySelector('.json-tree-kit-viewswitch');
    assert.ok(group);
    return group;
  });
  const labels = () =>
    within(viewSwitch)
      .getAllByRole('button')
      .map((button) => button.getAttribute('data-mode'));
  const modeButton = (id) => container.querySelector(`[data-toolbar] .json-tree-kit-viewswitch [data-mode="${id}"]`);
  assert.deepEqual(labels(), ['tree', 'table', 'source', 'diff']);
  assert.equal(within(viewSwitch).getByRole('button', { name: 'Tree' }).getAttribute('aria-pressed'), 'true');

  fireEvent.click(modeButton('table'));
  await waitFor(() => assert.equal(modeButton('table').getAttribute('aria-pressed'), 'true'));
  assert.equal(Boolean(container.querySelector('[data-toolbar]')), true, 'table view must keep the unified toolbar');
  assert.ok(container.querySelector('.json-tree-kit-table'), 'table content should be rendered');

  fireEvent.click(modeButton('source'));
  await waitFor(() => assert.equal(modeButton('source').getAttribute('aria-pressed'), 'true'));
  assert.equal(Boolean(container.querySelector('[data-toolbar]')), true, 'source view must keep the unified toolbar');
  assert.equal(container.querySelectorAll('.json-tree-kit-viewswitch').length, 1);

  fireEvent.click(modeButton('tree'));
  await waitFor(() => assert.equal(modeButton('tree').getAttribute('aria-pressed'), 'true'));
  assert.ok(screen.getByRole('tree'));
});

test('hidePaste on the outer viewer removes the paste action and its dialog', async () => {
  const visible = mount({ alpha: 1 });
  await screen.findByRole('tree');
  fireEvent.click(visible.container.querySelector('[data-paste-json]'));
  assert.ok(document.querySelector('[data-paste-modal]'), 'the paste action opens its dialog by default');
  cleanup();
  document.body.innerHTML = '';

  const hidden = mount({ alpha: 1 }, { hidePaste: true });
  await screen.findByRole('tree');
  assert.equal(Boolean(hidden.container.querySelector('[data-paste-json]')), false);
  assert.equal(Boolean(document.querySelector('[data-paste-modal]')), false);
});

test('filter and JSONPath share one slot switch and keep their own inputs', async () => {
  const { container } = mount({ alpha: 1, beta: { needle: 'found' } });
  await screen.findByRole('tree');
  const toolbar = toolbarOf(container);
  const filterSlot = toolbar.querySelector('[data-find-slot="search-box"]');
  const querySlot = toolbar.querySelector('[data-find-slot="query-box"]');
  assert.ok(filterSlot && querySlot);
  assert.equal(filterSlot.hidden, false);
  assert.equal(querySlot.hidden, true);
  const filterToggle = toolbar.querySelector('[data-find-mode="filter"]');
  const queryToggle = toolbar.querySelector('[data-find-mode="query"]');
  assert.equal(filterToggle.getAttribute('aria-pressed'), 'true');

  fireEvent.click(queryToggle);
  await waitFor(() => {
    assert.equal(filterSlot.hidden, true);
    assert.equal(querySlot.hidden, false);
  });
  assert.equal(queryToggle.getAttribute('aria-pressed'), 'true');
  const queryInput = querySlot.querySelector('[data-json-tree-query-input]');
  assert.ok(queryInput);
  fireEvent.change(queryInput, { target: { value: '$..needle' } });
  await waitFor(() => assert.ok(container.querySelector('[data-json-tree-query]')));

  fireEvent.click(filterToggle);
  await waitFor(() => {
    assert.equal(filterSlot.hidden, false);
    assert.equal(querySlot.hidden, true);
  });
  assert.equal(filterToggle.getAttribute('aria-pressed'), 'true');
  const dock = container.querySelector('[data-result-dock]');
  const tabIds = () =>
    Array.from(dock.querySelectorAll('[data-result-tab]')).map((tab) => tab.getAttribute('data-result-tab'));
  const tabsBefore = tabIds();
  assert.deepEqual(tabsBefore, ['strings', 'query', 'typegen', 'escape', 'search', 'key-summary']);
  const searchTab = dock.querySelector('[data-result-tab="search"]');
  fireEvent.change(filterSlot.querySelector('input'), { target: { value: 'needle' } });
  await waitFor(() => {
    assert.equal(dock.getAttribute('data-active-result'), 'query');
    assert.equal(searchTab.getAttribute('aria-selected'), 'false');
    assert.ok(dock.querySelector('[data-result-pane="query"]'), 'JSONPath results should remain active');
    assert.deepEqual(tabIds(), tabsBefore, 'filtering must not insert or reorder tabs');
  });
  fireEvent.click(searchTab);
  await waitFor(() => {
    assert.equal(dock.getAttribute('data-active-result'), 'search');
    assert.match(container.querySelector('[data-search-result-count]').textContent, /1 matches/);
  });
});

test('export and secondary tools stay in their toolbar groups and menus', async () => {
  const { container } = mount({ alpha: 1 });
  await screen.findByRole('tree');
  const toolbar = toolbarOf(container);
  const actions = toolbar.querySelector('[data-group="actions"]');
  const exportToggle = actions.querySelector('[data-export-toggle]');
  assert.ok(exportToggle, 'export is a toolbar dropdown, not a permanent panel row');
  assert.ok(actions.querySelector('[data-paste-json]'));
  fireEvent.click(exportToggle);
  const exportDialog = toolbar.querySelector('[data-export-menu], .json-tree-kit-exportpopover');
  assert.ok(exportDialog);
  assert.equal(exportDialog.hidden, false);
  assert.ok(exportDialog.querySelector('[data-export-scope]'));
  assert.ok(exportDialog.querySelector('[data-export-format]'));

  const moreTrigger = toolbar.querySelector('[data-toolbar-more]');
  assert.equal(moreTrigger.getAttribute('aria-expanded'), 'false');
  fireEvent.click(moreTrigger);
  const menu = await waitFor(() => {
    const element = toolbar.querySelector('[data-toolbar-more-menu]');
    assert.ok(element);
    return element;
  });
  assert.ok(menu.querySelector('[data-schema-toggle]'));
  assert.ok(menu.querySelector('[data-typegen-toggle]'));
  assert.ok(menu.querySelector('[data-key-summary-toggle]'));
  assert.ok(menu.querySelector('[data-toolbar-plugins]'));
});

test('unavailable view modes stay visible as disabled buttons with a reason', async () => {
  const { container } = mount(42);
  await screen.findByRole('tree');
  const toolbar = toolbarOf(container);
  const tableButton = await waitFor(() => {
    const button = toolbar.querySelector('.json-tree-kit-viewswitch [data-mode="table"]');
    assert.ok(button);
    return button;
  });
  assert.equal(tableButton.disabled, true);
  assert.equal(tableButton.getAttribute('aria-disabled'), 'true');
  assert.match(tableButton.getAttribute('title'), /Table view needs an array of objects/);
  fireEvent.click(tableButton);
  assert.ok(screen.getByRole('tree'));
});

test('compact toolbars move collapsible tree tools into More and keep core actions', async () => {
  const { container } = mount({ alpha: 1 });
  await screen.findByRole('tree');
  const toolbar = toolbarOf(container);
  assert.equal(toolbar.getAttribute('data-toolbar-layout'), 'wide');
  assert.ok(toolbar.querySelector('[data-group="tree"]'));
  assert.equal(Boolean(toolbar.querySelector('[data-toolbar] [data-export-toggle]')), true);

  act(() => {
    window.innerWidth = 800;
    window.dispatchEvent(new Event('resize'));
  });
  await waitFor(() => assert.equal(toolbar.getAttribute('data-toolbar-layout'), 'medium'));
  assert.ok(toolbar.querySelector('[data-group="tree"]'), 'medium keeps tree tools in the main bar');

  act(() => {
    window.innerWidth = 520;
    window.dispatchEvent(new Event('resize'));
  });
  await waitFor(() => assert.equal(toolbar.getAttribute('data-toolbar-layout'), 'compact'));
  assert.equal(
    Boolean(toolbar.querySelector('[data-group="tree"]')),
    false,
    'collapsible tree tools leave the compact main bar',
  );
  const actions = toolbar.querySelector('[data-group="actions"]');
  assert.ok(actions.querySelector('[data-export-toggle]'));
  assert.ok(actions.querySelector('[data-paste-json]'));
  fireEvent.click(toolbar.querySelector('[data-toolbar-more]'));
  const menu = toolbar.querySelector('[data-toolbar-more-menu]');
  assert.ok(menu);
  assert.equal(menu.querySelectorAll('[data-toolbar-more-entry], .json-tree-kit-more-entry').length >= 6, true);
  assert.ok(menu.querySelector('[data-key-summary-toggle]'));
  const buttons = within(menu).getAllByRole('button');
  assert.ok(buttons.some((button) => /Expand/.test(button.getAttribute('aria-label') || '')));
  assert.ok(buttons.some((button) => /Sort keys/.test(button.getAttribute('aria-label') || '')));
});

test('plugin toolbar metadata controls placement, order and compact collapsing', async () => {
  const plugin = {
    id: 'toolbar-meta-test',
    activate(core) {
      core.toolbar.add({
        id: 'custom-first-action',
        group: 'actions',
        order: 5,
        collapsible: false,
        label: 'Custom first action',
        onClick: () => {},
      });
      core.toolbar.add({
        id: 'custom-more-tool',
        group: 'tree',
        order: 15,
        label: 'Custom collapsible tool',
        onClick: () => {},
      });
    },
  };
  const { container } = mount({ alpha: 1 }, {}, { extraPlugins: [plugin] });
  await screen.findByRole('button', { name: 'Custom first action' });
  const toolbar = toolbarOf(container);
  const actions = toolbar.querySelector('[data-group="actions"]');
  const firstButton = actions.querySelector('button');
  assert.match(firstButton.getAttribute('aria-label') || firstButton.textContent, /Custom first action/);
  const treeGroup = toolbar.querySelector('[data-group="tree"]');
  const labels = Array.from(treeGroup.querySelectorAll('button')).map((button) => button.textContent);
  assert.ok(
    labels.findIndex((label) => /Custom collapsible tool/.test(label)) <
      labels.findIndex((label) => /Sort keys/.test(label)),
    'order 15 should place the custom tool before sort-keys at order 20',
  );

  act(() => {
    window.innerWidth = 500;
    window.dispatchEvent(new Event('resize'));
  });
  await waitFor(() => assert.equal(toolbar.getAttribute('data-toolbar-layout'), 'compact'));
  assert.ok(actions.querySelector('button'), 'collapsible:false keeps the custom action outside More');
  assert.equal(Boolean(toolbar.querySelector('[data-group="tree"]')), false);
  fireEvent.click(toolbar.querySelector('[data-toolbar-more]'));
  const menu = toolbar.querySelector('[data-toolbar-more-menu]');
  assert.ok(within(menu).getByRole('button', { name: 'Custom collapsible tool' }));
});

test('plugin core setFindMode reveals the shared Find bar and enterView reaches unified modes', async () => {
  let capturedCore = null;
  const plugin = {
    id: 'toolbar-core-bridge-test',
    activate(core) {
      capturedCore = core;
    },
  };
  const { container } = mount([{ id: 9 }], {}, { extraPlugins: [plugin] });
  await screen.findByRole('tree');
  const toolbar = toolbarOf(container);
  assert.ok(capturedCore);
  assert.equal(typeof capturedCore.setFindMode, 'function');
  assert.equal(capturedCore.setFindMode('query'), true);
  await waitFor(() => {
    assert.equal(toolbar.querySelector('[data-find-slot="query-box"]').hidden, false);
    assert.equal(toolbar.querySelector('[data-find-slot="search-box"]').hidden, true);
  });
  assert.equal(capturedCore.setFindMode('filter'), true);
  await waitFor(() => assert.equal(toolbar.querySelector('[data-find-slot="search-box"]').hidden, false));
  assert.equal(capturedCore.setFindMode('search'), true);
  assert.equal(capturedCore.setFindMode('bogus'), false);
  assert.equal(capturedCore.enterView('source'), true);
  await waitFor(() =>
    assert.equal(
      toolbar.querySelector('.json-tree-kit-viewswitch [data-mode="source"]').getAttribute('aria-pressed'),
      'true',
    ),
  );
  assert.equal(Boolean(container.querySelector('[data-toolbar]')), true);
  assert.equal(capturedCore.enterView('missing-view'), false);
});

test('iconless custom modes and toolbar actions keep their labels visible in compact layouts', async () => {
  let actionClicks = 0;
  const plugin = {
    id: 'iconless-mode-test',
    activate(core) {
      core.modes.add({
        id: 'source',
        order: 30,
        label: () => 'Host source',
        available: () => true,
        render: (context) => React.createElement('div', { 'data-host-source': 'true' }, context.text),
      });
      core.toolbar.add({
        id: 'iconless-action',
        group: 'actions',
        order: 50,
        collapsible: false,
        label: 'Iconless action',
        onClick: () => {
          actionClicks += 1;
        },
      });
    },
  };
  const { container } = mount({ alpha: 1 }, {}, { extraPlugins: [plugin], excludePlugins: ['source-editor'] });
  await screen.findByRole('tree');
  const toolbar = toolbarOf(container);
  const sourceButton = await waitFor(() => {
    const button = toolbar.querySelector('.json-tree-kit-viewswitch [data-mode="source"]');
    assert.ok(button);
    return button;
  });
  const sourceLabel = sourceButton.querySelector('.json-tree-kit-btn-label');
  assert.equal(sourceButton.getAttribute('data-label-only'), 'true');
  assert.equal(Boolean(sourceButton.querySelector('svg')), false);
  assert.equal(sourceLabel.textContent, 'Host source');

  const actionButton = toolbar.querySelector('[aria-label="Iconless action"]');
  assert.ok(actionButton);
  assert.equal(actionButton.getAttribute('data-label-only'), 'true');
  assert.equal(actionButton.querySelector('.json-tree-kit-btn-label').textContent, 'Iconless action');
  assert.notEqual(window.getComputedStyle(actionButton.querySelector('.json-tree-kit-btn-label')).display, 'none');
  fireEvent.click(actionButton);
  assert.equal(actionClicks, 1);

  for (const width of [800, 520]) {
    act(() => {
      window.innerWidth = width;
      window.dispatchEvent(new Event('resize'));
    });
    await waitFor(() =>
      assert.equal(toolbar.getAttribute('data-toolbar-layout'), width === 800 ? 'medium' : 'compact'),
    );
    assert.notEqual(window.getComputedStyle(sourceLabel).display, 'none', `source label stays visible at ${width}px`);
    assert.notEqual(
      window.getComputedStyle(actionButton.querySelector('.json-tree-kit-btn-label')).display,
      'none',
      `action label stays visible at ${width}px`,
    );
  }

  fireEvent.click(sourceButton);
  await waitFor(() => assert.equal(sourceButton.getAttribute('aria-pressed'), 'true'));
  await waitFor(() => assert.ok(container.querySelector('[data-host-source]')));
  assert.equal(Boolean(toolbar.querySelector('.json-tree-kit-viewswitch')), true);
});
