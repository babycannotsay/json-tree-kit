/* Pure recursive JSON diff producing viewer-compatible paths. */

const IDENT = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

function appendKey(base, key) {
  return base + (IDENT.test(key) ? '.' + key : '[' + JSON.stringify(key) + ']');
}

function appendIndex(base, index) {
  return base + '[' + index + ']';
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function sortJsonKeys(value) {
  if (Array.isArray(value)) return value.map(sortJsonKeys);
  if (isPlainObject(value)) {
    const sorted = {};
    for (const key of Object.keys(value).sort()) {
      Object.defineProperty(sorted, key, {
        value: sortJsonKeys(value[key]),
        enumerable: true,
        configurable: true,
        writable: true,
      });
    }
    return sorted;
  }
  return value;
}

function kindOf(value) {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return typeof value;
}

function sameScalar(left, right) {
  return left === right || (Number.isNaN(left) && Number.isNaN(right));
}

export function diffJson(left, right, options = {}) {
  const limit = Number.isFinite(options.limit) && options.limit > 0 ? Math.floor(options.limit) : 1000;
  const changes = [];
  let truncated = false;

  const record = (path, type, a, b) => {
    if (changes.length >= limit) {
      truncated = true;
      return false;
    }
    if (type === 'added') changes.push({ path, type, right: b });
    else if (type === 'removed') changes.push({ path, type, left: a });
    else changes.push({ path, type, left: a, right: b });
    return true;
  };

  const walk = (a, b, path) => {
    if (truncated) return;
    const kindA = kindOf(a);
    const kindB = kindOf(b);
    if (kindA === 'object' && kindB === 'object') {
      const leftKeys = Object.keys(a);
      const rightKeys = Object.keys(b);
      for (const key of leftKeys) {
        if (truncated) return;
        const childPath = appendKey(path, key);
        if (!Object.prototype.hasOwnProperty.call(b, key)) {
          if (!record(childPath, 'removed', a[key], undefined)) return;
        } else {
          walk(a[key], b[key], childPath);
        }
      }
      for (const key of rightKeys) {
        if (truncated) return;
        if (!Object.prototype.hasOwnProperty.call(a, key)) {
          if (!record(appendKey(path, key), 'added', undefined, b[key])) return;
        }
      }
      return;
    }
    if (kindA === 'array' && kindB === 'array') {
      const max = Math.max(a.length, b.length);
      for (let i = 0; i < max; i++) {
        if (truncated) return;
        const childPath = appendIndex(path, i);
        if (i >= a.length) {
          if (!record(childPath, 'added', undefined, b[i])) return;
        } else if (i >= b.length) {
          if (!record(childPath, 'removed', a[i], undefined)) return;
        } else {
          walk(a[i], b[i], childPath);
        }
      }
      return;
    }
    if (kindA === kindB && kindA !== 'object' && kindA !== 'array') {
      if (!sameScalar(a, b)) record(path, 'changed', a, b);
      return;
    }
    record(path, 'changed', a, b);
  };

  walk(left, right, '$');
  const counts = { added: 0, removed: 0, changed: 0, total: changes.length };
  for (const change of changes) counts[change.type] += 1;
  return { ok: true, changes, truncated, counts };
}

export function formatJsonLines(value, space = 2) {
  try {
    const text = JSON.stringify(value, null, space);
    return text == null ? ['null'] : text.split('\n');
  } catch (error) {
    return [String(value)];
  }
}

function myersOps(a, b) {
  const n = a.length;
  const m = b.length;
  const max = n + m;
  if (max === 0) return [];
  const offset = max;
  const v = new Int32Array(2 * max + 1);
  const trace = [];
  let foundD = -1;
  for (let d = 0; d <= max; d++) {
    trace.push(v.slice());
    for (let k = -d; k <= d; k += 2) {
      let x;
      if (k === -d || (k !== d && v[offset + k - 1] < v[offset + k + 1])) x = v[offset + k + 1];
      else x = v[offset + k - 1] + 1;
      let y = x - k;
      while (x < n && y < m && a[x] === b[y]) {
        x += 1;
        y += 1;
      }
      v[offset + k] = x;
      if (x >= n && y >= m) {
        foundD = d;
        break;
      }
    }
    if (foundD >= 0) break;
  }
  const ops = [];
  let x = n;
  let y = m;
  for (let d = foundD; d > 0; d--) {
    const previous = trace[d];
    const k = x - y;
    let prevK;
    if (k === -d || (k !== d && previous[offset + k - 1] < previous[offset + k + 1])) prevK = k + 1;
    else prevK = k - 1;
    const prevX = previous[offset + prevK];
    const prevY = prevX - prevK;
    while (x > prevX && y > prevY) {
      ops.push({ type: 'equal', left: x - 1, right: y - 1 });
      x -= 1;
      y -= 1;
    }
    if (x === prevX) {
      ops.push({ type: 'add', right: y - 1 });
      y -= 1;
    } else {
      ops.push({ type: 'remove', left: x - 1 });
      x -= 1;
    }
  }
  while (x > 0 && y > 0) {
    ops.push({ type: 'equal', left: x - 1, right: y - 1 });
    x -= 1;
    y -= 1;
  }
  while (x > 0) {
    ops.push({ type: 'remove', left: x - 1 });
    x -= 1;
  }
  while (y > 0) {
    ops.push({ type: 'add', right: y - 1 });
    y -= 1;
  }
  ops.reverse();
  return ops;
}

export function diffLineRows(leftLines, rightLines) {
  const left = Array.isArray(leftLines) ? leftLines : [];
  const right = Array.isArray(rightLines) ? rightLines : [];
  const ops = myersOps(left, right);
  const rows = [];
  let i = 0;
  while (i < ops.length) {
    const op = ops[i];
    if (op.type === 'equal') {
      rows.push({
        kind: 'equal',
        left: { number: op.left + 1, text: left[op.left] },
        right: { number: op.right + 1, text: right[op.right] },
      });
      i += 1;
      continue;
    }
    const removed = [];
    const added = [];
    while (i < ops.length && ops[i].type !== 'equal') {
      const change = ops[i];
      if (change.type === 'remove') removed.push(change.left);
      else added.push(change.right);
      i += 1;
    }
    const max = Math.max(removed.length, added.length);
    for (let j = 0; j < max; j++) {
      const li = j < removed.length ? removed[j] : null;
      const ri = j < added.length ? added[j] : null;
      if (li != null && ri != null) {
        rows.push({
          kind: 'changed',
          left: { number: li + 1, text: left[li] },
          right: { number: ri + 1, text: right[ri] },
        });
      } else if (li != null) {
        rows.push({
          kind: 'removed',
          left: { number: li + 1, text: left[li] },
          right: null,
        });
      } else {
        rows.push({
          kind: 'added',
          left: null,
          right: { number: ri + 1, text: right[ri] },
        });
      }
    }
  }
  const counts = { added: 0, removed: 0, changed: 0, equal: 0, total: rows.length };
  for (const row of rows) counts[row.kind] += 1;
  return { rows, counts };
}

export function inlineChangeRange(leftText, rightText) {
  const a = String(leftText == null ? '' : leftText);
  const b = String(rightText == null ? '' : rightText);
  if (a === b) return null;
  const min = Math.min(a.length, b.length);
  let prefix = 0;
  while (prefix < min && a[prefix] === b[prefix]) prefix += 1;
  let suffix = 0;
  while (suffix < min - prefix && a[a.length - 1 - suffix] === b[b.length - 1 - suffix]) suffix += 1;
  return {
    left: [prefix, a.length - suffix],
    right: [prefix, b.length - suffix],
  };
}
