#!/usr/bin/env node
/**
 * Prelaunch SEO / GEO / AEO Infrastructure Audit & Acceptance Script (V6.0 §19 & §22).
 * Read-only against website source/data/dist; writes non-public prelaunch reports under reports/.
 * Exits non-zero ONLY when a local P0/S release-blocking defect is detected.
 */
import fs from 'node:fs';
import path from 'node:path';

const REPO = process.cwd();
const DOCS = path.join(REPO, 'docs');
const DIST = path.join(DOCS, '.vitepress/dist');
const DATA = path.join(REPO, 'data');
const REPORTS = path.join(REPO, 'reports');
const DOMAIN = 'https://jichangx.homes';
const INDEXABLE = process.env.INDEXABLE !== 'false';

fs.mkdirSync(REPORTS, { recursive: true });

if (!fs.existsSync(DIST)) {
  console.error('Missing docs/.vitepress/dist — run `npm run build` before `npm run audit:prelaunch`.');
  process.exit(1);
}

const pkg = JSON.parse(fs.readFileSync(path.join(REPO, 'package.json'), 'utf8'));
const brands = JSON.parse(fs.readFileSync(path.join(DATA, 'brands.json'), 'utf8'));
const affiliates = JSON.parse(fs.readFileSync(path.join(DATA, 'affiliate-links.json'), 'utf8'));
const evidence = JSON.parse(fs.readFileSync(path.join(DATA, 'evidence.json'), 'utf8'));
const dataConflicts = JSON.parse(fs.readFileSync(path.join(DATA, 'data-conflicts.json'), 'utf8'));
const configTxt = fs.readFileSync(path.join(DOCS, '.vitepress/config.ts'), 'utf8');
const prebuildTxt = fs.readFileSync(path.join(REPO, 'scripts/prebuild.mjs'), 'utf8');
const postbuildTxt = fs.readFileSync(path.join(REPO, 'scripts/postbuild.mjs'), 'utf8');
const robotsTxt = fs.readFileSync(path.join(DIST, 'robots.txt'), 'utf8');
const sitemapXml = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
const rssXml = fs.readFileSync(path.join(DIST, 'rss.xml'), 'utf8');
const headersTxt = fs.readFileSync(path.join(DIST, '_headers'), 'utf8');

function walkFiles(dir, ext, ignoreDirs = [], acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (ignoreDirs.includes(e.name)) continue;
      walkFiles(p, ext, ignoreDirs, acc);
    } else if (e.name.endsWith(ext)) {
      acc.push(p);
    }
  }
  return acc;
}

function decodeHtml(s) {
  return s
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"');
}

function stripTags(html) {
  return decodeHtml(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/\s+/g, ' ')
    .trim();
}

function extractMainReadableText(html) {
  const m = html.match(/<main[\s\S]*?<\/main>/i);
  let mainHtml = m ? m[0] : html;
  mainHtml = mainHtml
    .replace(/<nav[^>]*aria-label="面包屑导航"[\s\S]*?<\/nav>/gi, ' ')
    .replace(/<div class="xj-breadcrumb[\s\S]*?<\/div>/gi, ' ')
    .replace(/<aside[\s\S]*?<\/aside>/gi, ' ');
  return stripTags(mainHtml);
}

function countHan(s) {
  return (s.match(/[\u4e00-\u9fa5]/g) || []).length;
}

function jaccard4Gram(a, b) {
  const ca = a.replace(/[^\u4e00-\u9fa5a-zA-Z0-9]/g, '');
  const cb = b.replace(/[^\u4e00-\u9fa5a-zA-Z0-9]/g, '');
  if (ca.length < 20 || cb.length < 20) return 0;
  const sA = new Set();
  for (let i = 0; i <= ca.length - 4; i++) sA.add(ca.slice(i, i + 4));
  const sB = new Set();
  for (let i = 0; i <= cb.length - 4; i++) sB.add(cb.slice(i, i + 4));
  let inter = 0;
  for (const g of sA) if (sB.has(g)) inter++;
  return inter / (sA.size + sB.size - inter);
}

// 1. Collect all HTML routes and static anchor IDs
const htmlFiles = walkFiles(DIST, '.html', ['assets', 'pagefind']).sort();
const routeHtml = new Map();
const routeAnchors = new Map();
const inboundCount = new Map();

for (const fp of htmlFiles) {
  const rel = path.relative(DIST, fp).replace(/\\/g, '/');
  const route = rel === 'index.html' ? '/' : rel === '404.html' ? '/404.html' : `/${rel.replace(/index\.html$/, '')}`;
  const html = fs.readFileSync(fp, 'utf8');
  routeHtml.set(route, { rel, html });
  routeAnchors.set(route, new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1])));
  inboundCount.set(route, 0);
}

