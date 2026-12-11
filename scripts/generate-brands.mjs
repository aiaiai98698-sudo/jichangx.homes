#!/usr/bin/env node
/**
 * Generate individualized original Markdown review pages for brands 02..34
 * strictly from structured data/*.json + tailored brand-specific research angles.
 * Note: guangsuyun (brand 01) is hand-authored separately at S-grade (11,800+ chars).
 */
import fs from 'node:fs';
import path from 'node:path';

const REPO = process.cwd();
const brands = JSON.parse(fs.readFileSync(path.join(REPO, 'data/brands.json'), 'utf8'));
const plansData = JSON.parse(fs.readFileSync(path.join(REPO, 'data/plans.json'), 'utf8'));
const entitlements = JSON.parse(fs.readFileSync(path.join(REPO, 'data/entitlements.json'), 'utf8'));
const affiliateLinks = JSON.parse(fs.readFileSync(path.join(REPO, 'data/affiliate-links.json'), 'utf8'));
const evidence = JSON.parse(fs.readFileSync(path.join(REPO, 'data/evidence.json'), 'utf8'));
const conflicts = JSON.parse(fs.readFileSync(path.join(REPO, 'data/data-conflicts.json'), 'utf8'));

function cycleLabel(c) {
  return {
    monthly: '月付',
    quarterly: '季付',
    semiannual: '半年付',
    yearly: '年付',
    multiyear: '多年付',
    one_time: '一次性',
    free: '免费档',
    daily: '日/临时',
  }[c] || '周期未知';
}

