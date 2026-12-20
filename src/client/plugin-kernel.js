/* React-free plugin host kernel.
 *
 * Everything the plugin API promises — the persisted plugin store, script
 * injection, feature activation, rollback, filter composition and error
 * reporting — lives here so it can be tested in Node without a DOM or React.
 * app.js only wires this state machine to React hooks and the JSON view.
 */
import { EN, addLocaleMessages as defaultAddLocaleMessages } from './i18n.js';
import { intersectSets } from '../models/tree-model.js';

const DEFAULT_VERSION = '1.6.2';
const DEFAULT_API_VERSION = 4;

export const PLUGIN_STORE = 'json-tree-kit:plugins:v1';
export const PLUGIN_TOGGLE_STORE = 'json-tree-kit:bundled-plugins:v1';
export const PLUGIN_NAMES = Object.freeze([
  'toolbar', 'rowActions', 'footer', 'panels', 'viewModes', 'modes', 'keybindings', 'styles', 'treeTransforms', 'results',
]);

export function errorMessage(error) {
  if (error && typeof error.message === 'string' && error.message) return error.message;
  return String(error == null ? 'Unknown error' : error);
}

/* Housekeeping failures (subscriber notifications, disposers, cleanup
   callbacks) have no error surface of their own; log them instead of
   swallowing them so a broken plugin leaves a trace in the console. */
function warnHost(stage, error, logPrefix = '[json-tree-kit]') {
  try {
    if (typeof console !== 'undefined' && typeof console.warn === 'function') {
      console.warn(logPrefix + ' ' + stage + ':', error);
    }
  } catch (ignored) { /* reporting must never break teardown */ }
}

