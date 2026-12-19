/* Pure helpers that recognise common encoded values: Base64, URL encoding, JWT, timestamps and embedded JSON. */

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

function parseTimestamp(value) {
  let num = null;
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return null;
    num = value;
  } else if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!/^\d{10}$|^\d{13}$/.test(trimmed)) return null;
    num = Number(trimmed);
  } else return null;
  let ms;
  if (num >= 1e12 && num < 1e14) ms = num;
  else if (num >= 1e9 && num < 1e10) ms = num * 1000;
  else return null;
  const date = new Date(ms);
  if (Number.isNaN(date.getTime())) return null;
  const year = date.getUTCFullYear();
  if (year < 1970 || year > 2200) return null;
  return { seconds: Math.floor(ms / 1000), ms, iso: date.toISOString() };
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/;

function parseIsoDate(raw) {
  if (typeof raw !== 'string') return null;
  const text = raw.trim();
  if (!ISO_DATE.test(text)) return null;
  const ms = Date.parse(text);
  if (!Number.isFinite(ms)) return null;
  const date = new Date(ms);
  if (Number.isNaN(date.getTime())) return null;
  return { seconds: Math.floor(ms / 1000), ms, iso: date.toISOString() };
}

export function analyzeLiteral(value, now = Date.now()) {
  const analyses = [];
  if (typeof value === 'number') {
    const timestamp = parseTimestamp(value);
    if (timestamp) analyses.push({ kind: 'timestamp', ...timestamp });
    return analyses;
  }
  if (typeof value !== 'string') return analyses;
  const trimmed = value.trim();
  if (!trimmed) return analyses;

  const jwt = parseJwt(trimmed, now);
  if (jwt) analyses.push({ kind: 'jwt', ...jwt });

  const timestamp = parseTimestamp(trimmed);
  if (timestamp) analyses.push({ kind: 'timestamp', ...timestamp });

  const isoDate = parseIsoDate(trimmed);
  if (isoDate) analyses.push({ kind: 'isoDate', ...isoDate });

  if (/^[\[{]/.test(trimmed)) {
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed !== null && typeof parsed === 'object') analyses.push({ kind: 'json', value: parsed });
    } catch (error) { /* not JSON */ }
  }

  if (!jwt && analyses.every((item) => item.kind !== 'timestamp' && item.kind !== 'isoDate')) {
    const base64 = decodeBase64(trimmed);
    if (base64 && base64 !== trimmed) {
      const analysis = { kind: 'base64', text: base64 };
      const trimmedDecoded = base64.trim();
      if (/^[\[{]/.test(trimmedDecoded)) {
        try {
          const parsed = JSON.parse(trimmedDecoded);
          if (parsed !== null && typeof parsed === 'object') analysis.json = parsed;
        } catch (error) { /* decoded text is not JSON */ }
      }
      analyses.push(analysis);
    }
  }

  const url = decodeUrl(trimmed);
  if (url !== null) analyses.push({ kind: 'url', text: url });
  return analyses;
}

export {
  decodeBase64,
  decodeUrl,
  parseJwt,
  parseTimestamp,
  parseIsoDate,
};
