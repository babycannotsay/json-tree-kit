/* Table cell formatting, toolbar glyphs, header cells and JSON highlighting. */
export function createTableHelpers({ h, C, isContainer, isObjectArray }) {
  /* isObjectArray walks every child of an array node. The row action asks
       for it on every visible row and the toolbar availability check asks on
       every render, so memoize per tree+node; a new tree (file change, tree
       transform) gets a fresh cache automatically. */
  const objectArrayCache = new WeakMap();
  function cachedIsObjectArray(tree, node) {
    if (!tree || !node || node.kind !== 'array') return false;
    let byNode = objectArrayCache.get(tree);
    if (!byNode) {
      byNode = new WeakMap();
      objectArrayCache.set(tree, byNode);
    }
    if (byNode.has(node)) return byNode.get(node);
    const value = isObjectArray(tree, node);
    byNode.set(node, value);
    return value;
  }

  function primitiveText(node) {
    if (node.kind === 'string') return JSON.stringify(node.value);
    if (node.kind === 'null') return 'null';
    return String(node.value);
  }

  /* ----------------------------------------------------------------- glyphs */

  function tableCellText(node) {
    if (!node) return '';
    if (isContainer(node)) {
      try {
        const compact = JSON.stringify(node.value);
        return compact == null ? String(node.value) : compact;
      } catch (error) {
        return '';
      }
    }
    return primitiveText(node);
  }

  function tableCellTitle(node) {
    if (!node) return '';
    if (isContainer(node)) {
      try {
        const pretty = JSON.stringify(node.value, null, 2);
        return pretty == null ? String(node.value) : pretty;
      } catch (error) {
        return '';
      }
    }
    return node.kind === 'string' ? node.value : primitiveText(node);
  }

  function shortPrimitive(value) {
    if (value === null) return 'null';
    if (Array.isArray(value)) return '[… ' + value.length + ']';
    if (typeof value === 'object') return '{… ' + Object.keys(value).length + '}';
    if (typeof value === 'string') {
      return JSON.stringify(value.length > 16 ? value.slice(0, 16) + '…' : value);
    }
    return String(value);
  }

  function containerPreview(value, kind) {
    const parts = [];
    if (kind === 'array') {
      for (let i = 0; i < value.length && parts.length < 4; i++) parts.push(shortPrimitive(value[i]));
      if (value.length > 4) parts.push('…');
    } else {
      const keys = Object.keys(value);
      for (let i = 0; i < keys.length && parts.length < 3; i++) {
        parts.push(keys[i] + ': ' + shortPrimitive(value[keys[i]]));
      }
      if (keys.length > 3) parts.push('…');
    }
    return parts.join(', ');
  }

  function tableGlyph() {
    return h(
      'svg',
      { width: 12, height: 12, viewBox: '0 0 12 12', fill: 'none', 'aria-hidden': true },
      h('rect', { x: 1.5, y: 2, width: 9, height: 8, rx: 1, stroke: 'currentColor', strokeWidth: 1.2 }),
      h('path', { d: 'M1.5 4.7h9M4.6 4.7v5.3', stroke: 'currentColor', strokeWidth: 1.2 }),
    );
  }

  function tablePinGlyph() {
    return h(
      'svg',
      { width: 10, height: 10, viewBox: '0 0 10 10', fill: 'none', 'aria-hidden': true },
      h('path', {
        d: 'M3 1.5h4M4 1.5v3L2.8 6.5h4.4L6 4.5v-3M5 6.5v2',
        stroke: 'currentColor',
        strokeWidth: 1.1,
        strokeLinecap: 'round',
      }),
    );
  }

  function tableFilterGlyph() {
    return h(
      'svg',
      { width: 11, height: 11, viewBox: '0 0 12 12', fill: 'none', 'aria-hidden': true },
      h('path', {
        d: 'M1.5 2h9L7 6.1v3.1L5 10V6.1L1.5 2z',
        stroke: 'currentColor',
        strokeWidth: 1.15,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      }),
    );
  }

  function tableCopyGlyph() {
    return h(
      'svg',
      { width: 10, height: 10, viewBox: '0 0 10 10', fill: 'none', 'aria-hidden': true },
      h('rect', { x: 3, y: 3, width: 5.5, height: 5.5, rx: 0.8, stroke: 'currentColor', strokeWidth: 1 }),
      h('path', { d: 'M2 6.8H1.5V1.5h5.3V2', stroke: 'currentColor', strokeWidth: 1 }),
    );
  }

  function tableHeadButton(column, sort, pinned, state, t, handlers) {
    const id = column.id;
    const active = sort.key === id;
    const arrow = active ? (sort.dir === 1 ? '↑' : '↓') : '↕';
    const sortTitle = active
      ? t('tableSortColumn') + ': ' + column.label + ' — ' + (sort.dir === 1 ? t('sortAsc') : t('sortDesc'))
      : t('tableSortColumn') + ': ' + column.label;
    const filterValue = state.filterValue || '';
    const filterActive = !!state.filterActive;
    const filterOpen = !!state.filterOpen;
    const classes = [C + '-th'];
    if (pinned) classes.push(C + '-th-pin');
    if (state.pinEdge) classes.push(C + '-pin-edge');
    if (state.dragging) classes.push(C + '-th-dragging');
    if (state.drop) classes.push(C + '-th-drop-' + state.drop);
    if (state.resizing) classes.push(C + '-th-resizing');
    return h(
      'th',
      {
        key: id,
        ref: (el) => handlers.setRef(id, el),
        className: classes.join(' '),
        scope: 'col',
        'data-col-id': id,
        'aria-sort': active ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none',
        style:
          state.offset == null && state.width == null
            ? undefined
            : Object.assign(
                {},
                state.offset == null ? null : { left: state.offset + 'px' },
                state.width == null
                  ? null
                  : { width: state.width + 'px', minWidth: state.width + 'px', maxWidth: state.width + 'px' },
              ),
      },
      h(
        'div',
        { className: C + '-th-inner' },
        column.hasChildren
          ? h(
              'button',
              {
                type: 'button',
                className: C + '-th-expand-btn',
                'data-col-expand': id,
                'aria-expanded': state.expanded ? 'true' : 'false',
                'aria-label':
                  (state.expanded ? t('tableCollapseColumn') : t('tableExpandColumn')) + ': ' + column.label,
                title: (state.expanded ? t('tableCollapseColumn') : t('tableExpandColumn')) + ': ' + column.label,
                onClick: (event) => {
                  if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
                  handlers.toggleExpand(id);
                },
              },
              state.expanded ? '▾' : '▸',
            )
          : null,
        h(
          'button',
          {
            type: 'button',
            className: C + '-th-btn',
            title: column.hasChildren
              ? (state.expanded ? t('tableCollapseColumn') : t('tableExpandColumn')) + ': ' + column.label
              : column.label,
            onClick: () => {
              if (column.hasChildren) handlers.toggleExpand(id);
              else handlers.toggleSort(id);
            },
          },
          h('span', { className: C + '-th-label' }, column.label),
        ),
        h(
          'div',
          {
            className: C + '-th-tools' + (filterActive ? ' ' + C + '-th-tools-active' : ''),
          },
          h(
            'button',
            {
              type: 'button',
              className: C + '-th-sort-btn',
              'data-col-sort': id,
              'aria-pressed': active ? 'true' : 'false',
              'aria-label': sortTitle,
              title: sortTitle,
              onClick: (event) => {
                if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
                handlers.toggleSort(id);
              },
            },
            arrow,
          ),
          h(
            'button',
            {
              type: 'button',
              className: C + '-th-copy-btn',
              'data-col-copy': id,
              title: state.copied ? t('copied') : t('tableCopyColumn') + ': ' + column.label,
              'aria-label': t('tableCopyColumn') + ': ' + column.label,
              onClick: (event) => {
                if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
                handlers.copyColumn(id);
              },
            },
            state.copied ? '✓' : tableCopyGlyph(),
          ),
          h(
            'button',
            {
              type: 'button',
              className: C + '-th-filter-btn',
              'data-col-filter-toggle': id,
              'data-active': filterActive ? 'true' : 'false',
              'aria-label': t('tableFilterColumn') + ': ' + column.label,
              'aria-haspopup': 'dialog',
              'aria-expanded': filterOpen ? 'true' : 'false',
              title: filterActive
                ? t('tableFilterColumn') + ': ' + column.label + ' — ' + filterValue.trim()
                : t('tableFilterColumn') + ': ' + column.label,
              onClick: (event) => {
                if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
                handlers.toggleFilter(id);
              },
            },
            tableFilterGlyph(),
          ),
          h(
            'button',
            {
              type: 'button',
              className: C + '-th-pin-btn',
              title: pinned ? t('tableUnpin') : t('tablePin'),
              'aria-label': pinned ? t('tableUnpin') : t('tablePin'),
              'aria-pressed': pinned ? 'true' : 'false',
              onClick: (event) => {
                if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
                handlers.togglePin(id);
              },
            },
            tablePinGlyph(),
          ),
          h(
            'button',
            {
              type: 'button',
              className: C + '-th-grip',
              title: t('tableMoveColumn'),
              'aria-label': t('tableMoveColumn') + ': ' + column.label,
              draggable: false,
              onPointerDown: (event) => handlers.dragStart(event, id),
              onKeyDown: (event) => handlers.moveKey(event, id),
            },
            '⋮⋮',
          ),
        ),
        h('span', {
          role: 'separator',
          className: C + '-th-resize',
          'data-col-resize': id,
          'aria-orientation': 'vertical',
          'aria-label': t('tableResizeColumn') + ': ' + column.label,
          title: t('tableResizeColumn'),
          tabIndex: 0,
          onPointerDown: (event) => handlers.resizeStart(event, id),
          onDoubleClick: (event) => {
            if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
            handlers.resizeReset(id);
          },
          onKeyDown: (event) => handlers.resizeKey(event, id),
        }),
      ),
      filterOpen
        ? h(
            'div',
            {
              className: C + '-filter-pop' + (state.filterEnd ? ' ' + C + '-filter-pop-end' : ''),
              role: 'dialog',
              'aria-label': t('tableFilterColumn') + ': ' + column.label,
              'data-col-filter-popover': id,
              onKeyDown: (event) => {
                if (!event || event.key !== 'Escape') return;
                if (typeof event.stopPropagation === 'function') event.stopPropagation();
                handlers.closeFilter();
              },
            },
            [
              h('input', {
                key: 'input',
                ref: handlers.filterInputRef,
                type: 'text',
                className: C + '-filter-pop-input',
                value: filterValue,
                placeholder: t('tableFilterColumn'),
                'aria-label': t('tableFilterColumn') + ': ' + column.label,
                title: t('tableFilterColumn') + ': ' + column.label,
                'data-col-filter': id,
                'data-col-filter-label': column.label,
                spellCheck: false,
                autoComplete: 'off',
                onChange: (event) => handlers.setFilter(id, event && event.target ? String(event.target.value) : ''),
                onKeyDown: (event) => {
                  if (!event || event.key !== 'Enter') return;
                  if (typeof event.preventDefault === 'function') event.preventDefault();
                  handlers.closeFilter();
                },
              }),
              filterValue
                ? h(
                    'button',
                    {
                      key: 'clear',
                      type: 'button',
                      className: C + '-filter-pop-clear',
                      'data-col-filter-clear': 'true',
                      title: t('tableClearFilter'),
                      'aria-label': t('tableClearFilter'),
                      onMouseDown: (event) => {
                        if (event && typeof event.preventDefault === 'function') event.preventDefault();
                      },
                      onClick: (event) => {
                        if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
                        handlers.clearFilter(id);
                      },
                    },
                    '×',
                  )
                : null,
            ],
          )
        : null,
    );
  }

  function highlightJson(pretty) {
    const out = [];
    const re =
      /("(?:\\.|[^"\\])*")(\s*:)?|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|\b(true|false)\b|\b(null)\b|([{}[\]],:])/g;
    let last = 0;
    let match;
    let index = 0;
    let bracketDepth = 0;
    while ((match = re.exec(pretty))) {
      if (match.index > last) out.push(pretty.slice(last, match.index));
      if (match[1] != null) {
        if (match[2]) {
          out.push(h('span', { key: index++, className: C + '-key' }, match[1]));
          out.push(h('span', { key: index++, className: C + '-punct' }, match[2]));
        } else {
          out.push(h('span', { key: index++, className: C + '-prim', 'data-kind': 'string' }, match[1]));
        }
      } else if (match[3] != null) {
        out.push(h('span', { key: index++, className: C + '-prim', 'data-kind': 'number' }, match[3]));
      } else if (match[4] != null) {
        out.push(h('span', { key: index++, className: C + '-prim', 'data-kind': 'boolean' }, match[4]));
      } else if (match[5] != null) {
        out.push(h('span', { key: index++, className: C + '-prim', 'data-kind': 'null' }, match[5]));
      } else {
        const token = match[6];
        let depth;
        if (token === '{' || token === '[') {
          depth = bracketDepth;
          bracketDepth += 1;
        } else if (token === '}' || token === ']') {
          bracketDepth = Math.max(0, bracketDepth - 1);
          depth = bracketDepth;
        }
        const props = { key: index++, className: C + '-punct' };
        if (depth !== undefined) props['data-bracket-depth'] = depth;
        out.push(h('span', props, token));
      }
      last = re.lastIndex;
    }
    if (last < pretty.length) out.push(pretty.slice(last));
    return out;
  }

  return {
    cachedIsObjectArray,
    primitiveText,
    tableCellText,
    tableCellTitle,
    shortPrimitive,
    containerPreview,
    tableGlyph,
    tablePinGlyph,
    tableFilterGlyph,
    tableHeadButton,
    highlightJson,
  };
}