function escapeYaml(s) {
  return String(s || '').replace(/"/g, '\\"').replace(/\n+/g, ' ').trim();
}

function cleanMdText(s) {
  return String(s || '').replace(/\*\*/g, '');
}

const brandSpecialNotes = {
  twilight: {
    angle: '九档多周期梯度与不限时流量之间的现金流平衡',
    compareWith: '光速云、星岛梦',
    deepDive: '暮光加速在原始档案中共收录 9 档产品，既涵盖常规月付，也提供多付款周期与不限时总流量档位，同时品牌资料重点提及 BGP 智能调度机制。选购时的核心研究点在于：对比不同周期下的折合月均支出，以及确认“不限时”流量包是否允许叠加常规周期套餐使用。',
  },
  flycat: {
    angle: '专属客户端零配置门槛与 84 元学生版条件边界',
    compareWith: '微风网络、隐形人',
    deepDive: '飞猫云在资料中突出专属客户端的一键登录体验与针对学生的 84 元低门槛档位。消费研究需重点区分“专属客户端便利性”与“第三方订阅导入权限”，并核查学生版本是否存在实名/教育邮箱资格校验或节点范围缩小。',
  },
  breezenet: {
    angle: '乘风/破风详细价目与 2026-07-19 试验性 50 节点截图对照',
    compareWith: '飞猫云、光速云',
    deepDive: '微风网络拥有详细的乘风（27元/月 200GB）、破风与清风年付（137元/年 100GB/月）价格体系，且资料包额外留存了一张 2026-07-19 18:38:20 CST 的 50 节点 VLESS 试验性测速截图。该截图同时呈现香港节点较高吞吐与台湾02出现 0.00B、日本05出现 8.00KB 的异常值，直观证明了单次全池测速中节点间差异客观存在。',
  },
  dalaoyun: {
    angle: '“年付约5.6元/月”低预算样本的总价缺失与同质化对比',
    compareWith: '闪电鼠、云界线、榴莲云、环球梯',
    deepDive: '大佬云是极低预算年付梯队中的代表样本之一（资料记载 2024 年运营、年付约 5.6 元/月 60GB/月、IEPL/VLESS、优惠码 dly888）。需特别提醒：原始资料未提供完整多档价表及确切一次性年付总金额，依据数据治理规则，本站严禁反推其实际结账总价，下单前务必核对结账页实付额。',
  },
  xingdaomeng: {
    angle: '九档阶梯、全节点 1 倍率规则与多设备并存条件',
    compareWith: '光速云、暮光加速',
    deepDive: '星岛梦收录 9 档产品（起步 25 元/月 150GB），资料显著强调“全节点 1 倍流量消耗”与多设备支持，并留有 2026-08-11 批次 Shadowsocks 实测截图。对于重度视频与大文件用户，1 倍率计费意味着标称 150GB/300GB 更接近真实可用流量，但仍须分辨“允许导入多设备”与“同时在线并发上限”的差异。',
  },
  jilianyun: {
    angle: '18 元 100GB 档位与光年梯 110GB 的同价位细微取舍',
    compareWith: '光年梯、唯兔云',
    deepDive: '极连云资料标示 18 元/月 100GB、IEPL 专线及自研+第三方客户端双支持，并提及覆盖常见 AI 工具场景；同时存有 2026-08-11 22:46:50 CST 的晚间实测截图。与同为 18 元月付的光年梯（110GB）相比，两者仅差 10GB 月度名义额度，决策应重点转向客户端兼容习惯与晚间时段实测快照细节。',
  },
  speedworld: {
    angle: '25 元 150GB、VLESS 协议与 AI 工具可用性的客观边界',
    compareWith: '光速云、可信云',
    deepDive: '速界在原始资料中明确强调面向 ChatGPT、Claude、Gemini 等 AI 使用场景，但资料本身也罕见地直白提醒“AI 可用性受 IP、地区与平台规则影响，不应承诺永久稳定支持”。这种克制表述与本站 X-Choice 证据理念高度契合；同时拥有 2026-08-11 下午实测图供核验。',
  },
  invisible: {
    angle: '白银/黄金系列价格体系与专属客户端绑定取舍',
    compareWith: '飞猫云、梯子云',
    deepDive: '隐形人提供 9 档定价体系（如白银纪元 24 元/月 144GB），核心产品约束在于更侧重专属客户端体系。对依赖软路由 OpenClash 或习惯 Clash Verge Rev 精细分流的用户而言，购买前必须确认当前套餐是否开放第三方订阅链接。',
  },
  u1s1: {
    angle: '20 元入门包至 1500GB 超大流量档与旧 1000GB 一次性冲突记录',
    compareWith: 'Roxi、光速云',
    deepDive: 'U1S1 具备颇具辨识度的命名体系与大流量跨度（20 元 120GB 至 1500GB 大流量月付），并留存 2026-08-11 22:33:29 CST 实测截图。特别需要关注冲突记录：早先摘要提及的“1000GB 一次性档”在 V2.2 详细表格中并无对应行，因此不可按现行在售一次性档对待。',
  },
  weitu: {
    angle: 'Trojan 协议生态与节假日 14.9 元 / 79.90 元限量款时效区分',
    compareWith: '极连云、二猫云',
    deepDive: '唯兔云共收录 10 条原始价格行（常规 19.90 元/月 150GB 起），特点在于支持 Trojan 协议与拥有 2026-08-11 午后实测图。需要注意的是，表内的 14.9 元月付及 79.90 元限量年付带有明显节假日限时/限量标签，不可视为全年固定常驻价格。',
  },
  guangnianti: {
    angle: '18 元/月 110GB、IEPL 与 VLESS 配置下的 2026-08-11 截图对照',
    compareWith: '极连云、微风网络',
    deepDive: '光年梯资料记录为 18 元/月 110GB/月，支持 IEPL 与 VLESS，留存 2026-08-11 14:38:04 CST 实测截图。因未提供完整多周期价目表（如季付/年付总额），预算评估仅能基于 18 元入门月付口径展开。',
  },
  kuaili: {
    angle: '15 元低门槛月付、第三方订阅“仅限一次性”规则与链接清洗记录',
    compareWith: '唯兔云、飞猫云',
    deepDive: '快狸最大的消费决策差异点在于权利条款限制：**品牌资料明确记录其第三方订阅支持仅限于一次性套餐**，而常规 5 档月付（15 元 50GB 起）及年付 30GB 档则面向自研/限制客户端或周期未完全标明。此外，快狸是 2026-08-11 批次中两家使用 `喵速 4.7.0 / VLESS` 测试界面的品牌之一。',
  },
  ermaoyun: {
    angle: '白猫/橘猫月付（20元130GB）与 89 元年付组合对比',
    compareWith: '光速云、星岛梦',
    deepDive: '二猫云收录 6 档标准产品（如白猫套餐 20 元/月 130GB、橘猫畅玩版 40 元/月 230GB 及 89 元年付体系），兼具定制客户端描述与 2026-08-11 10:45:27 CST 实测截图。其 89 元年付总额在有明确实付金额的年付品牌中具有可核查的对比基线。',
  },
  roxi: {
    angle: 'VIP (3台) / SVIP (5台) 明确同时在线数、免费体验档与 48 小时退款核查',
    compareWith: '光速云、U1S1',
    deepDive: 'Roxi（#15 商业推荐，原始入口 `https://www.roxi123.us/leon`）在套餐权益透明度上颇具研究价值：明确拆分为 VIP（月 18.75 元 / 季 51 元 / 年 180 元，300GB/月，3 台同时在线）与 SVIP（月 37.50 元 / 季 95.62 元 / 年 360 元，800GB/月，5 台同时在线），并设 5Mbps 限速免费档。核心未核验项包括：年付原价基数、邀请码 `leon` 的真实折扣规则、免费档每日额度及“48 小时退款”的具体触发限制。',
  },
  'xiaoming-cloud': {
    angle: '5 元 600GB 超低月价与“365天总流量”口径防误读',
    compareWith: '大佬云、一翻云',
    deepDive: '小明 Cloud 以 5 元/月 600GB 与 7.9 元/月 1500GB 的极端低价大流量数据出现在收录池中，另提供 365 天 600GB 与 2000GB 年包。消费研究最关键的纠偏在于：**365 天 600GB/2000GB 属于全年总流量额度，并非每月 600GB/2000GB**，且该品牌目前缺乏独立实测截图与长期稳定性证据。',
  },
  worryfree: {
    angle: '79 元 MINI、19 元舒心链接与 2026-07-18 测速/御三家解锁双图分析',
    compareWith: '微风网络、光速云',
    deepDive: '无忧链接共收录 7 档产品（舒心链接 19 元 100GB 起，含 79 元 MINI 年档），且在资料包中留有 2026-07-18 的测速图与 YouTube/Netflix/Disney+ 解锁图（非 08-11 manifest 批次）。图面清晰显示多数节点三流媒体解锁但香港01在 YouTube 列标记“送中(CN)”，再次印证逐节点核查的重要性；同时专属客户端与第三方订阅旧汇总存在冲突，兼容需发布前复核。',
  },
  firefly: {
    angle: '26 行多周期价表（Lite/Plus/年付96元）与“按月购买”冲突核对',
    compareWith: 'SOGO云、全球云',
    deepDive: 'Firefly 在原始表格中留存了多达 26 条不同周期记录（包括 Lite 月付 25 元 150GB、年付 96 元等）。V2.2 冲突台账已明确记录其原括号“按月购买”标注与 96 元年付详细表存在口径冲突，实际结算应以真实年付总额为准。',
  },
  yuzoucloud: {
    angle: '历史 96 元年付档案与 2026-08-11 喵速 VLESS 9Gbps 实测留影',
    compareWith: '灵动云、浪网',
    deepDive: '宇宙云在 V2.2 附录 A 中被明确列为**历史档案品牌**，其现行在售与运营状态未经核验，因此本站已停用商业购买 CTA 且不纳入在售价格排行。但其仍保留 2026-08-11 21:04:24 CST 使用喵速 4.7.0 / VLESS 测得的原始 PNG 截图供技术研究与历史溯源。',
  },
  civetnet: {
    angle: '85 元年付、Small/Big 档位对比及旧 19 元摘要历史冲突',
    compareWith: '飞猫云、SOGO云',
    deepDive: '灵猫网络在详细价格表中显示月付 Small 为 25 元 150GB、月付 Big 为 45 元 300GB 及 85 元年付（早先旧摘要中的 19 元记录已留存为历史冲突），同时配有 2026-08-11 18:45:40 CST 实测截图与专属客户端资料。',
  },
  yifanyun: {
    angle: '多协议并存、20 元 150GB 轻享版与 08-11 凌晨时段测速样本',
    compareWith: 'U1S1、闪跃',
    deepDive: '一翻云共收录 8 档套餐（轻享版 20 元/月 150GB、舒享版 35 元/月 350GB 等），资料覆盖三种协议支持描述，并保有 2026-08-11 00:21:30 CST 的凌晨测速截图（注意：凌晨非晚高峰拥塞时段，不可直接推断晚间高峰速度）。',
  },
  sogoyun: {
    angle: '9 档产品梯度、98 元年付及专属客户端兼容取舍',
    compareWith: 'Firefly、飞猫云',
    deepDive: 'SOGO云收录 9 档产品（基础版 25 元/月 150GB、优选版 45 元/月 350GB 及 98 元年付档），带有专属客户端记录与 2026-08-11 18:57:59 CST 傍晚测速截图。适合在 25 元标准档位与专属客户端易用性之间进行横向对照。',
  },
  kexinyun: {
    angle: '25 元 150GB、第三方客户端策略与“日期推断”实测图审慎标注',
    compareWith: '速界、光速云',
    deepDive: '可信云入门资料为 25 元/月 150GB，偏向第三方客户端接入。特别须注意其 2026-08-11 批次截图在 `speedtest-manifest.json` 中被标为 `date-inferred-from-batch-time-visible-in-image`（图内可见 15:32:35 CST，完整日历日期不清晰），本站对此保持严格的证据审慎降级标识。',
  },
  flashleap: {
    angle: '闪动 24 元 150GB、飞跃 44 元 300GB 与 96 元年付活动规则',
    compareWith: '隐形人、全球云',
    deepDive: '闪跃提供 5 档结构清晰的套餐（闪动 24 元/月 150GB、飞跃 44 元/月 300GB 及 96 元年付），暂缺 08-11 批次实测截图，购买核查重点在于活动折扣持续性及官方客户端/订阅导入形式。',
  },
  globalcloud: {
    angle: 'Trojan/Shadowsocks 协议组合、99 元年付与 08-11 批次截图',
    compareWith: '唯兔云、光速云',
    deepDive: '全球云收录 9 档 BGP 智能优化多周期方案（入门 20 元/月 120GB，含 99 元年付选择），同时拥有 2026-08-11 15:50:43 CST 的 Shadowsocks 实测截图，适合对 Trojan/SS 双协议兼容有明确需求的读者对照。',
  },
  shandianshu: {
    angle: '低预算 60GB 年付折算样本与季付优惠核对',
    compareWith: '大佬云、云界线、榴莲云',
    deepDive: '闪电鼠在原始清单中属于“仅提供年付约 5.6 元/月（60GB/月）折算价”的低预算样本，缺少完整年付总金额与独立测速截图，消费决策前需进入结账页确认实际年付金额与季付以上折扣条件。',
  },
  yunjiexian: {
    angle: '低价 60GB 年付参数与双候选注册入口冲突溯源',
    compareWith: '大佬云、闪电鼠、环球梯',
    deepDive: '云界线与大佬云等低预算品牌高度同构（年付折合约 5.6 元/月 60GB/月），且原档案记录了两枚不同邀请码的候选入口链接。因缺完整价格表与实测截图，购买前尤其需要核验入口有效性及退款限制。',
  },
  liulianyun: {
    angle: '协议细节未知条件下的低预算年付兼容风险提示',
    compareWith: '大佬云、闪电鼠、云界线',
    deepDive: '榴莲云提供低预算年付约 5.6 元/月 60GB 参数，但在具体传输协议与详细价格表方面存在较多未知字段。依照 X-Rights 原则，未知字段不默认支持通用第三方客户端，须核对后再行决定。',
  },
  shenxing: {
    angle: '14 元/月折算档（120GB）作为低预算与主流月付的中间带研究',
    compareWith: '大佬云、二猫云',
    deepDive: '神行加速资料记录年付折合约 14 元/月、每月 120GB 流量（为 5.6 元低预算档 60GB 的两倍）及新客 7 折线索，但其实际年付总额仍未在原始表格中完整披露，不可擅自推算 14×12 为真实结账价。',
  },
  huanqiuti: {
    angle: '低预算 60GB 年付及无 Hash 原始入口 URL 原样保留说明',
    compareWith: '大佬云、闪电鼠、云界线',
    deepDive: '环球梯与大佬云等共用极低预算年付参考口径，且其原始推广入口 URL（`?code=9I4KRNPH`）本身不带 `#/` Hash 路由。本站严格按原文保留该 URL 格式，并提示暂缺完整套餐表与实测截图。',
  },
  tiziyun: {
    angle: '年付约 7.4 元/月（60GB）下的全平台自研客户端与通用订阅双支持宣传',
    compareWith: '隐形人、飞猫云',
    deepDive: '梯子云资料记载 2025 年运营、年付约 7.4 元/月 60GB/月，在宣传层面列举了自研全平台一键登录、通用订阅双支持、60+ 节点与 2Gbps+ 独立带宽。由于目前尚无独立第三方实测截图，上述带宽与解锁表述均标注为 `vendor_reported` 品牌宣传资料。',
  },
  lingdongcloud: {
    angle: '2026 年 8 月历史多周期价表、流量包与历史摘要存档',
    compareWith: '宇宙云、浪网、边缘节点',
    deepDive: '灵动云原始表格保留了高达 29 条历史价格行（拂风 20 元 100G 起，含多周期与流量包），但 V2.2 附录 A 明确将其列为**历史档案**，现行运营与在售状态未确认，故已停用商业转化入口、不参与当前在售价格榜。',
  },
  wavenet: {
    angle: '历史商业 2000G 大流量档（120元/200元）与原表缺失流量字段警示',
    compareWith: '灵动云、边缘节点',
    deepDive: '浪网留存了 29 条历史价格行（高端 120 元 800G、商业 200 元 2000G 等大流量定位），同时原表存在个别周期行缺失具体流量数值（仅写“每月”）的原始瑕疵。作为历史档案品牌，仅作价格历史研究留存，不建议当前直接购买。',
  },
  edgenova: {
    angle: '历史极界系列（15元限时至200元极限）、108元限时年付与 TH888 历史码',
    compareWith: '灵动云、浪网',
    deepDive: '边缘节点留有 18 条历史价格行（含 15 元 72G 限时月付、极界标准至极限 1000G 及 108 元限时年付），以及历史上曾记录的 `TH888` 八折码。在未独立核验其当前平台存活状态与最新价格前，本站将其归为历史档案并关闭购买按钮。',
  },
};

for (const b of brands) {
  if (b.brandId === 'guangsuyun') continue;

  const bPlans = plansData.plans.filter((p) => p.brandId === b.brandId);
  const bEnts = entitlements.filter((e) => e.brandId === b.brandId);
  const bAff = affiliateLinks.find((a) => a.brandId === b.brandId);
  const bImgs = evidence.images.filter((i) => i.brandId === b.brandId);
  const bConflicts = conflicts.filter((c) => c.brandId.split(',').includes(b.brandId));
  const note = brandSpecialNotes[b.brandId] || {
    angle: b.researchFocus,
    compareWith: '光速云、暮光加速',
    deepDive: b.answerFirst,
  };

  const tierText = b.isHistorical ? '历史档案（运营/在售状态未确认）' : b.tier === 'recommended' ? `重点商业推荐（第 ${b.order} 位）` : `其他收录（第 ${b.order} 位）`;
  const hasRealPriceRows = bPlans.some((p) => typeof p.amount === 'number' && p.amount > 0);
  const hasImgs = bImgs.length > 0;

  // Build visible Q&As (must strictly match YAML frontmatter faqs!)
  const visibleQas = (b.qas && b.qas.length > 0)
    ? b.qas.map((q) => ({ q: cleanMdText(q.question), a: cleanMdText(q.answer) }))
    : [
        { q: `${b.name}目前的主要价格和流量规格是什么？`, a: cleanMdText(b.baseSummary || '详见本页套餐表，实际价格与在售状态以下单页核验为准。') },
        { q: `${b.name}支持哪些代理客户端与协议？`, a: `依据现有资料，线路记录为 ${b.routes.join('、') || '未知'}，协议记录为 ${b.protocols.join('、') || '未知'}；购买前须自行确认第三方订阅权限。` },
      ];

  const yamlFaqs = visibleQas
    .map((f) => `  - q: "${escapeYaml(f.q)}"\n    a: "${escapeYaml(f.a)}"`)
    .join('\n');

  const planRowsMd = bPlans.length
    ? bPlans
        .map((p) => {
          const priceStr =
            typeof p.amount === 'number'
              ? `¥${p.amount}`
              : p.approxMonthlyEquivalent
                ? `折合约 ¥${p.approxMonthlyEquivalent}/月（实际总价未知）`
                : '待核实';
          const unitCost =
            typeof p.amount === 'number' && typeof p.trafficGb === 'number' && p.trafficGb > 0
              ? p.billingCycle === 'yearly'
                ? `${(p.amount / (p.trafficGb * 12)).toFixed(3)} 元/GB`
                : `${(p.amount / p.trafficGb).toFixed(3)} 元/GB`
              : '缺少总额或流量，不予计算';
          return `| ${cleanMdText(p.name)} | ${cycleLabel(p.billingCycle)} | ${priceStr} | ${cleanMdText(p.rawTrafficText || (p.trafficGb ? `${p.trafficGb}GB` : '未知'))} | ${cleanMdText(p.trafficReset || '以品牌条款为准')} | ${unitCost} |`;
        })
        .join('\n')
    : '| 暂无完整分档价表 | 未知 | 待核实 | 未知 | 未知 | 缺少数据不计算 |';

  const ent = bEnts[0] || {};
  const bulletsMd = (b.bullets || [])
    .map((bl) => `- ${cleanMdText(bl)}`)
    .join('\n') || '- 原始资料未附更多附加特性条目，未知字段保留待核实状态。';

  const conflictMd = bConflicts.length
    ? `\n### 已登记资料冲突与口径提示\n\n${bConflicts.map((c) => `- **${c.topic}**：${c.details}（处理方式：${c.resolution}）`).join('\n')}\n`
    : '';

  const qaMd = visibleQas
    .map((f, i) => `### Q${i + 1}. ${f.q}\n${f.a}`)
    .join('\n\n');

  const evidenceSection = hasImgs
    ? `本品牌在资料库中留存有 **${bImgs.length} 张** 原始测速/补充截图（按 \`user_supplied / review-required\` 管理）。请务必结合图底实际测试时间、测试工具与单次快照局限阅读，不可推算长期稳定性。\n\n<EvidenceGallery brand-id="${b.brandId}" />`
    : `截至当前整理日期（2026-12-11），本站**尚未取得 ${b.name} 的独立原始测速截图或流媒体脚本验证报告**。因此本页严禁生成任何模拟测速图或百分比可用性评分；下方的《事实证据完整度》仅用于展示公开资料字段的记录覆盖情况。\n\n> **核查提示**：在缺乏实测图的前提下，若您考虑尝试 ${b.name}，建议优先选择最低门槛的短周期方案（或通过 [X-Checklist 买前核查清单](/checklist/) 逐项验证）而非直接购入长期套餐。`;

  const md = `---
title: "${escapeYaml(b.seoTitle)}｜选机场 XuanJichang"
shortTitle: "${escapeYaml(b.name)}"
h1: "${escapeYaml(b.h1)}"
description: "${escapeYaml(b.metaDescription || `${b.name}品牌资料、套餐价格、X-Rights 权益及购买条件深度研究。`)}"
schemaType: Article
datePublished: "2026-12-11"
dateModified: "2026-12-11"
faqs:
${yamlFaqs}
---

# ${cleanMdText(b.h1)}

> **Answer-First 核心结论：** ${cleanMdText(b.answerFirst || `${b.name}收录于选机场数据库（${tierText}），研究主轴为「${note.angle}」。`)} 商业推荐展示顺序不构成客观速度、稳定性或安全性排名；${b.isHistorical ? '该品牌属于历史档案，当前在售与运营状态未经核验，本站已停用购买引导。' : '实际在售套餐与优惠有效性请以目标网站结账页面为准。'}

<div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin:16px 0;">
  <BrandMonogram name="${escapeYaml(b.name)}" brand-id="${b.brandId}" tier="${b.tier}" size="lg" />
  <div>
    <StatusBadge status="${b.isHistorical ? 'historical' : 'vendor_reported'}" label="${tierText}" />
    <StatusBadge status="${hasImgs ? 'measured' : 'not_tested'}" label="${hasImgs ? `含 ${bImgs.length} 张实测/补充截图` : '尚未独立测速'}" />
  </div>
</div>

<AffiliateCta brand-id="${b.brandId}" />

## 01｜品牌研究定位与资料基础

- **品牌名称**：${b.name}（档案编号 #${String(b.order).padStart(2, '0')} / 原 V2.2 档案源第 ${b.sourceLineStart}–${b.sourceLineEnd} 行）
- **品牌运营资料**：${b.launchYear ? `资料记载 ${b.launchYear} 年起运营（未独立审计工商或实体背景）` : '运营起始年份资料未提供'}
- **本次专题研究焦点**：${note.angle}
- **基础数据摘要**：${cleanMdText(b.baseSummary || '详见下方套餐数据表与历史记录')}

${note.deepDive}
${conflictMd}

## 02｜固定代表套餐与全部价格明细

遵照选机场固定展示规则，以下首先呈现代表性套餐卡片（按月付 → 年付 → 一次性固定顺序），随后附上本品牌全部可复核静态价目表：

<FixedPlanCards brand-id="${b.brandId}" mode="all" :show-cta="false" />

| 套餐名称 | 付款周期 | 实付金额 | 流量规格 | 重置/有效期规则 | 名义单位流量成本 |
|---|---|---:|---|---|---|
${planRowsMd}

${hasRealPriceRows ? `> 若需将上述价目与您的实际月均消耗、客户端软件采购费合并估算全年资金成本，可直接带入 [X-Value 长期消费价值计算台](/tools/value/) 进行测算。` : `> **重要计算提示**：由于原始资料未给出该品牌的实际付款总额（或仅提供近似月均折算值），依据计算口径规范，本站拒绝自动反推实付总额与名义全年费用。`}

## 03｜X-Rights 权益字段与技术特征拆解

以下权益记录严格区分「品牌资料记载」与「未知/尚未核实」，未公开字段保持未知状态，绝不默认推定支持：

| 权益与技术维度 | 当前资料记录 | 核查边界说明 |
|---|---|---|
| **传输线路资料** | ${b.routes.join(' / ') || '未知 / 未明确披露'} | 线路标签源于品牌资料，不代表所有节点物理路径一致 |
| **协议记录** | ${b.protocols.join(' / ') || '未知 / 未明确披露'} | 协议名称不自动代表全部第三方客户端版本开箱即用 |
| **自研 / 专属客户端** | ${ent.officialClient || '资料未明确说明'} | 使用专有软件前需核对系统签名与来源渠道 |
| **第三方订阅支持** | ${ent.thirdPartyClient || '资料未明确说明（需下单前核对）'} | 支持某协议不等于必然开放 Clash/Shadowrocket 订阅地址 |
| **设备数与同时在线** | ${ent.deviceLimit || '未知'} / 同时在线：${ent.simultaneousConnections || '未知'} | “不限设备”不等于允许跨家庭多人共享或无并发上限 |
| **优惠码与折扣线索** | ${b.promoCode ? `记录优惠码 \`${b.promoCode}\`` : '资料未记载常驻优惠码'} | 折扣适用套餐范围与有效期以结账页实测为准 |
| **退款与试用条件** | 试用：${ent.trialConditions || '未知'} / 退款：${ent.refundConditions || '完整条款未提供'} | 缺少明确书面退款细则时，不建议直接购入长周期套餐 |

### 原始档案要点摘录（已去修饰化）

${bulletsMd}

## 04｜性能证据状态与数据完整度

${evidenceSection}

<EvidenceCoverageChart brand-id="${b.brandId}" />

## 05｜同梯队横向对比与适用边界

在选机场研究框架内，与 ${b.name} 具有较强可比线索的对照品牌包括：**${note.compareWith}**（建议打开 [X-Rights 产品权益对比器](/entitlements/) 与 [品牌横向对比工作台](/compare/) 进行多列差值对比）。

- **可考虑深入研究的场景**：认可其已知价格结构、客户端接入模式，并愿意通过短周期或自主核查验证实际网络表现的用户。
- **不建议直接下单的情况**：对未测试地区的晚高峰速度、特定流媒体/AI 平台永久可用性、或未公开的退款承诺存在强依赖，且未完成 [X-Checklist 13 项购买前核查](/checklist/) 的用户。

## 06｜${b.name} 常见自然语言问答（AEO）

${qaMd}

## 07｜事实来源、内链导航与注册入口

- **事实来源登记**：《推广机场品牌清单 V2.2》（第 ${b.order} 节，第 ${b.sourceLineStart}–${b.sourceLineEnd} 行）${hasImgs ? '及对应批次实测截图档案' : ''}；最后数据核对日期：2026-12-09。
- **延伸研究**：[返回全部 34 家品牌档案](/brands/) ｜ [15 家综合推荐指南](/recommend/) ｜ [28 款代理客户端兼容查询](/clients/) ｜ [机场风险与避坑情报](/intel/)

<AffiliateCta brand-id="${b.brandId}" />
`;

  const outDir = path.join(REPO, 'docs/brands', b.brandId);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.md'), md, 'utf8');
}

console.log('Generated 33 individual brand review pages in docs/brands/<slug>/index.md');
