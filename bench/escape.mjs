/* JSON escape panel benchmark on the built dist IIFE.
   Run: node bench/escape.mjs
   Measures paste-to-first-frame, main-thread long tasks and one-keystroke
   latency in the JSON escape panel for 100KB / 1MB / 5MB inputs. */
import http from 'node:http';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const KB = 1024;

const pageHtml = [
  '<!doctype html><html><head><meta charset="utf-8"><link rel="icon" href="data:,">',
  '<style>html,body{margin:0;font-family:system-ui,sans-serif}#viewer{height:760px}</style></head><body>',
  '<div id="viewer"></div><script src="/dist/json-tree-kit.iife.min.js"></script></body></html>',
].join('\n');

const server = http.createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    if (pathname === '/') {
      response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      response.end(pageHtml);
      return;
    }
    if (pathname.startsWith('/dist/') && /^[A-Za-z0-9._-]+\.js$/.test(pathname.slice('/dist/'.length))) {
      response.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8' });
      response.end(await readFile(join(root, 'dist', pathname.slice('/dist/'.length))));
      return;
    }
    response.writeHead(404);
    response.end('not found');
  } catch (error) {
    response.writeHead(500);
    response.end(String(error && error.message));
  }
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const base = 'http://127.0.0.1:' + server.address().port;

const channel =
  process.env.PLAYWRIGHT_CHANNEL ||
  (existsSync('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe') ? 'msedge' : undefined);
const browser = await chromium.launch(channel ? { channel } : {});
const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page = await context.newPage();
page.on('pageerror', (error) => console.log('PAGEERROR', error.message));

const payload = (n) => ('line "quoted" \\path\\\\tab\t\n' + 'x'.repeat(40)).repeat(Math.ceil(n / 60)).slice(0, n);
const jsonDoc = (n) =>
  '{"items":[' +
  Array.from({ length: Math.ceil(n / 70) }, (_, i) => `{"id":${i},"name":"user-${i}","ok":true}`).join(',') +
  ']}';

async function mountPanel() {
  await page.goto(base + '/', { waitUntil: 'load' });
  await page.waitForFunction(() => !!window.JsonTreeKit);
  await page.evaluate(() => {
    const app = window.JsonTreeKit.createJsonTree({ storageKeyPrefix: 'esc:', locale: 'en', theme: 'light' });
    window.__app = app;
    app.mount('#viewer', { text: JSON.stringify({ message: 'hello', list: [1, 2, 3] }), path: 'bench.json' });
  });
  await page.waitForSelector('[role="treeitem"]');
  await page.click('[data-toolbar-more]');
  await page.click('[data-escape-toggle]');
  await page.waitForSelector('[data-escape-panel]');
}

function observeLongTasks() {
  return page.evaluate(() => {
    window.__lt = [];
    window.__obs && window.__obs.disconnect();
    window.__obs = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) window.__lt.push(entry.duration);
    });
    window.__obs.observe({ type: 'longtask', buffered: false });
  });
}

function collectLongTasks(wait) {
  return page.evaluate(
    (ms) =>
      new Promise((done) => {
        setTimeout(() => {
          window.__obs.disconnect();
          done(window.__lt);
        }, ms);
      }),
    wait,
  );
}

