/* Pure model for the JSONPath query panel's table mode. It turns a list of
   `{ path, value }` matches into rows and a column tree with the same
   expansion semantics as the main table view:
   - an array match is expanded one level (each element becomes one row);
   - object rows contribute to a shared, lazily expanded column tree;
   - nested objects stay collapsed into one column until the user expands them;
   - scalar-only matches share one synthetic value column, so every match
     can still be read as a path/value table. Empty results return null. */

import { columnLabel, columnId } from './table-model.js';

export const QUERY_TABLE_MAX_ROWS = 200;
export const QUERY_TABLE_VALUE_COLUMN = '@value';

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function positiveInteger(value, fallback) {
  return Number.isInteger(value) && value > 0 ? value : fallback;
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
    synthetic: false,
  };
}

/* Map-compatible lazy cell access. Object rows resolve a column by walking
   the raw row value along the column path only when that cell is read. */
class QueryRowCells extends Map {
  constructor(value) {
    super();
    this.value = value;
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
    let current = this.value;
    for (let i = 0; i < path.length; i++) {
      if (!isPlainObject(current)) return undefined;
      const key = path[i];
      if (!Object.prototype.hasOwnProperty.call(current, key)) return undefined;
      current = current[key];
    }
    return current;
  }

  get(id) {
    if (super.has(id)) return super.get(id);
    const value = this.resolve(id);
    if (value !== undefined) super.set(id, value);
    return value;
  }

  has(id) {
    return this.get(id) !== undefined;
  }
}

export function buildQueryTable(matches, options) {
  if (!Array.isArray(matches) || matches.length === 0) return null;
  const maxRows = positiveInteger(options && options.maxRows, QUERY_TABLE_MAX_ROWS);

  const sources = [];
  let rowCount = 0;
  for (let i = 0; i < matches.length; i++) {
    const match = matches[i];
    const path = match && typeof match.path === 'string' ? match.path : '';
    const value = match ? match.value : undefined;
    if (Array.isArray(value)) {
      rowCount += value.length;
      const remaining = maxRows - sources.length;
      const take = Math.min(value.length, Math.max(0, remaining));
      for (let j = 0; j < take; j++) {
        sources.push({ path: path + '[' + j + ']', value: value[j] });
      }
    } else {
      rowCount += 1;
      if (sources.length < maxRows) sources.push({ path, value });
    }
  }
  if (rowCount === 0 || sources.length === 0) return null;

  /* Build the union column tree iteratively so arbitrarily deep objects do
     not hit the call stack and there is no depth or column-count cap. */
  const root = { children: new Map() };
  for (let i = 0; i < sources.length; i++) {
    const value = sources[i].value;
    if (!isPlainObject(value)) continue;
    const keys = Object.keys(value);
    const stack = [];
    for (let j = keys.length - 1; j >= 0; j--) {
      stack.push({ value, key: keys[j], parent: root });
    }
    while (stack.length > 0) {
      const item = stack.pop();
      let schema = item.parent.children.get(item.key);
      if (!schema) {
        const parentPath = item.parent.path || [];
        const path = parentPath.concat(item.key);
        schema = {
          key: item.key,
          path,
          parentId: item.parent.id || null,
          children: new Map(),
          presentRows: 0,
          objectRows: 0,
          nonObjectRows: 0,
          hasChildren: false,
        };
        item.parent.children.set(item.key, schema);
      }
      schema.presentRows += 1;
      const child = item.value[item.key];
      if (isPlainObject(child)) {
        schema.objectRows += 1;
        const childKeys = Object.keys(child);
        if (childKeys.length > 0) schema.hasChildren = true;
        for (let j = childKeys.length - 1; j >= 0; j--) {
          stack.push({ value: child, key: childKeys[j], parent: schema });
        }
      } else {
        schema.nonObjectRows += 1;
      }
    }
  }

  const columns = [];
  const columnById = new Map();
  const stack = [];
  const rootSchemas = Array.from(root.children.values());
  for (let i = rootSchemas.length - 1; i >= 0; i--) stack.push({ schema: rootSchemas[i], parentId: null });
  while (stack.length > 0) {
    const item = stack.pop();
    const schema = item.schema;
    const pureObject = schema.hasChildren && schema.objectRows > 0 && schema.nonObjectRows === 0;
    const childIds = Array.from(schema.children.values()).map((child) => columnId(child.path));
    const column = Object.assign(buildColumn(schema.path, item.parentId), {
      kind: schema.hasChildren ? (pureObject ? 'object' : 'mixed') : 'leaf',
      hasChildren: schema.hasChildren,
      expandable: schema.hasChildren,
      pureObject,
      childIds,
      objectRows: schema.objectRows,
      nonObjectRows: schema.nonObjectRows,
      presentRows: schema.presentRows,
    });
    schema.id = column.id;
    columns.push(column);
    columnById.set(column.id, column);
    const childSchemas = Array.from(schema.children.values());
    for (let i = childSchemas.length - 1; i >= 0; i--) {
      stack.push({ schema: childSchemas[i], parentId: column.id });
    }
  }

  /* Non-object rows (scalars or nested arrays in a mixed result) share one
     trailing "value" column so object columns keep their plain names. */
  let hasNonObjectValue = false;
  for (let i = 0; i < sources.length; i++) {
    if (!isPlainObject(sources[i].value) && sources[i].value !== undefined) {
      hasNonObjectValue = true;
      break;
    }
  }
  if (hasNonObjectValue) {
    const column = Object.assign(buildColumn([], null), {
      id: QUERY_TABLE_VALUE_COLUMN,
      label: 'value',
      kind: 'leaf',
      hasChildren: false,
      expandable: false,
      pureObject: false,
      childIds: [],
      objectRows: 0,
      nonObjectRows: sources.length,
      presentRows: sources.length,
      synthetic: true,
    });
    columns.push(column);
    columnById.set(column.id, column);
  }

  const rows = sources.map((source, index) => {
    let cells;
    if (isPlainObject(source.value)) {
      cells = new QueryRowCells(source.value);
    } else {
      cells = new Map();
      if (source.value !== undefined) cells.set(QUERY_TABLE_VALUE_COLUMN, source.value);
    }
    return { index, path: source.path, value: source.value, cells };
  });

  return {
    columns,
    rows,
    rowCount,
    truncatedRows: rowCount > maxRows,
    truncatedColumns: false,
  };
}
