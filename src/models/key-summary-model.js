/* Key-info templates: a structure signature plus label → JSONPath items.
   Pure data helpers; evaluation is injected so this module stays host-free. */
import { appendJsonPathIndex, appendJsonPathKey, jsonPathKeySegment } from './json-path.js';

export const KEY_SUMMARY_STORE = 'json-tree-kit:key-summary:v3';
export const KEY_SUMMARY_LEGACY_STORE = 'json-tree-kit:key-summary:v2';
export const FILE_KEY_PREFIX = 'json-tree-kit:';

function typeName(value) {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return typeof value;
}

function objectShape(value) {
  const keys = Object.keys(value).sort();
  return '{' + keys.map((key) => JSON.stringify(key) + ':' + typeName(value[key])).join(',') + '}';
}

/* A short, stable fingerprint of the data shape a template was made for:
   root type plus root-level field names and value types. For an array root
   the first non-null element supplies the field shape. */
export function structureSignature(value) {
  if (value === null) return 'null';
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    let sample;
    for (const entry of value) {
      if (entry !== null && entry !== undefined) {
        sample = entry;
        break;
      }
    }
    if (sample === undefined) return '[null]';
    if (Array.isArray(sample)) return '[array]';
    if (typeof sample === 'object') return '[' + objectShape(sample) + ']';
    if (sample === null) return '[null]';
    return '[' + typeName(sample) + ']';
  }
  if (typeof value === 'object') return objectShape(value);
  return typeName(value);
}

/* Tree-model paths omit the leading `$`; key-info items always store
   absolute JSONPath expressions. The normalizer lives in json-path.js. */
export { toJsonPath } from './json-path.js';

export function nextTemplateId(used) {
  const taken = used instanceof Set ? used : new Set(used || []);
  for (let n = 1; ; n += 1) {
    const id = 'template-' + n;
    if (!taken.has(id)) return id;
  }
}

export function normalizeItem(raw, index = 0) {
  const item = raw && typeof raw === 'object' ? raw : {};
  const id = typeof item.id === 'string' && item.id ? item.id : 'item-' + (index + 1);
  /* `path` is the legacy single-path shape from the first v2 build; it is
     read as a one-line `paths` list so old saved configs keep working. */
  const paths = Array.isArray(item.paths)
    ? item.paths.filter((value) => typeof value === 'string')
    : typeof item.path === 'string'
      ? [item.path]
      : [];
  return {
    id,
    label: typeof item.label === 'string' ? item.label : '',
    paths,
  };
}

/* Shared variables are a template-level shorthand that is expanded before
   evaluation. `keys` renders its field names as a JSON-quoted, comma-joined
   selector list (meant for `[...]`); `fragment` is raw path text and may
   reference further variables. Names are the identity used by `${name}`. */
export function normalizeVar(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  const name = typeof source.name === 'string' ? source.name.trim() : '';
  if (!name) return null;
  if (source.kind === 'keys') {
    const keys = [];
    if (Array.isArray(source.value)) {
      for (const entry of source.value) {
        if (typeof entry !== 'string') continue;
        const key = entry.trim();
        if (key && keys.indexOf(key) === -1) keys.push(key);
      }
    }
    return { name, kind: 'keys', value: keys };
  }
  return { name, kind: 'fragment', value: typeof source.value === 'string' ? source.value : '' };
}

export function normalizeVars(raw) {
  const vars = [];
  const seen = new Set();
  if (!Array.isArray(raw)) return vars;
  for (const entry of raw) {
    const variable = normalizeVar(entry);
    if (!variable || seen.has(variable.name)) continue;
    seen.add(variable.name);
    vars.push(variable);
  }
  return vars;
}

/* First free `base`, `base2`, ... name; accepts a Set of names, a variable
   list, or plain name strings. */
export function nextVarName(used, base) {
  const names =
    used instanceof Set
      ? used
      : new Set(
          (Array.isArray(used) ? used : []).map((entry) => (typeof entry === 'string' ? entry : entry && entry.name)),
        );
  const stem = typeof base === 'string' && base.trim() ? base.trim() : 'var';
  if (!names.has(stem)) return stem;
  for (let n = 2; n < 1000; n += 1) {
    const candidate = stem + n;
    if (!names.has(candidate)) return candidate;
  }
  return stem + Date.now().toString(36);
}

