/* Pure helpers that recognise common encoded values: Base64, hex, URL encoding, HTML entities, escape sequences,
   query strings, Data URIs, JWT, timestamps, ISO dates and embedded JSON. */

import { unescapeJsonString } from '../models/json-escape-model.js';

function decodeBase64(raw) {
  if (typeof raw !== 'string') return null;
  let text = raw.trim().replace(/\s+/g, '');
  if (text.length < 8 || !/^[A-Za-z0-9+/_-]+={0,2}$/.test(text)) return null;
  text = text.replace(/-/g, '+').replace(/_/g, '/');
  while (text.length % 4 !== 0) text += '=';
  if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(text)) return null;
  let bytes;
  try {
    const binary = atob(text);
    bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  } catch (error) {
    return null;
  }
  if (bytes.length === 0) return null;
  let decoded;
  try {
    decoded = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch (error) {
    return null;
  }
  if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(decoded)) return null;
  return decoded;
}

const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;

function bytesToText(bytes) {
  if (!bytes || bytes.length === 0) return null;
  let decoded;
  try {
    decoded = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch (error) {
    return null;
  }
  if (!decoded || CONTROL_CHARS.test(decoded)) return null;
  return decoded;
}

function decodeHex(raw) {
  if (typeof raw !== 'string') return null;
  const text = raw.trim().replace(/^0[xX]/, '');
  if (!text) return null;
  let hex;
  if (/^[0-9A-Fa-f]+$/.test(text)) {
    if (text.length < 4 || text.length % 2 !== 0) return null;
    hex = text;
  } else if (/^[0-9A-Fa-f]{2}(?:[\s:]+[0-9A-Fa-f]{2})+$/.test(text)) {
    hex = text.replace(/[\s:]+/g, '');
  } else return null;
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return bytesToText(bytes);
}

const SIMPLE_ESCAPES = {
  '"': '"',
  "'": "'",
  '\\': '\\',
  '/': '/',
  b: '\b',
  f: '\f',
  n: '\n',
  r: '\r',
  t: '\t',
  v: '\v',
};
const STRONG_ESCAPE = /\\(?:["']|u[0-9A-Fa-f]{4}|x[0-9A-Fa-f]{2})/;
const HEX4 = /^[0-9A-Fa-f]{4}$/;
const HEX2 = /^[0-9A-Fa-f]{2}$/;

function unescapeText(raw) {
  let out = '';
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch !== '\\') {
      out += ch;
      continue;
    }
    if (i + 1 >= raw.length) return null;
    const next = raw[++i];
    if (Object.prototype.hasOwnProperty.call(SIMPLE_ESCAPES, next)) {
      out += SIMPLE_ESCAPES[next];
      continue;
    }
    if (next === 'u' || next === 'x') {
      const size = next === 'u' ? 4 : 2;
      const hex = raw.slice(i + 1, i + 1 + size);
      if (!(next === 'u' ? HEX4 : HEX2).test(hex)) return null;
      out += String.fromCharCode(parseInt(hex, 16));
      i += size;
      continue;
    }
    return null;
  }
  return out;
}

function decodeEscaped(raw) {
  if (typeof raw !== 'string') return null;
  const text = raw.trim();
  if (text.length >= 2 && text[0] === '"' && text[text.length - 1] === '"') {
    try {
      const parsed = unescapeJsonString(text);
      if (parsed !== '' && parsed !== text) return parsed;
    } catch (error) {
      /* fall through to loose escape handling */
    }
  }
  if (text.indexOf('\\') < 0 || !STRONG_ESCAPE.test(text)) return null;
  const decoded = unescapeText(text);
  if (!decoded || decoded === text) return null;
  return decoded;
}

const NAMED_ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: '\u00A0',
  copy: '\u00A9',
  reg: '\u00AE',
  trade: '\u2122',
  hellip: '\u2026',
  mdash: '\u2014',
  ndash: '\u2013',
  lsquo: '\u2018',
  rsquo: '\u2019',
  ldquo: '\u201C',
  rdquo: '\u201D',
  laquo: '\u00AB',
  raquo: '\u00BB',
  times: '\u00D7',
  divide: '\u00F7',
  middot: '\u00B7',
  bull: '\u2022',
  deg: '\u00B0',
  euro: '\u20AC',
  pound: '\u00A3',
  yen: '\u00A5',
  cent: '\u00A2',
  larr: '\u2190',
  rarr: '\u2192',
  uarr: '\u2191',
  darr: '\u2193',
  ensp: '\u2002',
  emsp: '\u2003',
  thinsp: '\u2009',
  zwj: '\u200D',
  zwnj: '\u200C',
};

