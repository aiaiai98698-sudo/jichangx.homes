<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  status: string;
  label?: string;
}>();

const badgeMeta = computed(() => {
  const s = props.status;
  if (s === 'measured') return { cls: 'xj-badge--info', text: props.label || '原始实测截图' };
  if (s === 'review-required' || s.startsWith('review-required')) return { cls: 'xj-badge--warn', text: props.label || '实测批次·待复核' };
  if (s === 'vendor_reported' || s === '品牌资料') return { cls: 'xj-badge--info', text: props.label || '品牌资料' };
  if (s === 'historical' || s === '历史记录') return { cls: 'xj-badge--warn', text: props.label || '历史资料' };
  if (s === 'user_supplied') return { cls: 'xj-badge--warn', text: props.label || '用户提供资料' };
  if (s === 'supported' || s === '明确支持') return { cls: 'xj-badge--ok', text: props.label || '明确支持' };
  if (s === 'conditional' || s === '条件支持') return { cls: 'xj-badge--warn', text: props.label || '条件支持' };
  if (s === 'unsupported' || s === '明确不支持') return { cls: 'xj-badge--err', text: props.label || '明确不支持' };
  if (s === 'not_tested' || s === '未测试') return { cls: 'xj-badge--unknown', text: props.label || '尚未测试' };
  return { cls: 'xj-badge--unknown', text: props.label || '未知 / 待核实' };
});
</script>

<template>
  <span class="xj-badge" :class="badgeMeta.cls">{{ badgeMeta.text }}</span>
</template>
