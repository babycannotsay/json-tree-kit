/* Persistence, export and display helpers for the key-summary plugin. */
import { KEY_SUMMARY_STORE, normalizeStore } from '../../src/models/key-summary-model.js';

function featureCss(C) {
  const p = '.' + C + '-ks';
  return [
    p + '{font-size:12px;line-height:1.5}',
    p + '-count{font-weight:400;color:var(--jt-label-tertiary,#888)}',
    p +
      '-configbtn{border:1px solid var(--jt-border-l1,#ccc);background:transparent;color:var(--jt-label-secondary,#555);border-radius:4px;padding:1px 8px;font:inherit;cursor:pointer;white-space:nowrap}',
    p + '-configbtn:hover{color:var(--jt-label-primary,#222);border-color:var(--jt-border-l2,#aaa)}',
    p +
      '-configbtn[aria-expanded="true"]{color:var(--jt-brand-primary,#2563eb);border-color:var(--jt-brand-primary,#2563eb);background:color-mix(in srgb,var(--jt-brand-primary,#2563eb) 12%,transparent)}',
    p +
      '-configbtn:focus-visible,' +
      p +
      '-btn:focus-visible{' +
      'outline:2px solid var(--jt-brand-primary,#2563eb);outline-offset:1px}',
    p + '-body{padding:0 10px 8px;display:flex;flex-direction:column;gap:6px}',
    p + '-group{display:flex;flex-direction:column;gap:1px}',
    p +
      '-grouplabel{display:flex;gap:6px;align-items:baseline;padding-top:4px;color:var(--jt-label-secondary,#555);font-weight:600}',
    p + '-more{font-weight:400;color:var(--jt-label-tertiary,#888)}',
    p + '-hit{display:flex;flex-direction:column;gap:2px;padding:2px 0}',
    p +
      '-hitpath{border:0;background:transparent;color:var(--jt-brand-primary,#2563eb);font:inherit;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;text-align:left;padding:0;cursor:pointer;overflow-wrap:anywhere}',
    p + '-hitpath:hover{text-decoration:underline}',
    p +
      '-hitjson{margin:0;padding:4px 6px;border:1px solid var(--jt-border-l1,rgba(127,127,127,.2));border-radius:4px;background:var(--jt-bg-layer-2,transparent);color:var(--jt-label-primary,#222);font:inherit;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere;max-height:240px;overflow:auto}',
    p + '-rulelist{display:flex;flex-direction:column;gap:2px}',
    p +
      '-rulesection{display:flex;flex-direction:column;border-top:1px dashed var(--jt-border-l1,rgba(127,127,127,.2))}',
    p +
      '-rulehead{display:flex;align-items:center;gap:6px;width:100%;border:0;background:transparent;color:inherit;font:inherit;text-align:left;padding:4px 2px;cursor:pointer}',
    p + '-rulehead:hover{background:var(--jt-interactive-bg-active,rgba(127,127,127,.12))}',
    p + '-rulelabel{font-weight:600;color:var(--jt-label-secondary,#555);overflow-wrap:anywhere}',
    p + '-rulecount{font-weight:400;color:var(--jt-label-tertiary,#888)}',
    p + '-rulebadge{font-size:11px;font-weight:400;color:#b45309}',
    p + '-rulebody{display:flex;flex-direction:column;gap:2px;padding:0 4px 6px 16px}',
    p + '-empty{padding:2px 0;color:var(--jt-label-tertiary,#888)}',
    p + '-warn{padding:2px 0;color:#b45309}',
    p +
      '-editor{display:flex;flex-direction:column;gap:6px;padding:8px;border:1px solid var(--jt-border-l1,rgba(127,127,127,.25));border-radius:6px;background:var(--jt-bg-layer-2,transparent)}',
    p + '-row{display:flex;flex-wrap:wrap;gap:4px;align-items:center}',
    p +
      '-select,' +
      p +
      '-input{font:inherit;color:var(--jt-label-primary,#222);background:var(--jt-bg-base,transparent);border:1px solid var(--jt-border-l1,#ccc);border-radius:4px;padding:2px 6px;min-width:0}',
    p + '-input{width:110px}',
    p + '-pattern{flex:1 1 180px;width:auto;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}',
    p +
      '-rule{display:flex;flex-direction:column;gap:2px;padding:4px 0;border-top:1px dashed var(--jt-border-l1,rgba(127,127,127,.2))}',
    p + '-rule[data-invalid="true"] ' + p + '-pattern{border-color:#dc2626}',
    p + '-error{color:#dc2626;font-size:11px}',
    p + '-status[data-kind="error"]{color:#dc2626}',
    p + '-status[data-kind="ok"]{color:var(--jt-label-tertiary,#777)}',
    p + '-matchhint{font-size:11px;color:var(--jt-label-tertiary,#888)}',
    p + '-matchinput{width:auto;flex:1 1 160px}',
    p + '-matchreadonly{display:flex;flex-direction:column;gap:3px;padding:4px 0;min-width:0}',
    p + '-matchitem{display:flex;gap:6px;align-items:baseline;min-width:0;font-size:12px;line-height:1.5}',
    p + '-matchlabel{flex:0 0 auto;white-space:nowrap;color:var(--jt-label-tertiary,#888)}',
    p +
      '-matchvalue{min-width:0;white-space:pre-wrap;overflow-wrap:anywhere;color:var(--jt-label-primary,#222);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}',
    p +
      '-btn{border:1px solid var(--jt-border-l1,#ccc);background:transparent;color:var(--jt-label-secondary,#555);border-radius:4px;padding:1px 8px;font:inherit;cursor:pointer}',
    p + '-btn:hover:not(:disabled){color:var(--jt-label-primary,#222);border-color:var(--jt-border-l2,#aaa)}',
    p + '-btn:disabled{opacity:.45;cursor:default}',
    p +
      '-iconbtn{border:0;background:transparent;color:var(--jt-label-tertiary,#888);font:inherit;font-size:14px;line-height:1;padding:1px 4px;cursor:pointer}',
  ].join('\n');
}

