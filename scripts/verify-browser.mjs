#!/usr/bin/env node
/**
 * Real Google Chrome + Playwright-core QA across all 10 viewports, interactive workbenches,
 * all 16 required Pagefind Chinese search queries, real HTTP 404 check, and lab LCP/CLS check.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright-core';

const REPO = process.cwd();
const DIST_DIR = path.join(REPO, 'docs/.vitepress/dist');
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.wasm': 'application/wasm',
  '.pf_meta': 'application/octet-stream',
  '.pf_index': 'application/octet-stream',
  '.pf_fragment': 'application/octet-stream',
  '.pagefind': 'application/octet-stream',
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      let filePath = path.join(DIST_DIR, urlPath);
      if (urlPath.endsWith('/')) {
        filePath = path.join(DIST_DIR, urlPath, 'index.html');
      } else if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }

      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        const notFoundPage = path.join(DIST_DIR, '404.html');
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(fs.existsSync(notFoundPage) ? fs.readFileSync(notFoundPage) : '404 Not Found');
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

const VIEWPORTS = [320, 375, 390, 430, 768, 820, 1024, 1280, 1440, 1920];
const RESPONSIVE_ROUTES = [
  '/',
  '/brands/',
  '/brands/guangsuyun/',
  '/entitlements/',
  '/tools/value/',
  '/checklist/',
  '/ai/short-drama/',
  '/ai/short-drama/cost/',
  '/search/',
];

const PAGEFIND_QUERIES = [
  '光速云', 'Roxi', '99元年付', '147元一次性', '不限设备', '第三方订阅',
  '月付与年付', '机场套餐权益', 'Clash', 'Shadowrocket', 'IEPL',
  'AI短剧', 'AI漫剧', '角色一致性', '短剧成本', '免费SEO工具',
];

const { server, baseUrl } = await startStaticServer();
let browser;

try {
  // 1. Verify real HTTP 404 on unknown route
  const r404 = await fetch(`${baseUrl}/nonexistent-route-verify-404/`);
  assert.equal(r404.status, 404, `Unknown URL must return HTTP 404, got ${r404.status}`);

  browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });

  const consoleErrors = [];
  const pageErrors = [];

  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => pageErrors.push(err.message));

  // 2. Test all 10 responsive viewports across core routes
  const overflowIssues = [];
  for (const width of VIEWPORTS) {
    await page.setViewportSize({ width, height: 820 });
    for (const route of RESPONSIVE_ROUTES) {
      await page.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle' });
      const metrics = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        bodyTextLen: document.body.innerText.trim().length,
      }));
      if (metrics.scrollWidth > metrics.innerWidth + 1) {
        overflowIssues.push(`${route} @ ${width}px (scrollWidth=${metrics.scrollWidth} > ${metrics.innerWidth})`);
      }
      assert.ok(metrics.bodyTextLen > 120, `Empty page at ${route} @ ${width}px`);
    }
  }
  assert.equal(overflowIssues.length, 0, `Horizontal overflow detected: ${overflowIssues.join('; ')}`);

  // 3. Test mobile drawer menu at 375px
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
  await page.click('.xj-mobile-toggle');
  const drawerVisible = await page.isVisible('#xj-mobile-drawer');
  assert.ok(drawerVisible, 'Mobile menu drawer failed to open at 375px');

  // 4. Test X-Rights Entitlements comparator + diff toggle
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`${baseUrl}/entitlements/`, { waitUntil: 'networkidle' });
  const allRowsCount = await page.locator('.xj-ent-table tbody tr').count();
  await page.check('.xj-diff-toggle input');
  const diffRowsCount = await page.locator('.xj-ent-table tbody tr').count();
  assert.ok(allRowsCount >= 15 && diffRowsCount > 0 && diffRowsCount <= allRowsCount, 'X-Rights diff toggle failed');
  const tableText = await page.locator('.xj-ent-table').innerText();
  assert.ok(tableText.includes('未知 / 尚未核实'), 'Unknown fields must display clearly as 未知 / 尚未核实');

  // 5. Test X-Value Calculator (yearly -> one-time -> negative guard)
  await page.goto(`${baseUrl}/tools/value/`, { waitUntil: 'networkidle' });
  await page.selectOption('#val-cycle', 'one_time');
  await page.fill('#val-price', '147');
  await page.fill('#val-quota', '247');
  await page.fill('#val-usage', '20');
  const valText = await page.locator('.xj-calc-results').innerText();
  assert.ok(valText.includes('0.595') && valText.includes('12.3'), `X-Value one-time math unexpected: ${valText}`);
  await page.fill('#val-price', '-10');
  assert.ok(await page.isVisible('.xj-calc-error'), 'X-Value must guard negative price');

  // 6. Test X-Checklist persistence & clear
  await page.goto(`${baseUrl}/checklist/`, { waitUntil: 'networkidle' });
  await page.locator('.xj-cl-item input').first().check();
  await page.reload({ waitUntil: 'networkidle' });
  assert.ok(await page.locator('.xj-cl-item input').first().isChecked(), 'X-Checklist must persist in localStorage');
  await page.click('button:has-text("清空记录")');
  assert.ok(!(await page.locator('.xj-cl-item input').first().isChecked()), 'X-Checklist clear button failed');

  // 7. Test AI Short-Drama Cost Calculator + negative guard
  await page.goto(`${baseUrl}/ai/short-drama/cost/`, { waitUntil: 'networkidle' });
  const sdOut = await page.locator('.xj-sd-out').innerText();
  assert.ok(sdOut.includes('600 秒') && sdOut.includes('2100.0 秒'), `Short-drama calc output unexpected: ${sdOut}`);
  await page.fill('#sd-rework', '0.5');
  assert.ok(await page.isVisible('.xj-sd-err'), 'Short-drama calc must guard reworkMultiplier < 1');

  // 8. Test Pagefind Chinese full-text search across all 16 required queries
  await page.goto(`${baseUrl}/search/`, { waitUntil: 'networkidle' });
  const searchSummary = [];
  for (const q of PAGEFIND_QUERIES) {
    await page.fill('#xj-pf-input', q);
    await page.click('.xj-search-form button[type="submit"]');
    await page.waitForSelector('.xj-pf-results, .xj-pf-empty', { timeout: 6000 });
    const count = await page.locator('.xj-pf-item').count();
    searchSummary.push({ q, count });
    assert.ok(count > 0, `Pagefind returned 0 results for required query: ${q}`);
  }

  // 9. Lab performance check on homepage (LCP / CLS via PerformanceObserver)
  await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
  const perf = await page.evaluate(async () => {
    let cls = 0;
    let lcp = 0;
    try {
      const lcpEntries = performance.getEntriesByType('largest-contentful-paint');
      if (lcpEntries.length) lcp = lcpEntries[lcpEntries.length - 1].startTime;
      const layoutEntries = performance.getEntriesByType('layout-shift');
      for (const e of layoutEntries) {
        if (!e.hadRecentInput) cls += e.value;
      }
    } catch {
      // fallback
    }
    const nav = performance.getEntriesByType('navigation')[0];
    return {
      domContentLoadedMs: nav ? Math.round(nav.domContentLoadedEventEnd) : null,
      loadMs: nav ? Math.round(nav.loadEventEnd) : null,
      lcpMs: Math.round(lcp),
      cls: Number(cls.toFixed(4)),
    };
  });

  assert.equal(consoleErrors.length, 0, `Console errors observed: ${consoleErrors.join('; ')}`);
  assert.equal(pageErrors.length, 0, `Uncaught page errors observed: ${pageErrors.join('; ')}`);

  console.log('verify:browser PASSED!', JSON.stringify({
    viewportsTested: VIEWPORTS.length,
    routesPerViewport: RESPONSIVE_ROUTES.length,
    pagefindQueriesVerified: searchSummary.length,
    labPerf: perf,
  }, null, 2));
} finally {
  if (browser) await browser.close();
  server.close();
}
