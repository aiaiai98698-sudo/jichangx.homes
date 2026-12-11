# QA-REPORT｜选机场 XuanJichang 工程验收与测试报告

- **验收日期**：2026-12-11
- **构建产物**：`docs/.vitepress/dist/`（默认 `indexable: false`）

## 1. 核心工程命令实测结果

| 校验脚本 | 执行结果 | 核心实测数据 |
|---|---|---|
| `npm run typecheck` (`vue-tsc --noEmit`) | **PASS** | `0` 个 TypeScript / Vue 类型错误 |
| `npm run verify:data` | **PASS** | 34 家品牌、15 家推荐固定顺序、231 条原始价格行、242 条去重套餐、28 款客户端、45 份 AI 工具、40 份 AI 短剧工具、48 项免费资源、24 张证据原图尺寸完备、`0` 处机器本地绝对路径 |
| `npm run build` | **PASS** | 10.59s 完成 82 个静态页面生成（0 大块警告）；Pagefind 收录 80 页、**55,199** 个中文词、**1 组原生分类过滤器** |
| `npm run verify:seo` | **PASS** | Dev 构建（82 文件 `noindex, nofollow`）+ 隔离 `INDEXABLE=true` Prod 候选构建（80 条 `sitemap.xml` URL）均通过检查并清理临时目录 |
| `npm run verify:browser` | **PASS** | 本地 Google Chrome 无头实测：10 组视口 × 9 个核心页面 `0` 横向溢出、`0` 控制台报错、`0` 未捕获异常；16 组 Pagefind 检索全部命中；HTTP 404 真实返回 |
| `npm run indexnow:dry` | **PASS** | `--dry-run` 模式零外部网络请求，待正式授权上线后配合 `INDEXABLE=true` 与 `INDEXNOW_KEY` 使用 |

## 2. P1 + P2 全量优化实测对比

| 优化项目 | 优化前 | 优化后实测 | 改善幅度 |
|---|---|---|---|
| 主主题 JS Chunk（`theme.*.js`） | `1.1 MB`（触发 Vite 大块告警） | **`214 KB`**（零告警，其余大表按路由拆包） | **-80.5%** |
| 实测证据图列表传输体量 | `38.74 MB`（24 张 PNG/JPG） | **`5.72 MB` WebP**（24 张原图无损保留直链） | **-85.2%** |
| 社交分享图与协议头 | `og-default.svg`（缺 Twitter/RSS） | **`og-default.png` (63 KB, 1200×630)** + Twitter Card + RSS `<link>` | 全平台兼容 |
| Pagefind 分类过滤与词库 | `0 filters` / `47,616 words` | **`1 filter`（原生倒排分类） / `55,199 words`** | 精准分类检索 |
| 14 家商业推荐品牌（#02–#15） | `3,439–4,447` 字符 | **`9,648–14,703` 字符**（全部迈入万字级） | 深度翻倍 |

## 3. 10 组响应式视口与实验室性能
- **测试视口**：`320px`, `375px`, `390px`, `430px`, `768px`, `820px`, `1024px`, `1280px`, `1440px`, `1920px`。
- **本地实验室观测（1280×800 localhost 静态伺服）**：`domContentLoaded = 236ms`，`load = 237ms`，`CLS = 0`。
- **V2.0 预防性 SEO/GEO/AEO 独立复测（82 HTML + 42 样本 Chrome 实测）**：已评估覆盖率 `88%`、内部暂定分 **97.7 / 100**（`20 PASS / 0 FAIL / 1 WARN / 1 BLOCKED / 2 NOT_RUN`；`0` 断链、`0` 孤立页、`0` 品牌页高相似度对、`0` 视口溢出、`0` 控制台报错）。
- **真实用户现场指标（CrUX / Field Data）**：`NOT_RUN`（尚未公网部署）。
