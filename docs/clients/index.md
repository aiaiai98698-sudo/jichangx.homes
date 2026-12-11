---
title: 代理客户端大全与官方入口（28 款全平台软件档案）｜选机场 XuanJichang
shortTitle: 代理客户端大全
description: 完整收录 28 款代理客户端静态档案，覆盖 Windows、macOS、Android、iOS/iPadOS、Linux 与 OpenWrt 六大平台，附官方仓库入口、核心引擎、免费/付费授权区分、平台选型与避坑指南。
schemaType: CollectionPage
wide: true
datePublished: "2026-12-11"
dateModified: "2026-12-11"
faqs:
  - q: 代理客户端软件、网络内核与机场订阅有什么区别？
    a: 代理客户端是运行在用户设备上的图形或配置管理软件（如 Clash Verge Rev、Shadowrocket），内部调用网络内核（Mihomo、Xray、sing-box）解析机场提供的节点订阅；购买机场订阅通常不包含商业客户端的软件授权费用。
  - q: 为什么不同机场推荐的客户端不一样？
    a: 主要取决于机场提供的协议与订阅格式（如 Clash YAML、sing-box JSON 或 Base64），以及部分品牌优先引导用户使用自研专属客户端以降低新手配置成本。
  - q: 购买 iOS 小火箭或 Surge 后还需要另买机场套餐吗？
    a: 需要。App Store 上的 Shadowrocket、Stash、Quantumult X、Surge 5 等均为纯网络代理工具软件，购买应用本身不附带任何节点或流量；如无自建服务器，仍须单独购买合规可用的机场订阅服务。
  - q: 购买 Surge 5 iOS 版授权后是否自动包含 Surge Mac 授权？
    a: 不能默认包含。Surge Mac 并非通过 Mac App Store 分发，其桌面版与 iOS 版的定价体系与授权许可独立管理，跨平台购买前必须以开发者官网说明为准。
  - q: 为什么不建议再把 NekoBox for Android 列为新建设备首选？
    a: 依据公开仓库记录，NekoBox for Android 原项目已于 2026-11-21 进入归档状态，且资料亦记录过同名 Google Play 应用被第三方控制的警示。新装 Android 设备建议优先选择仍在活跃维护的 v2rayNG、FlClash 或 CMFA。
  - q: FlClash 与 Mihomo Party 为什么网上常看到不同的仓库名称？
    a: 这两款客户端均经历过仓库迁移或项目更名：FlClash 原仓库 chen08209/FlClash 已跳转至 concord-net/FlClash，而 Mihomo Party 已更名为 Clash Party（mihomo-party-org/clash-party）。下载前请核对迁移后的官方发布页与签名。
  - q: Windows 与 macOS 桌面端从旧版 Clash for Windows 迁移应该选哪款？
    a: 推荐优先迁移至采用 Mihomo 内核的 Clash Verge Rev、FlClash 或 Clash Party；若您的机场主要提供 VLESS/Xray 通用节点而非 Clash YAML，也可以选用支持 Xray 与 sing-box 双核的 v2rayN。
  - q: OpenWrt 软路由选 OpenClash、PassWall2、Nikki 还是 HomeProxy？
    a: 须先核对路由器固件分支、内核版本与 CPU 架构：OpenClash 与 Nikki 基于 Mihomo 规则体系，但 Nikki 要求 OpenWrt 不低于 24.10 且启用 firewall4；PassWall2 侧重 Xray 与 sing-box 多核；HomeProxy 则明确面向 ImmortalWrt 的 ARM64/AMD64 环境。
  - q: Karing 和 Clash Mi 同属于 KaringX 仓库，它们是同一款软件吗？
    a: 不是。虽然两者均覆盖全平台且由同一维护方发布，但底层核心与配置定位不同：Karing 属于 sing-box 系多协议路由客户端，而 Clash Mi 则围绕 Mihomo 内核与 Clash YAML 配置构建。
  - q: 如何判断下载到的代理客户端安装包是否安全可靠？
    a: 仅从 GitHub 官方 Releases 页、项目官方客户端目录或对应地区正规 App Store 产品 ID 页面获取安装包，核对发布者身份与 SHA256 校验值；切勿通过搜索引擎广告位下载“中文汉化加速版”或来源不明的第三方镜像。
---

# 代理客户端大全与官方入口（28 款全平台档案）

