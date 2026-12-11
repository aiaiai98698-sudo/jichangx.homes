---
title: 免费资源分享中心（48 项合法开源与公共免费工具）｜选机场 XuanJichang
shortTitle: 免费资源中心
description: 完整收录 48 份合法免费与开源资源档案（网络检测、SEO 站长、建站开发、设计字体、办公工具、开源软件、开放学习与免费 AI），严禁盗版破解，不强行绑定机场购买。
schemaType: CollectionPage
wide: true
datePublished: "2026-12-11"
dateModified: "2026-12-11"
faqs:
  - q: 免费设计素材网站（如 Unsplash、Pexels、Pixabay）上的图片可以直接打包成图库转售吗？
    a: 不可以。免费商用授权允许您在博客、设计作品或视频项目中使用素材，但几乎全部禁止将原图或未经实质创作加工的单张素材直接打包再分发、转售或用于搭建竞争性图库网站。
  - q: Google Fonts 上下载的字体就一定都可以随意改名后商用分发吗？
    a: 不是。虽然 Google Fonts 大量字体采用 SIL OFL 或 Apache 等开放协议，但不同字体的许可证并不完全一致，且 SIL OFL 对保留字体名称（Reserved Font Name）、禁止单独出售字体文件等均有明确约束，使用前仍须逐字体核对 LICENSE 文本。
  - q: MIT、Apache-2.0 和 GPL 开源许可证对商业项目最大的区别是什么？
    a: MIT 与 Apache-2.0 属于宽松型开源许可，允许在保留版权声明与许可文本的前提下集成进闭源商业软件（Apache-2.0 还附带专利授权条款）；而 GPL 具有强传染性，若修改或衍生分发 GPL 代码，衍生作品通常也须以相同 GPL 协议开放源码。
  - q: 使用 Cloudflare Speed Test 或 FAST.com 测出高下载速度，是不是就证明某个机场全天候都很快？
    a: 不能这样推断。测速结果仅反映测试当下您的本地设备、Wi-Fi 环境、测试时段到该测速节点之间的链路状态，既不代表其他应用或远端节点的长期速率，也不是任何机场的综合排名。
  - q: 把设备 DNS 改成 Google Public DNS（8.8.8.8）就能隐藏真实 IP 或替代代理节点吗？
    a: 不能。DNS 只负责把域名解析为 IP 地址，更换公共递归 DNS 不会改变实际网络出口 IP，也不具备加密通道或绕过网络限制的能力。
  - q: Ollama 和 LM Studio 可以免费在本地运行大模型，是不是代表完全没有任何成本和授权限制？
    a: 不是。本地运行需要设备具备足够显存、内存、高速磁盘空间与电力成本；此外通过本地启动器下载的开源或开放权重模型各自附带独立许可证（部分模型限制商用规模或要求声明来源），软件自带的可选云端功能也不默认免费。
  - q: 在 PDF24 Tools 等在线免费办公网站处理身份证、合同或订阅账单文件安全吗？
    a: 在线文档工具可能需要将文件上传至远端服务器进行格式转换或压缩。涉及身份证件、商业合同、账号密钥或个人隐私的文件，强烈建议优先使用本地离线桌面工具（如 LibreOffice 或离线版 PDF 处理软件）。
  - q: 选机场的免费资源分享中心为什么不提供破解软件、共享会员账号或“免费公益机场订阅”？
    a: 破解软件与来历不明的免费节点常隐藏木马后门、流量劫持和凭据窃取风险，共享账号则面临连坐封号与隐私泄露。我们只收录来自官方或公认开源社区的合法免费与开源入口，且不强行将任何免费工具与购买机场绑定。
---

# 免费资源分享中心（48 份合法开源与免费公共服务档案）

> **Answer-First 核心结论：** 本中心整理 **48 份合规免费的软件、公共网络服务、开源开发框架与设计素材入口**（分为 **8 大分类**，每类 6 项；其中 Gemini、Perplexity、Ollama、LM Studio 等 4 项已与 [通用 AI 工具知识中心](/ai/) 建立跨库实体关联）。我们严格区分 **开源软件、免费公共服务、免费基础套餐、免费额度与开放教材/公版作品**，**严禁提供任何盗版软件、破解激活码、共享会员账号或来历不明的免费机场订阅，亦不强制将免费工具与机场购买绑定**。

<FreeResourceDirectory />

## 一、全库 48 项合法免费与开源资源静态检索总表

