import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import vm from 'node:vm';

const root = fileURLToPath(new URL('..', import.meta.url));
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

test('ESM build exports the standalone API', async () => {
  const mod = await import(pathToFileURL(join(root, 'dist/json-tree-kit.esm.js')).href);
  assert.equal(typeof mod.createJsonTree, 'function');
  assert.equal(typeof mod.default, 'function');
  assert.equal(typeof mod.createPluginStore, 'function');
  assert.equal(typeof mod.detectPasteFormat, 'function');
  assert.equal(mod.VERSION, pkg.version);
  assert.equal(mod.API_VERSION, 3);
});

test('CommonJS build can be required', () => {
  const require = createRequire(import.meta.url);
  const mod = require(join(root, 'dist/json-tree-kit.cjs'));
  assert.equal(typeof mod.createJsonTree, 'function');
  assert.equal(typeof mod.createPluginStore, 'function');
  assert.equal(mod.VERSION, pkg.version);
});

test('IIFE build bundles React and exposes window.JsonTreeKit', () => {
  const source = readFileSync(join(root, 'dist/json-tree-kit.iife.js'), 'utf8');
  const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    queueMicrotask,
    navigator: { language: 'en-US' },
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.runInNewContext(source, sandbox, { filename: 'dist/json-tree-kit.iife.js' });
  assert.ok(sandbox.JsonTreeKit, 'global JsonTreeKit should be defined');
  assert.equal(typeof sandbox.JsonTreeKit.createJsonTree, 'function');
  assert.equal(typeof sandbox.JsonTreeKit.detectPasteFormat, 'function');
  assert.equal(typeof sandbox.JsonTreeKit.VERSION, 'string');
  assert.equal(sandbox.JsonTreeKit.VERSION, pkg.version);
  assert.doesNotMatch(source, /__ModuleLoader__/);
  assert.doesNotMatch(source, /dsh-json-tree-preview/);
});

test('minified builds keep the public API and ship linked sourcemaps', async () => {
  const esm = await import(pathToFileURL(join(root, 'dist/json-tree-kit.esm.min.js')).href);
  assert.equal(typeof esm.createJsonTree, 'function');
  assert.equal(esm.VERSION, pkg.version);
  const require = createRequire(import.meta.url);
  const cjs = require(join(root, 'dist/json-tree-kit.min.cjs'));
  assert.equal(typeof cjs.createJsonTree, 'function');
  assert.equal(cjs.VERSION, pkg.version);

  for (const name of ['json-tree-kit.esm.min.js', 'json-tree-kit.min.cjs', 'json-tree-kit.iife.min.js']) {
    const code = readFileSync(join(root, 'dist', name), 'utf8');
    assert.ok(code.trimEnd().endsWith('//# sourceMappingURL=' + name + '.map'));
    const map = JSON.parse(readFileSync(join(root, 'dist', name + '.map'), 'utf8'));
    assert.equal(map.version, 3);
    assert.ok(Array.isArray(map.sources) && map.sources.length > 0);
    assert.equal(typeof map.mappings, 'string');
    assert.ok(map.mappings.length > 0);
  }
});
