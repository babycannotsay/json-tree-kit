import React from 'react';
import { createRoot } from 'react-dom/client';
import {
  C, ROW_H, OVERSCAN, FALLBACK_ROWS, VERSION, API_VERSION,
} from './constants.js';
import { CSS } from './style.js';
import {
  isChineseLocale, setLocale, subscribeLocale, resolveText,
} from './i18n.js';
import {
  decodeContent, locate, buildSourceMap, parseDocument, parseJsonl,
  isContainer, shortPrimitive, containerPreview, buildTree, computeRows, defaultExpanded,
  primitiveText, nodePath, findNodeByPath, encodeStoredExpansion, decodeStoredExpansion,
  compactOpenIds, intersectSets,
} from '../models/tree-model.js';
import {
  createExpansionState, effectiveOpenSet, toggleExpansion, expandAllExpansion,
  collapseAllExpansion, expandToLevelExpansion, revealExpansion, resetFilterOverrides,
} from '../models/expansion-state.js';
import { BUNDLED_PLUGINS } from './bundled-plugins.js';
import { PLUGIN_NAMES, createPluginStore, createViewSession } from './plugin-kernel.js';
import { ResultDock } from './result-kit.js';
import {
  errorMessage, chevron, expandGlyph, collapseGlyph, STORE_PREFIX,
  readTreeState, writeTreeState, readStored, writeStored, copyText,
} from './utils.js';

/* Optional host registrations fall back gracefully, but a swallowed failure
   would hide a broken host contract; surface it on the console. */
function reportHostError(stage, error) {
  try {
    if (typeof console !== 'undefined' && typeof console.warn === 'function') {
      console.warn('[json-tree-kit] ' + stage + ':', error);
    }
  } catch (ignored) { /* reporting must never break host registration */ }
}

function normalizeTheme(value) {
  return value === 'dark' || value === 'light' ? value : 'auto';
}

