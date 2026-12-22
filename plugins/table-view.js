/* table-view — built-in JSON viewer feature, shipped as a bundled local plugin. */
import {
  buildTableModel,
  filterTableRows,
  invertColumnsVisibility,
  isContainer,
  isObjectArray,
  moveColumn,
  moveColumnWithinGroup,
  nodePath,
  normalizeTableLayout,
  reconcileColumnOrder,
  resolveVisibleColumns,
  serializeTableRows,
  showAllColumns,
  sortTableRows,
  toggleColumnPinned,
} from '../src/models/table-model.js';
import { registerViewData } from '../src/client/view-bridge.js';
import { createTableHelpers } from './table-view/helpers.js';
import { createLayoutTools } from './table-view/layout-store.js';

export default {
  id: 'table-view',
  title: { zh: '表格视图', en: 'Table view' },
  description: {
    zh: '把 JSON 对象或数组按表格展示，支持对象扩列、表头漏斗列筛选、CSV/TSV 导出、可选的列布局记忆、嵌套子表格、固定列、拖拽调整列顺序、单元格详情、定位与复制；数组对象节点旁也有表格图标可直接打开',
    en: 'Show JSON objects or arrays as a table with object column expansion, funnel-button column filters in the header, CSV/TSV export, optional remembered column layout, nested subtables, pinned columns, drag-reordering, cell details, locate and copy; object-array nodes also show a table icon to open it directly',
  },
  activate(core) {
    const h = core.h;
    const C = core.prefix;
    const { useState, useEffect, useMemo, useRef, useLayoutEffect } = core.React;

    const {
      cachedIsObjectArray,
      tableCellText,
      tableCellTitle,
      containerPreview,
      tableGlyph,
      tableHeadButton,
      highlightJson,
    } = createTableHelpers({ h, C, isContainer, isObjectArray });

    const {
      sameWidths,
      tableLayoutId,
      loadTableLayout,
      saveTableLayout,
      removeTableLayout,
      tryTableDownload,
      tableFileBase,
    } = createLayoutTools({ core, nodePath, normalizeTableLayout });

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
      const [customWidths, setCustomWidths] = useState(() =>
        initialLayout ? Object.assign({}, initialLayout.widths) : {},
      );
      const [hidden, setHidden] = useState(() => new Set(initialLayout ? initialLayout.hidden : []));
      const [expanded, setExpanded] = useState(() => new Set(initialLayout ? initialLayout.expanded : []));
      const [managerOpen, setManagerOpen] = useState(false);
      const [managerQuery, setManagerQuery] = useState('');
      const [managerLimit, setManagerLimit] = useState(200);
      const [copiedColumn, setCopiedColumn] = useState(null);
      const [resizingId, setResizingId] = useState(null);
      const headRefs = useRef(new Map());
      const filterInputRef = useRef(null);
      const managerRef = useRef(null);
      const managerInputRef = useRef(null);
      const dragRef = useRef(null);
      const resizeRef = useRef(null);
      const tableWrapRef = useRef(null);
      const orderRef = useRef(columnIds);
      const pinnedRef = useRef(pinned);
      const lastNodeIdRef = useRef(node.id);
      const effectiveOrder = useMemo(() => reconcileColumnOrder(info.columns, order), [info, order]);
      const visibilityLayout = useMemo(
        () => ({ order: effectiveOrder, hidden, expanded }),
        [effectiveOrder, hidden, expanded],
      );
      const visibleResult = useMemo(
        () => resolveVisibleColumns(info.columns, visibilityLayout),
        [info, visibilityLayout],
      );
      const displayColumns = visibleResult.visible;
      const reachableIds = useMemo(() => new Set(visibleResult.reachable.map((column) => column.id)), [visibleResult]);
      const managerMatches = useMemo(() => {
        const query = managerQuery.trim().toLowerCase();
        if (query) {
          const included = new Set();
          for (const column of info.columns) {
            if (!column.label.toLowerCase().includes(query)) continue;
            included.add(column.id);
            let parentId = column.parentId;
            while (parentId != null) {
              included.add(parentId);
              const parent = columnById.get(parentId);
              parentId = parent ? parent.parentId : null;
            }
          }
          return info.columns.filter((column) => included.has(column.id));
        }
        return info.columns.filter((column) => {
          let parentId = column.parentId;
          while (parentId != null) {
            if (!expanded.has(parentId)) return false;
            const parent = columnById.get(parentId);
            parentId = parent ? parent.parentId : null;
          }
          return true;
        });
      }, [info, columnById, managerQuery, expanded]);
      const managerScope = useMemo(() => {
        const query = managerQuery.trim().toLowerCase();
        if (!query) return managerMatches;
        return managerMatches.filter((column) => column.label.toLowerCase().includes(query));
      }, [managerMatches, managerQuery]);
      const managerAllShown = useMemo(() => {
        if (managerScope.length === 0) return false;
        return managerScope.every((column) => reachableIds.has(column.id) && !hidden.has(column.id));
      }, [managerScope, reachableIds, hidden]);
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
        setManagerOpen(false);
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
        setHidden(new Set());
        setExpanded(new Set());
        setManagerOpen(false);
        setManagerQuery('');
        setManagerLimit(200);
        setCopiedColumn(null);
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
        setHidden((previous) => {
          let changed = false;
          const next = new Set();
          for (const id of previous) {
            if (columnById.has(id)) next.add(id);
            else changed = true;
          }
          return changed ? next : previous;
        });
        setExpanded((previous) => {
          let changed = false;
          const next = new Set();
          for (const id of previous) {
            const column = columnById.get(id);
            if (column && column.hasChildren) next.add(id);
            else changed = true;
          }
          return changed ? next : previous;
        });
      }, [info, columnById]);

      useEffect(() => {
        if (!filterOpenId) return undefined;
        const doc =
          (tableWrapRef.current && tableWrapRef.current.ownerDocument) ||
          (typeof document !== 'undefined' ? document : null);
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
        if (!managerOpen) return undefined;
        const doc =
          (tableWrapRef.current && tableWrapRef.current.ownerDocument) ||
          (typeof document !== 'undefined' ? document : null);
        if (!doc || typeof doc.addEventListener !== 'function') return undefined;
        const wrap = managerRef.current;
        const onOutside = (event) => {
          const target = event && event.target;
          if (wrap && target && typeof wrap.contains === 'function' && wrap.contains(target)) return;
          setManagerOpen(false);
        };
        const onKeyDown = (event) => {
          if (event && event.key === 'Escape') setManagerOpen(false);
        };
        doc.addEventListener('mousedown', onOutside);
        doc.addEventListener('click', onOutside);
        doc.addEventListener('keydown', onKeyDown);
        return () => {
          doc.removeEventListener('mousedown', onOutside);
          doc.removeEventListener('click', onOutside);
          doc.removeEventListener('keydown', onKeyDown);
        };
      }, [managerOpen]);
      useEffect(() => {
        if (!filterOpenId) return;
        const input = filterInputRef.current;
        if (input && typeof input.focus === 'function') input.focus();
      }, [filterOpenId]);
      useEffect(() => {
        if (!managerOpen) return;
        const input = managerInputRef.current;
        if (input && typeof input.focus === 'function') input.focus();
      }, [managerOpen]);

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
      useEffect(() => {
        if (!copiedColumn) return undefined;
        const timer = setTimeout(() => setCopiedColumn(null), 1200);
        return () => clearTimeout(timer);
      }, [copiedColumn]);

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
      const toggleExpanded = (id) => {
        const column = columnById.get(id);
        if (!column || !column.hasChildren) return;
        setExpanded((previous) => {
          const next = new Set(previous);
          if (next.has(id)) next.delete(id);
          else next.add(id);
          return next;
        });
        setFilterOpenId((previous) => (previous === id ? null : previous));
      };
      const copyColumnName = (id) => {
        const column = columnById.get(id);
        if (!column) return;
        if (core.copy(column.label)) setCopiedColumn(id);
      };
      /* Showing a child makes its whole ancestor chain visible and expanded,
         so a checkbox never turns on a column that is still unreachable. */
      const setColumnVisible = (id, visible) => {
        const column = columnById.get(id);
        if (!column) return;
        if (visible) {
          setHidden((previous) => {
            const next = new Set(previous);
            let changed = false;
            let current = column;
            while (current) {
              if (next.delete(current.id)) changed = true;
              current = current.parentId != null ? columnById.get(current.parentId) : null;
            }
            return changed ? next : previous;
          });
          setExpanded((previous) => {
            const next = new Set(previous);
            let changed = false;
            let parentId = column.parentId;
            while (parentId != null) {
              const parent = columnById.get(parentId);
              if (!parent) break;
              if (!next.has(parentId)) {
                next.add(parentId);
                changed = true;
              }
              parentId = parent.parentId;
            }
            return changed ? next : previous;
          });
          return;
        }
        setHidden((previous) => {
          if (previous.has(id)) return previous;
          const next = new Set(previous);
          next.add(id);
          return next;
        });
        setFilterOpenId((previous) => (previous === id ? null : previous));
      };
      const toggleManager = () => {
        if (managerOpen) {
          setManagerOpen(false);
          return;
        }
        setManagerQuery('');
        setManagerLimit(200);
        setFilterOpenId(null);
        setManagerOpen(true);
      };
      const selectAllManagerColumns = () => {
        const next = showAllColumns(
          info.columns,
          { hidden, expanded },
          managerScope.map((column) => column.id),
        );
        setHidden(next.hidden);
        setExpanded(next.expanded);
      };
      const invertManagerColumns = () => {
        const next = invertColumnsVisibility(
          info.columns,
          { hidden, expanded },
          managerScope.map((column) => column.id),
        );
        setHidden(next.hidden);
        setExpanded(next.expanded);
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
        const fallback = id === '#' ? widths.index || 44 : 120;
        const current =
          (customWidths[id] != null ? customWidths[id] : id === '#' ? widths.index : widths.columns[id]) || fallback;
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
      const columnFilteredRows = useMemo(() => filterTableRows(rowSource, columnFilters), [rowSource, columnFilters]);
      const sortedRows = useMemo(
        () => sortTableRows(columnFilteredRows, sort.key, sort.dir),
        [columnFilteredRows, sort],
      );
      const visible = sortedRows.slice(0, limit);
      const hasColumnFilters = useMemo(
        () =>
          Object.keys(columnFilters).some(
            (id) => typeof columnFilters[id] === 'string' && columnFilters[id].trim().length > 0,
          ),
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
      const layoutSnapshot = () => ({
        order: effectiveOrder,
        pinned: Array.from(pinned),
        widths: customWidths,
        hidden: effectiveOrder.filter((id) => hidden.has(id)),
        expanded: effectiveOrder.filter((id) => expanded.has(id)),
      });
      const toggleLayoutPersistence = (event) => {
        const next = !!(event && event.target && event.target.checked);
        if (next) {
          const saved = saveTableLayout(layoutId, layoutSnapshot(), info.columns);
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
        const saved = saveTableLayout(layoutId, layoutSnapshot(), info.columns);
        setLayoutError(!saved);
      }, [persistLayout, layoutId, effectiveOrder, pinned, customWidths, hidden, expanded, resizingId, dragId, info]);

      useEffect(() => {
        if (!resizingId) return undefined;
        const onMove = (event) => {
          const resize = resizeRef.current;
          if (!resize) return;
          const delta =
            (Number.isFinite(Number(event.clientX)) ? Number(event.clientX) : resize.startX) - resize.startX;
          const width = Math.max(56, Math.min(900, Math.round(resize.startWidth + delta)));
          setCustomWidths((previous) =>
            previous[resize.id] === width ? previous : Object.assign({}, previous, { [resize.id]: width }),
          );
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
          if (
            !targetId ||
            targetId === drag.id ||
            orderRef.current.indexOf(targetId) < 0 ||
            pinnedRef.current.has(targetId) !== pinnedRef.current.has(drag.id)
          ) {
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
            setOrder((previous) =>
              moveColumn(reconcileColumnOrder(info.columns, previous), drag.id, drag.targetId, drag.before),
            );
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
          for (let i = 0; i < displayColumns.length; i++) {
            const id = displayColumns[i].id;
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
      }, [displayColumns, pinned, customWidths]);

      const pinnedIds = [];
      for (let i = 0; i < displayColumns.length; i++) {
        if (pinned.has(displayColumns[i].id)) pinnedIds.push(displayColumns[i].id);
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
        toggleExpand: toggleExpanded,
        copyColumn: copyColumnName,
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
      const head = h(
        'div',
        { className: C + '-table-head' },
        h(
          'button',
          {
            type: 'button',
            className: C + '-btn',
            onClick: onBack,
          },
          '← ' + (nested ? t('tableBackLevel') : t('tableBack')),
        ),
        h('span', { className: C + '-table-path', title: path }, path),
        h(
          'span',
          { className: C + '-table-meta' },
          info.rows.length +
            ' ' +
            t('tableRows') +
            ' · ' +
            displayColumns.length +
            '/' +
            info.columns.length +
            ' ' +
            t('tableCols'),
        ),
      );
      const managerPanel = managerOpen
        ? h(
            'div',
            {
              className: C + '-colmanager',
              role: 'dialog',
              'aria-label': t('tableManageColumns'),
              'data-table-column-manager-popover': 'true',
            },
            [
              h('input', {
                key: 'search',
                ref: managerInputRef,
                type: 'search',
                className: C + '-colmanager-search',
                value: managerQuery,
                placeholder: t('tableSearchColumns'),
                'aria-label': t('tableSearchColumns'),
                'data-table-column-search': 'true',
                spellCheck: false,
                autoComplete: 'off',
                onChange: (event) => {
                  setManagerQuery(event && event.target ? String(event.target.value) : '');
                  setManagerLimit(200);
                },
              }),
              managerScope.length === 0
                ? null
                : h('div', { key: 'bulk', className: C + '-colmanager-bulk' }, [
                    h(
                      'button',
                      {
                        key: 'all',
                        type: 'button',
                        className: C + '-colmanager-bulk-btn',
                        'data-table-column-select-all': 'true',
                        disabled: managerAllShown,
                        onClick: selectAllManagerColumns,
                      },
                      t('tableSelectAllColumns'),
                    ),
                    h(
                      'button',
                      {
                        key: 'invert',
                        type: 'button',
                        className: C + '-colmanager-bulk-btn',
                        'data-table-column-invert': 'true',
                        onClick: invertManagerColumns,
                      },
                      t('tableInvertColumns'),
                    ),
                  ]),
              managerMatches.length === 0
                ? h('div', { key: 'empty', className: C + '-colmanager-empty' }, t('noMatch'))
                : h(
                    'div',
                    { key: 'list', className: C + '-colmanager-list' },
                    managerMatches.slice(0, managerLimit).map((column) => {
                      const isHidden = hidden.has(column.id);
                      const isReachable = reachableIds.has(column.id);
                      const isExpanded = expanded.has(column.id);
                      const isShown = isReachable && !isHidden;
                      const toggleTitle = isExpanded ? t('tableCollapseColumn') : t('tableExpandColumn');
                      return h(
                        'div',
                        {
                          key: column.id,
                          className: C + '-colmanager-item',
                          'data-col-manager-id': column.id,
                          'data-hidden': isHidden ? 'true' : 'false',
                          'data-reachable': isReachable ? 'true' : 'false',
                          style: { paddingLeft: Math.min(column.depth - 1, 10) * 12 + 'px' },
                        },
                        [
                          column.hasChildren
                            ? h(
                                'button',
                                {
                                  key: 'toggle',
                                  type: 'button',
                                  className: C + '-colmanager-toggle',
                                  'data-col-manager-toggle': column.id,
                                  'aria-expanded': isExpanded ? 'true' : 'false',
                                  'aria-label': toggleTitle + ': ' + column.label,
                                  title: toggleTitle + ': ' + column.label,
                                  onClick: () => toggleExpanded(column.id),
                                },
                                isExpanded ? '▾' : '▸',
                              )
                            : h('span', { key: 'toggle', className: C + '-colmanager-spacer', 'aria-hidden': true }),
                          h('input', {
                            key: 'check',
                            type: 'checkbox',
                            className: C + '-colmanager-check',
                            checked: isShown,
                            'data-col-manager-visible': column.id,
                            'aria-label': (isShown ? t('tableHideColumn') : t('tableShowColumn')) + ': ' + column.label,
                            onChange: (event) =>
                              setColumnVisible(column.id, !!(event && event.target && event.target.checked)),
                          }),
                          h(
                            'span',
                            {
                              key: 'label',
                              className: C + '-colmanager-label',
                              'data-col-manager-label': column.label,
                              title: isReachable ? column.label : column.label + ' — ' + t('tableColumnUnreachable'),
                            },
                            column.label,
                          ),
                          h(
                            'button',
                            {
                              key: 'copy',
                              type: 'button',
                              className: C + '-colmanager-copy',
                              'data-col-manager-copy': column.id,
                              title: t('tableCopyColumn') + ': ' + column.label,
                              'aria-label': t('tableCopyColumn') + ': ' + column.label,
                              onClick: () => copyColumnName(column.id),
                            },
                            copiedColumn === column.id ? '✓' : '⧉',
                          ),
                        ],
                      );
                    }),
                  ),
              managerMatches.length > managerLimit
                ? h(
                    'button',
                    {
                      key: 'more',
                      type: 'button',
                      className: C + '-btn',
                      'data-table-column-more': 'true',
                      onClick: () => setManagerLimit((value) => value + 200),
                    },
                    t('tableMore'),
                  )
                : null,
            ],
          )
        : null;
      const controls = h(
        'div',
        { className: C + '-table-controls', 'data-table-controls': 'true' },
        h(
          'div',
          { className: C + '-table-colmanager-wrap', ref: managerRef },
          h(
            'button',
            {
              type: 'button',
              className: C + '-btn',
              'data-table-column-manager': 'true',
              'aria-haspopup': 'dialog',
              'aria-expanded': managerOpen ? 'true' : 'false',
              title: t('tableManageColumns'),
              onClick: toggleManager,
            },
            t('tableManageColumns') + ' (' + displayColumns.length + '/' + info.columns.length + ')',
          ),
          managerPanel,
        ),
        h(
          'label',
          { className: C + '-table-persist', title: t('tablePersistHint') },
          h('input', {
            type: 'checkbox',
            checked: persistLayout,
            'data-table-persist-layout': 'true',
            'aria-label': t('tablePersistLayout'),
            onChange: toggleLayoutPersistence,
          }),
          h('span', null, t('tablePersistLayout')),
        ),
        h(
          'div',
          { className: C + '-table-export', 'data-table-export': 'true' },
          h(
            'select',
            {
              className: C + '-table-export-select',
              value: exportFormat,
              'data-table-export-format': 'true',
              'aria-label': t('tableExportFormat'),
              title: t('tableExportFormat'),
              onChange: (event) => {
                setExportFormat(event && event.target && event.target.value === 'tsv' ? 'tsv' : 'csv');
                setExportStatus(null);
              },
            },
            [h('option', { key: 'csv', value: 'csv' }, 'CSV'), h('option', { key: 'tsv', value: 'tsv' }, 'TSV')],
          ),
          h(
            'button',
            {
              type: 'button',
              className: C + '-btn',
              'data-table-export-copy': 'true',
              title: t('tableExportCopy') + ' ' + exportFormat.toUpperCase(),
              onClick: () => exportTable('copy'),
            },
            t('tableExportCopy') + ' ' + exportFormat.toUpperCase(),
          ),
          h(
            'button',
            {
              type: 'button',
              className: C + '-btn',
              'data-table-export-download': 'true',
              title: t('tableExportDownload') + ' ' + exportFormat.toUpperCase(),
              onClick: () => exportTable('download'),
            },
            t('tableExportDownload') + ' ' + exportFormat.toUpperCase(),
          ),
        ),
        hasColumnFilters
          ? h(
              'button',
              {
                type: 'button',
                className: C + '-btn ' + C + '-table-clear-filters',
                'data-table-clear-filters': 'true',
                onClick: clearColumnFilters,
              },
              t('tableClearFilters'),
            )
          : null,
        exportStatus
          ? h(
              'span',
              {
                className: C + '-table-export-status',
                'data-error': exportStatus.ok ? 'false' : 'true',
                'data-table-export-status': 'true',
                role: exportStatus.ok ? 'status' : 'alert',
              },
              t(exportStatus.key),
            )
          : null,
        layoutError
          ? h(
              'span',
              {
                className: C + '-table-export-status',
                'data-error': 'true',
                'data-layout-error': 'true',
                role: 'alert',
              },
              t('tableStorageError'),
            )
          : null,
      );
      const expandedColumns = expanded.size
        ? effectiveOrder
            .map((id) => columnById.get(id))
            .filter((column) => column && expanded.has(column.id) && reachableIds.has(column.id))
        : [];
      const expandedBar = expandedColumns.length
        ? h(
            'div',
            {
              className: C + '-table-expanded',
              'data-table-expanded': 'true',
              role: 'group',
              'aria-label': t('tableExpandedColumns'),
            },
            [
              h('span', { key: 'label', className: C + '-table-expanded-label' }, t('tableExpandedColumns')),
              ...expandedColumns.map((column) =>
                h(
                  'button',
                  {
                    key: column.id,
                    type: 'button',
                    className: C + '-table-expanded-chip',
                    'data-collapse-column': column.id,
                    title: t('tableCollapseColumn') + ': ' + column.label,
                    'aria-label': t('tableCollapseColumn') + ': ' + column.label,
                    onClick: () => toggleExpanded(column.id),
                  },
                  column.label,
                  h('span', { className: C + '-table-expanded-x', 'aria-hidden': true }, '×'),
                ),
              ),
            ],
          )
        : null;
      const headRow = h('tr', null, [
        h(
          'th',
          {
            key: '#',
            ref: (el) => setHeadRef('#', el),
            className: C + '-th ' + C + '-th-idx' + (lastPinnedId === null ? ' ' + C + '-pin-edge' : ''),
            scope: 'col',
            style:
              customWidths['#'] == null
                ? undefined
                : {
                    width: customWidths['#'] + 'px',
                    minWidth: customWidths['#'] + 'px',
                    maxWidth: customWidths['#'] + 'px',
                  },
          },
          '#',
          h('span', {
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
          }),
        ),
        ...displayColumns.map((column, index) =>
          tableHeadButton(
            column,
            sort,
            pinned.has(column.id),
            {
              offset: pinned.has(column.id) ? offsets.get(column.id) : null,
              pinEdge: column.id === lastPinnedId,
              dragging: dragId === column.id,
              drop: dropHint && dropHint.targetId === column.id ? (dropHint.before ? 'before' : 'after') : null,
              resizing: resizingId === column.id,
              width: customWidths[column.id] == null ? null : customWidths[column.id],
              filterValue: columnFilters[column.id] || '',
              filterActive: typeof columnFilters[column.id] === 'string' && columnFilters[column.id].trim().length > 0,
              filterOpen: filterOpenId === column.id,
              filterEnd: index === displayColumns.length - 1,
              expanded: expanded.has(column.id),
              copied: copiedColumn === column.id,
            },
            t,
            handlers,
          ),
        ),
      ]);
      const bodyRows = visible.map((row) =>
        h(
          'tr',
          {
            key: row.id,
            className: C + '-tr',
            'data-row': 'true',
          },
          [
            h(
              'td',
              {
                key: '#',
                className: C + '-td ' + C + '-td-idx' + (lastPinnedId === null ? ' ' + C + '-pin-edge' : ''),
                style:
                  customWidths['#'] == null
                    ? undefined
                    : {
                        width: customWidths['#'] + 'px',
                        minWidth: customWidths['#'] + 'px',
                        maxWidth: customWidths['#'] + 'px',
                      },
              },
              h(
                'button',
                {
                  type: 'button',
                  className: C + '-row-btn',
                  title: t('copyRow'),
                  'data-copied': copiedRow === row.id ? 'true' : 'false',
                  onClick: () => {
                    if (core.copy(JSON.stringify(row.value, null, 2))) setCopiedRow(row.id);
                  },
                },
                copiedRow === row.id ? '✓' : String(row.index),
              ),
            ),
            ...displayColumns.map((column) => {
              const cell = row.cells.get(column.id);
              const cellPinned = pinned.has(column.id);
              const cellClass =
                C +
                '-td' +
                (cellPinned ? ' ' + C + '-td-pin' : '') +
                (column.id === lastPinnedId ? ' ' + C + '-pin-edge' : '');
              const customWidth = customWidths[column.id];
              const cellStyle =
                cellPinned || customWidth != null
                  ? Object.assign(
                      {},
                      cellPinned ? { left: offsets.get(column.id) + 'px' } : null,
                      customWidth == null
                        ? null
                        : { width: customWidth + 'px', minWidth: customWidth + 'px', maxWidth: customWidth + 'px' },
                    )
                  : undefined;
              if (!cell) {
                return h(
                  'td',
                  { key: column.id, className: cellClass, style: cellStyle },
                  h('span', { className: C + '-table-empty' }, '—'),
                );
              }
              const container = isContainer(cell);
              if (container) {
                const count = cell.kind === 'array' ? cell.value.length : Object.keys(cell.value).length;
                const preview = containerPreview(cell.value, cell.kind);
                const subtable = typeof onOpenChild === 'function' && cachedIsObjectArray(tree, cell);
                return h(
                  'td',
                  {
                    key: column.id,
                    className: cellClass,
                    style: cellStyle,
                  },
                  h(
                    'button',
                    {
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
                    h(
                      'span',
                      { className: C + '-table-cell-kind' },
                      subtable ? '▦' : cell.kind === 'array' ? '[…]' : '{…}',
                    ),
                    h(
                      'span',
                      { className: C + '-table-cell-count' },
                      count + ' ' + t(cell.kind === 'array' ? 'tableItems' : 'tableFields'),
                    ),
                    preview ? h('span', { className: C + '-table-cell-preview' }, preview) : null,
                  ),
                );
              }
              return h(
                'td',
                {
                  key: column.id,
                  className: cellClass,
                  style: cellStyle,
                  title: tableCellTitle(cell),
                },
                h(
                  'span',
                  {
                    className: C + '-prim' + (container ? ' ' + C + '-table-container' : ''),
                    'data-kind': cell.kind,
                  },
                  tableCellText(cell),
                ),
              );
            }),
          ],
        ),
      );
      if (!bodyRows.length && (filteredRowIds || hasColumnFilters)) {
        bodyRows.push(
          h(
            'tr',
            { key: '__no_match', className: C + '-tr ' + C + '-table-nomatch' },
            h(
              'td',
              { className: C + '-td', colSpan: displayColumns.length + 1, 'data-table-no-match': 'true' },
              t('noMatch'),
            ),
          ),
        );
      }
      const table = h(
        'div',
        { className: C + '-table-wrap', ref: tableWrapRef },
        h('table', { className: C + '-table' }, h('thead', null, headRow), h('tbody', null, bodyRows)),
      );
      const rowCounts = [visible.length];
      if (columnFilteredRows.length !== rowSource.length) rowCounts.push(columnFilteredRows.length);
      if (filteredRowIds) rowCounts.push(rowSource.length);
      rowCounts.push(info.rows.length);
      const foot = h(
        'div',
        { className: C + '-table-foot' },
        h('span', null, rowCounts.join(' / ') + ' ' + t('tableRows')),
        sortedRows.length > visible.length
          ? h(
              'button',
              {
                type: 'button',
                className: C + '-btn',
                onClick: () => setLimit((value) => value + 200),
              },
              t('tableMore'),
            )
          : null,
      );
      const detailPath = detail ? nodePath(tree, detail.node) : '';
      const detailPretty = detail ? JSON.stringify(detail.node.value, null, 2) : '';
      const detailView = detail
        ? h(
            'div',
            {
              className: C + '-table-detail',
              role: 'dialog',
              'aria-modal': 'true',
              'aria-label': t('tableCellDetails'),
              'data-table-detail': 'true',
              onClick: () => setDetail(null),
            },
            h(
              'div',
              {
                className: C + '-detail-panel',
                onClick: (event) => {
                  if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
                },
              },
              h(
                'div',
                { className: C + '-detail-head' },
                h(
                  'div',
                  { className: C + '-detail-title' },
                  h('span', null, t('tableCellDetails') + ' · ' + detail.column),
                  h('span', { className: C + '-detail-path', title: detailPath }, detailPath),
                ),
                h(
                  'div',
                  { className: C + '-detail-actions' },
                  h(
                    'button',
                    {
                      type: 'button',
                      className: C + '-copy',
                      title: t('copyJson'),
                      'data-detail-copy': 'true',
                      onClick: () => {
                        if (core.copy(detailPretty)) setCopiedDetail(true);
                      },
                    },
                    copiedDetail ? t('copied') : t('copyJson'),
                  ),
                  onReveal
                    ? h(
                        'button',
                        {
                          type: 'button',
                          className: C + '-copy',
                          title: t('locateTree'),
                          'data-detail-reveal': 'true',
                          onClick: () => {
                            const id = detail.node.id;
                            setDetail(null);
                            onReveal(id);
                          },
                        },
                        t('locateTree'),
                      )
                    : null,
                  h(
                    'button',
                    {
                      type: 'button',
                      className: C + '-copy',
                      title: t('close'),
                      'aria-label': t('close'),
                      'data-detail-close': 'true',
                      onClick: () => setDetail(null),
                    },
                    '×',
                  ),
                ),
              ),
              h('pre', { className: C + '-detail-json' }, highlightJson(detailPretty)),
            ),
          )
        : null;
      return h(
        'div',
        { className: C + '-table-panel', 'data-table': 'true' },
        head,
        controls,
        expandedBar,
        table,
        foot,
        detailView,
      );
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
      return h(
        'button',
        {
          type: 'button',
          className: C + '-table-rowbtn',
          title: label,
          'aria-label': label,
          tabIndex: -1,
          onClick: (event) => {
            if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
            if (typeof core.enterView === 'function') core.enterView('table', node.id);
          },
        },
        tableGlyph(),
      );
    }

    function TableViewMode(props) {
      const { tree, core, t, onExit, filter } = props;
      const filterMatches = filter && filter.matches instanceof Set ? filter.matches : null;
      const [rootId] = useState(() => {
        const candidate = pluginTableCandidate(core);
        return candidate ? candidate.id : -1;
      });
      const [stack, setStack] = useState(() => (rootId >= 0 ? [rootId] : []));
      const rootNode =
        rootId >= 0 && tree && tree.nodes[rootId] && cachedIsObjectArray(tree, tree.nodes[rootId])
          ? tree.nodes[rootId]
          : null;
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
      return h(
        'div',
        { className: C + '-table-stack' },
        chain.map((id, index) => {
          const node = tree.nodes[id];
          if (!node || !cachedIsObjectArray(tree, node)) return null;
          const active = index === chain.length - 1;
          return h(
            'div',
            {
              key: id + ':' + index,
              className: C + '-table-pane',
              'data-active': active ? 'true' : 'false',
              'aria-hidden': active ? undefined : 'true',
            },
            h(TableView, {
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
            }),
          );
        }),
      );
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
.${C}-table-colmanager-wrap{position:relative;display:inline-flex;flex:none}
.${C}-colmanager{position:absolute;top:calc(100% + 4px);left:0;z-index:12;display:flex;flex-direction:column;gap:6px;box-sizing:border-box;width:min(360px,80vw);max-height:min(420px,60vh);padding:8px;border:1px solid var(--jt-border-l1);border-radius:6px;background:var(--jt-bg-base);box-shadow:0 6px 18px rgba(0,0,0,.18);color:var(--jt-label-primary);font-size:11px;white-space:normal}
.${C}-colmanager-search{flex:none;box-sizing:border-box;width:100%;height:24px;border:1px solid var(--jt-border-l1);border-radius:4px;background:var(--jt-bg-base);color:var(--jt-label-primary);font:inherit;font-size:11px;padding:2px 6px}
.${C}-colmanager-search:focus{outline:2px solid var(--jt-brand-primary);outline-offset:-1px}
.${C}-colmanager-bulk{flex:none;display:flex;gap:4px}
.${C}-colmanager-bulk-btn{flex:1 1 0;height:22px;padding:0 8px;border:1px solid var(--jt-border-l1);border-radius:4px;background:var(--jt-bg-base);color:var(--jt-label-primary);font:inherit;font-size:10.5px;cursor:pointer;white-space:nowrap}
.${C}-colmanager-bulk-btn:not(:disabled):hover{background:var(--jt-bg-layer-2)}
.${C}-colmanager-bulk-btn:disabled{opacity:.45;cursor:default}
.${C}-colmanager-bulk-btn:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:1px}
.${C}-colmanager-list{flex:1 1 auto;min-height:0;overflow:auto;display:flex;flex-direction:column;gap:1px}
.${C}-colmanager-empty{padding:8px 4px;color:var(--jt-label-tertiary)}
.${C}-colmanager-item{display:flex;align-items:center;gap:4px;min-width:0;padding:2px 4px;border-radius:4px}
.${C}-colmanager-item:hover{background:var(--jt-bg-layer-2)}
.${C}-colmanager-item[data-reachable="false"] .${C}-colmanager-label{color:var(--jt-label-tertiary)}
.${C}-colmanager-toggle,.${C}-colmanager-copy{flex:none;display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;padding:0;border:0;border-radius:4px;background:transparent;color:var(--jt-label-tertiary);font:inherit;font-size:10px;line-height:1;cursor:pointer}
.${C}-colmanager-toggle:hover,.${C}-colmanager-copy:hover{color:var(--jt-label-primary);background:var(--jt-bg-layer-2)}
.${C}-colmanager-toggle:focus-visible,.${C}-colmanager-copy:focus-visible{outline:1px solid var(--jt-brand-primary);outline-offset:-1px}
.${C}-colmanager-spacer{flex:none;display:inline-block;width:20px;height:20px}
.${C}-colmanager-check{flex:none;margin:0;accent-color:var(--jt-brand-primary)}
.${C}-colmanager-label{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:10.5px;text-align:left}
.${C}-table-expanded{display:flex;align-items:center;flex-wrap:wrap;gap:4px;padding:4px 10px;border-bottom:1px solid var(--jt-border-l1);font-size:10.5px;color:var(--jt-label-tertiary)}
.${C}-table-expanded-label{flex:none;margin-right:2px}
.${C}-table-expanded-chip{display:inline-flex;align-items:center;gap:3px;max-width:240px;padding:1px 6px;border:1px solid var(--jt-border-l1);border-radius:10px;background:var(--jt-bg-layer-2);color:var(--jt-label-secondary);font:inherit;font-size:10px;line-height:16px;cursor:pointer;white-space:nowrap}
.${C}-table-expanded-chip:hover{color:var(--jt-label-primary);border-color:var(--jt-brand-primary)}
.${C}-table-expanded-chip:focus-visible{outline:1px solid var(--jt-brand-primary);outline-offset:1px}
.${C}-table-expanded-x{font-size:11px;line-height:1;color:var(--jt-label-tertiary)}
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
.${C}-th-btn{display:flex;align-items:center;gap:4px;flex:1 1 auto;min-width:0;border:0;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:11px;font-weight:600;padding:6px 4px 6px 6px;cursor:pointer;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.${C}-th-label{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:left}
.${C}-th-btn:hover{color:var(--jt-label-primary);background:var(--jt-bg-layer-2)}
.${C}-th-sort-btn{flex:none;display:inline-flex;align-items:center;justify-content:center;width:20px;height:22px;padding:0;border:0;border-radius:4px;background:transparent;color:var(--jt-label-tertiary);font:inherit;font-size:11px;line-height:1;cursor:pointer}
.${C}-th-sort-btn:hover{color:var(--jt-label-primary);background:var(--jt-bg-layer-2)}
.${C}-th-sort-btn:focus-visible{outline:1px solid var(--jt-brand-primary);outline-offset:-1px}
.${C}-th-sort-btn[aria-pressed="true"]{color:var(--jt-brand-primary);font-weight:700}
.${C}-th-tools{flex:none;display:flex;align-items:center;padding-right:4px;opacity:.55}
.${C}-th-tools-active{opacity:1}
.${C}-th:hover .${C}-th-tools,.${C}-th:focus-within .${C}-th-tools{opacity:1}
.${C}-th-filter-btn{position:relative;display:inline-flex;align-items:center;justify-content:center;width:20px;height:22px;padding:0;border:0;border-radius:4px;background:transparent;color:var(--jt-label-tertiary);font:inherit;line-height:1;cursor:pointer}
.${C}-th-filter-btn:hover{color:var(--jt-label-primary);background:var(--jt-bg-layer-2)}
.${C}-th-filter-btn:focus-visible{outline:1px solid var(--jt-brand-primary);outline-offset:-1px}
.${C}-th-filter-btn[data-active="true"]{color:var(--jt-brand-primary)}
.${C}-th-filter-btn[data-active="true"]::after{content:'';position:absolute;top:3px;right:3px;width:4px;height:4px;border-radius:50%;background:var(--jt-brand-primary)}
.${C}-th-pin-btn,.${C}-th-grip{display:inline-flex;align-items:center;justify-content:center;width:20px;height:22px;padding:0;border:0;border-radius:4px;background:transparent;color:var(--jt-label-tertiary);font:inherit;font-size:10px;line-height:1;cursor:pointer}
.${C}-th-expand-btn{flex:none;display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;margin-left:2px;padding:0;border:0;border-radius:4px;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:13px;line-height:1;cursor:pointer}
.${C}-th-expand-btn:hover{color:var(--jt-brand-primary);background:var(--jt-bg-layer-2)}
.${C}-th-expand-btn:focus-visible{outline:1px solid var(--jt-brand-primary);outline-offset:-1px}
.${C}-th-copy-btn{flex:none;display:inline-flex;align-items:center;justify-content:center;width:20px;height:22px;padding:0;border:0;border-radius:4px;background:transparent;color:var(--jt-label-tertiary);font:inherit;font-size:11px;line-height:1;cursor:pointer}
.${C}-th-copy-btn:hover,.${C}-th-pin-btn:hover,.${C}-th-grip:hover{color:var(--jt-label-primary);background:var(--jt-bg-layer-2)}
.${C}-th-copy-btn:focus-visible,.${C}-th-pin-btn:focus-visible,.${C}-th-grip:focus-visible{outline:1px solid var(--jt-brand-primary);outline-offset:-1px}
.${C}-th-expand-btn[aria-expanded="true"]{color:var(--jt-brand-primary)}
.${C}-th-pin .${C}-th-pin-btn{color:var(--jt-brand-primary);opacity:1}
.${C}-th-grip{cursor:grab;touch-action:none;letter-spacing:-1px}
.${C}-th-grip:active{cursor:grabbing}
.${C}-th-resize{position:absolute;top:0;right:-3px;bottom:0;width:7px;cursor:col-resize;touch-action:none;z-index:4}
.${C}-th-resize::after{content:'';position:absolute;top:5px;bottom:5px;left:3px;width:1px;background:transparent;transition:background-color .12s ease}
.${C}-th:last-child .${C}-th-resize{right:0}
.${C}-th:last-child .${C}-th-resize::after{left:auto;right:0}
.${C}-th:last-child.${C}-pin-edge::after{right:0}
.${C}-th:last-child.${C}-th-drop-after::before{right:0}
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
      render: (context) =>
        h(TableViewMode, {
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
      render: (context) =>
        h(TableRowButton, {
          core,
          node: context.node,
          t: context.t,
        }),
    });

    return () => {
      try {
        stopRowAction();
      } catch (error) {
        /* ignore */
      }
      try {
        stopMode();
      } catch (error) {
        /* ignore */
      }
    };
  },
};
