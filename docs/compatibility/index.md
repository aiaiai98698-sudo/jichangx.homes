---
title: 客户端与机场兼容性查询矩阵｜选机场 XuanJichang
shortTitle: 兼容性查询
description: 交互式与全矩阵静态对照：涵盖 VLESS、VMess、Trojan、Shadowsocks、Hysteria 2 五大协议，Mihomo、Xray、sing-box 三大内核，Clash YAML、sing-box JSON、Base64 三类订阅格式，以及 34 家机场第三方订阅兼容现状与专属客户端限制。
schemaType: WebApplication
wide: true
datePublished: "2026-12-11"
dateModified: "2026-12-11"
faqs:
  - q: 机场宣传支持 VLESS 或 Trojan 协议，是否就意味着一定能导入 Clash Verge Rev 或小火箭？
    a: 不一定。协议支持和是否开放第三方订阅链接是两回事。例如 SOGO云、Firefly、全球云均标注使用 VLESS 或 Trojan 协议，但品牌原文明确采用专属客户端登录且不提供订阅链接；快狸亦注明第三方 Clash/Shadowrocket 订阅仅限一次性套餐。
  - q: Clash YAML、sing-box JSON 和 Base64 订阅格式之间有什么本质区别？
    a: Clash YAML 是包含完整节点列表、策略组和分流规则的文本配置文件，主要服务于 Mihomo/Clash 系客户端；sing-box JSON 是 sing-box 内核使用的结构化配置格式；Base64 则多为纯节点 URI 列表编码，导入 v2rayN 或 v2rayNG 后由客户端本地生成路由规则。
  - q: 为什么有些老旧客户端导入机场订阅后会提示协议不支持或节点空白？
    a: 常见原因是机场节点已经升级至 VLESS Reality、Hysteria 2 或 Shadowsocks 2022，而用户仍在使用早已停止维护的旧版 Clash for Windows 或老版本手机客户端。更换为基于 Mihomo、新版 Xray-core 或 sing-box 的客户端即可解决。
  - q: 可以把机场的个人订阅链接粘贴到网上的“免费在线订阅转换器”里转换成其他格式吗？
    a: 强烈不建议将带有个人鉴权 token 的真实订阅地址直接粘贴到陌生第三方在线转换网站。订阅链接等同于您的账号通行凭证，在线转换存在节点密钥、剩余流量甚至账户凭据被记录与盗用的风险。如确需转换，应优先选择自带多格式解析的客户端（如 Karing、Hiddify）或本地部署转换工具。
  - q: 隐形人、飞猫云、SOGO云这类主打专属客户端的机场适合哪些用户？
    a: 适合只使用常规 Windows、macOS、Android、iOS 设备且希望“下载账号密码登录后即点即用”的新手用户；但如果您需要在 OpenWrt 软路由挂载 OpenClash，或在桌面端使用 Clash Verge Rev 编写精细自定义分流规则，购买前必须核实其是否真正开放通用订阅入口。
  - q: 为什么在兼容性矩阵中有些品牌或客户端显示为“未知 / 需查阅官方”？
    a: 选机场遵循严格的事实核查红线：凡原始档案、官方仓库或品牌文档中未明确写明协议、核心或第三方订阅政策的条目，一律如实标注为未知或待核实，绝不依据同类软件名称或市场猜测默认推定兼容。
  - q: iOS 端的 Stash、Shadowrocket 和 Quantumult X 能共用同一条 Clash 订阅链接吗？
    a: 不能保证完全一致。Stash 主打 Clash YAML 语法适配；Shadowrocket 既能解析常见订阅节点也能识别部分配置，但规则语法与 Mihomo 不完全相同；Quantumult X 使用专用配置体系，直接套用完整 Clash 策略组和覆写脚本常会出现规则丢失。
  - q: 本矩阵收录的 4 家历史档案品牌（宇宙云、灵动云、浪网、边缘节点）为什么单独隔离标注？
    a: 因为这 4 家品牌在资料库中现行在售与持续运营状态尚未核验，存在信息缺失或已转为历史档案的情况。保留其协议与技术线索仅用于历史比对和学习研究，不列入现行在售推荐名单。
---

# 客户端、平台与内核兼容性查询矩阵

