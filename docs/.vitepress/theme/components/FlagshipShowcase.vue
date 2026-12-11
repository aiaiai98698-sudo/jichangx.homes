<script setup lang="ts">
import { computed, ref } from 'vue';
import { getBrandById, getAffiliateByBrand, getFixedPlansByBrand, formatCycleLabel } from '../data-loader';
import BrandMonogram from './BrandMonogram.vue';

const gsy = computed(() => getBrandById('guangsuyun'));
const aff = computed(() => getAffiliateByBrand('guangsuyun'));
const fixedPlans = computed(() => getFixedPlansByBrand('guangsuyun'));
const copied = ref(false);

async function copyCode() {
  if (!aff.value?.promoCode || typeof navigator === 'undefined') return;
  try {
    await navigator.clipboard.writeText(aff.value.promoCode);
    copied.value = true;
    setTimeout(() => { copied.value = false; }, 2200);
  } catch {
    copied.value = false;
  }
}

function planHeadline(p: any) {
  if (p.billingCycle === 'monthly') return `${p.amount} 元/月`;
  if (p.billingCycle === 'yearly') return `${p.amount} 元/年`;
  if (p.billingCycle === 'one_time') return `${p.amount} 元/次`;
  return `${p.amount} 元`;
}
</script>

<template>
  <section v-if="gsy && aff" class="xj-flagship" aria-label="第一主推品牌：光速云旗舰展示">
    <div class="xj-container">
      <div class="xj-flagship-card">
        <div class="xj-flagship-top">
          <div class="xj-flagship-brand">
            <BrandMonogram name="光速云" brand-id="guangsuyun" tier="flagship" size="lg" />
            <div>
              <div class="xj-flagship-tags">
                <span class="xj-badge xj-badge--warn">第一商业主推</span>
                <span class="xj-badge xj-badge--info">资料记载 2020 年运营</span>
                <span class="xj-badge xj-badge--unknown">IEPL / IPLC / VLESS</span>
              </div>
              <h2 class="xj-flagship-title">光速云｜七档套餐体系、自研与 Clash/Shadowrocket 双支持</h2>
            </div>
          </div>

          <div class="xj-flagship-actions">
            <a
              v-if="aff.url"
              :href="aff.url"
              target="_blank"
              rel="nofollow sponsored noopener"
              class="xj-btn xj-btn-accent"
            >
              前往光速云注册入口
            </a>
            <a href="/brands/guangsuyun/" class="xj-btn xj-btn-outline">阅读万字旗舰深评 &amp; 全部 7 档</a>
          </div>
        </div>

        <p class="xj-flagship-summary">
          {{ gsy.answerFirst }} 首页固定展示以下四档代表套餐（严格按「月付 → 年付 → 一次性」排序），极速版之外的 34 元流光版、138 元无界版及 680 元企业按需定制版完整收录于详情页。
        </p>

        <!-- Fixed 4 Plans Strip -->
        <div class="xj-flagship-plans">
          <div v-for="p in fixedPlans" :key="p.planId" class="xj-fp-item">
            <div class="xj-fp-cycle">{{ formatCycleLabel(p.billingCycle) }}</div>
            <div class="xj-fp-name">{{ p.name.replace('光速云·', '') }}</div>
            <div class="xj-fp-price tabular-nums">{{ planHeadline(p) }}</div>
            <div class="xj-fp-quota tabular-nums">
              {{ p.billingCycle === 'one_time' ? `${p.rawTrafficText} 总流量` : `${p.rawTrafficText}/月` }}
            </div>
            <div class="xj-fp-note">
              <template v-if="p.billingCycle === 'yearly'">
                折合约 8.25 元/月（实际年付 99 元，资料注明不打折）
              </template>
              <template v-else-if="p.billingCycle === 'one_time'">
                一次性总流量（非无限流量或永久运营保证）
              </template>
              <template v-else>
                {{ p.name.includes('极速版') ? '资料注明全节点 ×1 倍率' : '大流量月度重置周期' }}
              </template>
            </div>
          </div>
        </div>

        <div class="xj-flagship-foot">
          <div class="xj-promo-box">
            <span>新人优惠码：</span>
            <code>{{ aff.promoCode || 'AMM' }}</code>
            <button type="button" class="xj-copy-btn" @click="copyCode">
              {{ copied ? '已复制' : '复制优惠码' }}
            </button>
            <span class="xj-promo-scope">（注：99元轻量版与147元一次性原资料注明不打折；具体折扣与有效期以官网结账页为准）</span>
          </div>
          <p class="xj-flagship-disclosure">
            {{ aff.disclosure }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.xj-flagship {
  padding-block: 12px 24px;
}

.xj-flagship-card {
  background: var(--xj-surface);
  border: 1.5px solid var(--xj-copper);
  border-radius: var(--xj-radius-lg);
  padding: 26px 28px;
  box-shadow: var(--xj-shadow-md);
}

@media (max-width: 640px) {
  .xj-flagship-card {
    padding: 18px 16px;
  }
}

.xj-flagship-top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
}

.xj-flagship-brand {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  min-width: 0;
}

.xj-flagship-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 6px;
}

.xj-flagship-title {
  margin: 0;
  font-size: clamp(1.15rem, 2vw, 1.4rem);
  color: var(--xj-ink-strong);
  line-height: 1.35;
}

.xj-flagship-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.xj-flagship-summary {
  margin: 14px 0 18px;
  color: var(--xj-muted);
  font-size: 0.94rem;
}

.xj-flagship-plans {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

@media (max-width: 960px) {
  .xj-flagship-plans {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 540px) {
  .xj-flagship-plans {
    grid-template-columns: 1fr;
  }
}

.xj-fp-item {
  background: var(--xj-bg);
  border: 1px solid var(--xj-border);
  border-radius: var(--xj-radius-md);
  padding: 14px 16px;
}

.xj-fp-cycle {
  font-family: var(--xj-font-mono);
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--xj-copper-dark);
}

.xj-fp-name {
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--xj-ink-strong);
  margin-top: 2px;
}

.xj-fp-price {
  font-size: 1.32rem;
  font-weight: 800;
  color: var(--xj-ink-strong);
  margin-top: 4px;
}

.xj-fp-quota {
  font-size: 0.88rem;
  font-weight: 600;
  color: var(--xj-copper-dark);
}

.xj-fp-note {
  font-size: 0.76rem;
  color: var(--xj-muted);
  margin-top: 6px;
  line-height: 1.45;
}

.xj-flagship-foot {
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid var(--xj-border-soft);
}

.xj-promo-box {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 0.86rem;
}

.xj-promo-box code {
  font-family: var(--xj-font-mono);
  background: var(--xj-sand);
  padding: 2px 8px;
  border-radius: 4px;
  font-weight: 700;
}

.xj-copy-btn {
  padding: 3px 10px;
  border-radius: 4px;
  border: 1px solid var(--xj-border);
  background: var(--xj-surface);
  color: var(--xj-ink);
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
}

.xj-copy-btn:hover {
  background: var(--xj-sand);
}

.xj-promo-scope {
  font-size: 0.78rem;
  color: var(--xj-muted);
}

.xj-flagship-disclosure {
  margin: 8px 0 0;
  font-size: 0.76rem;
  color: var(--xj-muted);
}
</style>
