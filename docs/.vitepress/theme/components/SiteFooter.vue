<template>
  <footer class="xj-footer" data-pagefind-ignore>
    <div class="xj-container xj-footer-grid">
      <!-- Column 1: Brand Introduction -->
      <div class="xj-footer-col">
        <a href="/" class="xj-footer-logo-wrap" aria-label="选机场 XuanJichang 首页">
          <img
            src="/brand/logo.svg"
            alt="选机场 XuanJichang"
            width="240"
            height="48"
            class="xj-footer-logo"
          />
        </a>
        <p class="xj-footer-slogan">选对机场，连接更自由。</p>
        <p class="xj-footer-desc">
          选机场（XuanJichang）是中文机场选购与产品价值研究门户，聚焦套餐价格、X-Rights 权益对照、线路与客户端兼容性、消费成本及购买前事实核查。商业推荐与客观评测保持明确边界。
        </p>
        <p class="xj-footer-contact">
          Telegram 联系：
          <a href="https://t.me/XXFF555333" target="_blank" rel="noopener noreferrer">@XXFF555333</a>
        </p>
      </div>

      <!-- Column 2: Core Navigation -->
      <div class="xj-footer-col">
        <h3 class="xj-footer-heading">核心栏目导航</h3>
        <ul class="xj-footer-links">
          <li><a href="/recommend/">机场推荐</a></li>
          <li><a href="/buying-guide/">选购指南</a></li>
          <li><a href="/brands/">品牌深评（34 家档案）</a></li>
          <li><a href="/entitlements/">套餐权益对照（X-Rights）</a></li>
          <li><a href="/clients/">代理客户端大全（28 款）</a></li>
          <li><a href="/ai/">通用 AI 工具库（45 款）</a></li>
          <li><a href="/ai/short-drama/">AI 短剧与漫剧专题（40 款）</a></li>
          <li><a href="/resources/">免费资源分享中心（48 项）</a></li>
        </ul>
      </div>

      <!-- Column 3: Knowledge & Trust Services -->
      <div class="xj-footer-col">
        <h3 class="xj-footer-heading">研究与可信度中心</h3>
        <ul class="xj-footer-links">
          <li><a href="/methodology/">研究方法论</a></li>
          <li><a href="/evidence/">实测与历史证据档案</a></li>
          <li><a href="/editorial-policy/">编辑与审核原则</a></li>
          <li><a href="/intel/">风险情报与消费避坑</a></li>
          <li><a href="/disclosure/">商业推广与佣金披露</a></li>
          <li><a href="/corrections/">内容纠错机制</a></li>
          <li><a href="/contact/">联系方式与合作核对</a></li>
        </ul>
      </div>
    </div>

    <!-- Fixed 7-item bottom bar -->
    <div class="xj-footer-bottom">
      <div class="xj-container xj-footer-bottom-inner">
        <nav class="xj-footer-legal" aria-label="站点治理与法律链接">
          <a href="/about/">关于我们</a>
          <span aria-hidden="true">｜</span>
          <a href="/privacy/">隐私政策</a>
          <span aria-hidden="true">｜</span>
          <a href="/terms/">服务条款</a>
          <span aria-hidden="true">｜</span>
          <a href="/disclaimer/">免责声明</a>
          <span aria-hidden="true">｜</span>
          <a href="/corrections/">内容纠错</a>
          <span aria-hidden="true">｜</span>
          <a href="/changelog/">更新记录</a>
          <span aria-hidden="true">｜</span>
          <a href="/sitemap/">Sitemap</a>
        </nav>
        <p class="xj-footer-copy">
          © 2026 选机场 XuanJichang · jichangx.homes · 本地静态研发预览版本（含推广链接，通过链接注册可能为本站带来佣金）
        </p>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.xj-footer {
  background: var(--xj-sand);
  border-top: 1px solid var(--xj-border);
  padding-top: 44px;
  color: var(--xj-ink);
}

.xj-footer-grid {
  display: grid;
  grid-template-columns: 1.35fr 1fr 1fr;
  gap: 36px;
  padding-bottom: 36px;
}

@media (max-width: 900px) {
  .xj-footer-grid {
    grid-template-columns: 1fr;
    gap: 28px;
  }
}

.xj-footer-logo-wrap {
  display: inline-block;
  margin-bottom: 10px;
}

.xj-footer-logo {
  height: 40px;
  width: auto;
}

.xj-footer-slogan {
  margin: 0 0 8px;
  font-weight: 700;
  color: var(--xj-ink-strong);
}

.xj-footer-desc {
  margin: 0 0 12px;
  font-size: 0.875rem;
  color: var(--xj-muted);
  line-height: 1.65;
}

.xj-footer-contact {
  margin: 0;
  font-size: 0.875rem;
  font-weight: 600;
}

.xj-footer-heading {
  margin: 0 0 14px;
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--xj-ink-strong);
}

.xj-footer-links {
  list-style: none;
  margin: 0;
  padding: 0;
}

.xj-footer-links li {
  margin-bottom: 8px;
}

.xj-footer-links a {
  color: var(--xj-ink);
  text-decoration: none;
  font-size: 0.9rem;
}

.xj-footer-links a:hover {
  color: var(--xj-copper-dark);
  text-decoration: underline;
}

.xj-footer-bottom {
  background: var(--xj-bg);
  border-top: 1px solid var(--xj-border);
  padding-block: 16px 20px;
}

.xj-footer-bottom-inner {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: center;
  text-align: center;
}

.xj-footer-legal {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 4px 6px;
  font-size: 0.84rem;
}

.xj-footer-legal a {
  color: var(--xj-ink);
  text-decoration: none;
}

.xj-footer-legal a:hover {
  text-decoration: underline;
}

.xj-footer-copy {
  margin: 0;
  font-size: 0.78rem;
  color: var(--xj-muted);
}
</style>