> **Answer-First 核心结论：** 代理软件的真实兼容性并非“装上软件就能连”，而是由 **操作系统及 CPU 架构 → 客户端外壳 → 底层代理内核（Mihomo / Xray / sing-box） → 协议与加密传输参数 → 机场套餐订阅开放权限** 五级串联决定。任何一环出现断点，都会导致配置导入报错、节点列表为空或连接超时。下方既提供交互式 28 款客户端筛选器，也完整输出 **协议 × 内核 × 格式全矩阵** 与 **34 家机场第三方订阅兼容现状静态表**，所有未在官方源或品牌文档中明确记载的字段均严格标注为「未知 / 待核实」，不作假定支持。

<CompatibilityExplorer />

---

## 01｜五级串联兼容判定模型

消费者在购买前或排错时，建议严格按照以下五级自上而下核验，避免把“机场协议名”直接当成“我手头客户端一定可用”：

1. **第一级：操作系统与 CPU 架构**：桌面端区分 Windows（x64 / arm64）、macOS（Apple Silicon arm64 / Intel x64）、Linux（deb / rpm / AppImage）；软路由区分 OpenWrt 固件分支（如 ImmortalWrt）、内核版本（如 Nikki 要求 OpenWrt >= 24.10 与 firewall4）及 ARM64/AMD64/MIPS 架构。
2. **第二级：客户端外壳与授权状态**：开源客户端大多免费，而苹果 App Store 生态的多款工具（Shadowrocket、Stash、Quantumult X、Surge 5、Potatso）及 Surge Mac 属于独立商业付费软件，购买机场流量并不包含客户端软件授权；此外须避开已归档项目（如 NekoBox for Android 已于 `2026-11-21` 归档）。
3. **第三级：底层代理内核（Core Engine）**：决定软硬件到底能解包哪些协议与规则集。主流现代内核只有三大阵营：**Mihomo（原 Clash.Meta）**、**Xray-core** 与 **sing-box**。
4. **第四级：协议家族与传输/加密参数**：即便同一协议名称，具体传输层参数（如 VLESS 是否搭配 Reality/XTLS-Vision、Shadowsocks 是否启用 SS2022 加密、Hysteria 1 代还是 Hysteria 2）仍要求内核版本达到对应最低要求。
5. **第五级：机场套餐的第三方订阅权限**：这是最容易踩坑的一环！**机场服务端跑了 VLESS，不等于它会把订阅链接发给你导入第三方客户端**；部分品牌仅限自研客户端登录，还有品牌将第三方订阅限定在特定一次性套餐中。

---

## 02｜协议 × 内核 × 配置格式 全矩阵静态参考表

### 1. 五大主流协议与三大开源内核兼容性矩阵

| 协议家族 | 关键传输与加密特征 | Mihomo（原 Clash.Meta） | Xray-core | sing-box | 消费端与网络环境兼容提醒 |
|---|---|---|---|---|---|
| **VLESS** | 轻量无状态，常配合 TLS / XTLS-Vision / Reality 伪装 | 支持（含 Reality 与主流传输层） | 上游原生主力支持（新特性最快落地） | 原生支持（含 Reality 与 Vision） | 停更的旧版原版 Clash 不支持 VLESS Reality；须使用现代内核客户端 |
| **VMess** | V2Ray 传统加密协议，需校验 AlterID 与本地时钟 | 全面支持 | 上游原生支持 | 原生支持 | 本地设备系统时间与服务器误差若大于 90 秒会导致全部节点握手失败 |
| **Trojan** | 基于标准 TLS 特征模拟 HTTPS 握手 | 全面支持 | 原生支持 | 原生支持 | 兼容性最广；但须注意各客户端对自签证书或 SNI 字段的严格程度 |
| **Shadowsocks (SS)** | 含传统 AEAD 加密与新版 SS2022（`2022-blake3-*`） | 支持 AEAD 与主流 SS2022 | 支持 AEAD 与 SS2022 | 原生支持（含多路复用扩展） | 若机场启用 SS2022 新加密套件，数年前的老旧客户端将无法解码 |
| **Hysteria 2** | 基于 QUIC（UDP）传输的高速拥塞控制协议 | 支持（须较新版 Mihomo 内核） | **不支持**（Xray 生态定位不含 Hy2） | 原生支持（SFA/SFI/SFM/Karing 等） | 1）切勿用纯 Xray 内核（如仅 Xray 核心配置）尝试跑 Hy2；2）部分校园网与晚高峰运营商存在 UDP QoS 限速 |

