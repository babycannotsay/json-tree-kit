/* query — bundled plugin: JSONPath-style structured query over the open document. */
import { parseQueryAst, rebaseQueryPath } from '../src/client/query-model.js';
import { isChineseLocale } from '../src/client/i18n.js';
import { readViewData, subscribeViewData } from '../src/client/view-bridge.js';
import { buildQueryTable } from '../src/models/query-table-model.js';
import { invertColumnsVisibility, resolveVisibleColumns, showAllColumns } from '../src/models/table-model.js';
import { nodePath } from '../src/models/tree-model.js';
import { createCompactJsonTree } from '../src/client/compact-json-tree.js';
import { ResultPanel } from '../src/client/result-kit.js';

const MESSAGES = {
  en: {
    qryLabel: 'Query',
    qryPlaceholder: 'JSONPath, e.g. $.items[?(@.price > 10)].name',
    qryTitle: 'JSONPath query',
    qryEmpty: 'Enter a JSONPath query in the toolbar to see results here.',
    qryMatches: 'matches',
    qryScopeDoc: 'Root: document',
    qryScopeTable: 'Root: current table',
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
    qryTableManageColumns: 'Columns',
    qryTableExpandedColumns: 'Expanded',
    qryTableExpandColumn: 'Expand column',
    qryTableCollapseColumn: 'Collapse column',
    qryTableCopyColumn: 'Copy column name',
    qryTableSearchColumns: 'Search columns',
    qryTableSelectAllColumns: 'Select all',
    qryTableInvertColumns: 'Invert selection',
    qryTableNoMatch: 'No matching columns',
    qryTableMore: 'More',
    qryTableHideColumn: 'Hide column',
    qryTableShowColumn: 'Show column',
    qryTableColumnUnreachable: 'Expand its parent column to show this column',
    qryClear: 'Clear query',
    qryCopyPath: 'Copy JSONPath',
    qryGenerate: 'Generate JSONPath',
    qryGenOperator: 'Operator',
    qryGenFunction: 'Function',
    qryGenFunctionNone: 'None',
    qryGenValue: 'Value',
    qryGenSource: 'Compare with',
    qryGenSourceLiteral: 'Value',
    qryGenSourceReference: 'Field reference',
    qryGenReference: 'Reference field',
    qryGenReferencePlaceholder: 'e.g. $.maxPrice or @.alias',
    qryGenReferenceInvalid: 'Enter a valid root or current-node path, e.g. $.maxPrice or @.alias',
    qryGenPattern: 'Pattern',
    qryGenRegexPlaceholder: 'e.g. /^Ada/i or ^Ada',
    qryGenRegexInvalid: 'Enter a valid regular expression and flags (i, m, s, u)',
    qryGenScope: 'Search scope',
    qryGenScopeArray: 'This array',
    qryGenScopeRecursive: 'Recursive descendants',
    qryGenNumberPlaceholder: 'e.g. 100',
    qryGenStringPlaceholder: 'Enter text to compare',
    qryGenValueInvalid: 'Enter a valid number',
    qryGenValues: 'Values',
    qryGenValuesPlaceholder: 'One value per line',
    qryGenValuesInvalid: 'Each line must be a valid number',
    qryGenReturn: 'Return',
    qryGenModeValue: 'Values only',
    qryGenModeElement: 'Whole elements',
    qryGenModeCustom: 'Custom field',
    qryGenReturnField: 'Return field',
    qryGenReturnPlaceholder: 'e.g. sub or sub.id',
    qryGenReturnInvalid: 'Enter a valid relative path, e.g. sub or sub.id',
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
    qryHelpNote:
      'Expressions start with $. Inside filters, @ is the current node and $ is the query root: the document root in the tree view, or the table node currently shown (including a drilled-down subtable) in a table view.',
    qryHelpSupported: 'Supported',
    qryHelpRegexTitle: 'Regex filters',
    qryHelpRegexHint:
      '=~ matches and !~ does not; the right side is /pattern/flags or a string pattern. Flags: i, m, s, u. Only string values match.',
    qryHelpInTitle: 'Set membership',
    qryHelpInHint:
      'Checks whether the left value equals an item in an array literal (["alpha","beta"]) or an array read from the document ($.allowed). The right side must be an array; literal elements may only be strings, numbers, booleans or null.',
    qryHelpFunctionTitle: 'Functions',
    qryHelpFunctionHint:
      'length works on strings, arrays and objects; count(query) counts the nodes selected by a query starting with @ or $, including duplicates. match tests the whole string and search tests a substring. value returns its argument; sum / min / max / avg aggregate numbers.',
    qryHelpRootRefTitle: 'Root reference inside filters',
    qryHelpRootRefHint:
      '$.maxPrice, $["key"] or $[0] reads from the query root (document root in the tree view, current table node in a table view); compare it with @ fields or pass it to a function.',
    qryHelpRecursiveTitle: 'Filters / indexes directly after ..',
    qryHelpRecursiveHint:
      'Put a filter, index, slice or union right after ..; it is applied to the node itself and every descendant.',
    qryHelpLimitsNote:
      'Limits: 2000 results / 50000 visits; the list shows at most 200. Functions, regex operators, in and the other syntax marked as extensions are viewer-specific additions, not part of RFC 9535. Unknown functions, invalid regexes, flags outside i/m/s/u and a non-array right side for in report an error.',
    qryHelpExt: 'Extended syntax (viewer-specific)',
    qryHelpCustomFunctions: 'Custom functions',
    qryHelpCustomHint: 'Registered custom functions appear below.',
  },
  zh: {
    qryLabel: '查询',
    qryPlaceholder: 'JSONPath，例如 $.items[?(@.price > 10)].name',
    qryTitle: 'JSONPath 查询',
    qryEmpty: '在顶部输入 JSONPath 查询后，在这里查看结果。',
    qryMatches: '个匹配',
    qryScopeDoc: '查询根：文档根',
    qryScopeTable: '查询根：当前表格',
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
    qryTableManageColumns: '列',
    qryTableExpandedColumns: '已展开',
    qryTableExpandColumn: '展开列',
    qryTableCollapseColumn: '折叠列',
    qryTableCopyColumn: '复制列名',
    qryTableSearchColumns: '搜索列',
    qryTableSelectAllColumns: '全选',
    qryTableInvertColumns: '反选',
    qryTableNoMatch: '没有匹配的列',
    qryTableMore: '更多',
    qryTableHideColumn: '隐藏列',
    qryTableShowColumn: '显示列',
    qryTableColumnUnreachable: '展开上级列后显示',
    qryClear: '清除查询',
    qryCopyPath: '复制 JSONPath',
    qryGenerate: '生成JSONPath',
    qryGenOperator: '运算符',
    qryGenFunction: '函数',
    qryGenFunctionNone: '不使用',
    qryGenValue: '比较值',
    qryGenSource: '比较对象',
    qryGenSourceLiteral: '值',
    qryGenSourceReference: '字段引用',
    qryGenReference: '引用字段',
    qryGenReferencePlaceholder: '例如 $.maxPrice 或 @.alias',
    qryGenReferenceInvalid: '请输入有效的根路径或当前节点路径，例如 $.maxPrice 或 @.alias',
    qryGenPattern: '正则表达式',
    qryGenRegexPlaceholder: '例如 /^Ada/i 或 ^Ada',
    qryGenRegexInvalid: '请输入有效的正则表达式和允许的标志（i、m、s、u）',
    qryGenScope: '搜索范围',
    qryGenScopeArray: '当前数组',
    qryGenScopeRecursive: '递归后代',
    qryGenNumberPlaceholder: '例如 100',
    qryGenStringPlaceholder: '输入要比较的文本',
    qryGenValueInvalid: '请输入有效的数字',
    qryGenValues: '值集合',
    qryGenValuesPlaceholder: '每行一个值',
    qryGenValuesInvalid: '每行都需要是有效数字',
    qryGenReturn: '返回内容',
    qryGenModeValue: '仅返回值',
    qryGenModeElement: '整个数组元素',
    qryGenModeCustom: '自定义字段',
    qryGenReturnField: '返回字段',
    qryGenReturnPlaceholder: '例如 sub 或 sub.id',
    qryGenReturnInvalid: '请输入有效的相对路径，例如 sub 或 sub.id',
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
    qryHelpNote:
      '表达式以 $ 开头；过滤器内 @ 指向当前节点，$ 指向查询根（树视图下为文档根，表格视图含子表下为当前表格节点）。',
    qryHelpSupported: '已支持',
    qryHelpRegexTitle: '正则过滤',
    qryHelpRegexHint:
      '=~ 匹配、!~ 不匹配；右侧写 /pattern/flags 或字符串模式。可用标志 i、m、s、u，仅字符串值参与匹配。',
    qryHelpInTitle: '集合成员判断',
    qryHelpInHint:
      '判断左侧值是否等于右侧数组中的某一项；右侧可写字面量数组（["alpha","beta"]）或文档中的数组路径（$.allowed）。右侧必须是数组，字面量元素只接受字符串、数字、布尔和 null。',
    qryHelpFunctionTitle: '函数',
    qryHelpFunctionHint:
      'length 接受字符串、数组或对象并返回其长度；count(查询) 返回以 @ 或 $ 开头的 JSONPath 查询选中的节点数（重复节点也计入）。match 要求整串匹配，search 匹配子串。value 返回参数值；sum / min / max / avg 聚合数字。',
    qryHelpRootRefTitle: '过滤器内引用根',
    qryHelpRootRefHint:
      '$.maxPrice、$["key"]、$[0] 读取查询根（树视图下为文档根，表格视图含子表下为当前表格节点）；可与 @ 字段比较，也可作为函数参数。',
    qryHelpRecursiveTitle: '递归后直接接过滤 / 下标',
    qryHelpRecursiveHint: '在 .. 后可直接写过滤、下标、切片或联合；它会对当前节点及其所有后代逐个应用该选择器。',
    qryHelpLimitsNote:
      '上限：2000 条结果 / 50000 次访问；列表最多显示 200 条。函数、正则运算符、in 及其他标记为扩展的语法属于本查看器的附加能力，不属于 RFC 9535 标准。未知函数、非法正则、i/m/s/u 之外的标志以及 in 右侧不是数组时会直接报错。',
    qryHelpExt: '扩展语法（查看器附加）',
    qryHelpCustomFunctions: '自定义函数',
    qryHelpCustomHint: '已注册的自定义函数见下方列表。',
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
  {
    label: 'qryHelpOperators',
    items: ['==', '!=', '<', '<=', '>', '>=', '=~', '!~', 'in', '&&', '||', '!', '( )'],
  },
  { label: 'qryHelpLiterals', items: ["'text'", '"text"', '10', '-1.5', 'true', 'false', 'null', '["a","b"]'] },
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
    examples: [
      'length(@.tags) > 0',
      '@.tags.length()',
      'count(@.tags[*]) == 2',
      'match(@.name, /^A.*/)',
      'search(@.name, /Ada/)',
      'value(@.tags) == value($.expected)',
      'sum(@.prices) >= 100',
      'avg(@.scores) > 60',
    ],
    hint: 'qryHelpFunctionHint',
  },
  {
    id: 'root-ref',
    title: 'qryHelpRootRefTitle',
    examples: ['@.price < $.maxPrice'],
    hint: 'qryHelpRootRefHint',
  },
  {
    id: 'in',
    title: 'qryHelpInTitle',
    examples: ['@.name in ["alpha","beta"]', '@.id in $.allowedIds'],
    hint: 'qryHelpInHint',
  },
  {
    id: 'recursive',
    title: 'qryHelpRecursiveTitle',
    examples: ['$..[?(@.price < 10)]', '$..[0]', '$..[0:2]'],
    hint: 'qryHelpRecursiveHint',
  },
];

