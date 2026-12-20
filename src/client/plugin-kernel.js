/* React-free plugin host kernel.
 *
 * The persisted plugin store, script injection, feature activation, rollback
 * and error reporting live here so they can be tested in Node without a DOM
 * or React. The view session state machine lives in view-session.js; app.js
 * only wires both to React hooks and the JSON view.
 */
import { addLocaleMessages as defaultAddLocaleMessages } from './i18n.js';
import { DEFAULT_VERSION, DEFAULT_API_VERSION, errorMessage, warnHost } from './plugin-common.js';

export { PLUGIN_NAMES, errorMessage } from './plugin-common.js';
export { createViewSession } from './view-session.js';

export const PLUGIN_STORE = 'json-tree-kit:plugins:v1';
export const PLUGIN_TOGGLE_STORE = 'json-tree-kit:bundled-plugins:v1';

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
  const host = win !== undefined ? win : typeof window !== 'undefined' ? window : undefined;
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
    const en = typeof value.en === 'string' && value.en ? value.en : typeof value.zh === 'string' ? value.zh : '';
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
      try {
        listener(event);
      } catch (error) {
        warnHost('plugin state subscriber failed', error);
      }
    }
  }

  function subscribe(listener) {
    if (typeof listener !== 'function') return () => {};
    pluginState.listeners.add(listener);
    return () => {
      pluginState.listeners.delete(listener);
    };
  }

  function registerPluginFeature(feature) {
    if (typeof feature === 'function') {
      feature = { id: 'feature-' + ++pluginState.seq, activate: feature };
    }
    if (!feature || typeof feature !== 'object' || typeof feature.activate !== 'function') {
      throw new Error(globalName + '.register(feature) requires an object with activate(core) or a function');
    }
    const owner = feature.owner || pluginState.loadingOwner || 'page';
    const id = typeof feature.id === 'string' && feature.id ? feature.id : 'feature-' + ++pluginState.seq;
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
        if (typeof feature.descriptionEn === 'string' && feature.descriptionEn)
          record.descriptionEn = feature.descriptionEn;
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
      el.textContent =
        '(function(){\n' +
        'try {\n' +
        record.code +
        '\n} catch (__dshPluginError) {\n' +
        '  if (window[' +
        JSON.stringify(globalName) +
        '] && typeof window[' +
        JSON.stringify(globalName) +
        '].__reportError === "function") {\n' +
        '  window[' +
        JSON.stringify(globalName) +
        '].__reportError(' +
        JSON.stringify(record.id) +
        ', __dshPluginError);\n' +
        '  }\n' +
        '}\n})();';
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
        try {
          record.metaDisposers[key]();
        } catch (error) {
          warnHost('plugin meta disposer failed', error);
        }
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
