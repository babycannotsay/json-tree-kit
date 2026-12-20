/* Pure model for the JSONPath query panel's table mode. It turns a list of
   `{ path, value }` matches into flat rows and columns:
   - an array match is expanded one level (each element becomes one row);
   - object rows are flattened into dotted columns (like the table view);
   - scalar-only matches are not tabular and return null. */

export const QUERY_TABLE_MAX_DEPTH = 4;
export const QUERY_TABLE_MAX_COLUMNS = 100;
export const QUERY_TABLE_MAX_ROWS = 200;

const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;
export const QUERY_TABLE_VALUE_COLUMN = '@value';

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function columnLabel(path) {
  let out = '';
  for (let i = 0; i < path.length; i++) {
    const key = path[i];
    if (IDENTIFIER.test(key)) out += (out ? '.' : '') + key;
    else out += '[' + JSON.stringify(key) + ']';
  }
  return out;
}

function columnId(path) {
  return 'p:' + JSON.stringify(path);
}

function flattenObject(value, prefix, depth, maxDepth, out) {
  const keys = Object.keys(value);
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    const child = value[key];
    const path = prefix.concat(key);
    if (depth < maxDepth && isPlainObject(child) && Object.keys(child).length > 0) {
      flattenObject(child, path, depth + 1, maxDepth, out);
    } else {
      out.push({ path, value: child });
    }
  }
}

function positiveInteger(value, fallback) {
  return Number.isInteger(value) && value > 0 ? value : fallback;
}

export function buildQueryTable(matches, options) {
  if (!Array.isArray(matches) || matches.length === 0) return null;
  const maxDepth = positiveInteger(options && options.maxDepth, QUERY_TABLE_MAX_DEPTH);
  const maxColumns = positiveInteger(options && options.maxColumns, QUERY_TABLE_MAX_COLUMNS);
  const maxRows = positiveInteger(options && options.maxRows, QUERY_TABLE_MAX_ROWS);

  const sources = [];
  let hasArrayMatch = false;
  for (let i = 0; i < matches.length; i++) {
    const match = matches[i];
    const path = match && typeof match.path === 'string' ? match.path : '';
    const value = match ? match.value : undefined;
    if (Array.isArray(value)) {
      hasArrayMatch = true;
      for (let j = 0; j < value.length; j++) {
        sources.push({ path: path + '[' + j + ']', value: value[j] });
      }
    } else {
      sources.push({ path, value });
    }
  }
  if (sources.length === 0) return null;

  let hasObjectRow = false;
  for (let i = 0; i < sources.length; i++) {
    if (isPlainObject(sources[i].value)) {
      hasObjectRow = true;
      break;
    }
  }
  if (!hasObjectRow && !hasArrayMatch) return null;

  const columns = [];
  const columnById = new Map();
  let truncatedColumns = false;

  function ensureColumn(path, synthetic) {
    const id = synthetic ? QUERY_TABLE_VALUE_COLUMN : columnId(path);
    const existing = columnById.get(id);
    if (existing) return existing;
    if (columns.length >= maxColumns) {
      truncatedColumns = true;
      return null;
    }
    const column = synthetic
      ? { id, path: [], label: 'value', synthetic: true }
      : { id, path: path.slice(), label: columnLabel(path) };
    columns.push(column);
    columnById.set(id, column);
    return column;
  }

  const rowSources = sources.slice(0, maxRows);
  const rows = [];
  const nonObjectRowIndexes = [];
  for (let i = 0; i < rowSources.length; i++) {
    const source = rowSources[i];
    const cells = new Map();
    if (isPlainObject(source.value)) {
      const entries = [];
      flattenObject(source.value, [], 1, maxDepth, entries);
      for (let j = 0; j < entries.length; j++) {
        const entry = entries[j];
        const column = ensureColumn(entry.path, false);
        if (column && entry.value !== undefined) cells.set(column.id, entry.value);
      }
    } else if (source.value !== undefined) {
      nonObjectRowIndexes.push({ row: i, value: source.value });
    }
    rows.push({ index: i, path: source.path, value: source.value, cells });
  }

  /* Non-object rows (scalars or nested arrays in a mixed result) share one
     trailing "value" column so object columns keep their plain names. */
  if (nonObjectRowIndexes.length > 0) {
    const valueColumn = ensureColumn([], true);
    if (valueColumn) {
      for (let i = 0; i < nonObjectRowIndexes.length; i++) {
        const item = nonObjectRowIndexes[i];
        rows[item.row].cells.set(valueColumn.id, item.value);
      }
    }
  }

  return {
    columns,
    rows,
    rowCount: sources.length,
    truncatedRows: sources.length > maxRows,
    truncatedColumns,
  };
}
