// Standalone multi-viewport Playwright live UX smoke auditor (CLI / CI fallback)
// Part of gemini-proof v2.1 | Requires: npm i -D playwright
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const urlIndex = args.indexOf('--url');
const outIndex = args.indexOf('--out');
const targetUrl = urlIndex >= 0 ? args[urlIndex + 1] : '';
const outDir = outIndex >= 0 ? args[outIndex + 1] : '.proof/ux-smoke';

if (!targetUrl) {
  console.error('Usage: node ux-smoke.mjs --url <http://localhost:PORT> [--out .proof/ux-smoke]');
  process.exit(2);
}

let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  console.error('Missing dependency: playwright. Install with: npm i -D playwright && npx playwright install chromium');
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
const viewports = [
  { name: 'desktop', width: 1280, height: 800 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 375, height: 812 },
];

const browser = await chromium.launch({ headless: true });
const summary = [];
let hasFailure = false;

try {
  for (const vp of viewports) {
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await context.newPage();
    const consoleErrors = [];
    const pageErrors = [];
    const httpErrors = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('response', (res) => {
      if (res.status() >= 400) httpErrors.push(`${res.status()} ${res.url()}`);
    });

    await page.goto(targetUrl, { waitUntil: 'networkidle', timeout: 30000 });
    const overflowPx = await page.evaluate(
      () => Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
    );
    const shotPath = join(outDir, `${vp.name}-${vp.width}x${vp.height}.png`);
    await page.screenshot({ path: shotPath, fullPage: true });
    await context.close();

    const passed =
      consoleErrors.length === 0 &&
      pageErrors.length === 0 &&
      httpErrors.length === 0 &&
      overflowPx === 0;

    if (!passed) hasFailure = true;
    summary.push({
      viewport: `${vp.name} (${vp.width}x${vp.height})`,
      consoleErrors: consoleErrors.length,
      pageErrors: pageErrors.length,
      httpErrors: httpErrors.length,
      overflowPx,
      status: passed ? 'pass' : 'FAIL',
      shotPath,
    });
  }
} finally {
  await browser.close();
}

console.log('\n| Viewport | Console Errors | Page Errors | HTTP >=400 | Overflow (px) | Screenshot | Status |');
console.log('|---|---|---|---|---|---|---|');
for (const row of summary) {
  console.log(
    `| ${row.viewport} | ${row.consoleErrors} | ${row.pageErrors} | ${row.httpErrors} | ${row.overflowPx} | \`${row.shotPath}\` | ${row.status} |`,
  );
}

process.exit(hasFailure ? 1 : 0);
