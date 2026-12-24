import JSON5 from 'json5';
import { parse as parseJsonc, parseTree, printParseErrorCode } from 'jsonc-parser';
import { appendJsonPathIndex, appendJsonPathKey } from './json-path.js';

/* JSON tree model: decoding, tolerant parsing, value tree, row projection, paths and persisted-expansion codecs. */
function decodeContent(content) {
  if (!content) return null;
  if (content.kind === 'text') return content.text;
  if (content.kind === 'bytes') {
    try {
      return new TextDecoder('utf-8').decode(content.data);
    } catch (error) {
      return null;
    }
  }
  return null;
}

function locate(text, position) {
  let line = 1;
  let column = 1;
  const stop = Math.min(position, text.length);
  for (let i = 0; i < stop; i++) {
    if (text[i] === '\n') {
      line++;
      column = 1;
    } else column++;
  }
  return { line, column };
}

const JSONC_READ_OPTIONS = { allowTrailingComma: true, disallowComments: false, allowEmptyContent: false };
const JSONC_STRICT_OPTIONS = { allowTrailingComma: false, disallowComments: true, allowEmptyContent: false };
const SAFE_KEY = /^[A-Za-z_$][\w$]*$/;

const JSONC_ERROR_MESSAGES = {
  InvalidSymbol: 'Unexpected symbol',
  InvalidNumberFormat: 'Invalid number format',
  PropertyNameExpected: 'Property name expected',
  ValueExpected: 'Value expected',
  ColonExpected: 'Colon expected',
  CommaExpected: 'Comma expected',
  CloseBraceExpected: 'Closing brace expected',
  CloseBracketExpected: 'Closing bracket expected',
  EndOfFileExpected: 'Unexpected content after JSON value',
  InvalidCommentToken: 'Invalid comment',
  UnexpectedEndOfComment: 'Unterminated comment',
  UnexpectedEndOfString: 'Unterminated string',
  UnexpectedEndOfNumber: 'Unexpected end of number',
  InvalidUnicode: 'Invalid unicode escape',
  InvalidEscapeCharacter: 'Invalid escape character',
  InvalidCharacter: 'Invalid character',
};

function friendlyJsoncError(error) {
  const name = printParseErrorCode(error && error.error);
  return JSONC_ERROR_MESSAGES[name] || name || 'Invalid JSON';
}

function positionOfLineColumn(text, line, column) {
  if (!(line >= 1) || !(column >= 1)) return -1;
  let currentLine = 1;
  let i = 0;
  while (currentLine < line && i < text.length) {
    if (text[i] === '\n') currentLine++;
    i++;
  }
  if (currentLine !== line) return -1;
  return Math.min(text.length, i + column - 1);
}

/* Best-effort source offset map (root path '' -> '$', children use the
   same path grammar as nodePath). Strict JSON/JSONC uses jsonc-parser's
   offsets. JSON5, JSONL and any input the recovery tree could not parse
   use the small tolerant scanner below, so every node the viewer accepts
   still has a source position. */
const SOURCE_WHITESPACE = /\s/;
const IDENTIFIER_ESCAPE = /\\u\{([0-9a-fA-F]+)\}|\\u([0-9a-fA-F]{4})/g;

function sourcePathForKey(path, key) {
  const keyText = String(key);
  return SAFE_KEY.test(keyText) ? (path ? path + '.' + keyText : keyText) : path + '[' + JSON.stringify(keyText) + ']';
}

function buildSourceMapFromTree(root) {
  const map = new Map();
  if (!root) return map;
  const visit = (node, path, at) => {
    if (!node) return;
    map.set(path === '' ? '$' : path, at == null ? node.offset : at);
    if (node.type === 'object' && Array.isArray(node.children)) {
      for (let i = 0; i < node.children.length; i++) {
        const prop = node.children[i];
        const pair = prop && prop.children;
        if (!pair || pair.length < 2) continue;
        const keyNode = pair[0];
        const key = keyNode && typeof keyNode.value === 'string' ? keyNode.value : '';
        visit(pair[1], sourcePathForKey(path, key), prop.offset);
      }
    } else if (node.type === 'array' && Array.isArray(node.children)) {
      for (let i = 0; i < node.children.length; i++) {
        visit(node.children[i], path + '[' + i + ']');
      }
    }
  };
  visit(root, '');
  return map;
}