export function normalizeTemplate(raw, index = 0) {
  const template = raw && typeof raw === 'object' ? raw : {};
  const id = typeof template.id === 'string' && template.id ? template.id : 'template-' + (index + 1);
  const name = typeof template.name === 'string' && template.name.trim() ? template.name.trim() : 'Template';
  const signature = typeof template.signature === 'string' ? template.signature.trim() : '';
  const seen = new Set();
  const items = [];
  if (Array.isArray(template.items)) {
    for (const entry of template.items) {
      if (!entry || typeof entry !== 'object') continue;
      const item = normalizeItem(entry, items.length);
      /* One label is one tab. Older v2 builds stored every JSONPath as a
         separate item with the same label; fold those items back together
         (order-preserving, duplicate paths dropped) so old saved configs and
         imported files show each label once. Blank labels stay separate
         while the user is still naming a new item. */
      const labelKey = item.label.trim();
      const existing = labelKey ? items.find((candidate) => candidate.label.trim() === labelKey) : null;
      if (existing) {
        for (const path of item.paths) {
          if (!existing.paths.includes(path)) existing.paths.push(path);
        }
        continue;
      }
      let uniqueId = item.id;
      let suffix = 1;
      while (seen.has(uniqueId)) {
        suffix += 1;
        uniqueId = item.id + '-' + suffix;
      }
      seen.add(uniqueId);
      items.push(Object.assign({}, item, { id: uniqueId }));
    }
  }
  return { id, name, signature, vars: normalizeVars(template.vars), items };
}

export function normalizeStore(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  const templates = [];
  const seen = new Set();
  if (Array.isArray(source.templates)) {
    for (const entry of source.templates) {
      if (!entry || typeof entry !== 'object') continue;
      const template = normalizeTemplate(entry, templates.length);
      if (seen.has(template.id)) continue;
      seen.add(template.id);
      templates.push(template);
    }
  }
  const fileSource =
    source.files && typeof source.files === 'object' && !Array.isArray(source.files) ? source.files : {};
  const files = {};
  for (const key of Object.keys(fileSource)) {
    const entry = fileSource[key];
    if (!entry || typeof entry !== 'object') continue;
    if (typeof entry.templateId !== 'string' || !seen.has(entry.templateId)) continue;
    const signature = typeof entry.signature === 'string' ? entry.signature : '';
    files[key] = { templateId: entry.templateId, signature };
  }
  const recentSource =
    source.recent && typeof source.recent === 'object' && !Array.isArray(source.recent) ? source.recent : {};
  const recent = {};
  for (const signature of Object.keys(recentSource)) {
    const id = recentSource[signature];
    const template = typeof id === 'string' ? templates.find((entry) => entry.id === id) : null;
    if (template && template.signature === signature) recent[signature] = id;
  }
  return { version: 3, templates, files, recent };
}

export function deleteTemplateFromStore(store, templateId) {
  const current = normalizeStore(store);
  if (!current.templates.some((template) => template.id === templateId)) {
    return { ok: false, store: current };
  }
  const templates = current.templates.filter((template) => template.id !== templateId);
  const files = {};
  for (const key of Object.keys(current.files)) {
    if (current.files[key].templateId !== templateId) files[key] = current.files[key];
  }
  const recent = {};
  for (const signature of Object.keys(current.recent)) {
    if (current.recent[signature] !== templateId) recent[signature] = current.recent[signature];
  }
  return { ok: true, store: { version: 3, templates, files, recent } };
}

export function fileKeyFromStorageKey(storageKey, prefix = FILE_KEY_PREFIX) {
  const key = typeof storageKey === 'string' ? storageKey : '';
  const head = typeof prefix === 'string' ? prefix : '';
  const stripped = head && key.indexOf(head) === 0 ? key.slice(head.length) : key;
  return stripped || 'untitled';
}

/* Pick the template for the current document. An explicit pick only counts
   while the document keeps the structure it was picked for; otherwise the
   signature match decides (most recently chosen template wins ties). */
export function resolveConfig(store, fileKey, signature) {
  const templates = store.templates || [];
  const autoTemplate = pickAutoTemplate(templates, store.recent || {}, signature);
  let explicitTemplateId = '';
  let template = null;
  const binding = store.files ? store.files[fileKey] : null;
  if (binding && binding.signature === signature) {
    const found = templates.find((entry) => entry.id === binding.templateId);
    if (found) {
      explicitTemplateId = found.id;
      template = found;
    }
  }
  return { templates, explicitTemplateId, template: template || autoTemplate, autoTemplate };
}

function pickAutoTemplate(templates, recent, signature) {
  if (!signature) return null;
  const matching = templates.filter((template) => template.signature === signature);
  if (matching.length === 0) return null;
  const preferred = recent[signature];
  return matching.find((template) => template.id === preferred) || matching[0];
}