export function createPluginStore({
  bundledPlugins = [],
  win,
  addLocale = defaultAddLocaleMessages,
  now = () => Date.now(),
  version = DEFAULT_VERSION,
  apiVersion = DEFAULT_API_VERSION,
  storagePrefix = 'json-tree-kit:',
  globalName = 'JsonTreeKitPlugins',
  logPrefix = '[json-tree-kit]',
} = {}) {
  const host = win !== undefined ? win : (typeof window !== 'undefined' ? window : undefined);
  const pluginStoreKey = storagePrefix + 'plugins:v1';
  const pluginToggleKey = storagePrefix + 'bundled-plugins:v1';
  const pluginState = {
    storeLoaded: false,
    loaded: false,
    records: [],
    features: [],
    executed: new Set(),
    errors: Object.create(null),
    storageError: '',
    listeners: new Set(),
    revision: 0,
    loadingOwner: null,
    batchDepth: 0,
    seq: 0,
  };

  function readPluginRecords() {
    try {
      pluginState.storageError = '';
      if (!host || !host.localStorage) {
        pluginState.storageError = 'localStorage unavailable';
        return [];
      }
      const raw = host.localStorage.getItem(pluginStoreKey);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        pluginState.storageError = 'invalid plugin data in localStorage';
        return [];
      }
      return parsed
        .filter((item) => item && typeof item.id === 'string' && typeof item.code === 'string')
        .map((item) => ({
          id: item.id,
          name: typeof item.name === 'string' && item.name ? item.name : item.id,
          code: item.code,
          enabled: item.enabled !== false,
          updatedAt: typeof item.updatedAt === 'number' ? item.updatedAt : 0,
        }));
    } catch (error) {
      pluginState.storageError = errorMessage(error);
      return [];
    }
  }

  function writePluginRecords() {
    try {
      if (!host || !host.localStorage) {
        pluginState.storageError = 'localStorage unavailable';
        return false;
      }
      const local = pluginState.records.filter((item) => !item.bundled);
      host.localStorage.setItem(pluginStoreKey, JSON.stringify(local));
      const toggles = {};
      for (const item of pluginState.records) {
        if (item.bundled) toggles[item.id] = item.enabled;
      }
      host.localStorage.setItem(pluginToggleKey, JSON.stringify(toggles));
      pluginState.storageError = '';
      return true;
    } catch (error) {
      pluginState.storageError = errorMessage(error);
      return false;
    }
  }

  function readBundledPluginToggles() {
    try {
      if (!host || !host.localStorage) return {};
      const raw = host.localStorage.getItem(pluginToggleKey);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch (error) {
      pluginState.storageError = errorMessage(error);
      return {};
    }
  }

  function setRecordText(record, field, value) {
    const keyField = field + 'Key';
    if (typeof value === 'string' && value) {
      record[field] = value;
      record[keyField] = '';
      return;
    }
    if (!value || typeof value !== 'object') return;
    const en = typeof value.en === 'string' && value.en ? value.en : (typeof value.zh === 'string' ? value.zh : '');
    const zh = typeof value.zh === 'string' && value.zh ? value.zh : en;
    if (!en && !zh) return;
    const key = 'plugin.' + record.id + '.' + field;
    record.metaDisposers = record.metaDisposers || {};
    if (record.metaDisposers[field]) record.metaDisposers[field]();
    record.metaDisposers[field] = addLocale({ en: { [key]: en || zh }, zh: { [key]: zh } });
    record[field] = '';
    record[keyField] = key;
  }

  function ensurePluginStore() {
    if (pluginState.storeLoaded) return;
    pluginState.storeLoaded = true;
    const local = readPluginRecords();
    const toggles = readBundledPluginToggles();
    const bundled = bundledPlugins
      .filter((plugin) => plugin && typeof plugin.id === 'string' && typeof plugin.activate === 'function')
      .map((plugin) => {
        const record = {
          id: plugin.id,
          name: plugin.name || plugin.file || plugin.id,
          enabled: toggles[plugin.id] !== false,
          bundled: true,
          titleKey: '',
          descriptionKey: '',
          title: '',
          titleEn: '',
          description: '',
          descriptionEn: '',
          updatedAt: 0,
        };
        setRecordText(record, 'title', plugin.title);
        setRecordText(record, 'description', plugin.description);
        return record;
      });
    pluginState.records = bundled.concat(local);
  }

  function notifyPluginChange(kind) {
    pluginState.revision += 1;
    const event = { kind: kind || 'features', revision: pluginState.revision };
    const listeners = Array.from(pluginState.listeners);
    for (const listener of listeners) {
      try { listener(event); } catch (error) { warnHost('plugin state subscriber failed', error); }
    }
  }

  function subscribe(listener) {
    if (typeof listener !== 'function') return () => {};
    pluginState.listeners.add(listener);
    return () => { pluginState.listeners.delete(listener); };
  }

  function registerPluginFeature(feature) {
    if (typeof feature === 'function') {
      feature = { id: 'feature-' + (++pluginState.seq), activate: feature };
    }
    if (!feature || typeof feature !== 'object' || typeof feature.activate !== 'function') {
      throw new Error(globalName + '.register(feature) requires an object with activate(core) or a function');
    }
    const owner = feature.owner || pluginState.loadingOwner || 'page';
    const id = typeof feature.id === 'string' && feature.id ? feature.id : 'feature-' + (++pluginState.seq);
    if (pluginState.features.some((existing) => existing.owner === owner && existing.id === id)) {
      pluginState.errors[owner] = 'Duplicate plugin feature id "' + id + '"';
      if (pluginState.batchDepth <= 0) notifyPluginChange('errors');
      return () => {};
    }
    const entry = { id, owner, feature };
    pluginState.features.push(entry);
    if (owner !== 'page') {
      const record = pluginState.records.find((item) => item.id === owner);
      if (record) {
        setRecordText(record, 'title', feature.title);
        if (typeof feature.titleEn === 'string' && feature.titleEn) record.titleEn = feature.titleEn;
        setRecordText(record, 'description', feature.description);
        if (typeof feature.descriptionEn === 'string' && feature.descriptionEn) record.descriptionEn = feature.descriptionEn;
      }
    }
    if (pluginState.batchDepth <= 0) notifyPluginChange('features');
    return () => {
      const index = pluginState.features.indexOf(entry);
      if (index === -1) return;
      pluginState.features.splice(index, 1);
      if (pluginState.batchDepth <= 0) notifyPluginChange('features');
    };
  }

  function reportPluginError(owner, error) {
    pluginState.errors[owner] = errorMessage(error);
  }

  function clearPluginError(owner) {
    if (!owner || !Object.prototype.hasOwnProperty.call(pluginState.errors, owner)) return;
    delete pluginState.errors[owner];
    notifyPluginChange('errors');
  }

  function removePluginFeatures(owner) {
    let removed = false;
    const remaining = [];
    for (const entry of pluginState.features) {
      if (entry.owner === owner) removed = true;
      else remaining.push(entry);
    }
    if (removed) pluginState.features = remaining;
    return removed;
  }

  function isFeatureActive(entry) {
    if (!entry || !entry.owner || entry.owner === 'page') return true;
    const record = pluginState.records.find((item) => item.id === entry.owner);
    return record ? !!record.enabled : true;
  }

  function installGlobalPluginApi() {
    if (!host) return null;
    const api = host[globalName] && typeof host[globalName] === 'object' ? host[globalName] : {};
    api.version = version;
    api.apiVersion = apiVersion;
    api.register = registerPluginFeature;
    api.__reportError = reportPluginError;
    host[globalName] = api;
    return api;
  }

  function injectPluginScript(record) {
    if (!record || record.bundled || typeof record.code !== 'string') return false;
    const doc = host && host.document;
    if (!doc || (!doc.head && !doc.documentElement)) {
      pluginState.errors[record.id] = 'document unavailable';
      return false;
    }
    delete pluginState.errors[record.id];
    removePluginFeatures(record.id);
    pluginState.loadingOwner = record.id;
    pluginState.batchDepth += 1;
    let syntaxError = null;
    const onError = (event) => {
      if (syntaxError) return;
      syntaxError = (event && (event.message || (event.error && event.error.message))) || 'Script error';
    };
    try {
      if (host && typeof host.addEventListener === 'function') {
        host.addEventListener('error', onError);
      }
      const el = doc.createElement('script');
      el.setAttribute('data-json-tree-kit-plugin', record.id);
      /* The IIFE keeps plugin declarations local; the inner try/catch reports
         synchronous runtime errors against this plugin in the panel. */
      el.textContent = '(function(){\n'
        + 'try {\n' + record.code + '\n} catch (__dshPluginError) {\n'
        + '  if (window[' + JSON.stringify(globalName) + '] && typeof window[' + JSON.stringify(globalName) + '].__reportError === "function") {\n'
        + '  window[' + JSON.stringify(globalName) + '].__reportError(' + JSON.stringify(record.id) + ', __dshPluginError);\n'
        + '  }\n'
        + '}\n})();';
      const parent = doc.head || doc.documentElement;
      parent.appendChild(el);
      if (typeof el.remove === 'function') el.remove();
      if (syntaxError) pluginState.errors[record.id] = syntaxError;
      return !syntaxError;
    } catch (error) {
      pluginState.errors[record.id] = errorMessage(error);
      return false;
    } finally {
      if (host && typeof host.removeEventListener === 'function') {
        host.removeEventListener('error', onError);
      }
      pluginState.loadingOwner = null;
      pluginState.batchDepth -= 1;
      if (!syntaxError) pluginState.executed.add(record.id);
      if (pluginState.batchDepth <= 0) {
        pluginState.batchDepth = 0;
        notifyPluginChange('features');
      }
    }
  }

  function ensurePluginsLoaded() {
    ensurePluginStore();
    if (pluginState.loaded) return;
    pluginState.loaded = true;
    const bundledById = new Map();
    for (const plugin of bundledPlugins) {
      if (plugin && typeof plugin.id === 'string' && typeof plugin.activate === 'function') {
        bundledById.set(plugin.id, plugin);
      }
    }
    pluginState.batchDepth += 1;
    for (const record of pluginState.records) {
      if (!record.bundled) continue;
      const plugin = bundledById.get(record.id);
      if (!plugin) continue;
      pluginState.loadingOwner = record.id;
      try {
        registerPluginFeature(plugin);
      } catch (error) {
        pluginState.errors[record.id] = errorMessage(error);
      } finally {
        pluginState.loadingOwner = null;
      }
    }
    pluginState.batchDepth -= 1;
    if (pluginState.batchDepth <= 0) {
      pluginState.batchDepth = 0;
      notifyPluginChange('features');
    }
    const locals = pluginState.records.filter((record) => !record.bundled);
    for (const record of locals) {
      if (record.enabled) injectPluginScript(record);
    }
  }

  function addPluginFromFile(fileName, code) {
    ensurePluginStore();
    const name = String(fileName || 'plugin.js');
    const stamp = now();
    let record = pluginState.records.find((item) => !item.bundled && item.name === name);
    if (record) {
      record.code = code;
      record.updatedAt = stamp;
    } else {
      record = {
        id: 'plugin-' + stamp.toString(36) + '-' + Math.random().toString(36).slice(2, 8),
        name,
        code,
        enabled: true,
        updatedAt: stamp,
      };
      pluginState.records.push(record);
    }
    writePluginRecords();
    if (record.enabled) injectPluginScript(record);
    else {
      removePluginFeatures(record.id);
      pluginState.executed.delete(record.id);
      delete pluginState.errors[record.id];
      notifyPluginChange('features');
    }
    return record;
  }

  function setPluginEnabled(id, enabled) {
    ensurePluginStore();
    const record = pluginState.records.find((item) => item.id === id);
    if (!record) return;
    record.enabled = !!enabled;
    writePluginRecords();
    delete pluginState.errors[id];
    if (record.enabled) {
      if (!record.bundled && !pluginState.executed.has(id)) injectPluginScript(record);
      else notifyPluginChange('features');
    } else {
      notifyPluginChange('features');
    }
  }

  function removePlugin(id) {
    ensurePluginStore();
    const record = pluginState.records.find((item) => item.id === id);
    if (!record || record.bundled) return;
    if (record.metaDisposers) {
      for (const key of Object.keys(record.metaDisposers)) {
        try { record.metaDisposers[key](); } catch (error) { warnHost('plugin meta disposer failed', error); }
      }
    }
    removePluginFeatures(id);
    pluginState.executed.delete(id);
    pluginState.records = pluginState.records.filter((item) => item.id !== id);
    delete pluginState.errors[id];
    writePluginRecords();
    notifyPluginChange('features');
  }

  return {
    state: pluginState,
    subscribe,
    ensurePluginStore,
    ensurePluginsLoaded,
    addPluginFromFile,
    setPluginEnabled,
    removePlugin,
    registerPluginFeature,
    reportPluginError,
    clearPluginError,
    removePluginFeatures,
    isFeatureActive,
    installGlobalPluginApi,
    notifyPluginChange,
  };
}