function skipSourceSpace(text, start) {
  let i = start;
  while (i < text.length) {
    const ch = text[i];
    if (SOURCE_WHITESPACE.test(ch)) {
      i++;
      continue;
    }
    if (ch === '/' && text[i + 1] === '/') {
      i += 2;
      while (i < text.length && text[i] !== '\n' && text[i] !== '\r') i++;
      continue;
    }
    if (ch === '/' && text[i + 1] === '*') {
      const close = text.indexOf('*/', i + 2);
      i = close < 0 ? text.length : close + 2;
      continue;
    }
    break;
  }
  return i;
}

function readSourceString(text, start) {
  const quote = text[start];
  let i = start + 1;
  let value = '';
  while (i < text.length) {
    const ch = text[i];
    if (ch === quote) return { value, end: i + 1 };
    if (ch !== '\\') {
      value += ch;
      i++;
      continue;
    }
    const next = text[i + 1];
    if (next === undefined) {
      i++;
      break;
    }
    if (next === '\r' || next === '\n' || next === '\u2028' || next === '\u2029') {
      i += next === '\r' && text[i + 2] === '\n' ? 3 : 2;
      continue;
    }
    if (next === 'b') {
      value += '\b';
      i += 2;
      continue;
    }
    if (next === 'f') {
      value += '\f';
      i += 2;
      continue;
    }
    if (next === 'n') {
      value += '\n';
      i += 2;
      continue;
    }
    if (next === 'r') {
      value += '\r';
      i += 2;
      continue;
    }
    if (next === 't') {
      value += '\t';
      i += 2;
      continue;
    }
    if (next === 'v') {
      value += '\v';
      i += 2;
      continue;
    }
    if (next === '0') {
      value += text[i + 2] >= '0' && text[i + 2] <= '9' ? '0' : '\0';
      i += 2;
      continue;
    }
    if (next === 'x') {
      const hex = text.slice(i + 2, i + 4);
      if (/^[0-9a-fA-F]{2}$/.test(hex)) {
        value += String.fromCharCode(parseInt(hex, 16));
        i += 4;
      } else {
        value += 'x';
        i += 2;
      }
      continue;
    }
    if (next === 'u') {
      if (text[i + 2] === '{') {
        const close = text.indexOf('}', i + 3);
        const hex = close >= 0 ? text.slice(i + 3, close) : '';
        const code = /^[0-9a-fA-F]+$/.test(hex) ? parseInt(hex, 16) : NaN;
        if (Number.isFinite(code) && code >= 0 && code <= 0x10ffff) {
          value += String.fromCodePoint(code);
          i = close + 1;
        } else {
          value += 'u';
          i += 2;
        }
        continue;
      }
      const hex = text.slice(i + 2, i + 6);
      if (/^[0-9a-fA-F]{4}$/.test(hex)) {
        value += String.fromCharCode(parseInt(hex, 16));
        i += 6;
      } else {
        value += 'u';
        i += 2;
      }
      continue;
    }
    value += next;
    i += 2;
  }
  return { value, end: i };
}

function readSourceKey(text, start) {
  if (text[start] === '"' || text[start] === "'") return readSourceString(text, start);
  let i = start;
  while (i < text.length) {
    const ch = text[i];
    if (ch === ':' || SOURCE_WHITESPACE.test(ch)) break;
    if (ch === '/' && (text[i + 1] === '/' || text[i + 1] === '*')) break;
    if (ch === '\\' && text[i + 1] === 'u') {
      if (text[i + 2] === '{') {
        const close = text.indexOf('}', i + 3);
        i = close < 0 ? text.length : close + 1;
      } else {
        i += 6;
      }
      continue;
    }
    i++;
  }
  const raw = text.slice(start, i);
  const value =
    raw.indexOf('\\') < 0
      ? raw
      : raw.replace(IDENTIFIER_ESCAPE, (match, braced, four) => {
          const code = parseInt(braced || four, 16);
          if (!Number.isFinite(code) || code < 0 || code > 0x10ffff) return match;
          return String.fromCodePoint(code);
        });
  return { value, end: i };
}

