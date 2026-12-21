/* Pure model for the key-summary plugin: rules, templates, evaluation, import/export. */
import { nodePath } from './tree-model.js';
import { BUILTIN_TEMPLATES, DEFAULT_TEMPLATE_ID } from './key-summary-templates.js';

export const KEY_SUMMARY_STORE = 'json-tree-kit:key-summary:v1';
export const KEY_SUMMARY_FORMAT = 'dsh-json-key-summary';
export const FILE_KEY_PREFIX = 'json-tree-kit:';
export const DEFAULT_MAX_HITS = 50;

const BUILTIN_IDS = new Set(BUILTIN_TEMPLATES.map((template) => template.id));

export function canonicalPath(tree, node) {
  const path = nodePath(tree, node);
  if (!path || path === '$') return '$';
  return path.charAt(0) === '[' ? '$' + path : '$.' + path;
}

export function valuePreview(node, maxLength = 120) {
  if (!node) return '';
  if (node.kind === 'object' || node.kind === 'array') return null;
  let text;
  if (node.kind === 'string') text = JSON.stringify(node.value);
  else if (node.kind === 'null') text = 'null';
  else text = String(node.value);
  if (typeof text !== 'string') text = String(text);
  if (!Number.isFinite(maxLength) || maxLength < 1) return text;
  return text.length > maxLength ? text.slice(0, maxLength - 1) + '…' : text;
}

export function normalizeRule(raw, index = 0) {
  const rule = raw && typeof raw === 'object' ? raw : {};
  const pattern = typeof rule.pattern === 'string' ? rule.pattern : typeof rule.regex === 'string' ? rule.regex : '';
  return {
    id: typeof rule.id === 'string' && rule.id ? rule.id : 'rule-' + (index + 1),
    label: typeof rule.label === 'string' ? rule.label : '',
    pattern,
    target: rule.target === 'key' ? 'key' : 'path',
    mode: rule.mode === 'contains' ? 'contains' : 'full',
    syntax: rule.syntax === 'path' ? 'path' : 'regex',
    enabled: rule.enabled !== false,
  };
}

export function normalizeTemplate(raw, index = 0) {
  const template = raw && typeof raw === 'object' ? raw : {};
  const match = template.match && typeof template.match === 'object' ? template.match : {};
  const fileName = Array.isArray(match.fileName)
    ? match.fileName
    : typeof match.fileName === 'string'
      ? [match.fileName]
      : [];
  const rootKeys = Array.isArray(match.rootKeys) ? match.rootKeys : [];
  const rootType = match.rootType === 'array' || match.rootType === 'object' ? match.rootType : '';
  const name =
    typeof template.name === 'string' && template.name.trim() ? template.name.trim() : 'Template ' + (index + 1);
  return {
    id: typeof template.id === 'string' && template.id ? template.id : 'template-' + (index + 1),
    name,
    builtin: false,
    default: false,
    match: {
      fileName: fileName
        .map(String)
        .map((value) => value.trim())
        .filter(Boolean),
      rootKeys: rootKeys
        .map(String)
        .map((value) => value.trim())
        .filter(Boolean),
      rootType,
    },
    rules: Array.isArray(template.rules) ? template.rules.map(normalizeRule) : [],
  };
}

export function nextTemplateId(used) {
  let n = 1;
  while (used && used.has('user-' + n)) n += 1;
  return 'user-' + n;
}

export function normalizeStore(raw) {
  const out = { templates: [], files: {}, deletedBuiltins: [] };
  if (!raw || typeof raw !== 'object') return out;
  if (Array.isArray(raw.deletedBuiltins)) {
    const seen = new Set();
    for (const id of raw.deletedBuiltins) {
      if (typeof id !== 'string' || !BUILTIN_IDS.has(id) || seen.has(id)) continue;
      seen.add(id);
      out.deletedBuiltins.push(id);
    }
  }
  const used = new Set(BUILTIN_IDS);
  const templates = Array.isArray(raw.templates) ? raw.templates : [];
  for (let i = 0; i < templates.length; i += 1) {
    const source = templates[i];
    if (!source || typeof source !== 'object' || source.builtin === true) continue;
    const template = normalizeTemplate(source, i);
    if (BUILTIN_IDS.has(template.id)) continue;
    if (used.has(template.id)) template.id = nextTemplateId(used);
    used.add(template.id);
    out.templates.push(template);
  }
  if (raw.files && typeof raw.files === 'object') {
    for (const fileKey of Object.keys(raw.files)) {
      const entry = raw.files[fileKey];
      if (!entry || typeof entry !== 'object') continue;
      const next = {};
      if (typeof entry.templateId === 'string') next.templateId = entry.templateId;
      if (Array.isArray(entry.rules)) next.rules = entry.rules.map(normalizeRule);
      if (next.templateId !== undefined || next.rules !== undefined) out.files[fileKey] = next;
    }
  }
  return out;
}

