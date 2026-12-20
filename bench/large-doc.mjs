/* Large-document model benchmark.
   Run: node --expose-gc bench/large-doc.mjs
   Measures the synchronous phases the viewer runs in memory (no DOM). */
import { writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  parseDocument,
  parseJsonl,
  buildTree,
  buildSourceMap,
  findSourceOffset,
  nodePath,
  computeRows,
  defaultExpanded,
} from '../src/models/tree-model.js';
import { buildTableModel, sortTableRows, filterTableRows } from '../src/models/table-model.js';

const here = dirname(fileURLToPath(import.meta.url));
const gc = typeof global.gc === 'function' ? global.gc : () => {};

function makeRecords(n) {
  const levels = ['info', 'warn', 'error'];
  const list = new Array(n);
  for (let i = 0; i < n; i++) {
    list[i] = {
      id: i,
      ts: '2026-12-20T12:' + String(i % 60).padStart(2, '0') + ':00.000Z',
      level: levels[i % 3],
      service: 'svc-' + (i % 20),
      message: 'request handled successfully for item ' + i,
      user: { id: i % 50000, name: 'user-' + (i % 50000) },
      tags: ['alpha', 'beta', 'gamma'],
      latencyMs: i % 500,
    };
  }
  return list;
}

function makeJsonl(n) {
  const levels = ['info', 'warn', 'error'];
  const lines = new Array(n);
  for (let i = 0; i < n; i++) {
    lines[i] = JSON.stringify({
      id: i,
      ts: '2026-12-20T12:' + String(i % 60).padStart(2, '0') + ':00.000Z',
      level: levels[i % 3],
      service: 'svc-' + (i % 20),
      message: 'request handled successfully for item ' + i,
      latencyMs: i % 500,
    });
  }
  return lines.join('\n');
}

function makeExistingSynthetic() {
  return Array.from({ length: 100000 }, (_, i) => ({ i, nested: { deep: i } }));
}

