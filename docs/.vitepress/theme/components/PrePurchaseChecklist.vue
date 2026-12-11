<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { siteData } from '../data-loader';

interface CheckItem {
  id: string;
  title: string;
  detail: string;
  link: string;
}

const items: CheckItem[] = [
  { id: 'c01', title: '确认品牌入口与域名归属', detail: '核对所点击的注册链接是否与品牌官方发布一致，避免误入仿冒站点或失效旧域名。', link: '/offers/' },
  { id: 'c02', title: '核验套餐仍在售且非历史快照', detail: '部分特惠档或历史档案（如宇宙云/灵动云/浪网/边缘节点）可能已下线或变更条款。', link: '/brands/' },
  { id: 'c03', title: '确认首次实际付款总金额', detail: '不要把“年付折合约 8.25 元/月”误以为可以按月付 8.25 元，下单页实付金额才是资金风险敞口。', link: '/plans/yearly/' },
  { id: 'c04', title: '理解付款周期与续费条件', detail: '确认后续续费是否沿用首购折扣，以及是否支持随时停止而不自动扣费。', link: '/tradeoffs/monthly-vs-yearly/' },
  { id: 'c05', title: '确认流量重置规则（按月重置 vs 一次性总额）', detail: '按月重置当月未用完不结转；一次性套餐用完即止，且“不限时”不代表品牌永久运营保证。', link: '/plans/one-time/' },
  { id: 'c06', title: '核对节点流量倍率（如 1x vs 高倍率）', detail: '若高带宽或专线节点存在 2x/3x 倍率，实际可用流量应按倍率折算。', link: '/network/' },
  { id: 'c07', title: '确认所需客户端及是否额外付费', detail: '购买机场订阅通常不包含商业客户端授权（如 iOS Shadowrocket/Stash/Surge 需单独在 App Store 购买）。', link: '/clients/' },
  { id: 'c08', title: '区分“不限设备”与“同时在线数”', detail: '允许导入多台设备不等于不限同时在线 IP/连接数，且绝大多数服务商禁止多人共享账号。', link: '/entitlements/' },
  { id: 'c09', title: '了解线路与协议兼容性边界', detail: '支持 VLESS/Hysteria 2 需客户端内核（如 Mihomo/Xray/sing-box）版本匹配；专线宣传不等于全节点直通。', link: '/compatibility/' },
  { id: 'c10', title: '核对优惠码适用套餐与折扣范围', detail: '例如部分品牌的入门年付/一次性套餐明确标注“不打折”，不要默认所有档位均可用优惠码。', link: '/brands/guangsuyun/' },
  { id: 'c11', title: '核查退款政策、试用与售后入口', detail: '保留工单与官网客服渠道；未明确提供完整退款细则前，不宜默认支持无条件全额退款。', link: '/intel/' },
  { id: 'c12', title: '理解 AI / 流媒体使用条件与地区资格', detail: '机场节点连通不等于平台账号自动合规可用，ChatGPT/Claude 等受独立账号风控与地区条款约束。', link: '/scenarios/' },
  { id: 'c13', title: '评估长期预付订阅的集中风险', detail: '新手首次尝试优先考虑月付或短周期方案验证真实本地网络表现，再评估长周期优惠。', link: '/buying-guide/' },
];

const STORAGE_KEY = 'xj_prepurchase_checklist_v1';
const checkedIds = ref<string[]>([]);
const targetBrandId = ref<string>('guangsuyun');
const copyStatus = ref<string>('');

const selectedBrand = computed(() => siteData.brands.find((b) => b.brandId === targetBrandId.value));
const completionPct = computed(() => Math.round((checkedIds.value.length / items.length) * 100));

onMounted(() => {
  if (typeof localStorage === 'undefined') return;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) checkedIds.value = parsed.filter((x) => typeof x === 'string');
    }
  } catch {
    // ignore corrupted storage
  }
});

watch(
  checkedIds,
  (val) => {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(val));
    } catch {
      // ignore quota errors
    }
  },
  { deep: true }
);

function clearAll() {
  checkedIds.value = [];
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem(STORAGE_KEY);
  }
}

