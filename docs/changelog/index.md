---
title: 全站更新记录（Changelog）｜选机场 XuanJichang
shortTitle: 更新记录
description: 记录选机场从项目初始化、九份母档案导入、Choice Journal 主题开发到八大原创工程落地的版本里程碑。
schemaType: Article
datePublished: "2026-12-11"
dateModified: "2026-12-11"
---

# 全站更新记录（Changelog）

> **Answer-First 说明：** 本页忠实记录选机场（XuanJichang）的真实数据更新、功能上线与事实审计日志，绝不使用自动脚本制造虚假的每日刷新时间。

## 2026-12-11｜V1.5 生产发布就绪（默认 `indexable: true`、Cloudflare Pages 与 GitHub 仓库配置）
- **正式开启生产公网索引开关**：按项目上线默认规范，将 `docs/.vitepress/config.ts`、`scripts/prebuild.mjs`、`scripts/postbuild.mjs`、`scripts/verify-seo.mjs`、`scripts/audit-prelaunch-seo.mjs` 与 `scripts/submit-indexnow.mjs` 统一切换为 `process.env.INDEXABLE !== 'false'` 默认可索引态，公开页面输出 `index, follow`、`robots.txt`、`sitemap.xml`（80 条真实 `lastmod` URL）与无全局 `noindex` 的 `docs/public/_headers`。
- **环境变量验证钩子扩展**：同步支持 `SITE_VERIFY_GOOGLE`、`SITE_VERIFY_BING`、`SITE_VERIFY_BAIDU`、`SITE_VERIFY_SHENMA` 与 `GOOGLE_SITE_VERIFICATION` 等两组环境变量名，未配置时零输出，避免占位符污染。
- **工程化自述与安全忽略规则**：更新完整中文图文项目自述 <a href="https://github.com/aiaiai98698-sudo/jichangx.homes" target="_blank" rel="noopener noreferrer">README.md</a> 并完善 `.gitignore` 构建与缓存排除列表。

## 2026-12-11｜V1.4 上线前 SEO/GEO/AEO 基础设施 V6.0 加固与自动化验收
- **零占位符验证钩子与统一实体 `@id`**：在 `docs/.vitepress/config.ts` 新增面向 Google、Bing、百度、神马的环境变量零占位符验证 Meta 注入机制（仅在 `INDEXABLE=true` 且注入真实非占位变量时生效），补齐 Schema `@id` 实体锚点并将 `BreadcrumbList` 中间层级名称对齐中文视觉导航。
- **生产 Robots / Sitemap / IndexNow 联动加固**：修正 `scripts/prebuild.mjs` 生产模式 `robots.txt`（放行 `/search/` 以读取 `noindex, nofollow` 而不阻断抓取），增强 `scripts/postbuild.mjs` 自动剔除含 `noindex` 页面的 `sitemap.xml` 输出，并支持构建时通过真实 `INDEXNOW_KEY` 自动生成校验文件。
- **V6.0 专属验收脚本与多平台接入台账**：新增 `scripts/audit-prelaunch-seo.mjs`（`npm run audit:prelaunch`），完成四重门禁（正文完整性、技术 SEO、内链/商业、部署与平台准备）自动化核验，输出 `reports/prelaunch-*` 与 `reports/search-platform-setup.md`（当前处于 `awaiting-deployment`，待用户人工复核 P1 证据与正式授权后上线）。

## 2026-12-11｜V1.3 预防性 SEO/GEO/AEO 审计修复、数据口径校准与全站回归复测
- **嵌套面包屑与 Schema URL 修复（`AUD-P1-001`）**：修复 `EditorialLayout.vue` 与 `config.ts` 中深层路由面包屑及 `BreadcrumbList` JSON-LD 拼接产生的 `/ai//short-drama/` 双斜杠问题，并在 `scripts/verify-seo.mjs` 增设双斜杠回归断言。
- **低预算同质化品牌重构与事实纠偏（`AUD-P2-001`）**：重构 `环球梯`（无 Hash 原链校验）、`云界线`（双候选地址溯源）、`闪电鼠`（季付 7 折与 `sd88` 核对）及 `榴莲云`（协议未知带来的客户端兼容性风险）四篇品牌页，34 家品牌间 4-gram Jaccard 相似度 `>= 0.65` 对数降至 `0`；同步修正 `榴莲云` 协议未知字段、清理 33 篇品牌页 `{{SITE_NAME}}` 残留并校准 7 家年付折算参考品牌 `data/plans.json` 口径。
- **静态锚点与跨库对齐（`AUD-P2-002`）**：为 `/ai/`（45 项）、`/resources/`（48 项）与 `/clients/`（28 项）静态 Markdown 对照表补齐行级 `id` 锚点，Vue 异步卡片改用 `card-` 前缀避免重复 ID，并修正 `/ai/short-drama/` 与跨库关系中的 `#ai-kling-ai` 锚点一致性；Pagefind 收录词条增至 **55,199** 词。
- **独立复测结果**：V2.0 预防性全站审计已评估覆盖率 `88%`、内部暂定得分 **97.7 / 100**（`20 PASS / 0 FAIL / 1 WARN / 1 BLOCKED / 2 NOT_RUN`），仅余 `24` 张实测截图上线前复核（`D4.4`）、`30` 条推广入口实时可达核验（`D2.4`）与公网部署验证（`D1.5`/`D6.4`）待上线授权前处理。

