/* typegen — bundled plugin: generate TypeScript interfaces or JSON Schema
   from the current root value or selected subtree, with copy and download. */
import { generateTypeScript, generateJsonSchema } from '../src/models/typegen-model.js';
import { ResultPanel } from '../src/client/result-kit.js';

const MESSAGES = {
  en: {
    tgTitle: 'Generate types',
    tgButton: 'Types',
    tgTooltip: 'Generate TypeScript interfaces / JSON Schema from the root or selected subtree',
    tgScope: 'Scope',
    tgRoot: 'Root value',
    tgSelected: 'Selected subtree',
    tgSelectionHint: 'Select a tree node first',
    tgFormat: 'Format',
    tgSource: 'Source',
    tgHint: 'Fields missing from some samples become optional; null stays its own type.',
    tgCopy: 'Copy',
    tgDownload: 'Download',
    tgClose: 'Close type generation',
    tgCopied: 'Copied to clipboard',
    tgCopyFailed: 'Copy failed; select the code manually',
    tgDownloaded: 'Downloaded',
    tgDownloadCopied: 'Download unavailable; copied to clipboard',
    tgDownloadFailed: 'Download unavailable and copy failed; select the code manually',
    tgError: 'Type generation failed',
  },
  zh: {
    tgTitle: '类型生成',
    tgButton: '类型',
    tgTooltip: '从当前根值或选中子树生成 TypeScript interface / JSON Schema',
    tgScope: '数据范围',
    tgRoot: '根值',
    tgSelected: '选中子树',
    tgSelectionHint: '请先在树中选择节点',
    tgFormat: '输出格式',
    tgSource: '来源',
    tgHint: '缺席于部分样本的字段自动标为可选；null 单独保留为类型。',
    tgCopy: '复制',
    tgDownload: '下载',
    tgClose: '关闭类型生成',
    tgCopied: '已复制到剪贴板',
    tgCopyFailed: '复制失败，请手动选择代码',
    tgDownloaded: '已下载',
    tgDownloadCopied: '下载不可用，已复制到剪贴板',
    tgDownloadFailed: '下载不可用且复制失败，请手动选择代码',
    tgError: '生成类型失败',
  },
};

