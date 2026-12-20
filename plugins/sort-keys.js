/* sort-keys — bundled plugin: sorts object keys alphabetically in the displayed tree. */
export default {
  id: 'sort-keys',
  title: { zh: '键名排序', en: 'Sort keys' },
  description: {
    zh: '按字母顺序对对象的键排序，可切换升序、降序和原始顺序',
    en: 'Sort object keys alphabetically, cycling ascending, descending and original order',
  },
  activate(core) {
    const h = core.h;
    const C = core.prefix;
    const React = core.React;
    const state = { mode: 0 };

    function compareKeys(a, b) {
      return a.localeCompare(b, undefined, { sensitivity: 'base', numeric: true });
    }

    function sortTree(tree) {
      if (!tree || !Array.isArray(tree.nodes)) return tree;
      const nodes = tree.nodes.slice();
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        if (!node || node.kind === 'array' || !Array.isArray(node.childIds) || node.childIds.length < 2) continue;
        const sorted = node.childIds.slice().sort((a, b) => {
          const ka = String(nodes[a] ? nodes[a].key : '');
          const kb = String(nodes[b] ? nodes[b].key : '');
          const order = compareKeys(ka, kb);
          return state.mode === 2 ? -order : order;
        });
        nodes[i] = Object.assign({}, node, { childIds: sorted });
      }
      return Object.assign({}, tree, { nodes });
    }

    function sortGlyph() {
      return h(
        'svg',
        { width: 12, height: 12, viewBox: '0 0 12 12', fill: 'none', 'aria-hidden': true },
        h('path', {
          d: 'M3 2v8M3 2 1.6 3.4M3 2l1.4 1.4M7 3h3M7 6h2M7 9h1',
          stroke: 'currentColor',
          strokeWidth: 1.2,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
      );
    }

    const labels = () => [core.translate('sortOff'), core.translate('sortAsc'), core.translate('sortDesc')];

    function SortKeysButton() {
      const [mode, setMode] = React.useState(state.mode);
      const title = (mode === 0 ? core.translate('sortKeys') : labels()[mode]) + ' · ' + labels()[mode];
      return h(
        'button',
        {
          type: 'button',
          className: C + '-btn',
          title,
          'aria-label': title,
          'aria-pressed': mode !== 0 ? 'true' : 'false',
          'data-active': mode !== 0 ? 'true' : 'false',
          onClick: () => {
            const next = (mode + 1) % 3;
            state.mode = next;
            setMode(next);
            core.refreshTree();
          },
        },
        sortGlyph(),
        h('span', { className: C + '-btn-label' }, mode === 0 ? core.translate('sortKeys') : labels()[mode]),
      );
    }

    const transform = (tree) => (state.mode === 0 ? tree : sortTree(tree));
    const stopTransform = core.treeTransforms.add(transform);
    const stopToolbar = core.toolbar.add({
      id: 'sort-keys',
      group: 'tree',
      order: 20,
      collapsible: true,
      render: () => h(SortKeysButton),
    });
    return () => {
      try {
        stopTransform();
      } catch (error) {
        /* ignore */
      }
      try {
        stopToolbar();
      } catch (error) {
        /* ignore */
      }
    };
  },
};
