#!/usr/bin/env node
/**
 * Prebuild pipeline:
 * 1) Validates presence of structured data JSON files
 * 2) Generates docs/public/robots.txt & docs/public/_headers & docs/public/_redirects
 *    matching process.env.INDEXABLE !== 'false' (defaults to indexable: true)
 */
import fs from 'node:fs';
import path from 'node:path';

const REPO = process.cwd();
const INDEXABLE = process.env.INDEXABLE !== 'false';
const DOMAIN = 'https://jichangx.homes';
const PUBLIC_DIR = path.join(REPO, 'docs/public');
fs.mkdirSync(PUBLIC_DIR, { recursive: true });

const requiredData = [
  'site-config.json',
  'brands.json',
  'plans.json',
  'entitlements.json',
  'affiliate-links.json',
  'clients.json',
  'ai-tools.json',
  'short-drama.json',
  'resources.json',
  'evidence.json',
  'sources.json',
  'keywords.json',
  'qa.json',
];

for (const f of requiredData) {
  const fp = path.join(REPO, 'data', f);
  if (!fs.existsSync(fp)) {
    throw new Error(`Missing required data file: data/${f}`);
  }
}

// 0. Generate slim UI JSON slices for bundle splitting (keeps full data/*.json untouched)
const GEN_DIR = path.join(REPO, 'docs/.vitepress/theme/generated');
fs.mkdirSync(GEN_DIR, { recursive: true });

const fullBrands = JSON.parse(fs.readFileSync(path.join(REPO, 'data/brands.json'), 'utf8'));
const slimBrands = fullBrands.map((b) => ({
  brandId: b.brandId,
  order: b.order,
  name: b.name,
  tier: b.tier,
  tierLabel: b.tierLabel,
  canonicalUrl: b.canonicalUrl,
  researchFocus: b.researchFocus,
  isHistorical: b.isHistorical,
  baseSummary: b.baseSummary,
  answerFirst: b.answerFirst,
  routes: b.routes,
  protocols: b.protocols,
  planCountDeduped: b.planCountDeduped,
  fixedPlanIds: b.fixedPlanIds,
  checkedAt: b.checkedAt,
}));
fs.writeFileSync(path.join(GEN_DIR, 'brands-ui.json'), JSON.stringify(slimBrands) + '\n', 'utf8');

const fullPlans = JSON.parse(fs.readFileSync(path.join(REPO, 'data/plans.json'), 'utf8'));
const slimPlans = {
  plans: fullPlans.plans.map((p) => ({
    planId: p.planId,
    brandId: p.brandId,
    brandName: p.brandName,
    name: p.name,
    amount: p.amount,
    approxMonthlyEquivalent: p.approxMonthlyEquivalent ?? null,
    billingCycle: p.billingCycle,
    trafficGb: p.trafficGb,
    rawTrafficText: p.rawTrafficText,
    rawPriceText: p.rawPriceText,
    trafficReset: p.trafficReset,
    discountNote: p.discountNote,
    saleStatus: p.saleStatus,
  })),
};
fs.writeFileSync(path.join(GEN_DIR, 'plans-ui.json'), JSON.stringify(slimPlans) + '\n', 'utf8');

// 1. robots.txt
// Note (V6.0 §07): Do NOT disallow /search/ in robots.txt while relying on noindex,nofollow on /search/,
// so crawlers can read the noindex directive instead of indexing blocked URLs; /search/ is excluded from sitemap.xml.
const robotsTxt = INDEXABLE
  ? `User-agent: *\nAllow: /\n\nSitemap: ${DOMAIN}/sitemap.xml\n`
  : `# Development preview default (indexable: false)\nUser-agent: *\nDisallow: /\n`;
fs.writeFileSync(path.join(PUBLIC_DIR, 'robots.txt'), robotsTxt, 'utf8');

// 2. Cloudflare Pages _headers
// Production mode NEVER includes X-Robots-Tag: noindex on public pages; dev mode applies noindex header.
const headersTxt = INDEXABLE
  ? `/*
  X-Frame-Options: SAMEORIGIN
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()

/robots.txt
  Cache-Control: public, max-age=300, must-revalidate
  Content-Type: text/plain; charset=utf-8

/sitemap.xml
  Cache-Control: public, max-age=0, must-revalidate
  Content-Type: application/xml; charset=utf-8

/rss.xml
  Cache-Control: public, max-age=0, must-revalidate
  Content-Type: application/xml; charset=utf-8

/assets/*
  Cache-Control: public, max-age=31536000, immutable

/images/*
  Cache-Control: public, max-age=2592000

/brand/*
  Cache-Control: public, max-age=2592000

/search/*
  X-Robots-Tag: noindex, nofollow
`
  : `/*
  X-Frame-Options: SAMEORIGIN
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  X-Robots-Tag: noindex, nofollow
`;
fs.writeFileSync(path.join(PUBLIC_DIR, '_headers'), headersTxt, 'utf8');

// 3. Cloudflare Pages _redirects (none needed yet, reserve clean file without wildcard 200 rewrite!)
const redirectsTxt = `# Canonical directory URLs only. Unknown routes intentionally fall through to 404.html (HTTP 404).\n`;
fs.writeFileSync(path.join(PUBLIC_DIR, '_redirects'), redirectsTxt, 'utf8');

console.log(`Prebuild complete (INDEXABLE=${INDEXABLE})`);
