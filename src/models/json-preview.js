/* Bounded pretty-printed JSON preview for oversized values.
 *
 * `JSON.stringify(value, null, 2)` allocates the complete string before a
 * caller can cut it, which is expensive for a query result holding a large
 * subtree. This writer stops as soon as `maxChars` characters have been
 * produced, so its cost is bounded by the preview size instead of the value
 * size. For JSON-compatible input the output is exactly the prefix of
 * JSON.stringify(value, null, 2) with the same length.
 */
export function stringifyJsonPreview(value, maxChars = Infinity) {
  const limit = typeof maxChars === 'number' && maxChars >= 0 ? Math.floor(maxChars) : Infinity;
  const parts = [];
  const seen = new Set();
  let length = 0;
  let truncated = false;
  const indents = [''];

  const indentFor = (depth) => {
    while (indents.length <= depth) indents.push(indents[indents.length - 1] + '  ');
    return indents[depth];
  };
  const push = (text) => {
    if (truncated || !text) return;
    const remaining = limit - length;
    if (text.length > remaining) {
      if (remaining > 0) {
        parts.push(text.slice(0, remaining));
        length += remaining;
      }
      truncated = true;
      return;
    }
    parts.push(text);
    length += text.length;
  };
  const write = (current, depth) => {
    if (truncated) return;
    if (current === null || typeof current !== 'object') {
      if (typeof current === 'number') {
        push(Number.isFinite(current) ? String(current) : 'null');
      } else if (typeof current === 'string' || typeof current === 'boolean') {
        push(JSON.stringify(current));
      } else if (typeof current === 'bigint') {
        throw new TypeError('Do not know how to serialize a BigInt');
      } else {
        push('null');
      }
      return;
    }
    if (seen.has(current)) throw new TypeError('Converting circular structure to JSON');
    seen.add(current);
    const isArray = Array.isArray(current);
    const keys = isArray
      ? null
      : Object.keys(current).filter((key) => {
          const entry = current[key];
          return entry !== undefined && typeof entry !== 'function' && typeof entry !== 'symbol';
        });
    if (isArray ? current.length === 0 : keys.length === 0) {
      push(isArray ? '[]' : '{}');
      seen.delete(current);
      return;
    }
    push(isArray ? '[\n' : '{\n');
    const childIndent = indentFor(depth + 1);
    const count = isArray ? current.length : keys.length;
    for (let index = 0; index < count && !truncated; index += 1) {
      if (index > 0) push(',\n');
      const child = isArray ? current[index] : current[keys[index]];
      if (!isArray) {
        push(childIndent);
        push(JSON.stringify(keys[index]));
        push(': ');
      } else {
        push(childIndent);
      }
      if (child !== null && typeof child === 'object') {
        write(child, depth + 1);
      } else if (isArray && (child === undefined || typeof child === 'function' || typeof child === 'symbol')) {
        push('null');
      } else {
        write(child, depth + 1);
      }
    }
    if (!truncated) {
      push('\n');
      push(indentFor(depth));
      push(isArray ? ']' : '}');
    }
    seen.delete(current);
  };
  write(value, 0);
  return { text: parts.join(''), truncated };
}
