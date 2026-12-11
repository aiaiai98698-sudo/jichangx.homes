<script setup lang="ts">
import { computed, ref } from 'vue';
import freeResourcesData from '../../../../data/resources.json';

const cat = ref<string>('all');
const q = ref<string>('');

const categories = computed(() => [...new Set(freeResourcesData.map((r) => r.category).filter(Boolean))]);

const filtered = computed(() => {
  const s = q.value.trim().toLowerCase();
  return freeResourcesData.filter((r) => {
    if (cat.value !== 'all' && r.category !== cat.value) return false;
    if (s) {
      const hay = `${r.name} ${r.provider || ''} ${r.category || ''} ${r.freeType || ''} ${r.answerFirst || ''}`.toLowerCase();
      if (!hay.includes(s)) return false;
    }
    return true;
  });
});
</script>

<template>
  <section class="xj-res-dir" aria-label="48 份免费资源分享档案">
    <div class="xj-card xj-res-controls">
      <input v-model="q" type="search" placeholder="检索免费工具、开源软件或设计素材..." aria-label="检索免费资源" />
      <select v-model="cat" aria-label="按资源分类筛选">
        <option value="all">全部 8 大分类（48 项）</option>
        <option v-for="c in categories" :key="c" :value="c">{{ c }}</option>
      </select>
    </div>

    <div class="xj-res-count">当前显示 <strong class="tabular-nums">{{ filtered.length }}</strong> / 48 份合规免费与开源资源档案（不含盗版、破解或共享账号）</div>

    <div class="xj-res-grid">
      <article v-for="r in filtered" :id="`card-${r.resourceId}`" :key="r.resourceId" class="xj-card xj-res-card">
        <div class="xj-res-top">
          <span class="xj-badge xj-badge--info">{{ r.category }}</span>
          <span class="xj-badge xj-badge--ok">{{ r.freeType }}</span>
        </div>
        <h3>{{ r.name }}</h3>
        <div class="xj-res-meta">提供方：{{ r.provider }} · 平台：{{ r.platform }}</div>
        <p>{{ r.answerFirst }}</p>
        <p class="xj-res-limits"><strong>限制：</strong>{{ r.limits }}</p>
        <div class="xj-res-foot">
          <a v-if="r.officialUrl" :href="r.officialUrl" target="_blank" rel="noopener noreferrer">官方合规入口</a>
          <a v-if="r.relatedAiUrl" :href="r.relatedAiUrl">关联 AI 实体 →</a>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.xj-res-controls {
  display: grid;
  grid-template-columns: 1.5fr 1fr;
  gap: 12px;
  padding: 14px;
  margin-bottom: 12px;
}

@media (max-width: 640px) {
  .xj-res-controls { grid-template-columns: 1fr; }
}

.xj-res-controls input,
.xj-res-controls select {
  padding: 8px 10px;
  border: 1px solid var(--xj-border);
  border-radius: var(--xj-radius-sm);
  background: var(--xj-bg);
}

.xj-res-count {
  font-size: 0.85rem;
  color: var(--xj-muted);
  margin-bottom: 12px;
}

.xj-res-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(265px, 1fr));
  gap: 14px;
}

.xj-res-card {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.xj-res-top {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.xj-res-card h3 {
  margin: 0;
  font-size: 1.04rem;
}

.xj-res-meta {
  font-size: 0.78rem;
  color: var(--xj-muted);
}

.xj-res-card p {
  margin: 0;
  font-size: 0.84rem;
  line-height: 1.5;
}

.xj-res-limits {
  color: var(--xj-muted);
}

.xj-res-foot {
  margin-top: auto;
  padding-top: 8px;
  border-top: 1px solid var(--xj-border-soft);
  display: flex;
  justify-content: space-between;
  font-size: 0.8rem;
  font-weight: 600;
}
</style>
