import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { existsSync } from 'node:fs';
import { readFile, readdir } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const GOATCOUNTER_SCRIPT = 'https://gc.zgo.at/count.js';
const GOATCOUNTER_ENDPOINT = 'https://babycannotsay.goatcounter.com/count';

const SITE_FILES = new Map([
  ['/', 'site/index.html'],
  ['/index.html', 'site/index.html'],
  ['/styles.css', 'site/styles.css'],
  ['/app.js', 'site/app.js'],
  ['/favicon.svg', 'site/favicon.svg'],
  ['/demo/', 'examples/demo.html'],
]);

const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

async function startSiteServer() {
  const server = http.createServer(async (request, response) => {
    try {
      const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
      let file = SITE_FILES.get(pathname);
      const name = file ? '' : pathname.slice(1);
      const dist = !file && /^dist\/[A-Za-z0-9._-]+\.js$/.test(name);
      const asset = !file && /^assets\/readme-[a-z-]+\.png$/.test(name);
      if (dist) file = name;
      else if (asset) file = `.github/${name}`;
      if (!file || (!dist && !asset && !SITE_FILES.has(pathname))) {
        response.writeHead(404);
        response.end('not found');
        return;
      }
      const body = await readFile(join(root, file));
      const extension = file.slice(file.lastIndexOf('.'));
      response.writeHead(200, { 'content-type': CONTENT_TYPES[extension] || 'application/octet-stream' });
      response.end(body);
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

async function withSite(run) {
  const server = await startSiteServer();
  const origin = 'http://127.0.0.1:' + server.address().port;
  const browser = await launchBrowser();
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'zh-CN' });
  try {
    await run({ origin, context });
  } finally {
    await browser.close();
    await new Promise((resolveClose) => server.close(resolveClose));
  }
}

async function runtimeFiles(dir) {
  const files = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await runtimeFiles(path)));
    else if (/\.(?:html|js|mjs)$/.test(entry.name) && !entry.name.endsWith('.min.js.map')) files.push(path);
  }
  return files;
}

test('landing loads only GoatCounter and marks only demo and feedback entry clicks', async () => {
  await withSite(async ({ origin, context }) => {
    const externalRequests = [];
    const pageErrors = [];
    await context.route('**/*', async (route) => {
      const request = route.request();
      const url = request.url();
      if (url.startsWith(origin + '/')) return route.continue();
      externalRequests.push(url);
      if (url === GOATCOUNTER_SCRIPT && request.resourceType() === 'script') {
        return route.fulfill({ status: 200, contentType: 'text/javascript', body: '/* analytics stub */' });
      }
      return route.abort();
    });
    const page = await context.newPage();
    page.on('pageerror', (error) => pageErrors.push(String(error)));
    await page.goto(origin + '/', { waitUntil: 'networkidle' });

    assert.deepEqual(externalRequests, [GOATCOUNTER_SCRIPT]);
    assert.deepEqual(pageErrors, []);
    const script = page.locator(`script[data-goatcounter="${GOATCOUNTER_ENDPOINT}"]`);
    assert.equal(await script.count(), 1);
    assert.equal(await script.getAttribute('src'), GOATCOUNTER_SCRIPT);
    assert.equal(await script.evaluate((node) => node.async), true);

    const tracked = await page
      .locator('[data-goatcounter-click]')
      .evaluateAll((links) =>
        links.map((link) => ({ event: link.getAttribute('data-goatcounter-click'), href: link.getAttribute('href') })),
      );
    assert.deepEqual(tracked, [
      { event: 'demo-open', href: './demo/' },
      { event: 'demo-open', href: './demo/' },
      { event: 'demo-open', href: './demo/' },
      {
        event: 'feedback-open',
        href: 'https://github.com/babycannotsay/json-tree-kit/issues/new?template=bug_report.yml',
      },
      {
        event: 'feedback-open',
        href: 'https://github.com/babycannotsay/json-tree-kit/issues/new?template=feedback.yml',
      },
      {
        event: 'feedback-open',
        href: 'https://github.com/babycannotsay/json-tree-kit/issues/new?template=feature_request.yml',
      },
      { event: 'feedback-open', href: 'https://github.com/babycannotsay/json-tree-kit/discussions' },
    ]);

    const privacy = page.locator('.footer-privacy');
    assert.equal(await privacy.isVisible(), true);
    const copy = await privacy.innerText();
    assert.match(copy, /GoatCounter/);
    assert.match(copy, /无 Cookie/);
    assert.match(copy, /在线 Demo 不加载统计脚本/);
    assert.match(copy, /JSON/);
  });
});

test('demo and bundled tools contain no analytics and make no third-party requests', async () => {
  const runtime = [
    ...(await runtimeFiles(join(root, 'src'))),
    ...(await runtimeFiles(join(root, 'plugins'))),
    ...(await runtimeFiles(join(root, 'dist'))),
    ...(await runtimeFiles(join(root, 'examples'))),
    join(root, 'site/app.js'),
  ];
  for (const file of runtime) {
    assert.doesNotMatch(await readFile(file, 'utf8'), /goatcounter/i, relative(root, file));
  }

  await withSite(async ({ origin, context }) => {
    const externalRequests = [];
    const pageErrors = [];
    const page = await context.newPage();
    page.on('request', (request) => {
      const url = request.url();
      if (!url.startsWith(origin + '/') && !url.startsWith('data:')) externalRequests.push(url);
    });
    page.on('pageerror', (error) => pageErrors.push(String(error)));
    await page.goto(origin + '/demo/', { waitUntil: 'load' });
    await page.locator('#emptySampleLinks [data-sample="table"]').click();
    await page.locator('[data-json-tree-root]').waitFor({ state: 'visible' });

    assert.deepEqual(externalRequests, []);
    assert.deepEqual(pageErrors, []);
    const analytics = await page.evaluate(() => ({
      global: typeof window.goatcounter,
      elements: document.querySelectorAll('[data-goatcounter-click], [data-goatcounter], script[src*="goatcounter"]')
        .length,
    }));
    assert.deepEqual(analytics, { global: 'undefined', elements: 0 });
  });
});
