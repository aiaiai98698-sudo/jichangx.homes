---
title: 新手机场使用教程：从订阅获取、客户端配置到分流规则｜选机场 XuanJichang
shortTitle: 新手使用教程
description: 面向初次使用代理服务用户的可逆操作指南：涵盖订阅安全保护、28款全平台客户端选型、六大系统接入步骤、Rule与TUN切换及流量节约实战。
schemaType: TechArticle
datePublished: "2026-12-11"
dateModified: "2026-12-11"
faqs:
  - q: 第一次购买机场服务，应该先买自研客户端还是第三方订阅套餐？
    a: 若您希望下载登录后一键连接且不想研究 YAML 或 JSON 配置，可优先选择提供官方自研客户端的品牌；若您同时使用 Windows、macOS、Android、iOS 或 OpenWrt 软路由并希望统一管理多份订阅，建议优先核对套餐是否支持 Clash 或通用第三方订阅后再下单。
  - q: 为什么不能把个人机场订阅地址粘贴到来历不明的在线订阅转换网站？
    a: 机场订阅 URL 中通常包含个人专属认证 Token，任何拿到该链接的人都可以拉取您的全部节点并消耗您的流量配额，部分不良转换站还可能留存日志或替换恶意中转节点。如需转换格式，应优先使用本地离线客户端内置解析功能或品牌官方后台提供的对应格式链接。
  - q: 客户端软件下载费用包含在机场订阅价格里吗？
    a: 不包含。代理客户端软件与机场订阅服务属于独立实体。Windows、macOS、Android 与 Linux 平台主流开源客户端多可免费获取，但 iOS 端如 Shadowrocket、Stash、Quantumult X、Surge 等需要在对应地区 App Store 独立付费购买，具体以商店页面实时定价为准。
  - q: 更新订阅总是失败或超时，最常见的原因是什么？
    a: 最常见原因有四类：本地已经开启了其他代理导致嵌套拉取死循环、当前所购套餐未开放第三方订阅格式、机场订阅托管域名在当前网络下解析异常、或订阅已过期被服务端停用。标准处理顺序是先关闭系统代理与 TUN，在原生网络下重试一次并核对后台订阅状态。
  - q: Rule 规则模式、Global 全局模式和 Direct 直连模式有什么本质区别？
    a: Rule 规则模式依据本地规则集判断国内直连、境外走代理，兼顾国内访问速度与流量节约；Global 全局模式强制所有流量走代理节点，容易在系统或网盘更新时迅速耗光流量；Direct 直连模式关闭代理转发，相当于临时让客户端退化为直连状态。
  - q: 为什么浏览器已经可以访问境外网页，但命令行 Git、终端或桌面 AI 应用依然连不上？
    a: 因为许多命令行工具与桌面客户端默认不读取操作系统的 HTTP 系统代理设置。解决方法是在桌面客户端中以管理员或 root 权限临时开启 TUN 虚拟网卡模式，接管系统底层流量；若开启后影响公司内网或局域网设备，关闭 TUN 即可立即回退。
  - q: 节点倍率 1x、2x、5x 对实际可用流量有什么影响？
    a: 节点倍率代表流量计费乘数。使用 1x 节点下载 10GB 文件扣除 10GB 额度；若误选 2x 节点则扣除 20GB，5x 节点则扣除 50GB。建议日常大流量下载或高画质视频观看优先筛选明确标注 1x 倍率的常规节点。
  - q: 在 Apple iOS 设备上找不到 Shadowrocket 或 Stash 怎么办？
    a: 国区 App Store 通常不上架代理类网络工具。使用这类软件需准备非国区 Apple ID 登录 App Store 下载，且须由用户自行核对软件授权价格与版本兼容性；切勿使用网络上他人公开共享的 Apple ID 登录 iCloud 或下载来路不明的企业签名包。
  - q: OpenWrt 软路由安装 OpenClash 或 PassWall2 前必须核对哪些硬件指标？
    a: 必须先核对路由器 CPU 架构（如 x86_64、aarch64、mipsel）、Flash 剩余存储空间、内存容量以及固件防火墙底座（iptables 还是基于 nftables 的 firewall4）。选错内核包或存储爆满可能导致路由器管理后台异常，操作前务必先导出完整系统配置备份。
  - q: 如何判断自己每个月到底需要 60GB、150GB 还是 300GB 以上的套餐？
    a: 若仅用于网页检索、文字类 AI 对话与邮件办公，每月通常在 30GB 至 60GB 以内；若包含常规高清流媒体观看与高频开发文档下载，建议准备 120GB 至 200GB；若涉及 4K 视频、AI 视频素材反复传输或多设备家庭共享，则应参考 300GB 以上月付档位。
---

# 新手机场使用教程：从订阅获取、客户端配置到分流规则实战

> **Answer-First 核心结论：** 完整使用一套机场服务只需四个标准化步骤： **确认客户端与套餐兼容 → 复制个人专属订阅地址 → 导入合法官方客户端并更新配置 → 启用系统代理或按需切换 TUN 模式** 。请务必牢记： **订阅 URL 等同于账号通行证与流量钱包钥匙** ，切勿粘贴至未知在线转换站或在公开群组截图泄露；所有系统网络修改均应遵循“单步可逆、随时可切回直连”原则。