function decodeHtmlEntities(raw) {
  if (typeof raw !== 'string' || raw.indexOf('&') < 0) return null;
  let changed = false;
  const decoded = raw.replace(/&(?:#(\d+)|#[xX]([0-9A-Fa-f]+)|([A-Za-z][A-Za-z0-9]*));/g, (match, dec, hex, name) => {
    if (dec !== undefined || hex !== undefined) {
      const code = dec !== undefined ? Number(dec) : parseInt(hex, 16);
      if (!Number.isInteger(code) || code <= 0 || code > 0x10ffff) return match;
      if (code >= 0xd800 && code <= 0xdfff) return match;
      if ((code < 0x20 && code !== 0x09 && code !== 0x0a) || code === 0x7f) return match;
      changed = true;
      return String.fromCodePoint(code);
    }
    const key = name.toLowerCase();
    if (!Object.prototype.hasOwnProperty.call(NAMED_ENTITIES, key)) return match;
    changed = true;
    return NAMED_ENTITIES[key];
  });
  return changed && decoded !== raw ? decoded : null;
}

const QUERY_KEY = /^[A-Za-z0-9_.~%+[\]-]+$/;

function decodeQueryComponent(part) {
  try {
    return decodeURIComponent(part.replace(/\+/g, ' '));
  } catch (error) {
    return null;
  }
}

