<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';

interface NavChild {
  label: string;
  href: string;
  desc: string;
}

interface NavGroup {
  label: string;
  href: string;
  summary: string;
  children: NavChild[];
}

const navGroups: NavGroup[] = [
  {
    label: '机场推荐',
    href: '/recommend/',
    summary: '15家固定商业推荐与分口径场景选型',
    children: [
      { label: '综合机场推荐', href: '/recommend/', desc: '固定15家商业推荐与选型原则' },
      { label: '机场排行榜与分口径榜单', href: '/recommend/ranking/', desc: '月付 / 年付 / 一次性严格分榜' },
      { label: '优惠码与官方入口', href: '/offers/', desc: '原始优惠条件与推广关系披露' },
    ],
  },
  {
    label: '选购指南',
    href: '/buying-guide/',
    summary: 'X-Choice 四维研究框架与核查清单',
    children: [
      { label: 'X-Choice 选购指南', href: '/buying-guide/', desc: '价格、权益、技术与风险四维系统' },
      { label: '月付与年付取舍', href: '/tradeoffs/monthly-vs-yearly/', desc: '付款周期与长期订阅风险分析' },
      { label: 'X-Tradeoff 取舍研究', href: '/tradeoffs/', desc: '全部消费取舍场景与比较工作台' },
      { label: 'X-Checklist 买前核查', href: '/checklist/', desc: '13 项可保存本地的自主核查清单' },
    ],
  },
  {
    label: '品牌深评',
    href: '/brands/',
    summary: '34 家机场品牌独立档案与光速云旗舰深评',
    children: [
      { label: '全部 34 家品牌档案', href: '/brands/', desc: '支持搜索、按协议/周期主动筛选' },
      { label: '光速云旗舰深评', href: '/brands/guangsuyun/', desc: '7 档套餐、权益拆解与实测证据' },
      { label: '品牌评测总览', href: '/reviews/', desc: '34 篇品牌研究分级与事实索引' },
    ],
  },
  {
    label: '套餐与权益',
    href: '/plans/',
    summary: '242 条去重套餐与 X-Rights 产品权益库',
    children: [
      { label: '完整套餐价格库', href: '/plans/', desc: '按真实周期区分的 231+ 原始价格行' },
      { label: 'X-Rights 权益对比', href: '/entitlements/', desc: '设备、同时在线、客户端与退款差异对比' },
      { label: '年付机场专题', href: '/plans/yearly/', desc: '折合月价 vs 实际付款与缺失总额提示' },
      { label: '一次性不限时流量', href: '/plans/one-time/', desc: '总流量与周期重置的本质区别' },
    ],
  },
  {
    label: '网络知识',
    href: '/knowledge/',
    summary: '28 款代理客户端、线路协议与故障诊断',
    children: [
      { label: '网络知识总中心', href: '/knowledge/', desc: '技术百科、教程与风险情报索引' },
      { label: '28 款代理客户端大全', href: '/clients/', desc: '六大平台客户端档案与官方入口' },
      { label: 'IEPL 与 IPLC 解析', href: '/network/iepl-iplc/', desc: '专线、BGP、中转原理与常见误区' },
      { label: '客户端兼容性查询', href: '/compatibility/', desc: '系统、内核、订阅与协议兼容矩阵' },
      { label: '网络故障诊断工具', href: '/diagnostics/', desc: '规则式排查路径与可逆修复指南' },
      { label: '消费风险情报库', href: '/intel/', desc: '长期订阅风险、跑路判据与退款研究' },
    ],
  },
  {
    label: 'AI与创作',
    href: '/ai/',
    summary: '45 份通用 AI 工具与 X-Creator AI 短剧专题',
    children: [
      { label: '通用 AI 工具知识库', href: '/ai/', desc: '45 份工具档案、地区与费用边界' },
      { label: 'AI 短剧与漫剧专题', href: '/ai/short-drama/', desc: '40 份工具、6 大分类与 9 步流程' },
      { label: '短剧制作成本计算器', href: '/ai/short-drama/cost/', desc: '按秒/积分/会员与返工系数预算台' },
      { label: '角色一致性研究', href: '/ai/short-drama/character-consistency/', desc: '角色卡与跨镜头连续性控制方法' },
      { label: '短剧版权与商用核查', href: '/ai/short-drama/rights/', desc: '肖像、声音、改编权与 AI 标识规范' },
    ],
  },
  {
    label: '工具与资源',
    href: '/tools/',
    summary: '消费计算、横向对比、免费资源与事实证据',
    children: [
      { label: '长期消费价值计算台', href: '/tools/value/', desc: 'X-Value 折合月价与单位成本计算' },
      { label: '品牌与套餐横向对比', href: '/compare/', desc: '并排比较权益、价格与实测证据' },
      { label: '48 份免费资源中心', href: '/resources/', desc: '开源软件、网络检测与设计素材' },
      { label: '实测与历史证据档案', href: '/evidence/', desc: '24 张原始测速/解锁图与限制声明' },
      { label: '选机场数据实验室', href: '/lab/', desc: '数据口径、统计边界与方法论' },
    ],
  },
];

