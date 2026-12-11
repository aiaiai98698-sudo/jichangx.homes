<script setup lang="ts">
import { computed, ref } from 'vue';
import aiToolsData from '../../../../data/ai-tools.json';

const cat = ref<string>('all');
const q = ref<string>('');

const categories = computed(() => [...new Set(aiToolsData.map((t) => t.category).filter(Boolean))]);

const filtered = computed(() => {
  const s = q.value.trim().toLowerCase();
  return aiToolsData.filter((t) => {
    if (cat.value !== 'all' && t.category !== cat.value) return false;
    if (s) {
      const hay = `${t.name} ${t.provider} ${t.category} ${t.answerFirst}`.toLowerCase();
      if (!hay.includes(s)) return false;
    }
    return true;
  });
});
</script>

<template>
  <section class="xj-ai-dir" aria-label="45 份通用 AI 工具档案">
    <div class="xj-card xj-ai-controls">
      <input v-model="q" type="search" placeholder="检索 AI 工具名称、提供方或用途..." aria-label="检索 AI 工具" />
      <select v-model="cat" aria-label="按工具分类筛选">
        <option value="all">全部 8 大分类（45 款）</option>
        <option v-for="c in categories" :key="c" :value="c">{{ c }}</option>
      </select>
    </div>

    <div class="xj-ai-count">当前显示 <strong class="tabular-nums">{{ filtered.length }}</strong> / 45 份 AI 工具档案（工具资格、地区与费用独立核查，不绑定机场购买）</div>

    <div class="xj-ai-grid">
      <article v-for="t in filtered" :id="`card-${t.entityId}`" :key="t.entityId" class="xj-card xj-ai-card">
        <div class="xj-ai-badges">
          <span class="xj-badge xj-badge--info">{{ t.category }}</span>
          <span v-if="t.isHistorical" class="xj-badge xj-badge--warn">历史档案</span>
        </div>
        <h3>{{ t.name }}</h3>
        <div class="xj-ai-prov">提供方：{{ t.provider }}</div>
        <p>{{ t.answerFirst }}</p>
        <div class="xj-ai-foot">
          <a v-if="t.officialUrl" :href="t.officialUrl" target="_blank" rel="noopener noreferrer">官方入口</a>
          <span class="xj-ai-status">{{ t.status }}</span>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.xj-ai-controls {
  display: grid;
  grid-template-columns: 1.5fr 1fr;
  gap: 12px;
  padding: 14px;
  margin-bottom: 12px;
}

@media (max-width: 640px) {
  .xj-ai-controls { grid-template-columns: 1fr; }
}

.xj-ai-controls input,
.xj-ai-controls select {
  padding: 8px 10px;
  border: 1px solid var(--xj-border);
  border-radius: var(--xj-radius-sm);
  background: var(--xj-bg);
}

.xj-ai-count {
  font-size: 0.85rem;
  color: var(--xj-muted);
  margin-bottom: 12px;
}

.xj-ai-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(265px, 1fr));
  gap: 14px;
}

.xj-ai-card {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.xj-ai-badges {
  display: flex;
  gap: 6px;
}

.xj-ai-card h3 {
  margin: 0;
  font-size: 1.05rem;
}

.xj-ai-prov {
  font-size: 0.78rem;
  color: var(--xj-muted);
}

.xj-ai-card p {
  margin: 0;
  font-size: 0.85rem;
  line-height: 1.55;
}

.xj-ai-foot {
  margin-top: auto;
  padding-top: 8px;
  border-top: 1px solid var(--xj-border-soft);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  font-size: 0.78rem;
}

.xj-ai-status {
  color: var(--xj-muted);
}
</style>