上方交互面板支持关键词过滤与分类检索；为方便站长、创作者与开发人员离线查验协议边界，以下按 **8 大官方分类** 完整输出全部 **48 份资源档案** 及其真实使用限制。

### 1. 免费网络资源与检测（6 项：FR-001 至 FR-006）

此分类均为网络诊断工具、公共基础设施查询或官方公开的免费基础 VPN 入口。务必区分“测速/路由查询工具”与“商业代理通道”——测速高分不等于解锁特定服务，ASN 归属也不等于住宅 IP 证明。

| 编号 | 资源名称 | 提供方 | 免费类型 | 适用平台 | 核心用途与跨库关联 | 核心限制与合规边界 | 官方入口 |
|---|---|---|---|---|---|---|---|
| <span id="cloudflare-speed-test"></span>FR-001 | Cloudflare Speed Test | Cloudflare | 免费公共服务 | 浏览器 | 检测当前连接的下载、上传、延迟等网络指标，适合记录不同时间的网络表现。 | 测量目标、设备、Wi-Fi环境及测试时段都会影响结果；不等于所有应用速度，也不是机场综合排名。 | <a href="https://speed.cloudflare.com/" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="fast-com"></span>FR-002 | FAST.com | Netflix | 免费公共服务 | 浏览器 | 提供面向互联网连接的测速界面，可用于了解下载及更多连接指标。 | 测速消耗流量；对Netflix测速基础设施的结果不等于Netflix账号可用性或视频解锁情况。 | <a href="https://fast.com/" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="google-public-dns"></span>FR-003 | Google Public DNS | Google | 免费公共服务 | 支持自定义DNS的设备及网络 | 提供公共递归DNS解析服务，用于了解域名解析及诊断DNS问题。 | DNS不等于VPN，不能保证隐藏IP、解决网络中断或解除服务限制；配置前记录原设置。 | <a href="https://developers.google.com/speed/public-dns" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="ripestat"></span>FR-004 | RIPEstat | RIPE NCC | 免费公共查询 | 浏览器 | 查询IP地址、ASN及互联网路由相关数据，适合网络实体研究。 | 注册地址、路由公告与真实服务器位置不是同一个概念；不应据此断言住宅IP或安全性。 | <a href="https://stat.ripe.net/" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="proton-vpn-free"></span>FR-005 | Proton VPN Free | Proton | 免费基础套餐 | 官方支持平台 | 官方提供的免费VPN产品，适合研究免费与付费VPN的服务差异。 | 免费节点、设备、功能及地区条件以官方当前页面为准；不承诺平台解锁、匿名性或实际速度。 | <a href="https://protonvpn.com/free-vpn" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="windscribe-free"></span>FR-006 | Windscribe Free | Windscribe | 免费基础套餐 | 官方支持平台 | 官方免费VPN计划，可作为免费额度、地区选择与账户条件研究对象。 | 流量额度及验证条件可能变化；不写未经核验的固定GB数，不保证流媒体或AI平台可用。 | <a href="https://windscribe.com/features/use-for-free" target="_blank" rel="noopener noreferrer">官方入口</a> |

### 2. 免费 SEO 与网站检测（6 项：FR-007 至 FR-012）

全部属于搜索引擎或标准组织官方提供的零成本检验工具。注意区分“技术语法校验通过”与“获得搜索排序或富媒体展示”——前者是必要条件，而非排名承诺。

