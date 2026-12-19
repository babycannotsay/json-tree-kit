#!/usr/bin/env node
/* Build json-tree-kit as:
   - dist/json-tree-kit.esm.js  (React external, for bundlers/npm)
   - dist/json-tree-kit.cjs     (React external, CommonJS)
   - dist/json-tree-kit.iife.js (React bundled, exposes window.JsonTreeKit)
   Usage: node scripts/build.mjs [--check] */
import { build } from 'esbuild';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const checkOnly = process.argv.includes('--check');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const outDir = join(root, 'dist');
const entry = join(root, 'src', 'client', 'index.js');
const define = {
  __JSON_TREE_KIT_VERSION__: JSON.stringify(String(pkg.version)),
  'process.env.NODE_ENV': '"production"',
};

async function run(name, options) {
  const result = await build({
    entryPoints: [entry],
    bundle: true,
    write: false,
    charset: 'utf8',
    legalComments: 'none',
    define,
    logLevel: 'silent',
    ...options,
  });
  const code = result.outputFiles[0].text.replace(/\n$/, '');
  return { name, code };
}

const outputs = await Promise.all([
  run('json-tree-kit.esm.js', {
    format: 'esm',
    platform: 'browser',
    target: ['es2020'],
    external: ['react', 'react-dom', 'react-dom/client'],
  }),
  run('json-tree-kit.cjs', {
    format: 'cjs',
    platform: 'browser',
    target: ['es2020'],
    external: ['react', 'react-dom', 'react-dom/client'],
  }),
  run('json-tree-kit.iife.js', {
    format: 'iife',
    globalName: 'JsonTreeKit',
    platform: 'browser',
    target: ['es2020'],
    minify: false,
  }),
]);

for (const { name, code } of outputs) {
  const check = spawnSync(process.execPath, ['--check', name.endsWith('.esm.js') ? '--input-type=module' : '--input-type=commonjs'], {
    input: code,
    encoding: 'utf8',
  });
  if (check.status !== 0) {
    throw new Error('Generated ' + name + ' has a syntax error: ' + (check.stderr || '').trim().split('\n').slice(-1)[0]);
  }
}

if (checkOnly) {
  for (const { name, code } of outputs) {
    const target = join(outDir, name);
    if (!existsSync(target)) throw new Error(name + ' is missing; run npm run build');
    if (readFileSync(target, 'utf8') !== code + '\n') {
      console.error(name + ' is out of date; run npm run build');
      process.exit(1);
    }
  }
  console.log('dist files are up to date');
} else {
  mkdirSync(outDir, { recursive: true });
  for (const { name, code } of outputs) {
    writeFileSync(join(outDir, name), code + '\n');
    console.log('Built dist/' + name + ' (' + (code.length / 1024).toFixed(1) + ' KiB)');
  }
}