function skipSourceToken(text, start) {
  let i = start;
  while (i < text.length) {
    const ch = text[i];
    if (SOURCE_WHITESPACE.test(ch) || ch === ',' || ch === ']' || ch === '}') break;
    if (ch === '/' && (text[i + 1] === '/' || text[i + 1] === '*')) break;
    i++;
  }
  return i > start ? i : Math.min(text.length, start + 1);
}

function scanSourceValue(text, start, map, path, anchor, base) {
  const at = skipSourceSpace(text, start);
  const ch = text[at];
  if (anchor == null) map.set(path === '' ? '$' : path, base + at);
  if (ch === '{') {
    let i = at + 1;
    while (i < text.length) {
      i = skipSourceSpace(text, i);
      if (i >= text.length) return i;
      if (text[i] === '}') return i + 1;
      const keyStart = i;
      const key = readSourceKey(text, i);
      if (key.end === keyStart) {
        i++;
        continue;
      }
      i = skipSourceSpace(text, key.end);
      if (text[i] === ':') i++;
      i = skipSourceSpace(text, i);
      const childPath = sourcePathForKey(path, key.value);
      map.set(childPath, base + keyStart);
      i = scanSourceValue(text, i, map, childPath, keyStart, base);
      i = skipSourceSpace(text, i);
      if (text[i] === ',') {
        i++;
        continue;
      }
      if (text[i] === '}') return i + 1;
      if (i >= text.length) return i;
      i++;
    }
    return i;
  }
  if (ch === '[') {
    let i = at + 1;
    let index = 0;
    while (i < text.length) {
      i = skipSourceSpace(text, i);
      if (i >= text.length) return i;
      if (text[i] === ']') return i + 1;
      const childPath = path + '[' + index + ']';
      map.set(childPath, base + i);
      i = scanSourceValue(text, i, map, childPath, i, base);
      index++;
      i = skipSourceSpace(text, i);
      if (text[i] === ',') {
        i++;
        continue;
      }
      if (text[i] === ']') return i + 1;
      if (i >= text.length) return i;
      i++;
    }
    return i;
  }
  if (ch === '"' || ch === "'") return readSourceString(text, at).end;
  if (at >= text.length) return at;
  return skipSourceToken(text, at);
}

function scanSourceMap(text) {
  const map = new Map();
  const at = skipSourceSpace(text, 0);
  map.set('$', at);
  scanSourceValue(text, at, map, '', null, 0);
  return map;
}

function scanJsonlSourceMap(text) {
  const map = new Map();
  map.set('$', 0);
  let index = 0;
  let record = 0;
  while (index <= text.length) {
    let end = text.indexOf('\n', index);
    if (end < 0) end = text.length;
    let contentEnd = end;
    if (contentEnd > index && text[contentEnd - 1] === '\r') contentEnd--;
    const lineText = text.slice(index, contentEnd);
    if (lineText.trim()) {
      const recordPath = '[' + record + ']';
      const at = skipSourceSpace(lineText, 0);
      map.set(recordPath, index + at);
      scanSourceValue(lineText, at, map, recordPath, at, index);
      record++;
    }
    if (end >= text.length) break;
    index = end + 1;
  }
  return map;
}

/* Single-pass source map scanner for strict JSON / JSONC. jsonc-parser's
   parseTree builds a full AST just so we can walk it once; this scanner only
   tracks container paths and token offsets. Anything outside the strict
   grammar (JSON5 identifiers, single quotes, hex numbers, ...) returns null
   so buildSourceMap falls back to the tolerant path below. */
function fastSkipSpaces(text, start, end) {
  let i = start;
  while (i < end) {
    const ch = text.charCodeAt(i);
    if (ch === 32 || ch === 9 || ch === 10 || ch === 13 || ch === 0xfeff) {
      i++;
      continue;
    }
    if (ch === 47) {
      const next = i + 1 < end ? text.charCodeAt(i + 1) : 0;
      if (next === 47) {
        i += 2;
        while (i < end && text.charCodeAt(i) !== 10 && text.charCodeAt(i) !== 13) i++;
        continue;
      }
      if (next === 42) {
        const close = text.indexOf('*/', i + 2);
        if (close < 0 || close + 2 > end) return -1;
        i = close + 2;
        continue;
      }
      return -1;
    }
    break;
  }
  return i;
}