| 编号 | 资源名称 | 提供方 | 免费类型 | 适用平台 | 核心用途与跨库关联 | 核心限制与合规边界 | 官方入口 |
|---|---|---|---|---|---|---|---|
| <span id="google-search-console"></span>FR-007 | Google Search Console | Google | 免费站长工具 | 浏览器；需要站点权限 | 查看Google搜索表现、索引及抓取相关信息，辅助网站维护。 | 需要验证站点所有权；数据有延迟，提交URL及Sitemap不等于收录承诺。 | <a href="https://search.google.com/search-console/about" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="bing-webmaster-tools"></span>FR-008 | Bing Webmaster Tools | Microsoft | 免费站长工具 | 浏览器；需要站点权限 | 用于Bing搜索表现、站点管理和索引相关工作。 | 官方入口为动态页面，本轮未读取完整功能说明；具体报告、配额及验证方式待核验。 | <a href="https://www.bing.com/webmasters/" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="pagespeed-insights"></span>FR-009 | PageSpeed Insights | Google | 免费检测工具 | 浏览器 | 分析页面性能，并在有数据时展示实验室与真实用户体验指标。 | 实验室分数不等同现场体验；缺少CrUX数据不代表网站故障。 | <a href="https://pagespeed.web.dev/" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="rich-results-test"></span>FR-010 | Rich Results Test | Google | 免费检测工具 | 浏览器 | 检查页面或代码是否符合Google支持的富媒体搜索结果类型相关要求。 | 检测通过不保证获得富媒体结果；并非所有Schema类型都属于Google富结果支持范围。 | <a href="https://search.google.com/test/rich-results" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="schema-validator"></span>FR-011 | Schema Markup Validator | Schema.org | 免费检测工具 | 浏览器 | 检查网页中的Schema.org结构化标记及相关问题。 | 语法正确不代表事实正确，也不代表获得搜索结果展示资格。 | <a href="https://validator.schema.org/" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="w3c-validator"></span>FR-012 | W3C Markup Validator | W3C | 免费检测工具 | 浏览器 | 检查网页标记，提供URL、上传文件或直接输入等方式。 | 标记验证不能替代无障碍、浏览器、SEO和安全测试；现代HTML可另查官方Nu检查器。 | <a href="https://validator.w3.org/" target="_blank" rel="noopener noreferrer">官方入口</a> |

### 3. 免费建站与开发资源（6 项：FR-013 至 FR-018）

现代静态内容站点与知识门户（含本站所使用的 VitePress 与 Pagefind 架构）可依托以下合法开源框架与静态托管免费额度搭建，但自定义域名注册及超额用量仍需按各自条款另算。

| 编号 | 资源名称 | 提供方 | 免费类型 | 适用平台 | 核心用途与跨库关联 | 核心限制与合规边界 | 官方入口 |
|---|---|---|---|---|---|---|---|
| <span id="github"></span>FR-013 | GitHub | GitHub | 免费基础功能 | 网页、Git客户端 | 代码仓库及版本协作平台，可管理博客源代码与内容更新。 | 免费账号不代表所有CI、存储及企业功能免费；公共仓库会公开内容。 | <a href="https://github.com/" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="github-pages"></span>FR-014 | GitHub Pages | GitHub | 免费托管条件适用 | 静态HTML/CSS/JS | 可从GitHub仓库发布静态网站，适合项目文档及符合政策的站点。 | 免费账户公开仓库条件及使用政策需要遵守；不能默认适合作为商业交易或商业SaaS托管。 | <a href="https://pages.github.com/" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="cloudflare-pages"></span>FR-015 | Cloudflare Pages | Cloudflare | 免费额度 | 静态站点及适用Functions | 提供静态站点部署能力，可接入Git仓库或使用支持的上传方式。 | 构建、文件、项目及Functions等资源限制随计划变化；域名注册并非随托管免费。 | <a href="https://pages.cloudflare.com/" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="astro"></span>FR-016 | Astro | Astro项目 | 开源软件 | Node.js开发环境 | 面向内容网站的Web框架，适用于Markdown博客、静态内容与按需交互。 | 开源框架不包含域名、服务器、外部API的全部成本；版本和Node要求需核对。 | <a href="https://astro.build/" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="vitepress"></span>FR-017 | VitePress | VitePress项目 | 开源软件 | Node.js开发环境 | 基于Vite与Vue的静态站点生成器，适合知识库、技术文档及自定义主题博客。 | 不是开箱即用的所有商业博客功能集合；需按实际配置实现SEO和路由。 | <a href="https://vitepress.dev/" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="pagefind"></span>FR-018 | Pagefind | Pagefind项目 | 开源软件 | 静态HTML及浏览器 | 在构建后索引静态HTML，提供无需常驻搜索服务器的站内全文检索。 | 中文分词、语言支持、索引大小及版本行为需确认；不等于Google/Bing索引。 | <a href="https://pagefind.app/" target="_blank" rel="noopener noreferrer">官方入口</a> |

### 4. 免费设计素材与字体（6 项：FR-019 至 FR-024）

设计素材与字体是个人博客与 AI 短剧后期（如字幕字体、封面配图）极易误触版权争议的领域。务必逐项核对免费授权范围与付费专区标识。

