import React from 'react';
import { createRoot } from 'react-dom/client';
import { C, ROW_H, OVERSCAN, FALLBACK_ROWS, VERSION, API_VERSION } from './constants.js';
import { CSS } from './style.js';
import { setLocale, subscribeLocale, resolveText } from './i18n.js';
import {
  decodeContent,
  locate,
  buildSourceMap,
  findSourceOffset,
  parseDocument,
  parseJsonl,
  buildTree,
  computeRows,
  defaultExpanded,
  nodePath,
  findNodeByPath,
} from '../models/tree-model.js';
import {
  createExpansionState,
  effectiveOpenSet,
  toggleExpansion,
  expandAllExpansion,
  collapseAllExpansion,
  expandToLevelExpansion,
  revealExpansion,
  resetFilterOverrides,
} from '../models/expansion-state.js';
import { parseYaml } from '../models/yaml-model.js';
import { BUNDLED_PLUGINS } from './bundled-plugins.js';
import { PLUGIN_NAMES, createPluginStore, createViewSession } from './plugin-kernel.js';
import { ResultDock } from './result-kit.js';
import { STORE_PREFIX, readTreeState, writeTreeState, readStored, writeStored, copyText } from './utils.js';
import { createThemeController } from './app-theme.js';
import { createPluginUi } from './app-plugin-ui.js';
import { createRowComponents } from './app-row.js';
import { toolbarGlyph, useToolbarLayout, MoreToolsMenu } from './app-chrome.js';
import { pastePath, createPastedEntry, renderPasteDialog } from './app-paste.js';
import { createPasteTab } from './app-paste-tab.js';
import { validateJsonPathFunctions } from './query-model.js';

/* Above this many matches, auto-expanding every ancestor and rebuilding the
   visible rows costs a long task while showing almost the whole document.
   Keep the result list and highlight matches, but leave the tree expansion
   alone; jumping to a result still reveals its path. */
const FILTER_AUTO_OPEN_LIMIT = 2000;

/* Optional host registrations fall back gracefully, but a swallowed failure
   would hide a broken host contract; surface it on the console. */
function reportHostError(stage, error) {
  try {
    if (typeof console !== 'undefined' && typeof console.warn === 'function') {
      console.warn('[json-tree-kit] ' + stage + ':', error);
    }
  } catch (ignored) {
    /* reporting must never break host registration */
  }
}