function fastStringEnd(text, from, end) {
  let i = from + 1;
  while (i < end) {
    const ch = text.charCodeAt(i);
    if (ch === 34) return i + 1;
    if (ch === 92) {
      i += 2;
      continue;
    }
    if (ch === 10 || ch === 13) return -1;
    i++;
  }
  return -1;
}

function fastDecodeKey(text, start, end) {
  const innerStart = start + 1;
  const innerEnd = end - 1;
  for (let i = innerStart; i < innerEnd; i++) {
    if (text.charCodeAt(i) === 92) {
      try {
        const value = JSON.parse(text.slice(start, end));
        return typeof value === 'string' ? value : null;
      } catch (error) {
        return null;
      }
    }
  }
  return text.slice(innerStart, innerEnd);
}

function fastPrimitiveEnd(text, i, end) {
  const ch = text.charCodeAt(i);
  if (ch === 45 || (ch >= 48 && ch <= 57)) {
    let j = i + 1;
    while (j < end) {
      const code = text.charCodeAt(j);
      if ((code >= 48 && code <= 57) || code === 101 || code === 69 || code === 43 || code === 45 || code === 46) {
        j++;
        continue;
      }
      break;
    }
    return j;
  }
  if (text.startsWith('true', i) && i + 4 <= end) return i + 4;
  if (text.startsWith('false', i) && i + 5 <= end) return i + 5;
  if (text.startsWith('null', i) && i + 4 <= end) return i + 4;
  return -1;
}

function fastSkipValue(text, start, end) {
  let i = start;
  const first = text.charCodeAt(i);
  if (first === 34) return fastStringEnd(text, i, end);
  if (first !== 123 && first !== 91) return fastPrimitiveEnd(text, i, end);
  let depth = 0;
  while (i < end) {
    const ch = text.charCodeAt(i);
    if (ch === 34) {
      i = fastStringEnd(text, i, end);
      if (i < 0) return -1;
      continue;
    }
    if (ch === 47) {
      const next = i + 1 < end ? text.charCodeAt(i + 1) : 0;
      if (next === 47) {
        i += 2;
        while (i < end && text.charCodeAt(i) !== 10 && text.charCodeAt(i) !== 13) i++;
        continue;
      }
      if (next === 42) {
        const close = text.indexOf('*/', i + 2);
        if (close < 0 || close + 2 > end) return -1;
        i = close + 2;
        continue;
      }
      return -1;
    }
    if (ch === 123 || ch === 91) {
      depth++;
      i++;
      continue;
    }
    if (ch === 125 || ch === 93) {
      depth--;
      i++;
      if (depth === 0) return i;
      continue;
    }
    i++;
  }
  return -1;
}

function targetWithinPath(path, target) {
  if (path === '' || path === target) return true;
  if (!target.startsWith(path)) return false;
  const next = target.charAt(path.length);
  return next === '.' || next === '[';
}

/* When targetPath is omitted this returns the full Map. With a target it only
   returns the offset for that path (-1 when not found), pruning subtrees whose
   path cannot be an ancestor of the target and skipping their values without
   tokenising every node. */
