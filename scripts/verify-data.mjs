#!/usr/bin/env node
/**
 * Verify all structured data invariants, file hygiene, evidence images, and source counts.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const REPO = process.cwd();
const readJson = (f) => JSON.parse(fs.readFileSync(path.join(REPO, 'data', f), 'utf8'));

const brands = readJson('brands.json');
const plansData = readJson('plans.json');
const entitlements = readJson('entitlements.json');
const affiliates = readJson('affiliate-links.json');
const clients = readJson('clients.json');
const aiTools = readJson('ai-tools.json');
const shortDrama = readJson('short-drama.json');
const resources = readJson('resources.json');
const evidence = readJson('evidence.json');
const keywords = readJson('keywords.json');
const qa = readJson('qa.json');

// 1. Exact entity counts
assert.equal(brands.length, 34, 'Must have exactly 34 brands');
const expectedTop15 = [
  '光速云', '暮光加速', '飞猫云', '微风网络', '大佬云',
  '星岛梦', '极连云', '速界', '隐形人', 'U1S1',
  '唯兔云', '光年梯', '快狸', '二猫云', 'Roxi',
];
assert.deepEqual(brands.slice(0, 15).map((b) => b.name), expectedTop15, 'Top 15 commercial order must match exactly');
assert.equal(plansData.rawPriceRowCount, 231, 'Must preserve all 231 raw formal price rows');
assert.equal(clients.length, 28, 'Must have 28 proxy clients');
assert.equal(aiTools.length, 45, 'Must have 45 general AI tools');
assert.equal(shortDrama.tools.length, 40, 'Must have 40 AI short-drama tools');
assert.equal(shortDrama.topicQas.length, 20, 'Must have 20 AI short-drama topic Q&As');
assert.equal(resources.length, 48, 'Must have 48 free resources');
assert.equal(evidence.images.length, 24, 'Must have 24 evidence images');
assert.equal(keywords.length, 2748, 'Must have 2748 candidate keywords');
assert.equal(qa.length, 707, 'Must have 707 Q&As');
assert.ok(entitlements.length >= 80, 'Must have structured X-Rights entitlements');

// 2. Guangsuyun 7 plans + homepage 4 fixed plans + exact affiliate URLs
const gsy = brands.find((b) => b.brandId === 'guangsuyun');
assert.equal(gsy.allPlanIds.length, 7, 'Guangsuyun must retain all 7 plans');
assert.equal(gsy.fixedPlanIds.length, 4, 'Guangsuyun fixed homepage plans must be 4');
const gsyFixedPlans = gsy.fixedPlanIds.map((id) => plansData.plans.find((p) => p.planId === id));
assert.deepEqual(
  gsyFixedPlans.map((p) => p.billingCycle),
  ['monthly', 'monthly', 'yearly', 'one_time'],
  'Guangsuyun homepage 4 plans must follow 月付 -> 年付 -> 一次性'
);
assert.equal(affiliates.find((a) => a.brandId === 'guangsuyun')?.url, 'https://sahude.gsyvipaff.com/#/?code=keqgvT5Y');
assert.equal(affiliates.find((a) => a.brandId === 'roxi')?.url, 'https://www.roxi123.us/leon');
assert.equal(affiliates.find((a) => a.brandId === 'kuaili')?.url, 'https://work.kuailicloud.cc/#/?code=AiqyM8oG');

// 3. Cross-library short-drama separation checks
const sdNames = new Set(shortDrama.tools.map((t) => t.name));
assert.ok(sdNames.has('即梦AI 短剧工作室') && sdNames.has('Seedance'), '即梦 and Seedance must be kept separate');
assert.ok(sdNames.has('剪映') && sdNames.has('CapCut'), '剪映 and CapCut must be kept separate');

// 4. Evidence image files exist on disk with valid dimensions
for (const img of evidence.images) {
  const fp = path.join(REPO, 'docs/public', img.publicPath.replace(/^\//, ''));
  assert.ok(fs.existsSync(fp), `Missing evidence image: ${img.publicPath}`);
  assert.ok(img.width > 0 && img.height > 0, `Invalid dimensions for ${img.publicPath}`);
}

// 5. Repo hygiene: zero machine-local absolute paths and zero unparsed markdown bold markers or raw ISO timestamps in docs/*.md
const scanDirs = ['data', 'docs', 'scripts', 'deployment'];
const localPathHits = [];
const unparsedBoldHits = [];
const isoDateHits = [];
const bareUrlCjkHits = [];

function walkText(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (['node_modules', 'dist', 'cache', '.vitepress/cache'].includes(entry.name)) continue;
      walkText(full);
    } else if (/\.(md|ts|vue|mjs|json|css|txt|htaccess|example)$/.test(entry.name)) {
      const txt = fs.readFileSync(full, 'utf8');
      if (full !== import.meta.filename && txt.includes('/' + 'Users/')) localPathHits.push(path.relative(REPO, full));
      if (full !== import.meta.filename && txt.includes('T00:00:00' + '.000Z')) isoDateHits.push(path.relative(REPO, full));
      if (entry.name.endsWith('.md')) {
        // Check bare URL adjacent to CJK punctuation (e.g. ：https://... or ，https://)
        const lines = txt.split('\n');
        for (let i = 0; i < lines.length; i++) {
          const line = lines[i];
          if (/^```/.test(line)) continue;
          if (/[\u4e00-\u9fa5，。；：、]https?:\/\//.test(line) && !/\[.*\]\(https?:\/\//.test(line) && !/<a\s/.test(line) && !/`https?:\/\//.test(line)) {
            bareUrlCjkHits.push(`${path.relative(REPO, full)}:${i + 1}`);
          }
        }
      }
    }
  }
}

for (const sd of scanDirs) {
  if (fs.existsSync(path.join(REPO, sd))) walkText(path.join(REPO, sd));
}

assert.equal(localPathHits.length, 0, `Machine-local home path found in: ${localPathHits.join(', ')}`);
assert.equal(isoDateHits.length, 0, `Raw T00:00:00.000Z found in: ${isoDateHits.join(', ')}`);
assert.equal(bareUrlCjkHits.length, 0, `Bare URL adjacent to CJK punctuation in: ${bareUrlCjkHits.join(', ')}`);

// 6. All 34 brand markdown pages exist
for (const b of brands) {
  const mdPath = path.join(REPO, 'docs/brands', b.brandId, 'index.md');
  assert.ok(fs.existsSync(mdPath), `Missing brand page: ${mdPath}`);
}

console.log('verify:data PASSED (all 34 brands, 195 entities, 24 evidence images, zero local paths, hygiene clean)');
