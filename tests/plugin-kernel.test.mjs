import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createPluginStore,
  createViewSession,
  PLUGIN_NAMES,
  PLUGIN_STORE,
  PLUGIN_TOGGLE_STORE,
} from '../src/client/plugin-kernel.js';

function makeFakeWindow() {
  const storage = new Map();
  const appended = [];
  let errorListeners = [];
  const fake = {
    failAppend: false,
    appended,
    storage,
    win: null,
  };
  const fireError = (event) => {
    for (const listener of errorListeners.slice()) listener(event);
  };
  fake.win = {
    localStorage: {
      getItem: (key) => (storage.has(key) ? storage.get(key) : null),
      setItem: (key, value) => {
        storage.set(key, String(value));
      },
    },
    document: {
      head: {
        appendChild(el) {
          appended.push(el);
          if (fake.failAppend) fireError({ message: 'SyntaxError: test' });
        },
      },
      createElement() {
        return {
          attrs: {},
          textContent: '',
          setAttribute(key, value) {
            this.attrs[key] = value;
          },
          remove() {},
        };
      },
    },
    addEventListener(type, listener) {
      if (type === 'error') errorListeners.push(listener);
    },
    removeEventListener(type, listener) {
      if (type === 'error') errorListeners = errorListeners.filter((item) => item !== listener);
    },
  };
  return fake;
}

function emptyUi() {
  const ui = {};
  for (const name of PLUGIN_NAMES) ui[name] = [];
  return ui;
}

function makeView(store, live) {
  const state = { ui: emptyUi(), errors: {}, reports: 0 };
  const session = createViewSession({
    store,
    live: () => live.current || null,
    isAlive: () => true,
    onUiChange: (next) => {
      state.ui = next;
    },
    onErrorsChange: (next) => {
      state.errors = next;
      state.reports += 1;
    },
    react: { createElement: () => null },
    h: () => null,
    classPrefix: 'jt',
    copyText: () => {},
    readState: () => null,
    writeState: () => {},
    schedule: (fn) => fn(),
  });
  return { session, state };
}

test('store loads bundled plugins and persists their enabled toggles', () => {
  const fake = makeFakeWindow();
  const bundled = [
    {
      id: 'alpha',
      name: 'Alpha',
      activate() {},
    },
  ];
  const store = createPluginStore({ bundledPlugins: bundled, win: fake.win });
  store.ensurePluginsLoaded();
  assert.equal(store.state.records.length, 1);
  assert.equal(store.state.records[0].enabled, true);
  assert.equal(store.state.features.length, 1);
  assert.equal(store.state.features[0].owner, 'alpha');

  store.setPluginEnabled('alpha', false);
  assert.equal(JSON.parse(fake.storage.get(PLUGIN_TOGGLE_STORE)).alpha, false);
  assert.equal(store.state.records[0].enabled, false);

  const second = createPluginStore({ bundledPlugins: bundled, win: fake.win });
  second.ensurePluginsLoaded();
  assert.equal(second.state.records[0].enabled, false);
});

test('local plugins persist, disable and remove without leaving executed state behind', () => {
  const fake = makeFakeWindow();
  const store = createPluginStore({ bundledPlugins: [], win: fake.win });
  const record = store.addPluginFromFile('hello.js', 'window.hello = 1;');
  assert.equal(fake.appended.length, 1);
  const saved = JSON.parse(fake.storage.get(PLUGIN_STORE));
  assert.equal(saved.length, 1);
  assert.equal(saved[0].name, 'hello.js');

  store.setPluginEnabled(record.id, false);
  assert.equal(store.state.records.find((item) => item.id === record.id).enabled, false);
  assert.equal(store.state.executed.has(record.id), true);

  store.removePlugin(record.id);
  assert.equal(store.state.records.length, 0);
  assert.equal(store.state.executed.has(record.id), false);
  assert.equal(JSON.parse(fake.storage.get(PLUGIN_STORE)).length, 0);
});

test('script injection syntax errors are reported and not marked executed', () => {
  const fake = makeFakeWindow();
  fake.failAppend = true;
  const store = createPluginStore({ bundledPlugins: [], win: fake.win });
  const record = store.addPluginFromFile('broken.js', 'const = ;');
  assert.equal(record.enabled, true);
  assert.match(store.state.errors[record.id], /SyntaxError/);
  assert.equal(store.state.executed.has(record.id), false);
  assert.equal(fake.appended.length, 1);
  assert.match(fake.appended[0].textContent, /__reportError/);
});

