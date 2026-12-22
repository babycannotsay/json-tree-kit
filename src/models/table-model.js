/* Pure table model for the bundled table view. The schema is a tree of every
   object field path (not a pre-flattened leaf list), so object columns can be
   expanded on demand without a depth or column-count ceiling. Row cells are
   resolved lazily from the source tree; only requested cells are cached. */

function isObjectArray(tree, node) {
  if (!tree || !node || node.kind !== 'array') return false;
  const ids = node.childIds;
  if (!ids || ids.length === 0) return false;
  for (let i = 0; i < ids.length; i++) {
    const child = tree.nodes[ids[i]];
    if (!child || child.kind !== 'object') return false;
  }
  return true;
}

function isContainer(node) {
  return !!node && (node.kind === 'object' || node.kind === 'array');
}

function nodePath(tree, node) {
  const chain = [];
  let current = node;
  while (current && current.parentId >= 0) {
    chain.push(current);
    current = tree.nodes[current.parentId];
  }
  chain.reverse();
  let out = '';
  for (let i = 0; i < chain.length; i++) {
    const item = chain[i];
    if (item.inArray) {
      out += '[' + item.key + ']';
    } else {
      const key = String(item.key);
      if (/^[A-Za-z_$][\w$]*$/.test(key)) out += (out ? '.' : '') + key;
      else out += '[' + JSON.stringify(key) + ']';
    }
  }
  return out || '$';
}

function columnId(path) {
  return 'p:' + JSON.stringify(path);
}

export function columnLabel(path) {
  let out = '';
  for (let i = 0; i < path.length; i++) {
    const key = path[i];
    const simple = /^[A-Za-z_$][\w$]*$/.test(key);
    if (simple) out += (out ? '.' : '') + key;
    else out += '[' + JSON.stringify(key) + ']';
  }
  return out;
}

function buildColumn(path, parentId) {
  return {
    id: columnId(path),
    path: path.slice(),
    label: columnLabel(path),
    depth: path.length,
    parentId: parentId == null ? null : parentId,
    parentPath: path.length > 1 ? path.slice(0, -1) : null,
    sortable: true,
  };
}

/* Map-compatible lazy cell access. Top-level fields are cached eagerly; a
   nested column is resolved by walking the row's tree nodes only when read,
   so a wide/deep schema does not allocate a dense rows × columns matrix. */
class TableRowCells extends Map {
  constructor(tree, rowNodeId) {
    super();
    this.tree = tree;
    this.rowNodeId = rowNodeId;
  }

  resolve(id) {
    if (typeof id !== 'string' || id.indexOf('p:') !== 0) return undefined;
    let path;
    try {
      path = JSON.parse(id.slice(2));
    } catch (error) {
      return undefined;
    }
    if (!Array.isArray(path) || path.length === 0) return undefined;
    let current = this.tree && this.tree.nodes ? this.tree.nodes[this.rowNodeId] : null;
    for (let i = 0; i < path.length; i++) {
      if (!current || current.kind !== 'object' || !current.childIds) return undefined;
      const key = path[i];
      if (typeof key !== 'string') return undefined;
      let next;
      for (let j = 0; j < current.childIds.length; j++) {
        const child = this.tree.nodes[current.childIds[j]];
        if (child && !child.inArray && String(child.key) === key) {
          next = child;
          break;
        }
      }
      if (!next) return undefined;
      current = next;
    }
    return current;
  }

  get(id) {
    if (super.has(id)) return super.get(id);
    const node = this.resolve(id);
    if (node) super.set(id, node);
    return node;
  }

  has(id) {
    return this.get(id) !== undefined;
  }
}

