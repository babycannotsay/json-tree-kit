/* query — bundled plugin: JSONPath-style structured query over the open document. */
import { evaluateJsonPath } from '../src/client/query-model.js';

const MESSAGES = {
  en: {
    qryLabel: 'Query',
    qryPlaceholder: 'JSONPath, e.g. $.items[?(@.price > 10)].name',
    qryTitle: 'JSONPath query',
    qryMatches: 'matches',
    qryNoMatch: 'No matches',
    qryError: 'Query error',
    qryTruncated: 'Only the first matches are shown',
    qryClear: 'Clear query',
    qryCopy: 'Copy JSONPath',
    qryHelp: 'JSONPath syntax help',
    qryHelpTitle: 'Supported JSONPath syntax',
    qryHelpRoot: 'Root & keys',
    qryHelpArrays: 'Arrays & slices',
    qryHelpUnion: 'Union',
    qryHelpRecursive: 'Recursive descent',
    qryHelpFilter: 'Filter',
    qryHelpRefs: 'Filter references',
    qryHelpOperators: 'Comparisons & logic',
    qryHelpLiterals: 'Literals',
    qryHelpNote: 'Expressions start with $. Recursive descent accepts only a key or *. Filters do not support functions, regex, or root $ references.',
  },
  zh: {
    qryLabel: '查询',
    qryPlaceholder: 'JSONPath，例如 $.items[?(@.price > 10)].name',
    qryTitle: 'JSONPath 查询',
    qryMatches: '个匹配',
    qryNoMatch: '无匹配结果',
    qryError: '查询错误',
    qryTruncated: '仅显示前部分匹配',
    qryClear: '清除查询',
    qryCopy: '复制 JSONPath',
    qryHelp: 'JSONPath 语法帮助',
    qryHelpTitle: '支持的 JSONPath 语法',
    qryHelpRoot: '根与键',
    qryHelpArrays: '数组与切片',
    qryHelpUnion: '联合选择',
    qryHelpRecursive: '递归下降',
    qryHelpFilter: '过滤',
    qryHelpRefs: '过滤内引用',
    qryHelpOperators: '比较与逻辑',
    qryHelpLiterals: '字面量',
    qryHelpNote: '表达式必须以 $ 开头；递归下降后仅支持键名或 *；过滤器不支持函数、正则和 $ 根引用。',
  },
};

const DISPLAY_LIMIT = 200;
const HELP_GROUPS = [
  { label: 'qryHelpRoot', items: ['$', '$.key', "$['key']", '$["key"]', '$.*'] },
  { label: 'qryHelpArrays', items: ['[0]', '[-1]', '[*]', '[0:2]', '[::2]', '[::-1]'] },
  { label: 'qryHelpUnion', items: ['[0,2]', "['a','b']"] },
  { label: 'qryHelpRecursive', items: ['..key', '..*', "..['key']"] },
  { label: 'qryHelpFilter', items: ['[?(@.price > 10)]', '[?(@.active)]', '[?(@.a && !@.b)]'] },
  { label: 'qryHelpRefs', items: ['@', '@.field', "@['field']", '@[0]'] },
  { label: 'qryHelpOperators', items: ['==', '!=', '<', '<=', '>', '>=', '&&', '||', '!', '( )'] },
  { label: 'qryHelpLiterals', items: ["'text'", '"text"', '10', '-1.5', 'true', 'false', 'null'] },
];

function previewValue(value) {
  let text;
  if (typeof value === 'string') text = JSON.stringify(value);
  else if (value === null) text = 'null';
  else if (typeof value === 'object') text = JSON.stringify(value);
  else text = String(value);
  return text.length > 80 ? text.slice(0, 77) + '…' : text;
}

