/* Pure JSONPath query evaluator and loose document parser.
   Supported: $, .key, ['key'], [n], [start:end:step], [*], [a,b],
   ..key, ..*, ..[selector], filters with root references, regex
   operators (=~, !~), &&, ||, ! and parentheses. Functions are an
   extension: length, count, match, search, value, sum, min, max,
   avg, plus app/plugin-registered functions. */
import JSON5 from 'json5';
import { parse as parseJsonc } from 'jsonc-parser';

const IDENT = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
const MAX_RESULTS = 2000;
const MAX_VISITS = 50000;

export function parseLooseDocument(text) {
  if (typeof text !== 'string') return { ok: false, error: 'No document text' };
  const source = text.replace(/^\uFEFF/, '');
  if (!source.trim()) return { ok: false, error: 'Empty document' };
  try {
    return { ok: true, value: JSON.parse(source), format: 'json' };
  } catch (error) {
    /* try tolerant formats */
  }
  try {
    const errors = [];
    const value = parseJsonc(source, errors, { allowTrailingComma: true });
    if (errors.length === 0) return { ok: true, value, format: 'jsonc' };
  } catch (error) {
    /* try JSON5 */
  }
  try {
    return { ok: true, value: JSON5.parse(source), format: 'json5' };
  } catch (error) {
    /* try JSON Lines */
  }
  const lines = source.split(/\r?\n/).filter((line) => line.trim());
  if (lines.length > 1) {
    try {
      return { ok: true, value: lines.map((line) => JSON.parse(line)), format: 'jsonl' };
    } catch (error) {
      /* not JSON Lines either */
    }
  }
  return { ok: false, error: 'Unable to parse this document as JSON, JSONC, JSON5 or JSONL' };
}

function appendKey(base, key) {
  return base + (IDENT.test(key) ? '.' + key : '[' + JSON.stringify(key) + ']');
}