> **Answer-First 核心结论：** 本栏目完整导入 **28 份独立代理客户端档案**（跨平台软件不重复计数），覆盖 Windows、macOS、Android、iOS/iPadOS、Linux 与 OpenWrt 六大运行环境。选型核心原则：**先确认您购买的机场套餐是否开放第三方订阅，再匹配对应平台支持的内核与协议版本**；同时严格区分「软件授权费用」与「机场流量订阅费用」——开源桌面与安卓工具大多免费，而苹果生态多款主流工具需在 App Store 独立付费。本站仅汇总官方仓库与商店产品页入口，不提供任何未经核实的第三方镜像或破解安装包。

<CompatibilityExplorer />

## 28 款代理客户端完整静态档案总表

为便于搜索引擎检索与跨设备一次性核查，下表完整输出 `data/clients.json` 收录的全部 **28 款代理客户端** 静态档案，涵盖官方发布入口、支持系统、核心引擎、配置格式线索、软件授权模式及实务避坑提醒：

| 序号 | 客户端名称与别名 | 支持平台 | 核心引擎线索 | 配置格式线索 | 授权免费/付费区分 | 官方仓库 / 商店入口 | 核心特点与档案避坑提醒 |
|---:|---|---|---|---|---|---|---|
| <span id="client-clash-verge-rev"></span>01 | **Clash Verge Rev** | Windows / macOS / Linux | Mihomo | Clash YAML | 开源免费（以官方仓库许可为准） | <a href="https://github.com/clash-verge-rev/clash-verge-rev" target="_blank" rel="noopener noreferrer">GitHub 官方仓库</a> | 桌面端主力 Mihomo 图形界面，支持规则分流与 TUN 模式；详阅 <a href="/clients/clash-verge-rev/">Clash Verge Rev 专题教程</a> |
| <span id="client-v2rayn"></span>02 | **v2rayN** | Windows / macOS / Linux | sing-box / Xray | 依选用核心而定 | 开源免费（以官方仓库许可为准） | <a href="https://github.com/2dust/v2rayN" target="_blank" rel="noopener noreferrer">GitHub 官方仓库</a> | 经典多核心桌面管理端，现已覆盖三大桌面平台；换核后节点参数兼容性须逐项核对 |
| <span id="client-flclash"></span>03 | **FlClash** | Windows / Android / macOS / Linux | Mihomo | Clash YAML | 开源免费（以官方仓库许可为准） | <a href="https://github.com/concord-net/FlClash" target="_blank" rel="noopener noreferrer">GitHub 官方仓库</a> | 基于 ClashMeta/Mihomo 的多端统一界面；原仓库 `chen08209/FlClash` 已跳转至 `concord-net/FlClash` |
| <span id="client-clash-nyanpasu"></span>04 | **Clash Nyanpasu** | Windows / macOS / Linux | 多核心（依版本） | Clash 规则配置 | 开源免费（以官方仓库许可为准） | <a href="https://github.com/LibNyanpasu/clash-nyanpasu" target="_blank" rel="noopener noreferrer">GitHub 官方仓库</a> | 侧重桌面配置增强与多内核切换；从其他 Clash 客户端迁移时不可盲目复用全部覆写脚本 |
| <span id="client-hiddify"></span>05 | **Hiddify / Hiddify App** | Windows / Android / iOS / iPadOS / macOS / Linux | sing-box / Xray | 多协议通用导入 | 开源免费（以官方发布页为准） | <a href="https://github.com/hiddify/hiddify-app" target="_blank" rel="noopener noreferrer">GitHub 官方仓库</a> | 全平台多协议导入工具；客户端内的自动选节点仅作参考，不代表全天最快稳定 |
| <span id="client-karing"></span>06 | **Karing** | Windows / Android / iOS / iPadOS / macOS / Linux | sing-box | Clash YAML / sing-box | 开源免费（以官方发布页为准） | <a href="https://github.com/KaringX/karing" target="_blank" rel="noopener noreferrer">GitHub 官方仓库</a> | sing-box 系跨平台工具，支持多订阅与路由规则；支持 Clash 规则不等同于 100% YAML 语法全兼容 |
| <span id="client-clash-mi"></span>07 | **Clash Mi** | Windows / Android / iOS / iPadOS / macOS / Linux | Mihomo | Clash YAML | 开源免费（以官方发布页为准） | <a href="https://github.com/KaringX/clashmi" target="_blank" rel="noopener noreferrer">GitHub 官方仓库</a> | 覆盖桌面与移动五大平台的 Mihomo 原生 YAML 工具；与 Karing 为不同实体，勿混用配置 |
| <span id="client-clash-party"></span>08 | **Clash Party（原 Mihomo Party）** | Windows / macOS / Linux（按发行版核对） | Clash 系内核 | Clash YAML | 开源免费（以官方发布页为准） | <a href="https://github.com/mihomo-party-org/clash-party" target="_blank" rel="noopener noreferrer">GitHub 官方仓库</a> | 原名 Mihomo Party，现已更名 Clash Party 并持续发布；升级前请先备份本地覆写配置 |
| <span id="client-v2rayng"></span>09 | **v2rayNG** | Android | Xray（含 v2fly） | 节点 URI / Base64 | 开源免费（以官方仓库许可为准） | <a href="https://github.com/2dust/v2rayNG" target="_blank" rel="noopener noreferrer">GitHub 官方仓库</a> | 安卓端 Xray 主力工具；请勿与桌面端 v2rayN 混为一谈，下载前认准 `2dust` 官方发布页 |
| <span id="client-clash-meta-for-android"></span>10 | **Clash Meta for Android（CMFA）** | Android | Mihomo | Clash YAML | 开源免费（以官方仓库许可为准） | <a href="https://github.com/MetaCubeX/ClashMetaForAndroid" target="_blank" rel="noopener noreferrer">GitHub 官方仓库</a> | 安卓规则隧道应用，官方包名 `com.github.metacubex.clash.meta`；须与停更的旧版 Clash for Android 区分 |
| <span id="client-nekobox-android"></span>11 | **NekoBox for Android** | Android | 历史归档（见说明） | 历史多协议 | 开源免费（历史归档状态） | <a href="https://github.com/MatsuriDayo/NekoBoxForAndroid" target="_blank" rel="noopener noreferrer">GitHub 归档仓库</a> | **风险警示：** 原项目已于 `2026-11-21` 归档，且历史资料曾警告同名 Google Play 版被第三方控制，不宜作为新装首选 |
| <span id="client-sing-box-android"></span>12 | **SFA（sing-box for Android）** | Android | sing-box | sing-box 原生配置 | 开源免费（以官方目录为准） | <a href="https://sing-box.sagernet.org/clients/" target="_blank" rel="noopener noreferrer">sing-box 官方客户端目录</a> | 官方图形客户端；注意原生 JSON 配置与其他机场常见订阅链接并非同一格式 |
| <span id="client-shadowrocket"></span>13 | **Shadowrocket（小火箭）** | iOS / iPadOS（其他以商店为准） | 专有解析内核 | 多协议订阅 | App Store 商业付费（以商店定价为准） | <a href="https://apps.apple.com/us/app/shadowrocket/id932747118" target="_blank" rel="noopener noreferrer">App Store 产品页</a> | 苹果生态装机量极高的轻量规则代理工具；软件购买费用独立于机场订阅，应用内不含任何节点 |
| <span id="client-stash"></span>14 | **Stash** | iOS / iPadOS（Apple TV 以商店为准） | Clash 系内核 | Clash YAML | App Store 商业付费（以商店定价为准） | <a href="https://apps.apple.com/us/app/stash-rule-based-proxy/id1596063349" target="_blank" rel="noopener noreferrer">App Store 产品页</a> | 主打 Clash 风格策略组、YAML 与覆写；不同版本对 Mihomo 新字段支持存在差异，须看更新日志 |
| <span id="client-quantumult-x"></span>15 | **Quantumult X（圈X）** | iOS / iPadOS（其他以商店为准） | 专有规则内核 | 专用配置 / 节点订阅 | App Store 商业付费（以商店定价为准） | <a href="https://apps.apple.com/us/app/quantumult-x/id1443988620" target="_blank" rel="noopener noreferrer">App Store 产品页</a> | 擅长高级分流、HTTP 请求重写、脚本与 DNS；不宜直接套用完整 Clash YAML，且第三方脚本需审慎审核 |
| <span id="client-surge-ios"></span>16 | **Surge 5（Surge iOS）** | iOS / iPadOS | 专有高性能内核 | Surge Conf | App Store 付费授权 / 应用内购 | <a href="https://apps.apple.com/us/app/surge-5/id1442620678" target="_blank" rel="noopener noreferrer">App Store 产品页</a> | 侧重网络调试、精细规则与诊断；iOS 版内购授权与 Surge Mac 桌面端授权各自独立计费 |
| <span id="client-sing-box-ios"></span>17 | **SFI（sing-box for iOS）** | iOS / iPadOS | sing-box | sing-box 原生配置 | 免费 / 开源官方分发（按文档复核） | <a href="https://sing-box.sagernet.org/clients/apple/" target="_blank" rel="noopener noreferrer">sing-box Apple 官方文档</a> | 遵循官方 `SFI/SFM/SFT` 命名体系；商店上架名称与区域分发通道可能变动，须从官方文档进入 |
| <span id="client-streisand"></span>18 | **Streisand** | iOS / iPadOS | 多协议解析 | 多协议订阅 | App Store 应用（免费/内购以商店为准） | <a href="https://apps.apple.com/us/app/streisand/id6450534064" target="_blank" rel="noopener noreferrer">App Store 产品页</a> | 支持 VLESS、VMess、Trojan 与 Hysteria 等；注意区分 Hysteria 一代与 Hysteria 2 的版本支持 |
| <span id="client-potatso"></span>19 | **Potatso** | iOS / iPadOS | Mihomo（商店资料） | Clash YAML | App Store 商业付费（月/年订阅或买断） | <a href="https://apps.apple.com/us/app/potatso/id1239860606" target="_blank" rel="noopener noreferrer">App Store 产品页</a> | 新版商店资料已标明兼容 Mihomo（Clash），并列出订阅或一次性购买方式；旧版仅 SS 的认知已过时 |
| <span id="client-oneclick"></span>20 | **OneClick** | iOS / iPadOS（其他以商店为准） | 多协议 | SS / Trojan / VMess 等 | App Store 免费应用（以商店为准） | <a href="https://apps.apple.com/us/app/oneclick-safe-easy-fast/id1545555197" target="_blank" rel="noopener noreferrer">App Store 产品页</a> | 轻量级入门客户端；App Store 存在大量同名应用，务必严格核对产品 ID `1545555197` 与开发者身份 |
| <span id="client-surge-mac"></span>21 | **Surge Mac** | macOS | 专有高性能内核 | Surge Conf | 商业软件授权（官网独立购买） | <a href="https://nssurge.com/support/mac/release-notes/" target="_blank" rel="noopener noreferrer">Surge Mac 官方发布说明</a> | 桌面级网络调试与增强网关；**官方明确 Mac 版不在 Mac App Store 分发**，切勿在商店搜寻仿冒品 |
| <span id="client-sing-box-macos"></span>22 | **SFM（sing-box for macOS）** | macOS | sing-box | sing-box 原生配置 | 开源 / 免费（以官方 Apple 文档为准） | <a href="https://sing-box.sagernet.org/clients/apple/" target="_blank" rel="noopener noreferrer">sing-box Apple 官方文档</a> | 苹果桌面原生配置客户端；注意区分图形客户端 SFM 与命令行核心 `sing-box` 的安装方式差异 |
| <span id="client-v2raya"></span>23 | **v2rayA** | Linux / 路由网关（亦列 Windows/macOS） | Xray | 节点订阅 / 透明代理 | 开源免费（以官方仓库许可为准） | <a href="https://github.com/v2rayA/v2rayA" target="_blank" rel="noopener noreferrer">GitHub 官方仓库</a> | Web 界面管理客户端，尤其适合无图形界面的 Linux 主机、NAS 或轻量网关部署；透明代理需核实权限 |
| <span id="client-sing-box-desktop"></span>24 | **sing-box for Desktop（SFW/SFL）** | Linux / Windows（按发行版核实） | sing-box | sing-box 原生配置 | 开源免费（以官方客户端目录为准） | <a href="https://sing-box.sagernet.org/clients/" target="_blank" rel="noopener noreferrer">sing-box 官方客户端目录</a> | 官方提供的桌面图形入口；须与命令行终端版 `sing-box` 区分，不可混用安装指令 |
| <span id="client-openclash"></span>25 | **OpenClash** | OpenWrt | Mihomo | Clash YAML | 开源免费（以官方仓库许可为准） | <a href="https://github.com/vernesong/OpenClash" target="_blank" rel="noopener noreferrer">GitHub 官方仓库</a> | OpenWrt 最老牌的 Clash 规则透明代理插件；依赖路由器内核、防火墙及 DNS 组件，须先备份配置再操作 |
| <span id="client-passwall2"></span>26 | **PassWall2（luci-app-passwall2）** | OpenWrt | sing-box / Xray | 多协议节点订阅 | 开源免费（以官方仓库许可为准） | <a href="https://github.com/Openwrt-Passwall/openwrt-passwall2" target="_blank" rel="noopener noreferrer">GitHub 官方仓库</a> | LuCI 图形管理插件，支持多核心访问控制；注意与初代 PassWall 是不同安装包，勿混装依赖 |
| <span id="client-nikki"></span>27 | **Nikki（luci-app-nikki）** | OpenWrt | Mihomo | Clash YAML | 开源免费（以官方仓库许可为准） | <a href="https://github.com/nikkinikki-org/OpenWrt-nikki" target="_blank" rel="noopener noreferrer">GitHub 官方仓库</a> | 现代 OpenWrt Mihomo 透明代理插件；**README 明确要求 OpenWrt >= 24.10、Linux 内核 >= 5.13 及 firewall4** |
| <span id="client-homeproxy"></span>28 | **HomeProxy** | OpenWrt / ImmortalWrt | sing-box | sing-box 路由规则 | 开源免费（以官方仓库许可为准） | <a href="https://github.com/immortalwrt/homeproxy" target="_blank" rel="noopener noreferrer">GitHub 官方仓库</a> | **项目明确面向 ImmortalWrt 且限定 ARM64 / AMD64 架构**，不能宣称适配全部通用 OpenWrt 路由器 |

