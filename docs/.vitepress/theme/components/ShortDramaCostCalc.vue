<script setup lang="ts">
import { computed, ref } from 'vue';
import shortDramaData from '../../../../data/short-drama.json';

// Hypothetical baseline inputs (clearly marked as example defaults, NOT live platform quotes)
const episodes = ref<number>(10);
const secondsPerEpisode = ref<number>(60);
const reworkMultiplier = ref<number>(3.5);
const billingMode = ref<'per_second' | 'credit_or_membership'>('per_second');
const currency = ref<'CNY' | 'USD'>('CNY');
const ratePerSecond = ref<number>(0.6);
const creditTotalCost = ref<number>(0);
const membershipAmortized = ref<number>(198);
const audioCost = ref<number>(120);
const assetCost = ref<number>(100);
const laborCost = ref<number>(0);
const otherCost = ref<number>(0);

const errorMsg = computed(() => {
  const nums = [episodes.value, secondsPerEpisode.value, reworkMultiplier.value, ratePerSecond.value, creditTotalCost.value, membershipAmortized.value, audioCost.value, assetCost.value, laborCost.value, otherCost.value];
  if (nums.some((n) => !Number.isFinite(n) || n < 0)) return '所有数值输入必须为非负数，不可输入负值或非法数字。';
  if (episodes.value <= 0 || secondsPerEpisode.value <= 0) return '集数与每集成片时长必须大于 0。';
  if (reworkMultiplier.value < 1) return '生成与返工系数不可小于 1（至少需要 1 倍成片时长生成）。';
  return null;
});

const calc = computed(() => {
  if (errorMsg.value) return null;
  const finalSeconds = episodes.value * secondsPerEpisode.value;
  const billableSeconds = finalSeconds * reworkMultiplier.value;
  const videoGenCost =
    billingMode.value === 'per_second'
      ? billableSeconds * ratePerSecond.value
      : creditTotalCost.value;
  // Avoid double-counting: membership amortization is tracked separately from explicit extra per-second / credit top-ups
  const totalBudget =
    videoGenCost +
    membershipAmortized.value +
    audioCost.value +
    assetCost.value +
    laborCost.value +
    otherCost.value;
  const perEpisode = totalBudget / episodes.value;

  const shares = [
    { label: '视频生成增量计费', val: videoGenCost },
    { label: '会员套餐分摊', val: membershipAmortized.value },
    { label: '配音与音频', val: audioCost.value },
    { label: '素材与版权许可', val: assetCost.value },
    { label: '人工及剪辑后期', val: laborCost.value },
    { label: '其他支出', val: otherCost.value },
  ].map((s) => ({
    ...s,
    pct: totalBudget > 0 ? Math.round((s.val / totalBudget) * 100) : 0,
  }));

  return {
    finalSeconds: finalSeconds.toFixed(0),
    finalMinutes: (finalSeconds / 60).toFixed(1),
    billableSeconds: billableSeconds.toFixed(1),
    videoGenCost: videoGenCost.toFixed(2),
    totalBudget: totalBudget.toFixed(2),
    perEpisode: perEpisode.toFixed(2),
    shares,
  };
});

const sym = computed(() => (currency.value === 'CNY' ? '¥' : '$'));
</script>

