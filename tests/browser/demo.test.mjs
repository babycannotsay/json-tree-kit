import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const STORE_KEY = 'json-tree-kit-demo:session';

async function startServer() {
  const server = http.createServer(async (request, response) => {
    try {
      const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
      if (pathname === '/examples/demo.html') {
        response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
        response.end(await readFile(join(root, 'examples', 'demo.html')));
        return;
      }
      const name = pathname.startsWith('/dist/') ? pathname.slice('/dist/'.length) : '';
      if (/^[A-Za-z0-9._-]+\.js$/.test(name)) {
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
  await new Promise((resolveListen, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolveListen);
  });
  return server;
}

function launchBrowser() {
  const channel =
    process.env.PLAYWRIGHT_CHANNEL ||
    (existsSync('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe') ? 'msedge' : undefined);
  return chromium.launch(channel ? { channel } : {});
}

function pasteEval({ selector, value }) {
  const target = selector ? document.querySelector(selector) : document.body;
  const data = new DataTransfer();
  data.setData('text/plain', value);
  const event = new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: data });
  target.dispatchEvent(event);
  return event.defaultPrevented;
}

async function withDemo(run) {
  const server = await startServer();
  const browser = await launchBrowser();
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: 'zh-CN' });
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(String(error)));
  try {
    await page.goto('http://127.0.0.1:' + server.address().port + '/examples/demo.html', { waitUntil: 'load' });
    await run(page);
    assert.deepEqual(pageErrors, []);
  } finally {
    await browser.close();
    await new Promise((resolveClose) => server.close(resolveClose));
  }
}

test('demo starts empty, turns a global paste into the current document and can undo it', async () => {
  await withDemo(async (page) => {
    assert.equal(await page.locator('#empty').isVisible(), true);
    assert.equal(await page.locator('#viewer').isVisible(), false);
    assert.equal(await page.locator('#undoBtn').isVisible(), false);
    assert.equal(await page.locator('#status').textContent(), '');

    const text = JSON.stringify({ greeting: 'hello from clipboard', list: [1, 2, 3] }, null, 2);
    assert.equal(await page.evaluate(pasteEval, { selector: null, value: text }), true);
    await page.locator('[data-json-tree-root]').waitFor({ state: 'visible' });
    assert.equal(await page.locator('#empty').isVisible(), false);
    assert.match(await page.locator('#status').textContent(), /pasted\.json/);
    assert.ok((await page.locator('#viewer').innerText()).includes('hello from clipboard'));
    assert.equal(await page.locator('#viewer [data-paste-json]').count(), 0);

    await page.locator('#undoBtn').click();
    assert.equal(await page.locator('#empty').isVisible(), true);
    assert.equal(await page.locator('#viewer').isVisible(), false);
    assert.equal(await page.locator('#undoBtn').isVisible(), false);
    assert.equal(await page.evaluate((key) => sessionStorage.getItem(key), STORE_KEY), null);
  });
});

test('demo paste dialog, session restore, samples and editable targets behave as expected', async () => {
  await withDemo(async (page) => {
    await page.locator('#emptyPasteBtn').click();
    assert.equal(await page.locator('#pasteOverlay').isVisible(), true);
    await page.locator('#pasteSubmit').click();
    assert.equal(await page.locator('#pasteError').isVisible(), true);
    const jsonl = '{"id":1,"type":"click"}\n{"id":2,"type":"view"}\n';
    await page.locator('#pasteInput').fill(jsonl);
    await page.locator('#pasteInput').press('Control+Enter');
    await page.locator('[data-json-tree-root]').waitFor({ state: 'visible' });
    assert.equal(await page.locator('#pasteOverlay').isVisible(), false);
    assert.match(await page.locator('#status').textContent(), /pasted\.jsonl/);

    await page.reload({ waitUntil: 'load' });
    await page.locator('[data-json-tree-root]').waitFor({ state: 'visible' });
    assert.equal(await page.locator('#empty').isVisible(), false);
    assert.match(await page.locator('#status').textContent(), /pasted\.jsonl/);

    await page.locator('#undoBtn').click();
    assert.equal(await page.locator('#empty').isVisible(), true);
    await page.reload({ waitUntil: 'load' });
    assert.equal(await page.locator('#empty').isVisible(), true);
    assert.equal(await page.locator('#status').textContent(), '');

    await page.locator('#emptySampleLinks [data-sample="table"]').click();
    await page.locator('[data-json-tree-root]').waitFor({ state: 'visible' });
    assert.match(await page.locator('#status').textContent(), /samples\/table\.json/);
    assert.equal(await page.locator('#sampleSelect').inputValue(), '');

    await page.locator('#sampleSelect').selectOption('object');
    assert.match(await page.locator('#status').textContent(), /samples\/nested\.json/);
    assert.equal(await page.locator('#sampleSelect').inputValue(), '');

    const before = await page.locator('#status').textContent();
    const editable = await page.evaluate(() => {
      const area = document.createElement('textarea');
      area.id = 'probeTextarea';
      document.body.appendChild(area);
      area.focus();
      return document.activeElement === area;
    });
    assert.equal(editable, true);
    const handled = await page.evaluate(pasteEval, {
      selector: '#probeTextarea',
      value: '{"shouldNot":"replace"}',
    });
    assert.equal(handled, false);
    assert.equal(await page.locator('#status').textContent(), before);

    await page.locator('#pasteBtn').click();
    assert.equal(await page.locator('#pasteOverlay').isVisible(), true);
    assert.equal(await page.evaluate(pasteEval, { selector: '#pasteInput', value: '{"also":"ignored"}' }), false);
    await page.locator('#pasteCancel').click();
    assert.equal(await page.locator('#pasteOverlay').isVisible(), false);
    assert.equal(await page.locator('#status').textContent(), before);
  });
});

