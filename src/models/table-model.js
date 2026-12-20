/* Pure table model for the bundled table view: derives flat leaf columns
   from an array of objects (expanding pure object columns and keeping mixed
   parents), sorts rows, and manages column order/pinning. */

export const TABLE_MAX_DEPTH = 4;
export const TABLE_MAX_COLUMNS = 100;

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

function columnLabel(path) {
  let out = '';
  for (let i = 0; i < path.length; i++) {
    const key = path[i];
    const simple = /^[A-Za-z_$][\w$]*$/.test(key);
    if (simple) out += (out ? '.' : '') + key;
    else out += '[' + JSON.stringify(key) + ']';
  }
  return out;
}

function buildColumn(path) {
  return {
    id: columnId(path),
    path: path.slice(),
    label: columnLabel(path),
    depth: path.length,
    parentPath: path.length > 1 ? path.slice(0, -1) : null,
    sortable: true,
  };
}

export function buildTableModel(tree, arrayNode, options) {
  const maxDepth =
    options && Number.isInteger(options.maxDepth) && options.maxDepth > 0 ? options.maxDepth : TABLE_MAX_DEPTH;
  const maxColumns =
    options && Number.isInteger(options.maxColumns) && options.maxColumns > 0 ? options.maxColumns : TABLE_MAX_COLUMNS;
  const rowIds = (arrayNode && arrayNode.childIds) || [];
  const root = { path: [], children: new Map() };

  function addFields(rowIndex, objectNode, parent, depth) {
    const ids = (objectNode && objectNode.childIds) || [];
    for (let i = 0; i < ids.length; i++) {
      const field = tree.nodes[ids[i]];
      if (!field) continue;
      const key = String(field.key);
      let child = parent.children.get(key);
      if (!child) {
        child = {
          key,
          path: parent.path.concat(key),
          children: new Map(),
          values: new Map(),
          objectRows: 0,
          nonObjectRows: 0,
        };
        parent.children.set(key, child);
      }
      child.values.set(rowIndex, field);
      if (field.kind === 'object') {
        child.objectRows++;
        if (depth < maxDepth) addFields(rowIndex, field, child, depth + 1);
      } else {
        child.nonObjectRows++;
      }
    }
  }

  for (let rowIndex = 0; rowIndex < rowIds.length; rowIndex++) {
    const rowNode = tree.nodes[rowIds[rowIndex]];
    if (rowNode && rowNode.kind === 'object') {
      addFields(rowIndex, rowNode, root, 1);
    }
  }

  const entries = [];
  let truncated = false;

  function emit(columnNode) {
    if (entries.length >= maxColumns) {
      truncated = true;
      return false;
    }
    entries.push({
      column: buildColumn(columnNode.path),
      values: columnNode.values,
    });
    return true;
  }

  function walk(columnNode) {
    if (entries.length >= maxColumns) {
      truncated = true;
      return;
    }
    const hasChildren = columnNode.children.size > 0;
    const hasObject = columnNode.objectRows > 0;
    const hasNonObject = columnNode.nonObjectRows > 0;
    const pureObject = hasObject && !hasNonObject && hasChildren;
    const mixedObject = hasObject && hasNonObject && hasChildren;
    if (pureObject) {
      for (const child of columnNode.children.values()) walk(child);
      return;
    }
    if (!emit(columnNode)) return;
    if (mixedObject) {
      for (const child of columnNode.children.values()) walk(child);
    }
  }

  for (const child of root.children.values()) walk(child);

  const columns = entries.map((entry) => entry.column);
  const rows = rowIds.map((id, index) => {
    const rowNode = tree.nodes[id];
    const cells = new Map();
    for (let i = 0; i < entries.length; i++) {
      const value = entries[i].values.get(index);
      if (value) cells.set(entries[i].column.id, value);
    }
    return {
      index,
      id: rowNode ? rowNode.id : id,
      value: rowNode ? rowNode.value : undefined,
      cells,
    };
  });

  return { columns, rows, truncated };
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

/* Validate a stored column layout against the columns that exist now. Unknown
   columns are dropped, pinned columns are moved to the front, and widths are
   kept inside the same 56–900px range as the resize handles. */
export function normalizeTableLayout(raw, columns) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const order = reconcileColumnOrder(columns, Array.isArray(raw.order) ? raw.order : []);
  const available = new Set(order);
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
  return { order: finalOrder, pinned, widths };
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