function jsonPathFunctionArity(fn) {
  if (fn.maxArgs == null) return fn.minArgs === 0 ? '…' : fn.minArgs + '+';
  if (fn.minArgs === fn.maxArgs) return String(fn.minArgs);
  return fn.minArgs + '–' + fn.maxArgs;
}

function jsonPathFunctionDescription(fn) {
  const description = fn.description;
  if (!description) return '';
  if (typeof description === 'string') return description;
  return isChineseLocale() ? description.zh || description.en || '' : description.en || description.zh || '';
}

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

function operatorsFor(kind) {
  if (kind === 'string') return ['>', '>=', '<', '<=', '==', '!=', '=~', '!~', 'in'];
  if (kind === 'number') return ['>', '>=', '<', '<=', '==', '!=', 'in'];
  return ['==', '!='];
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

function inLiteralFor(kind, text) {
  const lines = String(text == null ? '' : text)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (!lines.length) return null;
  if (kind === 'number') {
    const numbers = [];
    for (const line of lines) {
      const number = Number(line);
      if (!Number.isFinite(number)) return null;
      if (!numbers.includes(number)) numbers.push(number);
    }
    return JSON.stringify(numbers);
  }
  return JSON.stringify(Array.from(new Set(lines)));
}

function displayReturnPath(relative) {
  if (!relative) return '';
  return relative.startsWith('.') ? relative.slice(1) : relative;
}

function normalizeReturnPath(input) {
  let text = String(input == null ? '' : input).trim();
  if (text.startsWith('@')) text = text.slice(1).trim();
  if (!text) return null;
  if (text[0] !== '.' && text[0] !== '[') text = '.' + text;
  return text;
}

function regexLiteralFor(input) {
  const source = String(input == null ? '' : input).trim();
  if (!source) return null;
  if (source.startsWith('/')) return source;
  let pattern = '';
  let inClass = false;
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (ch === '\\') {
      pattern += ch;
      if (i + 1 < source.length) pattern += source[++i];
      continue;
    }
    if (ch === '[') inClass = true;
    else if (ch === ']') inClass = false;
    pattern += ch === '/' && !inClass ? '\\/' : ch;
  }
  return '/' + pattern + '/';
}

function normalizeValueReference(input) {
  const text = String(input == null ? '' : input).trim();
  if (!text) return null;
  if (text[0] === '$' || text[0] === '@') return text;
  if (text[0] === '.' || text[0] === '[') return '$' + text;
  return '$.' + text;
}

const GENERATOR_NUMBER_FUNCTIONS = new Set(['length', 'sum', 'min', 'max', 'avg']);

function isGeneratorPredicateFunction(name) {
  return name === 'match' || name === 'search';
}

function isNumericAggregateValue(value) {
  if (typeof value === 'number') return Number.isFinite(value);
  if (!Array.isArray(value)) return false;
  return value.every(isNumericAggregateValue);
}

function generatorFunctionsFor(kind, value) {
  if (kind === 'string') return ['length', 'match', 'search', 'value'];
  if (kind === 'number') return ['value', 'sum', 'min', 'max', 'avg'];
  if (kind === 'boolean' || kind === 'null') return ['value'];
  if (kind === 'array') {
    return isNumericAggregateValue(value) ? ['length', 'sum', 'min', 'max', 'avg'] : ['length'];
  }
  if (kind === 'object') return ['length'];
  return [];
}

function defaultGeneratorFunction(kind) {
  return kind === 'array' || kind === 'object' ? 'length' : '';
}

function generatorResultKind(name, kind) {
  return GENERATOR_NUMBER_FUNCTIONS.has(name) ? 'number' : kind;
}