function appendIndex(base, index) {
  return base + '[' + index + ']';
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

class QueryError extends Error {}

const ALLOWED_REGEX_FLAGS = 'imsu';
const REGEX_FUNCTIONS = ['match', 'search'];
const BUILTIN_FUNCTIONS = Object.freeze(['length', 'count', ...REGEX_FUNCTIONS, 'value', 'sum', 'min', 'max', 'avg']);
const RESERVED_FUNCTION_NAMES = new Set(['true', 'false', 'null', '$']);
const FUNCTION_REGISTRY = Symbol('jsonPathFunctionRegistry');
const CALL_IMPLEMENTATION = Symbol('jsonPathCallImplementation');
const BUILTIN_INFO = Object.freeze({
  length: {
    minArgs: 1,
    maxArgs: 1,
    description: {
      en: 'Length of a string (Unicode code points), array, or object (own keys).',
      zh: '字符串字符数（Unicode 码点）、数组元素数或对象自有键数。',
    },
    example: 'length(@.tags) > 0',
  },
  count: {
    minArgs: 1,
    maxArgs: 1,
    description: {
      en: 'Number of nodes in a JSONPath query result (the nodelist itself, not the length of a value), e.g. count(@.tags[*]). Duplicate nodes count each time.',
      zh: '统计 JSONPath 查询结果的节点数（节点列表本身，不是值的长度），例如 count(@.tags[*])；重复节点也分别计数。',
    },
    example: 'count(@.tags[*]) == 2',
  },
  match: {
    minArgs: 2,
    maxArgs: 2,
    description: {
      en: 'True when a string matches the whole regular expression. Also available as value.match(pattern).',
      zh: '字符串完全匹配正则时返回 true；也可写成 value.match(pattern)。',
    },
    example: 'match(@.name, /^A.*/)',
  },
  search: {
    minArgs: 2,
    maxArgs: 2,
    description: {
      en: 'True when a string contains a regular expression match. Also available as value.search(pattern).',
      zh: '字符串包含正则匹配时返回 true；也可写成 value.search(pattern)。',
    },
    example: 'search(@.name, /Ada/)',
  },
  value: {
    minArgs: 1,
    maxArgs: 1,
    description: {
      en: 'Returns the argument value unchanged; a missing path stays missing. == / != compare arrays and objects structurally.',
      zh: '原样返回参数值，缺失的路径仍视为缺失；对数组和对象使用 == / != 会进行结构比较。',
    },
    example: 'value(@.tags) == value($.expected)',
  },
  sum: {
    minArgs: 1,
    maxArgs: Infinity,
    description: {
      en: 'Numeric sum of numbers, numeric arrays, or several numeric arguments. An empty array sums to 0.',
      zh: '数字求和：接受数字、数字数组或若干数字参数；空数组结果为 0。',
    },
    example: 'sum(@.prices) >= 100',
  },
  min: {
    minArgs: 1,
    maxArgs: Infinity,
    description: {
      en: 'Numeric minimum of numbers, numeric arrays, or several numeric arguments. Empty arrays and non-numbers are missing.',
      zh: '数字最小值：接受数字、数字数组或若干数字参数；空数组或非数字视为缺失。',
    },
    example: 'min(@.scores) >= 60',
  },
  max: {
    minArgs: 1,
    maxArgs: Infinity,
    description: {
      en: 'Numeric maximum of numbers, numeric arrays, or several numeric arguments. Empty arrays and non-numbers are missing.',
      zh: '数字最大值：接受数字、数字数组或若干数字参数；空数组或非数字视为缺失。',
    },
    example: 'max(@.scores) < 100',
  },
  avg: {
    minArgs: 1,
    maxArgs: Infinity,
    description: {
      en: 'Arithmetic mean of numbers, numeric arrays, or several numeric arguments. Empty arrays and non-numbers are missing.',
      zh: '数字平均值：接受数字、数字数组或若干数字参数；空数组或非数字视为缺失。',
    },
    example: 'avg(@.scores) >= 60',
  },
});

function builtinFunctionTable() {
  const table = new Map();
  for (const name of BUILTIN_FUNCTIONS) {
    table.set(name, Object.assign({ name, builtin: true }, BUILTIN_INFO[name]));
  }
  return table;
}

function normalizeFunctionDescription(description, name) {
  if (description == null) return {};
  if (typeof description === 'string') return { en: description, zh: description };
  if (typeof description !== 'object' || Array.isArray(description)) {
    throw new TypeError('JSONPath function "' + name + '": description must be a string or an { en, zh } object');
  }
  const normalized = {};
  for (const lang of ['en', 'zh']) {
    const value = description[lang];
    if (value === undefined) continue;
    if (typeof value !== 'string') {
      throw new TypeError('JSONPath function "' + name + '": description.' + lang + ' must be a string');
    }
    normalized[lang] = value;
  }
  return normalized;
}

function normalizeCustomFunction(name, definition) {
  if (typeof name !== 'string' || !IDENT.test(name) || RESERVED_FUNCTION_NAMES.has(name)) {
    throw new TypeError('Invalid JSONPath function name "' + name + '"');
  }
  if (BUILTIN_FUNCTIONS.includes(name)) {
    throw new Error('JSONPath function "' + name + '" is built in and cannot be replaced');
  }
  const source = typeof definition === 'function' ? { fn: definition } : definition;
  if (!source || typeof source !== 'object' || Array.isArray(source) || typeof source.fn !== 'function') {
    throw new TypeError('JSONPath function "' + name + '" needs a fn function');
  }
  const minArgs = source.minArgs == null ? 0 : source.minArgs;
  if (!Number.isInteger(minArgs) || minArgs < 0) {
    throw new TypeError('JSONPath function "' + name + '": minArgs must be a non-negative integer');
  }
  const rawMax = source.maxArgs == null ? Infinity : source.maxArgs;
  if (rawMax !== Infinity && (!Number.isInteger(rawMax) || rawMax < 0)) {
    throw new TypeError('JSONPath function "' + name + '": maxArgs must be a non-negative integer or null');
  }
  if (rawMax < minArgs) {
    throw new TypeError('JSONPath function "' + name + '": maxArgs must be at least minArgs');
  }
  if (source.example != null && typeof source.example !== 'string') {
    throw new TypeError('JSONPath function "' + name + '": example must be a string');
  }
  const normalized = {
    name,
    builtin: false,
    custom: true,
    minArgs,
    maxArgs: rawMax,
    fn: source.fn,
    description: normalizeFunctionDescription(source.description, name),
  };
  if (source.example != null) normalized.example = source.example;
  return normalized;
}

function functionTableFrom(source) {
  if (source != null && (typeof source === 'object' || typeof source === 'function')) {
    const getTable = source[FUNCTION_REGISTRY];
    if (typeof getTable === 'function') return getTable.call(source);
  }
  const table = builtinFunctionTable();
  if (source == null) return table;
  if (typeof source !== 'object' || Array.isArray(source)) {
    throw new TypeError('JSONPath functions must be a function registry or a map of function definitions');
  }
  for (const name of Object.keys(source)) {
    const normalized = normalizeCustomFunction(name, source[name]);
    if (table.has(normalized.name)) {
      throw new Error('JSONPath function "' + normalized.name + '" is built in and cannot be replaced');
    }
    table.set(normalized.name, normalized);
  }
  return table;
}

function publicFunctionInfo(definition) {
  const info = {
    name: definition.name,
    builtin: Boolean(definition.builtin),
    minArgs: definition.minArgs,
    maxArgs: Number.isFinite(definition.maxArgs) ? definition.maxArgs : null,
    description: Object.assign({}, definition.description),
  };
  if (definition.example != null) info.example = definition.example;
  return info;
}

export function createJsonPathFunctionRegistry(initialFunctions) {
  const custom = new Map();
  const listeners = new Set();
  let revision = 0;
  if (initialFunctions != null) {
    for (const name of Object.keys(initialFunctions)) {
      custom.set(name, normalizeCustomFunction(name, initialFunctions[name]));
    }
  }
  const emit = () => {
    for (const listener of Array.from(listeners)) {
      try {
        listener();
      } catch (error) {
        /* a failed observer must not break other observers or query evaluation */
      }
    }
  };
  const change = () => {
    revision += 1;
    emit();
  };
  const internalTable = () => {
    const table = builtinFunctionTable();
    for (const [name, definition] of custom) table.set(name, definition);
    return table;
  };
  const registry = {
    registerFunction(name, definition) {
      if (typeof name !== 'string' || !IDENT.test(name) || RESERVED_FUNCTION_NAMES.has(name)) {
        throw new TypeError('Invalid JSONPath function name "' + String(name) + '"');
      }
      if (BUILTIN_FUNCTIONS.includes(name)) {
        throw new Error('JSONPath function "' + name + '" is built in and cannot be replaced');
      }
      if (custom.has(name)) throw new Error('JSONPath function "' + name + '" is already registered');
      const normalized = normalizeCustomFunction(name, definition);
      custom.set(name, normalized);
      change();
      let active = true;
      return () => {
        if (!active) return;
        active = false;
        if (custom.get(name) !== normalized) return;
        custom.delete(name);
        change();
      };
    },
    listFunctions() {
      const result = [];
      for (const definition of builtinFunctionTable().values()) result.push(publicFunctionInfo(definition));
      for (const definition of custom.values()) result.push(publicFunctionInfo(definition));
      return result;
    },
    getRevision() {
      return revision;
    },
    subscribe(listener) {
      if (typeof listener !== 'function') throw new TypeError('JSONPath function listener must be a function');
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    evaluate(root, expression, options = {}) {
      return evaluateJsonPath(root, expression, Object.assign({}, options, { functions: registry }));
    },
    parse(expression) {
      return parseQueryAst(expression, { functions: registry });
    },
    dispose() {
      if (custom.size > 0) {
        custom.clear();
        change();
      }
      listeners.clear();
    },
  };
  Object.defineProperty(registry, FUNCTION_REGISTRY, {
    value: internalTable,
  });
  return registry;
}

export function validateJsonPathFunctions(functions) {
  functionTableFrom(functions);
}

/* Reads a JavaScript-style regex literal (/pattern/flags) starting at the opening slash.
   Slashes inside a character class do not terminate the literal. */
function readRegexLiteral(s, pos) {
  let i = pos + 1;
  let pattern = '';
  let inClass = false;
  while (i < s.length) {
    const ch = s[i];
    if (ch === '\\') {
      if (i + 1 >= s.length) break;
      pattern += ch + s[i + 1];
      i += 2;
      continue;
    }
    if (ch === '\n' || ch === '\r') throw new QueryError('Unterminated regular expression');
    if (ch === '[') inClass = true;
    else if (ch === ']') inClass = false;
    else if (ch === '/' && !inClass) {
      i++;
      let flags = '';
      while (i < s.length && /[A-Za-z]/.test(s[i])) flags += s[i++];
      return { pattern, flags, next: i };
    }
    pattern += ch;
    i++;
  }
  throw new QueryError('Unterminated regular expression');
}

function compileRegex(pattern, flags, full) {
  for (const flag of flags) {
    if (!ALLOWED_REGEX_FLAGS.includes(flag)) {
      throw new QueryError('Unsupported regular expression flag "' + flag + '" (use i, m, s or u)');
    }
  }
  try {
    return new RegExp(full ? '^(?:' + pattern + ')$' : pattern, flags);
  } catch (error) {
    const message = error && error.message ? error.message : String(error);
    throw new QueryError(
      /^Invalid regular expression/i.test(message) ? message : 'Invalid regular expression: ' + message,
    );
  }
}

/* A regex operator/function pattern must be a regex literal or a string literal. */
function regexFromNode(node, full) {
  if (node.type === 'regex') return compileRegex(node.pattern, node.flags, full);
  if (node.type === 'literal' && typeof node.value === 'string') return compileRegex(node.value, '', full);
  return null;
}

function readString(s, pos) {
  const quote = s[pos];
  let out = '';
  let i = pos + 1;
  while (i < s.length) {
    const ch = s[i];
    if (ch === quote) return { value: out, next: i + 1 };
    if (ch !== '\\') {
      out += ch;
      i++;
      continue;
    }
    i++;
    if (i >= s.length) break;
    const esc = s[i++];
    if (esc === 'n') out += '\n';
    else if (esc === 'r') out += '\r';
    else if (esc === 't') out += '\t';
    else if (esc === 'b') out += '\b';
    else if (esc === 'f') out += '\f';
    else if (esc === 'u') {
      const hex = s.slice(i, i + 4);
      if (!/^[0-9a-fA-F]{4}$/.test(hex)) throw new QueryError('Invalid unicode escape');
      out += String.fromCharCode(parseInt(hex, 16));
      i += 4;
    } else out += esc;
  }
  throw new QueryError('Unterminated string literal');
}

function readName(s, pos) {
  let end = pos;
  while (end < s.length && !'.[]'.includes(s[end]) && !/\s/.test(s[end])) end++;
  return { name: s.slice(pos, end), end };
}

function findBracketEnd(s, open) {
  let depth = 0;
  let quote = null;
  for (let i = open + 1; i < s.length; i++) {
    const ch = s[i];
    if (quote) {
      if (ch === '\\') {
        i++;
        continue;
      }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === '/') {
      i = readRegexLiteral(s, i).next - 1;
      continue;
    }
    if (ch === '[' || ch === '(') {
      depth++;
      continue;
    }
    if (ch === ')' && depth > 0) {
      depth--;
      continue;
    }
    if (ch === ']') {
      if (depth === 0) return i;
      depth--;
    }
  }
  throw new QueryError('Unclosed [');
}

function splitTopLevel(src) {
  const parts = [];
  let start = 0;
  let depth = 0;
  let quote = null;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quote) {
      if (ch === '\\') {
        i++;
        continue;
      }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === '/') {
      i = readRegexLiteral(src, i).next - 1;
      continue;
    }
    if (ch === '(' || ch === '[') {
      depth++;
      continue;
    }
    if (ch === ')' || ch === ']') {
      depth = Math.max(0, depth - 1);
      continue;
    }
    if (ch === ',' && depth === 0) {
      parts.push(src.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(src.slice(start));
  return parts;
}

/* ------------------------------------------------------------ filter AST */

function tokenizeFilter(src) {
  const tokens = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    const start = i;
    const two = src.slice(i, i + 2);
    if (['&&', '||', '==', '!=', '<=', '>=', '=~', '!~'].includes(two)) {
      i += 2;
      tokens.push({ type: 'op', value: two, start, end: i });
      continue;
    }
    if (ch === '<' || ch === '>') {
      i++;
      tokens.push({ type: 'op', value: ch, start, end: i });
      continue;
    }
    if ('!()@.[],*:?'.includes(ch)) {
      i++;
      tokens.push({ type: 'punct', value: ch, start, end: i });
      continue;
    }
    if (ch === '"' || ch === "'") {
      const read = readString(src, i);
      i = read.next;
      tokens.push({ type: 'literal', value: read.value, start, end: i });
      continue;
    }
    if (ch === '/') {
      const read = readRegexLiteral(src, i);
      i = read.next;
      tokens.push({ type: 'regex', pattern: read.pattern, flags: read.flags, start, end: i });
      continue;
    }
    if (/[0-9-]/.test(ch) && (ch !== '-' || /[0-9]/.test(src[i + 1] || ''))) {
      const match = /^-?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.exec(src.slice(i));
      if (!match) throw new QueryError('Invalid number at ' + (i + 1));
      i += match[0].length;
      tokens.push({ type: 'literal', value: Number(match[0]), start, end: i });
      continue;
    }
    if (/[A-Za-z_$]/.test(ch)) {
      let end = i;
      while (end < src.length && /[A-Za-z0-9_$]/.test(src[end])) end++;
      const word = src.slice(i, end);
      i = end;
      if (word === 'true') tokens.push({ type: 'literal', value: true, start, end: i });
      else if (word === 'false') tokens.push({ type: 'literal', value: false, start, end: i });
      else if (word === 'null') tokens.push({ type: 'literal', value: null, start, end: i });
      else tokens.push({ type: 'name', value: word, start, end: i });
      continue;
    }
    throw new QueryError('Unexpected character "' + ch + '" in filter');
  }
  return tokens;
}

function parseFilter(src, functions) {
  const tokens = tokenizeFilter(src);
  let index = 0;
  const peek = () => tokens[index];
  const consume = (type, value) => {
    const tok = tokens[index];
    if (tok && tok.type === type && (value == null || tok.value === value)) {
      index++;
      return true;
    }
    return false;
  };
  const expect = (type, value) => {
    if (!consume(type, value)) throw new QueryError('Expected "' + value + '" in filter');
  };

  function parseOr() {
    let left = parseAnd();
    while (consume('op', '||')) left = { type: 'binary', op: '||', left, right: parseAnd() };
    return left;
  }
  function parseAnd() {
    let left = parseComparison();
    while (consume('op', '&&')) left = { type: 'binary', op: '&&', left, right: parseComparison() };
    return left;
  }
  function parseComparison() {
    let left = parseUnary();
    const tok = peek();
    if (tok && tok.type === 'name' && tok.value === 'in') {
      index++;
      return { type: 'in', left, right: parseInRight() };
    }
    if (tok && tok.type === 'op' && ['==', '!=', '<', '<=', '>', '>=', '=~', '!~'].includes(tok.value)) {
      index++;
      const right = parseUnary();
      if (tok.value === '=~' || tok.value === '!~') {
        const regex = regexFromNode(right, false);
        if (!regex) {
          throw new QueryError(
            'Operator "' + tok.value + '" needs a regular expression or string pattern on the right',
          );
        }
        left = { type: 'compare', op: tok.value, left, right, regex };
      } else left = { type: 'compare', op: tok.value, left, right };
    }
    return left;
  }
  function parseInRight() {
    if (peek() && peek().type === 'punct' && peek().value === '[') {
      index++;
      const items = [];
      if (consume('punct', ']')) return { type: 'array', items };
      while (true) {
        const tok = peek();
        if (!tok || tok.type !== 'literal') {
          throw new QueryError('Array literal after "in" accepts only string, number, boolean or null values');
        }
        index++;
        items.push(tok.value);
        if (consume('punct', ']')) break;
        if (!consume('punct', ',')) throw new QueryError('Expected "," or "]" in array literal after "in"');
      }
      return { type: 'array', items };
    }
    return parseUnary();
  }
  function parseUnary() {
    if (consume('punct', '!')) return { type: 'not', arg: parseUnary() };
    return parsePrimary();
  }
  function parsePrimary() {
    if (consume('punct', '(')) {
      const inner = parseOr();
      expect('punct', ')');
      return inner;
    }
    if (consume('punct', '@')) {
      return parseRef(false);
    }
    if (peek() && peek().type === 'name' && peek().value === '$') {
      index++;
      return parseRef(true);
    }
    const tok = peek();
    if (tok && tok.type === 'name' && peekAt(1) && peekAt(1).type === 'punct' && peekAt(1).value === '(') {
      index++;
      if (tok.value === 'count') return parseCountCall();
      return buildCall(tok.value, parseArgs(), null);
    }
    if (tok && tok.type === 'regex') {
      index++;
      return { type: 'regex', pattern: tok.pattern, flags: tok.flags };
    }
    if (tok && tok.type === 'literal') {
      index++;
      return { type: 'literal', value: tok.value };
    }
    throw new QueryError('Unexpected token in filter expression');
  }

  function peekAt(offset) {
    return tokens[index + offset];
  }

  function makeCountNode(query) {
    const definition = functions.get('count');
    const node = { type: 'call', name: 'count', args: [], query };
    Object.defineProperty(node, CALL_IMPLEMENTATION, { value: definition });
    return node;
  }

  /* count() takes a nodelist, not a value. Its argument is therefore reparsed
     as a full JSONPath query (wildcards, slices, descendants and filters all
     produce nodes) instead of being evaluated as a scalar operand. */
  function parseCountCall() {
    const openIndex = index;
    let depth = 0;
    let bracket = 0;
    let closeIndex = -1;
    let commas = 0;
    for (let j = openIndex; j < tokens.length; j++) {
      const token = tokens[j];
      if (token.type !== 'punct') continue;
      if (token.value === '(') depth++;
      else if (token.value === ')') {
        depth--;
        if (depth === 0) {
          closeIndex = j;
          break;
        }
      } else if (token.value === '[') bracket++;
      else if (token.value === ']') bracket = Math.max(0, bracket - 1);
      else if (token.value === ',' && depth === 1 && bracket === 0) commas++;
    }
    if (closeIndex < 0) throw new QueryError('Unclosed count(...) call');
    if (commas > 0 || closeIndex === openIndex + 1) {
      throw new QueryError('Function "count" expects 1 argument(s)');
    }
    const first = tokens[openIndex + 1];
    const last = tokens[closeIndex - 1];
    const absolute = first.type === 'name' && first.value === '$';
    const relative = first.type === 'punct' && first.value === '@';
    if (!absolute && !relative) {
      throw new QueryError('Function "count" needs a JSONPath query starting with @ or $ as its argument');
    }
    const raw = src.slice(first.start, last.end);
    let segments;
    try {
      segments = parseQuery('$' + raw.slice(1), functions);
    } catch (error) {
      if (error instanceof QueryError) throw error;
      throw new QueryError('Invalid query in count(): ' + (error && error.message ? error.message : String(error)));
    }
    index = closeIndex + 1;
    return makeCountNode({ root: absolute, segments });
  }

  function parseArgs() {
    expect('punct', '(');
    const args = [];
    if (consume('punct', ')')) return args;
    while (true) {
      args.push(parseOr());
      if (consume('punct', ')')) break;
      expect('punct', ',');
    }
    return args;
  }

  function buildCall(name, args, base) {
    const definition = functions.get(name);
    if (!definition) {
      throw new QueryError(
        'Unknown function "' + name + '" (supported: ' + Array.from(functions.keys()).join(', ') + ')',
      );
    }
    const finalArgs = base ? [base, ...args] : args;
    const { minArgs, maxArgs } = definition;
    if (finalArgs.length < minArgs || finalArgs.length > maxArgs) {
      let expected;
      if (minArgs === maxArgs) expected = String(minArgs);
      else if (maxArgs === Infinity) expected = 'at least ' + minArgs;
      else if (minArgs === 0) expected = 'at most ' + maxArgs;
      else expected = minArgs + ' to ' + maxArgs;
      throw new QueryError('Function "' + name + '" expects ' + expected + ' argument(s)');
    }
    if (name === 'count') {
      throw new QueryError('Function "count" needs a JSONPath query starting with @ or $ as its argument');
    }
    const isRegexFn = REGEX_FUNCTIONS.includes(name);
    if (isRegexFn) {
      const regex = regexFromNode(finalArgs[1], name === 'match');
      if (!regex) {
        throw new QueryError(
          'Function "' + name + '" needs a regular expression or string pattern as its second argument',
        );
      }
      const regexNode = { type: 'call', name, args: [finalArgs[0]], regex };
      Object.defineProperty(regexNode, CALL_IMPLEMENTATION, { value: definition });
      return regexNode;
    }
    const callNode = { type: 'call', name, args: finalArgs };
    Object.defineProperty(callNode, CALL_IMPLEMENTATION, { value: definition });
    return callNode;
  }

  function parseRef(root) {
    const marker = root ? '$' : '@';
    const segments = [];
    while (true) {
      if (consume('punct', '.')) {
        const tok = peek();
        if (tok && (tok.type === 'name' || (tok.type === 'literal' && typeof tok.value === 'string'))) {
          index++;
          if (tok.type === 'name' && peek() && peek().type === 'punct' && peek().value === '(') {
            return buildCall(
              tok.value,
              parseArgs(),
              root ? { type: 'ref', root: true, segments } : { type: 'ref', segments },
            );
          }
          segments.push({ kind: 'key', key: tok.value });
        } else {
          throw new QueryError('Expected property name after ' + marker + '.');
        }
      } else if (peek() && peek().type === 'punct' && peek().value === '[') {
        index++;
        const content = [];
        let depth = 1;
        while (index < tokens.length && depth > 0) {
          const tok = tokens[index++];
          if (tok.type === 'punct' && tok.value === '[') depth++;
          if (tok.type === 'punct' && tok.value === ']') {
            depth--;
            if (depth === 0) break;
          }
          content.push(tok);
        }
        if (content.length !== 1) throw new QueryError('Invalid subscript in filter path');
        const only = content[0];
        if (only.type === 'literal' && (typeof only.value === 'string' || typeof only.value === 'number')) {
          segments.push({ kind: 'key', key: String(only.value) });
        } else throw new QueryError('Invalid subscript in filter path');
      } else break;
    }
    return root ? { type: 'ref', root: true, segments } : { type: 'ref', segments };
  }

  const ast = parseOr();
  if (index < tokens.length) throw new QueryError('Unexpected trailing token in filter');
  return ast;
}

function compareValues(op, left, right) {
  if (op === '==') return deepEqual(left, right);
  if (op === '!=') return !deepEqual(left, right);
  if (left == null || right == null) return false;
  if (op === '<') return left < right;
  if (op === '<=') return left <= right;
  if (op === '>') return left > right;
  if (op === '>=') return left >= right;
  return false;
}

function deepEqual(left, right) {
  if (left === right) return true;
  if (Number.isNaN(left) && Number.isNaN(right)) return true;
  if (left == null || right == null) return left == null && right == null;
  if (typeof left !== 'object' || typeof right !== 'object') return false;
  if (Array.isArray(left) || Array.isArray(right)) {
    if (!Array.isArray(left) || !Array.isArray(right) || left.length !== right.length) return false;
    for (let i = 0; i < left.length; i++) {
      if (!deepEqual(left[i], right[i])) return false;
    }
    return true;
  }
  const leftKeys = Object.keys(left);
  const rightKeys = Object.keys(right);
  if (leftKeys.length !== rightKeys.length) return false;
  for (const key of leftKeys) {
    if (!Object.prototype.hasOwnProperty.call(right, key) || !deepEqual(left[key], right[key])) return false;
  }
  return true;
}

function evalFilter(node, candidate, root) {
  switch (node.type) {
    case 'literal':
      return Boolean(node.value);
    case 'ref': {
      return resolveRef(node, candidate, root);
    }
    case 'call':
      return evalCall(node, candidate, root);
    case 'not':
      return !truthyFilter(node.arg, candidate, root);
    case 'binary': {
      if (node.op === '&&')
        return truthyFilter(node.left, candidate, root) && truthyFilter(node.right, candidate, root);
      return truthyFilter(node.left, candidate, root) || truthyFilter(node.right, candidate, root);
    }
    case 'in': {
      const left = filterOperand(node.left, candidate, root);
      if (!left.found) return false;
      let values;
      if (node.right.type === 'array') values = node.right.items;
      else {
        const right = filterOperand(node.right, candidate, root);
        if (!right.found || !Array.isArray(right.value)) {
          throw new QueryError('Operator "in" needs an array on the right');
        }
        values = right.value;
      }
      return values.some((value) => deepEqual(left.value, value));
    }
    case 'compare': {
      if (node.regex) {
        const left = filterOperand(node.left, candidate, root);
        if (!left.found) return node.op === '!~';
        const matched = typeof left.value === 'string' && node.regex.test(left.value);
        return node.op === '=~' ? matched : !matched;
      }
      const left = filterOperand(node.left, candidate, root);
      const right = filterOperand(node.right, candidate, root);
      if (isOperandNode(node.left) && !left.found) return node.op === '!=';
      if (isOperandNode(node.right) && !right.found) return node.op === '!=';
      return compareValues(node.op, left.value, right.value);
    }
    default:
      return false;
  }
}

function isOperandNode(node) {
  return node.type === 'ref' || node.type === 'call';
}

function resolveRef(node, candidate, root) {
  let value = node.root ? root : candidate;
  for (const seg of node.segments) {
    if (value == null || typeof value !== 'object') return { found: false, value: undefined };
    if (Array.isArray(value)) {
      const idx = Number(seg.key);
      if (!Number.isInteger(idx) || idx < 0 || idx >= value.length) return { found: false, value: undefined };
      value = value[idx];
    } else {
      if (!Object.prototype.hasOwnProperty.call(value, seg.key)) return { found: false, value: undefined };
      value = value[seg.key];
    }
  }
  return { found: true, value };
}

function evalCall(node, candidate, root) {
  const definition = node[CALL_IMPLEMENTATION];
  if (definition && definition.custom) {
    const args = node.args.map((argNode) => filterOperand(argNode, candidate, root).value);
    let result;
    try {
      result = definition.fn(args, { root, current: candidate });
      if (result && typeof result.then === 'function') {
        throw new Error('functions must return a value synchronously');
      }
    } catch (error) {
      const message = error && error.message ? error.message : String(error);
      throw new QueryError('Function "' + node.name + '" failed: ' + message);
    }
    return result === undefined ? { found: false, value: undefined } : { found: true, value: result };
  }
  if (node.name === 'count') {
    const evaluated = evaluateSegments(
      root,
      node.query.segments,
      { limit: Infinity, dedupe: false },
      node.query.root ? root : candidate,
    );
    if (evaluated.truncated) throw new QueryError('Function "count" exceeded the query evaluation limit');
    return { found: true, value: evaluated.matches.length };
  }
  const operands = node.args.map((argNode) => filterOperand(argNode, candidate, root));
  const arg = operands[0] || { found: false, value: undefined };
  const value = arg.value;
  if (node.name === 'match' || node.name === 'search') {
    if (!arg.found || typeof value !== 'string') return { found: true, value: false };
    return { found: true, value: node.regex.test(value) };
  }
  if (node.name === 'value') return arg;
  if (node.name === 'sum' || node.name === 'min' || node.name === 'max' || node.name === 'avg') {
    const numbers = [];
    const collect = (entry) => {
      if (Array.isArray(entry)) {
        for (const item of entry) if (!collect(item)) return false;
        return true;
      }
      if (typeof entry === 'number' && Number.isFinite(entry)) {
        numbers.push(entry);
        return true;
      }
      return false;
    };
    for (const operand of operands) {
      if (!operand.found || !collect(operand.value)) return { found: false, value: undefined };
    }
    if (node.name === 'sum') {
      let total = 0;
      for (const number of numbers) total += number;
      return { found: true, value: total };
    }
    if (numbers.length === 0) return { found: false, value: undefined };
    if (node.name === 'min' || node.name === 'max') {
      let result = numbers[0];
      for (let i = 1; i < numbers.length; i++) {
        result = node.name === 'min' ? Math.min(result, numbers[i]) : Math.max(result, numbers[i]);
      }
      return { found: true, value: result };
    }
    let total = 0;
    for (const number of numbers) total += number;
    return { found: true, value: total / numbers.length };
  }
  if (!arg.found) return { found: false, value: undefined };
  if (typeof value === 'string') return { found: true, value: Array.from(value).length };
  if (Array.isArray(value)) return { found: true, value: value.length };
  if (isPlainObject(value)) return { found: true, value: Object.keys(value).length };
  return { found: false, value: undefined };
}

function truthyFilter(node, candidate, root) {
  if (isOperandNode(node)) {
    const result = evalFilter(node, candidate, root);
    return result.found ? Boolean(result.value) : false;
  }
  return Boolean(evalFilter(node, candidate, root));
}

function filterOperand(node, candidate, root) {
  if (isOperandNode(node)) return evalFilter(node, candidate, root);
  if (node.type === 'literal') return { found: true, value: node.value };
  return { found: true, value: Boolean(evalFilter(node, candidate, root)) };
}

/* ------------------------------------------------------------ path parser */

function parseBracketSelector(s, open, functions) {
  const close = findBracketEnd(s, open);
  const inner = s.slice(open + 1, close).trim();
  if (!inner) throw new QueryError('Empty [] selector');
  const next = close + 1;
  if (inner === '*') return { segment: { kind: 'wildcard' }, next };
  if (inner.startsWith('?')) {
    let expr = inner.slice(1).trim();
    if (expr.startsWith('(')) {
      let depth = 0;
      let end = -1;
      let quote = null;
      for (let i = 0; i < expr.length; i++) {
        const ch = expr[i];
        if (quote) {
          if (ch === '\\') {
            i++;
            continue;
          }
          if (ch === quote) quote = null;
          continue;
        }
        if (ch === '"' || ch === "'") {
          quote = ch;
          continue;
        }
        if (ch === '/') {
          i = readRegexLiteral(expr, i).next - 1;
          continue;
        }
        if (ch === '(') depth++;
        else if (ch === ')') {
          depth--;
          if (depth === 0) {
            end = i;
            break;
          }
        }
      }
      if (end === expr.length - 1) expr = expr.slice(1, -1).trim();
    }
    return { segment: { kind: 'filter', predicate: parseFilter(expr, functions) }, next };
  }
  const parts = splitTopLevel(inner).map((part) => part.trim());
  if (parts.length > 1) {
    const selectors = parts.map((part) => parseScalarSelector(part));
    return { segment: { kind: 'union', selectors }, next };
  }
  return { segment: parseScalarSelector(inner), next };
}

function parseScalarSelector(part) {
  if (!part) throw new QueryError('Empty selector');
  if (part[0] === '"' || part[0] === "'") {
    const read = readString(part, 0);
    if (read.next !== part.length) throw new QueryError('Unexpected characters after quoted key');
    return { kind: 'key', key: read.value };
  }
  if (/^-?\d+$/.test(part)) return { kind: 'index', index: Number(part) };
  if (/^-?\d*:-?\d*(?::-?\d*)?$/.test(part)) {
    const bits = part.split(':');
    const num = (text) => (text == null || text === '' ? null : Number(text));
    return { kind: 'slice', start: num(bits[0]), end: num(bits[1]), step: num(bits[2]) };
  }
  if (part === '*') return { kind: 'wildcard' };
  throw new QueryError('Invalid selector "' + part + '"');
}

function parseQuery(expression, functions) {
  const source = String(expression == null ? '' : expression).trim();
  if (!source) throw new QueryError('查询表达式为空');
  if (source[0] !== '$') throw new QueryError('查询必须以 $ 开头');
  let i = 1;
  const segments = [];
  while (i < source.length) {
    const ch = source[i];
    if (ch === '.') {
      const recursive = source[i + 1] === '.';
      i += recursive ? 2 : 1;
      if (source[i] === '[') {
        const parsed = parseBracketSelector(source, i, functions);
        i = parsed.next;
        segments.push(recursive ? { kind: 'descendant', selector: parsed.segment } : parsed.segment);
        continue;
      }
      const { name, end } = readName(source, i);
      if (!name) throw new QueryError('Expected property name at ' + (i + 1));
      i = end;
      const selector = name === '*' ? { kind: 'wildcard' } : { kind: 'key', key: name };
      segments.push(recursive ? { kind: 'descendant', selector } : selector);
      continue;
    }
    if (ch === '[') {
      const parsed = parseBracketSelector(source, i, functions);
      segments.push(parsed.segment);
      i = parsed.next;
      continue;
    }
    throw new QueryError('Unexpected character "' + ch + '" at ' + (i + 1));
  }
  if (segments.length === 0) return [];
  return segments;
}

/* --------------------------------------------------------------- evaluator */

function descendantKeyMatches(item, selector, out, counter, limit) {
  const value = item.value;
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) {
      if (counter.count++ >= MAX_VISITS || out.length >= limit) return;
      const childPath = appendIndex(item.path, i);
      if (selector.kind === 'wildcard') out.push({ value: value[i], path: childPath });
      if (value[i] !== null && typeof value[i] === 'object')
        descendantKeyMatches({ value: value[i], path: childPath }, selector, out, counter, limit);
    }
    return;
  }
  if (!isPlainObject(value)) return;
  const keys = Object.keys(value);
  for (let i = 0; i < keys.length; i++) {
    if (counter.count++ >= MAX_VISITS || out.length >= limit) return;
    const key = keys[i];
    const childPath = appendKey(item.path, key);
    if (selector.kind === 'wildcard' || key === selector.key) out.push({ value: value[key], path: childPath });
    if (value[key] !== null && typeof value[key] === 'object') {
      descendantKeyMatches({ value: value[key], path: childPath }, selector, out, counter, limit);
    }
  }
}

