# Cloudflare Pages 备用部署指南（Zero-Config Ready）

> **当前授权状态：** 仅完成候选配置与零配置基础文件交付，未执行 Cloudflare Pages 实际部署。

## 1. 已内置的零配置基础
- 仓库根目录已提供 `.node-version`（内容 `22`）及 `package.json` `"engines": { "node": ">=20" }`，Cloudflare Pages 将自动选中 Node 22。
- 构建命令：`npm run build`
- 构建输出目录：`docs/.vitepress/dist`
- `scripts/prebuild.mjs` 自动向 `docs/public/_headers` 与 `docs/public/_redirects` 写入匹配当前 `INDEXABLE` 状态的策略文件。

## 2. 索引开关切换说明
- **Preview / Staging 分支（默认）**：不设置 `INDEXABLE` 或设为 `false` 时，站内与 `_headers` 均输出 `noindex, nofollow`，保护测试环境不被误收录。
- **Production 正式环境（须获授权后启用）**：在 Cloudflare Pages Production Environment Variables 中设置 `INDEXABLE=true` 并重新构建，即可输出开放的 `robots.txt`、完整 `sitemap.xml`、安全缓存头及公开页面 `index, follow`（且生产 `_headers` 绝不含全局 `X-Robots-Tag: noindex`）。
