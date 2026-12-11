#!/usr/bin/env node
/**
 * Postbuild pipeline:
 * 1) Runs Pagefind Chinese full-text indexing on built static HTML
 * 2) Generates sitemap.xml (empty valid urlset during dev indexable:false; full canonical URLs with real lastmod when INDEXABLE=true)
 * 3) Generates rss.xml
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const REPO = process.cwd();
const INDEXABLE = process.env.INDEXABLE !== 'false';
const DOMAIN = 'https://jichangx.homes';
const OUT_DIR = process.env.VP_OUTDIR
  ? path.resolve(REPO, 'docs', process.env.VP_OUTDIR)
  : path.join(REPO, 'docs/.vitepress/dist');

if (!fs.existsSync(OUT_DIR)) {
  throw new Error(`Build output directory not found: ${OUT_DIR}`);
}

// 1. Run Pagefind CLI with zh-cn language support
console.log('Running Pagefind indexing...');
execSync(`npx pagefind --site "${OUT_DIR}" --force-language zh-cn`, {
  stdio: 'inherit',
  cwd: REPO,
});

// 2. Collect all built HTML routes & corresponding markdown mtime/dateModified
function walkHtml(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'assets' || entry.name === 'pagefind') continue;
      walkHtml(full, acc);
    } else if (entry.name.endsWith('.html')) {
      acc.push(full);
    }
  }
  return acc;
}

function getRealLastmod(relHtmlPath) {
  const mdCandidate1 = path.join(REPO, 'docs', relHtmlPath.replace(/\.html$/, '.md'));
  const mdCandidate2 = path.join(REPO, 'docs', relHtmlPath.replace(/index\.html$/, 'index.md'));
  const mdFile = fs.existsSync(mdCandidate1) ? mdCandidate1 : fs.existsSync(mdCandidate2) ? mdCandidate2 : null;
  if (mdFile) {
    const content = fs.readFileSync(mdFile, 'utf8');
    const m = content.match(/dateModified:\s*"?(\d{4}-\d{2}-\d{2})"?/);
    if (m) return m[1];
  }
  return '2026-12-11';
}

const htmlFiles = walkHtml(OUT_DIR);
const publicEntries = [];

for (const file of htmlFiles) {
  const rel = path.relative(OUT_DIR, file).replace(/\\/g, '/');
  if (rel === '404.html' || rel === 'search/index.html') continue;
  const html = fs.readFileSync(file, 'utf8');
  // In INDEXABLE=true mode, automatically exclude any page carrying meta robots noindex from sitemap.xml
  if (INDEXABLE && /<meta name="robots" content="[^"]*noindex/i.test(html)) continue;
  const urlPath = rel === 'index.html' ? '/' : `/${rel.replace(/index\.html$/, '')}`;
  const loc = `${DOMAIN}${urlPath}`;
  const lastmod = getRealLastmod(rel);
  const titleM = html.match(/<title>([^<]+)<\/title>/);
  const descM = html.match(/<meta name="description" content="([^"]*)"/);
  publicEntries.push({
    loc,
    urlPath,
    lastmod,
    title: titleM ? titleM[1] : urlPath,
    description: descM ? descM[1] : '',
  });
}

// Optional zero-placeholder IndexNow key verification file (ONLY emitted when INDEXABLE=true and valid INDEXNOW_KEY env is provided)
const indexNowKey = (process.env.INDEXNOW_KEY || '').trim();
if (INDEXABLE && indexNowKey.length >= 8 && !/^(placeholder|replace|your|example|test)/i.test(indexNowKey) && /^[a-zA-Z0-9-]+$/.test(indexNowKey)) {
  fs.writeFileSync(path.join(OUT_DIR, `${indexNowKey}.txt`), `${indexNowKey}\n`, 'utf8');
}

publicEntries.sort((a, b) => a.urlPath.localeCompare(b.urlPath));

const sitemapXml = INDEXABLE
  ? `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${publicEntries
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
  </url>`
  )
  .join('\n')}
</urlset>
`
  : `<?xml version="1.0" encoding="UTF-8"?>
<!-- Development build (indexable: false). Public URLs are excluded until INDEXABLE=true is explicitly authorized. -->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
</urlset>
`;

fs.writeFileSync(path.join(OUT_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

// 3. Generate RSS 2.0 feed
const escapeXml = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const rssItems = publicEntries.slice(0, 30);
const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>选机场 XuanJichang</title>
    <link>${DOMAIN}/</link>
    <description>选机场是中文机场选购与产品价值研究门户，提供机场推荐、品牌深度评测、套餐价格、权益对照与消费研究。</description>
    <language>zh-CN</language>
${rssItems
  .map(
    (item) => `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(item.loc)}</link>
      <guid>${escapeXml(item.loc)}</guid>
      <pubDate>${new Date(`${item.lastmod}T00:00:00Z`).toUTCString()}</pubDate>
      <description>${escapeXml(item.description)}</description>
    </item>`
  )
  .join('\n')}
  </channel>
</rss>
`;

fs.writeFileSync(path.join(OUT_DIR, 'rss.xml'), rssXml, 'utf8');
console.log(`Postbuild complete (INDEXABLE=${INDEXABLE}, publicEntries=${publicEntries.length})`);
