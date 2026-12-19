/* Pure converters used by the export/convert plugin: JSON, CSV and YAML. */

export function toJson(value, mode = 'pretty') {
  return mode === 'minified' ? JSON.stringify(value) : JSON.stringify(value, null, 2);
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function csvCell(value) {
  if (value === null || value === undefined) return '';
  let text;
  if (typeof value === 'object') text = JSON.stringify(value);
  else text = String(value);
  if (/[",\r\n]/.test(text)) return '"' + text.replace(/"/g, '""') + '"';
  return text;
}

function csvLine(cells) {
  return cells.map(csvCell).join(',');
}

export function toCsv(value) {
  if (Array.isArray(value)) {
    if (value.length === 0) return { ok: true, csv: '', columns: [] };
    if (value.every((item) => isPlainObject(item))) {
      const columns = [];
      const seen = new Set();
      for (const item of value) {
        for (const key of Object.keys(item)) {
          if (!seen.has(key)) {
            seen.add(key);
            columns.push(key);
          }
        }
      }
      if (columns.length === 0) return { ok: true, csv: '', columns: [] };
      const lines = [csvLine(columns)];
      for (const item of value) lines.push(csvLine(columns.map((key) => item[key])));
      return { ok: true, csv: lines.join('\n'), columns };
    }
    if (value.every((item) => !Array.isArray(item) && !(item !== null && typeof item === 'object'))) {
      return { ok: true, csv: value.map((item) => csvCell(item)).join('\n'), columns: [] };
    }
    if (value.every((item) => Array.isArray(item))) {
      const width = value.reduce((max, row) => Math.max(max, row.length), 0);
      const lines = value.map((row) => csvLine(Array.from({ length: width }, (_, i) => row[i])));
      return { ok: true, csv: lines.join('\n'), columns: [] };
    }
    return { ok: false, error: 'CSV export supports an array of objects, an array of arrays or an array of values' };
  }
  if (isPlainObject(value)) {
    const columns = Object.keys(value);
    if (columns.length === 0) return { ok: true, csv: '', columns: [] };
    const lines = [csvLine(columns), csvLine(columns.map((key) => value[key]))];
    return { ok: true, csv: lines.join('\n'), columns };
  }
  return { ok: false, error: 'CSV export needs an object or an array' };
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

export function serializeForExport(value, format) {
  if (value === undefined) return { ok: false, error: 'No value to export' };
  switch (format) {
    case 'json-pretty':
      return { ok: true, text: toJson(value, 'pretty'), extension: 'json', mime: 'application/json' };
    case 'json-min':
      return { ok: true, text: toJson(value, 'minified'), extension: 'json', mime: 'application/json' };
    case 'csv': {
      const result = toCsv(value);
      if (!result.ok) return result;
      return { ok: true, text: result.csv, extension: 'csv', mime: 'text/csv' };
    }
    case 'yaml':
      return { ok: true, text: toYaml(value), extension: 'yaml', mime: 'text/yaml' };
    default:
      return { ok: false, error: 'Unsupported export format' };
  }
}