export function createJsonTree(options = {}) {
  const h = React.createElement;
  const { useCallback, useEffect, useMemo, useRef, useState } = React;
  const useLayoutEffect = typeof React.useLayoutEffect === 'function' ? React.useLayoutEffect : useEffect;
  const storagePrefix = typeof options.storageKeyPrefix === 'string' && options.storageKeyPrefix
    ? options.storageKeyPrefix
    : STORE_PREFIX;
  const globalName = typeof options.globalName === 'string' && options.globalName
    ? options.globalName
    : 'JsonTreeKitPlugins';
  const logPrefix = typeof options.logPrefix === 'string' && options.logPrefix
    ? options.logPrefix
    : '[json-tree-kit]';
  const extraPlugins = Array.isArray(options.extraPlugins)
    ? options.extraPlugins.filter((plugin) => plugin && typeof plugin.id === 'string' && typeof plugin.activate === 'function')
    : [];
  const excludePlugins = new Set(
    Array.isArray(options.excludePlugins) ? options.excludePlugins.filter((id) => typeof id === 'string') : []
  );
  if (options.locale) setLocale(options.locale);

  const pluginStore = createPluginStore({
    bundledPlugins: BUNDLED_PLUGINS.filter((plugin) => !excludePlugins.has(plugin.id)).concat(extraPlugins),
    win: typeof window !== 'undefined' ? window : undefined,
    version: VERSION,
    apiVersion: API_VERSION,
    storagePrefix,
    globalName,
    logPrefix,
  });
  const pluginState = pluginStore.state;
  const {
    registerPluginFeature, reportPluginError, clearPluginError, removePluginFeatures,
    ensurePluginsLoaded, addPluginFromFile, setPluginEnabled, removePlugin, notifyPluginChange,
  } = pluginStore;

  pluginStore.installGlobalPluginApi();

  let theme = normalizeTheme(options.theme);
  const themeListeners = new Set();
  const themeMedia = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : null;
  const notifyTheme = () => {
    for (const listener of Array.from(themeListeners)) {
      try { listener(); } catch (ignored) { /* theme listeners are best effort */ }
    }
  };
  const onThemeMediaChange = () => notifyTheme();
  if (themeMedia) {
    if (typeof themeMedia.addEventListener === 'function') themeMedia.addEventListener('change', onThemeMediaChange);
    else if (typeof themeMedia.addListener === 'function') themeMedia.addListener(onThemeMediaChange);
  }
  const resolvedTheme = () => {
    if (theme === 'light' || theme === 'dark') return theme;
    return themeMedia && themeMedia.matches ? 'dark' : 'light';
  };
  function useResolvedTheme() {
    const [, force] = useState(0);
    useEffect(() => {
      const listener = () => force((value) => value + 1);
      themeListeners.add(listener);
      return () => { themeListeners.delete(listener); };
    }, []);
    return resolvedTheme();
  }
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

    const dispatchSelection = useCallback((snapshot) => {
      session.dispatchSelection(snapshot);
    }, [session]);

    const { reportError, clearError } = session;

    /* The combined plugin stylesheet only changes when the plugin ui (and
       therefore ui.styles) changes, not on every tree/selection render. */
    const styleText = useMemo(
      () => CSS + (ui.styles && ui.styles.length
        ? '\n' + ui.styles.map((item) => item.css || '').join('\n')
        : ''),
      [ui],
    );

    return useMemo(
      () => ({ ui, results: session.results, ready, dispatchSelection, errors, reportError, clearError, styleText }),
      [ui, ready, dispatchSelection, errors, reportError, clearError, styleText],
    );
  }

  /* --------------------------------------------------------------- editing */

  const Row = React.memo(function JsonTreeRow({
    node, open, matched, activeMatch, selected, onToggle, onSelect, comma, rowActions, t,
    onError, onClearError,
  }) {
    const branch = isContainer(node);
    const expandable = branch && node.childCount > 0;
    const guides = node.depth > 0
    ? h('span', {
      className: C + '-guides',
      style: { left: '10px', width: node.depth * 14 + 'px' },
    })
    : null;
    const marker = h('span', { className: C + '-chev', 'aria-hidden': true }, expandable ? chevron() : null);
    const select = (event) => {
    if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
    const target = event && event.currentTarget;
    const rowEl = target && typeof target.closest === 'function' ? target.closest('[data-rid]') : null;
    if (rowEl && typeof rowEl.focus === 'function') rowEl.focus();
    if (typeof onSelect === 'function') onSelect(node.id);
    };
    const actionButtons = rowActions && rowActions.length
    ? rowActions.map((action) => renderPluginAction(action, C + '-rowact', {
      node, rowAction: true, t, onError, onClearError,
    }))
    : null;
    let label;
    if (node.parentId < 0) {
    label = null;
    } else if (node.inArray) {
    label = [
      h('span', { key: 'k', className: C + '-index', onClick: select }, String(node.key)),
      h('span', { key: 'c', className: C + '-colon' }, ':'),
    ];
    } else {
    label = [
      h('span', { key: 'k', className: C + '-key', onClick: select }, JSON.stringify(node.key)),
      h('span', { key: 'c', className: C + '-colon' }, ':'),
    ];
    }
    let body;
    const commaSpan = comma
    ? h('span', { key: 'm', className: C + '-punct' }, ',')
    : null;
    if (branch) {
    const bracket = node.kind === 'array' ? ['[', ']'] : ['{', '}'];
    if (!expandable) {
      body = [
      h('span', { key: 'b', className: C + '-punct ' + C + '-brace' }, bracket[0]),
      h('span', { key: 'e', className: C + '-punct ' + C + '-brace' }, bracket[1]),
      commaSpan,
      ];
    } else if (open) {
      body = [h('span', { key: 'b', className: C + '-punct ' + C + '-brace' }, bracket[0])];
    } else {
      body = [
      h('span', { key: 'b', className: C + '-punct ' + C + '-brace' }, bracket[0]),
      h('span', { key: 'd', className: C + '-punct' }, '…'),
      h('span', { key: 'e', className: C + '-punct ' + C + '-brace' }, bracket[1]),
      commaSpan,
      h('span', { key: 'n', className: C + '-count' }, String(node.childCount)),
      node.childCount > 0
        ? h('span', { key: 'p', className: C + '-preview' }, node.preview)
        : null,
      ];
    }
    } else {
    body = [
      h('span', {
      key: 'v',
      className: C + '-prim',
      'data-kind': node.kind,
      title: node.kind === 'string' ? node.value : undefined,
      }, primitiveText(node)),
      commaSpan,
    ];
    }
    return h('div', {
    className: C + '-row',
    'data-depth': node.depth,
    'data-branch': expandable ? 'true' : 'false',
    'data-open': expandable && open ? 'true' : 'false',
    'data-match': matched ? 'true' : 'false',
    'data-active': activeMatch ? 'true' : 'false',
    'data-selected': selected ? 'true' : 'false',
    'data-rid': node.id,
    role: 'treeitem',
    'aria-level': node.depth + 1,
    'aria-expanded': expandable ? (open ? 'true' : 'false') : undefined,
    tabIndex: selected ? 0 : -1,
    style: { paddingLeft: 10 + node.depth * 14 + 'px' },
    onFocus: () => { if (typeof onSelect === 'function') onSelect(node.id); },
    onClick: (event) => {
      const target = event && event.currentTarget;
      if (target && typeof target.focus === 'function') target.focus();
      if (expandable) { if (typeof onToggle === 'function') onToggle(node.id); }
      else if (typeof onSelect === 'function') onSelect(node.id);
    },
    }, guides, marker, label, h('span', { className: C + '-value', onClick: select }, body), actionButtons, h('span', { className: C + '-fill' }));
  });

  const CloseRow = React.memo(function JsonTreeClose({ node }) {
    const guides = node.depth > 0
    ? h('span', {
      className: C + '-guides',
      style: { left: '10px', width: node.depth * 14 + 'px' },
    })
    : null;
    const bracket = (node.closeOf.kind === 'array' ? ']' : '}') + (node.comma ? ',' : '');
    return h('div', {
    className: C + '-row',
    'data-depth': node.depth,
    'data-branch': 'false',
    'data-close': 'true',
    'data-rid': node.id,
    'aria-hidden': 'true',
    role: 'presentation',
    style: { paddingLeft: 10 + node.depth * 14 + 18 + 'px' },
    }, guides, h('span', { className: C + '-punct ' + C + '-brace' }, bracket));
  });

  function PluginManagerPanel(props) {
    const t = props.t;
    const [, setTick] = useState(0);
    const inputRef = useRef(null);
    useEffect(() => {
    ensurePluginsLoaded();
    const onChange = () => setTick((value) => value + 1);
    pluginState.listeners.add(onChange);
    return () => { pluginState.listeners.delete(onChange); };
    }, []);
    const onPick = (event) => {
    const input = event.currentTarget;
    const file = input && input.files && input.files[0];
    if (input) input.value = '';
    if (!file) return;
    const store = (code) => {
      if (typeof window !== 'undefined' && typeof window.confirm === 'function') {
      const message = t('pluginTrustConfirm').replace('{name}', file.name);
      if (!window.confirm(message)) return;
      }
      try { addPluginFromFile(file.name, code); } catch (error) {
      pluginState.errors['__file__'] = errorMessage(error);
      notifyPluginChange('errors');
      }
    };
    if (typeof file.text === 'function') {
      file.text().then(store).catch((error) => {
      pluginState.errors['__file__'] = errorMessage(error);
      notifyPluginChange('errors');
      });
    } else {
      const reader = new FileReader();
      reader.onload = () => store(String(reader.result || ''));
      reader.onerror = () => {
      pluginState.errors['__file__'] = errorMessage(reader.error || 'File read failed');
      notifyPluginChange('errors');
      };
      reader.readAsText(file);
    }
    };
    const errors = Object.assign({}, pluginState.errors, props.errors || {});
    const isZh = isChineseLocale();
    const rows = pluginState.records.map((record) => {
    const error = errors[record.id];
    const status = error || (record.enabled ? t('pluginActive') : t('pluginDisabled'));
    const semanticTitle = record.titleKey
      ? t(record.titleKey)
      : ((isZh ? record.title : (record.titleEn || record.title)) || record.name);
    const semanticDesc = record.descriptionKey
      ? t(record.descriptionKey)
      : (isZh
      ? (record.description || '')
      : (record.descriptionEn || record.description || ''));
    return h('div', {
      key: record.id,
      className: C + '-plugin-row',
      'data-enabled': record.enabled ? 'true' : 'false',
    },
    h('input', {
      type: 'checkbox',
      checked: record.enabled,
      title: t('pluginEnabled') + ': ' + record.name,
      'aria-label': t('pluginEnabled') + ': ' + record.name,
      onChange: (event) => setPluginEnabled(record.id, event.currentTarget.checked),
    }),
    h('span', { className: C + '-plugin-name', title: semanticTitle + ' (' + record.name + ')' }, semanticTitle),
    semanticDesc
      ? h('span', { className: C + '-plugin-desc', title: semanticDesc }, semanticDesc)
      : null,
    h('span', {
      className: C + '-plugin-status',
      'data-error': error ? 'true' : 'false',
      role: error ? 'alert' : 'status',
      'aria-live': 'polite',
      title: status,
    }, status),
    record.bundled
      ? h('span', { className: C + '-plugin-tag', title: t('pluginBundled') }, t('pluginBundled'))
      : h('button', {
      type: 'button',
      className: C + '-plugin-remove',
      title: t('pluginRemove') + ': ' + record.name,
      'aria-label': t('pluginRemove') + ': ' + record.name,
      onClick: () => removePlugin(record.id),
      }, '×'));
    });
    const fileError = errors['__file__'];
    const hostError = errors['__host__'] || errors['page'];
    const storageError = pluginState.storageError;
    return h('div', { className: C + '-pluginpanel', 'data-json-tree-plugins': 'true' },
    h('div', { className: C + '-plugin-head' },
      h('span', { className: C + '-plugin-title' }, t('plugins')),
      h('span', { className: C + '-plugin-hint', title: t('pluginsHint') }, t('pluginsHint')),
      h('button', {
      type: 'button',
      className: C + '-btn',
      onClick: () => {
        ensurePluginsLoaded();
        delete pluginState.errors['__file__'];
        if (inputRef.current) inputRef.current.click();
      },
      }, t('addPlugin')),
      h('button', {
      type: 'button',
      className: C + '-copy',
      title: t('close'),
      'aria-label': t('close'),
      onClick: () => { if (typeof props.onClose === 'function') props.onClose(); },
      }, '×')),
    h('input', {
      ref: inputRef,
      type: 'file',
      accept: '.js,text/javascript,application/javascript',
      style: { display: 'none' },
      onChange: onPick,
    }),
    rows.length > 0
      ? h('div', { className: C + '-plugin-list' }, rows)
      : h('div', { className: C + '-plugin-empty' }, t('pluginsEmpty')),
    fileError
      ? h('div', { className: C + '-plugin-status', 'data-error': 'true', role: 'alert' }, fileError)
      : null,
    hostError
      ? h('div', { className: C + '-plugin-status', 'data-error': 'true', role: 'alert' }, hostError)
      : null,
    storageError
      ? h('div', { className: C + '-plugin-status', 'data-error': 'true', role: 'alert' },
      t('pluginsStorageError') + ': ' + storageError)
      : null);
  }

  function resolvePluginValue(value, context, fallback) {
    if (typeof value === 'function') {
    try {
      const result = value(context);
      return result == null ? fallback : result;
    } catch (error) {
      const owner = context && context.core ? context.core.owner : 'page';
      reportPluginError(owner || 'page', error);
      return fallback;
    }
    }
    return value == null ? fallback : value;
  }

  function PluginItemHost(props) {
    const item = props.item;
    const context = props.context || {};
    const className = props.className || '';
    const core = item.core;
    const report = (error) => {
    if (typeof context.onError === 'function') {
      context.onError(item.owner || 'page', error);
    } else {
      reportPluginError(item.owner || 'page', error);
      if (typeof setTimeout === 'function') setTimeout(() => notifyPluginChange('errors'), 0);
    }
    };
    const clear = () => {
    if (typeof context.onClearError === 'function') context.onClearError(item.owner || 'page');
    else clearPluginError(item.owner);
    };
    if (typeof item.when === 'function') {
    let available = false;
    try {
      available = !!item.when(core, context.node);
    } catch (error) {
      report(error);
    }
    if (!available) return null;
    }
    if (typeof item.render === 'function') {
    try {
      return item.render(Object.assign({}, context, { core, item }));
    } catch (error) {
      report(error);
      return null;
    }
    }
    if (context.panel) return null;
    const label = item.label != null ? item.label : null;
    const title = item.title || (typeof label === 'string' ? label : '') || item.id || '';
    const children = [];
    const icon = item.icon == null ? null
      : (typeof item.icon === 'function' ? item.icon(context.node != null ? context.node : core) : item.icon);
    if (icon != null) children.push(icon);
    if (label != null) {
    children.push(context.rowAction ? label : h('span', { className: C + '-btn-label' }, label));
    }
    if (children.length === 0) children.push(item.id || '…');
    return h('button', {
    type: 'button',
    className,
    title,
    'aria-label': title || undefined,
    'data-label-only': icon == null && label != null && !context.rowAction ? 'true' : undefined,
    onClick: (event) => {
      if (context.rowAction && event && typeof event.stopPropagation === 'function') event.stopPropagation();
      if (typeof item.onClick !== 'function') return;
      try {
      if (context.rowAction) item.onClick(context.node, core, event);
      else item.onClick(core, event);
      clear();
      } catch (error) {
      report(error);
      }
    },
    }, children);
  }

  function renderPluginAction(item, className, context) {
    if (!item) return null;
    return h(PluginItemHost, { key: item.__reactKey || item.key || item.id || 'item', item, className, context });
  }

  function renderPluginPanel(item, context) {
    if (!item) return null;
    return h(PluginItemHost, {
    key: item.__reactKey || item.key || item.id || 'panel',
    item,
    className: '',
    context: Object.assign({}, context, { panel: true }),
    });
  }

  function toolbarGlyph(name) {
    if (name === 'tree') {
      return h('svg', { width: 12, height: 12, viewBox: '0 0 12 12', fill: 'none', 'aria-hidden': true },
        h('path', { d: 'M2 2v7.5h3M2 5.5h3M6.5 3.5H10M6.5 5.5H10M6.5 9.5H10', stroke: 'currentColor', strokeWidth: 1.25, strokeLinecap: 'round' }));
    }
    if (name === 'more') {
      return h('svg', { width: 14, height: 14, viewBox: '0 0 16 16', fill: 'currentColor', 'aria-hidden': true },
        h('circle', { cx: 3, cy: 8, r: 1.25 }), h('circle', { cx: 8, cy: 8, r: 1.25 }), h('circle', { cx: 13, cy: 8, r: 1.25 }));
    }
    if (name === 'paste') {
      return h('svg', { width: 12, height: 12, viewBox: '0 0 12 12', fill: 'none', 'aria-hidden': true },
        h('path', { d: 'M4 2H2.5v8h7V2H8M4.5 2V1h3v1h-3zM4 5.5h4M4 7.8h3', stroke: 'currentColor', strokeWidth: 1.15, strokeLinecap: 'round', strokeLinejoin: 'round' }));
    }
    return null;
  }

  function toolbarLayoutFor(width) {
    if (!(width > 0)) return 'wide';
    if (width < 600) return 'compact';
    if (width < 900) return 'medium';
    return 'wide';
  }

  function useToolbarLayout(ref) {
    const [layout, setLayout] = useState(() => toolbarLayoutFor(typeof window !== 'undefined' ? window.innerWidth : 1024));
    useLayoutEffect(() => {
      const measure = () => {
        const node = ref.current;
        const rectWidth = node && typeof node.getBoundingClientRect === 'function' ? node.getBoundingClientRect().width : 0;
        const width = rectWidth > 0 ? rectWidth : (typeof window !== 'undefined' ? window.innerWidth : 1024);
        const next = toolbarLayoutFor(width);
        setLayout((current) => (current === next ? current : next));
      };
      measure();
      const node = ref.current;
      let observer = null;
      if (node && typeof ResizeObserver === 'function') {
        observer = new ResizeObserver(measure);
        observer.observe(node);
      }
      if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
        window.addEventListener('resize', measure);
      }
      return () => {
        if (observer) observer.disconnect();
        if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
          window.removeEventListener('resize', measure);
        }
      };
    }, [ref]);
    return layout;
  }

  function MoreToolsMenu(props) {
    const [open, setOpen] = useState(false);
    const rootRef = useRef(null);
    useEffect(() => {
      if (!open) return undefined;
      const onPointer = (event) => {
        if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
      };
      const onKey = (event) => {
        if (event.key === 'Escape') setOpen(false);
      };
      document.addEventListener('mousedown', onPointer);
      document.addEventListener('keydown', onKey);
      return () => {
        document.removeEventListener('mousedown', onPointer);
        document.removeEventListener('keydown', onKey);
      };
    }, [open]);
    const entries = props.entries || [];
    const hasPlugins = typeof props.onPlugins === 'function';
    if (entries.length === 0 && !hasPlugins) return null;
    const title = props.t('moreTools');
    const rows = entries.map((entry, index) => {
      if (entry.kind === 'plugins') {
        return h('div', { key: 'host-plugins', className: C + '-more-entry' },
          h('button', {
            type: 'button',
            className: C + '-btn',
            title: props.t('plugins'),
            'aria-label': props.t('plugins'),
            'data-toolbar-plugins': 'true',
            'aria-expanded': props.pluginsOpen ? 'true' : 'false',
            'data-active': props.pluginsOpen ? 'true' : 'false',
            onClick: () => {
              setOpen(false);
              props.onPlugins();
            },
          }, h('span', { className: C + '-btn-label' }, props.t('plugins'))));
      }
      const item = entry.item;
      return h('div', {
        key: item.__reactKey || item.key || item.id || ('more-' + index),
        className: C + '-more-entry',
        'data-toolbar-entry': item.id || undefined,
        onClick: (event) => {
          const target = event && event.target;
          if (!target || typeof target.closest !== 'function') return;
          if (target.closest('.' + C + '-expandmenu,.' + C + '-exportmenu')) return;
          if (target.closest('button')) setOpen(false);
        },
      }, props.renderItem(item, C + '-btn', props.context));
    });
    if (hasPlugins) {
      rows.push(h('div', { key: 'host-plugins', className: C + '-more-entry' },
        h('button', {
          type: 'button',
          className: C + '-btn',
          title: props.t('plugins'),
          'aria-label': props.t('plugins'),
          'data-toolbar-plugins': 'true',
          'aria-expanded': props.pluginsOpen ? 'true' : 'false',
          'data-active': props.pluginsOpen ? 'true' : 'false',
          onClick: () => {
            setOpen(false);
            props.onPlugins();
          },
        }, h('span', { className: C + '-btn-label' }, props.t('plugins')))));
    }
    return h('div', { className: C + '-more', ref: rootRef },
      h('button', {
        type: 'button',
        className: C + '-btn ' + C + '-more-btn',
        title,
        'aria-label': title,
        'aria-haspopup': 'menu',
        'aria-expanded': open ? 'true' : 'false',
        'data-toolbar-more': 'true',
        'data-active': open ? 'true' : 'false',
        onClick: () => setOpen((value) => !value),
      }, toolbarGlyph('more')),
      open
        ? h('div', { className: C + '-more-menu', role: 'menu', 'aria-label': title, 'data-toolbar-more-menu': 'true' }, rows)
        : null);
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

  const PASTE_FORMATS = ['json', 'jsonc', 'json5', 'jsonl'];

  function pastePath(entry) {
    const format = entry && PASTE_FORMATS.includes(entry.format) ? entry.format : 'json';
    return 'pasted-' + entry.id + '.' + format;
  }

  function createPastedEntry(text, format) {
    if (typeof text !== 'string' || !text.trim()) return { ok: false, message: '' };
    const selected = PASTE_FORMATS.includes(format) ? format : 'json';
    const checked = selected === 'jsonl'
      ? parseJsonl(text, false)
      : parseDocument(text, selected === 'jsonc' || selected === 'json5');
    if (!checked || !checked.ok) {
      return { ok: false, message: checked && checked.message ? checked.message : '' };
    }
    return {
      ok: true,
      entry: {
        id: Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8),
        text,
        format: selected,
      },
    };
  }

  function renderPasteDialog(t, opts) {
    if (!opts || !opts.open) return null;
    return h('div', {
      className: C + '-pasteoverlay',
      'data-paste-modal': 'true',
      role: 'dialog',
      'aria-modal': 'true',
      onClick: (event) => {
        if (event && event.target === event.currentTarget) opts.onClose();
      },
    }, h('div', { className: C + '-pastebox' },
      h('div', { className: C + '-pastehead' },
        h('span', null, t('pasteTitle')),
        h('button', {
          type: 'button',
          className: C + '-btn',
          'data-paste-close': 'true',
          onClick: opts.onClose,
        }, t('pasteClose'))),
      h('textarea', {
        className: C + '-pastetext',
        'data-paste-input': 'true',
        value: opts.text,
        placeholder: t('pastePlaceholder'),
        spellCheck: false,
        autoFocus: true,
        onChange: (event) => opts.onText(event && event.target ? String(event.target.value || '') : ''),
        onKeyDown: (event) => {
          if (event && (event.ctrlKey || event.metaKey) && String(event.key || '').toLowerCase() === 'enter') {
            event.preventDefault();
            opts.onSubmit();
          }
        },
      }),
      h('label', { className: C + '-pasteformat' },
        h('span', null, t('pasteFormat')),
        h('select', {
          'data-paste-format': 'true',
          'aria-label': t('pasteFormat'),
          value: opts.format || 'json',
          onChange: (event) => opts.onFormat(event && event.target ? String(event.target.value || 'json') : 'json'),
        }, [
          h('option', { key: 'json', value: 'json' }, 'JSON'),
          h('option', { key: 'jsonc', value: 'jsonc' }, 'JSONC'),
          h('option', { key: 'json5', value: 'json5' }, 'JSON5'),
          h('option', { key: 'jsonl', value: 'jsonl' }, 'JSONL / NDJSON'),
        ])),
      opts.error
        ? h('div', { className: C + '-pasteerror', 'data-paste-error': 'true' }, opts.error)
        : null,
      h('div', { className: C + '-pasteactions' },
        h('button', {
          type: 'button',
          className: C + '-btn',
          'data-paste-clear': 'true',
          onClick: opts.onClear,
        }, t('pasteClear')),
        h('button', {
          type: 'button',
          className: C + '-btn',
          'data-paste-submit': 'true',
          onClick: opts.onSubmit,
        }, t('pasteView')))));
  }

  /* ------------------------------------------------------------------- body */

  function JsonTreeBodyCore(props) {
    const { scrollportRef } = props;
    useLocaleTick();
    const themeName = useResolvedTheme();
    const pluginHost = props.pluginHost;
    const pluginLiveRef = props.pluginLiveRef;
    const pluginUi = pluginHost ? pluginHost.ui : {
    toolbar: [], rowActions: [], footer: [], panels: [], results: [], viewModes: [], modes: [], keybindings: [], styles: [], treeTransforms: [],
    };
    const direct = props.text;
    const rawT = props.t;
    const t = useCallback((key) => resolveText(rawT, key), [rawT]);
    const hostReportError = useCallback((owner, error) => {
    if (pluginHost && typeof pluginHost.reportError === 'function') {
      pluginHost.reportError(owner || 'page', error);
    } else {
      reportPluginError(owner || 'page', error);
      if (typeof setTimeout === 'function') setTimeout(() => notifyPluginChange('errors'), 0);
    }
    }, [pluginHost]);
    const hostClearError = useCallback((owner) => {
    if (pluginHost && typeof pluginHost.clearError === 'function') pluginHost.clearError(owner || 'page');
    else clearPluginError(owner);
    }, [pluginHost]);

    const sourceText = useMemo(
    () => (typeof direct === 'string' ? direct : decodeContent(props.content)),
    [direct, props.content],
    );
    const text = sourceText;
    const size = props.content && props.content.kind === 'bytes'
    ? props.content.data.byteLength
    : (typeof props.size === 'number' ? props.size : null);
    const tolerant = /\.(jsonc|json5)$/i.test(typeof props.path === 'string' ? props.path : '');
    const isJsonl = /\.(jsonl|ndjson)$/i.test(typeof props.path === 'string' ? props.path : '');
    const parsed = useMemo(
    () => (text == null ? null : (isJsonl ? parseJsonl(text, tolerant) : parseDocument(text, tolerant))),
    [text, tolerant, isJsonl],
    );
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

    const storageKey = storagePrefix + (typeof props.path === 'string' && props.path
    ? props.path
    : 'untitled');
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
    const sourceMapRef = useRef({ text: null, map: null });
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

    useEffect(() => () => {
    if (pendingWrite.current) {
      writeStored(pendingWrite.current.key, pendingWrite.current.ids);
      pendingWrite.current = null;
    }
    }, []);

    useEffect(() => () => {
    if (scrollEl.current) {
      writeTreeState(storageKey, { scrollTop: scrollEl.current.scrollTop });
    }
    }, [storageKey]);

    const toggle = useCallback((id) => {
    setExpansion((previous) => toggleExpansion(
      previous,
      id,
      !!filterOpenRef.current,
      !!(effectiveOpenRef.current && effectiveOpenRef.current.has(id)),
    ));
    }, []);

    const expandAll = useCallback(() => {
    if (!tree) return;
    setExpansion((previous) => expandAllExpansion(previous, tree, !!filterOpenRef.current));
    }, [tree]);

    const collapseAll = useCallback(() => {
    if (!tree) return;
    setExpansion((previous) => collapseAllExpansion(previous, tree, !!filterOpenRef.current));
    }, [tree]);

    const expandToLevel = useCallback((level) => {
    if (!tree) return;
    setExpansion((previous) => expandToLevelExpansion(previous, tree, level, !!filterOpenRef.current));
    }, [tree]);

    const matches = pluginFilter ? pluginFilter.matches : null;
    const filterActiveId = pluginFilter ? pluginFilter.activeId : null;

    const filterOpen = useMemo(() => {
    if (!tree || !matches) return null;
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

    const effectiveOpen = useMemo(
    () => effectiveOpenSet(expansion, filterOpen),
    [expansion, filterOpen],
    );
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

    const centerRenderedRow = useCallback((id) => {
    const el = scrollEl.current;
    if (!el || typeof el.querySelector !== 'function') return false;
    const rowEl = el.querySelector('[data-rid="' + id + '"]');
    if (!rowEl || typeof rowEl.getBoundingClientRect !== 'function'
      || typeof el.getBoundingClientRect !== 'function') {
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
    }, [computeRange]);

    const scrollToRowId = useCallback((id) => {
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
    }, [computeRange]);

    const selectRow = useCallback((id, focus) => {
    if (id == null || id < 0) return;
    if (focus) focusSelectedRef.current = true;
    setSelected(id);
    scrollToRowId(id);
    }, [scrollToRowId]);

    const revealNode = useCallback((id, focus, openSelf) => {
    if (!tree || !tree.nodes[id]) return;
    setExpansion((previous) => revealExpansion(previous, tree, id, !!filterOpen, openSelf));
    const currentFilter = pluginFilterRef.current;
    if (currentFilter && currentFilter.matches && currentFilter.matches.has(id)
      && typeof currentFilter.onReveal === 'function') {
      try { currentFilter.onReveal(id); } catch (error) { reportHostError('filter reveal callback failed', error); }
    }
    if (focus) focusSelectedRef.current = true;
    setSelected(id);
    pendingRevealRef.current = id;
    scrollToRowId(id);
    }, [tree, filterOpen, scrollToRowId]);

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
      const measured = typeof nodeEl.getBoundingClientRect === 'function'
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

    const attachScroll = useCallback((el) => {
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
    }, [scrollportRef, measureRendered, computeRange]);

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

    useEffect(() => () => {
    if (frameRef.current && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(frameRef.current);
    }
    if (roRef.current) {
      roRef.current.disconnect();
      roRef.current = null;
    }
    }, []);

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
    if (!tree || !chosen || text == null || typeof props.onLocateSource !== 'function') return false;
    let cache = sourceMapRef.current;
    if (cache.text !== text || cache.jsonl !== isJsonl) {
      cache = { text, jsonl: isJsonl, map: buildSourceMap(text, { jsonl: isJsonl }) };
      sourceMapRef.current = cache;
    }
    const offset = cache.map.get(chosenPath);
    if (offset == null) return false;
    const at = locate(text, offset);
    try {
      props.onLocateSource(at.line, at.column, offset);
      return true;
    } catch (error) {
      reportHostError('locate-source callback failed', error);
      return false;
    }
    }, [tree, chosen, chosenPath, text, isJsonl, props.onLocateSource]);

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
      let normalized = path;
      if (normalized === '$') {
      const id = live.tree.rootId;
      live.revealNode(id, true, true);
      return true;
      }
      if (normalized.startsWith('$.')) normalized = normalized.slice(2);
      else if (normalized.startsWith('$[')) normalized = normalized.slice(1);
      const id = findNodeByPath(live.tree, normalized);
      if (id < 0) return false;
      live.revealNode(id, true, true);
      return true;
    },
    scrollToTop,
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
    canLocateSource: () => !!(tree && chosen && text != null && typeof props.onLocateSource === 'function'),
    locateSource: locateChosenSource,
    };
    if (pluginLiveRef) pluginLiveRef.current = liveObject;
    useEffect(() => () => {
    if (pluginLiveRef && pluginLiveRef.current && pluginLiveRef.current._token === bodyTokenRef.current) {
      pluginLiveRef.current = null;
    }
    }, [pluginLiveRef]);
    const activeViewEntry = activeViewId
    ? pluginUi.viewModes.find((entry) => entry.id === activeViewId && pluginViewModeAvailable(entry, hostReportError)) || null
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
    const pluginPanels = (hostSourceActive
      ? []
      : (viewActive
        ? pluginUi.panels.filter((item) => item && Array.isArray(item.views) && item.views.includes(activeViewId))
        : pluginUi.panels)
    ).map((item) => renderPluginPanel(item, itemContext));
    const resultDock = treeVisible
      && pluginHost && pluginHost.results && pluginUi.results && pluginUi.results.length > 0
      ? h(ResultDock, {
        controller: pluginHost.results,
        entries: pluginUi.results,
        context: itemContext,
        t,
        classNamePrefix: C,
      })
      : null;
    const crumbs = !treeVisible ? null : h('div', { className: C + '-crumbs' },
    h('div', { className: C + '-path', title: chosenPath },
      chain.length === 0
      ? h('span', null, t('pick'))
      : chain.map((node, index) => {
        const label = node.parentId < 0 ? '$' : (node.inArray ? '[' + node.key + ']' : String(node.key));
        return h(React.Fragment, { key: node.id },
        index > 0 ? h('span', { className: C + '-sep' }, '›') : null,
        h('button', {
          type: 'button',
          className: C + '-crumb',
          onClick: (event) => {
          if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
          revealNode(node.id, true);
          },
        }, label));
      })),
    pluginUi.footer.map((item) => renderPluginAction(item, C + '-copy', itemContext)),
    tree
      ? h('span', { className: C + '-stat' },
        tree.nodes.length + ' ' + t('nodes') + (size == null ? '' : ' · ' + (size / 1024).toFixed(1) + ' KB'))
      : null,
    h('span', { className: C + '-version', title: 'json-tree-kit-preview' }, 'v' + VERSION));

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
        return h('button', {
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
        }, toolbarGlyph('tree'), h('span', { className: C + '-btn-label' }, title));
      }
      const item = descriptor.entry;
      const context = descriptor.kind === 'mode' && typeof props.hostModeContextFor === 'function'
        ? props.hostModeContextFor(item)
        : Object.assign({}, itemContext, { core: item.core });
      const available = pluginViewModeAvailable(item, hostReportError);
      const active = descriptor.kind === 'mode'
        ? hostSourceActive && props.hostMode === item.id
        : !hostSourceActive && activeViewId === item.id;
      const baseTitle = typeof item.title === 'function'
        ? item.title(context)
        : (item.title || (typeof item.label === 'function' ? item.label(context) : item.label) || item.id);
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
      const label = typeof item.label === 'function' ? item.label(context) : (item.label || item.id);
      const icon = typeof item.icon === 'function' ? item.icon(context) : item.icon;
      return h('button', {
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
      }, icon != null ? icon : null, h('span', { className: C + '-btn-label' }, label));
    });
    const groupOf = (item) => {
      const group = item && item.group;
      return group === 'find' || group === 'more' || group === 'actions' || group === 'tree' || group === 'custom' ? group : 'custom';
    };
    const findItems = pluginUi.toolbar.filter((item) => groupOf(item) === 'find');
    const treeToolbarItems = pluginUi.toolbar.filter((item) => groupOf(item) === 'tree');
    const customToolbarItems = pluginUi.toolbar.filter((item) => groupOf(item) === 'custom');
    const actionToolbarItems = pluginUi.toolbar.filter((item) => groupOf(item) === 'actions');
    const moreToolbarItems = pluginUi.toolbar.filter((item) => groupOf(item) === 'more');
    const hasFilterBox = findItems.some((item) => item.id === 'search-box');
    const hasQueryBox = findItems.some((item) => item.id === 'query-box');
    const activeFindMode = findMode === 'query'
      ? (hasQueryBox ? 'query' : 'filter')
      : (hasFilterBox ? 'filter' : (hasQueryBox ? 'query' : 'filter'));
    const findbar = findItems.length
      ? h('div', { className: C + '-findbar', 'data-findbar': 'true' },
        hasFilterBox && hasQueryBox
          ? h('div', { className: C + '-findmodes', role: 'group' },
            h('button', {
              type: 'button',
              className: C + '-findmode',
              'data-find-mode': 'filter',
              'aria-pressed': activeFindMode === 'filter' ? 'true' : 'false',
              'data-active': activeFindMode === 'filter' ? 'true' : 'false',
              title: t('findFilter'),
              onClick: () => setFindModeState('filter'),
            }, t('findFilter')),
            h('button', {
              type: 'button',
              className: C + '-findmode',
              'data-find-mode': 'query',
              'aria-pressed': activeFindMode === 'query' ? 'true' : 'false',
              'data-active': activeFindMode === 'query' ? 'true' : 'false',
              title: t('findQuery'),
              onClick: () => setFindModeState('query'),
            }, t('findQuery')))
          : null,
        findItems.map((item) => h('div', {
          key: item.__reactKey || item.key || item.id,
          className: C + '-findslot',
          'data-find-slot': item.id,
          hidden: (item.id === 'search-box' && activeFindMode !== 'filter')
            || (item.id === 'query-box' && activeFindMode !== 'query'),
        }, renderPluginAction(item, C + '-btn', itemContext))))
      : null;
    const compactToolbar = toolbarLayout === 'compact';
    const mainTreeItems = compactToolbar ? treeToolbarItems.filter((item) => item.collapsible === false) : treeToolbarItems;
    const mainCustomItems = compactToolbar ? customToolbarItems.filter((item) => item.collapsible === false) : customToolbarItems;
    const moreEntries = [];
    if (compactToolbar) {
      treeToolbarItems.filter((item) => item.collapsible !== false).forEach((item) => moreEntries.push({ kind: 'plugin', item }));
      customToolbarItems.filter((item) => item.collapsible !== false).forEach((item) => moreEntries.push({ kind: 'plugin', item }));
    }
    moreToolbarItems.forEach((item) => moreEntries.push({ kind: 'plugin', item }));
    const showPasteButton = !props.hidePaste || typeof props.onRequestPaste === 'function';
    const actions = [];
    actionToolbarItems.forEach((item) => {
      actions.push(h(React.Fragment, { key: item.__reactKey || item.key || item.id },
        renderPluginAction(item, C + '-btn', itemContext)));
    });
    if (showPasteButton) {
      actions.push(h('button', {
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
      }, toolbarGlyph('paste'), h('span', { className: C + '-btn-label' }, t('pasteJson'))));
    }
    const viewSwitch = viewDescriptors.length > 1 || pluginUi.modes.length > 0
      ? h('div', { className: C + '-viewswitch', role: 'group' }, viewModeButtons)
      : null;
    const toolbar = h('div', {
      className: C + '-toolbar',
      ref: toolbarRef,
      'data-toolbar-layout': toolbarLayout,
      'data-toolbar': 'true',
    },
      viewSwitch,
      findbar,
      mainTreeItems.length
        ? h('div', { className: C + '-toolgroup', 'data-group': 'tree' },
          mainTreeItems.map((item) => renderPluginAction(item, C + '-btn', itemContext)))
        : null,
      mainCustomItems.length
        ? h('div', { className: C + '-toolgroup', 'data-group': 'custom' },
          mainCustomItems.map((item) => renderPluginAction(item, C + '-btn', itemContext)))
        : null,
      actions.length
        ? h('div', { className: C + '-toolgroup', 'data-group': 'actions' }, actions)
        : null,
      h(MoreToolsMenu, {
        entries: moreEntries,
        t,
        context: itemContext,
        renderItem: renderPluginAction,
        pluginsOpen,
        onPlugins: props.hidePluginUi ? null : () => setPluginsOpen((value) => !value),
      }));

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
      excerpt = h('pre', { className: C + '-state-code' }, shown + '\n' + ' '.repeat(Math.min(indent, shown.length)) + '^');
    }
    panel = h('div', { className: C + '-state' },
      h('div', { className: C + '-state-title' }, t('invalid')),
      h('div', { className: C + '-state-msg' }, parsed.message),
      parsed.at
      ? h('div', { className: C + '-state-at' },
        t('line') + ' ' + parsed.at.line + ' · ' + t('column') + ' ' + parsed.at.column)
      : null,
      excerpt,
      h('div', { className: C + '-state-hint' }, t('hint')));
    } else if (!tree) {
    panel = h('div', { className: C + '-empty' }, t('empty'));
    } else if (activeViewEntry) {
    try {
      panel = typeof activeViewEntry.render === 'function'
      ? activeViewEntry.render(viewContext)
      : null;
    } catch (error) {
      hostReportError(activeViewEntry.owner || 'page', error);
      panel = h('div', { className: C + '-empty' }, error && error.message ? String(error.message) : 'plugin error');
    }
    } else {
    const total = rows.length;
    const start = Math.max(0, Math.min(range.start, Math.max(0, total - 1)));
    const end = Math.max(start, Math.min(range.end, total));
    const shown = rows.slice(start, end);
    const children = shown.map((node) => (node.isClose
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
      comma: node.parentId >= 0 && tree.nodes[node.parentId]
        ? tree.nodes[node.parentId].childIds[tree.nodes[node.parentId].childIds.length - 1] !== node.id
        : false,
      })));
    panel = h('div', {
      className: C + '-scroll',
      ref: attachScroll,
      role: 'tree',
      'aria-label': t('title'),
      tabIndex: 0,
      onScroll: scheduleScroll,
    }, noMatch
      ? h('div', { className: C + '-empty' }, (pluginFilter && pluginFilter.emptyText) || t('noMatch'))
      : [
      start > 0
        ? h('div', { key: 'pad-top', className: C + '-pad', style: { height: offsets[start] + 'px' } })
        : null,
      children,
      end < total
        ? h('div', { key: 'pad-bottom', className: C + '-pad', style: { height: (offsets[total] - offsets[end]) + 'px' } })
        : null,
      ]);
    }

    const pluginPanel = !props.hidePluginUi && pluginsOpen
    ? h(PluginManagerPanel, { t, errors: pluginHost ? pluginHost.errors : null, onClose: () => setPluginsOpen(false) })
    : null;
    if (pasted) {
      return h('div', { className: C + '-pastedwrap', 'data-pasted-view': 'true' },
        h('div', { className: C + '-pastebar' },
          h('span', { className: C + '-pastehead', style: { flex: '1 1 auto', justifyContent: 'flex-start' } }, t('pasteTitle')),
          h('button', {
            type: 'button',
            className: C + '-btn',
            'data-paste-back': 'true',
            onClick: () => setPasted(null),
          }, t('pasteBack')),
          h('button', {
            type: 'button',
            className: C + '-btn',
            'data-paste-edit': 'true',
            onClick: () => {
              setPasteText(pasted.text);
              setPasteFormat(pasted.format || 'json');
              setPasted(null);
              setPasteOpen(true);
            },
          }, t('pasteEdit'))),
        h(JsonTreeBodyStandalone, {
          key: pasted.id,
          text: pasted.text,
          path: pastePath(pasted),
          t: rawT,
          hidePluginUi: props.hidePluginUi,
        }));
    }
    return h('div', {
    className: C,
    'data-json-tree': 'true',
    'data-theme': themeName,
    style: props.hidden ? { display: 'none' } : undefined,
    onKeyDown: (event) => {
      if (!event || event.defaultPrevented) return;
      const key = String(event.key || '').toLowerCase();
      for (const item of (viewActive || hostSourceActive
        ? pluginUi.keybindings.filter((entry) => entry && entry.id === 'search-focus')
        : pluginUi.keybindings)) {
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
    props.styleOwnedByParent ? null : h('style', null,
    pluginHost && pluginHost.styleText ? pluginHost.styleText : CSS),
    pluginPanel, toolbar, pasteModal, pluginPanels, panel, crumbs, resultDock);
  }

  function JsonTreeBodyStandalone(props) {
    const liveRef = useRef(null);
    const host = usePluginHost(liveRef);
    return h(JsonTreeBodyCore, Object.assign({}, props, {
    pluginHost: host,
    pluginLiveRef: liveRef,
    }));
  }

  function JsonTreeBody(props) {
    return props && props.pluginHost
    ? h(JsonTreeBodyCore, props)
    : h(JsonTreeBodyStandalone, props);
  }

  /* -------------------------------------------------------------- sidebar */

  const titleText = () => {
    return resolveText(null, 'title');
  };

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
    const hostReportError = useCallback((owner, error) => {
    if (pluginHost && typeof pluginHost.reportError === 'function') {
      pluginHost.reportError(owner || 'page', error);
    } else {
      reportPluginError(owner || 'page', error);
      if (typeof setTimeout === 'function') setTimeout(() => notifyPluginChange('errors'), 0);
    }
    }, [pluginHost]);
    const hostClearError = useCallback((owner) => {
    if (pluginHost && typeof pluginHost.clearError === 'function') pluginHost.clearError(owner || 'page');
    else clearPluginError(owner);
    }, [pluginHost]);
    const [mode, setModeState] = useState(() => MODE_STORE.get(modeKey) || 'tree');
    /* `line` is handed to the host editor once and then consumed (the host
       reports that through onLineConsumed), while the exact offset stays
       available for the source editor's own column refinement. */
    const [sourceTarget, setSourceTarget] = useState(null);
    const setMode = useCallback((next) => {
    if (next !== 'tree') {
      const entry = pluginUi.modes.find((item) => item.id === next);
      if (!entry || !pluginViewModeAvailable(entry, hostReportError)) return;
    }
    MODE_STORE.set(modeKey, next);
    setModeState(next);
    }, [modeKey, pluginUi.modes, hostReportError]);
    useEffect(() => {
    const stored = MODE_STORE.get(modeKey);
    setModeState(typeof stored === 'string' && stored ? stored : 'tree');
    setSourceTarget(null);
    setPasted(null);
    setPasteOpen(false);
    setPasteError('');
    setPasteFormat('json');
    }, [modeKey]);
    const activeModeEntry = mode !== 'tree'
    ? pluginUi.modes.find((entry) => entry.id === mode
      && pluginViewModeAvailable(entry, hostReportError)) || null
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
      setSaved((current) => (current.key === modeKey && current.text === incomingText ? current : { key: null, text: null, mtime: undefined }));
    }
    }, [incomingText, modeKey]);
    const hasSaved = saved.key === modeKey && typeof saved.text === 'string';
    const onSourceSaved = useCallback((text, mtimeMs) => {
    setSaved({ key: modeKey, text, mtime: mtimeMs });
    if (typeof props.onChange === 'function') {
      try { props.onChange(text); } catch (error) { reportHostError('onChange callback failed', error); }
    }
    }, [modeKey, props.onChange]);
    const effectiveText = hasSaved ? saved.text : incomingText;
    const effectiveMtime = hasSaved && saved.mtime !== undefined ? saved.mtime : props.mtimeMs;
    const sourceModeAvailable = pluginUi.modes.some((entry) => entry.id === 'source'
    && pluginViewModeAvailable(entry, hostReportError));
    const onLocateSource = useCallback((line, column, offset) => {
    setSourceTarget({
      line,
      column,
      offset: typeof offset === 'number' ? offset : undefined,
    });
    if (sourceModeAvailable) setMode('source');
    }, [setMode, sourceModeAvailable]);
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
    onLineConsumed: () => setSourceTarget((current) => (
      current && current.line !== undefined
        ? { line: undefined, column: undefined, offset: current.offset }
        : current
    )),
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
      const rendered = typeof activeModeEntry.render === 'function'
      ? activeModeEntry.render(modeContextFor(activeModeEntry))
      : null;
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
      ? h('div', { className: C + '-sidebar-pasted', 'data-sidebar-pasted': 'true' },
        h(JsonTreeBodyStandalone, {
          key: pasted.id,
          text: pasted.text,
          path: pastePath(pasted),
          t,
          hidePluginUi: true,
          hidePaste: true,
          styleOwnedByParent: true,
        }))
      : null;
    const pastedBar = pasted
      ? h('div', { className: C + '-modebar' },
        h('button', {
          key: 'pasted-back',
          type: 'button',
          className: C + '-modebtn',
          'data-sidebar-paste-back': 'true',
          'data-mode-action': 'true',
          title: t('pasteBackFile'),
          onClick: () => setPasted(null),
        }, '← ' + t('pasteBackFile')),
        h('button', {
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
        }, t('pasteEdit')))
      : null;
    return h('div', { className: C + '-root ' + C, 'data-json-tree-root': 'true', 'data-theme': themeName },
    h('style', null,
      pluginHost.styleText || CSS),
    pastedBar,
    sidebarPasteModal,
    treeView,
    pasted ? pastedView : null);
  }

  function JsonPasteTab() {
    useLocaleTick();
    const themeName = useResolvedTheme();
    const t = useCallback((key) => resolveText(null, key), []);
    const [pasted, setPasted] = useState(null);
    const [pasteOpen, setPasteOpen] = useState(false);
    const [pasteText, setPasteText] = useState('');
    const [pasteError, setPasteError] = useState('');
    const [pasteFormat, setPasteFormat] = useState('json');
    const submit = () => {
      const created = createPastedEntry(pasteText, pasteFormat);
      if (!created.ok) {
        setPasteError(t('pasteInvalid') + (created.message ? '：' + created.message : ''));
        return;
      }
      setPasteError('');
      setPasteOpen(false);
      setPasted(created.entry);
    };
    const modal = renderPasteDialog(t, {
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
      onSubmit: submit,
    });
    return h('div', { className: C + '-pastetab ' + C, 'data-paste-tab': 'true', 'data-theme': themeName },
      h('style', null, CSS),
      h('div', { className: C + '-modebar' },
        h('span', { className: C + '-modebtn', 'data-paste-tab-title': 'true' }, t('pasteTabTitle')),
        h('span', { className: C + '-modebar-spacer' }),
        pasted
          ? h('button', {
            type: 'button',
            className: C + '-modebtn',
            'data-paste-tab-edit': 'true',
            'data-mode-action': 'true',
            onClick: () => {
              setPasteText(pasted.text);
              setPasteFormat(pasted.format || 'json');
              setPasted(null);
              setPasteError('');
              setPasteOpen(true);
            },
          }, t('pasteEdit'))
          : null,
        pasted
          ? h('button', {
            type: 'button',
            className: C + '-modebtn',
            'data-paste-tab-clear': 'true',
            'data-mode-action': 'true',
            onClick: () => setPasted(null),
          }, t('pasteNew'))
          : null,
        h('button', {
          type: 'button',
          className: C + '-modebtn',
          'data-paste-tab-open': 'true',
          'data-mode-action': 'true',
          onClick: () => {
            setPasteFormat('json');
            setPasteError('');
            setPasteOpen(true);
          },
        }, t('pasteJson'))),
      modal,
      pasted
        ? h('div', { className: C + '-sidebar-pasted', 'data-pasted-view': 'true' },
          h(JsonTreeBodyStandalone, {
            key: pasted.id,
            text: pasted.text,
            path: pastePath(pasted),
            t,
            hidePaste: true,
            styleOwnedByParent: true,
          }))
        : h('div', { className: C + '-pastetab-empty', 'data-paste-tab-empty': 'true' },
          h('div', null, t('pasteTabEmpty')),
          h('button', {
            type: 'button',
            className: C + '-btn',
            'data-paste-tab-start': 'true',
            onClick: () => {
              setPasteFormat('json');
              setPasteError('');
              setPasteOpen(true);
            },
          }, t('pasteJson'))));
  }

  /* -------------------------------------------------------------- controller */

  function setTheme(next) {
    const normalized = normalizeTheme(next);
    if (theme === normalized) return;
    theme = normalized;
    notifyTheme();
  }

  function dispose() {
    if (themeMedia) {
      if (typeof themeMedia.removeEventListener === 'function') themeMedia.removeEventListener('change', onThemeMediaChange);
      else if (typeof themeMedia.removeListener === 'function') themeMedia.removeListener(onThemeMediaChange);
    }
    themeListeners.clear();
  }

  function mount(target, props = {}) {
    if (!target) throw new Error('JsonTreeKit.mount(target, props): target element is required');
    const el = typeof target === 'string' && typeof document !== 'undefined'
      ? document.querySelector(target)
      : target;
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
        try { root.unmount(); } catch (error) { reportHostError('unmount failed', error); }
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
