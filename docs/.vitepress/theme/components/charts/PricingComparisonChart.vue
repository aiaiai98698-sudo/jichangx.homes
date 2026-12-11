<script setup lang="ts">
import { computed, ref } from 'vue';
import { siteData, formatCycleLabel } from '../../data-loader';
import ReportFrame from './ReportFrame.vue';

const props = defineProps<{
  defaultCycle?: 'monthly' | 'yearly' | 'one_time';
}>();

const selectedCycle = ref<'monthly' | 'yearly' | 'one_time'>(props.defaultCycle || 'monthly');

const rows = computed(() => {
  const list = siteData.plansData.plans.filter(
    (p) =>
      p.billingCycle === selectedCycle.value &&
      typeof p.amount === 'number' &&
      p.amount > 0 &&
      p.saleStatus !== 'historical'
  );
  // Deduplicate by brandId keeping lowest entry tier in that cycle for comparable snapshot
  const byBrand = new Map<string, any>();
  for (const p of list) {
    if (p.amount === null || p.amount === undefined) continue;
    const prev = byBrand.get(p.brandId);
    if (!prev || prev.amount === null || p.amount < prev.amount) {
      byBrand.set(p.brandId, p);
    }
  }
  return [...byBrand.values()].sort((a, b) => a.amount - b.amount).slice(0, 14);
});

const maxAmount = computed(() => Math.max(...rows.value.map((r) => r.amount || 0), 1));
</script>

<template>
  <ReportFrame
    title="分周期实付入门门槛对照（严禁跨周期混排）"
    source-label="品牌资料库结构化价格表"
    observed-date="2026-12-09"
    :limitations="[
      '严格区分月付 / 年付实付总额 / 一次性实付金额，禁止混入同榜',
      '仅纳入资料提供明确实付总额且非历史档案的品牌',
      '缺总价的低预算年付（如仅标约5.6元/月）不纳入实付总额条形图'
    ]"
  >
    <div class="xj-cycle-tabs" role="tablist" aria-label="付款周期切换">
      <button
        type="button"
        role="tab"
        :aria-selected="selectedCycle === 'monthly'"
        class="xj-obs-tab"
        :class="{ 'is-active': selectedCycle === 'monthly' }"
        @click="selectedCycle = 'monthly'"
      >
        月付实付对比
      </button>
      <button
        type="button"
        role="tab"
        :aria-selected="selectedCycle === 'yearly'"
        class="xj-obs-tab"
        :class="{ 'is-active': selectedCycle === 'yearly' }"
        @click="selectedCycle = 'yearly'"
      >
        年付实付总额对比
      </button>
      <button
        type="button"
        role="tab"
        :aria-selected="selectedCycle === 'one_time'"
        class="xj-obs-tab"
        :class="{ 'is-active': selectedCycle === 'one_time' }"
        @click="selectedCycle = 'one_time'"
      >
        一次性流量实付对比
      </button>
    </div>

    <div class="xj-bar-list">
      <div v-for="r in rows" :key="r.planId" class="xj-bar-row">
        <div class="xj-bar-label">
          <a :href="`/brands/${r.brandId}/`" class="xj-obs-link">{{ r.brandName }}</a>
          <span class="xj-bar-sub">{{ r.name }}</span>
        </div>
        <div class="xj-bar-track" aria-hidden="true">
          <div
            class="xj-bar-fill"
            :style="{ width: Math.max(4, Math.round((r.amount / maxAmount) * 100)) + '%' }"
          />
        </div>
        <div class="xj-bar-val tabular-nums">
          ¥{{ r.amount }} · {{ r.rawTrafficText || (r.trafficGb ? `${r.trafficGb}GB` : '未知') }}
        </div>
      </div>
    </div>

    <template #table>
      <table>
        <thead>
          <tr>
            <th>品牌</th>
            <th>套餐名称</th>
            <th>付款周期</th>
            <th>实付金额 (CNY)</th>
            <th>流量规格</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in rows" :key="r.planId">
            <td><a :href="`/brands/${r.brandId}/`" class="xj-obs-link">{{ r.brandName }}</a></td>
            <td>{{ r.name }}</td>
            <td>{{ formatCycleLabel(r.billingCycle) }}</td>
            <td class="tabular-nums">¥{{ r.amount }}</td>
            <td class="tabular-nums">{{ r.rawTrafficText || '未知' }}</td>
          </tr>
        </tbody>
      </table>
    </template>
  </ReportFrame>
</template>

<style scoped>
.xj-cycle-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}

.xj-obs-tab {
  padding: 6px 12px;
  border-radius: 6px;
  border: 1px solid var(--obs-border);
  background: var(--obs-panel-2);
  color: var(--obs-muted);
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
}

.xj-obs-tab.is-active {
  background: #EAA45F;
  color: #101827;
  border-color: #EAA45F;
}

.xj-bar-list {
  display: grid;
  gap: 10px;
}

.xj-bar-row {
  display: grid;
  grid-template-columns: 180px minmax(80px, 1fr) 150px;
  align-items: center;
  gap: 12px;
}

@media (max-width: 720px) {
  .xj-bar-row {
    grid-template-columns: 1fr;
    gap: 4px;
  }
}

.xj-bar-label {
  display: flex;
  flex-direction: column;
  font-size: 0.84rem;
}

.xj-bar-sub {
  font-size: 0.74rem;
  color: var(--obs-muted);
}

.xj-obs-link {
  color: var(--obs-text);
  font-weight: 700;
  text-decoration: underline;
}

.xj-bar-track {
  height: 12px;
  background: var(--obs-panel-2);
  border: 1px solid var(--obs-grid);
  border-radius: 999px;
  overflow: hidden;
}

.xj-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #8CA9D6, #EAA45F);
  border-radius: 999px;
}

.xj-bar-val {
  font-size: 0.84rem;
  color: var(--obs-text);
  text-align: right;
}

@media (max-width: 720px) {
  .xj-bar-val {
    text-align: left;
  }
}
</style>
