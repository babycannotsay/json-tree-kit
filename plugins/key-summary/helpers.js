/* Persistence and display helpers for the key-summary plugin. */
import { KEY_SUMMARY_LEGACY_STORE, KEY_SUMMARY_STORE, normalizeStore } from '../../src/models/key-summary-model.js';

function featureCss(C) {
  const p = '.' + C + '-ks';
  return [
    p + '{font-size:12px;line-height:1.5}',
    p + '-count{font-weight:400;color:var(--jt-label-tertiary,#888)}',
    p +
      '-configbtn{display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--jt-border-l1,#ccc);background:transparent;color:var(--jt-label-secondary,#555);border-radius:4px;padding:2px 6px;line-height:1;font:inherit;cursor:pointer;white-space:nowrap}',
    p + '-configbtn svg,' + p + '-menubtn svg{display:block;width:14px;height:14px}',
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
      '-viewtab:focus-visible,' +
      p +
      '-templatetab:focus-visible,' +
      p +
      '-templatetabdel:focus-visible,' +
      p +
      '-menuitem:focus-visible,' +
      p +
      '-cellbtn:focus-visible,' +
      p +
      '-iconbtn:focus-visible{outline:2px solid var(--jt-brand-primary,#2563eb);outline-offset:1px}',
    '.' + C + '-resultbody.' + C + '-ks-body{overflow:hidden;scrollbar-gutter:auto}',
    p + '-body{padding:0 10px 8px;display:flex;flex-direction:column;gap:6px;min-height:0}',
    p + '-row{display:flex;flex-wrap:wrap;gap:4px;align-items:center}',
    p +
      '-select,' +
      p +
      '-input{font:inherit;color:var(--jt-label-primary,#222);background:var(--jt-bg-base,transparent);border:1px solid var(--jt-border-l1,#ccc);border-radius:4px;padding:2px 6px;min-width:0}',
    p + '-input{width:110px}',
    p +
      '-patheditarea{box-sizing:border-box;width:100%;min-height:22px;line-height:1.45;resize:vertical;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}',
    p +
      '-editbar{flex:none;display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;min-width:0;padding:4px 6px;border:1px solid var(--jt-border-l1,rgba(127,127,127,.25));border-radius:6px;background:var(--jt-bg-layer-2,transparent)}',
    p + '-nameinput{flex:0 1 160px;width:auto;min-width:88px;font-weight:600}',
    p +
      '-signature{display:flex;flex-wrap:wrap;gap:4px 6px;align-items:center;font-size:11px;color:var(--jt-label-tertiary,#888)}',
    p + '-barsig{flex:1 1 140px;min-width:0;flex-wrap:nowrap}',
    p +
      '-sigtext{flex:0 1 auto;min-width:0;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:var(--jt-label-secondary,#555);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    p + '-summary{flex:1 1 auto;display:flex;flex-direction:column;gap:2px;min-width:0;min-height:0}',
    p + '-layout{flex:1 1 auto;display:flex;gap:8px;align-items:stretch;min-width:0;min-height:0;overflow:hidden}',
    p +
      '-tabs{flex:0 1 auto;max-width:42%;min-width:84px;height:100%;max-height:none;overflow-y:auto;overflow-x:hidden;scrollbar-width:thin;display:flex;flex-direction:column;gap:1px;padding-right:6px;border-right:1px solid var(--jt-border-l1,rgba(127,127,127,.25))}',
    p +
      '-tab{display:flex;align-items:baseline;justify-content:space-between;gap:6px;width:100%;border:0;border-radius:4px;background:transparent;color:var(--jt-label-secondary,#555);font:inherit;text-align:left;padding:2px 6px;cursor:pointer;min-width:0}',
    p + '-tab:hover{background:var(--jt-interactive-bg-active,rgba(127,127,127,.1))}',
    p +
      '-tab[aria-selected="true"]{background:var(--jt-interactive-bg-active,rgba(127,127,127,.16));color:var(--jt-label-primary,#222);font-weight:600}',
    p + '-tablabel{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    p + '-tabcount{flex:none;font-size:11px;font-weight:400;color:var(--jt-label-tertiary,#888)}',
    p + '-tabcount[data-kind="invalid"]{color:#dc2626}',
    p + '-edittabs{max-width:46%}',
    p + '-editrow{display:flex;align-items:center;gap:3px;min-width:0;border-radius:4px;padding:1px 2px}',
    p + '-editrow-selected{background:var(--jt-interactive-bg-active,rgba(127,127,127,.16))}',
    p + '-labelinput{flex:1 1 auto;width:auto;min-width:0;padding:1px 5px}',
    p + '-editadd{display:flex;flex-wrap:wrap;gap:4px;padding:4px 0 2px}',
    p +
      '-patheditor{flex:none;display:flex;flex-direction:column;gap:3px;min-width:0;padding:4px 6px;border:1px solid var(--jt-border-l1,rgba(127,127,127,.25));border-radius:6px;background:var(--jt-bg-layer-2,transparent)}',
    p +
      '-patheditorhead{display:flex;align-items:center;justify-content:space-between;gap:4px 6px;flex-wrap:wrap;min-width:0}',
    p + '-patheditorlabel{flex:none;font-size:11px;font-weight:600;color:var(--jt-label-secondary,#555)}',
    p + '-smallbtn{font-size:11px;padding:1px 6px;white-space:nowrap}',
    p +
      '-templatebar{flex:none;display:flex;align-items:center;gap:4px;min-width:0;padding-bottom:3px;border-bottom:1px solid var(--jt-border-l1,rgba(127,127,127,.25))}',
    p +
      '-templatetabs{flex:1 1 auto;min-width:0;display:flex;align-items:center;gap:2px;overflow-x:auto;overflow-y:hidden;scrollbar-width:thin;white-space:nowrap}',
    p +
      '-templatetab{display:inline-flex;align-items:center;gap:4px;flex:none;max-width:200px;overflow:hidden;white-space:nowrap;border:0;border-bottom:2px solid transparent;border-radius:4px 4px 0 0;background:transparent;color:var(--jt-label-secondary,#555);font:inherit;line-height:1.4;padding:3px 9px;cursor:pointer}',
    p +
      '-templatetab:hover{background:var(--jt-interactive-bg-active,rgba(127,127,127,.1));color:var(--jt-label-primary,#222)}',
    p +
      '-templatetab[aria-selected="true"]{color:var(--jt-label-primary,#222);font-weight:600;border-bottom-color:var(--jt-brand-primary,#2563eb);background:color-mix(in srgb,var(--jt-brand-primary,#2563eb) 8%,transparent)}',
    p + '-templatetab-unmatched{opacity:.55;font-style:italic}',
    p + '-templatetab-unmatched[aria-selected="true"]{opacity:.8}',
    p + '-templatetabwrap{flex:none;display:inline-flex;align-items:center;min-width:0}',
    p +
      '-templatetabtag{flex:none;font-size:10px;font-style:normal;font-weight:400;line-height:1.3;padding:0 3px;border:1px solid currentColor;border-radius:3px}',
    p +
      '-templatetabdel{flex:none;border:0;border-radius:3px;background:transparent;color:var(--jt-label-tertiary,#888);font:inherit;font-size:14px;line-height:1;padding:1px 4px;cursor:pointer}',
    p + '-templatetabdel:hover{color:#dc2626;background:var(--jt-interactive-bg-active,rgba(127,127,127,.1))}',
    p +
      '-templatetablabel{display:inline-block;max-width:100%;overflow:hidden;text-overflow:ellipsis;vertical-align:bottom}',
    p + '-templatemenu{position:relative;flex:none}',
    p +
      '-menubtn{flex:none;display:inline-flex;align-items:center;justify-content:center;padding:2px 6px;line-height:1}',
    p +
      '-menu{position:absolute;right:0;top:calc(100% + 2px);z-index:20;display:flex;flex-direction:column;gap:2px;min-width:170px;padding:4px;border:1px solid var(--jt-border-l2,#aaa);border-radius:6px;background:var(--jt-bg-layer-1,#fff);box-shadow:0 4px 12px rgba(0,0,0,.15)}',
    p +
      '-menuitem{border:0;border-radius:4px;background:transparent;color:var(--jt-label-primary,#222);font:inherit;text-align:left;padding:3px 8px;cursor:pointer;white-space:nowrap}',
    p + '-menuitem:hover:not(:disabled){background:var(--jt-interactive-bg-active,rgba(127,127,127,.12))}',
    p + '-menuitem:disabled{opacity:.45;cursor:default}',
    p + '-mismatch{flex:none;font-size:11px;color:var(--jt-label-tertiary,#888)}',
    p +
      '-detail{flex:1 1 0;min-width:0;min-height:0;display:flex;flex-direction:column;gap:4px;overflow-x:hidden;overflow-y:auto;scrollbar-width:thin}',
    p + '-detailhead{flex:none;display:flex;align-items:center;gap:6px;min-width:0}',
    p + '-viewtabs{flex:none;display:inline-flex;align-items:center;gap:2px}',
    p +
      '-viewtab{border:0;border-radius:4px;background:transparent;color:var(--jt-label-secondary,#555);font:inherit;font-size:11px;line-height:1.4;padding:1px 7px;cursor:pointer;white-space:nowrap}',
    p +
      '-viewtab:hover{background:var(--jt-interactive-bg-active,rgba(127,127,127,.1));color:var(--jt-label-primary,#222)}',
    p +
      '-viewtab[aria-selected="true"]{background:var(--jt-interactive-bg-active,rgba(127,127,127,.16));color:var(--jt-label-primary,#222);font-weight:600}',
    p +
      '-aggpath{flex:1 1 auto;min-width:0;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px;color:var(--jt-label-tertiary,#888);overflow-wrap:anywhere}',
    p +
      '-tree{flex:1 1 auto;min-height:60px;margin-top:0;padding:4px 0;border:1px solid var(--jt-border-l1,rgba(127,127,127,.25));border-radius:5px;background:var(--jt-bg-base,transparent);max-height:none;overflow:auto;scrollbar-width:thin;font-size:12px}',
    p +
      '-tablewrap{flex:1 1 auto;min-height:60px;overflow:auto;scrollbar-width:thin;border:1px solid var(--jt-border-l1,rgba(127,127,127,.25));border-radius:5px;background:var(--jt-bg-base,transparent)}',
    p + '-table{border-collapse:separate;border-spacing:0;width:100%;font-size:11px;line-height:1.5}',
    p +
      '-table th{position:sticky;top:0;z-index:1;background:var(--jt-bg-layer-1,#fff);color:var(--jt-label-secondary,#555);font-weight:600;text-align:left;white-space:nowrap;padding:3px 8px;border-bottom:1px solid var(--jt-border-l1,rgba(127,127,127,.25))}',
    p +
      '-table td{padding:2px 8px;vertical-align:top;border-bottom:1px solid var(--jt-border-l1,rgba(127,127,127,.12));max-width:320px;overflow-wrap:anywhere}',
    p + '-table tr:last-child td{border-bottom:0}',
    p + '-table tbody tr:hover td{background:var(--jt-interactive-bg-active,rgba(127,127,127,.08))}',
    p + '-rownum{width:1%;white-space:nowrap;text-align:right;color:var(--jt-label-tertiary,#888)}',
    p +
      '-cellbtn{display:block;max-width:280px;margin:0;padding:0;border:0;border-radius:2px;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    p + '-cellbtn:hover{text-decoration:underline}',
    p +
      '-celljson{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:10.5px;color:var(--jt-label-secondary,#555)}',
    p + '-cellmissing{color:var(--jt-label-tertiary,#888)}',
    p +
      '-textrow{flex:1 1 auto;min-height:60px;overflow:auto;scrollbar-width:thin;display:flex;gap:4px;align-items:flex-start;padding:4px 6px;border:1px solid var(--jt-border-l1,rgba(127,127,127,.25));border-radius:5px;background:var(--jt-bg-base,transparent)}',
    p +
      '-text{flex:1 1 auto;min-width:0;margin:0;color:var(--jt-label-primary,#222);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word}',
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
    p +
      '-vars{flex:none;display:flex;flex-direction:column;gap:4px;padding:6px;border:1px solid var(--jt-border-l1,rgba(127,127,127,.25));border-radius:6px;background:var(--jt-bg-layer-2,transparent);max-height:180px;overflow:auto}',
    p + '-varshead{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center}',
    p + '-varslabel{font-weight:600}',
    p + '-smallbtn{padding:0 6px;font-size:11px}',
    p +
      '-btnprimary:not(:disabled){color:#fff;background:var(--jt-brand-primary,#2563eb);border-color:var(--jt-brand-primary,#2563eb)}',
    p + '-btnprimary:hover:not(:disabled){color:#fff;filter:brightness(1.08)}',
    p + '-varsdirty{font-size:11px;color:#b45309;overflow-wrap:anywhere}',
    p +
      '-varsbtn[aria-expanded="true"]{color:var(--jt-brand-primary,#2563eb);border-color:var(--jt-brand-primary,#2563eb)}',
    p + '-varrow{display:flex;flex-wrap:wrap;gap:4px;align-items:flex-start}',
    p + '-varname{flex:0 1 110px;width:110px}',
    p +
      '-varvalue{flex:1 1 180px;min-width:100px;width:auto;box-sizing:border-box;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;min-height:22px;resize:vertical}',
    p + '-varusage{font-size:11px;color:var(--jt-label-tertiary,#888);align-self:center;white-space:nowrap}',
    p + '-hint{font-size:11px;color:var(--jt-label-tertiary,#888);overflow-wrap:anywhere}',
    p + '-varchips{display:flex;flex-wrap:wrap;gap:4px;align-items:center}',
    p + '-varchipslabel{font-size:11px;color:var(--jt-label-tertiary,#888)}',
    p +
      '-varchip{border:1px solid var(--jt-border-l1,#ccc);background:transparent;color:var(--jt-label-secondary,#555);border-radius:10px;padding:0 7px;font:inherit;font-size:11px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;cursor:pointer}',
    p + '-varchip:hover{color:var(--jt-label-primary,#222);border-color:var(--jt-border-l2,#aaa)}',
    p + '-varchip:focus-visible{outline:2px solid var(--jt-brand-primary,#2563eb);outline-offset:1px}',
    p + '-expanded{display:flex;flex-direction:column;gap:2px;font-size:11px;color:var(--jt-label-secondary,#555)}',
    p + '-expandedlabel{color:var(--jt-label-tertiary,#888)}',
    p +
      '-expandedline{display:block;margin:0;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere;color:var(--jt-label-secondary,#555)}',
    p + '-expanded-err{color:#dc2626}',
  ].join('\n');
}

function summaryStoreKey(core) {
  return core && typeof core.getPluginStorageKey === 'function'
    ? core.getPluginStorageKey('key-summary:v3')
    : KEY_SUMMARY_STORE;
}

function legacySummaryStoreKey(core) {
  return core && typeof core.getPluginStorageKey === 'function'
    ? core.getPluginStorageKey('key-summary:v2')
    : KEY_SUMMARY_LEGACY_STORE;
}

function readStored(key) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    return null;
  }
}

/* v3 adds shared variables to templates. Existing v2 configs keep working
   through normalizeStore and are written back under the v3 key on the next
   edit, leaving the v2 copy untouched. */
function loadConfig(core) {
  if (typeof window === 'undefined' || !window.localStorage) return normalizeStore(null);
  const current = readStored(summaryStoreKey(core));
  if (current) return normalizeStore(current);
  const legacy = readStored(legacySummaryStoreKey(core));
  return legacy ? normalizeStore(legacy) : normalizeStore(null);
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

function askConfirm(message) {
  if (typeof window === 'undefined' || typeof window.confirm !== 'function') return false;
  try {
    return window.confirm(message) === true;
  } catch (error) {
    return false;
  }
}

export { featureCss, summaryStoreKey, loadConfig, askTemplateName, askConfirm, statusText };
