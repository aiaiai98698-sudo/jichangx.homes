<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { siteData, formatCycleLabel } from '../data-loader';

const selectablePlans = computed(() =>
  siteData.plansData.plans.filter((p) => p.saleStatus !== 'historical' && typeof p.amount === 'number' && p.amount > 0)
);

const selectedPlanId = ref<string>(
  selectablePlans.value.find((p) => p.brandId === 'guangsuyun' && p.name.includes('轻量版'))?.planId ||
    selectablePlans.value[0]?.planId ||
    'custom'
);

const customPrice = ref<number>(99);
const customCycle = ref<'monthly' | 'yearly' | 'quarterly' | 'one_time'>('yearly');
const customQuotaGb = ref<number>(69);
const plannedMonths = ref<number>(12);
const expectedMonthlyUsageGb = ref<number>(60);
const optionalClientFee = ref<number>(0);
const userDiscountAmount = ref<number>(0);

function syncFromPlan(id: string) {
  if (id === 'custom') return;
  const p = selectablePlans.value.find((x) => x.planId === id);
  if (!p) return;
  customPrice.value = p.amount || 0;
  if (p.billingCycle === 'monthly' || p.billingCycle === 'yearly' || p.billingCycle === 'quarterly' || p.billingCycle === 'one_time') {
    customCycle.value = p.billingCycle;
  } else {
    customCycle.value = 'monthly';
  }
  customQuotaGb.value = p.trafficGb || 0;
}

watch(selectedPlanId, (val) => syncFromPlan(val), { immediate: true });

const validationError = computed(() => {
  if (!Number.isFinite(customPrice.value) || customPrice.value <= 0) return '请输入大于 0 的实际付款金额。';
  if (!Number.isFinite(plannedMonths.value) || plannedMonths.value <= 0) return '预计使用月数必须大于 0。';
  if (!Number.isFinite(optionalClientFee.value) || optionalClientFee.value < 0) return '客户端附加费用不可为负数。';
  if (!Number.isFinite(userDiscountAmount.value) || userDiscountAmount.value < 0) return '优惠抵扣金额不可为负数。';
  if (userDiscountAmount.value >= customPrice.value) return '优惠金额不可大于或等于标价本身。';
  if (!Number.isFinite(customQuotaGb.value) || customQuotaGb.value <= 0) return '缺少有效流量额度（须大于 0 GB），拒绝进行无效单位成本计算。';
  return null;
});

const results = computed(() => {
  if (validationError.value) return null;
  const firstActualPayment = Math.max(0, customPrice.value - userDiscountAmount.value);
  let monthlyEquivalent: number | null = null;
  let projectedAnnualOutlay: number | null = null;
  let projectedTotalOutlay: number | null = null;
  let nominalUnitCost: number | null = null;
  let oneTimeEstimatedMonths: number | null = null;

  if (customCycle.value === 'monthly') {
    monthlyEquivalent = firstActualPayment;
    projectedAnnualOutlay = firstActualPayment * 12 + optionalClientFee.value;
    projectedTotalOutlay = firstActualPayment * plannedMonths.value + optionalClientFee.value;
    nominalUnitCost = firstActualPayment / customQuotaGb.value;
  } else if (customCycle.value === 'quarterly') {
    monthlyEquivalent = firstActualPayment / 3;
    const quartersInYear = 4;
    const plannedQuarters = Math.ceil(plannedMonths.value / 3);
    projectedAnnualOutlay = firstActualPayment * quartersInYear + optionalClientFee.value;
    projectedTotalOutlay = firstActualPayment * plannedQuarters + optionalClientFee.value;
    nominalUnitCost = firstActualPayment / (customQuotaGb.value * 3);
  } else if (customCycle.value === 'yearly') {
    monthlyEquivalent = firstActualPayment / 12;
    const plannedYears = Math.ceil(plannedMonths.value / 12);
    projectedAnnualOutlay = firstActualPayment + optionalClientFee.value;
    projectedTotalOutlay = firstActualPayment * plannedYears + optionalClientFee.value;
    nominalUnitCost = firstActualPayment / (customQuotaGb.value * 12);
  } else if (customCycle.value === 'one_time') {
    nominalUnitCost = firstActualPayment / customQuotaGb.value;
    if (expectedMonthlyUsageGb.value > 0) {
      oneTimeEstimatedMonths = customQuotaGb.value / expectedMonthlyUsageGb.value;
      const packsNeeded = Math.max(1, Math.ceil((expectedMonthlyUsageGb.value * plannedMonths.value) / customQuotaGb.value));
      projectedAnnualOutlay = Math.max(1, Math.ceil((expectedMonthlyUsageGb.value * 12) / customQuotaGb.value)) * firstActualPayment + optionalClientFee.value;
      projectedTotalOutlay = packsNeeded * firstActualPayment + optionalClientFee.value;
      monthlyEquivalent = projectedTotalOutlay / plannedMonths.value;
    }
  }

  return {
    firstActualPayment: firstActualPayment.toFixed(2),
    monthlyEquivalent: monthlyEquivalent !== null ? monthlyEquivalent.toFixed(2) : '需填写预计月用量',
    projectedAnnualOutlay: projectedAnnualOutlay !== null ? projectedAnnualOutlay.toFixed(2) : '取决于实际消耗速度',
    projectedTotalOutlay: projectedTotalOutlay !== null ? projectedTotalOutlay.toFixed(2) : '取决于实际消耗速度',
    nominalUnitCost: nominalUnitCost !== null ? nominalUnitCost.toFixed(3) : '未知',
    oneTimeEstimatedMonths: oneTimeEstimatedMonths !== null ? oneTimeEstimatedMonths.toFixed(1) : null,
  };
});
</script>

