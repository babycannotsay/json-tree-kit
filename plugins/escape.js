/* escape — bundled plugin: strict, single-step JSON string escaping and
   unescaping, with optional surrounding quotes, selection fill and copy. */
import { escapeJsonString, unescapeJsonString } from '../src/models/json-escape-model.js';
import { ResultPanel } from '../src/client/result-kit.js';

/* Characters rendered in the result preview before the complete text has to
   be requested explicitly. Copy always uses the full conversion result. */
export const ESCAPE_PREVIEW_LIMIT = 100000;

/* JSON.parse can only yield an object/array (the only values the main tree can
   open) when the first non-whitespace character is `{` or `[`. */
function startsWithJsonContainer(text) {
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code === 32 || code === 9 || code === 10 || code === 13) continue;
    return code === 123 || code === 91;
  }
  return false;
}

const MESSAGES = {
  en: {
    esTitle: 'JSON escape',
    esButton: 'Escape',
    esTooltip: 'Escape or unescape a JSON string, one layer at a time',
    esDirection: 'Direction',
    esEscape: 'Escape',
    esUnescape: 'Unescape',
    esQuotes: 'Include surrounding double quotes',
    esQuotesHint: 'On: a complete JSON string literal. Off: only the string content.',
    esInput: 'Input',
    esOutput: 'Result',
    esEscapePlaceholder: 'Type or paste text to escape',
    esUnescapePlaceholder: 'Paste a complete JSON string, for example "line\\nnext"',
    esUnescapeContentPlaceholder: 'Paste escaped string content, for example line\\nnext',
    esOutputPlaceholder: 'The result appears here',
    esEmptyResult: 'The result is an empty string',
    esUseSelection: 'Use selected string',
    esUseSelectionHint: 'Use the currently selected string value as input',
    esSelectionUnavailable: 'Select a string value in the tree first',
    esOpenTree: 'Open in main tree',
    esCopy: 'Copy',
    esCopied: 'Copied to clipboard',
    esCopyFailed: 'Copy failed; select the result manually',
    esClose: 'Close JSON escape',
    esError: 'Could not convert this input',
    esMissingQuotes:
      'With surrounding quotes on, the input must be a complete JSON string starting and ending with double quotes',
    esInvalidString: 'This is not a valid complete JSON string literal',
    esInvalidContent: 'This text contains characters or escape sequences that cannot appear after unescaping',
    esPreviewTruncated: 'Preview shows the first {shown} of {total} characters. Copy still copies the full result.',
    esShowFullPreview: 'Show full preview',
    esCollapsePreview: 'Collapse preview',
  },
  zh: {
    esTitle: 'JSON 转义',
    esButton: '转义',
    esTooltip: '单步严格转义或反转义 JSON 字符串',
    esDirection: '方向',
    esEscape: '转义',
    esUnescape: '反转义',
    esQuotes: '包含外围双引号',
    esQuotesHint: '开启：完整 JSON 字符串字面量；关闭：仅字符串内容。',
    esInput: '输入',
    esOutput: '结果',
    esEscapePlaceholder: '输入或粘贴要转义的文本',
    esUnescapePlaceholder: '粘贴完整 JSON 字符串，例如 "line\\nnext"',
    esUnescapeContentPlaceholder: '粘贴已转义的字符串内容，例如 line\\nnext',
    esOutputPlaceholder: '结果将在这里显示',
    esEmptyResult: '结果为空字符串',
    esUseSelection: '填入选中字符串',
    esUseSelectionHint: '把当前选中的字符串值填为输入',
    esSelectionUnavailable: '请先在树中选择字符串值',
    esOpenTree: '在主树打开',
    esCopy: '复制',
    esCopied: '已复制到剪贴板',
    esCopyFailed: '复制失败，请手动选择结果',
    esClose: '关闭 JSON 转义',
    esError: '无法转换这段输入',
    esMissingQuotes: '开启外围引号时，输入必须是以双引号开始和结束的完整 JSON 字符串',
    esInvalidString: '输入不是合法的完整 JSON 字符串字面量',
    esInvalidContent: '输入包含不能作为反转义结果出现的字符，或非法转义序列',
    esPreviewTruncated: '仅预览前 {shown} / {total} 个字符；复制仍会得到完整结果。',
    esShowFullPreview: '显示完整预览',
    esCollapsePreview: '收起预览',
  },
};

const ERROR_KEYS = {
  'missing-quotes': 'esMissingQuotes',
  'invalid-json-string': 'esInvalidString',
  'invalid-string-content': 'esInvalidContent',
};

function convert(input, direction, quotes) {
  if (!input) return { entered: false, ok: false, text: '' };
  try {
    const text = direction === 'unescape' ? unescapeJsonString(input, { quotes }) : escapeJsonString(input, { quotes });
    return { entered: true, ok: true, text };
  } catch (error) {
    return { entered: true, ok: false, text: '', errorKey: ERROR_KEYS[error && error.code] || 'esError' };
  }
}