export function buildTableModel(tree, arrayNode) {
  const rowIds = (arrayNode && arrayNode.childIds) || [];
  const root = { path: [], children: new Map() };
  const rows = rowIds.map((id, index) => {
    const rowNode = tree.nodes[id];
    const cells = rowNode && rowNode.kind === 'object' ? new TableRowCells(tree, rowNode.id) : new Map();
    return {
      index,
      id: rowNode ? rowNode.id : id,
      value: rowNode ? rowNode.value : undefined,
      cells,
    };
  });

  /* Discover the schema once per row in pre-order. A stack keeps this safe for
     arbitrarily deep object nesting and preserves source key order. */
  for (let rowIndex = 0; rowIndex < rowIds.length; rowIndex++) {
    const rowNode = tree.nodes[rowIds[rowIndex]];
    if (!rowNode || rowNode.kind !== 'object') continue;
    const cells = rows[rowIndex].cells;
    const stack = [];
    const topIds = rowNode.childIds || [];
    for (let i = topIds.length - 1; i >= 0; i--) {
      const field = tree.nodes[topIds[i]];
      if (field && !field.inArray) stack.push({ field, parent: root, top: true });
    }
    while (stack.length) {
      const item = stack.pop();
      const field = item.field;
      const key = String(field.key);
      let child = item.parent.children.get(key);
      if (!child) {
        child = {
          id: columnId(item.parent.path.concat(key)),
          key,
          path: item.parent.path.concat(key),
          children: new Map(),
          presentRows: 0,
          objectRows: 0,
          nonObjectRows: 0,
        };
        item.parent.children.set(key, child);
      }
      child.presentRows++;
      if (field.kind === 'object') {
        child.objectRows++;
        const childIds = field.childIds || [];
        for (let i = childIds.length - 1; i >= 0; i--) {
          const nested = tree.nodes[childIds[i]];
          if (nested && !nested.inArray) stack.push({ field: nested, parent: child, top: false });
        }
      } else {
        child.nonObjectRows++;
      }
      if (item.top && typeof cells.set === 'function') cells.set(child.id, field);
    }
  }

  const columns = [];
  const columnById = new Map();
  const rootSchemas = Array.from(root.children.values());
  const stack = [];
  for (let i = rootSchemas.length - 1; i >= 0; i--) stack.push({ schema: rootSchemas[i], parentId: null });
  while (stack.length) {
    const item = stack.pop();
    const schema = item.schema;
    const childSchemas = Array.from(schema.children.values());
    const childIds = childSchemas.map((child) => child.id);
    const hasChildren = childIds.length > 0;
    const pureObject = hasChildren && schema.objectRows > 0 && schema.nonObjectRows === 0;
    const column = Object.assign(buildColumn(schema.path, item.parentId), {
      kind: hasChildren ? (pureObject ? 'object' : 'mixed') : 'leaf',
      hasChildren,
      expandable: hasChildren,
      pureObject,
      childIds,
      objectRows: schema.objectRows,
      nonObjectRows: schema.nonObjectRows,
      presentRows: schema.presentRows,
    });
    columns.push(column);
    columnById.set(column.id, column);
    for (let i = childSchemas.length - 1; i >= 0; i--) {
      stack.push({ schema: childSchemas[i], parentId: column.id });
    }
  }

  return {
    columns,
    roots: rootSchemas.map((schema) => schema.id),
    rows,
    columnById,
    truncated: false,
  };
}

export function tableSortValue(node) {
  if (!node) return { missing: true, type: 0, value: '' };
  if (node.kind === 'number') return { missing: false, type: 1, value: node.value };
  if (node.kind === 'boolean') return { missing: false, type: 2, value: node.value ? 1 : 0 };
  if (node.kind === 'null') return { missing: false, type: 3, value: '' };
  if (node.kind === 'array' || node.kind === 'object') {
    const count =
      node.kind === 'array'
        ? Array.isArray(node.value)
          ? node.value.length
          : 0
        : node.value && typeof node.value === 'object'
          ? Object.keys(node.value).length
          : 0;
    return { missing: false, type: node.kind === 'array' ? 5 : 6, value: count };
  }
  const text = node.kind === 'string' ? JSON.stringify(node.value) : String(node.value);
  return { missing: false, type: 4, value: text.toLowerCase() };
}

export function compareTableRows(a, b, sortKey) {
  const av = tableSortValue(a.cells.get(sortKey));
  const bv = tableSortValue(b.cells.get(sortKey));
  if (av.missing && bv.missing) return 0;
  if (av.missing) return 1;
  if (bv.missing) return -1;
  if (av.type !== bv.type) return av.type - bv.type;
  if (av.type === 4) {
    return String(av.value).localeCompare(String(bv.value), undefined, { numeric: true, sensitivity: 'base' });
  }
  if (av.value < bv.value) return -1;
  if (av.value > bv.value) return 1;
  return 0;
}

