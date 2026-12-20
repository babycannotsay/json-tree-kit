/* query — bundled plugin: JSONPath-style structured query over the open document. */
import { evaluateJsonPath, parseQueryAst } from '../src/client/query-model.js';
import { buildQueryTable } from '../src/models/query-table-model.js';
import { createCompactJsonTree } from '../src/client/compact-json-tree.js';
import { ResultPanel } from '../src/client/result-kit.js';

const MESSAGES = {
  en: {
    qryLabel: 'Query',
    qryPlaceholder: 'JSONPath, e.g. $.items[?(@.price > 10)].name',
    qryTitle: 'JSONPath query',
    qryEmpty: 'Enter a JSONPath query in the toolbar to see results here.',
    qryMatches: 'matches',
    qryNoMatch: 'No matches',
    qryError: 'Query error',
    qryTruncated: 'Only the first matches are shown',
    qryViewLabel: 'Result display',
    qryViewTree: 'Tree',
    qryViewTable: 'Table',
    qryTablePath: 'Path',
    qryTableValue: 'value',
    qryTableRows: 'rows',
    qryTableRowsTruncated: 'Only the first rows are shown',
    qryTableColsTruncated: 'Only the first columns are shown',
    qryClear: 'Clear query',
    qryCopyPath: 'Copy JSONPath',
    qryGenerate: 'Generate JSONPath',
    qryGenOperator: 'Operator',
    qryGenValue: 'Value',
    qryGenNumberPlaceholder: 'e.g. 100',
    qryGenStringPlaceholder: 'Enter text to compare',
    qryGenValueInvalid: 'Enter a valid number',
    qryGenReturn: 'Return',
    qryGenModeValue: 'Values only',
    qryGenModeElement: 'Whole elements',
    qryGenPreview: 'Generated JSONPath',
    qryGenApply: 'Apply',
    qryGenCancel: 'Cancel',
    qryHelp: 'JSONPath syntax help',
    qryHelpTitle: 'JSONPath syntax & features',
    qryHelpRoot: 'Root & keys',
    qryHelpArrays: 'Arrays & slices',
    qryHelpUnion: 'Union',
    qryHelpRecursive: 'Recursive descent',
    qryHelpFilter: 'Filter',
    qryHelpRefs: 'Filter references',
    qryHelpOperators: 'Comparisons & logic',
    qryHelpLiterals: 'Literals',
    qryHelpNote: 'Expressions start with $. Inside filters, @ is the current node and $ refers to the document root.',
    qryHelpExt: 'Extended syntax — supported',
    qryHelpSupported: 'Supported',
    qryHelpRegexTitle: 'Regex filters',
    qryHelpRegexHint:
      '=~ matches and !~ does not; the right side is /pattern/flags or a string pattern. Flags: i, m, s, u. Only string values match.',
    qryHelpFunctionTitle: 'Functions',
    qryHelpFunctionHint:
      'length / size / count work on strings, arrays and objects; match tests the whole string, search tests a substring.',
    qryHelpRootRefTitle: 'Root reference inside filters',
    qryHelpRootRefHint:
      '$.maxPrice, $["key"] or $[0] reads from the document root; compare it with @ fields or pass it to a function.',
    qryHelpRecursiveTitle: 'Filters / indexes directly after ..',
    qryHelpRecursiveHint:
      'Put a filter, index, slice or union right after ..; it is applied to the node itself and every descendant.',
    qryHelpLimitsNote:
      'Limits: 2000 results / 50000 visits; the list shows at most 200. Unknown functions, invalid regexes and flags outside i/m/s/u report an error.',
  },
  zh: {
    qryLabel: '查询',
    qryPlaceholder: 'JSONPath，例如 $.items[?(@.price > 10)].name',
    qryTitle: 'JSONPath 查询',
    qryEmpty: '在顶部输入 JSONPath 查询后，在这里查看结果。',
    qryMatches: '个匹配',
    qryNoMatch: '无匹配结果',
    qryError: '查询错误',
    qryTruncated: '仅显示前部分匹配',
    qryViewLabel: '结果展示方式',
    qryViewTree: '树',
    qryViewTable: '表格',
    qryTablePath: '路径',
    qryTableValue: '值',
    qryTableRows: '行',
    qryTableRowsTruncated: '仅显示前部分行',
    qryTableColsTruncated: '仅显示前部分列',
    qryClear: '清除查询',
    qryCopyPath: '复制 JSONPath',
    qryGenerate: '生成JSONPath',
    qryGenOperator: '运算符',
    qryGenValue: '比较值',
    qryGenNumberPlaceholder: '例如 100',
    qryGenStringPlaceholder: '输入要比较的文本',
    qryGenValueInvalid: '请输入有效的数字',
    qryGenReturn: '返回内容',
    qryGenModeValue: '仅返回值',
    qryGenModeElement: '整个数组元素',
    qryGenPreview: '生成的 JSONPath',
    qryGenApply: '应用',
    qryGenCancel: '取消',
    qryHelp: 'JSONPath 语法帮助',
    qryHelpTitle: 'JSONPath 语法与功能',
    qryHelpRoot: '根与键',
    qryHelpArrays: '数组与切片',
    qryHelpUnion: '联合选择',
    qryHelpRecursive: '递归下降',
    qryHelpFilter: '过滤',
    qryHelpRefs: '过滤内引用',
    qryHelpOperators: '比较与逻辑',
    qryHelpLiterals: '字面量',
    qryHelpNote: '表达式以 $ 开头；过滤器内 @ 指向当前节点，$ 指向文档根。',
    qryHelpExt: '扩展语法（已支持）',
    qryHelpSupported: '已支持',
    qryHelpRegexTitle: '正则过滤',
    qryHelpRegexHint:
      '=~ 匹配、!~ 不匹配；右侧写 /pattern/flags 或字符串模式。可用标志 i、m、s、u，仅字符串值参与匹配。',
    qryHelpFunctionTitle: '函数',
    qryHelpFunctionHint: 'length / size / count 接受字符串、数组或对象；match 要求整串匹配，search 匹配子串。',
    qryHelpRootRefTitle: '过滤器内引用根',
    qryHelpRootRefHint: '$.maxPrice、$["key"]、$[0] 读取文档根；可与 @ 字段比较，也可作为函数参数。',
    qryHelpRecursiveTitle: '递归后直接接过滤 / 下标',
    qryHelpRecursiveHint: '在 .. 后可直接写过滤、下标、切片或联合；它会对当前节点及其所有后代逐个应用该选择器。',
    qryHelpLimitsNote:
      '上限：2000 条结果 / 50000 次访问；列表最多显示 200 条。未知函数、非法正则以及 i/m/s/u 之外的标志会直接报错。',
  },
};

