/* Shared table-building kit for the table view, the query result table and
   the key-info compact table. It owns the column tree resolution, the column
   header expand button, the column manager popover and the table/row shell;
   plugins keep their own data model, layout and business handlers. */
import React from 'react';
import { resolveVisibleColumns } from '../models/table-model.js';

const h = React.createElement;

/* One pass over the schema columns produces everything the manager needs:
   the visible columns, the reachable set, the tree rows to list (matches)
   and the rows a bulk action applies to (scope). While searching, matches
   include the ancestor path of every label hit; scope only keeps the hits. */
export function columnTreeState(columns, hiddenInput, expandedInput, queryInput, orderInput) {
  const list = Array.isArray(columns) ? columns : [];
  const hidden = hiddenInput instanceof Set ? hiddenInput : new Set(Array.isArray(hiddenInput) ? hiddenInput : []);
  const expanded =
    expandedInput instanceof Set ? expandedInput : new Set(Array.isArray(expandedInput) ? expandedInput : []);
  const byId = new Map();
  for (const column of list) {
    if (column && typeof column === 'object') byId.set(column.id, column);
  }
  const { visible, reachable } = resolveVisibleColumns(list, { order: orderInput, hidden, expanded });
  const reachableIds = new Set(reachable.map((column) => column.id));
  const needle = typeof queryInput === 'string' ? queryInput.trim().toLowerCase() : '';
  let matches;
  let scope;
  if (needle) {
    const included = new Set();
    for (const column of list) {
      if (!String(column.label).toLowerCase().includes(needle)) continue;
      included.add(column.id);
      let parentId = column.parentId;
      while (parentId != null) {
        included.add(parentId);
        const parent = byId.get(parentId);
        parentId = parent ? parent.parentId : null;
      }
    }
    matches = list.filter((column) => included.has(column.id));
    scope = matches.filter((column) => String(column.label).toLowerCase().includes(needle));
  } else {
    matches = list.filter((column) => {
      let parentId = column.parentId;
      while (parentId != null) {
        if (!expanded.has(parentId)) return false;
        const parent = byId.get(parentId);
        parentId = parent ? parent.parentId : null;
      }
      return true;
    });
    scope = matches;
  }
  const allShown = scope.length > 0 && scope.every((column) => reachableIds.has(column.id) && !hidden.has(column.id));
  return { layout: { hidden, expanded }, visible, reachable, reachableIds, matches, scope, allShown };
}

/* Data attributes differ per plugin (table view vs query). */
export function columnManagerAttrs(popoverPrefix, itemPrefix = popoverPrefix, popoverAttribute) {
  const attr = (name, value) => ({ [popoverPrefix + name]: value });
  const itemAttr = (name, value) => ({ [itemPrefix + name]: value });
  return {
    popover: { [popoverAttribute || popoverPrefix + '-popover']: 'true' },
    search: attr('-search', 'true'),
    selectAll: attr('-select-all', 'true'),
    invert: attr('-invert', 'true'),
    more: attr('-more', 'true'),
    item: (column) => itemAttr('-id', column.id),
    toggle: (column) => itemAttr('-toggle', column.id),
    visible: (column) => itemAttr('-visible', column.id),
    label: (column) => itemAttr('-label', column.label),
    copy: (column) => itemAttr('-copy', column.id),
  };
}

/* Header / manager chevron that expands or collapses a column branch. */
export function ColumnExpandButton(props) {
  const { column, expanded, onToggle, labels = {}, className, attrs, glyph, title, ariaLabel } = props;
  const text = (expanded ? labels.collapse : labels.expand) || '';
  const label = title || ariaLabel || (text ? text + ': ' + column.label : undefined);
  return h(
    'button',
    Object.assign(
      {
        type: 'button',
        className,
        'aria-expanded': expanded ? 'true' : 'false',
        'aria-label': label,
        title: label,
        onClick: (event) => {
          if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
          if (typeof onToggle === 'function') onToggle(column.id);
        },
      },
      attrs || null,
    ),
    glyph == null ? undefined : glyph,
  );
}

/* Column manager trigger + popover. Open state is controlled by the plugin so
   it can close the popover on node changes; search text/limit stay in the
   plugin as well, which keeps their reset rules unchanged. */