export function sortTableRows(rows, sortKey, dir) {
  if (!sortKey) return rows.slice();
  const direction = dir === -1 ? -1 : 1;
  const list = rows.slice();
  list.sort((a, b) => {
    const aMissing = !a.cells.get(sortKey);
    const bMissing = !b.cells.get(sortKey);
    if (aMissing !== bMissing) return aMissing ? 1 : -1;
    const result = compareTableRows(a, b, sortKey);
    if (result !== 0) return result * direction;
    return a.index - b.index;
  });
  return list;
}

function rowCell(row, id) {
  const cells = row && row.cells;
  if (!cells) return undefined;
  if (typeof cells.get === 'function') return cells.get(id);
  return cells[id];
}

/* Text used by the per-column filter boxes. Strings are matched without their
   JSON quotes so typing "alpha" or "true" behaves like the visible value. */
export function tableCellSearchText(node) {
  if (!node) return '';
  if (node.kind === 'null') return 'null';
  if (node.kind === 'object' || node.kind === 'array') {
    try {
      const compact = JSON.stringify(node.value);
      return compact == null ? '' : compact;
    } catch (error) {
      return '';
    }
  }
  return node.value == null ? '' : String(node.value);
}

export function filterTableRows(rows, filters, options) {
  const list = Array.isArray(rows) ? rows : [];
  if (!filters || typeof filters !== 'object') return list.slice();
  const caseSensitive = !!(options && options.caseSensitive);
  const active = [];
  for (const id of Object.keys(filters)) {
    const value = filters[id];
    if (typeof value !== 'string') continue;
    const needle = value.trim();
    if (!needle) continue;
    active.push({ id, needle: caseSensitive ? needle : needle.toLowerCase() });
  }
  if (active.length === 0) return list.slice();
  return list.filter((row) => {
    for (let i = 0; i < active.length; i++) {
      const filter = active[i];
      let text = tableCellSearchText(rowCell(row, filter.id));
      if (!caseSensitive) text = text.toLowerCase();
      if (text.indexOf(filter.needle) < 0) return false;
    }
    return true;
  });
}

function tableExportCell(node) {
  if (!node) return '';
  if (node.kind === 'null') return 'null';
  if (node.kind === 'object' || node.kind === 'array') {
    try {
      const compact = JSON.stringify(node.value);
      return compact == null ? '' : compact;
    } catch (error) {
      return '';
    }
  }
  return node.value == null ? '' : String(node.value);
}

