<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { siteData } from '../data-loader';

const BOOKMARK_KEY = 'xj_tradeoff_bookmarks_v1';
const bookmarkedPairs = ref<string[]>([]);

onMounted(() => {
  if (typeof localStorage === 'undefined') return;
  try {
    const saved = JSON.parse(localStorage.getItem(BOOKMARK_KEY) || '[]');
    if (Array.isArray(saved)) bookmarkedPairs.value = saved.filter((x) => typeof x === 'string');
  } catch {
    // ignore corrupted storage
  }
});

watch(
  bookmarkedPairs,
  (val) => {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(BOOKMARK_KEY, JSON.stringify(val));
    } catch {
      // ignore quota errors
    }
  },
  { deep: true }
);

const scenarios = [
  {
    id: 'monthly-vs-yearly',
    title: '月付 vs 年付：现金流、折算月价与长期订阅风险',
    href: '/tradeoffs/monthly-vs-yearly/',
    gain: '年付常见折合月价明显低于单月付（如光速云轻量版 99元/年折合 8.25元/月，对比极速版 25元/月）',
    cost: '一次性锁定 12 个月资金，如遇网络需求变化、线路调整或停运风险无法按月止损',
    unknown: '部分低价年付（大佬云等 7 家）仅给出约 5.6 元/月折算均价，未公布实际年付总额',
  },
  {
    id: 'yearly-vs-onetime',
    title: '年付周期流量 vs 一次性不限时流量',
    href: '/plans/one-time/',
    gain: '一次性总流量跨月不清零，适合月用量波动大或仅作备用网络的用户',
    cost: '单位名义每 GB 成本通常高于年付满额使用，且“不限时”不等于品牌永久运营保证',
    unknown: '第三方订阅是否对一次性套餐额外限制（如快狸资料注明第三方订阅仅限一次性套餐）',
  },
  {
    id: 'client-policy',
    title: '自研专属客户端 vs 通用第三方订阅（Clash / Shadowrocket）',
    href: '/compatibility/',
    gain: '自研端上手门槛低；第三方订阅可自定义分流规则与复用已购客户端',
    cost: '仅提供自研端的品牌（如隐形人资料标注）无法直接导入 Clash Verge Rev 或小火箭',
    unknown: '部分品牌商业软件（如 iOS Surge/Stash/Shadowrocket）需额外向 App Store 付费购买',
  },
  {
    id: 'budget-vs-tier',
    title: '低预算入门档 vs 高配专线 / 独享定制档',
    href: '/entitlements/',
    gain: '入门档降低试错门槛；高配或定制档（如光速云 680元定制版）可覆盖独立部署与独享原生 IP',
    cost: '绝不能将高配定制版的独享 IP、多端同时在线或 2.5Gbps 标称规格误以为普通月付也具备',
    unknown: '共享节点在晚高峰时段在不同地区运营商下的长期稳定性未独立持续观测',
  },
];

function toggleBookmark(id: string) {
  if (bookmarkedPairs.value.includes(id)) {
    bookmarkedPairs.value = bookmarkedPairs.value.filter((x) => x !== id);
  } else {
    bookmarkedPairs.value.push(id);
  }
}

const brandA = ref('guangsuyun');
const brandB = ref('twilight');
const infoA = computed(() => siteData.brands.find((b) => b.brandId === brandA.value));
const infoB = computed(() => siteData.brands.find((b) => b.brandId === brandB.value));
</script>

<template>
  <section class="xj-tradeoff" aria-label="X-Tradeoff 产品取舍工作台">
    <div class="xj-to-grid">
      <article v-for="s in scenarios" :key="s.id" class="xj-card xj-to-card">
        <div class="xj-to-head">
          <h3><a :href="s.href">{{ s.title }}</a></h3>
          <button
            type="button"
            class="xj-bookmark-btn"
            :aria-pressed="bookmarkedPairs.includes(s.id)"
            @click="toggleBookmark(s.id)"
          >
            {{ bookmarkedPairs.includes(s.id) ? '★ 已收藏专题' : '☆ 收藏取舍' }}
          </button>
        </div>
        <p><strong>获得的权益：</strong>{{ s.gain }}</p>
        <p><strong>增加的约束：</strong>{{ s.cost }}</p>
        <p class="xj-to-unk"><strong>常见未知项：</strong>{{ s.unknown }}</p>
      </article>
    </div>

    <div class="xj-card xj-to-pair" style="margin-top: 20px;">
      <h3>快速选择两家品牌查看核心资料取舍</h3>
      <div class="xj-to-selects">
        <select v-model="brandA" aria-label="选择对比品牌 A">
          <option v-for="b in siteData.brands" :key="b.brandId" :value="b.brandId">{{ b.name }}</option>
        </select>
        <span>对比</span>
        <select v-model="brandB" aria-label="选择对比品牌 B">
          <option v-for="b in siteData.brands" :key="b.brandId" :value="b.brandId">{{ b.name }}</option>
        </select>
      </div>

      <div v-if="infoA && infoB" class="xj-to-compare-cols">
        <div class="xj-to-col">
          <h4><a :href="infoA.canonicalUrl">{{ infoA.name }}</a></h4>
          <p>{{ infoA.baseSummary }}</p>
          <p><strong>研究主轴：</strong>{{ infoA.researchFocus }}</p>
          <p><strong>线路/协议资料：</strong>{{ infoA.routes.join('、') || '未知' }} / {{ infoA.protocols.join('、') || '未知' }}</p>
        </div>
        <div class="xj-to-col">
          <h4><a :href="infoB.canonicalUrl">{{ infoB.name }}</a></h4>
          <p>{{ infoB.baseSummary }}</p>
          <p><strong>研究主轴：</strong>{{ infoB.researchFocus }}</p>
          <p><strong>线路/协议资料：</strong>{{ infoB.routes.join('、') || '未知' }} / {{ infoB.protocols.join('、') || '未知' }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.xj-to-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 14px;
}

.xj-to-card {
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.xj-to-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px;
}

.xj-to-head h3 {
  margin: 0;
  font-size: 1.04rem;
}

.xj-bookmark-btn {
  padding: 4px 8px;
  border-radius: 4px;
  border: 1px solid var(--xj-border);
  background: var(--xj-bg);
  font-size: 0.76rem;
  cursor: pointer;
  white-space: nowrap;
}

.xj-to-unk {
  color: var(--xj-muted);
  font-size: 0.88rem;
}

.xj-to-pair {
  padding: 18px 20px;
}

.xj-to-pair h3 {
  margin: 0 0 12px;
}

.xj-to-selects {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
}

.xj-to-selects select {
  padding: 7px 10px;
  border: 1px solid var(--xj-border);
  border-radius: var(--xj-radius-sm);
  background: var(--xj-bg);
}

.xj-to-compare-cols {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 14px;
}

.xj-to-col {
  background: var(--xj-bg);
  border: 1px solid var(--xj-border);
  border-radius: var(--xj-radius-sm);
  padding: 14px;
}

.xj-to-col h4 {
  margin: 0 0 8px;
}
</style>
