import { C } from './constants.js';


export const CSS = `
.${C},.${C}[data-theme="light"]{--jt-bg-base:#ffffff;--jt-bg-layer-1:#f6f7f9;--jt-bg-layer-2:#eef0f3;--jt-border-l1:#dfe1e6;--jt-border-l2:#c5c9d1;--jt-brand-primary:#3b6ef5;--jt-font-mono:ui-monospace,"SFMono-Regular","Cascadia Mono",Consolas,"Liberation Mono",monospace;--jt-interactive-bg-hover:#e9ecf2;--jt-interactive-bg-active:#dde3f0;--jt-label-primary:#1f2329;--jt-label-secondary:#5c6370;--jt-label-tertiary:#8a919e;--jt-state-error-primary:#d93025;--jt-state-idle-primary:#7c8494;--jt-state-success-primary:#188038;--jt-state-warning-primary:#b06000;--jt-key:#c41a16;--jt-str:#2f7d32;--jt-num:#8a5300;--jt-bool:#0066b8;--jt-null:#7a3e9d;--jt-punct:#4a4f57}
.${C}[data-theme="dark"]{--jt-bg-base:#1e1f22;--jt-bg-layer-1:#26282c;--jt-bg-layer-2:#30333a;--jt-border-l1:#3a3d44;--jt-border-l2:#4c5059;--jt-brand-primary:#6ea8fe;--jt-interactive-bg-hover:#30333a;--jt-interactive-bg-active:#3a3f4b;--jt-label-primary:#e6e8ec;--jt-label-secondary:#a8adb7;--jt-label-tertiary:#7b818c;--jt-state-error-primary:#ff6b6b;--jt-state-idle-primary:#9299a5;--jt-state-success-primary:#5cc98a;--jt-state-warning-primary:#e0a23c;--jt-key:#e06c75;--jt-str:#98c379;--jt-num:#d19a66;--jt-bool:#61afef;--jt-null:#c678dd;--jt-punct:#abb2bf}
.${C}{position:relative;display:flex;flex-direction:column;height:100%;min-height:0;background:var(--jt-bg-base);color:var(--jt-label-primary);container-type:inline-size;font-family:ui-monospace,"SFMono-Regular","Cascadia Mono",Consolas,"Liberation Mono",monospace}
.${C}-root{display:flex;flex-direction:column;height:100%;min-height:0;flex:1 1 auto}
.${C}-root>.${C}{flex:1 1 auto;height:auto;min-height:0}
.${C}-modebar{flex:none;display:flex;align-items:center;gap:4px;padding:5px 8px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1)}
.${C}-modebtn{appearance:none;border:1px solid transparent;border-radius:5px;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:11px;line-height:1;padding:4px 9px;cursor:pointer;transition:background-color .12s ease,border-color .12s ease,color .12s ease}
.${C}-modebtn:hover{color:var(--jt-label-primary);background:var(--jt-interactive-bg-hover)}
.${C}-modebtn:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:1px}
.${C}-modebtn[data-mode-action="true"]:not([data-active="true"]){border-color:var(--jt-border-l1);background:var(--jt-bg-base);color:var(--jt-label-primary);font-weight:500}
.${C}-modebtn[data-mode-action="true"]:not([data-active="true"]):hover{border-color:var(--jt-border-l2);background:var(--jt-bg-layer-2);color:var(--jt-label-primary)}
.${C}-modebtn[data-mode-action="true"]:not([data-active="true"]):active{background:var(--jt-interactive-bg-active)}
.${C}-modebtn[data-active="true"]{color:var(--jt-bg-base);background:var(--jt-brand-primary);font-weight:600}
.${C}-toolbar{flex:none;display:flex;align-items:center;flex-wrap:wrap;gap:4px 6px;padding:6px 10px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1)}
.${C}-viewswitch,.${C}-toolgroup{display:flex;align-items:center;gap:3px;min-width:0;flex:0 1 auto}
.${C}-viewswitch{order:1;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}
.${C}-viewswitch::-webkit-scrollbar{display:none}
.${C}-viewswitch .${C}-btn{flex:none;padding:0 7px;font-weight:500}
.${C}-viewswitch .${C}-btn[data-active="true"]{color:var(--jt-label-primary);background:var(--jt-interactive-bg-active);font-weight:600}
.${C}-viewswitch .${C}-btn:disabled{opacity:.42;cursor:not-allowed}
.${C}-viewswitch .${C}-btn:disabled:hover{background:transparent;color:var(--jt-label-secondary)}
.${C}-findbar{order:2;flex:1 1 240px;min-width:0;max-width:560px;display:flex;align-items:center;gap:4px}
.${C}-findmodes{display:inline-flex;flex:none;padding:2px;gap:1px;border-radius:6px;background:var(--jt-bg-layer-2)}
.${C}-findmode{height:20px;padding:0 6px;border:0;border-radius:4px;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:10.5px;line-height:20px;cursor:pointer;white-space:nowrap}
.${C}-findmode[data-active="true"]{background:var(--jt-bg-base);color:var(--jt-label-primary);font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,.12)}
.${C}-findslot{display:flex;flex:1 1 auto;min-width:0}
.${C}-findslot[hidden]{display:none}
.${C}-findbar .${C}-search,.${C}-findbar .${C}-querybox{flex:1 1 auto;min-width:0;max-width:none}
.${C}-toolgroup[data-group="tree"]{order:3}
.${C}-toolgroup[data-group="custom"]{order:4}
.${C}-toolgroup[data-group="actions"]{order:5}
.${C}-more{order:6;position:relative;display:inline-flex;margin-left:auto}
.${C}-more-btn{width:28px;justify-content:center;padding:0}
.${C}-more-menu{position:absolute;top:calc(100% + 6px);right:0;z-index:50;min-width:192px;max-width:min(320px,calc(100vw - 24px));max-height:min(420px,70vh);overflow:auto;display:flex;flex-direction:column;gap:2px;padding:4px;border:1px solid var(--jt-border-l1);border-radius:8px;background:var(--jt-bg-base);box-shadow:0 8px 24px rgba(0,0,0,.18)}
.${C}-more-entry{display:flex;min-width:0}
.${C}-more-entry:empty{display:none}
.${C}-more-entry>.${C}-btn{flex:1 1 auto;width:100%;justify-content:flex-start;height:28px}
.${C}-more-menu .${C}-expandmenu{display:flex;flex:1 1 auto;flex-direction:column;align-items:stretch;width:100%}
.${C}-more-menu .${C}-expandmenu>.${C}-btn{width:100%;justify-content:flex-start;height:28px}
.${C}-more-menu .${C}-expandpopover{position:static;margin:2px 0 4px 12px;box-shadow:none;min-width:0}
.${C}-more-menu .${C}-exportmenu{display:flex;flex:1 1 auto;flex-direction:column;align-items:stretch;min-width:0}
.${C}-more-menu .${C}-exportmenu>.${C}-btn{width:100%;justify-content:flex-start;height:28px}
.${C}-more-menu .${C}-exportpopover{position:static;margin:2px 0 4px 12px;box-shadow:none;width:auto;max-width:100%;min-width:0}
.${C}-hostpanel{flex:1 1 auto;min-height:0;display:flex;flex-direction:column}
.${C}-hostpanel>*{flex:1 1 auto;min-height:0}
.${C}-toolbar[data-toolbar-layout="medium"] .${C}-viewswitch .${C}-btn-label,.${C}-toolbar[data-toolbar-layout="medium"] .${C}-toolgroup .${C}-btn-label,.${C}-toolbar[data-toolbar-layout="compact"] .${C}-viewswitch .${C}-btn-label,.${C}-toolbar[data-toolbar-layout="compact"] .${C}-toolgroup .${C}-btn-label{display:none}
.${C}-toolbar[data-toolbar-layout="medium"] .${C}-viewswitch .${C}-btn,.${C}-toolbar[data-toolbar-layout="medium"] .${C}-toolgroup .${C}-btn,.${C}-toolbar[data-toolbar-layout="compact"] .${C}-viewswitch .${C}-btn,.${C}-toolbar[data-toolbar-layout="compact"] .${C}-toolgroup .${C}-btn{width:28px;height:28px;min-width:28px;padding:0;justify-content:center}
.${C}-toolbar[data-toolbar-layout="medium"] .${C}-more-btn,.${C}-toolbar[data-toolbar-layout="compact"] .${C}-more-btn{height:28px;width:28px}
.${C}-toolbar[data-toolbar-layout="compact"] .${C}-findbar{order:20;flex:1 1 100%;max-width:none;width:100%}
.${C}-btn{display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 8px;border:1px solid transparent;border-radius:6px;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:12px;line-height:1;cursor:pointer;white-space:nowrap}
.${C}-btn:hover{background:var(--jt-bg-layer-2);color:var(--jt-label-primary)}
.${C}-btn:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:1px}
.${C}-btn svg{display:block;flex:none}
.${C}-level{flex:none;height:24px;max-width:84px;border:1px solid var(--jt-border-l1);border-radius:6px;background:var(--jt-bg-base);color:var(--jt-label-secondary);font:inherit;font-size:11px;padding:0 4px;outline:none}
.${C}-level:focus-visible{border-color:var(--jt-brand-primary)}
.${C}-stat{flex:none;margin-left:auto;color:var(--jt-label-secondary);font-size:11px;white-space:nowrap;font-variant-numeric:tabular-nums}
.${C}-scroll{flex:1 1 auto;min-height:0;overflow:auto;padding:6px 0 32px;outline:none}
.${C}-row{position:relative;display:flex;align-items:baseline;gap:4px;padding-right:12px;font-size:12.5px;line-height:20px;white-space:pre;outline:none}
.${C}-row[data-branch="true"]{cursor:pointer}
.${C}-row[data-branch="true"]:hover{background:var(--jt-bg-layer-1)}
.${C}-row:focus-visible{box-shadow:inset 0 0 0 1px var(--jt-brand-primary);border-radius:4px}
.${C}-row[data-match="true"]{background:color-mix(in srgb,var(--jt-brand-primary) 10%,transparent)}
.${C}-row[data-active="true"]{background:color-mix(in srgb,var(--jt-brand-primary) 22%,transparent);box-shadow:inset 2px 0 0 var(--jt-brand-primary)}
.${C}-row[data-selected="true"]{background:color-mix(in srgb,var(--jt-brand-primary) 15%,transparent)}
.${C}-guides{position:absolute;top:0;bottom:0;pointer-events:none;background-image:repeating-linear-gradient(to right,var(--jt-border-l1) 0 1px,transparent 1px 14px);background-position:6px 0;opacity:.85}
.${C}-chev{flex:none;width:14px;height:14px;display:inline-flex;align-items:center;justify-content:center;align-self:center;color:var(--jt-state-idle-primary)}
.${C}-chev svg{transition:transform .12s ease}
.${C}-row[data-open="true"]>.${C}-chev svg{transform:rotate(90deg)}
.${C}-key{cursor:pointer}
.${C}-index{cursor:pointer}
.${C}-value{cursor:pointer}
.${C}-key{color:var(--jt-key)}
.${C}-index{color:var(--jt-state-idle-primary);font-variant-numeric:tabular-nums}
.${C}-punct{color:var(--jt-punct)}
.${C}-brace{color:var(--jt-punct);font-weight:500}
.${C}-colon{color:var(--jt-punct);margin-right:2px}
.${C}-count{display:inline-block;align-self:center;margin:0 4px;padding:0 5px;border-radius:999px;background:var(--jt-bg-layer-2);color:var(--jt-label-secondary);font-size:10px;line-height:15px;font-variant-numeric:tabular-nums;vertical-align:baseline}
.${C}-preview{color:var(--jt-label-secondary);opacity:.72;margin-left:4px}
.${C}-row[data-branch="true"][data-open="false"]>.${C}-value{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.${C}-value{flex:0 1 auto;min-width:0;white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word}
.${C}-fill{flex:1 1 auto;min-width:0}
.${C}-status{flex:none;display:flex;align-items:center;gap:8px;padding:4px 10px;font-size:11px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1);color:var(--jt-label-secondary)}
.${C}-status[data-error="true"]{color:var(--jt-state-error-primary)}
.${C}-reload{flex:none;height:20px;padding:0 8px;border:1px solid var(--jt-border-l1);border-radius:5px;background:var(--jt-bg-base);color:inherit;font:inherit;font-size:11px;cursor:pointer}
.${C}-prim[data-kind="string"]{color:var(--jt-str)}
.${C}-prim[data-kind="number"]{color:var(--jt-num);font-variant-numeric:tabular-nums}
.${C}-prim[data-kind="boolean"]{color:var(--jt-bool)}
.${C}-prim[data-kind="null"]{color:var(--jt-null)}
.${C}-state{flex:1 1 auto;min-height:0;overflow:auto;padding:24px 18px;display:flex;flex-direction:column;gap:8px;align-items:flex-start}
.${C}-state-title{font-size:13px;font-weight:600;color:var(--jt-state-error-primary)}
.${C}-state-msg{font-size:12px;color:var(--jt-label-primary);word-break:break-word}
.${C}-state-at{font-size:11px;color:var(--jt-label-secondary)}
.${C}-state-code{margin:0;padding:8px 10px;border-radius:8px;background:var(--jt-bg-layer-1);border:1px solid var(--jt-border-l1);font:inherit;font-size:11.5px;line-height:1.5;overflow:auto;max-width:100%;white-space:pre}
.${C}-state-hint{font-size:11.5px;color:var(--jt-label-secondary)}
.${C}-empty{padding:24px 18px;color:var(--jt-label-secondary);font-size:12px}
.${C}-crumbs{flex:none;display:flex;align-items:center;gap:8px;padding:5px 10px;border-top:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1);font-size:11px;min-height:26px}
.${C}-path{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--jt-label-secondary)}
.${C}-path{display:flex;align-items:center;gap:2px}
.${C}-crumb{flex:none;border:0;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:11px;line-height:18px;padding:0 4px;border-radius:4px;cursor:pointer;white-space:nowrap}
.${C}-crumb:hover{color:var(--jt-label-primary);background:var(--jt-bg-layer-2)}
.${C}-sep{flex:none;color:var(--jt-label-tertiary);opacity:.7}
.${C}-version{flex:none;color:var(--jt-label-tertiary);font-size:10px;opacity:.75}
.${C}-path[title=""]{color:var(--jt-label-secondary);opacity:.8}
.${C}-copy{flex:none;height:20px;padding:0 8px;border:1px solid var(--jt-border-l1);border-radius:5px;background:var(--jt-bg-base);color:var(--jt-label-secondary);font:inherit;font-size:11px;cursor:pointer}
.${C}-copy:hover{color:var(--jt-label-primary);border-color:var(--jt-border-l2)}
.${C}-btn[data-active="true"]{color:var(--jt-label-primary);background:var(--jt-interactive-bg-active)}
@container (max-width:340px){.${C}-stat{display:none}.${C}-viewswitch .${C}-btn-label,.${C}-toolgroup .${C}-btn-label{display:none}}
.${C}-toolbar[data-toolbar-layout="medium"] .${C}-btn[data-label-only="true"],.${C}-toolbar[data-toolbar-layout="compact"] .${C}-btn[data-label-only="true"]{width:auto;min-width:28px;padding:0 8px;justify-content:center}
.${C}-toolbar[data-toolbar-layout="medium"] .${C}-btn[data-label-only="true"] .${C}-btn-label,.${C}-toolbar[data-toolbar-layout="compact"] .${C}-btn[data-label-only="true"] .${C}-btn-label{display:inline}
.${C}-modebar-spacer{flex:1 1 auto}
.${C}-pluginpanel{flex:none;display:flex;flex-direction:column;gap:6px;padding:8px 10px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1);font-size:11.5px;max-height:40%;overflow:auto}
.${C}-plugin-head{display:flex;align-items:center;gap:8px;min-width:0}
.${C}-plugin-title{flex:none;font-size:12px;font-weight:600;color:var(--jt-label-primary)}
.${C}-plugin-hint{flex:1 1 auto;min-width:0;color:var(--jt-label-secondary);font-size:10.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.${C}-plugin-list{display:flex;flex-direction:column;gap:4px}
.${C}-plugin-row{display:flex;align-items:center;gap:6px;min-width:0;padding:3px 0;border-top:1px solid var(--jt-border-l1)}
.${C}-plugin-row[data-enabled="false"] .${C}-plugin-name{opacity:.55}
.${C}-plugin-name{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--jt-label-primary)}
.${C}-plugin-desc{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--jt-label-tertiary);font-size:10.5px}
.${C}-plugin-status{flex:0 0 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--jt-label-secondary);font-size:10.5px}
.${C}-plugin-status[data-error="true"]{flex:1 1 auto;color:var(--jt-state-error-primary);white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:anywhere}
.${C}-plugin-remove{flex:none;border:0;background:transparent;color:var(--jt-label-secondary);cursor:pointer;padding:0 3px;font-size:13px;line-height:1;border-radius:4px}
.${C}-plugin-remove:hover{color:var(--jt-state-error-primary);background:var(--jt-bg-layer-2)}
.${C}-plugin-tag{flex:none;padding:1px 5px;border:1px solid var(--jt-border-l1);border-radius:999px;color:var(--jt-label-tertiary);font-size:9.5px;line-height:1.25}
.${C}-plugin-empty{color:var(--jt-label-tertiary);font-size:10.5px}
.${C}-pluginbar{flex:none;display:flex;align-items:center;justify-content:flex-end;padding:6px 10px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1)}
.${C}-viewbar{flex:none;display:flex;align-items:center;gap:6px;padding:6px 10px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1)}
.${C}-viewbar .${C}-search{flex:1 1 auto;max-width:none}
.${C}-pastedwrap{display:flex;flex-direction:column;height:100%;min-height:0;flex:1 1 auto}
.${C}-pastedwrap>.${C}{flex:1 1 auto;min-height:0;height:auto}
.${C}-pastebar{flex:none;display:flex;align-items:center;gap:6px;padding:6px 10px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1)}
.${C}-pasteoverlay{position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(0,0,0,.42)}
.${C}-pastebox{display:flex;flex-direction:column;gap:8px;width:min(720px,100%);max-height:85vh;padding:14px;border:1px solid var(--jt-border-l1);border-radius:10px;background:var(--jt-bg-layer-1);color:var(--jt-label-primary);box-shadow:0 12px 40px rgba(0,0,0,.28)}
.${C}-pastehead{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:13px;font-weight:600}
.${C}-pastetext{flex:1 1 auto;min-height:220px;max-height:56vh;resize:vertical;padding:10px;border:1px solid var(--jt-border-l1);border-radius:8px;background:var(--jt-bg-base);color:var(--jt-label-primary);font:inherit;font-size:12px;line-height:1.5;outline:none;white-space:pre;overflow:auto}
.${C}-pastetext:focus-visible{border-color:var(--jt-brand-primary)}
.${C}-pasteerror{font-size:12px;color:var(--jt-state-error-primary);white-space:pre-wrap;word-break:break-word}
.${C}-pasteformat{display:flex;align-items:center;gap:6px;margin-right:auto;font-size:12px;color:var(--jt-label-secondary)}
.${C}-pasteformat>select{padding:4px 6px;border:1px solid var(--jt-border-l1);border-radius:6px;background:var(--jt-bg-base);color:var(--jt-label-primary);font:inherit;font-size:12px}
.${C}-pasteactions{display:flex;align-items:center;justify-content:flex-end;gap:6px}
.${C}-sidebar-pasted{display:flex;flex-direction:column;flex:1 1 auto;min-height:0}
.${C}-sidebar-pasted>.${C}-root{flex:1 1 auto;min-height:0}
.${C}-pastetab{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;height:100%}
.${C}-pastetab-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;flex:1 1 auto;padding:24px;text-align:center;color:var(--jt-label-tertiary);font-size:12.5px}
.${C}-plugin-slot{display:inline-flex;align-items:center}
.${C}-rowact{flex:none;align-self:flex-start;margin-top:1px;display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;margin-left:2px;padding:0 4px;border:0;border-radius:4px;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:10.5px;line-height:1;cursor:pointer;opacity:.55;transition:opacity .12s ease,background-color .12s ease,color .12s ease}
.${C}-row:hover .${C}-rowact,.${C}-row:focus-within .${C}-rowact{opacity:1}
.${C}-rowact:hover{background:var(--jt-bg-layer-2);color:var(--jt-label-primary)}
.${C}-rowact:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:-1px}
.${C}-resultdock{position:relative;z-index:5;flex:none;box-sizing:border-box;display:flex;flex-direction:column;min-height:0;height:clamp(144px,30%,300px);border-top:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1);color:var(--jt-label-primary);font-size:11px}
.${C}-resultdock[data-collapsed="true"]{height:auto}
.${C}-resultdockresizer{flex:none;position:relative;z-index:3;height:6px;margin-top:-3px;margin-bottom:-3px;cursor:row-resize;touch-action:none}
.${C}-resultdockresizer::after{content:"";position:absolute;left:50%;top:2px;width:28px;height:2px;margin-left:-14px;border-radius:1px;background:var(--jt-border-l2);opacity:.6}
.${C}-resultdockresizer:hover::after,.${C}-resultdockresizer:focus-visible::after{opacity:1;background:var(--jt-brand-primary)}
.${C}-resultdockresizer:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:1px;border-radius:3px}
.${C}-resultdock[data-collapsed="true"]>.${C}-resultdockresizer{display:none}
.${C}-resultdockbar{flex:none;display:flex;align-items:stretch;gap:6px;min-height:30px;padding:0 6px 0 8px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1)}
.${C}-resultdock[data-collapsed="true"] .${C}-resultdockbar{border-bottom-color:transparent}
.${C}-resulttabs{flex:0 1 auto;display:flex;align-items:stretch;gap:2px;min-width:0;overflow-x:auto;overflow-y:hidden;scrollbar-width:thin}
.${C}-resulttab{flex:none;display:inline-flex;align-items:center;height:30px;padding:0 9px;box-sizing:border-box;border:0;border-bottom:2px solid transparent;border-radius:0;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:11px;line-height:1;white-space:nowrap;cursor:pointer}
.${C}-resulttab:hover{color:var(--jt-label-primary);background:var(--jt-bg-layer-2)}
.${C}-resulttab[aria-selected="true"]{color:var(--jt-brand-primary);border-bottom-color:var(--jt-brand-primary);font-weight:600}
.${C}-resulttab:focus-visible,.${C}-resulttoggle:focus-visible,.${C}-resultclose:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:-2px}
.${C}-resultspacer{flex:1 1 auto}
.${C}-resulttoggle{flex:none;align-self:center;display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;border:0;border-radius:5px;background:transparent;color:var(--jt-label-secondary);font:12px/1 var(--jt-font-mono);cursor:pointer}
.${C}-resulttoggle:hover{background:var(--jt-bg-layer-2);color:var(--jt-label-primary)}
.${C}-resultpane{flex:1 1 auto;min-height:0;min-width:0;display:flex;flex-direction:column;overflow:hidden}
.${C}-resultpane[hidden]{display:none}
.${C}-resultpanel{flex:1 1 auto;min-height:0;min-width:0;display:flex;flex-direction:column;overflow:hidden;background:var(--jt-bg-layer-1);color:var(--jt-label-primary);font-size:11px}
.${C}-resulthead{flex:none;display:flex;align-items:center;gap:6px;min-width:0;min-height:28px;padding:4px 10px;box-sizing:border-box;border-bottom:1px solid var(--jt-border-l1);font-size:10.5px;line-height:16px}
.${C}-resultbadge{flex:none;display:inline-flex;align-items:center;justify-content:center;min-width:20px;height:20px;padding:0 4px;box-sizing:border-box;border-radius:5px;background:color-mix(in srgb,var(--jt-brand-primary) 16%,transparent);color:var(--jt-brand-primary);font:600 9.5px var(--jt-font-mono)}
.${C}-resulttitle{flex:none;color:var(--jt-label-primary);font-size:11px;font-weight:600;white-space:nowrap}
.${C}-resultsummary{display:inline-flex;align-items:center;gap:8px;min-width:0;overflow:hidden;color:var(--jt-label-secondary);font-size:10.5px;white-space:nowrap}
.${C}-resultsummary>*{flex:none}
.${C}-resultactions{flex:none;display:inline-flex;align-items:center;gap:6px}
.${C}-resultclose{flex:none;display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;padding:0;border:0;border-radius:5px;background:transparent;color:var(--jt-label-tertiary);font:15px/1 var(--jt-font-mono);cursor:pointer}
.${C}-resultclose:hover{background:var(--jt-bg-layer-2);color:var(--jt-label-primary)}
.${C}-resultbar{flex:none;display:flex;flex-direction:column;gap:6px;min-width:0;padding:6px 10px;border-bottom:1px solid var(--jt-border-l1);box-sizing:border-box}
.${C}-resultbody{flex:1 1 auto;min-height:0;min-width:0;box-sizing:border-box;overflow:auto;overscroll-behavior:contain;scrollbar-gutter:stable;padding:6px 10px 8px}
.${C}-resultempty{display:flex;align-items:center;justify-content:center;width:100%;min-height:100%;box-sizing:border-box;padding:10px;color:var(--jt-label-tertiary);font-size:10.5px;line-height:1.5;text-align:center}
.${C}-resultfoot{flex:none;display:flex;align-items:center;gap:8px;min-height:22px;padding:2px 10px 5px;box-sizing:border-box;font-size:10.5px;line-height:15px}
.${C}-resultstatus{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--jt-label-secondary)}
.${C}-resultstatus[data-error="true"]{color:var(--jt-state-error-primary)}
@container (max-width:360px){.${C}-resultsummary{display:none}}
`;