function scanFastJsonMap(text, start, end, rootKey, rootPrefix, targetPath) {
  const onlyTarget = typeof targetPath === 'string';
  const map = onlyTarget ? null : new Map();
  const emit = (path, offset) => {
    if (!onlyTarget) {
      map.set(path, offset);
      return false;
    }
    return path === targetPath;
  };
  const stack = [{ type: 'root', path: rootPrefix, state: 'value' }];
  let i = start;
  while (stack.length > 0) {
    const frame = stack[stack.length - 1];
    if (frame.type === 'root' && frame.state === 'done') {
      i = fastSkipSpaces(text, i, end);
      if (i < 0 || i !== end) return null;
      return onlyTarget ? -1 : map;
    }
    i = fastSkipSpaces(text, i, end);
    if (i < 0 || i >= end) return null;
    const ch = text.charCodeAt(i);
    if (frame.type === 'object') {
      if (frame.state === 'key') {
        if (ch === 125) {
          stack.pop();
          i++;
          continue;
        }
        if (ch !== 34) return null;
        const keyStart = i;
        const keyEnd = fastStringEnd(text, i, end);
        if (keyEnd < 0) return null;
        const key = fastDecodeKey(text, i, keyEnd);
        if (key === null) return null;
        const childPath = sourcePathForKey(frame.path, key);
        if (emit(childPath, keyStart)) return keyStart;
        frame.pendingPath = childPath;
        frame.state = 'colon';
        i = keyEnd;
        continue;
      }
      if (frame.state === 'colon') {
        if (ch !== 58) return null;
        frame.state = 'value';
        i++;
        continue;
      }
      if (frame.state === 'comma') {
        if (ch === 44) {
          frame.state = 'key';
          i++;
          continue;
        }
        if (ch === 125) {
          stack.pop();
          i++;
          continue;
        }
        return null;
      }
    } else if (frame.type === 'array') {
      if (frame.state === 'comma') {
        if (ch === 44) {
          frame.state = 'value';
          i++;
          continue;
        }
        if (ch === 93) {
          stack.pop();
          i++;
          continue;
        }
        return null;
      }
      if (ch === 93) {
        /* empty array or trailing comma (JSONC) */
        stack.pop();
        i++;
        continue;
      }
    }

    /* A value for root / object member / array element starts at i. */
    let valuePath;
    if (frame.type === 'root') {
      valuePath = frame.path;
      if (emit(rootKey, i)) return i;
      frame.state = 'done';
    } else if (frame.type === 'object') {
      valuePath = frame.pendingPath;
      frame.pendingPath = null;
      frame.state = 'comma';
    } else {
      valuePath = frame.path + '[' + frame.index + ']';
      frame.index++;
      if (emit(valuePath, i)) return i;
      frame.state = 'comma';
    }
    if (onlyTarget && !targetWithinPath(valuePath, targetPath)) {
      const skipped = fastSkipValue(text, i, end);
      if (skipped < 0) return null;
      i = skipped;
      continue;
    }
    if (ch === 123) {
      stack.push({ type: 'object', path: valuePath, state: 'key', pendingPath: null });
      i++;
      continue;
    }
    if (ch === 91) {
      stack.push({ type: 'array', path: valuePath, state: 'value', index: 0 });
      i++;
      continue;
    }
    if (ch === 34) {
      const strEnd = fastStringEnd(text, i, end);
      if (strEnd < 0) return null;
      i = strEnd;
      continue;
    }
    const tokenEnd = fastPrimitiveEnd(text, i, end);
    if (tokenEnd < 0) return null;
    i = tokenEnd;
  }
  return null;
}

function buildFastSourceMap(text) {
  try {
    return scanFastJsonMap(text, 0, text.length, '$', '', undefined);
  } catch (error) {
    return null;
  }
}

function buildFastJsonlSourceMap(text) {
  try {
    const map = new Map();
    map.set('$', 0);
    const length = text.length;
    let index = 0;
    let record = 0;
    while (index <= length) {
      let end = text.indexOf('\n', index);
      if (end < 0) end = length;
      let contentEnd = end;
      if (contentEnd > index && text.charCodeAt(contentEnd - 1) === 13) contentEnd--;
      let j = index;
      while (j < contentEnd) {
        const code = text.charCodeAt(j);
        if (code === 32 || code === 9 || code === 13 || code === 11 || code === 12) j++;
        else break;
      }
      if (j < contentEnd) {
        const recordPath = '[' + record + ']';
        const lineMap = scanFastJsonMap(text, index, contentEnd, recordPath, recordPath, undefined);
        if (!lineMap) return null;
        for (const [key, value] of lineMap) map.set(key, value);
        record++;
      }
      if (end >= length) break;
      index = end + 1;
    }
    return map;
  } catch (error) {
    return null;
  }
}

/* Offset of one path without building the full map. Returns a number >= 0,
   -1 when the path is absent from a supported document, or null when the
   input needs the tolerant JSON5/JSONL fallback in buildSourceMap. */
