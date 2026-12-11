# ARCHITECTURE｜选机场 XuanJichang 工程架构

## 1. 技术栈与目录结构
- **静态生成框架**：VitePress 1.6+ / Vue 3.5+ / TypeScript / Markdown 原创正文。
- **全文检索**：Pagefind 中文分词构建时索引（`/search/`）。
- **目录规划**：
  - `data/`：从九份核心知识母档案与 24 张实测截图抽取的唯一结构化数据源（16 个 JSON 文件）。
  - `docs/.vitepress/`：VitePress 站点配置（`config.ts`）、动态 SEO/JSON-LD 注入器、Choice Journal 主题与组件（`theme/`）。
  - `docs/public/`：原创 SVG 品牌资产（`brand/`）、24 张只读原始实测证据图（`images/evidence/`）、动态生成的 `robots.txt` / `_headers` / `_redirects`。
  - `docs/<route>/index.md`：全站 65+ 规范目录型页面，保证 Apache 与 Cloudflare Pages 路径一致性。
  - `scripts/`：资料抽取（`ingest-sources.mjs`）、构建前准备（`prebuild.mjs`）、Pagefind/Sitemap/RSS 生成（`postbuild.mjs`）、数据校验（`verify-data.mjs`）、SEO 审计（`verify-seo.mjs`）、10 视口浏览器测试（`verify-browser.mjs`）。
  - `deployment/`：Apache 首选部署配置（`.htaccess`、`.htaccess.dev-preview`、`vhost.conf.example`）与 Cloudflare Pages 备用说明。

## 2. 导航与信息架构（7 大一级入口）
1. **机场推荐** `/recommend/`（含 `/recommend/ranking/`）
2. **选购指南** `/buying-guide/`（关联 `/tradeoffs/`、`/checklist/`、`/tradeoffs/monthly-vs-yearly/`）
3. **品牌深评** `/brands/`（含 `/brands/<slug>/` 共 34 家、`/reviews/`）
4. **套餐与权益** `/plans/`（含 `/plans/yearly/`、`/plans/one-time/`、`/entitlements/`、`/offers/`）
5. **网络知识** `/knowledge/`（关联 `/clients/`、`/clients/clash-verge-rev/`、`/compatibility/`、`/network/`、`/network/iepl-iplc/`、`/guides/`、`/scenarios/`、`/diagnostics/`、`/intel/`）
6. **AI与创作** `/ai/`（含 `/ai/short-drama/`、`/ai/short-drama/cost/`、`/ai/short-drama/character-consistency/`、`/ai/short-drama/rights/`）
7. **工具与资源** `/tools/`（含 `/tools/value/`、`/compare/`、`/checklist/`、`/resources/`、`/lab/`、`/evidence/`、`/search/`）

可信度中心页：`/about/`、`/methodology/`、`/editorial-policy/`、`/disclosure/`、`/privacy/`、`/terms/`、`/disclaimer/`、`/contact/`、`/corrections/`、`/changelog/`、`/sitemap/`。

## 3. 索引与发布控制
- 默认环境变量 `INDEXABLE` 未设或非 `'true'` 时：`indexable: false`，所有构建页面输出 `<meta name="robots" content="noindex, nofollow">`，`robots.txt` 为 `Disallow: /`，`sitemap.xml` 不暴露任何开发页。
- 仅当明确授权设置 `INDEXABLE=true` 构建时：公开页面输出 `index, follow`，`404.html` 与 `/search/` 保持 `noindex, nofollow`，输出完整 `sitemap.xml` 与 `Allow: /` 的 `robots.txt`，且绝不输出 `X-Robots-Tag: noindex`。
