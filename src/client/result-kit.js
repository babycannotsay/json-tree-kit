/* Shared result surface for the host dock and feature plugins.
 *
 * ResultDock owns layout and visibility: which pane is active, which panes
 * stay mounted for state preservation, user height and folding. ResultPanel
 * owns the common look and the one scrolling body. Plugins only supply their
 * title/actions/content; their business state stays in their own components.
 */
import React from 'react';

const h = React.createElement;

function paneTitle(entry, context) {
  const value = typeof entry.title === 'function' ? entry.title(context) : entry.title;
  if (typeof value === 'string' && value) return value;
  if (typeof entry.label === 'string' && entry.label) return entry.label;
  return entry.id || '';
}

export function ResultPanel(props) {
  const C = props.classNamePrefix || 'json-tree-kit';
  const {
    id,
    title,
    icon,
    summary,
    actions,
    toolbar,
    children,
    empty,
    emptyText,
    status,
    statusError,
    statusAttrs,
    onClose,
    closeAttrs,
    className,
    bodyClassName,
    panelAttrs,
    bodyAttrs,
    bodyRef,
  } = props;
  const rootAttrs = Object.assign(
    {
      className: C + '-resultpanel' + (className ? ' ' + className : ''),
      'data-result-panel': id || 'true',
      'data-json-tree-result': id || 'true',
      'aria-label': typeof title === 'string' ? title : undefined,
    },
    panelAttrs || {},
  );
  const summaryList = Array.isArray(summary) ? summary : summary != null ? [summary] : [];
  const actionList = Array.isArray(actions) ? actions : actions != null ? [actions] : [];
  const closeProps = Object.assign(
    {
      type: 'button',
      className: C + '-resultclose',
      'data-result-close': 'true',
      title: 'Close',
      'aria-label': 'Close',
      onClick: onClose,
    },
    closeAttrs || {},
  );
  const hasHeader = title != null || icon != null || summaryList.length > 0 || actionList.length > 0 || onClose;
  const hasFooter = status !== undefined;
  return h(
    'section',
    rootAttrs,
    hasHeader
      ? h(
          'div',
          { className: C + '-resulthead' },
          icon != null ? h('span', { className: C + '-resultbadge', 'aria-hidden': 'true' }, icon) : null,
          title != null ? h('span', { className: C + '-resulttitle' }, title) : null,
          summaryList.length > 0 ? h('span', { className: C + '-resultsummary' }, summaryList) : null,
          h('span', { className: C + '-resultspacer' }),
          actionList.length > 0 ? h('span', { className: C + '-resultactions' }, actionList) : null,
          onClose ? h('button', closeProps, '×') : null,
        )
      : null,
    toolbar != null ? h('div', { className: C + '-resultbar' }, toolbar) : null,
    h(
      'div',
      {
        className: C + '-resultbody' + (bodyClassName ? ' ' + bodyClassName : ''),
        'data-result-body': 'true',
        ref: bodyRef,
        ...(bodyAttrs || {}),
      },
      empty ? h('div', { className: C + '-resultempty', 'data-result-empty': 'true' }, emptyText) : children,
    ),
    hasFooter
      ? h(
          'div',
          { className: C + '-resultfoot' },
          h(
            'span',
            Object.assign(
              {
                className: C + '-resultstatus',
                role: 'status',
                'aria-live': 'polite',
                'data-error': statusError ? 'true' : 'false',
              },
              statusAttrs || {},
            ),
            status,
          ),
        )
      : null,
  );
}

function ResultPane(props) {
  const { C, entry, context, active, uid } = props;
  const paneContext = Object.assign({}, context, { core: entry.core, panel: true, resultActive: active });
  let content = null;
  if (typeof entry.render === 'function') {
    try {
      content = entry.render(paneContext);
    } catch (error) {
      if (context && typeof context.onError === 'function') context.onError(entry.owner || 'page', error);
    }
  }
  return h(
    'div',
    {
      className: C + '-resultpane',
      role: 'tabpanel',
      id: C + '-result-pane-' + uid + '-' + entry.id,
      'aria-labelledby': C + '-result-tab-' + uid + '-' + entry.id,
      hidden: !active,
      'data-result-pane': entry.id,
      'data-active': active ? 'true' : 'false',
    },
    content,
  );
}

