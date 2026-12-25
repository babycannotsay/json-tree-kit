import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = resolve(fileURLToPath(new URL('../..', import.meta.url)));

const SAMPLE = {
  service: {
    details: { name: 'api', port: 8080 },
    enabled: true,
  },
  users: [
    { id: 1, name: 'Ada', roles: ['admin', 'editor'] },
    { id: 2, name: 'Linus', roles: ['reader'] },
  ],
  'weird key': { nested: [1, 2, 3] },
};

function pageHtml() {
  const text = JSON.stringify(SAMPLE);
  return [
    '<!doctype html>',
    '<html lang="en">',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<title>json-tree-kit browser smoke</title>',
    '<style>html,body{margin:0;background:#fff;color:#111;font-family:system-ui,sans-serif}main{padding:16px;max-width:1100px;margin:0 auto}#viewer{height:640px}</style>',
    '</head>',
    '<body>',
    '<main><h1>json-tree-kit browser smoke</h1><div id="viewer"></div></main>',
    '<script src="/dist/json-tree-kit.iife.min.js"></script>',
    '<script>',
    '  window.__errors = [];',
    "  window.addEventListener('error', function (event) { window.__errors.push(String(event.message)); });",
    "  var app = window.JsonTreeKit.createJsonTree({ storageKeyPrefix: 'e2e:', locale: 'en', theme: 'light' });",
    '  window.__handle = app.mount("#viewer", { text: ' + JSON.stringify(text) + ', path: "demo.json" });',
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
      if (pathname === '/axe.min.js') {
        response.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8' });
        response.end(await readFile(join(root, 'node_modules', 'axe-core', 'axe.min.js')));
        return;
      }
      if (pathname.startsWith('/dist/')) {
        const name = pathname.slice('/dist/'.length);
        if (!/^[A-Za-z0-9._-]+\.js$/.test(name)) {
          response.writeHead(404);
          response.end('not found');
          return;
        }
        const types = { '.js': 'text/javascript; charset=utf-8' };
        response.writeHead(200, { 'content-type': types[extname(name)] || 'application/octet-stream' });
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

const detailsRowSelector = '[role="treeitem"]:has(.json-tree-kit-key)';

async function detailsRow(page) {
  const rows = page
    .locator(detailsRowSelector)
    .filter({ has: page.locator('.json-tree-kit-key', { hasText: '"details"' }) });
  await rows.first().waitFor();
  return rows.first();
}

test('table view without overflowing content shows no horizontal scrollbar', async () => {
  const server = await startServer();
  const port = server.address().port;
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  try {
    await page.goto('http://127.0.0.1:' + port + '/', { waitUntil: 'load' });
    await page.locator('[data-json-tree-root]').waitFor({ state: 'visible' });
    await page.evaluate(() => {
      const rows = [
        { id: 1, name: 'Alice', roles: ['admin', 'dev'], active: true },
        { id: 2, name: 'Bob', roles: ['viewer'], active: false },
      ];
      window.__handle.update({ text: JSON.stringify(rows), path: 'rows.json' });
    });
    await page.locator('[data-view="table"]').click();
    await page.locator('[data-table]').waitFor({ state: 'visible' });
    const metrics = await page.evaluate(() => {
      const wrap = document.querySelector('.json-tree-kit-table-wrap');
      const handles = Array.from(wrap.querySelectorAll('[data-col-resize]'));
      const last = handles[handles.length - 1];
      return {
        clientWidth: wrap.clientWidth,
        scrollWidth: wrap.scrollWidth,
        lastHandleRight: last.getBoundingClientRect().right,
        wrapRight: wrap.getBoundingClientRect().right,
      };
    });
    assert.equal(metrics.scrollWidth, metrics.clientWidth, 'fitted table must not report horizontal overflow');
    assert.ok(
      metrics.lastHandleRight <= metrics.wrapRight + 0.5,
      'the last column resize handle must stay inside the table box',
    );
  } finally {
    await browser.close();
    await new Promise((resolveClose) => server.close(resolveClose));
  }
});

test('standalone viewer renders, navigates by keyboard, persists expansion and passes axe', async () => {
  const server = await startServer();
  const port = server.address().port;
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(String(error && error.message)));
  try {
    await page.goto('http://127.0.0.1:' + port + '/', { waitUntil: 'load' });
    await page.locator('[data-json-tree-root]').waitFor({ state: 'visible' });
    await page.getByRole('tree').waitFor();
    assert.ok((await page.getByRole('treeitem').count()) > 0, 'tree rows should render in Chromium');

    let row = await detailsRow(page);
    if ((await row.getAttribute('aria-expanded')) !== 'true') {
      await row.click();
    }
    await page.locator('[role="treeitem"]').filter({ hasText: '"api"' }).first().waitFor();
    assert.ok((await page.locator('.json-tree-kit-key', { hasText: '"port"' }).count()) > 0);
    await page.waitForFunction(() => {
      const raw = localStorage.getItem('e2e:demo.json');
      if (!raw) return false;
      try {
        const parsed = JSON.parse(raw);
        return parsed && parsed.version === 2 && Array.isArray(parsed.expanded) && parsed.expanded.length > 0;
      } catch (error) {
        return false;
      }
    });

    await page.reload({ waitUntil: 'load' });
    await page.getByRole('tree').waitFor();
    row = await detailsRow(page);
    assert.equal(await row.getAttribute('aria-expanded'), 'true', 'expansion state survives a reload');

    await row.focus();
    await page.keyboard.press('ArrowLeft');
    await page.waitForFunction(() => {
      const keys = Array.from(document.querySelectorAll('.json-tree-kit-key'));
      const key = keys.find((node) => node.textContent === '"details"');
      const item = key && key.closest('[role="treeitem"]');
      return !!item && item.getAttribute('aria-expanded') === 'false';
    });
    await page.keyboard.press('ArrowRight');
    await page.waitForFunction(() => {
      const keys = Array.from(document.querySelectorAll('.json-tree-kit-key'));
      const key = keys.find((node) => node.textContent === '"details"');
      const item = key && key.closest('[role="treeitem"]');
      return !!item && item.getAttribute('aria-expanded') === 'true';
    });

    await page.addScriptTag({ url: 'http://127.0.0.1:' + port + '/axe.min.js' });
    const scanAxe = () =>
      page.evaluate(async () => {
        const results = await window.axe.run(document, { resultTypes: ['violations'] });
        return results.violations.map((item) => ({
          id: item.id,
          impact: item.impact,
          help: item.help,
          nodes: item.nodes.slice(0, 3).map((node) => node.target.join(' ')),
        }));
      });
    assert.deepEqual(await scanAxe(), [], 'light theme must have no axe violations');
    await page.evaluate(() => window.app.setTheme('dark'));
    await page.locator('[data-json-tree-root][data-theme="dark"]').waitFor();
    assert.deepEqual(await scanAxe(), [], 'dark theme must have no axe violations');
    assert.deepEqual(pageErrors, [], 'page must not raise runtime errors');
  } finally {
    await browser.close();
    await new Promise((resolveClose) => server.close(resolveClose));
  }
});

test('key info scrolls inside the result dock and leaves the JSON tree visible', async () => {
  const server = await startServer();
  const port = server.address().port;
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(String(error && error.message)));
  try {
    await page.goto('http://127.0.0.1:' + port + '/', { waitUntil: 'load' });
    await page.getByRole('tree').waitFor();
    const readLayout = () =>
      page.evaluate(() => {
        const rect = (element) => {
          if (!element) return null;
          const box = element.getBoundingClientRect();
          return { top: box.top, bottom: box.bottom, height: box.height };
        };
        const dock = document.querySelector('[data-result-dock]');
        const body = dock && dock.querySelector('[data-result-pane="key-summary"] [data-result-body]');
        return {
          root: rect(document.querySelector('[data-json-tree-root]')),
          tree: rect(document.querySelector('.json-tree-kit-scroll')),
          dock: rect(dock),
          panel: rect(dock && dock.querySelector('[data-result-panel="key-summary"]')),
          body: body
            ? {
                ...rect(body),
                clientHeight: body.clientHeight,
                scrollHeight: body.scrollHeight,
                scrollTop: body.scrollTop,
                overflowY: getComputedStyle(body).overflowY,
              }
            : null,
          collapsed: dock && dock.getAttribute('data-collapsed'),
          mounted: document.querySelectorAll('[data-key-summary]').length,
        };
      });

    const before = await readLayout();
    assert.equal(before.mounted, 0, 'key info should stay unmounted until requested');
    assert.ok(before.tree.height > 200, 'the tree should use the space before the dock is opened');
    assert.equal(before.collapsed, 'false');

    await page.locator('[data-toolbar-more]').click();
    const watchlistToggle = page.locator('[data-key-summary-toggle]');
    assert.equal(await watchlistToggle.getAttribute('aria-label'), 'Field watchlist');
    await watchlistToggle.click();
    await page.locator('[data-result-panel="key-summary"]').waitFor({ state: 'visible' });
    await page.locator('[data-result-pane="key-summary"] [data-ks-guide]').waitFor();
    let layout = await readLayout();
    assert.equal(layout.collapsed, 'false');
    assert.equal(layout.mounted, 1);
    assert.ok(layout.panel, 'key info should render as a ResultPanel');
    assert.ok(layout.panel.top >= layout.dock.top, 'key info must stay inside the dock');
    assert.ok(layout.panel.bottom <= layout.dock.bottom + 1, 'key info must not extend past the dock');
    assert.ok(layout.tree.height >= 160, 'opening key info must leave the JSON tree visibly usable');
    assert.ok(layout.tree.bottom <= layout.dock.top + 1, 'the dock must stack below the tree rather than cover it');
    assert.ok(layout.dock.bottom <= layout.root.bottom + 1, 'the dock must stay inside the viewer');

    page.once('dialog', (dialog) => dialog.accept('Orders'));
    await page.locator('[data-ks-new-template]').click();
    await page.locator('[data-result-pane="key-summary"] [data-ks-editor]').waitFor({ state: 'visible' });
    assert.equal(await page.locator('[data-result-pane="key-summary"] [data-ks-template-name]').inputValue(), 'Orders');
    const addItem = page.locator('[data-result-pane="key-summary"] [data-ks-add]');
    for (let index = 0; index < 20; index += 1) await addItem.click();
    await page.waitForFunction(
      () => document.querySelectorAll('[data-result-pane="key-summary"] [data-ks-item]').length >= 20,
    );
    layout = await readLayout();
    assert.ok(layout.tree.height >= 160, 'a long rule editor must not push the tree out of view');
    assert.ok(layout.tree.bottom <= layout.dock.top + 1);
    const editorScroll = await page.evaluate(() => {
      const body = document.querySelector('[data-result-pane="key-summary"] [data-result-body]');
      const list = body.querySelector('[data-ks-edit-list]');
      const detail = body.querySelector('[data-ks-detail]');
      return {
        clientHeight: list.clientHeight,
        scrollHeight: list.scrollHeight,
        overflowY: getComputedStyle(list).overflowY,
        listBottom: list.getBoundingClientRect().bottom,
        detailOverflowY: getComputedStyle(detail).overflowY,
        bodyBottom: body.getBoundingClientRect().bottom,
        bodyOverflowY: getComputedStyle(body).overflowY,
      };
    });
    assert.ok(editorScroll.scrollHeight > editorScroll.clientHeight, 'a long label list should scroll inside the dock');
    assert.ok(
      ['auto', 'scroll'].includes(editorScroll.overflowY),
      'the label column should be the vertical scroll container',
    );
    assert.ok(
      ['auto', 'scroll'].includes(editorScroll.detailOverflowY),
      'the detail pane may scroll when space is short',
    );
    assert.ok(editorScroll.listBottom <= editorScroll.bodyBottom + 1, 'the label column should stay inside the dock');
    assert.equal(
      editorScroll.bodyOverflowY,
      'hidden',
      'the dock body itself should not add a second vertical scrollbar',
    );
    await page.evaluate(() => {
      const list = document.querySelector('[data-result-pane="key-summary"] [data-result-body] [data-ks-edit-list]');
      list.scrollTop = list.scrollHeight;
    });
    const editorBottom = await page.evaluate(() => {
      const body = document.querySelector('[data-result-pane="key-summary"] [data-result-body]');
      const list = body.querySelector('[data-ks-edit-list]');
      return {
        editor: list.getBoundingClientRect().bottom,
        body: body.getBoundingClientRect().bottom,
      };
    });
    assert.ok(
      editorBottom.editor <= editorBottom.body + 1,
      'scrolling the editor should reveal its bottom without growing the dock',
    );

    const resizer = await page.locator('[data-result-resizer]').boundingBox();
    assert.ok(resizer, 'the dock resizer should be available');
    await page.mouse.move(resizer.x + resizer.width / 2, resizer.y + resizer.height / 2);
    await page.mouse.down();
    await page.mouse.move(resizer.x + resizer.width / 2, 0, { steps: 5 });
    await page.mouse.up();
    layout = await readLayout();
    assert.ok(layout.tree.height >= 100, 'even the tallest dock must keep a readable part of the tree');
    assert.ok(layout.tree.bottom <= layout.dock.top + 1);
    assert.ok(layout.dock.bottom <= layout.root.bottom + 1);
    assert.ok(layout.dock.height < layout.root.height - 100, 'resizing should account for toolbar chrome and the tree');

    await page
      .locator('[data-result-pane="key-summary"]')
      .getByRole('button', { name: 'Collapse field watchlist' })
      .click();
    await page.waitForFunction(
      () => document.querySelector('[data-result-dock]').getAttribute('data-collapsed') === 'true',
    );
    layout = await readLayout();
    assert.equal(layout.collapsed, 'true');
    assert.ok(layout.tree.height > before.tree.height, 'collapsing key info should return space to the tree');
    assert.ok(layout.tree.bottom <= layout.dock.top + 1);
    assert.equal(pageErrors.length, 0, 'opening, editing and resizing key info must not raise runtime errors');
  } finally {
    await browser.close();
    await new Promise((resolveClose) => server.close(resolveClose));
  }
});