| 编号 | 资源名称 | 提供方 | 免费类型 | 适用平台 | 核心用途与跨库关联 | 核心限制与合规边界 | 官方入口 |
|---|---|---|---|---|---|---|---|
| <span id="unsplash"></span>FR-019 | Unsplash | Unsplash | 免费授权素材与付费内容并存 | 网页 | 提供摄影素材，适合编辑插图、博客封面及背景研究。 | 区分免费授权和Unsplash+；不得把原图无实质修改转售或复制图库；人物肖像和商标权需另核。 | <a href="https://unsplash.com/" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="pexels"></span>FR-020 | Pexels | Pexels | 免费授权素材 | 网页 | 提供图片及视频素材，适合博客配图、视频及视觉设计。 | 免费许可不自动覆盖商标、肖像或暗示代言；不得不加修改转售素材。 | <a href="https://www.pexels.com/" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="pixabay"></span>FR-021 | Pixabay | Pixabay | 免费授权素材 | 网页 | 涵盖图像、视频、音乐、音效等内容，适合多媒体资源研究。 | 不同作品可能涉及第三方权利；不得将单独素材当作可自由转售资源包，音乐还需考虑平台权利声明。 | <a href="https://pixabay.com/" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="google-fonts"></span>FR-022 | Google Fonts | Google Fonts | 开放字体资源 | 网页、字体文件 | 用于选择网站字体、排版及字体自托管研究。 | 本轮许可证页面未返回可读正文；逐字体核对许可，改名、再分发及商标条件不能概括。 | <a href="https://fonts.google.com/" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="lucide"></span>FR-023 | Lucide | Lucide项目 | 开源图标 | SVG及前端组件 | 提供一致的线性图标体系，可用于导航、工具及数据界面。 | 遵循图标及软件许可证、保留要求的声明；不把第三方品牌图标冒充认证。 | <a href="https://lucide.dev/" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="undraw"></span>FR-024 | unDraw | unDraw | 免费授权插画 | SVG及网页 | 提供可用于项目的插画，适合知识专题、空状态及使用指南。 | 许可禁止复制其服务、素材包再分发及特定机器学习用途；具体以官方条款为准。 | <a href="https://undraw.co/" target="_blank" rel="noopener noreferrer">官方入口</a> |

### 5. 免费在线与办公工具（6 项：FR-025 至 FR-030）

浏览器端工具大幅降低了零碎作图与文档处理门槛，但在处理含敏感信息的文档时，务必区分“纯浏览器本地处理”与“上传服务器转换”。

| 编号 | 资源名称 | 提供方 | 免费类型 | 适用平台 | 核心用途与跨库关联 | 核心限制与合规边界 | 官方入口 |
|---|---|---|---|---|---|---|---|
| <span id="pdf24"></span>FR-025 | PDF24 Tools | PDF24 | 免费在线工具 | 浏览器；另有Windows桌面工具 | 提供PDF合并、拆分、转换、压缩等工具，适合普通文档处理。 | 在线处理可能上传文件；含身份证、合同、账号或订阅信息的文件优先使用可信离线方案。 | <a href="https://tools.pdf24.org/" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="squoosh"></span>FR-026 | Squoosh | Squoosh项目 | 免费在线图像工具 | 浏览器 | 用于图像压缩、编码格式及质量对照，适合博客图片性能优化。 | 有损压缩可能损失细节；不能把压缩后的图像当作未修改原始证据。 | <a href="https://squoosh.app/" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="photopea"></span>FR-027 | Photopea | Photopea | 免费基础功能 | 浏览器 | 提供浏览器图像编辑能力，适合简单封面、图层和设计文件处理。 | 免费功能和付费权益需核对；第三方PSD模板及素材有独立授权。 | <a href="https://www.photopea.com/" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="drawio"></span>FR-028 | diagrams.net / draw.io | draw.io项目 | 免费基础工具 | 浏览器及官方桌面版本 | 用于流程图、架构图及技术关系图制作。 | 集成产品可能有独立费用；示意架构不等于真实测试线路。 | <a href="https://app.diagrams.net/" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="excalidraw"></span>FR-029 | Excalidraw | Excalidraw项目 | 开源组件及在线基础功能 | 浏览器 | 适合手绘风白板、概念图、文章解释图及早期界面草图。 | 本轮应用入口未返回完整正文；同步、团队及商业服务条件需另核；分享前检查内容。 | <a href="https://excalidraw.com/" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="libreoffice"></span>FR-030 | LibreOffice | The Document Foundation | 开源办公软件 | Windows/macOS/Linux等官方支持系统 | 提供文档、电子表格及演示文稿等办公编辑能力。 | 复杂Office格式、宏与字体不一定完全兼容；模板与插件需单独核对。 | <a href="https://www.libreoffice.org/" target="_blank" rel="noopener noreferrer">官方入口</a> |

