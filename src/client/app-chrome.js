/* Toolbar chrome shared by the viewer and plugin hosts: glyphs, responsive
 * layout tracking and the overflow "more tools" menu. */
import React from 'react';
import { C } from './constants.js';

const h = React.createElement;

export function toolbarGlyph(name) {
  if (name === 'tree') {
    return h(
      'svg',
      { width: 12, height: 12, viewBox: '0 0 12 12', fill: 'none', 'aria-hidden': true },
      h('path', {
        d: 'M2 2v7.5h3M2 5.5h3M6.5 3.5H10M6.5 5.5H10M6.5 9.5H10',
        stroke: 'currentColor',
        strokeWidth: 1.25,
        strokeLinecap: 'round',
      }),
    );
  }
  if (name === 'more') {
    return h(
      'svg',
      { width: 14, height: 14, viewBox: '0 0 16 16', fill: 'currentColor', 'aria-hidden': true },
      h('circle', { cx: 3, cy: 8, r: 1.25 }),
      h('circle', { cx: 8, cy: 8, r: 1.25 }),
      h('circle', { cx: 13, cy: 8, r: 1.25 }),
    );
  }
  if (name === 'paste') {
    return h(
      'svg',
      { width: 12, height: 12, viewBox: '0 0 12 12', fill: 'none', 'aria-hidden': true },
      h('path', {
        d: 'M4 2H2.5v8h7V2H8M4.5 2V1h3v1h-3zM4 5.5h4M4 7.8h3',
        stroke: 'currentColor',
        strokeWidth: 1.15,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      }),
    );
  }
  return null;
}

export function toolbarLayoutFor(width) {
  if (!(width > 0)) return 'wide';
  if (width < 600) return 'compact';
  if (width < 900) return 'medium';
  return 'wide';
}

export function useToolbarLayout(ref) {
  const [layout, setLayout] = React.useState(() =>
    toolbarLayoutFor(typeof window !== 'undefined' ? window.innerWidth : 1024),
  );
  const useIsomorphicLayoutEffect =
    typeof React.useLayoutEffect === 'function' ? React.useLayoutEffect : React.useEffect;
  useIsomorphicLayoutEffect(() => {
    const measure = () => {
      const node = ref.current;
      const rectWidth =
        node && typeof node.getBoundingClientRect === 'function' ? node.getBoundingClientRect().width : 0;
      const width = rectWidth > 0 ? rectWidth : typeof window !== 'undefined' ? window.innerWidth : 1024;
      const next = toolbarLayoutFor(width);
      setLayout((current) => (current === next ? current : next));
    };
    measure();
    const node = ref.current;
    let observer = null;
    if (node && typeof ResizeObserver === 'function') {
      observer = new ResizeObserver(measure);
      observer.observe(node);
    }
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('resize', measure);
    }
    return () => {
      if (observer) observer.disconnect();
      if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
        window.removeEventListener('resize', measure);
      }
    };
  }, [ref]);
  return layout;
}

export function MoreToolsMenu(props) {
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
  const entries = props.entries || [];
  const hasPlugins = typeof props.onPlugins === 'function';
  if (entries.length === 0 && !hasPlugins) return null;
  const title = props.t('moreTools');
  const rows = entries.map((entry, index) => {
    if (entry.kind === 'plugins') {
      return h(
        'div',
        { key: 'host-plugins', className: C + '-more-entry' },
        h(
          'button',
          {
            type: 'button',
            className: C + '-btn',
            title: props.t('plugins'),
            'aria-label': props.t('plugins'),
            'data-toolbar-plugins': 'true',
            'aria-expanded': props.pluginsOpen ? 'true' : 'false',
            'data-active': props.pluginsOpen ? 'true' : 'false',
            onClick: () => {
              setOpen(false);
              props.onPlugins();
            },
          },
          h('span', { className: C + '-btn-label' }, props.t('plugins')),
        ),
      );
    }
    const item = entry.item;
    return h(
      'div',
      {
        key: item.__reactKey || item.key || item.id || 'more-' + index,
        className: C + '-more-entry',
        'data-toolbar-entry': item.id || undefined,
        onClick: (event) => {
          const target = event && event.target;
          if (!target || typeof target.closest !== 'function') return;
          if (target.closest('.' + C + '-expandmenu,.' + C + '-exportmenu')) return;
          if (target.closest('button')) setOpen(false);
        },
      },
      props.renderItem(item, C + '-btn', props.context),
    );
  });
  if (hasPlugins) {
    rows.push(
      h(
        'div',
        { key: 'host-plugins', className: C + '-more-entry' },
        h(
          'button',
          {
            type: 'button',
            className: C + '-btn',
            title: props.t('plugins'),
            'aria-label': props.t('plugins'),
            'data-toolbar-plugins': 'true',
            'aria-expanded': props.pluginsOpen ? 'true' : 'false',
            'data-active': props.pluginsOpen ? 'true' : 'false',
            onClick: () => {
              setOpen(false);
              props.onPlugins();
            },
          },
          h('span', { className: C + '-btn-label' }, props.t('plugins')),
        ),
      ),
    );
  }
  return h(
    'div',
    { className: C + '-more', ref: rootRef },
    h(
      'button',
      {
        type: 'button',
        className: C + '-btn ' + C + '-more-btn',
        title,
        'aria-label': title,
        'aria-haspopup': 'menu',
        'aria-expanded': open ? 'true' : 'false',
        'data-toolbar-more': 'true',
        'data-active': open ? 'true' : 'false',
        onClick: () => setOpen((value) => !value),
      },
      toolbarGlyph('more'),
    ),
    open
      ? h(
          'div',
          { className: C + '-more-menu', role: 'menu', 'aria-label': title, 'data-toolbar-more-menu': 'true' },
          rows,
        )
      : null,
  );
}
