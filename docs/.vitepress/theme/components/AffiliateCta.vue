<script setup lang="ts">
import { computed } from 'vue';
import { getAffiliateByBrand, getBrandById } from '../data-loader';

const props = defineProps<{
  brandId: string;
  buttonLabel?: string;
  compact?: boolean;
}>();

const aff = computed(() => getAffiliateByBrand(props.brandId));
const brand = computed(() => getBrandById(props.brandId));
</script>

<template>
  <div v-if="aff" class="xj-cta-box" :class="{ 'xj-cta-box--compact': compact }">
    <div v-if="aff.url && !aff.isHistorical" class="xj-cta-row">
      <a
        :href="aff.url"
        target="_blank"
        rel="nofollow sponsored noopener"
        class="xj-btn xj-btn-accent"
      >
        {{ buttonLabel || `前往 ${brand?.name || aff.brandName} 官网入口` }}
      </a>
      <span v-if="aff.promoCode" class="xj-cta-code">
        资料优惠码：<code>{{ aff.promoCode }}</code>
      </span>
    </div>
    <div v-else class="xj-cta-disabled">
      <span class="xj-badge xj-badge--warn">历史档案</span>
      <span>该品牌属于历史或运营状态未核验档案，本站已停用当前商业注册引导。</span>
    </div>
    <p class="xj-cta-disclosure">
      {{ aff.disclosure }} 实际在售套餐、价格与服务条款请以目标网站下单前页面为准。
    </p>
  </div>
</template>

<style scoped>
.xj-cta-box {
  background: var(--xj-sand);
  border: 1px solid var(--xj-border);
  border-radius: var(--xj-radius-md);
  padding: 16px 18px;
  margin: 18px 0;
}

.xj-cta-box--compact {
  padding: 12px 14px;
  margin: 12px 0;
}

.xj-cta-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.xj-cta-code {
  font-size: 0.875rem;
  color: var(--xj-ink);
}

.xj-cta-disabled {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 0.9rem;
  color: var(--xj-ink);
}

.xj-cta-disclosure {
  margin: 10px 0 0;
  font-size: 0.78rem;
  color: var(--xj-muted);
  line-height: 1.55;
}
</style>
