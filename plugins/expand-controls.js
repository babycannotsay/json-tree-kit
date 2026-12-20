/* expand-controls — bundled plugin: one toolbar menu for expand all, collapse all and expand-to-level. */
export default {
  id: 'expand-controls',
  title: { zh: '展开控制', en: 'Expand controls' },
  description: {
    zh: '在一个工具栏菜单中提供全部展开、全部折叠和展开到指定层级',
    en: 'Provides expand all, collapse all and expand-to-level in one toolbar menu',
  },
  activate(core) {
    const h = core.h;
    const C = core.prefix;
    const React = core.React;

    const stopStyles = core.styles.add(`
.${C}-expandmenu{position:relative;display:inline-flex}
.${C}-expandpopover{position:absolute;top:calc(100% + 4px);left:0;z-index:40;min-width:150px;padding:4px;border:1px solid var(--jt-border-l1);border-radius:8px;background:var(--jt-bg-layer-1);box-shadow:0 8px 24px rgba(0,0,0,.18);display:flex;flex-direction:column;gap:2px}
.${C}-expanditem{display:flex;align-items:center;gap:6px;width:100%;padding:6px 8px;border:0;border-radius:5px;background:transparent;color:var(--jt-label-primary);font:inherit;font-size:12px;line-height:1.2;text-align:left;white-space:nowrap;cursor:pointer}
.${C}-expanditem:hover,.${C}-expanditem:focus-visible{background:var(--jt-bg-layer-2);outline:none}
.${C}-expanditem:focus-visible{box-shadow:inset 0 0 0 1px var(--jt-brand-primary)}
.${C}-expandsep{height:1px;margin:3px 4px;background:var(--jt-border-l1)}
.${C}-expandhead{padding:5px 8px 2px;color:var(--jt-label-secondary);font-size:10.5px;line-height:1.2;white-space:nowrap}
.${C}-expandlevels{display:flex;gap:4px;padding:2px 4px 4px}
.${C}-expandlevels .${C}-expanditem{flex:1 1 auto;justify-content:center;padding:4px 6px;font-variant-numeric:tabular-nums}
`);

    function expandGlyph() {
      return h(
        'svg',
        { width: 12, height: 12, viewBox: '0 0 12 12', fill: 'none', 'aria-hidden': true },
        h('path', {
          d: 'M2.2 4.2 6 1.2l3.8 3M2.2 7.8 6 10.8l3.8-3',
          stroke: 'currentColor',
          strokeWidth: 1.3,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
      );
    }

    function ExpandMenu() {
      const [open, setOpen] = React.useState(false);
      const rootRef = React.useRef(null);

      React.useEffect(() => {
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

      const run = (action) => {
        setOpen(false);
        action();
      };
      const label = core.translate('expandControls');
      const levelLabel = (level) => core.translate('expandTo') + ' ' + level + ' ' + core.translate('levelUnit');
      const caret = h(
        'svg',
        { width: 10, height: 10, viewBox: '0 0 12 12', fill: 'none', 'aria-hidden': true },
        h('path', {
          d: 'M2.5 4.5 6 8l3.5-3.5',
          stroke: 'currentColor',
          strokeWidth: 1.4,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
      );

      return h(
        'div',
        { className: C + '-expandmenu', ref: rootRef },
        h(
          'button',
          {
            type: 'button',
            className: C + '-btn',
            title: label,
            'aria-label': label,
            'aria-haspopup': 'menu',
            'aria-expanded': open ? 'true' : 'false',
            'data-active': open ? 'true' : 'false',
            onClick: () => setOpen((value) => !value),
          },
          expandGlyph(),
          h('span', { className: C + '-btn-label' }, label),
          caret,
        ),
        open
          ? h(
              'div',
              { className: C + '-expandpopover', role: 'menu', 'aria-label': label },
              h(
                'button',
                {
                  type: 'button',
                  role: 'menuitem',
                  className: C + '-expanditem',
                  onClick: () => run(() => core.expandAll()),
                },
                core.translate('expandAll'),
              ),
              h(
                'button',
                {
                  type: 'button',
                  role: 'menuitem',
                  className: C + '-expanditem',
                  onClick: () => run(() => core.collapseAll()),
                },
                core.translate('collapseAll'),
              ),
              h('div', { className: C + '-expandsep', role: 'separator' }),
              h('div', { className: C + '-expandhead' }, core.translate('expandTo')),
              h(
                'div',
                { className: C + '-expandlevels', role: 'group', 'aria-label': core.translate('expandTo') },
                [1, 2, 3, 4].map((level) =>
                  h(
                    'button',
                    {
                      key: level,
                      type: 'button',
                      role: 'menuitem',
                      className: C + '-expanditem',
                      title: levelLabel(level),
                      'aria-label': levelLabel(level),
                      onClick: () => run(() => core.expandToLevel(level)),
                    },
                    String(level),
                  ),
                ),
              ),
            )
          : null,
      );
    }

    const stopToolbar = core.toolbar.add({
      id: 'expand-controls',
      group: 'tree',
      order: 10,
      collapsible: true,
      render: () => h(ExpandMenu),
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
    };
  },
};
