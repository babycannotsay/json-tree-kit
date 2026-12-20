/* Browser jank benchmark for the standalone viewer (built dist IIFE).
   Run: node bench/browser.mjs [scenario ...]
   Captures main-thread long tasks (>50ms) and requestAnimationFrame gaps
   around mount, search, table switch/sort and expand-all. */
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

function makeJsonl(n) {
  const levels = ['info', 'warn', 'error'];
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

function makeSynthetic() {
  return Array.from({ length: 100000 }, (_, i) => ({ i, nested: { deep: i } }));
}

const allScenarios = [
  {
    name: 'tiny',
    label: 'tiny baseline (1.4k nodes, ~23KB JSON)',
    path: 'bench.json',
    makeText: () => JSON.stringify(makeRecords(100)),
    searchQuery: 'info',
    sortColumn: 'p:["latencyMs"]',
  },
  {
    name: 'records-20k',
    label: 'records-20k (280k nodes, ~4.4MB JSON)',
    path: 'bench.json',
    makeText: () => JSON.stringify(makeRecords(20000)),
    searchQuery: 'info',
    sortColumn: 'p:["latencyMs"]',
  },
  {
    name: 'synthetic-100k',
    label: 'array-100k synthetic (400k nodes, ~3.6MB JSON)',
    path: 'bench.json',
    makeText: () => JSON.stringify(makeSynthetic()),
    searchQuery: '9',
    sortColumn: 'p:["i"]',
  },
  {
    name: 'jsonl-50k',
    label: 'jsonl-50k (350k nodes, ~7.1MB JSONL)',
    path: 'bench.jsonl',
    makeText: () => makeJsonl(50000),
    searchQuery: 'info',
    sortColumn: 'p:["latencyMs"]',
  },
];

const wanted = process.argv.slice(2);
const scenarios = wanted.length ? allScenarios.filter((s) => wanted.includes(s.name)) : allScenarios;

function pageHtml() {
  return [
    '<!doctype html>',
    '<html lang="en">',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<title>json-tree-kit large document benchmark</title>',
    '<link rel="icon" href="data:,">',
    '<style>html,body{margin:0;background:#fff;color:#111;font-family:system-ui,sans-serif}#viewer{height:760px}</style>',
    '</head>',
    '<body>',
    '<div id="viewer"></div>',
    '<script src="/dist/json-tree-kit.iife.min.js"></script>',
    '<script>',
    '  window.__errors = [];',
    "  window.addEventListener('error', function (event) { window.__errors.push(String(event.message)); });",
    '  window.__bench = { active: false, longtasks: [], frames: [], windowStart: 0 };',
    '  try {',
    '    new PerformanceObserver(function (list) {',
    '      if (!window.__bench.active) return;',
    '      var entries = list.getEntries();',
    '      for (var i = 0; i < entries.length; i++) {',
    '        window.__bench.longtasks.push({ start: entries[i].startTime, duration: entries[i].duration });',
    '      }',
    '    }).observe({ type: "longtask", buffered: false });',
    '  } catch (error) { window.__errors.push("longtask observer: " + error); }',
    '  function tick(time) {',
    '    if (window.__bench.active) window.__bench.frames.push(time);',
    '    requestAnimationFrame(tick);',
    '  }',
    '  requestAnimationFrame(tick);',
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

function summarizeWindow(raw) {
  const frames = raw.frames || [];
  const points = [raw.windowStart, ...frames, raw.windowEnd];
  const gaps = [];
  for (let i = 1; i < points.length; i++) gaps.push(points[i] - points[i - 1]);
  gaps.sort((a, b) => b - a);
  const longtasks = raw.longtasks || [];
  const totalLong = longtasks.reduce((n, item) => n + item.duration, 0);
  const blocking = longtasks.reduce((n, item) => n + Math.max(0, item.duration - 50), 0);
  return {
    windowMs: +(raw.windowEnd - raw.windowStart).toFixed(0),
    longTasks: longtasks.length,
    longestTaskMs: longtasks.length ? +Math.max(...longtasks.map((item) => item.duration)).toFixed(1) : 0,
    totalLongTaskMs: +totalLong.toFixed(0),
    totalBlockingMs: +blocking.toFixed(0),
    maxFrameGapMs: gaps.length ? +gaps[0].toFixed(1) : 0,
    frameCount: frames.length,
    gapsOver50Ms: gaps.filter((gap) => gap > 50).length,
    gapsOver100Ms: gaps.filter((gap) => gap > 100).length,
  };
}

async function startWindow(page, setup) {
  if (setup) await page.evaluate(setup);
  await page.evaluate(() => {
    const b = window.__bench;
    b.longtasks = [];
    b.frames = [];
    b.active = true;
    b.windowStart = performance.now();
    b.lastInputAt = 0;
    b.countShownAt = 0;
    b.tableShownAt = 0;
    b.firstRowAt = 0;
  });
}

async function finishWindow(page, settleMs) {
  await page.waitForTimeout(settleMs);
  return await page.evaluate(() => {
    const b = window.__bench;
    const end = performance.now();
    b.active = false;
    if (b.mo) {
      b.mo.disconnect();
      b.mo = null;
    }
    return {
      windowStart: b.windowStart,
      windowEnd: end,
      longtasks: b.longtasks.slice(),
      frames: b.frames.slice(),
      lastInputAt: b.lastInputAt,
      countShownAt: b.countShownAt,
      tableShownAt: b.tableShownAt,
      firstRowAt: b.firstRowAt,
    };
  });
}

async function measureScenario(browser, baseUrl, scenario) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(String((error && error.message) || error)));
  page.on('console', (message) => {
    if (message.type() === 'error') pageErrors.push('console: ' + message.text());
  });
  const result = { name: scenario.name, label: scenario.label, phases: {}, errors: pageErrors };
  const step = async (name, fn) => {
    try {
      result.phases[name] = await fn();
    } catch (error) {
      result.phases[name] = { error: String((error && error.message) || error).split('\n')[0] };
    }
  };

  try {
    const text = scenario.makeText();
    result.textBytes = Buffer.byteLength(text);
    await page.goto(baseUrl + '/', { waitUntil: 'load' });
    await page.waitForFunction(() => !!window.JsonTreeKit);

    /* ---- mount ---- */
    await step('mount', async () => {
      await startWindow(page, () => {
        const b = window.__bench;
        b.mo = new MutationObserver(() => {
          if (!b.firstRowAt && document.querySelector('[role="treeitem"]')) b.firstRowAt = performance.now();
        });
        b.mo.observe(document.body, { childList: true, subtree: true });
      });
      const mountInfo = await page.evaluate(
        (payload) => {
          const tInit = performance.now();
          const app = window.JsonTreeKit.createJsonTree({ storageKeyPrefix: 'bench:', locale: 'en', theme: 'light' });
          const initMs = performance.now() - tInit;
          window.__app = app;
          const t0 = performance.now();
          window.__handle = app.mount('#viewer', { text: payload.text, path: payload.path });
          return { initMs, syncReturnMs: performance.now() - t0 };
        },
        { text, path: scenario.path },
      );
      await page.waitForFunction(() => window.__bench.firstRowAt > 0, null, { timeout: 30000 });
      const domRowsNow = await page.locator('[role="treeitem"]').count();
      const raw = await finishWindow(page, 700);
      return {
        initMs: +mountInfo.initMs.toFixed(1),
        syncReturnMs: +mountInfo.syncReturnMs.toFixed(1),
        firstRowMs: +(raw.firstRowAt - raw.windowStart).toFixed(0),
        domRows: domRowsNow,
        ...summarizeWindow(raw),
      };
    });
    if (result.phases.mount.error) return result;

    /* ---- search ---- */
    await step('search', async () => {
      await startWindow(page, () => {
        const b = window.__bench;
        b.mo = new MutationObserver(() => {
          const el = document.querySelector('[data-search-result-count]');
          if (el && el.textContent && !b.countShownAt) b.countShownAt = performance.now();
        });
        b.mo.observe(document.body, { childList: true, subtree: true, characterData: true });
        const input = document.querySelector('[data-json-tree-search]');
        input.addEventListener(
          'input',
          () => {
            b.lastInputAt = performance.now();
          },
          true,
        );
        input.focus();
      });
      await page.keyboard.type(scenario.searchQuery, { delay: 45 });
      await page.waitForFunction(() => window.__bench.countShownAt > 0, null, { timeout: 30000 });
      const domRowsNow = await page.locator('[role="treeitem"]').count();
      const raw = await finishWindow(page, 600);
      return {
        query: scenario.searchQuery,
        countText:
          (await page
            .locator('[data-search-result-count]')
            .textContent()
            .catch(() => '')) || '',
        countShownAfterLastKeyMs:
          raw.countShownAt && raw.lastInputAt ? +(raw.countShownAt - raw.lastInputAt).toFixed(0) : null,
        domRows: domRowsNow,
        ...summarizeWindow(raw),
      };
    });

    /* ---- clear search ---- */
    const searchInput = page.locator('[data-json-tree-search]');
    if ((await searchInput.count()) > 0) {
      await searchInput.click();
      await page.keyboard.press('Control+A');
      await page.keyboard.press('Backspace');
      await page
        .waitForFunction(() => !document.querySelector('[data-search-result-count]'), null, { timeout: 10000 })
        .catch(() => {});
      await page.waitForTimeout(400);
    }

    /* ---- table switch + sort ---- */
    const tableButton = page.locator('[data-view="table"]');
    let inTable = false;
    if ((await tableButton.count()) > 0) {
      await step('tableSwitch', async () => {
        await startWindow(page, () => {
          const b = window.__bench;
          b.mo = new MutationObserver(() => {
            if (!b.tableShownAt && document.querySelector('[data-table]')) b.tableShownAt = performance.now();
          });
          b.mo.observe(document.body, { childList: true, subtree: true });
        });
        await tableButton.first().click();
        const tableAppeared = await page
          .waitForSelector('[data-table]', { timeout: 30000 })
          .then(() => true)
          .catch(() => false);
        const raw = await finishWindow(page, 800);
        inTable = tableAppeared;
        const columns = await page
          .locator('th[data-col-id]')
          .evaluateAll((els) => els.map((el) => el.getAttribute('data-col-id')));
        return {
          appeared: tableAppeared,
          tableShownMs: raw.tableShownAt ? +(raw.tableShownAt - raw.windowStart).toFixed(0) : null,
          columns,
          renderedBodyRows: await page.locator('[data-table] [data-row]').count(),
          ...summarizeWindow(raw),
        };
      });

      if (inTable) {
        await step('tableSort', async () => {
          const colIds = await page
            .locator('th[data-col-id]')
            .evaluateAll((els) => els.map((el) => el.getAttribute('data-col-id')));
          const colIndex = colIds.indexOf(scenario.sortColumn);
          if (colIndex < 0) return { column: scenario.sortColumn, error: 'sort column missing: ' + colIds.join(', ') };
          const th = page.locator('th[data-col-id]').nth(colIndex);
          await startWindow(page);
          await th.locator('button').first().click();
          const sorted = await page
            .waitForFunction(
              (col) => {
                const node = Array.from(document.querySelectorAll('th[data-col-id]')).find(
                  (el) => el.getAttribute('data-col-id') === col,
                );
                const sort = node && node.getAttribute('aria-sort');
                return !!sort && sort !== 'none';
              },
              scenario.sortColumn,
              { timeout: 15000 },
            )
            .then(() => true)
            .catch(() => false);
          const raw = await finishWindow(page, 700);
          return {
            column: scenario.sortColumn,
            ariaSort: await th.getAttribute('aria-sort').catch(() => null),
            sorted,
            ...summarizeWindow(raw),
          };
        });

        await page.locator('[data-view="tree"]').first().click();
        await page.waitForSelector('[role="tree"]', { timeout: 15000 }).catch(() => {});
        await page.waitForTimeout(300);
      }
    }

    /* ---- expand all ---- */
    await step('expandAll', async () => {
      await page.getByRole('button', { name: 'Expand', exact: true }).click();
      const expandAllItem = page.getByRole('menuitem', { name: 'Expand all' });
      await expandAllItem.waitFor();
      await startWindow(page);
      await expandAllItem.click();
      const raw = await finishWindow(page, 1500);
      return {
        domRows: await page.locator('[role="treeitem"]').count(),
        ...summarizeWindow(raw),
      };
    });
  } catch (error) {
    result.failure = String((error && error.stack) || error);
  } finally {
    await context.close();
  }
  return result;
}

function formatResult(result) {
  const p = result.phases;
  const err = (name) => (p[name] && p[name].error ? name + ' ERROR ' + p[name].error : '');
  return [
    result.label,
    p.mount && !p.mount.error
      ? 'mount firstRow=' +
        p.mount.firstRowMs +
        'ms (init=' +
        p.mount.initMs +
        'ms sync=' +
        p.mount.syncReturnMs +
        'ms) LT=' +
        p.mount.longTasks +
        ' maxLT=' +
        p.mount.longestTaskMs +
        'ms maxGap=' +
        p.mount.maxFrameGapMs +
        'ms'
      : 'mount ERROR ' + (p.mount ? p.mount.error : ''),
    p.search && !p.search.error
      ? 'search count@' +
        p.search.countShownAfterLastKeyMs +
        'ms LT=' +
        p.search.longTasks +
        ' maxLT=' +
        p.search.longestTaskMs +
        'ms maxGap=' +
        p.search.maxFrameGapMs +
        'ms'
      : err('search'),
    p.tableSwitch && !p.tableSwitch.error
      ? 'tableSwitch ' +
        p.tableSwitch.tableShownMs +
        'ms LT=' +
        p.tableSwitch.longTasks +
        ' maxLT=' +
        p.tableSwitch.longestTaskMs +
        'ms maxGap=' +
        p.tableSwitch.maxFrameGapMs +
        'ms'
      : err('tableSwitch'),
    p.tableSort && !p.tableSort.error
      ? 'sort maxLT=' +
        p.tableSort.longestTaskMs +
        'ms maxGap=' +
        p.tableSort.maxFrameGapMs +
        'ms LT=' +
        p.tableSort.longTasks
      : err('tableSort'),
    p.expandAll && !p.expandAll.error
      ? 'expandAll LT=' +
        p.expandAll.longTasks +
        ' maxLT=' +
        p.expandAll.longestTaskMs +
        'ms maxGap=' +
        p.expandAll.maxFrameGapMs +
        'ms'
      : err('expandAll'),
    result.failure ? 'FAILURE ' + result.failure.split('\n')[0] : '',
  ]
    .filter(Boolean)
    .join(' | ');
}

async function main() {
  const server = await startServer();
  const baseUrl = 'http://127.0.0.1:' + server.address().port;
  const browser = await launchBrowser();
  const results = [];
  const meta = { browser: browser.version(), node: process.version };
  console.log('browser: ' + browser.version() + ' | node ' + process.version);
  try {
    for (const scenario of scenarios) {
      const result = await measureScenario(browser, baseUrl, scenario);
      results.push(result);
      console.log(formatResult(result));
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
    note: 'long tasks are >50ms main-thread tasks reported by PerformanceObserver; frames are requestAnimationFrame timestamps',
    results,
  };
  await mkdir(join(here, 'results'), { recursive: true });
  const file = join(here, 'results', 'browser.json');
  if (wanted.length) {
    let previous = { results: [] };
    try {
      previous = JSON.parse(await readFile(file, 'utf8'));
    } catch (error) {
      /* first run */
    }
    payload.results = previous.results.filter((item) => !wanted.includes(item.name)).concat(results);
  }
  await writeFile(file, JSON.stringify(payload, null, 2) + '\n');
  console.log('wrote ' + file);
}

await main();