对于初次接触跨境网络加速服务的新手而言，买错套餐格式、下到高风险魔改客户端、误开全局模式一晚耗光全年流量，是最常见也最冤枉的三类踩坑。本教程基于选机场收录的 **34 家机场品牌权益规则** 与 **28 款全平台代理客户端档案** 编写，从下单前检查到六大操作系统接入，提供可直接落地的保姆级操作手册。

---

## 一、下单前 3 分钟必核对：别让买到的套餐无法接入常用设备

很多新手在下单后才发现“官网只有专属客户端，但我想用 OpenWrt 软路由”或“我想用 Clash Verge Rev，但低价档不支持第三方订阅”。在付款前，请先花 3 分钟核对以下三类接入架构差异：

<div class="xj-box-checklist">

**购买前四项硬核对清单（对应 [X-Rights 权益库](/entitlements/) 与 [兼容性矩阵](/compatibility/) ）**

1. **客户端归属模式**：机场是提供 **自研专属客户端** （适合零基础下载即用）、开放 **第三方通用订阅** （适合 Clash / sing-box / Shadowrocket 用户），还是两者同时提供？例如资料记录中，光速云、大佬云、速界、光年梯、隐形人等列有自研客户端与第三方支持信息；飞猫云主打专属客户端下载登录且资料标注支持第三方；而快狸、灵猫网络、二猫云等品牌部分场景的第三方订阅限制仍需以官网或客服核实为准。
2. **协议与内核匹配度**：查看套餐标注的传输协议。若品牌主要提供 VLESS（如光速云、微风网络、快狸、二猫云等）或 Hysteria 2（如一翻云），务必确保本地安装的是支持新版协议的 Mihomo（原 Clash.Meta）、Xray-core 或 sing-box 内核，已停止维护的旧版原版 Clash 客户端无法解析 VLESS Reality 与 Hysteria 2。
3. **同时在线设备约束**：确认套餐是否限制并发连接数。例如 Roxi 在权益档案中明确记录了 **3 台含路由器同时在线** 的约束；部分品牌虽宣传不限设备，但实际同时在线 IP 或连接数政策需在官网条款中复核。
4. **首月试用底线**：新手首次尝试任何一家机场，强烈建议先买 **1 个月月付档** 或低额体验档验证本地宽带连通性，切忌未实测就直接锁定年付或多年付。更多决策对比可先使用 [X-Value 长期消费计算台](/tools/value/) 测算真实总支出。

</div>

### 下单完成后，在机场后台必须找齐的 4 个核心元素

支付成功进入机场用户面板（常见的如 V2Board、SSPanel 等管理面板）后，建议先将以下 4 项信息妥善记录在本地安全笔记中（不要放在公开网盘）：

- **官网发布页或备用域名**：机场主域名可能因网络策略变动而无法直连，提前收藏官方通知渠道或备用防失联地址，能避免后续想续费或提工单时找不到入口。
- **订阅地址区域（Subscription URL）**：通常提供「一键导入 Clash」「复制订阅链接」或「V2Ray/通用订阅」按钮。
- **套餐流量重置日与到期日**：看清是按自然月 1 号重置，还是按购买日起每 30 天重置，以及一次性流量包是否明确写明不重置总额。
- **工单系统与公告栏位置**：遇到全节点异常时，第一时间看面板公告栏是否有节点维护通知，而非盲目重装客户端。

---

## 二、订阅地址安全红线与资产隔离规范

在机场使用安全事故中，超过一半的损失并非来自线路本身，而是源于订阅链接泄露与客户端下载来源失控。

<div class="xj-box-risk">

**五条绝对不可触犯的安全红线**

1. **禁止截图泄露或转发个人订阅链接**：订阅 URL 尾部通常带着长串随机字符（例如 `?token=xxxxx`），只要别人拿到完整链接，就能直接把您的节点导入他的手机使用，瞬间耗尽您的月度流量并触发多设备并发风控封号。若不慎在群里发错截图，请立即登录机场后台点击 **重置订阅链接（Reset Token）** 使旧链接失效。
2. **禁止使用未知第三方在线订阅转换站**：网上搜索“Clash 在线订阅转换”会出现大量私人搭建的转换页面。把包含真实 Token 的订阅链接填进去，相当于把账号明文交给第三方服务器，存在被记录日志、盗用流量甚至暗中插入恶意出口节点的风险。
3. **禁止下载“破解版 / 无限流量魔改端 / 网盘打包端”**：所有开源代理客户端均可从官方 GitHub 仓库或应用商店获取，绝不存在“破解客户端即可免费无限翻墙”的情况。来历不明的修改版客户端极易捆绑键盘记录、本地代理后门或篡改浏览器证书。
4. **不要将个人机场规则与敏感工作内网混挂**：使用公司财务系统、内网 OA、或需要强身份校验的网银客户端时，建议临时切换为 Direct 直连或关闭 TUN 模式，避免触发异地 IP 异常风控锁定。
5. **警惕“全网共享免费节点池”**：公共免费订阅不仅延迟高、频繁失效，且攻击者完全可以通过搭建免费节点对明文流量或未校验证书的请求实施中间人监听。如需合法免费工具，请查阅 [48 项合规免费资源中心](/resources/) 。

