<script setup lang="ts">
import { computed, ref } from 'vue';
import { formatCycleLabel } from '../data-loader';
import entitlementsData from '../../../../data/entitlements.json';

const selectedIds = ref<string[]>([
  entitlementsData.find((e) => e.brandId === 'guangsuyun' && e.planName.includes('极速版'))?.entitlementId || entitlementsData[0]?.entitlementId,
  entitlementsData.find((e) => e.brandId === 'guangsuyun' && e.planName.includes('定制'))?.entitlementId || entitlementsData[1]?.entitlementId,
  entitlementsData.find((e) => e.brandId === 'roxi' && e.planName.includes('VIP'))?.entitlementId || entitlementsData[2]?.entitlementId,
].filter(Boolean));

const onlyDiff = ref(false);

const options = computed(() =>
  entitlementsData.map((e) => ({
    id: e.entitlementId,
    label: `${e.brandName} · ${e.planName} (${formatCycleLabel(e.billingCycle)})`,
  }))
);

const selectedRecords = computed(() =>
  selectedIds.value
    .map((id) => entitlementsData.find((e) => e.entitlementId === id))
    .filter((x): x is NonNullable<typeof x> => Boolean(x))
);

const fields: { key: string; label: string }[] = [
  { key: 'scope', label: '适用范围口径' },
  { key: 'billingCycle', label: '付款周期' },
  { key: 'trafficQuota', label: '流量额度' },
  { key: 'trafficReset', label: '流量重置规则' },
  { key: 'trafficMultiplier', label: '流量倍率' },
  { key: 'validityPeriod', label: '有效期说明' },
  { key: 'deviceLimit', label: '设备数量条件' },
  { key: 'simultaneousConnections', label: '同时在线限制' },
  { key: 'officialClient', label: '自研/专属客户端' },
  { key: 'thirdPartyClient', label: '第三方订阅政策' },
  { key: 'subscriptionFormat', label: '订阅格式记录' },
  { key: 'protocol', label: '协议资料' },
  { key: 'routeType', label: '线路资料' },
  { key: 'dedicatedIP', label: '独享 IP 条件' },
  { key: 'bandwidthSpecification', label: '标称带宽规格' },
  { key: 'trialConditions', label: '试用 / 免费档' },
  { key: 'refundConditions', label: '退款规则记录' },
  { key: 'discountConditions', label: '优惠与续费限制' },
];

function displayValue(rec: any, key: string): string {
  const val = rec[key];
  if (val === null || val === undefined || val === '') return '未知 / 尚未核实';
  if (key === 'billingCycle') return formatCycleLabel(val);
  if (key === 'scope') return val === 'plan_specific' ? '特定套餐权益（已分离）' : '品牌资料与套餐混合记录';
  return String(val);
}

const visibleFields = computed(() => {
  if (!onlyDiff.value || selectedRecords.value.length < 2) return fields;
  return fields.filter((f) => {
    const vals = new Set(selectedRecords.value.map((r) => displayValue(r, f.key)));
    return vals.size > 1;
  });
});

function addSlot() {
  if (selectedIds.value.length >= 4) return;
  const unused = entitlementsData.find((e) => !selectedIds.value.includes(e.entitlementId));
  if (unused) selectedIds.value.push(unused.entitlementId);
}

function removeSlot(idx: number) {
  if (selectedIds.value.length <= 2) return;
  selectedIds.value.splice(idx, 1);
}
</script>

