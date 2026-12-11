<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch } from 'vue';
import { useData, useRoute } from 'vitepress';
import SiteHeader from '../components/SiteHeader.vue';
import SiteFooter from '../components/SiteFooter.vue';
import HomePage from '../components/HomePage.vue';
import NotFoundPage from '../components/NotFoundPage.vue';

const { frontmatter, page } = useData();
const route = useRoute();

const isHome = computed(() => frontmatter.value.layout === 'home' || route.path === '/');
const isWide = computed(() => Boolean(frontmatter.value.wide));
const is404 = computed(() => page.value.isNotFound || route.path === '/404.html');

const progress = ref(0);
const tocItems = ref<{ id: string; text: string; level: number }[]>([]);

function updateProgress() {
  if (typeof window === 'undefined') return;
  const doc = document.documentElement;
  const max = doc.scrollHeight - window.innerHeight;
  progress.value = max > 0 ? Math.min(100, Math.round((window.scrollY / max) * 100)) : 0;
}

function scanToc() {
  if (typeof document === 'undefined') return;
  const container = document.querySelector('.xj-prose');
  if (!container) {
    tocItems.value = [];
    return;
  }
  const headings = [...container.querySelectorAll('h2, h3')];
  tocItems.value = headings
    .filter((h) => h.id && h.textContent)
    .map((h) => ({
      id: h.id,
      text: (h.textContent || '').replace(/#$/, '').trim(),
      level: h.tagName === 'H2' ? 2 : 3,
    }));
}

const tocH2Items = computed(() => tocItems.value.filter((t) => t.level === 2));

const pagefindCategory = computed(() => {
  const p = route.path || '/';
  if (p.startsWith('/recommend/')) return '机场推荐';
  if (p.startsWith('/brands/') || p.startsWith('/reviews/')) return '品牌档案';
  if (p.startsWith('/plans/') || p.startsWith('/offers/')) return '套餐价格';
  if (p.startsWith('/entitlements/')) return '产品权益';
  if (p.startsWith('/buying-guide/') || p.startsWith('/tradeoffs/') || p.startsWith('/checklist/') || p.startsWith('/compare/') || p.startsWith('/tools/')) return '选购知识';
  if (p.startsWith('/clients/') || p.startsWith('/compatibility/')) return '客户端';
  if (p.startsWith('/network/') || p.startsWith('/guides/') || p.startsWith('/knowledge/') || p.startsWith('/scenarios/') || p.startsWith('/evidence/') || p.startsWith('/lab/')) return '网络技术';
  if (p.startsWith('/ai/short-drama/')) return 'AI短剧';
  if (p.startsWith('/ai/')) return 'AI工具';
  if (p.startsWith('/resources/')) return '免费资源';
  if (p.startsWith('/diagnostics/')) return '故障';
  if (p.startsWith('/intel/')) return '风险';
  return '选购知识';
});

const breadcrumbs = computed(() => {
  const path = route.path || '/';
  if (path === '/') return [];
  const labelMap: Record<string, string> = {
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
    sitemap: 'HTML 网站地图',
  };
  const segs = path.split('/').filter(Boolean);
  const crumbs = [{ label: '首页', href: '/' }];
  for (let i = 0; i < segs.length; i++) {
    const href = `/${segs.slice(0, i + 1).join('/')}/`;
    const isLast = i === segs.length - 1;
    crumbs.push({
      label: (isLast && frontmatter.value.shortTitle) ? String(frontmatter.value.shortTitle) : (labelMap[segs[i]] || String(frontmatter.value.title || segs[i]).split('｜')[0]),
      href,
    });
  }
  return crumbs;
});

onMounted(() => {
  scanToc();
  updateProgress();
  window.addEventListener('scroll', updateProgress, { passive: true });
});

watch(
  () => route.path,
  () => {
    setTimeout(() => {
      scanToc();
      updateProgress();
    }, 60);
  }
);

onUnmounted(() => {
  window.removeEventListener('scroll', updateProgress);
});
</script>

<template>
  <div class="xj-shell">
    <div
      v-if="!isHome && !is404"
      class="xj-progress-bar"
      :style="{ width: progress + '%' }"
      aria-hidden="true"
    />

    <SiteHeader />

      <main id="main-content" class="xj-main">
      <NotFoundPage v-if="is404" />
      <HomePage v-else-if="isHome" />
      <div v-else class="xj-container">
        <nav v-if="breadcrumbs.length" class="xj-breadcrumb" aria-label="面包屑导航" data-pagefind-ignore>
          <template v-for="(c, i) in breadcrumbs" :key="c.href">
            <span v-if="i > 0" class="xj-bc-sep" aria-hidden="true">/</span>
            <a v-if="i < breadcrumbs.length - 1" :href="c.href">{{ c.label }}</a>
            <span v-else class="xj-bc-current" aria-current="page">{{ c.label }}</span>
          </template>
        </nav>

        <div
          class="xj-prose-layout"
          :class="{ 'xj-prose-layout--with-toc': !isWide && tocItems.length > 2 }"
        >
          <article class="xj-prose" :class="{ 'xj-prose--wide': isWide }" :data-pagefind-body="!frontmatter.noindex ? '' : undefined">
            <span v-if="!frontmatter.noindex" class="sr-only" data-pagefind-filter="category">{{ pagefindCategory }}</span>
            <details
              v-if="tocH2Items.length > 2"
              class="xj-inline-toc"
              :class="{ 'xj-inline-toc--wide': isWide }"
              data-pagefind-ignore
            >
              <summary>
                <span>本页章节快速跳转（{{ tocH2Items.length }} 节）</span>
                <span aria-hidden="true">展开 / 收起 ▾</span>
              </summary>
              <ul class="xj-inline-toc-list">
                <li v-for="item in tocH2Items" :key="item.id">
                  <a :href="'#' + item.id">{{ item.text }}</a>
                </li>
              </ul>
            </details>
            <Content />
          </article>

          <aside v-if="!isWide && tocItems.length > 2" class="xj-toc" aria-label="本页目录" data-pagefind-ignore>
            <div class="xj-toc-title">本页目录</div>
            <ul>
              <li
                v-for="item in tocItems"
                :key="item.id"
                :style="{ paddingLeft: item.level === 3 ? '12px' : '0' }"
              >
                <a :href="'#' + item.id">{{ item.text }}</a>
              </li>
            </ul>
          </aside>
        </div>
      </div>
    </main>

    <SiteFooter />
  </div>
</template>

<style scoped>
.xj-shell {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.xj-main {
  flex: 1 0 auto;
}

.xj-progress-bar {
  position: fixed;
  top: 0;
  left: 0;
  height: 3px;
  background: var(--xj-accent);
  z-index: 60;
  transition: width 0.08s linear;
}

.xj-breadcrumb {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  padding-top: 18px;
  font-size: 0.84rem;
  color: var(--xj-muted);
}

.xj-breadcrumb a {
  color: var(--xj-muted);
  text-decoration: none;
}

.xj-breadcrumb a:hover {
  color: var(--xj-copper-dark);
  text-decoration: underline;
}

.xj-bc-sep {
  color: var(--xj-border);
}

.xj-bc-current {
  color: var(--xj-ink-strong);
  font-weight: 600;
}
</style>