export function findSourceOffset(text, targetPath, options) {
  const source = typeof text === 'string' ? text : '';
  const target = typeof targetPath === 'string' ? targetPath : '';
  if (!target) return -1;
  try {
    if (!(options && options.jsonl)) return scanFastJsonMap(source, 0, source.length, '$', '', target);
    if (target === '$') return 0;
    const length = source.length;
    let index = 0;
    let record = 0;
    while (index <= length) {
      let end = source.indexOf('\n', index);
      if (end < 0) end = length;
      let contentEnd = end;
      if (contentEnd > index && source.charCodeAt(contentEnd - 1) === 13) contentEnd--;
      let j = index;
      while (j < contentEnd) {
        const code = source.charCodeAt(j);
        if (code === 32 || code === 9 || code === 13 || code === 11 || code === 12) j++;
        else break;
      }
      if (j < contentEnd) {
        const recordPath = '[' + record + ']';
        if (targetWithinPath(recordPath, target)) {
          return scanFastJsonMap(source, index, contentEnd, recordPath, recordPath, target);
        }
        record++;
      }
      if (end >= length) break;
      index = end + 1;
    }
    return -1;
  } catch (error) {
    return null;
  }
}

function buildSourceMap(text, options) {
  const source = typeof text === 'string' ? text : '';
  if (options && options.jsonl) return buildFastJsonlSourceMap(source) || scanJsonlSourceMap(source);
  const fast = buildFastSourceMap(source);
  if (fast) return fast;
  try {
    const errors = [];
    const root = parseTree(source, errors, JSONC_READ_OPTIONS);
    if (root && errors.length === 0) return buildSourceMapFromTree(root);
  } catch (error) {
    /* fall through to the tolerant scanner */
  }
  return scanSourceMap(source);
}

function parseDocument(text, tolerant) {
  const attempt = (source) => {
    try {
      return { ok: true, value: JSON.parse(source) };
    } catch (error) {
      return { ok: false, error };
    }
  };
  const result = attempt(text);
  if (result.ok) return result;

  if (tolerant) {
    const errors = [];
    const value = parseJsonc(text, errors, JSONC_READ_OPTIONS);
    if (errors.length === 0) return { ok: true, value };

    let json5Error;
    let json5Position = -1;
    try {
      return { ok: true, value: JSON5.parse(text) };
    } catch (error) {
      json5Error = error;
      if (error && typeof error.lineNumber === 'number' && typeof error.columnNumber === 'number') {
        json5Position = positionOfLineColumn(text, error.lineNumber, error.columnNumber);
      }
    }

    const jsoncError = errors[0] || null;
    const jsoncPosition = jsoncError && typeof jsoncError.offset === 'number' ? jsoncError.offset : -1;
    if (json5Error && json5Position > jsoncPosition) {
      const raw = String((json5Error && json5Error.message) || json5Error);
      const message = raw
        .replace(/^JSON5:\s*/, '')
        .replace(/\s+at \d+:\d+\s*$/, '')
        .replace(/\s+/g, ' ')
        .trim();
      const at =
        json5Error && typeof json5Error.lineNumber === 'number' && typeof json5Error.columnNumber === 'number'
          ? { line: json5Error.lineNumber, column: json5Error.columnNumber }
          : json5Position >= 0
            ? locate(text, json5Position)
            : null;
      return { ok: false, message, at, position: json5Position };
    }
    const at = jsoncPosition >= 0 ? locate(text, jsoncPosition) : null;
    return { ok: false, message: friendlyJsoncError(jsoncError), at, position: jsoncPosition };
  }

  const raw = String((result.error && result.error.message) || result.error);
  let position = -1;
  const named = /position (\d+)/.exec(raw);
  if (named) position = Number(named[1]);
  if (position < 0) {
    const errors = [];
    parseJsonc(text, errors, JSONC_STRICT_OPTIONS);
    if (errors.length > 0 && typeof errors[0].offset === 'number') position = errors[0].offset;
  }
  const at = position >= 0 ? locate(text, position) : null;
  const message = raw
    .replace(/,\s*"[\s\S]*is not valid JSON"?\s*$/i, '')
    .replace(/\s*in JSON at position \d+.*$/i, '')
    .replace(/^JSON\.parse:\s*/, '')
    .replace(/\s+/g, ' ')
    .trim();
  return { ok: false, message, at, position };
}

/* JSONC-only check: comments and trailing commas are allowed, while JSON5-only
   syntax (unquoted keys, single quotes, ...) is not. */