export function ResultDock(props) {
  const C = props.classNamePrefix || 'json-tree-kit';
  const { controller, entries, context, t, explicitOnly } = props;
  const translate = typeof t === 'function' ? t : (key) => key;
  const state = React.useSyncExternalStore(controller.subscribe, controller.getState, controller.getState);
  const dockRef = React.useRef(null);
  const mountedRef = React.useRef(new Set());
  const uid = typeof React.useId === 'function' ? React.useId() : '0';

  const list = Array.isArray(entries) ? entries : [];
  const ids = list.map((entry) => entry.id);
  const idsKey = ids.join('\u0000');
  const existing = state.activeId && list.some((entry) => entry.id === state.activeId) ? state.activeId : null;
  const fallback = list.find((entry) => entry.default === true) || list[0] || null;
  const activeId = existing || (fallback ? fallback.id : null);
  const collapsed = state.collapsed || !activeId;

  React.useEffect(() => {
    if (typeof controller.reconcile === 'function') controller.reconcile(ids);
  }, [idsKey, controller]);

  if (list.length === 0) return null;
  /* A view plugin (for example the table view) only surfaces the dock once
     the user explicitly asked for a pane, such as typing a JSONPath query.
     The default pane stays out of the way instead of shrinking every view. */
  if (explicitOnly && !state.pinned) return null;
  if (activeId) mountedRef.current.add(activeId);

  const toggleCollapsed = () => {
    if (!state.activeId && activeId) controller.activate(activeId);
    else controller.toggle();
  };
  /* Keep the JSON tree usable at every container height: toolbars, crumbs
     and the dock itself must leave room for the scrolling tree, not just
     for the container's outer edge. */
  const maxDockHeight = () => {
    const dock = dockRef.current;
    const root = dock && dock.parentElement;
    if (!root || !root.clientHeight) return 900;
    const treeScroll = Array.from(root.children).find((child) => child.classList.contains(C + '-scroll'));
    if (!treeScroll) return Math.max(120, root.clientHeight - 120);
    let chromeHeight = 0;
    for (const child of Array.from(root.children)) {
      if (child === dock || child === treeScroll || child.tagName === 'STYLE') continue;
      const childStyle = window.getComputedStyle(child);
      if (childStyle.position === 'absolute' || childStyle.position === 'fixed' || childStyle.display === 'none')
        continue;
      chromeHeight +=
        child.getBoundingClientRect().height +
        (parseFloat(childStyle.marginTop) || 0) +
        (parseFloat(childStyle.marginBottom) || 0);
    }
    return Math.max(120, Math.floor(root.clientHeight - chromeHeight - 120));
  };
  const onResizeStart = (event) => {
    if (event.button != null && event.button !== 0) return;
    const dock = dockRef.current;
    if (!dock) return;
    if (typeof event.preventDefault === 'function') event.preventDefault();
    const startY = event.clientY;
    let startHeight = dock.getBoundingClientRect ? dock.getBoundingClientRect().height : 0;
    if (!startHeight) startHeight = dock.clientHeight || state.height || 220;
    const maxHeight = maxDockHeight();
    const move = (moveEvent) => {
      const next = startHeight + (startY - moveEvent.clientY);
      controller.setHeight(Math.max(96, Math.min(maxHeight, next)));
    };
    const stop = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
  };
  const onResizeKey = (event) => {
    const key = event.key;
    if (key !== 'ArrowUp' && key !== 'ArrowDown' && key !== 'Home' && key !== 'End') return;
    if (typeof event.preventDefault === 'function') event.preventDefault();
    if (collapsed) {
      if (key === 'ArrowUp' || key === 'Home' || key === 'End') controller.expand();
      return;
    }
    const dock = dockRef.current;
    const current =
      (dock && (dock.clientHeight || (dock.getBoundingClientRect && dock.getBoundingClientRect().height))) ||
      state.height ||
      220;
    const maxHeight = maxDockHeight();
    if (key === 'ArrowUp') controller.setHeight(Math.min(maxHeight, current + 24));
    else if (key === 'ArrowDown') controller.setHeight(current <= 120 ? 96 : current - 24);
    else if (key === 'Home') controller.setHeight(96);
    else if (key === 'End') controller.setHeight(maxHeight);
  };
  const onTabKeyDown = (event, index) => {
    let next = -1;
    if (event.key === 'ArrowRight') next = (index + 1) % list.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + list.length) % list.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = list.length - 1;
    if (next < 0) return;
    if (typeof event.preventDefault === 'function') event.preventDefault();
    controller.activate(list[next].id);
    const bar = event.currentTarget && event.currentTarget.parentElement;
    const buttons = bar ? bar.querySelectorAll('[role="tab"]') : [];
    if (buttons[next] && typeof buttons[next].focus === 'function') buttons[next].focus();
  };

  const tabs = list.map((entry, index) => {
    const title = paneTitle(entry, Object.assign({}, context, { core: entry.core }));
    const selected = entry.id === activeId;
    return h(
      'button',
      {
        key: entry.id,
        type: 'button',
        role: 'tab',
        id: C + '-result-tab-' + uid + '-' + entry.id,
        className: C + '-resulttab',
        'aria-selected': selected ? 'true' : 'false',
        'aria-controls': C + '-result-pane-' + uid + '-' + entry.id,
        tabIndex: selected ? 0 : -1,
        'data-result-tab': entry.id,
        title,
        onClick: () => {
          if (selected && collapsed) controller.expand();
          else controller.activate(entry.id);
        },
        onKeyDown: (event) => onTabKeyDown(event, index),
      },
      title,
    );
  });

  const panes = list
    .filter((entry) => mountedRef.current.has(entry.id))
    .map((entry) =>
      h(ResultPane, {
        key: entry.id,
        C,
        entry,
        context,
        active: entry.id === activeId && !collapsed,
        uid,
      }),
    );

  const style = !collapsed && state.height != null ? { height: state.height + 'px' } : undefined;
  return h(
    'section',
    {
      ref: dockRef,
      className: C + '-resultdock',
      role: 'region',
      'aria-label': translate('resultDock'),
      'data-result-dock': 'true',
      'data-active-result': activeId || '',
      'data-collapsed': collapsed ? 'true' : 'false',
      style,
    },
    h('div', {
      className: C + '-resultdockresizer',
      role: 'separator',
      'aria-orientation': 'horizontal',
      'aria-label': translate('resultResize'),
      'aria-valuenow': Math.round(state.height || 220),
      tabIndex: 0,
      title: translate('resultResize'),
      'data-result-resizer': 'true',
      onPointerDown: onResizeStart,
      onDoubleClick: () => controller.setHeight(null),
      onKeyDown: onResizeKey,
    }),
    h(
      'div',
      { className: C + '-resultdockbar' },
      h('div', { className: C + '-resulttabs', role: 'tablist', 'aria-label': translate('resultDock') }, tabs),
      h('span', { className: C + '-resultspacer' }),
      h(
        'button',
        {
          type: 'button',
          className: C + '-resulttoggle',
          'data-result-toggle': 'true',
          'aria-expanded': collapsed ? 'false' : 'true',
          title: translate(collapsed ? 'resultExpand' : 'resultCollapse'),
          'aria-label': translate(collapsed ? 'resultExpand' : 'resultCollapse'),
          onClick: toggleCollapsed,
        },
        collapsed ? '▴' : '▾',
      ),
    ),
    panes.length > 0 ? panes : null,
  );
}
