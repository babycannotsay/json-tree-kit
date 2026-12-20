/* source-editor — built-in JSON source editing mode.
 * Uses a host-provided editor when one is exposed through
 * globalThis.__dshJsonTreeEditorExports__.TextEditor, otherwise falls back
 * to a self-contained textarea so standalone HTML embeds can edit JSON. */
const MESSAGES = {
  en: {
    seTitle: 'Source',
    seHint: 'Edit JSON source; the tree updates as you type.',
    sePlaceholder: 'JSON source…',
    seLines: 'lines',
  },
  zh: {
    seTitle: '源码编辑',
    seHint: '直接编辑 JSON 源码，树视图会随输入更新。',
    sePlaceholder: 'JSON 源码…',
    seLines: '行',
  },
};

function hostTextEditor() {
  try {
    const scope = typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null;
    const exports = scope && scope.__dshJsonTreeEditorExports__;
    return exports && typeof exports.TextEditor === 'function' ? exports.TextEditor : null;
  } catch (error) {
    return null;
  }
}

export default {
  id: 'source-editor',
  title: { zh: '源码编辑', en: 'Source editor' },
  description: {
    zh: '在树视图和可编辑源码之间切换，修改内容实时同步到树',
    en: 'Switch between the tree and editable source; edits sync back to the tree',
  },
  activate(core) {
    const h = core.h;
    const C = core.prefix;
    const React = core.React;
    const { useCallback, useEffect, useRef, useState } = React;
    core.locale.add(MESSAGES);
    core.styles.add(`
.${C}-source{display:flex;flex-direction:column;height:100%;min-height:0;background:var(--jt-bg-base);color:var(--jt-label-primary)}
.${C}-sourcebar{flex:none;display:flex;align-items:center;gap:8px;padding:5px 8px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1);font-size:11px;color:var(--jt-label-secondary)}
.${C}-sourcetext{flex:1 1 auto;min-height:220px;width:100%;box-sizing:border-box;resize:none;border:0;outline:none;padding:10px 12px;background:var(--jt-bg-base);color:var(--jt-label-primary);font-family:var(--jt-font-mono);font-size:12.5px;line-height:1.55;tab-size:2;white-space:pre;overflow:auto}
`);

    function SourceEditor({ context }) {
      const initial = typeof context.text === 'string' ? context.text : '';
      const [value, setValue] = useState(initial);
      const valueRef = useRef(initial);
      const areaRef = useRef(null);
      const lastExternal = useRef(initial);
      useEffect(() => {
        if (context.text !== lastExternal.current && context.text !== valueRef.current) {
          lastExternal.current = typeof context.text === 'string' ? context.text : '';
          valueRef.current = lastExternal.current;
          setValue(lastExternal.current);
        }
      }, [context.text]);
      useEffect(() => {
        if (context.line === undefined && context.offset === undefined) return;
        const area = areaRef.current;
        if (!area) return;
        const currentText = valueRef.current || '';
        let start = -1;
        if (typeof context.offset === 'number' && Number.isFinite(context.offset)) {
          start = context.offset;
        } else if (typeof context.line === 'number' && Number.isFinite(context.line)) {
          const lines = currentText.split('\n');
          const targetLine = Math.max(0, Math.min(Math.floor(context.line) - 1, Math.max(0, lines.length - 1)));
          let position = 0;
          for (let i = 0; i < targetLine; i++) position += lines[i].length + 1;
          const column =
            typeof context.column === 'number' && Number.isFinite(context.column)
              ? Math.max(0, Math.floor(context.column) - 1)
              : 0;
          start = position + Math.min(column, lines[targetLine] ? lines[targetLine].length : 0);
        }
        if (start >= 0) {
          start = Math.max(0, Math.min(Math.floor(start), currentText.length));
          if (typeof area.focus === 'function') {
            try {
              area.focus({ preventScroll: true });
            } catch (error) {
              area.focus();
            }
          }
          if (typeof area.setSelectionRange === 'function') area.setSelectionRange(start, start);
          const lineIndex = currentText.slice(0, start).split('\n').length - 1;
          let lineHeight = 19;
          try {
            const computed = typeof getComputedStyle === 'function' ? getComputedStyle(area) : null;
            const parsed = computed ? parseFloat(computed.lineHeight) : NaN;
            if (Number.isFinite(parsed) && parsed > 0) lineHeight = parsed;
          } catch (error) {
            /* keep fallback line height */
          }
          const viewport = area.clientHeight || 0;
          area.scrollTop = Math.max(0, lineIndex * lineHeight - Math.max(0, (viewport - lineHeight) / 2));
        }
        if (typeof context.onLineConsumed === 'function' && context.line !== undefined) context.onLineConsumed();
      }, [context.line, context.column, context.offset]);
      const onChange = useCallback(
        (next) => {
          const text = typeof next === 'string' ? next : '';
          valueRef.current = text;
          setValue(text);
          if (typeof context.onSourceSaved === 'function') {
            context.onSourceSaved(text, Date.now());
          }
        },
        [context.onSourceSaved],
      );
      const HostTextEditor = hostTextEditor();
      if (HostTextEditor) {
        return h(
          'div',
          { className: C + '-source', 'data-source-editor': 'host' },
          h(HostTextEditor, {
            content: value,
            language: 'json',
            line: context.line,
            offset: context.offset,
            onChange: (next) => onChange(next),
          }),
        );
      }
      const lines = value ? value.split('\n').length : 0;
      return h(
        'div',
        { className: C + '-source', 'data-source-editor': 'builtin' },
        h(
          'div',
          { className: C + '-sourcebar' },
          h('span', null, core.translate('seHint')),
          h('span', null, String(lines) + ' ' + core.translate('seLines')),
        ),
        h('textarea', {
          ref: areaRef,
          className: C + '-sourcetext',
          'data-source-textarea': 'true',
          'aria-label': core.translate('seTitle'),
          spellCheck: false,
          placeholder: core.translate('sePlaceholder'),
          value,
          onChange: (event) => onChange(event && event.target ? event.target.value : ''),
        }),
      );
    }

    core.modes.add({
      id: 'source',
      order: 30,
      label: () => core.translate('viewSource'),
      title: () => core.translate('viewSource'),
      icon: () =>
        h(
          'svg',
          { width: 12, height: 12, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true },
          h('path', {
            d: 'M5.5 3.5 1.8 8l3.7 4.5M10.5 3.5 14.2 8l-3.7 4.5M9.2 2.8 6.8 13.2',
            stroke: 'currentColor',
            strokeWidth: 1.35,
            strokeLinecap: 'round',
            strokeLinejoin: 'round',
          }),
        ),
      available: () => true,
      render: (context) => h(SourceEditor, { key: context && context.text ? 'src' : 'empty', context }),
    });
  },
};
