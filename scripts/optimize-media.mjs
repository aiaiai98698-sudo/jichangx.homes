#!/usr/bin/env node
/**
 * Generate:
 * 1) Real 1200x630 docs/public/brand/og-default.png rendered from og-default.svg via local Google Chrome
 * 2) Lightweight WebP display derivatives under docs/public/images/evidence/webp/ for all 24 evidence images
 *    (strictly leaving the 24 original PNG/JPG files completely untouched and read-only).
 */
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const REPO = process.cwd();
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const OG_SVG = path.join(REPO, 'docs/public/brand/og-default.svg');
const OG_PNG = path.join(REPO, 'docs/public/brand/og-default.png');
const EV_DIR = path.join(REPO, 'docs/public/images/evidence');
const WEBP_DIR = path.join(EV_DIR, 'webp');

fs.mkdirSync(WEBP_DIR, { recursive: true });

const browser = await chromium.launch({
  executablePath: CHROME_PATH,
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});

try {
  // 1. Render og-default.svg -> 1200x630 og-default.png
  const ogPage = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  const svgContent = fs.readFileSync(OG_SVG, 'utf8');
  await ogPage.setContent(
    `<!DOCTYPE html><html><body style="margin:0;padding:0;overflow:hidden;background:#FCFBF7;">${svgContent}</body></html>`,
    { waitUntil: 'load' }
  );
  await ogPage.screenshot({ path: OG_PNG, type: 'png' });
  await ogPage.close();
  console.log(`Generated og-default.png (${Math.round(fs.statSync(OG_PNG).size / 1024)} KB)`);

  // 2. Encode WebP display versions for all 24 untouched evidence screenshots
  const page = await browser.newPage();
  const files = fs.readdirSync(EV_DIR).filter((f) => /\.(png|jpg|jpeg)$/i.test(f)).sort();
  let totalOrig = 0;
  let totalWebp = 0;

  for (const fn of files) {
    const srcPath = path.join(EV_DIR, fn);
    const base = fn.replace(/\.(png|jpg|jpeg)$/i, '');
    const destPath = path.join(WEBP_DIR, `${base}.webp`);
    const buf = fs.readFileSync(srcPath);
    totalOrig += buf.length;
    const mime = fn.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
    const dataUrl = `data:${mime};base64,${buf.toString('base64')}`;

    const webpB64 = await page.evaluate(async (url) => {
      const img = new Image();
      img.src = url;
      await img.decode();
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const out = canvas.toDataURL('image/webp', 0.82);
      return out.split(',')[1];
    }, dataUrl);

    const webpBuf = Buffer.from(webpB64, 'base64');
    fs.writeFileSync(destPath, webpBuf);
    totalWebp += webpBuf.length;
  }

  console.log(
    `Generated ${files.length} WebP derivatives: originals ${(totalOrig / 1024 / 1024).toFixed(2)} MB -> WebP ${(totalWebp / 1024 / 1024).toFixed(2)} MB (${Math.round((1 - totalWebp / totalOrig) * 100)}% reduction)`
  );
} finally {
  await browser.close();
}