function isValidJsonc(text) {
  const errors = [];
  parseJsonc(text, errors, JSONC_READ_OPTIONS);
  return errors.length === 0;
}

/* Parse JSON Lines / NDJSON: one JSON value per non-empty line. The result
   is an array of the parsed line values so tree and table views work on it
   directly; failures keep the original file line number. */
function parseJsonl(text, tolerant) {
  const source = typeof text === 'string' ? text : '';
  const lines = source.split(/\r?\n/);
  const values = [];
  let lineStart = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const start = lineStart;
    lineStart += line.length + (source[lineStart + line.length] === '\r' ? 2 : 1);
    if (!line.trim()) continue;
    const parsed = parseDocument(line, !!tolerant);
    if (!parsed.ok) {
      const column = parsed.at && parsed.at.column ? parsed.at.column : 1;
      const localPosition =
        typeof parsed.position === 'number' && parsed.position >= 0 ? parsed.position : Math.max(0, column - 1);
      return {
        ok: false,
        message: 'Line ' + (i + 1) + ': ' + (parsed.message || 'Invalid JSON'),
        at: { line: i + 1, column },
        position: start + localPosition,
      };
    }
    values.push(parsed.value);
  }
  return { ok: true, value: values };
}

/* ------------------------------------------------------------------ tree */

function isContainer(node) {
  return node.kind === 'object' || node.kind === 'array';
}

function shortPrimitive(value) {
  if (value === null) return 'null';
  if (Array.isArray(value)) return '[… ' + value.length + ']';
  if (typeof value === 'object') return '{… ' + Object.keys(value).length + '}';
  if (typeof value === 'string') {
    return JSON.stringify(value.length > 16 ? value.slice(0, 16) + '…' : value);
  }
  return String(value);
}

function containerPreview(value, kind) {
  const parts = [];
  if (kind === 'array') {
    for (let i = 0; i < value.length && parts.length < 4; i++) parts.push(shortPrimitive(value[i]));
    if (value.length > 4) parts.push('…');
  } else {
    const keys = Object.keys(value);
    for (let i = 0; i < keys.length && parts.length < 3; i++) {
      parts.push(keys[i] + ': ' + shortPrimitive(value[keys[i]]));
    }
    if (keys.length > 3) parts.push('…');
  }
  return parts.join(', ');
}

/* Build the flat node list lazily bounded: when `options.maxNodes` is given
   the walk stops after that many nodes and sets `truncated: true`, so callers
   that only need to know "too large to render" do not walk a huge subtree. */
function buildTree(rootValue, options) {
  const requested = options && typeof options.maxNodes === 'number' ? options.maxNodes : Infinity;
  const maxNodes = Number.isFinite(requested) && requested >= 0 ? Math.floor(requested) : Infinity;
  const nodes = [];
  let truncated = false;
  const visit = (key, value, depth, parentId, inArray) => {
    if (nodes.length >= maxNodes) {
      truncated = true;
      return -1;
    }
    const id = nodes.length;
    const kind = value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value;
    const node = {
      id,
      key,
      depth,
      parentId,
      inArray,
      kind,
      value,
      childIds: null,
      childCount: 0,
      preview: '',
    };
    nodes.push(node);
    if (kind === 'array' || kind === 'object') {
      const childIds = [];
      if (kind === 'array') {
        for (let i = 0; i < value.length; i++) {
          const childId = visit(i, value[i], depth + 1, id, true);
          if (childId < 0) break;
          childIds.push(childId);
        }
      } else {
        const keys = Object.keys(value);
        for (let i = 0; i < keys.length; i++) {
          const childId = visit(keys[i], value[keys[i]], depth + 1, id, false);
          if (childId < 0) break;
          childIds.push(childId);
        }
      }
      node.childIds = childIds;
      node.childCount = childIds.length;
      node.preview = containerPreview(value, kind);
    }
    return id;
  };
  const rootId = visit('', rootValue, 0, -1, false);
  return truncated ? { nodes, rootId, truncated: true } : { nodes, rootId };
}