export function allTemplates(store) {
  const userTemplates = store && Array.isArray(store.templates) ? store.templates : [];
  const deleted = new Set(
    store && Array.isArray(store.deletedBuiltins) ? store.deletedBuiltins.filter((id) => BUILTIN_IDS.has(id)) : [],
  );
  return BUILTIN_TEMPLATES.filter((template) => !deleted.has(template.id)).concat(userTemplates);
}

export function deleteTemplateFromStore(store, templateId) {
  const base = normalizeStore(store);
  const target = allTemplates(base).find((template) => template.id === templateId);
  if (!target) return { ok: false, store: base };
  const deletedBuiltins = base.deletedBuiltins.slice();
  let templates = base.templates;
  if (target.builtin) {
    if (!BUILTIN_IDS.has(templateId) || deletedBuiltins.includes(templateId)) return { ok: false, store: base };
    deletedBuiltins.push(templateId);
  } else {
    templates = templates.filter((template) => template.id !== templateId);
  }
  const files = {};
  for (const key of Object.keys(base.files)) {
    const entry = base.files[key];
    if (entry && entry.templateId === templateId) {
      const next = Object.assign({}, entry);
      delete next.templateId;
      if (next.rules) files[key] = next;
      continue;
    }
    files[key] = entry;
  }
  return { ok: true, store: { templates, files, deletedBuiltins } };
}

export function fileKeyFromStorageKey(storageKey, prefix = FILE_KEY_PREFIX) {
  const key = typeof storageKey === 'string' ? storageKey : '';
  const head = typeof prefix === 'string' ? prefix : '';
  const stripped = head && key.indexOf(head) === 0 ? key.slice(head.length) : key;
  return stripped || 'untitled';
}

export function fileMeta(fileKey, tree) {
  const key = String(fileKey || 'untitled');
  const parts = key.split(/[\\/]/);
  const fileName = parts[parts.length - 1] || '';
  let rootType = '';
  let rootKeys = [];
  const root = tree && Array.isArray(tree.nodes) ? tree.nodes[tree.rootId] : null;
  if (root) {
    rootType = root.kind;
    if (root.kind === 'object' && Array.isArray(root.childIds)) {
      rootKeys = root.childIds.map((id) => String(tree.nodes[id].key));
    }
  }
  return { fileName, rootType, rootKeys };
}

function globToRegExp(glob) {
  const source = String(glob)
    .trim()
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '.*')
    .replace(/\?/g, '.');
  return new RegExp('^' + source + '$', 'i');
}

export function matchFileName(patterns, fileName) {
  if (!patterns || patterns.length === 0) return true;
  const name = String(fileName || '');
  return patterns.some((pattern) => {
    try {
      return globToRegExp(pattern).test(name);
    } catch (error) {
      return false;
    }
  });
}

export function templateScore(template, meta) {
  const match = template && template.match;
  if (!match) return 0;
  let score = 0;
  const fileName = Array.isArray(match.fileName) ? match.fileName : [];
  if (fileName.length) {
    if (!meta || !matchFileName(fileName, meta.fileName)) return -1;
    score += 3;
  }
  const rootKeys = Array.isArray(match.rootKeys) ? match.rootKeys : [];
  if (rootKeys.length) {
    const keys = meta && Array.isArray(meta.rootKeys) ? meta.rootKeys : [];
    if (!rootKeys.some((key) => keys.indexOf(key) !== -1)) return -1;
    score += 2;
  }
  if (match.rootType) {
    if (!meta || meta.rootType !== match.rootType) return -1;
    score += 1;
  }
  return score;
}

function hasCriteria(template) {
  const match = template && template.match;
  return !!(
    match &&
    ((Array.isArray(match.fileName) && match.fileName.length > 0) ||
      (Array.isArray(match.rootKeys) && match.rootKeys.length > 0) ||
      match.rootType)
  );
}