function median(values) {
  const sorted = values.slice().sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function measure(label, fn, iterations) {
  const runs = [];
  let result;
  for (let i = 0; i < iterations; i++) {
    gc();
    const started = performance.now();
    result = fn();
    runs.push(performance.now() - started);
  }
  const entry = {
    label,
    ms: +median(runs).toFixed(1),
    runs: runs.map((v) => +v.toFixed(1)),
  };
  return { entry, result };
}

/* Mirrors plugins/search.js pluginSearchRun (scope "all") to price a full scan
   in the model; the real UI path is measured separately in bench/browser.mjs. */
function searchScan(tree, needle) {
  const lower = needle.toLowerCase();
  const found = new Set();
  for (let i = 0; i < tree.nodes.length; i++) {
    const node = tree.nodes[i];
    if (node.parentId < 0) continue;
    const keyText = String(node.key);
    const isContainer = node.kind === 'object' || node.kind === 'array';
    const valueText = isContainer ? null : String(node.value);
    if (keyText.toLowerCase().includes(lower) || (valueText !== null && valueText.toLowerCase().includes(lower))) {
      found.add(node.id);
    }
  }
  const matchIds = [];
  for (let i = 0; i < tree.nodes.length; i++) {
    const node = tree.nodes[i];
    if (found.has(node.id)) matchIds.push(node.id);
  }
  return { matches: found, matchIds };
}

function treeHeapBytes() {
  return process.memoryUsage().heapUsed;
}

async function runDataset(spec) {
  const { name, text, jsonl, repeats, cloneCheck, searchQuery } = spec;
  const parse = jsonl ? parseJsonl : parseDocument;
  const phase = (label, fn, iterations) => measure(label, fn, iterations).entry;
  const out = { name, bytes: Buffer.byteLength(text), jsonl: !!jsonl, phases: {} };

  global.gc?.();
  const heapBefore = treeHeapBytes();

  const parsed = phase('parse', () => parse(text, false), repeats);
  out.phases.parse = parsed;
  const value = parse(text, false).value;
  const rootKind = Array.isArray(value) ? 'array[' + value.length + ']' : typeof value;
  out.root = rootKind;

  gc();
  const built = phase('buildTree', () => buildTree(value), repeats);
  out.phases.buildTree = built;
  const tree = buildTree(value);
  out.nodes = tree.nodes.length;
  out.containerNodes = tree.nodes.reduce((n, node) => n + (node.kind === 'object' || node.kind === 'array' ? 1 : 0), 0);

  out.phases.buildSourceMap = phase('buildSourceMap', () => buildSourceMap(text, { jsonl: !!jsonl }), repeats);
  const targetNode = tree.nodes[Math.max(0, Math.floor(tree.nodes.length * 0.999))];
  const targetPath = nodePath(tree, targetNode);
  const located = measure('findSourceOffset', () => findSourceOffset(text, targetPath, { jsonl: !!jsonl }), repeats);
  out.phases.findSourceOffset = located.entry;
  out.locate = { path: targetPath, offset: located.result };

  const defaultSet = defaultExpanded(tree);
  out.phases.defaultRows = phase('computeRows(default)', () => computeRows(tree, defaultSet), repeats);
  const allContainers = new Set();
  for (const node of tree.nodes) {
    if (node.kind === 'object' || node.kind === 'array') allContainers.add(node.id);
  }
  const allResult = measure('computeRows(expand all)', () => computeRows(tree, allContainers), repeats);
  out.phases.expandAllRows = allResult.entry;
  out.expandedRows = allResult.result.length;

  const rootNode = tree.nodes[tree.rootId];
  const tableResult = measure('buildTableModel', () => buildTableModel(tree, rootNode), repeats);
  out.phases.buildTableModel = tableResult.entry;
  const info = tableResult.result;
  const sortKey = info.columns.length > 0 ? String(info.columns[0].id) : null;
  out.table = { columns: info.columns.length, rows: info.rows.length, truncated: info.truncated, sortKey };
  if (info.rows.length > 0 && sortKey) {
    out.phases.tableSort = phase('sortTableRows', () => sortTableRows(info.rows, sortKey, 1), repeats);
    out.phases.tableFilter = phase('filterTableRows', () => filterTableRows(info.rows, { [sortKey]: '9' }), repeats);
    out.table.sortedFilteredRows = filterTableRows(info.rows, { [sortKey]: '9' }).length;
  }

  const search = measure('searchScan', () => searchScan(tree, searchQuery), Math.min(repeats, 2));
  out.phases.searchScan = search.entry;
  out.search = { query: searchQuery, matches: search.result.matches.size };

  global.gc?.();
  await new Promise((resolve) => setTimeout(resolve, 20));
  out.treeHeapMB = +((treeHeapBytes() - heapBefore) / 1048576).toFixed(1);

  if (cloneCheck) {
    gc();
    const cloneStart = performance.now();
    const clone = structuredClone(tree);
    out.structuredCloneTreeMs = +(performance.now() - cloneStart).toFixed(1);
    out.structuredCloneNodes = clone.nodes.length;
    gc();
  }
  return out;
}

async function main() {
  const datasets = [
    {
      name: 'records-20k (280k nodes)',
      text: JSON.stringify(makeRecords(20000)),
      repeats: 3,
      cloneCheck: true,
      searchQuery: 'info',
    },
    {
      name: 'array-100k synthetic (existing test)',
      text: JSON.stringify(makeExistingSynthetic()),
      repeats: 3,
      cloneCheck: true,
      searchQuery: '999',
    },
    {
      name: 'records-100k (1.4M nodes)',
      text: JSON.stringify(makeRecords(100000)),
      repeats: 3,
      cloneCheck: false,
      searchQuery: 'info',
    },
    {
      name: 'jsonl-100k (700k nodes)',
      text: makeJsonl(100000),
      jsonl: true,
      repeats: 3,
      cloneCheck: false,
      searchQuery: 'info',
    },
  ];

  const results = [];
  for (const spec of datasets) {
    const started = performance.now();
    const result = await runDataset(spec);
    result.totalMs = +(performance.now() - started).toFixed(0);
    results.push(result);
    console.log(
      [
        result.name,
        result.bytes + 'B',
        result.nodes + ' nodes',
        'parse ' + result.phases.parse.ms + 'ms',
        'build ' + result.phases.buildTree.ms + 'ms',
        'sourceMap ' + result.phases.buildSourceMap.ms + 'ms',
        'findSourceOffset ' + result.phases.findSourceOffset.ms + 'ms',
        'expandAllRows ' + result.phases.expandAllRows.ms + 'ms (' + result.expandedRows + ' rows)',
        'tableModel ' + result.phases.buildTableModel.ms + 'ms',
        'tableSort ' + (result.phases.tableSort ? result.phases.tableSort.ms : 0) + 'ms',
        'tableFilter ' + (result.phases.tableFilter ? result.phases.tableFilter.ms : 0) + 'ms',
        'search ' + result.phases.searchScan.ms + 'ms (' + result.search.matches + ' hits)',
        'heap +' + result.treeHeapMB + 'MB',
        result.structuredCloneTreeMs != null ? 'clone ' + result.structuredCloneTreeMs + 'ms' : '',
      ].join(' | '),
    );
  }

  const payload = {
    generatedAt: new Date().toISOString(),
    node: process.version,
    platform: process.platform + ' ' + process.arch,
    iterationsNote: 'median unless noted; gc() before each run',
    results,
  };
  await mkdir(join(here, 'results'), { recursive: true });
  const file = join(here, 'results', 'node-model.json');
  await writeFile(file, JSON.stringify(payload, null, 2) + '\n');
  console.log('wrote ' + file);
}

await main();