function sliceIndexes(length, start, end, step) {
  const out = [];
  const stride = step == null ? 1 : step;
  if (!Number.isInteger(stride) || stride === 0) return out;
  if (stride > 0) {
    const from = start == null ? 0 : start < 0 ? Math.max(0, length + start) : Math.min(start, length);
    const to = end == null ? length : end < 0 ? Math.max(0, length + end) : Math.min(end, length);
    for (let i = from; i < to; i += stride) out.push(i);
  } else {
    const from = start == null ? length - 1 : start < 0 ? length + start : Math.min(start, length - 1);
    const to = end == null ? -1 : end < 0 ? length + end : Math.min(end, length - 1);
    for (let i = from; i > to && i >= 0; i += stride) out.push(i);
  }
  return out;
}

function applySelector(node, selector, out, counter, root, limit = MAX_RESULTS) {
  const value = node.value;
  switch (selector.kind) {
    case 'key': {
      if (isPlainObject(value) && Object.prototype.hasOwnProperty.call(value, selector.key)) {
        out.push({ value: value[selector.key], path: appendKey(node.path, selector.key) });
      }
      break;
    }
    case 'index': {
      if (!Array.isArray(value)) break;
      const index = selector.index < 0 ? value.length + selector.index : selector.index;
      if (index >= 0 && index < value.length) out.push({ value: value[index], path: appendIndex(node.path, index) });
      break;
    }
    case 'wildcard': {
      if (Array.isArray(value)) {
        for (let i = 0; i < value.length && out.length < limit; i++) {
          out.push({ value: value[i], path: appendIndex(node.path, i) });
        }
      } else if (isPlainObject(value)) {
        const keys = Object.keys(value);
        for (let i = 0; i < keys.length && out.length < limit; i++) {
          out.push({ value: value[keys[i]], path: appendKey(node.path, keys[i]) });
        }
      }
      break;
    }
    case 'slice': {
      if (!Array.isArray(value)) break;
      const indexes = sliceIndexes(value.length, selector.start, selector.end, selector.step);
      for (let i = 0; i < indexes.length && out.length < limit; i++) {
        out.push({ value: value[indexes[i]], path: appendIndex(node.path, indexes[i]) });
      }
      break;
    }
    case 'union': {
      for (const sub of selector.selectors) applySelector(node, sub, out, counter, root, limit);
      break;
    }
    case 'filter': {
      const entries = [];
      if (Array.isArray(value)) {
        for (let i = 0; i < value.length; i++) entries.push({ child: value[i], path: appendIndex(node.path, i) });
      } else if (isPlainObject(value)) {
        for (const key of Object.keys(value)) entries.push({ child: value[key], path: appendKey(node.path, key) });
      }
      for (const entry of entries) {
        if (out.length >= limit || counter.count++ >= MAX_VISITS) break;
        if (truthyFilter(selector.predicate, entry.child, root)) out.push({ value: entry.child, path: entry.path });
      }
      break;
    }
    default:
      break;
  }
}