### 2. 三大主流订阅与配置格式差异对照

| 配置格式 | 文件形态与核心内容 | 原生适配客户端代表 | 格式互转与兼容性边界 |
|---|---|---|---|
| **Clash YAML（`.yaml`）** | 包含 `proxies`（节点）、`proxy-groups`（策略组）、`rules`（分流规则）与 `dns` 的完整声明式文本 | Clash Verge Rev、FlClash、Clash Mi、Clash Party、CMFA、OpenClash、Nikki、Stash、Potatso（商店资料称兼容 Mihomo） | **并非 100% 通用：** Stash、Quantumult X 或 Karing 对部分 Mihomo 专属高级字段或 `.mrs` 二进制规则集语法支持程度存在差异；不可将全部 Clash YAML 视为跨软件完全等同 |
| **sing-box JSON（`.json`）** | 严格 JSON Schema，按 `inbounds`、`outbounds`、`route`、`dns` 与 `.srs` 规则集组织 | SFA（Android）、SFI（iOS）、SFM（macOS）、sing-box for Desktop、HomeProxy、PassWall2 / v2rayN（核心层） | 国内多数中小机场面板仍以 Clash YAML 和通用 Base64 为主，提供原生 sing-box JSON 订阅的机场尚属少数，常需使用 Karing 或 Hiddify 进行本地适配解析 |
| **Base64 / 节点 URI 列表** | 多行 `vless://`、`vmess://`、`trojan://`、`ss://`、`hy2://` 链接经 Base64 编码聚合 | v2rayN、v2rayNG、v2rayA、Shadowrocket、Streisand、OneClick、Hiddify | 只传递“节点参数”，**不包含复杂策略组与分流规则**；导入后需由客户端本地自带规则（如绕过大陆 IP/域名）执行分流 |

<div class="xj-box-risk">
<strong>安全警示：拒绝陌生“在线订阅转换网站”</strong><br>
很多用户因为买到的机场只提供了 Base64 或 Clash 订阅，习惯在搜索引擎找一个网页版的“在线订阅转换”，把自己的个人订阅链接粘贴进去转成其他格式。请务必注意：您的个人订阅 URL 包含鉴权密钥，一旦粘贴到未经审计的陌生服务器，对方即可完整读取您的节点列表、账户流量甚至后台信息。如需跨格式使用，请优先使用本身支持多格式的本地开源客户端（如 v2rayN、Hiddify、Karing），或参考开源工具自行在本地设备运行转换。
</div>

---

## 03｜34 家机场第三方订阅兼容与专属客户端现状全表

下表严格基于 `data/brands.json`、`data/entitlements.json` 及本站 34 家品牌独立档案逐一核对整理，完整呈现现行 30 家品牌与 4 家历史档案的客户端兼容现状。**核心判读口径：只有品牌文档明确开放的才列为记录支持，原文注明不提供或限制套餐的均显式警告，未披露的保留未知/需官网核对状态。**