<template>
  <section class="xj-ent-tool" aria-label="X-Rights 套餐权益交互对比器">
    <div class="xj-card xj-ent-bar">
      <div class="xj-ent-slots">
        <div v-for="(sid, idx) in selectedIds" :key="idx" class="xj-ent-slot">
          <label :for="`ent-slot-${idx}`">对比对象 {{ idx + 1 }}</label>
          <div class="xj-ent-slot-row">
            <select :id="`ent-slot-${idx}`" v-model="selectedIds[idx]">
              <option v-for="opt in options" :key="opt.id" :value="opt.id">{{ opt.label }}</option>
            </select>
            <button
              v-if="selectedIds.length > 2"
              type="button"
              class="xj-slot-del"
              aria-label="移除此对比列"
              @click="removeSlot(idx)"
            >
              ×
            </button>
          </div>
        </div>
      </div>

      <div class="xj-ent-actions">
        <label class="xj-diff-toggle">
          <input v-model="onlyDiff" type="checkbox" />
          <span>仅显示存在差异的字段</span>
        </label>
        <button
          v-if="selectedIds.length < 4"
          type="button"
          class="xj-btn xj-btn-outline"
          @click="addSlot"
        >
          + 添加对比对象（最多 4 项）
        </button>
      </div>
    </div>

    <div class="xj-ent-table-wrap">
      <table class="xj-ent-table">
        <thead>
          <tr>
            <th scope="col">权益字段</th>
            <th v-for="rec in selectedRecords" :key="rec.entitlementId" scope="col">
              <a :href="`/brands/${rec.brandId}/`">{{ rec.brandName }}</a>
              <div class="xj-ent-subhead">{{ rec.planName }}</div>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="f in visibleFields"
            :key="f.key"
            :class="{
              'is-diff': new Set(selectedRecords.map((r) => displayValue(r, f.key))).size > 1
            }"
          >
            <th scope="row">{{ f.label }}</th>
            <td v-for="rec in selectedRecords" :key="rec.entitlementId">
              <span
                :class="{
                  'xj-val-unknown': displayValue(rec, f.key).startsWith('未知')
                }"
              >
                {{ displayValue(rec, f.key) }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <p class="xj-ent-disclaimer">
      说明：X-Rights 对照表严格区分“未知/尚未核实”与“明确不支持”。缺失字段不补全、不推断，且同一品牌的高阶定制档权益不自动套用于普通套餐。
    </p>
  </section>
</template>

<style scoped>
.xj-ent-bar {
  padding: 16px;
  margin-bottom: 16px;
}

.xj-ent-slots {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 12px;
}

.xj-ent-slot {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.xj-ent-slot label {
  font-size: 0.76rem;
  font-weight: 700;
  color: var(--xj-muted);
}

.xj-ent-slot-row {
  display: flex;
  gap: 6px;
}

.xj-ent-slot-row select {
  flex: 1;
  min-width: 0;
  padding: 7px 9px;
  border: 1px solid var(--xj-border);
  border-radius: var(--xj-radius-sm);
  background: var(--xj-bg);
  color: var(--xj-ink);
  font-size: 0.84rem;
}

.xj-slot-del {
  width: 32px;
  border: 1px solid var(--xj-border);
  border-radius: var(--xj-radius-sm);
  background: var(--xj-surface);
  color: var(--xj-ink);
  cursor: pointer;
}

.xj-ent-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--xj-border-soft);
}

.xj-diff-toggle {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
}

.xj-ent-table-wrap {
  overflow-x: auto;
  border: 1px solid var(--xj-border);
  border-radius: var(--xj-radius-md);
  background: var(--xj-surface);
}

.xj-ent-table {
  width: 100%;
  border-collapse: collapse;
  margin: 0;
  font-size: 0.875rem;
}

.xj-ent-table th,
.xj-ent-table td {
  padding: 10px 14px;
  border-bottom: 1px solid var(--xj-border-soft);
  text-align: left;
  vertical-align: top;
}

.xj-ent-table thead th {
  background: var(--xj-sand);
}

.xj-ent-subhead {
  font-size: 0.76rem;
  font-weight: 500;
  color: var(--xj-muted);
}

.xj-ent-table tr.is-diff {
  background: #FEF9F1;
}

.xj-val-unknown {
  color: var(--xj-unknown-fg);
  font-style: italic;
}

.xj-ent-disclaimer {
  margin: 10px 0 0;
  font-size: 0.8rem;
  color: var(--xj-muted);
}
</style>