---

## 六大操作系统平台深度选型分析

仅仅把 28 款软件列在表里还不够，不同平台在架构碎片化、商店分发机制与内核演进上存在巨大差异。下面按六大系统逐一拆解实战选型策略与高频避坑点：

### 1. Windows 桌面端（8 款在档：开源生态最丰富）

Windows 用户拥有最成熟的开源工具链，基本无需为客户端软件本身付费：

- **规则分流派首选**：**Clash Verge Rev**、**Clash Party**、**FlClash** 与 **Clash Nyanpasu**。这四款均以 Clash YAML 为主要配置格式，依托 Mihomo 内核原生兼容 VLESS Reality、Hysteria 2 与 Rule-Provider 规则集，非常适合同时需要“国内直连 + 海外分流 + AI 指定地区策略”的日常办公用户。其中 **Clash Verge Rev** 社区基数最大，**Clash Party**（原 Mihomo Party）在配置覆写与交互打磨上较受欢迎，**FlClash** 则适合希望在 Windows 与 Android 之间保持一致操作体验的用户。
- **多协议与 Xray 生态首选**：**v2rayN** 是 Windows 端历史最久且持续活跃的多核管理端，同时支持 Xray 与 sing-box 内核，适合习惯导入 Base64 节点列表、进行精细出站参数调试或同时管理自建 VPS 节点的开发者。
- **跨端极简工具**：**Hiddify**、**Karing** 与 **Clash Mi** 也提供 Windows 版本，适合需要一套界面贯穿手机与电脑的用户。

