/* copy-value — built-in JSON viewer feature, shipped as a bundled local plugin. */

export default {
  id: 'copy-value',
  title: { zh: '复制值', en: 'Copy value' },
  description: { zh: '复制选中节点对应的 JSON 值', en: 'Copy the JSON value of the selected node' },
  activate(core) {
    const h = core.h;
    const C = core.prefix;
    const { useState, useEffect, useRef } = core.React;

    function isContainer(node) {
      return node.kind === 'object' || node.kind === 'array';
    }

    function copyGlyph() {
      return h(
        'svg',
        { width: 12, height: 12, viewBox: '0 0 12 12', fill: 'none', 'aria-hidden': true },
        h('rect', {
          x: 4.2,
          y: 4.2,
          width: 6,
          height: 6,
          rx: 1.2,
          stroke: 'currentColor',
          strokeWidth: 1.2,
        }),
        h('path', {
          d: 'M7.8 4.2V3.4A1.4 1.4 0 0 0 6.4 2H3.4A1.4 1.4 0 0 0 2 3.4v3A1.4 1.4 0 0 0 3.4 7.8h.8',
          stroke: 'currentColor',
          strokeWidth: 1.2,
          strokeLinecap: 'round',
        }),
      );
    }

    function checkGlyph() {
      return h(
        'svg',
        { width: 12, height: 12, viewBox: '0 0 12 12', fill: 'none', 'aria-hidden': true },
        h('path', {
          d: 'M2.5 6.4 5 8.9 9.5 3.4',
          stroke: 'currentColor',
          strokeWidth: 1.5,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
      );
    }

    function CopyRowValueButton({ core, node, t }) {
      const [copied, setCopied] = useState(false);
      const timerRef = useRef(null);
      useEffect(
        () => () => {
          if (timerRef.current) clearTimeout(timerRef.current);
        },
        [],
      );
      const label = (t || core.translate)('copyValue');
      return h(
        'button',
        {
          type: 'button',
          className: C + '-copyv',
          title: label,
          'aria-label': label,
          tabIndex: -1,
          onClick: (event) => {
            if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
            const branch = isContainer(node);
            const payload = branch
              ? JSON.stringify(node.value, null, 2)
              : node.kind === 'string'
                ? node.value
                : String(node.value);
            if (!core.copy(payload)) return;
            setCopied(true);
            if (timerRef.current) clearTimeout(timerRef.current);
            timerRef.current = setTimeout(() => setCopied(false), 1200);
          },
        },
        copied ? checkGlyph() : copyGlyph(),
      );
    }

    function featureCss(prefix) {
      return `
.${C}-copyv{flex:none;align-self:flex-start;margin-top:1px;display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;margin-left:2px;padding:0;border:0;border-radius:4px;background:transparent;color:var(--jt-label-secondary);cursor:pointer;opacity:0;transition:opacity .12s ease,background-color .12s ease,color .12s ease}
.${C}-row:hover .${C}-copyv,.${C}-row:focus-within .${C}-copyv,.${C}-row[data-copied="true"] .${C}-copyv{opacity:1}
.${C}-copyv:hover{background:var(--jt-bg-layer-2);color:var(--jt-label-primary)}
.${C}-copyv:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:-1px}
`;
    }

    core.styles.add(featureCss(C));

    const stopRow = core.rowActions.add({
      id: 'copy-value',
      render: (context) => h(CopyRowValueButton, { core, node: context.node, t: context.t }),
    });
    return () => {
      try {
        stopRow();
      } catch (error) {
        /* ignore */
      }
    };
  },
};