| 序号 | 品牌名称（站内档案） | 档案状态 | 线路与协议记录 | 自研专属端 | 第三方订阅兼容现状与关键限制提示 |
|---:|---|---|---|---|---|
| 01 | <a href="/brands/guangsuyun/">光速云</a> | 现行收录（推荐 #01） | IEPL / IPLC；VLESS（08-19 图池含 SS/VLESS/AnyTLS） | 有自研端 | **支持第三方订阅**：资料明确记录支持 Clash、Shadowrocket 等第三方导入；全平台兼容度较高 |
| 02 | <a href="/brands/twilight/">暮光加速</a> | 现行收录（推荐 #02） | BGP 智能调度；具体协议未统一公布 | 无自研端记录 | **状态未知 / 待核对**：原清单列支持五大平台多设备在线，但未明确写明 Clash/通用订阅出口，不可凭“全平台”宣传默认推断 |
| 03 | <a href="/brands/flycat/">飞猫云</a> | 现行收录（推荐 #03） | 亚太及欧美节点；具体线路与协议未统一标注 | 有专属端 | **须下单前核实**：主文案强调“专属客户端下载登录即用、不用配订阅，不默认兼容 Clash”，但部分结构化权益字段记录支持第三方订阅，存在口径差异 |
| 04 | <a href="/brands/breezenet/">微风网络</a> | 现行收录（推荐 #04） | IEPL；VLESS | 无自研端记录 | **状态未知 / 待核对**：原清单未统一明确具体第三方客户端名单与订阅格式，购买前需先确认 Clash YAML 入口 |
| 05 | <a href="/brands/dalaoyun/">大佬云</a> | 现行收录（推荐 #05） | IEPL；VLESS | 有自研端 | **支持第三方订阅**：资料记录自研客户端 + 第三方订阅导入（Clash / Shadowrocket 等） |
| 06 | <a href="/brands/xingdaomeng/">星岛梦</a> | 现行收录（推荐 #06） | IEPL；1 倍流量；具体协议未统一给出 | 无自研端记录 | **状态未知 / 待核对**：资料强调不限设备与多平台，但未明确通用订阅格式与具体客户端清单 |
| 07 | <a href="/brands/jilianyun/">极连云</a> | 现行收录（推荐 #07） | IEPL；资料/标签记录 VLESS（部分清单未明） | 有自研端 | **部分记录待核实**：资料称“自研客户端 + 支持第三方客户端”，但具体支持的订阅格式与软件清单未明 |
| 08 | <a href="/brands/speedworld/">速界</a> | 现行收录（推荐 #08） | IEPL；VLESS | 有自研端 | **支持第三方订阅**：资料记录自研客户端 + 第三方订阅导入（Clash / Shadowrocket 等） |
| 09 | <a href="/brands/invisible/">隐形人</a> | 现行收录（推荐 #09） | IPLC / 直连；协议未标注 | 有专属端 | **强冲突警示（慎用第三方）**：品牌原文明确“专属客户端下载登录即用，不提供订阅链接”；虽有结构化字段标记支持，**软路由与 Clash 用户切勿默认下单** |
| 10 | <a href="/brands/u1s1/">U1S1</a> | 现行收录（推荐 #10） | IPLC；具体协议未统一标注 | 无自研端记录 | **状态未知 / 待核对**：资料记录不限设备同时连接，未披露具体订阅格式及第三方客户端名单 |
| 11 | <a href="/brands/weitu/">唯兔云</a> | 现行收录（推荐 #11） | IPLC；Trojan（08-11 截图显 SS） | 无自研端记录 | **状态未知 / 待核对**：原清单未明确写明第三方订阅地址或专属端形态，建议先月付确认 |
| 12 | <a href="/brands/guangnianti/">光年梯</a> | 现行收录（推荐 #12） | IEPL；VLESS | 有自研端 | **支持第三方订阅**：资料记录自研客户端 + 第三方订阅导入（Clash / Shadowrocket 等） |
| 13 | <a href="/brands/kuaili/">快狸</a> | 现行收录（推荐 #13） | 内网穿透专线；VLESS | 有自研端 | **套餐限制警示**：品牌原文明确 **Clash 与 Shadowrocket 仅限一次性订阅**，而目前价目表仅列 5 档月付 + 1 档年付（缺一次性价格表），月付不可默认通用 |
| 14 | <a href="/brands/ermaoyun/">二猫云</a> | 现行收录（推荐 #14） | IEPL；VLESS | 有独家定制端 | **状态未知 / 待核对**：资料强调配备独家定制客户端，是否同时向所有档位开放第三方订阅尚未明确 |
| 15 | <a href="/brands/roxi/">Roxi</a> | 现行收录（推荐 #15） | IEPL；协议未统一公布 | 无自研端 | **支持第三方订阅（含路由器）**：资料明确 VIP 支持 3 台、SVIP 支持 5 台设备同时在线（均包含路由器），支持 Clash / Shadowrocket 等第三方订阅 |
| 16 | <a href="/brands/xiaoming-cloud/">小明 Cloud</a> | 现行收录（#16） | 内网穿透专线；VLESS | 无自研端 | **支持第三方订阅**：明确记录支持 Clash、Shadowrocket 等第三方订阅导入 |
| 17 | <a href="/brands/worryfree/">无忧链接</a> | 现行收录（#17） | 直连；07-18 截图显 VLESS | 有专属端 | **须核实差异**：主文案强调“专属客户端下载登录即用、不用折腾订阅”，权益汇总记录支持第三方订阅，购买前请确认后台是否下发链接 |
| 18 | <a href="/brands/firefly/">Firefly</a> | 现行收录（#18） | IPLC；VLESS | 有专属端 | **不提供订阅链接（按原文）**：品牌原文明确“专属客户端，下载登录即用（不提供订阅链接）” |
| 19 | <a href="/brands/yuzoucloud/">宇宙云</a> | **历史档案（已隔离）** | 早期 VLESS 资料 | 无记录 | **历史档案不作推荐**：现行在售与运营状态未核验；仅保留历史字段对照 |
| 20 | <a href="/brands/civetnet/">灵猫网络</a> | 现行收录（#20） | 线路与协议原文未明确标注 | 有专属端 | **不提供订阅链接（按原文）**：品牌原文明确“专属客户端下载登录即用，不用导入订阅（不提供订阅链接）” |
| 21 | <a href="/brands/yifanyun/">一翻云</a> | 现行收录（#21） | IEPL；VLESS-Reality / Shadowsocks / Hysteria 2 | 无自研端记录 | **状态未知 / 待核对**：协议支持非常明确（含 Hy2），但订阅格式与第三方开放细节在清单中未完整写明，使用 Hy2 须搭配 Mihomo 或 sing-box 新内核 |
| 22 | <a href="/brands/sogoyun/">SOGO云</a> | 现行收录（#22） | IEPL / BGP；VLESS | 有自研端 | **不提供订阅链接（按原文）**：虽采用 VLESS 且宣称支持四大系统与主流软路由，但正文明确“专属客户端，下载登录即用（不提供订阅链接）” |
| 23 | <a href="/brands/kexinyun/">可信云</a> | 现行收录（#23） | IEPL；VLESS | 无自研端记录 | **部分记录支持**：资料列举“支持第三方客户端”，具体支持的 Clash / Shadowrocket 格式须以后台面板为准 |
| 24 | <a href="/brands/flashleap/">闪跃</a> | 现行收录（#24） | IPLC；VLESS / Trojan | 有专属端 | **不提供订阅链接（按原文）**：品牌原文明确“专属客户端，下载登录即用（不提供订阅链接）” |
| 25 | <a href="/brands/globalcloud/">全球云</a> | 现行收录（#25） | IEPL / IPLC / BGP / 中转；Trojan / Shadowsocks | 有专属端 | **不提供订阅链接（按原文）**：品牌原文明确“专属客户端下载登录即用，不用配订阅（不提供订阅链接）” |
| 26 | <a href="/brands/shandianshu/">闪电鼠</a> | 现行收录（#26） | IEPL；VLESS | 有自研端 | **支持第三方订阅**：资料记录自研客户端 + 第三方订阅导入（Clash / Shadowrocket 等）；注：缺完整年付总价 |
| 27 | <a href="/brands/yunjiexian/">云界线</a> | 现行收录（#27） | IEPL；VLESS | 有自研端 | **支持第三方订阅**：资料记录自研客户端 + 第三方订阅导入（Clash / Shadowrocket 等）；注：缺完整年付总价 |
| 28 | <a href="/brands/liulianyun/">榴莲云</a> | 现行收录（#28） | IEPL；协议未统一公布 | 有自研端 | **支持第三方订阅**：资料记录自研客户端 + 第三方订阅导入（Clash / Shadowrocket 等）；因协议未明，建议搭配多协议现代客户端并月付测试 |
| 29 | <a href="/brands/shenxing/">神行加速</a> | 现行收录（#29） | IEPL；VLESS | 有自研端 | **支持第三方订阅**：资料记录自研客户端 + 第三方订阅导入（Clash / Shadowrocket 等）；注：缺完整年付总价 |
| 30 | <a href="/brands/huanqiuti/">环球梯</a> | 现行收录（#30） | IEPL；VLESS | 有自研端 | **支持第三方订阅**：资料记录自研客户端 + 第三方订阅导入（Clash / Shadowrocket 等）；注：缺完整年付总价 |
| 31 | <a href="/brands/tiziyun/">梯子云</a> | 现行收录（#31） | IEPL；VLESS | 有自研全平台端 | **支持第三方订阅**：自研全平台一键登录 + 支持通用订阅（资料指出比隐形人更灵活）；注：缺完整年付总价 |
| 32 | <a href="/brands/lingdongcloud/">灵动云</a> | **历史档案（已隔离）** | IEPL；VLESS / Trojan | 无记录 | **历史档案不作推荐**：现行在售与运营状态未核验；仅供协议/套餐结构历史研究 |
| 33 | <a href="/brands/wavenet/">浪网</a> | **历史档案（已隔离）** | IEPL；具体协议未明确 | 无记录 | **历史档案不作推荐**：原表存在字段缺失，现行在售状态未核验 |
| 34 | <a href="/brands/edgenova/">边缘节点</a> | **历史档案（已隔离）** | 直连 / IPLC；协议未明确 | 无记录 | **历史档案不作推荐**：现行在售与运营状态未核验 |