<div class="xj-box-risk">
<strong>Windows 端避坑提示：</strong>第一，彻底停止使用早已归档且存在安全漏洞风险的旧版 Clash for Windows（CFW），老旧内核也无法识别目前机场普遍使用的 VLESS 与 Hysteria 2 协议；第二，下载 FlClash 时请认准迁移后的 <code>concord-net/FlClash</code>；第三，在 Windows 开启 TUN 虚拟网卡模式时，多数客户端需先安装或启用系统服务（Service Mode）并放行杀毒软件拦截。
</div>

### 2. macOS 桌面端（9 款在档：严格区分芯片架构与独立分发）

macOS 端除了同步拥有 **Clash Verge Rev**、**v2rayN**、**FlClash**、**Clash Nyanpasu**、**Hiddify**、**Karing**、**Clash Mi** 等开源跨平台工具外，还包含两款苹果桌面生态特有选择：

- **Surge Mac**：苹果生态公认的高阶网络调试与代理工具，具备极其丰富的规则引擎、网关增强与可视化抓包诊断能力。消费前务必注意两项官方事实：Surge Mac 属于商业付费软件，且 **不在 Mac App Store 分发**，必须通过开发者官网独立购买与更新。
- **SFM（sing-box for macOS）**：sing-box 官方苹果系图形客户端，适合希望原生使用 sing-box JSON 路由规则且偏爱轻量苹果原生交互的用户。