test('demo pastes non-JSON formats with the built-in detection and reports invalid input', async () => {
  await withDemo(async (page) => {
    const yaml = 'title: demo\nitems:\n  - id: 1\n    ok: true\n';
    assert.equal(await page.evaluate(pasteEval, { selector: null, value: yaml }), true);
    await page.locator('[data-json-tree-root]').waitFor({ state: 'visible' });
    assert.match(await page.locator('#status').textContent(), /pasted\.yaml/);
    assert.ok((await page.locator('#viewer').innerText()).includes('demo'));

    const jsonc = '{\n  // note\n  "name": "jsonc",\n}\n';
    assert.equal(await page.evaluate(pasteEval, { selector: null, value: jsonc }), true);
    assert.match(await page.locator('#status').textContent(), /pasted\.jsonc/);
    assert.ok((await page.locator('#viewer').innerText()).includes('jsonc'));

    await page.locator('#pasteBtn').click();
    assert.equal(await page.locator('#pasteFormatSelect').inputValue(), 'json');
    await page.locator('#pasteInput').fill('name: [unterminated\n');
    assert.equal(await page.locator('#pasteFormatSelect').inputValue(), 'json');
    await page.locator('#pasteSubmit').click();
    assert.equal(await page.locator('#pasteError').isVisible(), true);
    assert.match(await page.locator('#pasteError').textContent(), /无法解析/);
    assert.equal(await page.locator('#pasteOverlay').isVisible(), true);
    assert.match(await page.locator('#status').textContent(), /pasted\.jsonc/);

    await page.locator('#pasteInput').fill('person:\n  name: Ada\n  langs: [js, ts]\n');
    assert.equal(await page.locator('#pasteFormatSelect').inputValue(), 'yaml');
    await page.locator('#pasteInput').press('Control+Enter');
    await page.locator('#pasteOverlay').waitFor({ state: 'hidden' });
    assert.match(await page.locator('#status').textContent(), /pasted\.yaml/);
    assert.ok((await page.locator('#viewer').innerText()).includes('Ada'));

    await page.locator('#pasteBtn').click();
    await page.locator('#pasteInput').fill("{greeting: 'hi', trailing: [1, 2,],}");
    assert.equal(await page.locator('#pasteFormatSelect').inputValue(), 'json5');
    await page.locator('#pasteSubmit').click();
    await page.locator('#pasteOverlay').waitFor({ state: 'hidden' });
    assert.match(await page.locator('#status').textContent(), /pasted\.json5/);
    assert.ok((await page.locator('#viewer').innerText()).includes('hi'));

    await page.locator('#pasteBtn').click();
    await page.locator('#pasteInput').fill('plain scalar');
    assert.equal(await page.locator('#pasteFormatSelect').inputValue(), 'json');
    await page.locator('#pasteFormatSelect').selectOption('yaml');
    await page.locator('#pasteSubmit').click();
    await page.locator('#pasteOverlay').waitFor({ state: 'hidden' });
    assert.match(await page.locator('#status').textContent(), /pasted\.yaml/);
    assert.ok((await page.locator('#viewer').innerText()).includes('plain scalar'));

    assert.equal(await page.evaluate(pasteEval, { selector: null, value: 'a,b\n1,2\n' }), true);
    assert.equal(await page.locator('#pasteOverlay').isVisible(), true);
    assert.equal(await page.locator('#pasteInput').inputValue(), 'a,b\n1,2\n');
    assert.equal(await page.locator('#pasteError').isVisible(), true);
    await page.locator('#pasteCancel').click();
    assert.equal(await page.locator('#pasteOverlay').isVisible(), false);
    assert.match(await page.locator('#status').textContent(), /pasted\.yaml/);
  });
});