function queryCandidate(text) {
  const trimmed = text.trim();
  if (!trimmed) return null;
  // The whole value must be a URL; the query part may contain spaces once the URL has been percent-decoded.
  const url = /^[A-Za-z][A-Za-z0-9+.-]*:\/\/[^?#\s]*\?([^#]*)$/.exec(trimmed);
  if (url) return { query: url[1], bare: false };
  if (trimmed[0] === '?') return { query: trimmed.slice(1).split('#')[0], bare: false };
  if (/\s/.test(trimmed) || trimmed.indexOf('=') < 0) return null;
  // A bare "a=b" or padded Base64 should not look like a query string; require "&" or "%" as a marker.
  if (!/[&%]/.test(trimmed)) return null;
  const body = trimmed.replace(/&+$/, '');
  if (!/^[A-Za-z0-9_.~%+[\]-]+=[^&]*(?:&[A-Za-z0-9_.~%+[\]-]+=?[^&]*)*$/.test(body)) return null;
  return { query: body, bare: true };
}

function parseQuery(text) {
  const candidate = queryCandidate(text);
  if (!candidate || !candidate.query) return null;
  const map = new Map();
  let count = 0;
  for (const part of candidate.query.split('&')) {
    if (!part) continue;
    const eq = part.indexOf('=');
    const rawKey = eq < 0 ? part : part.slice(0, eq);
    if (!rawKey) continue;
    if (candidate.bare && !QUERY_KEY.test(rawKey)) return null;
    const key = decodeQueryComponent(rawKey);
    const value = decodeQueryComponent(eq < 0 ? '' : part.slice(eq + 1));
    if (key === null || value === null) return null;
    count += 1;
    if (map.has(key)) {
      const previous = map.get(key);
      if (Array.isArray(previous)) previous.push(value);
      else map.set(key, [previous, value]);
    } else map.set(key, value);
  }
  if (count === 0) return null;
  return { kind: 'query', params: Object.fromEntries(map) };
}

function jsonObjectText(text) {
  if (typeof text !== 'string') return undefined;
  const trimmed = text.trim();
  if (!/^[[{]/.test(trimmed)) return undefined;
  try {
    const parsed = JSON.parse(trimmed);
    if (parsed !== null && typeof parsed === 'object') return parsed;
  } catch (error) {
    /* not JSON */
  }
  return undefined;
}

function base64ByteLength(raw) {
  if (typeof raw !== 'string') return null;
  let text = raw.replace(/\s+/g, '');
  if (!text || !/^[A-Za-z0-9+/_-]+={0,2}$/.test(text)) return null;
  text = text.replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, '');
  if (text.length % 4 === 1) return null;
  return Math.floor((text.length * 3) / 4);
}

function isTextMime(mime) {
  return /^text\//i.test(mime) || /(?:json|xml|javascript|ecmascript|yaml|csv|x-www-form-urlencoded)/i.test(mime);
}

function parseDataUri(raw) {
  if (typeof raw !== 'string') return null;
  const match = /^data:([^,]*),(.*)$/is.exec(raw.trim());
  if (!match) return null;
  const meta = match[1];
  const payload = match[2];
  if (!payload) return null;
  const parts = meta.split(';');
  let base64 = false;
  if (parts.length > 1 && parts[parts.length - 1].trim().toLowerCase() === 'base64') {
    base64 = true;
    parts.pop();
  }
  const mimeRaw = (parts.shift() || '').trim().toLowerCase();
  const mime = /^[a-z0-9!#$&^_.+-]+\/[a-z0-9!#$&^_.+-]+$/i.test(mimeRaw) ? mimeRaw : 'text/plain';
  const analysis = { kind: 'dataUri', mime, base64 };
  if (base64) {
    const byteLength = base64ByteLength(payload);
    if (!byteLength) return null;
    analysis.byteLength = byteLength;
    if (isTextMime(mime)) {
      const text = decodeBase64(payload);
      if (text !== null) analysis.text = text;
    }
  } else {
    let text;
    try {
      text = decodeURIComponent(payload);
    } catch (error) {
      return null;
    }
    if (!text) return null;
    analysis.byteLength = new TextEncoder().encode(text).length;
    if (!CONTROL_CHARS.test(text)) analysis.text = text;
  }
  if (analysis.text !== undefined) {
    const json = jsonObjectText(analysis.text);
    if (json !== undefined) analysis.json = json;
  }
  return analysis;
}

function decodeUrl(raw) {
  if (typeof raw !== 'string' || raw.indexOf('%') < 0) return null;
  try {
    const decoded = decodeURIComponent(raw);
    return decoded !== raw ? decoded : null;
  } catch (error) {
    return null;
  }
}

function parseJwt(raw, now = Date.now()) {
  if (typeof raw !== 'string') return null;
  const text = raw.trim();
  const parts = text.split('.');
  if (parts.length !== 3 || !parts[0] || !parts[1]) return null;
  let headerText;
  let payloadText;
  try {
    headerText = decodeBase64(parts[0]);
    payloadText = decodeBase64(parts[1]);
  } catch (error) {
    return null;
  }
  if (!headerText || !payloadText) return null;
  let header;
  let payload;
  try {
    header = JSON.parse(headerText);
    payload = JSON.parse(payloadText);
  } catch (error) {
    return null;
  }
  if (!header || typeof header !== 'object' || Array.isArray(header)) return null;
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return null;
  if (typeof header.alg !== 'string' && typeof header.typ !== 'string') return null;
  const result = { header, payload, signature: parts[2] || '', headerText, payloadText };
  if (typeof payload.exp === 'number' && Number.isFinite(payload.exp)) {
    result.expiresAt = new Date(payload.exp * 1000).toISOString();
    result.expired = payload.exp * 1000 <= now;
  }
  if (typeof payload.iat === 'number' && Number.isFinite(payload.iat)) {
    result.issuedAt = new Date(payload.iat * 1000).toISOString();
  }
  if (typeof payload.nbf === 'number' && Number.isFinite(payload.nbf)) {
    result.notBefore = new Date(payload.nbf * 1000).toISOString();
  }
  return result;
}

function buildTimestamp(seconds, ms) {
  const numericMs = Math.floor(ms);
  if (!Number.isFinite(numericMs)) return null;
  const date = new Date(numericMs);
  if (Number.isNaN(date.getTime())) return null;
  const year = date.getUTCFullYear();
  if (year < 1970 || year > 2200) return null;
  return { seconds: Math.floor(seconds), ms: numericMs, iso: date.toISOString() };
}

function parseTimestamp(value) {
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return null;
    if (value >= 1e12 && value < 1e14) return buildTimestamp(value / 1000, value);
    if (value >= 1e9 && value < 1e10) return buildTimestamp(value, value * 1000);
    // Microsecond epoch numbers up to year 2200 stay below 2^53 and keep integer precision.
    if (value >= 1e15 && value < 1e16) return buildTimestamp(value / 1e6, Math.floor(value / 1000));
    return null;
  }
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const digits = trimmed.length;
  if (digits !== 10 && digits !== 13 && digits !== 16 && digits !== 19) return null;
  const big = BigInt(trimmed);
  const ms = digits === 10 ? big * 1000n : big / (digits === 13 ? 1n : digits === 16 ? 1000n : 1000000n);
  const seconds = big / (digits === 10 ? 1n : digits === 13 ? 1000n : digits === 16 ? 1000000n : 1000000000n);
  return buildTimestamp(Number(seconds), Number(ms));
}

const ISO_EXTENDED =
  /^(\d{4})-(\d{2})-(\d{2})(?:[Tt ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d+))?)?(Z|z|[+-]\d{2}:?\d{2})?)?$/;
