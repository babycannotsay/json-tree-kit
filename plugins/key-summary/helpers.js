/* Persistence and display helpers for the key-summary plugin. */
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
      '-btn:focus-visible,' +
      p +
      '-tab:focus-visible,' +
      p +
      '-iconbtn:focus-visible{outline:2px solid var(--jt-brand-primary,#2563eb);outline-offset:1px}',
    p + '-body{padding:0 10px 8px;display:flex;flex-direction:column;gap:6px}',
    p + '-row{display:flex;flex-wrap:wrap;gap:4px;align-items:center}',
    p +
      '-select,' +
      p +
      '-input{font:inherit;color:var(--jt-label-primary,#222);background:var(--jt-bg-base,transparent);border:1px solid var(--jt-border-l1,#ccc);border-radius:4px;padding:2px 6px;min-width:0}',
    p + '-input{width:110px}',
    p +
      '-path{flex:1 1 200px;width:auto;min-height:22px;line-height:1.45;resize:vertical;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}',
    p +
      '-editor{display:flex;flex-direction:column;gap:6px;padding:8px;border:1px solid var(--jt-border-l1,rgba(127,127,127,.25));border-radius:6px;background:var(--jt-bg-layer-2,transparent)}',
    p + '-items{display:flex;flex-direction:column;gap:4px;min-width:0}',
    p + '-item{display:flex;gap:4px;align-items:center;min-width:0}',
    p +
      '-signature{display:flex;flex-wrap:wrap;gap:4px 6px;align-items:baseline;font-size:11px;color:var(--jt-label-tertiary,#888)}',
    p +
      '-sigtext{min-width:0;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:var(--jt-label-secondary,#555);overflow-wrap:anywhere}',
    p + '-summary{display:flex;flex-direction:column;gap:2px;min-width:0}',
    p + '-layout{display:flex;gap:8px;align-items:flex-start;min-width:0}',
    p +
      '-tabs{flex:0 1 auto;max-width:42%;min-width:84px;max-height:340px;overflow:auto;display:flex;flex-direction:column;gap:1px;padding-right:6px;border-right:1px solid var(--jt-border-l1,rgba(127,127,127,.25))}',
    p +
      '-tab{display:flex;align-items:baseline;justify-content:space-between;gap:6px;width:100%;border:0;border-radius:4px;background:transparent;color:var(--jt-label-secondary,#555);font:inherit;text-align:left;padding:2px 6px;cursor:pointer;min-width:0}',
    p + '-tab:hover{background:var(--jt-interactive-bg-active,rgba(127,127,127,.1))}',
    p +
      '-tab[aria-selected="true"]{background:var(--jt-interactive-bg-active,rgba(127,127,127,.16));color:var(--jt-label-primary,#222);font-weight:600}',
    p + '-tablabel{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    p + '-tabcount{flex:none;font-size:11px;font-weight:400;color:var(--jt-label-tertiary,#888)}',
    p + '-tabcount[data-kind="invalid"]{color:#dc2626}',
    p + '-detail{flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:4px}',
    p + '-detailmeta{display:flex;align-items:baseline;gap:6px;min-width:0}',
    p +
      '-aggpath{min-width:0;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px;color:var(--jt-label-tertiary,#888);overflow-wrap:anywhere}',
    p +
      '-tree{margin-top:0;padding:4px 0;border:1px solid var(--jt-border-l1,rgba(127,127,127,.25));border-radius:5px;background:var(--jt-bg-base,transparent);max-height:340px;overflow:auto;font-size:12px}',
    p +
      '-json{margin:0;padding:6px 8px;border:1px solid var(--jt-border-l1,rgba(127,127,127,.25));border-radius:5px;background:var(--jt-bg-base,transparent);color:var(--jt-label-primary,#222);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:10.5px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word}',
    p + '-miss{color:var(--jt-label-tertiary,#888)}',
    p + '-error{color:#dc2626;font-size:11px;overflow-wrap:anywhere}',
    p + '-empty{padding:2px 0;color:var(--jt-label-tertiary,#888)}',
    p + '-guide{padding:4px 0;color:var(--jt-label-secondary,#555)}',
    p + '-status[data-kind="error"]{color:#dc2626}',
    p + '-status[data-kind="ok"]{color:var(--jt-label-tertiary,#777)}',
    p +
      '-btn{border:1px solid var(--jt-border-l1,#ccc);background:transparent;color:var(--jt-label-secondary,#555);border-radius:4px;padding:1px 8px;font:inherit;cursor:pointer}',
    p + '-btn:hover:not(:disabled){color:var(--jt-label-primary,#222);border-color:var(--jt-border-l2,#aaa)}',
    p + '-btn:disabled{opacity:.45;cursor:default}',
    p +
      '-iconbtn{border:0;background:transparent;color:var(--jt-label-tertiary,#888);font:inherit;font-size:14px;line-height:1;padding:1px 4px;cursor:pointer}',
  ].join('\n');
}

function summaryStoreKey(core) {
  return core && typeof core.getPluginStorageKey === 'function'
    ? core.getPluginStorageKey('key-summary:v2')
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

export { featureCss, summaryStoreKey, loadConfig, askTemplateName, statusText };