async function copyChecklist() {
  if (typeof navigator === 'undefined') return;
  const brandLabel = selectedBrand.value ? `（核对对象：${selectedBrand.value.name}）` : '';
  const text = [
    `选机场 X-Checklist 购买前核查清单${brandLabel}`,
    `当前已核对：${checkedIds.value.length}/${items.length}`,
    ...items.map((it) => `${checkedIds.value.includes(it.id) ? '[x]' : '[ ]'} ${it.title} — ${it.detail}`),
  ].join('\n');
  try {
    await navigator.clipboard.writeText(text);
    copyStatus.value = '已复制到剪贴板';
    setTimeout(() => { copyStatus.value = ''; }, 2400);
  } catch {
    copyStatus.value = '当前环境不支持自动复制';
  }
}
</script>

<template>
  <section class="xj-card xj-checklist" aria-label="X-Checklist 购买前自主核查清单">
    <div class="xj-cl-top">
      <div>
        <span class="xj-eyebrow">X-CHECKLIST · 13 ITEMS</span>
        <h2>购买前自主核查清单</h2>
        <p class="xj-cl-sub">
          已完成 <strong class="tabular-nums">{{ checkedIds.length }} / {{ items.length }}</strong> 项（<span class="tabular-nums">{{ completionPct }}%</span>）。完成率仅表示您个人的阅读与核查进度，<strong>不代表品牌安全评分或官方担保</strong>。状态保存在您的浏览器本地，不上传任何账户或订阅信息。
        </p>
      </div>

      <div class="xj-cl-controls">
        <div class="xj-cl-brand">
          <label for="cl-brand-select">关联查阅品牌：</label>
          <select id="cl-brand-select" v-model="targetBrandId">
            <option v-for="b in siteData.brands" :key="b.brandId" :value="b.brandId">{{ b.name }}</option>
          </select>
          <a v-if="selectedBrand" :href="selectedBrand.canonicalUrl" class="xj-btn xj-btn-outline">打开品牌档案</a>
        </div>
        <div class="xj-cl-btns">
          <button type="button" class="xj-btn xj-btn-primary" @click="copyChecklist">复制核查清单</button>
          <button type="button" class="xj-btn xj-btn-outline" @click="clearAll">清空记录</button>
          <span v-if="copyStatus" class="xj-cl-msg">{{ copyStatus }}</span>
        </div>
      </div>
    </div>

    <div class="xj-cl-progress" aria-hidden="true">
      <div class="xj-cl-progress-fill" :style="{ width: completionPct + '%' }" />
    </div>

    <ul class="xj-cl-list">
      <li v-for="item in items" :key="item.id" class="xj-cl-item" :class="{ 'is-checked': checkedIds.includes(item.id) }">
        <label class="xj-cl-label">
          <input v-model="checkedIds" type="checkbox" :value="item.id" />
          <span class="xj-cl-text">
            <strong>{{ item.title }}</strong>
            <span class="xj-cl-detail">{{ item.detail }}</span>
          </span>
        </label>
        <a :href="item.link" class="xj-cl-link">查看解释 →</a>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.xj-checklist {
  padding: 24px;
  margin: 22px 0;
}

.xj-cl-top h2 {
  margin: 4px 0 8px;
  border: none;
  padding: 0;
}

.xj-cl-sub {
  margin: 0 0 16px;
  font-size: 0.9rem;
  color: var(--xj-muted);
}

.xj-cl-controls {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}

.xj-cl-brand {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 0.86rem;
}

.xj-cl-brand select {
  padding: 7px 10px;
  border: 1px solid var(--xj-border);
  border-radius: var(--xj-radius-sm);
  background: var(--xj-bg);
}

.xj-cl-btns {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.xj-cl-msg {
  font-size: 0.82rem;
  color: var(--xj-ok-fg);
  font-weight: 600;
}

.xj-cl-progress {
  height: 8px;
  background: var(--xj-sand);
  border-radius: 999px;
  overflow: hidden;
  margin-bottom: 18px;
}

.xj-cl-progress-fill {
  height: 100%;
  background: var(--xj-copper);
  transition: width 0.2s ease;
}

.xj-cl-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 10px;
}

.xj-cl-item {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 14px;
  border: 1px solid var(--xj-border);
  border-radius: var(--xj-radius-sm);
  background: var(--xj-bg);
}

.xj-cl-item.is-checked {
  background: #F4F9F6;
  border-color: #B4D9C7;
}

.xj-cl-label {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  flex: 1;
  min-width: 220px;
  cursor: pointer;
}

.xj-cl-label input {
  margin-top: 4px;
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}

.xj-cl-text {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.xj-cl-detail {
  font-size: 0.84rem;
  color: var(--xj-muted);
}

.xj-cl-link {
  font-size: 0.82rem;
  font-weight: 700;
  white-space: nowrap;
}
</style>