function buildFilterExpression(target, operator, rightOperand, returnSuffix, recursive, functionName) {
  const prefix = recursive ? target.prefix + '..' : target.prefix;
  let left;
  if (!functionName) left = target.relativeRef + ' ' + operator + ' ' + rightOperand;
  else if (isGeneratorPredicateFunction(functionName))
    left = functionName + '(' + target.relativeRef + ', ' + rightOperand + ')';
  else left = functionName + '(' + target.relativeRef + ') ' + operator + ' ' + rightOperand;
  return prefix + '[?(' + left + ')]' + returnSuffix;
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
.${C}-queryhelpfnname{display:flex;align-items:center;flex-wrap:wrap;gap:5px}
.${C}-queryhelpextsamples{display:flex;flex-wrap:wrap;gap:2px 8px;align-items:center;min-width:0}
.${C}-queryhelpitem{display:inline-flex;align-items:center;gap:3px;min-width:0;max-width:100%}
.${C}-queryhelpmark{flex:none;font-size:10px;line-height:1.2}
.${C}-queryhelpmark[data-mark="good"]{color:var(--jt-state-success-primary,#2da44e)}
.${C}-queryhelptexthint{font-size:10.5px;line-height:1.45;color:var(--jt-label-secondary)}
.${C}-queryhelpnote{margin-top:6px;padding-top:6px;border-top:1px solid var(--jt-border-l1);color:var(--jt-label-secondary);font-size:10.5px}
.${C}-querybody{padding:4px 6px 6px}
.${C}-queryscope{display:flex;align-items:baseline;gap:6px;margin:2px 0 4px;padding:3px 6px;border-radius:4px;background:var(--jt-bg-layer-2);color:var(--jt-label-secondary);font-size:10.5px;line-height:1.4;min-width:0}
.${C}-queryscope code{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--jt-label-primary);font-family:inherit}
.${C}-querytree{margin-top:0;padding:4px 0;border:1px solid var(--jt-border-l1);border-radius:5px;background:var(--jt-bg-base);overflow:hidden}
.${C}-querygen{position:relative;display:inline-flex;flex:none}
.${C}-querygenbody{position:absolute;bottom:calc(100% + 6px);right:0;z-index:40;width:min(340px,calc(100vw - 24px));padding:9px 10px;border:1px solid var(--jt-border-l1);border-radius:8px;background:var(--jt-bg-layer-1);box-shadow:0 8px 24px rgba(0,0,0,.18);color:var(--jt-label-primary);font-size:11px;line-height:1.45;text-align:left;white-space:normal}
.${C}-querygentitle{font-size:11.5px;font-weight:600;margin-bottom:6px}
.${C}-querygenrow{display:flex;align-items:center;gap:6px;margin:5px 0}
.${C}-querygenlabel{flex:none;width:68px;color:var(--jt-label-secondary)}
.${C}-querygenselect,.${C}-querygeninput{flex:1 1 auto;min-width:0;height:24px;padding:0 6px;border:1px solid var(--jt-border-l1);border-radius:5px;background:var(--jt-bg-base);color:var(--jt-label-primary);font:inherit;font-size:11px}
.${C}-querygenvalues{height:54px;min-height:54px;padding:4px 6px;line-height:1.4;resize:vertical}
.${C}-querygenselect:focus-visible,.${C}-querygeninput:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:1px}
.${C}-querygenhint{margin:-2px 0 4px 74px;color:var(--jt-label-secondary);font-size:10.5px;line-height:1.4}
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
.${C}-querytable-toolbar{display:flex;align-items:center;flex-wrap:wrap;gap:6px;padding:3px 0 5px;color:var(--jt-label-secondary);font-size:10.5px}
.${C}-qcolmanager-wrap{position:relative;display:inline-flex;flex:none}
.${C}-qcolmanager-btn{height:22px;padding:0 8px;border:1px solid var(--jt-border-l1);border-radius:4px;background:var(--jt-bg-base);color:var(--jt-label-primary);font:inherit;font-size:10.5px;cursor:pointer;white-space:nowrap}
.${C}-qcolmanager-btn:hover{background:var(--jt-bg-layer-2)}
.${C}-qcolmanager-btn:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:1px}
.${C}-qcolmanager{position:absolute;top:calc(100% + 4px);left:0;z-index:12;display:flex;flex-direction:column;gap:6px;box-sizing:border-box;width:min(360px,80vw);max-height:min(420px,60vh);padding:8px;border:1px solid var(--jt-border-l1);border-radius:6px;background:var(--jt-bg-base);box-shadow:0 6px 18px rgba(0,0,0,.18);color:var(--jt-label-primary);font-size:11px;white-space:normal}
.${C}-qcolmanager-search{flex:none;box-sizing:border-box;width:100%;height:24px;border:1px solid var(--jt-border-l1);border-radius:4px;background:var(--jt-bg-base);color:var(--jt-label-primary);font:inherit;font-size:11px;padding:2px 6px}
.${C}-qcolmanager-search:focus{outline:2px solid var(--jt-brand-primary);outline-offset:-1px}
.${C}-qcolmanager-bulk{flex:none;display:flex;gap:4px}
.${C}-qcolmanager-bulk-btn{flex:1 1 0;height:22px;padding:0 8px;border:1px solid var(--jt-border-l1);border-radius:4px;background:var(--jt-bg-base);color:var(--jt-label-primary);font:inherit;font-size:10.5px;cursor:pointer;white-space:nowrap}
.${C}-qcolmanager-bulk-btn:not(:disabled):hover{background:var(--jt-bg-layer-2)}
.${C}-qcolmanager-bulk-btn:disabled{opacity:.45;cursor:default}
.${C}-qcolmanager-bulk-btn:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:1px}
.${C}-qcolmanager-list{flex:1 1 auto;min-height:0;overflow:auto;display:flex;flex-direction:column;gap:1px}
.${C}-qcolmanager-empty{padding:8px 4px;color:var(--jt-label-tertiary)}
.${C}-qcolmanager-item{display:flex;align-items:center;gap:4px;min-width:0;padding:2px 4px;border-radius:4px}
.${C}-qcolmanager-item:hover{background:var(--jt-bg-layer-2)}
.${C}-qcolmanager-item[data-reachable="false"] .${C}-qcolmanager-label{color:var(--jt-label-tertiary)}
.${C}-qcolmanager-toggle,.${C}-qcolmanager-copy{flex:none;display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;padding:0;border:0;border-radius:4px;background:transparent;color:var(--jt-label-tertiary);font:inherit;font-size:10px;line-height:1;cursor:pointer}
.${C}-qcolmanager-toggle:hover,.${C}-qcolmanager-copy:hover{color:var(--jt-label-primary);background:var(--jt-bg-layer-2)}
.${C}-qcolmanager-toggle:focus-visible,.${C}-qcolmanager-copy:focus-visible{outline:1px solid var(--jt-brand-primary);outline-offset:-1px}
.${C}-qcolmanager-spacer{flex:none;display:inline-block;width:20px;height:20px}
.${C}-qcolmanager-check{flex:none;margin:0;accent-color:var(--jt-brand-primary)}
.${C}-qcolmanager-label{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:10.5px;text-align:left}
.${C}-querytable-expanded{display:flex;align-items:center;flex-wrap:wrap;gap:4px;min-width:0;font-size:10px;color:var(--jt-label-tertiary)}
.${C}-querytable-expanded-chip{display:inline-flex;align-items:center;gap:3px;max-width:240px;padding:1px 6px;border:1px solid var(--jt-border-l1);border-radius:10px;background:var(--jt-bg-layer-2);color:var(--jt-label-secondary);font:inherit;font-size:10px;line-height:16px;cursor:pointer;white-space:nowrap}
.${C}-querytable-expanded-chip:hover{color:var(--jt-label-primary);border-color:var(--jt-brand-primary)}
.${C}-querytable-expanded-chip:focus-visible{outline:1px solid var(--jt-brand-primary);outline-offset:1px}
.${C}-querytable-expanded-x{font-size:11px;line-height:1;color:var(--jt-label-tertiary)}
.${C}-querytable-th-inner{display:flex;align-items:center;gap:3px;min-width:0}
.${C}-querytable-th-label{min-width:0}
.${C}-querytable-th-label-btn{padding:0;border:0;background:transparent;color:inherit;font:inherit;font-weight:600;line-height:inherit;cursor:pointer;text-align:left;white-space:nowrap}
.${C}-querytable-th-label-btn:hover{color:var(--jt-label-primary);text-decoration:underline}
.${C}-querytable-th-label-btn:focus-visible{outline:1px solid var(--jt-brand-primary);outline-offset:1px}
.${C}-querytable-th-expand,.${C}-querytable-th-copy{flex:none;display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;padding:0;border:0;border-radius:4px;background:transparent;color:var(--jt-label-tertiary);font:inherit;font-size:11px;line-height:1;cursor:pointer}
.${C}-querytable-th-expand{width:22px;height:22px;color:var(--jt-label-secondary);font-size:12px}
.${C}-querytable-th-expand:hover,.${C}-querytable-th-copy:hover{color:var(--jt-label-primary);background:var(--jt-bg-layer-2)}
.${C}-querytable-th-expand:focus-visible,.${C}-querytable-th-copy:focus-visible{outline:1px solid var(--jt-brand-primary);outline-offset:-1px}
.${C}-querytable-th-expand::before{content:'▸';font-size:12px;line-height:1}
.${C}-querytable-th-expand[aria-expanded="true"]::before{content:'▾'}
.${C}-querytable-th-expand[aria-expanded="true"]{color:var(--jt-brand-primary)}
.${C}-querytable-th-copy::before{content:'⧉';font-size:11px;line-height:1}
.${C}-querytable-th-copy-done{font-size:11px;line-height:1}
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
.${C}-querytable-toolbar{display:flex;align-items:center;flex-wrap:wrap;gap:6px;padding:3px 0 5px;color:var(--jt-label-secondary);font-size:10.5px}
.${C}-qcolmanager-wrap{position:relative;display:inline-flex;flex:none}
.${C}-qcolmanager-btn{height:22px;padding:0 8px;border:1px solid var(--jt-border-l1);border-radius:4px;background:var(--jt-bg-base);color:var(--jt-label-primary);font:inherit;font-size:10.5px;cursor:pointer;white-space:nowrap}
.${C}-qcolmanager-btn:hover{background:var(--jt-bg-layer-2)}
.${C}-qcolmanager-btn:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:1px}
.${C}-qcolmanager{position:absolute;top:calc(100% + 4px);left:0;z-index:12;display:flex;flex-direction:column;gap:6px;box-sizing:border-box;width:min(360px,80vw);max-height:min(420px,60vh);padding:8px;border:1px solid var(--jt-border-l1);border-radius:6px;background:var(--jt-bg-base);box-shadow:0 6px 18px rgba(0,0,0,.18);color:var(--jt-label-primary);font-size:11px;white-space:normal}
.${C}-qcolmanager-search{flex:none;box-sizing:border-box;width:100%;height:24px;border:1px solid var(--jt-border-l1);border-radius:4px;background:var(--jt-bg-base);color:var(--jt-label-primary);font:inherit;font-size:11px;padding:2px 6px}
.${C}-qcolmanager-search:focus{outline:2px solid var(--jt-brand-primary);outline-offset:-1px}
.${C}-qcolmanager-bulk{flex:none;display:flex;gap:4px}
.${C}-qcolmanager-bulk-btn{flex:1 1 0;height:22px;padding:0 8px;border:1px solid var(--jt-border-l1);border-radius:4px;background:var(--jt-bg-base);color:var(--jt-label-primary);font:inherit;font-size:10.5px;cursor:pointer;white-space:nowrap}
.${C}-qcolmanager-bulk-btn:not(:disabled):hover{background:var(--jt-bg-layer-2)}
.${C}-qcolmanager-bulk-btn:disabled{opacity:.45;cursor:default}
.${C}-qcolmanager-bulk-btn:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:1px}
.${C}-qcolmanager-list{flex:1 1 auto;min-height:0;overflow:auto;display:flex;flex-direction:column;gap:1px}
.${C}-qcolmanager-empty{padding:8px 4px;color:var(--jt-label-tertiary)}
.${C}-qcolmanager-item{display:flex;align-items:center;gap:4px;min-width:0;padding:2px 4px;border-radius:4px}
.${C}-qcolmanager-item:hover{background:var(--jt-bg-layer-2)}
.${C}-qcolmanager-item[data-reachable="false"] .${C}-qcolmanager-label{color:var(--jt-label-tertiary)}
.${C}-qcolmanager-toggle,.${C}-qcolmanager-copy{flex:none;display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;padding:0;border:0;border-radius:4px;background:transparent;color:var(--jt-label-tertiary);font:inherit;font-size:10px;line-height:1;cursor:pointer}
.${C}-qcolmanager-toggle:hover,.${C}-qcolmanager-copy:hover{color:var(--jt-label-primary);background:var(--jt-bg-layer-2)}
.${C}-qcolmanager-toggle:focus-visible,.${C}-qcolmanager-copy:focus-visible{outline:1px solid var(--jt-brand-primary);outline-offset:-1px}
.${C}-qcolmanager-spacer{flex:none;display:inline-block;width:20px;height:20px}
.${C}-qcolmanager-check{flex:none;margin:0;accent-color:var(--jt-brand-primary)}
.${C}-qcolmanager-label{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:10.5px;text-align:left}
.${C}-querytable-expanded{display:flex;align-items:center;flex-wrap:wrap;gap:4px;min-width:0;font-size:10px;color:var(--jt-label-tertiary)}
.${C}-querytable-expanded-chip{display:inline-flex;align-items:center;gap:3px;max-width:240px;padding:1px 6px;border:1px solid var(--jt-border-l1);border-radius:10px;background:var(--jt-bg-layer-2);color:var(--jt-label-secondary);font:inherit;font-size:10px;line-height:16px;cursor:pointer;white-space:nowrap}
.${C}-querytable-expanded-chip:hover{color:var(--jt-label-primary);border-color:var(--jt-brand-primary)}
.${C}-querytable-expanded-chip:focus-visible{outline:1px solid var(--jt-brand-primary);outline-offset:1px}
.${C}-querytable-expanded-x{font-size:11px;line-height:1;color:var(--jt-label-tertiary)}
.${C}-querytable-th-inner{display:flex;align-items:center;gap:2px;min-width:0}
.${C}-querytable-th-label{min-width:0}
.${C}-querytable-th-expand,.${C}-querytable-th-copy{flex:none;display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;padding:0;border:0;border-radius:4px;background:transparent;color:var(--jt-label-tertiary);font:inherit;font-size:11px;line-height:1;cursor:pointer}
.${C}-querytable-th-expand:hover,.${C}-querytable-th-copy:hover{color:var(--jt-label-primary);background:var(--jt-bg-layer-2)}
.${C}-querytable-th-expand:focus-visible,.${C}-querytable-th-copy:focus-visible{outline:1px solid var(--jt-brand-primary);outline-offset:-1px}
.${C}-querytable-th-expand::before{content:'▸';font-size:10px;line-height:1}
.${C}-querytable-th-expand[aria-expanded="true"]::before{content:'▾'}
.${C}-querytable-th-copy::before{content:'⧉';font-size:11px;line-height:1}
.${C}-querytable-th-copy-done{font-size:11px;line-height:1}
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

    function useJsonPathRevision() {
      const [, forceRender] = useState(0);
      useEffect(() => core.jsonpath.subscribe(() => forceRender((value) => value + 1)), []);
    }

    /* While a table view is active its active pane (the drilled subtable,
       when there is one) publishes the node it shows. Re-render whenever that
       registration changes so `$` follows the current table. */
    function useTableViewData(tree) {
      const [, forceRender] = useState(0);
      useEffect(() => subscribeViewData(() => forceRender((value) => value + 1)), []);
      return readViewData(tree, 'table');
    }

    function QueryBox({ context }) {
      const query = useQuery();
      useJsonPathRevision();
      const [helpOpen, setHelpOpen] = useState(false);
      const customFunctions = core.jsonpath.listFunctions().filter((fn) => !fn.builtin);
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
                    h(
                      'div',
                      { className: C + '-queryhelptexthint' },
                      core.translate(extension.hint),
                      extension.id === 'function' && customFunctions.length
                        ? ' ' + core.translate('qryHelpCustomHint')
                        : '',
                    ),
                  ),
                ),
              ),
              customFunctions.length
                ? h(
                    'div',
                    {
                      className: C + '-queryhelpext',
                      'data-json-tree-query-help-functions': 'true',
                    },
                    h(
                      'div',
                      { className: C + '-queryhelptitle ' + C + '-queryhelpext-title' },
                      core.translate('qryHelpCustomFunctions'),
                    ),
                    customFunctions.map((fn) =>
                      h(
                        'div',
                        {
                          key: 'function-' + fn.name,
                          className: C + '-queryhelpextitem',
                          'data-query-help-function': fn.name,
                        },
                        h(
                          'div',
                          { className: C + '-queryhelpfnname' },
                          h(
                            'code',
                            { className: C + '-queryhelpcode' },
                            fn.name + '(' + jsonPathFunctionArity(fn) + ')',
                          ),
                        ),
                        jsonPathFunctionDescription(fn)
                          ? h('div', { className: C + '-queryhelptexthint' }, jsonPathFunctionDescription(fn))
                          : null,
                        fn.example
                          ? h(
                              'div',
                              { className: C + '-queryhelpextsamples' },
                              h(
                                'code',
                                {
                                  className: C + '-queryhelpcode',
                                  'data-query-help-function-example': 'true',
                                },
                                fn.example,
                              ),
                            )
                          : null,
                      ),
                    ),
                  )
                : null,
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
      const [hidden, setHidden] = useState(() => new Set());
      const [expanded, setExpanded] = useState(() => new Set());
      const [managerOpen, setManagerOpen] = useState(false);
      const [managerQuery, setManagerQuery] = useState('');
      const [managerLimit, setManagerLimit] = useState(200);
      const [copiedColumn, setCopiedColumn] = useState(null);
      const managerRef = useRef(null);
      const managerInputRef = useRef(null);
      const copiedTimerRef = useRef(null);
      const byId = useMemo(() => {
        const map = new Map();
        for (const column of table.columns) map.set(column.id, column);
        return map;
      }, [table]);
      const layout = useMemo(
        () => resolveVisibleColumns(table.columns, { hidden, expanded }),
        [table, hidden, expanded],
      );
      const reachableIds = useMemo(() => new Set(layout.reachable.map((column) => column.id)), [layout]);
      const expandedColumns = layout.reachable.filter((column) => column.hasChildren && expanded.has(column.id));
      const managerMatches = useMemo(() => {
        const needle = managerQuery.trim().toLowerCase();
        if (needle) {
          const included = new Set();
          for (const column of table.columns) {
            if (!column.label.toLowerCase().includes(needle)) continue;
            included.add(column.id);
            let parentId = column.parentId;
            while (parentId != null) {
              included.add(parentId);
              const parent = byId.get(parentId);
              parentId = parent ? parent.parentId : null;
            }
          }
          return table.columns.filter((column) => included.has(column.id));
        }
        return table.columns.filter((column) => {
          let parentId = column.parentId;
          while (parentId != null) {
            if (!expanded.has(parentId)) return false;
            const parent = byId.get(parentId);
            parentId = parent ? parent.parentId : null;
          }
          return true;
        });
      }, [table, byId, managerQuery, expanded]);
      const managerScope = useMemo(() => {
        const needle = managerQuery.trim().toLowerCase();
        if (!needle) return managerMatches;
        return managerMatches.filter((column) => column.label.toLowerCase().includes(needle));
      }, [managerMatches, managerQuery]);
      const managerAllShown = useMemo(() => {
        if (managerScope.length === 0) return false;
        return managerScope.every((column) => reachableIds.has(column.id) && !hidden.has(column.id));
      }, [managerScope, reachableIds, hidden]);

      useEffect(() => {
        const ids = new Set(table.columns.map((column) => column.id));
        setHidden((previous) => {
          const next = new Set();
          for (const id of previous) if (ids.has(id)) next.add(id);
          return next.size === previous.size ? previous : next;
        });
        setExpanded((previous) => {
          const next = new Set();
          for (const id of previous) {
            const column = ids.has(id) ? table.columns.find((entry) => entry.id === id) : null;
            if (column && column.hasChildren) next.add(id);
          }
          return next.size === previous.size ? previous : next;
        });
        setManagerOpen(false);
        setManagerQuery('');
        setManagerLimit(200);
      }, [table]);

      useEffect(() => {
        if (!managerOpen) return undefined;
        const onPointerDown = (event) => {
          const wrap = managerRef.current;
          if (wrap && event && event.target && !wrap.contains(event.target)) setManagerOpen(false);
        };
        const onKeyDown = (event) => {
          if (event && event.key === 'Escape') {
            event.stopPropagation();
            setManagerOpen(false);
          }
        };
        document.addEventListener('mousedown', onPointerDown, true);
        document.addEventListener('keydown', onKeyDown);
        if (managerInputRef.current && typeof managerInputRef.current.focus === 'function') {
          managerInputRef.current.focus();
        }
        return () => {
          document.removeEventListener('mousedown', onPointerDown, true);
          document.removeEventListener('keydown', onKeyDown);
        };
      }, [managerOpen]);

      useEffect(
        () => () => {
          if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
        },
        [],
      );

      const toggleExpanded = (id) => {
        setExpanded((previous) => {
          const next = new Set(previous);
          if (next.has(id)) next.delete(id);
          else next.add(id);
          return next;
        });
      };
      const setColumnVisible = (id, visible) => {
        if (visible) {
          setHidden((previous) => {
            if (!previous.has(id)) return previous;
            const next = new Set(previous);
            next.delete(id);
            return next;
          });
          setExpanded((previous) => {
            let next = null;
            let parentId = byId.get(id) ? byId.get(id).parentId : null;
            while (parentId != null) {
              if (!previous.has(parentId)) {
                if (!next) next = new Set(previous);
                next.add(parentId);
              }
              const parent = byId.get(parentId);
              parentId = parent ? parent.parentId : null;
            }
            return next || previous;
          });
        } else {
          setHidden((previous) => {
            if (previous.has(id)) return previous;
            const next = new Set(previous);
            next.add(id);
            return next;
          });
        }
      };
      const copyColumnName = (id) => {
        const column = byId.get(id);
        if (!column || !core.copy(column.label)) return;
        setCopiedColumn(id);
        if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
        copiedTimerRef.current = setTimeout(() => setCopiedColumn(null), 1200);
      };
      const selectAllManagerColumns = () => {
        const next = showAllColumns(
          table.columns,
          { hidden, expanded },
          managerScope.map((column) => column.id),
        );
        setHidden(next.hidden);
        setExpanded(next.expanded);
      };
      const invertManagerColumns = () => {
        const next = invertColumnsVisibility(
          table.columns,
          { hidden, expanded },
          managerScope.map((column) => column.id),
        );
        setHidden(next.hidden);
        setExpanded(next.expanded);
      };

      const managerPanel = managerOpen
        ? h(
            'div',
            {
              className: C + '-qcolmanager',
              role: 'dialog',
              'aria-label': core.translate('qryTableManageColumns'),
              'data-query-col-manager-popover': 'true',
            },
            [
              h('input', {
                key: 'search',
                ref: managerInputRef,
                type: 'search',
                className: C + '-qcolmanager-search',
                value: managerQuery,
                placeholder: core.translate('qryTableSearchColumns'),
                'aria-label': core.translate('qryTableSearchColumns'),
                'data-query-col-manager-search': 'true',
                spellCheck: false,
                autoComplete: 'off',
                onChange: (event) => {
                  setManagerQuery(event && event.target ? String(event.target.value) : '');
                  setManagerLimit(200);
                },
              }),
              managerScope.length === 0
                ? null
                : h('div', { key: 'bulk', className: C + '-qcolmanager-bulk' }, [
                    h(
                      'button',
                      {
                        key: 'all',
                        type: 'button',
                        className: C + '-qcolmanager-bulk-btn',
                        'data-query-col-manager-select-all': 'true',
                        disabled: managerAllShown,
                        onClick: selectAllManagerColumns,
                      },
                      core.translate('qryTableSelectAllColumns'),
                    ),
                    h(
                      'button',
                      {
                        key: 'invert',
                        type: 'button',
                        className: C + '-qcolmanager-bulk-btn',
                        'data-query-col-manager-invert': 'true',
                        onClick: invertManagerColumns,
                      },
                      core.translate('qryTableInvertColumns'),
                    ),
                  ]),
              managerMatches.length === 0
                ? h('div', { key: 'empty', className: C + '-qcolmanager-empty' }, core.translate('qryTableNoMatch'))
                : h(
                    'div',
                    { key: 'list', className: C + '-qcolmanager-list' },
                    managerMatches.slice(0, managerLimit).map((column) => {
                      const isHidden = hidden.has(column.id);
                      const isReachable = reachableIds.has(column.id);
                      const isExpanded = expanded.has(column.id);
                      const isShown = isReachable && !isHidden;
                      const toggleTitle = isExpanded
                        ? core.translate('qryTableCollapseColumn')
                        : core.translate('qryTableExpandColumn');
                      return h(
                        'div',
                        {
                          key: column.id,
                          className: C + '-qcolmanager-item',
                          'data-query-col-manager-id': column.id,
                          'data-hidden': isHidden ? 'true' : 'false',
                          'data-reachable': isReachable ? 'true' : 'false',
                          style: { paddingLeft: Math.min(column.depth - 1, 10) * 12 + 'px' },
                        },
                        [
                          column.hasChildren
                            ? h(
                                'button',
                                {
                                  key: 'toggle',
                                  type: 'button',
                                  className: C + '-qcolmanager-toggle',
                                  'data-query-col-manager-toggle': column.id,
                                  'aria-expanded': isExpanded ? 'true' : 'false',
                                  'aria-label': toggleTitle + ': ' + column.label,
                                  title: toggleTitle + ': ' + column.label,
                                  onClick: () => toggleExpanded(column.id),
                                },
                                isExpanded ? '▾' : '▸',
                              )
                            : h('span', {
                                key: 'toggle',
                                className: C + '-qcolmanager-spacer',
                                'aria-hidden': true,
                              }),
                          h('input', {
                            key: 'check',
                            type: 'checkbox',
                            className: C + '-qcolmanager-check',
                            checked: isShown,
                            'data-query-col-manager-visible': column.id,
                            'aria-label':
                              (isShown ? core.translate('qryTableHideColumn') : core.translate('qryTableShowColumn')) +
                              ': ' +
                              column.label,
                            onChange: (event) =>
                              setColumnVisible(column.id, !!(event && event.target && event.target.checked)),
                          }),
                          h(
                            'span',
                            {
                              key: 'label',
                              className: C + '-qcolmanager-label',
                              'data-query-col-manager-label': column.label,
                              title: isReachable
                                ? column.label
                                : column.label + ' — ' + core.translate('qryTableColumnUnreachable'),
                            },
                            column.synthetic ? core.translate('qryTableValue') : column.label,
                          ),
                          h(
                            'button',
                            {
                              key: 'copy',
                              type: 'button',
                              className: C + '-qcolmanager-copy',
                              'data-query-col-manager-copy': column.id,
                              title: core.translate('qryTableCopyColumn') + ': ' + column.label,
                              'aria-label': core.translate('qryTableCopyColumn') + ': ' + column.label,
                              onClick: () => copyColumnName(column.id),
                            },
                            copiedColumn === column.id ? '✓' : '⧉',
                          ),
                        ],
                      );
                    }),
                  ),
              managerMatches.length > managerLimit
                ? h(
                    'button',
                    {
                      key: 'more',
                      type: 'button',
                      className: C + '-qcolmanager-btn',
                      'data-query-col-manager-more': 'true',
                      onClick: () => setManagerLimit((value) => value + 200),
                    },
                    core.translate('qryTableMore'),
                  )
                : null,
            ],
          )
        : null;

      const toolbar = h(
        'div',
        { className: C + '-querytable-toolbar', 'data-query-table-toolbar': 'true' },
        h(
          'div',
          { className: C + '-qcolmanager-wrap', ref: managerRef },
          h(
            'button',
            {
              type: 'button',
              className: C + '-qcolmanager-btn',
              'data-query-table-column-manager': 'true',
              'aria-haspopup': 'dialog',
              'aria-expanded': managerOpen ? 'true' : 'false',
              title: core.translate('qryTableManageColumns'),
              onClick: () => setManagerOpen((open) => !open),
            },
            core.translate('qryTableManageColumns') + ' (' + layout.visible.length + '/' + table.columns.length + ')',
          ),
          managerPanel,
        ),
        expandedColumns.length
          ? h('div', { className: C + '-querytable-expanded', 'data-query-table-expanded': 'true' }, [
              h(
                'span',
                { key: 'label', className: C + '-querytable-expanded-label' },
                core.translate('qryTableExpandedColumns'),
              ),
              ...expandedColumns.map((column) =>
                h(
                  'button',
                  {
                    key: column.id,
                    type: 'button',
                    className: C + '-querytable-expanded-chip',
                    'data-collapse-column': column.id,
                    title: core.translate('qryTableCollapseColumn') + ': ' + column.label,
                    'aria-label': core.translate('qryTableCollapseColumn') + ': ' + column.label,
                    onClick: () => toggleExpanded(column.id),
                  },
                  [
                    h('span', { key: 'label' }, column.label),
                    h('span', { key: 'x', className: C + '-querytable-expanded-x', 'aria-hidden': true }, '×'),
                  ],
                ),
              ),
            ])
          : null,
      );

      const head = h(
        'thead',
        null,
        h(
          'tr',
          null,
          h('th', { scope: 'col', 'data-query-table-path': 'true' }, core.translate('qryTablePath')),
          layout.visible.map((column) =>
            h(
              'th',
              {
                key: column.id,
                scope: 'col',
                title: column.label,
                'data-query-table-column': column.label,
                'data-col-id': column.id,
                className: C + '-querytable-th',
              },
              h(
                'div',
                { className: C + '-querytable-th-inner' },
                column.hasChildren
                  ? h('button', {
                      type: 'button',
                      className: C + '-querytable-th-expand',
                      'data-col-expand': column.id,
                      'aria-expanded': expanded.has(column.id) ? 'true' : 'false',
                      'aria-label':
                        (expanded.has(column.id)
                          ? core.translate('qryTableCollapseColumn')
                          : core.translate('qryTableExpandColumn')) +
                        ': ' +
                        column.label,
                      title:
                        (expanded.has(column.id)
                          ? core.translate('qryTableCollapseColumn')
                          : core.translate('qryTableExpandColumn')) +
                        ': ' +
                        column.label,
                      onClick: (event) => {
                        if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
                        toggleExpanded(column.id);
                      },
                    })
                  : null,
                column.hasChildren
                  ? h(
                      'button',
                      {
                        type: 'button',
                        className: C + '-querytable-th-label ' + C + '-querytable-th-label-btn',
                        title:
                          (expanded.has(column.id)
                            ? core.translate('qryTableCollapseColumn')
                            : core.translate('qryTableExpandColumn')) +
                          ': ' +
                          column.label,
                        onClick: (event) => {
                          if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
                          toggleExpanded(column.id);
                        },
                      },
                      column.synthetic ? core.translate('qryTableValue') : column.label,
                    )
                  : h(
                      'span',
                      { className: C + '-querytable-th-label' },
                      column.synthetic ? core.translate('qryTableValue') : column.label,
                    ),
                h(
                  'button',
                  {
                    type: 'button',
                    className: C + '-querytable-th-copy',
                    'data-col-copy': column.id,
                    title: core.translate('qryTableCopyColumn') + ': ' + column.label,
                    'aria-label': core.translate('qryTableCopyColumn') + ': ' + column.label,
                    onClick: (event) => {
                      if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
                      copyColumnName(column.id);
                    },
                  },
                  copiedColumn === column.id ? h('span', { className: C + '-querytable-th-copy-done' }, '✓') : null,
                ),
              ),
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
            layout.visible.map((column) => {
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
      return h(
        'div',
        { className: C + '-querytableresult', 'data-json-tree-query-table': 'true' },
        toolbar,
        h('div', { className: C + '-querytablewrap' }, h('table', { className: C + '-querytable' }, head, body)),
        notes.length
          ? h('div', { className: C + '-querytablenote', 'data-query-table-truncated': 'true' }, notes.join(' · '))
          : null,
      );
    }

    function QueryPanel({ context }) {
      const query = useQuery();
      const jsonPathRevision = useJsonPathRevision();
      const tree = context.tree;
      const tableData = useTableViewData(tree);
      const tableNode =
        tree && tableData && typeof tableData.nodeId === 'number' && tree.nodes[tableData.nodeId]
          ? tree.nodes[tableData.nodeId]
          : null;
      const scopeNode = tableNode || (tree && tree.nodes ? tree.nodes[tree.rootId] : null);
      const rootValue = scopeNode ? scopeNode.value : undefined;
      const tableScope = !!tableNode;
      const scopePath = tableNode ? asJsonPath(nodePath(tree, tableNode)) : '$';
      const result = useMemo(() => {
        const expression = query.trim();
        if (!expression || !tree) return null;
        return core.jsonpath.evaluate(rootValue, expression);
      }, [query, rootValue, tree, jsonPathRevision]);
      const resultValue = useMemo(() => {
        if (!result || !result.ok) return [];
        return result.matches.slice(0, DISPLAY_LIMIT).map((match) => ({
          path: rebaseQueryPath(scopePath, match.path),
          value: match.value,
        }));
      }, [result, scopePath]);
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
      /* `$` is the document root in the tree view and the table node shown
         while a table view is active; state that scope next to the results
         so the same expression is never silently evaluated against another
         root. */
      const scopeBar = h(
        'div',
        {
          className: C + '-queryscope',
          'data-query-scope': tableScope ? 'table' : 'document',
          title: scopePath,
        },
        h('span', null, core.translate(tableScope ? 'qryScopeTable' : 'qryScopeDoc')),
        h('code', null, scopePath),
      );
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
        scopeBar,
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
      const kind = selected && selected.kind ? selected.kind : '';
      const target = kind ? filterTarget(selectedPath) : null;
      const availableFunctions = generatorFunctionsFor(kind, selected && selected.value);
      const defaultFunction = defaultGeneratorFunction(kind);
      const [open, setOpen] = useState(false);
      const [functionName, setFunctionName] = useState(defaultFunction);
      const [operator, setOperator] = useState(defaultOperator(generatorResultKind(defaultFunction, kind)));
      const [text, setText] = useState('');
      const [valuesText, setValuesText] = useState('');
      const [referenceText, setReferenceText] = useState('');
      const [rhsSource, setRhsSource] = useState('literal');
      const [recursive, setRecursive] = useState(false);
      const [returnText, setReturnText] = useState(() => displayReturnPath(target && target.relative));
      const [booleanText, setBooleanText] = useState(selected && selected.value === false ? 'false' : 'true');
      const [mode, setMode] = useState('value');
      const rootRef = useRef(null);

      useEffect(() => {
        setOpen(false);
        setFunctionName(defaultFunction);
        setOperator(defaultOperator(generatorResultKind(defaultFunction, kind)));
        setText('');
        setValuesText('');
        setReferenceText('');
        setRhsSource('literal');
        setRecursive(false);
        setReturnText(displayReturnPath(target && target.relative));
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
      const rawAllowed = kind !== 'array' && kind !== 'object';
      const activeFunction =
        availableFunctions.includes(functionName) || (rawAllowed && functionName === '')
          ? functionName
          : defaultFunction || availableFunctions[0] || '';
      const predicate = isGeneratorPredicateFunction(activeFunction);
      const effectiveKind = predicate ? 'string' : generatorResultKind(activeFunction, kind);
      const allowedOps = operatorsFor(effectiveKind);
      const fallbackOp = defaultOperator(effectiveKind);
      const activeOp = allowedOps.includes(operator) ? operator : fallbackOp;
      const usesSet = !predicate && activeOp === 'in';
      const usesPattern = predicate || activeOp === '=~' || activeOp === '!~';
      const usesReference = !predicate && !usesPattern && rhsSource === 'reference';
      const rightOperand = usesReference
        ? normalizeValueReference(referenceText)
        : usesPattern
          ? regexLiteralFor(text)
          : usesSet
            ? inLiteralFor(effectiveKind, valuesText)
            : literalFor(effectiveKind, text, booleanText);
      const returnSuffix =
        mode === 'element' ? '' : mode === 'value' ? target.relative : normalizeReturnPath(returnText);
      const parseGenerated = (value) =>
        typeof core.jsonpath.parse === 'function' ? core.jsonpath.parse(value) : parseQueryAst(value);
      const filterExpression =
        rightOperand == null
          ? ''
          : buildFilterExpression(target, activeOp, rightOperand, '', recursive, activeFunction);
      const filterOk = filterExpression !== '' && parseGenerated(filterExpression).ok;
      const returnOk =
        returnSuffix != null && parseGenerated(buildFilterExpression(target, '==', 'null', returnSuffix, recursive)).ok;
      let expression = '';
      if (filterOk && returnOk) {
        const candidate = buildFilterExpression(
          target,
          activeOp,
          rightOperand,
          returnSuffix,
          recursive,
          activeFunction,
        );
        if (parseGenerated(candidate).ok) expression = candidate;
      }
      const invalidNumber =
        !usesReference &&
        !usesPattern &&
        !usesSet &&
        effectiveKind === 'number' &&
        text.trim() !== '' &&
        rightOperand == null;
      const invalidValues =
        !usesReference && usesSet && effectiveKind === 'number' && valuesText.trim() !== '' && rightOperand == null;
      const invalidPattern = usesPattern && text.trim() !== '' && !filterOk;
      const invalidReference = usesReference && referenceText.trim() !== '' && !filterOk;
      const invalidReturn = mode === 'custom' && returnText.trim() !== '' && !returnOk;
      const label = core.translate('qryGenerate');
      const functionInfo =
        activeFunction && typeof core.jsonpath.listFunctions === 'function'
          ? core.jsonpath.listFunctions().find((entry) => entry.name === activeFunction)
          : null;
      const functionHint = functionInfo ? jsonPathFunctionDescription(functionInfo) : '';
      const changeFunction = (event) => {
        const next = event.target.value;
        const wasPredicate = predicate;
        const nextPredicate = isGeneratorPredicateFunction(next);
        const nextKind = nextPredicate ? 'string' : generatorResultKind(next, kind);
        setFunctionName(next);
        if (nextPredicate !== wasPredicate || nextKind !== effectiveKind) {
          setText('');
          if (nextKind !== effectiveKind) setValuesText('');
          if (!nextPredicate && !operatorsFor(nextKind).includes(operator)) {
            setOperator(defaultOperator(nextKind));
          }
        }
      };
      const valueInput = usesReference
        ? null
        : usesPattern
          ? h('input', {
              type: 'text',
              className: C + '-querygeninput',
              'data-json-tree-generate-value': 'true',
              'aria-label': core.translate('qryGenPattern'),
              'aria-invalid': invalidPattern ? 'true' : 'false',
              value: text,
              placeholder: core.translate('qryGenRegexPlaceholder'),
              onChange: (event) => setText(event.target.value),
            })
          : usesSet
            ? h('textarea', {
                className: C + '-querygeninput ' + C + '-querygenvalues',
                'data-json-tree-generate-values': 'true',
                'aria-label': core.translate('qryGenValues'),
                value: valuesText,
                placeholder: core.translate('qryGenValuesPlaceholder'),
                rows: 3,
                onChange: (event) => setValuesText(event.target.value),
              })
            : effectiveKind === 'number' || effectiveKind === 'string'
              ? h('input', {
                  type: effectiveKind === 'number' ? 'number' : 'text',
                  step: effectiveKind === 'number' ? 'any' : undefined,
                  className: C + '-querygeninput',
                  'data-json-tree-generate-value': 'true',
                  'aria-label': core.translate('qryGenValue'),
                  value: text,
                  placeholder: core.translate(
                    effectiveKind === 'number' ? 'qryGenNumberPlaceholder' : 'qryGenStringPlaceholder',
                  ),
                  onChange: (event) => setText(event.target.value),
                })
              : effectiveKind === 'boolean'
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
                h('span', { className: C + '-querygenlabel' }, core.translate('qryGenFunction')),
                h(
                  'select',
                  {
                    className: C + '-querygenselect',
                    'data-json-tree-generate-function': 'true',
                    'aria-label': core.translate('qryGenFunction'),
                    value: activeFunction,
                    onChange: changeFunction,
                  },
                  rawAllowed ? h('option', { value: '' }, core.translate('qryGenFunctionNone')) : null,
                  availableFunctions.map((name) => h('option', { key: name, value: name }, name)),
                ),
              ),
              functionHint
                ? h(
                    'div',
                    {
                      className: C + '-querygenhint',
                      'data-json-tree-generate-function-hint': 'true',
                    },
                    functionHint,
                  )
                : null,
              predicate
                ? null
                : h(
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
              !usesPattern
                ? h(
                    'div',
                    { className: C + '-querygenrow' },
                    h('span', { className: C + '-querygenlabel' }, core.translate('qryGenSource')),
                    h(
                      'div',
                      {
                        className: C + '-querygenmodes',
                        role: 'group',
                        'aria-label': core.translate('qryGenSource'),
                      },
                      h(
                        'button',
                        {
                          type: 'button',
                          className: C + '-querygenmode',
                          'data-json-tree-generate-source': 'literal',
                          'aria-pressed': rhsSource === 'literal' ? 'true' : 'false',
                          onClick: () => setRhsSource('literal'),
                        },
                        core.translate('qryGenSourceLiteral'),
                      ),
                      h(
                        'button',
                        {
                          type: 'button',
                          className: C + '-querygenmode',
                          'data-json-tree-generate-source': 'reference',
                          'aria-pressed': rhsSource === 'reference' ? 'true' : 'false',
                          onClick: () => setRhsSource('reference'),
                        },
                        core.translate('qryGenSourceReference'),
                      ),
                    ),
                  )
                : null,
              usesReference
                ? h(
                    'div',
                    { className: C + '-querygenrow' },
                    h('span', { className: C + '-querygenlabel' }, core.translate('qryGenReference')),
                    h('input', {
                      type: 'text',
                      className: C + '-querygeninput',
                      'data-json-tree-generate-reference': 'true',
                      'aria-label': core.translate('qryGenReference'),
                      'aria-invalid': invalidReference ? 'true' : 'false',
                      value: referenceText,
                      placeholder: core.translate('qryGenReferencePlaceholder'),
                      onChange: (event) => setReferenceText(event.target.value),
                    }),
                  )
                : null,
              valueInput
                ? h(
                    'div',
                    { className: C + '-querygenrow' },
                    h(
                      'span',
                      { className: C + '-querygenlabel' },
                      core.translate(usesPattern ? 'qryGenPattern' : usesSet ? 'qryGenValues' : 'qryGenValue'),
                    ),
                    valueInput,
                  )
                : null,
              invalidNumber
                ? h(
                    'div',
                    { className: C + '-querygenerror', 'data-json-tree-generate-value-error': 'true' },
                    core.translate('qryGenValueInvalid'),
                  )
                : invalidValues
                  ? h(
                      'div',
                      { className: C + '-querygenerror', 'data-json-tree-generate-values-error': 'true' },
                      core.translate('qryGenValuesInvalid'),
                    )
                  : invalidPattern
                    ? h(
                        'div',
                        { className: C + '-querygenerror', 'data-json-tree-generate-pattern-error': 'true' },
                        core.translate('qryGenRegexInvalid'),
                      )
                    : null,
              invalidReference
                ? h(
                    'div',
                    { className: C + '-querygenerror', 'data-json-tree-generate-reference-error': 'true' },
                    core.translate('qryGenReferenceInvalid'),
                  )
                : null,
              h(
                'div',
                { className: C + '-querygenrow' },
                h('span', { className: C + '-querygenlabel' }, core.translate('qryGenScope')),
                h(
                  'div',
                  {
                    className: C + '-querygenmodes',
                    role: 'group',
                    'aria-label': core.translate('qryGenScope'),
                  },
                  h(
                    'button',
                    {
                      type: 'button',
                      className: C + '-querygenmode',
                      'data-json-tree-generate-recursive': 'false',
                      'aria-pressed': recursive ? 'false' : 'true',
                      onClick: () => setRecursive(false),
                    },
                    core.translate('qryGenScopeArray'),
                  ),
                  h(
                    'button',
                    {
                      type: 'button',
                      className: C + '-querygenmode',
                      'data-json-tree-generate-recursive': 'true',
                      'aria-pressed': recursive ? 'true' : 'false',
                      onClick: () => setRecursive(true),
                    },
                    core.translate('qryGenScopeRecursive'),
                  ),
                ),
              ),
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
                  h(
                    'button',
                    {
                      type: 'button',
                      className: C + '-querygenmode',
                      'data-json-tree-generate-mode': 'custom',
                      'aria-pressed': mode === 'custom' ? 'true' : 'false',
                      onClick: () => setMode('custom'),
                    },
                    core.translate('qryGenModeCustom'),
                  ),
                ),
              ),
              mode === 'custom'
                ? h(
                    'div',
                    { className: C + '-querygenrow' },
                    h('span', { className: C + '-querygenlabel' }, core.translate('qryGenReturnField')),
                    h('input', {
                      type: 'text',
                      className: C + '-querygeninput',
                      'data-json-tree-generate-return-input': 'true',
                      'aria-label': core.translate('qryGenReturnField'),
                      'aria-invalid': invalidReturn ? 'true' : 'false',
                      value: returnText,
                      placeholder: core.translate('qryGenReturnPlaceholder'),
                      onChange: (event) => setReturnText(event.target.value),
                    }),
                  )
                : null,
              invalidReturn
                ? h(
                    'div',
                    { className: C + '-querygenerror', 'data-json-tree-generate-return-error': 'true' },
                    core.translate('qryGenReturnInvalid'),
                  )
                : null,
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
        return !!node && !!filterTarget(core.getSelectedPath());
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