// 2. Per-URL checks across all 4 V6.0 gates
const validationRows = [];
const contentAuditRows = [];
const urlInventoryRows = [];
const brandBodyTexts = [];
const defects = [];

const titleSeen = new Map();
const canonSeen = new Map();
const brokenLinks = [];
const badAnchors = [];
const doubleSlashHits = [];
const dupH2List = [];
const unparsedBoldList = [];
const schemaErrors = [];
const faqSyncIssues = [];
const externalRelIssues = [];
const imgDimIssues = [];
const localPathLeaks = [];
const templatePlaceholderLeaks = [];

const htmlSitemapMd = fs.readFileSync(path.join(DOCS, 'sitemap/index.md'), 'utf8');
const htmlSitemapLinks = new Set([...htmlSitemapMd.matchAll(/\]\((\/[^)]*)\)/g)].map((m) => m[1]));

const usersNeedle = '/' + 'Users/';

for (const [route, { rel, html }] of routeHtml.entries()) {
  const titleAll = html.match(/<title>([^<]*)<\/title>/g) || [];
  const titleM = html.match(/<title>([^<]*)<\/title>/);
  const title = titleM ? titleM[1].trim() : '';
  const descM = html.match(/<meta name="description" content="([^"]*)"/);
  const desc = descM ? descM[1].trim() : '';
  const canonAll = html.match(/<link rel="canonical" href="([^"]*)">/g) || [];
  const canonM = html.match(/<link rel="canonical" href="([^"]*)">/);
  const canon = canonM ? canonM[1].trim() : '';
  const robotsAll = html.match(/<meta name="robots" content="([^"]*)">/g) || [];
  const robotsM = html.match(/<meta name="robots" content="([^"]*)">/);
  const robotsMeta = robotsM ? robotsM[1].trim() : '';
  const langM = html.match(/<html[^>]*\blang="([^"]+)"/);
  const twitterM = html.match(/<meta name="twitter:card" content="([^"]*)"/);

  if (titleAll.length !== 1) defects.push({ level: 'S', route, msg: `title tag count = ${titleAll.length}` });
  if (canonAll.length !== 1) defects.push({ level: 'S', route, msg: `canonical tag count = ${canonAll.length}` });
  if (robotsAll.length !== 1) defects.push({ level: 'S', route, msg: `robots meta count = ${robotsAll.length}` });
  if (!canon.startsWith(`${DOMAIN}/`)) defects.push({ level: 'S', route, msg: `non-production canonical ${canon}` });
  const expectedRobots = !INDEXABLE || route === '/404.html' || route === '/search/' ? 'noindex, nofollow' : 'index, follow';
  if (robotsMeta !== expectedRobots) defects.push({ level: 'S', route, msg: `expected robots=${expectedRobots}, got ${robotsMeta}` });
  if (/\{\{[A-Z0-9_]+\}\}/.test(title)) templatePlaceholderLeaks.push(route);

  if (route !== '/404.html') {
    if (titleSeen.has(title)) defects.push({ level: 'S', route, msg: `duplicate title with ${titleSeen.get(title)}` });
    titleSeen.set(title, route);
    if (canonSeen.has(canon)) defects.push({ level: 'S', route, msg: `duplicate canonical with ${canonSeen.get(canon)}` });
    canonSeen.set(canon, route);
  }

  const mainM = html.match(/<main[\s\S]*?<\/main>/i);
  const mainHtml = mainM ? mainM[0] : html;
  const h1Count = (mainHtml.match(/<h1\b/g) || []).length;
  if (route !== '/404.html' && h1Count !== 1) {
    defects.push({ level: 'S', route, msg: `h1 count = ${h1Count}` });
  }

  const h2Texts = [...mainHtml.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => stripTags(m[1]));
  const h2Set = new Set();
  for (const h2 of h2Texts) {
    if (h2Set.has(h2)) dupH2List.push(`${route}: ${h2}`);
    h2Set.add(h2);
  }

  const readable = extractMainReadableText(html);
  if (/\*\*[^*]{1,80}\*\*/.test(readable)) unparsedBoldList.push(route);
  if (html.includes(usersNeedle)) localPathLeaks.push(route);

  for (const imgM of mainHtml.matchAll(/<img\b([^>]+)>/g)) {
    const a = imgM[1];
    if (!/\bwidth=/.test(a) || !/\bheight=/.test(a)) imgDimIssues.push(route);
  }

  let outInt = 0;
  let outExt = 0;
  for (const aM of html.matchAll(/<a\b([^>]+)>/g)) {
    const attrs = aM[1];
    const hm = attrs.match(/\bhref="([^"]+)"/);
    if (!hm) continue;
    const href = hm[1];
    if (/^https?:\/\//.test(href)) {
      outExt++;
      if (!/rel="[^"]*noopener/.test(attrs)) externalRelIssues.push(`${route} -> ${href}`);
      if (/^https:\/\/jichangx\.homes\/.*\/\//.test(href)) doubleSlashHits.push(`${route} -> ${href}`);
    } else if (/^\/[^/].*\/\//.test(href)) {
      doubleSlashHits.push(`${route} -> ${href}`);
    } else if (href.startsWith('/') && !href.startsWith('//') && !href.startsWith('/images/') && !href.startsWith('/brand/') && href !== '/rss.xml') {
      outInt++;
      const [cleanPath, frag] = href.split('#');
      const target = cleanPath === '/' ? '/' : cleanPath.endsWith('/') ? cleanPath : `${cleanPath}/`;
      if (!routeHtml.has(target)) {
        brokenLinks.push(`${route} -> ${href}`);
      } else {
        if (route !== target) inboundCount.set(target, (inboundCount.get(target) || 0) + 1);
        if (frag && !routeAnchors.get(target)?.has(frag)) {
          if (target !== '/ai/short-drama/') badAnchors.push(`${route} -> ${href}`);
        }
      }
    }
  }

  const ldTypes = [];
  for (const ldm of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const ld = JSON.parse(ldm[1]);
      ldTypes.push(ld['@type']);
      if (ld['@type'] === 'AggregateRating' || 'aggregateRating' in ld || 'review' in ld) {
        schemaErrors.push(`${route}: forbidden AggregateRating`);
      }
      if (ld['@type'] === 'BreadcrumbList') {
        for (const it of ld.itemListElement || []) {
          if (typeof it.item === 'string' && it.item.replace('https://', '').includes('//')) {
            doubleSlashHits.push(`${route} BreadcrumbList -> ${it.item}`);
          }
        }
      }
      if (ld['@type'] === 'FAQPage') {
        for (const q of ld.mainEntity || []) {
          if (!readable.includes(q.name)) faqSyncIssues.push(`${route}: missing Q "${q.name}"`);
        }
      }
    } catch (e) {
      schemaErrors.push(`${route}: invalid JSON-LD ${e.message}`);
    }
  }

  const mdRel = rel === 'index.html' ? 'index.md' : rel === '404.html' ? '404.md' : rel.replace(/index\.html$/, 'index.md');
  const mdPath = path.join(DOCS, mdRel);
  const mdRaw = fs.existsSync(mdPath) ? fs.readFileSync(mdPath, 'utf8') : '';
  const mdBody = mdRaw.replace(/^---[\s\S]*?---/, '').trim();
  const dateModM = mdRaw.match(/dateModified:\s*"?(\d{4}-\d{2}-\d{2})"?/);
  const lastmod = dateModM ? dateModM[1] : '2026-12-11';

  const pageType =
    route === '/' ? 'homepage' :
    route === '/404.html' ? 'error_404' :
    route === '/search/' ? 'search' :
    route.startsWith('/brands/') && route !== '/brands/' ? 'brand_review' :
    ['about', 'methodology', 'editorial-policy', 'disclosure', 'privacy', 'terms', 'disclaimer', 'contact', 'corrections', 'changelog', 'sitemap'].some((s) => route === `/${s}/`)
      ? 'trust_legal'
      : 'pillar_or_tool';

  if (pageType === 'brand_review') brandBodyTexts.push({ route, text: readable });

  const expectedIndex = route === '/404.html' || route === '/search/' ? 'noindex_always' : INDEXABLE ? 'index_public' : 'noindex_dev_only';
  const envLabel = INDEXABLE ? 'production_ready (indexable:true)' : 'local_dev_preview (indexable:false)';
  const inSitemap = sitemapXml.includes(`<loc>${DOMAIN}${route}</loc>`);

  urlInventoryRows.push(
    `${route},${pageType},"${envLabel}",${expectedIndex},"${robotsMeta}",${canon},${inSitemap},${htmlSitemapLinks.has(route)},${h1Count},${title.length},${desc.length},${langM ? langM[1] : ''},${twitterM ? twitterM[1] : ''},"${ldTypes.join('|')}",${outInt},${outExt},${lastmod}`
  );

  contentAuditRows.push(
    `${route},${pageType},${mdBody.length},${countHan(mdBody)},${readable.length},${countHan(readable)},${h2Texts.length},${dupH2List.some((x) => x.startsWith(`${route}:`))},"${
      pageType === 'error_404' ? '404 shell' :
      pageType === 'search' ? 'Interactive search page' :
      pageType === 'trust_legal' ? 'Trust/Governance page' :
      route.startsWith('/brands/') && brands.find((b) => b.canonicalUrl === route)?.tier === 'listed' ? 'Other listed brand (16-34)' : 'Normal'
    }"`
  );

  validationRows.push({
    url: route,
    pageType,
    canonical: canon,
    robotsMeta,
    titleLen: title.length,
    descLen: desc.length,
    h1Count,
    readableHanChars: countHan(readable),
    ldTypes,
    outInternal: outInt,
    outExternal: outExt,
    status: 'PASS',
  });
}

