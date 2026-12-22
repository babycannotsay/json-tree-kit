/* Key-info templates: a structure signature plus label → JSONPath items.
   Pure data helpers; evaluation is injected so this module stays host-free. */

export const KEY_SUMMARY_STORE = 'json-tree-kit:key-summary:v2';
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
   absolute JSONPath expressions. */
export function toJsonPath(path) {
  const raw = typeof path === 'string' ? path.trim() : '';
  if (!raw || raw === '$') return '$';
  if (raw.startsWith('$')) return raw;
  return raw.startsWith('[') ? '$' + raw : '$.' + raw;
}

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
  return { id, name, signature, items };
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
  return { version: 2, templates, files, recent };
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
  return { ok: true, store: { version: 2, templates, files, recent } };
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

/* Evaluate one template against a document. `evaluate(root, expression)` is
   the host JSONPath evaluator and returns `{ ok, matches, truncated }` or
   `{ ok: false, error }`. An item may hold several JSONPath lines (for example
   the expanded branches of one Zipkin path); their matches are merged in path
   order and the same node is only counted once. Rows keep template order,
   including blank, empty and invalid rows, so the editor and the result list
   share one shape. */
export function evaluateTemplate(rootValue, template, evaluate) {
  const items = template && Array.isArray(template.items) ? template.items : [];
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
    for (const rawPath of paths) {
      const path = rawPath.trim();
      if (!path) continue;
      evaluated = true;
      let result;
      try {
        if (typeof evaluate !== 'function') throw new Error('JSONPath evaluator unavailable');
        result = evaluate(rootValue, path);
      } catch (error) {
        result = { ok: false, error: error && error.message ? error.message : String(error) };
      }
      if (!result || result.ok === false) {
        row.errors.push({ path, error: (result && result.error) || 'Invalid JSONPath' });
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
