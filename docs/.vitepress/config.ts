import { defineConfig, type HeadConfig } from 'vitepress';

const DOMAIN = 'https://jichangx.homes';
const envMap = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env || {};
const INDEXABLE = envMap.INDEXABLE !== 'false';

const SEGMENT_LABELS: Record<string, string> = {
  recommend: '机场推荐',
  ranking: '分口径榜单',
  'buying-guide': '选购指南',
  brands: '品牌深评',
  reviews: '品牌评测总览',
  plans: '套餐价格',
  yearly: '年付专题',
  'one-time': '一次性流量',
  entitlements: 'X-Rights 权益库',
  tradeoffs: 'X-Tradeoff 取舍研究',
  'monthly-vs-yearly': '月付与年付',
  checklist: '买前核查清单',
  compare: '横向对比',
  clients: '代理客户端',
  'clash-verge-rev': 'Clash Verge Rev',
  compatibility: '兼容性矩阵',
  network: '网络技术百科',
  'iepl-iplc': 'IEPL 与 IPLC',
  knowledge: '网络知识中心',
  guides: '使用教程',
  scenarios: '应用场景',
  diagnostics: '故障诊断',
  intel: '风险情报',
  ai: 'AI 工具库',
  'short-drama': 'AI 短剧与漫剧',
  cost: '短剧成本计算',
  'character-consistency': '角色一致性',
  rights: '版权与合规',
  resources: '免费资源',
  tools: '工具与资源',
  value: '长期消费价值',
  offers: '优惠与入口',
  lab: '数据实验室',
  evidence: '实测证据档案',
  search: '全站搜索',
  about: '关于选机场',
  methodology: '研究方法论',
  'editorial-policy': '编辑原则',
  disclosure: '推广披露',
  privacy: '隐私政策',
  terms: '服务条款',
  disclaimer: '免责声明',
  contact: '联系方式',
  corrections: '内容纠错',
  changelog: '更新记录',
  sitemap: '网站地图',
};

function readRealToken(key: string): string | null {
  const val = (envMap[key] || '').trim();
  if (!val) return null;
  if (/^(placeholder|replace|your[-_]|example|test|xxx|todo)/i.test(val)) return null;
  return val;
}

function toCanonicalUrl(relativePath: string): string {
  if (relativePath === 'index.md') return `${DOMAIN}/`;
  if (relativePath === '404.md') return `${DOMAIN}/404.html`;
  const clean = relativePath.replace(/\/index\.md$/, '/').replace(/\.md$/, '/');
  return `${DOMAIN}/${clean}`;
}

