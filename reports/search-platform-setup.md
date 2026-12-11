# 搜索引擎接入、所有权验证与上线发布操作清单（Search Platform Setup）

- **正式规范域名**：`https://jichangx.homes`
- **当前授权与环境状态**：本地开发预览阶段（默认 `indexable: false`；`awaiting-deployment` / `awaiting-approval`）
- **重要声明**：以下全部平台验证、Sitemap 提交与 IndexNow 动作**必须先取得正式公网部署与上线授权**，切勿将当前 `indexable: false` 开发预览站或虚构占位 token 提交至搜索引擎。

---

## 一、零占位符站点所有权验证机制（已在 `docs/.vitepress/config.ts` 内置）

站点头模板已内置以下环境变量钩子，仅在 **`INDEXABLE=true`** 且提供非占位真实 Token 时自动渲染到首页 `index.html` 的 `<head>` 中：

| 平台 | 环境变量名 | 输出 `<meta>` 标签名 | 当前本地状态 |
|---|---|---|---|
| **Google Search Console** | `GOOGLE_SITE_VERIFICATION` | `google-site-verification` | 未设置（待用户提供真实 Token 或选用 DNS TXT） |
| **Bing Webmaster Tools** | `BING_SITE_VERIFICATION` | `msvalidate.01` | 未设置（待用户提供或从已验证 GSC 导入） |
| **百度搜索资源平台** | `BAIDU_SITE_VERIFICATION` | `baidu-site-verification` | 未设置（待用户按当前账号权限选取 HTML/Meta） |
| **神马站长平台 / UC / 夸克** | `SHENMA_SITE_VERIFICATION` | `shenma-site-verification` | 待核实平台当前实际提供的校验字段后填入 |
| **IndexNow 密钥文件** | `INDEXNOW_KEY` | 构建输出 `https://jichangx.homes/<KEY>.txt` | 未设置（由 `scripts/postbuild.mjs` 自动输出公钥 txt） |

---

## 二、上线后实测与分平台操作步骤

### 1. 公网 HTTP 实测前置验证（Apache / Cloudflare Pages 部署完成后首步执行）

在向任何平台提交 URL 前，先确认线上真实响应符合预期：

```bash
curl -sI https://jichangx.homes/ | head -n 20
curl -s https://jichangx.homes/robots.txt
curl -sI https://jichangx.homes/sitemap.xml
curl -sI https://jichangx.homes/rss.xml
curl -sI https://jichangx.homes/nonexistent-launch-check-404/
```

核验重点：
- `http://jichangx.homes` 与 `https://www.jichangx.homes` 永久重定向（`301`/`308`）至 `https://jichangx.homes` 且保留路径；
- 正式首页响应头与 HTML 不得包含 `noindex` 或 `X-Robots-Tag: noindex`；
- `/robots.txt` 返回 `Allow: /` 与 `Sitemap: https://jichangx.homes/sitemap.xml`（且不拦截 `/search/`，以便爬虫读取其 `noindex, nofollow`）；
- `/sitemap.xml` 返回 `200` + `application/xml` + `80` 个规范目录 URL；
- 不存在路径返回真实 **HTTP `404`**。

---

### 2. Google Search Console（GSC）

- **官方入口**：https://search.google.com/search-console
- **操作路径**：
  1. 点击「添加资源」：
     - **方式 A（推荐 · 域资源 Domain Property）**：填入 `jichangx.homes`，按控制台提示在域名 DNS 解析中添加真实 `TXT` 记录完成全域协议与子域验证。
     - **方式 B（网址前缀 URL Prefix）**：填入 `https://jichangx.homes/`，选择「HTML 标记（Meta）」，在部署构建环境注入 `GOOGLE_SITE_VERIFICATION=<真实Token>` 后构建部署再点「验证」。
  2. 验证通过后，进入左侧「站点地图（Sitemaps）」→ 提交 `sitemap.xml`（完整地址 `https://jichangx.homes/sitemap.xml`）。
  3. 使用「网址检查（URL Inspection）」抽测 `/recommend/`、`/brands/guangsuyun/`、`/entitlements/`、`/ai/short-drama/` 查看实时抓取结果，并观察「网页（Pages）」报告区分“已发现 / 已抓取未索引 / 已索引”。
- **注意事项**：切勿将面向求职/直播的 Google Indexing API 用于普通测评或专题文章；IndexNow 协议不通知 Google。

---

### 3. Bing Webmaster Tools & IndexNow

- **官方入口**：https://www.bing.com/webmasters
- **操作路径**：
  1. 添加站点 `https://jichangx.homes`（如 GSC 已采用相同账户验证，可直接选用「从 Google Search Console 导入」；否则选择 HTML Meta `BING_SITE_VERIFICATION=<真实Token>` 或 DNS CNAME/TXT 验证）。
  2. 在「站点地图（Sitemaps）」提交 `https://jichangx.homes/sitemap.xml`。
  3. 若需启用 **IndexNow**：
     - 生产构建与部署阶段设置同一真实 `INDEXNOW_KEY`：
       ```bash
       INDEXABLE=true INDEXNOW_KEY="<你的真实随机密钥>" npm run build
       ```
       构建脚本 `scripts/postbuild.mjs` 将自动在站点根目录生成 `<KEY>.txt`。
     - 上线确认 `<KEY>.txt` 公网 HTTP 200 后，可执行真实增量推送（默认脚本仍锁定 `--dry-run`，仅在显式加 `--live` 时发送）：
       ```bash
       npm run indexnow:dry
       INDEXABLE=true INDEXNOW_KEY="<你的真实随机密钥>" node scripts/submit-indexnow.mjs --live
       ```

---

### 4. 百度搜索资源平台

- **官方入口**：https://ziyuan.baidu.com/
- **操作路径**：
  1. 进入「站点管理」→ 添加 `https://jichangx.homes`。
  2. 选择对应验证方式（文件验证、HTML 标签 `BAIDU_SITE_VERIFICATION` 或 CNAME 解析，具体以当前账号实见可用方式为准）。
  3. 仅在当前账号权限真实开放 Sitemap 或普通收录工具时，按平台当时界面规则提交 `https://jichangx.homes/sitemap.xml`（未确认权限前不预设具备特定快速收录配额）。

---

### 5. 神马站长平台 / UC / 夸克适配说明

- **当前官方入口与能力状态**：神马搜索与 UC/夸克生态的站长接入及能力随平台调整较频繁，上线后须登录当时实际可访问的官方站长后台核实当前验证流程、Meta 标签字段（仅当平台明确签发对应校验值时设置 `SHENMA_SITE_VERIFICATION`）及 Sitemap 提交配额，不凭旧文档猜测可用接口。
- **基础抓取兼容**：本站 `robots.txt` 在生产模式下采用 `User-agent: *` 放行抓取并由静态 HTML 输出完整正文与 Meta，对 `yisouspider` 及通用移动爬虫保持内容一致（不使用针对爬虫的差异化 cloaking 文本）。

---

## 三、阶段界限声明（必须遵守）

所有权验证完成 $\neq$ Sitemap 处理完成；Sitemap 提交成功 $\neq$ 页面已被收录；已被收录 $\neq$ 获得目标排名或 AI 引用。各环节须在上线后以实际后台真实抓爬与索引报告记录为依据。