<template>
  <section class="xj-card xj-sd-calc" aria-label="AI 短剧制作成本计算器">
    <div class="xj-sd-head">
      <span class="xj-eyebrow">X-CREATOR BUDGET WORKBENCH</span>
      <h2>AI 短剧与漫剧制作成本预算计算器</h2>
      <p>
        以下默认数字仅作为<strong>假设演示示例</strong>，绝不冒充任何 AI 平台实时报价。真实平台费用随模型版本、分辨率、地区币种与会员积分兑换规则动态变化；会员已含额度与按秒追加计费请勿重复计算。
      </p>
    </div>

    <div class="xj-sd-grid">
      <div class="xj-sd-field">
        <label for="sd-ep">剧集总集数（集）</label>
        <input id="sd-ep" v-model.number="episodes" type="number" min="1" step="1" />
      </div>
      <div class="xj-sd-field">
        <label for="sd-sec">每集成片时长（秒）</label>
        <input id="sd-sec" v-model.number="secondsPerEpisode" type="number" min="1" step="5" />
      </div>
      <div class="xj-sd-field">
        <label for="sd-rework">生成及返工系数（废片倍率 ≥1）</label>
        <input id="sd-rework" v-model.number="reworkMultiplier" type="number" min="1" step="0.5" />
      </div>
      <div class="xj-sd-field">
        <label for="sd-currency">统一结算币种（不可混算）</label>
        <select id="sd-currency" v-model="currency">
          <option value="CNY">人民币 (CNY ¥)</option>
          <option value="USD">美元 (USD $)</option>
        </select>
      </div>
      <div class="xj-sd-field">
        <label for="sd-mode">视频计费口径</label>
        <select id="sd-mode" v-model="billingMode">
          <option value="per_second">按生成秒数计费（示例单价）</option>
          <option value="credit_or_membership">直接输入积分/追加包总成本</option>
        </select>
      </div>
      <div v-if="billingMode === 'per_second'" class="xj-sd-field">
        <label for="sd-rate">每秒生成单价（{{ sym }}/秒，假设示例）</label>
        <input id="sd-rate" v-model.number="ratePerSecond" type="number" min="0" step="0.1" />
      </div>
      <div v-else class="xj-sd-field">
        <label for="sd-credit">额外积分包/API 实付（{{ sym }}）</label>
        <input id="sd-credit" v-model.number="creditTotalCost" type="number" min="0" step="10" />
      </div>
      <div class="xj-sd-field">
        <label for="sd-mem">未重复计入的会员分摊（{{ sym }}）</label>
        <input id="sd-mem" v-model.number="membershipAmortized" type="number" min="0" step="10" />
      </div>
      <div class="xj-sd-field">
        <label for="sd-audio">配音与音乐授权（{{ sym }}）</label>
        <input id="sd-audio" v-model.number="audioCost" type="number" min="0" step="10" />
      </div>
      <div class="xj-sd-field">
        <label for="sd-asset">字体/参考图素材（{{ sym }}）</label>
        <input id="sd-asset" v-model.number="assetCost" type="number" min="0" step="10" />
      </div>
      <div class="xj-sd-field">
        <label for="sd-labor">人工统筹与剪辑（{{ sym }}）</label>
        <input id="sd-labor" v-model.number="laborCost" type="number" min="0" step="50" />
      </div>
      <div class="xj-sd-field">
        <label for="sd-other">其他预留支出（{{ sym }}）</label>
        <input id="sd-other" v-model.number="otherCost" type="number" min="0" step="10" />
      </div>
    </div>

    <div v-if="errorMsg" class="xj-sd-err" role="alert">{{ errorMsg }}</div>

    <div v-else-if="calc" class="xj-sd-out">
      <div class="xj-sd-kpis">
        <div class="xj-sd-kpi">
          <div class="xj-sd-kpi-l">最终成片总时长</div>
          <div class="xj-sd-kpi-v tabular-nums">{{ calc.finalSeconds }} 秒（{{ calc.finalMinutes }} 分钟）</div>
        </div>
        <div class="xj-sd-kpi">
          <div class="xj-sd-kpi-l">预计计费生成时长</div>
          <div class="xj-sd-kpi-v tabular-nums">{{ calc.billableSeconds }} 秒</div>
        </div>
        <div class="xj-sd-kpi">
          <div class="xj-sd-kpi-l">视频生成增量费用（假设）</div>
          <div class="xj-sd-kpi-v tabular-nums">{{ sym }}{{ calc.videoGenCost }}</div>
        </div>
        <div class="xj-sd-kpi">
          <div class="xj-sd-kpi-l">估算总预算（{{ currency }}）</div>
          <div class="xj-sd-kpi-v tabular-nums" style="color: var(--xj-copper-dark);">{{ sym }}{{ calc.totalBudget }}</div>
        </div>
        <div class="xj-sd-kpi">
          <div class="xj-sd-kpi-l">平均每集预算</div>
          <div class="xj-sd-kpi-v tabular-nums">{{ sym }}{{ calc.perEpisode }}/集</div>
        </div>
      </div>

      <div class="xj-sd-breakdown">
        <h3>成本构成比例（基于当前输入假设）</h3>
        <div v-for="s in calc.shares" :key="s.label" class="xj-sd-share">
          <span class="xj-sd-share-lbl">{{ s.label }}</span>
          <div class="xj-sd-share-bar"><div class="xj-sd-share-fill" :style="{ width: s.pct + '%' }" /></div>
          <span class="xj-sd-share-val tabular-nums">{{ sym }}{{ s.val.toFixed(1) }} ({{ s.pct }}%)</span>
        </div>
      </div>
    </div>

    <p class="xj-sd-foot">
      注：本站 AI 工具与短剧库已对 {{ shortDramaData.tools.length }} 份短剧工具及跨库实体完成去重。不同币种与积分包不自动换算汇率，请统一至同一币种后录入。
    </p>
  </section>
</template>

<style scoped>
.xj-sd-calc {
  padding: 24px;
  margin: 22px 0;
}

.xj-sd-head h2 {
  margin: 4px 0 8px;
  border: none;
  padding: 0;
}

.xj-sd-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
  margin-top: 16px;
}

.xj-sd-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.xj-sd-field label {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--xj-muted);
}

.xj-sd-field input,
.xj-sd-field select {
  padding: 8px 10px;
  border: 1px solid var(--xj-border);
  border-radius: var(--xj-radius-sm);
  background: var(--xj-bg);
}

.xj-sd-err {
  margin-top: 16px;
  padding: 12px 14px;
  background: var(--xj-err-bg);
  color: var(--xj-err-fg);
  border-radius: var(--xj-radius-sm);
  font-weight: 600;
}

.xj-sd-out {
  margin-top: 20px;
  padding-top: 18px;
  border-top: 1px solid var(--xj-border-soft);
}

.xj-sd-kpis {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 10px;
}

.xj-sd-kpi {
  background: var(--xj-sand);
  border: 1px solid var(--xj-border);
  border-radius: var(--xj-radius-sm);
  padding: 12px;
}

.xj-sd-kpi-l {
  font-size: 0.76rem;
  color: var(--xj-muted);
}

.xj-sd-kpi-v {
  font-size: 1.15rem;
  font-weight: 800;
  margin-top: 4px;
}

.xj-sd-breakdown {
  margin-top: 18px;
}

.xj-sd-breakdown h3 {
  margin: 0 0 10px;
  font-size: 0.95rem;
}

.xj-sd-share {
  display: grid;
  grid-template-columns: 150px 1fr 125px;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
  font-size: 0.84rem;
}

@media (max-width: 640px) {
  .xj-sd-share {
    grid-template-columns: 1fr;
    gap: 3px;
  }
}

.xj-sd-share-bar {
  height: 10px;
  background: var(--xj-sand);
  border-radius: 999px;
  overflow: hidden;
}

.xj-sd-share-fill {
  height: 100%;
  background: var(--xj-copper);
}

.xj-sd-share-val {
  text-align: right;
  font-weight: 600;
}

@media (max-width: 640px) {
  .xj-sd-share-val {
    text-align: left;
  }
}

.xj-sd-foot {
  margin: 14px 0 0;
  font-size: 0.78rem;
  color: var(--xj-muted);
}
</style>