function computeRows(tree, expanded, openSet) {
  const rows = [];
  const walk = (id) => {
    const node = tree.nodes[id];
    rows.push(node);
    if (!isContainer(node)) return;
    const open = openSet ? openSet.has(id) : expanded.has(id);
    if (!open) return;
    const children = node.childIds;
    for (let i = 0; i < children.length; i++) walk(children[i]);
    if (children.length > 0) {
      const parent = node.parentId >= 0 ? tree.nodes[node.parentId] : null;
      const comma = !!parent && parent.childIds[parent.childIds.length - 1] !== node.id;
      rows.push({ id: 'close:' + node.id, isClose: true, closeOf: node, depth: node.depth, comma });
    }
  };
  walk(tree.rootId);
  return rows;
}

function defaultExpanded(tree) {
  if (!tree) return new Set();
  const next = new Set([tree.rootId]);
  if (tree.nodes.length <= 400) {
    for (let i = 0; i < tree.nodes.length; i++) {
      const node = tree.nodes[i];
      if (node.depth <= 1 && isContainer(node)) next.add(node.id);
    }
  }
  return next;
}

function primitiveText(node) {
  if (node.kind === 'string') return JSON.stringify(node.value);
  if (node.kind === 'null') return 'null';
  return String(node.value);
}

const PATH_INDEX = typeof WeakMap === 'function' ? new WeakMap() : new Map();

function pathIndexOf(tree) {
  let index = PATH_INDEX.get(tree);
  if (!index) {
    index = new Map();
    for (let i = 0; i < tree.nodes.length; i++) {
      const node = tree.nodes[i];
      if (!node) continue;
      const key = nodePath(tree, node);
      if (!index.has(key)) index.set(key, i);
    }
    PATH_INDEX.set(tree, index);
  }
  return index;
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
    out = item.inArray ? appendJsonPathIndex(out, item.key) : appendJsonPathKey(out, String(item.key));
  }
  return out || '$';
}

function findNodeByPath(tree, path) {
  if (!tree || typeof path !== 'string' || !path) return -1;
  if (path === '$') return tree.rootId;
  const id = pathIndexOf(tree).get(path);
  return id == null ? -1 : id;
}

function compactOpenIds(openIds, limit) {
  const max = typeof limit === 'number' && limit > 0 ? Math.floor(limit) : 5000;
  const list = openIds && typeof openIds[Symbol.iterator] === 'function' ? Array.from(openIds) : [];
  const out = [];
  for (let i = 0; i < list.length && out.length < max; i++) {
    const id = list[i];
    if (typeof id === 'number' && Number.isFinite(id)) out.push(id);
  }
  return out;
}

function encodeStoredExpansion(openIds, limit) {
  const max = typeof limit === 'number' && limit > 0 ? Math.floor(limit) : 5000;
  const total =
    openIds && typeof openIds.size === 'number'
      ? openIds.size
      : openIds && typeof openIds.length === 'number'
        ? openIds.length
        : 0;
  const kept = compactOpenIds(openIds, max);
  return JSON.stringify({ version: 2, expanded: kept, truncated: kept.length < total });
}

function decodeStoredExpansion(raw) {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((id) => typeof id === 'number' && Number.isFinite(id)));
    }
    if (parsed && typeof parsed === 'object' && Array.isArray(parsed.expanded)) {
      return new Set(parsed.expanded.filter((id) => typeof id === 'number' && Number.isFinite(id)));
    }
  } catch (error) {
    /* invalid stored data falls back to defaults */
  }
  return null;
}

function intersectSets(sets) {
  const list = Array.isArray(sets) ? sets.filter((set) => set && typeof set.has === 'function') : [];
  if (list.length === 0) return null;
  const result = new Set(list[0]);
  for (let i = 1; i < list.length && result.size > 0; i++) {
    const other = list[i];
    for (const id of Array.from(result)) {
      if (!other.has(id)) result.delete(id);
    }
  }
  return result;
}

export {
  decodeContent,
  locate,
  buildSourceMap,
  parseDocument,
  isValidJsonc,
  parseJsonl,
  isContainer,
  shortPrimitive,
  containerPreview,
  buildTree,
  computeRows,
  defaultExpanded,
  primitiveText,
  nodePath,
  findNodeByPath,
  compactOpenIds,
  encodeStoredExpansion,
  decodeStoredExpansion,
  intersectSets,
};
