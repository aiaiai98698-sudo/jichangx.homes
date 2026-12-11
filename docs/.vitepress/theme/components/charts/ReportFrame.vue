<script setup lang="ts">
defineProps<{
  title: string;
  brandName?: string;
  sourceLabel?: string;
  observedDate?: string;
  limitations?: string[];
}>();
</script>

<template>
  <section class="xj-observatory" :aria-label="title">
    <header class="xj-observatory-head">
      <div>
        <div class="xj-obs-tag">{{ brandName ? `${brandName} · OBSERVATORY` : 'XUANJICHANG OBSERVATORY' }}</div>
        <h3 class="xj-observatory-title" style="margin-top: 8px;">{{ title }}</h3>
      </div>
      <div class="xj-observatory-meta">
        <span v-if="sourceLabel" class="xj-obs-tag xj-obs-tag--warn">{{ sourceLabel }}</span>
        <span v-if="observedDate" class="xj-obs-tag">日期：{{ observedDate }}</span>
      </div>
    </header>

    <div class="xj-observatory-panel">
      <slot />
    </div>

    <div v-if="$slots.table" style="margin-top: 14px;">
      <slot name="table" />
    </div>

    <footer class="xj-observatory-foot">
      <div>
        <div v-if="limitations && limitations.length">
          <strong>口径与局限：</strong>{{ limitations.join('；') }}
        </div>
      </div>
      <div class="xj-observatory-watermark">选机场 XuanJichang · jichangx.homes</div>
    </footer>
  </section>
</template>