### 6. 免费开源桌面软件（6 项：FR-031 至 FR-036）

以下 6 款均为经长期社区检验的桌面级开源软件，完全可以替代市面上充斥木马风险的“破解版压缩/剪辑/录屏包”。下载时请务必认准官方域名，避开第三方下载站捆绑安装器。

| 编号 | 资源名称 | 提供方 | 免费类型 | 适用平台 | 核心用途与跨库关联 | 核心限制与合规边界 | 官方入口 |
|---|---|---|---|---|---|---|---|
| <span id="7zip"></span>FR-031 | 7-Zip | 7-Zip项目 | 免费开源软件 | Windows及官方提供的其他构建 | 用于压缩与解压缩多种归档格式。 | 不同格式及平台支持有差异；密码保护压缩包不等于文件安全，来源不明文件不要运行。 | <a href="https://www.7-zip.org/" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="vlc"></span>FR-032 | VLC media player | VideoLAN | 免费开源软件 | 桌面及官方支持移动平台 | 本地及支持来源的媒体播放工具，适合媒体格式及字幕知识。 | 不是免费影视版权来源；播放能力不意味着合法获取任意付费内容。 | <a href="https://www.videolan.org/vlc/" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="obs"></span>FR-033 | OBS Studio | OBS Project | 免费开源软件 | Windows/macOS/Linux | 用于录屏、视频采集和直播制作，适合制作真实教程。 | 直播平台服务、插件和素材可能收费；录制应有权限并避免泄露订阅、密码和个人信息。 | <a href="https://obsproject.com/" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="gimp"></span>FR-034 | GIMP | GIMP项目 | 免费开源软件 | Windows/macOS/Linux等 | 本地图像编辑工具，可用于裁剪、图层、图像调整及网页配图。 | 与其他编辑器的专有格式及插件兼容性需验证；不能将修图结果冒充原始测试截图。 | <a href="https://www.gimp.org/" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="inkscape"></span>FR-035 | Inkscape | Inkscape项目 | 免费开源软件 | Windows/macOS/Linux等 | 以矢量图形编辑为核心，适合原创Logo、图标及网络概念插图。 | 字体与导入素材各有授权；品牌标识不能伪造官方认证。 | <a href="https://inkscape.org/" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="audacity"></span>FR-036 | Audacity | Audacity项目 | 免费开源软件 | Windows/macOS/Linux等 | 本地音频录制与编辑工具，适合教程旁白及音频基础知识。 | 音乐、配音、插件及可选云服务有独立条款；不得录制或传播无权使用的音频。 | <a href="https://www.audacityteam.org/" target="_blank" rel="noopener noreferrer">官方入口</a> |

### 7. 免费学习、文档与电子书（6 项：FR-037 至 FR-042）

覆盖 Web 技术标准、计算机编程实践、大学开放课程与合法公版电子书。使用公版电子书进行二次创作（如制作有声书或漫剧）时，仍需核查所在国家或地区的版权保护期差异。

| 编号 | 资源名称 | 提供方 | 免费类型 | 适用平台 | 核心用途与跨库关联 | 核心限制与合规边界 | 官方入口 |
|---|---|---|---|---|---|---|---|
| <span id="mdn"></span>FR-037 | MDN Web Docs | MDN / Mozilla | 免费公共技术文档 | 网页 | Web标准、HTML、CSS、JavaScript及浏览器API学习资料。 | 浏览器支持与标准演进需查阅当前兼容表；引用和代码复用遵守页面许可。 | <a href="https://developer.mozilla.org/" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="freecodecamp"></span>FR-038 | freeCodeCamp | freeCodeCamp | 免费学习资源 | 网页 | 提供编程课程和练习，适合从基础向实际项目学习。 | 课程、证书规则及语言覆盖会更新；学习证书不等同学位或工作保证。 | <a href="https://www.freecodecamp.org/" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="mit-ocw"></span>FR-039 | MIT OpenCourseWare | Massachusetts Institute of Technology | 开放课程材料 | 网页及课程提供的下载方式 | 公开MIT课程材料，可用于自主学习及研究。 | 并非正式入学、学位或导师服务；课程资源内第三方内容许可可能不同。 | <a href="https://ocw.mit.edu/" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="khan-academy"></span>FR-040 | Khan Academy | Khan Academy | 免费学习资源 | 网页及官方应用 | 提供基础学科的讲解和练习资源，适合巩固知识。 | 额外产品可能有不同收费规则；语言、地区和课程覆盖需核验。 | <a href="https://www.khanacademy.org/" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="openstax"></span>FR-041 | OpenStax | OpenStax / Rice University | 开放教材 | 网页及对应教材格式 | 提供开放教材资源，适合系统学习及课堂参考。 | 本轮入口需JavaScript；各教材许可证、印刷版费用及补充服务需逐项核对。 | <a href="https://openstax.org/" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="project-gutenberg"></span>FR-042 | Project Gutenberg | Project Gutenberg | 公共领域及授权电子书 | 网页、电子阅读器 | 提供大量合法可访问的电子书，以公版作品为重要组成。 | 美国公版状态不自动适用于所有国家；每本书的版权声明及商标使用条件须核对。 | <a href="https://www.gutenberg.org/" target="_blank" rel="noopener noreferrer">官方入口</a> |