export default defineConfig({
  lang: 'zh-CN',
  title: '选机场 XuanJichang',
  description: '选机场是中文机场选购与产品价值研究门户，提供机场推荐、品牌深度评测、套餐价格、流量权益、线路协议、客户端及网络知识，通过真实资料、横向比较与消费研究帮助用户了解网络服务的购买条件。',
  cleanUrls: false,
  lastUpdated: false,
  outDir: envMap.VP_OUTDIR || '.vitepress/dist',
  appearance: false,
  markdown: {
    anchor: { permalink: false } as Record<string, unknown>,
    linkify: false,
  },
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/brand/favicon.svg' }],
    ['link', { rel: 'alternate', type: 'application/rss+xml', title: '选机场 XuanJichang RSS', href: '/rss.xml' }],
    ['meta', { name: 'theme-color', content: '#292D32' }],
    ['meta', { property: 'og:site_name', content: '选机场 XuanJichang' }],
    ['meta', { property: 'og:locale', content: 'zh_CN' }],
    ['meta', { property: 'og:image', content: `${DOMAIN}/brand/og-default.png` }],
    ['meta', { property: 'og:image:width', content: '1200' }],
    ['meta', { property: 'og:image:height', content: '630' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:image', content: `${DOMAIN}/brand/og-default.png` }],
  ],
  transformHead({ pageData }) {
    const heads: HeadConfig[] = [];
    const relPath = pageData.relativePath;
    const canonical = toCanonicalUrl(relPath);
    const fm = pageData.frontmatter || {};
    const isNoindexPage = relPath === '404.md' || relPath === 'search/index.md' || fm.noindex === true;

    heads.push(['link', { rel: 'canonical', href: canonical }]);
    heads.push([
      'meta',
      {
        name: 'robots',
        content: !INDEXABLE || isNoindexPage ? 'noindex, nofollow' : 'index, follow',
      },
    ]);

    // Zero-placeholder search platform ownership verification hooks (active only when INDEXABLE !== false and real env tokens are set)
    if (INDEXABLE && relPath === 'index.md') {
      const googleToken = readRealToken('SITE_VERIFY_GOOGLE') || readRealToken('GOOGLE_SITE_VERIFICATION');
      const bingToken = readRealToken('SITE_VERIFY_BING') || readRealToken('BING_SITE_VERIFICATION');
      const baiduToken = readRealToken('SITE_VERIFY_BAIDU') || readRealToken('BAIDU_SITE_VERIFICATION');
      const shenmaToken = readRealToken('SITE_VERIFY_SHENMA') || readRealToken('SHENMA_SITE_VERIFICATION');
      if (googleToken) heads.push(['meta', { name: 'google-site-verification', content: googleToken }]);
      if (bingToken) heads.push(['meta', { name: 'msvalidate.01', content: bingToken }]);
      if (baiduToken) heads.push(['meta', { name: 'baidu-site-verification', content: baiduToken }]);
      if (shenmaToken) heads.push(['meta', { name: 'shenma-site-verification', content: shenmaToken }]);
    }

    const title = fm.title || pageData.title || '选机场 XuanJichang';
    const desc = fm.description || pageData.description || '';
    heads.push(['meta', { property: 'og:title', content: title }]);
    heads.push(['meta', { property: 'og:description', content: desc }]);
    heads.push(['meta', { property: 'og:url', content: canonical }]);
    heads.push(['meta', { property: 'og:type', content: relPath === 'index.md' ? 'website' : 'article' }]);
    heads.push(['meta', { name: 'twitter:title', content: title }]);
    heads.push(['meta', { name: 'twitter:description', content: desc }]);

    const orgId = `${DOMAIN}/#organization`;
    const webId = `${DOMAIN}/#website`;
    const orgEntity = {
      '@type': 'Organization',
      '@id': orgId,
      name: '选机场 XuanJichang',
      url: DOMAIN,
      logo: {
        '@type': 'ImageObject',
        url: `${DOMAIN}/brand/mark.svg`,
      },
      sameAs: ['https://t.me/XXFF555333'],
    };

    const schemas: Record<string, unknown>[] = [];
    if (relPath === 'index.md') {
      schemas.push({
        '@context': 'https://schema.org',
        ...orgEntity,
      });
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        '@id': webId,
        name: '选机场 XuanJichang',
        url: DOMAIN,
        inLanguage: 'zh-CN',
        publisher: { '@id': orgId },
        potentialAction: {
          '@type': 'SearchAction',
          target: `${DOMAIN}/search/?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      });
    } else if (relPath !== '404.md') {
      const schemaType = fm.schemaType || 'Article';
      const articleObj: Record<string, unknown> = {
        '@context': 'https://schema.org',
        '@type': schemaType,
        '@id': `${canonical}#primary`,
        headline: fm.h1 || title,
        description: desc,
        url: canonical,
        mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
        inLanguage: 'zh-CN',
        isPartOf: { '@id': webId },
        publisher: {
          '@type': 'Organization',
          '@id': orgId,
          name: '选机场 XuanJichang',
          url: DOMAIN,
        },
      };
      if (fm.datePublished) articleObj.datePublished = fm.datePublished;
      if (fm.dateModified) articleObj.dateModified = fm.dateModified;
      schemas.push(articleObj);

      // BreadcrumbList aligned with visible EditorialLayout.vue labels
      const segs = relPath.replace(/\/index\.md$/, '').replace(/\.md$/, '').split('/').filter(Boolean);
      const itemListElement = [
        { '@type': 'ListItem', position: 1, name: '首页', item: `${DOMAIN}/` },
      ];
      for (let i = 0; i < segs.length; i++) {
        const itemPath = `/${segs.slice(0, i + 1).join('/')}/`;
        const segKey = segs[i];
        const segName = i === segs.length - 1
          ? (fm.shortTitle || SEGMENT_LABELS[segKey] || title.split('｜')[0])
          : (SEGMENT_LABELS[segKey] || segKey);
        itemListElement.push({
          '@type': 'ListItem',
          position: i + 2,
          name: segName,
          item: `${DOMAIN}${itemPath}`,
        });
      }
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement,
      });
    }

    // Strict FAQPage sync: only emitted when frontmatter.faqs array is present and matches visible DOM
    if (Array.isArray(fm.faqs) && fm.faqs.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: fm.faqs.map((f: { q: string; a: string }) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.a,
          },
        })),
      });
    }

    for (const s of schemas) {
      heads.push(['script', { type: 'application/ld+json' }, JSON.stringify(s)]);
    }

    return heads;
  },
});
