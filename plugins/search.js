/* search — built-in JSON viewer feature, shipped as a bundled local plugin. */

import { ResultPanel } from '../src/client/result-kit.js';

export default {
  id: 'search',
  title: { zh: '搜索筛选', en: 'Search & filter' },
  description: {
    zh: '按关键词搜索键、值或路径，并在树中高亮、定位匹配结果',
    en: 'Search keys, values or paths and highlight or jump to matches in the tree',
  },
  activate(core) {
    const h = core.h;
    const C = core.prefix;
    const { useState, useEffect, useRef } = core.React;

    function isContainer(node) {
      return node.kind === 'object' || node.kind === 'array';
    }

    function pathTokens(tree, node) {
      const chain = [];
      let current = node;
      while (current && current.parentId >= 0) {
        chain.push(current);
        current = tree.nodes[current.parentId];
      }
      chain.reverse();
      const tokens = [];
      for (let i = 0; i < chain.length; i++) {
        const item = chain[i];
        if (item.inArray) {
          tokens.push('[' + item.key + ']');
        } else {
          const key = String(item.key);
          if (/^[A-Za-z_$][\w$]*$/.test(key)) tokens.push((tokens.length ? '.' : '') + key);
          else tokens.push('[' + JSON.stringify(key) + ']');
        }
      }
      return tokens;
    }

    function nodePath(tree, node) {
      return pathTokens(tree, node).join('') || '$';
    }

    /* Long result paths keep their leaf end on screen: only the head is
       allowed to ellipsize, while the tail keeps the last few segments
       (at most RESULT_TAIL_CHARS characters / RESULT_TAIL_SEGMENTS segments).
       An array index near the leaf is pulled into the tail as well (up to
       RESULT_TAIL_MAX_CHARS), because sibling rows only differ by that index. */
    const RESULT_TAIL_CHARS = 32;
    const RESULT_TAIL_MAX_CHARS = 56;
    const RESULT_TAIL_SEGMENTS = 4;
    const ARRAY_INDEX_TOKEN = /^\[\d+\]$/;
    function splitResultPath(tokens, path) {
      if (tokens.length < 2) return { head: path, tail: '' };
      let count = 1;
      let size = tokens[tokens.length - 1].length;
      while (count < tokens.length - 1 && count < RESULT_TAIL_SEGMENTS) {
        const next = tokens[tokens.length - count - 1];
        if (size + next.length > RESULT_TAIL_CHARS) break;
        size += next.length;
        count += 1;
      }
      if (count < tokens.length - 1) {
        let extra = 0;
        const limit = Math.min(tokens.length - 1, RESULT_TAIL_SEGMENTS);
        for (let i = count + 1; i <= limit; i += 1) {
          const token = tokens[tokens.length - i];
          extra += token.length;
          if (size + extra > RESULT_TAIL_MAX_CHARS) break;
          if (ARRAY_INDEX_TOKEN.test(token)) {
            count = i;
            break;
          }
        }
      }
      const tail = tokens.slice(-count).join('');
      return { head: path.slice(0, path.length - tail.length), tail };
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

    /* Scanning a 400k-node tree takes ~25ms; running it in one task on every
       search freezes typing on large documents. The scan is incremental and
       testable: small trees still finish inside the first slice. */
    const SEARCH_SLICE_MS = 8;
    const SEARCH_TIME_CHECK_MASK = 1023;
    const now = () =>
      typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : Date.now();

    function createSearchScan(tree, options) {
      const needle = options.query.trim();
      if (!tree || !needle) {
        return { immediate: { needle, matches: null, error: false, matchIds: [], resultRows: [] } };
      }
      let re = null;
      if (options.useRegex) {
        try {
          re = new RegExp(needle, options.caseSensitive ? '' : 'i');
        } catch (error) {
          return { immediate: { needle, matches: new Set(), error: true, matchIds: [], resultRows: [] } };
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
      const nodes = tree.nodes;
      const found = new Set();
      const matchIds = [];
      const resultRows = [];
      let index = 0;
      let finished = false;
      const step = (budgetMs) => {
        const started = now();
        let checked = 0;
        while (index < nodes.length) {
          const node = nodes[index];
          index += 1;
          if (node.parentId >= 0) {
            const keyText = String(node.key);
            const valueText = isContainer(node) ? null : String(node.value);
            let hit;
            if (options.scope === 'keys') hit = test(keyText);
            else if (options.scope === 'values') hit = valueText !== null ? test(valueText) : false;
            else if (options.scope === 'path') hit = test(nodePath(tree, node));
            else hit = test(keyText) || (valueText !== null && test(valueText));
            if (hit) {
              found.add(node.id);
              matchIds.push(node.id);
              if (resultRows.length < 200) {
                const tokens = pathTokens(tree, node);
                const path = tokens.join('') || '$';
                const split = splitResultPath(tokens, path);
                resultRows.push({
                  id: node.id,
                  path,
                  head: split.head,
                  tail: split.tail,
                  value: isContainer(node)
                    ? node.preview || (node.kind === 'array' ? '[]' : '{}')
                    : primitiveText(node),
                });
              }
            }
          }
          checked += 1;
          if ((checked & SEARCH_TIME_CHECK_MASK) === 0 && now() - started >= budgetMs) break;
        }
        if (index >= nodes.length) finished = true;
        return finished;
      };
      const result = () => ({ needle, matches: found, error: false, matchIds, resultRows });
      return { step, result };
    }

    function createPluginSearch(core) {
      const listeners = new Set();
      let envTree = core.getTree();
      let envKey = core.getStorageKey();
      const initial = envKey ? core.getSavedState() : null;
      const state = {
        query: initial && typeof initial.query === 'string' ? initial.query : '',
        scope:
          initial && (initial.scope === 'keys' || initial.scope === 'values' || initial.scope === 'path')
            ? initial.scope
            : 'all',
        caseSensitive: !!(initial && initial.caseSensitive),
        useRegex: !!(initial && initial.useRegex),
        activeIndex:
          initial && typeof initial.activeMatch === 'number' && initial.activeMatch >= 0 ? initial.activeMatch : 0,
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
      let scanJob = 0;
      let scanTimer = null;
      let lastSignature = null;
      const searchSignature = () =>
        JSON.stringify([state.query.trim(), state.scope, state.caseSensitive, state.useRegex]);
      const cancelScan = () => {
        scanJob += 1;
        if (scanTimer) {
          clearTimeout(scanTimer);
          scanTimer = null;
        }
      };
      const activeIdOf = (matchIds, index) =>
        matchIds.length ? matchIds[Math.min(Math.max(index, 0), matchIds.length - 1)] : null;
      const emit = () => {
        if (destroyed) return;
        for (const listener of Array.from(listeners)) {
          try {
            listener();
          } catch (error) {
            /* ignore subscriber errors */
          }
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
      const applyResult = (result, persist, signature) => {
        lastSignature = signature;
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
      /* Selection changes (Enter / clicking a result) do not need another
         scan of the tree; only recompute the active match from existing ids. */
      const refreshSelection = (persist) => {
        state.activeId = state.matches ? activeIdOf(state.matchIds, state.activeIndex) : null;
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
      const startScan = (persist) => {
        cancelScan();
        const job = scanJob;
        const signature = searchSignature();
        const scan = createSearchScan(envTree, state);
        if (scan.immediate) {
          applyResult(scan.immediate, persist, signature);
          return;
        }
        scanTimer = null;
        const run = () => {
          scanTimer = null;
          if (destroyed || job !== scanJob) return;
          if (scan.step(SEARCH_SLICE_MS)) {
            applyResult(scan.result(), persist, signature);
            return;
          }
          scanTimer = setTimeout(run, 0);
        };
        run();
      };
      const recompute = (persist) => {
        if (searchSignature() === lastSignature) refreshSelection(persist);
        else startScan(persist);
      };
      const loadSaved = () => {
        const saved = core.getSavedState();
        state.query = saved && typeof saved.query === 'string' ? saved.query : '';
        state.scope =
          saved && (saved.scope === 'keys' || saved.scope === 'values' || saved.scope === 'path') ? saved.scope : 'all';
        state.caseSensitive = !!(saved && saved.caseSensitive);
        state.useRegex = !!(saved && saved.useRegex);
        state.activeIndex =
          saved && typeof saved.activeMatch === 'number' && saved.activeMatch >= 0 ? saved.activeMatch : 0;
        lastSignature = null;
        startScan(false);
      };
      if (envTree) startScan(false);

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
          if (patch.scope === 'all' || patch.scope === 'keys' || patch.scope === 'values' || patch.scope === 'path')
            state.scope = patch.scope;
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
        focus: () => {
          if (typeof focused === 'function') focused();
        },
        setFocus: (handler) => {
          focused = typeof handler === 'function' ? handler : null;
        },
        destroy: () => {
          destroyed = true;
          cancelScan();
          focused = null;
          listeners.clear();
          if (envTree) {
            if (filterDisposer) {
              try {
                filterDisposer();
              } catch (error) {
                /* host may already be unmounted */
              }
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
      const rootRef = useRef(null);
      const [optionsOpen, setOptionsOpen] = useState(false);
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
      useEffect(() => {
        if (!optionsOpen) return undefined;
        const onPointer = (event) => {
          if (rootRef.current && !rootRef.current.contains(event.target)) setOptionsOpen(false);
        };
        const onKey = (event) => {
          if (event.key === 'Escape') setOptionsOpen(false);
        };
        document.addEventListener('mousedown', onPointer);
        document.addEventListener('keydown', onKey);
        return () => {
          document.removeEventListener('mousedown', onPointer);
          document.removeEventListener('keydown', onKey);
        };
      }, [optionsOpen]);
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
      return h(
        'div',
        { className: C + '-search', ref: rootRef },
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
        state.matchIds.length > 0
          ? h(
              'span',
              { className: C + '-count' },
              Math.min(state.activeIndex, state.matchIds.length - 1) + 1 + '/' + state.matchIds.length,
            )
          : null,
        state.query
          ? h(
              'button',
              {
                type: 'button',
                className: C + '-clear',
                'aria-label': 'clear',
                onClick: () => change('', true),
              },
              '×',
            )
          : null,
        h(
          'button',
          {
            type: 'button',
            className: C + '-searchoptionsbtn',
            title: core.translate('searchOptions'),
            'aria-label': core.translate('searchOptions'),
            'aria-haspopup': 'dialog',
            'aria-expanded': optionsOpen ? 'true' : 'false',
            'data-active':
              optionsOpen || state.caseSensitive || state.useRegex || state.scope !== 'all' ? 'true' : 'false',
            'data-search-options': 'true',
            onClick: () => setOptionsOpen((value) => !value),
          },
          h(
            'svg',
            { width: 12, height: 12, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true },
            h('path', {
              d: 'M2.5 4h11M2.5 8h11M2.5 12h11',
              stroke: 'currentColor',
              strokeWidth: 1.4,
              strokeLinecap: 'round',
            }),
            h('circle', { cx: 6, cy: 4, r: 1.6, fill: 'var(--jt-bg-base)', stroke: 'currentColor', strokeWidth: 1.2 }),
            h('circle', {
              cx: 10.5,
              cy: 8,
              r: 1.6,
              fill: 'var(--jt-bg-base)',
              stroke: 'currentColor',
              strokeWidth: 1.2,
            }),
            h('circle', {
              cx: 5.5,
              cy: 12,
              r: 1.6,
              fill: 'var(--jt-bg-base)',
              stroke: 'currentColor',
              strokeWidth: 1.2,
            }),
          ),
        ),
        optionsOpen
          ? h(
              'div',
              {
                className: C + '-searchoptions',
                'data-search-options-panel': 'true',
                role: 'dialog',
                'aria-label': core.translate('searchOptions'),
              },
              h(
                'button',
                {
                  type: 'button',
                  className: C + '-toggle',
                  title: core.translate('matchCase'),
                  'aria-label': core.translate('matchCase'),
                  'aria-pressed': state.caseSensitive ? 'true' : 'false',
                  'data-active': state.caseSensitive ? 'true' : 'false',
                  onClick: () => {
                    flushPending();
                    controller.update({ caseSensitive: !state.caseSensitive });
                  },
                },
                'Aa',
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: C + '-toggle',
                  title: core.translate('useRegex'),
                  'aria-label': core.translate('useRegex'),
                  'aria-pressed': state.useRegex ? 'true' : 'false',
                  'data-active': state.useRegex ? 'true' : 'false',
                  onClick: () => {
                    flushPending();
                    controller.update({ useRegex: !state.useRegex });
                  },
                },
                '.*',
              ),
              h(
                'select',
                {
                  className: C + '-scope',
                  value: state.scope,
                  title: core.translate('scope'),
                  'aria-label': core.translate('scope'),
                  onChange: (event) => {
                    flushPending();
                    controller.update({ scope: event.target.value });
                  },
                },
                h('option', { value: 'all' }, core.translate('scopeAll')),
                h('option', { value: 'keys' }, core.translate('scopeKeys')),
                h('option', { value: 'values' }, core.translate('scopeValues')),
                h('option', { value: 'path' }, core.translate('scopePath')),
              ),
            )
          : null,
      );
    }

    function SearchResultsPanel({ core, controller }) {
      const state = usePluginStore(controller);
      /* Hover / focus previews one row; otherwise the footer follows the
         active match. It carries the full path and value, so a clipped row
         never hides where it leads. */
      const [peekId, setPeekId] = useState(null);
      const title = core.translate('searchResults');
      const className = C + '-searchresultpanel';
      const panelAttrs = { 'data-json-tree-search-results': 'true' };
      if (!state.needle) {
        return h(ResultPanel, {
          id: 'search',
          title,
          className,
          panelAttrs: Object.assign({}, panelAttrs, { 'data-search-empty': 'true' }),
          empty: true,
          emptyText: core.translate('searchEmpty'),
        });
      }
      if (state.error) {
        return h(ResultPanel, {
          id: 'search',
          title,
          className,
          panelAttrs: Object.assign({}, panelAttrs, { 'data-search-error': 'true' }),
          empty: true,
          emptyText: core.translate('regexInvalid'),
        });
      }
      const count = state.matches ? state.matches.size : state.resultRows.length;
      const peekRow =
        state.resultRows.find((item) => item.id === peekId) ||
        state.resultRows.find((item) => item.id === state.activeId) ||
        null;
      const peekOn = (id) => () => setPeekId(id);
      const peekOff = (id) => () => setPeekId((current) => (current === id ? null : current));
      return h(
        ResultPanel,
        {
          id: 'search',
          title,
          summary: h(
            'span',
            { key: 'count', 'data-search-result-count': 'true' },
            count + ' ' + core.translate('results'),
          ),
          className,
          panelAttrs,
          status: peekRow
            ? h(
                'span',
                { className: C + '-searchpeek', 'data-search-peek': 'true', 'data-peek-id': String(peekRow.id) },
                h('span', { className: C + '-peek-label' }, core.translate('fullPath')),
                h('span', { className: C + '-peek-path' }, peekRow.path),
                h('span', { className: C + '-peek-val' }, '= ' + peekRow.value),
              )
            : undefined,
          statusAttrs: { 'aria-hidden': 'true' },
        },
        state.resultRows.length === 0
          ? h('div', { className: C + '-searchmsg', 'data-search-no-match': 'true' }, core.translate('noMatch'))
          : h(
              'div',
              { className: C + '-results' },
              state.resultRows.map((item) =>
                h(
                  'button',
                  {
                    key: item.id,
                    type: 'button',
                    className: C + '-result',
                    'data-active': item.id === state.activeId ? 'true' : 'false',
                    title: item.path,
                    onMouseEnter: peekOn(item.id),
                    onMouseLeave: peekOff(item.id),
                    onFocus: peekOn(item.id),
                    onBlur: peekOff(item.id),
                    onClick: () => {
                      controller.setActiveId(item.id);
                      core.selectPath(item.path);
                    },
                  },
                  h(
                    'span',
                    { className: C + '-result-path' },
                    item.tail
                      ? [
                          h('span', { key: 'head', className: C + '-result-head' }, item.head),
                          h('span', { key: 'tail', className: C + '-result-tail' }, item.tail),
                        ]
                      : h('span', { className: C + '-result-head' }, item.path),
                  ),
                  h('span', { className: C + '-result-val' }, item.value),
                ),
              ),
              state.matches && state.matches.size > state.resultRows.length
                ? h(
                    'div',
                    {
                      key: 'more',
                      className: C + '-searchmsg ' + C + '-searchmore',
                      'data-search-more': 'true',
                    },
                    core
                      .translate('resultsTruncated')
                      .replace('{shown}', state.resultRows.length)
                      .replace('{total}', state.matches.size),
                  )
                : null,
            ),
      );
    }

    function featureCss(prefix) {
      return `
.${C}-search{position:relative;display:flex;align-items:center;gap:4px;flex:1 1 140px;min-width:0;max-width:260px;height:24px;padding:0 4px 0 8px;border:1px solid var(--jt-border-l1);border-radius:6px;background:var(--jt-bg-base)}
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
.${C}-searchoptionsbtn{flex:none;display:inline-flex;align-items:center;justify-content:center;width:22px;height:20px;padding:0;border:1px solid transparent;border-radius:4px;background:transparent;color:var(--jt-label-secondary);cursor:pointer}
.${C}-searchoptionsbtn:hover{background:var(--jt-bg-layer-2);color:var(--jt-label-primary)}
.${C}-searchoptionsbtn[data-active="true"]{color:var(--jt-brand-primary);background:var(--jt-interactive-bg-active);border-color:var(--jt-border-l1)}
.${C}-searchoptions{position:absolute;top:calc(100% + 6px);right:0;z-index:45;display:flex;align-items:center;gap:4px;padding:6px;border:1px solid var(--jt-border-l1);border-radius:8px;background:var(--jt-bg-layer-1);box-shadow:0 8px 24px rgba(0,0,0,.18);white-space:nowrap}
.${C}-results{display:flex;flex-direction:column;gap:1px;min-width:0}
.${C}-searchmore{flex:none;border-top:1px solid var(--jt-border-l1);color:var(--jt-label-tertiary);padding:4px 6px}
.${C}-result{display:flex;align-items:baseline;gap:10px;box-sizing:border-box;width:100%;min-width:0;border:0;background:transparent;color:inherit;font:inherit;font-size:11px;padding:2px 6px;border-radius:4px;cursor:pointer;text-align:left}
.${C}-result:hover{background:var(--jt-bg-layer-2)}
.${C}-result:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:-2px}
.${C}-result[data-active="true"]{background:var(--jt-interactive-bg-active)}
.${C}-result-path{flex:1 1 auto;min-width:0;display:flex;align-items:baseline;overflow:hidden;white-space:nowrap;color:var(--jt-brand-primary)}
.${C}-result-head{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.${C}-result-tail{flex:0 0 auto;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.${C}-result-val{flex:0 0 auto;min-width:0;max-width:38%;margin-left:auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:right;color:var(--jt-label-secondary)}
.${C}-searchpeek{display:block;min-width:0;max-width:100%;max-height:56px;overflow-x:hidden;overflow-y:auto;white-space:normal;overflow-wrap:anywhere;line-height:16px}
.${C}-peek-label{color:var(--jt-label-tertiary);font-size:10px;margin-right:6px;white-space:nowrap}
.${C}-peek-path{color:var(--jt-label-primary);overflow-wrap:anywhere}
.${C}-peek-val{color:var(--jt-label-secondary);margin-left:6px;white-space:nowrap}
.${C}-searchmsg{color:var(--jt-label-secondary);font-size:11px;line-height:1.5;padding:4px 2px}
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
      group: 'find',
      order: 10,
      collapsible: false,
      render: () => h(SearchToolbar, { core, controller }),
    });
    const stopResults = core.results.add({
      id: 'search',
      order: 40,
      title: () => core.translate('searchResults'),
      render: () => h(SearchResultsPanel, { core, controller }),
    });
    let wasShowingResults = false;
    const syncResultsActivation = () => {
      const state = controller.getState();
      const showing = !!state.needle && (state.error || state.resultRows.length > 0);
      const becameVisible = showing && !wasShowingResults;
      wasShowingResults = showing;
      if (!becameVisible) return;
      const dock = core.results;
      if (!dock || typeof dock.getState !== 'function' || typeof dock.activate !== 'function') return;
      const before = dock.getState();
      if (!before || before.activeId === 'search') return;
      const entries = typeof dock.getEntries === 'function' ? dock.getEntries() || [] : [];
      const activeEntry = before.activeId ? entries.find((entry) => entry.id === before.activeId) : null;
      if (before.activeId && !(activeEntry && activeEntry.default === true)) return;
      const collapsedBefore = !!before.collapsed;
      dock.activate('search');
      if (collapsedBefore) dock.collapse();
    };
    const stopResultsSync = controller.subscribe(syncResultsActivation);
    syncResultsActivation();
    return () => {
      try {
        stopResultsSync();
      } catch (error) {
        /* ignore */
      }
      try {
        stopResults();
      } catch (error) {
        /* ignore */
      }
      try {
        stopSearchFocus();
      } catch (error) {
        /* ignore */
      }
      try {
        stopToolbar();
      } catch (error) {
        /* ignore */
      }
      controller.destroy();
    };
  },
};