### 8. 免费 AI 资源（6 项：FR-043 至 FR-048）

聚焦官方零价基础入口与本地运行工具，其中 4 项已直连 [通用 AI 工具知识中心](/ai/) 实体档案。再次提醒：免费计划存在次数/模型限制，且部分海外入口的账号资格独立于网络工具。

| 编号 | 资源名称 | 提供方 | 免费类型 | 适用平台 | 核心用途与跨库关联 | 核心限制与合规边界 | 官方入口 |
|---|---|---|---|---|---|---|---|
| <span id="chatgpt-free"></span>FR-043 | ChatGPT Free | OpenAI | 免费基础计划 | 官方支持的网页及应用 | 可用于对话、写作、学习及资料处理，具体功能受免费计划限制。 | 免费计划不是无限模型额度、免费API或所有功能；地区与账号资格按官方政策。 | <a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="claude-free"></span>FR-044 | Claude Free | Anthropic | 免费基础计划 | 官方支持的网页及应用 | 用于对话、文本分析和写作等，官方提供零价基础计划。 | 有使用限制；API、付费功能与地区支持分别核验，不公布未经确认的模型额度。 | <a href="https://claude.ai/" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="gemini-free"></span>FR-045 | Gemini | Google | 免费基础入口候选 | 官方支持的网页及应用 | Google的AI助手，可用于问答、学习和创作等任务；关联 [通用 AI 实体](/ai/#ai-gemini)。 | 本轮入口仅返回登录界面；免费模型、功能、地区及账号要求须核实。 | <a href="https://gemini.google.com/" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="perplexity-free"></span>FR-046 | Perplexity | Perplexity | 免费基础入口候选 | 官方支持的网页及应用 | 面向信息检索及问答的AI工具，适合研究来源引用；关联 [通用 AI 实体](/ai/#ai-perplexity)。 | 本轮入口未返回可读完整正文；免费检索额度及高级功能条件待核实；引用仍可能错误。 | <a href="https://www.perplexity.ai/" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="ollama"></span>FR-047 | Ollama | Ollama项目 | 本地工具与可选云服务 | 官方支持的计算机系统 | 用于本地运行支持的AI模型，并提供相关云端产品；关联 [通用 AI 实体](/ai/#ai-ollama)。 | 本地运行需硬件、磁盘和电力；模型有独立许可证，云端功能不默认免费。 | <a href="https://ollama.com/" target="_blank" rel="noopener noreferrer">官方入口</a> |
| <span id="lm-studio"></span>FR-048 | LM Studio | LM Studio | 本地工具免费条件待核验 | 官方支持的计算机系统 | 提供本地模型相关的桌面使用体验，适合研究图形化本地AI工作流；关联 [通用 AI 实体](/ai/#ai-lm-studio)。 | 现有产品包含其他工作及代码功能；免费条件、商用许可、云端功能与硬件要求需重新核验。 | <a href="https://lmstudio.ai/" target="_blank" rel="noopener noreferrer">官方入口</a> |

---

## 二、深入理解“开源许可证”与“免费商用素材”的真实再分发边界

“免费下载”在互联网上至少对应 **五种法律与工程属性完全不同的概念**。如果不区分边界，极易在建站、自媒体配图或软件交付时触发侵权索赔或开源合规纠纷。

### 1. 软件与前端开发常见开源协议（MIT / Apache-2.0 / GPL / ISC）对照

| 许可证类型 | 代表性应用或常见生态 | 核心权利（允许做什么） | 核心义务与传染性边界（必须遵守什么） |
|---|---|---|---|
| **MIT / ISC** | 极简宽松许可（如大量前端工具与图标包 `Lucide` 部分组件） | 允许免费用于个人与商业项目、修改源码并集成至闭源商业产品中出售 | 必须在衍生软件或分发文档中**保留原始版权声明与许可文本**；作者不承担任何担保责任 |
| **Apache-2.0** | 企业级开源项目（常见于现代 Web 与 AI 基础设施） | 允许商用、修改、闭源分发，并**附带明确的贡献者专利授权条款** | 必须保留版权与专利声明；若修改了源文件，须在改动文件中**显式标注修改说明** |
| **GPL (v2 / v3)** | 强传染性 Copyleft 协议（如部分桌面开源软件） | 同样允许免费使用、学习、修改源码甚至商业分发 | **强传染性边界**：如果您修改或深度链接了 GPL 代码并对外分发软件，**整个衍生作品通常也必须以相同的 GPL 协议开放源代码** |
| **SIL OFL（开放字体许可）** | 常见于开放字体库（需以 `Google Fonts` 单款字体实际附带文本为准） | 允许免费嵌入网页、印制海报、压制商用短剧字幕与随产品打包分发 | **不得单独把字体文件本身当作商品出售**；若改动字形并保留原字体声明的保留字体名称（RFN），衍生字体不得继续使用原名 |

### 2. 免费视觉素材（Unsplash / Pexels / Pixabay / unDraw）的“再分发红线”

<div class="xj-box-risk">

**免费商用素材三大常见误区（高发合规雷区）：**
1. **误区：免费授权 = 可以当“图库包”打包转售**。无论 Unsplash、Pexels 还是 Pixabay，均明文禁止未经实质创作加工直接把单张照片/音频打包成“素材合集”出售、倒卖或建立镜像竞品图库。
2. **误区：站内所有图片全都是免费的**。例如 `Unsplash` 同一搜索结果页内同时混排免费图与付费订阅专属 `Unsplash+` 内容，点击下载前务必核实是否带有付费标识。
3. **误区：下载下来就能直接用作商业广告代言或 AI 训练集**。免费图库通常只豁免摄影师著作权，**不自动覆盖照片中路人的肖像权、背景建筑或产品上的注册商标权**；此外 `unDraw` 等插画许可明确禁止复制其网站服务或将其用于特定机器学习模型训练，使用前务必阅读当期官方 License 页。

</div>

---

## 三、本地 AI 推理（Ollama / LM Studio）的硬件与许可现实考量

许多读者希望借助 `FR-047 Ollama` 与 `FR-048 LM Studio` 摆脱海外账号与云端按月订阅依赖，在本地电脑实现“零网费、数据不出机”的 AI 推理。但在投入部署前，必须对硬件门槛与两层授权有清醒认知：

| 考量维度 | 现实制约与工程经验参考 | 常见踩坑行为 |
|---|---|---|
| **显存与统一内存瓶颈** | 本地运行大语言模型的核心瓶颈不是 CPU 主频，而是 **GPU 显存（VRAM）容量与内存带宽**（或 Apple Silicon 设备的统一内存容量）。若显存不足导致模型溢出到普通系统内存（CPU 卸载），生成速度会骤降至每秒数个字符甚至无法实用。 | 以为“有 32GB 普通内存、没有独立大显存显卡”就能流畅运行超大参数模型 |
| **磁盘读写与空间占用** | 一个常见量化版本的中等尺寸模型文件往往占用数 GB 至数十 GB 空间；如果同时下载多个版本做测试，很快会填满系统盘空间，建议预留高速 NVMe SSD 分区。 | 在仅剩 20GB 空间的 C 盘反复拉取多版本权重导致系统卡死 |
| **启动器软件 vs. 模型权重两套许可** | 安装 **Ollama 或 LM Studio 本体** 与 **从内部拉取的具体模型（如 Llama、Qwen、DeepSeek、Gemma 系列）** 遵循完全独立的条款。此外，**LM Studio 的免费商业使用条件与团队版限制** 随官方政策更新变化，企业环境部署前必须重核当期 EULA。 | 认为“既然本地开源加载器免费，里面能一键下载的所有模型就都能无条件商用” |
| **本地功能 vs. 可选云端功能** | Ollama 与 LM Studio 均已陆续推出或包含关联云端产品/远程协作特性，本地离线引擎免费不代表其衍生云端服务也默认免费。 | 未核查开关状态就把敏感内网代码发往可选云端接口 |

---

## 四、选机场的内容底线：绝不提供盗版破解，且绝不强行绑定机场

在整理这 48 项资源时，选机场坚持两项不可动摇的编辑底线：

<div class="xj-box-decision">

**选机场两项公开承诺：**
1. **绝不收录盗版激活工具、破解补丁、共享付费会员账号及来历不明的“免费公益节点”**：共享号和破解包是木马窃密与流量劫持的重灾区，免费资源中心只收录经官方验证的合法开源与公共入口。
2. **绝不把“购买机场”写成使用免费工具的前置条件**：48 项资源中的绝大部分（如 GitHub、VitePress、Pagefind、7-Zip、VLC、OBS Studio、GIMP、Audacity、LibreOffice、Ollama、LM Studio 等）完全可在本地或常规网络环境直接学习部署；即使个别海外免费服务（如 Proton VPN Free 或 ChatGPT Free），其可用性也取决于提供方的官方地区与账户规则。

</div>

如果您使用 `FR-001 Cloudflare Speed Test`、`FR-002 FAST.com` 或 `FR-004 RIPEstat` 是为了学习排查自身网络链路，可配合阅读站内的 [线路与协议知识库](/network/) 与 [网络排障向导](/diagnostics/)，掌握如何客观读懂测试指标而不会被片面截图误导。

---

## 五、常见核心问答（AEO）

### Q1. 免费设计素材网站（如 Unsplash、Pexels、Pixabay）上的图片可以直接打包成图库转售吗？
不可以。免费商用授权允许您在博客、设计作品或视频项目中使用素材，但几乎全部禁止将原图或未经实质创作加工的单张素材直接打包再分发、转售或用于搭建竞争性图库网站。

### Q2. Google Fonts 上下载的字体就一定都可以随意改名后商用分发吗？
不是。虽然 Google Fonts 大量字体采用 SIL OFL 或 Apache 等开放协议，但不同字体的许可证并不完全一致，且 SIL OFL 对保留字体名称（Reserved Font Name）、禁止单独出售字体文件等均有明确约束，使用前仍须逐字体核对 LICENSE 文本。

### Q3. MIT、Apache-2.0 和 GPL 开源许可证对商业项目最大的区别是什么？
MIT 与 Apache-2.0 属于宽松型开源许可，允许在保留版权声明与许可文本的前提下集成进闭源商业软件（Apache-2.0 还附带专利授权条款）；而 GPL 具有强传染性，若修改或衍生分发 GPL 代码，衍生作品通常也须以相同 GPL 协议开放源码。

### Q4. 使用 Cloudflare Speed Test 或 FAST.com 测出高下载速度，是不是就证明某个机场全天候都很快？
不能这样推断。测速结果仅反映测试当下您的本地设备、Wi-Fi 环境、测试时段到该测速节点之间的链路状态，既不代表其他应用或远端节点的长期速率，也不是任何机场的综合排名。

### Q5. 把设备 DNS 改成 Google Public DNS（8.8.8.8）就能隐藏真实 IP 或替代代理节点吗？
不能。DNS 只负责把域名解析为 IP 地址，更换公共递归 DNS 不会改变实际网络出口 IP，也不具备加密通道或绕过网络限制的能力。

### Q6. Ollama 和 LM Studio 可以免费在本地运行大模型，是不是代表完全没有任何成本和授权限制？
不是。本地运行需要设备具备足够显存、内存、高速磁盘空间与电力成本；此外通过本地启动器下载的开源或开放权重模型各自附带独立许可证（部分模型限制商用规模或要求声明来源），软件自带的可选云端功能也不默认免费。

### Q7. 在 PDF24 Tools 等在线免费办公网站处理身份证、合同或订阅账单文件安全吗？
在线文档工具可能需要将文件上传至远端服务器进行格式转换或压缩。涉及身份证件、商业合同、账号密钥或个人隐私的文件，强烈建议优先使用本地离线桌面工具（如 LibreOffice 或离线版 PDF 处理软件）。

### Q8. 选机场的免费资源分享中心为什么不提供破解软件、共享会员账号或“免费公益机场订阅”？
破解软件与来历不明的免费节点常隐藏木马后门、流量劫持和凭据窃取风险，共享账号则面临连坐封号与隐私泄露。我们只收录来自官方或公认开源社区的合法免费与开源入口，且不强行将任何免费工具与购买机场绑定。
