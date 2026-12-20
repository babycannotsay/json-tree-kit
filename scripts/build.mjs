#!/usr/bin/env node
/* Build json-tree-kit as readable bundles and minified production bundles:
   - dist/json-tree-kit.esm.js  / json-tree-kit.esm.min.js  (+ .map)
   - dist/json-tree-kit.cjs     / json-tree-kit.min.cjs     (+ .map)
   - dist/json-tree-kit.iife.js / json-tree-kit.iife.min.js (+ .map)
   Usage: node scripts/build.mjs [--check] */
import { build } from 'esbuild';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { basename, dirname, join, resolve } from 'node:path';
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

const targets = [
  {
    dev: 'json-tree-kit.esm.js',
    min: 'json-tree-kit.esm.min.js',
    options: {
      format: 'esm',
      platform: 'browser',
      target: ['es2020'],
      external: ['react', 'react-dom', 'react-dom/client'],
    },
  },
  {
    dev: 'json-tree-kit.cjs',
    min: 'json-tree-kit.min.cjs',
    options: {
      format: 'cjs',
      platform: 'browser',
      target: ['es2020'],
      external: ['react', 'react-dom', 'react-dom/client'],
    },
  },
  {
    dev: 'json-tree-kit.iife.js',
    min: 'json-tree-kit.iife.min.js',
    options: {
      format: 'iife',
      globalName: 'JsonTreeKit',
      platform: 'browser',
      target: ['es2020'],
    },
  },
];

async function run(target, minify) {
  const name = minify ? target.min : target.dev;
  const result = await build({
    entryPoints: [entry],
    bundle: true,
    write: false,
    charset: 'utf8',
    legalComments: 'eof',
    define,
    logLevel: 'silent',
    ...target.options,
    outfile: join(outDir, name),
    minify,
    sourcemap: minify ? 'linked' : false,
    sourcesContent: false,
  });
  return result.outputFiles.map((file) => ({
    name: basename(file.path),
    text: file.text.replace(/\r\n/g, '\n'),
  }));
}

const outputs = (await Promise.all(targets.flatMap((target) => [run(target, false), run(target, true)]))).flat();

// Syntax-check every generated JavaScript bundle before writing anything.
for (const { name, text } of outputs) {
  if (name.endsWith('.map')) continue;
  const isEsm = name.endsWith('.esm.js') || name.endsWith('.esm.min.js');
  const check = spawnSync(process.execPath, ['--check', isEsm ? '--input-type=module' : '--input-type=commonjs'], {
    input: text,
    encoding: 'utf8',
  });
  if (check.status !== 0) {
    throw new Error(
      'Generated ' + name + ' has a syntax error: ' + (check.stderr || '').trim().split('\n').slice(-1)[0],
    );
  }
}

if (checkOnly) {
  for (const { name, text } of outputs) {
    const target = join(outDir, name);
    if (!existsSync(target)) throw new Error(name + ' is missing; run npm run build');
    if (readFileSync(target, 'utf8') !== text) {
      console.error(name + ' is out of date; run npm run build');
      process.exit(1);
    }
  }
  console.log('dist files are up to date (' + outputs.length + ' files)');
} else {
  mkdirSync(outDir, { recursive: true });
  for (const { name, text } of outputs) {
    writeFileSync(join(outDir, name), text);
    console.log('Built dist/' + name + ' (' + (Buffer.byteLength(text) / 1024).toFixed(1) + ' KiB)');
  }
}