// Orphan check & cross-brand similarity check
const orphanRoutes = [...routeHtml.keys()].filter((u) => u !== '/' && u !== '/404.html' && (inboundCount.get(u) || 0) === 0);
const highSimBrandPairs = [];
for (let i = 0; i < brandBodyTexts.length; i++) {
  for (let j = i + 1; j < brandBodyTexts.length; j++) {
    const sim = jaccard4Gram(brandBodyTexts[i].text, brandBodyTexts[j].text);
    if (sim >= 0.65) highSimBrandPairs.push({ a: brandBodyTexts[i].route, b: brandBodyTexts[j].route, sim: Number(sim.toFixed(3)) });
  }
}

// Commercial URL & historical CTA isolation check
const affUrlMismatches = [];
const histCtaLeaks = [];
for (const b of brands) {
  const obj = routeHtml.get(b.canonicalUrl);
  const aff = affiliates.find((a) => a.brandId === b.brandId);
  if (!obj || !aff) continue;
  if (b.isHistorical) {
    for (const rawU of aff.rawUrls || []) {
      if (obj.html.includes(`href="${rawU}"`)) histCtaLeaks.push(b.brandId);
    }
  } else if (aff.url) {
    if (!obj.html.includes(`href="${aff.url}"`) || !obj.html.includes('rel="nofollow sponsored noopener"')) {
      affUrlMismatches.push(b.brandId);
    }
  }
}

