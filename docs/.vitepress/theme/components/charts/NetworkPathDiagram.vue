<script setup lang="ts">
import ReportFrame from './ReportFrame.vue';
</script>

<template>
  <ReportFrame
    title="跨境连接与专线转发技术原理示意"
    source-label="技术原理示意（非具体品牌真实物理拓扑）"
    :limitations="[
      '本图仅展示 IEPL / IPLC / 中转 / 直连的概念性路径差异，不代表任何单一品牌的真实机房城市或运营商物理路由',
      '实线与虚线仅作传输机制示意，未公开独立核验的物理链路不可推断为全程专线'
    ]"
  >
    <div class="xj-topo-wrap">
      <svg
        viewBox="0 0 880 270"
        width="880"
        height="270"
        role="img"
        aria-label="技术原理示意：用户设备经入口、中转或专线机制到达出口与目标服务"
        class="xj-topo-svg"
      >
        <!-- Legend -->
        <g transform="translate(24, 16)">
          <line x1="0" y1="8" x2="28" y2="8" stroke="#54C6A0" stroke-width="3" />
          <text x="36" y="12" fill="#B3C0D1" font-size="12">专线示意路径（IEPL / IPLC 概念）</text>
          <line x1="250" y1="8" x2="278" y2="8" stroke="#8CA9D6" stroke-width="2.5" stroke-dasharray="6 4" />
          <text x="286" y="12" fill="#B3C0D1" font-size="12">公网中转或直连示意（受国际出口波动影响）</text>
        </g>

        <!-- Nodes -->
        <g transform="translate(24, 72)">
          <rect width="142" height="96" rx="10" fill="#1E2B40" stroke="#334155" stroke-width="1.5" />
          <text x="71" y="34" text-anchor="middle" fill="#EAA45F" font-size="11" font-family="monospace">CLIENT</text>
          <text x="71" y="58" text-anchor="middle" fill="#F1F5F9" font-size="14" font-weight="700">用户设备</text>
          <text x="71" y="78" text-anchor="middle" fill="#B3C0D1" font-size="11">Mihomo / Xray / sing-box</text>
        </g>

        <g transform="translate(214, 72)">
          <rect width="150" height="96" rx="10" fill="#1E2B40" stroke="#334155" stroke-width="1.5" />
          <text x="75" y="34" text-anchor="middle" fill="#8CA9D6" font-size="11" font-family="monospace">INGRESS</text>
          <text x="75" y="58" text-anchor="middle" fill="#F1F5F9" font-size="14" font-weight="700">接入入口</text>
          <text x="75" y="78" text-anchor="middle" fill="#B3C0D1" font-size="11">BGP 调度 / 运营商接入</text>
        </g>

        <g transform="translate(414, 46)">
          <rect width="166" height="62" rx="10" fill="#172235" stroke="#54C6A0" stroke-width="1.5" />
          <text x="83" y="27" text-anchor="middle" fill="#54C6A0" font-size="13" font-weight="700">IEPL / IPLC 专线通道</text>
          <text x="83" y="47" text-anchor="middle" fill="#B3C0D1" font-size="11">点对点私有链路概念</text>
        </g>

        <g transform="translate(414, 134)">
          <rect width="166" height="62" rx="10" fill="#172235" stroke="#8CA9D6" stroke-width="1.5" stroke-dasharray="5 3" />
          <text x="83" y="27" text-anchor="middle" fill="#8CA9D6" font-size="13" font-weight="700">公网中转 / 直连</text>
          <text x="83" y="47" text-anchor="middle" fill="#B3C0D1" font-size="11">经国际出口路由转发</text>
        </g>

        <g transform="translate(632, 72)">
          <rect width="110" height="96" rx="10" fill="#1E2B40" stroke="#334155" stroke-width="1.5" />
          <text x="55" y="34" text-anchor="middle" fill="#E7B96B" font-size="11" font-family="monospace">EGRESS</text>
          <text x="55" y="58" text-anchor="middle" fill="#F1F5F9" font-size="14" font-weight="700">出口节点</text>
          <text x="55" y="78" text-anchor="middle" fill="#B3C0D1" font-size="11">共享 / 独享 IP</text>
        </g>

        <g transform="translate(774, 72)">
          <rect width="84" height="96" rx="10" fill="#1E2B40" stroke="#334155" stroke-width="1.5" />
          <text x="42" y="52" text-anchor="middle" fill="#F1F5F9" font-size="13" font-weight="700">目标服务</text>
          <text x="42" y="74" text-anchor="middle" fill="#B3C0D1" font-size="11">AI / 网页</text>
        </g>

        <!-- Connectors -->
        <path d="M166 120 L214 120" stroke="#EAA45F" stroke-width="2.5" />
        <path d="M364 110 L414 78" stroke="#54C6A0" stroke-width="2.5" />
        <path d="M364 130 L414 165" stroke="#8CA9D6" stroke-width="2" stroke-dasharray="5 3" />
        <path d="M580 78 L632 108" stroke="#54C6A0" stroke-width="2.5" />
        <path d="M580 165 L632 132" stroke="#8CA9D6" stroke-width="2" stroke-dasharray="5 3" />
        <path d="M742 120 L774 120" stroke="#E7B96B" stroke-width="2.5" />

        <text x="440" y="246" text-anchor="middle" fill="#A0AABC" font-size="12">
          注：协议（VLESS/Trojan/SS）与传输线路（IEPL/中转）及出口 IP 属性（原生/机房）属不同技术维度，不可互相替代。
        </text>
      </svg>
    </div>

    <template #table>
      <table>
        <thead>
          <tr>
            <th>层级</th>
            <th>核心要素</th>
            <th>选购核查要点</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>客户端与协议</td>
            <td>Mihomo / Xray / sing-box · VLESS / Trojan / SS</td>
            <td>核对机场是否允许第三方订阅及内核版本要求</td>
          </tr>
          <tr>
            <td>接入与传输机制</td>
            <td>IEPL / IPLC / BGP 中转 / 公网直连</td>
            <td>品牌宣称专线不等于全部套餐全节点均为专线</td>
          </tr>
          <tr>
            <td>落地出口 IP</td>
            <td>机房 IP / 原生 IP / 独享 IP</td>
            <td>流媒体与 AI 风控取决于实际出口 ASN 与平台规则</td>
          </tr>
        </tbody>
      </table>
    </template>
  </ReportFrame>
</template>

<style scoped>
.xj-topo-wrap {
  overflow-x: auto;
}

.xj-topo-svg {
  min-width: 640px;
  width: 100%;
  height: auto;
  display: block;
}
</style>
