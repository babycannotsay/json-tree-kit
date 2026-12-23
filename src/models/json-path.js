/* Canonical JSONPath helpers shared by copy, query, export, search, diff and
   key-info. Tree-model paths omit the leading `$` for everything below the
   root; the UI always presents and copies absolute JSONPath expressions. */

const PATH_IDENT = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

export function toJsonPath(path) {
  const raw = typeof path === 'string' ? path.trim() : '';
  if (!raw || raw === '$') return '$';
  if (raw.startsWith('$')) return raw;
  return raw.startsWith('[') ? '$' + raw : '$.' + raw;
}

/* One member segment as it appears inside a path: `.key`, or `["key"]` with
   JSON quoting when the key is not a plain identifier. */
export function jsonPathKeySegment(key) {
  const text = String(key);
  return PATH_IDENT.test(text) ? '.' + text : '[' + JSON.stringify(text) + ']';
}

/* Append a member to a path prefix. An empty base yields the tree-model's
   relative form, where a leading identifier has no dot (`a.b`, `[0].a`). */
export function appendJsonPathKey(base, key) {
  const head = typeof base === 'string' ? base : '';
  const segment = jsonPathKeySegment(key);
  if (head) return head + segment;
  return segment.charAt(0) === '.' ? segment.slice(1) : segment;
}

export function appendJsonPathIndex(base, index) {
  return (typeof base === 'string' ? base : '') + '[' + index + ']';
}
