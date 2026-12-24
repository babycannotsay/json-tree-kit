/* Browser responsiveness benchmark for typing into the JSONPath query box.
   Run: node bench/query-input.mjs [scenario ...] [--label before]
   Loads the production IIFE bundle and types with real keyboard events into a
   large document. Reports main-thread long tasks and input-to-paint latency. */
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

function makeObjectDoc() {
  return JSON.stringify({ meta: { version: 1, source: 'query-input-bench' }, items: makeRecords(20000) });
}

const allScenarios = [
  {
    name: 'filter-from-object-root',
    label: 'root object: type $.items[?(@.latencyMs > 450)].id',
    makeText: makeObjectDoc,
    query: '$.items[?(@.latencyMs > 450)].id',
    keyDelay: 30,
  },
  {
    name: 'recursive-from-object-root',
    label: 'root object: type $..latencyMs',
    makeText: makeObjectDoc,
    query: '$..latencyMs',
    keyDelay: 30,
  },
  {
    name: 'prefix-to-small-value',
    label: 'root object: type $.items[0].user.name',
    makeText: makeObjectDoc,
    query: '$.items[0].user.name',
    keyDelay: 30,
  },
  {
    name: 'filter-from-array-root',
    label: 'root array: type $[?(@.latencyMs > 450)].id',
    makeText: () => JSON.stringify(makeRecords(20000)),
    query: '$[?(@.latencyMs > 450)].id',
    keyDelay: 30,
  },
  {
    name: 'pause-on-large-prefixes',
    label: 'root object: type $, pause; .items, pause; [0].user.name (exercises oversized previews)',
    makeText: makeObjectDoc,
    steps: [
      { text: '$', settleMs: 700 },
      { text: '.items', settleMs: 700 },
      { text: '[0].user.name', settleMs: 700 },
    ],
    keyDelay: 30,
  },
];

const argv = process.argv.slice(2);
let label = 'current';
const labelIndex = argv.indexOf('--label');
if (labelIndex >= 0) {
  label = argv[labelIndex + 1] || label;
  argv.splice(labelIndex, 2);
}
const wanted = argv;
const scenarios = wanted.length ? allScenarios.filter((s) => wanted.includes(s.name)) : allScenarios;

function pageHtml() {
  return [
    '<!doctype html>',
    '<html lang="en">',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<title>json-tree-kit JSONPath input benchmark</title>',
    '<link rel="icon" href="data:,">',
    '<style>html,body{margin:0;background:#fff;color:#111;font-family:system-ui,sans-serif}#viewer{height:760px}</style>',
    '</head>',
    '<body>',
    '<div id="viewer"></div>',
    '<script src="/dist/json-tree-kit.iife.min.js"></script>',
    '<script>',
    '  window.__qbench = { active: false, longtasks: [], frames: [], paints: [] };',
    '  try {',
    '    new PerformanceObserver(function (list) {',
    '      if (!window.__qbench.active) return;',
    '      for (var i = 0; i < list.getEntries().length; i++) {',
    '        window.__qbench.longtasks.push({ start: list.getEntries()[i].startTime, duration: list.getEntries()[i].duration });',
    '      }',
    '    }).observe({ type: "longtask", buffered: false });',
    '  } catch (error) {}',
    '  (function tick(time) {',
    '    if (window.__qbench.active) window.__qbench.frames.push(time);',
    '    requestAnimationFrame(tick);',
    '  })(performance.now());',
    '</script>',
    '</body>',
    '</html>',
  ].join('\n');
}

