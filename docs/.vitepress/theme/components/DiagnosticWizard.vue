<script setup lang="ts">
import { computed, ref } from 'vue';

interface DiagnosticCase {
  id: string;
  symptom: string;
  directAnswer: string;
  causes: string[];
  checks: string[];
  reversibleFixes: string[];
  rollback: string;
}

const cases: DiagnosticCase[] = [
  {
    id: 'no-connect',
    symptom: '机场全部节点连接不上或无流量',
    directAnswer: '先区分“本地网络/系统代理接管失效”与“订阅已过期或流量耗尽”，不要第一时间重装系统或更换付费套餐。',
    causes: ['订阅已到期或当月流量配额用尽', '系统时间偏差超过 90 秒导致 TLS/VMess 握手失败', '同时开启了多个 VPN/代理软件或开启了冲突的 TUN 模式'],
    checks: ['登录机场官网核对流量余量与到期时间', '核对系统时钟是否已自动同步网络时间', '退出其他代理工具及浏览器代理插件后重试'],
    reversibleFixes: ['在客户端执行一次“更新订阅”并切换至默认系统代理模式', '暂时关闭硬件加速或冲突的本地安全软件代理拦截'],
    rollback: '若调整代理设置后常规国内网页也无法打开，直接关闭客户端“系统代理”开关即可恢复直连。',
  },
  {
    id: 'timeout',
    symptom: '节点全部显示超时（Timeout）',
    directAnswer: '节点测速超时通常源于本地运营商 UDP/TLS 干扰、本地 DNS 污染或测试测速 URL 被阻断，并非必定代表机场停运。',
    causes: ['本地测试测速地址（如 gstatic generate_204）与目标网络不通', '客户端版本过旧不支持 VLESS Reality 或 Hysteria 2 协议', '校园网/企业网防火墙阻断非常规端口或 QUIC 流量'],
    checks: ['切换手机 4G/5G 热点验证是否为当前 Wi-Fi 防火墙限制', '对比客户端内核版本（Mihomo/Xray）是否为近期官方版本'],
    reversibleFixes: ['更换测速测试链接或直接用浏览器访问目标网页验证连通性', '在客户端内从 Hysteria 2 临时切换至 Trojan 或 Shadowsocks 节点'],
    rollback: '记下原测速 URL 与原选节点名称，随时可切换回默认配置。',
  },
  {
    id: 'sub-fail',
    symptom: '订阅链接导入失败或更新报错',
    directAnswer: '先检查是否直接将“通用链接”导入了不匹配格式要求的客户端，或本地直连网络无法拉取订阅托管域名。',
    causes: ['客户端仅接受 Clash YAML 或 sing-box JSON，而订阅输出为纯 Base64 节点串', '部分机场对第三方订阅设置了特定套餐限制（如快狸仅一次性套餐支持第三方）', '本地代理未关闭时嵌套拉取订阅导致死循环'],
    checks: ['确认所用套餐是否在品牌权益中开放第三方订阅', '核对官网提供的是 Clash 专用地址还是通用订阅地址'],
    reversibleFixes: ['先关闭系统代理后在原生网络环境下重新拉取一次订阅', '如品牌提供自研客户端，先通过自研端核验账号及节点是否正常'],
    rollback: '保留上一次成功更新的本地配置文件备份，失败时切回旧配置即可正常使用。',
  },
  {
    id: 'tun-dns',
    symptom: '终端/桌面应用不走代理或 DNS 泄露',
    directAnswer: '桌面软件（如命令行、开发工具）常忽略系统 HTTP 代理，需开启 TUN 虚拟网卡模式并核对客户端 DNS 分流设置。',
    causes: ['仅开启了“系统代理”，未开启 TUN 虚拟网卡', '客户端 DNS 模式未启用 Fake-IP 或未配置防泄露上游 DNS'],
    checks: ['在桌面客户端查看 TUN 模式开关及管理员/root 权限状态', '检查是否与虚拟机网卡或企业 VPN 虚拟网卡地址段冲突'],
    reversibleFixes: ['以管理员权限启用一次 TUN 模式，验证后如引起局域网打印机/内网异常再关闭', '使用客户端内置默认分流规则集而非手改复杂路由表'],
    rollback: '关闭 TUN 开关即可立即卸载虚拟网卡接管，恢复操作系统原始路由表。',
  },
  {
    id: 'ai-error',
    symptom: 'ChatGPT / Claude / Gemini 提示地区限制或账号报错',
    directAnswer: '节点能连通网页不等于 AI 平台必然允许当前账号使用，AI 平台独立考核出口 IP 声誉、历史风控与账号地区资格。',
    causes: ['当前共享机房 IP 被大量并发请求触发风控降级', '节点地区（如香港）不在部分 AI 服务支持的地区列表中', '浏览器缓存了上一次非支持地区的 Cookie 与本地状态'],
    checks: ['参考光速云等测速解锁图中的实际地区标注（例如部分香港节点仅支持 App 或不支持网页）', '核对 AI 工具官方支持国家/地区列表'],
    reversibleFixes: ['切换至平台明确支持的国家节点（如新加坡/日本/美国）并开启浏览器无痕窗口重测', '勿强行多次反复注册账号触发风控'],
    rollback: '切回日常浏览节点，避免将高风控测试环境带入常规办公会话。',
  },
];

