/* Optional per-table column layout persistence and table file names. */
import { fileBaseFromStorageKey } from '../../src/client/download.js';

export function createLayoutTools({ core, nodePath, normalizeTableLayout }) {
  function sameWidths(a, b) {
    if (!a || !b) return false;
    if (Math.abs((a.index || 0) - (b.index || 0)) > 0.5) return false;
    const bColumns = b.columns || {};
    const aIds = Object.keys(a.columns || {});
    if (aIds.length !== Object.keys(bColumns).length) return false;
    for (let i = 0; i < aIds.length; i++) {
      const id = aIds[i];
      if (bColumns[id] == null || Math.abs(a.columns[id] - bColumns[id]) > 0.5) return false;
    }
    return true;
  }

  const TABLE_LAYOUT_KEY = 'table-view:layouts:v1';

  function tableLayoutStoreKey() {
    return typeof core.getPluginStorageKey === 'function'
      ? core.getPluginStorageKey(TABLE_LAYOUT_KEY)
      : 'json-tree-kit:' + TABLE_LAYOUT_KEY;
  }

  function readTableLayoutStore() {
    if (typeof window === 'undefined') return null;
    let raw;
    try {
      if (!window.localStorage) return null;
      raw = window.localStorage.getItem(tableLayoutStoreKey());
    } catch (error) {
      return null;
    }
    if (!raw) return { version: 1, tables: {} };
    try {
      const parsed = JSON.parse(raw);
      if (
        !parsed ||
        parsed.version !== 1 ||
        !parsed.tables ||
        typeof parsed.tables !== 'object' ||
        Array.isArray(parsed.tables)
      ) {
        return { version: 1, tables: {} };
      }
      return { version: 1, tables: parsed.tables };
    } catch (error) {
      return { version: 1, tables: {} };
    }
  }

  function writeTableLayoutStore(tables) {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return false;
      const key = tableLayoutStoreKey();
      if (!tables || Object.keys(tables).length === 0) {
        window.localStorage.removeItem(key);
      } else {
        window.localStorage.setItem(key, JSON.stringify({ version: 1, tables }));
      }
      return true;
    } catch (error) {
      return false;
    }
  }

  function tableLayoutId(tree, node) {
    const storage = typeof core.getStorageKey === 'function' ? String(core.getStorageKey() || '') : '';
    return (storage || 'untitled') + '#' + nodePath(tree, node);
  }

  function loadTableLayout(id, columns) {
    const store = readTableLayoutStore();
    if (!store || !Object.prototype.hasOwnProperty.call(store.tables, id)) return null;
    return normalizeTableLayout(store.tables[id], columns);
  }

  function saveTableLayout(id, layout, columns) {
    const store = readTableLayoutStore();
    if (!store) return false;
    const normalized = normalizeTableLayout(layout, columns);
    if (!normalized) return false;
    return writeTableLayoutStore(Object.assign({}, store.tables, { [id]: normalized }));
  }

  function removeTableLayout(id) {
    const store = readTableLayoutStore();
    if (!store) return false;
    if (!Object.prototype.hasOwnProperty.call(store.tables, id)) return true;
    const tables = Object.assign({}, store.tables);
    delete tables[id];
    return writeTableLayoutStore(tables);
  }

  function tableFileBase() {
    const source = typeof core.getStorageKey === 'function' ? String(core.getStorageKey() || '') : '';
    return fileBaseFromStorageKey(source, core.storagePrefix, 'document');
  }

  return {
    sameWidths,
    tableLayoutStoreKey,
    readTableLayoutStore,
    writeTableLayoutStore,
    tableLayoutId,
    loadTableLayout,
    saveTableLayout,
    removeTableLayout,
    tableFileBase,
  };
}
