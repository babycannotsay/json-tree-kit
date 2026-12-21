/* Strict, single-step conversion between text and a JSON string literal.
 * `quotes: false` omits (for escape) or expects (for unescape) only the
 * surrounding double quotes. It never decodes more than one layer. */

function conversionError(code, message) {
  const error = new SyntaxError(message);
  error.code = code;
  return error;
}

function assertString(value, name) {
  if (typeof value !== 'string') throw new TypeError(name + ' expects a string');
}

function useQuotes(options) {
  return !options || options.quotes !== false;
}

export function escapeJsonString(value, options) {
  assertString(value, 'escapeJsonString');
  const encoded = JSON.stringify(value);
  return useQuotes(options) ? encoded : encoded.slice(1, -1);
}

export function unescapeJsonString(value, options) {
  assertString(value, 'unescapeJsonString');
  if (useQuotes(options)) {
    if (value.length < 2 || value[0] !== '"' || value[value.length - 1] !== '"') {
      throw conversionError('missing-quotes', 'Expected a JSON string surrounded by double quotes');
    }
    try {
      const decoded = JSON.parse(value);
      if (typeof decoded === 'string') return decoded;
    } catch (error) {
      /* Report one stable error below rather than leaking a host message. */
    }
    throw conversionError('invalid-json-string', 'Expected a complete, valid JSON string literal');
  }
  try {
    return JSON.parse('"' + value + '"');
  } catch (error) {
    throw conversionError(
      'invalid-string-content',
      'Text contains invalid characters or escape sequences for JSON string content',
    );
  }
}