/* For descendant selectors other than key/wildcard: apply the selector to every
   node in the subtree (starting with the node itself) in pre-order. */
function descendantApply(item, selector, out, counter, root, limit) {
  if (out.length >= limit || counter.count >= MAX_VISITS) return;
  applySelector(item, selector, out, counter, root, limit);
  const value = item.value;
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) {
      if (out.length >= limit || counter.count++ >= MAX_VISITS) return;
      descendantApply({ value: value[i], path: appendIndex(item.path, i) }, selector, out, counter, root, limit);
    }
  } else if (isPlainObject(value)) {
    const keys = Object.keys(value);
    for (let i = 0; i < keys.length; i++) {
      if (out.length >= limit || counter.count++ >= MAX_VISITS) return;
      descendantApply(
        { value: value[keys[i]], path: appendKey(item.path, keys[i]) },
        selector,
        out,
        counter,
        root,
        limit,
      );
    }
  }
}

function evaluateSegments(root, segments, options, startValue = root) {
  const limit =
    options.limit === Infinity
      ? Infinity
      : Number.isFinite(options.limit) && options.limit > 0
        ? Math.floor(options.limit)
        : MAX_RESULTS;
  const counter = { count: 0 };
  let nodes = [{ value: startValue, path: '$' }];
  let truncated = false;
  for (const segment of segments) {
    const next = [];
    if (segment.kind === 'descendant') {
      for (const node of nodes) {
        const before = next.length;
        if (segment.selector.kind === 'wildcard' || segment.selector.kind === 'key') {
          descendantKeyMatches(node, segment.selector, next, counter, limit);
        } else {
          descendantApply(node, segment.selector, next, counter, root, limit);
        }
        if (next.length >= limit) {
          if (next.length > limit) next.length = limit;
          truncated = true;
          break;
        }
        if (next.length - before >= limit) {
          truncated = true;
          break;
        }
        if (counter.count >= MAX_VISITS) {
          truncated = true;
          break;
        }
      }
    } else {
      for (const node of nodes) {
        applySelector(node, segment, next, counter, root, limit);
        if (next.length >= limit) {
          if (next.length > limit) next.length = limit;
          truncated = true;
          break;
        }
        if (counter.count >= MAX_VISITS) {
          truncated = true;
          break;
        }
      }
    }
    nodes = next;
    if (nodes.length === 0) break;
  }
  const seen = new Set();
  const dedupe = options.dedupe !== false;
  const matches = [];
  for (const node of nodes) {
    if (dedupe) {
      if (seen.has(node.path)) continue;
      seen.add(node.path);
    }
    matches.push(node);
    if (matches.length >= limit) {
      truncated = true;
      break;
    }
  }
  return { ok: true, matches, truncated };
}

