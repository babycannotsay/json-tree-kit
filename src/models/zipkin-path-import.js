/* Import Zipkin path-query configurations (`zipkin_responsePaths`) as key-info
   templates. Zipkin's path syntax allows `[number]` wildcards, comma/semicolon
   field lists and `(a|b)` alternatives of different depths. Alternatives and
   nested field lists are expanded into several standard JSONPath strings so
   every label can keep all of its branches. */

const PATH_STOP = new Set(['.', '[', ']', '(', ')', ',', ';', '|']);
const IDENT = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

function parseSteps(source) {
  let i = 0;
  const n = source.length;

  const fail = (message) => {
    const error = new Error(message + ' at ' + (i + 1));
    error.zipkinPath = true;
    throw error;
  };
  const skipSpaces = () => {
    while (i < n && /\s/.test(source[i])) i += 1;
  };

  const readStep = () => {
    skipSpaces();
    if (i >= n) fail('unexpected end');
    const ch = source[i];
    if (ch === '(') {
      i += 1;
      const branches = [];
      while (true) {
        const branch = readSteps(new Set(['|', ')']));
        if (branch.length === 0) fail('empty group branch');
        branches.push(branch);
        skipSpaces();
        if (source[i] === '|') {
          i += 1;
          continue;
        }
        if (source[i] === ')') {
          i += 1;
          break;
        }
        fail('unclosed (');
      }
      return { kind: 'group', branches };
    }
    if (ch === '[') {
      i += 1;
      skipSpaces();
      if (source.slice(i, i + 6) === 'number' && (i + 6 >= n || /[\s\]]/.test(source[i + 6]))) {
        i += 6;
        skipSpaces();
        if (source[i] !== ']') fail('expected ] after number');
        i += 1;
        return { kind: 'wildcard' };
      }
      const branches = [];
      while (true) {
        const branch = readSteps(new Set([',', ';', ']']));
        if (branch.length === 0) fail('empty bracket item');
        branches.push(branch);
        skipSpaces();
        if (source[i] === ',' || source[i] === ';') {
          i += 1;
          continue;
        }
        if (source[i] === ']') {
          i += 1;
          break;
        }
        fail('unclosed [');
      }
      return { kind: 'bracket', branches };
    }
    if (PATH_STOP.has(ch)) fail('unexpected "' + ch + '"');
    const start = i;
    while (i < n && !PATH_STOP.has(source[i]) && !/\s/.test(source[i])) i += 1;
    const key = source.slice(start, i);
    if (!key) fail('expected key');
    return { kind: 'key', key };
  };

  const readSteps = (stops) => {
    const steps = [];
    skipSpaces();
    while (i < n && !stops.has(source[i])) {
      if (source[i] === '.') {
        i += 1;
        skipSpaces();
        continue;
      }
      steps.push(readStep());
      skipSpaces();
    }
    return steps;
  };

  return readSteps(new Set());
}

/* Expand parser steps into concrete token sequences. Tokens are `key`,
   `wildcard` and `keys` (a flat union of sibling keys). */
function expandSteps(steps) {
  let sequences = [[]];
  for (const step of steps) {
    let options;
    if (step.kind === 'key') options = [[{ type: 'key', key: step.key }]];
    else if (step.kind === 'wildcard') options = [[{ type: 'wildcard' }]];
    else if (step.kind === 'group') {
      options = [];
      for (const branch of step.branches) options.push(...expandSteps(branch));
    } else {
      const keys = [];
      const complex = [];
      for (const branch of step.branches) {
        if (branch.length === 1 && branch[0].kind === 'key') keys.push(branch[0].key);
        else complex.push(...expandSteps(branch));
      }
      options = [];
      if (keys.length > 0) options.push([{ type: 'keys', keys }]);
      options.push(...complex);
    }
    const next = [];
    for (const sequence of sequences) for (const option of options) next.push(sequence.concat(option));
    sequences = next;
  }
  return sequences;
}

function tokensToJsonPath(tokens, root) {
  let out = root;
  for (const token of tokens) {
    if (token.type === 'key') out += IDENT.test(token.key) ? '.' + token.key : '[' + JSON.stringify(token.key) + ']';
    else if (token.type === 'wildcard') out += '[*]';
    else if (token.type === 'keys') {
      if (token.keys.length === 1 && IDENT.test(token.keys[0])) out += '.' + token.keys[0];
      else out += '[' + token.keys.map((key) => JSON.stringify(key)).join(',') + ']';
    }
  }
  return out;
}

