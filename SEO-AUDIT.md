# SEO-AUDIT｜选机场 XuanJichang 技术 SEO / GEO / AEO 审计与修复报告

- **审计对象**：`https://jichangx.homes`（本地构建产物 `docs/.vitepress/dist/`，共 **82** 个静态 HTML 文件，含 80 个公开规范内容页、`/search/` 与 `404.html`）
- **索引默认状态**：`indexable: false`（开发阶段保护已生效，同时已完成隔离目录 `INDEXABLE=true` 生产候选构建独立复测）
- **说明**：内部审计结果仅基于构建 HTML 与本地自动化检测，不代表 Google/Bing 官方收录或排名承诺。

## 1. 审计结果总览

| 检查项目 | 审计状态 | 检测证据与覆盖范围 |
|---|---|---|
| 唯一 `<title>` 与 `<meta description>` | PASS | 82 / 82 页面无重复标题，均具准确描述 |
| 唯一主 `<h1>` 与标题层级 | PASS | 81 / 81 常规页面单 `<h1>`，`0` 重复 `<h2>`；`404.html` 客户端渲染后单 `<h1>` |
| Canonical 规范链接 | PASS | 82 / 82 输出 `https://jichangx.homes/...` 目录规范 URL |
| JSON-LD 与 `FAQPage` DOM 同步 | PASS | `Organization`、`WebSite`、`BreadcrumbList`、`Article`/`TechArticle`/`CollectionPage`/`Dataset`/`WebApplication`、`FAQPage`（问题 100% 匹配可见正文，零虚假 `AggregateRating` Schema） |
| 万字级深度覆盖与静态可提取性 | PASS | 全站 34 篇一级/二级专题 + 15 家商业推荐品牌（含光速云旗舰与 #02–#15 共 49 篇）均达到 **9,508–21,727 字符**，核心数据表全部静态输出 HTML |
| 社交分享图与 RSS | PASS | `og-default.png`（1200×630，63 KB）+ `twitter:card` + `<link rel="alternate" type="application/rss+xml" href="/rss.xml">` + `scripts/submit-indexnow.mjs --dry-run` |
| Pagefind 中文全文搜索 | PASS | 80 页 / **55,199** 中文词 + **1 组原生倒排分类过滤器**成功入库；16 组必测中文及英文检索词 100% 命中 |
| 未知路径 404 行为 | PASS | 静态服务器复测 `/nonexistent-route-verify-404/` 返回真实 HTTP `404` |
| 跨站内容相似性检查 | BLOCKED (Scope Limit) | 当前工作区未存放其他同系站点（找机场/机场搜/机场楼）源码或在线镜像，无法运行跨站余弦比对；已按全新 `SITE-DNA.md`、Choice Journal 版式及独立八大工程确保结构差异化，绝不虚构跨站重复率数值 |
| 搜索引擎主动提交 / 线上 GSC/Bing 验证 | NOT_RUN | 未获正式上线授权，严禁执行外部提交与实时抓取 |

## 2. 审计期间发现与已修复问题清单

| 问题 ID | 严重度 | 发现位置 | 问题描述 | 修复动作与复测状态 |
|---|---|---|---|---|
| `SEO-001` | P1 | `docs/network/index.md` | 中文括号紧邻 `**` 导致一处粗体标记未解析 | 增加分隔空格；重建后 `verify:seo` 复测 **PASS** |
| `SEO-002` | P1 | `docs/brands/kuaili/index.md` & `docs/contact/index.md` | Markdown `linkify` 将冲突说明中的错误双协议文本及裸 URL 自动转成无 `rel="noopener"` 链接 | 在 `config.ts` 关闭 `linkify`，冲突文本用反引号包裹、Telegram 改规范链接；复测 **PASS** |
| `SEO-003` | P2 | `docs/404.md` & `EditorialLayout.vue` | 补充 `404.md` 静态回退标题并在 `verify-seo.mjs` 区分 VitePress 404 壳页 | 复测确认未知 URL 返回真实 HTTP 404；**PASS** |
| `SEO-004` | P2 | `scripts/verify-seo.mjs` | 正文解释“禁止虚假 AggregateRating 伪标”时被宽松全字符匹配误拦截 | 改为精确校验 JSON-LD `@type` 与 `aggregateRating` 字段，复测 **PASS** |
| `UX-001` | P2 | `editorial.css` & `EditorialLayout.vue` | 右侧「本页目录」超长标题偶现裁切，且宽屏工具页缺失目录快跳 | 修复 `.xj-toc` `min-width: 0` + `overflow-wrap: anywhere`，新增移动端与宽屏顶部折叠快跳目录；**PASS** |
| `AUD-P1-001` | P1 | `EditorialLayout.vue` & `config.ts` | `/ai/short-drama/*` 三级页及 `BreadcrumbList` JSON-LD 输出 `/ai//short-drama/` 双斜杠断链 | 改用路径段数组切片拼接并已在 `verify-seo.mjs` 增设双斜杠回归断言；复测 **RESOLVED_RETESTED (0 断链)** |
| `AUD-P2-001` | P2 | `docs/brands/{huanqiuti,liulianyun,shandianshu,yunjiexian}/index.md` & `data/` | 4 家 5.6 元档品牌呈 6 对 `>= 0.65` 同质化风险，且存在 `{{SITE_NAME}}` 标题残留、`榴莲云` 协议误标及 7 家年付折算表字段歧义 | 四篇彻底独立重构、修正 `榴莲云` 协议为未知、`plans.json` 置 `amount: null`、全面清除标题占位符；复测 **RESOLVED_RETESTED (0 高相似对)** |
| `AUD-P2-002` | P2 | `docs/{ai,resources,clients}/index.md` & `docs/ai/short-drama/index.md` | 禁用 JS 时静态表缺乏行 `id` 锚点，且 `/ai/short-drama/` 引用了 `#ai-kling`（实际实体 ID 为 `ai-kling-ai`） | 补齐 45+48+28 个静态 `id` 锚点，Vue 卡片加 `card-` 前缀并对齐 `#ai-kling-ai`；复测 **RESOLVED_RETESTED (0 坏锚点)** |

## 3. V2.0 预防性全站审计复测状态（详见 `reports/`）

- **最新实测覆盖与内部暂定分（非官方收录/排名分）**：已评估权重覆盖率 **88%**，内部暂定综合分 **97.7 / 100**（`20 PASS / 0 FAIL / 1 WARN / 1 BLOCKED / 2 NOT_RUN`）。
- **上线前置门禁（Pre-Launch Gates，维持开放待授/复核）**：
  - `AUD-P1-002`（`D4.4` WARN）：`data/evidence.json` 全部 24 张截图处于 `review-required`，正式发布前须核对原始测试日志。
  - `AUD-P1-003`（`D2.4` NOT_RUN）：30 个非历史推广链接与优惠码尚未执行外网实时可达与结账核验。
  - `AUD-P3-001`（`D1.5` BLOCKED / `D6.4` NOT_RUN）：公网 Apache/Cloudflare 真实 HTTP 响应、GSC/Bing 日志与 CrUX 现场指标待正式授权部署后采集。