export default {
  id: 'query',
  title: { zh: 'JSONPath 查询', en: 'JSONPath query' },
  description: { zh: '用 JSONPath 查询当前 JSON，列出匹配节点并点击定位', en: 'Query the current JSON with JSONPath, list matches and jump to them' },
  activate(core) {
    const h = core.h;
    const C = core.prefix;
    const React = core.React;
    const { useEffect, useMemo, useRef, useState } = React;

    const disposeLocale = core.locale.add(MESSAGES);
    const stopStyles = core.styles.add(`
.${C}-querybox{position:relative;display:flex;align-items:center;gap:4px;flex:1 1 220px;min-width:160px;max-width:360px;height:24px;padding:0 4px 0 8px;border:1px solid var(--jt-border-l1);border-radius:6px;background:var(--jt-bg-base)}
.${C}-querybox:focus-within{border-color:var(--jt-brand-primary)}
.${C}-querybox input{flex:1 1 auto;min-width:0;border:0;outline:0;background:transparent;color:inherit;font:inherit;font-size:12px}
.${C}-querybox input::placeholder{color:var(--jt-state-idle-primary)}
.${C}-querycopy,.${C}-queryclear,.${C}-queryhelp{flex:none;border:0;background:transparent;color:var(--jt-label-secondary);cursor:pointer;line-height:1;border-radius:4px}
.${C}-querycopy{height:18px;padding:0 4px;font:inherit;font-size:11px;white-space:nowrap}
.${C}-queryclear{padding:0 2px;font-size:14px}
.${C}-queryhelp{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;padding:0;font-size:11px;font-weight:600}
.${C}-querycopy:hover:not(:disabled),.${C}-queryclear:hover,.${C}-queryhelp:hover,.${C}-queryhelp[aria-expanded="true"]{background:var(--jt-bg-layer-2);color:var(--jt-label-primary)}
.${C}-querycopy:disabled{opacity:.45;cursor:default}
.${C}-querycopy:focus-visible,.${C}-queryclear:focus-visible,.${C}-queryhelp:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:0}
.${C}-queryhelpbody{position:absolute;top:calc(100% + 6px);right:0;z-index:40;width:min(340px,calc(100vw - 24px));max-height:min(380px,60vh);overflow:auto;padding:8px 10px;border:1px solid var(--jt-border-l1);border-radius:8px;background:var(--jt-bg-layer-1);box-shadow:0 8px 24px rgba(0,0,0,.18);color:var(--jt-label-primary);font-size:11px;line-height:1.45;text-align:left;white-space:normal}
.${C}-queryhelptitle{font-size:11.5px;font-weight:600;margin-bottom:6px}
.${C}-queryhelpgroup{display:flex;gap:8px;padding:2px 0}
.${C}-queryhelpname{flex:none;width:92px;color:var(--jt-label-secondary)}
.${C}-queryhelpexamples{display:flex;flex-wrap:wrap;gap:3px 4px;min-width:0}
.${C}-queryhelpcode{padding:0 3px;border-radius:3px;background:var(--jt-bg-layer-2);color:var(--jt-brand-primary);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:10.5px;white-space:pre}
.${C}-queryhelpnote{margin-top:6px;padding-top:6px;border-top:1px solid var(--jt-border-l1);color:var(--jt-label-secondary);font-size:10.5px}
.${C}-querypanel{flex:none;max-height:220px;overflow:auto;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1);padding:4px 6px;font-size:11px}
.${C}-queryhead{position:sticky;top:-4px;display:flex;align-items:center;gap:6px;padding:3px 6px;margin:0 -2px 2px;background:var(--jt-bg-layer-1);color:var(--jt-label-secondary);font-size:10.5px}
.${C}-queryrow{display:flex;align-items:baseline;gap:8px;width:100%;border:0;background:transparent;color:inherit;font:inherit;font-size:11px;padding:2px 6px;border-radius:4px;cursor:pointer;text-align:left}
.${C}-queryrow:hover{background:var(--jt-bg-layer-2)}
.${C}-querypath{flex:none;max-width:55%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--jt-brand-primary)}
.${C}-queryval{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--jt-label-secondary)}
.${C}-querymsg{padding:4px 6px;color:var(--jt-label-secondary)}
.${C}-querymsg[data-error="true"]{color:var(--jt-state-error-primary)}
`);

    let envKey = null;
    const state = { query: '' };
    const listeners = new Set();
    const emit = () => {
      for (const listener of Array.from(listeners)) {
        try { listener(); } catch (error) { /* ignore listener errors */ }
      }
    };
    const store = {
      getQuery: () => state.query,
      setQuery(value) {
        if (state.query === value) return;
        state.query = value;
        emit();
        core.patchState({ query: value });
      },
      subscribe(listener) {
        listeners.add(listener);
        return () => { listeners.delete(listener); };
      },
      refresh() {
        const key = typeof core.getStorageKey() === 'string' ? core.getStorageKey() : '';
        if (key === envKey) return;
        envKey = key;
        const saved = core.getSavedState();
        const next = saved && typeof saved.query === 'string' ? saved.query : '';
        if (next !== state.query) {
          state.query = next;
          emit();
        }
      },
    };

    function useQuery() {
      const [query, setQuery] = useState(store.getQuery);
      useEffect(() => store.subscribe(() => setQuery(store.getQuery())), []);
      return query;
    }

    function QueryBox({ context }) {
      const query = useQuery();
      const [copied, setCopied] = useState(false);
      const [helpOpen, setHelpOpen] = useState(false);
      const rootRef = useRef(null);
      useEffect(() => store.refresh(), [context.storageKey]);
      useEffect(() => { setCopied(false); }, [query]);
      useEffect(() => {
        if (!copied) return undefined;
        const timer = setTimeout(() => setCopied(false), 1400);
        return () => clearTimeout(timer);
      }, [copied]);
      useEffect(() => {
        if (!helpOpen) return undefined;
        const onPointer = (event) => {
          if (rootRef.current && !rootRef.current.contains(event.target)) setHelpOpen(false);
        };
        const onKey = (event) => {
          if (event.key === 'Escape') setHelpOpen(false);
        };
        document.addEventListener('mousedown', onPointer);
        document.addEventListener('keydown', onKey);
        return () => {
          document.removeEventListener('mousedown', onPointer);
          document.removeEventListener('keydown', onKey);
        };
      }, [helpOpen]);
      const expression = query.trim();
      return h('div', { className: C + '-querybox', ref: rootRef },
        h('input', {
          type: 'text',
          'data-json-tree-query-input': 'true',
          value: query,
          spellCheck: false,
          placeholder: core.translate('qryPlaceholder'),
          'aria-label': core.translate('qryTitle'),
          onChange: (event) => store.setQuery(event.target.value),
          onKeyDown: (event) => {
            if (event.key === 'Escape') {
              event.preventDefault();
              if (helpOpen) {
                setHelpOpen(false);
                return;
              }
              store.setQuery('');
            }
          },
        }),
        h('button', {
          type: 'button',
          className: C + '-querycopy',
          'data-json-tree-query-copy': 'true',
          title: core.translate('qryCopy'),
          'aria-label': core.translate('qryCopy'),
          disabled: !expression,
          onClick: () => {
            if (!expression) return;
            if (core.copy(expression)) setCopied(true);
          },
        }, copied ? core.translate('copied') : core.translate('qryCopy')),
        query
          ? h('button', {
            type: 'button',
            className: C + '-queryclear',
            title: core.translate('qryClear'),
            'aria-label': core.translate('qryClear'),
            onClick: () => store.setQuery(''),
          }, '×')
          : null,
        h('button', {
          type: 'button',
          className: C + '-queryhelp',
          'data-json-tree-query-help': 'true',
          title: core.translate('qryHelp'),
          'aria-label': core.translate('qryHelp'),
          'aria-haspopup': 'dialog',
          'aria-expanded': helpOpen ? 'true' : 'false',
          onClick: () => setHelpOpen((value) => !value),
        }, '?'),
        helpOpen
          ? h('div', {
            className: C + '-queryhelpbody',
            'data-json-tree-query-help-panel': 'true',
            role: 'dialog',
            'aria-label': core.translate('qryHelpTitle'),
          },
            h('div', { className: C + '-queryhelptitle' }, core.translate('qryHelpTitle')),
            HELP_GROUPS.map((group) => h('div', { key: group.label, className: C + '-queryhelpgroup' },
              h('span', { className: C + '-queryhelpname' }, core.translate(group.label)),
              h('span', { className: C + '-queryhelpexamples' },
                group.items.map((item, index) => h('code', {
                  key: index,
                  className: C + '-queryhelpcode',
                }, item))))),
            h('div', { className: C + '-queryhelpnote' }, core.translate('qryHelpNote')))
          : null);
    }

    function QueryPanel({ context }) {
      const query = useQuery();
      const tree = context.tree;
      const rootValue = tree && tree.nodes && tree.nodes[tree.rootId] ? tree.nodes[tree.rootId].value : undefined;
      const result = useMemo(() => {
        const expression = query.trim();
        if (!expression || !tree) return null;
        return evaluateJsonPath(rootValue, expression);
      }, [query, rootValue, tree]);
      if (!result) return null;
      if (!result.ok) {
        return h('div', { className: C + '-querypanel', 'data-json-tree-query': 'true' },
          h('div', { className: C + '-querymsg', 'data-error': 'true', role: 'alert' },
            core.translate('qryError') + ': ' + result.error));
      }
      const matches = result.matches;
      const shown = matches.slice(0, DISPLAY_LIMIT);
      const more = result.truncated || matches.length > DISPLAY_LIMIT;
      return h('div', { className: C + '-querypanel', 'data-json-tree-query': 'true' },
        h('div', { className: C + '-queryhead' },
          h('span', null, core.translate('qryTitle')),
          h('span', null, matches.length + ' ' + core.translate('qryMatches')),
          more ? h('span', null, core.translate('qryTruncated')) : null),
        matches.length === 0
          ? h('div', { className: C + '-querymsg', 'data-error': 'false' }, core.translate('qryNoMatch'))
          : shown.map((match) => h('button', {
            key: match.path,
            type: 'button',
            className: C + '-queryrow',
            'data-query-path': match.path,
            title: match.path,
            onClick: () => { core.selectPath(match.path); },
          },
            h('span', { className: C + '-querypath' }, match.path),
            h('span', { className: C + '-queryval' }, previewValue(match.value)))));
    }

    const stopToolbar = core.toolbar.add({
      id: 'query-box',
      render: (context) => h(QueryBox, { key: context.storageKey || 'query', context }),
    });
    const stopPanel = core.panels.add({
      id: 'query-results',
      render: (context) => h(QueryPanel, { context }),
    });
    return () => {
      try { stopToolbar(); } catch (error) { /* ignore */ }
      try { stopPanel(); } catch (error) { /* ignore */ }
      try { stopStyles(); } catch (error) { /* ignore */ }
      try { disposeLocale(); } catch (error) { /* ignore */ }
    };
  },
};
