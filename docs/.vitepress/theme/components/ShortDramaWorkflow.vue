<script setup lang="ts">
import { computed, ref } from 'vue';
import shortDramaData from '../../../../data/short-drama.json';

const activeStep = ref<number>(1);
const activeCat = ref<string>('all');

const currentStepObj = computed(
  () => shortDramaData.workflowSteps.find((s) => s.step === activeStep.value) || shortDramaData.workflowSteps[0]
);

const filteredTools = computed(() => {
  if (activeCat.value === 'all') return shortDramaData.tools;
  return shortDramaData.tools.filter((t) => t.category.includes(activeCat.value));
});
</script>

<template>
  <section class="xj-sd-flow" aria-label="AI 短剧 9 步制作流程与 40 款工具档案">
    <div class="xj-card xj-sd-steps-card">
      <div class="xj-eyebrow">9-STEP PRODUCTION PIPELINE</div>
      <h2>AI 短剧与漫剧九步制作流程导航</h2>
      <p>点击任意生产环节查看输入、交付物、质量检查重点与关联工具类别（静态知识框架，非在线视频生成接口）。</p>

      <div class="xj-step-rail" role="tablist" aria-label="九步制作流程">
        <button
          v-for="s in shortDramaData.workflowSteps"
          :key="s.step"
          type="button"
          role="tab"
          :aria-selected="activeStep === s.step"
          class="xj-step-btn"
          :class="{ 'is-active': activeStep === s.step }"
          @click="activeStep = s.step; activeCat = s.roleFilter.slice(0, 2)"
        >
          <span class="xj-step-num">0{{ s.step }}</span>
          <span class="xj-step-title">{{ s.title }}</span>
        </button>
      </div>

      <div class="xj-step-detail">
        <h3>第 {{ currentStepObj.step }} 步：{{ currentStepObj.title }}</h3>
        <div class="xj-step-meta-grid">
          <div><strong>环节输入：</strong>{{ currentStepObj.input }}</div>
          <div><strong>阶段输出：</strong>{{ currentStepObj.output }}</div>
          <div><strong>核查重点：</strong>{{ currentStepObj.check }}</div>
        </div>
      </div>
    </div>

    <div class="xj-sd-tools-head">
      <h3>六大制作工具分类（共 {{ shortDramaData.tools.length }} 份档案，已与通用 AI 库去重）</h3>
      <div class="xj-sd-cats">
        <button type="button" class="xj-cat-pill" :class="{ 'is-active': activeCat === 'all' }" @click="activeCat = 'all'">
          全部 ({{ shortDramaData.tools.length }})
        </button>
        <button
          v-for="c in shortDramaData.categories"
          :key="c.id"
          type="button"
          class="xj-cat-pill"
          :class="{ 'is-active': activeCat === c.name.slice(0, 2) }"
          @click="activeCat = c.name.slice(0, 2)"
        >
          {{ c.name }} ({{ c.count }})
        </button>
      </div>
    </div>

    <div class="xj-sd-tool-grid">
      <article v-for="t in filteredTools" :id="t.shortDramaId" :key="t.code" class="xj-card xj-sd-tool-card">
        <div class="xj-sd-tool-top">
          <span class="xj-badge xj-badge--info">{{ t.category }}</span>
          <span v-if="t.isDeduplicatedFromAiLibrary" class="xj-badge xj-badge--ok">复用通用AI实体</span>
        </div>
        <h4>{{ t.name }}</h4>
        <p class="xj-sd-tool-type">{{ t.productType }}</p>
        <p class="xj-sd-tool-focus">{{ t.coreFocus }}</p>
        <p v-if="t.distinctionNote" class="xj-sd-note">{{ t.distinctionNote }}</p>
        <p class="xj-sd-limits"><strong>限制：</strong>{{ t.limits }}</p>
        <div class="xj-sd-tool-foot">
          <a v-if="t.officialUrl" :href="t.officialUrl" target="_blank" rel="noopener noreferrer">官方线索入口</a>
          <a v-if="t.isDeduplicatedFromAiLibrary" :href="t.canonicalUrl">查看主实体档案 →</a>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.xj-sd-steps-card {
  padding: 22px;
  margin: 20px 0;
}

.xj-sd-steps-card h2 {
  margin: 4px 0 8px;
  border: none;
  padding: 0;
}

.xj-step-rail {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(115px, 1fr));
  gap: 8px;
  margin-top: 14px;
}

.xj-step-btn {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 9px 10px;
  border: 1px solid var(--xj-border);
  border-radius: var(--xj-radius-sm);
  background: var(--xj-bg);
  color: var(--xj-ink);
  cursor: pointer;
  text-align: left;
}

.xj-step-btn.is-active {
  background: var(--xj-ink);
  color: #FFFFFF;
  border-color: var(--xj-ink);
}

.xj-step-num {
  font-family: var(--xj-font-mono);
  font-size: 0.72rem;
  color: var(--xj-copper);
}

.xj-step-btn.is-active .xj-step-num {
  color: var(--xj-accent);
}

.xj-step-title {
  font-size: 0.84rem;
  font-weight: 700;
  margin-top: 2px;
}

.xj-step-detail {
  margin-top: 14px;
  padding: 14px 16px;
  background: var(--xj-sand);
  border-radius: var(--xj-radius-sm);
}

.xj-step-detail h3 {
  margin: 0 0 8px;
}

.xj-step-meta-grid {
  display: grid;
  gap: 6px;
  font-size: 0.88rem;
}

.xj-sd-tools-head {
  margin: 24px 0 14px;
}

.xj-sd-cats {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.xj-cat-pill {
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid var(--xj-border);
  background: var(--xj-surface);
  color: var(--xj-ink);
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
}

.xj-cat-pill.is-active {
  background: var(--xj-accent);
  border-color: var(--xj-copper);
  color: var(--xj-ink-strong);
}

.xj-sd-tool-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(265px, 1fr));
  gap: 14px;
}

.xj-sd-tool-card {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.xj-sd-tool-top {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.xj-sd-tool-card h4 {
  margin: 0;
  font-size: 1.04rem;
}

.xj-sd-tool-type {
  margin: 0;
  font-size: 0.78rem;
  color: var(--xj-muted);
}

.xj-sd-tool-focus,
.xj-sd-limits,
.xj-sd-note {
  margin: 0;
  font-size: 0.84rem;
  line-height: 1.5;
}

.xj-sd-note {
  padding: 6px 8px;
  background: var(--xj-warn-bg);
  color: var(--xj-warn-fg);
  border-radius: 4px;
  font-size: 0.78rem;
}

.xj-sd-tool-foot {
  margin-top: auto;
  padding-top: 8px;
  border-top: 1px solid var(--xj-border-soft);
  display: flex;
  justify-content: space-between;
  font-size: 0.82rem;
  font-weight: 600;
}
</style>