export function ColumnManagerControl(props) {
  const {
    C,
    classPrefix,
    columns,
    tree,
    hidden,
    expanded,
    copiedColumn,
    query,
    onQueryChange,
    limit,
    onMore,
    labels = {},
    renderLabel = (column) => column.label,
    onToggleExpand,
    onSetVisible,
    onSelectAll,
    onInvert,
    onCopyColumn,
    open,
    onOpenChange,
    wrapClassName,
    triggerClassName,
    triggerAttrs,
    triggerTitle,
    managerLabel,
    attrs,
    moreButtonClassName,
  } = props;
  const rootRef = React.useRef(null);
  const inputRef = React.useRef(null);
  const openRef = React.useRef(onOpenChange);
  openRef.current = onOpenChange;

  React.useEffect(() => {
    if (!open) return undefined;
    const root = rootRef.current;
    const doc = (root && root.ownerDocument) || (typeof document !== 'undefined' ? document : null);
    if (!doc || typeof doc.addEventListener !== 'function') return undefined;
    const onPointerDown = (event) => {
      const node = rootRef.current;
      if (node && event && event.target && typeof node.contains === 'function' && node.contains(event.target)) return;
      if (openRef.current) openRef.current(false);
    };
    const onKeyDown = (event) => {
      if (!event || event.key !== 'Escape') return;
      if (typeof event.stopPropagation === 'function') event.stopPropagation();
      if (openRef.current) openRef.current(false);
    };
    doc.addEventListener('mousedown', onPointerDown, true);
    doc.addEventListener('keydown', onKeyDown);
    return () => {
      doc.removeEventListener('mousedown', onPointerDown, true);
      doc.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  React.useEffect(() => {
    if (!open) return;
    const input = inputRef.current;
    if (input && typeof input.focus === 'function') input.focus();
  }, [open]);

  const list = Array.isArray(columns) ? columns : [];
  const prefix = C + '-' + classPrefix;
  const countText = labels.manage + ' (' + tree.visible.length + '/' + list.length + ')';
  const trigger = h(
    'button',
    Object.assign(
      {
        type: 'button',
        className: triggerClassName,
        'aria-haspopup': 'dialog',
        'aria-expanded': open ? 'true' : 'false',
        title: triggerTitle || labels.manage,
        onClick: () => {
          if (typeof onOpenChange === 'function') onOpenChange(!open);
        },
      },
      triggerAttrs || null,
    ),
    countText,
  );

  let panel = null;
  if (open) {
    const items = tree.matches.slice(0, limit).map((column) => {
      const isHidden = hidden.has(column.id);
      const reachable = tree.reachableIds.has(column.id);
      const isExpanded = expanded.has(column.id);
      const shown = reachable && !isHidden;
      const shownLabel = renderLabel(column);
      return h(
        'div',
        Object.assign(
          {
            key: column.id,
            className: prefix + '-item',
            'data-hidden': isHidden ? 'true' : 'false',
            'data-reachable': reachable ? 'true' : 'false',
            style: { paddingLeft: Math.min(column.depth - 1, 10) * 12 + 'px' },
          },
          attrs && attrs.item ? attrs.item(column) : null,
        ),
        [
          column.hasChildren
            ? h(ColumnExpandButton, {
                key: 'toggle',
                column,
                expanded: isExpanded,
                onToggle: onToggleExpand,
                labels,
                className: prefix + '-toggle',
                attrs: attrs && attrs.toggle ? attrs.toggle(column) : null,
                glyph: isExpanded ? '▾' : '▸',
              })
            : h('span', { key: 'toggle', className: prefix + '-spacer', 'aria-hidden': 'true' }),
          h(
            'input',
            Object.assign(
              {
                key: 'check',
                type: 'checkbox',
                className: prefix + '-check',
                checked: shown,
                'aria-label': (shown ? labels.hide : labels.show) + ': ' + shownLabel,
                onChange: (event) => {
                  if (typeof onSetVisible === 'function')
                    onSetVisible(column.id, !!(event && event.target && event.target.checked));
                },
              },
              attrs && attrs.visible ? attrs.visible(column) : null,
            ),
          ),
          h(
            'span',
            Object.assign(
              {
                key: 'label',
                className: prefix + '-label',
                title: reachable ? shownLabel : shownLabel + ' — ' + labels.unreachable,
              },
              attrs && attrs.label ? attrs.label(column) : null,
            ),
            shownLabel,
          ),
          h(
            'button',
            Object.assign(
              {
                key: 'copy',
                type: 'button',
                className: prefix + '-copy',
                title: labels.copy + ': ' + column.label,
                'aria-label': labels.copy + ': ' + column.label,
                onClick: () => {
                  if (typeof onCopyColumn === 'function') onCopyColumn(column.id);
                },
              },
              attrs && attrs.copy ? attrs.copy(column) : null,
            ),
            copiedColumn === column.id ? '✓' : '⧉',
          ),
        ],
      );
    });

    panel = h(
      'div',
      Object.assign(
        { key: 'panel', className: prefix, role: 'dialog', 'aria-label': managerLabel || labels.manage },
        attrs && attrs.popover ? attrs.popover : null,
      ),
      [
        h(
          'input',
          Object.assign(
            {
              key: 'search',
              ref: inputRef,
              type: 'search',
              className: prefix + '-search',
              value: query,
              placeholder: labels.search,
              'aria-label': labels.search,
              spellCheck: false,
              autoComplete: 'off',
              onChange: (event) => {
                if (typeof onQueryChange === 'function')
                  onQueryChange(event && event.target ? String(event.target.value) : '');
              },
            },
            attrs && attrs.search ? attrs.search : null,
          ),
        ),
      ].concat(
        tree.scope.length === 0
          ? []
          : [
              h('div', { key: 'bulk', className: prefix + '-bulk' }, [
                h(
                  'button',
                  Object.assign(
                    {
                      key: 'all',
                      type: 'button',
                      className: prefix + '-bulk-btn',
                      disabled: tree.allShown,
                      onClick: () => {
                        if (typeof onSelectAll === 'function') onSelectAll();
                      },
                    },
                    attrs && attrs.selectAll ? attrs.selectAll : null,
                  ),
                  labels.selectAll,
                ),
                h(
                  'button',
                  Object.assign(
                    {
                      key: 'invert',
                      type: 'button',
                      className: prefix + '-bulk-btn',
                      onClick: () => {
                        if (typeof onInvert === 'function') onInvert();
                      },
                    },
                    attrs && attrs.invert ? attrs.invert : null,
                  ),
                  labels.invert,
                ),
              ]),
            ],
        tree.matches.length === 0
          ? [h('div', { key: 'empty', className: prefix + '-empty' }, labels.noMatch)]
          : [h('div', { key: 'list', className: prefix + '-list' }, items)],
        tree.matches.length > limit
          ? [
              h(
                'button',
                Object.assign(
                  {
                    key: 'more',
                    type: 'button',
                    className: moreButtonClassName || prefix + '-btn',
                    onClick: () => {
                      if (typeof onMore === 'function') onMore();
                    },
                  },
                  attrs && attrs.more ? attrs.more : null,
                ),
                labels.more,
              ),
            ]
          : [],
      ),
    );
  }

  return h('div', { className: wrapClassName, ref: rootRef }, [trigger, panel]);
}

/* Wrapper + table/thead/tbody shell. The caller still owns each header and
   body cell, including their classes, data attributes and event handlers. */
export const TABLE_SURFACES = {
  table: { wrap: '-table-wrap', table: '-table' },
  query: { wrap: '-querytablewrap', table: '-querytable' },
  compact: { wrap: '-ks-tablewrap', table: '-ks-table' },
};

export function TableSurface(props) {
  const {
    C,
    variant = 'table',
    columns,
    rows,
    renderHeadCell,
    renderCell,
    rowKey,
    rowAttrs,
    wrapRef,
    wrapAttrs,
    tableAttrs,
    emptyRow,
  } = props;
  const skin = TABLE_SURFACES[variant] || TABLE_SURFACES.table;
  const body = rows.map((row, index) => {
    const attrs = rowAttrs ? rowAttrs(row, index) : null;
    const key = rowKey ? rowKey(row, index) : index;
    return h(
      'tr',
      Object.assign({ key }, attrs || null),
      columns.map((column, ci) => renderCell(row, column, ci)),
    );
  });
  if (emptyRow) body.push(emptyRow);
  return h(
    'div',
    Object.assign({ className: C + skin.wrap, ref: wrapRef || undefined }, wrapAttrs || null),
    h(
      'table',
      Object.assign({ className: C + skin.table }, tableAttrs || null),
      h(
        'thead',
        null,
        h(
          'tr',
          null,
          columns.map((column, ci) => renderHeadCell(column, ci)),
        ),
      ),
      h('tbody', null, body),
    ),
  );
}