---

## 04｜排查兼容性时的三项高频误区与实战核对清单

结合本站故障排查数据，用户在实际使用中最容易陷入以下三项误区：

1. **把“机场支持的协议”直接等同于“开放第三方客户端订阅”**：如上表所示，SOGO云、Firefly、全球云都在资料中列出了 VLESS 或 Trojan/SS 协议，但它们的业务交付方式是绑定自研专属客户端，不提供常规 Clash/Shadowrocket 订阅链接；而快狸则把第三方订阅限定在一次性套餐。如果您的刚需是软路由（OpenClash / Nikki / PassWall2 / HomeProxy）或 Linux 命令行终端，务必优先挑选明确开放 Clash/通用订阅的现行品牌（如光速云、Roxi、小明 Cloud、速界、光年梯等），并先通过月付档实测导入。
2. **忽视客户端版本与内核代差**：在 Windows/macOS 上仍运行数年前停止更新的 Clash for Windows，或者在 Android 上误装了已于 `2026-11-21` 归档的 NekoBox 旧版本，面对如今普及的 VLESS Reality 和 Hysteria 2 节点就会大面积解析失败。解决方式非常直接：前往 [28 款客户端官方入口](/clients/) 升级至基于 Mihomo、Xray 或 sing-box 的活跃开源版本。
3. **混淆客户端免费与收费及多端独立授权**：Windows 和 Android 生态中，Clash Verge Rev、v2rayN、v2rayNG、FlClash、CMFA 等主力软件均开源免费；但在 iOS / macOS 苹果生态中，Shadowrocket、Stash、Quantumult X、Surge 5 与 Potatso 属于 App Store 付费购买或应用内订阅制，Surge Mac 更是在官网独立销售授权且与 iOS 版不自动互通。买机场前务必把这笔独立软件预算计入第一年总成本（可使用 [X-Value 长期消费价值计算台](/tools/value/) 合并测算）。

