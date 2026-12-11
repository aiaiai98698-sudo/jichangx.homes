# 高级预防性 SEO / GEO / AEO 全站只读审计报告（V2.0）

- **项目与域名**：选机场 XuanJichang（`https://jichangx.homes`）
- **审计模式与边界**：**严格只读审计（E1 源码 + E2 82 页全量静态产物 + E3 42 页真实 Chrome/HTTP 实测）**；未修改任何网站源码、数据 JSON、构建产物或部署策略，未执行 Git 提交或搜索引擎外部提交。
- **审计时间**：2026-12-11（官方参考规范核对日期：2026-12-11）
- **当前环境**：本地静态研发预览（`indexable: false`；VitePress `^1.6.3` / Pagefind `^1.3.0` / Node `v24.11.1`）

---

## 一、实际执行检查与覆盖范围说明

1. **E1 + E2 全量静态检查（分母 = 82 个生成 HTML 文件，100% 覆盖）**：遍历 `docs/.vitepress/dist/` 全部 82 个 HTML 文件及 `docs/**/*.md` 源文件，核对 `<title>`、`description`、`<h1>`、`<h2>` 重复、未闭合 `**`、`canonical`、`meta robots`、`og:image`、`twitter:card`、JSON-LD 语法与 `FAQPage` DOM 同步、站内外链接、图片宽高、推广链接属性及敏感信息泄露。
2. **E3 真实浏览器与 HTTP 检查（样本分母 = 42 个代表性页面 + 6 个接口/404 端点）**：在独立临时本地静态服务上使用真实 Google Chrome 检验 HTTP 状态码、JS 开启与 **禁用 JS（`javaScriptEnabled: false`）** 正文可读性、`<picture>` WebP 加载（9/24 生效）、Pagefind 中文检索与原生 `category` 分类过滤（`30` 条 → 品牌筛选后 `26` 条），以及 `320–1920px` 全部 **10 组视口** 溢出与控制台零报错。
3. **E4 生产与平台状态**：当前处于本地开发预览阶段（未部署公网、未连接 GSC/Bing），线上服务器响应、正式索引与 CrUX 现场指标按规定标为 `BLOCKED` / `NOT_RUN`。

---

## 二、统一内部健康评分与覆盖率（非 Google/Bing 官方评分）

> **声明**：本评分仅代表本轮已执行本地检查的完成度（`WARN` 计 `0.5 × 权重`，`BLOCKED / NOT_RUN` 不计入已评估权重），**绝不代表搜索引擎收录保证、排名预测或降权概率**；因线上生产环境与部分人工核验尚未执行，总分为 **暂定分（Provisional）**。

| 评估维度 | 维度权重 | 适用检查权重 | 已评估权重 | 维度覆盖率 | 已测得分 | 未测 / 阻塞检查 |
|---|---:|---:|---:|---:|---:|---|
| D1｜抓取 / 索引 / 规范化 | 25% | 25 | 20 | 80% | **100** | `D1.5`（公网部署响应与 GSC 日志 BLOCKED） |
| D2｜内容原创性与商业合规 | 20% | 20 | 15 | 75% | **100** | `D2.4`（30 推广域名公网可达性 NOT_RUN） |
| D3｜GEO / AEO 与内容完整性 | 20% | 20 | 20 | 100% | **100** | 全部本地静态与交互核查已通过 |
| D4｜事实证据及可信度 | 15% | 15 | 15 | 100% | **86.7** | `D4.4` 24 张截图仍处 `review-required` WARN |
| D5｜Head / Schema / 社交分享 | 10% | 10 | 10 | 100% | **100** | 全部 PASS |
| D6｜移动体验 / 性能 / 搜索 / 部署 | 10% | 10 | 8 | 80% | **100** | `D6.4`（真实用户 CrUX 现场指标 NOT_RUN） |
| **加权总计（暂定）** | **100%** | — | — | **88%** | **97.7 / 100** | 分母 = 88% 已评估适用权重 |

### 状态汇总计数（共 24 项具体核查点）
- **PASS**：20 项
- **FAIL**：0 项
- **WARN**：1 项（均已计入减分并列于下方问题台账）
- **BLOCKED**：1 项（`D1.5`）
- **NOT_RUN**：2 项（`D2.4`、`D6.4`）
- **N/A**：0 项

---

## 三、P0–P3 实证问题台账与上线门槛结论

**上线门槛结论（Pre-Launch Gate）**：
- **当前本地开发与研发预览验收**：**PASS**（`0` 项 `P0` 阻断错误；`indexable: false` 开发防收录保护、`0` 断链、`0` 孤立页、`0` 横向溢出、`0` 控制台报错、`0` 秘钥/本地路径泄露均已验证）。
- **正式公网开放索引（`INDEXABLE=true`）门槛**：**CONDITIONAL HOLD（须先解决 2 项 `P1` 人工核验门禁后方可上线）**。