const ISO_BASIC = /^(\d{4})(\d{2})(\d{2})[Tt](\d{2})(\d{2})(\d{2})(?:\.(\d+))?(Z|z|[+-]\d{2}:?\d{2})?$/;
const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

function validCalendarDate(year, month, day) {
  if (month < 1 || month > 12 || day < 1) return false;
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const maxDay = month === 2 && leap ? 29 : DAYS_IN_MONTH[month - 1];
  return day <= maxDay;
}

function validClock(hour, minute, second, zone) {
  if (hour > 23 || minute > 59 || second > 59) return false;
  if (!zone || zone === 'Z' || zone === 'z') return true;
  const offset = /^[+-](\d{2}):?(\d{2})$/.exec(zone);
  return Boolean(offset) && Number(offset[1]) <= 23 && Number(offset[2]) <= 59;
}

function parseIsoDate(raw) {
  if (typeof raw !== 'string') return null;
  const text = raw.trim();
  let normalized;
  if (ISO_EXTENDED.test(text)) {
    const match = ISO_EXTENDED.exec(text);
    if (!validCalendarDate(Number(match[1]), Number(match[2]), Number(match[3]))) return null;
    if (
      match[4] !== undefined &&
      !validClock(Number(match[4]), Number(match[5]), match[6] === undefined ? 0 : Number(match[6]), match[8])
    )
      return null;
    normalized = text.replace('t', 'T').replace(/z$/, 'Z');
  } else {
    const match = ISO_BASIC.exec(text);
    if (!match) return null;
    if (!validCalendarDate(Number(match[1]), Number(match[2]), Number(match[3]))) return null;
    if (!validClock(Number(match[4]), Number(match[5]), Number(match[6]), match[8])) return null;
    normalized =
      match[1] +
      '-' +
      match[2] +
      '-' +
      match[3] +
      'T' +
      match[4] +
      ':' +
      match[5] +
      ':' +
      match[6] +
      (match[7] ? '.' + match[7] : '') +
      (match[8] ? match[8].toUpperCase() : '');
  }
  const ms = Date.parse(normalized);
  if (!Number.isFinite(ms)) return null;
  const date = new Date(ms);
  if (Number.isNaN(date.getTime())) return null;
  return { seconds: Math.floor(ms / 1000), ms, iso: date.toISOString() };
}

const MAX_DECODE_DEPTH = 3;