export function createViewSession({
  store,
  live,
  isAlive,
  onUiChange,
  onErrorsChange,
  react,
  h,
  classPrefix,
  copyText,
  readState,
  writeState,
  schedule = (fn) => setTimeout(fn, 0),
  addLocale = defaultAddLocaleMessages,
  version = DEFAULT_VERSION,
  apiVersion = DEFAULT_API_VERSION,
  storagePrefix = 'json-tree-kit:',
}) {
  const session = { active: new Map(), lists: {}, seq: 0, filters: [] };
  for (const name of PLUGIN_NAMES) session.lists[name] = [];
  const errors = {};
  let flushScheduled = false;
  let selectionHandlers = [];

  /* Shared, view-local result dock state. Plugins contribute result panes,
     but the host owns which pane is visible, whether the dock is folded and
     how tall it is. Keeping this controller React-free lets plugins drive
     explicit activation (for example typing a JSONPath query) while the
     view simply subscribes to it. */
  const resultSubscribers = new Set();
  const resultState = { activeId: null, collapsed: false, height: null };
  let resultSnapshot = Object.assign({}, resultState);
  let resultPinned = false;
  const getResultEntries = () => session.lists.results.slice().sort((a, b) => {
    const ao = typeof a.order === 'number' && Number.isFinite(a.order) ? a.order : 0;
    const bo = typeof b.order === 'number' && Number.isFinite(b.order) ? b.order : 0;
    return ao - bo;
  });
  const emitResultState = () => {
    for (const listener of Array.from(resultSubscribers)) {
      try { listener(); } catch (error) { warnHost('result state subscriber failed', error); }
    }
  };
  const patchResultState = (patch) => {
    let changed = false;
    for (const key of Object.keys(patch)) {
      if (resultState[key] !== patch[key]) {
        resultState[key] = patch[key];
        changed = true;
      }
    }
    if (changed) {
      resultSnapshot = Object.assign({}, resultState);
      emitResultState();
    }
    return changed;
  };
  const results = {
    subscribe(listener) {
      if (typeof listener !== 'function') return () => {};
      resultSubscribers.add(listener);
      return () => { resultSubscribers.delete(listener); };
    },
    getState: () => resultSnapshot,
    activate(id) {
      if (typeof id !== 'string' || !session.lists.results.some((entry) => entry.id === id)) return false;
      resultPinned = true;
      patchResultState({ activeId: id, collapsed: false });
      return true;
    },
    collapse() {
      if (!resultState.activeId) return false;
      patchResultState({ collapsed: true });
      return true;
    },
    expand() {
      if (!resultState.activeId) return false;
      patchResultState({ collapsed: false });
      return true;
    },
    toggle() {
      if (!resultState.activeId) return false;
      return resultState.collapsed ? results.expand() : results.collapse();
    },
    setHeight(value) {
      if (value == null) return patchResultState({ height: null });
      const height = Number(value);
      if (!Number.isFinite(height)) return false;
      return patchResultState({ height: Math.max(96, Math.min(900, Math.round(height))) });
    },
    reconcile(validIds) {
      const entries = getResultEntries();
      const valid = Array.isArray(validIds) ? new Set(validIds) : null;
      const available = valid ? entries.filter((entry) => valid.has(entry.id)) : entries;
      let activeId = resultState.activeId;
      const current = activeId ? available.find((entry) => entry.id === activeId) : null;
      const preferred = available.find((entry) => entry.default === true) || available[0] || null;
      /* A default pane can register after a non-default one; until the user
         (or a plugin acting for them) explicitly activates a pane, let the
         default win while plugins are still coming online. */
      if (!current || (!resultPinned && preferred && preferred.id !== current.id && current.default !== true)) {
        activeId = preferred ? preferred.id : null;
        resultPinned = false;
      }
      return patchResultState({ activeId });
    },
    getEntries: getResultEntries,
  };
  session.results = results;

  const commitErrors = () => {
    if (!isAlive()) return;
    onErrorsChange(Object.assign({}, errors));
  };

  /* View-local error channel: an error raised by a plugin in one JSON view
     must never replace the panel status of another open view. Updates are
     flushed asynchronously so render-time availability checks cannot turn
     into a setState-during-render loop. */
  const reportError = (owner, error) => {
    const key = owner || 'page';
    const message = errorMessage(error);
    if (errors[key] === message) return;
    errors[key] = message;
    if (flushScheduled) return;
    flushScheduled = true;
    const flush = () => {
      flushScheduled = false;
      commitErrors();
    };
    if (typeof schedule === 'function') schedule(flush);
    else flush();
  };

  const clearError = (owner) => {
    const key = owner || 'page';
    if (!Object.prototype.hasOwnProperty.call(errors, key)) return;
    delete errors[key];
    commitErrors();
  };

  const snapshotUi = () => {
    const next = {};
    for (const name of PLUGIN_NAMES) next[name] = session.lists[name].slice();
    /* Toolbar metadata is optional for third-party plugins: normalize the
       legacy shape and keep equal orders in registration order. */
    const byOrder = (list) => list
      .map((entry, index) => ({ entry, index }))
      .sort((a, b) => {
        const aOrder = typeof a.entry.order === 'number' && Number.isFinite(a.entry.order) ? a.entry.order : 1000;
        const bOrder = typeof b.entry.order === 'number' && Number.isFinite(b.entry.order) ? b.entry.order : 1000;
        return aOrder - bOrder || a.index - b.index;
      })
      .map((item) => item.entry);
    next.toolbar = byOrder(next.toolbar);
    next.viewModes = byOrder(next.viewModes);
    next.modes = byOrder(next.modes);
    /* Result tabs are an ordered set: keep the snapshot handed to the host in
       the same order as the controller's getEntries()/activation list. */
    next.results = getResultEntries();
    return next;
  };

  const commitUi = () => {
    if (!isAlive()) return;
    onUiChange(snapshotUi());
  };

  const syncSelectionHandlers = () => {
    const handlers = [];
    for (const activation of session.active.values()) {
      for (const subscription of activation.selectionHandlers) handlers.push(subscription);
    }
    selectionHandlers = handlers;
  };

  const normalizeFilter = (filter) => {
    if (!filter || typeof filter !== 'object') return null;
    let matches;
    if (filter.matches instanceof Set) matches = filter.matches;
    else if (Array.isArray(filter.matches)) matches = new Set(filter.matches);
    else return null;
    return {
      matches,
      activeId: typeof filter.activeId === 'number' ? filter.activeId : null,
      emptyText: typeof filter.emptyText === 'string' ? filter.emptyText : '',
      needle: typeof filter.needle === 'string' ? filter.needle : '',
      caseSensitive: !!filter.caseSensitive,
      useRegex: !!filter.useRegex,
      onReveal: typeof filter.onReveal === 'function' ? filter.onReveal : null,
    };
  };

  /* Filters from any number of active plugins compose as an intersection.
     The legacy single-slot API is still supported, but only one activation
     may occupy it at a time; a second owner gets a visible error instead of
     silently overwriting someone else's filter. */
  const recomputeFilters = () => {
    if (!isAlive()) return;
    const current = live();
    if (!current || typeof current.setFilter !== 'function') return;
    const entries = session.filters.filter((entry) => entry.filter && entry.filter.matches instanceof Set);
    if (entries.length === 0) {
      current.setFilter(null);
      return;
    }
    const matches = intersectSets(entries.map((entry) => entry.filter.matches));
    let activeId = null;
    for (let i = entries.length - 1; i >= 0; i--) {
      if (entries[i].filter.activeId != null) {
        activeId = entries[i].filter.activeId;
        break;
      }
    }
    let emptyText = '';
    for (const entry of entries) {
      if (entry.filter.emptyText) {
        emptyText = entry.filter.emptyText;
        break;
      }
    }
    const revealers = entries.filter((entry) => typeof entry.filter.onReveal === 'function');
    const onReveal = revealers.length === 0 ? null : (id) => {
      for (const entry of revealers) {
        try { entry.filter.onReveal(id); } catch (error) { reportError(entry.owner, error); }
      }
    };
    let needle = '';
    let caseSensitive = false;
    let useRegex = false;
    for (let i = entries.length - 1; i >= 0; i--) {
      if (entries[i].filter.needle) {
        needle = entries[i].filter.needle;
        caseSensitive = !!entries[i].filter.caseSensitive;
        useRegex = !!entries[i].filter.useRegex;
        break;
      }
    }
    current.setFilter({ matches, activeId, emptyText, needle, caseSensitive, useRegex, onReveal });
  };

  const deactivateEntry = (entry, activation) => {
    if (!activation || activation.disposed) return;
    activation.disposed = true;
    activation.silent = true;
    for (let i = activation.cleanups.length - 1; i >= 0; i--) {
      try { activation.cleanups[i](); } catch (error) { warnHost('plugin cleanup failed', error); }
    }
    for (const remove of activation.removers) {
      try { remove(); } catch (error) { warnHost('plugin registration remover failed', error); }
    }
    for (const registration of activation.registrations) {
      const list = session.lists[registration.name];
      const index = list.indexOf(registration.entry);
      if (index !== -1) list.splice(index, 1);
    }
    activation.registrations.length = 0;
    for (const filterEntry of activation.filters.slice()) {
      const index = session.filters.indexOf(filterEntry);
      if (index !== -1) session.filters.splice(index, 1);
    }
    activation.filters.length = 0;
    recomputeFilters();
    clearError(entry.owner || 'page');
  };

  const makeCore = (owner, activation) => {
    const registerEntry = (name, item) => {
      if (!item || typeof item !== 'object') return () => {};
      const rawId = typeof item.id === 'string' && item.id ? item.id : 'item';
      const metadata = {};
      if (name === 'toolbar') {
        metadata.group = typeof item.group === 'string' && item.group.trim() ? item.group.trim() : 'custom';
        metadata.order = typeof item.order === 'number' && Number.isFinite(item.order) ? item.order : 1000;
        metadata.collapsible = item.collapsible !== false;
      }
      const entry = Object.assign({}, item, metadata, {
        __reactKey: rawId + ':' + (++session.seq),
        owner,
        core,
      });
      session.lists[name].push(entry);
      activation.registrations.push({ name, entry });
      let removed = false;
      const remove = () => {
        if (removed) return;
        removed = true;
        const list = session.lists[name];
        const index = list.indexOf(entry);
        if (index !== -1) list.splice(index, 1);
        const regIndex = activation.registrations.findIndex((item) => item.entry === entry);
        if (regIndex !== -1) activation.registrations.splice(regIndex, 1);
        if (name === 'results') results.reconcile();
        if (!activation.silent) commitUi();
      };
      activation.removers.push(remove);
      if (name === 'results') results.reconcile();
      commitUi();
      return remove;
    };
    const core = {
      apiVersion,
      version,
      owner,
      storagePrefix,
      React: react,
      h,
      prefix: classPrefix,
      classOf: (name) => classPrefix + '-' + String(name == null ? '' : name),
      translate: (key) => {
        const current = live();
        return current && typeof current.t === 'function' ? current.t(key) : (EN[key] || key);
      },
      getText: () => { const current = live(); return current ? current.text : null; },
      getTree: () => { const current = live(); return current ? current.tree : null; },
      getSelectedNode: () => { const current = live(); return current ? current.selectedNode : null; },
      getSelectedPath: () => { const current = live(); return current ? current.selectedPath : ''; },
      selectPath: (path) => { const current = live(); return current && typeof current.selectPath === 'function' ? current.selectPath(path) : false; },
      copy: (value) => copyText(String(value == null ? '' : value)),
      scrollToTop: () => { const current = live(); if (current && typeof current.scrollToTop === 'function') current.scrollToTop(); },
      getStorageKey: () => { const current = live(); return current && typeof current.storageKey === 'string' ? current.storageKey : ''; },
      getPluginStorageKey: (name) => storagePrefix + String(name == null ? '' : name),
      getSavedState: () => { const current = live(); return current ? readState(current.storageKey) : null; },
      patchState: (patch) => {
        const current = live();
        if (current && current.storageKey && patch) writeState(current.storageKey, patch);
      },
      canLocateSource: () => {
        const current = live();
        return !!(current && typeof current.canLocateSource === 'function' && current.canLocateSource());
      },
      locateSource: () => {
        const current = live();
        return current && typeof current.locateSource === 'function' ? !!current.locateSource() : false;
      },
      getVisibleNodeIds: () => {
        const current = live();
        return current && typeof current.getVisibleNodeIds === 'function' ? current.getVisibleNodeIds() : [];
      },
      isNodeOpen: (id) => {
        const current = live();
        return !!(current && typeof current.isNodeOpen === 'function' && current.isNodeOpen(id));
      },
      selectNode: (id, focus) => {
        const current = live();
        return !!(current && typeof current.selectNode === 'function' && current.selectNode(id, focus));
      },
      toggleNode: (id) => {
        const current = live();
        if (current && typeof current.toggleNode === 'function') current.toggleNode(id);
      },
      enterView: (viewId, targetNodeId) => {
        const current = live();
        return !!(current && typeof current.enterView === 'function' && current.enterView(viewId, targetNodeId));
      },
      setFindMode: (mode) => {
        const current = live();
        return !!(current && typeof current.setFindMode === 'function' && current.setFindMode(mode));
      },
      expandAll: () => {
        const current = live();
        if (current && typeof current.expandAll === 'function') current.expandAll();
      },
      collapseAll: () => {
        const current = live();
        if (current && typeof current.collapseAll === 'function') current.collapseAll();
      },
      expandToLevel: (level) => {
        const current = live();
        if (current && typeof current.expandToLevel === 'function') current.expandToLevel(level);
      },
      refreshTree: () => {
        const current = live();
        if (current && typeof current.refreshTree === 'function') current.refreshTree();
      },
      onSelection: (handler) => {
        if (typeof handler !== 'function') return () => {};
        const subscription = { owner, handler };
        activation.selectionHandlers.push(subscription);
        return () => {
          const index = activation.selectionHandlers.indexOf(subscription);
          if (index !== -1) activation.selectionHandlers.splice(index, 1);
        };
      },
      reportError: (error) => { reportError(owner, error); },
    };
    for (const name of PLUGIN_NAMES) {
      core[name] = { add: (item) => registerEntry(name, item) };
    }
    core.results = Object.assign({}, results, {
      add: (item) => registerEntry('results', item),
    });
    core.styles = {
      add: (css) => {
        if (typeof css !== 'string' || !css) return () => {};
        return registerEntry('styles', { id: 'style', css });
      },
    };
    core.locale = {
      add: (dict) => {
        const dispose = addLocale(dict);
        activation.removers.push(dispose);
        return dispose;
      },
    };
    core.treeTransforms = {
      add: (transform) => {
        if (typeof transform !== 'function') return () => {};
        return registerEntry('treeTransforms', { transform });
      },
    };
    const clearLegacyFilter = () => {
      for (const entry of activation.filters.slice()) {
        if (entry.kind !== 'legacy') continue;
        const index = session.filters.indexOf(entry);
        if (index !== -1) session.filters.splice(index, 1);
        const local = activation.filters.indexOf(entry);
        if (local !== -1) activation.filters.splice(local, 1);
      }
    };
    core.filters = {
      add: (input) => {
        const filter = normalizeFilter(input);
        if (!filter) {
          reportError(owner, new Error('core.filters.add requires a filter with matches as a Set or array'));
          return () => {};
        }
        const entry = { kind: 'add', owner, activation, filter };
        session.filters.push(entry);
        activation.filters.push(entry);
        recomputeFilters();
        let active = true;
        return () => {
          if (!active) return;
          active = false;
          const index = session.filters.indexOf(entry);
          if (index !== -1) session.filters.splice(index, 1);
          const local = activation.filters.indexOf(entry);
          if (local !== -1) activation.filters.splice(local, 1);
          recomputeFilters();
        };
      },
      resetOpen: () => {
        const current = live();
        if (current && typeof current.resetFilterOpen === 'function') current.resetFilterOpen();
      },
    };
    core.filter = {
      set: (input) => {
        if (!live()) return;
        if (input == null) {
          clearLegacyFilter();
          recomputeFilters();
          return;
        }
        const filter = normalizeFilter(input);
        if (!filter) {
          reportError(owner, new Error('core.filter.set requires a filter with matches as a Set or array'));
          return;
        }
        const occupied = session.filters.find((entry) => entry.kind === 'legacy' && entry.activation !== activation);
        if (occupied) {
          reportError(owner, new Error('filter slot is already used by plugin "' + occupied.owner + '"'));
          return;
        }
        clearLegacyFilter();
        const entry = { kind: 'legacy', owner, activation, filter };
        session.filters.push(entry);
        activation.filters.push(entry);
        recomputeFilters();
      },
      clear: () => {
        clearLegacyFilter();
        recomputeFilters();
      },
      resetOpen: () => {
        const current = live();
        if (current && typeof current.resetFilterOpen === 'function') current.resetFilterOpen();
      },
    };
    return core;
  };

  const activateEntry = (entry) => {
    const owner = entry.owner || 'page';
    const activation = {
      cleanups: [],
      removers: [],
      registrations: [],
      selectionHandlers: [],
      filters: [],
      disposed: false,
      silent: false,
    };
    try {
      const core = makeCore(owner, activation);
      const dispose = entry.feature.activate(core);
      if (typeof dispose === 'function') activation.cleanups.push(dispose);
      else if (dispose && typeof dispose.dispose === 'function') activation.cleanups.push(() => dispose.dispose());
      session.active.set(entry, activation);
      clearError(owner);
      recomputeFilters();
      return true;
    } catch (error) {
      activation.disposed = true;
      activation.silent = true;
      for (let i = activation.cleanups.length - 1; i >= 0; i--) {
        try { activation.cleanups[i](); } catch (cleanupError) { warnHost('plugin cleanup failed during rollback', cleanupError); }
      }
      for (const remove of activation.removers) {
        try { remove(); } catch (removeError) { warnHost('plugin registration remover failed during rollback', removeError); }
      }
      for (const registration of activation.registrations) {
        const list = session.lists[registration.name];
        const index = list.indexOf(registration.entry);
        if (index !== -1) list.splice(index, 1);
      }
      for (const filterEntry of activation.filters) {
        const index = session.filters.indexOf(filterEntry);
        if (index !== -1) session.filters.splice(index, 1);
      }
      activation.filters.length = 0;
      commitUi();
      reportError(owner, error);
      return false;
    }
  };

  const syncFeatures = () => {
    const desired = store.state.features.filter((entry) => store.isFeatureActive(entry));
    const desiredSet = new Set(desired);
    let changed = false;
    for (const [entry, activation] of Array.from(session.active.entries())) {
      if (desiredSet.has(entry)) continue;
      session.active.delete(entry);
      deactivateEntry(entry, activation);
      changed = true;
    }
    for (const entry of desired) {
      if (session.active.has(entry)) continue;
      if (activateEntry(entry)) changed = true;
    }
    syncSelectionHandlers();
    if (changed) commitUi();
  };

  const dispose = () => {
    for (const [entry, activation] of Array.from(session.active.entries())) {
      session.active.delete(entry);
      deactivateEntry(entry, activation);
    }
    for (const name of PLUGIN_NAMES) session.lists[name].length = 0;
    resultSubscribers.clear();
    resultState.activeId = null;
    resultState.collapsed = false;
    resultState.height = null;
    resultSnapshot = Object.assign({}, resultState);
    resultPinned = false;
    selectionHandlers = [];
  };

  const dispatchSelection = (snapshot) => {
    if (selectionHandlers.length === 0) return;
    for (const subscription of selectionHandlers.slice()) {
      try {
        subscription.handler(snapshot);
        clearError(subscription.owner || 'page');
      } catch (error) {
        reportError(subscription.owner || 'page', error);
      }
    }
  };

  return {
    reportError,
    clearError,
    syncFeatures,
    dispose,
    dispatchSelection,
    results: session.results,
    getUi: snapshotUi,
    getErrors: () => Object.assign({}, errors),
    getSession: () => session,
  };
}
