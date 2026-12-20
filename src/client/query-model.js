/* Pure JSONPath query evaluator and loose document parser.
   Supported: $, .key, ['key'], [n], [start:end:step], [*], [a,b],
   ..key, ..*, ..[selector], filters with root references, functions
   (length, size, count, match, search), regex operators (=~, !~),
   &&, ||, ! and parentheses. */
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
const CALL_FUNCTIONS = ['length', 'size', 'count', ...REGEX_FUNCTIONS];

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
    const two = src.slice(i, i + 2);
    if (['&&', '||', '==', '!=', '<=', '>=', '=~', '!~'].includes(two)) {
      tokens.push({ type: 'op', value: two });
      i += 2;
      continue;
    }
    if (ch === '<' || ch === '>') {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }
    if ('!()@.[],'.includes(ch)) {
      tokens.push({ type: 'punct', value: ch });
      i++;
      continue;
    }
    if (ch === '"' || ch === "'") {
      const read = readString(src, i);
      tokens.push({ type: 'literal', value: read.value });
      i = read.next;
      continue;
    }
    if (ch === '/') {
      const read = readRegexLiteral(src, i);
      tokens.push({ type: 'regex', pattern: read.pattern, flags: read.flags });
      i = read.next;
      continue;
    }
    if (/[0-9-]/.test(ch) && (ch !== '-' || /[0-9]/.test(src[i + 1] || ''))) {
      const match = /^-?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.exec(src.slice(i));
      if (!match) throw new QueryError('Invalid number at ' + (i + 1));
      tokens.push({ type: 'literal', value: Number(match[0]) });
      i += match[0].length;
      continue;
    }
    if (/[A-Za-z_$]/.test(ch)) {
      let end = i;
      while (end < src.length && /[A-Za-z0-9_$]/.test(src[end])) end++;
      const word = src.slice(i, end);
      if (word === 'true') tokens.push({ type: 'literal', value: true });
      else if (word === 'false') tokens.push({ type: 'literal', value: false });
      else if (word === 'null') tokens.push({ type: 'literal', value: null });
      else tokens.push({ type: 'name', value: word });
      i = end;
      continue;
    }
    throw new QueryError('Unexpected character "' + ch + '" in filter');
  }
  return tokens;
}

function parseFilter(src) {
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
    if (!CALL_FUNCTIONS.includes(name)) {
      throw new QueryError('Unknown function "' + name + '" (supported: ' + CALL_FUNCTIONS.join(', ') + ')');
    }
    const finalArgs = base ? [base, ...args] : args;
    const isRegexFn = REGEX_FUNCTIONS.includes(name);
    const expected = isRegexFn ? 2 : 1;
    if (finalArgs.length !== expected) {
      throw new QueryError('Function "' + name + '" expects ' + expected + ' argument(s)');
    }
    if (isRegexFn) {
      const regex = regexFromNode(finalArgs[1], name === 'match');
      if (!regex) {
        throw new QueryError(
          'Function "' + name + '" needs a regular expression or string pattern as its second argument',
        );
      }
      return { type: 'call', name, args: [finalArgs[0]], regex };
    }
    return { type: 'call', name, args: finalArgs };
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
  if (op === '==') return left === right || (left == null && right == null);
  if (op === '!=') return !(left === right || (left == null && right == null));
  if (left == null || right == null) return false;
  if (op === '<') return left < right;
  if (op === '<=') return left <= right;
  if (op === '>') return left > right;
  if (op === '>=') return left >= right;
  return false;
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
  const arg = filterOperand(node.args[0], candidate, root);
  const value = arg.value;
  if (node.name === 'match' || node.name === 'search') {
    if (!arg.found || typeof value !== 'string') return { found: true, value: false };
    return { found: true, value: node.regex.test(value) };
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

function parseBracketSelector(s, open) {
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
    return { segment: { kind: 'filter', predicate: parseFilter(expr) }, next };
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

function parseQuery(expression) {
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
        const parsed = parseBracketSelector(source, i);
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
      const parsed = parseBracketSelector(source, i);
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

function descendantKeyMatches(item, selector, out, counter) {
  const value = item.value;
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) {
      if (counter.count++ >= MAX_VISITS || out.length >= MAX_RESULTS) return;
      const childPath = appendIndex(item.path, i);
      if (selector.kind === 'wildcard') out.push({ value: value[i], path: childPath });
      if (value[i] !== null && typeof value[i] === 'object')
        descendantKeyMatches({ value: value[i], path: childPath }, selector, out, counter);
    }
    return;
  }
  if (!isPlainObject(value)) return;
  const keys = Object.keys(value);
  for (let i = 0; i < keys.length; i++) {
    if (counter.count++ >= MAX_VISITS || out.length >= MAX_RESULTS) return;
    const key = keys[i];
    const childPath = appendKey(item.path, key);
    if (selector.kind === 'wildcard' || key === selector.key) out.push({ value: value[key], path: childPath });
    if (value[key] !== null && typeof value[key] === 'object') {
      descendantKeyMatches({ value: value[key], path: childPath }, selector, out, counter);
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

function applySelector(node, selector, out, counter, root) {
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
        for (let i = 0; i < value.length && out.length < MAX_RESULTS; i++) {
          out.push({ value: value[i], path: appendIndex(node.path, i) });
        }
      } else if (isPlainObject(value)) {
        const keys = Object.keys(value);
        for (let i = 0; i < keys.length && out.length < MAX_RESULTS; i++) {
          out.push({ value: value[keys[i]], path: appendKey(node.path, keys[i]) });
        }
      }
      break;
    }
    case 'slice': {
      if (!Array.isArray(value)) break;
      const indexes = sliceIndexes(value.length, selector.start, selector.end, selector.step);
      for (let i = 0; i < indexes.length && out.length < MAX_RESULTS; i++) {
        out.push({ value: value[indexes[i]], path: appendIndex(node.path, indexes[i]) });
      }
      break;
    }
    case 'union': {
      for (const sub of selector.selectors) applySelector(node, sub, out, counter, root);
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
        if (out.length >= MAX_RESULTS || counter.count++ >= MAX_VISITS) break;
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
  applySelector(item, selector, out, counter, root);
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

export function evaluateJsonPath(root, expression, options = {}) {
  let segments;
  try {
    segments = parseQuery(expression);
  } catch (error) {
    return { ok: false, error: error && error.message ? error.message : String(error) };
  }
  const limit = Number.isFinite(options.limit) && options.limit > 0 ? Math.floor(options.limit) : MAX_RESULTS;
  const counter = { count: 0 };
  let nodes = [{ value: root, path: '$' }];
  let truncated = false;
  for (const segment of segments) {
    const next = [];
    if (segment.kind === 'descendant') {
      for (const node of nodes) {
        const before = next.length;
        if (segment.selector.kind === 'wildcard' || segment.selector.kind === 'key') {
          descendantKeyMatches(node, segment.selector, next, counter);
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
        applySelector(node, segment, next, counter, root);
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
  const matches = [];
  for (const node of nodes) {
    if (seen.has(node.path)) continue;
    seen.add(node.path);
    matches.push(node);
    if (matches.length >= limit) {
      truncated = true;
      break;
    }
  }
  return { ok: true, matches, truncated };
}

export function normalizeQueryPath(path) {
  if (typeof path !== 'string') return '';
  if (path === '$') return '$';
  if (path.startsWith('$')) return path;
  return '$.' + path;
}

export function parseQueryAst(expression) {
  try {
    return { ok: true, segments: parseQuery(expression) };
  } catch (error) {
    return { ok: false, error: error && error.message ? error.message : String(error) };
  }
}