function tryDownload(fileName, text) {
  try {
    if (
      typeof document === 'undefined' ||
      typeof Blob === 'undefined' ||
      typeof URL === 'undefined' ||
      typeof URL.createObjectURL !== 'function'
    )
      return false;
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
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

function summaryStoreKey(core) {
  return core && typeof core.getPluginStorageKey === 'function'
    ? core.getPluginStorageKey('key-summary:v1')
    : KEY_SUMMARY_STORE;
}

function loadConfig(core) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return normalizeStore(null);
    const raw = window.localStorage.getItem(summaryStoreKey(core));
    return raw ? normalizeStore(JSON.parse(raw)) : normalizeStore(null);
  } catch (error) {
    return normalizeStore(null);
  }
}

function askTemplateName(core, defaultName) {
  if (typeof window === 'undefined' || typeof window.prompt !== 'function') return defaultName;
  try {
    const value = window.prompt(core.translate('ksTemplateName'), defaultName);
    if (value === null) return null;
    const trimmed = typeof value === 'string' ? value.trim() : '';
    return trimmed || defaultName;
  } catch (error) {
    return defaultName;
  }
}

function statusText(core, status) {
  let text = core.translate(status.key);
  if (status.params) {
    for (const name of Object.keys(status.params)) {
      text = text.split('{' + name + '}').join(String(status.params[name]));
    }
  }
  return text;
}

function formatProjectedJson(projection) {
  let text;
  try {
    if (projection) text = JSON.stringify(projection.value, null, 2);
  } catch (error) {
    text = undefined;
  }
  if (typeof text !== 'string') text = '';
  const limit = 4000;
  return text.length > limit ? text.slice(0, limit) + '\n…' : text;
}

export { featureCss, tryDownload, summaryStoreKey, loadConfig, askTemplateName, statusText, formatProjectedJson };
