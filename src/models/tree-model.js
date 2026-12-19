import JSON5 from 'json5';
import { parse as parseJsonc, parseTree, printParseErrorCode } from 'jsonc-parser';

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
    if (text[i] === '\n') { line++; column = 1; } else column++;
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
  return SAFE_KEY.test(keyText)
    ? (path ? path + '.' + keyText : keyText)
    : path + '[' + JSON.stringify(keyText) + ']';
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
    if (SOURCE_WHITESPACE.test(ch)) { i++; continue; }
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
    if (ch !== '\\') { value += ch; i++; continue; }
    const next = text[i + 1];
    if (next === undefined) { i++; break; }
    if (next === '\r' || next === '\n' || next === '\u2028' || next === '\u2029') {
      i += next === '\r' && text[i + 2] === '\n' ? 3 : 2;
      continue;
    }
    if (next === 'b') { value += '\b'; i += 2; continue; }
    if (next === 'f') { value += '\f'; i += 2; continue; }
    if (next === 'n') { value += '\n'; i += 2; continue; }
    if (next === 'r') { value += '\r'; i += 2; continue; }
    if (next === 't') { value += '\t'; i += 2; continue; }
    if (next === 'v') { value += '\v'; i += 2; continue; }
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
      } else { value += 'x'; i += 2; }
      continue;
    }
    if (next === 'u') {
      if (text[i + 2] === '{') {
        const close = text.indexOf('}', i + 3);
        const hex = close >= 0 ? text.slice(i + 3, close) : '';
        const code = /^[0-9a-fA-F]+$/.test(hex) ? parseInt(hex, 16) : NaN;
        if (Number.isFinite(code) && code >= 0 && code <= 0x10FFFF) {
          value += String.fromCodePoint(code);
          i = close + 1;
        } else { value += 'u'; i += 2; }
        continue;
      }
      const hex = text.slice(i + 2, i + 6);
      if (/^[0-9a-fA-F]{4}$/.test(hex)) {
        value += String.fromCharCode(parseInt(hex, 16));
        i += 6;
      } else { value += 'u'; i += 2; }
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
  const value = raw.indexOf('\\') < 0 ? raw : raw.replace(IDENTIFIER_ESCAPE, (match, braced, four) => {
    const code = parseInt(braced || four, 16);
    if (!Number.isFinite(code) || code < 0 || code > 0x10FFFF) return match;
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
      if (key.end === keyStart) { i++; continue; }
      i = skipSourceSpace(text, key.end);
      if (text[i] === ':') i++;
      i = skipSourceSpace(text, i);
      const childPath = sourcePathForKey(path, key.value);
      map.set(childPath, base + keyStart);
      i = scanSourceValue(text, i, map, childPath, keyStart, base);
      i = skipSourceSpace(text, i);
      if (text[i] === ',') { i++; continue; }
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
      if (text[i] === ',') { i++; continue; }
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

function buildSourceMap(text, options) {
  const source = typeof text === 'string' ? text : '';
  if (options && options.jsonl) return scanJsonlSourceMap(source);
  try {
    const errors = [];
    const root = parseTree(source, errors, JSONC_READ_OPTIONS);
    if (root && errors.length === 0) return buildSourceMapFromTree(root);
  } catch (error) { /* fall through to the tolerant scanner */ }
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
  let result = attempt(text);
  if (result.ok) return result;

  if (tolerant) {
    const errors = [];
    const value = parseJsonc(text, errors, JSONC_READ_OPTIONS);
    if (errors.length === 0) return { ok: true, value };

    let json5Error = null;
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
      const at = json5Error && typeof json5Error.lineNumber === 'number'
        && typeof json5Error.columnNumber === 'number'
        ? { line: json5Error.lineNumber, column: json5Error.columnNumber }
        : (json5Position >= 0 ? locate(text, json5Position) : null);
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
      const localPosition = typeof parsed.position === 'number' && parsed.position >= 0
        ? parsed.position
        : Math.max(0, column - 1);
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

function buildTree(rootValue) {
  const nodes = [];
  const visit = (key, value, depth, parentId, inArray) => {
    const id = nodes.length;
    const kind = value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value;
    const node = {
      id, key, depth, parentId, inArray, kind, value,
      childIds: null, childCount: 0, preview: '',
    };
    nodes.push(node);
    if (kind === 'array' || kind === 'object') {
      const childIds = [];
      if (kind === 'array') {
        for (let i = 0; i < value.length; i++) childIds.push(visit(i, value[i], depth + 1, id, true));
      } else {
        const keys = Object.keys(value);
        for (let i = 0; i < keys.length; i++) {
          childIds.push(visit(keys[i], value[keys[i]], depth + 1, id, false));
        }
      }
      node.childIds = childIds;
      node.childCount = childIds.length;
      node.preview = containerPreview(value, kind);
    }
    return id;
  };
  const rootId = visit('', rootValue, 0, -1, false);
  return { nodes, rootId };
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
  const total = openIds && typeof openIds.size === 'number' ? openIds.size
    : (openIds && typeof openIds.length === 'number' ? openIds.length : 0);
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
  } catch (error) { /* invalid stored data falls back to defaults */ }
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
  decodeContent, locate, buildSourceMap, parseDocument, parseJsonl,
  isContainer, shortPrimitive, containerPreview, buildTree, computeRows, defaultExpanded,
  primitiveText, nodePath, findNodeByPath, compactOpenIds, encodeStoredExpansion,
  decodeStoredExpansion, intersectSets,
};
