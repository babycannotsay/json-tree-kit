/* export — bundled plugin: copy or download the document, selection or the
   table view's current rows in JSON, JSONL/NDJSON, CSV/TSV or YAML form.
   JSONPath results are copied/exported from the query result panel itself. */
import { serializeForExport } from '../src/client/export-model.js';
import { readViewData } from '../src/client/view-bridge.js';
import { EXPORT_FORMATS, deliverExportText, exportFileBase, serializeTableScope } from '../src/client/export-kit.js';

export { deliverExportText, serializeTableScope } from '../src/client/export-kit.js';

const MESSAGES = {
  en: {
    expTitle: 'Export',
    expScope: 'Scope',
    expScopeDoc: 'Whole document',
    expScopeSelection: 'Selected subtree',
    expScopeTable: 'Table filtered & sorted rows',
    expFormat: 'Format',
    expPretty: 'JSON (formatted)',
    expMin: 'JSON (minified)',
    expJsonl: 'JSONL (one value per line)',
    expNdjson: 'NDJSON',
    expCsv: 'CSV table',
    expTsv: 'TSV table',
    expYaml: 'YAML',
    expFlatten: 'Flatten nested objects into columns',
    expCopy: 'Copy',
    expDownload: 'Download',
    expCopied: 'Copied',
    expDownloaded: 'Downloaded',
    expDownloadFailedCopied: 'Download unavailable — copied to clipboard',
    expError: 'Export failed',
    expNoSelection: 'select a tree node first',
    expNoTable: 'open the table view first',
    expCsvScopeHint:
      'CSV/TSV need array or table rows, not a single object or scalar. Use JSON/YAML, select an array, or choose the Table scope while the table view is open.',
    expCsvNeedsTable: 'needs array/table scope',
    expCsvScopeError: 'CSV/TSV need array or table data; single objects and scalars are not supported',
  },
  zh: {
    expTitle: '导出',
    expScope: '导出范围',
    expScopeDoc: '整份文档',
    expScopeSelection: '选中子树',
    expScopeTable: '表格当前筛选/排序结果',
    expFormat: '导出格式',
    expPretty: 'JSON（格式化）',
    expMin: 'JSON（压缩）',
    expJsonl: 'JSONL（每行一个值）',
    expNdjson: 'NDJSON',
    expCsv: 'CSV 表格',
    expTsv: 'TSV 表格',
    expYaml: 'YAML',
    expFlatten: '嵌套对象拍平为列',
    expCopy: '复制',
    expDownload: '下载',
    expCopied: '已复制',
    expDownloaded: '已下载',
    expDownloadFailedCopied: '当前环境无法下载，已复制到剪贴板',
    expError: '导出失败',
    expNoSelection: '请先选中一个树节点',
    expNoTable: '请先打开表格视图',
    expCsvScopeHint:
      'CSV/TSV 仅适用于数组或表格行，不支持单个对象或标量。请改用 JSON/YAML，或在树中选中数组；在表格视图中选择“表格当前筛选/排序结果”范围后导出。',
    expCsvNeedsTable: '需数组/表格范围',
    expCsvScopeError: 'CSV/TSV 仅适用于数组或表格数据，不支持单个对象或标量',
  },
};

const SCOPES = [
  { id: 'document', labelKey: 'expScopeDoc' },
  { id: 'selection', labelKey: 'expScopeSelection' },
  { id: 'table', labelKey: 'expScopeTable' },
];

/* CSV/TSV are for tables. Table rows are an array by construction; a document
   or selected subtree is tabular only when its value itself is an array. */
function allowsDelimitedScope(scope, rootValue, selectedNode) {
  if (scope === 'table') return true;
  if (scope === 'selection') return Boolean(selectedNode && Array.isArray(selectedNode.value));
  return Array.isArray(rootValue);
}

