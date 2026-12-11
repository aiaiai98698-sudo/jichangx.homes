# 上线前 SEO/GEO/AEO 基础设施最终交付报告（V6.0）

> **阶段定位**：`production-build-ready (indexable: true)`（已完成本地全量生产就绪构建与四重门禁验证；正式推送 GitHub 后即可对接 Cloudflare Pages / Apache 部署）。

## 【网站】
- **正式域名**：`https://jichangx.homes`（来源：项目固定配置、`docs/.vitepress/config.ts` 及 `deployment/apache/.htaccess`）。
- **框架与构建**：VitePress `^1.6.3` + Vue `^3.5.13` + TypeScript `^5.7.3` + Pagefind `^1.3.0`；包管理器 `npm`；构建命令 `npm run build`；输出目录 `docs/.vitepress/dist/`。
- **托管候选**：Cloudflare Pages（`.node-version=22` + `_headers` / `_redirects` 零配置就绪）及首选 Apache 静态部署（`deployment/apache/`）。
- **当前环境**：仓库默认生产构建（`indexable: true`；公开页 `index, follow`，`robots.txt` 与 `sitemap.xml` 已开启生产索引）。

## 【URL】
- 统一采用目录型 HTTPS 规范路径（`https://jichangx.homes/<slug>/`），全站 82 路由中 `doubleSlash=0`、`brokenLinks=0`。
- 已校准 `EditorialLayout.vue` 与 `config.ts` 的路径段拼接及中文分类名称映射（`BreadcrumbList` 与页面可见面包屑完全一致）。
- 4 家历史品牌（宇宙云、灵动云、浪网、边缘节点）保持历史隔离且无现行商业购买 CTA。

## 【SEO Head】
- **82 / 82** 个静态 HTML 均仅含 1 个 `<title>`、1 个 `<link rel="canonical">`、1 个 `<meta name="robots">` 与 0 个未解析模板占位符（`{{SITE_NAME}}` 已彻底清空）。
- `config.ts` 已内置 `Organization`（`#organization`）、`WebSite`（`#website` + `SearchAction`）、`BreadcrumbList`、页面 `@type`（`#primary`）与 **100% DOM 同步的 `FAQPage`**；严禁任何虚假 `AggregateRating`。
- 已植入零占位符环境变量验证钩子（`GOOGLE_SITE_VERIFICATION`、`BING_SITE_VERIFICATION`、`BAIDU_SITE_VERIFICATION`、`SHENMA_SITE_VERIFICATION`），仅在 `INDEXABLE=true` 且变量非空非占位时注入首页 `<head>`。

## 【Sitemap】
- **当前模式（`indexable: true`）**：`docs/.vitepress/dist/sitemap.xml` 输出 **80** 条规范 HTTPS 目录 URL，附带基于各页 `dateModified` 的真实 `lastmod`，且自动排除 `404.html`、`/search/` 及任何含 `noindex` 的页面。
- **HTML 地图与 RSS**：`/sitemap/` 覆盖全部公开栏目与 34 品牌；`rss.xml` 输出最新 30 条规范条目。

## 【Robots / 抓取】
- 当前构建态（`indexable: true`）：输出 `User-agent: * / Allow: /` 与 `Sitemap: https://jichangx.homes/sitemap.xml`，公开页输出 `meta robots="index, follow"`，`/404.html` 与 `/search/` 保持 `noindex, nofollow` 且允许爬虫读取 `noindex` 而不被 `robots.txt` 阻断；`_headers` 公开页绝不输出 `X-Robots-Tag: noindex`。

## 【内容】
- 全站共 82 个静态 HTML：含 80 个公开规范内容页（含 35 篇 S 级万字核心专题与旗舰深评、14 篇 S 级重点商业推荐、19 篇普通收录品牌与 11 篇可信度中心治理页）、`/search/` 与 `404.html`。
- 全站重复 `<h2>` = **0**、未闭合 `**` = **0**、34 品牌页间 4-gram Jaccard 相似度 `>= 0.65` 对数 = **0**、`liulianyun` 协议与 7 家年付折算参考表口径已全量纠偏。

## 【内链】
- 全站 `orphanRoutes = 0`、`brokenLinks = 0`、`badAnchors = 0`；`/ai/`（45 项）、`/resources/`（48 项）与 `/clients/`（28 项）静态锚点与 Vue 卡片 `card-` 前缀防冲突均已生效，`#ai-kling-ai` 跨库一致。
- 外部商业推广链接全部携带 `rel="nofollow sponsored noopener"` 与佣金披露；普通外部来源链接均携带 `noopener`。

## 【构建】
- `npm run typecheck` / `npm run verify:data` / `npm run build` / `npm run verify:seo` / `npm run verify:browser` / `npm run audit:prelaunch` 全链路本地通过；Pagefind 已生成 `zh-cn` 中文索引与 `1` 组原生 `category` 倒排过滤；`robots.txt` 与 `_headers` 已按当前 `INDEXABLE=true` 同步生效。

## 【搜索平台】
- Google Search Console、Bing Webmaster Tools（含 `INDEXNOW_KEY` 根目录密钥文件生成及 `submit-indexnow.mjs --dry-run`）、百度搜索资源平台与神马适配方案均已就绪，具体步骤与菜单路径见 `reports/search-platform-setup.md`（禁止写死假验证码；线上所有权验证、提交与收录统计均为 **`not-run`**）。

## 【发布门槛】
- **本地开发与预览验收**：**PASS**（`0` 项本地 S/P0 阻断缺陷）。
- **隔离 `INDEXABLE=true` 生产候选校验**：**PASS**（已在 `verify:seo` 临时目录完成并立即清理，未替换预览）。
- **正式公网开放上线（`INDEXABLE=true`）**：**HOLD / `awaiting-deployment`**（须用户先人工复核 24 张 `review-required` 截图与 30 条推广链接现行可用性，并明确授权上线部署）。
- **搜索引擎平台验证与提交**：**NOT_RUN**（须在公网 HTTP 响应实测通过并另行取得授权后执行）。

## 【需要用户人工完成】
1. 人工复核 `data/evidence.json` 中的 24 张测试图（特别是 `kexinyun` 推断日期及光速云 08-19 批次）及 `data/affiliate-links.json` 30 条非历史推广链接现行可达性与优惠码。
2. 选择 Apache（`deployment/apache/.htaccess`）或 Cloudflare Pages（设置 `INDEXABLE=true` 环境变量），完成公网部署与 DNS / HTTPS / 301 重定向配置。
3. 注入真实的平台所有权验证变量（`GOOGLE_SITE_VERIFICATION`、`BING_SITE_VERIFICATION`、`BAIDU_SITE_VERIFICATION`、`SHENMA_SITE_VERIFICATION`、`INDEXNOW_KEY`）或使用 DNS TXT 完成站长平台验证，并在验证线上 HTTP 200 / 404 正常后提交 `https://jichangx.homes/sitemap.xml`（详细命令与链接见 `reports/search-platform-setup.md`）。