async function convert(label, { direction = 'escape', quotes = true, text, wait = 800 }) {
  if (direction === 'unescape') await page.click('[data-escape-mode="unescape"]');
  if (!quotes) await page.click('[data-escape-quotes]');
  await observeLongTasks();
  const { t0, syncMs } = await page.evaluate((value) => {
    const textarea = document.querySelector('[data-escape-input]');
    const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
    const start = performance.now();
    setter.call(textarea, value);
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
    return { syncMs: performance.now() - start, t0: start };
  }, text);
  let expectedShown = null;
  if (direction === 'escape') {
    expectedShown = await page.evaluate(
      ({ value, withQuotes }) => {
        const expected = withQuotes ? JSON.stringify(value) : JSON.stringify(value).slice(1, -1);
        return Math.min(expected.length, 100000);
      },
      { value: text, withQuotes: quotes },
    );
  }
  const renderedMs = await page.evaluate(
    ({ start, shown }) =>
      new Promise((done) => {
        if (shown == null) {
          requestAnimationFrame(() => requestAnimationFrame(() => done(performance.now() - start)));
          return;
        }
        const check = (now) => {
          const output = document.querySelector('[data-escape-output]');
          if (output && output.textContent.length === shown) done(performance.now() - start);
          else if (performance.now() - start > 10000) done(-1);
          else requestAnimationFrame(check);
        };
        check();
      }),
    { start: t0, shown: expectedShown },
  );
  const longTasks = await collectLongTasks(wait);
  const facts = await page.evaluate(() => {
    const note = document.querySelector('[data-escape-preview-note]');
    return {
      outputLength: document.querySelector('[data-escape-output]').textContent.length,
      previewNote: note ? note.textContent : '',
      openInTree: Boolean(document.querySelector('[data-escape-open-tree]')),
      toggle: Boolean(document.querySelector('[data-escape-preview-toggle]')),
    };
  });
  const totalLong = longTasks.reduce((sum, duration) => sum + duration, 0);
  console.log(
    label,
    '| sync',
    syncMs.toFixed(1) + 'ms',
    '| first frame',
    renderedMs.toFixed(0) + 'ms',
    '| longtasks',
    longTasks.length,
    'total',
    totalLong.toFixed(0) + 'ms',
    'max',
    Math.max(0, ...longTasks).toFixed(0) + 'ms',
    '| DOM',
    facts.outputLength,
    '| toggle',
    facts.toggle,
    '| openInTree',
    facts.openInTree,
    facts.previewNote ? '| note ' + JSON.stringify(facts.previewNote) : '',
  );
  await page.click('[data-escape-close]');
  await page.click('[data-toolbar-more]');
  await page.click('[data-escape-toggle]');
  await page.waitForSelector('[data-escape-panel]');
  if (direction === 'unescape') await page.click('[data-escape-mode="escape"]');
  if (!quotes) await page.click('[data-escape-quotes]');
}

async function typeOneChar(label) {
  await observeLongTasks();
  await page.evaluate(() => {
    const textarea = document.querySelector('[data-escape-input]');
    window.__typing = { before: textarea.value.length, keydown: 0 };
    textarea.focus();
    textarea.setSelectionRange(textarea.value.length, textarea.value.length);
    textarea.addEventListener('keydown', () => (window.__typing.keydown = performance.now()), { once: true });
  });
  await page.keyboard.type('a');
  const result = await page.evaluate(
    () =>
      new Promise((done) => {
        const typing = window.__typing;
        const start = typing.keydown || performance.now();
        const check = () => {
          const textarea = document.querySelector('[data-escape-input]');
          if (textarea.value.length !== typing.before) {
            requestAnimationFrame(() => requestAnimationFrame(() => done(performance.now() - start)));
          } else if (performance.now() - start > 10000) done(-1);
          else requestAnimationFrame(check);
        };
        requestAnimationFrame(check);
      }),
  );
  const longTasks = await collectLongTasks(300);
  console.log(
    label,
    '| keydown to painted frame',
    result.toFixed(0) + 'ms',
    '| longtasks',
    longTasks.map((n) => n.toFixed(0)).join(',') || 'none',
  );
}

await mountPanel();
await convert('escape 100KB', { text: payload(100 * KB) });
await convert('escape 1MB', { text: payload(1024 * KB) });
await typeOneChar('type 1 char after escape 1MB');
await convert('escape 5MB', { text: payload(5 * 1024 * KB) });
await typeOneChar('type 1 char after escape 5MB');

await mountPanel();
const smallDoc = jsonDoc(1024 * KB);
const smallLiteral = JSON.stringify(smallDoc);
await convert('unescape literal -> JSON object ' + (smallDoc.length / KB).toFixed(0) + 'KB', {
  direction: 'unescape',
  text: smallLiteral,
});
const bigDoc = jsonDoc(5 * 1024 * KB);
await convert('unescape literal -> JSON object ' + (bigDoc.length / KB).toFixed(0) + 'KB', {
  direction: 'unescape',
  text: JSON.stringify(bigDoc),
  wait: 1200,
});
await convert('unescape literal -> plain string ' + (smallDoc.length / KB).toFixed(0) + 'KB', {
  direction: 'unescape',
  text: JSON.stringify(smallDoc.replace(/[{}"[\]]/g, 'x')),
});

await browser.close();
server.close();