<template>
  <section class="xj-card xj-calc" aria-label="X-Value 长期消费价值计算台">
    <div class="xj-calc-head">
      <span class="xj-eyebrow">X-VALUE WORKBENCH</span>
      <h2>长期订阅成本与单位流量计算器</h2>
      <p>从统一套餐库调取参数或自定义输入，计算首次实付、折合月价、周期总支出与名义单位流量成本。本工具仅作数学口径演示，不代表续费价格永不调整。</p>
    </div>

    <div class="xj-calc-grid">
      <div class="xj-calc-field xj-calc-field--full">
        <label for="val-plan">选择参考套餐（或切换为自定义数值）</label>
        <select id="val-plan" v-model="selectedPlanId">
          <option value="custom">自定义输入参数</option>
          <option v-for="p in selectablePlans" :key="p.planId" :value="p.planId">
            {{ p.brandName }} · {{ p.name }}（¥{{ p.amount }} / {{ formatCycleLabel(p.billingCycle) }} / {{ p.rawTrafficText || '未知流量' }}）
          </option>
        </select>
      </div>

      <div class="xj-calc-field">
        <label for="val-cycle">付款周期</label>
        <select id="val-cycle" v-model="customCycle">
          <option value="monthly">月付（每月重置）</option>
          <option value="quarterly">季付（按季度整周期续费）</option>
          <option value="yearly">年付（一次性支付全年）</option>
          <option value="one_time">一次性总流量（不重置）</option>
        </select>
      </div>

      <div class="xj-calc-field">
        <label for="val-price">当期套餐金额（元）</label>
        <input id="val-price" v-model.number="customPrice" type="number" min="1" step="0.1" />
      </div>

      <div class="xj-calc-field">
        <label for="val-quota">
          {{ customCycle === 'one_time' ? '一次性总流量（GB）' : '每月名义流量额度（GB/月）' }}
        </label>
        <input id="val-quota" v-model.number="customQuotaGb" type="number" min="1" step="1" />
      </div>

      <div class="xj-calc-field">
        <label for="val-months">计划观察周期（月）</label>
        <input id="val-months" v-model.number="plannedMonths" type="number" min="1" max="60" step="1" />
      </div>

      <div class="xj-calc-field">
        <label for="val-usage">预计每月消耗（GB/月）</label>
        <input id="val-usage" v-model.number="expectedMonthlyUsageGb" type="number" min="0" step="1" />
      </div>

      <div class="xj-calc-field">
        <label for="val-client-fee">可选客户端软件授权费（元）</label>
        <input id="val-client-fee" v-model.number="optionalClientFee" type="number" min="0" step="1" />
      </div>

      <div class="xj-calc-field">
        <label for="val-discount">用户明确优惠抵扣（元）</label>
        <input id="val-discount" v-model.number="userDiscountAmount" type="number" min="0" step="0.5" />
      </div>
    </div>

    <div v-if="validationError" class="xj-calc-error" role="alert">
      {{ validationError }}
    </div>

    <div v-else-if="results" class="xj-calc-results">
      <div class="xj-res-box">
        <div class="xj-res-label">首次实际付款</div>
        <div class="xj-res-val tabular-nums">¥{{ results.firstActualPayment }}</div>
      </div>
      <div class="xj-res-box">
        <div class="xj-res-label">折合月均支出</div>
        <div class="xj-res-val tabular-nums">{{ results.monthlyEquivalent.includes('需') ? results.monthlyEquivalent : `¥${results.monthlyEquivalent}/月` }}</div>
      </div>
      <div class="xj-res-box">
        <div class="xj-res-label">按当前价格推算 12 个月支出</div>
        <div class="xj-res-val tabular-nums">{{ results.projectedAnnualOutlay.includes('取决') ? results.projectedAnnualOutlay : `¥${results.projectedAnnualOutlay}` }}</div>
      </div>
      <div class="xj-res-box">
        <div class="xj-res-label">观察期（{{ plannedMonths }} 个月）预计总支出</div>
        <div class="xj-res-val tabular-nums">{{ results.projectedTotalOutlay.includes('取决') ? results.projectedTotalOutlay : `¥${results.projectedTotalOutlay}` }}</div>
      </div>
      <div class="xj-res-box">
        <div class="xj-res-label">名义单位流量成本</div>
        <div class="xj-res-val tabular-nums">¥{{ results.nominalUnitCost }}/GB</div>
      </div>
      <div v-if="results.oneTimeEstimatedMonths !== null" class="xj-res-box">
        <div class="xj-res-label">一次性流量预计可用时长</div>
        <div class="xj-res-val tabular-nums">约 {{ results.oneTimeEstimatedMonths }} 个月</div>
      </div>
    </div>

    <ul class="xj-calc-notes">
      <li>计算前提：假设连续整周期续费且续费单价不变；实际市场续费优惠可能收紧或服务条款变化。</li>
      <li>月度重置流量不跨月累计；名义每 GB 成本假设 100% 用满当期额度，实际浪费部分会抬高真实单位成本。</li>
      <li>用户自主计算仅作消费研究参考，不会改变首页及品牌页的固定商业套餐配置。</li>
    </ul>
  </section>