**macOS 实操重点：** 安装任何桌面 GitHub Release 包前，必须点击苹果左上角“关于本机”核对处理器芯片：**M1 / M2 / M3 / M4 系列芯片选择 `arm64`（Apple Silicon）**，老款英特尔处理器选择 `x86_64`（Intel）。切勿为了省事强行用 Rosetta 转译运行 x64 代理内核，否则会带来额外的 CPU 与电量消耗。

### 3. Android 移动端（8 款在档：远离归档与同名仿冒包）

Android 端代理软件几乎全部依托系统 `VpnService` 接口建立本地虚拟隧道接管流量，主流选型分化为三派：

- **Clash YAML 规则派**：**Clash Meta for Android（CMFA）**、**FlClash** 与 **Clash Mi**。如果您已经在电脑端使用 Clash Verge Rev 且机场提供了稳定的 Clash 订阅链接，安卓端使用 CMFA 或 FlClash 可以直接复用同一套策略组思维。务必核对 CMFA 官方包名为 `com.github.metacubex.clash.meta`，不要去来历不明的下载站安装旧版停更的 Clash for Android。
- **Xray / sing-box 派**：**v2rayNG** 是安卓端装机量最大的轻量级开源工具，界面朴素、占用极低，适合导入通用节点订阅与搭配自定分流路由；**SFA（sing-box for Android）** 则是官方原汁原味内核图形端；**Karing** 与 **Hiddify** 兼顾多协议与现代化 UI。
- **严正避坑——NekoBox for Android**：依据本站档案记录，原仓库 `MatsuriDayo/NekoBoxForAndroid` 已于 `2026-11-21` 正式归档，且此前已有记录警告 Google Play 上同名应用被第三方控制。**强烈建议存量用户尽快迁移至 v2rayNG、FlClash 或 CMFA**，新设备切勿再从非官方渠道搜索下载所谓“NekoBox 最新版”。

