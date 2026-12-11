#!/usr/bin/env node
/**
 * IndexNow submission tooling (defaults strictly to --dry-run).
 * Never posts externally unless BOTH `--live` AND `INDEXABLE !== 'false'` AND `INDEXNOW_KEY` are explicitly set.
 */
import fs from 'node:fs';
import path from 'node:path';

const REPO = process.cwd();
const HOST = 'jichangx.homes';
const INDEXABLE = process.env.INDEXABLE !== 'false';
const INDEXNOW_KEY = process.env.INDEXNOW_KEY || '';
const IS_LIVE = process.argv.includes('--live');
const SITEMAP_PATH = path.join(REPO, 'docs/.vitepress/dist/sitemap.xml');

if (!fs.existsSync(SITEMAP_PATH)) {
  console.error('sitemap.xml not found. Run npm run build first.');
  process.exit(1);
}

const sitemap = fs.readFileSync(SITEMAP_PATH, 'utf8');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

if (!IS_LIVE) {
  console.log(
    JSON.stringify(
      {
        mode: 'dry-run',
        host: HOST,
        indexableEnv: INDEXABLE,
        keyConfigured: Boolean(INDEXNOW_KEY),
        sitemapUrlCount: urls.length,
        sampleUrls: urls.slice(0, 5),
        note: 'Dry-run only. Zero external requests executed. Set INDEXNOW_KEY and pass --live when submitting real production updates.',
      },
      null,
      2
    )
  );
  process.exit(0);
}

if (!INDEXABLE) {
  console.error('Refused: INDEXABLE must be "true" before live IndexNow submission.');
  process.exit(1);
}
if (!INDEXNOW_KEY || INDEXNOW_KEY.length < 8) {
  console.error('Refused: valid INDEXNOW_KEY environment variable is required.');
  process.exit(1);
}
if (urls.length === 0) {
  console.error('Refused: sitemap.xml has 0 public URLs.');
  process.exit(1);
}

const payload = {
  host: HOST,
  key: INDEXNOW_KEY,
  keyLocation: `https://${HOST}/${INDEXNOW_KEY}.txt`,
  urlList: urls,
};

const resp = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
});
console.log('IndexNow live status:', resp.status, await resp.text());