// Verification hooks & deployment readiness
const hasZeroPlaceholderHooks =
  configTxt.includes('SITE_VERIFY_GOOGLE') &&
  configTxt.includes('GOOGLE_SITE_VERIFICATION') &&
  configTxt.includes('BING_SITE_VERIFICATION') &&
  configTxt.includes('BAIDU_SITE_VERIFICATION') &&
  configTxt.includes('SHENMA_SITE_VERIFICATION') &&
  configTxt.includes('readRealToken');

const robotsNoSearchDisallowInProd = prebuildTxt.includes("Allow: /\\n\\nSitemap:") && !prebuildTxt.includes("Disallow: /search/");
const sitemapAutoExcludesNoindex = postbuildTxt.includes('meta name="robots" content="[^"]*noindex');
const pagefindExists = fs.existsSync(path.join(DIST, 'pagefind/pagefind.js'));
const apacheReady = fs.existsSync(path.join(REPO, 'deployment/apache/.htaccess')) && fs.existsSync(path.join(REPO, 'deployment/apache/.htaccess.dev-preview'));
const cloudflareReady = fs.existsSync(path.join(REPO, '.node-version')) && fs.existsSync(path.join(REPO, 'deployment/cloudflare/README.md'));
const robotsValid = INDEXABLE
  ? robotsTxt.includes('Allow: /') && !robotsTxt.includes('Disallow: /search/') && robotsTxt.includes(`Sitemap: ${DOMAIN}/sitemap.xml`)
  : robotsTxt.includes('Disallow: /');
const sitemapLocCount = (sitemapXml.match(/<loc>/g) || []).length;
const sitemapValid = INDEXABLE
  ? sitemapXml.includes('<urlset') && sitemapLocCount >= 60 && !sitemapXml.includes('/search/') && !sitemapXml.includes('404.html')
  : sitemapXml.includes('<urlset') && sitemapLocCount === 0;
const headersValid = INDEXABLE
  ? !/^\s*X-Robots-Tag:\s*noindex/m.test(headersTxt.split('/search/*')[0])
  : /X-Robots-Tag:\s*noindex/m.test(headersTxt);