### 4. iOS / iPadOS 移动端（11 款在档：商业授权与商店地区门槛）

iOS 是所有平台中“客户端采购成本”与“商店上架门槛”最特殊的一环，受 Apple NetworkExtension 沙盒机制及不同地区 App Store 审核政策限制，多数成熟工具均为付费应用且无法在中国大陆区商店搜到：

- **最普遍的通用首选——Shadowrocket（小火箭）**：支持绝大多数机场提供的通用订阅与主流协议（SS/VMess/Trojan/VLESS/Hy2 等），采用 App Store 一次性买断制，对新手最友好。
- **Clash 规则迁移首选——Stash**：界面与策略组逻辑深度对标 Clash，如果您在桌面端已经习惯编写 Clash 覆写规则，手机端选用 Stash 的衔接成本最低；同样属于 App Store 付费软件，需留意具体版本对 Mihomo 新特性的支持进度。
- **重度网络调试与脚本派——Quantumult X（圈X）与 Surge 5**：Quantumult X 擅长 HTTP 重写与脚本扩展（使用第三方脚本前务必审核代码安全性，避免明文证书风险）；Surge 5 则主打专业网络分析与稳定性，采用应用内购订阅或高阶买断。
- **新兴与免费/多模式备选**：**SFI（sing-box）**、**Hiddify**、**Karing**、**Clash Mi**、**Streisand**、**Potatso**（当前商店说明兼容 Mihomo 且含订阅/买断项）、**OneClick**（认准产品 ID `1545555197`）。

<div class="xj-box-math">
<strong>成本拆解算例：为什么苹果用户的“第一年总支出”常常高于安卓/Windows？</strong><br>
假设您只购买一份低预算机场套餐（例如光速云年付轻量版 <strong>99 元/年</strong>）。如果您只用 Windows 与 Android，客户端软件成本为 <code>0 元</code>，全年总支出就是 <code>99 元</code>；但如果您新增了一台 iPhone 并希望在 App Store 正规购买 Shadowrocket 或 Stash 等商业工具，这部分软件买断费用是独立支付给应用开发者与苹果商店的，并不会包含在机场的 99 元内。此外，如果您同时拥有 Mac 与 iPhone 并选择了 Surge，两端的商业授权也需要分别核算。完整长期成本可用 <a href="/tools/value/">X-Value 价值计算台</a> 一并测算。
</div>

### 5. Linux 桌面与无桌面服务器（9 款在档：图形与 Web 管理并存）