## 2026-12-11｜V1.2 全站性能拆包、WebP 图像优化、原生搜索过滤与 14 家重点品牌深化
- **JS 首屏包体拆包优化**：剥离全局 `data-loader.ts` 中的非首屏大表并采用 `defineAsyncComponent` 按路由异步拆分，主主题 JS Chunk 由 `1.1 MB` 降至 `214 KB`（减少约 `80.5%`），完全消除构建大块警告。
- **WebP 展示图与社交分享图**：为 24 张只读原始实测图生成 `5.72 MB` WebP 展示图（较 `38.74 MB` 原图减重 `85%`，原图留存直达可点），新增 `1200×630` PNG 分享卡片 `og-default.png`、Twitter Card、RSS `<link>` 声明及默认 `--dry-run` IndexNow 工具脚本 `scripts/submit-indexnow.mjs`。
- **Pagefind 原生分类过滤**：全站索引页注入 `data-pagefind-filter="category"`，Pagefind 成功建立 1 组原生分类倒排过滤器，收录词条增至 **53,715** 词。
- **14 家商业推荐品牌深化（#02 暮光加速 – #15 Roxi）**：全部 14 篇重点品牌页由约 3,400–4,400 字深化扩写至 **9,648–14,703 字符**，补齐分月耗算例、实测图逐区解读与跨源冲突剖析。

## 2026-12-11｜V1.1 全站 34 篇一级与二级专题万字级内容升级与阅读体验优化
- **专题全量万字升级**：将全部 30 个顶部导航一级/二级路由（含推荐、分口径榜、优惠、品牌库、评测总览、选购指南、取舍研究、买前清单、对比中心、套餐总库、年付/一次性专题、X-Rights 权益库、工具总览、X-Value 计算台、客户端大全、兼容性矩阵、IEPL/IPLC 专题、故障诊断、风险情报、证据档案、数据实验室、通用 AI 工具库、AI 短剧与漫剧、短剧成本/角色一致性/版权、免费资源中心）及 4 个核心二级知识页（网络知识总中心、网络技术百科、新手使用教程、应用场景研究、Clash Verge Rev 教程）共 **34** 篇正文全部升级至 **9,508–21,727 字符** 实用深度手册（连同光速云旗舰万字深评共 **35** 篇 S 级万字正文）。
- **SEO / GEO / AEO 与交互排版同步增强**：在交互工具页下方全面铺开静态 HTML 可抓取对照表（34 品牌、242 套餐、28 客户端、45 AI 工具、40 短剧工具、48 免费资源、24 实测图元数据）；修复右侧「本页目录」文字换行问题并新增桌面宽屏工具页及移动端顶部可折叠快跳目录；Pagefind 中文索引词条提升至 **47,553** 词。

## 2026-12-11｜V1.0 本地研发全量落地（开发状态 `indexable: false`）
- **统一数据底座**：完整解析 9 份核心知识资料，生成 34 家机场品牌（15 家推荐 + 19 家收录）、231 条原始价格行（去重 242 条套餐）、81 组 X-Rights 权益档案、28 款代理客户端、45 份通用 AI 工具、40 份 AI 短剧工具（18 项跨库去重）及 48 项免费资源。
- **实测与补充证据归档**：只读导入 16 张 2026-08-11 manifest 测速截图、3 张 2026-07 补充截图、光速云 5 张 2026-08-19 三网 SS 与 VLESS/AnyTLS 补充图及 2026-10-19 历史文字记录。
- **Choice Journal 视觉与八大工程**：上线原创 SVG 标志、首页 X-Choice 四维矩阵与光速云固定 4 档横幅，部署 X-Rights 对比器、X-Tradeoff 工作台、X-Value 长期计算器、X-Checklist 13 项核查清单、客户端兼容矩阵、规则式故障诊断、短剧流程与成本计算器及 Pagefind 中文全文检索。
- **索引与部署准备**：落实默认 `noindex, nofollow` 与 Apache / Cloudflare Pages 双部署候选配置。
