/* Generate deterministic large fixtures for manual testing.
   Run: node bench/make-fixtures.mjs [outputDir]
   Default output directory: samples/large (ignored by git). */
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const outDir = resolve(root, process.argv[2] || 'samples/large');

const levels = ['info', 'warn', 'error'];

function makeRecords(n) {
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

function makeLogLines(n) {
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

/* Shorter records keep 100k JSONL lines under the 5 MiB host preview cap. */
function makeCompactLogLines(n) {
  const lines = new Array(n);
  for (let i = 0; i < n; i++) {
    lines[i] = '{"i":' + i + ',"v":"x","n":{"d":' + (i % 97) + '}}';
  }
  return lines.join('\n');
}

function makeSyntheticArray(n) {
  return Array.from({ length: n }, (_, i) => ({ i, nested: { deep: i } }));
}

function makeDeep(depth) {
  let value = { value: 0 };
  for (let i = depth - 1; i > 0; i--) value = { level: value };
  return value;
}

/* JSONC: strict records plus line/block comments and a trailing comma. */
function makeJsoncRecords(n) {
  const lines = makeRecords(n).map((record) => JSON.stringify(record));
  return [
    '// Generated JSONC fixture: comments and trailing commas are intentional.',
    '/* Try searching "svc-7" or selecting a nested node and locating it in source. */',
    '[',
    ...lines.map((line) => '  ' + line + ','),
    '  // End of records (trailing comma above keeps this valid JSONC).',
    ']',
    '',
  ].join('\n');
}

const fixtures = [
  {
    file: 'records-20k.json',
    note: '20k log records, 280k nodes; medium baseline for tree/table/search',
    build: () => JSON.stringify(makeRecords(20000)),
  },
  {
    file: 'array-100k.json',
    note: '100k objects with nested values, 400k nodes; wide array and expand-all stress',
    build: () => JSON.stringify(makeSyntheticArray(100000)),
  },
  {
    file: 'records-100k.json',
    note: '100k log records, 1.4M nodes; heavy mount/table/memory stress (>5 MiB: browser only)',
    build: () => JSON.stringify(makeRecords(100000)),
  },
  {
    file: 'array-135k.json',
    note: '135k objects with nested values, 540k nodes; widest sample under the 5 MiB DSH cap',
    build: () => JSON.stringify(makeSyntheticArray(135000)),
  },
  {
    file: 'compact-100k.jsonl',
    note: '100k compact JSONL lines, 500k nodes (~3.2MB); heavy JSONL under the 5 MiB DSH cap',
    build: () => makeCompactLogLines(100000),
  },
  {
    file: 'logs-30k.jsonl',
    note: '30k JSONL log lines, 210k nodes (~4.3MB); JSONL under the 5 MiB DSH cap',
    build: () => makeLogLines(30000),
  },
  {
    file: 'logs-50k.jsonl',
    note: '50k JSONL log lines, 350k nodes; JSONL flow and search (>5 MiB: browser only)',
    build: () => makeLogLines(50000),
  },
  {
    file: 'logs-100k.jsonl',
    note: '100k JSONL log lines, 700k nodes; heavy JSONL stress (>5 MiB: browser only)',
    build: () => makeLogLines(100000),
  },
  {
    file: 'records-10k.jsonc',
    note: '10k records with comments and trailing comma (~140k nodes); tolerant JSONC path',
    build: () => makeJsoncRecords(10000),
  },
  {
    file: 'numbers-200k.json',
    note: '200k numbers in one array (~1.3MB); very wide root and huge search match sets',
    build: () => JSON.stringify(Array.from({ length: 200000 }, (_, i) => i)),
  },
  {
    file: 'deep-1500.json',
    note: 'object nested 1500 levels deep; deep recursion / expand stress',
    build: () => JSON.stringify(makeDeep(1500)),
  },
];

await mkdir(outDir, { recursive: true });
const rows = [];
for (const fixture of fixtures) {
  const text = fixture.build();
  await writeFile(join(outDir, fixture.file), text, 'utf8');
  rows.push({
    file: fixture.file,
    bytes: Buffer.byteLength(text),
    note: fixture.note,
  });
}
console.log('Wrote ' + rows.length + ' fixtures to ' + outDir);
for (const row of rows) {
  console.log(String((row.bytes / 1048576).toFixed(2)).padStart(7) + ' MB  ' + row.file.padEnd(20) + ' ' + row.note);
}
console.log('Relative folder: ' + relative(root, outDir));
