<div align="center">

<img src="docs/public/brand/logo.svg" alt="选机场 XuanJichang Logo" width="220" />

### 选机场 XuanJichang — 选对机场，连接更自由

**看懂价格 · 比较权益 · 了解线路 · 明智选择**

[![Domain](https://img.shields.io/badge/Domain-jichangx.homes-292D32?style=flat-square)](https://jichangx.homes)
[![Indexable](https://img.shields.io/badge/Indexable-true_(Production_Ready)-136B4F?style=flat-square)](https://jichangx.homes/sitemap.xml)
[![Stack](https://img.shields.io/badge/Stack-VitePress_1.6_%2B_Vue_3.5_%2B_TS-244C7A?style=flat-square)](#核心架构与技术栈)
[![Search](https://img.shields.io/badge/Search-Pagefind_zh--CN_Extended-B46F32?style=flat-square)](https://jichangx.homes/search/)
[![Node](https://img.shields.io/badge/Node-%3E%3D20_(.node--version_22)-292D32?style=flat-square)](#cloudflare-pages-零配置部署)
[![Theme](https://img.shields.io/badge/Design-Choice_Journal-EAA45F?style=flat-square)](#站点定位与视觉设计)

</div>

---

## 站点定位与视觉设计

**选机场（XuanJichang）** 是独立中文机场选购与网络消费产品研究门户（`https://jichangx.homes`），采用原创 **Choice Journal（现代消费科技杂志）** 编辑视觉与局部 **Dark Network Observatory** 深色专业图表面板，拒绝无依据榜单与虚构评分，聚焦**套餐价格透明度、X-Rights 产品权益边界、长期消费取舍与真实测试证据**。

- **第一商业主推**：光速云（首页固定 4 档按「月付 → 年付 → 一次性」严格顺序展示，详情页保留全部 7 档并独立区分历史性能记录与实测图）。
- **生产索引策略**：默认开启公网索引（`process.env.INDEXABLE !== 'false'`）；公开规范页面输出 `index, follow`、`robots.txt`、`sitemap.xml` 与 `rss.xml`，`404.html` 与 `/search/` 保持 `noindex, nofollow`。

---

## 全站核实规模概览

| 实体 / 栏目维度 | 已核实规模 | 说明与约束 |
|---|---:|---|
| 静态 HTML 构建产物 | **82 页** | 80 个公开规范内容页（入库 `sitemap.xml`）+ `/search/` + `404.html` |
| 收录机场品牌 | **34 家** | 15 家固定商业推荐顺序 + 19 家其他收录（含 4 家隔离历史档案） |
| 品牌套餐价表记录 | **231 条原始行 / 242 档去重** | 严禁跨周期混排，7 家缺总价折算参考品牌 `amount: null` |
| X-Rights 结构化权益 | **81 组** | 区分品牌总体资料、单套餐权益与未知字段，支持 2–4 品牌差异对比 |
| 代理客户端与技术百科 | **28 款客户端 / 26 项网络词条** | 覆盖 Windows / macOS / Android / iOS / Linux / OpenWrt |
| 通用 AI 与 AI 短剧库 | **45 款 AI 工具 / 40 款短剧工具** | 含 9 步制作流程、跨库实体去重、短剧制作成本估算与版权核查 |
| 免费资源与实测证据 | **48 项免费资源 / 24 张截图** | 5.72 MB WebP 展示图 + 原图留档，严格区分实测与历史/品牌资料 |
| Pagefind 中文全文检索 | **55,337+ 中文词 / 1 组原生分类** | 支持中文分词、品牌别名、分类过滤与本地搜索历史 |

---

## 八大原创核心工程

1. **X-Choice 四维选购体系（[/buying-guide/](https://jichangx.homes/buying-guide/)）**：围绕「价格与流量」「产品权益」「网络技术」「证据与风险」拆解消费决策。
2. **X-Rights 套餐权益数据库（[/entitlements/](https://jichangx.homes/entitlements/)）**：支持主动勾选 2–4 个品牌/套餐并高亮差异字段，未知项不伪标支持。
3. **X-Tradeoff 产品取舍研究（[/tradeoffs/](https://jichangx.homes/tradeoffs/)）**：覆盖月付 vs 年付、低价 vs 高配、专属客户端 vs 通用订阅、独享 IP vs 共享 IP。
4. **X-Value 长期消费价值计算台（[/tools/value/](https://jichangx.homes/tools/value/)）**：精确演算首付、折合月价、年度支出、一次性预计使用月数与客户端分摊。
5. **X-Checklist 买前 13 项自查清单（[/checklist/](https://jichangx.homes/checklist/)）**：纯本地状态保存与一键复制，不收集私人账号或订阅链接。
6. **X-Review 全品牌深评档案（[/brands/](https://jichangx.homes/brands/)）**：光速云万字旗舰深评、14 家重点商业推荐万字研究与全部 34 家独立评测页。
7. **X-Creator AI 工具与短剧工坊（[/ai/short-drama/](https://jichangx.homes/ai/short-drama/)）**：6 大工具矩阵、9 步短剧工程与交互成本估算器（`/ai/short-drama/cost/`）。
8. **X-Library 网络技术、故障与资源库（[/knowledge/](https://jichangx.homes/knowledge/)）**：客户端兼容矩阵、规则式故障排查、风险情报与合规免费资源。

---

## 核心架构与技术栈

```text
jichangx.homes/
├── .node-version                  # Cloudflare Pages 自动锁定 Node 22
├── package.json                   # engines >= 20；构建与全套 SEO/浏览器验收脚本
├── data/                          # 统一结构化 JSON 底座（34 品牌 / 242 套餐 / 195 实体 / 707 问答）
├── docs/
│   ├── .vitepress/
│   │   ├── config.ts              # 统一 SEO Head、Canonical、零占位符平台验证钩子、JSON-LD
│   │   └── theme/                 # Choice Journal 自定义主题、异步组件拆分、图表与计算器
│   ├── public/
│   │   ├── brand/                 # 原创 SVG 标志与 1200x630 PNG 分享卡（og-default.png）
│   │   ├── images/evidence/       # 24 张原始实测截图与 WebP 展示图
│   │   ├── _headers               # Cloudflare Pages 安全响应头与缓存规则（无全站 noindex）
│   │   ├── _redirects             # Cloudflare Pages 重定向预留（404 不回退首页）
│   │   └── robots.txt             # 构建自动生成（默认 Allow: / + Sitemap）
│   └── ...                        # 80+ 篇 Markdown 深度专题、品牌评测与治理中心页面
├── deployment/
│   ├── apache/                    # Apache 生产 .htaccess、staging 模板与配置说明
│   └── cloudflare/                # Cloudflare Pages 零配置部署说明
├── scripts/                       # prebuild、postbuild、verify-data/seo/browser、audit-prelaunch、IndexNow
└── reports/                       # 非公开只读 SEO 审计与上线前接入清单（不进构建产物）
```

---

## 本地开发与自动化验收

```bash
# 1. 安装依赖（Node >= 20）
npm install

# 2. 启动本地研发预览
npm run dev

# 3. 生产构建（默认 INDEXABLE=true；如需临时锁定预览可传 INDEXABLE=false）
npm run build
npm run preview

# 4. 全量类型、数据、SEO 与浏览器端到端验收
npm run typecheck          # vue-tsc 类型检查
npm run verify:data        # 校验 34 品牌、242 套餐、24 证据图、零本机路径、Markdown 规范
npm run verify:seo         # 验证默认生产构建 + 隔离 INDEXABLE=false 备选构建、Schema 与 FAQPage 同步
npm run verify:browser     # Google Chrome 10 组视口溢出、控制台零报错及 16 组 Pagefind 检索实测
npm run audit:prelaunch    # 四重上线门禁全站审计并生成 reports/prelaunch-* 报告
npm run indexnow:dry       # IndexNow 安全试运行（默认不发外部请求）
```

---

## 上线部署指南

### Cloudflare Pages 零配置部署

1. 在 Cloudflare Pages 关联本 GitHub 仓库（`aiaiai98698-sudo/jichangx.homes`）。
2. 构建配置保持如下默认值（仓库已包含 `.node-version` = `22` 与 `package.json` `engines`）：
   - **Build command**：`npm run build`
   - **Build output directory**：`docs/.vitepress/dist`
3. **索引与安全头**：仓库默认以 `process.env.INDEXABLE !== 'false'` 运行，`docs/public/robots.txt`、`sitemap.xml` 与 `docs/public/_headers` 已为生产开放索引就绪态；若某 Preview 分支需要临时屏蔽索引，仅需在该环境设置 `INDEXABLE=false`。
4. **站长平台验证（零占位符环境变量）**：如需通过环境变量注入 HTML 验证标签或启用 IndexNow 公钥，可在构建环境按需设置：
   - `SITE_VERIFY_GOOGLE`（或 `GOOGLE_SITE_VERIFICATION`）
   - `SITE_VERIFY_BING`（或 `BING_SITE_VERIFICATION`）
   - `SITE_VERIFY_BAIDU`（或 `BAIDU_SITE_VERIFICATION`）
   - `SITE_VERIFY_SHENMA`（或 `SHENMA_SITE_VERIFICATION`）
   - `INDEXNOW_KEY`（设置后将在构建根目录输出 `<KEY>.txt`）

### Apache 静态部署

- 将 `npm run build` 生成的 `docs/.vitepress/dist/` 与 [deployment/apache/.htaccess](deployment/apache/.htaccess) 部署至站点根目录，详细校验步骤参见 [deployment/apache/README.md](deployment/apache/README.md) 与 [reports/search-platform-setup.md](reports/search-platform-setup.md)。

---

## 联络与反馈

- **Telegram**：[@XXFF555333](https://t.me/XXFF555333)
- **上线前平台验证清单**：详见 [reports/search-platform-setup.md](reports/search-platform-setup.md)（提醒：`data/evidence.json` 内 24 张截图与 30 条外部推广链接现行可达性建议上线后复核确认）。