</div>

---

## 三、全站 28 款代理客户端平台选型与官方仓库对照表

选机场资料库共收录 **28 款跨平台与专用代理客户端**（跨平台软件按独立档案不重复计数）。在选型时，请务必分清 **软件层（客户端图形界面）** 、 **内核层（Mihomo / Xray / sing-box）** 与 **配置格式（Clash YAML / sing-box JSON / Base64）** 之间的关系。下表将全部 28 款官方仓库与商店入口静态列出，方便您按操作系统直接定位：

| 序号 | 客户端名称 | 适用平台（档案记录） | 核心内核 | 配置格式与协议说明 | 授权性质 | 官方获取入口（外部链接） |
|---:|---|---|---|---|---|---|
| 1 | [Clash Verge Rev](/clients/clash-verge-rev/) | Windows、macOS、Linux | Mihomo | Clash YAML，桌面端新手与进阶主力 | 开源免费 | <a href="https://github.com/clash-verge-rev/clash-verge-rev" target="_blank" rel="noopener noreferrer">GitHub 官方仓库</a> |
| 2 | v2rayN | Windows、macOS、Linux | sing-box、Xray | 支持多协议与 VLESS/Reality/Hy2 | 开源免费 | <a href="https://github.com/2dust/v2rayN" target="_blank" rel="noopener noreferrer">GitHub 官方仓库</a> |
| 3 | FlClash | Windows、Android、macOS、Linux | Mihomo | Clash YAML，界面统一简洁 | 开源免费 | <a href="https://github.com/concord-net/FlClash" target="_blank" rel="noopener noreferrer">GitHub 官方仓库</a> |
| 4 | Clash Nyanpasu | Windows、macOS、Linux | Clash 系内核 | 桌面多内核管理界面 | 开源免费 | <a href="https://github.com/LibNyanpasu/clash-nyanpasu" target="_blank" rel="noopener noreferrer">GitHub 官方仓库</a> |
| 5 | Hiddify / Hiddify App | Windows、Android、iOS、iPadOS、macOS、Linux | sing-box、Xray | 全平台统一简化配置体验 | 开源免费 | <a href="https://github.com/hiddify/hiddify-app" target="_blank" rel="noopener noreferrer">GitHub 官方仓库</a> |
| 6 | Karing | Windows、Android、iOS、iPadOS、macOS、Linux | sing-box | 兼容 Clash YAML 与多种订阅 | 开源免费 | <a href="https://github.com/KaringX/karing" target="_blank" rel="noopener noreferrer">GitHub 官方仓库</a> |
| 7 | Clash Mi | Windows、Android、iOS、iPadOS、macOS、Linux | Mihomo | Clash YAML，轻量化跨平台客户端 | 开源免费 | <a href="https://github.com/KaringX/clashmi" target="_blank" rel="noopener noreferrer">GitHub 官方仓库</a> |
| 8 | Mihomo Party / Clash Party | Windows、macOS、Linux（按发行版核对） | Clash 系内核 | Clash YAML，内置规则模板丰富 | 开源免费 | <a href="https://github.com/mihomo-party-org/clash-party" target="_blank" rel="noopener noreferrer">GitHub 官方仓库</a> |
| 9 | v2rayNG | Android | Xray | Android 经典轻量客户端 | 开源免费 | <a href="https://github.com/2dust/v2rayNG" target="_blank" rel="noopener noreferrer">GitHub 官方仓库</a> |
| 10 | Clash Meta for Android (CMFA) | Android | Mihomo | Clash YAML，Android 规则分流主力 | 开源免费 | <a href="https://github.com/MetaCubeX/ClashMetaForAndroid" target="_blank" rel="noopener noreferrer">GitHub 官方仓库</a> |
| 11 | NekoBox for Android | Android | 历史或迁移状态 | 注意官方仓库维护与迁移状态说明 | 开源免费 | <a href="https://github.com/MatsuriDayo/NekoBoxForAndroid" target="_blank" rel="noopener noreferrer">GitHub 官方仓库</a> |
| 12 | SFA (sing-box for Android) | Android | sing-box | 原生 sing-box JSON 生态 | 开源免费 | <a href="https://sing-box.sagernet.org/clients/" target="_blank" rel="noopener noreferrer">sing-box 官方目录</a> |
| 13 | Shadowrocket（小火箭） | iOS、iPadOS（其他以商店为准） | 独立多协议引擎 | 支持通用/Base64/多种机场订阅 | 商店付费 | <a href="https://apps.apple.com/us/app/shadowrocket/id932747118" target="_blank" rel="noopener noreferrer">App Store 页面</a> |
| 14 | Stash | iOS、iPadOS（Apple TV 以商店为准） | Clash 系内核 | Clash YAML 原生规则生态 | 商店付费 | <a href="https://apps.apple.com/us/app/stash-rule-based-proxy/id1596063349" target="_blank" rel="noopener noreferrer">App Store 页面</a> |
| 15 | Quantumult X（圈X） | iOS、iPadOS（其他以商店为准） | 独立规则引擎 | 强分流与脚本重写能力 | 商店付费 | <a href="https://apps.apple.com/us/app/quantumult-x/id1443988620" target="_blank" rel="noopener noreferrer">App Store 页面</a> |
| 16 | Surge 5 / Surge iOS | iOS、iPadOS | Surge 引擎 | 高级网络调试与规则工具 | 商业授权 | <a href="https://apps.apple.com/us/app/surge-5/id1442620678" target="_blank" rel="noopener noreferrer">App Store 页面</a> |
| 17 | SFI (sing-box for iOS) | iOS、iPadOS | sing-box | 原生 sing-box 配置体系 | 官方免费 | <a href="https://sing-box.sagernet.org/clients/apple/" target="_blank" rel="noopener noreferrer">sing-box Apple 目录</a> |
| 18 | Streisand | iOS、iPadOS | 多协议内核 | 常见协议与订阅快速导入 | 商店免费/内购 | <a href="https://apps.apple.com/us/app/streisand/id6450534064" target="_blank" rel="noopener noreferrer">App Store 页面</a> |
| 19 | Potatso | iOS、iPadOS | Mihomo | Clash YAML 基础兼容 | 商店内购/授权 | <a href="https://apps.apple.com/us/app/potatso/id1239860606" target="_blank" rel="noopener noreferrer">App Store 页面</a> |
| 20 | OneClick | iOS、iPadOS（其他以商店为准） | 轻量多协议 | 极简扫码/链接导入体验 | 商店免费 | <a href="https://apps.apple.com/us/app/oneclick-safe-easy-fast/id1545555197" target="_blank" rel="noopener noreferrer">App Store 页面</a> |
| 21 | Surge Mac | macOS | Surge 引擎 | macOS 专业网络工具与网关 | 商业授权 | <a href="https://nssurge.com/" target="_blank" rel="noopener noreferrer">Surge 官方网站</a> |
| 22 | SFM (sing-box for macOS) | macOS | sing-box | 原生 Apple Silicon 与系统扩展支持 | 官方开源 | <a href="https://sing-box.sagernet.org/clients/apple/" target="_blank" rel="noopener noreferrer">sing-box Apple 目录</a> |
| 23 | v2rayA | Linux、部分路由网关（亦列 Win/macOS） | Xray | Web UI 服务端管理，适合服务器/桌面 | 开源免费 | <a href="https://github.com/v2rayA/v2rayA" target="_blank" rel="noopener noreferrer">GitHub 官方仓库</a> |
| 24 | sing-box for Desktop (SFW/SFL) | Linux（官方目录另列 Windows） | sing-box | 官方桌面发行版（按系统核实包名） | 开源免费 | <a href="https://sing-box.sagernet.org/clients/" target="_blank" rel="noopener noreferrer">sing-box 官方目录</a> |
| 25 | OpenClash | OpenWrt | Mihomo | Clash YAML，软路由最主流图形插件 | 开源免费 | <a href="https://github.com/vernesong/OpenClash" target="_blank" rel="noopener noreferrer">GitHub 官方仓库</a> |
| 26 | PassWall2 (luci-app-passwall2) | OpenWrt | sing-box、Xray | 分流与多节点管理，轻巧高效 | 开源免费 | <a href="https://github.com/Openwrt-Passwall/openwrt-passwall2" target="_blank" rel="noopener noreferrer">GitHub 官方仓库</a> |
| 27 | Nikki (luci-app-nikki) | OpenWrt | Mihomo | 新一代 OpenWrt Mihomo LuCI 插件 | 开源免费 | <a href="https://github.com/nikkinikki-org/OpenWrt-nikki" target="_blank" rel="noopener noreferrer">GitHub 官方仓库</a> |
| 28 | HomeProxy | OpenWrt / ImmortalWrt 环境 | sing-box | 原生集成 firewall4 与 sing-box | 开源免费 | <a href="https://github.com/immortalwrt/homeproxy" target="_blank" rel="noopener noreferrer">GitHub 官方仓库</a> |