export function autoTemplate(templates, meta) {
  const list = Array.isArray(templates) ? templates : [];
  let best = null;
  let bestScore = 0;
  for (const template of list) {
    if (!hasCriteria(template)) continue;
    const score = templateScore(template, meta);
    if (score > bestScore) {
      best = template;
      bestScore = score;
    }
  }
  if (best) return best;
  return (
    list.find((template) => template.default) ||
    list.find((template) => template.id === DEFAULT_TEMPLATE_ID) ||
    list[0] ||
    null
  );
}

export function resolveFileConfig(store, fileKey, meta) {
  const templates = allTemplates(store);
  const entry = store && store.files ? store.files[fileKey] : null;
  const explicitTemplateId = entry && typeof entry.templateId === 'string' ? entry.templateId : '';
  const selected = explicitTemplateId ? templates.find((template) => template.id === explicitTemplateId) || null : null;
  const auto = autoTemplate(templates, meta);
  const custom = !!(entry && Array.isArray(entry.rules));
  const template = selected || auto;
  return {
    templates,
    custom,
    explicitTemplateId: selected ? explicitTemplateId : '',
    template,
    autoTemplate: auto,
    autoMatched: !selected,
    rules: custom ? entry.rules : template ? template.rules : [],
  };
}

export function compileRule(rule) {
  const pattern = rule && typeof rule.pattern === 'string' ? rule.pattern : '';
  if (!pattern.trim()) return { regex: null, error: 'empty pattern' };
  if (rule && rule.syntax === 'path') {
    const parsed = parsePathExpression(pattern);
    if (parsed.error) return { regex: null, segments: null, error: parsed.error };
    return { regex: null, segments: parsed.segments, error: '' };
  }
  const source = rule && rule.mode === 'contains' ? pattern : '^(?:' + pattern + ')$';
  try {
    return { regex: new RegExp(source), error: '' };
  } catch (error) {
    return { regex: null, error: error && error.message ? error.message : 'invalid regular expression' };
  }
}

function applyPathStep(tree, step, current) {
  const next = [];
  const seen = new Set();
  const push = (id) => {
    if (!seen.has(id)) {
      seen.add(id);
      next.push(id);
    }
  };
  if (step.kind === 'group') {
    for (const id of current) {
      for (const branch of step.branches) {
        for (const hit of resolveSteps(tree, branch, [id])) push(hit);
      }
    }
    return next;
  }
  for (const id of current) {
    const node = tree.nodes[id];
    if (!node || !Array.isArray(node.childIds)) continue;
    const children = node.childIds.map((childId) => tree.nodes[childId]).filter(Boolean);
    if (step.kind === 'any') {
      for (const child of children) push(child.id);
    } else if (step.kind === 'key') {
      for (const name of step.names) {
        for (const child of children) {
          if (!child.inArray && String(child.key) === name) push(child.id);
        }
      }
    } else if (step.kind === 'index') {
      const byIndex = new Map();
      for (const child of children) {
        if (child.inArray) byIndex.set(Number(child.key), child.id);
      }
      for (const index of step.indexes) {
        if (byIndex.has(index)) push(byIndex.get(index));
      }
    }
  }
  return next;
}

function resolveSteps(tree, steps, startIds) {
  let current = startIds;
  for (const step of steps) {
    if (!step || current.length === 0) break;
    current = applyPathStep(tree, step, current);
  }
  return current;
}

export function resolvePathExpression(tree, segments) {
  if (!tree || !Array.isArray(tree.nodes) || !Array.isArray(segments) || segments.length === 0) return [];
  if (tree.nodes[tree.rootId] == null) return [];
  return resolveSteps(tree, segments, [tree.rootId]);
}

function materializePartial(part) {
  if (!part || !part.partial) return part ? part.value : undefined;
  if (part.kind === 'array') {
    const keys = Array.from(part.entries.keys()).sort((a, b) => Number(a) - Number(b));
    return keys.map((key) => materializePartial(part.entries.get(key)));
  }
  const out = {};
  for (const [key, child] of part.entries) out[key] = materializePartial(child);
  return out;
}