function itemPaths(item) {
  if (Array.isArray(item.paths)) return item.paths.filter((value) => typeof value === 'string');
  if (typeof item.path === 'string') return [item.path];
  return [];
}

/* Scan a template string for `${name}` references. `$${` escapes a literal
   `${`; quoted strings (JSONPath key names) are literal text and never
   expanded. `resolve` returns the replacement text for one reference. */
function scanReferences(source, resolve) {
  let out = '';
  let i = 0;
  const n = source.length;
  let quote = '';
  while (i < n) {
    const ch = source[i];
    if (quote) {
      out += ch;
      if (ch === '\\' && i + 1 < n) {
        out += source[i + 1];
        i += 2;
        continue;
      }
      if (ch === quote) quote = '';
      i += 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      out += ch;
      i += 1;
      continue;
    }
    if (ch === '$' && source[i + 1] === '$' && source[i + 2] === '{') {
      out += '${';
      i += 3;
      continue;
    }
    if (ch === '$' && source[i + 1] === '{') {
      const end = source.indexOf('}', i + 2);
      if (end === -1) throw new Error('unclosed variable reference');
      const name = source.slice(i + 2, end).trim();
      if (!name) throw new Error('empty variable name');
      out += resolve(name);
      i = end + 1;
      continue;
    }
    out += ch;
    i += 1;
  }
  return out;
}

/* Name → variable lookup used by the compiler. Tolerates raw template
   objects as well as already-normalized variables. */
export function createVarIndex(vars) {
  const index = new Map();
  if (vars instanceof Map) return vars;
  if (!Array.isArray(vars)) return index;
  for (const entry of vars) {
    const variable = normalizeVar(entry);
    if (variable && !index.has(variable.name)) index.set(variable.name, variable);
  }
  return index;
}

/* Expand the `${name}` references of one path. Fragments may nest; `stack`
   carries the names being expanded so cycles are reported instead of
   recursing forever. The result is plain JSONPath (or a thrown Error naming
   the offending variable). */
export function compileTemplatePath(source, vars, stack) {
  const text = typeof source === 'string' ? source : '';
  const index = createVarIndex(vars);
  const active = Array.isArray(stack) ? stack : [];
  return scanReferences(text, (name) => {
    const variable = index.get(name);
    if (!variable) throw new Error('unknown variable "' + name + '"');
    if (active.indexOf(name) !== -1) throw new Error('circular variable reference "' + name + '"');
    if (variable.kind === 'keys') return variable.value.map((key) => JSON.stringify(key)).join(',');
    return compileTemplatePath(variable.value, index, active.concat(name));
  });
}

/* Simultaneously rename references according to a `from → to` Map. A single
   pass keeps chained renames (A→B, B→C) from rewriting the same reference
   twice. Returns the source unchanged when it cannot be scanned (the path
   already has its own error). */
export function applyVarRenames(source, mapping) {
  if (typeof source !== 'string' || !mapping || mapping.size === 0) return source;
  try {
    return scanReferences(source, (name) => '${' + (mapping.has(name) ? mapping.get(name) : name) + '}');
  } catch (error) {
    return source;
  }
}

/* Rewrite references after a variable is renamed. */
export function rewriteVarReferences(source, from, to) {
  if (typeof source !== 'string' || !from) return source;
  return applyVarRenames(source, new Map([[from, to]]));
}

/* Names of the variables a path actually references (outside quoted keys). */
export function listVarReferences(source) {
  const names = [];
  if (typeof source !== 'string') return names;
  try {
    scanReferences(source, (name) => {
      if (names.indexOf(name) === -1) names.push(name);
      return '';
    });
  } catch (error) {
    /* Unclosed references already surface at compile time; keep what parsed. */
  }
  return names;
}

/* Compile one item's path lines in order. Blank lines are skipped, duplicate
   compiled paths are kept once, and each result carries the source line so
   errors can still point at what the user typed. */
export function compileItemPaths(item, vars) {
  const index = createVarIndex(vars);
  const compiled = [];
  const seen = new Set();
  for (const raw of itemPaths(item)) {
    if (raw.trim() === '') continue;
    let path;
    try {
      path = compileTemplatePath(raw, index).trim();
    } catch (error) {
      compiled.push({ source: raw, error: error && error.message ? error.message : String(error) });
      continue;
    }
    if (seen.has(path)) continue;
    seen.add(path);
    compiled.push({ source: raw, path });
  }
  return compiled;
}

