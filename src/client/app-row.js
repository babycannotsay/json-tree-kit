/* Tree row components. */
import React from 'react';
import { C } from './constants.js';
import { isContainer, primitiveText } from '../models/tree-model.js';
import { chevron } from './utils.js';

const h = React.createElement;

export function createRowComponents({ renderPluginAction }) {
  const Row = React.memo(function JsonTreeRow({
    node,
    open,
    matched,
    activeMatch,
    selected,
    onToggle,
    onSelect,
    comma,
    rowActions,
    t,
    onError,
    onClearError,
  }) {
    const branch = isContainer(node);
    const expandable = branch && node.childCount > 0;
    const guides =
      node.depth > 0
        ? h('span', {
            className: C + '-guides',
            style: { left: '10px', width: node.depth * 14 + 'px' },
          })
        : null;
    const marker = h('span', { className: C + '-chev', 'aria-hidden': true }, expandable ? chevron() : null);
    const select = (event) => {
      if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
      const target = event && event.currentTarget;
      const rowEl = target && typeof target.closest === 'function' ? target.closest('[data-rid]') : null;
      if (rowEl && typeof rowEl.focus === 'function') rowEl.focus();
      if (typeof onSelect === 'function') onSelect(node.id);
    };
    const actionButtons =
      rowActions && rowActions.length
        ? rowActions.map((action) =>
            renderPluginAction(action, C + '-rowact', {
              node,
              rowAction: true,
              t,
              onError,
              onClearError,
            }),
          )
        : null;
    let label;
    if (node.parentId < 0) {
      label = null;
    } else if (node.inArray) {
      label = [
        h('span', { key: 'k', className: C + '-index', onClick: select }, String(node.key)),
        h('span', { key: 'c', className: C + '-colon' }, ':'),
      ];
    } else {
      label = [
        h('span', { key: 'k', className: C + '-key', onClick: select }, JSON.stringify(node.key)),
        h('span', { key: 'c', className: C + '-colon' }, ':'),
      ];
    }
    let body;
    const commaSpan = comma ? h('span', { key: 'm', className: C + '-punct' }, ',') : null;
    if (branch) {
      const bracket = node.kind === 'array' ? ['[', ']'] : ['{', '}'];
      if (!expandable) {
        body = [
          h('span', { key: 'b', className: C + '-punct ' + C + '-brace' }, bracket[0]),
          h('span', { key: 'e', className: C + '-punct ' + C + '-brace' }, bracket[1]),
          commaSpan,
        ];
      } else if (open) {
        body = [h('span', { key: 'b', className: C + '-punct ' + C + '-brace' }, bracket[0])];
      } else {
        body = [
          h('span', { key: 'b', className: C + '-punct ' + C + '-brace' }, bracket[0]),
          h('span', { key: 'd', className: C + '-punct' }, '…'),
          h('span', { key: 'e', className: C + '-punct ' + C + '-brace' }, bracket[1]),
          commaSpan,
          h('span', { key: 'n', className: C + '-count' }, String(node.childCount)),
          node.childCount > 0 ? h('span', { key: 'p', className: C + '-preview' }, node.preview) : null,
        ];
      }
    } else {
      body = [
        h(
          'span',
          {
            key: 'v',
            className: C + '-prim',
            'data-kind': node.kind,
            title: node.kind === 'string' ? node.value : undefined,
          },
          primitiveText(node),
        ),
        commaSpan,
      ];
    }
    return h(
      'div',
      {
        className: C + '-row',
        'data-depth': node.depth,
        'data-branch': expandable ? 'true' : 'false',
        'data-open': expandable && open ? 'true' : 'false',
        'data-match': matched ? 'true' : 'false',
        'data-active': activeMatch ? 'true' : 'false',
        'data-selected': selected ? 'true' : 'false',
        'data-rid': node.id,
        role: 'treeitem',
        'aria-level': node.depth + 1,
        'aria-expanded': expandable ? (open ? 'true' : 'false') : undefined,
        tabIndex: selected ? 0 : -1,
        style: { paddingLeft: 10 + node.depth * 14 + 'px' },
        onFocus: () => {
          if (typeof onSelect === 'function') onSelect(node.id);
        },
        onClick: (event) => {
          const target = event && event.currentTarget;
          if (target && typeof target.focus === 'function') target.focus();
          if (expandable) {
            if (typeof onToggle === 'function') onToggle(node.id);
          } else if (typeof onSelect === 'function') {
            onSelect(node.id);
          }
        },
      },
      guides,
      marker,
      label,
      h('span', { className: C + '-value', onClick: select }, body),
      actionButtons,
      h('span', { className: C + '-fill' }),
    );
  });

  const CloseRow = React.memo(function JsonTreeClose({ node }) {
    const guides =
      node.depth > 0
        ? h('span', {
            className: C + '-guides',
            style: { left: '10px', width: node.depth * 14 + 'px' },
          })
        : null;
    const bracket = (node.closeOf.kind === 'array' ? ']' : '}') + (node.comma ? ',' : '');
    return h(
      'div',
      {
        className: C + '-row',
        'data-depth': node.depth,
        'data-branch': 'false',
        'data-close': 'true',
        'data-rid': node.id,
        'aria-hidden': 'true',
        role: 'presentation',
        style: { paddingLeft: 10 + node.depth * 14 + 18 + 'px' },
      },
      guides,
      h('span', { className: C + '-punct ' + C + '-brace' }, bracket),
    );
  });

  return { Row, CloseRow };
}
