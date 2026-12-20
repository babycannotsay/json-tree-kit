/* table-view — built-in JSON viewer feature, shipped as a bundled local plugin. */
import {
  buildTableModel,
  filterTableRows,
  isContainer,
  isObjectArray,
  moveColumn,
  moveColumnWithinGroup,
  nodePath,
  normalizeTableLayout,
  reconcileColumnOrder,
  serializeTableRows,
  sortTableRows,
  toggleColumnPinned,
} from '../src/models/table-model.js';
import { registerViewData } from '../src/client/view-bridge.js';

export default {
    id: 'table-view',
    title: { zh: '表格视图', en: 'Table view' },
    description: { zh: '把 JSON 对象或数组按表格展示，支持对象扩列、表头漏斗列筛选、CSV/TSV 导出、可选的列布局记忆、嵌套子表格、固定列、拖拽调整列顺序、单元格详情、定位与复制；数组对象节点旁也有表格图标可直接打开', en: 'Show JSON objects or arrays as a table with object column expansion, funnel-button column filters in the header, CSV/TSV export, optional remembered column layout, nested subtables, pinned columns, drag-reordering, cell details, locate and copy; object-array nodes also show a table icon to open it directly' },
    activate(core) {
      const h = core.h;
      const C = core.prefix;
      const { useState, useEffect, useMemo, useRef, useLayoutEffect } = core.React;

    /* isObjectArray walks every child of an array node. The row action asks
       for it on every visible row and the toolbar availability check asks on
       every render, so memoize per tree+node; a new tree (file change, tree
       transform) gets a fresh cache automatically. */
    const objectArrayCache = new WeakMap();
    function cachedIsObjectArray(tree, node) {
      if (!tree || !node || node.kind !== 'array') return false;
      let byNode = objectArrayCache.get(tree);
      if (!byNode) {
        byNode = new WeakMap();
        objectArrayCache.set(tree, byNode);
      }
      if (byNode.has(node)) return byNode.get(node);
      const value = isObjectArray(tree, node);
      byNode.set(node, value);
      return value;
    }

    function primitiveText(node) {
      if (node.kind === 'string') return JSON.stringify(node.value);
      if (node.kind === 'null') return 'null';
      return String(node.value);
    }

    /* ----------------------------------------------------------------- glyphs */

    function tableCellText(node) {
      if (!node) return '';
      if (isContainer(node)) {
        try {
          const compact = JSON.stringify(node.value);
          return compact == null ? String(node.value) : compact;
        } catch (error) {
          return '';
        }
      }
      return primitiveText(node);
    }

    function tableCellTitle(node) {
      if (!node) return '';
      if (isContainer(node)) {
        try {
          const pretty = JSON.stringify(node.value, null, 2);
          return pretty == null ? String(node.value) : pretty;
        } catch (error) {
          return '';
        }
      }
      return node.kind === 'string' ? node.value : primitiveText(node);
    }

    function shortPrimitive(value) {
      if (value === null) return 'null';
      if (Array.isArray(value)) return '[… ' + value.length + ']';
      if (typeof value === 'object') return '{… ' + Object.keys(value).length + '}';
      if (typeof value === 'string') {
        return JSON.stringify(value.length > 16 ? value.slice(0, 16) + '…' : value);
      }
      return String(value);
    }

    function containerPreview(value, kind) {
      const parts = [];
      if (kind === 'array') {
        for (let i = 0; i < value.length && parts.length < 4; i++) parts.push(shortPrimitive(value[i]));
        if (value.length > 4) parts.push('…');
      } else {
        const keys = Object.keys(value);
        for (let i = 0; i < keys.length && parts.length < 3; i++) {
          parts.push(keys[i] + ': ' + shortPrimitive(value[keys[i]]));
        }
        if (keys.length > 3) parts.push('…');
      }
      return parts.join(', ');
    }

    function tableGlyph() {
      return h('svg', { width: 12, height: 12, viewBox: '0 0 12 12', fill: 'none', 'aria-hidden': true },
        h('rect', { x: 1.5, y: 2, width: 9, height: 8, rx: 1, stroke: 'currentColor', strokeWidth: 1.2 }),
        h('path', { d: 'M1.5 4.7h9M4.6 4.7v5.3', stroke: 'currentColor', strokeWidth: 1.2 }));
    }

    function tablePinGlyph() {
      return h('svg', { width: 10, height: 10, viewBox: '0 0 10 10', fill: 'none', 'aria-hidden': true },
        h('path', {
          d: 'M3 1.5h4M4 1.5v3L2.8 6.5h4.4L6 4.5v-3M5 6.5v2',
          stroke: 'currentColor',
          strokeWidth: 1.1,
          strokeLinecap: 'round',
        }));
    }

    function tableFilterGlyph() {
      return h('svg', { width: 11, height: 11, viewBox: '0 0 12 12', fill: 'none', 'aria-hidden': true },
        h('path', {
          d: 'M1.5 2h9L7 6.1v3.1L5 10V6.1L1.5 2z',
          stroke: 'currentColor',
          strokeWidth: 1.15,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }));
    }

    function tableHeadButton(column, sort, pinned, state, t, handlers) {
      const id = column.id;
      const active = sort.key === id;
      const arrow = active ? (sort.dir === 1 ? '▲' : '▼') : '';
      const filterValue = state.filterValue || '';
      const filterActive = !!state.filterActive;
      const filterOpen = !!state.filterOpen;
      const classes = [C + '-th'];
      if (pinned) classes.push(C + '-th-pin');
      if (state.pinEdge) classes.push(C + '-pin-edge');
      if (state.dragging) classes.push(C + '-th-dragging');
      if (state.drop) classes.push(C + '-th-drop-' + state.drop);
      if (state.resizing) classes.push(C + '-th-resizing');
      return h('th', {
        key: id,
        ref: (el) => handlers.setRef(id, el),
        className: classes.join(' '),
        scope: 'col',
        'data-col-id': id,
        'aria-sort': active ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none',
        style: (state.offset == null && state.width == null) ? undefined : Object.assign(
          {},
          state.offset == null ? null : { left: state.offset + 'px' },
          state.width == null ? null : { width: state.width + 'px', minWidth: state.width + 'px', maxWidth: state.width + 'px' },
        ),
      }, h('div', { className: C + '-th-inner' },
        h('button', {
          type: 'button',
          className: C + '-th-btn',
          title: column.label,
          onClick: () => handlers.toggleSort(id),
        }, h('span', { className: C + '-th-label' }, column.label),
        arrow ? h('span', { className: C + '-sort' }, arrow) : null),
        h('div', {
          className: C + '-th-tools' + (filterActive ? ' ' + C + '-th-tools-active' : ''),
        },
          h('button', {
            type: 'button',
            className: C + '-th-filter-btn',
            'data-col-filter-toggle': id,
            'data-active': filterActive ? 'true' : 'false',
            'aria-label': t('tableFilterColumn') + ': ' + column.label,
            'aria-haspopup': 'dialog',
            'aria-expanded': filterOpen ? 'true' : 'false',
            title: filterActive
              ? t('tableFilterColumn') + ': ' + column.label + ' — ' + filterValue.trim()
              : t('tableFilterColumn') + ': ' + column.label,
            onClick: (event) => {
              if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
              handlers.toggleFilter(id);
            },
          }, tableFilterGlyph()),
          h('button', {
            type: 'button',
            className: C + '-th-pin-btn',
            title: pinned ? t('tableUnpin') : t('tablePin'),
            'aria-label': pinned ? t('tableUnpin') : t('tablePin'),
            'aria-pressed': pinned ? 'true' : 'false',
            onClick: (event) => {
              if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
              handlers.togglePin(id);
            },
          }, tablePinGlyph()),
          h('button', {
            type: 'button',
            className: C + '-th-grip',
            title: t('tableMoveColumn'),
            'aria-label': t('tableMoveColumn') + ': ' + column.label,
            draggable: false,
            onPointerDown: (event) => handlers.dragStart(event, id),
            onKeyDown: (event) => handlers.moveKey(event, id),
          }, '⋮⋮')),
        h('span', {
          role: 'separator',
          className: C + '-th-resize',
          'data-col-resize': id,
          'aria-orientation': 'vertical',
          'aria-label': t('tableResizeColumn') + ': ' + column.label,
          title: t('tableResizeColumn'),
          tabIndex: 0,
          onPointerDown: (event) => handlers.resizeStart(event, id),
          onDoubleClick: (event) => {
            if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
            handlers.resizeReset(id);
          },
          onKeyDown: (event) => handlers.resizeKey(event, id),
        })),
        filterOpen ? h('div', {
          className: C + '-filter-pop' + (state.filterEnd ? ' ' + C + '-filter-pop-end' : ''),
          role: 'dialog',
          'aria-label': t('tableFilterColumn') + ': ' + column.label,
          'data-col-filter-popover': id,
          onKeyDown: (event) => {
            if (!event || event.key !== 'Escape') return;
            if (typeof event.stopPropagation === 'function') event.stopPropagation();
            handlers.closeFilter();
          },
        }, [
          h('input', {
            key: 'input',
            ref: handlers.filterInputRef,
            type: 'text',
            className: C + '-filter-pop-input',
            value: filterValue,
            placeholder: t('tableFilterColumn'),
            'aria-label': t('tableFilterColumn') + ': ' + column.label,
            title: t('tableFilterColumn') + ': ' + column.label,
            'data-col-filter': id,
            'data-col-filter-label': column.label,
            spellCheck: false,
            autoComplete: 'off',
            onChange: (event) => handlers.setFilter(
              id,
              event && event.target ? String(event.target.value) : '',
            ),
            onKeyDown: (event) => {
              if (!event || event.key !== 'Enter') return;
              if (typeof event.preventDefault === 'function') event.preventDefault();
              handlers.closeFilter();
            },
          }),
          filterValue ? h('button', {
            key: 'clear',
            type: 'button',
            className: C + '-filter-pop-clear',
            'data-col-filter-clear': 'true',
            title: t('tableClearFilter'),
            'aria-label': t('tableClearFilter'),
            onMouseDown: (event) => {
              if (event && typeof event.preventDefault === 'function') event.preventDefault();
            },
            onClick: (event) => {
              if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
              handlers.clearFilter(id);
            },
          }, '×') : null,
        ]) : null);
    }

    function highlightJson(pretty) {
      const out = [];
      const re = /("(?:\\.|[^"\\])*")(\s*:)?|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|\b(true|false)\b|\b(null)\b|([{}\[\],:])/g;
      let last = 0;
      let match;
      let index = 0;
      let bracketDepth = 0;
      while ((match = re.exec(pretty))) {
        if (match.index > last) out.push(pretty.slice(last, match.index));
        if (match[1] != null) {
          if (match[2]) {
            out.push(h('span', { key: index++, className: C + '-key' }, match[1]));
            out.push(h('span', { key: index++, className: C + '-punct' }, match[2]));
          } else {
            out.push(h('span', { key: index++, className: C + '-prim', 'data-kind': 'string' }, match[1]));
          }
        } else if (match[3] != null) {
          out.push(h('span', { key: index++, className: C + '-prim', 'data-kind': 'number' }, match[3]));
        } else if (match[4] != null) {
          out.push(h('span', { key: index++, className: C + '-prim', 'data-kind': 'boolean' }, match[4]));
        } else if (match[5] != null) {
          out.push(h('span', { key: index++, className: C + '-prim', 'data-kind': 'null' }, match[5]));
        } else {
          const token = match[6];
          let depth;
          if (token === '{' || token === '[') {
            depth = bracketDepth;
            bracketDepth += 1;
          } else if (token === '}' || token === ']') {
            bracketDepth = Math.max(0, bracketDepth - 1);
            depth = bracketDepth;
          }
          const props = { key: index++, className: C + '-punct' };
          if (depth !== undefined) props['data-bracket-depth'] = depth;
          out.push(h('span', props, token));
        }
        last = re.lastIndex;
      }
      if (last < pretty.length) out.push(pretty.slice(last));
      return out;
    }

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
        if (!parsed || parsed.version !== 1 || !parsed.tables
          || typeof parsed.tables !== 'object' || Array.isArray(parsed.tables)) {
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

    function tryTableDownload(fileName, text, mime) {
      try {
        if (typeof document === 'undefined' || typeof Blob === 'undefined'
          || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') return false;
        const url = URL.createObjectURL(new Blob([text], { type: mime + ';charset=utf-8' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        link.remove();
        if (typeof URL.revokeObjectURL === 'function') setTimeout(() => URL.revokeObjectURL(url), 1000);
        return true;
      } catch (error) {
        return false;
      }
    }

    function tableFileBase() {
      let source = typeof core.getStorageKey === 'function' ? String(core.getStorageKey() || '') : '';
      if (typeof core.storagePrefix === 'string' && core.storagePrefix
        && source.indexOf(core.storagePrefix) === 0) {
        source = source.slice(core.storagePrefix.length);
      }
      const clean = source.split(/[\\/]/).pop() || '';
      const base = clean.replace(/\.(json|jsonc|json5|jsonl|ndjson)$/i, '');
      return base || 'document';
    }

    function TableView(props) {
      const { tree, node, t, onBack, onReveal, onOpenChild, nested, filterMatches, active } = props;
      const info = useMemo(() => buildTableModel(tree, node), [tree, node]);
      const columnIds = useMemo(() => info.columns.map((column) => column.id), [info]);
      const columnById = useMemo(() => {
        const map = new Map();
        for (let i = 0; i < info.columns.length; i++) map.set(info.columns[i].id, info.columns[i]);
        return map;
      }, [info]);
      const [layoutId] = useState(() => tableLayoutId(tree, node));
      const [initialLayout] = useState(() => loadTableLayout(layoutId, info.columns));
      const [sort, setSort] = useState({ key: null, dir: 1 });
      const [limit, setLimit] = useState(200);
      const [columnFilters, setColumnFilters] = useState(() => ({}));
      const [filterOpenId, setFilterOpenId] = useState(null);
      const [exportFormat, setExportFormat] = useState('csv');
      const [exportStatus, setExportStatus] = useState(null);
      const [persistLayout, setPersistLayout] = useState(() => !!initialLayout);
      const [layoutError, setLayoutError] = useState(false);
      const [copiedRow, setCopiedRow] = useState(-1);
      const [detail, setDetail] = useState(null);
      const [copiedDetail, setCopiedDetail] = useState(false);
      const [order, setOrder] = useState(() => (initialLayout ? initialLayout.order : columnIds));
      const [pinned, setPinned] = useState(() => new Set(initialLayout ? initialLayout.pinned : []));
      const [dragId, setDragId] = useState(null);
      const [dropHint, setDropHint] = useState(null);
      const [widths, setWidths] = useState(() => ({ index: 44, columns: {} }));
      const [customWidths, setCustomWidths] = useState(() => (
        initialLayout ? Object.assign({}, initialLayout.widths) : {}
      ));
      const [resizingId, setResizingId] = useState(null);
      const headRefs = useRef(new Map());
      const filterInputRef = useRef(null);
      const dragRef = useRef(null);
      const resizeRef = useRef(null);
      const tableWrapRef = useRef(null);
      const orderRef = useRef(columnIds);
      const pinnedRef = useRef(pinned);
      const lastNodeIdRef = useRef(node.id);
      const effectiveOrder = useMemo(
        () => reconcileColumnOrder(info.columns, order),
        [info, order],
      );
      const displayColumns = useMemo(() => {
        const out = [];
        for (let i = 0; i < effectiveOrder.length; i++) {
          const column = columnById.get(effectiveOrder[i]);
          if (column) out.push(column);
        }
        return out;
      }, [effectiveOrder, columnById]);
      orderRef.current = effectiveOrder;
      pinnedRef.current = pinned;

      const closeFilterPopover = (restoreFocus) => {
        const closingId = filterOpenId;
        setFilterOpenId(null);
        if (!restoreFocus || !closingId) return;
        const th = headRefs.current.get(closingId);
        const trigger = th && th.querySelector('[data-col-filter-toggle]');
        if (trigger && typeof trigger.focus === 'function') trigger.focus();
      };
      const toggleFilterPopover = (id) => {
        setFilterOpenId((previous) => (previous === id ? null : id));
      };

      useEffect(() => {
        if (lastNodeIdRef.current === node.id) return;
        lastNodeIdRef.current = node.id;
        setSort({ key: null, dir: 1 });
        setLimit(200);
        setColumnFilters({});
        setFilterOpenId(null);
        setExportStatus(null);
        setPersistLayout(false);
        setLayoutError(false);
        setCopiedRow(-1);
        setDetail(null);
        setOrder(columnIds);
        setPinned(new Set());
        setDragId(null);
        setDropHint(null);
        setCustomWidths({});
        setResizingId(null);
        dragRef.current = null;
        resizeRef.current = null;
      }, [node.id, columnIds]);

      useEffect(() => {
        setOrder((previous) => {
          const next = reconcileColumnOrder(info.columns, previous);
          if (next.length === previous.length && next.every((id, index) => id === previous[index])) return previous;
          return next;
        });
        setPinned((previous) => {
          const next = new Set();
          for (const id of previous) {
            if (columnById.has(id)) next.add(id);
          }
          return next.size === previous.size ? previous : next;
        });
        setColumnFilters((previous) => {
          let changed = false;
          const next = {};
          for (const id of Object.keys(previous)) {
            if (columnById.has(id)) next[id] = previous[id];
            else changed = true;
          }
          return changed ? next : previous;
        });
        setFilterOpenId((previous) => (previous && !columnById.has(previous) ? null : previous));
      }, [info, columnById]);

      useEffect(() => {
        if (!filterOpenId) return undefined;
        const doc = (tableWrapRef.current && tableWrapRef.current.ownerDocument)
          || (typeof document !== 'undefined' ? document : null);
        if (!doc || typeof doc.addEventListener !== 'function') return undefined;
        const wrap = tableWrapRef.current;
        const onOutside = (event) => {
          const target = event && event.target;
          if (wrap && target && typeof target.closest === 'function') {
            const popover = target.closest('[data-col-filter-popover]');
            if (popover && wrap.contains(popover)) return;
            const toggle = target.closest('[data-col-filter-toggle]');
            if (toggle && wrap.contains(toggle)) return;
          }
          setFilterOpenId(null);
        };
        const onKeyDown = (event) => {
          if (event && event.key === 'Escape') setFilterOpenId(null);
        };
        doc.addEventListener('mousedown', onOutside);
        doc.addEventListener('click', onOutside);
        doc.addEventListener('keydown', onKeyDown);
        return () => {
          doc.removeEventListener('mousedown', onOutside);
          doc.removeEventListener('click', onOutside);
          doc.removeEventListener('keydown', onKeyDown);
        };
      }, [filterOpenId]);
      useEffect(() => {
        if (!filterOpenId) return;
        const input = filterInputRef.current;
        if (input && typeof input.focus === 'function') input.focus();
      }, [filterOpenId]);

      useEffect(() => {
        if (!detail) return undefined;
        const onKey = (event) => {
          if (event && event.key === 'Escape') setDetail(null);
        };
        if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
          window.addEventListener('keydown', onKey);
          return () => window.removeEventListener('keydown', onKey);
        }
        return undefined;
      }, [detail]);
      useEffect(() => {
        if (copiedRow < 0) return undefined;
        const timer = setTimeout(() => setCopiedRow(-1), 1200);
        return () => clearTimeout(timer);
      }, [copiedRow]);
      useEffect(() => {
        if (!copiedDetail) return undefined;
        const timer = setTimeout(() => setCopiedDetail(false), 1400);
        return () => clearTimeout(timer);
      }, [copiedDetail]);

      const toggleSort = (key) => {
        setExportStatus(null);
        setSort((previous) => {
          if (previous.key !== key) return { key, dir: 1 };
          if (previous.dir === 1) return { key, dir: -1 };
          return { key: null, dir: 1 };
        });
      };
      const togglePin = (id) => {
        const next = toggleColumnPinned(effectiveOrder, pinned, id);
        setOrder(next.order);
        setPinned(next.pinned);
      };
      const resizeColumnStart = (event, id) => {
        if (event && event.button != null && event.button !== 0) return;
        if (event && typeof event.preventDefault === 'function') event.preventDefault();
        if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
        let startWidth = id === '#' ? widths.index : widths.columns[id];
        if ((!startWidth || customWidths[id] == null) && typeof headRefs.current.get === 'function') {
          const el = headRefs.current.get(id);
          if (el && typeof el.getBoundingClientRect === 'function') {
            const rect = el.getBoundingClientRect();
            if (rect && rect.width > 0) startWidth = rect.width;
          }
        }
        if (!startWidth) startWidth = 120;
        resizeRef.current = {
          id,
          startX: event && Number.isFinite(Number(event.clientX)) ? Number(event.clientX) : 0,
          startWidth,
        };
        dragRef.current = null;
        setDragId(null);
        setDropHint(null);
        setResizingId(id);
      };
      const resizeColumnReset = (id) => {
        setCustomWidths((previous) => {
          if (!(id in previous)) return previous;
          const next = Object.assign({}, previous);
          delete next[id];
          return next;
        });
      };
      const resizeColumnByKey = (event, id) => {
        if (!event || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
        if (typeof event.preventDefault === 'function') event.preventDefault();
        if (typeof event.stopPropagation === 'function') event.stopPropagation();
        const step = event.key === 'ArrowLeft' ? -16 : 16;
        const fallback = id === '#' ? (widths.index || 44) : 120;
        const current = (customWidths[id] != null ? customWidths[id] : (id === '#' ? widths.index : widths.columns[id])) || fallback;
        const width = Math.max(56, Math.min(900, Math.round(current + step)));
        setCustomWidths((previous) => Object.assign({}, previous, { [id]: width }));
        setWidths((previous) => ({
          index: previous.index,
          columns: Object.assign({}, previous.columns, { [id]: width }),
        }));
      };
      const startColumnDrag = (event, id) => {
        if (event && event.button != null && event.button !== 0) return;
        if (event && typeof event.preventDefault === 'function') event.preventDefault();
        if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
        dragRef.current = { id, targetId: null, before: true };
        setDragId(id);
        setDropHint(null);
      };
      const moveColumnByKey = (event, id) => {
        if (!event || !event.altKey || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
        if (typeof event.preventDefault === 'function') event.preventDefault();
        if (typeof event.stopPropagation === 'function') event.stopPropagation();
        const step = event.key === 'ArrowLeft' ? -1 : 1;
        setOrder((previous) => moveColumnWithinGroup(reconcileColumnOrder(info.columns, previous), pinned, id, step));
      };
      const setHeadRef = (id, el) => {
        if (el) headRefs.current.set(id, el);
        else headRefs.current.delete(id);
      };
      const filteredRowIds = useMemo(() => {
        if (!(filterMatches instanceof Set)) return null;
        if (filterMatches.has(node.id)) return null;
        const allowed = new Set();
        for (const id of filterMatches) {
          let current = tree.nodes[id];
          let guard = 0;
          while (current && current.parentId !== node.id && guard < 10000) {
            const parent = current.parentId >= 0 ? tree.nodes[current.parentId] : null;
            if (!parent) {
              current = null;
              break;
            }
            current = parent;
            guard++;
          }
          if (current && current.parentId === node.id) allowed.add(current.id);
        }
        return allowed;
      }, [filterMatches, tree, node.id]);
      const rowSource = useMemo(
        () => (filteredRowIds ? info.rows.filter((row) => filteredRowIds.has(row.id)) : info.rows),
        [filteredRowIds, info],
      );
      const columnFilteredRows = useMemo(
        () => filterTableRows(rowSource, columnFilters),
        [rowSource, columnFilters],
      );
      const sortedRows = useMemo(
        () => sortTableRows(columnFilteredRows, sort.key, sort.dir),
        [columnFilteredRows, sort],
      );
      const visible = sortedRows.slice(0, limit);
      const hasColumnFilters = useMemo(
        () => Object.keys(columnFilters).some((id) => (
          typeof columnFilters[id] === 'string' && columnFilters[id].trim().length > 0
        )),
        [columnFilters],
      );

      const setColumnFilter = (id, value) => {
        setExportStatus(null);
        setColumnFilters((previous) => {
          if (!value) {
            if (!Object.prototype.hasOwnProperty.call(previous, id)) return previous;
            const next = Object.assign({}, previous);
            delete next[id];
            return next;
          }
          if (previous[id] === value) return previous;
          return Object.assign({}, previous, { [id]: value });
        });
      };
      const clearColumnFilters = () => {
        setColumnFilters({});
        setFilterOpenId(null);
        setExportStatus(null);
      };
      const toggleLayoutPersistence = (event) => {
        const next = !!(event && event.target && event.target.checked);
        if (next) {
          const saved = saveTableLayout(layoutId, {
            order: effectiveOrder,
            pinned: Array.from(pinned),
            widths: customWidths,
          }, info.columns);
          if (!saved) {
            setLayoutError(true);
            return;
          }
          setLayoutError(false);
          setPersistLayout(true);
          return;
        }
        removeTableLayout(layoutId);
        setLayoutError(false);
        setPersistLayout(false);
      };
      const exportTable = (mode) => {
        let text;
        try {
          text = serializeTableRows(sortedRows, displayColumns, exportFormat);
        } catch (serializeError) {
          setExportStatus({ ok: false, key: 'tableExportFailed' });
          return;
        }
        if (mode === 'copy') {
          const ok = core.copy(text);
          setExportStatus({ ok, key: ok ? 'copied' : 'tableExportFailed' });
          return;
        }
        const extension = exportFormat === 'tsv' ? 'tsv' : 'csv';
        const mime = extension === 'tsv' ? 'text/tab-separated-values' : 'text/csv';
        const downloaded = tryTableDownload(tableFileBase() + '.' + extension, text, mime);
        if (downloaded) {
          setExportStatus({ ok: true, key: 'tableExportDownloaded' });
          return;
        }
        const copied = core.copy(text);
        setExportStatus({ ok: copied, key: copied ? 'tableExportFallback' : 'tableExportFailed' });
      };

      useEffect(() => {
        if (!active) return undefined;
        return registerViewData(tree, 'table', () => ({
          nodeId: node.id,
          path: nodePath(tree, node),
          columns: displayColumns.map((column) => ({ id: column.id, label: column.label })),
          rows: sortedRows.map((row) => row.value),
          tableRows: sortedRows,
          sort: sort.key ? { key: sort.key, dir: sort.dir } : null,
          filtered: !!filteredRowIds || hasColumnFilters,
          columnFiltered: hasColumnFilters,
        }));
      }, [tree, node, active, sortedRows, displayColumns, sort, filteredRowIds, hasColumnFilters]);

      useEffect(() => {
        if (!persistLayout || resizingId || dragId) return;
        const saved = saveTableLayout(layoutId, {
          order: effectiveOrder,
          pinned: Array.from(pinned),
          widths: customWidths,
        }, info.columns);
        setLayoutError(!saved);
      }, [persistLayout, layoutId, effectiveOrder, pinned, customWidths, resizingId, dragId, info]);

      useEffect(() => {
        if (!resizingId) return undefined;
        const onMove = (event) => {
          const resize = resizeRef.current;
          if (!resize) return;
          const delta = (Number.isFinite(Number(event.clientX)) ? Number(event.clientX) : resize.startX) - resize.startX;
          const width = Math.max(56, Math.min(900, Math.round(resize.startWidth + delta)));
          setCustomWidths((previous) => (previous[resize.id] === width
            ? previous
            : Object.assign({}, previous, { [resize.id]: width })));
          setWidths((previous) => {
            if (previous.columns[resize.id] === width) return previous;
            return {
              index: previous.index,
              columns: Object.assign({}, previous.columns, { [resize.id]: width }),
            };
          });
        };
        const stop = () => {
          resizeRef.current = null;
          setResizingId(null);
        };
        if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return undefined;
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', stop);
        window.addEventListener('pointercancel', stop);
        return () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', stop);
          window.removeEventListener('pointercancel', stop);
        };
      }, [resizingId]);

      useEffect(() => {
        if (!dragId) return undefined;
        const clearHint = () => {
          const drag = dragRef.current;
          if (drag && drag.targetId !== null) {
            drag.targetId = null;
            setDropHint(null);
          }
        };
        const onMove = (event) => {
          const drag = dragRef.current;
          if (!drag || typeof document === 'undefined' || typeof document.elementFromPoint !== 'function') return;
          const element = document.elementFromPoint(event.clientX, event.clientY);
          const th = element && typeof element.closest === 'function' ? element.closest('[data-col-id]') : null;
          const targetId = th ? th.getAttribute('data-col-id') : null;
          if (!targetId
            || targetId === drag.id
            || orderRef.current.indexOf(targetId) < 0
            || pinnedRef.current.has(targetId) !== pinnedRef.current.has(drag.id)) {
            clearHint();
            return;
          }
          const rect = th.getBoundingClientRect();
          const before = event.clientX < rect.left + rect.width / 2;
          if (drag.targetId !== targetId || drag.before !== before) {
            drag.targetId = targetId;
            drag.before = before;
            setDropHint({ targetId, before });
          }
        };
        const stop = (commit) => {
          const drag = dragRef.current;
          dragRef.current = null;
          setDragId(null);
          setDropHint(null);
          if (commit && drag && drag.targetId) {
            setOrder((previous) => moveColumn(
              reconcileColumnOrder(info.columns, previous),
              drag.id,
              drag.targetId,
              drag.before,
            ));
          }
        };
        const onUp = () => stop(true);
        const onCancel = () => stop(false);
        const onKey = (event) => {
          if (event && event.key === 'Escape') stop(false);
        };
        if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return undefined;
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onCancel);
        window.addEventListener('keydown', onKey);
        return () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          window.removeEventListener('pointercancel', onCancel);
          window.removeEventListener('keydown', onKey);
        };
      }, [dragId, info]);

      useLayoutEffect(() => {
        const measure = () => {
          const next = { index: customWidths['#'] || 44, columns: {} };
          const indexEl = headRefs.current.get('#');
          if (customWidths['#'] == null && indexEl) {
            const width = indexEl.getBoundingClientRect().width;
            if (width > 0) next.index = width;
          }
          let measured = customWidths['#'] != null ? 1 : 0;
          for (let i = 0; i < effectiveOrder.length; i++) {
            const id = effectiveOrder[i];
            if (typeof customWidths[id] === 'number') {
              next.columns[id] = customWidths[id];
              measured++;
              continue;
            }
            const el = headRefs.current.get(id);
            if (!el) continue;
            const width = el.getBoundingClientRect().width;
            if (width > 0) {
              next.columns[id] = width;
              measured++;
            }
          }
          if (!measured) return;
          setWidths((previous) => (sameWidths(previous, next) ? previous : next));
        };
        measure();
        let observer = null;
        if (typeof ResizeObserver !== 'undefined' && tableWrapRef.current) {
          observer = new ResizeObserver(measure);
          observer.observe(tableWrapRef.current);
        } else if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
          window.addEventListener('resize', measure);
        }
        return () => {
          if (observer) observer.disconnect();
          else if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
            window.removeEventListener('resize', measure);
          }
        };
      }, [info, effectiveOrder, pinned, customWidths]);

      const pinnedIds = [];
      for (let i = 0; i < effectiveOrder.length; i++) {
        if (pinned.has(effectiveOrder[i])) pinnedIds.push(effectiveOrder[i]);
      }
      const offsets = new Map();
      let stickyLeft = widths.index || 44;
      for (let i = 0; i < pinnedIds.length; i++) {
        offsets.set(pinnedIds[i], stickyLeft);
        stickyLeft += widths.columns[pinnedIds[i]] || 0;
      }
      const lastPinnedId = pinnedIds.length ? pinnedIds[pinnedIds.length - 1] : null;
      const path = nodePath(tree, node);
      const handlers = {
        setRef: setHeadRef,
        toggleSort,
        togglePin,
        dragStart: startColumnDrag,
        moveKey: moveColumnByKey,
        resizeStart: resizeColumnStart,
        resizeReset: resizeColumnReset,
        resizeKey: resizeColumnByKey,
        filterInputRef,
        setFilter: setColumnFilter,
        clearFilter: (id) => {
          setColumnFilter(id, '');
          const input = filterInputRef.current;
          if (input && typeof input.focus === 'function') input.focus();
        },
        toggleFilter: toggleFilterPopover,
        closeFilter: () => closeFilterPopover(true),
      };
      const head = h('div', { className: C + '-table-head' },
        h('button', {
          type: 'button',
          className: C + '-btn',
          onClick: onBack,
        }, '← ' + (nested ? t('tableBackLevel') : t('tableBack'))),
        h('span', { className: C + '-table-path', title: path }, path),
        h('span', { className: C + '-table-meta' },
          info.rows.length + ' ' + t('tableRows') + ' · ' + info.columns.length + ' ' + t('tableCols')));
      const controls = h('div', { className: C + '-table-controls', 'data-table-controls': 'true' },
        h('label', { className: C + '-table-persist', title: t('tablePersistHint') },
          h('input', {
            type: 'checkbox',
            checked: persistLayout,
            'data-table-persist-layout': 'true',
            'aria-label': t('tablePersistLayout'),
            onChange: toggleLayoutPersistence,
          }),
          h('span', null, t('tablePersistLayout'))),
        h('div', { className: C + '-table-export', 'data-table-export': 'true' },
          h('select', {
            className: C + '-table-export-select',
            value: exportFormat,
            'data-table-export-format': 'true',
            'aria-label': t('tableExportFormat'),
            title: t('tableExportFormat'),
            onChange: (event) => {
              setExportFormat(event && event.target && event.target.value === 'tsv' ? 'tsv' : 'csv');
              setExportStatus(null);
            },
          }, [
            h('option', { key: 'csv', value: 'csv' }, 'CSV'),
            h('option', { key: 'tsv', value: 'tsv' }, 'TSV'),
          ]),
          h('button', {
            type: 'button',
            className: C + '-btn',
            'data-table-export-copy': 'true',
            title: t('tableExportCopy') + ' ' + exportFormat.toUpperCase(),
            onClick: () => exportTable('copy'),
          }, t('tableExportCopy') + ' ' + exportFormat.toUpperCase()),
          h('button', {
            type: 'button',
            className: C + '-btn',
            'data-table-export-download': 'true',
            title: t('tableExportDownload') + ' ' + exportFormat.toUpperCase(),
            onClick: () => exportTable('download'),
          }, t('tableExportDownload') + ' ' + exportFormat.toUpperCase())),
        hasColumnFilters ? h('button', {
          type: 'button',
          className: C + '-btn ' + C + '-table-clear-filters',
          'data-table-clear-filters': 'true',
          onClick: clearColumnFilters,
        }, t('tableClearFilters')) : null,
        exportStatus
          ? h('span', {
            className: C + '-table-export-status',
            'data-error': exportStatus.ok ? 'false' : 'true',
            'data-table-export-status': 'true',
            role: exportStatus.ok ? 'status' : 'alert',
          }, t(exportStatus.key))
          : null,
        layoutError
          ? h('span', {
            className: C + '-table-export-status',
            'data-error': 'true',
            'data-layout-error': 'true',
            role: 'alert',
          }, t('tableStorageError'))
          : null);
      const headRow = h('tr', null, [
        h('th', {
          key: '#',
          ref: (el) => setHeadRef('#', el),
          className: C + '-th ' + C + '-th-idx' + (lastPinnedId === null ? ' ' + C + '-pin-edge' : ''),
          scope: 'col',
          style: customWidths['#'] == null ? undefined : {
            width: customWidths['#'] + 'px',
            minWidth: customWidths['#'] + 'px',
            maxWidth: customWidths['#'] + 'px',
          },
        }, '#', h('span', {
          role: 'separator',
          className: C + '-th-resize',
          'data-col-resize': '#',
          'aria-orientation': 'vertical',
          'aria-label': t('tableResizeColumn'),
          title: t('tableResizeColumn'),
          tabIndex: 0,
          onPointerDown: (event) => handlers.resizeStart(event, '#'),
          onDoubleClick: (event) => {
            if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
            handlers.resizeReset('#');
          },
          onKeyDown: (event) => handlers.resizeKey(event, '#'),
        })),
        ...displayColumns.map((column, index) => tableHeadButton(
          column,
          sort,
          pinned.has(column.id),
          {
            offset: pinned.has(column.id) ? offsets.get(column.id) : null,
            pinEdge: column.id === lastPinnedId,
            dragging: dragId === column.id,
            drop: dropHint && dropHint.targetId === column.id
              ? (dropHint.before ? 'before' : 'after') : null,
            resizing: resizingId === column.id,
            width: customWidths[column.id] == null ? null : customWidths[column.id],
            filterValue: columnFilters[column.id] || '',
            filterActive: typeof columnFilters[column.id] === 'string'
              && columnFilters[column.id].trim().length > 0,
            filterOpen: filterOpenId === column.id,
            filterEnd: index === displayColumns.length - 1,
          },
          t,
          handlers,
        )),
      ]);
      const bodyRows = visible.map((row) => h('tr', {
        key: row.id,
        className: C + '-tr',
        'data-row': 'true',
      }, [
        h('td', {
          key: '#',
          className: C + '-td ' + C + '-td-idx' + (lastPinnedId === null ? ' ' + C + '-pin-edge' : ''),
          style: customWidths['#'] == null ? undefined : {
            width: customWidths['#'] + 'px',
            minWidth: customWidths['#'] + 'px',
            maxWidth: customWidths['#'] + 'px',
          },
        },
        h('button', {
          type: 'button',
          className: C + '-row-btn',
          title: t('copyRow'),
          'data-copied': copiedRow === row.id ? 'true' : 'false',
          onClick: () => {
            if (core.copy(JSON.stringify(row.value, null, 2))) setCopiedRow(row.id);
          },
        }, copiedRow === row.id ? '✓' : String(row.index))),
        ...displayColumns.map((column) => {
          const cell = row.cells.get(column.id);
          const cellPinned = pinned.has(column.id);
          const cellClass = C + '-td'
            + (cellPinned ? ' ' + C + '-td-pin' : '')
            + (column.id === lastPinnedId ? ' ' + C + '-pin-edge' : '');
          const customWidth = customWidths[column.id];
          const cellStyle = (cellPinned || customWidth != null)
            ? Object.assign(
              {},
              cellPinned ? { left: offsets.get(column.id) + 'px' } : null,
              customWidth == null ? null : { width: customWidth + 'px', minWidth: customWidth + 'px', maxWidth: customWidth + 'px' },
            )
            : undefined;
          if (!cell) {
            return h('td', { key: column.id, className: cellClass, style: cellStyle },
              h('span', { className: C + '-table-empty' }, '—'));
          }
          const container = isContainer(cell);
          if (container) {
            const count = cell.kind === 'array' ? cell.value.length : Object.keys(cell.value).length;
            const preview = containerPreview(cell.value, cell.kind);
            const subtable = typeof onOpenChild === 'function' && cachedIsObjectArray(tree, cell);
            return h('td', {
              key: column.id,
              className: cellClass,
              style: cellStyle,
            }, h('button', {
              type: 'button',
              className: C + '-table-cell',
              title: (subtable ? t('tableOpenSubtable') : t('tableCellDetails')) + ' · ' + tableCellTitle(cell),
              'data-cell-container': cell.kind,
              'data-subtable': subtable ? 'true' : 'false',
              onClick: (event) => {
                if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
                if (subtable) {
                  onOpenChild(cell.id);
                  return;
                }
                setCopiedDetail(false);
                setDetail({ node: cell, column: column.label, rowId: row.id });
              },
            },
              h('span', { className: C + '-table-cell-kind' }, subtable ? '▦' : (cell.kind === 'array' ? '[…]' : '{…}')),
              h('span', { className: C + '-table-cell-count' }, count + ' ' + t(cell.kind === 'array' ? 'tableItems' : 'tableFields')),
              preview ? h('span', { className: C + '-table-cell-preview' }, preview) : null));
          }
          return h('td', {
            key: column.id,
            className: cellClass,
            style: cellStyle,
            title: tableCellTitle(cell),
          }, h('span', {
            className: C + '-prim' + (container ? ' ' + C + '-table-container' : ''),
            'data-kind': cell.kind,
          }, tableCellText(cell)));
        }),
      ]));
      if (!bodyRows.length && (filteredRowIds || hasColumnFilters)) {
        bodyRows.push(h('tr', { key: '__no_match', className: C + '-tr ' + C + '-table-nomatch' },
          h('td', { className: C + '-td', colSpan: displayColumns.length + 1, 'data-table-no-match': 'true' },
            t('noMatch'))));
      }
      const table = h('div', { className: C + '-table-wrap', ref: tableWrapRef },
        h('table', { className: C + '-table' },
          h('thead', null, headRow),
          h('tbody', null, bodyRows)));
      const rowCounts = [visible.length];
      if (columnFilteredRows.length !== rowSource.length) rowCounts.push(columnFilteredRows.length);
      if (filteredRowIds) rowCounts.push(rowSource.length);
      rowCounts.push(info.rows.length);
      const foot = h('div', { className: C + '-table-foot' },
        h('span', null, rowCounts.join(' / ') + ' ' + t('tableRows')),
        info.truncated
          ? h('span', { className: C + '-table-truncated', title: t('tableColumnsTruncated') }, t('tableColumnsTruncated'))
          : null,
        sortedRows.length > visible.length
          ? h('button', {
            type: 'button',
            className: C + '-btn',
            onClick: () => setLimit((value) => value + 200),
          }, t('tableMore'))
          : null);
      const detailPath = detail ? nodePath(tree, detail.node) : '';
      const detailPretty = detail ? JSON.stringify(detail.node.value, null, 2) : '';
      const detailView = detail ? h('div', {
        className: C + '-table-detail',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': t('tableCellDetails'),
        'data-table-detail': 'true',
        onClick: () => setDetail(null),
      }, h('div', {
        className: C + '-detail-panel',
        onClick: (event) => {
          if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
        },
      },
        h('div', { className: C + '-detail-head' },
          h('div', { className: C + '-detail-title' },
            h('span', null, t('tableCellDetails') + ' · ' + detail.column),
            h('span', { className: C + '-detail-path', title: detailPath }, detailPath)),
          h('div', { className: C + '-detail-actions' },
            h('button', {
              type: 'button',
              className: C + '-copy',
              title: t('copyJson'),
              'data-detail-copy': 'true',
              onClick: () => { if (core.copy(detailPretty)) setCopiedDetail(true); },
            }, copiedDetail ? t('copied') : t('copyJson')),
            onReveal ? h('button', {
              type: 'button',
              className: C + '-copy',
              title: t('locateTree'),
              'data-detail-reveal': 'true',
              onClick: () => {
                const id = detail.node.id;
                setDetail(null);
                onReveal(id);
              },
            }, t('locateTree')) : null,
            h('button', {
              type: 'button',
              className: C + '-copy',
              title: t('close'),
              'aria-label': t('close'),
              'data-detail-close': 'true',
              onClick: () => setDetail(null),
            }, '×'))),
        h('pre', { className: C + '-detail-json' }, highlightJson(detailPretty)))) : null;
      return h('div', { className: C + '-table-panel', 'data-table': 'true' },
        head, controls, table, foot, detailView);
    }

    function pluginTableCandidate(core) {
      const tree = core.getTree();
      if (!tree) return null;
      const selected = core.getSelectedNode();
      if (selected && cachedIsObjectArray(tree, selected)) return selected;
      const root = tree.nodes[tree.rootId];
      return root && cachedIsObjectArray(tree, root) ? root : null;
    }

    function TableRowButton({ core, node, t }) {
      const label = (t || core.translate)('viewTable');
      return h('button', {
        type: 'button',
        className: C + '-table-rowbtn',
        title: label,
        'aria-label': label,
        tabIndex: -1,
        onClick: (event) => {
          if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
          if (typeof core.enterView === 'function') core.enterView('table', node.id);
        },
      }, tableGlyph());
    }

    function TableViewMode(props) {
      const { tree, core, t, onExit, filter } = props;
      const filterMatches = filter && filter.matches instanceof Set ? filter.matches : null;
      const [rootId] = useState(() => {
        const candidate = pluginTableCandidate(core);
        return candidate ? candidate.id : -1;
      });
      const [stack, setStack] = useState(() => (rootId >= 0 ? [rootId] : []));
      const rootNode = rootId >= 0 && tree && tree.nodes[rootId] && cachedIsObjectArray(tree, tree.nodes[rootId])
        ? tree.nodes[rootId] : null;
      useEffect(() => {
        if (!rootNode) onExit();
      }, [rootNode, onExit]);
      if (!rootNode) return null;
      const valid = stack.filter((id) => tree && tree.nodes[id] && cachedIsObjectArray(tree, tree.nodes[id]));
      const chain = valid.length ? valid : [rootId];
      const reveal = (id) => {
        const target = tree.nodes[id];
        const path = target ? nodePath(tree, target) : '';
        onExit();
        if (path) core.selectPath(path);
      };
      return h('div', { className: C + '-table-stack' }, chain.map((id, index) => {
        const node = tree.nodes[id];
        if (!node || !cachedIsObjectArray(tree, node)) return null;
        const active = index === chain.length - 1;
        return h('div', {
          key: id + ':' + index,
          className: C + '-table-pane',
          'data-active': active ? 'true' : 'false',
          'aria-hidden': active ? undefined : 'true',
        }, h(TableView, {
          tree,
          node,
          t,
          filterMatches,
          active,
          nested: index > 0,
          onBack: () => {
            if (index === 0) onExit();
            else setStack((previous) => previous.slice(0, -1));
          },
          onReveal: reveal,
          onOpenChild: (childId) => {
            if (!tree.nodes[childId] || !cachedIsObjectArray(tree, tree.nodes[childId])) return;
            setStack((previous) => [...previous.slice(0, index + 1), childId]);
          },
        }));
      }));
    }

      function featureCss(prefix) {
        return `
.${C}-table-stack{flex:1 1 auto;min-height:0;min-width:0;display:flex;flex-direction:column}
.${C}-table-rowbtn{flex:none;align-self:flex-start;margin-top:1px;display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;margin-left:2px;padding:0;border:0;border-radius:4px;background:transparent;color:var(--jt-brand-primary);cursor:pointer;opacity:.55;transition:opacity .12s ease,background-color .12s ease,color .12s ease}
.${C}-row:hover .${C}-table-rowbtn,.${C}-row:focus-within .${C}-table-rowbtn{opacity:1}
.${C}-table-rowbtn:hover{background:var(--jt-bg-layer-2);color:var(--jt-label-primary)}
.${C}-table-rowbtn:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:-1px}
.${C}-table-pane{flex:1 1 auto;min-height:0;min-width:0;display:flex;flex-direction:column}
.${C}-table-pane[data-active="false"]{display:none}
.${C}-table-panel{position:relative;flex:1 1 auto;min-height:0;min-width:0;display:flex;flex-direction:column}
.${C}-table-head{flex:none;display:flex;align-items:center;gap:8px;padding:6px 10px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1);min-width:0}
.${C}-table-path{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--jt-label-secondary);font-size:11px}
.${C}-table-meta{flex:none;color:var(--jt-label-tertiary);font-size:10.5px;font-variant-numeric:tabular-nums;white-space:nowrap}
.${C}-table-controls{flex:none;display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:4px 10px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1);color:var(--jt-label-secondary);font-size:11px;min-width:0}
.${C}-table-controls .${C}-btn{height:22px;padding:0 8px;font-size:11px}
.${C}-table-controls .${C}-btn:disabled{opacity:.45;cursor:default}
.${C}-table-controls .${C}-table-clear-filters{flex:none}
.${C}-table-persist{display:inline-flex;align-items:center;gap:3px;white-space:nowrap;cursor:pointer;user-select:none}
.${C}-table-persist input{margin:0;accent-color:var(--jt-brand-primary)}
.${C}-table-export{display:inline-flex;align-items:center;gap:4px}
.${C}-table-export-select{height:22px;border:1px solid var(--jt-border-l1);border-radius:4px;background:var(--jt-bg-base);color:inherit;font:inherit;font-size:11px;padding:0 4px}
.${C}-table-export-status{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:240px}
.${C}-table-export-status[data-error="true"]{color:var(--jt-state-error-primary)}
.${C}-table-wrap{flex:1 1 auto;min-height:0;overflow:auto}
.${C}-table{border-collapse:separate;border-spacing:0;width:max-content;min-width:100%;font-size:12px}
.${C}-th{position:sticky;top:0;z-index:2;background:var(--jt-bg-layer-1);border-bottom:1px solid var(--jt-border-l1);padding:0;white-space:nowrap}
.${C}-th-pin{position:sticky;z-index:4}
.${C}-th-idx{position:sticky;left:0;z-index:3;width:44px;min-width:44px;color:var(--jt-label-tertiary);font-size:10px;font-weight:500;text-align:center;padding:6px 4px}
.${C}-th-inner{display:flex;align-items:center;min-width:0}
.${C}-th-btn{display:flex;align-items:center;gap:4px;flex:1 1 auto;min-width:0;border:0;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:11px;font-weight:600;padding:6px 4px 6px 10px;cursor:pointer;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.${C}-th-label{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:left}
.${C}-th-btn:hover{color:var(--jt-label-primary);background:var(--jt-bg-layer-2)}
.${C}-sort{color:var(--jt-brand-primary);font-size:9px}
.${C}-th-tools{flex:none;display:flex;align-items:center;padding-right:4px;opacity:.55}
.${C}-th-tools-active{opacity:1}
.${C}-th:hover .${C}-th-tools,.${C}-th:focus-within .${C}-th-tools{opacity:1}
.${C}-th-filter-btn{position:relative;display:inline-flex;align-items:center;justify-content:center;width:20px;height:22px;padding:0;border:0;border-radius:4px;background:transparent;color:var(--jt-label-tertiary);font:inherit;line-height:1;cursor:pointer}
.${C}-th-filter-btn:hover{color:var(--jt-label-primary);background:var(--jt-bg-layer-2)}
.${C}-th-filter-btn:focus-visible{outline:1px solid var(--jt-brand-primary);outline-offset:-1px}
.${C}-th-filter-btn[data-active="true"]{color:var(--jt-brand-primary)}
.${C}-th-filter-btn[data-active="true"]::after{content:'';position:absolute;top:3px;right:3px;width:4px;height:4px;border-radius:50%;background:var(--jt-brand-primary)}
.${C}-th-pin-btn,.${C}-th-grip{display:inline-flex;align-items:center;justify-content:center;width:20px;height:22px;padding:0;border:0;border-radius:4px;background:transparent;color:var(--jt-label-tertiary);font:inherit;font-size:10px;line-height:1;cursor:pointer}
.${C}-th-pin-btn:hover,.${C}-th-grip:hover{color:var(--jt-label-primary);background:var(--jt-bg-layer-2)}
.${C}-th-pin-btn:focus-visible,.${C}-th-grip:focus-visible{outline:1px solid var(--jt-brand-primary);outline-offset:-1px}
.${C}-th-pin .${C}-th-pin-btn{color:var(--jt-brand-primary);opacity:1}
.${C}-th-grip{cursor:grab;touch-action:none;letter-spacing:-1px}
.${C}-th-grip:active{cursor:grabbing}
.${C}-th-resize{position:absolute;top:0;right:-3px;bottom:0;width:7px;cursor:col-resize;touch-action:none;z-index:4}
.${C}-th-resize::after{content:'';position:absolute;top:5px;bottom:5px;left:3px;width:1px;background:transparent;transition:background-color .12s ease}
.${C}-th:hover .${C}-th-resize::after,.${C}-th-resize:hover::after,.${C}-th-resizing .${C}-th-resize::after{background:var(--jt-brand-primary)}
.${C}-th-resizing{cursor:col-resize;user-select:none}
.${C}-filter-pop{position:absolute;top:calc(100% + 2px);left:0;z-index:8;display:flex;align-items:center;gap:4px;box-sizing:border-box;width:max-content;min-width:170px;max-width:260px;padding:6px;border:1px solid var(--jt-border-l1);border-radius:6px;background:var(--jt-bg-base);box-shadow:0 4px 14px rgba(0,0,0,.16);white-space:nowrap}
.${C}-filter-pop-end{left:auto;right:0}
.${C}-filter-pop-input{box-sizing:border-box;flex:1 1 auto;width:160px;min-width:110px;height:24px;border:1px solid var(--jt-border-l1);border-radius:4px;background:var(--jt-bg-base);color:var(--jt-label-primary);font:inherit;font-size:11px;padding:2px 6px}
.${C}-filter-pop-input::placeholder{color:var(--jt-label-tertiary);opacity:.8}
.${C}-filter-pop-input:focus{outline:2px solid var(--jt-brand-primary);outline-offset:-1px}
.${C}-filter-pop-clear{flex:none;display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;padding:0;border:0;border-radius:4px;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:14px;line-height:1;cursor:pointer}
.${C}-filter-pop-clear:hover{color:var(--jt-label-primary);background:var(--jt-bg-layer-2)}
.${C}-filter-pop-clear:focus-visible{outline:1px solid var(--jt-brand-primary);outline-offset:-1px}
.${C}-table-nomatch .${C}-td{text-align:center;color:var(--jt-label-tertiary);padding:18px 10px}
.${C}-th-dragging{opacity:.45}
.${C}-th-drop-before::before,.${C}-th-drop-after::before{content:'';position:absolute;top:2px;bottom:2px;width:2px;z-index:5;background:var(--jt-brand-primary);pointer-events:none}
.${C}-th-drop-before::before{left:-1px}
.${C}-th-drop-after::before{right:-1px}
.${C}-th.${C}-pin-edge::after{content:'';position:absolute;top:0;right:-1px;bottom:0;width:1px;background:var(--jt-border-l1);box-shadow:0 0 6px rgba(0,0,0,.12);pointer-events:none;z-index:2}
.${C}-td.${C}-pin-edge{box-shadow:inset -1px 0 0 var(--jt-border-l1),7px 0 7px -7px rgba(0,0,0,.16)}
.${C}-tr:hover .${C}-td{background:var(--jt-bg-layer-1)}
.${C}-td{padding:5px 10px;border-bottom:1px solid color-mix(in srgb,var(--jt-border-l1) 55%,transparent);max-width:320px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;vertical-align:middle}
.${C}-td-pin{position:sticky;z-index:1;background:var(--jt-bg-base)}
.${C}-tr:hover .${C}-td-pin{background:var(--jt-bg-layer-1)}
.${C}-td-idx{position:sticky;left:0;z-index:1;width:44px;min-width:44px;padding:2px 4px;background:var(--jt-bg-base);text-align:center}
.${C}-tr:hover .${C}-td-idx{background:var(--jt-bg-layer-1)}
.${C}-row-btn{display:inline-flex;align-items:center;justify-content:center;min-width:32px;height:20px;border:0;border-radius:4px;background:transparent;color:var(--jt-label-tertiary);font:inherit;font-size:10.5px;font-variant-numeric:tabular-nums;cursor:pointer;padding:0 4px}
.${C}-row-btn:hover{color:var(--jt-label-primary);background:var(--jt-bg-layer-2)}
.${C}-row-btn[data-copied="true"]{color:var(--jt-state-success-primary)}
.${C}-td .${C}-prim{display:inline-block;max-width:100%;overflow:hidden;text-overflow:ellipsis;vertical-align:bottom}
.${C}-table-container{color:var(--jt-label-secondary);font-size:11px}
.${C}-table-cell{display:flex;align-items:center;gap:5px;width:100%;min-width:0;padding:0;border:0;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:11px;text-align:left;cursor:pointer}
.${C}-table-cell:hover{color:var(--jt-label-primary)}
.${C}-table-cell-kind{flex:none;color:var(--jt-brand-primary);font-weight:600}
.${C}-table-cell-count{flex:none;color:var(--jt-label-secondary)}
.${C}-table-cell-preview{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;opacity:.72}
.${C}-table-detail{position:absolute;inset:0;z-index:6;display:flex;justify-content:flex-end;background:color-mix(in srgb,var(--jt-bg-base) 35%,transparent)}
.${C}-detail-panel{display:flex;flex-direction:column;width:min(520px,94%);height:100%;min-height:0;background:var(--jt-bg-base);border-left:1px solid var(--jt-border-l1);box-shadow:-8px 0 24px rgba(0,0,0,.16)}
.${C}-detail-head{flex:none;display:flex;align-items:center;gap:8px;padding:8px 10px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1);min-width:0}
.${C}-detail-title{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px;font-size:12px;font-weight:600}
.${C}-detail-path{font-weight:400;font-size:10.5px;color:var(--jt-label-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.${C}-detail-actions{flex:none;display:flex;align-items:center;gap:4px}
.${C}-detail-json{flex:1 1 auto;min-height:0;margin:0;padding:12px 14px;overflow:auto;font-family:inherit;font-size:12px;line-height:1.55;white-space:pre-wrap;overflow-wrap:anywhere;tab-size:2}
.${C}-table-empty{color:var(--jt-label-tertiary)}
.${C}-table-foot{flex:none;display:flex;align-items:center;gap:8px;padding:5px 10px;border-top:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1);font-size:11px;color:var(--jt-label-secondary)}
.${C}-table-truncated{color:var(--jt-label-tertiary);font-size:10.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
`;
      }

      core.styles.add(featureCss(C));

      const stopMode = core.viewModes.add({
        id: 'table',
        order: 20,
        label: (context) => context.t('viewTable'),
        title: (context) => context.t('viewTable'),
        icon: () => tableGlyph(),
        available: () => !!pluginTableCandidate(core),
        unavailableReason: (context) => context.t('tableUnavailable'),
        enter: () => {
          const candidate = pluginTableCandidate(core);
          if (!candidate) return;
          const selected = core.getSelectedNode();
          if (!selected || selected.id !== candidate.id) {
            const tree = core.getTree();
            if (tree) core.selectPath(nodePath(tree, candidate));
          }
        },
        render: (context) => h(TableViewMode, {
          tree: context.tree,
          core,
          t: context.t,
          onExit: context.exit,
          filter: context.filter,
        }),
      });

      const stopRowAction = core.rowActions.add({
        id: 'table-view-row',
        when: (currentCore, node) => {
          const tree = currentCore.getTree();
          return !!tree && !!node && cachedIsObjectArray(tree, node);
        },
        render: (context) => h(TableRowButton, {
          core,
          node: context.node,
          t: context.t,
        }),
      });

      return () => {
        try { stopRowAction(); } catch (error) { /* ignore */ }
        try { stopMode(); } catch (error) { /* ignore */ }
      };
    },
};
