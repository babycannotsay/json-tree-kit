/* Match aggregation: rebuild matched nodes into the smallest shared JSON
   fragment, keeping a locate map back to original paths. Pure helpers shared
   by key-summary and the JSONPath query panel's optional merged view. */
import { appendJsonPathIndex, appendJsonPathKey, jsonPathKeySegment } from './json-path.js';

function formatSegments(segments, base = '$') {
  let out = base;
  for (const segment of segments) {
    out = segment.index !== undefined ? appendJsonPathIndex(out, segment.index) : appendJsonPathKey(out, segment.key);
  }
  return out;
}

/* Split an absolute JSONPath match path (the form produced by the query
   evaluator: `$.a.b[0]['odd key']`) into `{ key }` / `{ index }` segments.
   Returns null when the text is not such a path. */
function parseMatchPath(path) {
  if (typeof path !== 'string' || path[0] !== '$') return null;
  const segments = [];
  let i = 1;
  const n = path.length;
  while (i < n) {
    const ch = path[i];
    if (ch === '.') {
      i += 1;
      const start = i;
      while (i < n && path[i] !== '.' && path[i] !== '[') i += 1;
      if (i === start) return null;
      segments.push({ key: path.slice(start, i) });
    } else if (ch === '[') {
      i += 1;
      if (path[i] === '"' || path[i] === "'") {
        const quote = path[i];
        let j = i + 1;
        let raw = '';
        let closed = false;
        while (j < n) {
          const c = path[j];
          if (c === '\\') {
            raw += c + (j + 1 < n ? path[j + 1] : '');
            j += 2;
            continue;
          }
          if (c === quote) {
            closed = true;
            break;
          }
          raw += c;
          j += 1;
        }
        if (!closed || path[j + 1] !== ']') return null;
        let key;
        try {
          key = quote === '"' ? JSON.parse('"' + raw + '"') : raw.replace(/\\(.)/g, '$1');
        } catch (error) {
          return null;
        }
        segments.push({ key });
        i = j + 2;
      } else {
        const start = i;
        while (i < n && path[i] !== ']') i += 1;
        const text = path.slice(start, i);
        if (!/^\d+$/.test(text)) return null;
        segments.push({ index: Number(text) });
        i += 1;
      }
    } else {
      return null;
    }
  }
  return segments;
}

/* Rebuild a compact JSON value from one label's matches, following each
   match path back to the document root. The longest common prefix of all
   match paths is stripped so the pane starts right where the data does;
   sparse array indices are compacted, and `locate` maps every aggregate path
   back to its absolute path in the original document for click-to-reveal. */
export function aggregateMatches(matches) {
  const list = Array.isArray(matches) ? matches : [];
  const parsed = [];
  for (const match of list) {
    if (!match) continue;
    const segments = parseMatchPath(match.path);
    if (!segments) continue;
    parsed.push({ segments, value: match.value });
  }
  if (parsed.length === 0) return null;
  let prefixLen = parsed[0].segments.length;
  for (const entry of parsed) {
    let shared = 0;
    const max = Math.min(prefixLen, entry.segments.length);
    while (shared < max && sameSegment(parsed[0].segments[shared], entry.segments[shared])) shared += 1;
    prefixLen = Math.min(prefixLen, shared);
  }
  const prefix = formatSegments(parsed[0].segments.slice(0, prefixLen));
  const rootNode = { children: new Map(), order: [], hasValue: false, value: undefined };
  for (const entry of parsed) {
    let node = rootNode;
    for (let i = prefixLen; i < entry.segments.length; i += 1) {
      const segment = entry.segments[i];
      const id = segment.index !== undefined ? 'i:' + segment.index : 'k:' + segment.key;
      let child = node.children.get(id);
      if (!child) {
        child = { children: new Map(), order: [], hasValue: false, value: undefined, segment };
        node.children.set(id, child);
        node.order.push(child);
      }
      node = child;
    }
    node.hasValue = true;
    node.value = entry.value;
  }
  const locate = { $: prefix };
  const value = materializeAggregate(rootNode, '$', prefix, locate);
  return { value, prefix, locate };
}

function sameSegment(a, b) {
  if (a.index !== undefined || b.index !== undefined) return a.index === b.index;
  return a.key === b.key;
}

function materializeAggregate(node, aggregatePath, originalPath, locate) {
  if (node.order.length === 0) return node.value;
  /* A whole object matched next to some of its own fields keeps every field
     available; inner nodes resolve through the locate fallback below. */
  if (node.hasValue && node.value !== null && typeof node.value === 'object') return node.value;
  const allIndexes = node.order.every((child) => child.segment.index !== undefined);
  if (allIndexes) {
    const sorted = node.order.slice().sort((a, b) => a.segment.index - b.segment.index);
    const out = [];
    for (let position = 0; position < sorted.length; position += 1) {
      const child = sorted[position];
      const childAggregate = aggregatePath + '[' + position + ']';
      const childOriginal = originalPath + '[' + child.segment.index + ']';
      locate[childAggregate] = childOriginal;
      out.push(materializeAggregate(child, childAggregate, childOriginal, locate));
    }
    return out;
  }
  const out = {};
  for (const child of node.order) {
    const segment = child.segment;
    let key;
    let suffix;
    let childOriginal;
    if (segment.index !== undefined) {
      key = String(segment.index);
      suffix = '[' + JSON.stringify(key) + ']';
      childOriginal = originalPath + '[' + segment.index + ']';
    } else {
      key = segment.key;
      suffix = jsonPathKeySegment(key);
      childOriginal = originalPath + suffix;
    }
    const childAggregate = aggregatePath + suffix;
    locate[childAggregate] = childOriginal;
    out[key] = materializeAggregate(child, childAggregate, childOriginal, locate);
  }
  return out;
}

/* Map a path inside an aggregated value back to the original document.
   Nodes inside a matched object/array (which the aggregate did not need to
   rebuild) resolve by appending their remaining segments to the closest
   mapped ancestor. Returns '' when the path cannot be resolved. */
export function locateOriginalPath(locate, aggregatePath) {
  if (!locate || typeof aggregatePath !== 'string') return '';
  if (typeof locate[aggregatePath] === 'string') return locate[aggregatePath];
  const segments = parseMatchPath(aggregatePath);
  if (!segments) return '';
  for (let keep = segments.length - 1; keep >= 0; keep -= 1) {
    const ancestor = formatSegments(segments.slice(0, keep));
    const mapped = locate[ancestor];
    if (typeof mapped === 'string') return formatSegments(segments.slice(keep), mapped);
  }
  return '';
}