export function projectRuleSummary(tree, hits) {
  if (!tree || !Array.isArray(tree.nodes) || !Array.isArray(hits) || hits.length === 0) return null;
  const nodes = tree.nodes;
  const unique = [];
  const seenIds = new Set();
  for (const hit of hits) {
    if (!hit || seenIds.has(hit.nodeId)) continue;
    const node = nodes[hit.nodeId];
    if (!node) continue;
    seenIds.add(hit.nodeId);
    unique.push(node);
  }
  if (unique.length === 0) return null;
  const chains = unique.map((node) => {
    const chain = [];
    let current = node;
    while (current) {
      chain.push(current);
      if (current.parentId >= 0) current = nodes[current.parentId];
      else break;
    }
    chain.reverse();
    return chain;
  });
  let common = 0;
  const minLength = Math.min.apply(
    null,
    chains.map((chain) => chain.length),
  );
  while (common < minLength && chains.every((chain) => chain[common].id === chains[0][common].id)) common += 1;
  if (common === 0) return null;
  const lca = chains[0][common - 1];
  const path = canonicalPath(tree, lca);
  const matched = unique.length;
  const first = unique[0];
  const singleLeafField =
    unique.length > 1 &&
    unique.every(
      (node) =>
        node.inArray !== true &&
        node.kind !== 'object' &&
        node.kind !== 'array' &&
        String(node.key) === String(first.key),
    );
  if (singleLeafField) {
    return { nodeId: lca.id, path, value: unique.map((node) => node.value), matched };
  }
  const selectedIds = new Set(unique.map((node) => node.id));
  if (selectedIds.has(lca.id) || (lca.kind !== 'object' && lca.kind !== 'array')) {
    return { nodeId: lca.id, path, value: lca.value, matched };
  }
  const rootContainer = { partial: true, kind: lca.kind, entries: new Map() };
  for (let i = 0; i < unique.length; i += 1) {
    const chain = chains[i];
    let covered = false;
    for (let k = 0; k < chain.length - 1; k += 1) {
      if (selectedIds.has(chain[k].id)) {
        covered = true;
        break;
      }
    }
    if (covered) continue;
    const relative = chain.slice(common);
    if (relative.length === 0) continue;
    let current = rootContainer;
    for (let k = 0; k < relative.length; k += 1) {
      const childNode = relative[k];
      const key = childNode.inArray ? Number(childNode.key) : String(childNode.key);
      const last = k === relative.length - 1;
      if (last) {
        current.entries.set(key, { partial: false, value: childNode.value });
      } else {
        const nextNode = relative[k + 1];
        const nextKind = nextNode.inArray ? 'array' : 'object';
        let entry = current.entries.get(key);
        if (!entry || !entry.partial || entry.kind !== nextKind) {
          entry = { partial: true, kind: nextKind, entries: new Map() };
          current.entries.set(key, entry);
        }
        current = entry;
      }
    }
  }
  return { nodeId: lca.id, path, value: materializePartial(rootContainer), matched };
}

const PATH_BARE_STOPS = new Set(['.', '[', ']', '(', ')', '|', ',']);

