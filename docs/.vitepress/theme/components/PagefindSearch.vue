<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';

interface SearchResultItem {
  url: string;
  title: string;
  excerpt: string;
  section: string;
}

const query = ref('');
const activeCategory = ref('all');
const loading = ref(false);
const initialized = ref(false);
const unavailableReason = ref('');
const results = ref<SearchResultItem[]>([]);
const history = ref<string[]>([]);

const categories = [
  'all',
  '机场推荐',
  '品牌档案',
  '套餐价格',
  '产品权益',
  '选购知识',
  '客户端',
  '网络技术',
  'AI工具',
  'AI短剧',
  '免费资源',
  '故障',
  '风险',
];

const quickSamples = ['光速云', 'Roxi', '99元年付', '147元一次性', '不限设备', 'Clash', 'IEPL', 'AI短剧', '短剧成本', '免费SEO工具'];
const HISTORY_KEY = 'xj_pagefind_history_v1';

let pagefindApi: any = null;

async function ensurePagefind() {
  if (pagefindApi) return pagefindApi;
  try {
    // Load generated static bundle at runtime in browser
    const pfUrl = '/pagefind/pagefind.js';
    const mod = await import(/* @vite-ignore */ pfUrl);
    if (mod?.options) {
      await mod.options({ baseUrl: '/' });
    }
    pagefindApi = mod;
    initialized.value = true;
    return pagefindApi;
  } catch {
    unavailableReason.value = '站内全文索引仅在静态构建产物（npm run build / preview）中加载；当前开发模式可使用顶部导航直接浏览各专题。';
    return null;
  }
}

async function runSearch(term?: string) {
  if (typeof term === 'string') query.value = term;
  const q = query.value.trim();
  if (!q) {
    results.value = [];
    return;
  }
  loading.value = true;
  const pf = await ensurePagefind();
  if (!pf) {
    loading.value = false;
    return;
  }
  try {
    const searchOpts = activeCategory.value !== 'all' ? { filters: { category: activeCategory.value } } : undefined;
    const searchRes = await pf.search(q, searchOpts);
    const items: SearchResultItem[] = [];
    for (const r of searchRes.results.slice(0, 30)) {
      const data = await r.data();
      items.push({
        url: data.url,
        title: data.meta?.title || data.url,
        excerpt: data.excerpt || '',
        section: data.filters?.category?.[0] || inferCategory(data.url, data.meta?.title || ''),
      });
    }
    results.value = items;
    saveHistory(q);
  } finally {
    loading.value = false;
  }
}

function selectCategory(c: string) {
  activeCategory.value = c;
  if (query.value.trim()) {
    runSearch();
  }
}

function inferCategory(url: string, title: string): string {
  if (url.includes('/recommend/')) return '机场推荐';
  if (url.includes('/brands/')) return '品牌档案';
  if (url.includes('/plans/') || url.includes('/offers/')) return '套餐价格';
  if (url.includes('/entitlements/')) return '产品权益';
  if (url.includes('/buying-guide/') || url.includes('/tradeoffs/') || url.includes('/checklist/')) return '选购知识';
  if (url.includes('/clients/') || url.includes('/compatibility/')) return '客户端';
  if (url.includes('/network/') || url.includes('/guides/') || url.includes('/knowledge/')) return '网络技术';
  if (url.includes('/short-drama/')) return 'AI短剧';
  if (url.includes('/ai/')) return 'AI工具';
  if (url.includes('/resources/')) return '免费资源';
  if (url.includes('/diagnostics/')) return '故障';
  if (url.includes('/intel/')) return '风险';
  if (title.includes('权益')) return '产品权益';
  return '品牌档案';
}

const filteredResults = computed(() => {
  if (activeCategory.value === 'all') return results.value;
  return results.value.filter((r) => r.section === activeCategory.value);
});

function saveHistory(q: string) {
  if (typeof localStorage === 'undefined') return;
  const next = [q, ...history.value.filter((x) => x !== q)].slice(0, 8);
  history.value = next;
  localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
}

function clearHistory() {
  history.value = [];
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem(HISTORY_KEY);
  }
}

onMounted(async () => {
  if (typeof localStorage !== 'undefined') {
    try {
      const saved = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
      if (Array.isArray(saved)) history.value = saved;
    } catch {
      // ignore
    }
  }
  await ensurePagefind();
});
</script>

