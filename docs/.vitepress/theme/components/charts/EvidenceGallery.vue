<script setup lang="ts">
import { computed } from 'vue';
import { siteData } from '../../data-loader';
import ReportFrame from './ReportFrame.vue';

const props = defineProps<{
  brandId?: string;
  limit?: number;
}>();

const items = computed(() => {
  let list = siteData.evidence.images;
  if (props.brandId) {
    list = list.filter((e) => e.brandId === props.brandId);
  }
  return props.limit ? list.slice(0, props.limit) : list;
});

function batchLabel(batchId: string) {
  if (batchId === 'speedtest-2026-08-11-cst') return '2026-08-11 批次（manifest 登记 · 待复核）';
  if (batchId === 'supplemental-2026-07') return '2026-07 补充试验图（未入 manifest）';
  return '2026-08-19 补充图集（未印品牌头与内置日期）';
}

function webpPath(publicPath: string) {
  return publicPath
    .replace(/^\/images\/evidence\//, '/images/evidence/webp/')
    .replace(/\.(png|jpg|jpeg)$/i, '.webp');
}
</script>

<template>
  <ReportFrame
    :title="brandId ? '原始实测与补充截图证据' : '全站原始测速与解锁截图档案（24 张只读保留）'"
    :brand-name="brandId ? items[0]?.brandName : '18 家覆盖品牌'"
    source-label="用户提供原始截图 · review-required"
    :limitations="[
      '仅代表当次测试时间点与测试后端的快照结果',
      '不同测试界面（MAI-TEST-BOT / MiaoKo / 喵速）、时间及协议不可直接做跨品牌排名',
      '未印品牌日期的补充图与 07 月试验图已明确隔离标注'
    ]"
  >
    <div v-if="items.length === 0" class="xj-ev-empty">
      当前品牌暂无独立实测截图存档，请以品牌基础资料、套餐条款及 X-Checklist 核查项为准，本站不生成模拟测速图。
    </div>
    <div v-else class="xj-ev-grid">
      <figure v-for="item in items" :key="item.evidenceId" class="xj-ev-card">
        <div class="xj-ev-head">
          <span class="xj-obs-tag xj-obs-tag--warn">{{ item.brandName }}</span>
          <span class="xj-obs-tag">{{ item.protocolDisplayed }}</span>
        </div>
        <div class="xj-ev-batch">{{ batchLabel(item.batchId) }}</div>
        <a :href="item.publicPath" target="_blank" rel="noopener noreferrer" class="xj-ev-img-link" title="点击打开未改动无损原图">
          <picture>
            <source :srcset="webpPath(item.publicPath)" type="image/webp" />
            <img
              :src="item.publicPath"
              :alt="item.altText"
              :width="item.width"
              :height="item.height"
              loading="lazy"
              class="xj-ev-img"
            />
          </picture>
        </a>
        <figcaption class="xj-ev-caption">
          <div><strong>观测记录：</strong>{{ item.observedDisplay }}</div>
          <div><strong>测试环境：</strong>{{ item.toolFamily }}</div>
          <div>{{ item.caption }}</div>
        </figcaption>
      </figure>
    </div>
  </ReportFrame>
</template>

<style scoped>
.xj-ev-empty {
  color: var(--obs-muted);
  font-size: 0.9rem;
}

.xj-ev-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 16px;
}

.xj-ev-card {
  margin: 0;
  background: var(--obs-panel-2);
  border: 1px solid var(--obs-border);
  border-radius: var(--xj-radius-sm);
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.xj-ev-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 6px;
}

.xj-ev-batch {
  font-size: 0.74rem;
  color: var(--obs-warn);
}

.xj-ev-img-link {
  display: block;
  background: #0B111C;
  border-radius: 4px;
  overflow: hidden;
  border: 1px solid var(--obs-border);
}

.xj-ev-img {
  width: 100%;
  height: auto;
  max-height: 360px;
  object-fit: contain;
  display: block;
}

.xj-ev-caption {
  font-size: 0.78rem;
  color: var(--obs-muted);
  line-height: 1.5;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
</style>