export function evaluateJsonPath(root, expression, options = {}) {
  try {
    const segments = parseQuery(expression, functionTableFrom(options.functions));
    return evaluateSegments(root, segments, options);
  } catch (error) {
    return { ok: false, error: error && error.message ? error.message : String(error) };
  }
}

export function normalizeQueryPath(path) {
  if (typeof path !== 'string') return '';
  if (path === '$') return '$';
  if (path.startsWith('$')) return path;
  return '$.' + path;
}

/* Turn a tree-model path (which omits the leading `$`, e.g. `items[0].tags`)
   into an absolute JSONPath. */
export function absoluteQueryPath(path) {
  if (typeof path !== 'string' || !path) return '$';
  if (path === '$' || path.startsWith('$.') || path.startsWith('$[')) return path;
  return path.startsWith('[') ? '$' + path : '$.' + path;
}

/* Rebase a match path produced by evaluating against a sub-root (for example
   the table node currently shown) onto the document root, so displayed and
   clickable result paths keep addressing real document nodes. */
export function rebaseQueryPath(rootPath, matchPath) {
  if (typeof matchPath !== 'string' || !matchPath.startsWith('$')) return matchPath;
  if (typeof rootPath !== 'string' || !rootPath || rootPath === '$') return matchPath;
  if (matchPath === '$') return rootPath;
  return rootPath + matchPath.slice(1);
}

export function parseQueryAst(expression, options = {}) {
  try {
    return { ok: true, segments: parseQuery(expression, functionTableFrom(options.functions)) };
  } catch (error) {
    return { ok: false, error: error && error.message ? error.message : String(error) };
  }
}