function tryDownload(fileName, text, mime) {
  try {
    if (
      typeof document === 'undefined' ||
      typeof Blob === 'undefined' ||
      typeof URL === 'undefined' ||
      typeof URL.createObjectURL !== 'function'
    )
      return false;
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
  return clean.replace(/\.(json|jsonc|json5|jsonl|ndjson)$/i, '') || 'document';
}

function fileSegment(value) {
  return String(value == null ? '' : value)
    .replace(/[^A-Za-z0-9._-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40);
}

export default {
  id: 'typegen',
  title: { zh: '类型生成', en: 'Type generation' },
  description: {
    zh: '从当前根值或选中子树一键生成 TypeScript interface 或 JSON Schema，处理可选字段、null、联合类型与对象数组合并，支持复制和下载',
    en: 'Generate TypeScript interfaces or JSON Schema from the current root value or selected subtree, handling optional fields, null, unions and merged object arrays, with copy and download',
  },
  activate(core) {
    const h = core.h;
    const C = core.prefix;
    const React = core.React;
    const { useState, useEffect, useMemo, useSyncExternalStore } = React;

    const disposeLocale = core.locale.add(MESSAGES);
    const stopStyles = core.styles.add(`
.${C}-tg{font-size:11.5px;color:var(--jt-label-primary)}
.${C}-tg-bar{display:flex;flex-direction:column;gap:6px;width:100%;min-width:0}
.${C}-tg-group{display:inline-flex;align-items:center;gap:6px;min-width:0}
.${C}-tg-label{color:var(--jt-label-tertiary);font-size:10.5px;white-space:nowrap}
.${C}-tg-seg{display:inline-flex;align-items:center;gap:2px;padding:2px;border:1px solid var(--jt-border-l1);border-radius:7px;background:var(--jt-bg-layer-2)}
.${C}-tg-seg button{height:22px;padding:0 8px;border:0;border-radius:5px;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:11px;white-space:nowrap;cursor:pointer}
.${C}-tg-seg button:hover:not(:disabled){color:var(--jt-label-primary)}
.${C}-tg-seg button[data-active="true"]{background:color-mix(in srgb,var(--jt-brand-primary) 15%,var(--jt-bg-base));color:var(--jt-brand-primary);font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,.08)}
.${C}-tg-seg button:disabled{opacity:.4;cursor:not-allowed}
.${C}-tg-seg button:focus-visible,.${C}-tg-action:focus-visible,.${C}-tg-code:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:1px}
.${C}-tg-action{display:inline-flex;align-items:center;justify-content:center;height:24px;padding:0 10px;border:1px solid var(--jt-border-l1);border-radius:6px;background:var(--jt-bg-base);color:var(--jt-label-primary);font:inherit;font-size:11px;white-space:nowrap;cursor:pointer}
.${C}-tg-action:hover:not(:disabled){border-color:var(--jt-border-l2);background:var(--jt-bg-layer-2)}
.${C}-tg-action[data-kind="primary"]{border-color:var(--jt-brand-primary);background:var(--jt-brand-primary);color:var(--jt-bg-base);font-weight:600}
.${C}-tg-action[data-kind="primary"]:hover:not(:disabled){border-color:var(--jt-brand-primary);background:var(--jt-brand-primary);filter:brightness(1.06)}
.${C}-tg-action:disabled{opacity:.45;cursor:not-allowed}
.${C}-tg-meta{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 12px;min-width:0;color:var(--jt-label-tertiary);font-size:10.5px;line-height:1.5}
.${C}-tg-source{display:inline-flex;align-items:baseline;gap:5px;min-width:0;max-width:100%}
.${C}-tg-source code{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:min(52vw,520px);padding:1px 5px;border-radius:4px;background:var(--jt-bg-layer-2);color:var(--jt-label-secondary);font:10.5px var(--jt-font-mono)}
.${C}-tg-hint{min-width:0}
.${C}-tg-body{padding:8px 10px}
.${C}-tg-code{display:block;margin:0;padding:10px 12px;min-height:140px;border:1px solid var(--jt-border-l1);border-radius:8px;background:var(--jt-bg-base);color:var(--jt-label-primary);font:12px/1.55 var(--jt-font-mono);white-space:pre;tab-size:2;user-select:text;cursor:text}
.${C}-tg .${C}-resultstatus[data-error="false"]{color:var(--jt-state-success-primary)}
@media (max-width:560px){.${C}-tg-hint{display:none}}
`);

    function ToggleButton() {
      const state = useSyncExternalStore(core.results.subscribe, core.results.getState, core.results.getState);
      const isOpen = state.activeId === 'typegen' && !state.collapsed;
      const t = core.translate;
      return h(
        'button',
        {
          type: 'button',
          className: C + '-btn',
          'data-typegen-toggle': 'true',
          'aria-pressed': isOpen ? 'true' : 'false',
          'aria-expanded': isOpen ? 'true' : 'false',
          'aria-controls': C + '-typegen-panel',
          'data-active': isOpen ? 'true' : 'false',
          title: t('tgTooltip'),
          onClick: () => {
            if (isOpen) core.results.collapse();
            else core.results.activate('typegen');
          },
        },
        h(
          'span',
          { 'aria-hidden': 'true', style: { color: isOpen ? 'inherit' : 'var(--jt-brand-primary)', fontWeight: 700 } },
          '{ }',
        ),
        h('span', { className: C + '-btn-label' }, t('tgButton')),
      );
    }

    function TypegenEditor({ context }) {
      const t = core.translate;
      const [format, setFormat] = useState('typescript');
      const [scopeMode, setScopeMode] = useState('auto');
      const [notice, setNotice] = useState(null);
      const tree = context.tree;
      const rootValue = tree && tree.nodes && tree.nodes[tree.rootId] ? tree.nodes[tree.rootId].value : undefined;
      const selectedNode = context.selectedNode || null;
      const selectedValue = selectedNode ? selectedNode.value : undefined;
      const effectiveScope =
        scopeMode === 'root'
          ? 'root'
          : scopeMode === 'selected' && selectedNode
            ? 'selected'
            : scopeMode === 'auto' && selectedNode
              ? 'selected'
              : 'root';
      const value = effectiveScope === 'selected' ? selectedValue : rootValue;
      const sourcePath = effectiveScope === 'selected' ? context.selectedPath || '$' : '$';
      const generated = useMemo(() => {
        try {
          const text = format === 'typescript' ? generateTypeScript(value) : generateJsonSchema(value);
          return { text, error: '' };
        } catch (error) {
          return { text: '', error: error && error.message ? error.message : String(error) };
        }
      }, [tree, value, format]);
      const text = generated.text;
      const error = generated.error;

      useEffect(() => {
        setNotice(null);
      }, [text]);

      if (!tree) return null;

      const chooseFormat = (next) => {
        setFormat(next);
      };
      const handleCopy = () => {
        let ok;
        try {
          ok = !!core.copy(text);
        } catch (copyError) {
          ok = false;
        }
        setNotice({ ok, key: ok ? 'tgCopied' : 'tgCopyFailed' });
      };
      const handleDownload = () => {
        const base = fileBase(context, core);
        let suffix = '';
        if (effectiveScope === 'selected') {
          const segment = fileSegment(selectedNode && selectedNode.key);
          suffix = segment ? '.' + segment : '.selected';
        }
        const fileName = base + suffix + (format === 'typescript' ? '.ts' : '.schema.json');
        const mime = format === 'typescript' ? 'text/typescript' : 'application/schema+json';
        if (tryDownload(fileName, text, mime)) {
          setNotice({ ok: true, key: 'tgDownloaded' });
          return;
        }
        let copied;
        try {
          copied = !!core.copy(text);
        } catch (copyError) {
          copied = false;
        }
        setNotice(copied ? { ok: true, key: 'tgDownloadCopied' } : { ok: false, key: 'tgDownloadFailed' });
      };

      const scopeButton = (id, labelKey) => {
        const disabled = id === 'selected' && !selectedNode;
        return h(
          'button',
          {
            type: 'button',
            'data-typegen-scope': id,
            'data-active': effectiveScope === id ? 'true' : 'false',
            'aria-pressed': effectiveScope === id ? 'true' : 'false',
            disabled,
            title: disabled ? t('tgSelectionHint') : undefined,
            onClick: () => setScopeMode(id),
          },
          t(labelKey),
        );
      };
      const formatButton = (id, label) =>
        h(
          'button',
          {
            type: 'button',
            'data-typegen-format': id,
            'data-active': format === id ? 'true' : 'false',
            'aria-pressed': format === id ? 'true' : 'false',
            onClick: () => chooseFormat(id),
          },
          label,
        );
      const noticeText = error ? t('tgError') + (error ? ': ' + error : '') : notice ? t(notice.key) : '';

      const actions = [
        h(
          'button',
          {
            key: 'copy',
            type: 'button',
            className: C + '-tg-action',
            'data-kind': 'primary',
            'data-typegen-copy': 'true',
            disabled: !text || !!error,
            onClick: handleCopy,
          },
          t('tgCopy'),
        ),
        h(
          'button',
          {
            key: 'download',
            type: 'button',
            className: C + '-tg-action',
            'data-typegen-download': 'true',
            disabled: !text || !!error,
            onClick: handleDownload,
          },
          t('tgDownload'),
        ),
      ];
      const toolbar = [
        h(
          'div',
          { key: 'bar', className: C + '-tg-bar' },
          h(
            'div',
            { className: C + '-tg-group', role: 'group', 'aria-label': t('tgScope') },
            h('span', { className: C + '-tg-label' }, t('tgScope')),
            h(
              'div',
              { className: C + '-tg-seg' },
              scopeButton('root', 'tgRoot'),
              scopeButton('selected', 'tgSelected'),
            ),
          ),
          h(
            'div',
            { className: C + '-tg-group', role: 'group', 'aria-label': t('tgFormat') },
            h('span', { className: C + '-tg-label' }, t('tgFormat')),
            h(
              'div',
              { className: C + '-tg-seg' },
              formatButton('typescript', 'TypeScript'),
              formatButton('jsonschema', 'JSON Schema'),
            ),
          ),
        ),
        h(
          'div',
          { key: 'meta', className: C + '-tg-meta' },
          h(
            'span',
            { className: C + '-tg-source', 'data-typegen-path': sourcePath },
            h('span', null, t('tgSource')),
            h('code', { title: sourcePath }, sourcePath),
          ),
          h('span', { className: C + '-tg-hint' }, t('tgHint')),
        ),
      ];

      return h(
        ResultPanel,
        {
          id: 'typegen',
          className: C + '-tg',
          title: t('tgTitle'),
          icon: 'TS',
          actions,
          toolbar,
          onClose: () => core.results.collapse(),
          closeAttrs: {
            'data-typegen-close': 'true',
            title: t('tgClose'),
            'aria-label': t('tgClose'),
          },
          status: noticeText,
          statusError: !!((notice && !notice.ok) || error),
          statusAttrs: { 'data-typegen-status': 'true' },
          bodyClassName: C + '-tg-body',
          panelAttrs: {
            id: C + '-typegen-panel',
            'data-typegen-panel': 'true',
            'aria-label': t('tgTitle'),
          },
        },
        h(
          'pre',
          {
            className: C + '-tg-code',
            'data-typegen-output': 'true',
            'data-typegen-output-format': format,
            'data-error': error ? 'true' : 'false',
            tabIndex: 0,
            'aria-label': (format === 'typescript' ? 'TypeScript' : 'JSON Schema') + ' · ' + sourcePath,
            spellCheck: false,
          },
          error ? t('tgError') + (error ? ': ' + error : '') : text,
        ),
      );
    }

    const stopToolbar = core.toolbar.add({
      id: 'typegen-toggle',
      group: 'more',
      order: 30,
      collapsible: true,
      render: () => h(ToggleButton),
    });
    const stopPanel = core.results.add({
      id: 'typegen',
      order: 30,
      title: () => core.translate('tgTitle'),
      render: (context) => h(TypegenEditor, { context }),
    });

    return () => {
      try {
        stopPanel();
      } catch (error) {
        /* ignore */
      }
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