/* Quoted key lists such as `["a","b"]` in a path, with their source spans.
   Only pure double-quoted string lists qualify; filters, slices, wildcards
   and placeholder lists (which still contain `${`) are left alone. */
function bracketKeyGroups(path) {
  const groups = [];
  let i = 0;
  const n = path.length;
  let quote = '';
  while (i < n) {
    const ch = path[i];
    if (quote) {
      if (ch === '\\') {
        i += 2;
        continue;
      }
      if (ch === quote) quote = '';
      i += 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      i += 1;
      continue;
    }
    if (ch === '[') {
      let j = i + 1;
      let innerQuote = '';
      while (j < n) {
        const c = path[j];
        if (innerQuote) {
          if (c === '\\') {
            j += 2;
            continue;
          }
          if (c === innerQuote) innerQuote = '';
          j += 1;
          continue;
        }
        if (c === '"' || c === "'") {
          innerQuote = c;
          j += 1;
          continue;
        }
        if (c === ']') break;
        j += 1;
      }
      if (j >= n) break;
      const inner = path.slice(i + 1, j);
      if (/^\s*"(?:[^"\\]|\\.)*"\s*(?:,\s*"(?:[^"\\]|\\.)*"\s*)*$/.test(inner) && inner.indexOf('${') === -1) {
        try {
          const keys = JSON.parse('[' + inner + ']');
          if (Array.isArray(keys) && keys.every((key) => typeof key === 'string')) {
            groups.push({ start: i, end: j + 1, keys });
          }
        } catch (error) {
          /* not a plain JSON string list */
        }
      }
      i = j + 1;
      continue;
    }
    i += 1;
  }
  return groups;
}

/* Replace quoted sibling-key lists by `[${name}]` according to extraction
   rules `{ name, keys }`. Matches are compared by decoded key sequence, so
   spacing differences in the source list do not matter. */
function replaceKeyLists(path, rules) {
  if (!Array.isArray(rules) || rules.length === 0) return path;
  const byCanonical = new Map();
  for (const rule of rules) {
    if (!rule || typeof rule.name !== 'string' || !rule.name || !Array.isArray(rule.keys)) continue;
    byCanonical.set(JSON.stringify(rule.keys), rule.name);
  }
  if (byCanonical.size === 0) return path;
  const groups = bracketKeyGroups(path).filter(
    (group) => group.keys.length >= 2 && byCanonical.has(JSON.stringify(group.keys)),
  );
  if (groups.length === 0) return path;
  let out = path;
  for (let i = groups.length - 1; i >= 0; i -= 1) {
    const group = groups[i];
    out = out.slice(0, group.start) + '[${' + byCanonical.get(JSON.stringify(group.keys)) + '}]' + out.slice(group.end);
  }
  return out;
}

/* Apply a staged variable edit in one step: `vars` replaces the template's
   variables, `renames` ({ from, to }) rewrites references to renamed
   variables, and `extractions` ({ name, keys }) folds repeated quoted key
   lists into `[${name}]`. Renames run in one pass against the original
   names, so swapping or chaining names is safe. Current paths are used, so
   edits made in the path editor while a variable draft was pending are not
   overwritten. */
export function applyVariableChanges(template, change) {
  const source = template && typeof template === 'object' ? template : {};
  const payload = change && typeof change === 'object' ? change : {};
  const renames = new Map();
  if (Array.isArray(payload.renames)) {
    for (const rename of payload.renames) {
      if (!rename || typeof rename.from !== 'string' || !rename.from) continue;
      if (typeof rename.to !== 'string' || !rename.to || rename.from === rename.to) continue;
      if (!renames.has(rename.from)) renames.set(rename.from, rename.to);
    }
  }
  const extractions = Array.isArray(payload.extractions) ? payload.extractions : [];
  const items = (Array.isArray(source.items) ? source.items : []).map((item) => ({
    ...item,
    paths: itemPaths(item).map((path) => replaceKeyLists(applyVarRenames(path, renames), extractions)),
  }));
  return { ...source, vars: normalizeVars(payload.vars), items };
}

/* One-click migration: find quoted sibling-key lists (two or more keys) that
   occur in at least two path lines of the template, hoist each distinct list
   into a `keys` variable and replace its spans with `[${name}]`. Returns the
   updated template (or the input unchanged), the added variables and the
   extraction rules (`{ name, keys }`). */
