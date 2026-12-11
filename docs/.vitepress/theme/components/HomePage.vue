<script setup lang="ts">
import { computed, ref } from 'vue';
import { siteData, formatCycleLabel } from '../data-loader';
import BrandMonogram from './BrandMonogram.vue';
import FlagshipShowcase from './FlagshipShowcase.vue';

const matrixPillars = [
  {
    code: '01 / PRICE & QUOTA',
    title: '价格与流量',
    desc: '区分实付金额与折合月价、按月重置与一次性总额、名义单位流量成本及倍率影响。',
    links: [
      { label: '完整套餐价格库', href: '/plans/' },
      { label: 'X-Value 成本计算台', href: '/tools/value/' },
    ],
  },
  {
    code: '02 / X-RIGHTS',
    title: '套餐权益',
    desc: '对照设备数量、同时在线限制、自研与第三方订阅政策、定制版与普通版边界。',
    links: [
      { label: 'X-Rights 权益对比', href: '/entitlements/' },
      { label: '月付与年付取舍', href: '/tradeoffs/monthly-vs-yearly/' },
    ],
  },
  {
    code: '03 / NETWORK & CLIENT',
    title: '线路与客户端',
    desc: '厘清 IEPL / IPLC / BGP / VLESS 概念、28 款全平台代理客户端及软件独立授权。',
    links: [
      { label: '28 款客户端大全', href: '/clients/' },
      { label: 'IEPL 与 IPLC 技术百科', href: '/network/iepl-iplc/' },
    ],
  },
  {
    code: '04 / EVIDENCE & RISK',
    title: '证据与限制',
    desc: '严格区分原始实测图、补充图、历史文字与品牌宣传，配合 13 项购买前自主核查清单。',
    links: [
      { label: '24 张实测证据档案', href: '/evidence/' },
      { label: 'X-Checklist 买前核查', href: '/checklist/' },
    ],
  },
];

const showAllBrands = ref(false);
const recommended15 = computed(() => siteData.brands.slice(0, 15));
const other19 = computed(() => siteData.brands.slice(15));
const evidenceBrandIds = new Set(siteData.evidence.images.map((i) => i.brandId));

const openFaqIdx = ref<number | null>(0);
const homeFaqs = [
  {
    q: '第一次买机场应该怎么选？不要盲信单一排行榜？',
    a: '建议先通过 X-Choice 四维框架核对四个核心问题：1) 实付总额与付款周期（新手优先月付试错而非直接锁定长年付）；2) 设备数与第三方客户端兼容条件；3) 真实流量额度与重置规则；4) 品牌是否具有可追溯的事实档案与透明限制。商业推荐位不代表绝对性能或稳定性第一。',
  },
  {
    q: '光速云 99 元轻量版和 147 元永久套餐分别是什么意思？',
    a: '依据光速云当前品牌资料，轻量版为 99 元/年、每月 69GB 流量（折合 8.25 元/月，但须一次性年付 99 元且不打折）；致敬斯诺克 147 永久套餐为 147 元一次性买断 247GB 总流量（不限时过期），它属于固定总额流量包，既不是无限流量，也不构成服务商永久运营担保。',
  },
  {
    q: '“不限设备”是否等于“不限同时在线”或可以多人共享？',
    a: '不一定。大多数服务商所说的“不限设备”仅指允许在多台设备上导入同一订阅，但同时在线 IP 数或并发连接数仍可能存在隐性风控限制，且跨家庭共享账号往往违反服务条款并触发封禁风险。',
  },
  {
    q: '选机场展示的 2026-08-11 测速图与历史记录能代表全年表现吗？',
    a: '不能。本站存档的 16 张 08-11 截图、3 张 07 月补充图、光速云 5 张 08-19 补充图及 10-19 非晚高峰文字记录均仅证明特定时间点与测试后端的当次快照，不构成长期稳定性、晚高峰满速或所有用户地区的保证。',
  },
];