export default {
  id: 'export',
  title: { zh: '导出 / 转换', en: 'Export / convert' },
  description: {
    zh: '把整份文档、选中子树或表格当前筛选/排序结果导出为 JSON、JSONL/NDJSON、CSV/TSV 或 YAML；CSV/TSV 仅用于数组或表格范围，CSV 可拍平嵌套对象，支持复制或下载。JSONPath 查询结果请在查询结果面板内复制或导出。TypeScript 类型与 JSON Schema 请使用“类型生成”面板',
    en: 'Export the whole document, selected subtree or the current filtered/sorted table rows as JSON, JSONL/NDJSON, CSV/TSV or YAML; CSV/TSV are limited to array or table scopes, with nested-object flattening for CSV, via copy or download. JSONPath results are copied or exported from the query result panel. Use the Type generation panel for TypeScript types and JSON Schema',
  },
  activate(core) {
    const h = core.h;
    const C = core.prefix;
    const React = core.React;
    const { useEffect, useRef, useState } = React;

    const disposeLocale = core.locale.add(MESSAGES);
    const stopStyles = core.styles.add(`
.${C}-exportmenu{position:relative;display:inline-flex}
.${C}-exportpopover{position:absolute;top:calc(100% + 6px);right:0;z-index:50;width:min(320px,calc(100vw - 24px));padding:8px;border:1px solid var(--jt-border-l1);border-radius:8px;background:var(--jt-bg-layer-1);box-shadow:0 8px 24px rgba(0,0,0,.18);box-sizing:border-box}
.${C}-exportpopover[hidden]{display:none}
.${C}-exportbar{flex:none;display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:4px 8px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1);font-size:11px}
.${C}-exportpopover .${C}-exportbar{display:flex;flex-direction:column;align-items:stretch;flex-wrap:nowrap;gap:6px;padding:0;border:0;background:transparent}
.${C}-exportpopover .${C}-exportbar select{width:100%;height:26px;padding:0 6px}
.${C}-exportpopover .${C}-exportbtn{height:26px}
.${C}-exportpopover .${C}-exportstatus{max-width:100%;white-space:normal}
.${C}-exportpopover .${C}-exportlabel{color:var(--jt-label-secondary);font-size:10.5px}
.${C}-exportbar select{height:22px;border:1px solid var(--jt-border-l1);border-radius:4px;background:var(--jt-bg-base);color:inherit;font:inherit;font-size:11px;padding:0 4px}
.${C}-exportbtn{height:22px;padding:0 8px;border:1px solid var(--jt-border-l1);border-radius:4px;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:11px;cursor:pointer;white-space:nowrap}
.${C}-exportbtn:hover{color:var(--jt-label-primary);border-color:var(--jt-border-l2,var(--jt-border-l1))}
.${C}-exportbtn:disabled{opacity:.45;cursor:default}
.${C}-exportstatus{color:var(--jt-label-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:260px}
.${C}-exportstatus[data-error="true"]{color:var(--jt-state-error-primary)}
.${C}-exportcheck{display:inline-flex;align-items:center;gap:3px;color:var(--jt-label-secondary);white-space:nowrap;cursor:pointer;user-select:none}
.${C}-exportcheck input{margin:0;accent-color:var(--jt-brand-primary)}
`);

    function ExportBar({ context }) {
      const [format, setFormat] = useState('json-pretty');
      const [scope, setScope] = useState('document');
      const [flatten, setFlatten] = useState(false);
      const [status, setStatus] = useState(null);
      const [error, setError] = useState('');
      const tree = context.tree;
      const rootValue = tree && tree.nodes && tree.nodes[tree.rootId] ? tree.nodes[tree.rootId].value : undefined;
      const selectedNode = core.getSelectedNode() || context.selectedNode;
      const delimitedAllowed = allowsDelimitedScope(scope, rootValue, selectedNode);
      useEffect(() => {
        if (delimitedAllowed || (format !== 'csv' && format !== 'tsv')) return;
        setFormat('json-pretty');
        setStatus(null);
        setError('');
      }, [delimitedAllowed, format]);
      if (!tree) return null;
      const spec = EXPORT_FORMATS.find((entry) => entry.id === format) || EXPORT_FORMATS[0];
      const flattenAvailable = format === 'csv' && delimitedAllowed && scope !== 'table';
      const formatTitle = delimitedAllowed
        ? core.translate('expFormat')
        : core.translate('expFormat') + ' — ' + core.translate('expCsvScopeHint');
      const resolveValue = () => {
        const tableData = readViewData(tree, 'table');
        if (scope === 'selection') {
          if (!selectedNode) return { ok: false, error: core.translate('expNoSelection') };
          return { ok: true, value: selectedNode.value };
        }
        if (scope === 'table') {
          const data = tableData;
          if (!data || !Array.isArray(data.rows)) return { ok: false, error: core.translate('expNoTable') };
          if ((format === 'csv' || format === 'tsv') && Array.isArray(data.tableRows)) {
            return serializeTableScope(data, format);
          }
          return { ok: true, value: data.rows };
        }
        return { ok: true, value: rootValue };
      };
      /* Serialization is deferred until the user actually copies or downloads:
         the bar is mounted in every tree view, so computing it during render
         would stringify the whole document on every tree change. */
      const serialize = () => {
        try {
          const resolved = resolveValue();
          if (!resolved.ok) {
            setError(resolved.error || '');
            setStatus({ ok: false, key: 'expError' });
            return null;
          }
          const tableText = typeof resolved.tableText === 'string';
          if (!tableText && (format === 'csv' || format === 'tsv') && !Array.isArray(resolved.value)) {
            setError(core.translate('expCsvScopeError'));
            setStatus({ ok: false, key: 'expError' });
            return null;
          }
          const result = tableText
            ? {
                ok: true,
                text: resolved.tableText,
                extension: resolved.extension,
                mime: resolved.mime,
              }
            : serializeForExport(resolved.value, format, flattenAvailable ? { flattenNested: flatten } : {});
          if (!result || !result.ok) {
            setError(result && result.error ? String(result.error) : '');
            setStatus({ ok: false, key: 'expError' });
            return null;
          }
          setError('');
          return result;
        } catch (serializeError) {
          setError(serializeError && serializeError.message ? String(serializeError.message) : '');
          setStatus({ ok: false, key: 'expError' });
          return null;
        }
      };
      const handleCopy = () => {
        const result = serialize();
        if (!result) return;
        const outcome = deliverExportText(core, 'copy', { text: result.text });
        setStatus({ ok: outcome === 'copied', key: outcome === 'copied' ? 'expCopied' : 'expError' });
      };
      const handleDownload = () => {
        const result = serialize();
        if (!result) return;
        const fileName = exportFileBase(context, core) + '.' + (result.extension || spec.ext);
        const outcome = deliverExportText(core, 'download', {
          text: result.text,
          fileName,
          mime: result.mime || spec.mime,
        });
        if (outcome === 'downloaded') {
          setStatus({ ok: true, key: 'expDownloaded' });
          return;
        }
        if (outcome === 'downloadCopied') {
          setStatus({ ok: true, key: 'expDownloadFailedCopied' });
          return;
        }
        setStatus({ ok: false, key: 'expError' });
      };
      return h(
        'div',
        { className: C + '-exportbar', 'data-json-tree-export': 'true' },
        h('span', { className: C + '-exportlabel' }, core.translate('expTitle')),
        h(
          'select',
          {
            value: scope,
            'data-export-scope': 'true',
            'aria-label': core.translate('expScope'),
            title: core.translate('expScope'),
            onChange: (event) => {
              const nextScope = event.target.value;
              if (!allowsDelimitedScope(nextScope, rootValue, selectedNode) && (format === 'csv' || format === 'tsv')) {
                setFormat('json-pretty');
              }
              setScope(nextScope);
              setStatus(null);
              setError('');
            },
          },
          SCOPES.map((entry) => h('option', { key: entry.id, value: entry.id }, core.translate(entry.labelKey))),
        ),
        h(
          'select',
          {
            value: format,
            'data-export-format': 'true',
            'aria-label': core.translate('expFormat'),
            title: formatTitle,
            onChange: (event) => {
              const nextFormat = event.target.value;
              if (!delimitedAllowed && (nextFormat === 'csv' || nextFormat === 'tsv')) return;
              setFormat(nextFormat);
              setStatus(null);
              setError('');
            },
          },
          EXPORT_FORMATS.map((entry) => {
            const delimited = entry.id === 'csv' || entry.id === 'tsv';
            const unavailable = delimited && !delimitedAllowed;
            return h(
              'option',
              {
                key: entry.id,
                value: entry.id,
                disabled: unavailable,
                title: unavailable ? core.translate('expCsvScopeHint') : undefined,
              },
              core.translate(entry.labelKey) + (unavailable ? ' — ' + core.translate('expCsvNeedsTable') : ''),
            );
          }),
        ),
        flattenAvailable
          ? h(
              'label',
              {
                className: C + '-exportcheck',
                title: core.translate('expFlatten'),
              },
              h('input', {
                type: 'checkbox',
                'data-export-flatten': 'true',
                checked: flatten,
                'aria-label': core.translate('expFlatten'),
                onChange: (event) => {
                  setFlatten(event.target.checked);
                  setStatus(null);
                  setError('');
                },
              }),
              h('span', null, core.translate('expFlatten')),
            )
          : null,
        h(
          'button',
          {
            type: 'button',
            className: C + '-exportbtn',
            'data-export-copy': 'true',
            onClick: handleCopy,
          },
          core.translate('expCopy'),
        ),
        h(
          'button',
          {
            type: 'button',
            className: C + '-exportbtn',
            'data-export-download': 'true',
            onClick: handleDownload,
          },
          core.translate('expDownload'),
        ),
        status && !status.ok && error
          ? h(
              'span',
              { className: C + '-exportstatus', 'data-error': 'true', role: 'alert' },
              core.translate('expError') + ': ' + error,
            )
          : null,
        status
          ? h(
              'span',
              { className: C + '-exportstatus', 'data-error': status.ok ? 'false' : 'true', role: 'status' },
              core.translate(status.key),
            )
          : null,
      );
    }

    function ExportMenu({ context }) {
      const [open, setOpen] = useState(false);
      const rootRef = useRef(null);
      useEffect(() => {
        if (!open) return undefined;
        const onPointer = (event) => {
          if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
        };
        const onKey = (event) => {
          if (event.key === 'Escape') setOpen(false);
        };
        document.addEventListener('mousedown', onPointer);
        document.addEventListener('keydown', onKey);
        return () => {
          document.removeEventListener('mousedown', onPointer);
          document.removeEventListener('keydown', onKey);
        };
      }, [open]);
      const title = core.translate('expTitle');
      return h(
        'div',
        { className: C + '-exportmenu', ref: rootRef },
        h(
          'button',
          {
            type: 'button',
            className: C + '-btn',
            'data-export-toggle': 'true',
            title,
            'aria-label': title,
            'aria-haspopup': 'dialog',
            'aria-expanded': open ? 'true' : 'false',
            'data-active': open ? 'true' : 'false',
            onClick: () => setOpen((value) => !value),
          },
          h(
            'svg',
            { width: 12, height: 12, viewBox: '0 0 12 12', fill: 'none', 'aria-hidden': true },
            h('path', {
              d: 'M6 1.5v6M3.6 5.3 6 7.7l2.4-2.4M2 9.3v1.2h8V9.3',
              stroke: 'currentColor',
              strokeWidth: 1.25,
              strokeLinecap: 'round',
              strokeLinejoin: 'round',
            }),
          ),
          h('span', { className: C + '-btn-label' }, title),
        ),
        h(
          'div',
          { className: C + '-exportpopover', role: 'dialog', 'aria-label': title, hidden: !open },
          h(ExportBar, { context }),
        ),
      );
    }

    const stopToolbar = core.toolbar.add({
      id: 'export-menu',
      group: 'actions',
      order: 10,
      collapsible: false,
      render: (context) => h(ExportMenu, { context }),
    });
    return () => {
      try {
        stopToolbar();
      } catch (error) {
        /* ignore */
      }
      try {
        stopStyles();
      } catch (error) {
        /* ignore */
      }
      try {
        disposeLocale();
      } catch (error) {
        /* ignore */
      }
    };
  },
};