Linux 环境分为有桌面环境的开发工作站（Ubuntu/Fedora/Arch）与无图形界面的服务器/NAS/工控机两类：

- **Linux 桌面版**：**Clash Verge Rev**、**v2rayN**、**FlClash**、**Clash Nyanpasu** 与 **sing-box for Desktop** 均提供 `.deb`、`.rpm` 或 `.AppImage` 发行包。使用 AppImage 时记得赋予执行权限（`chmod +x`），开启 TUN 模式通常需确保内核支持 `tun` 模块与授予能力权限。
- **无桌面服务器 / 终端主机**：强烈推荐使用 **v2rayA**。它以守护进程方式在后台运行并开放 Web 控制台端口，您可以通过局域网内另一台电脑的浏览器远程导入订阅、管理节点并开启透明代理，无需安装 X11/Wayland 桌面环境。

### 6. OpenWrt / ImmortalWrt 软路由端（4 款在档：硬件与固件前置审查）

把代理客户端部署在路由器上可以让智能电视、游戏主机、Apple TV 无需单独装软件即可共享跨境连接，但软路由也是最容易“装上却断网”的高门槛场景：

- **OpenClash**：历史最悠久、资料最丰富的 Mihomo/Clash LuCI 插件，支持混合代理模式与丰富 DNS 设置，但体积与内存占用相对较高，建议路由闪存与运行内存充裕（如 x86、NanoPi 或主流 ARM64 路由器）再部署。
- **Nikki（luci-app-nikki）**：新一代基于 Mihomo 与原生 nftables 的轻量透明代理插件，配置整洁；但 **官方 README 明确限定 OpenWrt >= 24.10、Linux 内核 >= 5.13 且启用 firewall4**，老旧 OpenWrt 21.02 / 23.05 固件切勿强行安装当前新版。
- **PassWall2（luci-app-passwall2）**：面向 Xray 与 sing-box 双核的 LuCI 应用，适合需要精细分流列表与访问控制的用户；安装前切忌与初代 PassWall 混用安装包。
- **HomeProxy**：由 ImmortalWrt 维护的基于 sing-box 的现代透明代理插件，**官方明确标注面向 ImmortalWrt 且主要支持 ARM64 与 AMD64 架构**，普通官方原版 OpenWrt 或老旧 MIPS 路由器并不在适配保证范围内。

---

## 自研专属客户端 vs 第三方通用客户端：消费者如何抉择？

在查阅 [34 家机场品牌档案](/brands/) 时，您会发现并非所有品牌都鼓励使用上述 28 款开源或商业第三方客户端。部分品牌（如飞猫云、隐形人、SOGO云、Firefly、灵猫网络、闪跃、全球云、无忧链接等）开发了“下载登录即用”的自研专属客户端，而另一些品牌（如光速云、微风网络、大佬云、速界、光年梯、Roxi、小明 Cloud 等）支持第三方订阅链接导入。两者的核心取舍如下：

| 对比维度 | 机场自研专属客户端 | 第三方通用客户端（28 款开源/商业端） |
|---|---|---|
| **新手上手门槛** | 极低，输入账号密码登录即可连接，无需理解订阅 URL 与 YAML 格式 | 中等，需要自行下载软件、复制粘贴订阅并理解 Rule 与系统代理 |
| **多机场聚合管理** | 不支持，单个专属端通常仅绑定一家品牌账号 | 支持，可在同一款软件内管理多家主备用机场订阅并快速切换 |
| **路由与软件覆盖** | 通常只覆盖主流手机与桌面，软路由/Linux 终端支持常不完整（如部分品牌未覆盖软路由） | 覆盖 Windows/macOS/Android/iOS/Linux/OpenWrt 全生态 |
| **规则自定义能力** | 受限于内置预设规则，难以精细定制 AI/公司内网/NAS 分流策略 | 可通过 Merge/Script、Rule-Provider 或 Rewrite 实现极高自由度 |
| **隐私与审计透明度** | 闭源商业二进制客户端，更新与底层行为依赖对服务商的信任 | 开源仓库代码公开可查，安全漏洞由全球社区共同审计修复 |

