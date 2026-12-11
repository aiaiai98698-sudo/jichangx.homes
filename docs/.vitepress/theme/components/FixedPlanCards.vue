<script setup lang="ts">
import { computed } from 'vue';
import { getFixedPlansByBrand, getPlansByBrand, getBrandById, formatCycleLabel, formatDateYmd } from '../data-loader';
import AffiliateCta from './AffiliateCta.vue';

const props = defineProps<{
  brandId: string;
  mode?: 'fixed' | 'all';
  showCta?: boolean;
}>();

const brand = computed(() => getBrandById(props.brandId));
const planList = computed(() => {
  if (props.mode === 'all') return getPlansByBrand(props.brandId);
  return getFixedPlansByBrand(props.brandId);
});

function formatPrice(p: any) {
  if (p.amount === null || p.amount === undefined) {
    if (p.approxMonthlyEquivalent) {
      return `年付约 ${p.approxMonthlyEquivalent} 元/月（总价待核实）`;
    }
    return p.rawPriceText || '价格待核实';
  }
  const unit = p.billingCycle === 'monthly'
    ? '元/月'
    : p.billingCycle === 'yearly'
      ? '元/年'
      : p.billingCycle === 'quarterly'
        ? '元/季'
        : p.billingCycle === 'semiannual'
          ? '元/半年'
          : p.billingCycle === 'one_time'
            ? '元/次'
            : '元';
  return `${p.amount}${unit}`;
}

function getMonthlyEq(p: any): string | null {
  if (p.billingCycle === 'yearly' && typeof p.amount === 'number') {
    return `折合 ${(p.amount / 12).toFixed(2)} 元/月（需一次性年付）`;
  }
  if (p.billingCycle === 'one_time' && typeof p.amount === 'number' && typeof p.trafficGb === 'number' && p.trafficGb > 0) {
    return `名义约 ${(p.amount / p.trafficGb).toFixed(3)} 元/GB`;
  }
  if (p.billingCycle === 'monthly' && typeof p.amount === 'number' && typeof p.trafficGb === 'number' && p.trafficGb > 0) {
    return `名义约 ${(p.amount / p.trafficGb).toFixed(3)} 元/GB`;
  }
  return null;
}
</script>

<template>
  <section v-if="brand" class="xj-fixed-plans">
    <div class="xj-fixed-plans-head">
      <span class="xj-eyebrow">
        {{ mode === 'all' ? `${brand.name} · 全部资料套餐（${planList.length} 档）` : `${brand.name} · 固定代表套餐（月付 → 年付 → 一次性）` }}
      </span>
      <span class="xj-fixed-plans-note">
        资料核对日期：{{ formatDateYmd(brand.checkedAt) }} · 固定配置展示（禁止智能排序）
      </span>
    </div>

    <div class="xj-plan-grid">
      <div v-for="plan in planList" :key="plan.planId" class="xj-plan-card">
        <div class="xj-plan-top">
          <span class="xj-badge xj-badge--info">{{ formatCycleLabel(plan.billingCycle) }}</span>
          <span v-if="plan.saleStatus === 'historical'" class="xj-badge xj-badge--warn">历史记录</span>
        </div>
        <h3 class="xj-plan-name">{{ plan.name }}</h3>
        <div class="xj-plan-price tabular-nums">{{ formatPrice(plan) }}</div>
        <div class="xj-plan-quota tabular-nums">
          流量：{{ plan.rawTrafficText || (plan.trafficGb ? `${plan.trafficGb}GB` : '未知') }}
        </div>
        <div v-if="getMonthlyEq(plan)" class="xj-plan-sub tabular-nums">
          {{ getMonthlyEq(plan) }}
        </div>
        <div v-if="plan.trafficReset" class="xj-plan-meta">重置规则：{{ plan.trafficReset }}</div>
        <div v-if="plan.discountNote" class="xj-plan-meta">优惠条件：{{ plan.discountNote }}</div>
      </div>
    </div>

    <AffiliateCta v-if="showCta !== false" :brand-id="brandId" compact />
  </section>
</template>

<style scoped>
.xj-fixed-plans {
  margin: 22px 0;
}

.xj-fixed-plans-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.xj-fixed-plans-note {
  font-size: 0.78rem;
  color: var(--xj-muted);
}

.xj-plan-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 12px;
}

.xj-plan-card {
  background: var(--xj-surface);
  border: 1px solid var(--xj-border);
  border-radius: var(--xj-radius-md);
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.xj-plan-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.xj-plan-name {
  margin: 4px 0 0;
  font-size: 0.98rem;
  font-weight: 700;
  color: var(--xj-ink-strong);
}

.xj-plan-price {
  font-size: 1.28rem;
  font-weight: 800;
  color: var(--xj-copper-dark);
}

.xj-plan-quota {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--xj-ink);
}

.xj-plan-sub {
  font-size: 0.8rem;
  color: var(--xj-muted);
}

.xj-plan-meta {
  font-size: 0.78rem;
  color: var(--xj-muted);
  border-top: 1px dashed var(--xj-border-soft);
  padding-top: 6px;
  margin-top: 2px;
}
</style>
