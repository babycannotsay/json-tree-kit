#!/usr/bin/env node
/* Keep hand-written version and test-count references in sync with the code. */
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => readFileSync(join(root, name), 'utf8');
const pkg = JSON.parse(read('package.json'));
const constants = read('src/client/constants.js');
const apiVersion = /export const API_VERSION = (\d+)/.exec(constants);
const testDir = join(root, 'tests');
const countTests = (dir) =>
  readdirSync(dir, { withFileTypes: true }).reduce((sum, entry) => {
    const target = join(dir, entry.name);
    if (entry.isDirectory()) return sum + countTests(target);
    if (!entry.name.endsWith('.test.mjs')) return sum;
    return sum + (readFileSync(target, 'utf8').match(/^test\(/gm) || []).length;
  }, 0);
const actualTests = countTests(testDir);

const failures = [];
const expect = (file, pattern, label) => {
  if (!pattern.test(read(file))) failures.push(file + ': ' + label);
};

if (!apiVersion) failures.push('src/client/constants.js: API_VERSION is missing');
const version = String(pkg.version).replace(/\./g, '\\.');
const api = apiVersion ? apiVersion[1] : '?';

expect('types/api.d.ts', new RegExp('json-tree-kit ' + version + '\\b'), 'header must mention version ' + pkg.version);
if (read('types/api.d.cts') !== read('types/api.d.ts')) {
  failures.push('types/api.d.cts: must stay identical to types/api.d.ts for CommonJS consumers');
}
expect(
  'README.md',
  new RegExp('- 版本 `' + version + '`，插件 API 版本 `API_VERSION = ' + api + '`'),
  'header must mention version ' + pkg.version + ' and API_VERSION = ' + api,
);
expect(
  'README.en.md',
  new RegExp('- Version `' + version + '`, plugin API version `API_VERSION = ' + api + '`'),
  'header must mention version ' + pkg.version + ' and API_VERSION = ' + api,
);
for (const file of ['README.md', 'README.en.md']) {
  expect(
    file,
    new RegExp("\\|\\s*`version` / `apiVersion`\\s*\\|\\s*`'" + version + "'` / `" + api + '`\\s*\\|'),
    'returned version/apiVersion row is stale',
  );
}
expect('docs/development.md', new RegExp('当前测试共 ' + actualTests + ' 项'), 'test count must be ' + actualTests);
expect(
  'docs/development.en.md',
  new RegExp('currently ' + actualTests + ' tests'),
  'test count must be ' + actualTests,
);

for (const file of ['docs/development.md', 'docs/development.en.md']) {
  const text = read(file);
  const count = /当前测试共 (\d+) 项|currently (\d+) tests/.exec(text);
  if (count && Number(count[1] || count[2]) !== actualTests) {
    failures.push(file + ': documented test count ' + (count[1] || count[2]) + ' != actual ' + actualTests);
  }
}

if (failures.length) {
  console.error('Documentation is out of sync:\n- ' + failures.join('\n- '));
  process.exit(1);
}
console.log('Documentation is in sync (version ' + pkg.version + ', ' + actualTests + ' tests)');