function analysisFingerprint(item) {
  switch (item.kind) {
    case 'json':
      return 'json:' + JSON.stringify(item.value);
    case 'query':
      return 'query:' + JSON.stringify(item.params);
    case 'jwt':
      return 'jwt:' + item.payloadText;
    case 'dataUri':
      return 'dataUri:' + item.mime + ':' + (item.text === undefined ? item.byteLength : item.text);
    case 'timestamp':
    case 'isoDate':
      return item.kind + ':' + item.iso;
    default:
      return item.kind + ':' + String(item.text === undefined ? '' : item.text);
  }
}

function analyzeString(raw, now, depth, seen) {
  const analyses = [];
  if (typeof raw !== 'string') return analyses;
  const trimmed = raw.trim();
  if (!trimmed || seen.has(trimmed)) return analyses;
  seen.add(trimmed);

  // A complete JSON object/array is already structured; do not run text decoders over its whole body.
  const json = jsonObjectText(trimmed);
  if (json !== undefined) {
    analyses.push({ kind: 'json', value: json });
    return analyses;
  }

  const jwt = parseJwt(trimmed, now);
  if (jwt) {
    analyses.push({ kind: 'jwt', ...jwt });
    return analyses;
  }

  const timestamp = parseTimestamp(trimmed);
  if (timestamp) analyses.push({ kind: 'timestamp', ...timestamp });
  const isoDate = parseIsoDate(trimmed);
  if (isoDate) analyses.push({ kind: 'isoDate', ...isoDate });
  const looksLikeTime = Boolean(timestamp || isoDate);

  const dataUri = parseDataUri(trimmed);
  if (dataUri) {
    analyses.push(dataUri);
    return analyses;
  }

  const addNested = (text, skipKinds) => {
    if (depth >= MAX_DECODE_DEPTH) return;
    for (const item of analyzeString(text, now, depth + 1, seen)) {
      if (!skipKinds || !skipKinds.includes(item.kind)) analyses.push(item);
    }
  };

  const escaped = decodeEscaped(trimmed);
  if (escaped !== null) {
    analyses.push({ kind: 'escaped', text: escaped });
    addNested(escaped);
  }

  const html = decodeHtmlEntities(trimmed);
  if (html !== null) {
    analyses.push({ kind: 'html', text: html });
    addNested(html);
  }

  if (!looksLikeTime) {
    const base64 = decodeBase64(trimmed);
    if (base64 !== null && base64 !== trimmed) {
      const analysis = { kind: 'base64', text: base64 };
      const nestedJson = jsonObjectText(base64);
      if (nestedJson !== undefined) analysis.json = nestedJson;
      analyses.push(analysis);
      addNested(base64, ['json']);
    }

    const hex = decodeHex(trimmed);
    if (hex !== null && hex !== trimmed) {
      const analysis = { kind: 'hex', text: hex };
      const nestedJson = jsonObjectText(hex);
      if (nestedJson !== undefined) analysis.json = nestedJson;
      analyses.push(analysis);
      addNested(hex, ['json']);
    }
  }

  const url = decodeUrl(trimmed);
  if (url !== null) {
    analyses.push({ kind: 'url', text: url });
    addNested(url);
  }

  const query = parseQuery(trimmed);
  if (query) analyses.push(query);

  return analyses;
}

export function analyzeLiteral(value, now = Date.now()) {
  if (typeof value === 'number') {
    const timestamp = parseTimestamp(value);
    return timestamp ? [{ kind: 'timestamp', ...timestamp }] : [];
  }
  if (typeof value !== 'string') return [];
  const seen = new Set();
  const fingerprints = new Set();
  const results = [];
  for (const item of analyzeString(value, now, 0, seen)) {
    const fingerprint = analysisFingerprint(item);
    if (fingerprints.has(fingerprint)) continue;
    fingerprints.add(fingerprint);
    results.push(item);
  }
  return results;
}

export {
  decodeBase64,
  decodeHex,
  decodeUrl,
  decodeEscaped,
  decodeHtmlEntities,
  parseQuery,
  parseDataUri,
  parseJwt,
  parseTimestamp,
  parseIsoDate,
};
