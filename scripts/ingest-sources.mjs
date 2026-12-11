#!/usr/bin/env node
/**
 * Ingest all 9 master knowledge files and 24 real evidence screenshots into structured data/*.json
 * Zero machine-local paths are ever written into output JSON or repo files; pass paths via CLI flags.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i += 2) {
    if (argv[i]?.startsWith('--')) {
      args[argv[i].slice(2)] = argv[i + 1];
    }
  }
  return args;
}

const args = parseArgs(process.argv);
const REPO_ROOT = process.cwd();
const BRAND_DIR = args['brand-dir'] || path.resolve(REPO_ROOT, '..', '机场品牌信息');
const SPEEDTEST_DIR = args['speedtest-dir'] || path.resolve(REPO_ROOT, '..', '机场测速实测资料包_2026-08-11_发布整理版_V2');
const GSY_DIR = args['gsy-dir'] || path.resolve(REPO_ROOT, '..', '光速云测试图解锁图');

const DATA_DIR = path.join(REPO_ROOT, 'data');
const EVIDENCE_IMG_DIR = path.join(REPO_ROOT, 'docs', 'public', 'images', 'evidence');
fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(EVIDENCE_IMG_DIR, { recursive: true });

function readTxt(dir, filename) {
  return fs.readFileSync(path.join(dir, filename), 'utf8').replace(/\r\n/g, '\n');
}

function getImageDimensions(buf) {
  // PNG: bytes 16..24 are width, height big-endian uint32
  if (buf.length > 24 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20), format: 'png' };
  }
  // JPEG: scan SOF0/SOF2 markers
  if (buf.length > 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i < buf.length - 8) {
      if (buf[i] !== 0xff) break;
      const marker = buf[i + 1];
      const len = buf.readUInt16BE(i + 2);
      if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
        return { width: buf.readUInt16BE(i + 7), height: buf.readUInt16BE(i + 5), format: 'jpg' };
      }
      i += 2 + len;
    }
  }
  return { width: 1122, height: 1402, format: 'unknown' };
}

// =========================================================================
// 1. Site Config
// =========================================================================
const siteConfig = {
  domain: 'https://jichangx.homes',
  brandZh: '选机场',
  brandEn: 'XuanJichang',
  concept: 'X-Choice · 明智之选',
  positioning: '中文机场选购与产品价值研究门户',
  slogan: '选对机场，连接更自由。',
  subtitle: '看懂价格、比较权益、了解线路、明智选择。',
  visualTheme: 'Choice Journal · 现代消费科技杂志',
  language: 'zh-CN',
  flagshipBrandId: 'guangsuyun',
  telegramHandle: '@XXFF555333',
  telegramUrl: 'https://t.me/XXFF555333',
  indexableDefault: false,
  deploymentPrimary: 'apache',
  deploymentFallback: 'cloudflare-pages',
  disclosureText: '含推广链接，通过链接注册可能为本站带来佣金。商业推荐顺序不构成客观性能、稳定性或安全性排名。',
  generatedAt: '2026-12-11',
};

// =========================================================================
// 2. Parse V2.2 Brands + Plans + Affiliate Links + Guangsuyun Special File
// =========================================================================
const v22Raw = readTxt(BRAND_DIR, '推广机场品牌清单_SEO_GEO_AEO全品牌增强版_V2.2.txt');
const v22Lines = v22Raw.split('\n');
const gsyRaw = readTxt(BRAND_DIR, '主推光速云品牌信息.txt');

const indexTableRe = /^\|\s*(\d{2})\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*`?(\/brands\/([^/]+)\/)`?\s*\|\s*(\d+)\s*\|\s*([^|]+?)\s*\|$/;
const indexMap = new Map();
for (const line of v22Lines.slice(38, 78)) {
  const m = line.match(indexTableRe);
  if (m) {
    indexMap.set(Number(m[1]), {
      order: Number(m[1]),
      name: m[2].trim(),
      tierLabel: m[3].trim(),
      canonicalUrl: m[4].trim(),
      slug: m[5].trim(),
      archiveIndex: Number(m[6]),
      researchFocus: m[7].trim(),
    });
  }
}

const brandSectionStarts = [];
for (let i = 0; i < v22Lines.length; i++) {
  const m = v22Lines[i].match(/^## (0[1-9]|[12]\d|3[0-4])｜(.+)$/);
  if (m && !v22Lines[i].includes('品牌总索引')) {
    brandSectionStarts.push({ lineIdx: i, order: Number(m[1]), rawTitle: v22Lines[i] });
  }
}
const appAIdx = v22Lines.findIndex((l) => l.startsWith('## 附录 A'));

const brands = [];
const rawPriceRows = [];
const plans = [];
const affiliateLinks = [];
const allBrandKeywords = [];
const allBrandQa = [];
const brandFacts = [];

function parseBillingCycle(text) {
  const t = text || '';
  if (/永久|一次|不限时/.test(t)) return 'one_time';
  if (/两年|三年|多年/.test(t)) return 'multiyear';
  if (/半年/.test(t)) return 'semiannual';
  if (/季付|季度|90天/.test(t)) return 'quarterly';
  if (/年付|365天|每年|\/年/.test(t)) return 'yearly';
  if (/月付|30天|每月|\/月/.test(t)) return 'monthly';
  if (/日|每天|小时/.test(t)) return 'daily';
  if (/免费/.test(t)) return 'free';
  return 'unknown';
}

function parseNumber(str) {
  if (!str) return null;
  const m = str.replace(/,/g, '').match(/(\d+(?:\.\d+)?)/);
  return m ? Number(m[1]) : null;
}

function parseTrafficGb(str) {
  if (!str) return null;
  const s = str.replace(/,/g, '');
  const tb = s.match(/(\d+(?:\.\d+)?)\s*TB/i);
  if (tb) return Math.round(Number(tb[1]) * 1024 * 100) / 100;
  const gb = s.match(/(\d+(?:\.\d+)?)\s*(?:GB|G)/i);
  if (gb) return Number(gb[1]);
  return null;
}

function extractField(block, label) {
  const re = new RegExp(`\\*\\*${label}：\\*\\*\\s*(.+)`);
  const m = block.match(re);
  return m ? m[1].trim() : null;
}

function slugifyId(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

for (let idx = 0; idx < brandSectionStarts.length; idx++) {
  const start = brandSectionStarts[idx].lineIdx;
  const end = idx + 1 < brandSectionStarts.length ? brandSectionStarts[idx + 1].lineIdx : appAIdx;
  const order = brandSectionStarts[idx].order;
  const meta = indexMap.get(order);
  const sectionLines = v22Lines.slice(start, end);
  const sectionText = sectionLines.join('\n');

  const hIdx = sectionLines.findIndex((l) => l.startsWith('### H.'));
  const agText = sectionLines.slice(0, hIdx === -1 ? sectionLines.length : hIdx).join('\n');
  const hLines = hIdx === -1 ? [] : sectionLines.slice(hIdx);
  const hText = hLines.join('\n');

  // Extract A-G metadata
  const seoTitle = (agText.match(/- \*\*Title 候选：\*\*\s*(.+)/) || [])[1]?.trim() || `${meta.name}评测与套餐研究`;
  const h1 = (agText.match(/- \*\*H1 候选：\*\*\s*(.+)/) || [])[1]?.trim() || `${meta.name}品牌档案与评测`;
  const metaDesc = (agText.match(/- \*\*Meta Description 候选：\*\*\s*(.+)/) || [])[1]?.trim() || '';
  const answerFirst = (agText.match(/### B\. Answer-First[\s\S]*?\n\n([\s\S]*?)\n\n### C\./) || [])[1]?.trim() || '';

  // Extract C fact table
  const cBlock = (agText.match(/### C\. GEO[\s\S]*?\n([\s\S]*?)\n### D\./) || [])[1] || '';
  for (const row of cBlock.split('\n')) {
    const fm = row.match(/^\|\s*`([^`]+)`\s*\|\s*([^|]+)\|\s*([^|]+)\|\s*([^|]+)\|$/);
    if (fm) {
      brandFacts.push({
        factId: fm[1].trim(),
        brandId: meta.slug,
        relation: fm[2].trim(),
        value: fm[3].trim(),
        status: fm[4].trim(),
        sourceId: 'src-brands-v22',
      });
    }
  }

  // Extract D keywords (24 groups)
  const dBlock = (agText.match(/### D\. 关键词矩阵[\s\S]*?\n([\s\S]*?)\n### E\./) || [])[1] || '';
  for (const row of dBlock.split('\n')) {
    const km = row.match(/^\|\s*([^|]+)\|\s*([^|]+)\|\s*([^|]+)\|$/);
    if (km && !km[1].includes('搜索意图') && !km[1].includes('---')) {
      const kws = km[2].split(/[、，,]/).map((s) => s.trim()).filter(Boolean);
      for (const kw of kws) {
        allBrandKeywords.push({
          keyword: kw,
          source: 'src-brands-v22',
          researchedAt: '2026-12-09',
          language: 'zh-CN',
          region: 'CN',
          searchIntent: km[1].trim(),
          priority: order <= 15 ? 'P2' : 'P4',
          targetAudience: '机场选购及品牌检索用户',
          decisionStage: /商业|交易|评测|比较/.test(km[1]) ? 'consideration' : 'awareness',
          entityIds: [meta.slug],
          cluster: 'brands',
          canonicalUrl: meta.canonicalUrl,
          sectionAnchor: km[3].includes('#') ? km[3].replace(/`/g, '').trim() : '',
          contentGap: '已规划品牌专题章节覆盖',
          inboundLinks: ['/brands/', '/recommend/'],
          outboundLinks: ['/entitlements/', '/checklist/', '/tools/value/'],
          conversionEntry: order <= 15 ? affiliateLinks.find((a) => a.brandId === meta.slug)?.url || meta.canonicalUrl : meta.canonicalUrl,
          volume: 'unknown',
          status: 'mapped',
          updatedAt: '2026-12-11',
        });
      }
    }
  }

  // Extract F Q&As (6 per brand)
  const fBlock = (agText.match(/### F\. AEO[\s\S]*?\n([\s\S]*?)\n### G\./) || [])[1] || '';
  const qaMatches = [...fBlock.matchAll(/\*\*Q(\d+)\.\s*([^\n*]+)\*\*\s*\n([\s\S]*?)(?=\n\*\*Q|\s*$)/g)];
  const brandQas = [];
  for (const qm of qaMatches) {
    const qaObj = {
      questionId: `${meta.slug}-q${qm[1]}`,
      entityId: meta.slug,
      category: 'brand',
      question: qm[2].trim(),
      answer: qm[3].trim().replace(/\n+/g, ' '),
      canonicalUrl: meta.canonicalUrl,
      sourceId: 'src-brands-v22',
      status: 'verified_against_source',
    };
    brandQas.push(qaObj);
    allBrandQa.push(qaObj);
  }

  // Extract H raw data: URLs, promo codes, base summary, price table rows
  const urlsInH = [...new Set((hText.match(/https?:\/\/[^\s`\)\]>\"'，。；]+/g) || []))];
  let primaryUrl = urlsInH[0] || null;
  // Clean known broken double-https for kuaili while preserving raw candidate
  if (meta.slug === 'kuaili') {
    primaryUrl = urlsInH.find((u) => !u.startsWith('https://https://')) || primaryUrl;
  }

  const baseDataLine = (hText.match(/\*\*基础数据\*\*[：:]\s*(.+)/) || [])[1]?.trim() || '';
  const launchYearMatch = baseDataLine.match(/(20\d{2})年/);
  const promoMatch = baseDataLine.match(/优惠码\s*`?([A-Za-z0-9_-]+)`?/) || hText.match(/优惠码[：:]\s*`?([A-Za-z0-9_-]+)`?/);
  const rawPromoCode = promoMatch ? promoMatch[1] : null;
  const isHistorical = /宇宙云|灵动云|浪网|边缘节点/.test(meta.name);

  // Extract price table rows in H (strictly all lines starting with | containing ¥)
  let brandRawRowCount = 0;
  const brandPlans = [];
  for (let li = 0; li < hLines.length; li++) {
    const line = hLines[li];
    if (line.startsWith('|') && line.includes('¥')) {
      brandRawRowCount++;
      const cols = line.split('|').slice(1, -1).map((c) => c.trim());
      const rawIdx = rawPriceRows.length + 1;
      rawPriceRows.push({
        rawRowId: `raw-price-${String(rawIdx).padStart(3, '0')}`,
        brandId: meta.slug,
        brandName: meta.name,
        sourceLine: start + (hIdx === -1 ? 0 : hIdx) + li + 1,
        cols,
        rawLine: line,
      });

      // Parse structured plan from columns (handle 4, 5, or 6+ col tables)
      const planName = cols[0] || `套餐 ${brandRawRowCount}`;
      let cycleCol = cols[1] || '';
      let priceCol = cols.find((c) => c.includes('¥')) || '';
      let trafficCol = cols.find((c, ci) => ci >= 2 && /(GB|G|TB|不限|未知)/i.test(c) && !c.includes('¥')) || cols[3] || '';
      let resetCol = cols[4] || '';
      let deviceCol = cols[5] || '';
      if (cols.length >= 6 && cols[1].includes('¥')) {
        priceCol = cols[1];
        cycleCol = cols[2];
        trafficCol = cols[3];
      }
      const amount = parseNumber(priceCol);
      const billingCycle = parseBillingCycle(`${planName} ${cycleCol} ${priceCol}`);
      const trafficGb = parseTrafficGb(trafficCol);
      const planSlug = slugifyId(`${meta.slug}-${planName}-${billingCycle}-${brandRawRowCount}`);
      const saleStatus = isHistorical
        ? 'historical'
        : /限时|限量|特惠/.test(planName)
          ? 'limited_or_unverified'
          : 'vendor_listed_unverified';

      const planObj = {
        planId: planSlug,
        brandId: meta.slug,
        brandName: meta.name,
        name: planName,
        amount,
        currency: 'CNY',
        rawPriceText: priceCol,
        billingCycle,
        rawCycleText: cycleCol || null,
        trafficGb,
        rawTrafficText: trafficCol || null,
        trafficReset: resetCol || (billingCycle === 'one_time' ? '一次性总流量（不重置）' : billingCycle === 'monthly' || billingCycle === 'yearly' ? '按月重置（以品牌规则为准）' : null),
        multiplier: null,
        validity: billingCycle === 'yearly' ? '365天' : billingCycle === 'monthly' ? '30天' : billingCycle === 'quarterly' ? '90天' : billingCycle === 'one_time' ? '一次性有效（不代表品牌永久运营）' : null,
        deviceLimit: deviceCol || null,
        discountNote: null,
        saleStatus,
        sourceId: 'src-brands-v22',
        sourceLine: start + (hIdx === -1 ? 0 : hIdx) + li + 1,
        checkedAt: '2026-12-09',
      };
      brandPlans.push(planObj);
    }
  }

  // Extract bullet features & limitations from H
  const bullets = [...hText.matchAll(/^- (.+)$/gm)].map((m) => m[1].trim());
  const routes = [];
  if (/IEPL/i.test(sectionText)) routes.push('IEPL');
  if (/IPLC/i.test(sectionText)) routes.push('IPLC');
  if (/BGP/i.test(sectionText)) routes.push('BGP');
  if (/中转/.test(sectionText)) routes.push('中转');
  if (/直连/.test(sectionText)) routes.push('直连');

  const protocols = [];
  if (/VLESS/i.test(sectionText)) protocols.push('VLESS');
  if (/VMess/i.test(sectionText)) protocols.push('VMess');
  if (/Trojan/i.test(sectionText)) protocols.push('Trojan');
  if (/Shadowsocks|\bSS\b/i.test(sectionText)) protocols.push('Shadowsocks');
  if (/Hysteria\s*2/i.test(sectionText)) protocols.push('Hysteria 2');

  const hasProprietaryClient = /自研客户端|专属客户端|定制客户端/.test(hText);
  const hasThirdPartySub = /第三方订阅|通用订阅|Clash|Shadowrocket/.test(hText) && !/仅限一次性/.test(hText)
    ? 'supported_per_vendor_doc'
    : /第三方订阅仅限一次性/.test(hText)
      ? 'one_time_plan_only'
      : 'unknown';

  // For brands without full plan tables (12 brands), extract summary entry-level reference plan without inventing missing totals
  if (brandPlans.length === 0 && baseDataLine) {
    const mMonthly = baseDataLine.match(/(\d+(?:\.\d+)?)元\/月\s*(\d+(?:\.\d+)?)GB/);
    const mYearlyAvg = baseDataLine.match(/年付约?\s*(\d+(?:\.\d+)?)元\/月\s*(\d+(?:\.\d+)?)GB/);
    if (mMonthly) {
      brandPlans.push({
        planId: `${meta.slug}-entry-monthly`,
        brandId: meta.slug,
        brandName: meta.name,
        name: `${meta.name}·入门月付参考档`,
        amount: Number(mMonthly[1]),
        currency: 'CNY',
        rawPriceText: `¥${mMonthly[1]}/月`,
        billingCycle: 'monthly',
        rawCycleText: '月付（基础摘要）',
        trafficGb: Number(mMonthly[2]),
        rawTrafficText: `${mMonthly[2]}GB/月`,
        trafficReset: '按月重置',
        multiplier: null,
        validity: '30天',
        deviceLimit: null,
        discountNote: rawPromoCode ? `资料记录优惠码 ${rawPromoCode}` : null,
        saleStatus: isHistorical ? 'historical' : 'summary_only_full_table_missing',
        sourceId: 'src-brands-v22',
        sourceLine: start + 1,
        checkedAt: '2026-12-09',
      });
    } else if (mYearlyAvg) {
      brandPlans.push({
        planId: `${meta.slug}-entry-yearly-ref`,
        brandId: meta.slug,
        brandName: meta.name,
        name: `${meta.name}·年付折算参考档`,
        amount: null, // Explicitly null! V2.2 prohibits auto-computing actual yearly total from approx monthly average
        approxMonthlyEquivalent: Number(mYearlyAvg[1]),
        currency: 'CNY',
        rawPriceText: `年付折合约${mYearlyAvg[1]}元/月（实际年付总额未提供）`,
        billingCycle: 'yearly',
        rawCycleText: '年付折算参考（总额未知）',
        trafficGb: Number(mYearlyAvg[2]),
        rawTrafficText: `${mYearlyAvg[2]}GB/月`,
        trafficReset: '按月重置（以品牌资料为准）',
        multiplier: null,
        validity: '年付（总价待核实）',
        deviceLimit: null,
        discountNote: rawPromoCode ? `资料记录优惠码 ${rawPromoCode}` : null,
        saleStatus: isHistorical ? 'historical' : 'summary_only_total_price_missing',
        sourceId: 'src-brands-v22',
        sourceLine: start + 1,
        checkedAt: '2026-12-09',
      });
    }
  }

  // Deduplicate exact identical plan entries within a brand if any, preserving distinct billing cycles
  const seenPlanKeys = new Set();
  const dedupedBrandPlans = [];
  for (const p of brandPlans) {
    const key = `${p.name}|${p.billingCycle}|${p.amount}|${p.trafficGb}`;
    if (!seenPlanKeys.has(key)) {
      seenPlanKeys.add(key);
      dedupedBrandPlans.push(p);
      plans.push(p);
    }
  }

  // Select fixed representative plans strictly in 月付 -> 年付 -> 一次性 order (homepage flagship gets exact 4)
  let fixedPlanIds = [];
  if (meta.slug === 'guangsuyun') {
    // Ensure Guangsuyun plans match exact 7-plan specs and homepage 4-plan order: 极速版 -> 量子版 -> 轻量版 -> 147永久
    const pJisu = dedupedBrandPlans.find((p) => p.name.includes('极速版'));
    const pLiangzi = dedupedBrandPlans.find((p) => p.name.includes('量子版'));
    const pQingliang = dedupedBrandPlans.find((p) => p.name.includes('轻量版'));
    const p147 = dedupedBrandPlans.find((p) => p.name.includes('147'));
    fixedPlanIds = [pJisu?.planId, pLiangzi?.planId, pQingliang?.planId, p147?.planId].filter(Boolean);
    // Annotate exact Guangsuyun details from 主推光速云品牌信息.txt
    for (const p of dedupedBrandPlans) {
      p.multiplier = p.name.includes('极速版') ? '1x（资料注明全节点×1）' : null;
      if (p.name.includes('定制')) {
        p.deviceLimit = '不限客户端数量，多端同时在线无门槛（定制版资料）';
        p.discountNote = '半年9折 / 年付8折 / 两年75折 / 三年7折（资料注明）';
        p.dedicatedIpNote = '独享原生 IP / 独立带宽（按需独立部署）';
      } else if (p.name.includes('极速版')) {
        p.deviceLimit = '不限设备（品牌资料记载，同时在线规则待核验）';
        p.discountNote = '半年9折 / 年付8折 / 两年75折 / 三年7折（资料注明）';
      } else if (p.name.includes('轻量版') || p.name.includes('147')) {
        p.deviceLimit = '不限设备（品牌资料记载，同时在线规则待核验）';
        p.discountNote = '品牌资料注明不打折';
      } else {
        p.deviceLimit = '部分套餐不限设备（具体套餐条款以官网为准）';
      }
    }
  } else {
    const monthly = dedupedBrandPlans.filter((p) => p.billingCycle === 'monthly').slice(0, 2);
    const yearly = dedupedBrandPlans.filter((p) => p.billingCycle === 'yearly').slice(0, 1);
    const oneTime = dedupedBrandPlans.filter((p) => p.billingCycle === 'one_time').slice(0, 1);
    const quarterly = dedupedBrandPlans.filter((p) => p.billingCycle === 'quarterly').slice(0, 1);
    const combined = [...monthly, ...yearly, ...oneTime];
    if (combined.length < 3) {
      for (const extra of [...quarterly, ...dedupedBrandPlans]) {
        if (!combined.includes(extra) && combined.length < 4) combined.push(extra);
      }
    }
    fixedPlanIds = combined.slice(0, 4).map((p) => p.planId);
  }

  affiliateLinks.push({
    brandId: meta.slug,
    brandName: meta.name,
    commercialOrder: order,
    isRecommended: order <= 15,
    isHistorical,
    url: isHistorical ? null : primaryUrl,
    rawUrls: urlsInH,
    promoCode: rawPromoCode,
    linkStatus: isHistorical
      ? 'historical_disabled_for_cta'
      : primaryUrl
        ? 'verbatim_preserved_unverified_live'
        : 'missing',
    rel: 'nofollow sponsored noopener',
    target: '_blank',
    disclosure: siteConfig.disclosureText,
    sourceId: 'src-brands-v22',
  });

  brands.push({
    brandId: meta.slug,
    order,
    name: meta.name,
    tier: order === 1 ? 'flagship' : order <= 15 ? 'recommended' : 'listed',
    tierLabel: meta.tierLabel,
    canonicalUrl: meta.canonicalUrl,
    archiveIndex: meta.archiveIndex,
    researchFocus: meta.researchFocus,
    launchYear: launchYearMatch ? Number(launchYearMatch[1]) : null,
    isHistorical,
    baseSummary: baseDataLine,
    seoTitle,
    h1,
    metaDescription: metaDesc,
    answerFirst,
    routes,
    protocols,
    hasProprietaryClient,
    thirdPartySubStatus: hasThirdPartySub,
    promoCode: rawPromoCode,
    planCountRaw: brandRawRowCount,
    planCountDeduped: dedupedBrandPlans.length,
    fixedPlanIds,
    allPlanIds: dedupedBrandPlans.map((p) => p.planId),
    bullets: bullets.slice(0, 14),
    qas: brandQas,
    sourceLineStart: start + 1,
    sourceLineEnd: end,
    evidenceStatus: 'vendor_reported',
    checkedAt: '2026-12-09',
  });
}

// =========================================================================
// 3. Build X-Rights Entitlements (data/entitlements.json)
// =========================================================================
const entitlements = [];
for (const b of brands) {
  const bPlans = plans.filter((p) => p.brandId === b.brandId);
  const firstPlan = bPlans[0] || null;
  // Brand-level summary entitlement + per-plan specific entitlements for Guangsuyun & Roxi & key plans
  const targetPlans = b.brandId === 'guangsuyun' ? bPlans : bPlans.slice(0, 3);
  for (const p of targetPlans) {
    const isGsyCustom = b.brandId === 'guangsuyun' && p.name.includes('定制');
    const isRoxiSvip = b.brandId === 'roxi' && p.name.includes('SVIP');
    const isRoxiVip = b.brandId === 'roxi' && p.name.includes('VIP') && !p.name.includes('SVIP');
    entitlements.push({
      entitlementId: `ent-${p.planId}`,
      brandId: b.brandId,
      brandName: b.name,
      planId: p.planId,
      planName: p.name,
      scope: b.brandId === 'guangsuyun' || b.brandId === 'roxi' ? 'plan_specific' : 'brand_and_plan_mixed',
      billingCycle: p.billingCycle,
      trafficQuota: p.rawTrafficText || (p.trafficGb ? `${p.trafficGb}GB` : null),
      trafficReset: p.trafficReset || null,
      trafficMultiplier: b.brandId === 'guangsuyun' && p.name.includes('极速版') ? '1x（全节点×1）' : b.brandId === 'xingdaomeng' ? '1x（资料记载1倍流量）' : null,
      validityPeriod: p.validity || null,
      deviceLimit: isGsyCustom
        ? '不限客户端数量'
        : b.brandId === 'guangsuyun'
          ? '不限设备（仅部分套餐资料明确，以官网为准）'
          : isRoxiSvip
            ? '5 台（含路由）'
            : isRoxiVip
              ? '3 台（含路由）'
              : p.deviceLimit || null,
      simultaneousConnections: isGsyCustom
        ? '多端同时在线无门槛（定制版资料）'
        : isRoxiSvip
          ? '5 台同时在线'
          : isRoxiVip
            ? '3 台同时在线'
            : null,
      officialClient: b.hasProprietaryClient ? '有自研/专属客户端（品牌资料）' : null,
      thirdPartyClient:
        b.thirdPartySubStatus === 'supported_per_vendor_doc'
          ? '支持第三方订阅（品牌资料）'
          : b.thirdPartySubStatus === 'one_time_plan_only'
            ? '仅限一次性套餐支持第三方订阅'
            : null,
      subscriptionFormat: b.thirdPartySubStatus === 'supported_per_vendor_doc' ? 'Clash / Shadowrocket 等（依官网格式为准）' : null,
      protocol: b.protocols.length ? b.protocols.join(' / ') : null,
      routeType: isGsyCustom
        ? '全 IPLC 专线独立部署（定制版）'
        : b.routes.length
          ? b.routes.join(' / ')
          : null,
      dedicatedIP: isGsyCustom ? '独享原生 IP（定制版按需开通）' : isRoxiSvip ? '独享原生家宽（SVIP宣传）' : null,
      sharedIP: isGsyCustom ? '不适用（定制版为独享）' : '常规节点一般为共享出口（以实测/服务商为准）',
      bandwidthSpecification: isGsyCustom || (b.brandId === 'guangsuyun' && (p.name.includes('极速版') || p.name.includes('147')))
        ? '单节点最高 2.5Gbps 标称规格'
        : isRoxiSvip
          ? '1000M 标称规格'
          : isRoxiVip
            ? '500M 标称规格'
            : null,
      regionCoverage: b.brandId === 'guangsuyun'
        ? '香港×20、台湾×5、日本×10、新加坡×10、美国×10、马来西亚×2及英法德土泰巴等'
        : null,
      trialConditions: b.brandId === 'roxi' ? '提供免费套餐档（每日限额及完整条款未核验）' : null,
      refundConditions: b.brandId === 'roxi' ? '提及 48 小时退款政策（完整适用条件未提供）' : null,
      renewalConditions: p.billingCycle === 'yearly' || p.billingCycle === 'monthly' ? '周期续费价格及折扣沿用条件未独立核验' : '一次性总流量不涉及周期续费',
      discountConditions: p.discountNote || (b.promoCode ? `资料提及优惠码 ${b.promoCode}（适用套餐待核验）` : null),
      sourceId: 'src-brands-v22',
      checkedAt: '2026-12-09',
      evidenceStatus: b.isHistorical ? 'historical' : 'vendor_reported',
    });
  }
}

// =========================================================================
// 4. Parse 28 Proxy Clients (data/clients.json)
// =========================================================================
const clientsRaw = readTxt(BRAND_DIR, '通用机场代理客户端大全与SEO_GEO_AEO知识库_V2.0.txt');
const clientBlocks = clientsRaw.split(/(?=^04\.\d{2}｜)/m).filter((b) => /^04\.\d{2}｜/.test(b));
const clients = [];
const allClientQa = [];
const allClientKeywords = [];

for (const blk of clientBlocks) {
  const header = blk.split('\n')[0].trim();
  const [, rawTitle] = header.split('｜');
  const getLine = (prefix) => {
    const m = blk.match(new RegExp(`^${prefix}[：:](.+)$`, 'm'));
    return m ? m[1].trim() : null;
  };
  const clientId = getLine('客户端ID') || slugifyId(rawTitle);
  const name = getLine('名称/别名') || rawTitle.trim();
  const platformStr = getLine('平台范围') || '';
  const platforms = platformStr.split(/[、,，/]/).map((s) => s.trim()).filter(Boolean);
  const officialUrl = getLine('官方项目/产品入口');
  const checkNote = getLine('资料检查');
  const facts = getLine('功能事实与更新');
  const focus = getLine('独立研究方向');
  const answerFirst = getLine('Answer-First介绍');
  const seoTitle = getLine('SEO Title');
  const h1 = getLine('H1');
  const metaDesc = getLine('Meta Description');
  const canonicalUrl = (getLine('建议Canonical路径') || `/clients/${clientId}/`).replace(/（.*$/, '').trim();
  const kwLine = getLine('搜索关键词（12组候选）') || '';
  const kws = kwLine.split(/[；;、]/).map((s) => s.trim()).filter(Boolean);

  for (const kw of kws) {
    allClientKeywords.push({
      keyword: kw,
      source: 'src-clients-v20',
      researchedAt: '2026-12-09',
      language: 'zh-CN',
      region: 'CN',
      searchIntent: '技术与软件信息',
      priority: 'P3',
      targetAudience: '客户端安装及配置用户',
      decisionStage: 'usage',
      entityIds: [clientId],
      cluster: 'clients',
      canonicalUrl: '/clients/',
      sectionAnchor: `#client-${clientId}`,
      contentGap: '已入客户端知识库与兼容性矩阵',
      inboundLinks: ['/clients/', '/compatibility/'],
      outboundLinks: ['/guides/', '/diagnostics/'],
      conversionEntry: '/clients/',
      volume: 'unknown',
      status: 'mapped',
      updatedAt: '2026-12-11',
    });
  }

  const qaMatches = [...blk.matchAll(/AEO问答([一二三])[：:]\s*([^\n]+)\n答[：:]\s*([^\n]+)/g)];
  const cQas = qaMatches.map((m, i) => {
    const obj = {
      questionId: `${clientId}-q${i + 1}`,
      entityId: clientId,
      category: 'client',
      question: m[2].trim(),
      answer: m[3].trim(),
      canonicalUrl: clientId === 'clash-verge-rev' ? '/clients/clash-verge-rev/' : '/clients/',
      sourceId: 'src-clients-v20',
      status: 'verified_against_source',
    };
    allClientQa.push(obj);
    return obj;
  });

  // Infer cores & protocols conservatively from facts + focus only
  const textForTech = `${facts || ''} ${focus || ''}`;
  const cores = [];
  if (/Mihomo|ClashMeta|Clash\.Meta/i.test(textForTech)) cores.push('Mihomo');
  if (/sing-box/i.test(textForTech)) cores.push('sing-box');
  if (/Xray/i.test(textForTech)) cores.push('Xray');
  if (/Clash/i.test(textForTech) && cores.length === 0) cores.push('Clash系内核');

  const configFormats = [];
  if (/YAML|Clash/i.test(textForTech)) configFormats.push('Clash YAML');
  if (/sing-box JSON|JSON/i.test(textForTech)) configFormats.push('sing-box JSON');

  const isPaidApp = /付费|App Store.*购买|商业软件|内购|Surge/i.test(`${name} ${facts || ''} ${checkNote || ''}`);

  clients.push({
    clientId,
    name,
    platforms,
    officialUrl,
    checkNote,
    facts,
    focus,
    answerFirst,
    seoTitle,
    h1,
    metaDesc,
    canonicalUrl,
    cores: cores.length ? cores : null,
    configFormats: configFormats.length ? configFormats : null,
    licenseType: isPaidApp ? '付费软件/商业授权（以商店实际定价为准）' : '开源或免费客户端（以官方发布页许可为准）',
    maintenanceStatus: /归档|停止|已迁移/i.test(facts || '') ? '历史或迁移状态（见说明）' : '参考官方仓库发布状态',
    qas: cQas,
    sourceId: 'src-clients-v20',
    checkedAt: '2026-12-09',
  });
}

// =========================================================================
// 5. Parse 45 General AI Tools (data/ai-tools.json)
// =========================================================================
const aiRaw = readTxt(BRAND_DIR, '通用AI工具大全与SEO_GEO_AEO知识库_V1.0.txt');
const aiBlocks = aiRaw.split(/(?=^===== AI-\d{3}｜)/m).filter((b) => /^===== AI-\d{3}｜/.test(b));
const aiTools = [];
const allAiKeywords = [];
const allAiQa = [];

for (const blk of aiBlocks) {
  const firstLine = blk.split('\n')[0];
  const hdrM = firstLine.match(/^===== (AI-\d{3})｜(.+?) =====$/);
  const code = hdrM ? hdrM[1] : '';
  const name = hdrM ? hdrM[2].trim() : '';
  const getField = (k) => {
    const m = blk.match(new RegExp(`^${k}[：:](.+)$`, 'm'));
    return m ? m[1].trim() : null;
  };
  const entityId = getField('实体ID') || slugifyId(name);
  const category = getField('分类');
  const provider = getField('提供方');
  const officialUrl = getField('入口');
  const status = getField('状态');
  const sources = (getField('来源') || '').split(/[;；]/).map((s) => s.trim()).filter(Boolean);
  const seoTitle = getField('Title');
  const h1 = getField('H1');
  const desc = getField('Description');
  const answerFirst = (blk.match(/B｜Answer-First原创介绍\n([\s\S]*?)\n\nC｜GEO/) || [])[1]?.trim() || desc;
  const kwStr = getField('关键词候选（12组）') || '';
  const kws = kwStr.split(/[、,，;；]/).map((s) => s.trim()).filter(Boolean);
  const isHistorical = /历史档案/.test(`${name} ${status || ''}`);

  for (const kw of kws) {
    allAiKeywords.push({
      keyword: kw,
      source: 'src-ai-v10',
      researchedAt: '2026-12-09',
      language: 'zh-CN',
      region: 'CN',
      searchIntent: 'AI工具研究',
      priority: 'P4',
      targetAudience: 'AI工具及办公用户',
      decisionStage: 'awareness',
      entityIds: [entityId],
      cluster: 'ai-tools',
      canonicalUrl: '/ai/',
      sectionAnchor: `#${entityId}`,
      contentGap: '已入AI工具知识库目录与实体映射',
      inboundLinks: ['/ai/'],
      outboundLinks: ['/scenarios/'],
      conversionEntry: '/ai/',
      volume: 'unknown',
      status: 'mapped',
      updatedAt: '2026-12-11',
    });
  }

  // Extract Q&As in AI block (handles Q1：... \n A：... or A1：...)
  const qaMatches = [...blk.matchAll(/Q(\d+)[：:]\s*([^\n]+)\n(?:A\1?|答)[：:]\s*([^\n]+)/g)];
  const tQas = qaMatches.map((m) => {
    const obj = {
      questionId: `${entityId}-q${m[1]}`,
      entityId,
      category: 'ai-tool',
      question: m[2].trim(),
      answer: m[3].trim(),
      canonicalUrl: '/ai/',
      sourceId: 'src-ai-v10',
      status: 'verified_against_source',
    };
    allAiQa.push(obj);
    return obj;
  });

  aiTools.push({
    code,
    entityId,
    name,
    category,
    provider,
    officialUrl,
    status,
    isHistorical,
    sources,
    seoTitle,
    h1,
    description: desc,
    answerFirst,
    canonicalUrl: `/ai/#${entityId}`,
    accountRequirement: '需独立遵守提供方账户、地区及合规条款（与机场订阅无必然绑定）',
    pricingStatus: '官方实际套餐、免费额度及API费用以官方最新公布为准（本站未执行付费测试）',
    qas: tQas,
    sourceId: 'src-ai-v10',
    checkedAt: '2026-12-09',
  });
}

// =========================================================================
// 6. Parse 40 AI Short Drama Tools + 20 Topic QAs (data/short-drama.json)
// =========================================================================
const sdRaw = readTxt(BRAND_DIR, '通用AI短剧与AI漫剧制作大全及SEO_GEO_AEO知识库 V1.0.txt');
const sdBlocks = sdRaw.split(/(?=^SD-\d{3}｜)/m).filter((b) => /^SD-\d{3}｜/.test(b));
const shortDramaTools = [];
const allSdKeywords = [];
const allSdQa = [];

// Explicit cross-library deduplication map (strictly separate distinct products: 即梦 != Seedance, Flow != Veo, 剪映 != CapCut)
const CROSS_LIB_MAP = new Map([
  ['ChatGPT', { id: 'ai-chatgpt', url: '/ai/#ai-chatgpt' }],
  ['Claude', { id: 'ai-claude', url: '/ai/#ai-claude' }],
  ['Gemini', { id: 'ai-gemini', url: '/ai/#ai-gemini' }],
  ['DeepSeek', { id: 'ai-deepseek', url: '/ai/#ai-deepseek' }],
  ['Kimi', { id: 'ai-kimi', url: '/ai/#ai-kimi' }],
  ['豆包', { id: 'ai-doubao', url: '/ai/#ai-doubao' }],
  ['Midjourney', { id: 'ai-midjourney', url: '/ai/#ai-midjourney' }],
  ['ChatGPT Image', { id: 'ai-chatgpt-image', url: '/ai/#ai-chatgpt-image' }],
  ['Adobe Firefly', { id: 'ai-adobe-firefly', url: '/ai/#ai-adobe-firefly' }],
  ['Canva', { id: 'ai-canva-ai', url: '/ai/#ai-canva-ai' }],
  ['FLUX', { id: 'ai-flux', url: '/ai/#ai-flux' }],
  ['可灵AI Kling', { id: 'ai-kling', url: '/ai/#ai-kling' }],
  ['Runway', { id: 'ai-runway', url: '/ai/#ai-runway' }],
  ['Google Flow / Veo', { id: 'ai-google-flow', url: '/ai/#ai-google-flow', distinctionNote: 'Google Flow 为视频工作流界面，Veo 为底层视频模型，两者独立区分' }],
  ['即梦AI 短剧工作室', { id: 'ai-jimeng', url: '/ai/#ai-jimeng', distinctionNote: '即梦AI为创作工作室与平台，Seedance为视频生成模型，不因名称相关错误合并' }],
  ['ElevenLabs', { id: 'ai-elevenlabs', url: '/ai/#ai-elevenlabs' }],
  ['Suno', { id: 'ai-suno', url: '/ai/#ai-suno' }],
  ['Udio', { id: 'ai-udio', url: '/ai/#ai-udio' }],
]);

for (const blk of sdBlocks) {
  const firstLine = blk.split('\n')[0];
  const m = firstLine.match(/^(SD-\d{3})｜(.+)$/);
  const code = m ? m[1] : '';
  const name = m ? m[2].trim() : '';
  const getField = (k) => {
    const fm = blk.match(new RegExp(`^${k}[：:](.+)$`, 'm'));
    return fm ? fm[1].trim() : null;
  };
  const rawEntityId = (getField('实体ID') || slugifyId(name)).replace(/（.*$/, '').trim();
  const catLine = getField('分类') || '';
  const [catPart, prodTypePart] = catLine.split(/[；;]/).map((s) => s.trim());
  const officialUrl = getField('官方或候选入口');
  const status = getField('资料状态');
  const coreFocus = getField('核心定位');
  const limits = getField('使用条件与限制');
  const testTask = getField('原创教程与测试任务');
  const compare = getField('比较对象');
  const kwLine = getField('关键词候选（12组）') || '';
  const kws = kwLine.split(/[；;、]/).map((s) => s.trim()).filter(Boolean);

  const shared = CROSS_LIB_MAP.get(name) || null;
  const canonicalEntityId = shared ? shared.id : rawEntityId;
  const canonicalUrl = shared ? shared.url : `/ai/short-drama/#${rawEntityId}`;

  for (const kw of kws) {
    allSdKeywords.push({
      keyword: kw,
      source: 'src-shortdrama-v10',
      researchedAt: '2026-12-11',
      language: 'zh-CN',
      region: 'CN',
      searchIntent: 'AI短剧与漫剧制作',
      priority: 'P4',
      targetAudience: 'AI短剧/漫剧创作者',
      decisionStage: 'consideration',
      entityIds: [canonicalEntityId],
      cluster: 'ai-short-drama',
      canonicalUrl: '/ai/short-drama/',
      sectionAnchor: `#${rawEntityId}`,
      contentGap: '已入AI短剧6类工具与9步流程库',
      inboundLinks: ['/ai/short-drama/', '/ai/'],
      outboundLinks: ['/ai/short-drama/cost/', '/ai/short-drama/rights/'],
      conversionEntry: '/ai/short-drama/',
      volume: 'unknown',
      status: 'mapped',
      updatedAt: '2026-12-11',
    });
  }

  const qaMatches = [...blk.matchAll(/AEO Q(\d+)[：:]\s*([^\n]+)\nA\1[：:]\s*([^\n]+)/g)];
  const sdQas = qaMatches.map((qm) => {
    const obj = {
      questionId: `${rawEntityId}-q${qm[1]}`,
      entityId: canonicalEntityId,
      shortDramaId: rawEntityId,
      category: 'short-drama-tool',
      question: qm[2].trim(),
      answer: qm[3].trim(),
      canonicalUrl: '/ai/short-drama/',
      sourceId: 'src-shortdrama-v10',
      status: 'verified_against_source',
    };
    allSdQa.push(obj);
    return obj;
  });

  shortDramaTools.push({
    code,
    shortDramaId: rawEntityId,
    existingEntityId: shared ? shared.id : null,
    canonicalEntityId,
    isDeduplicatedFromAiLibrary: Boolean(shared),
    distinctionNote: shared?.distinctionNote || (name === 'Seedance' ? 'Seedance 为视频生成模型，与即梦AI平台/工作室区分' : name === '剪映' ? '剪映中国版与海外版 CapCut 账号与权益独立区分' : name === 'CapCut' ? 'CapCut 与国内剪映账号及商用条款独立区分' : null),
    name,
    category: catPart || '未分类',
    productType: prodTypePart?.replace(/^产品类型[：:]/, '').trim() || '生成/制作工具',
    officialUrl,
    status,
    coreFocus,
    limits,
    testTask,
    compare,
    canonicalUrl,
    qas: sdQas,
    sourceId: 'src-shortdrama-v10',
    checkedAt: '2026-12-11',
  });
}

// Extract 20 topic-level Q&As from section 15 of short-drama doc (inline Q01 ... A：...)
const sdSec15 = (sdRaw.match(/15｜专题级AEO问答[\s\S]*?(?=\n16｜网站实施)/) || [])[0] || '';
const topicQaMatches = [...sdSec15.matchAll(/^Q(\d+)\s+([^\n]+?)A[：:]\s*(.+)$/gm)];
const shortDramaTopicQas = topicQaMatches.map((qm) => {
  const obj = {
    questionId: `sd-topic-q${qm[1]}`,
    entityId: 'ai-short-drama',
    category: 'short-drama-topic',
    question: qm[2].trim(),
    answer: qm[3].trim(),
    canonicalUrl: '/ai/short-drama/',
    sourceId: 'src-shortdrama-v10',
    status: 'verified_against_source',
  };
  allSdQa.push(obj);
  return obj;
});

// =========================================================================
// 7. Parse 48 Free Resources (data/resources.json)
// =========================================================================
const resRaw = readTxt(BRAND_DIR, '通用免费资源分享大全与SEO_GEO_AEO知识库_V1.0.txt');
const resBlocks = resRaw.split(/(?=^### FR-\d{3}｜)/m).filter((b) => /^### FR-\d{3}｜/.test(b));
const freeResources = [];
const allResKeywords = [];
const allResQa = [];

// Check cross-library deduplication with AI tools (Ollama / LM Studio / ChatGPT Free / Claude Free / Gemini / Perplexity)
const RES_DEDUP = new Map([
  ['Ollama', { existingEntityId: 'ai-ollama', url: '/ai/#ai-ollama' }],
  ['LM Studio', { existingEntityId: 'ai-lm-studio', url: '/ai/#ai-lm-studio' }],
  ['Perplexity', { existingEntityId: 'ai-perplexity', url: '/ai/#ai-perplexity' }],
  ['Gemini', { existingEntityId: 'ai-gemini', url: '/ai/#ai-gemini' }],
]);

for (const blk of resBlocks) {
  const firstLine = blk.split('\n')[0];
  const m = firstLine.match(/^### (FR-\d{3})｜(.+)$/);
  const code = m ? m[1] : '';
  const name = m ? m[2].trim() : '';
  const metaLine = blk.split('\n')[1] || '';
  const ridM = metaLine.match(/资源ID[：:]\s*([^；;\n]+)/);
  const provM = metaLine.match(/提供方[：:]\s*([^；;\n]+)/);
  const catM = metaLine.match(/所属分类[：:]\s*([^；;\n]+)/);
  const platM = metaLine.match(/访问平台[：:]\s*([^\n。]+)/);

  const getField = (k) => {
    const fm = blk.match(new RegExp(`^${k}[：:](.+)$`, 'm'));
    return fm ? fm[1].trim() : null;
  };
  const resourceId = (ridM ? ridM[1].trim() : slugifyId(name));
  const officialUrl = getField('官方入口');
  const verificationStatus = getField('资料核验状态');
  const freeType = getField('免费类型');
  const answerFirst = getField('Answer-First介绍');
  const limits = getField('使用条件与限制');
  const kwLine = getField('SEO候选词（不代表实际搜索量）') || '';
  const kws = kwLine.split(/[；;、]/).map((s) => s.trim()).filter(Boolean);

  for (const kw of kws) {
    allResKeywords.push({
      keyword: kw,
      source: 'src-resources-v10',
      researchedAt: '2026-12-09',
      language: 'zh-CN',
      region: 'CN',
      searchIntent: '免费资源发现',
      priority: 'P4',
      targetAudience: '开发/设计/办公/网络检测用户',
      decisionStage: 'awareness',
      entityIds: [resourceId],
      cluster: 'resources',
      canonicalUrl: '/resources/',
      sectionAnchor: `#${resourceId}`,
      contentGap: '已入免费资源分类目录与授权治理页',
      inboundLinks: ['/resources/'],
      outboundLinks: ['/disclosure/'],
      conversionEntry: '/resources/',
      volume: 'unknown',
      status: 'mapped',
      updatedAt: '2026-12-11',
    });
  }

  const qaMatches = [...blk.matchAll(/AEO Q(\d+)[：:]\s*([^\n]+)\nA\1[：:]\s*([^\n]+)/g)];
  const rQas = qaMatches.map((qm) => {
    const obj = {
      questionId: `${resourceId}-q${qm[1]}`,
      entityId: resourceId,
      category: 'free-resource',
      question: qm[2].trim(),
      answer: qm[3].trim(),
      canonicalUrl: '/resources/',
      sourceId: 'src-resources-v10',
      status: 'verified_against_source',
    };
    allResQa.push(obj);
    return obj;
  });

  const shared = RES_DEDUP.get(name) || null;
  freeResources.push({
    code,
    resourceId,
    existingEntityId: shared?.existingEntityId || null,
    name,
    provider: provM ? provM[1].trim() : null,
    category: catM ? catM[1].trim() : null,
    platform: platM ? platM[1].trim().replace(/。$/, '') : null,
    officialUrl,
    verificationStatus,
    freeType: freeType ? freeType.replace(/。$/, '') : null,
    answerFirst,
    limits,
    canonicalUrl: `/resources/#${resourceId}`,
    relatedAiUrl: shared?.url || null,
    qas: rQas,
    sourceId: 'src-resources-v10',
    checkedAt: '2026-12-09',
  });
}

// =========================================================================
// 8. Copy & Index All 24 Real Evidence Images + Guangsuyun Text Record
// =========================================================================
const manifest = JSON.parse(fs.readFileSync(path.join(SPEEDTEST_DIR, 'speedtest-manifest.json'), 'utf8'));
const evidenceItems = [];

const BRAND_NAME_TO_SLUG = new Map([
  ['SOGO云', 'sogoyun'],
  ['U1S1', 'u1s1'],
  ['二猫云', 'ermaoyun'],
  ['飞猫云', 'flycat'],
  ['光年梯', 'guangnianti'],
  ['光速云', 'guangsuyun'],
  ['极连云', 'jilianyun'],
  ['可信云', 'kexinyun'],
  ['快狸', 'kuaili'],
  ['灵猫网络', 'civetnet'],
  ['全球云', 'globalcloud'],
  ['速界', 'speedworld'],
  ['唯兔云', 'weitu'],
  ['星岛梦', 'xingdaomeng'],
  ['一翻云', 'yifanyun'],
  ['宇宙云', 'yuzoucloud'],
  ['微风网络', 'breezenet'],
  ['无忧链接', 'worryfree'],
]);

function copyEvidenceImage(srcDir, srcFile, destName) {
  const srcPath = path.join(srcDir, srcFile);
  const destPath = path.join(EVIDENCE_IMG_DIR, destName);
  const buf = fs.readFileSync(srcPath);
  fs.writeFileSync(destPath, buf);
  const dims = getImageDimensions(buf);
  const sha256 = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 16);
  return {
    publicPath: `/images/evidence/${destName}`,
    width: dims.width,
    height: dims.height,
    bytes: buf.length,
    sha256Prefix: sha256,
  };
}

// 8A: 16 manifest PNGs
for (const asset of manifest.assets) {
  const brandId = BRAND_NAME_TO_SLUG.get(asset.brand) || slugifyId(asset.brand);
  const destName = `${brandId}-speedtest-2026-08-11.png`;
  const copied = copyEvidenceImage(SPEEDTEST_DIR, asset.file, destName);
  const testedDate = asset.testedAt.slice(0, 10);
  const testedTime = asset.testedAt.slice(11, 19);
  evidenceItems.push({
    evidenceId: `ev-${brandId}-20260811`,
    brandId,
    brandName: asset.brand,
    batchId: manifest.batchId,
    kind: 'speedtest_screenshot',
    sourceType: 'user_supplied',
    dataStatus: 'measured',
    reviewStatus: asset.brand === '可信云' ? 'review-required-date-inferred' : 'review-required',
    dateConfidence: asset.dateConfidence,
    observedDate: testedDate,
    observedTimestamp: asset.testedAt,
    observedDisplay: `${testedDate} ${testedTime} (CST)`,
    protocolDisplayed: asset.protocolDisplayed,
    toolFamily: asset.toolFamily,
    caption: `测试时间：${testedDate} ${testedTime}（CST）。本图记录当次测试环境下的节点延迟与吞吐结果，仅代表该时间点和测试线路，不代表长期表现或所有用户体验。${asset.brand === '可信云' ? '（注：图片底部完整日历日期未清晰显现，按批次暂记 2026-08-11，发布前需复核原始记录。）' : ''}`,
    altText: `${asset.brand} 2026-08-11 节点测速截图，包含节点地区、协议、延迟和速度结果。`,
    limitations: [
      '单日单次快照，不代表长期稳定性或晚高峰必然表现',
      '不同品牌测试时间与后端环境并非完全一致，不可作跨品牌严格排名',
      '本截图未包含 AI 与流媒体解锁验证或线路物理路径证明',
    ],
    ...copied,
  });
}

// 8B: 3 supplemental July images in speedtest package (not in manifest)
const julySupplementals = [
  {
    srcFile: '微风-节点测速实测.png',
    destName: 'breezenet-speedtest-2026-07-19.png',
    brandId: 'breezenet',
    brandName: '微风网络',
    kind: 'speedtest_screenshot',
    observedDate: '2026-07-19',
    observedDisplay: '2026-07-19 18:38:20 (CST)',
    protocolDisplayed: 'VLESS',
    toolFamily: 'main 4.3.3 (696) / miaosu 4.7.0 (A11-32) · 珠海联通 9Gbps 32线程',
    caption: '测试时间：2026-07-19 18:38:20（CST）。测试界面标注“本测试为试验性结果，仅供参考”（50/50 节点，含 0.00B 节点与延迟差异）。未纳入 08-11 manifest 批次，仅作补充参考。',
    altText: '微风网络 2026-07-19 节点测速试验性截图，包含 50 个 VLESS 节点延迟与速度。',
  },
  {
    srcFile: '无忧链接.jpg',
    destName: 'worryfree-speedtest-2026-07-18.jpg',
    brandId: 'worryfree',
    brandName: '无忧链接',
    kind: 'speedtest_screenshot',
    observedDate: '2026-07-18',
    observedDisplay: '2026-07-18 21:40:48 (CST)',
    protocolDisplayed: 'VLESS',
    toolFamily: 'main 4.3.3 (696) / miaosu 4.7.0 (A11-32) · 珠海联通 9Gbps 32线程',
    caption: '测试时间：2026-07-18 21:40:48（CST）。测试界面标注“本测试为试验性结果，仅供参考”（50/50 VLESS 节点，未纳入 08-11 manifest 批次）。',
    altText: '无忧链接 2026-07-18 节点测速试验性截图，包含 50 个节点延迟与速度。',
  },
  {
    srcFile: '无忧链接2.jpg',
    destName: 'worryfree-unlock-2026-07-18.jpg',
    brandId: 'worryfree',
    brandName: '无忧链接',
    kind: 'unlock_screenshot',
    observedDate: '2026-07-18',
    observedDisplay: '2026-07-18 21:47:23 (CST)',
    protocolDisplayed: 'VLESS',
    toolFamily: 'main 4.3.3 (696) / miaosu 4.7.0 (A11-32) · 珠海联通 9Gbps 32线程 · 御三家流媒体',
    caption: '测试时间：2026-07-18 21:47:23（CST）。记录 YouTube / Netflix / Disney+ 当次自动化脚本检测结果（含香港01“送中(CN)”等状态，非全部节点一致性保证）。',
    altText: '无忧链接 2026-07-18 御三家流媒体解锁检测截图，包含 50 个节点的检测结果。',
  },
];

for (const item of julySupplementals) {
  const copied = copyEvidenceImage(SPEEDTEST_DIR, item.srcFile, item.destName);
  evidenceItems.push({
    evidenceId: `ev-${item.brandId}-${item.kind === 'unlock_screenshot' ? 'unlock' : 'speed'}-202607`,
    brandId: item.brandId,
    brandName: item.brandName,
    batchId: 'supplemental-2026-07',
    kind: item.kind,
    sourceType: 'user_supplied',
    dataStatus: 'measured',
    reviewStatus: 'review-required-supplemental',
    dateConfidence: 'visible-in-image',
    observedDate: item.observedDate,
    observedTimestamp: `${item.observedDate}T${item.observedDisplay.slice(11, 19)}+08:00`,
    observedDisplay: item.observedDisplay,
    protocolDisplayed: item.protocolDisplayed,
    toolFamily: item.toolFamily,
    caption: item.caption,
    altText: item.altText,
    limitations: [
      '属于 2026-07 补充试验性截图，未进入 2026-08-11 manifest 批次',
      '流媒体脚本检测仅反映该时间点测试结果，不保证持续可用或全平台账号资格',
    ],
    ...copied,
  });
}

// 8C: 5 Guangsuyun supplemental screenshots (distinguishing 62-node SS 3-ISP vs 70-node VLESS/AnyTLS)
const gsySupplementals = [
  {
    srcFile: 'photo_2026-08-19_12-13-01.jpg',
    destName: 'guangsuyun-ss-changsha-ct-2026-08-19.jpg',
    kind: 'speed_and_unlock_screenshot',
    protocolDisplayed: 'Shadowsocks (62 nodes)',
    toolFamily: 'main 4.3.3 (697) / MiaoKo · SC-2.3.1 长沙电信@2Gbps · 6线程',
    caption: '光速云补充截图（文件日期 2026-08-19，截图未印品牌名与内置测试时间戳）：62 个 Shadowsocks 节点在长沙电信@2Gbps 环境下普通测速与 Disney+/Netflix/YouTube/OpenAI/Gemini 当次检测结果。',
    altText: '光速云 62 个 Shadowsocks 节点长沙电信测速及流媒体与 AI 解锁检测截图。',
  },
  {
    srcFile: 'photo_2026-08-19_12-13-50.jpg',
    destName: 'guangsuyun-ss-guangxi-cmcc-2026-08-19.jpg',
    kind: 'speed_and_unlock_screenshot',
    protocolDisplayed: 'Shadowsocks (62 nodes)',
    toolFamily: 'main 4.3.3 (697) / MiaoKo · SC-2.3.1 广西移动@2Gbps · 6线程',
    caption: '光速云补充截图（文件日期 2026-08-19，截图未印品牌名与内置测试时间戳）：62 个 Shadowsocks 节点在广西移动@2Gbps 环境下普通测速与 Disney+/Netflix/YouTube/OpenAI/Gemini 当次检测结果。',
    altText: '光速云 62 个 Shadowsocks 节点广西移动测速及流媒体与 AI 解锁检测截图。',
  },
  {
    srcFile: 'photo_2026-08-19_12-13-58.jpg',
    destName: 'guangsuyun-ss-hebei-cu-2026-08-19.jpg',
    kind: 'speed_and_unlock_screenshot',
    protocolDisplayed: 'Shadowsocks (62 nodes)',
    toolFamily: 'main 4.3.3 (697) / MiaoKo · SC-2.3.1 河北联通@2Gbps · 6线程',
    caption: '光速云补充截图（文件日期 2026-08-19，截图未印品牌名与内置测试时间戳）：62 个 Shadowsocks 节点在河北联通@2Gbps 环境下普通测速与 Disney+/Netflix/YouTube/OpenAI/Gemini 当次检测结果。',
    altText: '光速云 62 个 Shadowsocks 节点河北联通测速及流媒体与 AI 解锁检测截图。',
  },
  {
    srcFile: 'photo_2026-08-19_12-18-40.jpg',
    destName: 'guangsuyun-vless-unlock-2026-08-19.jpg',
    kind: 'unlock_screenshot',
    protocolDisplayed: 'VLESS / AnyTLS (70 nodes)',
    toolFamily: 'main 4.3.3 (696) / 喵速 4.7.0 · 珠海联通 9Gbps 单线程 · 基础流媒体',
    caption: '光速云补充截图（文件日期 2026-08-19，截图未印品牌名与内置测试时间戳）：70 个 VLESS/AnyTLS 节点在珠海联通 9Gbps 单线程环境下 YouTube/Netflix/Disney+/Bilibili/TikTok/DAZN/Abema/Bahamut/OpenAI/Steam 检测结果（部分节点显示失败/N/A/送中）。',
    altText: '光速云 70 个 VLESS 与 AnyTLS 节点基础流媒体及 OpenAI 解锁检测截图。',
  },
  {
    srcFile: 'photo_2026-08-19_12-20-10.jpg',
    destName: 'guangsuyun-vless-speed-2026-08-19.jpg',
    kind: 'speedtest_screenshot',
    protocolDisplayed: 'VLESS (70 nodes)',
    toolFamily: 'main 4.3.3 (696) / 喵速 4.7.0 · 珠海联通 9Gbps 单线程 · 订阅速度',
    caption: '光速云补充截图（文件日期 2026-08-19，截图未印品牌名与内置测试时间戳）：70 节点池下 VLESS 节点在珠海联通 9Gbps 单线程环境下当次订阅速度快照（含个别低速如美国02 1.60KB 样本）。',
    altText: '光速云 VLESS 节点珠海联通 9Gbps 单线程订阅测速截图。',
  },
];

for (let gi = 0; gi < gsySupplementals.length; gi++) {
  const item = gsySupplementals[gi];
  const copied = copyEvidenceImage(GSY_DIR, item.srcFile, item.destName);
  evidenceItems.push({
    evidenceId: `ev-guangsuyun-supp-${gi + 1}`,
    brandId: 'guangsuyun',
    brandName: '光速云',
    batchId: 'guangsuyun-supplemental-2026-08-19',
    kind: item.kind,
    sourceType: 'user_supplied',
    dataStatus: 'measured',
    reviewStatus: 'review-required-no-embedded-date',
    dateConfidence: 'file-timestamp-inferred-2026-08-19',
    observedDate: '2026-08-19',
    observedTimestamp: '2026-08-19T12:15:00+08:00',
    observedDisplay: '2026-08-19（文件保存日期，图内未印时间戳与品牌头）',
    protocolDisplayed: item.protocolDisplayed,
    toolFamily: item.toolFamily,
    caption: item.caption,
    altText: item.altText,
    limitations: [
      '截图来源于用户提供的补充图包，图内未打印品牌标题与内置时间戳（日期按文件保存时间 2026-08-19 标注）',
      '62 节点 Shadowsocks 组与 70 节点 VLESS/AnyTLS 组属不同测速工具与节点池，不可直接合并计算均值',
      '流媒体与 AI 解锁受节点 IP 与平台策略动态影响，当次结果不构成长期可用承诺',
    ],
    ...copied,
  });
}

// 8D: Guangsuyun 2026-10-19 non-peak text-only historical record (kept strictly separate)
const historicalTextRecords = [
  {
    evidenceId: 'ev-guangsuyun-text-20261019',
    brandId: 'guangsuyun',
    brandName: '光速云',
    kind: 'historical_text_record',
    sourceType: 'user_supplied',
    dataStatus: 'historical',
    reviewStatus: 'text-record-only',
    observedDate: '2026-10-19',
    observedDisplay: '2026-10-19（非晚高峰文字记录）',
    records: [
      { region: '香港', latencyMs: 22, downloadMbps: 529 },
      { region: '台湾', latencyMs: 41, downloadMbps: 114 },
      { region: '新加坡', latencyMs: 46, downloadMbps: 387 },
      { region: '日本', latencyMs: 57, downloadMbps: 135 },
      { region: '美国', latencyMs: 143, downloadMbps: 18 },
    ],
    limitations: [
      '缺少完整原始测速截图与测试环境（后端/并发/客户端版本）说明',
      '明确标注为非晚高峰历史文字记录，不得标为本站独立实测、实时测速或晚高峰结果',
    ],
    sourceId: 'src-brands-v22',
  },
];

// =========================================================================
// 9. Sources Registry, Network Entities, Conflicts, Entity Relations
// =========================================================================
const sources = [
  { sourceId: 'src-brands-v22', title: '推广机场品牌清单_SEO_GEO_AEO全品牌增强版_V2.2', version: 'V2.2', updatedAt: '2026-12-09', role: '34家机场品牌、231条原始价格行、候选关键词与问答主母档案' },
  { sourceId: 'src-guangsuyun', title: '主推光速云品牌信息', version: '2026-11-30', updatedAt: '2026-11-30', role: '光速云第一主推专项资料与详细权益/优惠说明' },
  { sourceId: 'src-clients-v20', title: '通用机场代理客户端大全与SEO_GEO_AEO知识库_V2.0', version: 'V2.0', updatedAt: '2026-12-09', role: '28份全平台代理客户端档案、336组候选关键词与84条问答' },
  { sourceId: 'src-ai-v10', title: '通用AI工具大全与SEO_GEO_AEO知识库_V1.0', version: 'V1.0', updatedAt: '2026-12-09', role: '45份通用AI工具档案、540组候选关键词与135条问答' },
  { sourceId: 'src-shortdrama-v10', title: '通用AI短剧与AI漫剧制作大全及SEO_GEO_AEO知识库 V1.0', version: 'V1.0', updatedAt: '2026-12-11', role: '40份AI短剧工具档案、6类工具、9步流程、480组候选关键词与140条问答' },
  { sourceId: 'src-resources-v10', title: '通用免费资源分享大全与SEO_GEO_AEO知识库_V1.0', version: 'V1.0', updatedAt: '2026-12-09', role: '48份免费资源档案、576组候选关键词与144条问答' },
  { sourceId: 'src-charts-v20', title: '机场品牌图表样式 (通用V2.0)', version: 'V2.0', updatedAt: '2026-12-11', role: '十二类专业网络观测图表与数据口径规范' },
  { sourceId: 'src-matrix-v30', title: '通用全站内容矩阵生产系统 V3.0', version: 'V3.0', updatedAt: '2026-12-11', role: '十二大内容矩阵、实体数据底座与S/A/B/C生产规范' },
  { sourceId: 'src-fusion-v20', title: '八份知识资料融合补充指令 V2.0', version: 'V2.0', updatedAt: '2026-12-11', role: '八份核心资料版本统一与跨库实体融合规则' },
  { sourceId: 'src-speedtest-20260811', title: '16个机场测速实测资料包 V2 (2026-08-11)', version: '2026-08-12-v2', updatedAt: '2026-08-12', role: '16张manifest实测图 + 3张2026-07补充图' },
  { sourceId: 'src-gsy-supp-20260819', title: '光速云补充测速与解锁截图集 (2026-08-19)', version: '2026-08-19', updatedAt: '2026-08-19', role: '3张62节点SS测速解锁图 + 2张70节点VLESS/AnyTLS测速解锁图' },
];

const dataConflicts = [
  {
    conflictId: 'conf-gsy-plans',
    brandId: 'guangsuyun',
    topic: '套餐档数表述差异（4档 vs 7档）',
    details: '《主推光速云品牌信息.txt》重点列出致敬斯诺克147永久、轻量版、极速版、定制版 4 档；V2.2 完整价格表包含全部 7 档（增加流光版 34元、量子版 68元、无界版 138元）。',
    resolution: '按 V30.0 要求：首页展示固定 4 档（极速版→量子版→轻量版→147永久），光速云详情页完整展示全部 7 档，并标注原始来源差异。',
  },
  {
    conflictId: 'conf-kexinyun-date',
    brandId: 'kexinyun',
    topic: '可信云测速截图底部完整日历日期不清晰',
    details: 'speedtest-manifest.json 标注 dateConfidence 为 date-inferred-from-batch-time-visible-in-image（图内见 15:32:35 CST，缺完整日期）。',
    resolution: '按 2026-08-11 批次暂记并显式标记 review-required-date-inferred，提示上线前需复核原始测试记录。',
  },
  {
    conflictId: 'conf-gsy-supp-header',
    brandId: 'guangsuyun',
    topic: '光速云 5 张补充截图缺少图内品牌头与时间戳，且存在 SS 62节点与 VLESS 70节点两套池',
    details: '图内未印品牌名称与日期（仅文件修改日期为 2026-08-19），且前三张为 SC-2.3.1 62节点 SS，后两张为 喵速 4.7.0 70节点 VLESS/AnyTLS。',
    resolution: '按 file-timestamp-inferred-2026-08-19 与 review-required-no-embedded-date 严格隔离标注，禁止混为一谈。',
  },
  {
    conflictId: 'conf-july-unmanifested',
    brandId: 'breezenet,worryfree',
    topic: '资料包内多出 3 张未入 speedtest-manifest.json 的 2026-07 截图',
    details: '包含微风-节点测速实测.png (2026-07-19)、无忧链接.jpg (2026-07-18)、无忧链接2.jpg (2026-07-18)，图底自注“本测试为试验性结果，仅供参考”。',
    resolution: '按 supplemental-2026-07 独立批次纳入并显式注明“试验性参考，未入 08-11 manifest”。',
  },
  {
    conflictId: 'conf-kuaili-double-https',
    brandId: 'kuaili',
    topic: '快狸原始资料含错误双 HTTPS 前缀链接与正常链接并存',
    details: 'V2.2 附录 A 已记录存在错误双协议前缀原文写法（`https://https://work.kuailicloud.cc/...`），同时保留修正版入口 `https://work.kuailicloud.cc/#/?code=AiqyM8oG`。',
    resolution: 'CTA 仅输出单协议规范 URL，原始错误写法在冲突记录中留档追溯。',
  },
  {
    conflictId: 'conf-lowprice-yearly-totals',
    brandId: 'dalaoyun,shandianshu,yunjiexian,liulianyun,shenxing,huanqiuti,tiziyun',
    topic: '7 家低预算年付品牌仅提供折算月均价（如约5.6元/月），未提供完整套餐表或实付年付总价',
    details: 'V2.2 附录 A 明确禁止由折算月价反推实际年付总金额。',
    resolution: '数据层将 amount 设为 null，保留 approxMonthlyEquivalent 供参考，计算器拒绝缺少实付总额的自动推算。',
  },
  {
    conflictId: 'conf-historical-brands',
    brandId: 'yuzoucloud,lingdongcloud,wavenet,edgenova',
    topic: '宇宙云、灵动云、浪网、边缘节点为历史档案，现行在售与运营状态未核验',
    details: '部分原表存在缺失流量列（如浪网个别档位仅写“每月”）。',
    resolution: '标记 isHistorical: true，不纳入现行在售价格榜，禁用当前商业购买 CTA。',
  },
];

const networkEntities = [
  { id: 'iepl', category: 'route', name: 'IEPL 专线', summary: 'IPLC 的以太网专线形式，常用于跨境企业级点对点低抖动传输，具体服务商是否真正全程使用需独立证据。' },
  { id: 'iplc', category: 'route', name: 'IPLC 国际专线', summary: '点对点国际私有出租线路，不经公网常规国际出口拥塞路径，但成本较高且不同套餐覆盖节点可能不同。' },
  { id: 'bgp', category: 'route', name: 'BGP 多线调度', summary: '通过边界网关协议实现多运营商接入与路径优化，具体效果取决于接入商与入口节点质量。' },
  { id: 'transit', category: 'route', name: '国内中转线路', summary: '通过国内服务器转发至境外落地节点以改善跨境连接稳定性，存在入口带宽上限与转发链路依赖。' },
  { id: 'direct', category: 'route', name: '直连线路', summary: '本地网络直接连接境外服务器，成本较低但受运营商国际出口高峰拥塞影响更明显。' },
  { id: 'vless', category: 'protocol', name: 'VLESS', summary: 'Xray-core 生态中的轻量无状态代理协议，通常配合 TLS/XTLS/Reality 使用，需核对客户端内核版本支持。' },
  { id: 'vmess', category: 'protocol', name: 'VMess', summary: 'V2Ray 传统加密传输协议，兼容性广但配置参数（如时间同步、AlterID）需与客户端匹配。' },
  { id: 'trojan', category: 'protocol', name: 'Trojan', summary: '基于 TLS 的伪装传输协议，在主流 Mihomo/Xray/sing-box 客户端中普遍具备支持基础。' },
  { id: 'shadowsocks', category: 'protocol', name: 'Shadowsocks', summary: '经典轻量加密代理协议（含 AEAD / SS2022 变体），注意部分新版加密方式需对应内核版本。' },
  { id: 'hysteria2', category: 'protocol', name: 'Hysteria 2', summary: '基于 QUIC 的高速拥塞控制协议，在弱网环境常有表现优势，但部分网络存在 UDP QoS 限制且并非所有旧客户端兼容。' },
  { id: 'mihomo', category: 'core', name: 'Mihomo (原 Clash.Meta)', summary: '当前桌面与移动 Clash 系衍生客户端最主流的开源代理内核，支持 Clash YAML 与多协议。' },
  { id: 'xray', category: 'core', name: 'Xray-core', summary: 'v2rayN / v2rayNG 等客户端常用核心之一，对 VLESS / Reality 特性支持紧跟上游更新。' },
  { id: 'sing-box', category: 'core', name: 'sing-box', summary: '新一代通用多协议代理平台与内核，采用独立 JSON 配置格式，支持 TUN 与规则集。' },
  { id: 'dns', category: 'concept', name: 'DNS 解析与分流', summary: '控制域名解析路径与防泄露机制，错误的 DNS 配置常导致“能连上但打不开网页”或地区误判。' },
  { id: 'tun', category: 'concept', name: 'TUN 虚拟网卡模式', summary: '在操作系统网络层接管全部或指定流量，解决不遵循系统代理环境变量的终端/桌面软件连接问题。' },
  { id: 'system-proxy', category: 'concept', name: '系统代理', summary: '通过操作系统 HTTP/SOCKS 代理配置引导浏览器等支持程序走代理，不接管忽略系统设置的底层进程。' },
  { id: 'routing-rules', category: 'concept', name: '分流规则', summary: '根据域名、IP 段或进程规则决定直连、代理或拦截，直接影响国内外访问体验与流量消耗。' },
  { id: 'residential-ip', category: 'ip', name: '住宅 IP', summary: '归属地宽带运营商分配给家庭用户的 IP 段，常被用于特定风控敏感场景，但标称住宅 IP 仍需核验 ASN。' },
  { id: 'native-ip', category: 'ip', name: '原生 IP', summary: 'IP 注册地与实际物理广播地及服务区一致的 IP，不一定等同于所有流媒体或 AI 永久解锁。' },
  { id: 'dedicated-ip', category: 'ip', name: '独享 IP', summary: '仅限单一购买者或定制实例使用的独立出口 IP，通常见于高价定制方案而非普通共享机场套餐。' },
  { id: 'datacenter-ip', category: 'ip', name: '机房 IP', summary: '数据中心托管服务商批量分配的 IP 段，带宽充足但较容易触发部分流媒体或 AI 平台的风控策略。' },
  { id: 'bandwidth', category: 'metric', name: '标称带宽 vs 实测吞吐', summary: '服务器端口标称上限（如 2.5Gbps）不等于终端单线程实测速度，后者受本地宽带、跨网互联与并发影响。' },
  { id: 'traffic-multiplier', category: 'metric', name: '流量倍率', summary: '节点消耗流量的计费乘数（如 1x 按实消耗，2x 消耗双倍额度），低价大流量套餐尤须核查高倍率节点占比。' },
  { id: 'latency', category: 'metric', name: '延迟 (RTT / HTTPS Ping)', summary: 'ICMP/TCP/TLS RTT 与应用层 HTTPS 延迟口径不同，单一低延迟不代表大文件吞吐高。' },
  { id: 'jitter', category: 'metric', name: '网络抖动 (Jitter)', summary: '连续数据包往返延迟的波动幅度，直接影响语音通话、实时交互与稳定观感。' },
  { id: 'packet-loss', category: 'metric', name: '丢包率', summary: '传输过程中丢失数据包的比例，必须基于实际发送/接收采样计算，不得因页面连通而推定 0% 丢包。' },
];

// Merge all keywords & Q&As
const allKeywords = [
  ...allBrandKeywords,
  ...allClientKeywords,
  ...allAiKeywords,
  ...allResKeywords,
  ...allSdKeywords,
];
const allQa = [
  ...allBrandQa,
  ...allClientQa,
  ...allAiQa,
  ...allResQa,
  ...allSdQa,
];

// Build semantic entity relations
const entityRelations = [
  ...brands.map((b) => ({
    from: b.brandId,
    fromType: 'brand',
    relation: 'provides_plans',
    to: b.allPlanIds,
    canonicalUrl: b.canonicalUrl,
  })),
  ...shortDramaTools
    .filter((s) => s.isDeduplicatedFromAiLibrary)
    .map((s) => ({
      from: s.shortDramaId,
      fromType: 'short_drama_role',
      relation: 'reuses_canonical_entity',
      to: s.existingEntityId,
      canonicalUrl: s.canonicalUrl,
    })),
];

// Write all JSON datasets
const writeJson = (filename, obj) => {
  fs.writeFileSync(path.join(DATA_DIR, filename), JSON.stringify(obj, null, 2) + '\n', 'utf8');
};

writeJson('site-config.json', siteConfig);
writeJson('brands.json', brands);
writeJson('plans.json', {
  rawPriceRowCount: rawPriceRows.length,
  deduplicatedPlanCount: plans.length,
  rawPriceRows,
  plans,
});
writeJson('entitlements.json', entitlements);
writeJson('affiliate-links.json', affiliateLinks);
writeJson('clients.json', clients);
writeJson('ai-tools.json', aiTools);
writeJson('short-drama.json', {
  tools: shortDramaTools,
  topicQas: shortDramaTopicQas,
  categories: [
    { id: 'script', name: '剧本策划与故事开发', count: shortDramaTools.filter((t) => t.category.includes('剧本')).length },
    { id: 'image', name: '角色设计与分镜图像', count: shortDramaTools.filter((t) => t.category.includes('角色') || t.category.includes('分镜')).length },
    { id: 'video', name: 'AI视频生成', count: shortDramaTools.filter((t) => t.category.includes('视频')).length },
    { id: 'studio', name: '一站式工作室', count: shortDramaTools.filter((t) => t.category.includes('工作室')).length },
    { id: 'audio', name: '配音及音频', count: shortDramaTools.filter((t) => t.category.includes('配音') || t.category.includes('音频')).length },
    { id: 'editing', name: '剪辑及画质交付', count: shortDramaTools.filter((t) => t.category.includes('剪辑') || t.category.includes('画质')).length },
  ],
  workflowSteps: [
    { step: 1, title: '内容策划', input: '题材方向、目标受众、单集时长预设', output: '故事立项与集数规划', check: '避开侵权搬运与敏感违规题材', roleFilter: '剧本策划与故事开发' },
    { step: 2, title: '剧本及分集故事', input: '人物小传、核心冲突、每集钩子', output: '分集对白脚本与镜头拆分表', check: '检查台词口语化与集尾悬念', roleFilter: '剧本策划与故事开发' },
    { step: 3, title: '角色资产及一致性', input: '角色外貌描述、服饰锚点、多角度设定', output: '角色定妆三视图与特征参考包', check: '核对人物肖像授权与跨镜头特征漂移', roleFilter: '角色设计与分镜图像' },
    { step: 4, title: '场景与分镜', input: '分集脚本、景别/机位要求、美术风格', output: '关键帧分镜图与场景参考图', check: '检查比例一致性与构图穿帮', roleFilter: '角色设计与分镜图像' },
    { step: 5, title: 'AI视频生成', input: '关键帧参考图、运动提示词、时长与画幅', output: '原始视频片段（含废片与重试记录）', check: '记录实际生成秒数、积分消耗与返工率', roleFilter: 'AI视频生成' },
    { step: 6, title: '配音及音乐', input: '分集对白文本、情绪标签、背景氛围要求', output: '干声配音轨、环境音效与BGM', check: '禁止未经授权克隆真人声音，核对音乐商用许可', roleFilter: '配音及音频' },
    { step: 7, title: '剪辑与后期', input: '筛选合格镜头、音频轨、字幕脚本', output: '粗剪/精剪成片与硬字幕母版', check: '区分剪映与 CapCut 商用权限，核对字体授权', roleFilter: '剪辑及画质交付' },
    { step: 8, title: '版权审核及发行准备', input: '全片素材清单、平台规则、AI标识要求', output: '权利核查单与合规发行版本', check: '按目标发行平台要求添加 AI 生成内容标识', roleFilter: '剪辑及画质交付' },
    { step: 9, title: '成本与返工复盘', input: '会员分摊、积分/按秒账单、人工工时', output: '单集真实制作成本账本', check: '不重复计算会员与额度费用，区分估算与账单', roleFilter: '一站式工作室' },
  ],
});
writeJson('resources.json', freeResources);
writeJson('evidence.json', {
  imageEvidenceCount: evidenceItems.length,
  manifestBatchCount: evidenceItems.filter((e) => e.batchId === manifest.batchId).length,
  julySupplementalCount: evidenceItems.filter((e) => e.batchId === 'supplemental-2026-07').length,
  gsySupplementalCount: evidenceItems.filter((e) => e.batchId === 'guangsuyun-supplemental-2026-08-19').length,
  images: evidenceItems,
  historicalTextRecords,
});
writeJson('sources.json', sources);
writeJson('network-entities.json', networkEntities);
writeJson('data-conflicts.json', dataConflicts);
writeJson('keywords.json', allKeywords);
writeJson('qa.json', allQa);
writeJson('entity-relations.json', entityRelations);

const summary = {
  brands: brands.length,
  recommendedBrands: brands.filter((b) => b.tier !== 'listed').length,
  rawPriceRows: rawPriceRows.length,
  deduplicatedPlans: plans.length,
  entitlements: entitlements.length,
  affiliateLinks: affiliateLinks.length,
  clients: clients.length,
  aiTools: aiTools.length,
  shortDramaTools: shortDramaTools.length,
  shortDramaTopicQas: shortDramaTopicQas.length,
  freeResources: freeResources.length,
  evidenceImages: evidenceItems.length,
  historicalTextRecords: historicalTextRecords.length,
  keywordsTotal: allKeywords.length,
  qaTotal: allQa.length,
  dataConflicts: dataConflicts.length,
};

console.log('Ingestion complete:', JSON.stringify(summary, null, 2));
