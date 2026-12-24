/* query — bundled plugin: JSONPath-style structured query over the open document. */
import { parseQueryAst, rebaseQueryPath } from '../src/client/query-model.js';
import { isChineseLocale } from '../src/client/i18n.js';
import { readViewData, subscribeViewData } from '../src/client/view-bridge.js';
import { QUERY_TABLE_MAX_ROWS, buildQueryTable } from '../src/models/query-table-model.js';
import { aggregateMatches, locateOriginalPath } from '../src/models/match-aggregate.js';
import { buildKeyTable } from '../src/models/key-table-model.js';
import { serializeForExport } from '../src/client/export-model.js';
import { EXPORT_FORMATS, deliverExportText, exportFileBase, exportFormatSpec } from '../src/client/export-kit.js';
import {
  invertColumnsVisibility,
  setColumnVisible as applyColumnVisibility,
  showAllColumns,
} from '../src/models/table-model.js';
import {
  ColumnExpandButton,
  ColumnManagerControl,
  TableSurface,
  columnManagerAttrs,
  columnTreeState,
} from '../src/client/table-kit.js';
import { cellValueKind, cellValueText, cellValueTitle, rawCellValueText } from '../src/models/cell-format.js';
import { nodePath } from '../src/models/tree-model.js';
import { toJsonPath } from '../src/models/json-path.js';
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
    qryPreviewTruncated:
      'The result is too large to render as a tree; showing the first {n} characters. Copy or export for the full result.',
    qryViewLabel: 'Result display',
    qryViewTree: 'Tree',
    qryViewTable: 'Table',
    qryMerge: 'Merge results',
    qryMergeTitle:
      'Rebuild matches into merged JSON by path; off shows the standard JSONPath list of matched paths and values',
    qryMergedRoot: 'Merged root',
    qryExportGroup: 'Result actions',
    qryExportToggle: 'Copy / Export',
    qryLocate: 'Reveal in tree',
    qryFormat: 'Format',
    qryFmtPretty: 'JSON (formatted)',
    qryFmtMin: 'JSON (minified)',
    qryFmtJsonl: 'JSONL (one value per line)',
    qryFmtNdjson: 'NDJSON',
    qryFmtCsv: 'CSV table',
    qryFmtTsv: 'TSV table',
    qryFmtYaml: 'YAML',
    qryFlatten: 'Flatten nested objects into columns',
    qryCopy: 'Copy',
    qryDownload: 'Export',
    qryCopied: 'Copied',
    qryDownloaded: 'Exported',
    qryDownloadFailedCopied: 'Download unavailable — copied to clipboard',
    qryExportFailed: 'Export failed',
    qryExportAll: 'Copy/Export includes all {n} evaluated matches.',
    qryExportAllTruncated: 'Copy/Export includes all {n} evaluated matches (the view shows the first {shown}).',
    qryExportEvaluatorTruncated: 'Evaluation reached its result limit; exported data may be incomplete.',
    qryCsvNeedsArray: 'CSV/TSV need an array result',
    qryNoMatchesToExport: 'No matches to copy or export',
    qryTableField: 'Field',
    qryNoRows: 'No rows to show',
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
    qryPreviewTruncated: '结果过大，无法逐节点展示；仅预览前 {n} 个字符，完整结果仍可复制或导出。',
    qryViewLabel: '结果展示方式',
    qryViewTree: '树',
    qryViewTable: '表格',
    qryMerge: '合并结果',
    qryMergeTitle: '按命中路径还原为合并后的 JSON；关闭时显示标准 JSONPath 的路径/值命中列表',
    qryMergedRoot: '合并起点',
    qryExportGroup: '结果操作',
    qryExportToggle: '复制 / 导出',
    qryLocate: '在树中定位',
    qryFormat: '格式',
    qryFmtPretty: 'JSON（格式化）',
    qryFmtMin: 'JSON（压缩）',
    qryFmtJsonl: 'JSONL（每行一个值）',
    qryFmtNdjson: 'NDJSON',
    qryFmtCsv: 'CSV 表格',
    qryFmtTsv: 'TSV 表格',
    qryFmtYaml: 'YAML',
    qryFlatten: '嵌套对象拍平为列',
    qryCopy: '复制',
    qryDownload: '导出',
    qryCopied: '已复制',
    qryDownloaded: '已导出',
    qryDownloadFailedCopied: '当前环境无法下载，已复制到剪贴板',
    qryExportFailed: '导出失败',
    qryExportAll: '复制/导出包含全部 {n} 条已求得命中。',
    qryExportAllTruncated: '复制/导出包含全部 {n} 条已求得命中（界面仅显示前 {shown} 条）。',
    qryExportEvaluatorTruncated: '求值已达到结果上限，复制/导出的数据可能不完整。',
    qryCsvNeedsArray: 'CSV/TSV 需要数组结果',
    qryNoMatchesToExport: '没有可复制或导出的命中',
    qryTableField: '字段',
    qryNoRows: '没有可展示的行',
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
const QUERY_DEBOUNCE_MS = 140;
const QUERY_PREVIEW_CHARS = 100000;
const QUERY_FORMAT_LABELS = {
  'json-pretty': 'qryFmtPretty',
  'json-min': 'qryFmtMin',
  jsonl: 'qryFmtJsonl',
  ndjson: 'qryFmtNdjson',
  csv: 'qryFmtCsv',
  tsv: 'qryFmtTsv',
  yaml: 'qryFmtYaml',
};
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
  if (!path) return null;
  const normalized = toJsonPath(path);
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
.${C}-previewnote{margin:0 0 4px;padding:5px 8px;border:1px solid var(--jt-border-l1);border-radius:5px;background:var(--jt-bg-layer-2);color:var(--jt-label-secondary);font-size:11px;line-height:1.5}
.${C}-querymsg{padding:6px 6px 4px;color:var(--jt-label-secondary)}
.${C}-querymsg[data-error="true"]{color:var(--jt-state-error-primary)}
.${C}-queryviews{flex:none;display:inline-flex;align-items:stretch;border:1px solid var(--jt-border-l1);border-radius:5px;overflow:hidden;background:var(--jt-bg-base)}
.${C}-queryview{height:20px;padding:0 8px;border:0;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:10.5px;line-height:20px;cursor:pointer;white-space:nowrap}
.${C}-queryview+.${C}-queryview{border-left:1px solid var(--jt-border-l1)}
.${C}-queryview:hover{color:var(--jt-label-primary)}
.${C}-queryview[aria-pressed="true"]{background:var(--jt-interactive-bg-active);color:var(--jt-label-primary)}
.${C}-queryview:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:-2px}
.${C}-querymerge{display:inline-flex;align-items:center;gap:3px;white-space:nowrap;cursor:pointer;user-select:none;color:var(--jt-label-secondary);font-size:10.5px;line-height:1.4}
.${C}-querymerge input{margin:0;accent-color:var(--jt-brand-primary)}
.${C}-querymerge input:disabled{cursor:default}
.${C}-queryactionsep{flex:none;width:1px;height:14px;background:var(--jt-border-l1)}
.${C}-queryexportmenu{position:relative;display:inline-flex;flex:none}
.${C}-queryexporttoggle{height:22px;padding:0 8px;border:1px solid var(--jt-border-l1);border-radius:4px;background:var(--jt-bg-base);color:var(--jt-label-secondary);font:inherit;font-size:10.5px;line-height:20px;cursor:pointer;white-space:nowrap}
.${C}-queryexporttoggle:hover,.${C}-queryexporttoggle[aria-expanded="true"]{color:var(--jt-label-primary);border-color:var(--jt-border-l2,var(--jt-border-l1))}
.${C}-queryexporttoggle:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:1px}
.${C}-queryexportpop{position:absolute;top:calc(100% + 6px);right:0;z-index:60;display:flex;flex-direction:column;gap:6px;box-sizing:border-box;width:min(320px,calc(100vw - 24px));padding:8px;border:1px solid var(--jt-border-l1);border-radius:8px;background:var(--jt-bg-layer-1);box-shadow:0 8px 24px rgba(0,0,0,.18);color:var(--jt-label-secondary);font-size:10.5px;line-height:1.4;text-align:left;white-space:normal}
.${C}-queryexportfield{display:flex;align-items:center;gap:6px;min-width:0}
.${C}-queryexportfield>span{flex:none;color:var(--jt-label-tertiary)}
.${C}-queryexportfield select{flex:1 1 130px;min-width:0;height:22px;border:1px solid var(--jt-border-l1);border-radius:4px;background:var(--jt-bg-base);color:var(--jt-label-primary);font:inherit;font-size:10.5px;padding:0 4px}
.${C}-queryexportrow{display:flex;align-items:center;flex-wrap:wrap;gap:4px 6px}
.${C}-queryformatcheck{display:inline-flex;align-items:center;gap:3px;white-space:nowrap;cursor:pointer;user-select:none}
.${C}-queryformatcheck input{margin:0;accent-color:var(--jt-brand-primary)}
.${C}-queryaction{height:22px;padding:0 8px;border:1px solid var(--jt-border-l1);border-radius:4px;background:transparent;color:var(--jt-label-secondary);font:inherit;font-size:10.5px;cursor:pointer;white-space:nowrap}
.${C}-queryaction:hover:not(:disabled){color:var(--jt-label-primary);border-color:var(--jt-border-l2,var(--jt-border-l1))}
.${C}-queryaction:disabled{opacity:.45;cursor:default}
.${C}-querymerge:focus-within,.${C}-queryaction:focus-visible,.${C}-queryexportfield select:focus-visible,.${C}-queryformatcheck:focus-within{outline:2px solid var(--jt-brand-primary);outline-offset:1px}
.${C}-queryexportstatus{color:var(--jt-label-secondary);overflow-wrap:anywhere}
.${C}-queryexportstatus[data-error="true"]{color:var(--jt-state-error-primary)}
.${C}-queryexportnote{color:var(--jt-label-tertiary);font-size:10px;line-height:1.4;overflow-wrap:anywhere}
@container (max-width:400px){.${C}-querymerge span{display:none}.${C}-queryexporttoggle{padding:0 6px}.${C}-queryactionsep{display:none}}
.${C}-querymergedinfo{display:inline-flex;align-items:baseline;gap:4px;margin-left:auto;min-width:0;color:var(--jt-label-secondary)}
.${C}-querymergedinfo code{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--jt-label-primary);font-family:inherit}
.${C}-querytable-error{color:var(--jt-state-error-primary)}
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
.${C}-querytable-cellbtn{display:inline-block;max-width:100%;padding:0;border:0;background:transparent;color:inherit;font:inherit;text-align:left;vertical-align:bottom;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer}
.${C}-querytable-cellbtn:hover{color:var(--jt-brand-primary);text-decoration:underline}
.${C}-querytable-cellbtn:focus-visible{outline:2px solid var(--jt-brand-primary);outline-offset:1px}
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
          /* Keep the JSONPath text out of the search box's saved `query`
             slot: the search plugin reloads that slot whenever the tree is
             rebuilt (for example after "Sort keys") and would run the
             expression as a literal text filter. */
          core.patchState({ jsonPathQuery: next });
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
        const next = saved && typeof saved.jsonPathQuery === 'string' ? saved.jsonPathQuery : '';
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

    /* Typing must not run the evaluator or rebuild the result tree: a prefix
       such as `$` or `$.items` can match a huge intermediate value. Keep the
       input immediate and only evaluate the expression once typing pauses.
       Clearing the query takes effect right away. */
    function useDebouncedQuery(query, delay) {
      const [debounced, setDebounced] = useState('');
      const empty = String(query).trim() === '';
      useEffect(() => {
        if (empty) {
          setDebounced('');
          return undefined;
        }
        if (query === debounced) return undefined;
        const timer = setTimeout(() => setDebounced(query), delay);
        return () => clearTimeout(timer);
      }, [query, debounced, delay, empty]);
      return empty ? '' : debounced;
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

    function QueryResultTree({ value }) {
      return h(CompactJsonTree, {
        value,
        ariaLabel: core.translate('qryTitle'),
        className: C + '-querytree',
        fallbackClassName: C + '-queryjson',
        fallbackTextLimit: QUERY_PREVIEW_CHARS,
        fallbackNote: core.translate('qryPreviewTruncated').replace('{n}', String(QUERY_PREVIEW_CHARS)),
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

    function QueryResultTable({ table }) {
      const [hidden, setHidden] = useState(() => new Set());
      const [expanded, setExpanded] = useState(() => new Set());
      const [managerOpen, setManagerOpen] = useState(false);
      const [managerQuery, setManagerQuery] = useState('');
      const [managerLimit, setManagerLimit] = useState(200);
      const [copiedColumn, setCopiedColumn] = useState(null);
      const copiedTimerRef = useRef(null);
      const byId = useMemo(() => {
        const map = new Map();
        for (const column of table.columns) map.set(column.id, column);
        return map;
      }, [table]);
      const columnTree = useMemo(
        () => columnTreeState(table.columns, hidden, expanded, managerQuery),
        [table.columns, hidden, expanded, managerQuery],
      );
      const expandedColumns = columnTree.reachable.filter((column) => column.hasChildren && expanded.has(column.id));
      const tr = (key) => core.translate(key);
      const labels = {
        manage: tr('qryTableManageColumns'),
        search: tr('qryTableSearchColumns'),
        selectAll: tr('qryTableSelectAllColumns'),
        invert: tr('qryTableInvertColumns'),
        noMatch: tr('qryTableNoMatch'),
        more: tr('qryTableMore'),
        expand: tr('qryTableExpandColumn'),
        collapse: tr('qryTableCollapseColumn'),
        copy: tr('qryTableCopyColumn'),
        hide: tr('qryTableHideColumn'),
        show: tr('qryTableShowColumn'),
        unreachable: tr('qryTableColumnUnreachable'),
      };
      const renderLabel = (column) => (column.synthetic ? tr('qryTableValue') : column.label);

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
            const column = ids.has(id) ? byId.get(id) : null;
            if (column && column.hasChildren) next.add(id);
          }
          return next.size === previous.size ? previous : next;
        });
        setManagerOpen(false);
        setManagerQuery('');
        setManagerLimit(200);
      }, [table, byId]);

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
        const next = applyColumnVisibility(table.columns, { hidden, expanded }, id, visible);
        setHidden(next.hidden);
        setExpanded(next.expanded);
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
          columnTree.scope.map((column) => column.id),
        );
        setHidden(next.hidden);
        setExpanded(next.expanded);
      };
      const invertManagerColumns = () => {
        const next = invertColumnsVisibility(
          table.columns,
          { hidden, expanded },
          columnTree.scope.map((column) => column.id),
        );
        setHidden(next.hidden);
        setExpanded(next.expanded);
      };

      const toolbar = h(
        'div',
        { className: C + '-querytable-toolbar', 'data-query-table-toolbar': 'true' },
        h(ColumnManagerControl, {
          key: 'manager',
          C,
          classPrefix: 'qcolmanager',
          columns: table.columns,
          tree: columnTree,
          hidden,
          expanded,
          copiedColumn,
          query: managerQuery,
          onQueryChange: (value) => {
            setManagerQuery(value);
            setManagerLimit(200);
          },
          limit: managerLimit,
          onMore: () => setManagerLimit((value) => value + 200),
          labels,
          renderLabel,
          onToggleExpand: toggleExpanded,
          onSetVisible: setColumnVisible,
          onSelectAll: selectAllManagerColumns,
          onInvert: invertManagerColumns,
          onCopyColumn: copyColumnName,
          open: managerOpen,
          onOpenChange: (next) => {
            if (next) {
              setManagerQuery('');
              setManagerLimit(200);
            }
            setManagerOpen(next);
          },
          wrapClassName: C + '-qcolmanager-wrap',
          triggerClassName: C + '-qcolmanager-btn',
          triggerAttrs: { 'data-query-table-column-manager': 'true' },
          triggerTitle: labels.manage,
          managerLabel: labels.manage,
          attrs: columnManagerAttrs('data-query-col-manager'),
          moreButtonClassName: C + '-qcolmanager-btn',
        }),
        expandedColumns.length
          ? h('div', { key: 'expanded', className: C + '-querytable-expanded', 'data-query-table-expanded': 'true' }, [
              h('span', { key: 'label', className: C + '-querytable-expanded-label' }, tr('qryTableExpandedColumns')),
              ...expandedColumns.map((column) =>
                h(
                  'button',
                  {
                    key: column.id,
                    type: 'button',
                    className: C + '-querytable-expanded-chip',
                    'data-collapse-column': column.id,
                    title: tr('qryTableCollapseColumn') + ': ' + column.label,
                    'aria-label': tr('qryTableCollapseColumn') + ': ' + column.label,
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

      const renderHeadCell = (column, columnIndex) => {
        if (columnIndex === 0) {
          return h('th', { key: 'path', scope: 'col', 'data-query-table-path': 'true' }, tr('qryTablePath'));
        }
        const isExpanded = expanded.has(column.id);
        const shownLabel = renderLabel(column);
        return h(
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
              ? h(ColumnExpandButton, {
                  key: 'expand',
                  column,
                  expanded: isExpanded,
                  onToggle: toggleExpanded,
                  labels: { expand: labels.expand, collapse: labels.collapse },
                  className: C + '-querytable-th-expand',
                  attrs: { 'data-col-expand': column.id },
                })
              : null,
            column.hasChildren
              ? h(
                  'button',
                  {
                    type: 'button',
                    className: C + '-querytable-th-label ' + C + '-querytable-th-label-btn',
                    title: (isExpanded ? labels.collapse : labels.expand) + ': ' + column.label,
                    onClick: (event) => {
                      if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
                      toggleExpanded(column.id);
                    },
                  },
                  shownLabel,
                )
              : h('span', { className: C + '-querytable-th-label' }, shownLabel),
            h(
              'button',
              {
                type: 'button',
                className: C + '-querytable-th-copy',
                'data-col-copy': column.id,
                title: labels.copy + ': ' + column.label,
                'aria-label': labels.copy + ': ' + column.label,
                onClick: (event) => {
                  if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
                  copyColumnName(column.id);
                },
              },
              copiedColumn === column.id ? h('span', { className: C + '-querytable-th-copy-done' }, '✓') : null,
            ),
          ),
        );
      };

      const renderBodyCell = (row, column, columnIndex) => {
        if (columnIndex === 0) {
          return h(
            'td',
            { key: 'path' },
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
          );
        }
        if (!row.cells.has(column.id)) {
          return h('td', { key: column.id, 'data-missing': 'true' }, '—');
        }
        const value = row.cells.get(column.id);
        return h(
          'td',
          { key: column.id, title: cellValueTitle(value), 'data-kind': cellValueKind(value) },
          cellValueText(value),
        );
      };

      const notes = [];
      if (table.truncatedRows) notes.push(core.translate('qryTableRowsTruncated'));
      return h(
        'div',
        { className: C + '-querytableresult', 'data-json-tree-query-table': 'true' },
        toolbar,
        h(TableSurface, {
          key: 'table',
          C,
          variant: 'query',
          columns: ['#', ...columnTree.visible],
          rows: table.rows,
          renderHeadCell,
          renderCell: renderBodyCell,
          rowKey: (row) => row.index,
          rowAttrs: (row) => ({ 'data-query-table-row': String(row.index) }),
        }),
        notes.length
          ? h('div', { className: C + '-querytablenote', 'data-query-table-truncated': 'true' }, notes.join(' · '))
          : null,
      );
    }

    function QueryMergedResultTree({ value, aggregate }) {
      return h(CompactJsonTree, {
        value,
        ariaLabel: core.translate('qryTitle'),
        className: C + '-querytree',
        fallbackClassName: C + '-queryjson',
        fallbackTextLimit: QUERY_PREVIEW_CHARS,
        fallbackNote: core.translate('qryPreviewTruncated').replace('{n}', String(QUERY_PREVIEW_CHARS)),
        nodeLimit: 50000,
        defaultOpenDepth: 1,
        treeAttributes: {
          'data-json-tree-query-json': 'true',
          'data-json-tree-query-tree': 'true',
          'data-query-merged-tree': 'true',
        },
        fallbackAttributes: {
          'data-json-tree-query-json': 'true',
          'data-query-merged-tree': 'true',
        },
        locatePath: (relativePath) => locateOriginalPath(aggregate.locate, relativePath),
        onLocate: (path) => core.selectPath(path),
        locateLabel: core.translate('qryLocate'),
      });
    }

    function QueryMergedResultTable({ table, aggregate }) {
      if (!table || table.rows.length === 0) {
        return h('div', { className: C + '-querymsg', 'data-query-merged-empty': 'true' }, core.translate('qryNoRows'));
      }
      const locateFor = (relativePath) => locateOriginalPath(aggregate.locate, relativePath);
      const columns = [
        ...(table.hasIndex ? [{ id: '__index', isIndex: true }] : []),
        ...table.columns.map((column, columnIndex) => Object.assign({ id: 'col-' + columnIndex, columnIndex }, column)),
      ];
      const renderHeadCell = (column) => {
        if (column.isIndex) return h('th', { key: column.id, scope: 'col' }, '#');
        const label = column.labelKey
          ? core.translate(column.kind === 'field' ? 'qryTableField' : 'qryTableValue')
          : column.key;
        return h('th', { key: column.id, scope: 'col', title: column.labelKey ? undefined : column.key }, label);
      };
      const renderBodyCell = (row, column) => {
        if (column.isIndex) {
          const rowAbsolute = locateFor('$[' + row.index + ']');
          return h(
            'td',
            { key: column.id },
            rowAbsolute
              ? h(
                  'button',
                  {
                    type: 'button',
                    className: C + '-querytable-cellbtn',
                    'data-locate-path': rowAbsolute,
                    title: core.translate('qryLocate'),
                    'aria-label': core.translate('qryLocate') + ': ' + row.index,
                    onClick: (event) => {
                      event.stopPropagation();
                      core.selectPath(rowAbsolute);
                    },
                  },
                  String(row.index),
                )
              : String(row.index),
          );
        }
        const cell = row.cells[column.columnIndex];
        if (!cell || !cell.present) return h('td', { key: column.id, 'data-missing': 'true' }, '—');
        const text = rawCellValueText(cell.value);
        const absolute = locateFor(cell.relativePath);
        if (!absolute) return h('td', { key: column.id, title: text }, text);
        return h(
          'td',
          { key: column.id, title: text },
          h(
            'button',
            {
              type: 'button',
              className: C + '-querytable-cellbtn',
              'data-locate-path': absolute,
              title: core.translate('qryLocate'),
              'aria-label': core.translate('qryLocate') + ': ' + text,
              onClick: (event) => {
                event.stopPropagation();
                core.selectPath(absolute);
              },
            },
            text,
          ),
        );
      };
      const notes = [];
      if (table.truncatedRows) notes.push(core.translate('qryTableRowsTruncated'));
      return h(
        'div',
        {
          className: C + '-querytableresult',
          'data-json-tree-query-table': 'true',
          'data-query-merged-table': 'true',
        },
        h(TableSurface, {
          key: 'table',
          C,
          variant: 'query',
          columns,
          rows: table.rows,
          renderHeadCell,
          renderCell: renderBodyCell,
          rowKey: (row, rowPosition) => 'row-' + rowPosition,
          rowAttrs: () => ({ 'data-query-merged-row': 'true' }),
          wrapAttrs: { 'data-query-merged-wrap': 'true' },
          tableAttrs: { 'data-json-tree-query-merged-table': 'true' },
        }),
        notes.length
          ? h('div', { className: C + '-querytablenote', 'data-query-table-truncated': 'true' }, notes.join(' · '))
          : null,
      );
    }

    function QueryPanel({ context }) {
      const query = useQuery();
      const evaluatedQuery = useDebouncedQuery(query, QUERY_DEBOUNCE_MS);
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
      const scopePath = tableNode ? toJsonPath(nodePath(tree, tableNode)) : '$';
      const result = useMemo(() => {
        const expression = evaluatedQuery.trim();
        if (!expression || !tree) return null;
        return core.jsonpath.evaluate(rootValue, expression);
      }, [evaluatedQuery, rootValue, tree, jsonPathRevision]);
      /* All evaluated matches with document-root paths. The raw view and
         copying/exporting use all of them (capped only by the evaluator); the
         on-screen raw list/table still renders at most DISPLAY_LIMIT rows. */
      const allMatches = useMemo(() => {
        if (!result || !result.ok) return [];
        return result.matches.map((match) => ({
          path: rebaseQueryPath(scopePath, match.path),
          value: match.value,
        }));
      }, [result, scopePath]);
      const resultValue = useMemo(() => allMatches.slice(0, DISPLAY_LIMIT), [allMatches]);
      const table = useMemo(() => {
        if (!result || !result.ok) return null;
        return buildQueryTable(resultValue);
      }, [result, resultValue]);
      const [view, setView] = useState('tree');
      const [merge, setMerge] = useState(false);
      const [format, setFormat] = useState('json-pretty');
      const [flatten, setFlatten] = useState(false);
      const [exportStatus, setExportStatus] = useState(null);
      const [exportOpen, setExportOpen] = useState(false);
      const exportMenuRef = useRef(null);
      const aggregate = useMemo(() => {
        if (!merge || !result || !result.ok || result.matches.length === 0) return null;
        return aggregateMatches(allMatches);
      }, [merge, result, allMatches]);
      const mergedTable = useMemo(() => {
        if (!aggregate) return null;
        const built = buildKeyTable(aggregate.value);
        if (!built) return null;
        if (built.rows.length <= QUERY_TABLE_MAX_ROWS) return built;
        return {
          ...built,
          rows: built.rows.slice(0, QUERY_TABLE_MAX_ROWS),
          totalRows: built.rows.length,
          truncatedRows: true,
        };
      }, [aggregate]);
      const delimitedAllowed = !merge || !!(aggregate && Array.isArray(aggregate.value));
      useEffect(() => {
        if (delimitedAllowed || (format !== 'csv' && format !== 'tsv')) return;
        setFormat('json-pretty');
        setExportStatus(null);
      }, [delimitedAllowed, format]);
      useEffect(() => {
        setExportStatus(null);
      }, [query, merge]);
      useEffect(() => {
        setExportOpen(false);
      }, [evaluatedQuery, scopePath]);
      useEffect(() => {
        if (!exportOpen) return undefined;
        const onPointer = (event) => {
          if (exportMenuRef.current && !exportMenuRef.current.contains(event.target)) setExportOpen(false);
        };
        const onKey = (event) => {
          if (event.key === 'Escape') setExportOpen(false);
        };
        document.addEventListener('mousedown', onPointer);
        document.addEventListener('keydown', onKey);
        return () => {
          document.removeEventListener('mousedown', onPointer);
          document.removeEventListener('keydown', onKey);
        };
      }, [exportOpen]);
      useEffect(() => {
        if (!exportOpen) return;
        if (!result || !result.ok || result.matches.length === 0) setExportOpen(false);
      }, [result, exportOpen]);
      const title = core.translate('qryTitle');
      if (!result) {
        /* Non-empty input with no evaluated result yet is the debounce window:
           keep the pane quiet instead of flashing the "enter a query" empty
           state before the first result arrives. */
        if (query.trim()) return null;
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
      const showMerged = merge && !!aggregate;
      const activeTable = showMerged ? mergedTable : table;
      const tableAvailable = !!activeTable;
      const showTable = view === 'table' && tableAvailable;
      const canExport = matches.length > 0 && (!merge || !!aggregate);
      const spec = exportFormatSpec(format);
      const formatLabel = (id) => core.translate(QUERY_FORMAT_LABELS[id] || 'qryFmtPretty');
      const formatTitle = delimitedAllowed
        ? core.translate('qryFormat')
        : core.translate('qryFormat') + ' — ' + core.translate('qryCsvNeedsArray');
      const exportCountText = (key) => core.translate(key).replace('{n}', String(matches.length));
      const viewSwitch = tableAvailable
        ? h(
            'span',
            {
              key: 'views',
              className: C + '-queryviews',
              role: 'group',
              'aria-label': core.translate('qryViewLabel'),
            },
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
              (showMerged
                ? mergedTable.totalRows == null
                  ? mergedTable.rows.length
                  : mergedTable.totalRows
                : table.rowCount) +
                ' ' +
                core.translate('qryTableRows'),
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
        showMerged && aggregate
          ? h(
              'span',
              { className: C + '-querymergedinfo', 'data-query-merged-root': 'true' },
              core.translate('qryMergedRoot'),
              h('code', null, aggregate.prefix),
            )
          : null,
      );

      const serializePayload = () => {
        const value = showMerged ? aggregate.value : allMatches;
        if (!canExport) {
          setExportStatus({ ok: false, key: 'qryExportFailed', error: core.translate('qryNoMatchesToExport') });
          return null;
        }
        if ((format === 'csv' || format === 'tsv') && !Array.isArray(value)) {
          setExportStatus({ ok: false, key: 'qryExportFailed', error: core.translate('qryCsvNeedsArray') });
          return null;
        }
        let serialized;
        try {
          serialized = serializeForExport(
            value,
            format,
            format === 'csv' && delimitedAllowed ? { flattenNested: flatten } : {},
          );
        } catch (error) {
          serialized = { ok: false, error: error && error.message ? error.message : String(error) };
        }
        if (!serialized || !serialized.ok) {
          setExportStatus({
            ok: false,
            key: 'qryExportFailed',
            error: (serialized && serialized.error) || '',
          });
          return null;
        }
        return serialized;
      };
      const handleCopy = () => {
        const serialized = serializePayload();
        if (!serialized) return;
        const outcome = deliverExportText(core, 'copy', { text: serialized.text });
        if (outcome === 'copied') setExportStatus({ ok: true, key: 'qryCopied' });
        else setExportStatus({ ok: false, key: 'qryExportFailed', error: '' });
      };
      const handleDownload = () => {
        const serialized = serializePayload();
        if (!serialized) return;
        const fileName =
          exportFileBase(context, core) + (showMerged ? '.merged.' : '.query.') + (serialized.extension || spec.ext);
        const outcome = deliverExportText(core, 'download', {
          text: serialized.text,
          fileName,
          mime: serialized.mime || spec.mime,
        });
        if (outcome === 'downloaded') setExportStatus({ ok: true, key: 'qryDownloaded' });
        else if (outcome === 'downloadCopied') setExportStatus({ ok: true, key: 'qryDownloadFailedCopied' });
        else setExportStatus({ ok: false, key: 'qryExportFailed', error: '' });
      };
      const flattenAvailable = format === 'csv' && delimitedAllowed && canExport;
      const exportTitle = canExport ? exportCountText('qryExportAll') : core.translate('qryNoMatchesToExport');
      const exportNotes = [];
      if (matches.length > DISPLAY_LIMIT) {
        exportNotes.push(
          core
            .translate('qryExportAllTruncated')
            .replace('{n}', String(matches.length))
            .replace('{shown}', String(DISPLAY_LIMIT)),
        );
      }
      if (result.truncated) exportNotes.push(core.translate('qryExportEvaluatorTruncated'));
      const mergeControl = h(
        'label',
        { key: 'merge', className: C + '-querymerge', title: core.translate('qryMergeTitle') },
        h('input', {
          type: 'checkbox',
          'data-query-merge': 'true',
          'aria-label': core.translate('qryMerge'),
          checked: merge,
          disabled: matches.length === 0,
          onChange: (event) => {
            setMerge(event.target.checked);
            setExportStatus(null);
          },
        }),
        h('span', null, core.translate('qryMerge')),
      );
      const exportPopover = exportOpen
        ? h(
            'div',
            {
              className: C + '-queryexportpop',
              'data-query-export-popover': 'true',
              role: 'dialog',
              'aria-label': core.translate('qryExportToggle'),
            },
            h(
              'label',
              { className: C + '-queryexportfield' },
              h('span', null, core.translate('qryFormat')),
              h(
                'select',
                {
                  value: format,
                  'data-query-export-format': 'true',
                  'aria-label': core.translate('qryFormat'),
                  title: formatTitle,
                  onChange: (event) => {
                    const nextFormat = event.target.value;
                    if (!delimitedAllowed && (nextFormat === 'csv' || nextFormat === 'tsv')) return;
                    setFormat(nextFormat);
                    setExportStatus(null);
                  },
                },
                EXPORT_FORMATS.map((entry) => {
                  const delimited = entry.id === 'csv' || entry.id === 'tsv';
                  const unavailable = delimited && !delimitedAllowed;
                  return h(
                    'option',
                    {
                      key: entry.id,
                      value: entry.id,
                      disabled: unavailable,
                      title: unavailable ? core.translate('qryCsvNeedsArray') : undefined,
                    },
                    formatLabel(entry.id) + (unavailable ? ' — ' + core.translate('qryCsvNeedsArray') : ''),
                  );
                }),
              ),
            ),
            flattenAvailable
              ? h(
                  'label',
                  { className: C + '-queryformatcheck', title: core.translate('qryFlatten') },
                  h('input', {
                    type: 'checkbox',
                    'data-query-export-flatten': 'true',
                    checked: flatten,
                    'aria-label': core.translate('qryFlatten'),
                    onChange: (event) => {
                      setFlatten(event.target.checked);
                      setExportStatus(null);
                    },
                  }),
                  h('span', null, core.translate('qryFlatten')),
                )
              : null,
            h(
              'div',
              { className: C + '-queryexportrow' },
              h(
                'button',
                {
                  type: 'button',
                  className: C + '-queryaction',
                  'data-query-copy': 'true',
                  disabled: !canExport,
                  title: exportTitle,
                  onClick: handleCopy,
                },
                core.translate('qryCopy'),
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: C + '-queryaction',
                  'data-query-export': 'true',
                  disabled: !canExport,
                  title: exportTitle,
                  onClick: handleDownload,
                },
                core.translate('qryDownload'),
              ),
            ),
            exportStatus
              ? h(
                  'span',
                  {
                    className: C + '-queryexportstatus',
                    'data-query-export-status': 'true',
                    'data-error': exportStatus.ok ? 'false' : 'true',
                    role: exportStatus.ok ? 'status' : 'alert',
                  },
                  core.translate(exportStatus.key) + (exportStatus.error ? ': ' + exportStatus.error : ''),
                )
              : null,
            exportNotes.length > 0
              ? h('div', { className: C + '-queryexportnote', 'data-query-export-note': 'true' }, exportNotes.join(' '))
              : null,
          )
        : null;
      const exportControl = h(
        'div',
        {
          key: 'export',
          className: C + '-queryexportmenu',
          ref: exportMenuRef,
          'data-query-export-menu': 'true',
        },
        h(
          'button',
          {
            type: 'button',
            className: C + '-queryexporttoggle',
            'data-query-export-toggle': 'true',
            'aria-haspopup': 'dialog',
            'aria-expanded': exportOpen ? 'true' : 'false',
            'aria-label': core.translate('qryExportToggle'),
            title: exportTitle,
            onClick: () => {
              setExportStatus(null);
              setExportOpen((open) => !open);
            },
          },
          core.translate('qryExportToggle') + ' ▾',
        ),
        exportPopover,
      );
      const resultActions = [
        mergeControl,
        viewSwitch,
        h('span', { key: 'sep', className: C + '-queryactionsep', 'aria-hidden': 'true' }),
        exportControl,
      ];

      let body;
      if (matches.length === 0) {
        body = h('div', { className: C + '-querymsg', 'data-error': 'false' }, core.translate('qryNoMatch'));
      } else if (showTable) {
        body = showMerged
          ? h(QueryMergedResultTable, { table: mergedTable, aggregate })
          : h(QueryResultTable, { table });
      } else if (showMerged) {
        body = h(QueryMergedResultTree, { value: aggregate.value, aggregate });
      } else {
        body = h(QueryResultTree, { value: resultValue });
      }
      return h(
        ResultPanel,
        {
          id: 'query',
          title,
          summary,
          actions: resultActions,
          bodyClassName: C + '-querybody',
          panelAttrs: {
            'data-json-tree-query': 'true',
            'data-query-view': showTable ? 'table' : 'tree',
            'data-query-merged': showMerged ? 'true' : 'false',
          },
        },
        scopeBar,
        body,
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