更细致的客户端平台过滤与兼容性对比，可随时进入 [客户端大全](/clients/) 与 [客户端兼容性矩阵](/compatibility/) 检索。

---

## 四、六大平台手把手分步接入指南（可逆配置流）

无论您使用哪种设备，核心操作逻辑都可以概括为 **清理旧代理冲突 → 获取正版安装 → 导入订阅 → 选定节点并打开接管开关** 。下面按六大系统逐一拆解细节与一键回退操作。

### 1. Windows 桌面端（推荐 Clash Verge Rev 或 v2rayN）

Windows 用户的最大痛点在于浏览器代理插件冲突、杀毒软件拦截本地端口，以及命令行工具忽略系统代理。

1. **清理前置环境**：如果您此前安装过浏览器扩展（如 SwitchyOmega）或其他 VPN 工具，请先将扩展模式改为「直接连接」或暂时禁用，避免端口抢占。
2. **下载官方包**：前往 GitHub 官方发布页下载对应架构的安装包（常见 64 位系统选择 `x64-setup.exe`；若使用骁龙 ARM 笔记本则选 `arm64`）。详细图文与版本细节可参考 [Clash Verge Rev 专题教程](/clients/clash-verge-rev/) 。
3. **导入与更新订阅**：
   - 登录机场面板，点击 **复制 Clash 订阅链接** （若用 v2rayN，则视内核复制通用订阅或 Clash 链接）。
   - 打开 Clash Verge Rev，进入左侧 **订阅（Profiles）** 栏，将地址粘贴到顶部输入框后点击 **导入（Import）** 。
   - 导入成功后点击一下该配置卡片，确保卡片边框高亮变为当前生效配置。
