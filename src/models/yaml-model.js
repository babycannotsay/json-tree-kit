/* Safe YAML -> JSON value conversion. YAML is a larger format than JSON;
   this adapter accepts only values that survive a JSON round-trip without
   changing meaning (no aliases, anchors, timestamps, binary, sets or custom
   tags) and reports a source position on failure. */
import { isAlias, isMap, isScalar, isSeq, parseDocument } from 'yaml';

const TAG_PREFIX = 'tag:yaml.org,2002:';
const SCALAR_TAGS = new Set([
  TAG_PREFIX + 'str',
  TAG_PREFIX + 'int',
  TAG_PREFIX + 'float',
  TAG_PREFIX + 'bool',
  TAG_PREFIX + 'null',
]);
const COLLECTION_TAGS = new Set([TAG_PREFIX + 'map', TAG_PREFIX + 'seq']);
const MAX_DEPTH = 512;

function positionFromProblem(text, problem) {
  const first = Array.isArray(problem && problem.linePos) ? problem.linePos[0] : problem && problem.linePos;
  if (first && Number.isFinite(first.line) && Number.isFinite(first.col)) {
    return { line: first.line, column: first.col };
  }
  const pos = problem && (Array.isArray(problem.pos) ? problem.pos[0] : problem.pos);
  if (typeof pos === 'number' && pos >= 0) {
    const before = text.slice(0, pos);
    const lines = before.split('\n');
    return { line: lines.length, column: lines[lines.length - 1].length + 1 };
  }
  return undefined;
}

function problemMessage(problem) {
  const raw = String((problem && problem.message) || problem || 'Invalid YAML');
  const first = raw.split(/\r?\n/, 1)[0];
  return first
    .replace(/\s+at line \d+, column \d+:?\s*$/i, '')
    .replace(/; please use YAML\.parseAllDocuments\(\).*$/i, '')
    .trim();
}

function findUnsupportedNode(root) {
  const stack = [{ node: root, depth: 0 }];
  while (stack.length > 0) {
    const { node, depth } = stack.pop();
    if (node == null) continue;
    if (depth > MAX_DEPTH) return 'YAML nesting is too deep to convert safely';
    if (isAlias(node)) return 'YAML aliases are not supported; write the value out in full';
    if (node.anchor) return 'YAML anchors are not supported; write the value out in full';
    if (isScalar(node)) {
      if (node.tag && !SCALAR_TAGS.has(node.tag)) return 'Custom or non-JSON YAML tags are not supported';
      if (node.value instanceof Date || node.value instanceof Uint8Array) {
        return 'YAML timestamps and binary values are not supported';
      }
      if (typeof node.value === 'number' && !Number.isFinite(node.value)) {
        return 'Non-finite YAML numbers cannot be represented in JSON';
      }
      continue;
    }
    if (isMap(node)) {
      if (node.tag && !COLLECTION_TAGS.has(node.tag))
        return 'Custom or non-JSON YAML collection tags are not supported';
      for (const pair of node.items) {
        if (!pair || !pair.key) return 'YAML mappings with empty keys are not supported';
        stack.push({ node: pair.value, depth: depth + 1 });
        stack.push({ node: pair.key, depth: depth + 1 });
      }
      continue;
    }
    if (isSeq(node)) {
      if (node.tag && !COLLECTION_TAGS.has(node.tag))
        return 'Custom or non-JSON YAML collection tags are not supported';
      for (const item of node.items) stack.push({ node: item, depth: depth + 1 });
      continue;
    }
    return 'This YAML node cannot be represented in JSON';
  }
  return null;
}

function toJsonValue(value, depth) {
  if (depth > MAX_DEPTH) return { ok: false, message: 'YAML nesting is too deep to convert safely' };
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return { ok: true, value };
  if (typeof value === 'number') {
    return Number.isFinite(value)
      ? { ok: true, value }
      : { ok: false, message: 'Non-finite YAML numbers cannot be represented in JSON' };
  }
  if (Array.isArray(value)) {
    const out = [];
    for (const item of value) {
      const next = toJsonValue(item, depth + 1);
      if (!next.ok) return next;
      out.push(next.value);
    }
    return { ok: true, value: out };
  }
  if (value instanceof Map) {
    const out = {};
    for (const [key, item] of value) {
      if (typeof key !== 'string')
        return { ok: false, message: 'YAML mapping keys must be strings for JSON conversion' };
      if (Object.prototype.hasOwnProperty.call(out, key)) {
        return { ok: false, message: 'YAML mapping keys must be unique in JSON' };
      }
      const next = toJsonValue(item, depth + 1);
      if (!next.ok) return next;
      Object.defineProperty(out, key, { value: next.value, enumerable: true, writable: true, configurable: true });
    }
    return { ok: true, value: out };
  }
  return { ok: false, message: 'This YAML value cannot be represented in JSON' };
}

export function parseYaml(text) {
  if (typeof text !== 'string') return { ok: false, message: 'YAML input must be text' };
  let doc;
  try {
    doc = parseDocument(text, {
      schema: 'core',
      uniqueKeys: true,
      strict: true,
      prettyErrors: false,
      merge: false,
      intAsBigInt: false,
    });
  } catch (error) {
    return { ok: false, message: problemMessage(error) || 'Invalid YAML' };
  }
  const problem = (doc.errors && doc.errors[0]) || (doc.warnings && doc.warnings[0]);
  if (problem) {
    return {
      ok: false,
      message: problemMessage(problem) || 'Invalid YAML',
      at: positionFromProblem(text, problem),
    };
  }
  let unsupported;
  try {
    unsupported = findUnsupportedNode(doc.contents);
  } catch (error) {
    return { ok: false, message: 'This YAML document is too complex to convert safely' };
  }
  if (unsupported) return { ok: false, message: unsupported };
  let raw;
  try {
    raw = doc.toJS({ mapAsMap: true, maxAliasCount: 0 });
  } catch (error) {
    return { ok: false, message: problemMessage(error) || 'Invalid YAML' };
  }
  const converted = toJsonValue(raw, 0);
  if (!converted.ok) return { ok: false, message: converted.message };
  return { ok: true, value: converted.value };
}

export function isStructuredYaml(text) {
  const parsed = parseYaml(text);
  return !!(parsed.ok && parsed.value !== null && typeof parsed.value === 'object');
}