test('duplicate feature ids report an owner error; invalid registrations throw', () => {
  const fake = makeFakeWindow();
  const store = createPluginStore({ bundledPlugins: [], win: fake.win });
  store.state.loadingOwner = 'plug';
  store.registerPluginFeature({ id: 'one', activate() {} });
  store.registerPluginFeature({ id: 'one', activate() {} });
  assert.match(store.state.errors.plug, /Duplicate plugin feature id/);
  store.state.loadingOwner = null;
  assert.throws(() => store.registerPluginFeature({ id: 'bad' }), /requires an object/);
});

test('activation failure rolls back registrations, cleanups and filters and reports the owner', () => {
  const fake = makeFakeWindow();
  let cleaned = 0;
  const store = createPluginStore({ bundledPlugins: [], win: fake.win });
  store.state.loadingOwner = 'boom';
  store.registerPluginFeature({
    id: 'boom',
    activate(core) {
      core.toolbar.add({ id: 'tool', render: () => null });
      core.filters.add({ matches: new Set(['a']) });
      core.locale.add({ en: { x: 'y' } });
      return () => {
        cleaned += 1;
      };
    },
  });
  store.state.loadingOwner = null;
  const live = { current: { setFilter: () => {}, t: (key) => key } };
  const { session, state } = makeView(store, live);
  session.syncFeatures();
  assert.equal(state.ui.toolbar.length, 1);
  assert.equal(cleaned, 0);

  store.state.loadingOwner = 'boom';
  store.registerPluginFeature({
    id: 'boom2',
    activate(core) {
      core.toolbar.add({ id: 'tool2', render: () => null });
      core.filters.add({ matches: new Set(['b']) });
      throw new Error('activation failed');
    },
  });
  store.state.loadingOwner = null;
  session.syncFeatures();
  assert.ok(!state.ui.toolbar.some((item) => item.id === 'tool2'));
  assert.match(state.errors.boom, /activation failed/);
  assert.equal(state.ui.toolbar.filter((item) => item.id === 'tool').length, 1);
});

test('disabling a plugin deactivates its feature and cleans its UI', () => {
  const fake = makeFakeWindow();
  let cleaned = 0;
  const bundled = [
    {
      id: 'alpha',
      activate(core) {
        core.panels.add({ id: 'panel', render: () => null });
        core.filters.add({ matches: new Set(['x']) });
        return () => {
          cleaned += 1;
        };
      },
    },
  ];
  const store = createPluginStore({ bundledPlugins: bundled, win: fake.win });
  store.ensurePluginsLoaded();
  let lastFilter = 'unset';
  const live = {
    current: {
      setFilter: (value) => {
        lastFilter = value;
      },
      t: (key) => key,
    },
  };
  const { session, state } = makeView(store, live);
  session.syncFeatures();
  assert.equal(state.ui.panels.length, 1);
  assert.deepEqual(Array.from(lastFilter.matches), ['x']);

  store.setPluginEnabled('alpha', false);
  session.syncFeatures();
  assert.equal(state.ui.panels.length, 0);
  assert.equal(cleaned, 1);
  assert.equal(lastFilter, null);

  store.setPluginEnabled('alpha', true);
  session.syncFeatures();
  assert.equal(state.ui.panels.length, 1);
  assert.equal(state.ui.panels[0].owner, 'alpha');
});

test('filters compose as an intersection and the legacy slot rejects a second owner', () => {
  const fake = makeFakeWindow();
  const store = createPluginStore({ bundledPlugins: [], win: fake.win });
  const cores = {};
  const make = (id) => ({
    id,
    activate(core) {
      cores[id] = core;
    },
  });
  store.state.loadingOwner = 'a';
  store.registerPluginFeature(make('a'));
  store.state.loadingOwner = 'b';
  store.registerPluginFeature(make('b'));
  store.state.loadingOwner = null;

  const filters = [];
  const live = {
    current: {
      setFilter: (value) => {
        filters.push(value);
      },
      t: (key) => key,
    },
  };
  const { session, state } = makeView(store, live);
  session.syncFeatures();

  const disposeA = cores.a.filters.add({ matches: new Set([1, 2, 3]) });
  const disposeB = cores.b.filters.add({ matches: new Set([2, 3, 4]), activeId: 3 });
  const latest = filters[filters.length - 1];
  assert.deepEqual(Array.from(latest.matches), [2, 3]);
  assert.equal(latest.activeId, 3);

  disposeA();
  assert.deepEqual(Array.from(filters[filters.length - 1].matches), [2, 3, 4]);
  disposeB();
  assert.equal(filters[filters.length - 1], null);

  cores.a.filter.set({ matches: new Set([1]) });
  assert.equal(state.errors.a, undefined);
  cores.b.filter.set({ matches: new Set([2]) });
  assert.match(state.errors.b, /filter slot is already used by plugin "a"/);
  assert.deepEqual(Array.from(filters[filters.length - 1].matches), [1]);
  cores.a.filter.clear();
  assert.equal(filters[filters.length - 1], null);
});