</template>

<style scoped>
.xj-calc {
  padding: 24px;
  margin: 22px 0;
}

.xj-calc-head h2 {
  margin: 4px 0 8px;
  border: none;
  padding: 0;
}

.xj-calc-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 14px;
  margin-top: 16px;
}

.xj-calc-field--full {
  grid-column: 1 / -1;
}

.xj-calc-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.xj-calc-field label {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--xj-muted);
}

.xj-calc-field input,
.xj-calc-field select {
  padding: 8px 10px;
  border: 1px solid var(--xj-border);
  border-radius: var(--xj-radius-sm);
  background: var(--xj-bg);
  color: var(--xj-ink);
  font-size: 0.9rem;
}

.xj-calc-error {
  margin-top: 16px;
  padding: 12px 14px;
  border-radius: var(--xj-radius-sm);
  background: var(--xj-err-bg);
  color: var(--xj-err-fg);
  font-weight: 600;
}

.xj-calc-results {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
  gap: 12px;
  margin-top: 20px;
  padding-top: 18px;
  border-top: 1px solid var(--xj-border-soft);
}

.xj-res-box {
  background: var(--xj-sand);
  border: 1px solid var(--xj-border);
  border-radius: var(--xj-radius-sm);
  padding: 12px 14px;
}

.xj-res-label {
  font-size: 0.78rem;
  color: var(--xj-muted);
}

.xj-res-val {
  font-size: 1.25rem;
  font-weight: 800;
  color: var(--xj-ink-strong);
  margin-top: 4px;
}

.xj-calc-notes {
  margin: 16px 0 0;
  padding-left: 18px;
  font-size: 0.8rem;
  color: var(--xj-muted);
}
</style>
