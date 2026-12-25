#!/usr/bin/env node
/* Regenerate README / landing screenshots from the real demo page.
 * Usage: pnpm run screenshots
 * Uses a local Chromium if installed, otherwise Edge on Windows (like the browser tests).
 */
import { createServer } from 'node:http';
import { mkdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, '.github', 'assets');
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
};

const ORDERS = [
  ['ORD-1042', 'Ada Lovelace', 'UK', 3, 129.5, true, '2026-12-18T09:12:00Z'],
  ['ORD-1043', 'Alan Turing', 'UK', 1, 42, true, '2026-12-18T09:40:00Z'],
  ['ORD-1044', 'Grace Hopper', 'US', 5, 310.75, false, '2026-12-18T10:05:00Z'],
  ['ORD-1045', 'Linus Torvalds', 'FI', 2, 88, true, '2026-12-18T10:22:00Z'],
  ['ORD-1046', 'Margaret Hamilton', 'US', 4, 256.2, false, '2026-12-18T10:48:00Z'],
  ['ORD-1047', 'Linus Torvalds', 'FI', 1, 19.9, true, '2026-12-18T11:03:00Z'],
  ['ORD-1048', 'Katherine Johnson', 'US', 3, 148, true, '2026-12-18T11:26:00Z'],
  ['ORD-1049', 'Donald Knuth', 'US', 2, 72.4, true, '2026-12-18T11:51:00Z'],
].map(([id, customer, country, items, total, paid, createdAt]) => ({
  id,
  customer,
  country,
  items,
  total,
  paid,
  createdAt,
}));

const server = createServer(async (req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const file = join(root, pathname);
  if (!file.startsWith(root + '\\') && !file.startsWith(root + '/')) {
    res.writeHead(403);
    return res.end('forbidden');
  }
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end('not found');
  }
});
await new Promise((resolveListen, reject) => {
  server.once('error', reject);
  server.listen(0, '127.0.0.1', resolveListen);
});
const base = 'http://127.0.0.1:' + server.address().port;
const channel =
  process.env.PLAYWRIGHT_CHANNEL ||
  (existsSync('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe') ? 'msedge' : undefined);
const browser = await chromium.launch(channel ? { channel } : {});
try {
  await mkdir(outDir, { recursive: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 920 },
    deviceScaleFactor: 1,
    locale: 'zh-CN',
  });
  const page = await context.newPage();
  const shot = (name) => page.screenshot({ path: join(outDir, name), animations: 'disabled', caret: 'hide' });
  const openDemo = async () => {
    await page.goto(base + '/examples/demo.html', { waitUntil: 'load' });
    await page.locator('#sampleSelect option[value="object"]').waitFor({ state: 'attached' });
  };
  const loadOrders = async () => {
    await page.locator('#fileInput').setInputFiles({
      name: 'orders.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(ORDERS, null, 2)),
    });
    await page.waitForFunction(() => document.querySelector('#status').textContent.includes('orders.json'));
    await page.waitForTimeout(400);
  };

  // 1. Hero: tree view on the built-in nested sample.
  await openDemo();
  await page.selectOption('#sampleSelect', 'object');
  await page.waitForFunction(() => document.querySelector('#status').textContent.includes('nested.json'));
  await page.waitForTimeout(400);
  await shot('readme-tree.png');

  // 2. Table view on a root array of objects.
  await loadOrders();
  await page.getByRole('button', { name: '表格', exact: true }).first().click();
  await page.waitForTimeout(400);
  // The table view has no lower result dock; trim the empty area below the rows.
  await page.setViewportSize({ width: 1440, height: 640 });
  await shot('readme-table.png');
  await page.setViewportSize({ width: 1440, height: 920 });

  // 3. JSONPath filter with the shared result dock.
  await page.getByRole('button', { name: '返回树形' }).click();
  await page.getByRole('button', { name: 'JSONPath', exact: true }).click();
  await page.locator('input[aria-label="JSONPath 查询"]').fill('$[?(@.total > 50)]');
  await page.waitForFunction(() => /[1-9]\d* 个匹配/.test(document.body.textContent));
  await page.waitForTimeout(300);
  await shot('readme-jsonpath.png');

  // 4. Dark theme: query names in the built-in sample.
  await openDemo();
  await page.selectOption('#themeSelect', 'dark');
  await page.selectOption('#sampleSelect', 'object');
  await page.waitForFunction(() => document.querySelector('#status').textContent.includes('nested.json'));
  await page.getByRole('button', { name: 'JSONPath', exact: true }).click();
  await page.locator('input[aria-label="JSONPath 查询"]').fill('$.users[*].name');
  await page.waitForFunction(() => /[1-9]\d* 个匹配/.test(document.body.textContent));
  await page.waitForTimeout(300);
  await shot('readme-dark.png');

  console.log('Screenshots written to .github/assets/readme-{tree,table,jsonpath,dark}.png');
} finally {
  await browser.close();
  server.close();
}
