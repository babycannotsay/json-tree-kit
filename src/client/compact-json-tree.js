/* Shared compact interactive JSON tree used by plugin panels. */
import { buildTree, computeRows, defaultExpanded, isContainer, primitiveText } from '../models/tree-model.js';

const PATH_IDENT = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

/* Canonical absolute path (`$.a[0].b`) of a node inside a built tree. */
function nodeJsonPath(tree, node) {
  const chain = [];
  let current = node;
  while (current && current.parentId >= 0) {
    chain.push(current);
    current = tree.nodes[current.parentId] || null;
  }
  let path = '$';
  for (let i = chain.length - 1; i >= 0; i -= 1) {
    const item = chain[i];
    if (item.inArray) path += '[' + item.key + ']';
    else if (PATH_IDENT.test(String(item.key))) path += '.' + item.key;
    else path += '[' + JSON.stringify(String(item.key)) + ']';
  }
  return path;
}

export function createCompactJsonTree({ h, C, React }) {
  const { useEffect, useMemo, useState } = React;

  function chevron() {
    return h(
      'svg',
      { width: 12, height: 12, viewBox: '0 0 12 12', fill: 'none', 'aria-hidden': true },
      h('path', {
        d: 'M4.5 2.5 8 6l-3.5 3.5',
        stroke: 'currentColor',
        strokeWidth: 1.4,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      }),
    );
  }

  function initialOpenIds(tree, depth) {
    if (depth == null) return defaultExpanded(tree);
    const next = new Set([tree.rootId]);
    for (let i = 0; i < tree.nodes.length; i++) {
      const node = tree.nodes[i];
      if (node.depth <= depth && isContainer(node)) next.add(node.id);
    }
    return next;
  }

  return function CompactJsonTree({
    value,
    ariaLabel,
    className,
    fallbackClassName,
    fallbackText,
    nodeLimit = 2000,
    defaultOpenDepth,
    treeAttributes,
    fallbackAttributes,
    locatePath,
    onLocate,
    locateLabel,
  }) {
    const tree = useMemo(() => buildTree(value), [value]);
    const [openIds, setOpenIds] = useState(() => initialOpenIds(tree, defaultOpenDepth));
    useEffect(() => {
      setOpenIds(initialOpenIds(tree, defaultOpenDepth));
    }, [tree, defaultOpenDepth]);
    const rows = useMemo(() => computeRows(tree, null, openIds), [tree, openIds]);
    const plainJson = useMemo(() => {
      try {
        const text = JSON.stringify(value);
        return typeof text === 'string' ? text : '';
      } catch (error) {
        return '';
      }
    }, [value]);
    if (tree.nodes.length > nodeLimit) {
      const text = typeof fallbackText === 'string' ? fallbackText : JSON.stringify(value, null, 2);
      return h(
        'pre',
        Object.assign({}, fallbackAttributes || {}, {
          className: fallbackClassName,
          'data-json': plainJson,
        }),
        text,
      );
    }
    const toggle = (id) => {
      setOpenIds((previous) => {
        const next = new Set(previous);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });
    };
    const rendered = rows.map((row) => {
      if (row.isClose) {
        const closeOf = row.closeOf;
        const bracket = (closeOf.kind === 'array' ? ']' : '}') + (row.comma ? ',' : '');
        return h(
          'div',
          {
            key: row.id,
            className: C + '-row',
            'data-depth': row.depth,
            'data-branch': 'false',
            'data-close': 'true',
            'aria-hidden': 'true',
            role: 'presentation',
            style: { paddingLeft: 10 + row.depth * 14 + 18 + 'px' },
          },
          row.depth > 0
            ? h('span', { className: C + '-guides', style: { left: '10px', width: row.depth * 14 + 'px' } })
            : null,
          h('span', { className: C + '-punct ' + C + '-brace' }, bracket),
        );
      }
      const node = row;
      const branch = isContainer(node);
      const expandable = branch && node.childCount > 0;
      const open = expandable && openIds.has(node.id);
      const parent = node.parentId >= 0 ? tree.nodes[node.parentId] : null;
      const comma = !!parent && parent.childIds[parent.childIds.length - 1] !== node.id;
      const labelNode =
        node.parentId < 0
          ? null
          : node.inArray
            ? [
                h('span', { key: 'k', className: C + '-index' }, String(node.key)),
                h('span', { key: 'c', className: C + '-colon' }, ':'),
              ]
            : [
                h('span', { key: 'k', className: C + '-key' }, JSON.stringify(node.key)),
                h('span', { key: 'c', className: C + '-colon' }, ':'),
              ];
      const commaSpan = comma ? h('span', { key: 'm', className: C + '-punct' }, ',') : null;
      let body;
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
      let locateButton = null;
      if (typeof locatePath === 'function' && typeof onLocate === 'function') {
        const absolutePath = locatePath(nodeJsonPath(tree, node), node, tree);
        if (absolutePath) {
          locateButton = h(
            'button',
            {
              type: 'button',
              className: C + '-rowact ' + C + '-locatebtn',
              title: locateLabel || '',
              'aria-label': locateLabel || '',
              'data-locate-path': absolutePath,
              onClick: (event) => {
                event.stopPropagation();
                onLocate(absolutePath);
              },
              onKeyDown: (event) => {
                if (event.key === 'Enter' || event.key === ' ') event.stopPropagation();
              },
            },
            h('span', { 'aria-hidden': true }, '↗'),
          );
        }
      }
      return h(
        'div',
        {
          key: node.id,
          className: C + '-row',
          'data-depth': node.depth,
          'data-branch': expandable ? 'true' : 'false',
          'data-open': expandable && open ? 'true' : 'false',
          role: 'treeitem',
          'aria-level': node.depth + 1,
          'aria-expanded': expandable ? (open ? 'true' : 'false') : undefined,
          tabIndex: expandable ? 0 : -1,
          style: { paddingLeft: 10 + node.depth * 14 + 'px' },
          onClick: expandable ? () => toggle(node.id) : undefined,
          onKeyDown: expandable
            ? (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  toggle(node.id);
                }
              }
            : undefined,
        },
        node.depth > 0
          ? h('span', { className: C + '-guides', style: { left: '10px', width: node.depth * 14 + 'px' } })
          : null,
        h('span', { className: C + '-chev', 'aria-hidden': true }, expandable ? chevron() : null),
        labelNode,
        h('span', { className: C + '-value' }, body),
        locateButton,
        h('span', { className: C + '-fill' }),
      );
    });
    return h(
      'div',
      Object.assign({}, treeAttributes || {}, {
        className,
        'data-json': plainJson,
        role: 'tree',
        'aria-label': ariaLabel,
      }),
      rendered,
    );
  };
}