function startServer() {
  const server = http.createServer(async (request, response) => {
    try {
      const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
      if (pathname === '/' || pathname === '/index.html') {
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

async function launchBrowser() {
  const channel =
    process.env.PLAYWRIGHT_CHANNEL ||
    (existsSync('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe') ? 'msedge' : undefined);
  return chromium.launch(channel ? { channel } : {});
}

function median(values) {
  if (!values.length) return 0;
  const sorted = values.slice().sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function summarize(raw, typingMs) {
  const frames = raw.frames || [];
  const gaps = [];
  for (let i = 1; i < frames.length; i++) gaps.push(frames[i] - frames[i - 1]);
  const longtasks = raw.longtasks || [];
  const paints = raw.paints || [];
  const inputToPaint = paints.map((item) => item.paintAt - item.inputAt);
  return {
    typingMs: +typingMs.toFixed(0),
    keystrokes: paints.length,
    inputToPaintMedianMs: +median(inputToPaint).toFixed(1),
    inputToPaintMaxMs: +Math.max(0, ...inputToPaint).toFixed(1),
    longTasks: longtasks.length,
    longestTaskMs: longtasks.length ? +Math.max(...longtasks.map((item) => item.duration)).toFixed(1) : 0,
    totalLongTaskMs: +longtasks.reduce((sum, item) => sum + item.duration, 0).toFixed(0),
    maxFrameGapMs: gaps.length ? +Math.max(...gaps).toFixed(1) : 0,
    gapsOver100Ms: gaps.filter((gap) => gap > 100).length,
  };
}

async function measureScenario(browser, baseUrl, scenario) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  page.setDefaultTimeout(60000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(String((error && error.message) || error)));
  const text = scenario.makeText();
  const result = {
    name: scenario.name,
    label: scenario.label,
    query: scenario.query || scenario.steps.map((step) => step.text).join(''),
    textBytes: Buffer.byteLength(text),
  };
  try {
    await page.goto(baseUrl + '/', { waitUntil: 'load' });
    await page.waitForFunction(() => !!window.JsonTreeKit);
    await page.evaluate(
      (payload) => {
        const app = window.JsonTreeKit.createJsonTree({ storageKeyPrefix: 'qbench:', locale: 'en', theme: 'light' });
        window.__app = app;
        window.__handle = app.mount('#viewer', { text: payload.text, path: 'bench.json' });
      },
      { text },
    );
    await page.waitForFunction(() => !!document.querySelector('[role="treeitem"]'));
    await page.waitForTimeout(800);
    await page.click('[data-find-mode="query"]');
    await page.waitForTimeout(100);
    await page.evaluate(() => {
      const b = window.__qbench;
      b.longtasks = [];
      b.frames = [];
      b.paints = [];
      b.active = true;
      const input = document.querySelector('[data-json-tree-query-input]');
      input.focus();
      input.addEventListener(
        'input',
        () => {
          if (!window.__qbench.active) return;
          const inputAt = performance.now();
          requestAnimationFrame(() => {
            window.__qbench.paints.push({ inputAt, paintAt: performance.now() });
          });
        },
        true,
      );
    });
    const typingStart = Date.now();
    if (scenario.steps) {
      result.steps = [];
      for (const step of scenario.steps) {
        await page.keyboard.type(step.text, { delay: scenario.keyDelay });
        await page.waitForTimeout(step.settleMs ?? 700);
        result.steps.push(
          await page.evaluate(() => ({
            input: (document.querySelector('[data-json-tree-query-input]') || {}).value || '',
            matchText: (document.querySelector('[data-query-match-count]') || {}).textContent || '',
            interactiveTree: !!document.querySelector('[data-json-tree-query-tree]'),
            fallbackPre: !!document.querySelector('[data-json-tree-query] pre'),
            previewNote: (document.querySelector('[data-json-preview-note]') || {}).textContent || '',
            resultChars: (document.querySelector('[data-json-tree-query] pre') || {}).textContent?.length || 0,
          })),
        );
      }
    } else {
      await page.keyboard.type(scenario.query, { delay: scenario.keyDelay });
    }
    const typingMs = Date.now() - typingStart;
    await page.waitForTimeout(900);
    const raw = await page.evaluate(() => {
      const b = window.__qbench;
      b.active = false;
      return { frames: b.frames, longtasks: b.longtasks, paints: b.paints };
    });
    result.timing = summarize(raw, typingMs);
    result.dom = await page.evaluate(() => ({
      queryResult: !!document.querySelector('[data-json-tree-query]'),
      interactiveTree: !!document.querySelector('[data-json-tree-query-tree]'),
      fallbackPre: !!document.querySelector('[data-json-tree-query] pre'),
      matchText: (document.querySelector('[data-query-match-count]') || {}).textContent || '',
      treeRows: document.querySelectorAll('[data-json-tree-query-tree] [role="treeitem"]').length,
      resultChars: (document.querySelector('[data-json-tree-query] pre') || {}).textContent?.length || 0,
    }));
  } catch (error) {
    result.error = String((error && error.message) || error).split('\n')[0];
  }
  result.errors = errors;
  await context.close();
  return result;
}

async function main() {
  const server = await startServer();
  const baseUrl = 'http://127.0.0.1:' + server.address().port;
  const browser = await launchBrowser();
  const results = [];
  const meta = { label, browser: browser.version(), node: process.version };
  console.log('label: ' + label + ' | browser: ' + browser.version() + ' | node ' + process.version);
  try {
    for (const scenario of scenarios) {
      const result = await measureScenario(browser, baseUrl, scenario);
      results.push(result);
      if (result.timing) {
        const t = result.timing;
        console.log(
          [
            result.name.padEnd(30),
            'keys=' + t.keystrokes,
            'input->paint median=' + t.inputToPaintMedianMs + 'ms max=' + t.inputToPaintMaxMs + 'ms',
            'LT=' + t.longTasks + ' max=' + t.longestTaskMs + 'ms total=' + t.totalLongTaskMs + 'ms',
            'maxFrameGap=' + t.maxFrameGapMs + 'ms',
            'resultChars=' + result.dom.resultChars,
          ].join(' | '),
        );
      } else {
        console.log(result.name.padEnd(30) + ' | FAILED ' + result.error);
      }
    }
  } finally {
    await browser.close();
    await new Promise((resolveClose) => server.close(resolveClose));
  }
  const payload = {
    generatedAt: new Date().toISOString(),
    ...meta,
    viewport: { width: 1280, height: 800 },
    scenarios: scenarios.map((s) => s.name),
    note: 'real keyboard typing into a 280k-node document; input->paint via requestAnimationFrame after each input event; long tasks >50ms via PerformanceObserver',
    results,
  };
  await mkdir(join(here, 'results'), { recursive: true });
  const file = join(here, 'results', label === 'current' ? 'query-input.json' : 'query-input-' + label + '.json');
  await writeFile(file, JSON.stringify(payload, null, 2) + '\n');
  console.log('wrote ' + file);
}

await main();