const DISPLAY_LIMIT = 200;
const HELP_GROUPS = [
  { label: 'qryHelpRoot', items: ['$', '$.key', "$['key']", '$["key"]', '$.*'] },
  { label: 'qryHelpArrays', items: ['[0]', '[-1]', '[*]', '[0:2]', '[::2]', '[::-1]'] },
  { label: 'qryHelpUnion', items: ['[0,2]', "['a','b']"] },
  { label: 'qryHelpRecursive', items: ['..key', '..*', "..['key']", '..[?(...)]', '..[0]', '..[0:2]'] },
  { label: 'qryHelpFilter', items: ['[?(@.price > 10)]', '[?(@.active)]', '[?(@.a && !@.b)]'] },
  { label: 'qryHelpRefs', items: ['@', '@.field', "@['field']", '@[0]'] },
  { label: 'qryHelpOperators', items: ['==', '!=', '<', '<=', '>', '>=', '=~', '!~', '&&', '||', '!', '( )'] },
  { label: 'qryHelpLiterals', items: ["'text'", '"text"', '10', '-1.5', 'true', 'false', 'null'] },
];
const HELP_EXTENSIONS = [
  {
    id: 'regex',
    title: 'qryHelpRegexTitle',
    examples: ['@.title =~ /^A/', '@.title !~ /draft/i'],
    hint: 'qryHelpRegexHint',
  },
  {
    id: 'function',
    title: 'qryHelpFunctionTitle',
    examples: ['length(@.tags) > 0', '@.tags.length()', 'match(@.name, /^A.*/)', 'search(@.name, /Ada/)'],
    hint: 'qryHelpFunctionHint',
  },
  {
    id: 'root-ref',
    title: 'qryHelpRootRefTitle',
    examples: ['@.price < $.maxPrice'],
    hint: 'qryHelpRootRefHint',
  },
  {
    id: 'recursive',
    title: 'qryHelpRecursiveTitle',
    examples: ['$..[?(@.price < 10)]', '$..[0]', '$..[0:2]'],
    hint: 'qryHelpRecursiveHint',
  },
];

function asJsonPath(path) {
  if (!path) return '';
  if (path === '$' || path.startsWith('$.') || path.startsWith('$[')) return path;
  return path.startsWith('[') ? '$' + path : '$.' + path;
}

const IDENTIFIER = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

function pathFromSegments(segments) {
  let out = '';
  for (const segment of segments) {
    if (segment.kind === 'key') {
      out += IDENTIFIER.test(segment.key) ? '.' + segment.key : '[' + JSON.stringify(segment.key) + ']';
    } else if (segment.kind === 'index') {
      out += '[' + segment.index + ']';
    } else {
      return null;
    }
  }
  return out;
}

function filterTarget(path) {
  const normalized = asJsonPath(path);
  if (!normalized) return null;
  const parsed = parseQueryAst(normalized);
  if (!parsed.ok) return null;
  const segments = parsed.segments;
  let arrayIndex = -1;
  for (let i = 0; i < segments.length; i++) {
    const kind = segments[i].kind;
    if (kind === 'index') arrayIndex = i;
    else if (kind !== 'key') return null;
  }
  if (arrayIndex === -1) return null;
  const prefixText = pathFromSegments(segments.slice(0, arrayIndex));
  const relativeText = pathFromSegments(segments.slice(arrayIndex + 1));
  if (prefixText == null || relativeText == null) return null;
  return {
    prefix: '$' + prefixText,
    relative: relativeText,
    relativeRef: '@' + relativeText,
  };
}

function isScalarKind(kind) {
  return kind === 'number' || kind === 'string' || kind === 'boolean' || kind === 'null';
}

