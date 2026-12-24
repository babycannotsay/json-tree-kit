/* Shared export delivery helpers used by the export toolbar, the table view's
   inline export buttons and the JSONPath query result actions. Keeps format
   extension, MIME, file naming and clipboard/download fallback in one place. */
import { serializeTableRows } from '../models/table-model.js';
import { tryDownloadFile } from './download.js';
import { fileBaseFromStorageKey } from './download.js';

/* Formats shared by every export entry point. `labelKey` is translated by the
   calling plugin's locale; query results map the ids to their own labels. */
export const EXPORT_FORMATS = [
  { id: 'json-pretty', labelKey: 'expPretty', ext: 'json', mime: 'application/json' },
  { id: 'json-min', labelKey: 'expMin', ext: 'json', mime: 'application/json' },
  { id: 'jsonl', labelKey: 'expJsonl', ext: 'jsonl', mime: 'application/x-ndjson' },
  { id: 'ndjson', labelKey: 'expNdjson', ext: 'ndjson', mime: 'application/x-ndjson' },
  { id: 'csv', labelKey: 'expCsv', ext: 'csv', mime: 'text/csv' },
  { id: 'tsv', labelKey: 'expTsv', ext: 'tsv', mime: 'text/tab-separated-values' },
  { id: 'yaml', labelKey: 'expYaml', ext: 'yaml', mime: 'application/yaml' },
];

export function exportFormatSpec(format) {
  return EXPORT_FORMATS.find((entry) => entry.id === format) || EXPORT_FORMATS[0];
}

export function serializeTableScope(tableData, format) {
  const delimiterFormat = format === 'tsv' ? 'tsv' : 'csv';
  try {
    return {
      ok: true,
      tableText: serializeTableRows(tableData.tableRows, tableData.columns, delimiterFormat),
      extension: delimiterFormat,
      mime: delimiterFormat === 'tsv' ? 'text/tab-separated-values' : 'text/csv',
    };
  } catch (error) {
    return { ok: false, error: error && error.message ? String(error.message) : String(error) };
  }
}

/* Deliver already serialized text: copy, or download with clipboard fallback.
   Returns 'copied' | 'downloaded' | 'downloadCopied' | 'failed'. */
export function deliverExportText(core, mode, payload) {
  if (mode === 'copy') return core.copy(payload.text) ? 'copied' : 'failed';
  if (tryDownloadFile(payload.fileName, payload.text, payload.mime)) return 'downloaded';
  return core.copy(payload.text) ? 'downloadCopied' : 'failed';
}

export function exportFileBase(context, core) {
  let source = typeof context.storageKey === 'string' && context.storageKey ? context.storageKey : '';
  if (!source && typeof core.getStorageKey === 'function') source = String(core.getStorageKey() || '');
  return fileBaseFromStorageKey(source, core.storagePrefix, 'document');
}