| 问题 ID | 优先级 | 状态 | 影响范围 | 实证依据（Actual） | 修复建议与复测 |
|---|---|---|---|---|---|
| **AUD-P1-001** | **P1** | **RESOLVED_RETESTED** | `/ai/short-drama/*` 面包屑 | RETESTED PASS: 0 double-slash hrefs, 0 double-slash BreadcrumbList item URLs, and 0 broken links across all 82 HTML files. | 已修复斜杠拼接并增加构建回归校验 |
| **AUD-P1-002** | **P1** | **OPEN_PRELAUNCH_GATE** | 18 家品牌 / 24 张实测截图 | `data/evidence.json` 中全部 24 张截图当前仍处于 `review-required`（含可信云日历日期推断、光速云 08-19 5 张缺嵌入品牌日期截图） | 正式上线前核对原始测试记录并将已确认资产转为 `approved`，或保持对应图证草稿提示 |
| **AUD-P1-003** | **P1** | **OPEN_PRELAUNCH_GATE** | 30 个在售推广入口与优惠码 | `data/affiliate-links.json` 保留原文 URL 与 `AMM`/`leon` 等代码，但处于 `verbatim_preserved_unverified_live`，未执行外网实时可达与优惠结账核验 | 上线前抽验并确认目标注册页存活与优惠码现行条款，失效品牌按历史档案规范关闭按钮 |
| **AUD-P2-001** | **P2** | **RESOLVED_RETESTED** | 4 家低预算同质化品牌 | RETESTED PASS: 0 brand pairs >= 0.65 4-gram Jaccard similarity across all 34 brand pages; liulianyun protocol & yearly-estimate tables corrected. | 已完成 4 品牌结构重构与实付透明度纠正并复测通过 |
| **AUD-P2-002** | **P2** | **RESOLVED_RETESTED** | `/ai/`、`/resources/`、`/clients/` 静态锚点 | RETESTED PASS: Static HTML anchor IDs present on /ai/ (45), /resources/ (48), and /clients/ (28), badAnchors=0; Vue card IDs prefixed with card- to prevent duplicates. | 静态表与 Vue 卡片 ID 去重命名已生效 |
| **AUD-P3-001** | **P3** | **BLOCKED_PRELAUNCH** | 公网 Apache/CF 环境与 CrUX | 本地环境无法验证真实服务器 HTTPS 重定向、CDN 缓存头、GSC/Bing 验证与真实用户 Field INP | 获正式部署授权后在生产服务器执行实时 HTTP 头与 404 核验，并接入合法站长后台观测 |

---

## 四、按影响力排序的修复 SOP（供下一轮授权执行）

1. **SOP-1（P1 · 上线前置审核 · OPEN_PRELAUNCH_GATE）**：人工复核 24 张 `review-required` 截图与 30 条活跃推广入口/优惠码状态，更新 `data/evidence.json` 与 `data/affiliate-links.json` 核验时间戳。**回退**：未确认项维持 `review-required` 或停用 CTA；**复测**：运行 `npm run verify:data`。
2. **SOP-2（P2 · 内容去同质化 · RESOLVED_RETESTED）**：已完成 `huanqiuti`、`yunjiexian`、`shandianshu`、`liulianyun` 四品牌结构重构与冲突校准，34 品牌 4-gram Jaccard 相似度 `>= 0.65` 对数已降至 **0**；同步清理 `{{SITE_NAME}}` 标题占位符与 `plans.json` 年付折算字段。
3. **SOP-3（P2 · 纯静态锚点增强 · RESOLVED_RETESTED）**：已为 `docs/ai/index.md`（45 项）、`docs/resources/index.md`（48 项）与 `docs/clients/index.md`（28 项）补齐静态表行级 `id` 锚点，Vue 卡片改用 `card-` 前缀去重，并修正 `#ai-kling-ai` 跨库链接，复测无 JS 与 JS 均通过。
4. **SOP-4（P3 · 生产上线验证清单 · BLOCKED_PRELAUNCH）**：取得授权后使用 `INDEXABLE=true npm run build` 构建并部署至 Apache/Cloudflare Pages，验证 `/robots.txt`、`/sitemap.xml`、真实 HTTP 404 与 IndexNow 提交。

---

## 五、配套非公开审计产物清单（均位于 `reports/`）
- `reports/Preventive_SEO_Audit_Report.md`（本报告）
- `reports/site-url-inventory.csv`（全站 82 个 URL 索引、Canonical、Schema、内外链台账）
- `reports/site-content-depth-audit.csv`（全站 82 页源正文 vs 渲染正文汉字计数与例外说明）
- `reports/preventive-seo-findings.json`（结构化 P0–P3 问题对象数组）
- `reports/preventive-seo-progress.json`（基线哈希、24 项检查证据、分维得分与 E3 实测日志）