export function parsePathExpression(expression) {
  const raw = typeof expression === 'string' ? expression.trim() : '';
  if (!raw) return { segments: [], error: 'empty path expression' };
  let i = 0;

  const skipSpaces = () => {
    while (i < raw.length && /\s/.test(raw[i])) i += 1;
  };
  const fail = (message) => ({ segments: [], error: message });
  const readQuoted = () => {
    const quote = raw[i];
    i += 1;
    let value = '';
    let closed = false;
    while (i < raw.length) {
      const ch = raw[i];
      if (ch === '\\' && i + 1 < raw.length) {
        value += raw[i + 1];
        i += 2;
        continue;
      }
      if (ch === quote) {
        i += 1;
        closed = true;
        break;
      }
      value += ch;
      i += 1;
    }
    if (!closed) return { error: 'unterminated quote in path expression' };
    return { value };
  };

  const readStep = () => {
    skipSpaces();
    if (i >= raw.length) return { error: 'empty path segment' };
    const ch = raw[i];
    if (ch === '[') return readBracket();
    if (ch === '(') return readGroup();
    if (ch === '"' || ch === "'") {
      const quoted = readQuoted();
      if (quoted.error) return quoted;
      return { step: { kind: 'key', names: [quoted.value], quoted: true } };
    }
    const start = i;
    while (i < raw.length && !PATH_BARE_STOPS.has(raw[i])) i += 1;
    const name = raw.slice(start, i).trim();
    if (!name) return { error: 'empty key in path expression' };
    if (name === '*') return { step: { kind: 'any' } };
    return { step: { kind: 'key', names: [name], quoted: false } };
  };

  const finishBracket = (branches) => {
    const normalized = branches.map((branch) => {
      if (branch.length === 1) {
        const only = branch[0];
        if (only.kind === 'key' && only.quoted === false && only.names.length === 1 && /^\d+$/.test(only.names[0])) {
          return [{ kind: 'index', indexes: [Number(only.names[0])] }];
        }
      }
      return branch;
    });
    const simples = normalized.map((branch) => (branch.length === 1 ? branch[0] : null));
    if (simples.every((only) => only && only.kind === 'key')) {
      return { step: { kind: 'key', names: simples.flatMap((only) => only.names) } };
    }
    if (simples.every((only) => only && only.kind === 'index')) {
      return { step: { kind: 'index', indexes: simples.flatMap((only) => only.indexes) } };
    }
    if (simples.every((only) => only && only.kind === 'any')) return { step: { kind: 'any' } };
    return { step: { kind: 'group', branches: normalized } };
  };

  const readBracket = () => {
    i += 1;
    skipSpaces();
    if (i >= raw.length) return fail('unclosed [ in path expression');
    if (raw[i] === ']') return fail('empty bracket in path expression');
    const branches = [];
    while (true) {
      skipSpaces();
      if (i >= raw.length) return fail('unclosed [ in path expression');
      if (raw[i] === '|') return fail('use commas inside [ ]; | only separates paths inside ( )');
      if (raw[i] === ',' || raw[i] === ']') return fail('empty path alternative');
      const parsed = readSteps([',', ']', '|']);
      if (parsed.error) return fail(parsed.error);
      if (parsed.steps.length === 0) return fail('empty path alternative');
      branches.push(parsed.steps);
      skipSpaces();
      if (i >= raw.length) return fail('unclosed [ in path expression');
      if (raw[i] === ']') {
        i += 1;
        break;
      }
      if (raw[i] === '|') return fail('use commas inside [ ]; | only separates paths inside ( )');
      if (raw[i] === ',') {
        i += 1;
        continue;
      }
      return fail('expected , or ] in bracket expression');
    }
    return finishBracket(branches);
  };

  const readGroup = () => {
    i += 1;
    skipSpaces();
    if (i >= raw.length) return fail('unclosed ( in path expression');
    if (raw[i] === ')') return fail('empty group in path expression');
    const branches = [];
    while (true) {
      skipSpaces();
      if (i >= raw.length) return fail('unclosed ( in path expression');
      if (raw[i] === ',') return fail('use | inside ( ); , only separates keys or paths inside [ ]');
      if (raw[i] === '|' || raw[i] === ')') return fail('empty path alternative');
      const parsed = readSteps(['|', ')', ',']);
      if (parsed.error) return fail(parsed.error);
      if (parsed.steps.length === 0) return fail('empty path alternative');
      branches.push(parsed.steps);
      skipSpaces();
      if (i >= raw.length) return fail('unclosed ( in path expression');
      if (raw[i] === ')') {
        i += 1;
        break;
      }
      if (raw[i] === ',') return fail('use | inside ( ); , only separates keys or paths inside [ ]');
      if (raw[i] === '|') {
        i += 1;
        continue;
      }
      return fail('expected | or ) in group expression');
    }
    return { step: { kind: 'group', branches } };
  };

  const readSteps = (terminators) => {
    const steps = [];
    skipSpaces();
    if (raw[i] === '$') {
      i += 1;
      skipSpaces();
      if (i >= raw.length || terminators.includes(raw[i])) return fail('empty path expression');
      if (raw[i] === '.') {
        i += 1;
        skipSpaces();
        if (i >= raw.length || raw[i] === '.' || terminators.includes(raw[i])) return fail('empty path segment');
      } else if (raw[i] !== '[' && raw[i] !== '(') {
        return fail('expected . or [ after $');
      }
    }
    while (true) {
      skipSpaces();
      if (i >= raw.length) break;
      const ch = raw[i];
      if (terminators.includes(ch)) break;
      if (ch === '.') {
        if (steps.length === 0) return fail('empty path segment');
        i += 1;
        skipSpaces();
        if (i >= raw.length || raw[i] === '.' || terminators.includes(raw[i])) return fail('empty path segment');
      } else if (steps.length > 0 && ch !== '[' && ch !== '(') {
        return fail('expected . or [ in path expression');
      }
      const parsed = readStep();
      if (parsed.error) return fail(parsed.error);
      steps.push(parsed.step);
    }
    return { steps };
  };

  const parsed = readSteps([]);
  if (parsed.error) return fail(parsed.error);
  skipSpaces();
  if (i < raw.length) return fail('unexpected "' + raw[i] + '" in path expression');
  if (parsed.steps.length === 0) return fail('empty path expression');
  return { segments: parsed.steps, error: '' };
}