function previewPlanBadge(b: any) {
  const firstId = b.fixedPlanIds?.[0];
  const p = siteData.plansData.plans.find((x) => x.planId === firstId) as Record<string, any> | undefined;
  if (!p) return b.baseSummary || '详见档案';
  if (p.amount === null || p.amount === undefined) {
    return p.approxMonthlyEquivalent ? `年付约 ¥${p.approxMonthlyEquivalent}/月（总价待核）` : '价格待核实';
  }
  return `¥${p.amount} / ${formatCycleLabel(p.billingCycle)} · ${p.rawTrafficText || ''}`;
}
</script>

<template>
  <div class="xj-home" data-pagefind-body>
    <span class="sr-only" data-pagefind-filter="category">机场推荐</span>
    <!-- 1. Editorial Hero Split -->
    <section class="xj-hero">
      <div class="xj-container xj-hero-grid">
        <div class="xj-hero-left">
          <div class="xj-hero-kicker">
            <span class="xj-badge xj-badge--warn">CHOICE JOURNAL · X-CHOICE</span>
            <span class="xj-hero-slogan">选对机场，连接更自由。</span>
          </div>
          <h1 class="xj-hero-h1">
            机场推荐与选购指南：机场排行榜、品牌评测、套餐权益及价格比较
          </h1>
          <p class="xj-hero-lead">
            看懂价格、比较权益、了解线路、明智选择。选机场（XuanJichang）是中文机场选购与产品价值研究门户，收录 34 家机场品牌、231+ 原始价格记录、28 款代理客户端、45 份 AI 工具、40 份 AI 短剧工具与 48 项免费资源，以可核验事实替代空泛广告榜单。
          </p>
          <div class="xj-hero-ctas">
            <a href="/recommend/" class="xj-btn xj-btn-primary">查看机场推荐（15家精选）</a>
            <a href="/buying-guide/" class="xj-btn xj-btn-accent">进入 X-Choice 选购研究</a>
            <a href="/entitlements/" class="xj-btn xj-btn-outline">X-Rights 权益对照</a>
          </div>
        </div>

        <!-- Right: X-Choice 4D Matrix with subtle SVG connector paths -->
        <div class="xj-hero-right" aria-label="X-Choice 四维选购知识矩阵">
          <div class="xj-matrix-head">
            <span class="xj-eyebrow">X-CHOICE FOUR-DIMENSIONAL MATRIX</span>
            <span class="xj-matrix-note">编辑研究框架 · 非虚构评分模型</span>
          </div>
          <div class="xj-matrix-grid">
            <div v-for="m in matrixPillars" :key="m.code" class="xj-matrix-card">
              <div class="xj-matrix-code">{{ m.code }}</div>
              <h2 class="xj-matrix-title">{{ m.title }}</h2>
              <p class="xj-matrix-desc">{{ m.desc }}</p>
              <div class="xj-matrix-links">
                <a v-for="l in m.links" :key="l.href" :href="l.href">{{ l.label }} →</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 2. Guangsuyun Horizontal Flagship Showcase -->
    <FlagshipShowcase />

    <!-- 3. Core Editorial Research Grid -->
    <section class="xj-section">
      <div class="xj-container">
        <div class="xj-sec-head">
          <div>
            <span class="xj-eyebrow">ISSUE 2026–2027 · CORE RESEARCH</span>
            <h2>本期消费产品与权益核心研究</h2>
          </div>
          <a href="/buying-guide/" class="xj-sec-more">全部选购指南 →</a>
        </div>

        <div class="xj-editorial-grid">
          <article class="xj-card xj-ed-card">
            <span class="xj-badge xj-badge--info">X-Tradeoff</span>
            <h3><a href="/tradeoffs/monthly-vs-yearly/">月付还是年付？折合月价与长期风险边界研究</a></h3>
            <p>拆解 99 元/年与 25 元/月的真实资金敞口差异，说明为何 7 家低价年付仅报折算价时不能自动反推实付总额。</p>
          </article>
          <article class="xj-card xj-ed-card">
            <span class="xj-badge xj-badge--info">X-Value</span>
            <h3><a href="/tools/value/">长期消费价值工作台：算清实际支出与单位流量成本</a></h3>
            <p>输入计划使用月数、预计月耗流量与可选客户端授权费，直观比较周期套餐与一次性总流量的实际成本曲线。</p>
          </article>
          <article class="xj-card xj-ed-card">
            <span class="xj-badge xj-badge--info">X-Rights</span>
            <h3><a href="/entitlements/">X-Rights 权益对照：不限设备≠不限同时在线</a></h3>
            <p>支持 2–4 个品牌/套餐并排比较、高亮差异字段，并明确隔离品牌高阶定制版权益与普通入门套餐的边界。</p>
          </article>
          <article class="xj-card xj-ed-card">
            <span class="xj-badge xj-badge--warn">X-Checklist</span>
            <h3><a href="/checklist/">购买前 13 项自主核查清单（本地保存进度）</a></h3>
            <p>从入口域名归属、流量倍率、第三方订阅政策到退款条件逐项自主确认，不收集任何个人订阅或账号凭据。</p>
          </article>
        </div>
      </div>
    </section>

    <!-- 4. Brand Database Preview (15 Recommended + 19 Listed Toggle) -->
    <section class="xj-section xj-section--sand">
      <div class="xj-container">
        <div class="xj-sec-head">
          <div>
            <span class="xj-eyebrow">34 BRANDS ARCHIVE · FIXED COMMERCIAL ORDER</span>
            <h2>全品牌深度研究档案（15 家商业推荐 + 19 家收录）</h2>
            <p class="xj-sec-sub">前 15 家严格按固定商业展示顺序呈现；商业顺序不代表客观性能、稳定性或安全性排名。</p>
          </div>
          <a href="/brands/" class="xj-btn xj-btn-outline">打开完整品牌筛选库 →</a>
        </div>

        <div class="xj-home-brand-grid">
          <article v-for="b in recommended15" :key="b.brandId" class="xj-card xj-hb-card">
            <div class="xj-hb-top">
              <BrandMonogram :name="b.name" :brand-id="b.brandId" :tier="b.tier" size="sm" />
              <div>
                <div class="xj-hb-order">
                  <span>#{{ String(b.order).padStart(2, '0') }} {{ b.tierLabel }}</span>
                  <span v-if="evidenceBrandIds.has(b.brandId)" class="xj-hb-ev">· 含实测图</span>
                </div>
                <h3 class="xj-hb-title"><a :href="b.canonicalUrl">{{ b.name }}</a></h3>
              </div>
            </div>
            <p class="xj-hb-focus">{{ b.researchFocus }}</p>
            <div class="xj-hb-price tabular-nums">{{ previewPlanBadge(b) }}</div>
          </article>
        </div>

        <div class="xj-expand-bar">
          <button type="button" class="xj-btn xj-btn-outline" @click="showAllBrands = !showAllBrands">
            {{ showAllBrands ? '收起其余 19 家其他收录品牌' : '展开查看全部 19 家其他收录品牌（16–34）' }}
          </button>
        </div>

        <div v-show="showAllBrands" class="xj-home-brand-grid" style="margin-top: 16px;">
          <article v-for="b in other19" :key="b.brandId" class="xj-card xj-hb-card">
            <div class="xj-hb-top">
              <BrandMonogram :name="b.name" :brand-id="b.brandId" size="sm" />
              <div>
                <div class="xj-hb-order">
                  <span>#{{ String(b.order).padStart(2, '0') }} {{ b.isHistorical ? '历史档案' : '其他收录' }}</span>
                  <span v-if="evidenceBrandIds.has(b.brandId)" class="xj-hb-ev">· 含实测图</span>
                </div>
                <h3 class="xj-hb-title"><a :href="b.canonicalUrl">{{ b.name }}</a></h3>
              </div>
            </div>
            <p class="xj-hb-focus">{{ b.researchFocus }}</p>
            <div class="xj-hb-price tabular-nums">{{ previewPlanBadge(b) }}</div>
          </article>
        </div>
      </div>
    </section>

    <!-- 5. Tech, Clients, Evidence & Creator Ecosystem -->
    <section class="xj-section">
      <div class="xj-container">
        <div class="xj-sec-head">
          <div>
            <span class="xj-eyebrow">KNOWLEDGE &amp; CREATOR ECOSYSTEM</span>
            <h2>客户端百科、网络技术、实测证据与 AI 短剧知识库</h2>
          </div>
        </div>

        <div class="xj-eco-grid">
          <div class="xj-card xj-eco-card">
            <h3>代理客户端与兼容性（28 款）</h3>
            <p>覆盖 Windows / macOS / Android / iOS / Linux / OpenWrt，区分 Mihomo、Xray、sing-box 内核与软件独立收费授权。</p>
            <div class="xj-eco-links">
              <a href="/clients/">28 款客户端大全</a>
              <a href="/clients/clash-verge-rev/">Clash Verge Rev 教程</a>
              <a href="/compatibility/">兼容性查询矩阵</a>
            </div>
          </div>

          <div class="xj-card xj-eco-card">
            <h3>网络技术、故障与风险情报</h3>
            <p>厘清 IEPL / IPLC / BGP / VLESS 与标称带宽差异；提供规则式故障排查向导及跑路/退款风险判据。</p>
            <div class="xj-eco-links">
              <a href="/network/iepl-iplc/">IEPL 与 IPLC 区别</a>
              <a href="/diagnostics/">规则式故障诊断</a>
              <a href="/intel/">风险避坑情报</a>
            </div>
          </div>

          <div class="xj-card xj-eco-card">
            <h3>实测批次与数据证据（24 张原图）</h3>
            <p>保留 08-11 批次 16 张原图、07 月 3 张补充图与光速云 5 张三网/VLESS 截图，公开口径限制与未核验标注。</p>
            <div class="xj-eco-links">
              <a href="/evidence/">浏览 24 张原始截图</a>
              <a href="/lab/">数据研究方法与口径</a>
              <a href="/plans/">242 条去重套餐库</a>
            </div>
          </div>

          <div class="xj-card xj-eco-card">
            <h3>AI 工具、AI 短剧与免费资源</h3>
            <p>收录 45 份通用 AI 工具、40 份 AI 短剧/漫剧工具（6 大分类与 9 步制作流程）、短剧成本台及 48 项合规免费资源。</p>
            <div class="xj-eco-links">
              <a href="/ai/">通用 AI 工具（45 款）</a>
              <a href="/ai/short-drama/">AI 短剧专题</a>
              <a href="/ai/short-drama/cost/">短剧成本计算</a>
              <a href="/resources/">免费资源（48 项）</a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 6. Answer-First FAQ -->
    <section class="xj-section xj-section--sand">
      <div class="xj-container xj-faq-wrap">
        <div class="xj-sec-head">
          <div>
            <span class="xj-eyebrow">ANSWER-FIRST AEO FAQ</span>
            <h2>机场选购与权益研究常见问题</h2>
          </div>
          <a href="/search/" class="xj-sec-more">全站检索更多问答 →</a>
        </div>

        <div class="xj-faq-list">
          <div v-for="(item, idx) in homeFaqs" :key="idx" class="xj-card xj-faq-item">
            <button
              type="button"
              class="xj-faq-trigger"
              :aria-expanded="openFaqIdx === idx"
              @click="openFaqIdx = openFaqIdx === idx ? null : idx"
            >
              <span>{{ item.q }}</span>
              <span>{{ openFaqIdx === idx ? '−' : '+' }}</span>
            </button>
            <div v-show="openFaqIdx === idx" class="xj-faq-body">
              <p>{{ item.a }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.xj-hero {
  padding-block: 36px 28px;
  border-bottom: 1px solid var(--xj-border-soft);
}

.xj-hero-grid {
  display: grid;
  grid-template-columns: 1.02fr 1.15fr;
  gap: 28px;
  align-items: stretch;
}

@media (max-width: 980px) {
  .xj-hero-grid {
    grid-template-columns: 1fr;
  }
}

.xj-hero-left {
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.xj-hero-kicker {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}

.xj-hero-slogan {
  font-weight: 700;
  color: var(--xj-copper-dark);
  font-size: 0.95rem;
}

.xj-hero-h1 {
  margin: 0 0 14px;
  font-size: clamp(1.65rem, 3vw, 2.35rem);
  line-height: 1.24;
  color: var(--xj-ink-strong);
  letter-spacing: -0.02em;
}

.xj-hero-lead {
  margin: 0 0 22px;
  font-size: 0.98rem;
  color: var(--xj-muted);
  line-height: 1.72;
}

.xj-hero-ctas {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.xj-hero-right {
  background: var(--xj-surface);
  border: 1px solid var(--xj-border);
  border-radius: var(--xj-radius-lg);
  padding: 18px;
  box-shadow: var(--xj-shadow-sm);
  display: flex;
  flex-direction: column;
}

.xj-matrix-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding-bottom: 10px;
  margin-bottom: 12px;
  border-bottom: 1px solid var(--xj-border-soft);
}

.xj-matrix-note {
  font-size: 0.74rem;
  color: var(--xj-muted);
}

.xj-matrix-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  flex: 1;
}

@media (max-width: 560px) {
  .xj-matrix-grid {
    grid-template-columns: 1fr;
  }
}

.xj-matrix-card {
  background: var(--xj-bg);
  border: 1px solid var(--xj-border);
  border-radius: var(--xj-radius-md);
  padding: 14px;
  display: flex;
  flex-direction: column;
}

.xj-matrix-code {
  font-family: var(--xj-font-mono);
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--xj-copper-dark);
}