4. **选节点与开启代理**：
   - 进入 **代理（Proxies）** 页面，确保顶部模式为 **Rule（规则）** ，不要上来就选 Global。
   - 展开策略组，点击延迟测试图标，挑选延迟适中且倍率为 `1x` 的香港、新加坡、日本或美国节点。
   - 回到 **设置（Settings）** 页面，打开 **系统代理（System Proxy）** 开关。
5. **按需启用 TUN（虚拟网卡）**：如果浏览器已经能访问目标网站，但终端 `git clone` 、Cursor、VS Code 或游戏加速器仍然超时，可点击 **安装服务模式（Service Mode）** 后开启 **TUN 模式** 。
6. **一键回退路径**：如果开启后导致国内办公网页变慢或公司内网连不上，依次关闭 **TUN 模式** 与 **系统代理** 开关，Windows 网络设置会自动恢复为系统默认直连状态。

### 2. macOS 桌面端（推荐 Clash Verge Rev、FlClash、SFM 或 Surge Mac）

macOS 端主要需留意 Apple Silicon（M1/M2/M3/M4）与 Intel 芯片架构区分，以及系统的安全授权弹窗。

1. **区分芯片安装包**：点击屏幕左上角苹果图标 →「关于本机」，确认是 Apple 芯片（下载 `aarch64` / `arm64` 版 `.dmg`）还是 Intel 芯片（下载 `x64` / `x86_64` 版 `.dmg`）。
2. **解决“无法验证开发者”提示**：开源软件若未购买苹果年度签名，首次双击可能会提示无法打开。请前往 **系统设置 → 隐私与安全性** ，向下滚动看到拦截提示后点击 **仍要打开** 即可（切勿为运行未知破解软件而手动关闭全局 SIP 系统完整性保护）。
3. **导入订阅与授权系统代理**：导入方式与 Windows 一致。首次开启「系统代理」或「TUN 模式」时，macOS 会弹出输入开机密码（或指纹 Touch ID）窗口，用于写入网络代理配置或安装 `utun` 虚拟网卡权限。
4. **验证效果与回退**：在系统「网络」设置中，可以看到 Wi-Fi 或有线网卡的「代理」下自动勾选了网页代理（HTTP）与安全网页代理（HTTPS）。关闭客户端开关或完全退出软件时，系统代理会自动撤销；若软件异常崩溃导致断网，可手动进入「系统设置 → 网络 → 当前网络 → 详细信息 → 代理」把里面的代理开关全部关掉即可瞬间恢复。

### 3. Android 移动端（推荐 FlClash、CMFA、v2rayNG 或 SFA）

Android 端的核心机制是调用系统自带的 **VPNService 接口** 接管全机流量，因此存在两个独有规则：

1. **单 VPN 通道互斥**：Android 系统同一时刻只允许一个 App 占用 VPN 图标（状态栏顶部钥匙或 VPN 标志）。若您同时开着公司 VPN、广告拦截 VPN（如 AdGuard 本地 VPN 模式）与机场客户端，后者启动会直接挤掉前者，或者导致连接瞬间闪断。
2. **防止国产系统杀后台**：小米（HyperOS）、华为（HarmonyOS）、OPPO（ColorOS）、vivo（OriginOS）等系统默认会在锁屏几分钟后冻结后台进程，造成“手机亮屏可用、息屏五分钟就断流”。建议在手机「设置 → 应用管理 → 电池优化」中，将代理客户端设为 **无限制 / 允许后台高耗电与自启动** ，并在最近任务界面向下锁定卡片。
3. **分应用代理（白名单/黑名单）**：CMFA、v2rayNG、FlClash 等均支持「分应用代理」。建议把国内网银、外卖、地图、本地视频 App 排除在代理之外，既能防止触发金融风控，也能避免误走代理消耗流量。
4. **一键回退**：下拉手机控制中心或进入客户端主界面点击停止连接，状态栏 VPN 图标消失即代表 100% 恢复运营商原生直连。

### 4. iOS / iPadOS 移动端（Shadowrocket、Stash、Quantumult X、SFI 等）

Apple 移动端的生态特点是 **工具集中在非国区 App Store，且软件本身大多独立收费** 。

1. **账号与安全隔离原则**：
   - 不要在 iPhone 主界面「设置」顶部的 **iCloud 账户** 中登录他人分享的外区 Apple ID（一旦被远程锁机或同步通讯录后果严重）。
   - 正确做法是仅打开 **App Store 图标** → 点击右上角头像 → 滑到底部退出当前账号 → 登录您本人注册或妥善保管的非国区 Apple ID 下载已购正版客户端，下载完成后立即切回日常使用的国区 App Store 账号即可，已安装的软件不会受影响。
