/* export — bundled plugin: export the open document as formatted/minified JSON, CSV or YAML. */
import { serializeForExport } from '../src/client/export-model.js';

const MESSAGES = {
  en: {
    expTitle: 'Export',
    expFormat: 'Format',
    expPretty: 'JSON (formatted)',
    expMin: 'JSON (minified)',
    expCsv: 'CSV table',
    expYaml: 'YAML',
    expCopy: 'Copy',
    expDownload: 'Download',
    expCopied: 'Copied',
    expDownloaded: 'Downloaded',
    expDownloadFailedCopied: 'Download unavailable — copied to clipboard',
    expError: 'Export failed',
  },
  zh: {
    expTitle: '导出',
    expFormat: '导出格式',
    expPretty: 'JSON（格式化）',
    expMin: 'JSON（压缩）',
    expCsv: 'CSV 表格',
    expYaml: 'YAML',
    expCopy: '复制',
    expDownload: '下载',
    expCopied: '已复制',
    expDownloaded: '已下载',
    expDownloadFailedCopied: '当前环境无法下载，已复制到剪贴板',
    expError: '导出失败',
  },
};

const FORMATS = [
  { id: 'json-pretty', labelKey: 'expPretty', ext: 'json', mime: 'application/json' },
  { id: 'json-min', labelKey: 'expMin', ext: 'json', mime: 'application/json' },
  { id: 'csv', labelKey: 'expCsv', ext: 'csv', mime: 'text/csv' },
  { id: 'yaml', labelKey: 'expYaml', ext: 'yaml', mime: 'application/yaml' },
];

function tryDownload(fileName, text, mime) {
  try {
    if (typeof document === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') return false;
    const url = URL.createObjectURL(new Blob([text], { type: mime + ';charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    link.remove();
    if (typeof URL.revokeObjectURL === 'function') setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch (error) {
    return false;
  }
}

function fileBase(context, core) {
  let source = typeof context.storageKey === 'string' && context.storageKey ? context.storageKey : '';
  if (!source && typeof core.getStorageKey === 'function') source = String(core.getStorageKey() || '');
  const clean = source.split(/[\\/]/).pop() || 'document.json';
  const base = clean.replace(/\.(json|jsonc|json5|jsonl|ndjson)$/i, '');
  return base || 'document';
}

export default {
  id: 'export',
  title: { zh: '导出 / 转换', en: 'Export / convert' },
  description: { zh: '把当前 JSON 导出为格式化/压缩 JSON、CSV 或 YAML，支持复制或下载', en: 'Export the current JSON as formatted/minified JSON, CSV or YAML, via copy or download' },
  activate(core) {
    const h = core.h;
    const C = core.prefix;
    const React = core.React;
    const { useState } = React;

    const disposeLocale = core.locale.add(MESSAGES);
    const stopStyles = core.styles.add(`
.${C}-exportbar{flex:none;display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:4px 8px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1);font-size:11px}
.${C}-exportbar select{height:22px;border:1px solid var(--jt-border-l1);border-radius:4px;background:var(--jt-bg-base);color:inherit;font:inherit;font-size:11px;padding:0 4px}
.${C}-exportbtn{height:22px;padding:0 8px;border:1px solid var(--jt-border-l1);border-radius:4px;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:11px;cursor:pointer;white-space:nowrap}
.${C}-exportbtn:hover{color:var(--jt-label-primary);border-color:var(--jt-border-l2,var(--jt-border-l1))}
.${C}-exportbtn:disabled{opacity:.45;cursor:default}
.${C}-exportstatus{color:var(--jt-label-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:260px}
.${C}-exportstatus[data-error="true"]{color:var(--jt-state-error-primary)}
`);

    function ExportBar({ context }) {
      const [format, setFormat] = useState('json-pretty');
      const [status, setStatus] = useState(null);
      const [error, setError] = useState('');
      const tree = context.tree;
      const rootValue = tree && tree.nodes && tree.nodes[tree.rootId] ? tree.nodes[tree.rootId].value : undefined;
      if (!tree) return null;
      const spec = FORMATS.find((entry) => entry.id === format) || FORMATS[0];
      /* Serialization is deferred until the user actually copies or downloads:
         the bar is mounted in every tree view, so computing it during render
         would stringify the whole document on every tree change. */
      const serialize = () => {
        try {
          const result = serializeForExport(rootValue, format);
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
        const ok = core.copy(result.text);
        setStatus({ ok, key: ok ? 'expCopied' : 'expError' });
      };
      const handleDownload = () => {
        const result = serialize();
        if (!result) return;
        const fileName = fileBase(context, core) + '.' + spec.ext;
        const downloaded = tryDownload(fileName, result.text, result.mime || spec.mime);
        if (downloaded) {
          setStatus({ ok: true, key: 'expDownloaded' });
          return;
        }
        const copied = core.copy(result.text);
        setStatus({ ok: copied, key: copied ? 'expDownloadFailedCopied' : 'expError' });
      };
      return h('div', { className: C + '-exportbar', 'data-json-tree-export': 'true' },
        h('span', { className: C + '-exportlabel' }, core.translate('expTitle')),
        h('select', {
          value: format,
          'data-export-format': 'true',
          'aria-label': core.translate('expFormat'),
          title: core.translate('expFormat'),
          onChange: (event) => { setFormat(event.target.value); setStatus(null); setError(''); },
        }, FORMATS.map((entry) => h('option', { key: entry.id, value: entry.id }, core.translate(entry.labelKey)))),
        h('button', {
          type: 'button',
          className: C + '-exportbtn',
          'data-export-copy': 'true',
          onClick: handleCopy,
        }, core.translate('expCopy')),
        h('button', {
          type: 'button',
          className: C + '-exportbtn',
          'data-export-download': 'true',
          onClick: handleDownload,
        }, core.translate('expDownload')),
        status && !status.ok && error
          ? h('span', { className: C + '-exportstatus', 'data-error': 'true', role: 'alert' }, core.translate('expError') + ': ' + error)
          : null,
        status
          ? h('span', { className: C + '-exportstatus', 'data-error': status.ok ? 'false' : 'true', role: 'status' }, core.translate(status.key))
          : null);
    }

    const stopPanel = core.panels.add({
      id: 'export-bar',
      render: (context) => h(ExportBar, { context }),
    });
    return () => {
      try { stopPanel(); } catch (error) { /* ignore */ }
      try { stopStyles(); } catch (error) { /* ignore */ }
      try { disposeLocale(); } catch (error) { /* ignore */ }
    };
  },
};