export function evaluateKeySummary(tree, rules, options = {}) {
  const list = Array.isArray(rules) ? rules : [];
  const requested =
    options && Number.isFinite(options.maxHits) && options.maxHits > 0 ? Math.floor(options.maxHits) : DEFAULT_MAX_HITS;
  const prepared = list.map((raw, index) => {
    const rule = raw && typeof raw === 'object' ? raw : {};
    const compiled = rule.enabled === false ? { regex: null, segments: null, error: '' } : compileRule(rule);
    return {
      rule,
      index,
      syntax: rule.syntax === 'path' ? 'path' : 'regex',
      regex: compiled.regex,
      segments: compiled.segments || null,
      error: compiled.error,
    };
  });
  const invalid = [];
  const groups = prepared.map((entry, index) => ({
    ruleIndex: index,
    ruleId: typeof entry.rule.id === 'string' && entry.rule.id ? entry.rule.id : 'rule-' + (index + 1),
    label: typeof entry.rule.label === 'string' ? entry.rule.label : '',
    pattern: typeof entry.rule.pattern === 'string' ? entry.rule.pattern : '',
    syntax: entry.syntax,
    target: entry.rule.target === 'key' ? 'key' : 'path',
    mode: entry.rule.mode === 'contains' ? 'contains' : 'full',
    enabled: entry.rule.enabled !== false,
    hits: [],
    total: 0,
  }));
  for (const entry of prepared) {
    if (entry.error) invalid.push({ index: entry.index, ruleId: groups[entry.index].ruleId, message: entry.error });
  }
  const nodes = tree && Array.isArray(tree.nodes) ? tree.nodes : [];
  const pathCache = new Map();
  const pathOf = (node) => {
    let path = pathCache.get(node.id);
    if (path === undefined) {
      path = canonicalPath(tree, node);
      pathCache.set(node.id, path);
    }
    return path;
  };
  const makeHit = (node) => ({
    nodeId: node.id,
    path: pathOf(node),
    key: String(node.key),
    kind: node.kind,
    childCount: node.childCount,
    preview: valuePreview(node),
  });
  for (const entry of prepared) {
    if (entry.error || entry.rule.enabled === false) continue;
    const group = groups[entry.index];
    if (entry.syntax === 'path') {
      const ids = resolvePathExpression(tree, entry.segments);
      group.total = ids.length;
      for (const id of ids) {
        if (group.hits.length >= requested) break;
        const node = nodes[id];
        if (node) group.hits.push(makeHit(node));
      }
      continue;
    }
    if (!entry.regex) continue;
    for (const node of nodes) {
      if (!node || node.parentId < 0) continue;
      let candidate;
      if (entry.rule.target === 'key') {
        if (node.inArray) continue;
        candidate = String(node.key);
      } else {
        candidate = pathOf(node);
      }
      if (!entry.regex.test(candidate)) continue;
      group.total += 1;
      if (group.hits.length < requested) group.hits.push(makeHit(node));
    }
  }
  const visible = [];
  for (const group of groups) {
    if (group.total === 0) continue;
    const projection = projectRuleSummary(tree, group.hits);
    visible.push(Object.assign({}, group, { projection }));
  }
  let totalHits = 0;
  for (const group of visible) totalHits += group.total;
  return {
    groups: visible,
    invalid,
    totalHits,
    truncated: visible.some((group) => group.total > group.hits.length),
    maxHits: requested,
  };
}

function cleanRule(rule) {
  const normalized = normalizeRule(rule);
  return {
    label: normalized.label,
    pattern: normalized.pattern,
    target: normalized.target,
    mode: normalized.mode,
    syntax: normalized.syntax,
    enabled: normalized.enabled,
  };
}