2. **常见客户端匹配建议**：
   - **Shadowrocket（小火箭）**：支持链接格式最广（通用节点、Base64、Clash、SS/Trojan/VLESS/Hy2），新手通用性极强。导入时复制订阅地址打开小火箭，通常会自动弹窗提示导入；或点击右上角 `+` 号，类型选择 `Subscribe` 粘贴 URL 保存。
   - **Stash**：直接原生兼容 Clash YAML 配置文件，适合桌面端已经习惯 Clash 规则的用户。
   - **SFI（sing-box） / Streisand**：若在官方商店免费试用或需要原生 sing-box 特性可考虑，但需核对机场是否输出对应格式。
3. **全局路由与后台保活**：在 Shadowrocket 中，首页「全局路由（Global Routing）」默认请保持为 **配置（Config）** （即规则分流），切勿长期挂在「代理（Proxy）」全局模式。
4. **一键回退**：在客户端首页关闭顶部主开关，或在 iPhone「设置 → 通用 → VPN 与设备管理」中关闭对应 VPN 配置，即可即时回退直连。

### 5. Linux 桌面与终端（Clash Verge Rev、v2rayA、sing-box）

Linux 用户多数面对的是命令行终端、Docker 拉取与服务器开发场景：

1. **桌面环境**：Ubuntu / Fedora / Arch 等桌面用户可以直接使用 Clash Verge Rev 或 FlClash，开启 TUN 模式后即可直接覆盖终端流量，无需繁琐地每个 Shell 配置 `export http_proxy`。
2. **无桌面/服务器/网关环境**：推荐使用 **v2rayA**（提供本地 Web 管理面板，默认端口 `2017`，通过浏览器控制透明代理与节点切换）或原生 **sing-box** `systemd` 服务。
3. **环境变量与内核避坑**：若仅开启系统 HTTP 代理而非 TUN 模式，请在终端确认 `echo $http_proxy` 与 `echo $https_proxy` 是否正确指向客户端监听端口（如 `127.0.0.1:7897`）；使用 `sudo apt` 或 `docker pull` 时注意 `sudo` 默认会清空用户环境变量，导致“普通用户 `curl` 通了，但 `sudo apt` 不通”，此时需开启客户端 TUN 模式或配置 daemon 代理。
4. **一键回退**：停止对应的 `systemd` 服务（如 `systemctl stop v2raya`）或取消终端代理环境变量（`unset http_proxy https_proxy all_proxy`）即可立即恢复系统原生网络栈。

### 6. OpenWrt 软路由（OpenClash、PassWall2、Nikki、HomeProxy）

软路由能够让客厅电视、游戏机、平板在不安装任何客户端的情况下统一接入规则分流，但也是新手最容易“改断全屋网络”的高门槛环境。

<div class="xj-box-decision">

**OpenWrt 安装前 4 项强制核查（未核实请勿直接刷包）**

1. **CPU 架构与包格式**：通过 `uname -m` 或路由器系统信息页面确认架构（如 `x86_64`、`aarch64_cortex-a53`、`mipsel_24kc`），以及包管理器是 `opkg`（`.ipk`）还是新版快照 `apk`。
2. **存储空间余量**：硬路由（如仅 16MB/32MB Flash）极易因 Mihomo 内核 + GeoIP/GeoSite 数据库超过 15MB 而写满 Overlay 分区，导致配置无法保存甚至变砖。推荐仅在至少留有 50MB 以上可用空间的设备（如 x86 软路由、ARM 大容量路由）上部署。
3. **防火墙底座区分**：OpenWrt 22.03 及以后版本默认使用 **firewall4 (nftables)** ，不再原生使用老旧的 iptables。OpenClash 新版、Nikki 与 HomeProxy 对 nftables 适配更好；老旧固件则需确认内核模块是否匹配。
4. **旁路由 vs 主路由故障隔离**：新手建议把 OpenWrt 作为 **旁路由** 或先在独立测试口调试，不要一上来就替换全家唯一光猫拨号主路由。

</div>

**OpenWrt 物理级一键回退方案**：一旦配置 OpenClash 或 PassWall2 后导致全屋设备连国内网站都打不开，最快的物理回退方式不是反复瞎改防火墙，而是：登录路由器 LuCI 后台直接点击插件的「停用 / 关闭运行」；若连后台都进不去，直接在电脑或手机 Wi-Fi 高级设置中把 **网关和 DNS 暂时手动改回光猫或主路由 IP** （例如 `192.168.1.1`），全屋即可立刻恢复直连上网，再从容排错。

---

## 五、代理模式、分流规则与流量倍率实战策略

导入配置只是第一步，真正决定使用体验稳定与否、套餐流量够不够用一整个月的，是以下三个核心设置。

### 1. 三大工作模式决策对比表

| 模式名称 | 流量流向机制 | 国内网站速度 | 境外 AI/流媒体 | 流量消耗评估 | 适用场景建议 |
|---|---|---|---|---|---|
| **Rule（规则分流）** | 国内域名/IP 直连，境外/指定名单走节点 | 快（不绕路） | 正常（依规则命中） | **最省流量** （国内流量不扣机场额度） | **95% 日常场景首选默认模式** |
| **Global（全局代理）** | 几乎全部流量强制转发至当前选定的单个节点 | 变慢（国内请求去境外绕一圈） | 可用 | **极高风险** （系统更新/网盘同步全计费） | 仅用于排查某 Cold 域名是否漏出规则，排完立即切回 Rule |
| **Direct（直连模式）** | 全部流量跳过代理节点，直接由本地宽带发出 | 原生直连 | 无法访问受限服务 | 0 消耗 | 临时调试、网银安全操作、或判断本地网络本身是否断网 |

