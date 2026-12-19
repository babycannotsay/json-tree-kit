/* search — built-in JSON viewer feature, shipped as a bundled local plugin. */

export default {
    id: 'search',
    title: { zh: '搜索筛选', en: 'Search & filter' },
    description: { zh: '按关键词搜索键、值或路径，并在树中高亮、定位匹配结果', en: 'Search keys, values or paths and highlight or jump to matches in the tree' },
    activate(core) {
      const h = core.h;
      const C = core.prefix;
      const { useState, useEffect, useRef } = core.React;

    function isContainer(node) {
      return node.kind === 'object' || node.kind === 'array';
    }

    function nodePath(tree, node) {
      const chain = [];
      let current = node;
      while (current && current.parentId >= 0) {
        chain.push(current);
        current = tree.nodes[current.parentId];
      }
      chain.reverse();
      let out = '';
      for (let i = 0; i < chain.length; i++) {
        const item = chain[i];
        if (item.inArray) {
          out += '[' + item.key + ']';
        } else {
          const key = String(item.key);
          if (/^[A-Za-z_$][\w$]*$/.test(key)) out += (out ? '.' : '') + key;
          else out += '[' + JSON.stringify(key) + ']';
        }
      }
      return out || '$';
    }

    function primitiveText(node) {
      if (node.kind === 'string') return JSON.stringify(node.value);
      if (node.kind === 'null') return 'null';
      return String(node.value);
    }

    /* ----------------------------------------------------------------- glyphs */

    function usePluginStore(controller) {
      const [, force] = useState(0);
      useEffect(() => {
        let active = true;
        const unsubscribe = controller.subscribe(() => {
          if (active) force((value) => value + 1);
        });
        return () => {
          active = false;
          if (typeof unsubscribe === 'function') unsubscribe();
        };
      }, [controller]);
      return controller.getState();
    }

    function pluginSearchRun(tree, options) {
      const needle = options.query.trim();
      if (!tree || !needle) return { needle, matches: null, error: false, matchIds: [], resultRows: [] };
      let re = null;
      if (options.useRegex) {
        try {
          re = new RegExp(needle, options.caseSensitive ? '' : 'i');
        } catch (error) {
          return { needle, matches: new Set(), error: true, matchIds: [], resultRows: [] };
        }
      }
      const lowerNeedle = options.caseSensitive ? needle : needle.toLowerCase();
      const test = (value) => {
        if (re) {
          re.lastIndex = 0;
          return re.test(value);
        }
        return (options.caseSensitive ? value : value.toLowerCase()).indexOf(lowerNeedle) >= 0;
      };
      const found = new Set();
      for (let i = 0; i < tree.nodes.length; i++) {
        const node = tree.nodes[i];
        if (node.parentId < 0) continue;
        const keyText = String(node.key);
        const valueText = isContainer(node) ? null : String(node.value);
        let hit = false;
        if (options.scope === 'keys') hit = test(keyText);
        else if (options.scope === 'values') hit = valueText !== null ? test(valueText) : false;
        else if (options.scope === 'path') hit = test(nodePath(tree, node));
        else hit = test(keyText) || (valueText !== null && test(valueText));
        if (hit) found.add(node.id);
      }
      const matchIds = [];
      const resultRows = [];
      for (let i = 0; i < tree.nodes.length; i++) {
        const node = tree.nodes[i];
        if (!found.has(node.id)) continue;
        matchIds.push(node.id);
        if (resultRows.length < 200) {
          resultRows.push({
            id: node.id,
            path: nodePath(tree, node),
            value: isContainer(node) ? (node.preview || (node.kind === 'array' ? '[]' : '{}')) : primitiveText(node),
          });
        }
      }
      return { needle, matches: found, error: false, matchIds, resultRows };
    }

    function createPluginSearch(core) {
      const listeners = new Set();
      let envTree = core.getTree();
      let envKey = core.getStorageKey();
      const initial = envKey ? core.getSavedState() : null;
      const state = {
        query: initial && typeof initial.query === 'string' ? initial.query : '',
        scope: initial && (initial.scope === 'keys' || initial.scope === 'values' || initial.scope === 'path') ? initial.scope : 'all',
        caseSensitive: !!(initial && initial.caseSensitive),
        useRegex: !!(initial && initial.useRegex),
        activeIndex: initial && typeof initial.activeMatch === 'number' && initial.activeMatch >= 0 ? initial.activeMatch : 0,
        needle: '',
        matches: null,
        error: false,
        matchIds: [],
        resultRows: [],
        activeId: null,
      };
      let focused = null;
      let destroyed = false;
      let controller = null;
      let filterDisposer = null;
      const activeIdOf = (matchIds, index) => (
        matchIds.length ? matchIds[Math.min(Math.max(index, 0), matchIds.length - 1)] : null
      );
      const emit = () => {
        if (destroyed) return;
        for (const listener of Array.from(listeners)) {
          try { listener(); } catch (error) { /* ignore subscriber errors */ }
        }
      };
      const pushFilter = () => {
        if (destroyed) return;
        if (filterDisposer) {
          filterDisposer();
          filterDisposer = null;
        }
        if (state.matches == null) {
          return;
        }
        filterDisposer = core.filters.add({
          matches: state.matches,
          activeId: state.activeId,
          emptyText: state.error ? core.translate('regexInvalid') : '',
          needle: state.needle,
          caseSensitive: state.caseSensitive,
          useRegex: state.useRegex,
          onReveal: (id) => {
            if (controller) controller.setActiveId(id);
          },
        });
      };
      const recompute = (persist) => {
        const result = pluginSearchRun(envTree, state);
        state.needle = result.needle;
        state.matches = result.matches;
        state.error = result.error;
        state.matchIds = result.matchIds;
        state.resultRows = result.resultRows;
        state.activeId = result.matches ? activeIdOf(result.matchIds, state.activeIndex) : null;
        if (envTree) pushFilter();
        if (persist) {
          core.patchState({
            query: state.query,
            scope: state.scope,
            caseSensitive: state.caseSensitive,
            useRegex: state.useRegex,
            activeMatch: state.activeIndex,
          });
        }
        emit();
      };
      const loadSaved = () => {
        const saved = core.getSavedState();
        state.query = saved && typeof saved.query === 'string' ? saved.query : '';
        state.scope = saved && (saved.scope === 'keys' || saved.scope === 'values' || saved.scope === 'path') ? saved.scope : 'all';
        state.caseSensitive = !!(saved && saved.caseSensitive);
        state.useRegex = !!(saved && saved.useRegex);
        state.activeIndex = saved && typeof saved.activeMatch === 'number' && saved.activeMatch >= 0 ? saved.activeMatch : 0;
        recompute(false);
      };
      if (envTree) recompute(false);

      controller = {
        getState: () => state,
        subscribe: (listener) => {
          listeners.add(listener);
          return () => listeners.delete(listener);
        },
        setEnvironment: (nextTree, nextKey) => {
          if (destroyed) return;
          if (nextTree === envTree && nextKey === envKey) return;
          envTree = nextTree;
          envKey = nextKey;
          loadSaved();
        },
        /* Typing only updates the input's state; the expensive filter/recompute
           is deferred by the toolbar's debounce and applied via update(). */
        setQueryInput: (query) => {
          if (destroyed) return;
          if (state.query === query) return;
          state.query = query;
          emit();
        },
        update: (patch) => {
          if (destroyed || !patch) return;
          const previousNeedle = state.query.trim();
          if (typeof patch.query === 'string') state.query = patch.query;
          if (patch.scope === 'all' || patch.scope === 'keys' || patch.scope === 'values' || patch.scope === 'path') state.scope = patch.scope;
          if (typeof patch.caseSensitive === 'boolean') state.caseSensitive = patch.caseSensitive;
          if (typeof patch.useRegex === 'boolean') state.useRegex = patch.useRegex;
          const nextNeedle = state.query.trim();
          if (nextNeedle !== previousNeedle) {
            state.activeIndex = 0;
            core.filters.resetOpen();
          }
          recompute(true);
        },
        step: (delta) => {
          if (destroyed || state.matchIds.length === 0) return;
          const total = state.matchIds.length;
          state.activeIndex = (state.activeIndex + delta + total) % total;
          recompute(true);
        },
        setActiveId: (id) => {
          if (destroyed) return;
          const index = state.matchIds.indexOf(id);
          if (index < 0 || index === state.activeIndex) return;
          state.activeIndex = index;
          recompute(true);
        },
        focus: () => { if (typeof focused === 'function') focused(); },
        setFocus: (handler) => { focused = typeof handler === 'function' ? handler : null; },
        destroy: () => {
          destroyed = true;
          focused = null;
          listeners.clear();
          if (envTree) {
            if (filterDisposer) {
              try { filterDisposer(); } catch (error) { /* host may already be unmounted */ }
              filterDisposer = null;
            }
          }
        },
      };
      return controller;
    }

    function SearchToolbar({ core, controller }) {
      const state = usePluginStore(controller);
      const inputRef = useRef(null);
      const envTree = core.getTree();
      const envKey = core.getStorageKey();
      const timerRef = useRef(null);
      const flushPending = () => {
        if (timerRef.current) {
          clearTimeout(timerRef.current);
          timerRef.current = null;
        }
      };
      useEffect(() => flushPending, []);
      useEffect(() => {
        controller.setEnvironment(envTree, envKey);
      }, [controller, envTree, envKey]);
      useEffect(() => {
        controller.setFocus(() => {
          const el = inputRef.current;
          if (el && typeof el.focus === 'function') el.focus();
        });
        return () => controller.setFocus(null);
      }, [controller]);
      const change = (value, immediate) => {
        controller.setQueryInput(value);
        flushPending();
        if (immediate) {
          controller.update({ query: value });
          core.scrollToTop();
          return;
        }
        timerRef.current = setTimeout(() => {
          timerRef.current = null;
          controller.update({ query: value });
          core.scrollToTop();
        }, 140);
      };
      return h('div', { className: C + '-search' },
        h('input', {
          ref: inputRef,
          'data-json-tree-search': 'true',
          value: state.query,
          spellCheck: false,
          placeholder: core.translate('filter'),
          'aria-label': core.translate('filter'),
          onChange: (event) => change(event.target.value),
          onKeyDown: (event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              flushPending();
              controller.update({ query: state.query });
              controller.step(event.shiftKey ? -1 : 1);
            } else if (event.key === 'Escape') {
              event.preventDefault();
              change('', true);
            }
          },
        }),
        h('button', {
          type: 'button',
          className: C + '-toggle',
          title: core.translate('matchCase'),
          'aria-label': core.translate('matchCase'),
          'aria-pressed': state.caseSensitive ? 'true' : 'false',
          'data-active': state.caseSensitive ? 'true' : 'false',
          onClick: () => { flushPending(); controller.update({ caseSensitive: !state.caseSensitive }); },
        }, 'Aa'),
        h('button', {
          type: 'button',
          className: C + '-toggle',
          title: core.translate('useRegex'),
          'aria-label': core.translate('useRegex'),
          'aria-pressed': state.useRegex ? 'true' : 'false',
          'data-active': state.useRegex ? 'true' : 'false',
          onClick: () => { flushPending(); controller.update({ useRegex: !state.useRegex }); },
        }, '.*'),
        h('select', {
          className: C + '-scope',
          value: state.scope,
          title: core.translate('scope'),
          'aria-label': core.translate('scope'),
          onChange: (event) => { flushPending(); controller.update({ scope: event.target.value }); },
        },
          h('option', { value: 'all' }, core.translate('scopeAll')),
          h('option', { value: 'keys' }, core.translate('scopeKeys')),
          h('option', { value: 'values' }, core.translate('scopeValues')),
          h('option', { value: 'path' }, core.translate('scopePath')),
        ),
        state.matchIds.length > 0
          ? h('span', { className: C + '-count' }, (Math.min(state.activeIndex, state.matchIds.length - 1) + 1) + '/' + state.matchIds.length)
          : null,
        state.query
          ? h('button', {
            type: 'button',
            className: C + '-clear',
            'aria-label': 'clear',
            onClick: () => change('', true),
          }, '×')
          : null);
    }

    function SearchResultsPanel({ core, controller }) {
      const state = usePluginStore(controller);
      if (!state.needle) return null;
      if (!state.error && state.resultRows.length === 0) return null;
      return h('div', { className: C + '-results' },
        state.error
          ? h('div', { className: C + '-empty' }, core.translate('regexInvalid'))
          : [
            h('div', { key: 'head', className: C + '-results-head' },
              (state.matches ? state.matches.size : state.resultRows.length) + ' ' + core.translate('results')),
            state.resultRows.map((item) => h('button', {
              key: item.id,
              type: 'button',
              className: C + '-result',
              'data-active': item.id === state.activeId ? 'true' : 'false',
              onClick: () => {
                controller.setActiveId(item.id);
                core.selectPath(item.path);
              },
            },
              h('span', { className: C + '-result-path' }, item.path),
              h('span', { className: C + '-result-val' }, item.value))),
          ]);
    }

      function featureCss(prefix) {
        return `
.${C}-search{display:flex;align-items:center;gap:4px;flex:1 1 140px;min-width:120px;max-width:260px;height:24px;padding:0 6px 0 8px;border:1px solid var(--jt-border-l1);border-radius:6px;background:var(--jt-bg-base)}
.${C}-search:focus-within{border-color:var(--jt-brand-primary)}
.${C}-search input{flex:1 1 auto;min-width:0;border:0;outline:0;background:transparent;color:inherit;font:inherit;font-size:12px}
.${C}-search input::placeholder{color:var(--jt-state-idle-primary)}
.${C}-scope{appearance:none;-webkit-appearance:none;-moz-appearance:none;flex:none;height:20px;max-width:72px;margin-left:2px;padding:0 14px 0 6px;border:0;border-radius:4px;background-color:transparent;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 10 10'%3E%3Cpath d='M2.2 3.8 5 6.6l2.8-2.8' fill='none' stroke='%238a919e' stroke-width='1.3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 3px center;background-size:10px 10px;color:var(--jt-label-secondary);font:inherit;font-size:11px;line-height:20px;outline:none;cursor:pointer}
.${C}-scope:hover{background-color:var(--jt-bg-layer-2);color:var(--jt-label-primary)}
.${C}-scope:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:-2px}
.${C}-scope option{background:var(--jt-bg-base);color:var(--jt-label-primary)}
.${C}-toggle{flex:none;height:20px;min-width:22px;padding:0 4px;border:1px solid transparent;border-radius:4px;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:10px;line-height:1;cursor:pointer}
.${C}-toggle:hover{color:var(--jt-label-primary);background:var(--jt-bg-layer-2)}
.${C}-toggle[data-active="true"]{color:var(--jt-label-primary);background:var(--jt-interactive-bg-active);border-color:var(--jt-border-l1)}
.${C}-clear{flex:none;border:0;background:transparent;color:var(--jt-label-secondary);cursor:pointer;padding:0 2px;font-size:14px;line-height:1;border-radius:4px}
.${C}-clear:hover{color:var(--jt-label-primary)}
.${C}-results{flex:none;max-height:180px;overflow:auto;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1);padding:4px 6px}
.${C}-results-head{position:sticky;top:-4px;display:flex;align-items:center;gap:6px;padding:3px 6px;margin:0 -2px 2px;background:var(--jt-bg-layer-1);color:var(--jt-label-secondary);font-size:10.5px}
.${C}-result{display:flex;align-items:baseline;gap:8px;width:100%;border:0;background:transparent;color:inherit;font:inherit;font-size:11px;padding:2px 6px;border-radius:4px;cursor:pointer;text-align:left}
.${C}-result:hover{background:var(--jt-bg-layer-2)}
.${C}-result[data-active="true"]{background:var(--jt-interactive-bg-active)}
.${C}-result-path{flex:none;max-width:55%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--jt-brand-primary)}
.${C}-result-val{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--jt-label-secondary)}
.${C}-count{flex:none;padding:0 4px;color:var(--jt-label-secondary);font-size:11px;font-variant-numeric:tabular-nums}
`;
      }

      core.styles.add(featureCss(C));

      const controller = createPluginSearch(core);
      const stopSearchFocus = core.keybindings.add({
        id: 'search-focus',
        key: 'f',
        ctrl: true,
        handler: (coreApi, event) => {
          const root = event && event.currentTarget;
          if (!root || typeof root.querySelector !== 'function') return false;
          const input = root.querySelector('[data-json-tree-search="true"]');
          if (!input || typeof input.focus !== 'function') return false;
          input.focus();
          if (typeof input.select === 'function') input.select();
          return true;
        },
      });
      const stopToolbar = core.toolbar.add({
        id: 'search-box',
        render: () => h(SearchToolbar, { core, controller }),
      });
      const stopPanel = core.panels.add({
        id: 'search-results',
        render: () => h(SearchResultsPanel, { core, controller }),
      });
      return () => {
        try { stopSearchFocus(); } catch (error) { /* ignore */ }
        try { stopToolbar(); } catch (error) { /* ignore */ }
        try { stopPanel(); } catch (error) { /* ignore */ }
        controller.destroy();
      };
    },
};
