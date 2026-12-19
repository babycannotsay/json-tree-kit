/* shortcuts — built-in tree keyboard navigation, shipped as a bundled local plugin. */
export default {
    id: 'shortcuts',
    title: { zh: '快捷键导航', en: 'Keyboard navigation' },
    description: { zh: '用方向键、Home/End、Enter 和空格在树中移动、展开或折叠节点', en: 'Use arrow keys, Home/End, Enter and Space to move, expand or collapse nodes in the tree' },
    activate(core) {
      const isTextInput = (event) => {
        const target = event && event.target;
        const tag = target && typeof target.tagName === 'string' ? target.tagName.toUpperCase() : '';
        if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || (target && target.isContentEditable)) return true;
        return !!(target && typeof target.closest === 'function' && target.closest('button'));
      };
      const visibleIds = (coreApi) => {
        const ids = typeof coreApi.getVisibleNodeIds === 'function' ? coreApi.getVisibleNodeIds() : [];
        return Array.isArray(ids) ? ids : [];
      };
      const isContainer = (node) => !!node && (node.kind === 'object' || node.kind === 'array');
      const currentOf = (coreApi) => {
        const node = coreApi.getSelectedNode ? coreApi.getSelectedNode() : null;
        const tree = coreApi.getTree ? coreApi.getTree() : null;
        if (!node || !tree || !tree.nodes) return null;
        return tree.nodes[node.id] || null;
      };
      const move = (direction) => (coreApi, event) => {
        if (isTextInput(event)) return false;
        if (!coreApi.getTree || !coreApi.getTree()) return false;
        const ids = visibleIds(coreApi);
        if (ids.length === 0) return false;
        const current = currentOf(coreApi);
        const index = current ? ids.indexOf(current.id) : -1;
        let next;
        if (direction === 'first') next = 0;
        else if (direction === 'last') next = ids.length - 1;
        else if (direction === 'down') next = index < 0 ? 0 : Math.min(ids.length - 1, index + 1);
        else next = index < 0 ? ids.length - 1 : Math.max(0, index - 1);
        return coreApi.selectNode(ids[next], true) !== false;
      };
      const expandOrEnter = (coreApi, event) => {
        if (isTextInput(event)) return false;
        const current = currentOf(coreApi);
        if (!isContainer(current) || current.childCount === 0) return false;
        if (!coreApi.isNodeOpen(current.id)) {
          coreApi.toggleNode(current.id);
          return true;
        }
        const child = current.childIds && current.childIds[0];
        if (child == null) return false;
        return coreApi.selectNode(child, true) !== false;
      };
      const collapseOrParent = (coreApi, event) => {
        if (isTextInput(event)) return false;
        const current = currentOf(coreApi);
        if (!current) return false;
        if (isContainer(current) && current.childCount > 0 && coreApi.isNodeOpen(current.id)) {
          coreApi.toggleNode(current.id);
          return true;
        }
        if (current.parentId >= 0) return coreApi.selectNode(current.parentId, true) !== false;
        return false;
      };
      const toggleCurrent = (coreApi, event) => {
        if (isTextInput(event)) return false;
        const current = currentOf(coreApi);
        if (!isContainer(current) || current.childCount === 0) return false;
        coreApi.toggleNode(current.id);
        return true;
      };
      const bindings = [
        ['tree-nav-down', 'ArrowDown', move('down')],
        ['tree-nav-up', 'ArrowUp', move('up')],
        ['tree-nav-first', 'Home', move('first')],
        ['tree-nav-last', 'End', move('last')],
        ['tree-nav-expand', 'ArrowRight', expandOrEnter],
        ['tree-nav-collapse', 'ArrowLeft', collapseOrParent],
        ['tree-nav-toggle-enter', 'Enter', toggleCurrent],
        ['tree-nav-toggle-space', ' ', toggleCurrent],
      ];
      const stops = bindings.map(([id, key, handler]) => core.keybindings.add({ id, key, handler }));
      return () => {
        for (const stop of stops) {
          try { stop(); } catch (error) { /* ignore */ }
        }
      };
    },
};
