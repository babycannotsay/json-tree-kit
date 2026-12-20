#!/usr/bin/env node
/* Pack the npm tarball, install-free extract it into a temp node_modules layout,
   then verify the published entry points, files and type declarations. */
import { execFileSync, execSync } from 'node:child_process';
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const tmp = join(root, 'node_modules', '.pack-smoke-' + process.pid);
const packDir = join(tmp, 'pack');
const extractDir = join(tmp, 'extract');
const probeDir = join(tmp, 'probe');

function runNode(file, args = [], cwd = root) {
  return execFileSync(process.execPath, [file, ...args], { cwd, encoding: 'utf8' });
}

try {
  mkdirSync(packDir, { recursive: true });
  mkdirSync(extractDir, { recursive: true });
  mkdirSync(probeDir, { recursive: true });

  const packTarget = packDir.replace(/\\/g, '/');
  const raw = execSync(`npm pack --json --pack-destination "${packTarget}"`, {
    cwd: root,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const packed = JSON.parse(raw);
  const info = packed[0];
  if (!info || !info.filename) throw new Error('npm pack did not report a tarball');
  const files = new Set((info.files || []).map((file) => file.path));
  const required = [
    'package.json',
    'README.md',
    'README.en.md',
    'LICENSE',
    'THIRD-PARTY-LICENSES.md',
    'types/api.d.ts',
    'types/api.d.cts',
    'types/iife.d.ts',
    'dist/json-tree-kit.esm.min.js',
    'dist/json-tree-kit.esm.min.js.map',
    'dist/json-tree-kit.min.cjs',
    'dist/json-tree-kit.min.cjs.map',
    'dist/json-tree-kit.iife.min.js',
    'dist/json-tree-kit.iife.min.js.map',
  ];
  for (const file of required) {
    if (!files.has(file)) throw new Error('packed tarball is missing ' + file);
  }
  for (const file of files) {
    if (/^(tests|examples|node_modules)\//.test(file) || /\.zip$/.test(file)) {
      throw new Error('packed tarball unexpectedly contains ' + file);
    }
  }

  const tarball = join(packDir, info.filename);
  const rel = (path) => relative(root, path).replace(/\\/g, '/');
  execFileSync('tar', ['-xzf', rel(tarball), '-C', rel(extractDir)], { cwd: root, stdio: 'ignore' });
  const target = join(probeDir, 'node_modules', 'json-tree-kit');
  mkdirSync(dirname(target), { recursive: true });
  renameSync(join(extractDir, 'package'), target);

  const probe = [
    "import assert from 'node:assert/strict';",
    "import { readFileSync } from 'node:fs';",
    "import { createRequire } from 'node:module';",
    "import vm from 'node:vm';",
    "import * as esm from 'json-tree-kit';",
    "assert.equal(typeof esm.createJsonTree, 'function');",
    "assert.equal(typeof esm.default, 'function');",
    'assert.equal(esm.VERSION, ' + JSON.stringify(pkg.version) + ');',
    'const require = createRequire(import.meta.url);',
    "const cjs = require('json-tree-kit/cjs');",
    "assert.equal(typeof cjs.createJsonTree, 'function');",
    'assert.equal(cjs.VERSION, esm.VERSION);',
    "const pkgRoot = new URL('./node_modules/json-tree-kit/', import.meta.url);",
    "const source = readFileSync(new URL('dist/json-tree-kit.iife.min.js', pkgRoot), 'utf8');",
    "const sandbox = { console, setTimeout, clearTimeout, queueMicrotask, navigator: { language: 'en-US' } };",
    'sandbox.window = sandbox; sandbox.globalThis = sandbox;',
    "vm.runInNewContext(source, sandbox, { filename: 'json-tree-kit.iife.min.js' });",
    "assert.equal(typeof sandbox.JsonTreeKit.createJsonTree, 'function');",
    'assert.equal(sandbox.JsonTreeKit.VERSION, esm.VERSION);',
    "console.log('packed ESM, CJS and IIFE entry points work');",
  ].join('\n');
  writeFileSync(join(probeDir, 'probe.mjs'), probe);

  const probeOut = runNode(join(probeDir, 'probe.mjs'), [], probeDir).trim();
  console.log(probeOut);

  const tsFile = join(probeDir, 'types.mts');
  writeFileSync(
    tsFile,
    [
      "import createJsonTree, { createJsonTree as named, VERSION, type JsonTreeOptions } from 'json-tree-kit';",
      "import 'json-tree-kit/iife';",
      "const options: JsonTreeOptions = { locale: 'zh', theme: 'auto' };",
      'const app = createJsonTree(options);',
      'const alias = named();',
      'const version: string = VERSION;',
      'const globalKit = JsonTreeKit;',
      'void app; void alias; void version; void globalKit;',
    ].join('\n'),
  );
  const tsCjs = join(probeDir, 'types.cts');
  writeFileSync(
    tsCjs,
    [
      "import cjs = require('json-tree-kit/cjs');",
      'const app = cjs.createJsonTree({ locale: "en" });',
      'const version: string = cjs.VERSION;',
      'void app; void version;',
    ].join('\n'),
  );
  const tsc = join(root, 'node_modules', 'typescript', 'lib', 'tsc.js');
  const tsOut = execFileSync(
    process.execPath,
    [
      tsc,
      '--noEmit',
      '--strict',
      '--module',
      'nodenext',
      '--moduleResolution',
      'nodenext',
      '--target',
      'es2022',
      tsFile,
      tsCjs,
    ],
    { cwd: probeDir, encoding: 'utf8' },
  );
  if (tsOut.trim()) console.log(tsOut.trim());
  console.log('packed npm tarball smoke passed (' + info.filename + ', ' + info.files.length + ' files)');
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