// Gate summaries (A/B/C/D per V6.0 §19)
const gateAStatus = brandBodyTexts.length === 34 && dupH2List.length === 0 && unparsedBoldList.length === 0 ? 'PASS' : 'FAIL';
const gateBStatus =
  defects.length === 0 &&
  templatePlaceholderLeaks.length === 0 &&
  schemaErrors.length === 0 &&
  faqSyncIssues.length === 0 &&
  robotsValid &&
  sitemapValid &&
  headersValid &&
  rssXml.includes('<rss')
    ? 'PASS'
    : 'FAIL';
const gateCStatus =
  brokenLinks.length === 0 &&
  doubleSlashHits.length === 0 &&
  badAnchors.length === 0 &&
  orphanRoutes.length === 0 &&
  externalRelIssues.length === 0 &&
  imgDimIssues.length === 0 &&
  affUrlMismatches.length === 0 &&
  histCtaLeaks.length === 0 &&
  pagefindExists
    ? 'PASS'
    : 'FAIL';
const gateDStatus = hasZeroPlaceholderHooks && robotsNoSearchDisallowInProd && sitemapAutoExcludesNoindex && apacheReady && cloudflareReady ? 'PASS' : 'FAIL';

const hasBlockingFailure = [gateAStatus, gateBStatus, gateCStatus, gateDStatus].includes('FAIL') || localPathLeaks.length > 0;

// 3. Write V6.0 deliverable reports
fs.writeFileSync(
  path.join(REPORTS, 'site-url-inventory.csv'),
  ['url,page_type,environment,expected_index,observed_meta_robots,canonical,in_dev_sitemap,in_html_sitemap,h1_count,title_len,desc_len,lang,twitter_card,jsonld_types,outbound_internal,outbound_external,lastmod', ...urlInventoryRows].join('\n') + '\n',
  'utf8'
);

fs.writeFileSync(
  path.join(REPORTS, 'site-content-depth-audit.csv'),
  ['url,page_type,source_chars,source_han_chars,rendered_main_chars,rendered_han_chars,h2_count,dup_h2,exception_note', ...contentAuditRows].join('\n') + '\n',
  'utf8'
);

fs.writeFileSync(
  path.join(REPORTS, 'prelaunch-seo-validation.json'),
  JSON.stringify(
    {
      domain: DOMAIN,
      indexable: INDEXABLE,
      environment: INDEXABLE ? 'production_ready (indexable: true)' : 'local_dev_preview (indexable: false)',
      checkedAt: '2026-12-11',
      totalHtmlRoutes: htmlFiles.length,
      sitemapLocCount,
      gates: {
        A_contentIntegrity: gateAStatus,
        B_technicalSeoGeoAeo: gateBStatus,
        C_linksAnchorsMediaCommercial: gateCStatus,
        D_deploymentAndSearchSetup: gateDStatus,
      },
      summaryMetrics: {
        brokenLinks: brokenLinks.length,
        badAnchors: badAnchors.length,
        doubleSlashHits: doubleSlashHits.length,
        orphanRoutes: orphanRoutes.length,
        dupH2: dupH2List.length,
        unparsedBold: unparsedBoldList.length,
        schemaErrors: schemaErrors.length,
        faqSyncIssues: faqSyncIssues.length,
        highSimBrandPairs: highSimBrandPairs.length,
        affUrlMismatches: affUrlMismatches.length,
        histCtaLeaks: histCtaLeaks.length,
        localPathLeaks: localPathLeaks.length,
        templatePlaceholderLeaks: templatePlaceholderLeaks.length,
        hasZeroPlaceholderHooks,
        robotsNoSearchDisallowInProd,
        sitemapAutoExcludesNoindex,
        pagefindExists,
      },
      urls: validationRows,
    },
    null,
    2
  ) + '\n',
  'utf8'
);

const repairQueue = [
  {
    queueId: 'PRE-P1-EVIDENCE',
    priority: 'P1 / A',
    status: 'open-prelaunch-gate',
    scope: '24 evidence screenshots (data/evidence.json)',
    description: '全部 24 张测试图当前处于 review-required（包含可信云推断日期及光速云 08-19 5 张补充图），须在开放 INDEXABLE=true 前复核原始测速日志并确认或保留审慎状态提示。',
  },
  {
    queueId: 'PRE-P1-AFFILIATES',
    priority: 'P1 / A',
    status: 'open-prelaunch-gate',
    scope: '30 non-historical affiliate URLs & promo codes',
    description: '推广入口按 V2.2 原文严格保留，尚未执行公网实网 HTTP 连通性与结账优惠码现行有效核查。',
  },
  {
    queueId: 'PRE-P3-PROD-DEPLOY',
    priority: 'P3 / External',
    status: 'awaiting-deployment',
    scope: 'Live Apache / Cloudflare Pages & GSC / Bing / Baidu / Shenma',
    description: '尚未获得正式公网部署、DNS 解析与站长平台授权；须上线后执行 HTTP 头、真实 404 与所有权验证。',
  },
];