<template>
  <section class="xj-search-app" aria-label="Pagefind 中文全站搜索">
    <form class="xj-search-form" @submit.prevent="runSearch()">
      <label for="xj-pf-input" class="sr-only">输入搜索关键词</label>
      <input
        id="xj-pf-input"
        v-model="query"
        type="search"
        placeholder="搜索品牌、套餐、权益、客户端、IEPL、AI短剧或免费资源..."
        autocomplete="off"
      />
      <button type="submit" class="xj-btn xj-btn-primary">搜索全站</button>
    </form>

    <div class="xj-quick-row">
      <span class="xj-quick-lbl">常用检索：</span>
      <button
        v-for="s in quickSamples"
        :key="s"
        type="button"
        class="xj-quick-chip"
        @click="runSearch(s)"
      >
        {{ s }}
      </button>
    </div>

    <div v-if="history.length" class="xj-history-row">
      <span class="xj-quick-lbl">本地搜索历史：</span>
      <button v-for="h in history" :key="h" type="button" class="xj-quick-chip" @click="runSearch(h)">{{ h }}</button>
      <button type="button" class="xj-clear-hist" @click="clearHistory">清除历史</button>
    </div>

    <div class="xj-cat-pills" role="tablist" aria-label="按内容分类筛选结果">
      <button
        v-for="c in categories"
        :key="c"
        type="button"
        role="tab"
        :aria-selected="activeCategory === c"
        class="xj-cat-btn"
        :class="{ 'is-active': activeCategory === c }"
        @click="selectCategory(c)"
      >
        {{ c === 'all' ? '全部分类' : c }}
      </button>
    </div>

    <div v-if="unavailableReason" class="xj-card xj-pf-notice">
      {{ unavailableReason }}
    </div>

    <div v-else-if="loading" class="xj-pf-status">正在检索静态索引...</div>

    <div v-else-if="query && filteredResults.length === 0" class="xj-card xj-pf-empty">
      未在当前静态索引中找到与「{{ query }}」匹配的页面（本检索仅覆盖本站已发布静态正文，非实时互联网搜索）。可尝试更换关键词或切换“全部分类”。
    </div>

    <div v-else-if="filteredResults.length > 0" class="xj-pf-results">
      <div class="xj-pf-count">找到 <strong class="tabular-nums">{{ filteredResults.length }}</strong> 条站内结果</div>
      <article v-for="item in filteredResults" :key="item.url" class="xj-card xj-pf-item">
        <div class="xj-pf-meta">
          <span class="xj-badge xj-badge--info">{{ item.section }}</span>
          <span class="xj-pf-url">{{ item.url }}</span>
        </div>
        <h3><a :href="item.url">{{ item.title }}</a></h3>
        <!-- eslint-disable-next-line vue/no-v-html -->
        <p class="xj-pf-excerpt" v-html="item.excerpt" />
      </article>
    </div>
  </section>
</template>

<style scoped>
.xj-search-form {
  display: flex;
  gap: 10px;
  margin-bottom: 12px;
}

.xj-search-form input {
  flex: 1;
  min-width: 0;
  padding: 11px 14px;
  border: 1.5px solid var(--xj-border);
  border-radius: var(--xj-radius-sm);
  background: var(--xj-surface);
  font-size: 1rem;
}

.xj-quick-row,
.xj-history-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-bottom: 10px;
}

.xj-quick-lbl {
  font-size: 0.8rem;
  color: var(--xj-muted);
}

.xj-quick-chip {
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid var(--xj-border);
  background: var(--xj-bg);
  font-size: 0.8rem;
  cursor: pointer;
}

.xj-quick-chip:hover {
  background: var(--xj-sand);
}

.xj-clear-hist {
  background: none;
  border: none;
  color: var(--xj-copper-dark);
  font-size: 0.8rem;
  text-decoration: underline;
  cursor: pointer;
}

.xj-cat-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 14px 0 18px;
}

.xj-cat-btn {
  padding: 5px 11px;
  border: 1px solid var(--xj-border);
  border-radius: var(--xj-radius-sm);
  background: var(--xj-surface);
  font-size: 0.82rem;
  cursor: pointer;
}

.xj-cat-btn.is-active {
  background: var(--xj-ink);
  color: #FFFFFF;
  border-color: var(--xj-ink);
}

.xj-pf-notice,
.xj-pf-empty {
  padding: 20px;
  color: var(--xj-muted);
}

.xj-pf-count {
  font-size: 0.86rem;
  color: var(--xj-muted);
  margin-bottom: 12px;
}

.xj-pf-results {
  display: grid;
  gap: 12px;
}

.xj-pf-item {
  padding: 16px 18px;
}

.xj-pf-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.xj-pf-url {
  font-family: var(--xj-font-mono);
  font-size: 0.76rem;
  color: var(--xj-muted);
}

.xj-pf-item h3 {
  margin: 0 0 6px;
  font-size: 1.06rem;
}

.xj-pf-excerpt {
  margin: 0;
  font-size: 0.88rem;
  color: var(--xj-muted);
}

.xj-pf-excerpt :deep(mark) {
  background: #FDE5C6;
  color: var(--xj-ink-strong);
  padding: 0 2px;
  border-radius: 2px;
}
</style>
