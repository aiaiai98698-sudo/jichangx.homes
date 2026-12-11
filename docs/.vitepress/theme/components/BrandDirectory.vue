<script setup lang="ts">
import { computed, ref } from 'vue';
import { siteData } from '../data-loader';
import BrandMonogram from './BrandMonogram.vue';

const query = ref('');
const tierFilter = ref<'all' | 'recommended' | 'listed' | 'historical'>('all');
const protocolFilter = ref<string>('all');
const evidenceFilter = ref<'all' | 'has_screenshot'>('all');
const sortBy = ref<'order' | 'plans' | 'name'>('order');

const evidenceBrandSet = new Set(siteData.evidence.images.map((i) => i.brandId));

const filteredBrands = computed(() => {
  const q = query.value.trim().toLowerCase();
  const list = siteData.brands.filter((b) => {
    if (tierFilter.value === 'recommended' && b.tier === 'listed') return false;
    if (tierFilter.value === 'listed' && b.tier !== 'listed') return false;
    if (tierFilter.value === 'historical' && !b.isHistorical) return false;
    if (protocolFilter.value !== 'all' && !(b.protocols as string[]).includes(protocolFilter.value)) return false;
    if (evidenceFilter.value === 'has_screenshot' && !evidenceBrandSet.has(b.brandId)) return false;
    if (q) {
      const hay = `${b.name} ${b.brandId} ${b.researchFocus} ${b.baseSummary} ${b.routes.join(' ')} ${b.protocols.join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (sortBy.value === 'plans') {
    return [...list].sort((a, b) => b.planCountDeduped - a.planCountDeduped);
  }
  if (sortBy.value === 'name') {
    return [...list].sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));
  }
  return list;
});

function resetFilters() {
  query.value = '';
  tierFilter.value = 'all';
  protocolFilter.value = 'all';
  evidenceFilter.value = 'all';
  sortBy.value = 'order';
}
</script>

<template>
  <section class="xj-dir" aria-label="全部 34 家机场品牌数据库">
    <div class="xj-dir-controls xj-card">
      <div class="xj-dir-field">
        <label for="xj-brand-search">检索品牌、线路或特点</label>
        <input
          id="xj-brand-search"
          v-model="query"
          type="search"
          placeholder="例如：光速云、IEPL、VLESS、年付、自研客户端..."
        />
      </div>

      <div class="xj-dir-field">
        <label for="xj-tier-select">收录分区</label>
        <select id="xj-tier-select" v-model="tierFilter">
          <option value="all">全部 34 家品牌</option>
          <option value="recommended">商业推荐（前 15 家）</option>
          <option value="listed">其他收录（16–34）</option>
          <option value="historical">仅历史档案（4 家）</option>
        </select>
      </div>

      <div class="xj-dir-field">
        <label for="xj-proto-select">协议记录</label>
        <select id="xj-proto-select" v-model="protocolFilter">
          <option value="all">不限协议</option>
          <option value="VLESS">VLESS</option>
          <option value="Shadowsocks">Shadowsocks</option>
          <option value="Trojan">Trojan</option>
          <option value="VMess">VMess</option>
        </select>
      </div>

      <div class="xj-dir-field">
        <label for="xj-ev-select">实测截图</label>
        <select id="xj-ev-select" v-model="evidenceFilter">
          <option value="all">全部品牌</option>
          <option value="has_screenshot">含实测/补充截图</option>
        </select>
      </div>

      <div class="xj-dir-field">
        <label for="xj-sort-select">排序方式</label>
        <select id="xj-sort-select" v-model="sortBy">
          <option value="order">原始收录序（1–34）</option>
          <option value="plans">去重套餐数从多到少</option>
          <option value="name">品牌名称排序</option>
        </select>
      </div>
    </div>

    <div class="xj-dir-status">
      <span>当前命中 <strong class="tabular-nums">{{ filteredBrands.length }}</strong> / 34 家品牌（商业顺序不代表客观性能排名）</span>
      <button v-if="query || tierFilter !== 'all' || protocolFilter !== 'all' || evidenceFilter !== 'all' || sortBy !== 'order'" type="button" class="xj-reset-link" @click="resetFilters">
        清空筛选
      </button>
    </div>

    <div v-if="filteredBrands.length === 0" class="xj-card xj-empty-box">
      <p>未找到符合当前筛选条件的品牌档案。</p>
      <button type="button" class="xj-btn xj-btn-outline" @click="resetFilters">重置所有筛选条件</button>
    </div>

    <div v-else class="xj-brand-grid">
      <article v-for="b in filteredBrands" :key="b.brandId" class="xj-card xj-brand-card">
        <div class="xj-brand-card-top">
          <BrandMonogram :name="b.name" :brand-id="b.brandId" :tier="b.tier" size="md" />
          <div class="xj-brand-card-meta">
            <div class="xj-brand-badges">
              <span class="xj-badge" :class="b.tier === 'flagship' ? 'xj-badge--warn' : b.tier === 'recommended' ? 'xj-badge--info' : 'xj-badge--unknown'">
                {{ String(b.order).padStart(2, '0') }} · {{ b.tierLabel }}
              </span>
              <span v-if="b.isHistorical" class="xj-badge xj-badge--err">历史档案</span>
              <span v-else-if="evidenceBrandSet.has(b.brandId)" class="xj-badge xj-badge--ok">含测速图</span>
            </div>
            <h3 class="xj-brand-card-title">
              <a :href="b.canonicalUrl">{{ b.name }}</a>
            </h3>
          </div>
        </div>

        <p class="xj-brand-card-focus">{{ b.researchFocus }}</p>
        <p class="xj-brand-card-base">{{ b.baseSummary || '详见品牌独立研究档案与历史记录' }}</p>

        <div class="xj-brand-card-tags">
          <span v-for="r in b.routes" :key="r" class="xj-mini-tag">{{ r }}</span>
          <span v-for="p in b.protocols" :key="p" class="xj-mini-tag">{{ p }}</span>
          <span class="xj-mini-tag tabular-nums">{{ b.planCountDeduped }} 档资料</span>
        </div>

        <div class="xj-brand-card-foot">
          <a :href="b.canonicalUrl" class="xj-brand-more">阅读深度档案与评测 →</a>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.xj-dir-controls {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
  gap: 12px;
  padding: 16px;
  margin-bottom: 14px;
}

.xj-dir-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.xj-dir-field label {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--xj-muted);
}

.xj-dir-field input,
.xj-dir-field select {
  padding: 8px 10px;
  border: 1px solid var(--xj-border);
  border-radius: var(--xj-radius-sm);
  background: var(--xj-bg);
  color: var(--xj-ink);
  font-size: 0.88rem;
  width: 100%;
}

.xj-dir-status {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  font-size: 0.86rem;
  color: var(--xj-muted);
  margin-bottom: 14px;
}

.xj-reset-link {
  background: transparent;
  border: none;
  color: var(--xj-copper-dark);
  font-weight: 600;
  cursor: pointer;
  text-decoration: underline;
}

.xj-empty-box {
  padding: 28px;
  text-align: center;
}

.xj-brand-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
  gap: 14px;
}

.xj-brand-card {
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.xj-brand-card-top {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.xj-brand-card-meta {
  min-width: 0;
  flex: 1;
}

.xj-brand-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-bottom: 4px;
}

.xj-brand-card-title {
  margin: 0;
  font-size: 1.08rem;
}

.xj-brand-card-title a {
  color: var(--xj-ink-strong);
  text-decoration: none;
}

.xj-brand-card-title a:hover {
  color: var(--xj-copper-dark);
  text-decoration: underline;
}

.xj-brand-card-focus {
  margin: 0;
  font-size: 0.88rem;
  font-weight: 600;
  color: var(--xj-ink);
}

.xj-brand-card-base {
  margin: 0;
  font-size: 0.8rem;
  color: var(--xj-muted);
  line-height: 1.5;
}

.xj-brand-card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.xj-mini-tag {
  font-size: 0.72rem;
  padding: 2px 7px;
  border-radius: 4px;
  background: var(--xj-sand);
  color: var(--xj-ink);
}

.xj-brand-card-foot {
  margin-top: auto;
  padding-top: 8px;
  border-top: 1px solid var(--xj-border-soft);
}

.xj-brand-more {
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--xj-copper-dark);
  text-decoration: none;
}

.xj-brand-more:hover {
  text-decoration: underline;
}
</style>
