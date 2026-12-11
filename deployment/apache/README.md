# Apache 静态部署指南（首选部署方案）

> **当前授权状态：** 仅完成本地候选配置交付，未执行实际线上服务器部署。

1. **构建产物**：
   - 开发或内测预览（默认 `indexable: false`）：执行 `npm run build`，将 `docs/.vitepress/dist/` 与 `.htaccess.dev-preview`（改名为 `.htaccess`）搭配使用，确保全站返回 `X-Robots-Tag: noindex, nofollow`。
   - 正式授权上线（需人工明确授权）：执行 `INDEXABLE=true npm run build`，将 `docs/.vitepress/dist/` 与 `deployment/apache/.htaccess` 一同部署至 `DocumentRoot`。
2. **关键验证清单（上线后在真实服务器复测）**：
   - 检查 `/robots.txt`、`/sitemap.xml`、`/rss.xml` 与 `/pagefind/pagefind.js` 的 HTTP 200 与 MIME 类型；
   - 确认访问不存在的路径（如 `/nonexistent-check-404/`）返回真实 **HTTP 404**，不得被改写为首页 HTTP 200；
   - 确认正式生产版响应头与 HTML 均不含 `noindex`。