const activeMenu = ref<number | null>(null);
const mobileOpen = ref(false);
const mobileExpanded = ref<number | null>(0);
let closeTimer: ReturnType<typeof setTimeout> | null = null;

function openMenu(idx: number) {
  if (closeTimer) clearTimeout(closeTimer);
  activeMenu.value = idx;
}

function scheduleClose() {
  closeTimer = setTimeout(() => {
    activeMenu.value = null;
  }, 160);
}

function toggleMobile() {
  mobileOpen.value = !mobileOpen.value;
}

function closeAll() {
  activeMenu.value = null;
  mobileOpen.value = false;
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    closeAll();
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown);
});
onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown);
});
</script>

<template>
  <header class="xj-header" data-pagefind-ignore>
    <div class="xj-container xj-header-inner">
      <a href="/" class="xj-brand-link" aria-label="选机场 XuanJichang 首页" @click="closeAll">
        <img
          src="/brand/logo.svg"
          alt="选机场 XuanJichang"
          width="240"
          height="48"
          class="xj-logo-desktop"
        />
        <img
          src="/brand/logo-mobile.svg"
          alt="选机场"
          width="140"
          height="40"
          class="xj-logo-mobile"
        />
      </a>

      <nav class="xj-nav" aria-label="主导航">
        <ul class="xj-nav-list">
          <li
            v-for="(group, idx) in navGroups"
            :key="group.href"
            class="xj-nav-item"
            @mouseenter="openMenu(idx)"
            @mouseleave="scheduleClose"
          >
            <a
              :href="group.href"
              class="xj-nav-trigger"
              :aria-expanded="activeMenu === idx"
              @focus="openMenu(idx)"
              @click="activeMenu = null"
            >
              <span>{{ group.label }}</span>
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                <path d="M2.5 4.5L6 8l3.5-3.5" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/>
              </svg>
            </a>

            <div
              v-show="activeMenu === idx"
              class="xj-mega"
              @mouseenter="openMenu(idx)"
              @mouseleave="scheduleClose"
            >
              <div class="xj-mega-head">
                <span class="xj-eyebrow">{{ group.label }}</span>
                <p class="xj-mega-summary">{{ group.summary }}</p>
              </div>
              <div class="xj-mega-grid">
                <a
                  v-for="child in group.children"
                  :key="child.href"
                  :href="child.href"
                  class="xj-mega-link"
                  @click="closeAll"
                >
                  <span class="xj-mega-link-title">{{ child.label }}</span>
                  <span class="xj-mega-link-desc">{{ child.desc }}</span>
                </a>
              </div>
            </div>
          </li>
        </ul>
      </nav>

      <div class="xj-header-actions">
        <a href="/search/" class="xj-search-btn" aria-label="全站搜索">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2"/>
            <path d="M20 20l-3.5-3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
          <span class="xj-search-btn-label">搜索</span>
        </a>

        <button
          type="button"
          class="xj-mobile-toggle"
          :aria-expanded="mobileOpen"
          aria-controls="xj-mobile-drawer"
          aria-label="展开或收起导航菜单"
          @click="toggleMobile"
        >
          <svg v-if="!mobileOpen" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
          <svg v-else width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </button>
      </div>
    </div>

    <!-- Mobile Drawer -->
    <div v-show="mobileOpen" id="xj-mobile-drawer" class="xj-mobile-drawer">
      <div class="xj-container xj-mobile-drawer-inner">
        <div v-for="(group, idx) in navGroups" :key="group.href" class="xj-mobile-group">
          <div class="xj-mobile-group-row">
            <a :href="group.href" class="xj-mobile-group-link" @click="closeAll">{{ group.label }}</a>
            <button
              type="button"
              class="xj-mobile-expand"
              :aria-expanded="mobileExpanded === idx"
              :aria-label="`展开 ${group.label} 子菜单`"
              @click="mobileExpanded = mobileExpanded === idx ? null : idx"
            >
              {{ mobileExpanded === idx ? '−' : '+' }}
            </button>
          </div>
          <ul v-show="mobileExpanded === idx" class="xj-mobile-sublist">
            <li v-for="child in group.children" :key="child.href">
              <a :href="child.href" @click="closeAll">{{ child.label }}</a>
            </li>
          </ul>
        </div>
        <div class="xj-mobile-footer-cta">
          <a href="/search/" class="xj-btn xj-btn-outline" @click="closeAll">全站中文搜索</a>
          <a href="/brands/guangsuyun/" class="xj-btn xj-btn-accent" @click="closeAll">光速云旗舰深评</a>
        </div>
      </div>
    </div>
  </header>
