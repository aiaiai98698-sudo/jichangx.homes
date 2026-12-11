<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  name: string;
  brandId: string;
  tier?: string;
  size?: 'sm' | 'md' | 'lg';
}>();

const initials = computed(() => {
  const clean = props.name.replace(/\s+/g, '');
  if (/^[A-Za-z0-9]+$/.test(clean)) {
    return clean.slice(0, 2).toUpperCase();
  }
  return clean.slice(0, 2);
});

const paletteIndex = computed(() => {
  let sum = 0;
  for (let i = 0; i < props.brandId.length; i++) {
    sum += props.brandId.charCodeAt(i);
  }
  return sum % 4;
});
</script>

<template>
  <span
    class="xj-monogram"
    :class="[
      `xj-monogram--${size || 'md'}`,
      `xj-monogram--p${paletteIndex}`,
      { 'xj-monogram--flagship': tier === 'flagship' }
    ]"
    :title="`${name}（本站编辑排版文字标识，非官方图标）`"
    aria-hidden="true"
  >
    {{ initials }}
  </span>
</template>

<style scoped>
.xj-monogram {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  font-weight: 700;
  letter-spacing: 0.02em;
  flex-shrink: 0;
  border: 1px solid var(--xj-border);
  user-select: none;
}

.xj-monogram--sm { width: 34px; height: 34px; font-size: 0.8rem; border-radius: 8px; }
.xj-monogram--md { width: 44px; height: 44px; font-size: 0.95rem; }
.xj-monogram--lg { width: 56px; height: 56px; font-size: 1.15rem; border-radius: 12px; }

.xj-monogram--p0 { background: #292D32; color: #FCFBF7; border-color: #292D32; }
.xj-monogram--p1 { background: #F2EDE4; color: #292D32; }
.xj-monogram--p2 { background: #3D434A; color: #FCFBF7; border-color: #3D434A; }
.xj-monogram--p3 { background: #EFE6D8; color: #8F5420; border-color: #D9C8AE; }

.xj-monogram--flagship {
  background: #292D32;
  color: #EAA45F;
  border-color: #EAA45F;
}
</style>