export function rulesSignature(rules) {
  const list = Array.isArray(rules) ? rules : [];
  return JSON.stringify(
    list.map((rule) => {
      const normalized = cleanRule(rule);
      return [
        normalized.label,
        normalized.pattern,
        normalized.target,
        normalized.mode,
        normalized.syntax,
        normalized.enabled,
      ];
    }),
  );
}

export function buildExportPayload(store, currentName, currentRules) {
  const storeTemplates = (store && Array.isArray(store.templates) ? store.templates : []).map((template, index) => {
    const normalized = normalizeTemplate(template, index);
    return {
      name: normalized.name,
      match: normalized.match,
      rules: normalized.rules.map(cleanRule),
    };
  });
  const rules = Array.isArray(currentRules) ? currentRules.map(cleanRule) : [];
  const name = typeof currentName === 'string' && currentName.trim() ? currentName.trim() : 'Template';
  const current = {
    name,
    match: { fileName: [], rootKeys: [], rootType: '' },
    rules,
  };
  const signature = rulesSignature(rules);
  const duplicate = storeTemplates.some((template) => rulesSignature(template.rules) === signature);
  const templates = duplicate ? storeTemplates : storeTemplates.concat([current]);
  return { format: KEY_SUMMARY_FORMAT, version: 1, templates };
}

export function parseImportPayload(input) {
  let payload = input;
  if (typeof input === 'string') {
    try {
      payload = JSON.parse(input);
    } catch (error) {
      return { ok: false, error: 'invalid-json', templates: [], skippedEntries: 0 };
    }
  }
  const entries = [];
  if (Array.isArray(payload)) {
    for (const entry of payload) entries.push(entry);
  } else if (payload && typeof payload === 'object') {
    if (typeof payload.format === 'string' && payload.format !== KEY_SUMMARY_FORMAT) {
      return { ok: false, error: 'unsupported-format', templates: [], skippedEntries: 0 };
    }
    if (Array.isArray(payload.templates)) {
      for (const entry of payload.templates) entries.push(entry);
    }
    if (payload.template && typeof payload.template === 'object') entries.push(payload.template);
    if (Array.isArray(payload.rules)) {
      entries.push({ name: payload.name, match: payload.match, rules: payload.rules });
    }
  } else {
    return { ok: false, error: 'invalid-format', templates: [], skippedEntries: 0 };
  }
  const templates = [];
  let skippedEntries = 0;
  for (let i = 0; i < entries.length; i += 1) {
    const entry = entries[i];
    if (!entry || typeof entry !== 'object' || !Array.isArray(entry.rules)) {
      skippedEntries += 1;
      continue;
    }
    templates.push(normalizeTemplate(entry, i));
  }
  if (templates.length === 0) {
    return { ok: false, error: entries.length ? 'no-templates' : 'empty', templates: [], skippedEntries };
  }
  return { ok: true, templates, skippedEntries };
}

function uniqueTemplateName(name, templates) {
  if (!templates.some((template) => template.name === name)) return name;
  let n = 2;
  while (templates.some((template) => template.name === name + ' (' + n + ')')) n += 1;
  return name + ' (' + n + ')';
}

export function importIntoStore(store, input) {
  const parsed = parseImportPayload(input);
  if (!parsed.ok) return { ok: false, error: parsed.error, store, imported: [], skipped: 0 };
  const base = normalizeStore(store);
  const used = new Set(BUILTIN_IDS);
  for (const template of base.templates) used.add(template.id);
  const templates = base.templates.slice();
  const imported = [];
  let skipped = parsed.skippedEntries || 0;
  for (const source of parsed.templates) {
    const signature = rulesSignature(source.rules);
    const duplicate = templates.some(
      (template) => template.name === source.name && rulesSignature(template.rules) === signature,
    );
    if (duplicate) {
      skipped += 1;
      continue;
    }
    const id = nextTemplateId(used);
    used.add(id);
    const template = {
      id,
      name: uniqueTemplateName(source.name, templates),
      builtin: false,
      default: false,
      match: source.match,
      rules: source.rules,
    };
    templates.push(template);
    imported.push(template);
  }
  if (imported.length === 0 && skipped === 0) {
    return { ok: false, error: 'empty', store, imported: [], skipped: 0 };
  }
  return {
    ok: true,
    store: {
      templates,
      files: Object.assign({}, base.files),
      deletedBuiltins: base.deletedBuiltins.slice(),
    },
    imported,
    skipped,
  };
}