export function createJsonTree(options = {}) {
  const h = React.createElement;
  const { useCallback, useEffect, useMemo, useRef, useState } = React;
  const useLayoutEffect = typeof React.useLayoutEffect === 'function' ? React.useLayoutEffect : useEffect;
  const storagePrefix =
    typeof options.storageKeyPrefix === 'string' && options.storageKeyPrefix ? options.storageKeyPrefix : STORE_PREFIX;
  const globalName =
    typeof options.globalName === 'string' && options.globalName ? options.globalName : 'JsonTreeKitPlugins';
  const logPrefix = typeof options.logPrefix === 'string' && options.logPrefix ? options.logPrefix : '[json-tree-kit]';
  const extraPlugins = Array.isArray(options.extraPlugins)
    ? options.extraPlugins.filter(
        (plugin) => plugin && typeof plugin.id === 'string' && typeof plugin.activate === 'function',
      )
    : [];
  const excludePlugins = new Set(
    Array.isArray(options.excludePlugins) ? options.excludePlugins.filter((id) => typeof id === 'string') : [],
  );
  if (options.locale) setLocale(options.locale);
  if (options.jsonPathFunctions != null) validateJsonPathFunctions(options.jsonPathFunctions);

  const pluginStore = createPluginStore({
    bundledPlugins: BUNDLED_PLUGINS.filter((plugin) => !excludePlugins.has(plugin.id)).concat(extraPlugins),
    win: typeof window !== 'undefined' ? window : undefined,
    version: VERSION,
    apiVersion: API_VERSION,
    storagePrefix,
    globalName,
    logPrefix,
  });
  const { reportPluginError, clearPluginError, ensurePluginsLoaded, notifyPluginChange } = pluginStore;

  pluginStore.installGlobalPluginApi();
  const themeController = createThemeController(options.theme);
  const { useResolvedTheme, setTheme: applyTheme, dispose: disposeTheme } = themeController;
  const { PluginManagerPanel, renderPluginAction, renderPluginPanel } = createPluginUi(pluginStore);
  const { Row, CloseRow } = createRowComponents({ renderPluginAction });

  function useLocaleTick() {
    const [, force] = useState(0);
    useEffect(() => subscribeLocale(() => force((value) => value + 1)), []);
  }

  function usePluginHost(liveRef) {
    const emptyUi = () => {
      const next = {};
      for (const name of PLUGIN_NAMES) next[name] = [];
      return next;
    };
    const [ui, setUi] = useState(emptyUi);
    const [errors, setErrors] = useState({});
    const [revision, setRevision] = useState(0);
    const [ready, setReady] = useState(false);
    const aliveRef = useRef(false);
    const sessionRef = useRef(null);
    if (!sessionRef.current) {
      sessionRef.current = createViewSession({
        store: pluginStore,
        live: () => (liveRef ? liveRef.current : null),
        isAlive: () => aliveRef.current,
        onUiChange: setUi,
        onErrorsChange: setErrors,
        react: React,
        h,
        classPrefix: C,
        copyText,
        readState: readTreeState,
        writeState: writeTreeState,
        version: VERSION,
        apiVersion: API_VERSION,
        storagePrefix,
        jsonPathFunctions: options.jsonPathFunctions,
      });
    }
    const session = sessionRef.current;

    useEffect(() => {
      aliveRef.current = true;
      const unsubscribe = pluginStore.subscribe((event) => {
        if (event && event.kind === 'errors') return;
        setRevision((value) => value + 1);
      });
      ensurePluginsLoaded();
      session.syncFeatures();
      setReady(true);
      return () => {
        unsubscribe();
        aliveRef.current = false;
        session.dispose();
      };
    }, []);

    useEffect(() => {
      session.syncFeatures();
    }, [revision]);

    const dispatchSelection = useCallback(
      (snapshot) => {
        session.dispatchSelection(snapshot);
      },
      [session],
    );

    const { reportError, clearError } = session;

    /* The combined plugin stylesheet only changes when the plugin ui (and
       therefore ui.styles) changes, not on every tree/selection render. */
    const styleText = useMemo(
      () => CSS + (ui.styles && ui.styles.length ? '\n' + ui.styles.map((item) => item.css || '').join('\n') : ''),
      [ui],
    );

    return useMemo(
      () => ({ ui, results: session.results, ready, dispatchSelection, errors, reportError, clearError, styleText }),
      [ui, ready, dispatchSelection, errors, reportError, clearError, styleText],
    );
  }

  function pluginViewModeAvailable(entry, onError) {
    if (!entry) return false;
    if (typeof entry.available !== 'function') return true;
    try {
      return !!entry.available(entry.core);
    } catch (error) {
      if (typeof onError === 'function') onError(entry.owner || 'page', error);
      else reportPluginError(entry.owner || 'page', error);
      return false;
    }
  }

  /* ------------------------------------------------------------------- body */

  function JsonTreeBodyCore(props) {
    const { scrollportRef } = props;
    useLocaleTick();
    const themeName = useResolvedTheme();
    const pluginHost = props.pluginHost;
    const pluginLiveRef = props.pluginLiveRef;
    const pluginUi = pluginHost
      ? pluginHost.ui
      : {
          toolbar: [],
          rowActions: [],
          footer: [],
          panels: [],
          results: [],
          viewModes: [],
          modes: [],
          keybindings: [],
          styles: [],
          treeTransforms: [],
        };
    const direct = props.text;
    const rawT = props.t;
    const t = useCallback((key) => resolveText(rawT, key), [rawT]);
    const hostReportError = useCallback(
      (owner, error) => {
        if (pluginHost && typeof pluginHost.reportError === 'function') {
          pluginHost.reportError(owner || 'page', error);
        } else {
          reportPluginError(owner || 'page', error);
          if (typeof setTimeout === 'function') setTimeout(() => notifyPluginChange('errors'), 0);
        }
      },
      [pluginHost],
    );
    const hostClearError = useCallback(
      (owner) => {
        if (pluginHost && typeof pluginHost.clearError === 'function') pluginHost.clearError(owner || 'page');
        else clearPluginError(owner);
      },
      [pluginHost],
    );

    const sourceText = useMemo(
      () => (typeof direct === 'string' ? direct : decodeContent(props.content)),
      [direct, props.content],
    );
    const [openedJson, setOpenedJson] = useState(null);
    const activeOpened = openedJson && openedJson.sourceText === sourceText ? openedJson : null;
    const text = activeOpened ? activeOpened.text : sourceText;
    useEffect(() => {
      setOpenedJson(null);
    }, [sourceText]);
    const size =
      props.content && props.content.kind === 'bytes'
        ? props.content.data.byteLength
        : typeof props.size === 'number'
          ? props.size
          : null;
    const tolerant = /\.(jsonc|json5)$/i.test(typeof props.path === 'string' ? props.path : '');
    const isJsonl = /\.(jsonl|ndjson)$/i.test(typeof props.path === 'string' ? props.path : '');
    const isYaml = /\.(ya?ml)$/i.test(typeof props.path === 'string' ? props.path : '');
    const parsed = useMemo(() => {
      if (activeOpened) return { ok: true, value: activeOpened.value };
      if (text == null) return null;
      if (isYaml) return parseYaml(text);
      return isJsonl ? parseJsonl(text, tolerant) : parseDocument(text, tolerant);
    }, [activeOpened, text, tolerant, isJsonl, isYaml]);
    const baseTree = useMemo(() => (parsed && parsed.ok ? buildTree(parsed.value) : null), [parsed]);
    const [treeVersion, setTreeVersion] = useState(0);
    const treeTransformsRef = useRef([]);
    const tree = useMemo(() => {
      if (!baseTree) return null;
      let current = baseTree;
      const transforms = pluginHost && pluginUi.treeTransforms ? pluginUi.treeTransforms : treeTransformsRef.current;
      for (const item of transforms) {
        try {
          const transform = item && typeof item.transform === 'function' ? item.transform : item;
          const next = typeof transform === 'function' ? transform(current) : null;
          if (next) current = next;
        } catch (error) {
          hostReportError(item && item.owner ? item.owner : 'page', error);
        }
      }
      return current;
    }, [baseTree, treeVersion, pluginUi.treeTransforms]);

    const storageKey = storagePrefix + (typeof props.path === 'string' && props.path ? props.path : 'untitled');
    const [expansion, setExpansion] = useState(() => createExpansionState(defaultExpanded(tree)));
    const [selected, setSelected] = useState(-1);
    const [pluginFilter, setPluginFilter] = useState(null);
    const [activeViewId, setActiveViewId] = useState(null);
    const [findMode, setFindModeState] = useState('filter');
    const [pluginsOpen, setPluginsOpen] = useState(false);
    const toolbarRef = useRef(null);
    const toolbarLayout = useToolbarLayout(toolbarRef);
    const [pasteOpen, setPasteOpen] = useState(false);
    const [pasteText, setPasteText] = useState('');
    const [pasteError, setPasteError] = useState('');
    const [pasteFormat, setPasteFormat] = useState('json');
    const [pasted, setPasted] = useState(null);
    const [range, setRange] = useState({ start: 0, end: FALLBACK_ROWS });
    const [heightsTick, setHeightsTick] = useState(0);
    const scrollEl = useRef(null);
    const rowsRef = useRef([]);
    const offsetsRef = useRef([0]);
    const heightsRef = useRef(new Map());
    const roRef = useRef(null);
    const frameRef = useRef(0);
    const restoreScrollRef = useRef(null);
    const focusSelectedRef = useRef(false);
    const pendingRevealRef = useRef(null);
    const sourceMapRef = useRef({ text: null, jsonl: false, offsets: new Map(), map: null });
    const filterOpenRef = useRef(null);
    const effectiveOpenRef = useRef(null);
    const pluginFilterRef = useRef(null);
    pluginFilterRef.current = pluginFilter;
    const bodyTokenRef = useRef({});
    useEffect(() => {
      setExpansion(createExpansionState(readStored(storageKey) || defaultExpanded(tree)));
      const state = readTreeState(storageKey);
      const restored = tree && state && state.selectedPath ? findNodeByPath(tree, state.selectedPath) : -1;
      setSelected(restored);
      heightsRef.current = new Map();
      setHeightsTick((current) => current + 1);
      restoreScrollRef.current = state && typeof state.scrollTop === 'number' ? state.scrollTop : 0;
    }, [baseTree, storageKey]);

    useEffect(() => {
      if (!tree || selected < 0 || !tree.nodes[selected]) return;
      writeTreeState(storageKey, { selectedPath: nodePath(tree, tree.nodes[selected]) });
    }, [selected, tree, storageKey]);

    const pendingWrite = useRef(null);
    useEffect(() => {
      if (!tree) return undefined;
      pendingWrite.current = { key: storageKey, ids: expansion.userExpanded };
      const timer = setTimeout(() => {
        if (pendingWrite.current) {
          writeStored(pendingWrite.current.key, pendingWrite.current.ids);
          pendingWrite.current = null;
        }
      }, 250);
      return () => clearTimeout(timer);
    }, [tree, expansion.userExpanded, storageKey]);

    useEffect(
      () => () => {
        if (pendingWrite.current) {
          writeStored(pendingWrite.current.key, pendingWrite.current.ids);
          pendingWrite.current = null;
        }
      },
      [],
    );

    useEffect(
      () => () => {
        if (scrollEl.current) {
          writeTreeState(storageKey, { scrollTop: scrollEl.current.scrollTop });
        }
      },
      [storageKey],
    );

    const toggle = useCallback((id) => {
      setExpansion((previous) =>
        toggleExpansion(
          previous,
          id,
          !!filterOpenRef.current,
          !!(effectiveOpenRef.current && effectiveOpenRef.current.has(id)),
        ),
      );
    }, []);

    const expandAll = useCallback(() => {
      if (!tree) return;
      setExpansion((previous) => expandAllExpansion(previous, tree, !!filterOpenRef.current));
    }, [tree]);

    const collapseAll = useCallback(() => {
      if (!tree) return;
      setExpansion((previous) => collapseAllExpansion(previous, tree, !!filterOpenRef.current));
    }, [tree]);

    const expandToLevel = useCallback(
      (level) => {
        if (!tree) return;
        setExpansion((previous) => expandToLevelExpansion(previous, tree, level, !!filterOpenRef.current));
      },
      [tree],
    );

    const matches = pluginFilter ? pluginFilter.matches : null;
    const filterActiveId = pluginFilter ? pluginFilter.activeId : null;

    const filterOpen = useMemo(() => {
      if (!tree || !matches || matches.size > FILTER_AUTO_OPEN_LIMIT) return null;
      const open = new Set();
      matches.forEach((id) => {
        const node = tree.nodes[id];
        if (!node) return;
        let parent = node.parentId;
        while (parent >= 0 && !open.has(parent)) {
          open.add(parent);
          parent = tree.nodes[parent].parentId;
        }
      });
      return open;
    }, [tree, matches]);
    filterOpenRef.current = filterOpen;

    const effectiveOpen = useMemo(() => effectiveOpenSet(expansion, filterOpen), [expansion, filterOpen]);
    effectiveOpenRef.current = effectiveOpen;

    const rows = useMemo(
      () => (tree ? computeRows(tree, expansion.userExpanded, effectiveOpen) : []),
      [tree, expansion.userExpanded, effectiveOpen],
    );

    const offsets = useMemo(() => {
      const list = [0];
      let total = 0;
      const heights = heightsRef.current;
      for (let i = 0; i < rows.length; i++) {
        total += heights.get(rows[i].id) || ROW_H;
        list.push(total);
      }
      return list;
    }, [rows, heightsTick]);

    offsetsRef.current = offsets;

    const noMatch = matches !== null && matches.size === 0;

    const computeRange = useCallback(() => {
      const el = scrollEl.current;
      const list = rowsRef.current;
      const total = list.length;
      if (total === 0) {
        setRange((previous) => (previous.start === 0 && previous.end === 0 ? previous : { start: 0, end: 0 }));
        return;
      }
      const offs = offsetsRef.current;
      const height = el && el.clientHeight ? el.clientHeight : FALLBACK_ROWS * ROW_H;
      const top = el ? el.scrollTop : 0;
      const findIndex = (y) => {
        let lo = 0;
        let hi = total - 1;
        while (lo < hi) {
          const mid = (lo + hi) >> 1;
          if (offs[mid + 1] <= y) lo = mid + 1;
          else hi = mid;
        }
        return lo;
      };
      const first = findIndex(top);
      const last = findIndex(top + height);
      const start = Math.max(0, first - OVERSCAN);
      const end = Math.min(total, last + 1 + OVERSCAN);
      setRange((previous) => (previous.start === start && previous.end === end ? previous : { start, end }));
    }, []);

    rowsRef.current = rows;

    const rememberScroll = useCallback(() => {
      if (scrollEl.current) {
        writeTreeState(storageKey, { scrollTop: scrollEl.current.scrollTop });
      }
    }, [storageKey]);

    const centerRenderedRow = useCallback(
      (id) => {
        const el = scrollEl.current;
        if (!el || typeof el.querySelector !== 'function') return false;
        const rowEl = el.querySelector('[data-rid="' + id + '"]');
        if (
          !rowEl ||
          typeof rowEl.getBoundingClientRect !== 'function' ||
          typeof el.getBoundingClientRect !== 'function'
        ) {
          return !!rowEl;
        }
        const viewRect = el.getBoundingClientRect();
        const rect = rowEl.getBoundingClientRect();
        const delta = rect.top - viewRect.top - (el.clientHeight - rect.height) / 2;
        if (Math.abs(delta) > 2) {
          el.scrollTop = Math.max(0, el.scrollTop + delta);
          computeRange();
        }
        return true;
      },
      [computeRange],
    );

    const scrollToRowId = useCallback(
      (id) => {
        const index = rowsRef.current.findIndex((row) => row.id === id);
        if (index < 0) return false;
        const el = scrollEl.current;
        if (el) {
          const offs = offsetsRef.current;
          const height = el.clientHeight || FALLBACK_ROWS * ROW_H;
          const rowTop = offs[index] != null ? offs[index] : index * ROW_H;
          el.scrollTop = Math.max(0, rowTop - height / 2);
          computeRange();
        }
        return true;
      },
      [computeRange],
    );

    const selectRow = useCallback(
      (id, focus) => {
        if (id == null || id < 0) return;
        if (focus) focusSelectedRef.current = true;
        setSelected(id);
        scrollToRowId(id);
      },
      [scrollToRowId],
    );

    const revealNode = useCallback(
      (id, focus, openSelf) => {
        if (!tree || !tree.nodes[id]) return;
        setExpansion((previous) => revealExpansion(previous, tree, id, !!filterOpen, openSelf));
        const currentFilter = pluginFilterRef.current;
        if (
          currentFilter &&
          currentFilter.matches &&
          currentFilter.matches.has(id) &&
          typeof currentFilter.onReveal === 'function'
        ) {
          try {
            currentFilter.onReveal(id);
          } catch (error) {
            reportHostError('filter reveal callback failed', error);
          }
        }
        if (focus) focusSelectedRef.current = true;
        setSelected(id);
        pendingRevealRef.current = id;
        scrollToRowId(id);
      },
      [tree, filterOpen, scrollToRowId],
    );

    useEffect(() => {
      const id = pendingRevealRef.current;
      if (id == null) return;
      if (!rows.some((row) => row.id === id)) return;
      if (centerRenderedRow(id)) {
        pendingRevealRef.current = null;
      } else {
        scrollToRowId(id);
      }
    }, [rows, range.start, range.end, centerRenderedRow, scrollToRowId]);

    useEffect(() => {
      if (restoreScrollRef.current == null) return undefined;
      const top = restoreScrollRef.current;
      const timer = setTimeout(() => {
        restoreScrollRef.current = null;
        const el = scrollEl.current;
        if (el) {
          el.scrollTop = top;
          computeRange();
        }
      }, 0);
      return () => clearTimeout(timer);
    }, [tree, storageKey, computeRange]);

    useEffect(() => {
      if (!focusSelectedRef.current || selected < 0) return;
      const el = scrollEl.current;
      if (!el || typeof el.querySelector !== 'function') return;
      const row = el.querySelector('[data-rid="' + selected + '"]');
      if (row && typeof row.focus === 'function') {
        focusSelectedRef.current = false;
        row.focus();
      }
    }, [selected, rows, range.start, range.end]);

    const measureRendered = useCallback(() => {
      const el = scrollEl.current;
      if (!el || typeof el.querySelectorAll !== 'function') return;
      const heights = heightsRef.current;
      let changed = false;
      const nodes = el.querySelectorAll('[data-rid]');
      for (let i = 0; i < nodes.length; i++) {
        const nodeEl = nodes[i];
        const raw = typeof nodeEl.getAttribute === 'function' ? nodeEl.getAttribute('data-rid') : null;
        if (raw == null) continue;
        const id = raw.indexOf('close:') === 0 ? raw : Number(raw);
        const measured =
          typeof nodeEl.getBoundingClientRect === 'function'
            ? nodeEl.getBoundingClientRect().height
            : nodeEl.offsetHeight;
        if (!(measured > 0)) continue;
        const previous = heights.get(id);
        if (previous === undefined || Math.abs(previous - measured) > 0.5) {
          heights.set(id, measured);
          changed = true;
        }
      }
      if (changed) setHeightsTick((current) => current + 1);
    }, []);

    const attachScroll = useCallback(
      (el) => {
        scrollEl.current = el;
        if (roRef.current) {
          roRef.current.disconnect();
          roRef.current = null;
        }
        if (el && typeof ResizeObserver === 'function') {
          roRef.current = new ResizeObserver(() => {
            measureRendered();
            computeRange();
          });
          roRef.current.observe(el);
        }
        if (typeof scrollportRef === 'function') scrollportRef(el);
      },
      [scrollportRef, measureRendered, computeRange],
    );

    const scheduleScroll = useCallback(() => {
      if (typeof requestAnimationFrame !== 'function') {
        computeRange();
        rememberScroll();
        return;
      }
      if (frameRef.current) return;
      frameRef.current = requestAnimationFrame(() => {
        frameRef.current = 0;
        computeRange();
        rememberScroll();
      });
    }, [computeRange, rememberScroll]);

    useEffect(
      () => () => {
        if (frameRef.current && typeof cancelAnimationFrame === 'function') {
          cancelAnimationFrame(frameRef.current);
        }
        if (roRef.current) {
          roRef.current.disconnect();
          roRef.current = null;
        }
      },
      [],
    );

    useLayoutEffect(() => {
      computeRange();
      measureRendered();
    }, [rows, range.start, range.end, computeRange, measureRendered]);

    useLayoutEffect(() => {
      computeRange();
    }, [offsets, computeRange]);

    useEffect(() => {
      if (!matches || filterActiveId == null || !matches.has(filterActiveId)) return;
      const id = filterActiveId;
      const currentRows = rowsRef.current;
      const index = currentRows.findIndex((node) => node.id === id);
      if (index < 0) return;
      const el = scrollEl.current;
      if (el) {
        const height = el.clientHeight || FALLBACK_ROWS * ROW_H;
        const offs = offsetsRef.current;
        const rowTop = offs[index] != null ? offs[index] : index * ROW_H;
        el.scrollTop = Math.max(0, rowTop - height / 2);
        computeRange();
        pendingRevealRef.current = id;
      } else {
        setRange({ start: Math.max(0, index - OVERSCAN), end: index + FALLBACK_ROWS });
      }
    }, [matches, filterActiveId, computeRange]);

    const chosen = tree && selected >= 0 && selected < tree.nodes.length ? tree.nodes[selected] : null;
    const chosenPath = chosen ? nodePath(tree, chosen) : '';
    const chain = useMemo(() => {
      if (!tree || !chosen) return [];
      const out = [];
      let current = chosen;
      while (current) {
        out.push(current);
        if (current.parentId < 0) break;
        current = tree.nodes[current.parentId];
      }
      return out.reverse();
    }, [tree, chosen]);

    const locateChosenSource = useCallback(() => {
      if (activeOpened || isYaml || !tree || !chosen || text == null || typeof props.onLocateSource !== 'function') {
        return false;
      }
      let cache = sourceMapRef.current;
      if (cache.text !== text || cache.jsonl !== isJsonl) {
        cache = { text, jsonl: isJsonl, offsets: new Map(), map: null };
        sourceMapRef.current = cache;
      }
      let offset = cache.map ? cache.map.get(chosenPath) : cache.offsets.get(chosenPath);
      if (offset == null) {
        const found = findSourceOffset(text, chosenPath, { jsonl: isJsonl });
        if (found == null) {
          /* JSON5 / tolerant syntax: build the complete map once as a fallback. */
          cache.map = buildSourceMap(text, { jsonl: isJsonl });
          offset = cache.map.get(chosenPath);
        } else if (found >= 0) {
          offset = found;
          cache.offsets.set(chosenPath, found);
        }
      }
      if (offset == null || offset < 0) return false;
      const at = locate(text, offset);
      try {
        props.onLocateSource(at.line, at.column, offset);
        return true;
      } catch (error) {
        reportHostError('locate-source callback failed', error);
        return false;
      }
    }, [activeOpened, isYaml, tree, chosen, chosenPath, text, isJsonl, props.onLocateSource]);

    const applyPluginFilter = useCallback((filter) => {
      if (!filter || !filter.matches) {
        setPluginFilter(null);
        setExpansion((previous) => resetFilterOverrides(previous));
        return;
      }
      let matchesSet;
      if (filter.matches instanceof Set) matchesSet = filter.matches;
      else if (Array.isArray(filter.matches)) matchesSet = new Set(filter.matches);
      else matchesSet = new Set();
      setPluginFilter({
        matches: matchesSet,
        activeId: typeof filter.activeId === 'number' ? filter.activeId : null,
        emptyText: typeof filter.emptyText === 'string' ? filter.emptyText : '',
        needle: typeof filter.needle === 'string' ? filter.needle : '',
        caseSensitive: !!filter.caseSensitive,
        useRegex: !!filter.useRegex,
        onReveal: typeof filter.onReveal === 'function' ? filter.onReveal : null,
      });
      setExpansion((previous) => resetFilterOverrides(previous));
    }, []);
    const resetFilterOpen = useCallback(() => {
      setExpansion((previous) => resetFilterOverrides(previous));
    }, []);
    const scrollToTop = useCallback(() => {
      const el = scrollEl.current;
      if (!el) return;
      el.scrollTop = 0;
      computeRange();
    }, [computeRange]);
    const openJson = useCallback(
      (input, options) => {
        if (typeof input !== 'string') return false;
        const checked = parseDocument(input, false);
        if (!checked.ok) return false;
        const value = checked.value;
        if (value === null || typeof value !== 'object') return false;
        const label = options && typeof options.label === 'string' ? options.label.trim().slice(0, 120) : '';
        setOpenedJson({ sourceText, text: input, value, label });
        setActiveViewId(null);
        setPluginFilter(null);
        setExpansion((previous) => resetFilterOverrides(previous));
        return true;
      },
      [sourceText],
    );
    const liveObject = {
      _token: bodyTokenRef.current,
      t,
      storageKey,
      tree,
      text,
      selected,
      selectedNode: chosen,
      selectedPath: chosenPath,
      revealNode,
      selectPath(path) {
        const live = pluginLiveRef.current;
        if (!live || !live.tree || typeof path !== 'string') return false;
        const leaveView = activeViewId != null;
        let normalized = path;
        if (normalized === '$') {
          const id = live.tree.rootId;
          live.revealNode(id, true, true);
          if (leaveView) setActiveViewId(null);
          return true;
        }
        if (normalized.startsWith('$.')) normalized = normalized.slice(2);
        else if (normalized.startsWith('$[')) normalized = normalized.slice(1);
        const id = findNodeByPath(live.tree, normalized);
        if (id < 0) return false;
        live.revealNode(id, true, true);
        /* A view plugin (table, diff, ...) owns the panel while active. Locating
           a path always lands in the tree, where the revealed row is visible. */
        if (leaveView) setActiveViewId(null);
        return true;
      },
      scrollToTop,
      openJson,
      setFilter: applyPluginFilter,
      resetFilterOpen,
      expandAll,
      collapseAll,
      expandToLevel,
      refreshTree() {
        setTreeVersion((value) => value + 1);
      },
      addTreeTransform(owner, transform) {
        if (typeof transform !== 'function') return () => {};
        const item = { owner, transform };
        treeTransformsRef.current.push(item);
        setTreeVersion((value) => value + 1);
        return () => {
          const list = treeTransformsRef.current;
          const index = list.indexOf(item);
          if (index === -1) return;
          list.splice(index, 1);
          setTreeVersion((value) => value + 1);
        };
      },
      getVisibleNodeIds() {
        return rowsRef.current.filter((row) => !row.isClose).map((row) => row.id);
      },
      isNodeOpen(id) {
        return effectiveOpenRef.current ? effectiveOpenRef.current.has(id) : expansion.userExpanded.has(id);
      },
      selectNode(id, focus) {
        if (id == null || id < 0) return false;
        selectRow(id, focus !== false);
        return true;
      },
      toggleNode(id) {
        if (id == null || id < 0) return;
        toggle(id);
      },
      enterView(viewId, targetNodeId) {
        if (typeof viewId !== 'string' || !viewId) return false;
        if (pluginUi.viewModes.some((entry) => entry.id === viewId)) {
          if (targetNodeId != null && targetNodeId >= 0) selectRow(targetNodeId, false);
          setActiveViewId(viewId);
          return true;
        }
        if (pluginUi.modes.some((entry) => entry.id === viewId) && typeof props.onHostModeChange === 'function') {
          props.onHostModeChange(viewId);
          return true;
        }
        return false;
      },
      setFindMode(mode) {
        const next = mode === 'search' || mode === 'filter' ? 'filter' : mode === 'query' ? 'query' : null;
        if (!next) return false;
        setFindModeState(next);
        return true;
      },
      canLocateSource: () =>
        !!(!activeOpened && !isYaml && tree && chosen && text != null && typeof props.onLocateSource === 'function'),
      locateSource: locateChosenSource,
    };
    if (pluginLiveRef) pluginLiveRef.current = liveObject;
    useEffect(
      () => () => {
        if (pluginLiveRef && pluginLiveRef.current && pluginLiveRef.current._token === bodyTokenRef.current) {
          pluginLiveRef.current = null;
        }
      },
      [pluginLiveRef],
    );
    const activeViewEntry = activeViewId
      ? pluginUi.viewModes.find(
          (entry) => entry.id === activeViewId && pluginViewModeAvailable(entry, hostReportError),
        ) || null
      : null;
    useEffect(() => {
      if (activeViewId && !activeViewEntry) setActiveViewId(null);
    }, [activeViewId, activeViewEntry]);
    useEffect(() => {
      if (!pluginHost || typeof pluginHost.dispatchSelection !== 'function') return;
      pluginHost.dispatchSelection({ tree, node: chosen, path: chosenPath, selected, text });
    }, [selected, tree, text, chosen, chosenPath, pluginUi, pluginHost]);

    const viewActive = !!activeViewEntry;
    const itemContext = {
      t,
      tree,
      text,
      storageKey,
      selected,
      selectedNode: chosen,
      selectedPath: chosenPath,
      onError: hostReportError,
      onClearError: hostClearError,
    };
    const viewContext = activeViewEntry
      ? Object.assign({}, itemContext, {
          core: activeViewEntry.core,
          exit: () => setActiveViewId(null),
          filter: pluginFilter,
        })
      : null;
    /* Legacy plugin panels keep their historical placement. Modules that
       contribute to the shared result dock do so through `core.results` and
       do not depend on the legacy panel slot. */
    const hostSourceActive = props.hostMode === 'source' && typeof props.onHostModeChange === 'function';
    const treeVisible = !viewActive && !hostSourceActive;
    const pluginPanels = (
      hostSourceActive
        ? []
        : viewActive
          ? pluginUi.panels.filter((item) => item && Array.isArray(item.views) && item.views.includes(activeViewId))
          : pluginUi.panels
    ).map((item) => renderPluginPanel(item, itemContext));
    const resultDock =
      !hostSourceActive && pluginHost && pluginHost.results && pluginUi.results && pluginUi.results.length > 0
        ? h(ResultDock, {
            controller: pluginHost.results,
            entries: pluginUi.results,
            context: itemContext,
            t,
            classNamePrefix: C,
            /* Inside a view mode the dock only shows once a pane was explicitly
               activated (e.g. typing a JSONPath query), so the default pane
               never shrinks table/diff views on its own. */
            explicitOnly: viewActive,
          })
        : null;
    const crumbs = !treeVisible
      ? null
      : h(
          'div',
          { className: C + '-crumbs' },
          h(
            'div',
            { className: C + '-path', title: chosenPath },
            chain.length === 0
              ? h('span', null, t('pick'))
              : chain.map((node, index) => {
                  const label = node.parentId < 0 ? '$' : node.inArray ? '[' + node.key + ']' : String(node.key);
                  return h(
                    React.Fragment,
                    { key: node.id },
                    index > 0 ? h('span', { className: C + '-sep' }, '›') : null,
                    h(
                      'button',
                      {
                        type: 'button',
                        className: C + '-crumb',
                        onClick: (event) => {
                          if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
                          revealNode(node.id, true);
                        },
                      },
                      label,
                    ),
                  );
                }),
          ),
          pluginUi.footer.map((item) => renderPluginAction(item, C + '-copy', itemContext)),
          tree
            ? h(
                'span',
                { className: C + '-stat' },
                tree.nodes.length + ' ' + t('nodes') + (size == null ? '' : ' · ' + (size / 1024).toFixed(1) + ' KB'),
              )
            : null,
          h('span', { className: C + '-version', title: 'json-tree-kit-preview' }, 'v' + VERSION),
        );

    const viewDescriptors = [{ kind: 'tree', order: 0, seq: 0 }];
    let viewSeq = 1;
    pluginUi.viewModes.forEach((entry) => {
      viewDescriptors.push({
        kind: 'view',
        entry,
        order: typeof entry.order === 'number' && Number.isFinite(entry.order) ? entry.order : 1000,
        seq: viewSeq++,
      });
    });
    if (typeof props.onHostModeChange === 'function') {
      pluginUi.modes.forEach((entry) => {
        viewDescriptors.push({
          kind: 'mode',
          entry,
          order: typeof entry.order === 'number' && Number.isFinite(entry.order) ? entry.order : 1000,
          seq: viewSeq++,
        });
      });
    }
    viewDescriptors.sort((a, b) => a.order - b.order || a.seq - b.seq);
    const viewModeButtons = viewDescriptors.map((descriptor) => {
      if (descriptor.kind === 'tree') {
        const active = !hostSourceActive && !viewActive;
        const title = t('viewTree');
        return h(
          'button',
          {
            key: 'view-tree',
            type: 'button',
            className: C + '-btn ' + C + '-viewbtn',
            title,
            'aria-label': title,
            'aria-pressed': active ? 'true' : 'false',
            'data-active': active ? 'true' : 'false',
            'data-mode': 'tree',
            'data-view': 'tree',
            onClick: () => {
              setActiveViewId(null);
              if (typeof props.onHostModeChange === 'function') props.onHostModeChange('tree');
            },
          },
          toolbarGlyph('tree'),
          h('span', { className: C + '-btn-label' }, title),
        );
      }
      const item = descriptor.entry;
      const context =
        descriptor.kind === 'mode' && typeof props.hostModeContextFor === 'function'
          ? props.hostModeContextFor(item)
          : Object.assign({}, itemContext, { core: item.core });
      const available = pluginViewModeAvailable(item, hostReportError);
      const active =
        descriptor.kind === 'mode'
          ? hostSourceActive && props.hostMode === item.id
          : !hostSourceActive && activeViewId === item.id;
      const baseTitle =
        typeof item.title === 'function'
          ? item.title(context)
          : item.title || (typeof item.label === 'function' ? item.label(context) : item.label) || item.id;
      let title = baseTitle;
      if (!available) {
        let reason = '';
        try {
          if (typeof item.unavailableReason === 'function') reason = item.unavailableReason(context) || '';
        } catch (error) {
          hostReportError(item.owner || 'page', error);
        }
        if (reason) title = baseTitle + ' — ' + reason;
      }
      const label = typeof item.label === 'function' ? item.label(context) : item.label || item.id;
      const icon = typeof item.icon === 'function' ? item.icon(context) : item.icon;
      return h(
        'button',
        {
          key: item.__reactKey || item.key || item.id,
          type: 'button',
          className: C + '-btn ' + C + '-viewbtn',
          title,
          'aria-label': title,
          'aria-pressed': active ? 'true' : 'false',
          'aria-disabled': available ? undefined : 'true',
          disabled: !available,
          'data-active': active ? 'true' : 'false',
          'data-mode': item.id,
          'data-view': item.id,
          'data-label-only': icon == null ? 'true' : undefined,
          onClick: () => {
            if (!available) return;
            if (descriptor.kind === 'mode') {
              if (active) {
                props.onHostModeChange('tree');
                return;
              }
              try {
                if (typeof item.onSelect === 'function') item.onSelect(context);
                hostClearError(item.owner || 'page');
                props.onHostModeChange(item.id);
              } catch (error) {
                hostReportError(item.owner || 'page', error);
              }
              return;
            }
            if (active) {
              setActiveViewId(null);
              return;
            }
            try {
              if (typeof props.onHostModeChange === 'function') props.onHostModeChange('tree');
              if (typeof item.enter === 'function') item.enter(context);
              hostClearError(item.owner || 'page');
              setActiveViewId(item.id);
            } catch (error) {
              hostReportError(item.owner || 'page', error);
            }
          },
        },
        icon != null ? icon : null,
        h('span', { className: C + '-btn-label' }, label),
      );
    });
    const groupOf = (item) => {
      const group = item && item.group;
      return group === 'find' || group === 'more' || group === 'actions' || group === 'tree' || group === 'custom'
        ? group
        : 'custom';
    };
    const findItems = pluginUi.toolbar.filter((item) => groupOf(item) === 'find');
    const treeToolbarItems = pluginUi.toolbar.filter((item) => groupOf(item) === 'tree');
    const customToolbarItems = pluginUi.toolbar.filter((item) => groupOf(item) === 'custom');
    const actionToolbarItems = pluginUi.toolbar.filter((item) => groupOf(item) === 'actions');
    const moreToolbarItems = pluginUi.toolbar.filter((item) => groupOf(item) === 'more');
    const hasFilterBox = findItems.some((item) => item.id === 'search-box');
    const hasQueryBox = findItems.some((item) => item.id === 'query-box');
    const activeFindMode =
      findMode === 'query'
        ? hasQueryBox
          ? 'query'
          : 'filter'
        : hasFilterBox
          ? 'filter'
          : hasQueryBox
            ? 'query'
            : 'filter';
    const findbar = findItems.length
      ? h(
          'div',
          { className: C + '-findbar', 'data-findbar': 'true' },
          hasFilterBox && hasQueryBox
            ? h(
                'div',
                { className: C + '-findmodes', role: 'group' },
                h(
                  'button',
                  {
                    type: 'button',
                    className: C + '-findmode',
                    'data-find-mode': 'filter',
                    'aria-pressed': activeFindMode === 'filter' ? 'true' : 'false',
                    'data-active': activeFindMode === 'filter' ? 'true' : 'false',
                    title: t('findFilter'),
                    onClick: () => setFindModeState('filter'),
                  },
                  t('findFilter'),
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    className: C + '-findmode',
                    'data-find-mode': 'query',
                    'aria-pressed': activeFindMode === 'query' ? 'true' : 'false',
                    'data-active': activeFindMode === 'query' ? 'true' : 'false',
                    title: t('findQuery'),
                    onClick: () => setFindModeState('query'),
                  },
                  t('findQuery'),
                ),
              )
            : null,
          findItems.map((item) =>
            h(
              'div',
              {
                key: item.__reactKey || item.key || item.id,
                className: C + '-findslot',
                'data-find-slot': item.id,
                hidden:
                  (item.id === 'search-box' && activeFindMode !== 'filter') ||
                  (item.id === 'query-box' && activeFindMode !== 'query'),
              },
              renderPluginAction(item, C + '-btn', itemContext),
            ),
          ),
        )
      : null;
    const compactToolbar = toolbarLayout === 'compact';
    const mainTreeItems = compactToolbar
      ? treeToolbarItems.filter((item) => item.collapsible === false)
      : treeToolbarItems;
    const mainCustomItems = compactToolbar
      ? customToolbarItems.filter((item) => item.collapsible === false)
      : customToolbarItems;
    const moreEntries = [];
    if (compactToolbar) {
      treeToolbarItems
        .filter((item) => item.collapsible !== false)
        .forEach((item) => moreEntries.push({ kind: 'plugin', item }));
      customToolbarItems
        .filter((item) => item.collapsible !== false)
        .forEach((item) => moreEntries.push({ kind: 'plugin', item }));
    }
    moreToolbarItems.forEach((item) => moreEntries.push({ kind: 'plugin', item }));
    const showPasteButton = !props.hidePaste || typeof props.onRequestPaste === 'function';
    const actions = [];
    actionToolbarItems.forEach((item) => {
      actions.push(
        h(
          React.Fragment,
          { key: item.__reactKey || item.key || item.id },
          renderPluginAction(item, C + '-btn', itemContext),
        ),
      );
    });
    if (showPasteButton) {
      actions.push(
        h(
          'button',
          {
            key: 'paste-json',
            type: 'button',
            className: C + '-btn',
            title: t('pasteJson'),
            'aria-label': t('pasteJson'),
            'data-paste-json': 'true',
            'data-sidebar-paste': 'true',
            'data-mode-action': 'true',
            onClick: () => {
              if (typeof props.onRequestPaste === 'function') {
                props.onRequestPaste();
                return;
              }
              setPasteFormat('json');
              setPasteError('');
              setPasteOpen(true);
            },
          },
          toolbarGlyph('paste'),
          h('span', { className: C + '-btn-label' }, t('pasteJson')),
        ),
      );
    }
    const viewSwitch =
      viewDescriptors.length > 1 || pluginUi.modes.length > 0
        ? h('div', { className: C + '-viewswitch', role: 'group' }, viewModeButtons)
        : null;
    const toolbar = h(
      'div',
      {
        className: C + '-toolbar',
        ref: toolbarRef,
        'data-toolbar-layout': toolbarLayout,
        'data-toolbar': 'true',
      },
      viewSwitch,
      findbar,
      mainTreeItems.length
        ? h(
            'div',
            { className: C + '-toolgroup', 'data-group': 'tree' },
            mainTreeItems.map((item) => renderPluginAction(item, C + '-btn', itemContext)),
          )
        : null,
      mainCustomItems.length
        ? h(
            'div',
            { className: C + '-toolgroup', 'data-group': 'custom' },
            mainCustomItems.map((item) => renderPluginAction(item, C + '-btn', itemContext)),
          )
        : null,
      actions.length ? h('div', { className: C + '-toolgroup', 'data-group': 'actions' }, actions) : null,
      h(MoreToolsMenu, {
        entries: moreEntries,
        t,
        context: itemContext,
        renderItem: renderPluginAction,
        pluginsOpen,
        onPlugins: props.hidePluginUi ? null : () => setPluginsOpen((value) => !value),
      }),
    );

    const submitPaste = () => {
      const created = createPastedEntry(pasteText, pasteFormat);
      if (!created.ok) {
        setPasteError(t('pasteInvalid') + (created.message ? '：' + created.message : ''));
        return;
      }
      setPasteError('');
      setPasteOpen(false);
      setPasted(created.entry);
    };
    const pasteModal = renderPasteDialog(t, {
      open: pasteOpen,
      text: pasteText,
      format: pasteFormat,
      error: pasteError,
      onFormat: (value) => {
        setPasteFormat(value);
        setPasteError('');
      },
      onClose: () => {
        setPasteOpen(false);
        setPasteError('');
      },
      onText: (value) => setPasteText(value),
      onClear: () => {
        setPasteText('');
        setPasteError('');
      },
      onSubmit: submitPaste,
    });
    const openedBanner = activeOpened
      ? h(
          'div',
          {
            className: C + '-pastebar ' + C + '-openedbar',
            'data-opened-json': 'true',
            role: 'status',
          },
          h(
            'span',
            { className: C + '-pastehead', style: { flex: '1 1 auto', justifyContent: 'flex-start' } },
            t('openedInTree') + (activeOpened.label ? ' · ' + activeOpened.label : ''),
          ),
          h(
            'button',
            {
              type: 'button',
              className: C + '-btn',
              'data-opened-back': 'true',
              onClick: () => setOpenedJson(null),
            },
            t('pasteBackFile'),
          ),
        )
      : null;

    let panel;
    if (hostSourceActive) {
      panel = props.hostPanel
        ? h('div', { className: C + '-hostpanel' }, props.hostPanel)
        : h('div', { className: C + '-empty' }, t('empty'));
    } else if (text == null || !text.trim()) {
      panel = h('div', { className: C + '-empty' }, t('empty'));
    } else if (parsed && !parsed.ok) {
      let excerpt = null;
      if (parsed.at) {
        const lines = text.split('\n');
        const lineText = lines[parsed.at.line - 1] || '';
        const indent = Math.max(0, parsed.at.column - 1);
        const shown = lineText.length > 160 ? lineText.slice(0, 160) + '…' : lineText;
        excerpt = h(
          'pre',
          { className: C + '-state-code' },
          shown + '\n' + ' '.repeat(Math.min(indent, shown.length)) + '^',
        );
      }
      panel = h(
        'div',
        { className: C + '-state' },
        h('div', { className: C + '-state-title' }, t('invalid')),
        h('div', { className: C + '-state-msg' }, parsed.message),
        parsed.at
          ? h(
              'div',
              { className: C + '-state-at' },
              t('line') + ' ' + parsed.at.line + ' · ' + t('column') + ' ' + parsed.at.column,
            )
          : null,
        excerpt,
        h('div', { className: C + '-state-hint' }, t('hint')),
      );
    } else if (!tree) {
      panel = h('div', { className: C + '-empty' }, t('empty'));
    } else if (activeViewEntry) {
      try {
        panel = typeof activeViewEntry.render === 'function' ? activeViewEntry.render(viewContext) : null;
      } catch (error) {
        hostReportError(activeViewEntry.owner || 'page', error);
        panel = h('div', { className: C + '-empty' }, error && error.message ? String(error.message) : 'plugin error');
      }
    } else {
      const total = rows.length;
      const start = Math.max(0, Math.min(range.start, Math.max(0, total - 1)));
      const end = Math.max(start, Math.min(range.end, total));
      const shown = rows.slice(start, end);
      const children = shown.map((node) =>
        node.isClose
          ? h(CloseRow, { key: node.id, node })
          : h(Row, {
              key: node.id,
              node,
              open: effectiveOpen ? effectiveOpen.has(node.id) : expansion.userExpanded.has(node.id),
              matched: matches ? matches.has(node.id) : false,
              activeMatch: filterActiveId !== null && node.id === filterActiveId,
              selected: node.id === selected,
              onToggle: toggle,
              onSelect: setSelected,
              rowActions: pluginUi.rowActions,
              t,
              onError: hostReportError,
              onClearError: hostClearError,
              comma:
                node.parentId >= 0 && tree.nodes[node.parentId]
                  ? tree.nodes[node.parentId].childIds[tree.nodes[node.parentId].childIds.length - 1] !== node.id
                  : false,
            }),
      );
      panel = h(
        'div',
        {
          className: C + '-scroll',
          ref: attachScroll,
          role: 'tree',
          'aria-label': t('title'),
          tabIndex: 0,
          onScroll: scheduleScroll,
        },
        noMatch
          ? h('div', { className: C + '-empty' }, (pluginFilter && pluginFilter.emptyText) || t('noMatch'))
          : [
              start > 0
                ? h('div', { key: 'pad-top', className: C + '-pad', style: { height: offsets[start] + 'px' } })
                : null,
              children,
              end < total
                ? h('div', {
                    key: 'pad-bottom',
                    className: C + '-pad',
                    style: { height: offsets[total] - offsets[end] + 'px' },
                  })
                : null,
            ],
      );
    }

    const pluginPanel =
      !props.hidePluginUi && pluginsOpen
        ? h(PluginManagerPanel, {
            t,
            errors: pluginHost ? pluginHost.errors : null,
            onClose: () => setPluginsOpen(false),
          })
        : null;
    if (pasted) {
      return h(
        'div',
        { className: C + '-pastedwrap', 'data-pasted-view': 'true' },
        h(
          'div',
          { className: C + '-pastebar' },
          h(
            'span',
            { className: C + '-pastehead', style: { flex: '1 1 auto', justifyContent: 'flex-start' } },
            t('pasteTitle'),
          ),
          h(
            'button',
            {
              type: 'button',
              className: C + '-btn',
              'data-paste-back': 'true',
              onClick: () => setPasted(null),
            },
            t('pasteBack'),
          ),
          h(
            'button',
            {
              type: 'button',
              className: C + '-btn',
              'data-paste-edit': 'true',
              onClick: () => {
                setPasteText(pasted.text);
                setPasteFormat(pasted.format || 'json');
                setPasted(null);
                setPasteOpen(true);
              },
            },
            t('pasteEdit'),
          ),
        ),
        h(JsonTreeBodyStandalone, {
          key: pasted.id,
          text: pasted.text,
          path: pastePath(pasted),
          t: rawT,
          hidePluginUi: props.hidePluginUi,
        }),
      );
    }
    return h(
      'div',
      {
        className: C,
        'data-json-tree': 'true',
        'data-theme': themeName,
        style: props.hidden ? { display: 'none' } : undefined,
        onKeyDown: (event) => {
          if (!event || event.defaultPrevented) return;
          const key = String(event.key || '').toLowerCase();
          for (const item of viewActive || hostSourceActive
            ? pluginUi.keybindings.filter((entry) => entry && entry.id === 'search-focus')
            : pluginUi.keybindings) {
            if (!item || String(item.key || '').toLowerCase() !== key) continue;
            if (!!item.ctrl !== !!(event.ctrlKey || event.metaKey)) continue;
            if (!!item.alt !== !!event.altKey) continue;
            if (!!item.shift !== !!event.shiftKey) continue;
            try {
              const result = typeof item.handler === 'function' ? item.handler(item.core, event) : undefined;
              hostClearError(item.owner || 'page');
              if (result !== false && typeof event.preventDefault === 'function') event.preventDefault();
            } catch (error) {
              hostReportError(item.owner || 'page', error);
            }
            break;
          }
        },
      },
      props.styleOwnedByParent
        ? null
        : h('style', null, pluginHost && pluginHost.styleText ? pluginHost.styleText : CSS),
      pluginPanel,
      toolbar,
      openedBanner,
      pasteModal,
      pluginPanels,
      panel,
      crumbs,
      resultDock,
    );
  }

  function JsonTreeBodyStandalone(props) {
    const liveRef = useRef(null);
    const host = usePluginHost(liveRef);
    return h(
      JsonTreeBodyCore,
      Object.assign({}, props, {
        pluginHost: host,
        pluginLiveRef: liveRef,
      }),
    );
  }

  function JsonTreeBody(props) {
    return props && props.pluginHost ? h(JsonTreeBodyCore, props) : h(JsonTreeBodyStandalone, props);
  }

  /* -------------------------------------------------------------- sidebar */

  const viewerText = (props) => {
    if (typeof props.text === 'string') return props.text;
    if (typeof props.content === 'string') return props.content;
    if (props.content) return decodeContent(props.content);
    return null;
  };

  const MODE_STORE = new Map();
  const modeKeyOf = (props) => {
    const scope = props && props.scope ? props.scope : {};
    return String(scope.sessionId || '') + '\u0000' + String((props && props.path) || '');
  };
  function JsonTreeView(props) {
    useLocaleTick();
    const themeName = useResolvedTheme();
    const t = useCallback((key) => resolveText(null, key), []);
    const modeKey = modeKeyOf(props);
    const incomingText = viewerText(props);
    const liveRef = useRef(null);
    const pluginHost = usePluginHost(liveRef);
    const pluginUi = pluginHost.ui;
    const hostReportError = useCallback(
      (owner, error) => {
        if (pluginHost && typeof pluginHost.reportError === 'function') {
          pluginHost.reportError(owner || 'page', error);
        } else {
          reportPluginError(owner || 'page', error);
          if (typeof setTimeout === 'function') setTimeout(() => notifyPluginChange('errors'), 0);
        }
      },
      [pluginHost],
    );
    const hostClearError = useCallback(
      (owner) => {
        if (pluginHost && typeof pluginHost.clearError === 'function') pluginHost.clearError(owner || 'page');
        else clearPluginError(owner);
      },
      [pluginHost],
    );
    const [mode, setModeState] = useState(() => MODE_STORE.get(modeKey) || 'tree');
    /* `line` is handed to the host editor once and then consumed (the host
       reports that through onLineConsumed), while the exact offset stays
       available for the source editor's own column refinement. */
    const [sourceTarget, setSourceTarget] = useState(null);
    const setMode = useCallback(
      (next) => {
        if (next !== 'tree') {
          const entry = pluginUi.modes.find((item) => item.id === next);
          if (!entry || !pluginViewModeAvailable(entry, hostReportError)) return;
        }
        MODE_STORE.set(modeKey, next);
        setModeState(next);
      },
      [modeKey, pluginUi.modes, hostReportError],
    );
    useEffect(() => {
      const stored = MODE_STORE.get(modeKey);
      setModeState(typeof stored === 'string' && stored ? stored : 'tree');
      setSourceTarget(null);
      setPasted(null);
      setPasteOpen(false);
      setPasteError('');
      setPasteFormat('json');
    }, [modeKey]);
    const activeModeEntry =
      mode !== 'tree'
        ? pluginUi.modes.find((entry) => entry.id === mode && pluginViewModeAvailable(entry, hostReportError)) || null
        : null;
    useEffect(() => {
      if (mode === 'tree' || activeModeEntry) return;
      if (pluginHost.ready) setModeState('tree');
    }, [mode, activeModeEntry, pluginHost.ready]);
    const [saved, setSaved] = useState({ key: null, text: null, mtime: undefined });
    const prevContent = useRef(incomingText);
    useEffect(() => {
      if (prevContent.current !== incomingText) {
        prevContent.current = incomingText;
        setSaved((current) =>
          current.key === modeKey && current.text === incomingText
            ? current
            : { key: null, text: null, mtime: undefined },
        );
      }
    }, [incomingText, modeKey]);
    const hasSaved = saved.key === modeKey && typeof saved.text === 'string';
    const onSourceSaved = useCallback(
      (text, mtimeMs) => {
        setSaved({ key: modeKey, text, mtime: mtimeMs });
        if (typeof props.onChange === 'function') {
          try {
            props.onChange(text);
          } catch (error) {
            reportHostError('onChange callback failed', error);
          }
        }
      },
      [modeKey, props.onChange],
    );
    const effectiveText = hasSaved ? saved.text : incomingText;
    const effectiveMtime = hasSaved && saved.mtime !== undefined ? saved.mtime : props.mtimeMs;
    const sourceModeAvailable = pluginUi.modes.some(
      (entry) => entry.id === 'source' && pluginViewModeAvailable(entry, hostReportError),
    );
    const onLocateSource = useCallback(
      (line, column, offset) => {
        setSourceTarget({
          line,
          column,
          offset: typeof offset === 'number' ? offset : undefined,
        });
        if (sourceModeAvailable) setMode('source');
      },
      [setMode, sourceModeAvailable],
    );
    const [pasted, setPasted] = useState(null);
    const [pasteOpen, setPasteOpen] = useState(false);
    const [pasteText, setPasteText] = useState('');
    const [pasteError, setPasteError] = useState('');
    const [pasteFormat, setPasteFormat] = useState('json');
    /* The host's props.content only refreshes when the sidebar itself
     reloads; after an in-place save we keep the saved text here, so a
     remounted source editor (after switching to tree and back) must be
     seeded with the saved content instead of the stale host snapshot. */
    const modeContextFor = (entry) => ({
      t,
      core: entry.core,
      sidebarProps: props,
      text: effectiveText,
      mtimeMs: effectiveMtime,
      onSourceSaved,
      line: sourceTarget ? sourceTarget.line : undefined,
      column: sourceTarget ? sourceTarget.column : undefined,
      offset: sourceTarget ? sourceTarget.offset : undefined,
      onLineConsumed: () =>
        setSourceTarget((current) =>
          current && current.line !== undefined
            ? { line: undefined, column: undefined, offset: current.offset }
            : current,
        ),
      clearSourceLine: () => setSourceTarget(null),
      exit: () => setMode('tree'),
      onError: hostReportError,
      onClearError: hostClearError,
    });
    /* Keep the tree mounted while another mode is shown. Unmounting it
       discards its expansion/selection/scroll state, so returning from the
       source editor used to collapse the whole tree. */
    let sourceContent = null;
    if (activeModeEntry) {
      try {
        const rendered =
          typeof activeModeEntry.render === 'function' ? activeModeEntry.render(modeContextFor(activeModeEntry)) : null;
        if (rendered != null) sourceContent = rendered;
      } catch (error) {
        hostReportError(activeModeEntry.owner || 'page', error);
      }
    }
    const treeView = h(JsonTreeBodyCore, {
      text: effectiveText,
      path: props.path,
      size: props.size,
      scope: props.scope,
      mtimeMs: effectiveMtime,
      onReload: props.onReload,
      onLocateSource: sourceModeAvailable ? onLocateSource : undefined,
      hidePluginUi: false,
      styleOwnedByParent: true,
      hidden: pasted != null,
      t,
      pluginHost,
      pluginLiveRef: liveRef,
      hostMode: activeModeEntry ? mode : 'tree',
      hostModeContextFor: modeContextFor,
      onHostModeChange: setMode,
      onRequestPaste: () => {
        setPasteFormat('json');
        setPasteError('');
        setPasteOpen(true);
      },
      hostPanel: sourceContent,
    });
    const submitSidebarPaste = () => {
      const created = createPastedEntry(pasteText, pasteFormat);
      if (!created.ok) {
        setPasteError(t('pasteInvalid') + (created.message ? '：' + created.message : ''));
        return;
      }
      setPasteError('');
      setPasteOpen(false);
      setPasted(created.entry);
    };
    const sidebarPasteModal = renderPasteDialog(t, {
      open: pasteOpen,
      text: pasteText,
      format: pasteFormat,
      error: pasteError,
      onFormat: (value) => {
        setPasteFormat(value);
        setPasteError('');
      },
      onClose: () => {
        setPasteOpen(false);
        setPasteError('');
      },
      onText: (value) => setPasteText(value),
      onClear: () => {
        setPasteText('');
        setPasteError('');
      },
      onSubmit: submitSidebarPaste,
    });
    const pastedView = pasted
      ? h(
          'div',
          { className: C + '-sidebar-pasted', 'data-sidebar-pasted': 'true' },
          h(JsonTreeBodyStandalone, {
            key: pasted.id,
            text: pasted.text,
            path: pastePath(pasted),
            t,
            hidePluginUi: true,
            hidePaste: true,
            styleOwnedByParent: true,
          }),
        )
      : null;
    const pastedBar = pasted
      ? h(
          'div',
          { className: C + '-modebar' },
          h(
            'button',
            {
              key: 'pasted-back',
              type: 'button',
              className: C + '-modebtn',
              'data-sidebar-paste-back': 'true',
              'data-mode-action': 'true',
              title: t('pasteBackFile'),
              onClick: () => setPasted(null),
            },
            '← ' + t('pasteBackFile'),
          ),
          h(
            'button',
            {
              key: 'pasted-edit',
              type: 'button',
              className: C + '-modebtn',
              'data-sidebar-paste-edit': 'true',
              'data-mode-action': 'true',
              onClick: () => {
                setPasteText(pasted.text);
                setPasteFormat(pasted.format || 'json');
                setPasted(null);
                setPasteError('');
                setPasteOpen(true);
              },
            },
            t('pasteEdit'),
          ),
        )
      : null;
    return h(
      'div',
      { className: C + '-root ' + C, 'data-json-tree-root': 'true', 'data-theme': themeName },
      h('style', null, pluginHost.styleText || CSS),
      pastedBar,
      sidebarPasteModal,
      treeView,
      pasted ? pastedView : null,
    );
  }

  const JsonPasteTab = createPasteTab({
    CSS,
    useLocaleTick,
    useResolvedTheme,
    JsonTreeBodyStandalone,
    createPastedEntry,
    pastePath,
    renderPasteDialog,
  });

  /* -------------------------------------------------------------- controller */

  function setTheme(next) {
    applyTheme(next);
  }

  function dispose() {
    disposeTheme();
  }

  function mount(target, props = {}) {
    if (!target) throw new Error('JsonTreeKit.mount(target, props): target element is required');
    const el = typeof target === 'string' && typeof document !== 'undefined' ? document.querySelector(target) : target;
    if (!el) throw new Error('JsonTreeKit.mount(target, props): target element not found');
    const root = createRoot(el);
    let currentProps = Object.assign({}, props);
    const render = () => root.render(h(JsonTreeView, currentProps));
    render();
    return {
      root,
      update(nextProps) {
        currentProps = Object.assign({}, currentProps, nextProps);
        render();
      },
      unmount() {
        try {
          root.unmount();
        } catch (error) {
          reportHostError('unmount failed', error);
        }
      },
    };
  }

  return {
    JsonTreeView,
    SidebarJsonViewer: JsonTreeView,
    JsonTreeBody,
    JsonPasteTab,
    mount,
    setLocale,
    setTheme,
    dispose,
    pluginStore,
    version: VERSION,
    apiVersion: API_VERSION,
  };
}