export function extractRepeatedKeyVars(template, baseName = 'fields') {
  const source = template && typeof template === 'object' ? template : {};
  const items = (Array.isArray(source.items) ? source.items : []).map((item) => ({
    ...item,
    paths: itemPaths(item).slice(),
  }));
  const occurrences = [];
  const counts = new Map();
  items.forEach((item, itemIndex) => {
    item.paths.forEach((path, pathIndex) => {
      for (const group of bracketKeyGroups(path)) {
        if (group.keys.length < 2) continue;
        const canonical = JSON.stringify(group.keys);
        counts.set(canonical, (counts.get(canonical) || 0) + 1);
        occurrences.push({ itemIndex, pathIndex, start: group.start, end: group.end, keys: group.keys, canonical });
      }
    });
  });
  const used = normalizeVars(source.vars).slice();
  const chosen = new Map();
  for (const occurrence of occurrences) {
    if (counts.get(occurrence.canonical) < 2 || chosen.has(occurrence.canonical)) continue;
    const name = nextVarName(used, baseName);
    used.push({ name, kind: 'keys', value: occurrence.keys });
    chosen.set(occurrence.canonical, name);
  }
  if (chosen.size === 0) return { template: source, added: [], rules: [] };
  items.forEach((item, itemIndex) => {
    for (let pathIndex = 0; pathIndex < item.paths.length; pathIndex += 1) {
      const spans = occurrences
        .filter(
          (entry) => entry.itemIndex === itemIndex && entry.pathIndex === pathIndex && chosen.has(entry.canonical),
        )
        .sort((a, b) => b.start - a.start);
      let path = item.paths[pathIndex];
      for (const span of spans) {
        path = path.slice(0, span.start) + '[${' + chosen.get(span.canonical) + '}]' + path.slice(span.end);
      }
      item.paths[pathIndex] = path;
    }
  });
  const added = used.slice(used.length - chosen.size);
  const rules = added.map((entry) => ({ name: entry.name, keys: entry.value }));
  return { template: { ...source, vars: used, items }, added, rules };
}

/* Evaluate one template against a document. `evaluate(root, expression)` is
   the host JSONPath evaluator and returns `{ ok, matches, truncated }` or
   `{ ok: false, error }`. An item may hold several JSONPath lines (for example
   the expanded branches of one Zipkin path); their matches are merged in path
   order and the same node is only counted once. Path lines are template
   strings: `${name}` variables are compiled to plain JSONPath first, and a
   variable error or an invalid compiled path becomes a row error. Rows keep
   template order, including blank, empty and invalid rows, so the editor and
   the result list share one shape. */
export function evaluateTemplate(rootValue, template, evaluate) {
  const items = template && Array.isArray(template.items) ? template.items : [];
  const vars = template && Array.isArray(template.vars) ? template.vars : [];
  const rows = [];
  let totalHits = 0;
  for (let index = 0; index < items.length; index += 1) {
    const item = items[index];
    const paths = itemPaths(item);
    const label = typeof item.label === 'string' ? item.label.trim() : '';
    const row = {
      index,
      id: item.id,
      label,
      paths,
      status: 'blank',
      errors: [],
      matches: [],
      truncated: false,
    };
    let evaluated = false;
    const seen = new Set();
    for (const entry of compileItemPaths(item, vars)) {
      evaluated = true;
      if (entry.error) {
        row.errors.push({ path: entry.source, error: entry.error });
        continue;
      }
      const path = entry.path;
      let result;
      try {
        if (typeof evaluate !== 'function') throw new Error('JSONPath evaluator unavailable');
        result = evaluate(rootValue, path);
      } catch (error) {
        result = { ok: false, error: error && error.message ? error.message : String(error) };
      }
      if (!result || result.ok === false) {
        const failure = { path: entry.source.trim(), error: (result && result.error) || 'Invalid JSONPath' };
        if (path !== failure.path) failure.expanded = path;
        row.errors.push(failure);
        continue;
      }
      const matches = Array.isArray(result.matches) ? result.matches : [];
      for (const match of matches) {
        const matchPath = typeof match.path === 'string' ? match.path : '';
        if (matchPath && seen.has(matchPath)) continue;
        if (matchPath) seen.add(matchPath);
        row.matches.push({ value: match.value, path: matchPath });
        totalHits += 1;
      }
      row.truncated = row.truncated || !!result.truncated;
    }
    if (!evaluated) {
      rows.push(row);
      continue;
    }
    row.status = row.matches.length > 0 ? 'ok' : row.errors.length > 0 ? 'invalid' : 'empty';
    rows.push(row);
  }
  return { rows, totalHits };
}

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
