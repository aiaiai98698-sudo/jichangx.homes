#!/usr/bin/env node
/**
 * Audit built static HTML, robots.txt, sitemap.xml, JSON-LD, FAQPage DOM sync,
 * affiliate rel/disclosure, duplicate H2s, unparsed ** markers, and isolated INDEXABLE=true production check.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const REPO = process.cwd();
const DIST_DIR = path.join(REPO, 'docs/.vitepress/dist');

function walkHtml(dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === 'assets' || e.name === 'pagefind') continue;
      walkHtml(p, acc);
    } else if (e.name.endsWith('.html')) {
      acc.push(p);
    }
  }
  return acc;
}

function stripTags(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

function auditDist(distDir, expectIndexable) {
  assert.ok(fs.existsSync(distDir), `Missing dist dir: ${distDir}`);
  const htmlFiles = walkHtml(distDir);
  assert.ok(htmlFiles.length >= 60, `Expected >= 60 built HTML pages, got ${htmlFiles.length}`);

  // Pagefind output must exist
  assert.ok(fs.existsSync(path.join(distDir, 'pagefind/pagefind.js')), 'Missing pagefind/pagefind.js');

  // Check robots.txt
  const robots = fs.readFileSync(path.join(distDir, 'robots.txt'), 'utf8');
  if (expectIndexable) {
    assert.ok(robots.includes('Allow: /') && !robots.includes('Disallow: /search/') && robots.includes('Sitemap: https://jichangx.homes/sitemap.xml'), 'Prod robots.txt must allow reading noindex on /search/ and declare Sitemap');
  } else {
    assert.ok(robots.includes('Disallow: /'), 'Dev robots.txt must Disallow: /');
  }

  // Check sitemap.xml
  const sitemap = fs.readFileSync(path.join(distDir, 'sitemap.xml'), 'utf8');
  assert.ok(sitemap.includes('<urlset'), 'Invalid sitemap.xml');
  const locCount = (sitemap.match(/<loc>/g) || []).length;
  if (expectIndexable) {
    assert.ok(locCount >= 60, `Expected >= 60 URLs in prod sitemap.xml, got ${locCount}`);
    assert.ok(!sitemap.includes('/search/'), 'Prod sitemap must exclude /search/');
    assert.ok(!sitemap.includes('404.html'), 'Prod sitemap must exclude 404.html');
  } else {
    assert.equal(locCount, 0, 'Dev sitemap.xml must contain 0 URLs when indexable:false');
  }

  // Check _headers
  const headersPath = path.join(distDir, '_headers');
  assert.ok(fs.existsSync(headersPath), 'Missing _headers');
  const headersTxt = fs.readFileSync(headersPath, 'utf8');
  if (expectIndexable) {
    assert.ok(!/^\s*X-Robots-Tag:\s*noindex/m.test(headersTxt.split('/search/*')[0]), 'Prod public _headers must NEVER emit X-Robots-Tag: noindex');
  }

  const seenTitles = new Map();
  const seenCanonicals = new Map();
  const brokenInternalLinks = [];
  const dupH2Pages = [];
  const unparsedBoldPages = [];
  const badExternalLinks = [];
  const missingImgDims = [];

  for (const file of htmlFiles) {
    const rel = path.relative(distDir, file).replace(/\\/g, '/');
    const html = fs.readFileSync(file, 'utf8');

    // Single Title, Canonical, Robots Meta & zero placeholder verification tokens
    const titleMatches = html.match(/<title>([^<]+)<\/title>/g) || [];
    assert.equal(titleMatches.length, 1, `Expected single <title> in ${rel}, got ${titleMatches.length}`);
    const titleM = html.match(/<title>([^<]+)<\/title>/);
    assert.ok(titleM && titleM[1].trim().length > 0, `Missing <title> in ${rel}`);
    const title = titleM[1].trim();
    assert.ok(!/\{\{[A-Z0-9_]+\}\}/.test(title), `Unresolved template variable in <title> on ${rel}: ${title}`);
    if (seenTitles.has(title) && rel !== '404.html') {
      throw new Error(`Duplicate <title> "${title}" in ${rel} and ${seenTitles.get(title)}`);
    }
    seenTitles.set(title, rel);

    const canonMatches = html.match(/<link rel="canonical" href="([^"]+)">/g) || [];
    assert.equal(canonMatches.length, 1, `Expected single canonical in ${rel}, got ${canonMatches.length}`);
    const canonM = html.match(/<link rel="canonical" href="([^"]+)">/);
    assert.ok(canonM, `Missing canonical in ${rel}`);
    if (seenCanonicals.has(canonM[1]) && rel !== '404.html') {
      throw new Error(`Duplicate canonical "${canonM[1]}" in ${rel}`);
    }
    seenCanonicals.set(canonM[1], rel);

    const robotsMatches = html.match(/<meta name="robots" content="([^"]+)">/g) || [];
    assert.equal(robotsMatches.length, 1, `Expected single robots meta in ${rel}, got ${robotsMatches.length}`);
    const robotsMetaM = html.match(/<meta name="robots" content="([^"]+)">/);
    assert.ok(robotsMetaM, `Missing robots meta in ${rel}`);
    if (!expectIndexable || rel === '404.html' || rel === 'search/index.html') {
      assert.equal(robotsMetaM[1], 'noindex, nofollow', `Expected noindex, nofollow on ${rel}, got ${robotsMetaM[1]}`);
    } else {
      assert.equal(robotsMetaM[1], 'index, follow', `Expected index, follow on ${rel}, got ${robotsMetaM[1]}`);
    }

    // Main body extraction (inside <main ...>...</main>; note VitePress 404.html is a client-rendered fallback shell)
    const mainM = html.match(/<main[\s\S]*?<\/main>/);
    const mainHtml = mainM ? mainM[0] : html;
    if (rel !== '404.html') {
      const h1Count = (mainHtml.match(/<h1\b/g) || []).length;
      assert.equal(h1Count, 1, `Expected single <h1> on ${rel}, got ${h1Count}`);
    }

    // Duplicate H2 check within same page
    const h2Texts = [...mainHtml.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => stripTags(m[1]));
    const h2Set = new Set();
    for (const h2 of h2Texts) {
      if (h2Set.has(h2)) dupH2Pages.push(`${rel} (${h2})`);
      h2Set.add(h2);
    }

    // Unparsed ** check in visible text
    const visibleText = stripTags(mainHtml);
    if (/\*\*[^*]+\*\*/.test(visibleText)) {
      unparsedBoldPages.push(rel);
    }

    // Explicit width/height on <img>
    for (const imgM of mainHtml.matchAll(/<img\b([^>]+)>/g)) {
      const attrs = imgM[1];
      if (!/\bwidth=/.test(attrs) || !/\bheight=/.test(attrs)) {
        missingImgDims.push(`${rel}: ${attrs.slice(0, 60)}`);
      }
    }

    // External link rel checks
    for (const aM of mainHtml.matchAll(/<a\b([^>]+)>/g)) {
      const attrs = aM[1];
      const hrefM = attrs.match(/\bhref="([^"]+)"/);
      if (!hrefM) continue;
      const href = hrefM[1];
      if (/^https?:\/\//.test(href)) {
        if (!/rel="[^"]*noopener/.test(attrs)) {
          badExternalLinks.push(`${rel} -> ${href}`);
        }
      } else if (href.startsWith('/') && !href.startsWith('//') && !href.startsWith('/images/')) {
        if (href.includes('//')) {
          brokenInternalLinks.push(`${rel} -> double-slash ${href}`);
          continue;
        }
        // Internal link resolution
        const cleanPath = href.split('#')[0].split('?')[0];
        const targetFs1 = cleanPath === '/'
          ? path.join(distDir, 'index.html')
          : path.join(distDir, cleanPath.replace(/^\//, ''), 'index.html');
        const targetFs2 = path.join(distDir, cleanPath.replace(/^\//, ''));
        if (!fs.existsSync(targetFs1) && !fs.existsSync(targetFs2)) {
          brokenInternalLinks.push(`${rel} -> ${href}`);
        }
      }
    }

    // JSON-LD validity & FAQPage sync check
    for (const ldM of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      const ld = JSON.parse(ldM[1]);
      assert.ok(
        ld['@type'] !== 'AggregateRating' && !('aggregateRating' in ld),
        `Fake AggregateRating schema type/property prohibited (${rel})`
      );
      if (ld['@type'] === 'FAQPage') {
        for (const qObj of ld.mainEntity || []) {
          assert.ok(visibleText.includes(qObj.name), `FAQPage question missing in visible DOM on ${rel}: ${qObj.name}`);
        }
      }
    }
  }

  assert.equal(dupH2Pages.length, 0, `Duplicate <h2> found: ${dupH2Pages.join(', ')}`);
  assert.equal(unparsedBoldPages.length, 0, `Unparsed ** found in rendered HTML: ${unparsedBoldPages.join(', ')}`);
  assert.equal(brokenInternalLinks.length, 0, `Broken internal links: ${brokenInternalLinks.slice(0, 10).join(', ')}`);
  assert.equal(badExternalLinks.length, 0, `External target=_blank missing noopener: ${badExternalLinks.join(', ')}`);
  assert.equal(missingImgDims.length, 0, `<img> missing width/height: ${missingImgDims.join(', ')}`);

  return htmlFiles.length;
}

const DEFAULT_INDEXABLE = process.env.INDEXABLE !== 'false';

// 1. Audit default build (docs/.vitepress/dist, matches process.env.INDEXABLE !== 'false')
const mainCount = auditDist(DIST_DIR, DEFAULT_INDEXABLE);
console.log(`verify:seo DEFAULT build (indexable=${DEFAULT_INDEXABLE}) PASSED across ${mainCount} HTML files`);

// 2. Isolated opposite-mode check (verify staging INDEXABLE=false when default is true, or vice versa), then restore
const OPPOSITE = DEFAULT_INDEXABLE ? 'false' : 'true';
const TMP_ALT_ABS = path.join(REPO, '.tmp-alt-check');
try {
  fs.rmSync(TMP_ALT_ABS, { recursive: true, force: true });
  execSync(`INDEXABLE=${OPPOSITE} node scripts/prebuild.mjs && INDEXABLE=${OPPOSITE} VP_OUTDIR="../.tmp-alt-check" npx vitepress build docs && INDEXABLE=${OPPOSITE} VP_OUTDIR="../.tmp-alt-check" node scripts/postbuild.mjs`, {
    cwd: REPO,
    stdio: 'pipe',
  });
  const altCount = auditDist(TMP_ALT_ABS, !DEFAULT_INDEXABLE);
  console.log(`verify:seo ALTERNATE build (INDEXABLE=${OPPOSITE}) PASSED across ${altCount} HTML files`);
} finally {
  fs.rmSync(TMP_ALT_ABS, { recursive: true, force: true });
  // Restore docs/public robots.txt & _headers to default production/env state
  execSync('node scripts/prebuild.mjs', { cwd: REPO, stdio: 'pipe' });
}