test('selection handlers are isolated per owner and failures do not stop other handlers', () => {
  const fake = makeFakeWindow();
  const store = createPluginStore({ bundledPlugins: [], win: fake.win });
  const cores = {};
  const add = (id) => {
    store.state.loadingOwner = id;
    store.registerPluginFeature({
      id,
      activate(core) {
        cores[id] = core;
        core.onSelection(() => {
          throw new Error('handler ' + id + ' failed');
        });
      },
    });
    store.state.loadingOwner = null;
  };
  add('a');
  add('b');
  const calls = [];
  const live = { current: { setFilter: () => {}, t: (key) => key } };
  const { session, state } = makeView(store, live);
  session.syncFeatures();
  cores.b.onSelection((snapshot) => {
    calls.push(snapshot);
  });
  session.syncFeatures();
  session.dispatchSelection({ activeId: 7 });
  assert.match(state.errors.a, /handler a failed/);
  /* b's second handler succeeded, so its error was cleared again. */
  assert.equal(state.errors.b, undefined);
  assert.deepEqual(calls, [{ activeId: 7 }]);
});

test('dispose runs cleanups and empties the view lists', () => {
  const fake = makeFakeWindow();
  let cleaned = 0;
  const store = createPluginStore({
    bundledPlugins: [
      {
        id: 'alpha',
        activate(core) {
          core.footer.add({ id: 'footer', render: () => null });
          return () => {
            cleaned += 1;
          };
        },
      },
    ],
    win: fake.win,
  });
  store.ensurePluginsLoaded();
  const live = { current: { setFilter: () => {}, t: (key) => key } };
  const { session, state } = makeView(store, live);
  session.syncFeatures();
  assert.equal(state.ui.footer.length, 1);
  session.dispose();
  assert.equal(cleaned, 1);
  assert.equal(session.getUi().footer.length, 0);
  assert.equal(state.ui.footer.length, 1, 'dispose does not flush UI after the view is gone');
});

test('view session shares plugin JSONPath functions and rolls back a failed activation', () => {
  const fake = makeFakeWindow();
  let customCore = null;
  let changes = 0;
  const custom = {
    id: 'custom-jsonpath',
    activate(core) {
      customCore = core;
      core.jsonpath.subscribe(() => {
        changes += 1;
      });
      core.jsonpath.registerFunction('double', {
        fn: ([value]) => value * 2,
        minArgs: 1,
        maxArgs: 1,
        description: 'Double a number',
      });
    },
  };
  const broken = {
    id: 'broken-jsonpath',
    activate(core) {
      core.jsonpath.registerFunction('leak', { fn: () => 1 });
      core.jsonpath.registerFunction('length', { fn: () => 1 });
    },
  };
  let registerFromOther = null;
  const other = {
    id: 'other-jsonpath',
    activate(core) {
      registerFromOther = () => core.jsonpath.registerFunction('triple', { fn: ([value]) => value * 3 });
    },
  };
  const store = createPluginStore({ bundledPlugins: [custom, broken, other], win: fake.win });
  store.ensurePluginsLoaded();
  const live = { current: { setFilter: () => {}, t: (key) => key } };
  const { session, state } = makeView(store, live);
  session.syncFeatures();

  assert.ok(customCore);
  assert.equal(customCore.jsonpath.evaluate({ rows: [{ n: 2 }] }, '$.rows[?(double(@.n) == 4)].n').matches.length, 1);
  assert.ok(customCore.jsonpath.listFunctions().some((fn) => fn.name === 'double' && !fn.builtin));
  assert.match(state.errors['broken-jsonpath'], /built in/i);
  assert.equal(
    customCore.jsonpath.listFunctions().some((fn) => fn.name === 'leak'),
    false,
  );
  assert.equal(customCore.jsonpath.evaluate({ n: 2 }, '$.n[?(double(@) == 4)]').ok, true);

  store.setPluginEnabled('custom-jsonpath', false);
  session.syncFeatures();
  assert.equal(customCore.jsonpath.evaluate({ rows: [{ n: 2 }] }, '$.rows[?(double(@.n) == 4)]').ok, false);
  assert.equal(
    customCore.jsonpath.listFunctions().some((fn) => fn.name === 'double'),
    false,
  );
  const afterDisable = changes;
  registerFromOther();
  assert.equal(changes, afterDisable, 'disabling a plugin removes its JSONPath subscriptions');
  session.dispose();
});