function delimitedTableCell(value, delimiter) {
  const text = value == null ? '' : String(value);
  if (text.indexOf(delimiter) >= 0 || /["\r\n]/.test(text)) {
    return '"' + text.replace(/"/g, '""') + '"';
  }
  return text;
}

/* Serialize exactly the rows and columns supplied by the caller. The table
   view supplies every sorted/filtered row (not just the rendered page) and
   its effective column order, including pinned-first order. */
export function serializeTableRows(rows, columns, format) {
  const delimiter = format === 'tsv' ? '\t' : ',';
  const list = (columns || [])
    .map((column) => (typeof column === 'string' ? { id: column, label: column } : column))
    .filter(Boolean);
  if (list.length === 0) return '';
  const lines = [
    list
      .map((column) => delimitedTableCell(column.label != null ? column.label : column.id, delimiter))
      .join(delimiter),
  ];
  for (const row of rows || []) {
    lines.push(
      list.map((column) => delimitedTableCell(tableExportCell(rowCell(row, column.id)), delimiter)).join(delimiter),
    );
  }
  return lines.join('\n');
}

/* Validate a stored column layout against every schema column that exists now.
   Unknown columns are dropped, pinned columns are moved to the front, widths
   are clamped to the resize range, and visibility/expansion only keep valid
   ids. Older layouts without hidden/expanded remain loadable. */
export function normalizeTableLayout(raw, columns) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const order = reconcileColumnOrder(columns, Array.isArray(raw.order) ? raw.order : []);
  const available = new Set(order);
  const byId = new Map();
  for (const column of columns || []) {
    if (column && typeof column === 'object') byId.set(column.id, column);
  }
  const pinnedSet = new Set();
  const rawPinned = Array.isArray(raw.pinned) ? raw.pinned : [];
  for (let i = 0; i < rawPinned.length; i++) {
    const id = rawPinned[i];
    if (available.has(id)) pinnedSet.add(id);
  }
  const finalOrder = order.filter((id) => pinnedSet.has(id)).concat(order.filter((id) => !pinnedSet.has(id)));
  const pinned = finalOrder.filter((id) => pinnedSet.has(id));
  const widths = {};
  const rawWidths = raw.widths;
  if (rawWidths && typeof rawWidths === 'object' && !Array.isArray(rawWidths)) {
    for (const id of Object.keys(rawWidths)) {
      if (id !== '#' && !available.has(id)) continue;
      const width = rawWidths[id];
      if (typeof width !== 'number' || !Number.isFinite(width)) continue;
      widths[id] = Math.max(56, Math.min(900, Math.round(width)));
    }
  }
  const hiddenSet = new Set();
  if (Array.isArray(raw.hidden)) {
    for (const id of raw.hidden) {
      if (available.has(id)) hiddenSet.add(id);
    }
  }
  const expandedSet = new Set();
  if (Array.isArray(raw.expanded)) {
    for (const id of raw.expanded) {
      const column = byId.get(id);
      if (available.has(id) && column && column.hasChildren) expandedSet.add(id);
    }
  }
  const hidden = finalOrder.filter((id) => hiddenSet.has(id));
  const expanded = finalOrder.filter((id) => expandedSet.has(id));
  return { order: finalOrder, pinned, widths, hidden, expanded };
}

/* Turn the full schema order into the columns actually shown. An expanded
   pure-object column is replaced by its direct children; a mixed column
   stays visible next to its children so scalar values are not lost. Hidden
   ancestors hide their whole branch, and descendants of a collapsed branch
   are unreachable until that branch is expanded again. */
export function resolveVisibleColumns(columns, layout) {
  const list = Array.isArray(columns) ? columns : [];
  const byId = new Map();
  for (const column of list) {
    if (column && typeof column === 'object') byId.set(column.id, column);
  }
  const order = reconcileColumnOrder(list, layout && Array.isArray(layout.order) ? layout.order : []);
  const hidden =
    layout && layout.hidden instanceof Set
      ? layout.hidden
      : new Set(layout && Array.isArray(layout.hidden) ? layout.hidden : []);
  const expanded =
    layout && layout.expanded instanceof Set
      ? layout.expanded
      : new Set(layout && Array.isArray(layout.expanded) ? layout.expanded : []);
  const visible = [];
  const reachable = [];
  for (const id of order) {
    const column = byId.get(id);
    if (!column) continue;
    let enabled = !hidden.has(id);
    let parentId = column.parentId;
    while (enabled && parentId != null) {
      const parent = byId.get(parentId);
      if (!parent || hidden.has(parent.id) || !expanded.has(parent.id)) {
        enabled = false;
        break;
      }
      parentId = parent.parentId;
    }
    if (!enabled) continue;
    reachable.push(column);
    if (!(column.hasChildren && column.pureObject && expanded.has(id))) visible.push(column);
  }
  return { visible, reachable };
}

function managerLayout(columns, layout) {
  const list = Array.isArray(columns) ? columns : [];
  const byId = new Map();
  for (const column of list) {
    if (column && typeof column === 'object') byId.set(column.id, column);
  }
  const hidden =
    layout && layout.hidden instanceof Set
      ? new Set(layout.hidden)
      : new Set(layout && Array.isArray(layout.hidden) ? layout.hidden : []);
  const expanded =
    layout && layout.expanded instanceof Set
      ? new Set(layout.expanded)
      : new Set(layout && Array.isArray(layout.expanded) ? layout.expanded : []);
  return { list, byId, hidden, expanded };
}

function showBranch(column, byId, hidden, expanded) {
  hidden.delete(column.id);
  let parentId = column.parentId;
  while (parentId != null) {
    const parent = byId.get(parentId);
    if (!parent) break;
    hidden.delete(parent.id);
    expanded.add(parent.id);
    parentId = parent.parentId;
  }
}

/* Bulk manager actions. `ids` are the manager rows the action covers: every
   listed column for Select all, or only the label matches while searching.
   Showing a column makes its ancestor chain visible and expanded, the same
   contract a single checkbox has; inverting hides the reachable rows first
   and then restores the ancestors of every row that was turned on, so a
   hidden parent never wins over a child the user just selected. */
export function showAllColumns(columns, layout, ids) {
  const { byId, hidden, expanded } = managerLayout(columns, layout);
  for (const id of Array.isArray(ids) ? ids : []) {
    const column = byId.get(id);
    if (column) showBranch(column, byId, hidden, expanded);
  }
  return { hidden, expanded };
}

export function invertColumnsVisibility(columns, layout, ids) {
  const { list, byId, hidden, expanded } = managerLayout(columns, layout);
  const { reachable } = resolveVisibleColumns(list, { hidden, expanded });
  const shown = new Set(reachable.map((column) => column.id));
  const turningOn = [];
  for (const id of Array.isArray(ids) ? ids : []) {
    const column = byId.get(id);
    if (!column) continue;
    if (shown.has(id)) hidden.add(id);
    else turningOn.push(column);
  }
  for (const column of turningOn) showBranch(column, byId, hidden, expanded);
  return { hidden, expanded };
}

export function reconcileColumnOrder(columns, order) {
  const natural = (columns || []).map((column) => (typeof column === 'string' ? column : column.id));
  const available = new Set(natural);
  const seen = new Set();
  const out = [];
  const ids = order || [];
  for (let i = 0; i < ids.length; i++) {
    const id = ids[i];
    if (available.has(id) && !seen.has(id)) {
      seen.add(id);
      out.push(id);
    }
  }
  for (let i = 0; i < natural.length; i++) {
    const id = natural[i];
    if (!seen.has(id)) {
      seen.add(id);
      out.push(id);
    }
  }
  return out;
}

export function toggleColumnPinned(order, pinned, id) {
  const nextOrder = (order || []).slice();
  const nextPinned = new Set(pinned || []);
  const index = nextOrder.indexOf(id);
  if (index < 0) return { order: nextOrder, pinned: nextPinned };
  nextOrder.splice(index, 1);
  const wasPinned = nextPinned.has(id);
  if (wasPinned) nextPinned.delete(id);
  else nextPinned.add(id);
  let boundary = 0;
  for (let i = 0; i < nextOrder.length; i++) {
    if (nextPinned.has(nextOrder[i])) boundary++;
    else break;
  }
  nextOrder.splice(boundary, 0, id);
  return { order: nextOrder, pinned: nextPinned };
}

export function moveColumn(order, id, targetId, before) {
  const next = (order || []).slice();
  const from = next.indexOf(id);
  if (from < 0 || id === targetId || next.indexOf(targetId) < 0) return next;
  next.splice(from, 1);
  const at = next.indexOf(targetId);
  next.splice(before ? at : at + 1, 0, id);
  return next;
}

export function moveColumnWithinGroup(order, pinned, id, step) {
  const next = (order || []).slice();
  const pinnedSet = pinned instanceof Set ? pinned : new Set(pinned || []);
  const from = next.indexOf(id);
  if (from < 0) return next;
  const isPinned = pinnedSet.has(id);
  const group = [];
  for (let i = 0; i < next.length; i++) {
    if (pinnedSet.has(next[i]) === isPinned) group.push(i);
  }
  const position = group.indexOf(from);
  if (position < 0) return next;
  const targetPosition = position + (step < 0 ? -1 : 1);
  if (targetPosition < 0 || targetPosition >= group.length) return next;
  const targetIndex = group[targetPosition];
  const temp = next[from];
  next[from] = next[targetIndex];
  next[targetIndex] = temp;
  return next;
}

export { isObjectArray, isContainer, nodePath, columnId };
