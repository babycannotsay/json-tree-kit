/* Diagnostic: CPU profile + timeline breakdown of the mount phase in Edge.
   Run: node bench/profile-mount.mjs [records-20k|synthetic-100k] */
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

const name = process.argv[2] || 'records-20k';
const text = name === 'synthetic-100k' ? JSON.stringify(makeSynthetic()) : JSON.stringify(makeRecords(20000));

function pageHtml() {
  return [
    '<!doctype html><html><head><meta charset="utf-8"><link rel="icon" href="data:,"><title>profile mount</title>',
    '<style>html,body{margin:0;background:#fff;color:#111;font-family:system-ui,sans-serif}#viewer{height:760px}</style>',
    '</head><body><div id="viewer"></div>',
    '<script src="/dist/json-tree-kit.iife.js"></script>',
    '<script>',
    '  window.__firstRowAt = 0;',
    '  window.__benchErrors = [];',
    "  window.addEventListener('error', function (event) { window.__benchErrors.push(String(event.message)); });",
    '  new MutationObserver(function () {',
    '    if (!window.__firstRowAt && document.querySelector(\'[role="treeitem"]\')) {',
    '      window.__firstRowAt = performance.now();',
    "      performance.mark('bench:first-row');",
    '    }',
    '  }).observe(document.body, { childList: true, subtree: true });',
    '</script></body></html>',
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
        const fileName = pathname.slice('/dist/'.length);
        response.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8' });
        response.end(await readFile(join(root, 'dist', fileName)));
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

async function readTrace(client, handle) {
  const chunks = [];
  for (;;) {
    const result = await client.send('IO.read', { handle, size: 4 * 1024 * 1024 });
    chunks.push(result.data);
    if (result.eof) break;
  }
  await client.send('IO.close', { handle }).catch(() => {});
  return JSON.parse(chunks.join(''));
}

async function main() {
  const server = await startServer();
  const baseUrl = 'http://127.0.0.1:' + server.address().port;
  const channel = existsSync('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe') ? 'msedge' : undefined;
  const browser = await chromium.launch(channel ? { channel } : {});
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  const client = await context.newCDPSession(page);
  try {
    await page.goto(baseUrl + '/', { waitUntil: 'load' });
    await page.waitForFunction(() => !!window.JsonTreeKit);
    await client.send('Profiler.enable');
    await client.send('Profiler.setSamplingInterval', { interval: 200 });
    await client.send('Tracing.start', {
      categories: 'devtools.timeline,blink.user_timing,v8.execute,disabled-by-default-devtools.timeline',
      transferMode: 'ReturnAsStream',
    });
    await client.send('Profiler.start');
    const mountInfo = await page.evaluate((source) => {
      const app = window.JsonTreeKit.createJsonTree({ storageKeyPrefix: 'prof:', locale: 'en', theme: 'light' });
      window.__app = app;
      const t0 = performance.now();
      performance.mark('bench:mount-start');
      window.__handle = app.mount('#viewer', { text: source, path: 'bench.json' });
      return { syncReturnMs: performance.now() - t0 };
    }, text);
    await page.waitForFunction(() => window.__firstRowAt > 0, null, { timeout: 30000 });
    await page.waitForTimeout(1200);
    await page.evaluate(() => performance.mark('bench:settled'));
    const profile = await client.send('Profiler.stop');
    let traceHandle = null;
    const traceDone = new Promise((resolveTrace) => {
      client.once('Tracing.tracingComplete', (event) => {
        traceHandle = event.stream;
        resolveTrace();
      });
    });
    await client.send('Tracing.end');
    await traceDone;
    const trace = await readTrace(client, traceHandle);

    /* ---- CPU profile self-time aggregation ---- */
    const nodesById = new Map(profile.profile.nodes.map((node) => [node.id, node]));
    const selfTime = new Map();
    for (let i = 0; i < profile.profile.samples.length; i++) {
      const id = profile.profile.samples[i];
      const delta = profile.profile.timeDeltas[i] || 0;
      selfTime.set(id, (selfTime.get(id) || 0) + delta);
    }
    const byFunction = new Map();
    for (const [id, micros] of selfTime) {
      const node = nodesById.get(id);
      const frame = node.callFrame;
      const key =
        (frame.functionName || '(anonymous)') +
        ' @ ' +
        (frame.url ? frame.url.split('/').pop() + ':' + (frame.lineNumber + 1) : '(native)');
      byFunction.set(key, (byFunction.get(key) || 0) + micros);
    }
    const topFunctions = [...byFunction.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 30)
      .map(([fn, micros]) => ({ fn, ms: +(micros / 1000).toFixed(1) }));

    /* ---- trace breakdown on renderer main thread between marks ---- */
    const events = trace.traceEvents || trace;
    const mainThreads = new Set();
    const threadNames = new Map();
    for (const event of events) {
      if (event.name === 'thread_name' && event.args && event.args.name === 'CrRendererMain') {
        mainThreads.add(event.pid + ':' + event.tid);
      }
    }
    const markTime = (markName) => {
      const found = events.find((event) => event.name === markName);
      return found ? found.ts : null;
    };
    const startTs = markTime('bench:mount-start');
    const firstRowTs = markTime('bench:first-row');
    const endTs = startTs != null ? markTime('bench:settled') : null;
    const flatEvents = [];
    for (const event of events) {
      if (event.ph !== 'X' || event.dur == null) continue;
      const key = event.pid + ':' + event.tid;
      if (!mainThreads.has(key)) continue;
      flatEvents.push(event);
    }
    flatEvents.sort((a, b) => a.ts - b.ts || b.dur - a.dur);
    // Build a containment forest on the renderer main thread; exclusive time is
    // a node's duration minus the durations of its direct children.
    const nodes = [];
    const st = [];
    for (const event of flatEvents) {
      while (st.length && event.ts >= st[st.length - 1].ts + st[st.length - 1].dur) st.pop();
      while (st.length && event.ts + event.dur > st[st.length - 1].ts + st[st.length - 1].dur) st.pop();
      const node = { ts: event.ts, dur: event.dur, name: event.name, cat: event.cat, children: [], node: event };
      if (st.length) st[st.length - 1].children.push(node);
      st.push(node);
      nodes.push(node);
    }
    const pure = (node) => node.dur - node.children.reduce((sum, child) => sum + child.dur, 0);
    const aggregate = (from, to) => {
      const map = new Map();
      const visit = (node) => {
        const overlap = Math.min(node.ts + node.dur, to) - Math.max(node.ts, from);
        if (overlap <= 0) return;
        if (node.ts >= from && node.ts + node.dur <= to) {
          const ms = pure(node) / 1000;
          if (ms > 0) {
            const key = node.name + ' [' + String(node.cat || '').split(',')[0] + ']';
            map.set(key, (map.get(key) || 0) + ms);
          }
        }
        for (const child of node.children) visit(child);
      };
      // top-level nodes across threads are separate stacks; nodes array contains roots too
      for (const node of nodes) {
        if (!node.parent) visit(node);
      }
      return map;
    };
    // Attach parent links for root detection.
    for (const node of nodes) {
      for (const child of node.children) child.parent = node;
    }
    const windowAgg = startTs != null && endTs != null ? aggregate(startTs, endTs) : new Map();
    const topTrace = [...windowAgg.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 25)
      .map(([event, ms]) => ({ event, ms: +ms.toFixed(1) }));

    const result = {
      generatedAt: new Date().toISOString(),
      scenario: name,
      bytes: Buffer.byteLength(text),
      browser: browser.version(),
      mountInfo,
      firstRowAt: await page.evaluate(() => window.__firstRowAt),
      marks: { startTs, firstRowTs, endTs },
      topFunctions,
      topTrace,
      errors: await page.evaluate(() => window.__benchErrors),
    };
    await mkdir(join(here, 'results'), { recursive: true });
    const file = join(here, 'results', 'profile-' + name + '.json');
    await writeFile(file, JSON.stringify(result, null, 2) + '\n');
    console.log('=== top JS self time (ms) ===');
    for (const row of topFunctions.slice(0, 15)) console.log(row.ms.toString().padStart(8) + '  ' + row.fn);
    console.log('=== top main-thread trace exclusive time (ms) ===');
    for (const row of topTrace.slice(0, 18)) console.log(row.ms.toString().padStart(8) + '  ' + row.event);
    console.log('wrote ' + file);
  } finally {
    await context.close();
    await browser.close();
    await new Promise((resolveClose) => server.close(resolveClose));
  }
}

await main();
