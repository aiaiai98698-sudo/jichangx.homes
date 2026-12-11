<template>
  <section class="xj-container xj-404" data-pagefind-ignore>
    <div class="xj-card xj-404-card">
      <span class="xj-eyebrow">HTTP 404 · PAGE NOT FOUND</span>
      <h1>未能找到该页面</h1>
      <p>
        您访问的路径不存在或已调整。选机场严格保持规范 URL 映射，未收录路径返回真实 404 状态。您可以通过站内中文搜索或从下方核心研究入口继续浏览。
      </p>
      <div class="xj-404-actions">
        <a href="/" class="xj-btn xj-btn-primary">返回首页</a>
        <a href="/search/" class="xj-btn xj-btn-accent">站内中文搜索</a>
        <a href="/brands/" class="xj-btn xj-btn-outline">全部 34 家品牌</a>
        <a href="/entitlements/" class="xj-btn xj-btn-outline">套餐权益对照</a>
      </div>
    </div>
  </section>
</template>

<style scoped>
.xj-404 {
  padding-block: 64px 88px;
}

.xj-404-card {
  max-width: 680px;
  margin: 0 auto;
  padding: 40px 36px;
}

.xj-404-card h1 {
  margin: 10px 0 14px;
  font-size: 1.8rem;
}

.xj-404-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 24px;
}
</style>
