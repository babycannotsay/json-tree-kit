/* Shape a merged JSON value for a record table: arrays of objects become
   one row per element with a column per discovered key; arrays of scalars
   get a single value column; plain objects become field/value rows. Mixed
   arrays have no sensible table shape and return null. Every cell keeps a
   relative path so it can be mapped back to the original document. */
import { appendJsonPathKey } from './json-path.js';

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function buildKeyTable(value) {
  if (isPlainObject(value)) {
    return {
      hasIndex: false,
      columns: [
        { key: 'field', labelKey: 'ksTableField', kind: 'field' },
        { key: 'value', labelKey: 'ksTableValue', kind: 'value' },
      ],
      rows: Object.keys(value).map((key) => ({
        index: null,
        cells: [
          { value: key, relativePath: appendJsonPathKey('$', key), kind: 'field', present: true },
          {
            value: value[key],
            relativePath: appendJsonPathKey('$', key),
            kind: isPlainObject(value[key]) || Array.isArray(value[key]) ? 'json' : 'value',
            present: true,
          },
        ],
      })),
    };
  }
  if (!Array.isArray(value)) return null;
  const objectRows = value.filter(isPlainObject).length;
  const otherRows = value.length - objectRows;
  if (objectRows > 0 && otherRows > 0) return null;
  if (objectRows === 0) {
    return {
      hasIndex: true,
      columns: [{ key: 'value', labelKey: 'ksTableValue', kind: 'value' }],
      rows: value.map((item, index) => ({
        index,
        cells: [
          {
            value: item,
            relativePath: '$[' + index + ']',
            kind: isPlainObject(item) || Array.isArray(item) ? 'json' : 'value',
            present: true,
          },
        ],
      })),
    };
  }
  const keys = [];
  const seen = new Set();
  for (const item of value) {
    for (const key of Object.keys(item)) {
      if (seen.has(key)) continue;
      seen.add(key);
      keys.push(key);
    }
  }
  return {
    hasIndex: true,
    columns: keys.map((key) => ({ key, labelKey: null, kind: 'value' })),
    rows: value.map((item, index) => ({
      index,
      cells: keys.map((key) => {
        const present = Object.prototype.hasOwnProperty.call(item, key);
        const cellValue = item[key];
        return {
          value: cellValue,
          relativePath: appendJsonPathKey('$[' + index + ']', key),
          kind: isPlainObject(cellValue) || Array.isArray(cellValue) ? 'json' : 'value',
          present,
        };
      }),
    })),
  };
}