<div class="xj-box-checklist">
<strong>下单前兼容性五问核对清单：</strong><br>
1. 我要在哪些设备上使用？（若包含 OpenWrt 软路由或无桌面 Linux，直接排除“不提供订阅链接”的纯专属客户端品牌）<br>
2. 目标机场的具体这一档套餐是否开放第三方订阅？（特别核查是否存在如快狸“仅限一次性档”之类的档位限制）<br>
3. 目标机场下发的是 Clash YAML、Base64 URI 还是 sing-box JSON？<br>
4. 我设备上的客户端内核是否已更新到支持 VLESS Reality 与 Hysteria 2 的现代版本？<br>
5. 苹果设备所需的 Shadowrocket / Stash / Surge 等软件商店账号与软件采购预算是否已准备妥当？
</div>

<div class="xj-box-decision">
<strong>四类典型用户的快速配对建议：</strong><br>
• <strong>Windows / macOS + 软路由进阶用户：</strong>优先挑选明确支持第三方订阅的现行品牌（如光速云、Roxi、小明 Cloud、速界、光年梯），桌面搭配 <a href="/clients/clash-verge-rev/">Clash Verge Rev</a> 或 v2rayN，路由器按固件分支选用 OpenClash、Nikki 或 PassWall2。<br>
• <strong>iOS / iPadOS 多协议主力用户：</strong>先在对应地区 App Store 完成 Shadowrocket 或 Stash 授权采购，再选择开放通用订阅链接且支持 VLESS / Trojan 的套餐；若需脚本重写则另行评估 Quantumult X。<br>
• <strong>Android 轻量化多核用户：</strong>避开已归档的 NekoBox，选用活跃维护的 v2rayNG、FlClash 或 CMFA，兼顾低功耗与现代协议解析。<br>
• <strong>零配置开箱即用新手：</strong>若不打算在软路由或定制脚本上折腾，可在确认自身设备系统被覆盖的前提下，评估隐形人、SOGO云、Firefly、灵猫网络等提供一站式登录客户端的品牌，并坚持首月先买月付试错。
</div>