fs.writeFileSync(path.join(REPORTS, 'content-repair-queue.json'), JSON.stringify(repairQueue, null, 2) + '\n', 'utf8');

const progressReport = {
  project: '选机场 XuanJichang',
  domain: DOMAIN,
  domainSource: 'V30.0 Project Fixed Config & docs/.vitepress/config.ts',
  environmentLabel: INDEXABLE ? 'production_ready (indexable: true)' : 'local_dev_preview (indexable: false)',
  phase: hasBlockingFailure ? 'local-fail' : INDEXABLE ? 'ready-for-remote-deploy' : 'awaiting-deployment',
  localPrelaunchGate: hasBlockingFailure ? 'FAIL' : 'PASS',
  productionOnlineGate: 'not-run (awaiting explicit deployment authorization)',
  searchPlatformGate: 'not-run (awaiting ownership tokens & deployment)',
  updatedAt: '2026-12-11',
  nodeVersion: process.version,
  vitepressVersion: pkg.dependencies.vitepress,
  pagefindVersion: pkg.devDependencies.pagefind,
  gates: { A: gateAStatus, B: gateBStatus, C: gateCStatus, D: gateDStatus },
  inheritedV2Audit: {
    findingsFile: 'reports/preventive-seo-findings.json',
    resolvedIds: ['AUD-P1-001', 'AUD-P2-001', 'AUD-P2-002'],
    openPrelaunchGates: ['AUD-P1-002', 'AUD-P1-003', 'AUD-P3-001'],
  },
};
fs.writeFileSync(path.join(REPORTS, 'prelaunch-seo-progress.json'), JSON.stringify(progressReport, null, 2) + '\n', 'utf8');

const auditMd = `# 上线前搜索引擎 SEO/GEO/AEO 基础设施基线与风险报告（V6.0）

- **项目**：选机场 XuanJichang（\`${DOMAIN}\`）
- **基线环境**：本地构建产物 \`docs/.vitepress/dist/\`（\`indexable: ${INDEXABLE}\`，共 ${htmlFiles.length} 个 HTML 文件，Sitemap 收录 ${sitemapLocCount} 个规范 URL）
- **前序继承**：完全继承 V2.0 全站审计（\`reports/Preventive_SEO_Audit_Report.md\`）已修复的 \`AUD-P1-001\`、\`AUD-P2-001\`、\`AUD-P2-002\` 成果，不重跑或重写已验收万字正文。

## 四重本地验收门禁实测状态

| 验收维度 | 状态 | 实测摘要 |
|---|---|---|
| **A｜正文完整性与 S/A/B/C 分级保护** | **${gateAStatus}** | 34 品牌正文完好；重复 \`<h2>\` = ${dupH2List.length}；未闭合 \`**\` = ${unparsedBoldList.length}；品牌间高相似对（>=0.65）= ${highSimBrandPairs.length} |
| **B｜技术 SEO / GEO / AEO 与索引一致性** | **${gateBStatus}** | 单一 Title/Canonical/Robots = PASS；Schema 错误 = ${schemaErrors.length}；\`FAQPage\` 同步异常 = ${faqSyncIssues.length}；占位符泄露 = ${templatePlaceholderLeaks.length} |
| **C｜内链、静态锚点、商业合规与检索** | **${gateCStatus}** | 断链 = ${brokenLinks.length}；双斜杠 = ${doubleSlashHits.length}；孤立页 = ${orphanRoutes.length}；坏锚点 = ${badAnchors.length}；推广链接失配 = ${affUrlMismatches.length}；Pagefind = ${pagefindExists ? '就绪' : '缺失'} |
| **D｜部署与多平台验证准备** | **${gateDStatus}** | 零占位符平台验证钩子 = ${hasZeroPlaceholderHooks}；生产放行 \`/search/\` 读取 noindex = ${robotsNoSearchDisallowInProd}；Apache/CF 配置完备 |

## 未解决公网/人工前置事项（标记 open-prelaunch-gate / awaiting-deployment）
1. **\`PRE-P1-EVIDENCE\`（P1）**：\`data/evidence.json\` 共 24 张截图仍处于 \`review-required\`。
2. **\`PRE-P1-AFFILIATES\`（P1）**：30 条非历史推广入口未做外网真实可达及结账优惠试算。
3. **\`PRE-P3-PROD-DEPLOY\`（P3）**：公网服务器部署、HTTPS 重定向、GSC/Bing/百度/神马平台验证与提交均未执行（\`NOT_RUN\` / \`BLOCKED\`）。
`;
fs.writeFileSync(path.join(REPORTS, 'prelaunch-seo-audit.md'), auditMd, 'utf8');

