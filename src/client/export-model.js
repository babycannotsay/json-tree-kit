/* Pure converters used by the export/convert plugin. */

export function toJson(value, mode = 'pretty') {
  return mode === 'minified' ? JSON.stringify(value) : JSON.stringify(value, null, 2);
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function jsonlLine(value) {
  const line = JSON.stringify(value);
  return line === undefined ? 'null' : line;
}

export function toJsonl(value) {
  return Array.isArray(value) ? value.map(jsonlLine).join('\n') : jsonlLine(value);
}

export const toNdjson = toJsonl;
export const toJsonLines = toJsonl;

function delimitedCell(value, delimiter) {
  if (value === null || value === undefined) return '';
  let text;
  if (typeof value === 'object') text = JSON.stringify(value);
  else text = String(value);
  if (text.includes(delimiter) || /["\r\n]/.test(text)) return '"' + text.replace(/"/g, '""') + '"';
  return text;
}

function delimitedLine(cells, delimiter) {
  return cells.map((cell) => delimitedCell(cell, delimiter)).join(delimiter);
}

function flattenEnabled(options) {
  if (typeof options === 'boolean') return options;
  if (!options || typeof options !== 'object') return false;
  return !!(options.flattenNested || options.flattenNestedObjects || options.flattenObjects || options.flatten);
}

const ARRAY_JOIN = ' | ';

function isRecordArray(value) {
  return Array.isArray(value) && value.length > 0 && value.every(isPlainObject);
}

function flattenArrayCell(items) {
  if (items.length === 0) return '';
  if (items.every((item) => item === null || typeof item !== 'object')) {
    return items.map((item) => (item === null ? 'null' : String(item))).join(ARRAY_JOIN);
  }
  return JSON.stringify(items);
}

/* Flatten one object into one or more flat rows. Nested objects add dotted
   columns; arrays of records branch into separate rows (one per record) while
   arrays of primitive values become one human-readable joined cell. */
function flattenObjectRows(value, prefix) {
  let rows = [{}];
  for (const key of Object.keys(value)) {
    const path = prefix ? prefix + '.' + key : key;
    const child = value[key];
    let branches;
    if (isPlainObject(child) && Object.keys(child).length > 0) {
      branches = flattenObjectRows(child, path);
    } else if (isRecordArray(child)) {
      branches = [];
      for (const item of child) {
        const expanded = flattenObjectRows(item, path);
        for (const row of expanded) branches.push(row);
      }
    } else if (Array.isArray(child)) {
      branches = [{ [path]: flattenArrayCell(child) }];
    } else {
      branches = [{ [path]: child }];
    }
    const next = [];
    for (const row of rows) {
      for (const branch of branches) next.push(Object.assign({}, row, branch));
    }
    rows = next;
  }
  return rows;
}

function flattenInputRows(value) {
  const rows = [];
  for (const item of value) {
    const expanded = flattenObjectRows(item, '');
    for (const row of expanded) rows.push(row);
  }
  return rows;
}

function flatTableLines(rows, delimiter) {
  const columns = [];
  const seen = new Set();
  for (const item of rows) {
    for (const key of Object.keys(item)) {
      if (!seen.has(key)) {
        seen.add(key);
        columns.push(key);
      }
    }
  }
  if (columns.length === 0) return { columns: [], csv: '' };
  const lines = [delimitedLine(columns, delimiter)];
  for (const item of rows)
    lines.push(
      delimitedLine(
        columns.map((key) => item[key]),
        delimiter,
      ),
    );
  return { columns, csv: lines.join('\n') };
}

function toDelimited(value, delimiter, options) {
  const label = delimiter === '\t' ? 'TSV' : 'CSV';
  const flatten = flattenEnabled(options);
  if (Array.isArray(value)) {
    if (value.length === 0) return { ok: true, csv: '', columns: [] };
    if (value.every((item) => isPlainObject(item))) {
      const rows = flatten ? flattenInputRows(value) : value;
      const table = flatTableLines(rows, delimiter);
      return { ok: true, csv: table.csv, columns: table.columns };
    }
    if (value.every((item) => !Array.isArray(item) && !(item !== null && typeof item === 'object'))) {
      return { ok: true, csv: value.map((item) => delimitedCell(item, delimiter)).join('\n'), columns: [] };
    }
    if (value.every((item) => Array.isArray(item))) {
      const width = value.reduce((max, row) => Math.max(max, row.length), 0);
      const lines = value.map((row) =>
        delimitedLine(
          Array.from({ length: width }, (_, i) => row[i]),
          delimiter,
        ),
      );
      return { ok: true, csv: lines.join('\n'), columns: [] };
    }
    return {
      ok: false,
      error: label + ' export supports an array of objects, an array of arrays or an array of values',
    };
  }
  if (isPlainObject(value)) {
    const rows = flatten ? flattenObjectRows(value, '') : [value];
    const table = flatTableLines(rows, delimiter);
    return { ok: true, csv: table.csv, columns: table.columns };
  }
  return { ok: false, error: label + ' export needs an object or an array' };
}

export function toCsv(value, options = {}) {
  const result = toDelimited(value, ',', options);
  if (result.ok) Object.defineProperty(result, 'text', { value: result.csv, enumerable: false });
  return result;
}

export function toTsv(value, options = {}) {
  const result = toDelimited(value, '\t', options);
  if (result.ok) {
    Object.defineProperty(result, 'tsv', { value: result.csv, enumerable: false });
    Object.defineProperty(result, 'text', { value: result.csv, enumerable: false });
  }
  return result;
}

function yamlKey(key) {
  return /^[A-Za-z_$][A-Za-z0-9_$-]*$/.test(key) ? key : JSON.stringify(key);
}

function yamlScalar(value) {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : 'null';
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (typeof value === 'string') return JSON.stringify(value);
  return JSON.stringify(value);
}

function isEmptyContainer(value) {
  if (Array.isArray(value)) return value.length === 0;
  if (isPlainObject(value)) return Object.keys(value).length === 0;
  return false;
}

function isScalar(value) {
  return value === null || typeof value !== 'object' || isEmptyContainer(value);
}

function yamlInline(value) {
  if (Array.isArray(value)) return '[]';
  if (isPlainObject(value)) return '{}';
  return yamlScalar(value);
}

function yamlLines(value, indent, lines) {
  const pad = '  '.repeat(indent);
  if (Array.isArray(value)) {
    if (value.length === 0) {
      lines.push(pad + '[]');
      return;
    }
    for (const item of value) {
      if (isPlainObject(item)) {
        const keys = Object.keys(item);
        if (keys.length === 0) {
          lines.push(pad + '- {}');
          continue;
        }
        const first = keys[0];
        if (isScalar(item[first])) {
          lines.push(pad + '- ' + yamlKey(first) + ': ' + yamlInline(item[first]));
          for (let i = 1; i < keys.length; i++) yamlKeyLine(item[keys[i]], keys[i], indent + 1, lines);
        } else {
          lines.push(pad + '- ' + yamlKey(first) + ':');
          yamlLines(item[first], indent + 2, lines);
          for (let i = 1; i < keys.length; i++) yamlKeyLine(item[keys[i]], keys[i], indent + 1, lines);
        }
      } else if (Array.isArray(item)) {
        if (item.length === 0) {
          lines.push(pad + '- []');
          continue;
        }
        lines.push(pad + '-');
        yamlLines(item, indent + 1, lines);
      } else {
        lines.push(pad + '- ' + yamlScalar(item));
      }
    }
    return;
  }
  if (isPlainObject(value)) {
    const keys = Object.keys(value);
    if (keys.length === 0) {
      lines.push(pad + '{}');
      return;
    }
    for (const key of keys) yamlKeyLine(value[key], key, indent, lines);
    return;
  }
  lines.push(pad + yamlScalar(value));
}

function yamlKeyLine(value, key, indent, lines) {
  const pad = '  '.repeat(indent);
  if (isScalar(value)) {
    lines.push(pad + yamlKey(key) + ': ' + yamlInline(value));
    return;
  }
  lines.push(pad + yamlKey(key) + ':');
  yamlLines(value, indent + 1, lines);
}

export function toYaml(value) {
  if (isScalar(value)) return yamlInline(value) + '\n';
  const lines = [];
  yamlLines(value, 0, lines);
  return lines.join('\n') + '\n';
}

export function serializeForExport(value, format, options = {}) {
  if (value === undefined) return { ok: false, error: 'No value to export' };
  switch (format) {
    case 'json-pretty':
      return { ok: true, text: toJson(value, 'pretty'), extension: 'json', mime: 'application/json' };
    case 'json-min':
      return { ok: true, text: toJson(value, 'minified'), extension: 'json', mime: 'application/json' };
    case 'jsonl':
      return { ok: true, text: toJsonl(value), extension: 'jsonl', mime: 'application/x-ndjson' };
    case 'ndjson':
      return { ok: true, text: toJsonl(value), extension: 'ndjson', mime: 'application/x-ndjson' };
    case 'csv': {
      const result = toCsv(value, options);
      if (!result.ok) return result;
      return { ok: true, text: result.csv, extension: 'csv', mime: 'text/csv' };
    }
    case 'tsv': {
      const result = toTsv(value, options);
      if (!result.ok) return result;
      return { ok: true, text: result.csv, extension: 'tsv', mime: 'text/tab-separated-values' };
    }
    case 'yaml':
      return { ok: true, text: toYaml(value), extension: 'yaml', mime: 'text/yaml' };
    default:
      return { ok: false, error: 'Unsupported export format' };
  }
}