---

## 常见核心问答（AEO）

### Q1. 机场宣传支持 VLESS 或 Trojan 协议，是否就意味着一定能导入 Clash Verge Rev 或小火箭？
不一定。协议支持和是否开放第三方订阅链接是两回事。例如 SOGO云、Firefly、全球云均标注使用 VLESS 或 Trojan 协议，但品牌原文明确采用专属客户端登录且不提供订阅链接；快狸亦注明第三方 Clash/Shadowrocket 订阅仅限一次性套餐。

### Q2. Clash YAML、sing-box JSON 和 Base64 订阅格式之间有什么本质区别？
Clash YAML 是包含完整节点列表、策略组和分流规则的文本配置文件，主要服务于 Mihomo/Clash 系客户端；sing-box JSON 是 sing-box 内核使用的结构化配置格式；Base64 则多为纯节点 URI 列表编码，导入 v2rayN 或 v2rayNG 后由客户端本地生成路由规则。

### Q3. 为什么有些老旧客户端导入机场订阅后会提示协议不支持或节点空白？
常见原因是机场节点已经升级至 VLESS Reality、Hysteria 2 或 Shadowsocks 2022，而用户仍在使用早已停止维护的旧版 Clash for Windows 或老版本手机客户端。更换为基于 Mihomo、新版 Xray-core 或 sing-box 的客户端即可解决。

### Q4. 可以把机场的个人订阅链接粘贴到网上的“免费在线订阅转换器”里转换成其他格式吗？
强烈不建议将带有个人鉴权 token 的真实订阅地址直接粘贴到陌生第三方在线转换网站。订阅链接等同于您的账号通行凭证，在线转换存在节点密钥、剩余流量甚至账户凭据被记录与盗用的风险。如确需转换，应优先选择自带多格式解析的客户端（如 Karing、Hiddify）或本地部署转换工具。

### Q5. 隐形人、飞猫云、SOGO云这类主打专属客户端的机场适合哪些用户？
适合只使用常规 Windows、macOS、Android、iOS 设备且希望“下载账号密码登录后即点即用”的新手用户；但如果您需要在 OpenWrt 软路由挂载 OpenClash，或在桌面端使用 Clash Verge Rev 编写精细自定义分流规则，购买前必须核实其是否真正开放通用订阅入口。

### Q6. 为什么在兼容性矩阵中有些品牌或客户端显示为“未知 / 需查阅官方”？
选机场遵循严格的事实核查红线：凡原始档案、官方仓库或品牌文档中未明确写明协议、核心或第三方订阅政策的条目，一律如实标注为未知或待核实，绝不依据同类软件名称或市场猜测默认推定兼容。

### Q7. iOS 端的 Stash、Shadowrocket 和 Quantumult X 能共用同一条 Clash 订阅链接吗？
不能保证完全一致。Stash 主打 Clash YAML 语法适配；Shadowrocket 既能解析常见订阅节点也能识别部分配置，但规则语法与 Mihomo 不完全相同；Quantumult X 使用专用配置体系，直接套用完整 Clash 策略组和覆写脚本常会出现规则丢失。

### Q8. 本矩阵收录的 4 家历史档案品牌（宇宙云、灵动云、浪网、边缘节点）为什么单独隔离标注？
因为这 4 家品牌在资料库中现行在售与持续运营状态尚未核验，存在信息缺失或已转为历史档案的情况。保留其协议与技术线索仅用于历史比对和学习研究，不列入现行在售推荐名单。