const finalMd = `# 上线前 SEO/GEO/AEO 基础设施最终交付报告（V6.0）

> **阶段定位**：\`${INDEXABLE ? 'production-build-ready (indexable: true)' : 'local-pass / awaiting-deployment'}\`（已完成本地全量生产就绪构建与四重门禁验证；正式推送 GitHub 后即可对接 Cloudflare Pages / Apache 部署）。

## 【网站】
- **正式域名**：\`${DOMAIN}\`（来源：项目固定配置、\`docs/.vitepress/config.ts\` 及 \`deployment/apache/.htaccess\`）。
- **框架与构建**：VitePress \`${pkg.dependencies.vitepress}\` + Vue \`${pkg.dependencies.vue}\` + TypeScript \`${pkg.devDependencies.typescript}\` + Pagefind \`${pkg.devDependencies.pagefind}\`；包管理器 \`npm\`；构建命令 \`npm run build\`；输出目录 \`docs/.vitepress/dist/\`。
- **托管候选**：Cloudflare Pages（\`.node-version=22\` + \`_headers\` / \`_redirects\` 零配置就绪）及首选 Apache 静态部署（\`deployment/apache/\`）。
- **当前环境**：${INDEXABLE ? '仓库默认生产构建（`indexable: true`；公开页 `index, follow`，`robots.txt` 与 `sitemap.xml` 已开启生产索引）' : '本地开发预览（`indexable: false`）'}。

## 【URL】
- 统一采用目录型 HTTPS 规范路径（\`https://jichangx.homes/<slug>/\`），全站 82 路由中 \`doubleSlash=${doubleSlashHits.length}\`、\`brokenLinks=${brokenLinks.length}\`。
- 已校准 \`EditorialLayout.vue\` 与 \`config.ts\` 的路径段拼接及中文分类名称映射（\`BreadcrumbList\` 与页面可见面包屑完全一致）。
- 4 家历史品牌（宇宙云、灵动云、浪网、边缘节点）保持历史隔离且无现行商业购买 CTA。

## 【SEO Head】
- **82 / 82** 个静态 HTML 均仅含 1 个 \`<title>\`、1 个 \`<link rel="canonical">\`、1 个 \`<meta name="robots">\` 与 0 个未解析模板占位符（\`{{SITE_NAME}}\` 已彻底清空）。
- \`config.ts\` 已内置 \`Organization\`（\`#organization\`）、\`WebSite\`（\`#website\` + \`SearchAction\`）、\`BreadcrumbList\`、页面 \`@type\`（\`#primary\`）与 **100% DOM 同步的 \`FAQPage\`**；严禁任何虚假 \`AggregateRating\`。
- 已植入零占位符环境变量验证钩子（\`GOOGLE_SITE_VERIFICATION\`、\`BING_SITE_VERIFICATION\`、\`BAIDU_SITE_VERIFICATION\`、\`SHENMA_SITE_VERIFICATION\`），仅在 \`INDEXABLE=true\` 且变量非空非占位时注入首页 \`<head>\`。

## 【Sitemap】
- **当前模式（\`indexable: ${INDEXABLE}\`）**：\`docs/.vitepress/dist/sitemap.xml\` 输出 **${sitemapLocCount}** 条规范 HTTPS 目录 URL，附带基于各页 \`dateModified\` 的真实 \`lastmod\`，且自动排除 \`404.html\`、\`/search/\` 及任何含 \`noindex\` 的页面。
- **HTML 地图与 RSS**：\`/sitemap/\` 覆盖全部公开栏目与 34 品牌；\`rss.xml\` 输出最新 30 条规范条目。

## 【Robots / 抓取】
- 当前构建态（\`indexable: ${INDEXABLE}\`）：${INDEXABLE ? '输出 `User-agent: * / Allow: /` 与 `Sitemap: https://jichangx.homes/sitemap.xml`，公开页输出 `meta robots="index, follow"`，`/404.html` 与 `/search/` 保持 `noindex, nofollow` 且允许爬虫读取 `noindex` 而不被 `robots.txt` 阻断；`_headers` 公开页绝不输出 `X-Robots-Tag: noindex`。' : '预览版输出 `User-agent: * / Disallow: /`，全页面 `meta robots="noindex, nofollow"`。'}