.xj-matrix-title {
  margin: 4px 0 6px;
  font-size: 1.05rem;
  color: var(--xj-ink-strong);
}

.xj-matrix-desc {
  margin: 0 0 10px;
  font-size: 0.82rem;
  color: var(--xj-muted);
  line-height: 1.5;
}

.xj-matrix-links {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 0.82rem;
  font-weight: 700;
}

.xj-section {
  padding-block: 42px;
}

.xj-section--sand {
  background: var(--xj-sand);
  border-top: 1px solid var(--xj-border-soft);
  border-bottom: 1px solid var(--xj-border-soft);
}

.xj-sec-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 12px;
  margin-bottom: 20px;
}

.xj-sec-head h2 {
  margin: 4px 0 0;
  font-size: clamp(1.25rem, 2.2vw, 1.65rem);
  color: var(--xj-ink-strong);
}

.xj-sec-sub {
  margin: 4px 0 0;
  font-size: 0.86rem;
  color: var(--xj-muted);
}

.xj-sec-more {
  font-weight: 700;
  font-size: 0.9rem;
}

.xj-editorial-grid,
.xj-eco-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 14px;
}

.xj-ed-card,
.xj-eco-card {
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.xj-ed-card h3,
.xj-eco-card h3 {
  margin: 2px 0 0;
  font-size: 1.05rem;
}

.xj-ed-card p,
.xj-eco-card p {
  margin: 0;
  font-size: 0.86rem;
  color: var(--xj-muted);
  line-height: 1.58;
}

.xj-eco-links {
  margin-top: auto;
  padding-top: 10px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px 14px;
  font-size: 0.84rem;
  font-weight: 700;
}

.xj-home-brand-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(225px, 1fr));
  gap: 12px;
}