### 2. 系统代理（System Proxy）vs TUN 虚拟网卡模式

很多新手经常困惑：两者到底开哪一个？

- **系统代理（System Proxy）**：相当于在操作系统里贴一张“公告牌”，告诉 Chrome、Edge、Safari 等主动读取系统设置的软件“请把请求交给 `127.0.0.1:7897`”。优点是 **轻量、不改底层路由表、几乎不与公司内网冲突** ；缺点是 **终端命令行、部分游戏客户端、桌面端软件如果无视系统设置，就不会走代理** 。
- **TUN 模式（虚拟网卡）**：直接在系统网络层虚拟出一张网卡，拦截所有经过操作系统的数据包。优点是 **全局程序无缝接管，不需要每个软件单独配代理** ；缺点是 **需要管理员/root 权限，且容易与企业 VPN（如 EasyConnect/Cisco AnyConnect）、Docker 网桥或虚拟机网络产生路由表抢占** 。
- **实用口诀**：日常仅用浏览器与常规 App 时，开 **系统代理 + Rule 模式** 足矣；遇到终端或特定桌面软件死活连不上时，再临时开启 **TUN 模式** ；用完或遇到内网冲突，随手关掉 TUN 即可。

### 3. 流量倍率与 7 项实用省流量技巧

在部分机场的节点列表中，您可能会看到节点名称末尾标注着 `×1`、`×1.5`、`×2` 甚至 `×5`、`×10`。这意味着通过该节点传输 1GB 数据，后台会扣除 `1GB × 倍率` 的套餐流量。在选机场收录的档案中，光速云（极速版）明确标注全节点 `1x`，星岛梦资料记载为 `1 倍流量`，而多数未在公开参数中统一注明倍率的品牌，导入订阅后务必在客户端节点名称中亲自核对！

<div class="xj-box-checklist">

**新手必学 7 项省流量与保稳技巧**

1. **锁定 `1x` 节点做主力**：仅在普通节点维护或需要特定冷门解锁时，才临时使用高倍率节点，用完立刻切回 `1x` 节点。
2. **管住后台自动更新与云同步**：Windows Update、macOS 系统更新、Steam 游戏更新、OneDrive / iCloud 云盘同步若不小心被 TUN 或 Global 模式接管，一夜就能跑掉几十上百 GB 流量。建议在大文件更新前先关闭 TUN 或切到 Direct 模式。
3. **调整流媒体默认画质**：YouTube 或 Netflix 在 4K 分辨率下每小时可能消耗 5GB–7GB 流量；手机端或笔记本小屏幕观看时设为 1080p，每小时通常仅需 1.5GB–2.5GB。
4. **控制订阅自动更新频率**：建议在客户端设置每 24 小时自动更新一次即可，或改为需要时手动更新。过于频繁拉取订阅不仅无益，若恰好撞上机场维护还会覆盖掉原本可用的节点缓存。
5. **更新订阅前先断代理**：如果遇到订阅一直转圈更新失败，先关掉客户端的「系统代理」和「TUN」，用本地直连网络点击更新订阅，成功率最高。
6. **避免把测速当作日常操作**：每次对几十上百个节点执行全量下载测速（Speedtest），本身就是在真实下载测试文件、实打实消耗套餐流量的！日常选节点只需要使用轻量的 **延迟测试（URL Test / Ping）** ，仅在感觉卡顿时再测单节点速率。
7. **给浏览器与 AI 工具单独分组**：在支持策略组的客户端（如 Clash / Stash）中，可以把 OpenAI / Claude 等策略组固定指向新加坡、日本或美国节点，把日常高速浏览策略组指向香港或台湾节点，互不干扰。

</div>

---

## 六、不同用户群体的起步配置方案对照（可复制落地）

为了帮助您把以上教程直接转化为可执行的购买与配置动作，下表基于选机场真实档案数据给出三类典型起步算例（所有价格均为资料记录实付额，非性能排名）：

<div class="xj-box-math">

| 用户画像与典型月流量 | 推荐计费结构与真实样本参考 | 推荐客户端组合 | 分流与日常操作策略 |
|---|---|---|---|
| **轻度查询与 AI 对话新手**（月耗 30–60GB） | 优先月付试错 1 个月（如 18 元 100GB 级极连云、18 元 110GB 级光年梯或 19 元 100GB 无忧链接），稳定后再评估年付档（如光速云轻量版 **99 元/年・69GB/月** 折合 8.25 元/月，或飞猫云学生版 **84 元/年・50GB/月** ） | 零折腾选官方自研端；通用订阅选 Windows/macOS Clash Verge Rev + Android FlClash + iOS Shadowrocket | 默认 **Rule 模式 + 系统代理** ；AI 工具单独切新加坡/日本/美国节点 |
| **跨境办公与日常流媒体**（月耗 150–300GB） | 直接匹配主流月付中大流量档（如光速云极速版 **25 元/月・168GB** 且全节点 1x、微风网络乘风 **27 元/月・200GB**、Roxi VIP **18.75 元/月・300GB** 限 3 台同时在线） | 桌面 Clash Verge Rev / v2rayN + 移动端 CMFA / Stash | 保持 1x 节点主力；开发工具启用按需 **TUN 模式** ；每月检查重置日 |
| **低频备用或跨月不固定用量**（几个月才用一次） | 不买包月浪费，选择 **一次性不限时流量包** （如光速云 147 永久 **147 元・247GB**、无忧链接 **108 元・100GB**、星岛梦 **100 元・100GB**、暮光加速 **219 元・150GB** ） | 单机按需打开客户端，用完关闭 | 注意“不限时”指服务存续期内流量不过期，且注意定期更新订阅同步最新节点池 |