export default {
  id: 'escape',
  title: { zh: 'JSON 转义', en: 'JSON escape' },
  description: {
    zh: '严格 JSON 字符串转义与反转义：明确方向和外围引号，支持填入选中字符串、逐字预览与复制，单次只处理一层',
    en: 'Strict JSON string escaping and unescaping with an explicit direction and optional surrounding quotes, selection fill, exact preview and copy, one layer at a time',
  },
  activate(core) {
    const h = core.h;
    const C = core.prefix;
    const React = core.React;
    const { useId, useMemo, useState, useSyncExternalStore } = React;

    const disposeLocale = core.locale.add(MESSAGES);
    const stopStyles = core.styles.add(`
.${C}-es{font-size:11.5px;color:var(--jt-label-primary)}
.${C}-resultdock:has(.${C}-resultpane[data-result-pane="escape"]:not([hidden])){height:clamp(264px,42%,360px)}
.${C}-es-bar{display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px;width:100%;min-width:0}
.${C}-es-controls{display:flex;align-items:center;flex-wrap:wrap;gap:6px 12px;min-width:0}
.${C}-es-group{display:inline-flex;align-items:center;gap:6px;min-width:0}
.${C}-es-label{color:var(--jt-label-tertiary);font-size:10.5px;white-space:nowrap}
.${C}-es-seg{display:inline-flex;align-items:center;gap:2px;padding:2px;border:1px solid var(--jt-border-l1);border-radius:7px;background:var(--jt-bg-layer-2)}
.${C}-es-seg button{height:22px;padding:0 8px;border:0;border-radius:5px;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:11px;white-space:nowrap;cursor:pointer}
.${C}-es-seg button:hover{color:var(--jt-label-primary)}
.${C}-es-seg button[data-active="true"]{background:color-mix(in srgb,var(--jt-brand-primary) 15%,var(--jt-bg-base));color:var(--jt-brand-primary);font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,.08)}
.${C}-es-opt{display:inline-flex;align-items:center;gap:5px;color:var(--jt-label-secondary);font-size:11px;cursor:pointer;white-space:nowrap}
.${C}-es-opt input{margin:0;accent-color:var(--jt-brand-primary)}
.${C}-es-hint{color:var(--jt-label-tertiary);font-size:10.5px;line-height:1.45}
.${C}-es-body{display:flex;flex-direction:column;padding:8px 10px}
.${C}-es-grid{flex:1 1 auto;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:minmax(0,1fr);gap:10px;min-height:0}
.${C}-es-field{display:flex;flex-direction:column;min-width:0;min-height:0}
.${C}-es-head{flex:none;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:4px 8px;min-height:24px;margin-bottom:4px}
.${C}-es-caption{color:var(--jt-label-secondary);font-size:10.5px;font-weight:600}
.${C}-es-action{display:inline-flex;align-items:center;justify-content:center;min-height:24px;padding:0 8px;border:1px solid var(--jt-border-l1);border-radius:6px;background:var(--jt-bg-base);color:var(--jt-label-primary);font:inherit;font-size:10.5px;white-space:nowrap;cursor:pointer}
.${C}-es-action:hover:not(:disabled){border-color:var(--jt-border-l2);background:var(--jt-bg-layer-2)}
.${C}-es-action:disabled{opacity:.45;cursor:not-allowed}
.${C}-es-input,.${C}-es-output{flex:1 1 0;box-sizing:border-box;width:100%;min-height:88px;border:1px solid var(--jt-border-l1);border-radius:6px;background:var(--jt-bg-base);color:var(--jt-label-primary);font:11.5px/1.5 var(--jt-font-mono,ui-monospace,monospace);tab-size:2;overscroll-behavior:contain}
.${C}-es-input{padding:8px 9px;resize:none;overflow:auto}
.${C}-es-output{margin:0;padding:8px 9px;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;user-select:text;cursor:text}
.${C}-es-output:empty::before{content:attr(data-placeholder);color:var(--jt-label-tertiary);pointer-events:none}
.${C}-es-output[data-error="true"]{color:var(--jt-state-error-primary)}
.${C}-es-input:focus-visible,.${C}-es-output:focus-visible,.${C}-es-action:focus-visible,.${C}-es-seg button:focus-visible,.${C}-es-opt input:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:1px}
.${C}-es .${C}-resultstatus[data-error="false"]{color:var(--jt-state-success-primary)}
.${C}-es-preview-note{margin:-2px 0 4px}
@media (max-width:620px){.${C}-es-grid{grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto}}
`);

    function ToggleButton() {
      const state = useSyncExternalStore(core.results.subscribe, core.results.getState, core.results.getState);
      const isOpen = state.activeId === 'escape' && !state.collapsed;
      const t = core.translate;
      return h(
        'button',
        {
          type: 'button',
          className: C + '-btn',
          'data-escape-toggle': 'true',
          'aria-pressed': isOpen ? 'true' : 'false',
          'aria-expanded': isOpen ? 'true' : 'false',
          'aria-controls': C + '-escape-panel',
          'data-active': isOpen ? 'true' : 'false',
          title: t('esTooltip'),
          onClick: () => {
            if (isOpen) core.results.collapse();
            else core.results.activate('escape');
          },
        },
        h(
          'span',
          { 'aria-hidden': 'true', style: { color: isOpen ? 'inherit' : 'var(--jt-brand-primary)', fontWeight: 700 } },
          '\\"',
        ),
        h('span', { className: C + '-btn-label' }, t('esButton')),
      );
    }

    function EscapeEditor({ context }) {
      const t = core.translate;
      const [direction, setDirection] = useState('escape');
      const [quotes, setQuotes] = useState(true);
      const [input, setInput] = useState('');
      const [notice, setNotice] = useState(null);
      /* The conversion whose full text was explicitly expanded for preview.
         Any input/option change yields a new conversion object, which falls
         back to the capped preview automatically. */
      const [expandedConversion, setExpandedConversion] = useState(null);
      const uid = useId();
      const inputId = C + '-escape-' + uid + '-input';
      const quotesHintId = C + '-escape-' + uid + '-quotes';
      const outputId = C + '-escape-' + uid + '-output';
      const previewNoteId = C + '-escape-' + uid + '-preview-note';
      const selectedNode = context.selectedNode || null;
      const selectedText = selectedNode && typeof selectedNode.value === 'string' ? selectedNode.value : null;
      const conversion = useMemo(() => convert(input, direction, quotes), [input, direction, quotes]);
      const errorKey = conversion.ok ? null : conversion.errorKey || null;
      const emptyResult = conversion.ok && conversion.text === '';
      const status = errorKey ? t(errorKey) : notice ? t(notice.key) : emptyResult ? t('esEmptyResult') : '';
      const fullText = conversion.ok ? conversion.text : '';
      const showFullPreview = conversion.ok && expandedConversion === conversion;
      const truncated = conversion.ok && !showFullPreview && fullText.length > ESCAPE_PREVIEW_LIMIT;
      const previewText = truncated ? fullText.slice(0, ESCAPE_PREVIEW_LIMIT) : fullText;
      const previewNote = truncated
        ? t('esPreviewTruncated')
            .replace('{shown}', String(ESCAPE_PREVIEW_LIMIT))
            .replace('{total}', String(fullText.length))
        : '';
      const outputText = errorKey ? t(errorKey) : conversion.ok ? previewText : '';
      const canOpenInTree = useMemo(() => {
        if (!conversion.ok || !startsWithJsonContainer(conversion.text)) return false;
        try {
          const value = JSON.parse(conversion.text);
          return value !== null && typeof value === 'object';
        } catch (error) {
          return false;
        }
      }, [conversion]);
      const outputPlaceholder = !conversion.entered || emptyResult ? t('esOutputPlaceholder') : '';
      const placeholder =
        direction === 'escape'
          ? t('esEscapePlaceholder')
          : quotes
            ? t('esUnescapePlaceholder')
            : t('esUnescapeContentPlaceholder');

      const changeInput = (value) => {
        setInput(value);
        setNotice(null);
      };
      const chooseDirection = (value) => {
        setDirection(value);
        setNotice(null);
      };
      const changeQuotes = (value) => {
        setQuotes(value);
        setNotice(null);
      };
      const useSelection = () => {
        if (selectedText == null) return;
        changeInput(selectedText);
      };
      const handleCopy = () => {
        if (!conversion.ok) return;
        let ok;
        try {
          ok = !!core.copy(conversion.text);
        } catch (copyError) {
          ok = false;
        }
        setNotice({ key: ok ? 'esCopied' : 'esCopyFailed', error: !ok });
      };
      const handleOpenTree = () => {
        if (!canOpenInTree) return;
        let opened;
        try {
          opened = !!core.openJson(conversion.text, { label: t('esTitle') });
        } catch (openError) {
          opened = false;
        }
        setNotice(opened ? null : { key: 'esError', error: true });
      };

      const directionButton = (value, key) =>
        h(
          'button',
          {
            key: value,
            type: 'button',
            'data-escape-mode': value,
            'aria-pressed': direction === value ? 'true' : 'false',
            'data-active': direction === value ? 'true' : 'false',
            onClick: () => chooseDirection(value),
          },
          t(key),
        );

      return h(
        ResultPanel,
        {
          id: 'escape',
          className: C + '-es',
          title: t('esTitle'),
          icon: '\\',
          toolbar: h(
            'div',
            { className: C + '-es-bar' },
            h(
              'div',
              { className: C + '-es-controls' },
              h(
                'div',
                { className: C + '-es-group', role: 'group', 'aria-label': t('esDirection') },
                h('span', { className: C + '-es-label' }, t('esDirection')),
                h(
                  'div',
                  { className: C + '-es-seg' },
                  directionButton('escape', 'esEscape'),
                  directionButton('unescape', 'esUnescape'),
                ),
              ),
              h(
                'label',
                { className: C + '-es-opt' },
                h('input', {
                  type: 'checkbox',
                  'data-escape-quotes': 'true',
                  checked: quotes,
                  'aria-describedby': quotesHintId,
                  onChange: (event) => changeQuotes(event.target.checked),
                }),
                h('span', null, t('esQuotes')),
              ),
            ),
            h('span', { id: quotesHintId, className: C + '-es-hint' }, t('esQuotesHint')),
          ),
          onClose: () => core.results.collapse(),
          closeAttrs: {
            'data-escape-close': 'true',
            title: t('esClose'),
            'aria-label': t('esClose'),
          },
          status,
          statusError: !!errorKey || !!(notice && notice.error),
          statusAttrs: { 'data-escape-status': 'true' },
          bodyClassName: C + '-es-body',
          panelAttrs: {
            id: C + '-escape-panel',
            'data-escape-panel': 'true',
            'aria-label': t('esTitle'),
          },
        },
        h(
          'div',
          { className: C + '-es-grid' },
          h(
            'section',
            { className: C + '-es-field' },
            h(
              'div',
              { className: C + '-es-head' },
              h('label', { className: C + '-es-caption', htmlFor: inputId }, t('esInput')),
              h(
                'button',
                {
                  type: 'button',
                  className: C + '-es-action',
                  'data-escape-use-selection': 'true',
                  disabled: selectedText == null,
                  title: selectedText == null ? t('esSelectionUnavailable') : t('esUseSelectionHint'),
                  onClick: useSelection,
                },
                t('esUseSelection'),
              ),
            ),
            h('textarea', {
              id: inputId,
              className: C + '-es-input',
              'data-escape-input': 'true',
              value: input,
              placeholder,
              spellCheck: false,
              autoComplete: 'off',
              autoCapitalize: 'off',
              onChange: (event) => changeInput(event.target.value),
            }),
          ),
          h(
            'section',
            { className: C + '-es-field' },
            h(
              'div',
              { className: C + '-es-head' },
              h('span', { id: outputId, className: C + '-es-caption' }, t('esOutput')),
              canOpenInTree
                ? h(
                    'button',
                    {
                      type: 'button',
                      className: C + '-es-action',
                      'data-escape-open-tree': 'true',
                      title: t('esOpenTree'),
                      onClick: handleOpenTree,
                    },
                    t('esOpenTree'),
                  )
                : null,
              conversion.ok && fullText.length > ESCAPE_PREVIEW_LIMIT
                ? h(
                    'button',
                    {
                      type: 'button',
                      className: C + '-es-action',
                      'data-escape-preview-toggle': 'true',
                      'aria-pressed': showFullPreview ? 'true' : 'false',
                      onClick: () => setExpandedConversion(showFullPreview ? null : conversion),
                    },
                    t(showFullPreview ? 'esCollapsePreview' : 'esShowFullPreview'),
                  )
                : null,
              h(
                'button',
                {
                  type: 'button',
                  className: C + '-es-action',
                  'data-escape-copy': 'true',
                  disabled: !conversion.ok,
                  onClick: handleCopy,
                },
                t('esCopy'),
              ),
            ),
            truncated
              ? h(
                  'div',
                  {
                    id: previewNoteId,
                    className: C + '-es-hint ' + C + '-es-preview-note',
                    'data-escape-preview-note': 'true',
                  },
                  previewNote,
                )
              : null,
            h(
              'pre',
              {
                className: C + '-es-output',
                'data-escape-output': 'true',
                'data-preview': truncated ? 'true' : 'false',
                'data-error': errorKey ? 'true' : 'false',
                'data-placeholder': outputPlaceholder,
                'aria-labelledby': outputId,
                'aria-describedby': truncated ? previewNoteId : undefined,
                tabIndex: 0,
                spellCheck: false,
              },
              outputText,
            ),
          ),
        ),
      );
    }

    const stopToolbar = core.toolbar.add({
      id: 'escape-toggle',
      group: 'more',
      order: 25,
      collapsible: true,
      render: () => h(ToggleButton),
    });
    const stopPanel = core.results.add({
      id: 'escape',
      order: 35,
      title: () => core.translate('esTitle'),
      render: (context) => h(EscapeEditor, { context }),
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