function operatorsFor(kind) {
  return kind === 'number' || kind === 'string' ? ['>', '>=', '<', '<=', '==', '!='] : ['==', '!='];
}

function defaultOperator(kind) {
  return kind === 'number' ? '>' : '==';
}

function literalFor(kind, text, booleanText) {
  if (kind === 'number') {
    const trimmed = String(text == null ? '' : text).trim();
    if (!trimmed) return null;
    const number = Number(trimmed);
    return Number.isFinite(number) ? String(number) : null;
  }
  if (kind === 'string') return JSON.stringify(String(text == null ? '' : text));
  if (kind === 'boolean') return booleanText === 'false' ? 'false' : 'true';
  if (kind === 'null') return 'null';
  return null;
}

function buildFilterExpression(target, operator, literal, mode) {
  const expression = target.prefix + '[?(' + target.relativeRef + ' ' + operator + ' ' + literal + ')]';
  return mode === 'element' ? expression : expression + target.relative;
}

export default {
  id: 'query',
  title: { zh: 'JSONPath 查询', en: 'JSONPath query' },
  description: {
    zh: '用 JSONPath 查询当前 JSON，以 JSON 数组列出匹配节点的路径和值',
    en: 'Query the current JSON with JSONPath and list matched paths and values as JSON',
  },
  activate(core) {
    const h = core.h;
    const C = core.prefix;
    const React = core.React;
    const { useEffect, useMemo, useRef, useState } = React;
    const CompactJsonTree = createCompactJsonTree({ h, C, React });

    const disposeLocale = core.locale.add(MESSAGES);
    const stopStyles = core.styles.add(`
.${C}-querybox{position:relative;display:flex;align-items:center;gap:4px;flex:1 1 220px;min-width:160px;max-width:360px;height:24px;padding:0 4px 0 8px;border:1px solid var(--jt-border-l1);border-radius:6px;background:var(--jt-bg-base)}
.${C}-querybox:focus-within{border-color:var(--jt-brand-primary)}
.${C}-querybox input{flex:1 1 auto;min-width:0;border:0;outline:0;background:transparent;color:inherit;font:inherit;font-size:12px}
.${C}-querybox input::placeholder{color:var(--jt-state-idle-primary)}
.${C}-queryclear,.${C}-queryhelp{flex:none;background:transparent;color:var(--jt-label-secondary);cursor:pointer;line-height:1}
.${C}-queryclear{border:0;border-radius:4px;padding:0 2px;font-size:14px}
.${C}-queryhelp{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;padding:0;border:1px solid var(--jt-border-l1);border-radius:50%;background:var(--jt-bg-base)}
.${C}-queryhelp svg{display:block}
.${C}-queryclear:hover,.${C}-queryhelp:hover,.${C}-queryhelp[aria-expanded="true"]{background:var(--jt-bg-layer-2);color:var(--jt-label-primary)}
.${C}-queryhelp:hover,.${C}-queryhelp[aria-expanded="true"]{border-color:var(--jt-brand-primary)}
.${C}-queryclear:focus-visible,.${C}-queryhelp:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:1px}
.${C}-queryhelpbody{position:absolute;top:calc(100% + 6px);right:0;z-index:40;width:min(340px,calc(100vw - 24px));max-height:min(380px,60vh);overflow:auto;padding:8px 10px;border:1px solid var(--jt-border-l1);border-radius:8px;background:var(--jt-bg-layer-1);box-shadow:0 8px 24px rgba(0,0,0,.18);color:var(--jt-label-primary);font-size:11px;line-height:1.45;text-align:left;white-space:normal}
.${C}-queryhelptitle{font-size:11.5px;font-weight:600;margin-bottom:6px}
.${C}-queryhelpintro{margin:-2px 0 6px;color:var(--jt-label-secondary);font-size:10.5px}
.${C}-queryhelpgroup{display:flex;gap:8px;padding:2px 0}
.${C}-queryhelpname{flex:none;width:92px;color:var(--jt-label-secondary)}
.${C}-queryhelpexamples{display:flex;flex-wrap:wrap;gap:3px 4px;min-width:0}
.${C}-queryhelpcode{padding:0 3px;border-radius:3px;background:var(--jt-bg-layer-2);color:var(--jt-brand-primary);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:10.5px;white-space:pre}
.${C}-queryhelpext{margin-top:8px;padding-top:6px;border-top:1px solid var(--jt-border-l1)}
.${C}-queryhelpext-title{margin-bottom:2px}
.${C}-queryhelpextitem{display:flex;flex-direction:column;gap:2px;padding:4px 0}
.${C}-queryhelpextitem+.${C}-queryhelpextitem{border-top:1px dashed var(--jt-border-l1)}
.${C}-queryhelpextname{font-size:11px;font-weight:600;color:var(--jt-label-primary)}
.${C}-queryhelpextsamples{display:flex;flex-wrap:wrap;gap:2px 8px;align-items:center;min-width:0}
.${C}-queryhelpitem{display:inline-flex;align-items:center;gap:3px;min-width:0;max-width:100%}
.${C}-queryhelpmark{flex:none;font-size:10px;line-height:1.2}
.${C}-queryhelpmark[data-mark="good"]{color:var(--jt-state-success-primary,#2da44e)}
.${C}-queryhelptexthint{font-size:10.5px;line-height:1.45;color:var(--jt-label-secondary)}
.${C}-queryhelpnote{margin-top:6px;padding-top:6px;border-top:1px solid var(--jt-border-l1);color:var(--jt-label-secondary);font-size:10.5px}
.${C}-querybody{padding:4px 6px 6px}
.${C}-querytree{margin-top:0;padding:4px 0;border:1px solid var(--jt-border-l1);border-radius:5px;background:var(--jt-bg-base);overflow:hidden}
.${C}-querygen{position:relative;display:inline-flex;flex:none}
.${C}-querygenbody{position:absolute;bottom:calc(100% + 6px);right:0;z-index:40;width:min(340px,calc(100vw - 24px));padding:9px 10px;border:1px solid var(--jt-border-l1);border-radius:8px;background:var(--jt-bg-layer-1);box-shadow:0 8px 24px rgba(0,0,0,.18);color:var(--jt-label-primary);font-size:11px;line-height:1.45;text-align:left;white-space:normal}
.${C}-querygentitle{font-size:11.5px;font-weight:600;margin-bottom:6px}
.${C}-querygenrow{display:flex;align-items:center;gap:6px;margin:5px 0}
.${C}-querygenlabel{flex:none;width:68px;color:var(--jt-label-secondary)}
.${C}-querygenselect,.${C}-querygeninput{flex:1 1 auto;min-width:0;height:24px;padding:0 6px;border:1px solid var(--jt-border-l1);border-radius:5px;background:var(--jt-bg-base);color:var(--jt-label-primary);font:inherit;font-size:11px}
.${C}-querygenselect:focus-visible,.${C}-querygeninput:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:1px}
.${C}-querygenmodes{display:flex;flex:1 1 auto;gap:4px;min-width:0}
.${C}-querygenmode{flex:1 1 auto;height:24px;padding:0 6px;border:1px solid var(--jt-border-l1);border-radius:5px;background:var(--jt-bg-base);color:var(--jt-label-secondary);font:inherit;font-size:11px;cursor:pointer;white-space:nowrap}
.${C}-querygenmode:hover{color:var(--jt-label-primary)}
.${C}-querygenmode[aria-pressed="true"]{border-color:var(--jt-brand-primary);background:var(--jt-bg-layer-2);color:var(--jt-label-primary)}
.${C}-querygenpreview{margin-top:6px;padding-top:6px;border-top:1px solid var(--jt-border-l1)}
.${C}-querygencode{display:block;margin-top:3px;padding:4px 6px;border-radius:5px;background:var(--jt-bg-layer-2);color:var(--jt-brand-primary);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:10.5px;line-height:1.4;word-break:break-all;max-height:90px;overflow:auto;white-space:pre-wrap}
.${C}-querygenerror{margin-top:3px;color:var(--jt-state-error-primary);font-size:10.5px}
.${C}-querygenactions{display:flex;justify-content:flex-end;gap:6px;margin-top:7px}
.${C}-querygenbtn{height:24px;padding:0 9px;border:1px solid var(--jt-border-l1);border-radius:5px;background:var(--jt-bg-base);color:var(--jt-label-primary);font:inherit;font-size:11px;cursor:pointer}
.${C}-querygenbtn[data-primary="true"]{border-color:var(--jt-brand-primary);background:var(--jt-interactive-bg-active)}
.${C}-querygenbtn:disabled{opacity:.45;cursor:default}
.${C}-querygenbtn:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:1px}
.${C}-queryjson{margin:0;padding:6px 8px;border:1px solid var(--jt-border-l1);border-radius:5px;background:var(--jt-bg-base);color:var(--jt-label-primary);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:10.5px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word}
.${C}-querymsg{padding:6px 6px 4px;color:var(--jt-label-secondary)}
.${C}-querymsg[data-error="true"]{color:var(--jt-state-error-primary)}
.${C}-queryviews{flex:none;margin-left:auto;display:inline-flex;align-items:stretch;border:1px solid var(--jt-border-l1);border-radius:5px;overflow:hidden;background:var(--jt-bg-base)}
.${C}-queryview{height:20px;padding:0 8px;border:0;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:10.5px;line-height:20px;cursor:pointer;white-space:nowrap}
.${C}-queryview+.${C}-queryview{border-left:1px solid var(--jt-border-l1)}
.${C}-queryview:hover{color:var(--jt-label-primary)}
.${C}-queryview[aria-pressed="true"]{background:var(--jt-interactive-bg-active);color:var(--jt-label-primary)}
.${C}-queryview:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:-2px}
.${C}-querytablewrap{width:max-content;min-width:100%;box-sizing:border-box;overflow:visible;border:1px solid var(--jt-border-l1);border-radius:5px;background:var(--jt-bg-base)}
.${C}-querytable{border-collapse:separate;border-spacing:0;width:max-content;min-width:100%;font-size:10.5px;line-height:1.5}
.${C}-querytable th{position:sticky;top:0;z-index:2;padding:4px 8px;border-bottom:1px solid var(--jt-border-l1);background:var(--jt-bg-layer-1);color:var(--jt-label-secondary);font-weight:600;text-align:left;white-space:nowrap}
.${C}-querytable td{max-width:280px;padding:3px 8px;border-bottom:1px solid var(--jt-border-l1);color:var(--jt-label-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;vertical-align:top}
.${C}-querytable tbody tr:last-child td{border-bottom:0}
.${C}-querytable tbody tr:hover td{background:var(--jt-bg-layer-2)}
.${C}-querytable td[data-missing="true"]{color:var(--jt-state-idle-primary)}
.${C}-querytable td[data-kind="number"]{font-variant-numeric:tabular-nums}
.${C}-querytable-path{display:inline-block;max-width:240px;padding:0;border:0;background:transparent;color:var(--jt-brand-primary);font:inherit;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;text-align:left;vertical-align:bottom;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer}
.${C}-querytable-path:hover{text-decoration:underline}
.${C}-querytable-path:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:1px}
.${C}-querytablenote{padding:3px 8px 1px;color:var(--jt-label-secondary);font-size:10.5px}
`);

    let envKey = null;
    const state = { query: '' };
    const listeners = new Set();
    const emit = () => {
      for (const listener of Array.from(listeners)) {
        try {
          listener();
        } catch (error) {
          /* ignore listener errors */
        }
      }
    };
    const store = {
      getQuery: () => state.query,
      setQuery(value) {
        const next = String(value == null ? '' : value);
        if (state.query !== next) {
          state.query = next;
          emit();
          core.patchState({ query: next });
        }
        if (next.trim()) store.open();
      },
      open() {
        if (core.results && typeof core.results.activate === 'function') {
          core.results.activate('query');
        }
      },
      subscribe(listener) {
        listeners.add(listener);
        return () => {
          listeners.delete(listener);
        };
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
      const [helpOpen, setHelpOpen] = useState(false);
      const rootRef = useRef(null);
      useEffect(() => store.refresh(), [context.storageKey]);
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
      return h(
        'div',
        { className: C + '-querybox', ref: rootRef },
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
        query
          ? h(
              'button',
              {
                type: 'button',
                className: C + '-queryclear',
                title: core.translate('qryClear'),
                'aria-label': core.translate('qryClear'),
                onClick: () => store.setQuery(''),
              },
              '×',
            )
          : null,
        h(
          'button',
          {
            type: 'button',
            className: C + '-queryhelp',
            'data-json-tree-query-help': 'true',
            title: core.translate('qryHelp'),
            'aria-label': core.translate('qryHelp'),
            'aria-haspopup': 'dialog',
            'aria-expanded': helpOpen ? 'true' : 'false',
            onClick: () => setHelpOpen((value) => !value),
          },
          h(
            'svg',
            {
              width: 12,
              height: 12,
              viewBox: '0 0 16 16',
              fill: 'none',
              'aria-hidden': true,
            },
            h('path', {
              d: 'M5.8 6.1a2.2 2.2 0 1 1 3.7 1.6c-.8.6-1.5 1.1-1.5 2.1',
              stroke: 'currentColor',
              strokeWidth: 1.5,
              strokeLinecap: 'round',
              strokeLinejoin: 'round',
            }),
            h('circle', { cx: 8, cy: 12.1, r: 0.85, fill: 'currentColor' }),
          ),
        ),
        helpOpen
          ? h(
              'div',
              {
                className: C + '-queryhelpbody',
                'data-json-tree-query-help-panel': 'true',
                role: 'dialog',
                'aria-label': core.translate('qryHelpTitle'),
              },
              h('div', { className: C + '-queryhelptitle' }, core.translate('qryHelpTitle')),
              h('div', { className: C + '-queryhelpintro' }, core.translate('qryHelpNote')),
              HELP_GROUPS.map((group) =>
                h(
                  'div',
                  { key: group.label, className: C + '-queryhelpgroup' },
                  h('span', { className: C + '-queryhelpname' }, core.translate(group.label)),
                  h(
                    'span',
                    { className: C + '-queryhelpexamples' },
                    group.items.map((item, index) =>
                      h(
                        'code',
                        {
                          key: index,
                          className: C + '-queryhelpcode',
                        },
                        item,
                      ),
                    ),
                  ),
                ),
              ),
              h(
                'div',
                {
                  className: C + '-queryhelpext',
                  'data-json-tree-query-help-ext': 'true',
                },
                h(
                  'div',
                  { className: C + '-queryhelptitle ' + C + '-queryhelpext-title' },
                  core.translate('qryHelpExt'),
                ),
                HELP_EXTENSIONS.map((extension) =>
                  h(
                    'div',
                    {
                      key: extension.id,
                      className: C + '-queryhelpextitem',
                      'data-query-help-ext': extension.id,
                    },
                    h('div', { className: C + '-queryhelpextname' }, core.translate(extension.title)),
                    h(
                      'div',
                      { className: C + '-queryhelpextsamples' },
                      extension.examples.map((code, index) =>
                        h(
                          'span',
                          { key: 'example-' + String(index), className: C + '-queryhelpitem' },
                          h(
                            'span',
                            {
                              className: C + '-queryhelpmark',
                              'data-mark': 'good',
                              'aria-hidden': 'true',
                            },
                            '✓',
                          ),
                          h(
                            'code',
                            {
                              className: C + '-queryhelpcode',
                              'data-query-help-example': 'true',
                              'aria-label': core.translate('qryHelpSupported') + ': ' + code,
                              title: core.translate('qryHelpSupported'),
                            },
                            code,
                          ),
                        ),
                      ),
                    ),
                    h('div', { className: C + '-queryhelptexthint' }, core.translate(extension.hint)),
                  ),
                ),
              ),
              h('div', { className: C + '-queryhelpnote' }, core.translate('qryHelpLimitsNote')),
            )
          : null,
      );
    }

    function QueryResultTree({ value, json }) {
      return h(CompactJsonTree, {
        value,
        ariaLabel: core.translate('qryTitle'),
        className: C + '-querytree',
        fallbackClassName: C + '-queryjson',
        fallbackText: json,
        nodeLimit: 50000,
        defaultOpenDepth: 1,
        treeAttributes: {
          'data-json-tree-query-json': 'true',
          'data-json-tree-query-tree': 'true',
        },
        fallbackAttributes: {
          'data-json-tree-query-json': 'true',
        },
      });
    }

    function queryTableCellText(value) {
      if (value === null) return 'null';
      if (typeof value === 'string') return JSON.stringify(value);
      if (typeof value === 'number' || typeof value === 'boolean') return String(value);
      try {
        const compact = JSON.stringify(value);
        return compact == null ? String(value) : compact;
      } catch (error) {
        return String(value);
      }
    }

    function queryTableCellTitle(value) {
      if (value === null) return 'null';
      if (typeof value === 'string') return value;
      if (typeof value === 'number' || typeof value === 'boolean') return String(value);
      try {
        const pretty = JSON.stringify(value, null, 2);
        return pretty == null ? String(value) : pretty;
      } catch (error) {
        return '';
      }
    }

    function queryTableCellKind(value) {
      if (value === null) return 'null';
      if (Array.isArray(value)) return 'array';
      return typeof value;
    }

    function QueryResultTable({ table }) {
      const head = h(
        'thead',
        null,
        h(
          'tr',
          null,
          h('th', { scope: 'col', 'data-query-table-path': 'true' }, core.translate('qryTablePath')),
          table.columns.map((column) =>
            h(
              'th',
              {
                key: column.id,
                scope: 'col',
                title: column.label,
                'data-query-table-column': column.label,
              },
              column.synthetic ? core.translate('qryTableValue') : column.label,
            ),
          ),
        ),
      );
      const body = h(
        'tbody',
        null,
        table.rows.map((row) =>
          h(
            'tr',
            {
              key: row.index,
              'data-query-table-row': String(row.index),
            },
            h(
              'td',
              null,
              h(
                'button',
                {
                  type: 'button',
                  className: C + '-querytable-path',
                  title: row.path || '$',
                  'data-query-path': row.path || '$',
                  onClick: () => core.selectPath(row.path || '$'),
                },
                row.path || '$',
              ),
            ),
            table.columns.map((column) => {
              if (!row.cells.has(column.id)) {
                return h('td', { key: column.id, 'data-missing': 'true' }, '—');
              }
              const value = row.cells.get(column.id);
              return h(
                'td',
                {
                  key: column.id,
                  title: queryTableCellTitle(value),
                  'data-kind': queryTableCellKind(value),
                },
                queryTableCellText(value),
              );
            }),
          ),
        ),
      );
      const notes = [];
      if (table.truncatedRows) notes.push(core.translate('qryTableRowsTruncated'));
      if (table.truncatedColumns) notes.push(core.translate('qryTableColsTruncated'));
      return h(
        'div',
        { className: C + '-querytableresult', 'data-json-tree-query-table': 'true' },
        h('div', { className: C + '-querytablewrap' }, h('table', { className: C + '-querytable' }, head, body)),
        notes.length
          ? h('div', { className: C + '-querytablenote', 'data-query-table-truncated': 'true' }, notes.join(' · '))
          : null,
      );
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
      const resultValue = useMemo(() => {
        if (!result || !result.ok) return [];
        return result.matches.slice(0, DISPLAY_LIMIT).map((match) => ({ path: match.path, value: match.value }));
      }, [result]);
      const table = useMemo(() => {
        if (!result || !result.ok) return null;
        return buildQueryTable(resultValue);
      }, [result, resultValue]);
      const [view, setView] = useState('tree');
      const title = core.translate('qryTitle');
      if (!result) {
        return h(ResultPanel, {
          id: 'query',
          title,
          empty: true,
          emptyText: core.translate('qryEmpty'),
          panelAttrs: { 'data-json-tree-query': 'true', 'data-query-empty': 'true' },
          bodyClassName: C + '-querybody',
        });
      }
      if (!result.ok) {
        return h(
          ResultPanel,
          {
            id: 'query',
            title,
            panelAttrs: { 'data-json-tree-query': 'true', 'data-query-error': 'true' },
            bodyClassName: C + '-querybody',
          },
          h(
            'div',
            { className: C + '-querymsg', 'data-error': 'true', role: 'alert' },
            core.translate('qryError') + ': ' + result.error,
          ),
        );
      }
      const matches = result.matches;
      const more = result.truncated || matches.length > DISPLAY_LIMIT;
      const showTable = view === 'table' && !!table;
      const json = JSON.stringify(resultValue, null, 2);
      const viewSwitch = table
        ? h(
            'span',
            { className: C + '-queryviews', role: 'group', 'aria-label': core.translate('qryViewLabel') },
            h(
              'button',
              {
                type: 'button',
                className: C + '-queryview',
                'data-json-tree-query-view': 'tree',
                'aria-pressed': showTable ? 'false' : 'true',
                onClick: () => setView('tree'),
              },
              core.translate('qryViewTree'),
            ),
            h(
              'button',
              {
                type: 'button',
                className: C + '-queryview',
                'data-json-tree-query-view': 'table',
                'aria-pressed': showTable ? 'true' : 'false',
                onClick: () => setView('table'),
              },
              core.translate('qryViewTable'),
            ),
          )
        : null;
      const summary = [
        h(
          'span',
          { key: 'matches', 'data-query-match-count': 'true' },
          matches.length + ' ' + core.translate('qryMatches'),
        ),
        showTable
          ? h(
              'span',
              { key: 'rows', 'data-query-table-rows': 'true' },
              table.rowCount + ' ' + core.translate('qryTableRows'),
            )
          : null,
        more ? h('span', { key: 'more' }, core.translate('qryTruncated')) : null,
      ];
      return h(
        ResultPanel,
        {
          id: 'query',
          title,
          summary,
          actions: viewSwitch,
          bodyClassName: C + '-querybody',
          panelAttrs: {
            'data-json-tree-query': 'true',
            'data-query-view': showTable ? 'table' : 'tree',
          },
        },
        matches.length === 0
          ? h('div', { className: C + '-querymsg', 'data-error': 'false' }, core.translate('qryNoMatch'))
          : showTable
            ? h(QueryResultTable, { table })
            : h(QueryResultTree, { value: resultValue, json }),
      );
    }

    function CopyJsonPathButton() {
      const [copied, setCopied] = useState(false);
      useEffect(() => {
        if (!copied) return undefined;
        const timer = setTimeout(() => setCopied(false), 1400);
        return () => clearTimeout(timer);
      }, [copied]);
      const label = core.translate('qryCopyPath');
      return h(
        'button',
        {
          type: 'button',
          className: C + '-copy',
          'data-json-tree-query-copy-jsonpath': 'true',
          title: label,
          'aria-label': label,
          onClick: () => {
            const path = asJsonPath(core.getSelectedPath());
            if (path && core.copy(path)) setCopied(true);
          },
        },
        copied ? core.translate('copied') : label,
      );
    }

    function GenerateJsonPathAction() {
      const selected = core.getSelectedNode();
      const selectedPath = core.getSelectedPath();
      const kind = selected && isScalarKind(selected.kind) ? selected.kind : '';
      const target = kind ? filterTarget(selectedPath) : null;
      const allowedOps = operatorsFor(kind);
      const fallbackOp = defaultOperator(kind);
      const [open, setOpen] = useState(false);
      const [operator, setOperator] = useState(fallbackOp);
      const [text, setText] = useState('');
      const [booleanText, setBooleanText] = useState(selected && selected.value === false ? 'false' : 'true');
      const [mode, setMode] = useState('value');
      const rootRef = useRef(null);

      useEffect(() => {
        setOpen(false);
        setOperator(defaultOperator(kind));
        setText('');
        setBooleanText(selected && selected.value === false ? 'false' : 'true');
        setMode('value');
      }, [selectedPath, kind]);

      useEffect(() => {
        if (!open) return undefined;
        const onPointer = (event) => {
          if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
        };
        const onKey = (event) => {
          if (event.key === 'Escape') setOpen(false);
        };
        document.addEventListener('mousedown', onPointer);
        document.addEventListener('keydown', onKey);
        return () => {
          document.removeEventListener('mousedown', onPointer);
          document.removeEventListener('keydown', onKey);
        };
      }, [open]);

      if (!target || !kind) return null;
      const activeOp = allowedOps.includes(operator) ? operator : fallbackOp;
      const literal = literalFor(kind, text, booleanText);
      const expression = literal == null ? '' : buildFilterExpression(target, activeOp, literal, mode);
      const invalidNumber = kind === 'number' && text.trim() !== '' && literal == null;
      const label = core.translate('qryGenerate');
      const valueInput =
        kind === 'number' || kind === 'string'
          ? h('input', {
              type: kind === 'number' ? 'number' : 'text',
              step: kind === 'number' ? 'any' : undefined,
              className: C + '-querygeninput',
              'data-json-tree-generate-value': 'true',
              'aria-label': core.translate('qryGenValue'),
              value: text,
              placeholder: core.translate(kind === 'number' ? 'qryGenNumberPlaceholder' : 'qryGenStringPlaceholder'),
              onChange: (event) => setText(event.target.value),
            })
          : kind === 'boolean'
            ? h(
                'select',
                {
                  className: C + '-querygenselect',
                  'data-json-tree-generate-value': 'true',
                  'aria-label': core.translate('qryGenValue'),
                  value: booleanText,
                  onChange: (event) => setBooleanText(event.target.value),
                },
                h('option', { value: 'true' }, 'true'),
                h('option', { value: 'false' }, 'false'),
              )
            : null;

      return h(
        'div',
        { className: C + '-querygen', ref: rootRef },
        h(
          'button',
          {
            type: 'button',
            className: C + '-copy',
            'data-json-tree-generate-jsonpath': 'true',
            title: label,
            'aria-label': label,
            'aria-haspopup': 'dialog',
            'aria-expanded': open ? 'true' : 'false',
            onClick: () => setOpen((value) => !value),
          },
          label,
        ),
        open
          ? h(
              'div',
              {
                className: C + '-querygenbody',
                'data-json-tree-generate-panel': 'true',
                role: 'dialog',
                'aria-label': label,
              },
              h('div', { className: C + '-querygentitle' }, label),
              h(
                'div',
                { className: C + '-querygenrow' },
                h('span', { className: C + '-querygenlabel' }, core.translate('qryGenOperator')),
                h(
                  'select',
                  {
                    className: C + '-querygenselect',
                    'data-json-tree-generate-op': 'true',
                    'aria-label': core.translate('qryGenOperator'),
                    value: activeOp,
                    onChange: (event) => setOperator(event.target.value),
                  },
                  allowedOps.map((op) => h('option', { key: op, value: op }, op)),
                ),
              ),
              valueInput
                ? h(
                    'div',
                    { className: C + '-querygenrow' },
                    h('span', { className: C + '-querygenlabel' }, core.translate('qryGenValue')),
                    valueInput,
                  )
                : null,
              invalidNumber
                ? h('div', { className: C + '-querygenerror' }, core.translate('qryGenValueInvalid'))
                : null,
              h(
                'div',
                { className: C + '-querygenrow' },
                h('span', { className: C + '-querygenlabel' }, core.translate('qryGenReturn')),
                h(
                  'div',
                  {
                    className: C + '-querygenmodes',
                    role: 'group',
                    'aria-label': core.translate('qryGenReturn'),
                  },
                  h(
                    'button',
                    {
                      type: 'button',
                      className: C + '-querygenmode',
                      'data-json-tree-generate-mode': 'value',
                      'aria-pressed': mode === 'value' ? 'true' : 'false',
                      onClick: () => setMode('value'),
                    },
                    core.translate('qryGenModeValue'),
                  ),
                  h(
                    'button',
                    {
                      type: 'button',
                      className: C + '-querygenmode',
                      'data-json-tree-generate-mode': 'element',
                      'aria-pressed': mode === 'element' ? 'true' : 'false',
                      onClick: () => setMode('element'),
                    },
                    core.translate('qryGenModeElement'),
                  ),
                ),
              ),
              h(
                'div',
                { className: C + '-querygenpreview' },
                h('div', { className: C + '-querygenlabel' }, core.translate('qryGenPreview')),
                h(
                  'code',
                  {
                    className: C + '-querygencode',
                    'data-json-tree-generate-preview': 'true',
                  },
                  expression || '—',
                ),
              ),
              h(
                'div',
                { className: C + '-querygenactions' },
                h(
                  'button',
                  {
                    type: 'button',
                    className: C + '-querygenbtn',
                    'data-json-tree-generate-cancel': 'true',
                    onClick: () => setOpen(false),
                  },
                  core.translate('qryGenCancel'),
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    className: C + '-querygenbtn',
                    'data-json-tree-generate-apply': 'true',
                    'data-primary': 'true',
                    disabled: !expression,
                    onClick: () => {
                      if (!expression) return;
                      if (typeof core.setFindMode === 'function') core.setFindMode('query');
                      store.setQuery(expression);
                      setOpen(false);
                    },
                  },
                  core.translate('qryGenApply'),
                ),
              ),
            )
          : null,
      );
    }

    const stopToolbar = core.toolbar.add({
      id: 'query-box',
      group: 'find',
      order: 20,
      collapsible: false,
      render: (context) => h(QueryBox, { key: context.storageKey || 'query', context }),
    });
    const stopPanel = core.results.add({
      id: 'query',
      order: 20,
      title: () => core.translate('qryTitle'),
      render: (context) => h(QueryPanel, { context }),
    });
    const stopFooter = core.footer.add({
      id: 'query-copy-jsonpath',
      when: () => !!core.getSelectedNode(),
      render: () => h(CopyJsonPathButton),
    });
    const stopGenerateFooter = core.footer.add({
      id: 'query-generate-jsonpath',
      when: () => {
        const node = core.getSelectedNode();
        return !!node && isScalarKind(node.kind) && !!filterTarget(core.getSelectedPath());
      },
      render: () => h(GenerateJsonPathAction),
    });
    return () => {
      try {
        stopToolbar();
      } catch (error) {
        /* ignore */
      }
      try {
        stopPanel();
      } catch (error) {
        /* ignore */
      }
      try {
        stopFooter();
      } catch (error) {
        /* ignore */
      }
      try {
        stopGenerateFooter();
      } catch (error) {
        /* ignore */
      }
      try {
        stopStyles();
      } catch (error) {
        /* ignore */
      }
      try {
        disposeLocale();
      } catch (error) {
        /* ignore */
      }
    };
  },
};
