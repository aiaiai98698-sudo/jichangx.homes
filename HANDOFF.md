# HANDOFF｜选机场 XuanJichang 最终交付与授权状态说明

- **项目名称**：选机场（XuanJichang）｜`https://jichangx.homes`
- **第一商业主推**：光速云（`https://sahude.gsyvipaff.com/#/?code=keqgvT5Y`，优惠码 `AMM`）
- **开发状态与授权边界**：**仅限本地研发预览完成（`indexable: false`）**。严守授权红线：**未执行** `git commit`、`git push`、生产部署、DNS 修改、Google/Bing/IndexNow 提交、收费 API 调用或购买套餐操作。

## 1. 交付成果总览
- **构建产物目录**：`docs/.vitepress/dist/`（含 **82** 个静态 HTML 文件，Pagefind 收录 **80** 个正文页与 **47,553** 个中文词；34 篇一级/二级专题与光速云深评全部达到 **9,508–21,727 字符** 实战深度）。
- **原创品牌视觉**：`docs/public/brand/`（`logo.svg`、`logo-dark.svg`、`logo-mobile.svg`、`mark.svg`、`favicon.svg`、`og-default.svg`）；34 家品牌采用 `BrandMonogram.vue` 编辑排版字标。
- **结构化数据底座（`data/`）**：
  - 34 家机场品牌（15 家固定商业推荐 + 19 家其他收录，含 4 家历史档案禁用购买按钮）；
  - 231 条原始正式价格行，去重整理为 242 条结构化套餐；
  - 81 组 X-Rights 权益记录、28 款代理客户端、45 份通用 AI 工具、40 份 AI 短剧工具（18 项跨库去重）、48 项免费资源；
  - 24 张只读原始实测及补充截图（`docs/public/images/evidence/`）与 1 份历史文字记录。
- **交互工程**：X-Choice 四维矩阵、X-Rights 权益对照器、X-Tradeoff 取舍台、X-Value 长期消费计算台、X-Checklist 13 项买前核查清单、客户端兼容性矩阵、规则式故障诊断、AI 短剧 9 步流程与预算台、Pagefind 全文搜索。

## 2. 本地启动与预览命令

```bash
# 开发模式热更新预览
npm run dev

# 静态构建产物本地预览（先构建后预览）
npm run preview

# 一键全量校验（数据校验 + 静态构建 + SEO双模式审计 + Google Chrome 10视口测试）
npm run verify
```

## 3. 部署候选文件
- **Apache 首选**：`deployment/apache/.htaccess`（生产）、`deployment/apache/.htaccess.dev-preview`（开发预览保护）、`deployment/apache/vhost.conf.example`、`deployment/apache/README.md`。
- **Cloudflare Pages 备用**：`.node-version`（`22`）、`package.json` `"engines"`、`docs/public/_headers`、`docs/public/_redirects`、`deployment/cloudflare/README.md`。

## 4. 正式发布前人工复核待办
1. 复核 24 张标注 `review-required` 的测速与解锁截图（特别是可信云截图日期与光速云 5 张无内置日期截图）。
2. 在线核对 34 家品牌当前在售状态、优惠码适用范围（如 `AMM`、`leon`）与官方注册入口可访问性。
3. 获得正式上线授权后，使用 `INDEXABLE=true npm run build` 生成可公开索引产物并部署上线。