</template>

<style scoped>
.xj-header {
  position: sticky;
  top: 0;
  z-index: 40;
  background: rgba(252, 251, 247, 0.94);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--xj-border);
}

.xj-header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  min-height: var(--xj-header-h);
}

.xj-brand-link {
  display: inline-flex;
  align-items: center;
  text-decoration: none;
  flex-shrink: 0;
}

.xj-logo-desktop { display: block; height: 42px; width: auto; }
.xj-logo-mobile { display: none; height: 34px; width: auto; }

@media (max-width: 1180px) {
  .xj-logo-desktop { display: none; }
  .xj-logo-mobile { display: block; }
}

.xj-nav {
  display: none;
}

@media (min-width: 1024px) {
  .xj-nav {
    display: block;
  }
}

.xj-nav-list {
  display: flex;
  align-items: center;
  gap: 2px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.xj-nav-item {
  position: relative;
}

.xj-nav-trigger {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 8px 10px;
  border-radius: var(--xj-radius-sm);
  color: var(--xj-ink);
  font-size: 0.9rem;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
}

.xj-nav-trigger:hover {
  background: var(--xj-sand);
  color: var(--xj-ink-strong);
}

.xj-mega {
  position: absolute;
  top: calc(100% + 6px);
  left: -24px;
  width: 440px;
  max-width: calc(100vw - 32px);
  background: var(--xj-surface);
  border: 1px solid var(--xj-border);
  border-radius: var(--xj-radius-md);
  box-shadow: var(--xj-shadow-md);
  padding: 16px;
  z-index: 60;
}

.xj-nav-item:nth-last-child(-n+2) .xj-mega {
  left: auto;
  right: 0;
}

.xj-mega-head {
  padding-bottom: 10px;
  margin-bottom: 10px;
  border-bottom: 1px solid var(--xj-border-soft);
}

.xj-mega-summary {
  margin: 4px 0 0;
  font-size: 0.8125rem;
  color: var(--xj-muted);
}

.xj-mega-grid {
  display: grid;
  gap: 6px;
}

.xj-mega-link {
  display: flex;
  flex-direction: column;
  padding: 8px 10px;
  border-radius: var(--xj-radius-sm);
  text-decoration: none;
}

.xj-mega-link:hover {
  background: var(--xj-sand);
}

.xj-mega-link-title {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--xj-ink-strong);
}

.xj-mega-link-desc {
  font-size: 0.78rem;
  color: var(--xj-muted);
}

.xj-header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.xj-search-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 12px;
  border: 1px solid var(--xj-border);
  border-radius: var(--xj-radius-sm);
  background: var(--xj-surface);
  color: var(--xj-ink);
  font-size: 0.85rem;
  font-weight: 600;
  text-decoration: none;
}

.xj-search-btn:hover {
  border-color: var(--xj-ink);
  background: var(--xj-sand);
}

.xj-mobile-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border: 1px solid var(--xj-border);
  border-radius: var(--xj-radius-sm);
  background: var(--xj-surface);
  color: var(--xj-ink);
  cursor: pointer;
}

@media (min-width: 1024px) {
  .xj-mobile-toggle {
    display: none;
  }
}

.xj-mobile-drawer {
  border-top: 1px solid var(--xj-border);
  background: var(--xj-surface);
  max-height: calc(100vh - var(--xj-header-h));
  overflow-y: auto;
}

.xj-mobile-drawer-inner {
  padding-block: 14px 22px;
}

.xj-mobile-group {
  border-bottom: 1px solid var(--xj-border-soft);
  padding-block: 8px;
}

.xj-mobile-group-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.xj-mobile-group-link {
  font-weight: 700;
  font-size: 1rem;
  color: var(--xj-ink-strong);
  text-decoration: none;
  padding-block: 6px;
}

.xj-mobile-expand {
  width: 34px;
  height: 34px;
  border: 1px solid var(--xj-border);
  border-radius: var(--xj-radius-sm);
  background: var(--xj-bg);
  color: var(--xj-ink);
  font-size: 1.1rem;
  cursor: pointer;
}

.xj-mobile-sublist {
  list-style: none;
  margin: 6px 0 4px;
  padding: 0 0 0 12px;
}

.xj-mobile-sublist a {
  display: block;
  padding: 6px 0;
  color: var(--xj-muted);
  text-decoration: none;
  font-size: 0.9rem;
}

.xj-mobile-footer-cta {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-top: 16px;
}
</style>