const selectedId = ref<string>('no-connect');
const current = computed(() => cases.find((c) => c.id === selectedId.value) || cases[0]);
</script>

<template>
  <section class="xj-card xj-diag" aria-label="规则式网络故障排查向导">
    <div class="xj-diag-head">
      <span class="xj-eyebrow">RULE-BASED DIAGNOSTIC WIZARD</span>
      <h2>规则式网络故障交互排查台</h2>
      <p>本工具依据已知常见故障规律提供可逆排查顺序，<strong>不执行真实本机端口探测、不自动修改您的系统网络配置</strong>。</p>
    </div>

    <div class="xj-diag-pills" role="tablist" aria-label="选择故障现象">
      <button
        v-for="c in cases"
        :key="c.id"
        type="button"
        role="tab"
        :aria-selected="selectedId === c.id"
        class="xj-diag-pill"
        :class="{ 'is-active': selectedId === c.id }"
        @click="selectedId = c.id"
      >
        {{ c.symptom }}
      </button>
    </div>

    <div class="xj-diag-panel">
      <div class="xj-diag-answer">
        <span class="xj-badge xj-badge--info">直接判断</span>
        <p>{{ current.directAnswer }}</p>
      </div>

      <div class="xj-diag-cols">
        <div>
          <h3>1. 常见可能原因</h3>
          <ul>
            <li v-for="r in current.causes" :key="r">{{ r }}</li>
          </ul>
        </div>
        <div>
          <h3>2. 推荐排查顺序</h3>
          <ol>
            <li v-for="s in current.checks" :key="s">{{ s }}</li>
          </ol>
        </div>
      </div>

      <div class="xj-diag-fix">
        <h3>3. 可逆处理方法与回退方案</h3>
        <ul>
          <li v-for="f in current.reversibleFixes" :key="f">{{ f }}</li>
        </ul>
        <p class="xj-diag-rollback"><strong>回退保障：</strong>{{ current.rollback }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.xj-diag {
  padding: 24px;
  margin: 22px 0;
}

.xj-diag-head h2 {
  margin: 4px 0 8px;
  border: none;
  padding: 0;
}

.xj-diag-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 16px 0;
}

.xj-diag-pill {
  padding: 8px 12px;
  border: 1px solid var(--xj-border);
  border-radius: var(--xj-radius-sm);
  background: var(--xj-bg);
  color: var(--xj-ink);
  font-size: 0.86rem;
  font-weight: 600;
  cursor: pointer;
}

.xj-diag-pill.is-active {
  background: var(--xj-ink);
  color: #FFFFFF;
  border-color: var(--xj-ink);
}

.xj-diag-panel {
  background: var(--xj-bg);
  border: 1px solid var(--xj-border);
  border-radius: var(--xj-radius-md);
  padding: 18px 20px;
}

.xj-diag-answer p {
  margin: 8px 0 0;
  font-weight: 600;
}

.xj-diag-cols {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 18px;
  margin-top: 16px;
}

.xj-diag-cols h3,
.xj-diag-fix h3 {
  margin: 0 0 8px;
  font-size: 0.96rem;
}

.xj-diag-fix {
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid var(--xj-border-soft);
}

.xj-diag-rollback {
  margin: 10px 0 0;
  font-size: 0.88rem;
  color: var(--xj-ok-fg);
}
</style>
