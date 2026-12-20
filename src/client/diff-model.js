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

/**
 * Structural JSON diff. Object members are paired by key (so key order never
 * matters), arrays are paired by index by default. With `detectMoves`, arrays
 * are aligned with a longest-common-subsequence pass and equal values that
 * changed position are reported as `moved`; moved/renamed equal object or
 * array subtrees are paired as `moved` as well.
 */
export function diffJson(left, right, options = {}) {
  const limit = Number.isFinite(options.limit) && options.limit > 0 ? Math.floor(options.limit) : 1000;
  const detectMoves = options.detectMoves === true;
  // Keep enough raw records to pair moves before applying the public limit.
  const rawLimit = detectMoves ? Math.max(limit * 3, 100) : limit;
  const changes = [];
  let walkTruncated = false;

  const record = (path, type, a, b) => {
    if (changes.length >= rawLimit) {
      walkTruncated = true;
      return false;
    }
    if (type === 'added') changes.push({ path, type, right: b });
    else if (type === 'removed') changes.push({ path, type, left: a });
    else changes.push({ path, type, left: a, right: b });
    return true;
  };

  const moved = (from, to, value) => {
    if (changes.length >= rawLimit) {
      walkTruncated = true;
      return false;
    }
    changes.push({ path: to, type: 'moved', from, value });
    return true;
  };

  const sameValue = (a, b) => {
    if (sameScalar(a, b)) return true;
    if (Array.isArray(a) && Array.isArray(b)) {
      return a.length === b.length && a.every((item, index) => sameValue(item, b[index]));
    }
    if (isPlainObject(a) && isPlainObject(b)) {
      const keys = Object.keys(a);
      return (
        keys.length === Object.keys(b).length &&
        keys.every((key) => Object.prototype.hasOwnProperty.call(b, key) && sameValue(a[key], b[key]))
      );
    }
    return false;
  };

  const indexWalk = (a, b, path) => {
    const max = Math.max(a.length, b.length);
    for (let i = 0; i < max; i++) {
      if (walkTruncated) return;
      const childPath = appendIndex(path, i);
      if (i >= a.length) {
        if (!record(childPath, 'added', undefined, b[i])) return;
      } else if (i >= b.length) {
        if (!record(childPath, 'removed', a[i], undefined)) return;
      } else {
        walk(a[i], b[i], childPath);
      }
    }
  };

  const alignedWalk = (a, b, path) => {
    const n = a.length;
    const m = b.length;
    // Very large arrays fall back to index pairing to keep the diff bounded.
    if (n === 0 || m === 0 || n * m > 250000) {
      indexWalk(a, b, path);
      return;
    }
    const lcs = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        lcs[i][j] = sameValue(a[i], b[j]) ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
      }
    }

    // Walk the LCS table to find equal elements that can stay untouched.
    const anchors = [];
    let i = 0;
    let j = 0;
    while (i < n && j < m) {
      if (sameValue(a[i], b[j])) {
        anchors.push([i, j]);
        i += 1;
        j += 1;
      } else if (lcs[i + 1][j] >= lcs[i][j + 1]) {
        i += 1;
      } else {
        j += 1;
      }
    }

    const anchoredOld = new Set(anchors.map(([oldIndex]) => oldIndex));
    const anchoredNew = new Set(anchors.map(([, newIndex]) => newIndex));
    const unmatchedOld = [];
    const unmatchedNew = [];
    for (let index = 0; index < n; index++) if (!anchoredOld.has(index)) unmatchedOld.push(index);
    for (let index = 0; index < m; index++) if (!anchoredNew.has(index)) unmatchedNew.push(index);

    // Equal values left outside the LCS changed position: report them as moves.
    const moveByNew = new Map();
    const movedOld = new Set();
    for (const oldIndex of unmatchedOld) {
      const newIndex = unmatchedNew.find(
        (candidate) => !moveByNew.has(candidate) && sameValue(a[oldIndex], b[candidate]),
      );
      if (newIndex === undefined) continue;
      moveByNew.set(newIndex, oldIndex);
      movedOld.add(oldIndex);
    }

    const processSegment = (oldStart, oldEnd, newStart, newEnd) => {
      if (walkTruncated) return;
      const remainingOld = [];
      for (let oldIndex = oldStart; oldIndex < oldEnd; oldIndex++) {
        if (!movedOld.has(oldIndex)) remainingOld.push(oldIndex);
      }
      const remainingNew = [];
      for (let newIndex = newStart; newIndex < newEnd; newIndex++) {
        if (moveByNew.has(newIndex)) {
          const oldIndex = moveByNew.get(newIndex);
          if (!moved(appendIndex(path, oldIndex), appendIndex(path, newIndex), b[newIndex])) return;
        } else {
          remainingNew.push(newIndex);
        }
      }
      const paired = Math.min(remainingOld.length, remainingNew.length);
      for (let k = 0; k < paired; k++) {
        if (walkTruncated) return;
        walk(a[remainingOld[k]], b[remainingNew[k]], appendIndex(path, remainingNew[k]));
      }
      for (let k = paired; k < remainingOld.length; k++) {
        if (walkTruncated) return;
        const oldIndex = remainingOld[k];
        if (!record(appendIndex(path, oldIndex), 'removed', a[oldIndex], undefined)) return;
      }
      for (let k = paired; k < remainingNew.length; k++) {
        if (walkTruncated) return;
        const newIndex = remainingNew[k];
        if (!record(appendIndex(path, newIndex), 'added', undefined, b[newIndex])) return;
      }
    };

    let oldCursor = 0;
    let newCursor = 0;
    for (const [anchorOld, anchorNew] of anchors) {
      processSegment(oldCursor, anchorOld, newCursor, anchorNew);
      oldCursor = anchorOld + 1;
      newCursor = anchorNew + 1;
    }
    processSegment(oldCursor, n, newCursor, m);
  };

  const walk = (a, b, path) => {
    if (walkTruncated) return;
    const kindA = kindOf(a);
    const kindB = kindOf(b);
    if (kindA === 'object' && kindB === 'object') {
      const keys = Array.from(new Set([...Object.keys(a), ...Object.keys(b)])).sort();
      for (const key of keys) {
        if (walkTruncated) return;
        const childPath = appendKey(path, key);
        const inA = Object.prototype.hasOwnProperty.call(a, key);
        const inB = Object.prototype.hasOwnProperty.call(b, key);
        if (!inB) {
          if (!record(childPath, 'removed', a[key], undefined)) return;
        } else if (!inA) {
          if (!record(childPath, 'added', undefined, b[key])) return;
        } else {
          walk(a[key], b[key], childPath);
        }
      }
      return;
    }
    if (kindA === 'array' && kindB === 'array') {
      if (detectMoves) alignedWalk(a, b, path);
      else indexWalk(a, b, path);
      return;
    }
    if (kindA === kindB && kindA !== 'object' && kindA !== 'array') {
      if (!sameScalar(a, b)) record(path, 'changed', a, b);
      return;
    }
    record(path, 'changed', a, b);
  };

  walk(left, right, '$');

  let finalChanges = changes;
  if (detectMoves) {
    const removed = [];
    const added = [];
    changes.forEach((change, index) => {
      if (change.type === 'removed' && (isPlainObject(change.left) || Array.isArray(change.left))) removed.push(index);
      else if (change.type === 'added' && (isPlainObject(change.right) || Array.isArray(change.right))) {
        added.push(index);
      }
    });
    if (removed.length > 0 && added.length > 0) {
      const paired = new Map();
      const usedRemoved = new Set();
      for (const addIndex of added) {
        const add = changes[addIndex];
        for (const removeIndex of removed) {
          if (usedRemoved.has(removeIndex)) continue;
          const remove = changes[removeIndex];
          if (!sameValue(remove.left, add.right)) continue;
          usedRemoved.add(removeIndex);
          paired.set(removeIndex, addIndex);
          paired.set(addIndex, removeIndex);
          break;
        }
      }
      if (paired.size > 0) {
        const next = [];
        changes.forEach((change, index) => {
          if (paired.has(index)) {
            if (change.type === 'added') {
              const source = changes[paired.get(index)];
              next.push({ path: change.path, type: 'moved', from: source.path, value: change.right });
            }
            return;
          }
          next.push(change);
        });
        finalChanges = next;
      }
    }
  }

  let truncated = walkTruncated;
  if (finalChanges.length > limit) {
    truncated = true;
    finalChanges = finalChanges.slice(0, limit);
  }
  const counts = { added: 0, removed: 0, changed: 0, total: finalChanges.length };
  if (detectMoves) counts.moved = 0;
  for (const change of finalChanges) counts[change.type] += 1;
  return { ok: true, changes: finalChanges, truncated, counts };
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