/* Convert one Zipkin path to zero or more standard JSONPath strings.
   `options.root` defaults to `$`; callers prepend their document root. */
export function convertZipkinPath(expression, options = {}) {
  const raw = typeof expression === 'string' ? expression.trim() : '';
  if (!raw) return { ok: false, error: 'empty path' };
  if (raw.startsWith('$')) return { ok: false, error: 'expected a Zipkin path, not a JSONPath' };
  const root = typeof options.root === 'string' && options.root.trim() ? options.root.trim() : '$';
  try {
    const steps = parseSteps(raw);
    if (steps.length === 0) return { ok: false, error: 'empty path' };
    const seen = new Set();
    const paths = [];
    for (const sequence of expandSteps(steps)) {
      const jsonPath = tokensToJsonPath(sequence, root);
      if (seen.has(jsonPath)) continue;
      seen.add(jsonPath);
      paths.push(jsonPath);
    }
    if (paths.length === 0) return { ok: false, error: 'no path produced' };
    return { ok: true, paths };
  } catch (error) {
    return { ok: false, error: error && error.message ? error.message : String(error) };
  }
}

/* Convert a `zipkin_responsePaths` config into template items. Every entry is
   kept, including `visible: false` ones. Paths are relative to the response
   `data` payload, hence the default `$.data` root. */
export function zipkinConfigToTemplate(raw, options = {}) {
  const entries =
    raw && typeof raw === 'object' && !Array.isArray(raw) && Array.isArray(raw.zipkin_responsePaths)
      ? raw.zipkin_responsePaths
      : null;
  if (!entries) return { ok: false, error: 'zipkin_responsePaths not found' };
  const root = typeof options.root === 'string' && options.root.trim() ? options.root.trim() : '$.data';
  const name = typeof options.name === 'string' && options.name.trim() ? options.name.trim() : 'Zipkin paths';
  const items = [];
  const warnings = [];
  entries.forEach((entry, index) => {
    const source = entry && typeof entry === 'object' ? entry : {};
    const label = typeof source.name === 'string' ? source.name.trim() : '';
    const rawPath = typeof source.path === 'string' ? source.path.trim() : '';
    if (!rawPath) {
      warnings.push({ index, name: label, error: 'empty path' });
      return;
    }
    const converted = convertZipkinPath(rawPath, { root });
    if (!converted.ok) {
      warnings.push({ index, name: label, error: converted.error });
      return;
    }
    items.push({ label: label || rawPath, paths: converted.paths });
  });
  if (items.length === 0) {
    return { ok: false, error: warnings[0] ? warnings[0].error : 'no paths to import', warnings };
  }
  return { ok: true, name, items, vars: [], warnings, total: entries.length };
}

/* Accept either a Zipkin path-query config or a plain key-info template
   (`{ name, items: [{ label, path | paths }] }`). */
export function templateFromImportData(raw, options = {}) {
  if (raw && typeof raw === 'object' && !Array.isArray(raw) && Array.isArray(raw.zipkin_responsePaths)) {
    return zipkinConfigToTemplate(raw, options);
  }
  if (raw && typeof raw === 'object' && !Array.isArray(raw) && Array.isArray(raw.items)) {
    const items = [];
    for (const entry of raw.items) {
      const source = entry && typeof entry === 'object' ? entry : {};
      const label = typeof source.label === 'string' ? source.label : '';
      const paths = Array.isArray(source.paths)
        ? source.paths
            .filter((value) => typeof value === 'string')
            .map((value) => value.trim())
            .filter(Boolean)
        : typeof source.path === 'string' && source.path.trim()
          ? [source.path.trim()]
          : [];
      if (!label.trim() && paths.length === 0) continue;
      items.push({ label, paths });
    }
    if (items.length === 0) return { ok: false, error: 'no template items to import' };
    const name =
      typeof raw.name === 'string' && raw.name.trim()
        ? raw.name.trim()
        : typeof options.name === 'string' && options.name.trim()
          ? options.name.trim()
          : 'Imported';
    return { ok: true, name, items, vars: Array.isArray(raw.vars) ? raw.vars : [], warnings: [] };
  }
  return { ok: false, error: 'Unsupported template JSON' };
}
