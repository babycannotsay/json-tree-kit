/* One text formatter for table, query and key-info cells. Table and query
   cells show JSON-quoted strings; key-info shows raw string values. */

export function cellValueText(value, options = {}) {
  const quoteStrings = !options || options.quoteStrings !== false;
  if (value === undefined) return '';
  if (value === null) return 'null';
  if (typeof value === 'string') return quoteStrings ? JSON.stringify(value) : value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  try {
    const compact = JSON.stringify(value);
    return compact == null ? String(value) : compact;
  } catch (error) {
    return String(value);
  }
}

export function rawCellValueText(value) {
  return cellValueText(value, { quoteStrings: false });
}

/* Semantic kind used for `data-kind` styling and filtering. */
export function cellValueKind(value) {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return typeof value;
}

export function cellValueTitle(value) {
  if (value === undefined) return '';
  if (value === null) return 'null';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  try {
    const pretty = JSON.stringify(value, null, 2);
    return pretty == null ? String(value) : pretty;
  } catch (error) {
    return '';
  }
}