</div>

如果您在执行上述任何一步操作时遇到连不上、超时、DNS 异常或 AI 地区风控提示，请立即停止盲目更改系统底层设置，直接跳转 [规则式网络故障排查台](/diagnostics/) 按顺序执行单步可逆检查。

---

## 七、常见问答（AEO）

### Q1. 第一次购买机场服务，应该先买自研客户端还是第三方订阅套餐？
若您希望下载登录后一键连接且不想研究 YAML 或 JSON 配置，可优先选择提供官方自研客户端的品牌；若您同时使用 Windows、macOS、Android、iOS 或 OpenWrt 软路由并希望统一管理多份订阅，建议优先核对套餐是否支持 Clash 或通用第三方订阅后再下单。

### Q2. 为什么不能把个人机场订阅地址粘贴到来历不明的在线订阅转换网站？
机场订阅 URL 中通常包含个人专属认证 Token，任何拿到该链接的人都可以拉取您的全部节点并消耗您的流量配额，部分不良转换站还可能留存日志或替换恶意中转节点。如需转换格式，应优先使用本地离线客户端内置解析功能或品牌官方后台提供的对应格式链接。

### Q3. 客户端软件下载费用包含在机场订阅价格里吗？
不包含。代理客户端软件与机场订阅服务属于独立实体。Windows、macOS、Android 与 Linux 平台主流开源客户端多可免费获取，但 iOS 端如 Shadowrocket、Stash、Quantumult X、Surge 等需要在对应地区 App Store 独立付费购买，具体以商店页面实时定价为准。

### Q4. 更新订阅总是失败或超时，最常见的原因是什么？
最常见原因有四类：本地已经开启了其他代理导致嵌套拉取死循环、当前所购套餐未开放第三方订阅格式、机场订阅托管域名在当前网络下解析异常、或订阅已过期被服务端停用。标准处理顺序是先关闭系统代理与 TUN，在原生网络下重试一次并核对后台订阅状态。

### Q5. Rule 规则模式、Global 全局模式和 Direct 直连模式有什么本质区别？
Rule 规则模式依据本地规则集判断国内直连、境外走代理，兼顾国内访问速度与流量节约；Global 全局模式强制所有流量走代理节点，容易在系统或网盘更新时迅速耗光流量；Direct 直连模式关闭代理转发，相当于临时让客户端退化为直连状态。

### Q6. 为什么浏览器已经可以访问境外网页，但命令行 Git、终端或桌面 AI 应用依然连不上？
因为许多命令行工具与桌面客户端默认不读取操作系统的 HTTP 系统代理设置。解决方法是在桌面客户端中以管理员或 root 权限临时开启 TUN 虚拟网卡模式，接管系统底层流量；若开启后影响公司内网或局域网设备，关闭 TUN 即可立即回退。

### Q7. 节点倍率 1x、2x、5x 对实际可用流量有什么影响？
节点倍率代表流量计费乘数。使用 1x 节点下载 10GB 文件扣除 10GB 额度；若误选 2x 节点则扣除 20GB，5x 节点则扣除 50GB。建议日常大流量下载或高画质视频观看优先筛选明确标注 1x 倍率的常规节点。

### Q8. 在 Apple iOS 设备上找不到 Shadowrocket 或 Stash 怎么办？
国区 App Store 通常不上架代理类网络工具。使用这类软件需准备非国区 Apple ID 登录 App Store 下载，且须由用户自行核对软件授权价格与版本兼容性；切勿使用网络上他人公开共享的 Apple ID 登录 iCloud 或下载来路不明的企业签名包。

### Q9. OpenWrt 软路由安装 OpenClash 或 PassWall2 前必须核对哪些硬件指标？
必须先核对路由器 CPU 架构（如 x86_64、aarch64、mipsel）、Flash 剩余存储空间、内存容量以及固件防火墙底座（iptables 还是基于 nftables 的 firewall4）。选错内核包或存储爆满可能导致路由器管理后台异常，操作前务必先导出完整系统配置备份。

### Q10. 如何判断自己每个月到底需要 60GB、150GB 还是 300GB 以上的套餐？
若仅用于网页检索、文字类 AI 对话与邮件办公，每月通常在 30GB 至 60GB 以内；若包含常规高清流媒体观看与高频开发文档下载，建议准备 120GB 至 200GB；若涉及 4K 视频、AI 视频素材反复传输或多设备家庭共享，则应参考 300GB 以上月付档位。