<div class="xj-box-checklist">
<strong>客户端安全下载与版本校验四步规范：</strong><br>
1. <strong>核对官方唯一出处：</strong>只使用本文档案表列出的 GitHub 官方组织仓库或苹果 App Store 确切产品 ID 页面；警惕百度/Google 搜索前排的“某软件中文官网”，大量仿冒下载站会在安装包中捆绑木马或劫持推广。<br>
2. <strong>验证文件哈希（SHA256）：</strong>从 GitHub Releases 下载桌面安装包时，对比发布页附带的 <code>.sha256</code> 校验值，确保安装包在传输过程中未被篡改或掉包。<br>
3. <strong>核实机场开放边界：</strong>购买前先在 <a href="/compatibility/">兼容性查询矩阵</a> 核查目标品牌是否开放第三方订阅（例如快狸仅一次性套餐开放第三方，隐形人/SOGO云正文注明不提供订阅链接）。<br>
4. <strong>保护个人订阅凭证：</strong>不要把机场提供的订阅 URL 粘贴到陌生的“免费在线订阅转换网页”中，以免节点凭证与剩余流量额度被恶意收集。
</div>

---

## 常见核心问答（AEO）

### Q1. 代理客户端软件、网络内核与机场订阅有什么区别？
代理客户端是运行在用户设备上的图形或配置管理软件（如 Clash Verge Rev、Shadowrocket），内部调用网络内核（Mihomo、Xray、sing-box）解析机场提供的节点订阅；购买机场订阅通常不包含商业客户端的软件授权费用。

### Q2. 为什么不同机场推荐的客户端不一样？
主要取决于机场提供的协议与订阅格式（如 Clash YAML、sing-box JSON 或 Base64），以及部分品牌优先引导用户使用自研专属客户端以降低新手配置成本。

### Q3. 购买 iOS 小火箭或 Surge 后还需要另买机场套餐吗？
需要。App Store 上的 Shadowrocket、Stash、Quantumult X、Surge 5 等均为纯网络代理工具软件，购买应用本身不附带任何节点或流量；如无自建服务器，仍须单独购买合规可用的机场订阅服务。

### Q4. 购买 Surge 5 iOS 版授权后是否自动包含 Surge Mac 授权？
不能默认包含。Surge Mac 并非通过 Mac App Store 分发，其桌面版与 iOS 版的定价体系与授权许可独立管理，跨平台购买前必须以开发者官网说明为准。

### Q5. 为什么不建议再把 NekoBox for Android 列为新建设备首选？
依据公开仓库记录，NekoBox for Android 原项目已于 2026-11-21 进入归档状态，且资料亦记录过同名 Google Play 应用被第三方控制的警示。新装 Android 设备建议优先选择仍在活跃维护的 v2rayNG、FlClash 或 CMFA。

### Q6. FlClash 与 Mihomo Party 为什么网上常看到不同的仓库名称？
这两款客户端均经历过仓库迁移或项目更名：FlClash 原仓库 chen08209/FlClash 已跳转至 concord-net/FlClash，而 Mihomo Party 已更名为 Clash Party（mihomo-party-org/clash-party）。下载前请核对迁移后的官方发布页与签名。

### Q7. Windows 与 macOS 桌面端从旧版 Clash for Windows 迁移应该选哪款？
推荐优先迁移至采用 Mihomo 内核的 Clash Verge Rev、FlClash 或 Clash Party；若您的机场主要提供 VLESS/Xray 通用节点而非 Clash YAML，也可以选用支持 Xray 与 sing-box 双核的 v2rayN。

### Q8. OpenWrt 软路由选 OpenClash、PassWall2、Nikki 还是 HomeProxy？
须先核对路由器固件分支、内核版本与 CPU 架构：OpenClash 与 Nikki 基于 Mihomo 规则体系，但 Nikki 要求 OpenWrt 不低于 24.10 且启用 firewall4；PassWall2 侧重 Xray 与 sing-box 多核；HomeProxy 则明确面向 ImmortalWrt 的 ARM64/AMD64 环境。

### Q9. Karing 和 Clash Mi 同属于 KaringX 仓库，它们是同一款软件吗？
不是。虽然两者均覆盖全平台且由同一维护方发布，但底层核心与配置定位不同：Karing 属于 sing-box 系多协议路由客户端，而 Clash Mi 则围绕 Mihomo 内核与 Clash YAML 配置构建。

### Q10. 如何判断下载到的代理客户端安装包是否安全可靠？
仅从 GitHub 官方 Releases 页、项目官方客户端目录或对应地区正规 App Store 产品 ID 页面获取安装包，核对发布者身份与 SHA256 校验值；切勿通过搜索引擎广告位下载“中文汉化加速版”或来源不明的第三方镜像。