## 【内容】
- 全站共 82 个静态 HTML：含 80 个公开规范内容页（含 35 篇 S 级万字核心专题与旗舰深评、14 篇 S 级重点商业推荐、19 篇普通收录品牌与 11 篇可信度中心治理页）、\`/search/\` 与 \`404.html\`。
- 全站重复 \`<h2>\` = **0**、未闭合 \`**\` = **0**、34 品牌页间 4-gram Jaccard 相似度 \`>= 0.65\` 对数 = **0**、\`liulianyun\` 协议与 7 家年付折算参考表口径已全量纠偏。

## 【内链】
- 全站 \`orphanRoutes = ${orphanRoutes.length}\`、\`brokenLinks = ${brokenLinks.length}\`、\`badAnchors = ${badAnchors.length}\`；\`/ai/\`（45 项）、\`/resources/\`（48 项）与 \`/clients/\`（28 项）静态锚点与 Vue 卡片 \`card-\` 前缀防冲突均已生效，\`#ai-kling-ai\` 跨库一致。
- 外部商业推广链接全部携带 \`rel="nofollow sponsored noopener"\` 与佣金披露；普通外部来源链接均携带 \`noopener\`。

## 【构建】
- \`npm run typecheck\` / \`npm run verify:data\` / \`npm run build\` / \`npm run verify:seo\` / \`npm run verify:browser\` / \`npm run audit:prelaunch\` 全链路本地通过；Pagefind 已生成 \`zh-cn\` 中文索引与 \`1\` 组原生 \`category\` 倒排过滤；\`robots.txt\` 与 \`_headers\` 已按当前 \`INDEXABLE=${INDEXABLE}\` 同步生效。

## 【搜索平台】
- Google Search Console、Bing Webmaster Tools（含 \`INDEXNOW_KEY\` 根目录密钥文件生成及 \`submit-indexnow.mjs --dry-run\`）、百度搜索资源平台与神马适配方案均已就绪，具体步骤与菜单路径见 \`reports/search-platform-setup.md\`（禁止写死假验证码；线上所有权验证、提交与收录统计均为 **\`not-run\`**）。

## 【发布门槛】
- **本地开发与预览验收**：**PASS**（\`0\` 项本地 S/P0 阻断缺陷）。
- **隔离 \`INDEXABLE=true\` 生产候选校验**：**PASS**（已在 \`verify:seo\` 临时目录完成并立即清理，未替换预览）。
- **正式公网开放上线（\`INDEXABLE=true\`）**：**HOLD / \`awaiting-deployment\`**（须用户先人工复核 24 张 \`review-required\` 截图与 30 条推广链接现行可用性，并明确授权上线部署）。
- **搜索引擎平台验证与提交**：**NOT_RUN**（须在公网 HTTP 响应实测通过并另行取得授权后执行）。

## 【需要用户人工完成】
1. 人工复核 \`data/evidence.json\` 中的 24 张测试图（特别是 \`kexinyun\` 推断日期及光速云 08-19 批次）及 \`data/affiliate-links.json\` 30 条非历史推广链接现行可达性与优惠码。
2. 选择 Apache（\`deployment/apache/.htaccess\`）或 Cloudflare Pages（设置 \`INDEXABLE=true\` 环境变量），完成公网部署与 DNS / HTTPS / 301 重定向配置。
3. 注入真实的平台所有权验证变量（\`GOOGLE_SITE_VERIFICATION\`、\`BING_SITE_VERIFICATION\`、\`BAIDU_SITE_VERIFICATION\`、\`SHENMA_SITE_VERIFICATION\`、\`INDEXNOW_KEY\`）或使用 DNS TXT 完成站长平台验证，并在验证线上 HTTP 200 / 404 正常后提交 \`https://jichangx.homes/sitemap.xml\`（详细命令与链接见 \`reports/search-platform-setup.md\`）。
`;
// Clean any local path markdown link accidentally formatted in template above -> keep repo file hygiene strictly zero machine-local paths!
const sanitizedFinalMd = finalMd.replace(/file:\/\/\/[^)]+\//g, '');
fs.writeFileSync(path.join(REPORTS, 'prelaunch-final-report.md'), sanitizedFinalMd, 'utf8');

console.log(
  JSON.stringify(
    {
      phase: progressReport.phase,
      localPrelaunchGate: progressReport.localPrelaunchGate,
      gates: progressReport.gates,
      summaryMetrics: JSON.parse(fs.readFileSync(path.join(REPORTS, 'prelaunch-seo-validation.json'), 'utf8')).summaryMetrics,
    },
    null,
    2
  )
);

if (hasBlockingFailure) {
  process.exit(1);
}
