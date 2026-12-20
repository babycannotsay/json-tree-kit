/* In-browser cost of parsing/building the model and of structured-cloning it
   (an estimate for what a naive `postMessage` of the full tree would cost).
   Run: node bench/worker-cost.mjs */
import http from 'node:http';
import { existsSync } from 'node:fs';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const here = resolve(fileURLToPath(new URL('.', import.meta.url)));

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

function makeSynthetic() {
  return Array.from({ length: 100000 }, (_, i) => ({ i, nested: { deep: i } }));
}

const datasets = [
  { name: 'records-20k', text: JSON.stringify(makeRecords(20000)) },
  { name: 'synthetic-100k', text: JSON.stringify(makeSynthetic()) },
];

function pageHtml() {
  return [
    '<!doctype html><html><head><meta charset="utf-8"><title>worker cost bench</title></head><body>',
    '<script src="/dist/json-tree-kit.iife.min.js"></script>',
    '</body></html>',
  ].join('\n');
}

function startServer() {
  const server = http.createServer(async (request, response) => {
    try {
      const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
      if (pathname === '/') {
        response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
        response.end(pageHtml());
        return;
      }
      if (pathname.startsWith('/dist/')) {
        const name = pathname.slice('/dist/'.length);
        if (!/^[A-Za-z0-9._-]+\.js$/.test(name)) {
          response.writeHead(404);
          response.end('not found');
          return;
        }
        response.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8' });
        response.end(await readFile(join(root, 'dist', name)));
        return;
      }
      response.writeHead(404);
      response.end('not found');
    } catch (error) {
      response.writeHead(500);
      response.end(String(error && error.message));
    }
  });
  return new Promise((resolveServer, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolveServer(server));
  });
}

async function main() {
  const server = await startServer();
  const baseUrl = 'http://127.0.0.1:' + server.address().port;
  const channel = existsSync('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe') ? 'msedge' : undefined;
  const browser = await chromium.launch(channel ? { channel } : {});
  const results = [];
  try {
    for (const dataset of datasets) {
      const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
      await page.goto(baseUrl + '/', { waitUntil: 'load' });
      const keys = await page.evaluate(() => Object.keys(window.JsonTreeKit || {}));
      if (!keys.includes('parseDocument') || !keys.includes('buildTree')) {
        throw new Error('IIFE missing model exports: ' + keys.join(', '));
      }
      // Warm the model code with a small document before timing the big one.
      await page.evaluate(() => {
        const text = JSON.stringify([{ a: 1 }, { a: 2 }]);
        const parsed = window.JsonTreeKit.parseDocument(text, false);
        window.JsonTreeKit.buildTree(parsed.value);
      });
      const measured = await page.evaluate(async (text) => {
        const K = window.JsonTreeKit;
        const t0 = performance.now();
        const parsed = K.parseDocument(text, false);
        const parseMs = performance.now() - t0;
        const t1 = performance.now();
        const tree = K.buildTree(parsed.value);
        const buildMs = performance.now() - t1;
        const t2 = performance.now();
        await new Promise((resolve, reject) => {
          const channel = new MessageChannel();
          channel.port1.onmessage = () => resolve();
          channel.port2.onmessage = (event) => reject(new Error(String(event.data)));
          try {
            channel.port2.postMessage(tree);
          } catch (error) {
            reject(error);
          }
        });
        const postMessageRoundTripMs = performance.now() - t2;
        const t3 = performance.now();
        const clone = structuredClone(tree);
        const structuredCloneMs = performance.now() - t3;
        return {
          ok: parsed.ok,
          nodes: tree.nodes.length,
          cloneNodes: clone.nodes.length,
          parseMs,
          buildMs,
          postMessageRoundTripMs,
          structuredCloneMs,
        };
      }, dataset.text);
      const row = { name: dataset.name, bytes: Buffer.byteLength(dataset.text), ...measured };
      results.push(row);
      console.log(
        row.name +
          ' | ' +
          row.nodes +
          ' nodes | parse ' +
          row.parseMs.toFixed(1) +
          'ms | build ' +
          row.buildMs.toFixed(1) +
          'ms | postMessage tree round-trip ' +
          row.postMessageRoundTripMs.toFixed(1) +
          'ms | structuredClone(tree) ' +
          row.structuredCloneMs.toFixed(1) +
          'ms',
      );
      await page.close();
    }
  } finally {
    await browser.close();
    await new Promise((resolveClose) => server.close(resolveClose));
  }
  await mkdir(join(here, 'results'), { recursive: true });
  const file = join(here, 'results', 'worker-cost.json');
  await writeFile(
    file,
    JSON.stringify(
      { generatedAt: new Date().toISOString(), browser: browser.version(), node: process.version, results },
      null,
      2,
    ) + '\n',
  );
  console.log('wrote ' + file);
}

await main();