.xj-hb-card {
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.xj-hb-top {
  display: flex;
  align-items: center;
  gap: 10px;
}

.xj-hb-order {
  font-size: 0.72rem;
  color: var(--xj-muted);
  font-weight: 600;
}

.xj-hb-ev {
  color: var(--xj-ok-fg);
}

.xj-hb-title {
  margin: 1px 0 0;
  font-size: 1rem;
}

.xj-hb-title a {
  color: var(--xj-ink-strong);
  text-decoration: none;
}

.xj-hb-title a:hover {
  color: var(--xj-copper-dark);
  text-decoration: underline;
}

.xj-hb-focus {
  margin: 0;
  font-size: 0.82rem;
  color: var(--xj-muted);
  line-height: 1.45;
}

.xj-hb-price {
  margin-top: auto;
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--xj-copper-dark);
}

.xj-expand-bar {
  margin-top: 18px;
  text-align: center;
}

.xj-faq-list {
  display: grid;
  gap: 10px;
}

.xj-faq-trigger {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 15px 18px;
  background: transparent;
  border: none;
  font-size: 0.98rem;
  font-weight: 700;
  color: var(--xj-ink-strong);
  text-align: left;
  cursor: pointer;
}

.xj-faq-body {
  padding: 0 18px 16px;
  border-top: 1px solid var(--xj-border-soft);
}

.xj-faq-body p {
  margin: 12px 0 0;
  font-size: 0.9rem;
  color: var(--xj-muted);
  line-height: 1.65;
}
</style>
