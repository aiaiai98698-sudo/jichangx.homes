<script setup lang="ts">
import { computed } from 'vue';
import { siteData } from '../../data-loader';
import entitlementsData from '../../../../../data/entitlements.json';
import ReportFrame from './ReportFrame.vue';

const props = defineProps<{
  brandId: string;
}>();

const summary = computed(() => {
  const brand = siteData.brands.find((b) => b.brandId === props.brandId);
  const ents = entitlementsData.filter((e) => e.brandId === props.brandId);
  const imgs = siteData.evidence.images.filter((i) => i.brandId === props.brandId);
  const textRecs = siteData.evidence.historicalTextRecords.filter((t) => t.brandId === props.brandId);
  const firstEnt = ents[0];
  const trackedKeys = [
    'trafficQuota',
    'trafficReset',
    'trafficMultiplier',
    'deviceLimit',
    'simultaneousConnections',
    'officialClient',
    'thirdPartyClient',
    'protocol',
    'routeType',
    'dedicatedIP',
    'bandwidthSpecification',
    'trialConditions',
    'refundConditions',
    'renewalConditions',
    'discountConditions',
  ] as const;

  let knownVendor = 0;
  let unknown = 0;
  if (firstEnt) {
    for (const k of trackedKeys) {
      if ((firstEnt as any)[k]) knownVendor++;
      else unknown++;
    }
  } else {
    unknown = trackedKeys.length;
  }

  return {
    brandName: brand?.name || props.brandId,
    denominator: trackedKeys.length,
    knownVendor,
    unknown,
    measuredScreenshots: imgs.length,
    historicalTextCount: textRecs.length,
    conflicts: siteData.dataConflicts.filter((c) => c.brandId.includes(props.brandId)).length,
  };
});
</script>

<template>
  <ReportFrame
    :title="`${summary.brandName} · 事实证据完整度统计（非品牌评分）`"
    :brand-name="summary.brandName"
    source-label="数据底座字段审计"
    observed-date="2026-12-11"
    :limitations="[
      `分母固定为 ${summary.denominator} 项核心核查字段，仅统计公开资料覆盖完整度`,
      '覆盖度高或低均不代表速度、稳定性、安全性或服务质量评分'
    ]"
  >
    <div class="xj-cov-grid">
      <div class="xj-cov-card">
        <div class="xj-cov-num tabular-nums">{{ summary.knownVendor }} / {{ summary.denominator }}</div>
        <div class="xj-cov-label">品牌资料已记载字段</div>
      </div>
      <div class="xj-cov-card">
        <div class="xj-cov-num tabular-nums" style="color: var(--obs-unknown);">{{ summary.unknown }}</div>
        <div class="xj-cov-label">未知 / 待核实字段</div>
      </div>
      <div class="xj-cov-card">
        <div class="xj-cov-num tabular-nums" style="color: var(--obs-ok);">{{ summary.measuredScreenshots }}</div>
        <div class="xj-cov-label">原始实测/补充截图</div>
      </div>
      <div class="xj-cov-card">
        <div class="xj-cov-num tabular-nums" style="color: var(--obs-warn);">{{ summary.historicalTextCount + summary.conflicts }}</div>
        <div class="xj-cov-label">历史文字/已登记冲突</div>
      </div>
    </div>
  </ReportFrame>
</template>

<style scoped>
.xj-cov-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 12px;
}

.xj-cov-card {
  background: var(--obs-panel-2);
  border: 1px solid var(--obs-border);
  border-radius: var(--xj-radius-sm);
  padding: 14px;
}

.xj-cov-num {
  font-size: 1.45rem;
  font-weight: 800;
  color: var(--obs-text);
}

.xj-cov-label {
  font-size: 0.78rem;
  color: var(--obs-muted);
  margin-top: 4px;
}
</style>
