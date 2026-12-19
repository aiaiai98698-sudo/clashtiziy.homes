import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import type {
  AiToolRecord,
  BrandRecord,
  ClientRecord,
  FreeResourceRecord,
  PlanRecord,
  ShortDramaToolRecord,
} from '../data/schema'
import { SITE_CONFIG } from '../data/site-config'
import { filterStandardAnnualPlans, round2, round3 } from '../data/calculator'

interface MediaAsset {
  id: string
  brandName: string
  brandSlug: string
  category: string
  observedAt: string
  protocolDisplayed: string
  testEnvironment: string
  inManifest: boolean
  publicPath: string
  width: number
  height: number
  summary: string
}

interface ReviewLedgerEntry {
  url: string
  title: string
  primaryKeyword: string
  intent: string
  infoGainNote: string
  sourceBasis: string
  evidenceStatus: string
  commercialRelation: string
  reviewStatus: 'needs_human_review' | 'researched'
  reviewer: string | null
  reviewedAt: string | null
  contentSha256: string
}

function readJson<T>(rel: string): T {
  return JSON.parse(fs.readFileSync(path.join(process.cwd(), rel), 'utf-8')) as T
}

function yamlStr(val: string): string {
  return JSON.stringify(val.replace(/\r?\n/g, ' ').trim())
}

/**
 * Prevent bare URLs adjacent to CJK punctuation by converting any bare URLs to proper markdown links,
 * and clean stray bold markers that could fail CJK CommonMark flank rules.
 */
function sanitizeProse(text: string): string {
  return text
    .replace(/(^|[\s(（：:])(https?:\/\/[^\s)）>，。；;、]+)/g, '$1[$2]($2)')
    .replace(/\*\*/g, '')
    .trim()
}

function writePage(relDocPath: string, content: string, ledger: ReviewLedgerEntry[], meta: Omit<ReviewLedgerEntry, 'contentSha256'>) {
  const full = path.join(process.cwd(), 'docs', relDocPath)
  fs.mkdirSync(path.dirname(full), { recursive: true })
  fs.writeFileSync(full, content, 'utf-8')
  const sha = crypto.createHash('sha256').update(content).digest('hex').slice(0, 16)
  ledger.push({ ...meta, contentSha256: sha })
}

function formatCycleLabel(c: PlanRecord['billingCycle']): string {
  const map: Record<PlanRecord['billingCycle'], string> = {
    monthly: '月付',
    quarterly: '季付',
    semiannual: '半年付',
    annual: '年付',
    biennial: '两年付',
    triennial: '三年付',
    onetime: '一次性总量',
    annual_total: '年度总量',
    equivalent_monthly_only: '年付折算价',
    free: '免费体验',
    unknown: '周期未注明',
  }
  return map[c]
}

function formatResetLabel(r: PlanRecord['resetRule']): string {
  const map: Record<PlanRecord['resetRule'], string> = {
    monthly_reset: '按月重置',
    onetime_total: '一次性总流量',
    annual_total: '年度总流量',
    daily_reset: '按日重置',
    unknown: '重置周期未注明',
  }
  return map[r]
}

function buildFaqFrontmatter(faqs: Array<{ q: string; a: string }>): string {
  if (!faqs.length) return ''
  return (
    'faqs:\n' +
    faqs
      .map((f) => `  - q: ${yamlStr(f.q)}\n    a: ${yamlStr(f.a)}`)
      .join('\n') +
    '\n'
  )
}

function buildBrandSpecificAnalysis(brand: BrandRecord, plans: PlanRecord[], ev: MediaAsset[]): string {
  const eligible = plans.filter((p) => p.eligibleForMatcher && p.actualPrice !== null)
  const monthlies = eligible
    .filter((p) => p.billingCycle === 'monthly' && p.monthlyQuotaGb)
    .sort((a, b) => a.actualPrice! - b.actualPrice!)
  const annuals = eligible
    .filter((p) => p.billingCycle === 'annual' && p.monthlyQuotaGb)
    .sort((a, b) => a.actualPrice! - b.actualPrice!)
  const onetimes = eligible
    .filter((p) => p.billingCycle === 'onetime' && p.totalQuotaGb)
    .sort((a, b) => a.actualPrice! - b.actualPrice!)

  const bullets: string[] = []

  if (brand.isHistorical) {
    bullets.push(
      `**历史档案隔离原则**：${brand.name} 在 V2.2 原始资料中被归类为历史参考档案。其下共保留 ${plans.length} 条历史价格记录，本站全部如实存档供历史价格溯源，但**绝不**纳入当前可比套餐榜，也不默认判定该品牌当前处于“仍在运营”或“已经停运”。`
    )
  } else {
    if (monthlies.length >= 2) {
      const m1 = monthlies[0]
      const m2 = monthlies[1]
      const deltaPrice = round2(m2.actualPrice! - m1.actualPrice!)
      const deltaGb = (m2.monthlyQuotaGb ?? 0) - (m1.monthlyQuotaGb ?? 0)
      const marginalCost = deltaGb > 0 ? round3(deltaPrice / deltaGb) : null
      bullets.push(
        `**月付升档边际成本实算**：从 ${m1.name}（¥${m1.actualPrice}/${m1.monthlyQuotaGb}GB）升档至 ${m2.name}（¥${m2.actualPrice}/${m2.monthlyQuotaGb}GB），每月需多支付 ¥${deltaPrice}、多获得 ${deltaGb}GB 额度${marginalCost !== null ? `，增量单价约 ¥${marginalCost}/GB` : ''}。若你的峰值流量未突破 ${m1.monthlyQuotaGb}GB，则无需提前升档。`
      )
    } else if (monthlies.length === 1) {
      const m1 = monthlies[0]
      const perGb = round3(m1.actualPrice! / m1.monthlyQuotaGb!)
      bullets.push(
        `**月付名义单价核对**：代表月付档 ${m1.name} 实付 ¥${m1.actualPrice}/月，提供 ${m1.monthlyQuotaGb}GB/月重置额度，名义满额单价约 ¥${perGb}/GB。实际消费成本应按你的真实已用 GB 重新分摊。`
      )
    }

    if (annuals.length > 0 && monthlies.length > 0) {
      const a1 = annuals[0]
      const m1 = monthlies[0]
      const monthsToBeat = Math.ceil(a1.actualPrice! / m1.actualPrice!)
      bullets.push(
        `**年付与月付临界点**：对比 ${a1.name}（实付 ¥${a1.actualPrice}/年，${a1.monthlyQuotaGb}GB/月，折合 ¥${a1.equivalentMonthlyPrice}/月）与月付 ${m1.name}（¥${m1.actualPrice}/月，${m1.monthlyQuotaGb}GB/月），单看账面金额，月付连续续费第 ${monthsToBeat} 个月会超过年付首付；但务必注意两者单月流量上限差额（${a1.monthlyQuotaGb}GB vs ${m1.monthlyQuotaGb}GB），单月峰值高于 ${a1.monthlyQuotaGb}GB 时不可为省钱错选年付。`
      )
    } else if (annuals.length > 0) {
      const a1 = annuals[0]
      const nominalYearGb = a1.monthlyQuotaGb! * 12
      bullets.push(
        `**年付折合价与实付边界**：${a1.name} 实际一次支付 ¥${a1.actualPrice}/年，按 12 个月折合 ¥${a1.equivalentMonthlyPrice}/月（不是每月扣款）；全年名义累计额度 ${nominalYearGb}GB（按月重置不结转），名义每 GB 成本约 ¥${round3(a1.actualPrice! / nominalYearGb)}。`
      )
    }

    if (onetimes.length > 0) {
      const o1 = onetimes[0]
      const perGb = round3(o1.actualPrice! / o1.totalQuotaGb!)
      const monthsAt20 = round2(o1.totalQuotaGb! / 20)
      bullets.push(
        `**一次性总量包容量测算**：${o1.name} 实付 ¥${o1.actualPrice} 对应 ${o1.totalQuotaGb}GB 一次性总流量（¥${perGb}/GB）。按每月 20GB、1× 倍率估算约可覆盖 ${monthsAt20} 个月；该数值仅代表流量容量，不代表服务有效期承诺。`
      )
    }
  }

  const excludedPlans = plans.filter((p) => !p.eligibleForMatcher)
  if (excludedPlans.length > 0) {
    bullets.push(
      `**特殊与排除档位透明提示**：本品牌原始资料中包含 ${excludedPlans.length} 条未进入自动匹配器的记录（如${excludedPlans
        .slice(0, 2)
        .map((p) => `${p.name}：${p.exclusionReasons[0]}`)
        .join('；')}），均在下方完整价格表如实保留供人工复核。`
    )
  }

  if (ev.length > 0) {
    bullets.push(
      `**实测证据核验状态**：本站已归档 ${brand.name} 的 ${ev.length} 张 2026 年实测截图（采集日期 ${ev
        .map((e) => e.observedAt)
        .join(' / ')}，展示协议 ${Array.from(new Set(ev.map((e) => e.protocolDisplayed))).join(' / ')}）。单次快照仅反映当时测试后端的节点吞吐，不可直接等同全天稳定性。`
    )
  } else {
    bullets.push(
      `**证据完整度提示**：当前资料库暂未收录 ${brand.name} 的原始实测测速图，因此本文仅围绕原始价格、协议、客户端条款与消费模型展开研究，不臆造测速数字或解锁结论。`
    )
  }

  return bullets.map((b) => `- ${b}`).join('\n')
}

function main() {
  const brands = readJson<BrandRecord[]>('data/brands/brands.json')
  const plans = readJson<PlanRecord[]>('data/plans/plans.json')
  const clients = readJson<ClientRecord[]>('data/clients/clients.json')
  const aiTools = readJson<AiToolRecord[]>('data/ai/ai-tools.json')
  const freeResources = readJson<FreeResourceRecord[]>('data/resources/free-resources.json')
  const shortDrama = readJson<{
    tools: ShortDramaToolRecord[]
    categories: string[]
    topicFaqs: Array<{ id: string; question: string; answer: string }>
  }>('data/ai/short-drama.json')
  const mediaEvidence = readJson<{ totalAssets: number; assets: MediaAsset[] }>('data/evidence/media-evidence.json')
  const sourceAudit = readJson<{
    verifiedCounts: Record<string, number>
    conflicts: Array<{
      id: string
      brandSlug: string
      brandName: string
      topic: string
      detail: string
      resolution: string
      sourceLines: string
    }>
  }>('data/evidence/source-audit.json')

  const ledger: ReviewLedgerEntry[] = []
  const allGeneratedRoutes: Array<{ url: string; title: string; group: string }> = [
    { url: '/', title: '首页｜clash梯子云（CLASH TIZIY）', group: '核心首页' },
    { url: '/brands/guangsuyun/', title: '光速云机场深度评测（万字旗舰研究）', group: '机场品牌档案' },
  ]

  // Record Guangsuyun & Home into review ledger too
  for (const [rel, url, title, kw, relType] of [
    ['index.md', '/', 'clash梯子云首页', 'Clash订阅选购指南', '站点主入口'],
    ['brands/guangsuyun/index.md', '/brands/guangsuyun/', '光速云机场深度评测', '光速云套餐怎么选', '第一主推品牌（含披露）'],
  ] as const) {
    const raw = fs.readFileSync(path.join(process.cwd(), 'docs', rel), 'utf-8')
    ledger.push({
      url,
      title,
      primaryKeyword: kw,
      intent: '核心商业与消费研究',
      infoGainNote: '旗舰深度原创与全库动态数据计算',
      sourceBasis: '9份指定资料 + 24张实测截图',
      evidenceStatus: '含 2026-08-19 实测快照',
      commercialRelation: relType,
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
      contentSha256: crypto.createHash('sha256').update(raw).digest('hex').slice(0, 16),
    })
  }

  // =========================================================================
  // 1. /brands/ index + 33 other brand independent archives
  // =========================================================================
  const brandStaticRows = brands
    .map((b) => {
      const bp = plans.filter((p) => p.brandSlug === b.slug)
      const ev = mediaEvidence.assets.filter((e) => e.brandSlug === b.slug)
      const label =
        b.commercialStatus === 'lead'
          ? '第一主推'
          : b.commercialStatus === 'commercial_featured'
            ? `商业序 #${String(b.commercialOrder).padStart(2, '0')}`
            : b.isHistorical
              ? '历史档案'
              : '常规收录'
      return `| ${String(b.displayIndex).padStart(2, '0')} | [${b.name}](${b.canonicalUrl}) | ${label} | ${bp.length} 条 | ${ev.length ? `${ev.length} 张` : '暂无'} | ${b.researchAngle} |`
    })
    .join('\n')

  writePage(
    'brands/index.md',
    `---
layout: wide
title: 机场品牌数据库（34 家完整档案）｜clash梯子云
shortTitle: 机场品牌库
description: 收录 34 家机场品牌档案与 231 条原始套餐记录，清晰区分 15 家商业展示序列、15 家常规收录与 4 家历史档案，支持按协议、最低可比价格与实测证据筛选。
category: 品牌数据库
dataStatusLabel: 34 家已核对建档
schemaType: CollectionPage
updatedAt: 2026-12-19
---

# 机场品牌数据库（34 家完整档案）

> **Answer-First 说明：** 本品牌库完整导入原始品牌清单 V2.2 中的全部 **34 家品牌** 与 **231 条含价格符号的原始套餐记录**。默认展示采用原始资料指定的 **15 家商业展示顺序**（01 光速云至 15 Roxi）与其余 19 家收录档案（含宇宙云、灵动云、浪网、边缘节点 4 家历史档案）。商业展示顺序仅代表合作展示位，**绝不等于**综合性能排名；你可随时切换为客观价格排序或前往[智能套餐匹配器](/plans/match/)按用量计算。

<BrandDirectoryTool />

## 全站 34 家品牌静态索引总表

为确保搜索引擎与无脚本环境均可完整读取全部品牌事实，下表提供 34 家品牌静态索引：

| 序号 | 品牌档案 | 分类状态 | 原始套餐数 | 实测图证据 | 核心研究方向 |
|---:|---|---|---:|---|---|
${brandStaticRows}

## 品牌名称防混淆声明

${SITE_CONFIG.brandDisambiguationNote}
`,
    ledger,
    {
      url: '/brands/',
      title: '机场品牌数据库（34 家完整档案）',
      primaryKeyword: '机场品牌数据库',
      intent: '品牌发现与目录',
      infoGainNote: '34家品牌商业序列与客观排序分离',
      sourceBasis: '品牌清单 V2.2',
      evidenceStatus: '17家含2026实测图',
      commercialRelation: '含15家商业展示序列披露',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    }
  )
  allGeneratedRoutes.push({ url: '/brands/', title: '机场品牌数据库（34 家完整档案）', group: '机场品牌档案' })

  for (const brand of brands) {
    if (brand.slug === 'guangsuyun') continue
    const bPlans = plans.filter((p) => p.brandSlug === brand.slug)
    const bEv = mediaEvidence.assets.filter((e) => e.brandSlug === brand.slug)
    const statusLabel = brand.isHistorical
      ? '历史参考档案 · 不参与现行榜'
      : brand.commercialOrder !== null
        ? `商业展示序 #${String(brand.commercialOrder).padStart(2, '0')} · 资料待下单复核`
        : '常规资料收录 · 客观档案'

    const planRowsMd = bPlans
      .map((p) => {
        const priceDisp = p.actualPrice !== null ? `¥${p.actualPrice}` : p.rawPriceText
        const equivDisp = p.equivalentMonthlyPrice !== null ? `¥${p.equivalentMonthlyPrice}/月` : '—'
        const quotaDisp = p.monthlyQuotaGb
          ? `${p.monthlyQuotaGb}GB/月`
          : p.totalQuotaGb
            ? `${p.totalQuotaGb}GB 总量`
            : p.rawQuotaText
        const stateDisp = p.eligibleForMatcher ? '纳入可比计算' : `已排除（${p.exclusionReasons[0]}）`
        return `| ${p.name} | ${formatCycleLabel(p.billingCycle)} | ${priceDisp} | ${equivDisp} | ${quotaDisp} | ${formatResetLabel(p.resetRule)} | ${stateDisp} |`
      })
      .join('\n')

    const faqsForPage = brand.faqs.slice(0, 6).map((f) => ({
      q: sanitizeProse(f.question),
      a: sanitizeProse(f.answer),
    }))

    const faqSectionMd = faqsForPage.length
      ? `## 常见问题（FAQ）\n\n${faqsForPage.map((f) => `### ${f.q}\n\n${f.a}`).join('\n\n')}`
      : ''

    const relatedLinks = brand.relatedBrandSlugs
      .map((s) => brands.find((x) => x.slug === s))
      .filter((x): x is BrandRecord => Boolean(x))
      .map((x) => `- [${x.name} 品牌档案与套餐分析](${x.canonicalUrl})（研究重点：${x.researchAngle}）`)
      .join('\n')

    const disambigBox =
      brand.slug === 'tiziyun'
        ? `\n> **重要品牌区分声明：** 本页面研究对象是原始品牌清单 V2.2 第 31 号独立收录品牌 **“梯子云”**，与本网站自身名称 **“clash梯子云（CLASH TIZIY / clashtiziy.homes）”** 没有任何官方隶属或品牌重合关系，请读者注意区分。\n`
        : ''

    const histBox = brand.isHistorical
      ? `\n> **历史档案特别提示：** ${brand.name} 在本资料库中按历史参考档案管理。历史价格与节点信息仅反映当时记录状态，**不代表该品牌当前仍在运营、也不断言其已停止运营**；其下全部套餐均已自动排除出现行价格排行榜与套餐匹配器。\n`
      : ''

    const evSection = bEv.length
      ? `## 实测截图证据（2026 归档）\n\n以下为本站归档的 ${brand.name} 节点测速/解锁原始快照（未经美化删减，保留 0B 或异常节点记录）：\n\n<EvidenceGallery brand-slug="${brand.slug}" />\n`
      : `## 性能证据与核验状态\n\n截至 2026-12-19，本站尚未收录 ${brand.name} 的独立原始测速截图。${
          brand.historicalPerfSummary
            ? `原始文字资料提及：${sanitizeProse(brand.historicalPerfSummary)}，但因缺少原始截图与完整测试环境，不作为本站实测结论。`
            : '依据真实性原则，本站不以行业均值或模拟曲线填充其速度表现，建议用户优先通过短周期套餐自测本地运营商延迟。'
        }\n`

    const md = `---
title: ${yamlStr(`${brand.name}机场档案与套餐研究：${brand.researchAngle}｜clash梯子云`)}
shortTitle: ${yamlStr(brand.name)}
description: ${yamlStr(`${brand.name}原始套餐价格（共${bPlans.length}条记录）、付款周期、协议与客户端支持条件研究：重点拆解${brand.researchAngle}与消费决策边界。`)}
category: ${yamlStr(brand.isHistorical ? '历史品牌档案' : '机场品牌研究')}
dataStatusLabel: ${yamlStr(statusLabel)}
schemaType: TechArticle
updatedAt: 2026-12-19
${buildFaqFrontmatter(faqsForPage)}---

# ${brand.name}品牌档案与套餐研究：${brand.researchAngle}

> **Answer-First 核心摘要：** ${sanitizeProse(brand.answerFirstSummary)}
${disambigBox}${histBox}
<AffiliateCtaCard brand-slug="${brand.slug}" />

## 核心消费分析与量化计算

${buildBrandSpecificAnalysis(brand, bPlans, bEv)}

## 完整原始套餐价格表（共 ${bPlans.length} 条记录）

以下表格直接读取统一套餐数据库（来源：品牌清单 V2.2 第 ${brand.rawSourceLineStart}–${brand.rawSourceLineEnd} 行），严格区分实付金额与折合月价：

| 套餐名称 | 付款周期 | 实付金额 | 折合月价（仅参考） | 流量额度 | 重置规则 | 匹配器口径 |
|---|---|---|---|---|---|---|
${planRowsMd || '| 暂无结构化价格行 | — | — | — | — | — | 待补充 |'}

## 技术参数、客户端条件与使用边界

| 核查项目 | 原始资料记载 | 状态与边界说明 |
|---|---|---|
| 线路与地区资料 | ${sanitizeProse(brand.networkSummary || '原始资料未详细列出')} | 品牌资料或文字记载，非实时路由实测 |
| 协议记录 | ${brand.protocols.length ? brand.protocols.join(' / ') : '原始资料未注明（未知）'} | 协议支持不自动等同所有客户端零配置可用 |
| 客户端与 Clash 订阅 | ${sanitizeProse(brand.clientsSummary || '原始资料未明确说明')} | 下单前须核对具体套餐是否开放第三方订阅链接 |
| AI 与流媒体资料 | ${sanitizeProse(brand.aiStreamingSummary || '原始资料未提供专项解锁记录')} | 平台风控动态变化，不构成永久解锁保证 |
| 支付方式与优惠码 | 支付：${brand.paymentMethods.length ? brand.paymentMethods.join(' / ') : '未知'}；优惠码：${brand.discountCodes.length ? brand.discountCodes.join(' / ') : '未收录'} | 优惠条款与通道以结算页实时显示为准 |
| 退款政策 | ${brand.refundPolicy || '原始资料未明示（未知）'} | 未确认退款细则前建议短周期试水 |

${evSection}

## 局限说明与购买前核查

${brand.limitations.map((l) => `- ${l}`).join('\n')}

${faqSectionMd}

## 相关对比与延伸工具

${relatedLinks || '- [返回全部 34 家机场品牌数据库](/brands/)'}
- [打开品牌横向比较工具（对比 ${brand.name}）](/plans/compare/?a=${brand.slug})
- [打开智能套餐匹配器（按用量筛选）](/plans/match/?brand=${brand.slug})
- [对比主推旗舰研究：光速云深度评测](/brands/guangsuyun/)
`

    writePage(`brands/${brand.slug}/index.md`, md, ledger, {
      url: brand.canonicalUrl,
      title: `${brand.name}品牌档案与套餐研究`,
      primaryKeyword: `${brand.name}机场评测`,
      intent: '品牌研究与套餐调查',
      infoGainNote: `${brand.researchAngle} + ${bPlans.length}条可复算记录`,
      sourceBasis: `品牌清单 V2.2:L${brand.rawSourceLineStart}-L${brand.rawSourceLineEnd}`,
      evidenceStatus: bEv.length ? `含${bEv.length}张实测图` : '文字档案（未实测）',
      commercialRelation: brand.commercialOrder ? `商业序#${brand.commercialOrder}` : '非商业展示收录',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    })
    allGeneratedRoutes.push({ url: brand.canonicalUrl, title: `${brand.name}｜${brand.researchAngle}`, group: '机场品牌档案' })
  }

  // =========================================================================
  // 2. /plans/ Cluster (10 pages including all interactive decision tools)
  // =========================================================================
  const annual100All = filterStandardAnnualPlans(plans, 100, 1)
  const monthlyTop = plans
    .filter((p) => p.eligibleForMatcher && p.billingCycle === 'monthly' && p.actualPrice !== null)
    .sort((a, b) => a.actualPrice! - b.actualPrice!)
  const yearlyTop = plans
    .filter((p) => p.eligibleForMatcher && p.billingCycle === 'annual' && p.actualPrice !== null)
    .sort((a, b) => a.actualPrice! - b.actualPrice!)
  const onetimeTop = plans
    .filter((p) => p.eligibleForMatcher && p.billingCycle === 'onetime' && p.actualPrice !== null && p.totalQuotaGb)
    .sort((a, b) => a.actualPrice! / a.totalQuotaGb! - b.actualPrice! / b.totalQuotaGb!)
  const highTrafficTop = plans
    .filter((p) => p.eligibleForMatcher && (p.monthlyQuotaGb ?? 0) >= 200 && p.actualPrice !== null)
    .sort((a, b) => a.actualPrice! - b.actualPrice!)

  const renderPlanTable = (list: PlanRecord[]) =>
    `| 品牌 | 套餐名称 | 周期 | 实付金额 | 折合月价 | 流量额度 | 重置规则 |\n|---|---|---|---:|---:|---|---|\n` +
    list
      .slice(0, 25)
      .map(
        (p) =>
          `| [${p.brandName}](/brands/${p.brandSlug}/) | ${p.name} | ${formatCycleLabel(p.billingCycle)} | ¥${p.actualPrice} | ${p.equivalentMonthlyPrice ? `¥${p.equivalentMonthlyPrice}/月` : '—'} | ${p.monthlyQuotaGb ? `${p.monthlyQuotaGb}GB/月` : `${p.totalQuotaGb}GB 总量`} | ${formatResetLabel(p.resetRule)} |`
      )
      .join('\n')

  const eligiblePlansCount = plans.filter((p) => p.eligibleForMatcher).length
  writePage(
    'plans/index.md',
    `---
layout: wide
title: 机场套餐价格数据库与客观排行榜（231 条原始记录）｜clash梯子云
shortTitle: 套餐价格数据库
description: 基于 34 家机场 231 条原始价格记录，提供最低实际月付、最低年付总价、年付折合月价、每 GB 名义成本与一次性流量单价客观排行，商业顺序不干预排序。
category: 套餐数据库
dataStatusLabel: 231 条原始记录 · ${eligiblePlansCount} 条现行可比
schemaType: Dataset
updatedAt: 2026-12-19
---

# 机场套餐价格数据库与客观排行榜

> **Answer-First 说明：** 本数据库完整追踪 **34 家品牌的 231 条原始价格记录**，并自动区分其中 **${eligiblePlansCount} 条现行可比常规套餐** 与其余历史档案、限量活动、学生认证、企业定制、冲突待核实及折合月价记录。下方排行榜完全按照真实金额与流量额度客观排序，**不受任何推广佣金权重影响**。

<PlanLeaderboardTool />

## 口径与排除说明

- **默认排除项**：历史品牌档案（宇宙云、灵动云、浪网、边缘节点及 Firefly 2026-08-09 历史补充表）、限量/限时活动、学生身份限制、定制企业产品、仅提供折合月价但缺失实付总额、流量或重置周期未知记录，以及光速云专档未列的 3 档 V2.2 额外记录。
- **快速切换专题**：[智能套餐匹配器](/plans/match/) · [流量计算器](/plans/usage/) · [品牌横向比较](/plans/compare/) · [月付套餐专题](/plans/monthly/) · [年付套餐专题](/plans/yearly/) · [一次性流量包专题](/plans/lifetime/) · [百元以下预算](/plans/budget/) · [大流量套餐](/plans/high-traffic/)
`,
    ledger,
    {
      url: '/plans/',
      title: '机场套餐价格数据库与客观排行榜',
      primaryKeyword: '机场套餐价格数据库',
      intent: '客观价格排行',
      infoGainNote: '231条全量追踪与96条可比客观排行',
      sourceBasis: '品牌清单 V2.2',
      evidenceStatus: '可复核数学口径',
      commercialRelation: '客观排序无商业干预',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    }
  )

  writePage(
    'plans/match/index.md',
    `---
layout: wide
title: 智能套餐匹配器｜按月均与峰值流量、首付预算客观筛选机场套餐
shortTitle: 智能套餐匹配器
description: 输入普通月流量、最忙月峰值、使用月数、首次付款上限与节点倍率，实时计算累计流量需求并按客观期间总支出匹配合适 Clash 机场套餐。
category: 消费决策工具
dataStatusLabel: 本地纯前端计算 · 零隐私收集
schemaType: WebApplication
updatedAt: 2026-12-19
---

# 智能套餐匹配器：按真实流量与首付预算筛选

> **核心计算公式：** \`预计累计总流量 = (普通月流量 × (使用月数 - 1) + 最忙月流量) × 倍率\`。按月重置套餐必须满足最忙单月需求；一次性总量包必须满足期间累计需求；年付即使只用 2 个月也按真实年付首付核算。所有排序完全按客观期间总支出从低到高排列，不受商业推广干预。

<PlanMatcherTool />

## 为什么必须同时输入“普通月”和“最忙月”？

多数新手按“月均流量”挑年付套餐，结果一到出差、大文件下载或追剧月就提前耗尽月重置额度。例如普通月 45GB、最忙月 65GB、连续用 12 个月且首付 ≤100 元时，累计需求为 560GB，光速云 99 元轻量版（69GB/月）刚好满足；但只要最忙月涨到 70GB，69GB 档位就会被立即淘汰。建议先用[流量计算器](/plans/usage/)估算自己的普通月与峰值月，再一键带入本工具。
`,
    ledger,
    {
      url: '/plans/match/',
      title: '智能套餐匹配器',
      primaryKeyword: 'Clash机场套餐匹配',
      intent: '核心消费工具',
      infoGainNote: '全站独立核心决策算法与透明排除明细',
      sourceBasis: '96条现行可比套餐数据库',
      evidenceStatus: '5组验收用例全部通过',
      commercialRelation: '纯客观计算无权重干预',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    }
  )

  writePage(
    'plans/usage/index.md',
    `---
layout: wide
title: 机场流量计算器｜按视频时长、AI办公与多设备估算每月流量
shortTitle: 流量计算器
description: 结合网页办公、1080P/4K 流媒体时长、文件同步、AI 素材传输、设备数量、节点倍率与安全余量，科学估算普通月与最忙月账单流量，支持一键带入套餐匹配器。
category: 消费决策工具
dataStatusLabel: 本地估算模型
schemaType: WebApplication
updatedAt: 2026-12-19
---

# 机场流量计算器：算清一个月到底需要多少 GB

> **Answer-First 建议：** 纯文字与代码办公用户通常每月仅需 **15–45GB**；如果叠加每日 1–2 小时 1080P 流媒体或多设备云盘同步，账单流量往往会跃升至 **80–160GB/月**；若频繁看 4K 视频或下载 AI 生成素材与开源权重，则应直接规划 **200GB+/月** 并核对节点倍率。

<TrafficCalculatorTool />

## 常见用户画像参考（假设估算）

| 使用场景 | 典型行为 | 建议普通月规划 | 建议峰值月门槛 | 优先研究方向 |
|---|---|---:|---:|---|
| 轻度检索 / 备用 | 邮件、文档、纯文字 AI 对话 | 10–20GB | 30GB | [一次性流量包](/plans/lifetime/) 或 [百元年付](/plans/budget/) |
| 日常单人主力 | AI 办公 + 每周 3–5 小时 1080P 视频 | 40–55GB | 65–69GB | [百元年付研究](/lab/annual/) / [光速云轻量版](/brands/guangsuyun/) |
| 多设备 / 开发者 | 2台电脑 + 1手机 + Git/Docker/1080P | 80–130GB | 150–168GB | [月付套餐专题](/plans/monthly/) |
| 4K 影音 / AI 创作者 | 4K 流媒体 + AI 视频素材高频上下行 | 180–400GB | 300–500GB | [大流量专题](/plans/high-traffic/) |
`,
    ledger,
    {
      url: '/plans/usage/',
      title: '机场流量计算器',
      primaryKeyword: '机场流量计算器',
      intent: '流量估算工具',
      infoGainNote: '多设备/倍率/余量换算并直连匹配器',
      sourceBasis: '标准视频与办公码率模型',
      evidenceStatus: '假设估算模型已披露',
      commercialRelation: '中性工具',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    }
  )

  writePage(
    'plans/compare/index.md',
    `---
layout: wide
title: 机场品牌横向比较工具｜2–4 家套餐、协议与限制并排对照
shortTitle: 品牌横向比较
description: 自由选择 2 至 4 家机场品牌，并排对比最低可比月付、最低可比年付、一次性总量、协议、Clash 第三方订阅条件、实测截图与局限，未知字段明确留白不乱扣分。
category: 消费决策工具
dataStatusLabel: 34 家全库可比
schemaType: WebApplication
updatedAt: 2026-12-19
---

# 机场品牌横向比较工具（支持 2–4 家并排对照）

> **Answer-First 说明：** 在本工具中自由选择 2 到 4 家品牌并排核对真实价格、流量周期、协议、客户端政策与 2026 实测证据。对于原始资料未提供的字段（如退款条款或未测速），一律如实标示“未知”或“暂无截图”，绝不虚构评分。

<BrandCompareTool />
`,
    ledger,
    {
      url: '/plans/compare/',
      title: '机场品牌横向比较工具',
      primaryKeyword: '机场品牌对比',
      intent: '横向比较工具',
      infoGainNote: '2-4家动态并排核对与未知字段透明化',
      sourceBasis: '34家品牌与231条套餐数据',
      evidenceStatus: '统一数据底座实时读取',
      commercialRelation: '中性比较工具',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    }
  )

  writePage(
    'plans/cycles/index.md',
    `---
layout: wide
title: 月付、年付与一次性流量包消费研究｜临界点与寿命计算器
shortTitle: 付款周期与临界点
description: 深入对比月付、季付、年付与一次性总量包的真实付款、未用流量不结转规则与预付资金风险，内置一次性流量包寿命计算器与年付月付临界点计算器。
category: 消费研究与工具
dataStatusLabel: 内置工具 06 / 07 / 10
schemaType: TechArticle
updatedAt: 2026-12-19
---

# 月付、年付与一次性流量包：如何算清付款周期临界点？

> **Answer-First 核心原则：** 选付款周期看两道硬约束——第一看**单月峰值是否会被低价年付卡死**，第二看**连续使用月数是否越过月付反超临界点**。同时，任何一次预付超过 100 元的长周期订单，都应把“服务商变动或本地运营商路由变化”纳入预付风险考量。

<LifespanBreakevenTool />

## 四类常见计费口径的本质区别

1. **实际月付（Monthly）**：单次首付最低、试错风险最小，适合新接触某家机场的前 1–2 个月，或寒暑假/出差等短周期高峰使用。
2. **年付按月重置（Annual Monthly-Reset）**：一次付清全年费用（如 ¥99/年），每月按固定日重置额度（如 69GB/月）。**未用流量不结转**，且“折合 ¥8.25/月”不是每月扣款。
3. **一次性总量包（One-Time Total）**：按总容量计费（如 ¥147/247GB），适合月均 10–20GB 低频备用或单月突发 150GB+ 的偏峰场景。名称中的“永久/不限时”不构成服务商永久运营保证。
4. **年度总流量（Annual Total）**：如小明 Cloud 365 天 600GB/2000GB，属于 365 天内共享一个总流量池，不可当成每月重置 600GB 理解。
`,
    ledger,
    {
      url: '/plans/cycles/',
      title: '月付、年付与一次性流量包消费研究',
      primaryKeyword: '机场年付和月付哪个好',
      intent: '付款周期消费研究',
      infoGainNote: '内置寿命计算器、临界点计算器与有效利用率分析',
      sourceBasis: '231条套餐周期结构分析',
      evidenceStatus: '数学公式可复核',
      commercialRelation: '中性研究与工具',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    }
  )

  writePage(
    'plans/monthly/index.md',
    `---
title: 月付机场套餐对比（现行可比月付按实付从低到高）｜clash梯子云
shortTitle: 月付套餐专题
description: 汇总全库现行可比的实际月付机场套餐，排除年付折合月价假象，帮你用最低单月试错成本验证本地宽带延迟、AI 与流媒体条件。
category: 细分套餐研究
dataStatusLabel: 客观月付对照
schemaType: CollectionPage
updatedAt: 2026-12-19
---

# 月付机场套餐研究：拒绝把“年付折合价”当月付

> **Answer-First 说明：** 很多推广榜单会把“¥99/年折合 ¥8.25/月”直接排进月付推荐，导致消费者点进去才发现必须一次付满全年。本页严格只收录 **真实按月付款（30 天周期）** 的现行可比套餐，按实际月付金额客观排序。

## 现行可比月付套餐对照表（前 25 档）

${renderPlanTable(monthlyTop)}

## 月付最适合的三种情况

- **首次验证新机场**：在未确认自家电信/联通/移动宽带晚高峰表现前，用 ¥15–¥25 买一个月比盲目买年付安全得多。
- **阶段性高流量高峰**：例如 1–2 个月集中处理海外项目或视频同步，用完即停不浪费。
- **需要 150GB–300GB 月度额度**：多数百元年付止步于 60–69GB/月，中重度日常主力几乎都集中在月付梯队。

继续使用：[智能套餐匹配器](/plans/match/) · [光速云 25 元极速版解析](/brands/guangsuyun/)
`,
    ledger,
    {
      url: '/plans/monthly/',
      title: '月付机场套餐对比',
      primaryKeyword: '月付机场套餐对比',
      intent: '月付细分选购',
      infoGainNote: '严格剔除折合月价后的真实月付对照',
      sourceBasis: '套餐数据库',
      evidenceStatus: '可复核数据表',
      commercialRelation: '客观排序',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    }
  )

  writePage(
    'plans/yearly/index.md',
    `---
title: 年付机场套餐对比（实付年费与月重置额度核查）｜clash梯子云
shortTitle: 年付套餐专题
description: 系统对比常规在售年付机场套餐的实际年付总额、每月重置额度与折合月价，明确排除学生认证、限量活动与历史档案。
category: 细分套餐研究
dataStatusLabel: 客观年付对照
schemaType: CollectionPage
updatedAt: 2026-12-19
---

# 年付机场套餐研究：看清实付总额、月重置与峰值门槛

> **Answer-First 说明：** 年付套餐的账面月均单价通常明显低于月付，但消费者必须同时核对三项条件：**真实一次首付金额**、**单月重置上限是否覆盖最忙月**，以及**品牌是否明确提供通用第三方订阅**。

## 现行可比年付套餐对照表

${renderPlanTable(yearlyTop)}

延伸阅读：[100 元以内年付 60GB 与 61GB 分水岭深度报告](/lab/annual/) · [年付与月付临界点计算器](/plans/cycles/)
`,
    ledger,
    {
      url: '/plans/yearly/',
      title: '年付机场套餐对比',
      primaryKeyword: '年付机场对比',
      intent: '年付细分选购',
      infoGainNote: '实付年费、月重置额与折合价分列呈现',
      sourceBasis: '套餐数据库',
      evidenceStatus: '可复核数据表',
      commercialRelation: '客观排序',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    }
  )

  writePage(
    'plans/lifetime/index.md',
    `---
title: 一次性不限时流量套餐对比（按单 GB 成本排序）｜clash梯子云
shortTitle: 一次性流量包
description: 对比各品牌一次性总量（不限时）机场套餐的实付价格、总流量与单 GB 成本，拆解低频备用与偏峰突发场景，明确“不限时≠无限流量或永久运营”。
category: 细分套餐研究
dataStatusLabel: 客观单价排行
schemaType: CollectionPage
updatedAt: 2026-12-19
---

# 一次性不限时流量套餐研究：单 GB 成本与适用边界

> **Answer-First 提醒：** 一次性流量套餐的额度是**总流量池**，用完即止，绝不是每月重置；“不限时 / 永久”属于计费规则定位，**不构成服务商永久持续运营的法律或技术保证**。

## 现行可比一次性总量套餐按每 GB 单价排序

${renderPlanTable(onetimeTop)}

## 一次性流量包只推荐给两类人

1. **月均 10–20GB 的低频备用用户**：作为第二条应急订阅，避免按月清零带来的浪费。
2. **偏峰突发用户**：某 1 个月需要集中用掉 150–200GB，其余 11 个月几乎不用的场景。

立即测算：[一次性流量包寿命计算器](/plans/cycles/) · [光速云 147 元 247GB 深度案例](/brands/guangsuyun/)
`,
    ledger,
    {
      url: '/plans/lifetime/',
      title: '一次性不限时流量套餐对比',
      primaryKeyword: '机场不限时套餐怎么选',
      intent: '一次性总量选购',
      infoGainNote: '按真实每GB购置单价客观排序与风险边界',
      sourceBasis: '套餐数据库',
      evidenceStatus: '可复核数据表',
      commercialRelation: '客观排序',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    }
  )

  writePage(
    'plans/budget/index.md',
    `---
title: 100 元以内预算怎么选机场？百元年付与低预算月付对照｜clash梯子云
shortTitle: 百元以下预算
description: 围绕 100 元首次付款上限，实算全库现行可比年付（60GB 有 8 档、61GB 仅 1 档、70GB 为 0 档）与低预算月付的真实选择边界。
category: 细分套餐研究
dataStatusLabel: 百元首付专项
schemaType: CollectionPage
updatedAt: 2026-12-19
---

# 100 元以内首次付款预算：全部常规年付实算表

> **Answer-First 结论：** 在首付不超过 ¥100 的常规在售月重置年付套餐中，共收录 **${annual100All.length} 档**。其中 60GB/月是最大聚集区，而 **69GB/月（光速云轻量版 ¥99）** 是百元内常规年付的最高单月额度；一旦单月峰值达到 70GB，百元内常规年付将直接归零。

${renderPlanTable(annual100All)}

<BrandCharts mode="annual-under-100" />

查看完整研究数据与排除明细：[100 元以内年付分水岭数据报告](/lab/annual/) · [打开匹配器自定义预算](/plans/match/?budget=100)
`,
    ledger,
    {
      url: '/plans/budget/',
      title: '100 元以内预算怎么选机场',
      primaryKeyword: '100元以内年付机场',
      intent: '低预算消费决策',
      infoGainNote: '百元预算全部常规年付完整清单与图表',
      sourceBasis: '231条原始价格筛选',
      evidenceStatus: '与单元测试完全一致',
      commercialRelation: '客观筛选',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    }
  )

  writePage(
    'plans/high-traffic/index.md',
    `---
title: 大流量与多设备机场套餐对比（单月 ≥200GB）｜clash梯子云
shortTitle: 大流量套餐
description: 筛选单月重置额度 ≥200GB 的现行可比机场套餐，面向 4K 流媒体、AI 素材传输、远程办公与多设备家庭用户。
category: 细分套餐研究
dataStatusLabel: ≥200GB/月专项
schemaType: CollectionPage
updatedAt: 2026-12-19
---

# 大流量与多设备机场套餐对比（单月 ≥200GB）

> **Answer-First 说明：** 多台设备并发、4K 流媒体或 AI 短剧/模型文件下载场景下，60–100GB 月额度很容易中途见底。下表从全库现行可比档位中筛选单月额度 ≥200GB 的套餐，按实付价格客观排序（已排除定制企业级与历史记录）。

${renderPlanTable(highTrafficTop)}

使用[流量计算器](/plans/usage/)核对多设备与倍率系数，或进入[智能套餐匹配器](/plans/match/?normal=180&peak=240&months=6)测算半年/全年总成本。
`,
    ledger,
    {
      url: '/plans/high-traffic/',
      title: '大流量与多设备机场套餐对比',
      primaryKeyword: '大流量机场套餐',
      intent: '重度大流量选购',
      infoGainNote: '单月200GB以上客观价格与额度对照',
      sourceBasis: '套餐数据库',
      evidenceStatus: '可复核数据表',
      commercialRelation: '客观排序',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    }
  )

  for (const r of [
    { url: '/plans/', title: '套餐价格数据库与客观排行榜', group: '选套餐与工具' },
    { url: '/plans/match/', title: '智能套餐匹配器', group: '选套餐与工具' },
    { url: '/plans/usage/', title: '机场流量计算器', group: '选套餐与工具' },
    { url: '/plans/compare/', title: '机场品牌横向比较', group: '选套餐与工具' },
    { url: '/plans/cycles/', title: '月付、年付与一次性临界点研究', group: '选套餐与工具' },
    { url: '/plans/monthly/', title: '月付机场套餐对比', group: '选套餐与工具' },
    { url: '/plans/yearly/', title: '年付机场套餐对比', group: '选套餐与工具' },
    { url: '/plans/lifetime/', title: '一次性不限时流量套餐对比', group: '选套餐与工具' },
    { url: '/plans/budget/', title: '100 元以内预算选购专题', group: '选套餐与工具' },
    { url: '/plans/high-traffic/', title: '大流量与多设备套餐专题', group: '选套餐与工具' },
  ]) {
    allGeneratedRoutes.push(r)
  }

  // =========================================================================
  // 3. /clients/ Cluster (index + platform explorer + 6 OS pages + 28 clients)
  // =========================================================================
  const clientIndexRows = clients
    .map(
      (c, i) =>
        `| ${String(i + 1).padStart(2, '0')} | [${c.name}](${c.canonicalUrl}) | ${c.platforms.join('、')} | ${c.cores.join(' / ') || '见官方说明'} | ${c.researchAngle} |`
    )
    .join('\n')

  writePage(
    'clients/index.md',
    `---
layout: wide
title: 机场代理客户端知识库（28 款归并软件与六大平台）｜clash梯子云
shortTitle: 客户端知识库
description: 完整归并 28 款代理客户端实体（Clash Verge Rev、Mihomo、FlClash、v2rayN、Shadowrocket、Stash、OpenClash 等），按六大操作系统、内核与订阅格式系统梳理。
category: 客户端知识库
dataStatusLabel: 28 款实体已归并
schemaType: CollectionPage
updatedAt: 2026-12-19
---

# 机场代理客户端知识库（28 款软件实体）

> **Answer-First 核心边界：** 代理客户端是运行在用户终端上的配置与连接管理软件，与机场订阅服务相互独立。软件免费开源不代表包含节点流量；付费购买 iOS 软件（如 Shadowrocket、Stash、Surge）也不包含任何机场订阅。

- 按系统浏览：[Windows](/clients/windows/) · [macOS](/clients/macos/) · [Android](/clients/android/) · [iOS / iPadOS](/clients/ios/) · [Linux](/clients/linux/) · [路由器 / OpenWrt](/clients/router/)
- 交互检索：[客户端兼容性查询工具](/clients/platform/)

## 28 款归并客户端总表

| 序 | 客户端 | 支持平台 | 提及内核 | 核心研究方向 |
|---:|---|---|---|---|
${clientIndexRows}
`,
    ledger,
    {
      url: '/clients/',
      title: '机场代理客户端知识库（28 款）',
      primaryKeyword: '机场代理客户端大全',
      intent: '客户端导航与知识',
      infoGainNote: '28款跨平台归并实体与六大系统分层索引',
      sourceBasis: '客户端知识库 V2.0',
      evidenceStatus: '官方入口核查归档',
      commercialRelation: '纯知识与工具',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    }
  )

  writePage(
    'clients/platform/index.md',
    `---
layout: wide
title: 客户端兼容性查询工具｜按系统、内核与机场订阅条件核对
shortTitle: 客户端兼容性查询
description: 按 Windows、macOS、Android、iOS、Linux、OpenWrt 筛选 28 款代理软件，并联动核查 34 家机场的第三方订阅支持状态。
category: 消费决策工具
dataStatusLabel: 工具 05 · 兼容性矩阵
schemaType: WebApplication
updatedAt: 2026-12-19
---

# 客户端兼容性查询工具

> **重要方法声明：** 本工具严格区分五个层次——① 软件支持某操作系统；② 内核支持某协议；③ 品牌资料记载支持第三方订阅；④ 具体套餐实际下发对应格式；⑤ 是否经过本站逐套餐实测。绝不混为一谈。

<ClientCompatibilityTool />
`,
    ledger,
    {
      url: '/clients/platform/',
      title: '客户端兼容性查询工具',
      primaryKeyword: '机场客户端兼容性查询',
      intent: '兼容性查询工具',
      infoGainNote: '操作系统+内核+机场订阅五层分离查询',
      sourceBasis: '28客户端+34品牌数据库',
      evidenceStatus: '结构化核对工具',
      commercialRelation: '中性工具',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    }
  )

  const osConfigs: Array<{ slug: string; tag: ClientRecord['platformTags'][number]; name: string; focus: string; tips: string }> = [
    {
      slug: 'windows',
      tag: 'windows',
      name: 'Windows',
      focus: '桌面端 Clash Verge Rev、v2rayN、FlClash、Clash Party 与系统代理/TUN 权限管理',
      tips: 'Windows 端安装前请核对 x64 与 arm64 架构，以及是否需要 WebView2 Runtime；仅浏览器走代理用系统代理即可，终端或全局接管再按需启用 Service Mode + TUN。',
    },
    {
      slug: 'macos',
      tag: 'macos',
      name: 'macOS',
      focus: 'Apple Silicon (arm64) 与 Intel (x86_64) 安装包区分、Clash Verge Rev / FlClash / Surge Mac',
      tips: 'macOS 选包首要核对 M 系列芯片（arm64 / Universal）与 Intel 芯片差异；开启 TUN 时需在“隐私与安全性”授权网络扩展，并避免与公司 VPN 虚拟网卡冲突。',
    },
    {
      slug: 'android',
      tag: 'android',
      name: 'Android',
      focus: 'APK 架构（arm64-v8a）、VPN 权限、后台保活与 v2rayNG / FlClash / Clash Meta for Android',
      tips: 'Android 客户端通过系统 VPN 接口接管流量，同一时刻只能激活一个 VPN 应用；安装 GitHub Release APK 需优先选择 arm64-v8a 并核对发布者签名。',
    },
    {
      slug: 'ios',
      tag: 'ios',
      name: 'iOS / iPadOS',
      focus: 'Shadowrocket（小火箭）、Stash、Quantumult X、Surge 5 与 App Store 地区商店规则',
      tips: 'iOS 代理软件上架地区、一次性买断价格或内购政策均以 Apple App Store 实际开发者页面为准；切勿购买或登录来历不明的共享 Apple ID。',
    },
    {
      slug: 'linux',
      tag: 'linux',
      name: 'Linux',
      focus: 'AppImage / DEB / RPM 安装、v2rayA 透明代理与 sing-box Desktop / Mihomo 服务化运行',
      tips: 'Linux 端应区分桌面图形环境与无头服务器环境，明确发行版包管理与 systemd 权限边界，排查时先确认环境变量与本地端口监听状态。',
    },
    {
      slug: 'router',
      tag: 'router',
      name: 'OpenWrt / 路由器',
      focus: 'OpenClash、PassWall2、Nikki 与 HomeProxy 在 OpenWrt / ImmortalWrt 下的固件与内存要求',
      tips: '软路由部署前必须核对路由器 CPU 架构、可用闪存与内存容量、firewall3/firewall4 防火墙版本，以及机场套餐是否允许局域网多设备通过路由并发。',
    },
  ]

  for (const os of osConfigs) {
    const matched = clients.filter((c) => c.platformTags.includes(os.tag))
    const rows = matched
      .map(
        (c) =>
          `| [${c.name}](${c.canonicalUrl}) | ${c.cores.join(' / ') || '见官方'} | ${c.researchAngle} | ${c.officialUrl ? `[官方入口](${c.officialUrl})` : '待核实'} |`
      )
      .join('\n')

    writePage(
      `clients/${os.slug}/index.md`,
      `---
title: ${os.name} 机场代理客户端指南（共 ${matched.length} 款收录）｜clash梯子云
shortTitle: ${os.name} 客户端
description: 汇总 ${os.name} 平台收录的 ${matched.length} 款 Clash / sing-box / Xray 代理软件，重点说明 ${os.focus}。
category: 平台客户端指南
dataStatusLabel: 收录 ${matched.length} 款软件
schemaType: CollectionPage
updatedAt: 2026-12-19
---

# ${os.name} 机场代理客户端指南（${matched.length} 款）

> **平台核心提示：** ${os.tips}

## ${os.name} 平台收录客户端对照表

| 客户端名称 | 提及内核 | 核心研究重点 | 官方项目/产品入口 |
|---|---|---|---|
${rows}

## 相关工具与排查

- [打开跨平台客户端兼容性查询器](/clients/platform/)
- [订阅导入失败或节点超时？打开故障诊断助手](/guide/diagnose/)
- [核对 34 家机场的第三方订阅支持条件](/brands/)
`,
      ledger,
      {
        url: `/clients/${os.slug}/`,
        title: `${os.name} 代理客户端指南`,
        primaryKeyword: `${os.name}代理客户端`,
        intent: '平台软件选型',
        infoGainNote: `${matched.length}款${os.name}软件架构与权限边界说明`,
        sourceBasis: '客户端知识库 V2.0',
        evidenceStatus: '官方入口已登记',
        commercialRelation: '纯知识页面',
        reviewStatus: 'needs_human_review',
        reviewer: null,
        reviewedAt: null,
      }
    )
    allGeneratedRoutes.push({ url: `/clients/${os.slug}/`, title: `${os.name} 客户端指南（${matched.length}款）`, group: '客户端知识库' })
  }

  for (const c of clients) {
    const faqs = c.faqs.map((f) => ({ q: sanitizeProse(f.question), a: sanitizeProse(f.answer) }))
    const md = `---
title: ${yamlStr(`${c.name} 下载与使用指南：${c.researchAngle}｜clash梯子云`)}
shortTitle: ${yamlStr(c.name)}
description: ${yamlStr(`${c.name} 客户端档案：覆盖支持平台（${c.platforms.join('、')}）、官方项目入口、${c.researchAngle}、订阅兼容性核查与常见问题。`)}
category: 客户端档案
dataStatusLabel: 官方入口核查：${c.checkedAt || '2026-12-09'}
schemaType: TechArticle
updatedAt: 2026-12-19
${buildFaqFrontmatter(faqs)}---

# ${c.name} 客户端详解：${c.researchAngle}

> **Answer-First 简介：** ${sanitizeProse(c.answerFirst)}

## 软件基础档案与官方入口

| 属性 | 资料核对结果 |
|---|---|
| 软件名称与 ID | ${c.name}（\`${c.clientId}\`） |
| 支持平台 | ${c.platforms.join('、')} |
| 资料提及内核与格式 | ${[...c.cores, ...c.formats].join(' / ') || '以官方文档最新说明为准'} |
| 官方项目/产品入口 | ${c.officialUrl ? `[访问官方项目/商店页](${c.officialUrl})` : '待进一步核实'} |
| 资料查阅日期 | ${c.checkedAt || '2026-12-09'}（具体版本与授权请安装前复核） |
| 同类比较对象 | ${c.compareWith.length ? c.compareWith.join('、') : '见同平台客户端列表'} |

## 核心功能事实与安装前核查

${sanitizeProse(c.summary)}

在安装并导入任何机场订阅前，建议完成以下 4 项安全与兼容性确认：

1. **核实官方发布渠道**：始终从上方官方 GitHub Release 或官方应用商店下载，切勿轻信搜索引擎广告中的第三方打包站或修改版客户端。
2. **核对芯片架构与最低系统版本**：区分 Windows x64/arm64、macOS Apple Silicon/Intel、Android arm64-v8a 或 OpenWrt 具体固件架构。
3. **区分软件能力与机场套餐权限**：${c.name} 本身不提供节点，且机场是否提供通用订阅链接由具体套餐条款决定。
4. **隐私与订阅安全**：导入失败时可使用本站[故障诊断助手](/guide/diagnose/)本地排查，切勿将私人订阅 URL 发给陌生人或未知在线转换站。

${faqs.length ? `## 常见问题（FAQ）\n\n${faqs.map((f) => `### ${f.q}\n\n${f.a}`).join('\n\n')}` : ''}

## 相关页面

- [返回 28 款客户端知识库](/clients/)
- [打开客户端兼容性查询工具](/clients/platform/)
- [光速云第三方 Clash / Shadowrocket 兼容核查](/brands/guangsuyun/)
`

    writePage(`clients/${c.slug}/index.md`, md, ledger, {
      url: c.canonicalUrl,
      title: `${c.name} 客户端指南`,
      primaryKeyword: `${c.name}使用教程`,
      intent: '客户端实体教程',
      infoGainNote: `${c.researchAngle}与官方渠道安全核验`,
      sourceBasis: `客户端知识库 V2.0:L${c.sourceLine}`,
      evidenceStatus: '官方入口已核对',
      commercialRelation: '纯知识页面',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    })
    allGeneratedRoutes.push({ url: c.canonicalUrl, title: `${c.name}（${c.platforms.join('/')}）`, group: '客户端知识库' })
  }
  allGeneratedRoutes.push(
    { url: '/clients/', title: '客户端知识库（28 款）', group: '客户端知识库' },
    { url: '/clients/platform/', title: '客户端兼容性查询工具', group: '客户端知识库' }
  )

  // =========================================================================
  // 4. /lab/ Data Research Cluster (6 pages)
  // =========================================================================
  const annual60 = filterStandardAnnualPlans(plans, 100, 60)
  const annual61 = filterStandardAnnualPlans(plans, 100, 61)
  const annual70 = filterStandardAnnualPlans(plans, 100, 70)

  writePage(
    'lab/index.md',
    `---
title: 数据研究实验室｜百元年付、实测证据库、历史价格与核验方法
shortTitle: 数据研究实验室
description: clash梯子云原创消费数据研究目录：涵盖百元年付 60GB/61GB 分水岭报告、24 张节点测速解锁原始证据库、历史性能文字记录、冲突台账与事实核验方法论。
category: 数据研究
dataStatusLabel: 可复核研究体系
schemaType: CollectionPage
updatedAt: 2026-12-19
---

# 数据研究实验室：用可复核数据替代营销话术

> **Answer-First 定位：** 本栏目汇集 clash梯子云基于 9 份原始资料与 24 张实测截图所完成的定量研究报告。所有计算均有公开口径、明确排除项与限制说明，绝不虚构测速曲线或综合排名。

<BrandCharts mode="evidence-coverage" />

## 研究报告导航

- **[百元年付套餐分水岭研究](/lab/annual/)**：为什么 60GB 与 61GB 会把候选从 ${annual60.length} 档直接压到 ${annual61.length} 档？
- **[实测证据库（24 张原始截图）](/lab/evidence/)**：光速云 2026-08-19 五张测速解锁图 + 2026-08-11 多品牌 16 张 + 3 张补充图全归档。
- **[历史性能文字记录归档](/lab/history/)**：2026-10-19 非晚高峰历史文字样本与为何不能将其当作本站实测。
- **[历史价格快照与资料冲突台账](/lab/prices/)**：如实记录 ${sourceAudit.conflicts.length} 项资料冲突（含光速云 3 档额外记录与快狸异常候选链接）。
- **[研究、统计与证据核验方法论](/lab/method/)**：公开本站 9 种事实状态、流量公式、单价口径与反作弊编辑红线。
`,
    ledger,
    {
      url: '/lab/',
      title: '数据研究实验室',
      primaryKeyword: '机场消费数据研究',
      intent: '原创研究目录',
      infoGainNote: '数据覆盖率可视化与五份原创研究总览',
      sourceBasis: '全库数据与证据审计',
      evidenceStatus: '可复核',
      commercialRelation: '独立研究',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    }
  )

  writePage(
    'lab/annual/index.md',
    `---
title: 100 元以内年付机场研究：为什么 60GB 与 61GB 会彻底改变选购结果？
shortTitle: 百元年付分水岭报告
description: 从 231 条原始套餐记录严格剔除历史、限量、学生认证、重置不明与折合月价后，实算首付 ≤100 元常规年付在 60GB（8档）、61GB（1档）、70GB（0档）的断层结构。
category: 原创数据研究
dataStatusLabel: 231 条记录实算复核
schemaType: TechArticle
updatedAt: 2026-12-19
faqs:
  - q: 首付不超过 100 元的常规在售年付套餐里，每月 60GB 和 61GB 分别有几档？
    a: 严格排除历史档案、学生认证、限量活动、重置周期不明、折合月价和年度总流量后，全库 231 条记录中满足首付 ≤100 元且 ≥60GB/月的常规月重置年付共有 8 档；而提高 1GB 到 ≥61GB/月后仅剩 1 档（光速云轻量版 99元/年 69GB/月）；提高到 ≥70GB/月则为 0 档。
  - q: 为什么灵动云 99 元 70GB 年付和飞猫云 84 元学生版没有计入本榜？
    a: 灵动云在原始品牌清单 V2.2 中属于 4 家历史档案品牌之一，不纳入现行在售对比；飞猫云学生版需要特定学生身份资格，非无门槛常规套餐；唯兔云 79.90 元年付标注限量款；快狸 120 元年付既超百元又未注明重置周期。
---

# 100 元以内年付机场研究：60GB、61GB 与 70GB 的真实断层

> **Answer-First 核心发现：** 在全库 **231 条原始含价格记录** 中，严格排除历史档案、活动限量、身份限制（学生版）、企业定制、重置周期不明、折合月价及总流量包之后，筛选“首付实付 ≤ ¥100、常规在售、按月重置的年付套餐”，我们得到了一个极其清晰的阶梯断层：**≥60GB/月有 ${annual60.length} 档 → ≥61GB/月骤降至 ${annual61.length} 档 → ≥70GB/月归零（${annual70.length} 档）**。

<BrandCharts mode="annual-under-100" />

## 一、三道门槛的可追溯候选明细

### 门槛 A：首付 ≤ ¥100 且单月 ≥ 60GB（共 ${annual60.length} 档）

${renderPlanTable(annual60)}

### 门槛 B：首付 ≤ ¥100 且单月 ≥ 61GB（共 ${annual61.length} 档）

${renderPlanTable(annual61)}

### 门槛 C：首付 ≤ ¥100 且单月 ≥ 70GB（共 ${annual70.length} 档）

在当前在售无门槛口径下，符合条件的数量为 **0 档**。距离最近的两条记录分别是：
- **暮光加速 · 年付轻量版（¥109/年，70GB/月）**：满足 70GB/月，但实付首付超出 ¥100 上限 9 元。
- **灵动云 · 灵动·穿云（¥99/年，70GB/月）**：价格与流量看似满足，但属于 V2.2 明确标记的**历史档案品牌**，不纳入当前可比推荐。

## 二、常见被排除的“伪百元年付”对照说明

- **仅提供折合月价但缺失实付总额**：例如部分资料仅写“年付折合约 X 元/月”而无明确实付年费，禁止反推。
- **年度总流量非月重置**：如小明 Cloud \`365天-600G（¥20）\` 属于 365 天共享 600GB 总池，口径不同于月重置年付。
- **身份与限量限制**：飞猫云学生版（¥84/50GB）有身份门槛；唯兔云年付限量款（¥79.90/45GB）为限量活动。

## 三、常见问题

### 首付不超过 100 元的常规在售年付套餐里，每月 60GB 和 61GB 分别有几档？

严格排除历史档案、学生认证、限量活动、重置周期不明、折合月价和年度总流量后，全库 231 条记录中满足首付 ≤100 元且 ≥60GB/月的常规月重置年付共有 8 档；而提高 1GB 到 ≥61GB/月后仅剩 1 档（光速云轻量版 99元/年 69GB/月）；提高到 ≥70GB/月则为 0 档。

### 为什么灵动云 99 元 70GB 年付和飞猫云 84 元学生版没有计入本榜？

灵动云在原始品牌清单 V2.2 中属于 4 家历史档案品牌之一，不纳入现行在售对比；飞猫云学生版需要特定学生身份资格，非无门槛常规套餐；唯兔云 79.90 元年付标注限量款；快狸 120 元年付既超百元又未注明重置周期。

前往实操验证：[打开智能套餐匹配器亲自测试 60GB vs 70GB](/plans/match/?normal=45&peak=65&months=12&budget=100)
`,
    ledger,
    {
      url: '/lab/annual/',
      title: '100 元以内年付机场研究',
      primaryKeyword: '100元以内年付机场对比',
      intent: '原创数据研究报告',
      infoGainNote: '231条实算 8->1->0 断层研究',
      sourceBasis: '品牌清单 V2.2 231条记录',
      evidenceStatus: '自动化单元测试已复核',
      commercialRelation: '客观统计口径',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    }
  )

  writePage(
    'lab/evidence/index.md',
    `---
layout: wide
title: 实测证据库（24 张节点测速与流媒体/AI 解锁原始快照）｜clash梯子云
shortTitle: 实测证据库
description: 完整归档 24 张实测截图（光速云 2026-08-19 5张 + 2026-08-11 16品牌批次 + 微风/无忧链接 3张批次外补充图），保留测试时间、协议、异常低速与限制说明。
category: 原始实测证据
dataStatusLabel: 24 张 WebP 原图归档
schemaType: Dataset
updatedAt: 2026-12-19
---

# 实测证据库（24 张原始节点测速与解锁快照）

> **证据使用原则：** 以下 24 张图片均由原始实测截图无损裁剪保留时间与全部数值后压缩为轻量 WebP 展示（原图保持不变）。它们只证明“在截图所示测试后端、线程数与采集时间点得到过相应结果”，**不能单独证明长期稳定性、晚高峰必然表现或跨品牌性能排名**。所有 0B、KB 级异常节点、UDP Unknown 与 YouTube 送中记录均完整保留。

- **光速云专项批次（2026-08-19，5 张）**：长沙电信 / 广西移动 / 河北联通 2Gbps 6 线程 62 节点 Shadowsocks 测速解锁图（3 张）+ 珠海联通 9Gbps 单线程 70 节点 VLESS/AnyTLS 解锁与速度图（2 张）。
- **多品牌测速批次（2026-08-11，16 张，已入 manifest）**：覆盖 SOGO云、U1S1、二猫云、飞猫云、光年梯、光速云、极连云、可信云、快狸、灵猫网络、全球云、速界、唯兔云、星岛梦、一翻云、宇宙云。
- **批次外补充证据（2026-07-18/19，3 张，已明确标注未入 08-11 manifest）**：微风网络测速图（1 张）与无忧链接测速/御三家解锁图（2 张）。

<EvidenceGallery :show-filter="true" />
`,
    ledger,
    {
      url: '/lab/evidence/',
      title: '实测证据库（24 张原始快照）',
      primaryKeyword: '机场实测测速证据库',
      intent: '实测证据核查',
      infoGainNote: '24张原始截图完整元数据与局限透明展示',
      sourceBasis: '光速云测试图包 + 16品牌测速资料包V2',
      evidenceStatus: '实测快照已归档',
      commercialRelation: '中立证据库',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    }
  )

  writePage(
    'lab/history/index.md',
    `---
title: 历史性能文字记录归档与边界说明｜clash梯子云
shortTitle: 历史性能资料
description: 归档品牌清单 V2.2 中记载的 2026-10-19 非晚高峰历史文字测速记录，明确区分历史文字记录与本站实测快照，防止误导消费者。
category: 历史资料归档
dataStatusLabel: 历史文字资料 · 非本站实测
schemaType: TechArticle
updatedAt: 2026-12-19
---

# 历史性能文字记录归档与边界说明

> **Answer-First 说明：** 原始品牌资料 V2.2 中保留了若干标注为 \`2026-10-19 非晚高峰\` 的文字性能记录。由于这些记录缺少原始测速截图、测试后端带宽、线程数、丢包率与抖动样本，本站一律归类为**历史文字资料（historical）**，绝不包装为本站独立实测，也不将其转化为所谓“全天稳定速度排行”。

## 光速云 2026-10-19 非晚高峰历史文字记录对照

| 地区 | 原始文字延迟 | 原始文字速度 | 证据状态与限制 |
|---|---|---|---|
| 香港 | 22ms | 529Mbps | 历史文字记录，缺原图与完整测试条件 |
| 台湾 | 41ms | 114Mbps | 非晚高峰单次记录，不可外推晚高峰 |
| 新加坡 | 46ms | 387Mbps | 注意 1 MB/s = 8 Mbps 单位换算 |
| 日本 | 57ms | 135Mbps | 缺抖动与丢包统计 |
| 美国 | 143ms | 18Mbps | 跨洋物理延迟天然偏高 |

如需查看具备截图、测试工具与节点明细的 2026 年测速样本，请前往[实测证据库（24 张原图）](/lab/evidence/)。
`,
    ledger,
    {
      url: '/lab/history/',
      title: '历史性能文字记录归档',
      primaryKeyword: '机场历史测速资料',
      intent: '历史证据溯源',
      infoGainNote: '严格区分历史文字记录与带截图实测快照',
      sourceBasis: '品牌清单 V2.2',
      evidenceStatus: '历史文字记录',
      commercialRelation: '独立归档',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    }
  )

  const conflictRows = sourceAudit.conflicts
    .map((c) => {
      const safeDetail = c.detail.replace(/(https?:\/\/[^\s;；]+)/g, '`$1`')
      return `| ${c.brandName} | ${c.topic} | ${safeDetail} | ${c.resolution} | ${c.sourceLines} |`
    })
    .join('\n')

  writePage(
    'lab/prices/index.md',
    `---
layout: wide
title: 历史价格快照机制与原始资料冲突台账｜clash梯子云
shortTitle: 历史价格与冲突台账
description: 公开本站历史价格单点快照记录规则（不生成虚构走势曲线）与全部原始资料冲突台账（含光速云 3 档额外记录及多候选/异常推广链接处理）。
category: 价格与审计
dataStatusLabel: 共登记 ${sourceAudit.conflicts.length} 项资料冲突
schemaType: Dataset
updatedAt: 2026-12-19
---

# 历史价格快照机制与原始资料冲突台账

> **价格追踪红线：** 同一品牌、同一产品、相同流量额度、相同币种与相同付款周期拥有**至少两个不同日期的真实观测点**时，才允许计算涨跌幅或绘制变化趋势。当前资料库多数套餐仅有单次基准快照，因此本站只展示单点记录与来源行号，**绝不伪造历史价格走势曲线**。

## 原始资料冲突与异常处理公开台账（共 ${sourceAudit.conflicts.length} 项）

| 涉及品牌 | 冲突/异常主题 | 原始资料细节 | 本站工程处理方案 | 溯源位置 |
|---|---|---|---|---|
${conflictRows}

## 4 家历史档案品牌隔离清单

- [宇宙云（/brands/yuzoucloud/）](/brands/yuzoucloud/)
- [灵动云（/brands/lingdongcloud/）](/brands/lingdongcloud/)
- [浪网（/brands/wavenet/）](/brands/wavenet/)
- [边缘节点（/brands/edgenova/）](/brands/edgenova/)

上述 4 家品牌及 Firefly 的 2026-08-09 历史补充表（20 条记录）全部保留在数据底座供溯源，但在自动套餐匹配器与现行价格排行榜中默认排除。
`,
    ledger,
    {
      url: '/lab/prices/',
      title: '历史价格快照与资料冲突台账',
      primaryKeyword: '机场历史价格与资料冲突',
      intent: '透明数据审计',
      infoGainNote: '公开全部6项冲突明细与单点快照防伪规则',
      sourceBasis: 'source-audit.json',
      evidenceStatus: '程序化审计输出',
      commercialRelation: '独立审计',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    }
  )

  writePage(
    'lab/method/index.md',
    `---
title: 研究方法、事实状态分类与计算口径说明｜clash梯子云
shortTitle: 研究与核验方法
description: 公开 clash梯子云 的资料优先级、9 种事实状态定义、流量计算公式、商业与客观分离原则及未来真实测速录入规范。
category: 方法论
dataStatusLabel: 公开透明规范
schemaType: TechArticle
updatedAt: 2026-12-19
---

# 研究、核验方法与计算口径说明

## 一、资料读取优先级

1. 用户当前明确确认的项目规则与授权边界。
2. 主推品牌专档（《主推光速云品牌信息.txt》）。
3. 综合品牌清单 V2.2（34 家品牌、231 条原始含价格行、816 组候选词、204 条问答）。
4. 实测测速与解锁图片包（2026-08-19 光速云 5 张 + 2026-08-11 16 品牌 + 3 张补充图）。
5. 客户端、AI 工具、免费资源与 AI 短剧专项知识库。

## 二、九种事实状态严格区分

本站数据模型强制区分以下状态，绝不用“正常/推荐”一词混为一谈：用户提供资料、品牌宣传资料、历史文字记录、已核验事实、实测快照、衍生计算值、资料冲突、未知（null）及尚未测试。

## 三、所有消费工具统一数学口径

- **期间预计累计流量**：\`(普通月流量 × (使用月数 - 1) + 最忙月流量) × 倍率\`。
- **年付折合月价**：仅在已知真实年付总价时计算 \`年付总价 ÷ 12\`，并强制保留实付年费标注；若原表仅有折合月价，绝不反推实付总额。
- **有效利用率**：\`实际已用流量 ÷ 名义套餐总流量\`；按月重置未用额度默认不结转。
- **商业分离原则**：15 家商业展示顺序与客观价格排行、智能套餐匹配完全隔离，佣金权重为 0。
`,
    ledger,
    {
      url: '/lab/method/',
      title: '研究、核验方法与计算口径说明',
      primaryKeyword: '机场评测方法论',
      intent: '透明度与E-E-A-T',
      infoGainNote: '公开9类事实状态与全站统一数学口径',
      sourceBasis: '内容矩阵V3.0 + 图表规范V2.0',
      evidenceStatus: '工程级约束',
      commercialRelation: '独立方法论',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    }
  )

  for (const r of [
    { url: '/lab/', title: '数据研究实验室总览', group: '数据研究' },
    { url: '/lab/annual/', title: '百元年付分水岭研究报告', group: '数据研究' },
    { url: '/lab/evidence/', title: '实测证据库（24 张原始截图）', group: '数据研究' },
    { url: '/lab/history/', title: '历史性能文字记录归档', group: '数据研究' },
    { url: '/lab/prices/', title: '历史价格与资料冲突台账', group: '数据研究' },
    { url: '/lab/method/', title: '研究与核验方法论', group: '数据研究' },
  ]) {
    allGeneratedRoutes.push(r)
  }

  // =========================================================================
  // 5. /guide/ Knowledge & Troubleshooting Cluster (7 pages)
  // =========================================================================
  writePage(
    'guide/index.md',
    `---
title: Clash 订阅与机场使用指南总览｜clash梯子云
shortTitle: 使用指南
description: 从第一次选购 Clash 订阅、导入配置、排查节点超时到理解 IEPL/IPLC 专线、识别预付风险与 AI/流媒体条件，一站式中文网络知识指南。
category: 使用指南
dataStatusLabel: 6 大核心教程
schemaType: CollectionPage
updatedAt: 2026-12-19
---

# Clash 订阅与机场使用指南

- **[新手入门必读](/guide/start/)**：第一次买 Clash 订阅应该先算什么、怎么避开年付折合价与专属客户端坑？
- **[订阅与配置知识](/guide/subscription/)**：看懂 Clash YAML、sing-box JSON、Base64 订阅与规则分流模式。
- **[故障诊断助手（交互决策树）](/guide/diagnose/)**：11 类常见故障一步步定位，绝不收集私人订阅链接。
- **[网络技术与协议百科](/guide/network/)**：厘清 IEPL、IPLC、BGP、中转直连、原生 IP、VLESS、Trojan 与流量倍率。
- **[风险情报与消费避坑](/guide/risk/)**：如何评估长期预付风险、识别虚假测速、核对退款与应对服务异常。
- **[AI 与流媒体使用条件研究](/guide/media/)**：ChatGPT、Claude、Gemini、Netflix、Disney+、YouTube 地区与风控边界。
`,
    ledger,
    {
      url: '/guide/',
      title: '使用指南总览',
      primaryKeyword: 'Clash使用指南',
      intent: '教程专题导航',
      infoGainNote: '六大核心知识支柱完整导航',
      sourceBasis: '知识库融合整理',
      evidenceStatus: '编辑原创',
      commercialRelation: '纯教程',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    }
  )

  writePage(
    'guide/start/index.md',
    `---
title: 新手第一次买 Clash 机场订阅必读：5 步防踩坑流程｜clash梯子云
shortTitle: 新手入门必读
description: 面向零基础中文用户，按“估流量→定周期→查客户端→核风险→先短试”五步完成第一次 Clash 订阅选购，远离折合月价陷阱与伪无限流量。
category: 新手入门
dataStatusLabel: 实用选购教程
schemaType: TechArticle
updatedAt: 2026-12-19
---

# 新手第一次买 Clash 机场订阅必读：5 步防踩坑流程

> **Answer-First 核心建议：** 第一次买机场不要先看排行榜，也不要上来就买两年或三年长周期。先花 2 分钟按“**估峰值流量 → 看真实首付 → 查 Clash 兼容性 → 短周期月付试水**”走完下面五步，可以避开 90% 的消费踩坑。

## 第一步：先算最忙单月流量，再看套餐额度

大多数套餐按月重置且未用流量不结转。打开[流量计算器](/plans/usage/)填入你日常网页、1080P/4K 视频时长与设备数，重点记下**最忙月峰值**，再带入[智能套餐匹配器](/plans/match/)。

## 第二步：分清四种价格话术

- **“折合 8.25 元/月” ≠ 月付 8.25 元**：实际首付是一整年的 ¥99。
- **“不限时 / 永久 247GB” ≠ 每月 247GB**：它是用完即止的总量池，且不等于服务商永久运营。
- **“不限设备” ≠ 随意多人共享**：多设备合计流量依然共用同一额度，过度多 IP 共享易触发风控。
- **“最高 2.5Gbps” ≠ 晚高峰实测跑满**：标称是单节点机房上限，真实速率受本地运营商与晚高峰负载影响。

## 第三步：核对你要用的设备与客户端

部分机场低价档或专属客户端策略不支持直接导出 Clash YAML 订阅。在[客户端兼容性查询器](/clients/platform/)确认你的 Windows / macOS / Android / iOS 软件与目标品牌资料一致后再下单。

## 第四步：首单优先小额月付或百元内试错

首次接触某家品牌时，建议先用 1 个月实际月付验证自家宽带晚高峰表现、ChatGPT/Netflix 等常用目标节点是否满足需要，切忌首单重仓两年付、三年付。

## 第五步：保存安全习惯与备用意识

只从官方 GitHub 或应用商店下载客户端；绝不把私人订阅地址发给陌生在线转换网站；高优先级办公建议保留轻量一次性备用方案。
`,
    ledger,
    {
      url: '/guide/start/',
      title: '新手第一次买 Clash 机场订阅必读',
      primaryKeyword: '新手机场怎么选',
      intent: '新手选购教程',
      infoGainNote: '五步消费防踩坑操作模型',
      sourceBasis: '本站独立研究模型',
      evidenceStatus: '编辑原创',
      commercialRelation: '中性指南',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    }
  )

  writePage(
    'guide/subscription/index.md',
    `---
title: Clash 订阅格式、规则分流与配置安全完全指南｜clash梯子云
shortTitle: 订阅与配置知识
description: 解释 Clash YAML、sing-box JSON、Base64 URI 三大订阅格式差异，以及 Rule/Global/Direct 分流模式、Fake-IP 与订阅链接隐私保护要点。
category: 订阅与配置
dataStatusLabel: 技术基础指南
schemaType: TechArticle
updatedAt: 2026-12-19
---

# Clash 订阅格式、规则分流与配置安全指南

> **Answer-First 说明：** 订阅链接本质上是一段由机场后台动态生成的节点与分流配置文件地址。导入失败最常见的原因是**订阅格式与客户端内核不匹配**（例如把 sing-box JSON 导入传统 Clash，或用停更旧内核导入 VLESS/Hysteria 2 节点）。

## 常见订阅格式与对应客户端

| 配置格式 | 典型内核 | 代表客户端 | 常见注意事项 |
|---|---|---|---|
| **Clash YAML** | Mihomo（原 Clash Meta） | Clash Verge Rev、FlClash、Clash Mi、Stash、OpenClash | 需使用现代 Mihomo 内核以支持 VLESS / Hysteria 2 / AnyTLS |
| **sing-box JSON** | sing-box | sing-box for iOS/Android/macOS、Hiddify、Karing、HomeProxy | 结构更严格，不同大版本字段可能有变更 |
| **Base64 / 分享 URI** | Xray / V2Ray | v2rayN、v2rayNG、Shadowrocket | 节点清单轻量，分流规则通常由客户端本地规则集补充 |

## 规则（Rule）、全局（Global）与直连（Direct）怎么选？

- **规则模式（Rule，日常首选）**：国内常见站点直连、海外受限站点走代理，既能降低国内网站延迟，又能避免国内大文件下载白白消耗机场流量。
- **全局模式（Global，仅排障或特殊场景）**：全部流量强制经代理节点转发，会显著增加流量消耗与国内访问延迟。
- **直连模式（Direct）**：仅保留软件运行但不走代理节点，适合对比排查本地宽带是否正常。

遇到订阅无法更新或解析报错，请使用[故障诊断助手](/guide/diagnose/)定位具体步骤。
`,
    ledger,
    {
      url: '/guide/subscription/',
      title: 'Clash 订阅格式与配置安全指南',
      primaryKeyword: 'Clash订阅格式',
      intent: '技术配置教程',
      infoGainNote: '三大订阅格式、内核边界与分流模式实操',
      sourceBasis: '客户端知识库 V2.0',
      evidenceStatus: '技术事实',
      commercialRelation: '纯教程',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    }
  )

  writePage(
    'guide/diagnose/index.md',
    `---
layout: wide
title: Clash 与代理客户端故障诊断助手（11 类交互式排查树）｜clash梯子云
shortTitle: 故障诊断助手
description: 覆盖客户端无法启动、订阅更新失败、格式不兼容、配置解析报错、节点超时、DNS 异常、系统代理/TUN 冲突、并发限制与流量耗尽的 11 类本地排查决策树。
category: 故障诊断工具
dataStatusLabel: 工具 08 · 本地运行零隐私收集
schemaType: WebApplication
updatedAt: 2026-12-19
---

# Clash 与代理客户端故障诊断助手

> **Answer-First 说明：** 选择你当前遇到的故障症状，系统会按“本地环境 → 权限与架构 → 订阅与内核 → 节点与账单”的顺序给出可执行的核查步骤。本工具全程纯前端本地运行，绝不收集任何私人订阅地址或账号凭据。

<TroubleshootWizardTool />
`,
    ledger,
    {
      url: '/guide/diagnose/',
      title: '故障诊断助手',
      primaryKeyword: 'Clash订阅失败节点超时排查',
      intent: '故障排查工具',
      infoGainNote: '11类结构化排查决策树与零隐私设计',
      sourceBasis: '工程与客户端知识库',
      evidenceStatus: '可交互工具',
      commercialRelation: '纯工具',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    }
  )

  writePage(
    'guide/network/index.md',
    `---
title: 机场网络技术百科：IEPL、IPLC、BGP、VLESS 与流量倍率详解｜clash梯子云
shortTitle: 网络技术百科
description: 清晰区分线路架构（IEPL/IPLC/中转/直连）、路由机制（BGP）、传输协议（VLESS/Trojan/Shadowsocks/Hysteria 2）、IP 属性与延迟/抖动/丢包指标。
category: 网络技术百科
dataStatusLabel: 客观术语词典
schemaType: TechArticle
updatedAt: 2026-12-19
---

# 机场网络技术与协议百科：别把线路、协议和 IP 属性混为一谈

> **Answer-First 核心概念：** 选购机场时最容易被营销话术混淆的四组概念是：**传输线路（IEPL/IPLC/中转/直连）**、**路由调度（BGP）**、**代理协议（VLESS/Trojan/SS/Hysteria 2）** 以及 **落地 IP 属性（机房 IP/商宽/住宅/原生）**。它们分别属于网络栈的不同层级，任何单一标签都不能替代真实网络体验。

## 1. 线路与路由：IEPL、IPLC、中转与直连

- **直连**：用户本地宽带直接连接海外目标服务器，晚高峰易受国际出口拥堵与丢包影响。
- **公网中转（BGP 入口）**：先连国内多线 BGP 入口机房，再由机房跨境转发至海外落地节点，改善跨运营商接入，但跨境段仍受公网波动制约。
- **IPLC / IEPL 专线**：分别指国际私有租用电路与国际以太网专线，数据通过点对点专线过境。理论上晚高峰波动更小，但**专线名称不等于一定低延迟或不拥堵**，仍取决于入口带宽是否超卖与落地机房质量。

## 2. 代理协议：Shadowsocks、VLESS、Trojan、Hysteria 2

- **Shadowsocks / Trojan / VLESS**：主流基于 TCP/TLS 的代理协议；VLESS 配合 Reality 等特性在现代 Mihomo 与 sing-box 内核中普及度极高。
- **Hysteria 2 / TUIC**：基于 QUIC (UDP) 的协议，在丢包环境下吞吐抗性较好，但部分地区运营商存在 UDP QoS 限速，需实测本地宽带。

## 3. 流量倍率与速率单位换算

- **流量倍率**：若某专线节点标注 \`2×\` 或 \`3×\`，实际下载 10GB 文件会从套餐扣除 20GB 或 30GB。
- **速率单位（Mbps vs MB/s）**：十进制下 \`1 MB/s = 8 Mbps\`。测速图中的 \`50 MB/s\` 约等于 \`400 Mbps\` 带宽，对比不同截图时务必先统一单位。
`,
    ledger,
    {
      url: '/guide/network/',
      title: '机场网络技术与协议百科',
      primaryKeyword: 'IEPL和IPLC专线区别',
      intent: '技术概念百科',
      infoGainNote: '四层技术概念解耦与单位/倍率换算',
      sourceBasis: '图表规范V2.0 + 客户端知识库',
      evidenceStatus: '技术标准事实',
      commercialRelation: '纯知识',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    }
  )

  writePage(
    'guide/risk/index.md',
    `---
title: 机场消费风险、预付资金保护与虚假测速识别清单｜clash梯子云
shortTitle: 风险与消费避坑
description: 理性分析机场长期订阅预付风险、退款条款缺失、单次故障与跑路的区别、虚假测速识别要点及账号隐私保护准则。
category: 风险与避坑
dataStatusLabel: 消费者保护指南
schemaType: TechArticle
updatedAt: 2026-12-19
---

# 机场消费风险、预付控制与避坑核查清单

> **Answer-First 核心原则：** 任何网络订阅服务都存在运营变动、节点波动与路由调整的客观风险。降低损失的最有效方法不是寻找“承诺永不跑路”的广告，而是**控制单次预付上限、优先短周期验证、核对退款条款并保留低成本备用方案**。

## 一、识别高风险消费信号的 6 条红线

1. **只展示折合月价、隐藏真实首付**：诱导用户一次付清 1–3 年费用。
2. **用单次 10Gbps 机房测速图冒充“家庭晚高峰实测”**：未标注时间、运营商、线程数和异常节点的完美满绿测速图可信度极低。
3. **承诺“100% 永久解锁所有 AI 与流媒体”**：平台 IP 风控随时变化，任何永久承诺都不符合技术现实。
4. **“永久套餐 / 终身会员”重金锁单**：服务商运营周期不可预测，建议将一次性总量包的预算控制在可承受的沉没成本内。
5. **免费机场与来历不明共享订阅**：往往伴随流量劫持、隐私泄露或高频失效，严禁在不受信任节点下处理敏感金融或核心凭证。
6. **官网短期打不开 ≠ 必然跑路**：域名临时被屏蔽或维护也会导致无法访问，应多渠道核对官方公告，同时避免在异常期间盲目续费。
`,
    ledger,
    {
      url: '/guide/risk/',
      title: '机场消费风险与避坑清单',
      primaryKeyword: '机场跑路风险避坑',
      intent: '风险评估与消费保护',
      infoGainNote: '6条可量化风险识别红线与预付控制策略',
      sourceBasis: '内容矩阵V3.0风险治理规范',
      evidenceStatus: '编辑原创',
      commercialRelation: '消费者保护',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    }
  )

  writePage(
    'guide/media/index.md',
    `---
title: AI 办公（ChatGPT/Claude/Gemini）与流媒体网络条件研究｜clash梯子云
shortTitle: AI 与流媒体条件
description: 拆解使用 ChatGPT、Claude、Gemini、Netflix、Disney+、YouTube 与 TikTok 时“网页可达、脚本解锁、真实账号风控”三层独立边界，并结合 2026 实测快照说明限制。
category: 场景应用研究
dataStatusLabel: 实证边界解读
schemaType: TechArticle
updatedAt: 2026-12-19
---

# AI 办公与流媒体网络使用条件研究

> **Answer-First 结论：** 使用 AI 工具或流媒体服务能否顺利运行，取决于**服务商官方支持地区、个人账户资格、落地 IP 声誉与终端环境**四项独立条件。**购买机场订阅不自动包含任何 AI 会员、流媒体账号，也不保证绕过平台账号风控。**

## 为什么“测速图绿标解锁”不等于“真实账号长期无风控”？

1. **脚本检测仅验证匿名请求响应**：例如流媒体解锁脚本只检测片库接口返回地区，不验证你在登录真实账号后是否会触发家庭共享校验或机房 IP 限流。
2. **同品牌不同地区节点差异极大**：以本站归档的[光速云 2026-08-19 实测快照](/lab/evidence/)为例，同一订阅内，新加坡与日本节点在样本中对 OpenAI/Netflix 解锁较好，但香港节点 OpenAI 标注为“仅APP(HK)”、多节点 Gemini 失败、且 VLESS 快照中新加坡/台湾部分节点 YouTube 标示“送中(CN)”。
3. **实操建议**：AI 重度办公用户应优先选择**日本、新加坡、美国**等明确在官方支持名单内的地区节点，并避免频繁跨国切换 IP 触发账号安全验证。

延伸查看：[AI 工具知识库（45 份）](/ai/) · [AI 短剧与漫剧制作专题](/ai/short-drama/)
`,
    ledger,
    {
      url: '/guide/media/',
      title: 'AI 办公与流媒体网络条件研究',
      primaryKeyword: 'ChatGPT与Netflix机场条件',
      intent: '应用场景研究',
      infoGainNote: '三层解锁边界与2026真实快照反例佐证',
      sourceBasis: '实测证据库 + 图表规范V2.0',
      evidenceStatus: '结合2026实测图佐证',
      commercialRelation: '中性场景研究',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    }
  )

  for (const r of [
    { url: '/guide/', title: '使用指南总览', group: '使用指南' },
    { url: '/guide/start/', title: '新手第一次买 Clash 订阅必读', group: '使用指南' },
    { url: '/guide/subscription/', title: '订阅格式与配置安全指南', group: '使用指南' },
    { url: '/guide/diagnose/', title: '故障诊断助手（11 类）', group: '使用指南' },
    { url: '/guide/network/', title: '网络技术与协议百科', group: '使用指南' },
    { url: '/guide/risk/', title: '风险情报与消费避坑', group: '使用指南' },
    { url: '/guide/media/', title: 'AI 与流媒体使用条件研究', group: '使用指南' },
  ]) {
    allGeneratedRoutes.push(r)
  }

  // =========================================================================
  // 6. /ai/, /ai/short-drama/, /resources/ (Extended Knowledge Systems)
  // =========================================================================
  writePage(
    'ai/index.md',
    `---
layout: wide
title: AI 工具知识库（45 份实体档案）｜对话、编程、研究与本地模型｜clash梯子云
shortTitle: AI 工具知识库
description: 结构化整理 45 份 AI 工具档案，覆盖对话助手、编程开发、搜索研究、图像/视频/音频生成与本地模型，明确账户资格、地区条件与网络传输需求。
category: AI 工具扩展库
dataStatusLabel: 45 份结构化档案
schemaType: CollectionPage
updatedAt: 2026-12-19
---

# AI 工具知识库（45 份结构化实体档案）

> **Answer-First 说明：** 本知识库完整导入 45 份 AI 工具档案，围绕中文用户的实际办公、研发与创作需求整理官方入口、分类定位与使用限制。**AI 工具的账户资格、收费条款与地区规则与机场服务相互独立**，不强制绑定购买任何网络订阅。

- 垂直专题入口：[AI 短剧与 AI 漫剧制作大全（40 款工具 + 成本计算器）](/ai/short-drama/)

<AiResourceDirectoryTool kind="ai-tools" />
`,
    ledger,
    {
      url: '/ai/',
      title: 'AI 工具知识库（45 份）',
      primaryKeyword: 'AI工具大全',
      intent: 'AI工具目录与条件',
      infoGainNote: '45份跨分类实体与官方入口结构化检索',
      sourceBasis: 'AI工具知识库 V1.0',
      evidenceStatus: '官方资料归档',
      commercialRelation: '无AI工具佣金绑定',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    }
  )

  const sdTopicFaqs = shortDrama.topicFaqs.map((f) => ({
    q: sanitizeProse(f.question),
    a: sanitizeProse(f.answer),
  }))

  writePage(
    'ai/short-drama/index.md',
    `---
layout: wide
title: AI 短剧与 AI 漫剧制作专题：40 款工具、九步工作流与成本计算器｜clash梯子云
shortTitle: AI 短剧与漫剧制作
description: 完整导入 40 份 AI 短剧与漫剧制作工具档案（6 大环节、跨库实体去重）、九步制作工作流、单集成本与流量估算器、版权与 AI 标识核查清单及 20 条专题问答。
category: AI 短剧专题
dataStatusLabel: 40 款工具 · 6 大环节 · 20 条专题问答
schemaType: TechArticle
updatedAt: 2026-12-19
${buildFaqFrontmatter(sdTopicFaqs.slice(0, 10))}---

# AI 短剧与 AI 漫剧制作专题：工具库、九步工作流与单集成本核算

> **Answer-First 说明：** AI 短剧/漫剧生产并非“一键生成爆款”，而是由**剧本策划、角色与分镜图像、视频生成、创作工作室、配音音频、剪辑字幕与交付** 6 大环节组成的迭代工程。本专题完整归档 **40 份工具档案**，并与主 AI 工具库执行严格跨库实体去重（如复用 ChatGPT、Claude、Gemini、Runway 主实体 ID，同时严格区分即梦与 Seedance、Google Flow 与 Veo 等独立产品/模型实体）。

## 一、AI 短剧单集成本与传输流量计算器（工具 09）

<ShortDramaCostTool />

## 二、九步短剧与漫剧制作工作流（含人工审核节点）

1. **故事策划与受众定位**：明确题材、单集时长（1–2 分钟常见）与节奏钩子。
2. **分集剧本与台词拆解**：人工审核人物逻辑矛盾与台词口语化，避免直接照搬未授权小说。
3. **角色设定与三视图资产**：建立固定提示词与参考图库，锁定发型、服饰与年龄特征。
4. **分镜表与关键帧图像**：将剧本拆解为 20–40 个镜头，先确定静态构图再进视频生成，显著降低返工成本。
5. **图生视频 / 参考生视频**：记录模型版本、抽卡次数与废片率，筛选动作连贯与口型自然镜头。
6. **配音、对口型与背景音乐**：核查声音克隆授权与音乐商用许可，严禁未经授权克隆真人声线。
7. **剪辑、字幕校对与画质交付**：人工校对人名、断句、时间轴与竖屏安全区。
8. **权利核查与平台 AI 标识**：发行前核查剧本、图片、字体、音乐授权，并按发行平台规范履行 AI 生成内容标识义务。
9. **真实数据复盘**：基于实际播放与成本账本迭代下一集抽卡流程，不采信未经证实的虚假收益神话。

## 三、40 款短剧与漫剧工具全库检索（6 大分类）

<AiResourceDirectoryTool kind="short-drama" />

## 四、AI 短剧与漫剧核心专题问答（FAQ）

${sdTopicFaqs
  .slice(0, 10)
  .map((f) => `### ${f.q}\n\n${f.a}`)
  .join('\n\n')}

### 更多专题延伸问答（Q11–Q20 速查）

${sdTopicFaqs
  .slice(10)
  .map((f, idx) => `- **Q${idx + 11}. ${f.q}**：${f.a}`)
  .join('\n')}
`,
    ledger,
    {
      url: '/ai/short-drama/',
      title: 'AI 短剧与 AI 漫剧制作专题',
      primaryKeyword: 'AI短剧与AI漫剧制作工具',
      intent: '垂直AI创作工具与成本决策',
      infoGainNote: '40款工具跨库去重+九步工作流+成本计算器+20条问答',
      sourceBasis: 'AI短剧知识库 V1.0',
      evidenceStatus: '官方资料与未实测明确标注',
      commercialRelation: '无推广绑定',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    }
  )

  writePage(
    'resources/index.md',
    `---
layout: wide
title: 免费资源与开源实用工具库（48 份合法资源）｜clash梯子云
shortTitle: 免费资源库
description: 精选 48 份合法免费网络检测、SEO 工具、静态建站、开源软件、设计与免费 AI 资源，严格区分开源、免费基础版与限时额度，绝不收录盗版破解或共享账号。
category: 免费资源库
dataStatusLabel: 48 份合法资源
schemaType: CollectionPage
updatedAt: 2026-12-19
---

# 免费资源与开源实用工具库（48 份合法资源）

> **Answer-First 合规底线：** 本栏目完整归档 **48 份合法免费资源**，明确区分开源软件、免费公共服务、免费基础计划与免费额度。本站**严禁**发布盗版软件、破解补丁、共享账号、盗用订阅或来历不明的安装包；同时提醒读者，“免费使用”不等于“无条件可商用、免水印或永久免费”。

<AiResourceDirectoryTool kind="free-resources" />
`,
    ledger,
    {
      url: '/resources/',
      title: '免费资源与开源实用工具库（48 份）',
      primaryKeyword: '免费网络检测与开源工具',
      intent: '合法免费资源发现',
      infoGainNote: '48份资源按开源/免费计划/授权边界分类检索',
      sourceBasis: '免费资源知识库 V1.0',
      evidenceStatus: '官方合法入口归档',
      commercialRelation: '纯免费资源库',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    }
  )

  allGeneratedRoutes.push(
    { url: '/ai/', title: 'AI 工具知识库（45 份）', group: 'AI与免费资源' },
    { url: '/ai/short-drama/', title: 'AI 短剧与漫剧制作专题（40 款工具）', group: 'AI与免费资源' },
    { url: '/resources/', title: '免费资源与开源工具库（48 份）', group: 'AI与免费资源' }
  )

  // =========================================================================
  // 7. Governance, Transparency & HTML Sitemap (/about/, /editorial-policy/, /disclosure/, /privacy/, /contact/, /map/)
  // =========================================================================
  writePage(
    'about/index.md',
    `---
title: 关于 clash梯子云（CLASH TIZIY）｜独立中文网络消费研究平台
shortTitle: 关于本站
description: 了解 clash梯子云（clashtiziy.homes）的定位、独立研究原则、品牌防混淆声明与三大协同内容体系。
category: 站务与透明度
dataStatusLabel: 独立研究平台
schemaType: WebPage
updatedAt: 2026-12-19
---

# 关于 clash梯子云（CLASH TIZIY）

**clash梯子云（CLASH TIZIY，域名 \`clashtiziy.homes\`）** 是一个以“**选机场，先算清流量；看懂套餐，再决定怎么选**”为核心主张的中文网络服务消费研究平台。

## 我们的核心差异化

- **用户需求优先**：先提供流量计算器、智能套餐匹配器、品牌横向比较和故障诊断助手，即使关闭全部推广链接，站点依然具备完整工具与研究价值。
- **数据可追溯**：全站 34 家品牌、231 条原始套餐记录、28 款客户端与 24 张实测证据图统一由结构化数据底座管理，未知字段如实留白。
- **品牌防混淆**：${SITE_CONFIG.brandDisambiguationNote}
`,
    ledger,
    {
      url: '/about/',
      title: '关于 clash梯子云',
      primaryKeyword: 'clash梯子云介绍',
      intent: '品牌认知与信任',
      infoGainNote: '站点定位与防混淆声明',
      sourceBasis: 'Site DNA',
      evidenceStatus: '站务声明',
      commercialRelation: '独立媒体声明',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    }
  )

  writePage(
    'editorial-policy/index.md',
    `---
title: 编辑规范、数据真实性与纠错机制｜clash梯子云
shortTitle: 编辑与纠错规范
description: clash梯子云 编辑部坚持的七项真实性红线、冲突处理流程、人工审核台账机制与错误反馈通道。
category: 站务与透明度
dataStatusLabel: 编辑规范
schemaType: WebPage
updatedAt: 2026-12-19
---

# 编辑规范与数据真实性准则

1. **绝不伪造数据**：不虚构测速数字、不编造用户评价或星级评分、不伪造在线人数与实时库存。
2. **保留异常证据**：原始测速截图中的 0B 节点、KB 级异常低速、UDP Unknown 与 YouTube 送中记录一律保留不美化。
3. **冲突透明留痕**：当专项资料与综合清单出现档位或链接冲突时，记录冲突台账并标注待核实，不静默覆盖。
4. **人工审核闭环**：所有页面记录正文版本指纹（SHA-256），正文或核心价格变更后自动重新进入待复核状态。
5. **纠错反馈**：如发现任何品牌价格变动、链接失效或事实勘误，请通过 [联系站长](/contact/) 反馈，核实后立即更新并保留历史快照。
`,
    ledger,
    {
      url: '/editorial-policy/',
      title: '编辑规范与纠错机制',
      primaryKeyword: 'clash梯子云编辑规范',
      intent: '透明度声明',
      infoGainNote: '七项真实性红线与纠错流程',
      sourceBasis: '项目治理规范',
      evidenceStatus: '站务规范',
      commercialRelation: '独立编辑声明',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    }
  )

  writePage(
    'disclosure/index.md',
    `---
title: 商业推广关系与联盟链接披露｜clash梯子云
shortTitle: 推广关系披露
description: 透明披露 clash梯子云 的推广佣金机制、15 家商业展示顺序与客观工具排名的彻底隔离原则。
category: 站务与透明度
dataStatusLabel: 商业披露
schemaType: WebPage
updatedAt: 2026-12-19
---

# 商业推广关系与联盟链接披露

1. **推广佣金说明**：${SITE_CONFIG.affiliateDisclosure}
2. **链接规范**：本站所有对外商业推广入口统一由集中配置模块管理，强制添加 \`target="_blank" rel="nofollow sponsored noopener"\`，且在入口附近显著标注披露提示。
3. **第一主推与 15 家商业序列**：光速云为本站第一主推品牌，01–15 号品牌按指定商业展示顺序呈现；其中存在异常或双候选链接的记录（如快狸）已暂停外链跳转并保留核验提示。
4. **零干预客观工具**：智能套餐匹配器、价格排行榜、百元年付研究和品牌横向对比完全按真实价格与流量算法运算，不受佣金比例影响。
`,
    ledger,
    {
      url: '/disclosure/',
      title: '商业推广关系披露',
      primaryKeyword: 'clash梯子云推广披露',
      intent: '商业透明度',
      infoGainNote: '联盟关系、nofollow/sponsored 与客观隔离说明',
      sourceBasis: 'affiliate-links.json',
      evidenceStatus: '站务披露',
      commercialRelation: '商业透明度声明',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    }
  )

  writePage(
    'privacy/index.md',
    `---
title: 隐私说明与免责声明｜clash梯子云
shortTitle: 隐私与免责声明
description: clash梯子云 本地工具零隐私收集承诺、不代购不代付声明及第三方服务免责边界。
category: 站务与透明度
dataStatusLabel: 隐私与免责
schemaType: WebPage
updatedAt: 2026-12-19
---

# 隐私说明与免责声明

## 隐私保护承诺

- 本站所有消费计算器、套餐匹配器与故障诊断助手均在你的浏览器本地执行，**不会**向服务器上传你的用量数据。
- 本站**绝不**索要或收集任何用户的机场订阅链接、账号密码、访问令牌、二维码或私人配置文件。

## 免责声明

- 本站为独立信息研究与消费工具平台，**不是** Clash、光速云、梯子云或任何机场/软件品牌的官方机构或客服渠道。
- 所有价格、流量周期、节点与解锁信息均来源于资料整理或特定时间点快照，随时可能变动；用户应在充分了解适用法律法规与服务条款后自行决策并承担相应责任。
`,
    ledger,
    {
      url: '/privacy/',
      title: '隐私说明与免责声明',
      primaryKeyword: 'clash梯子云隐私政策',
      intent: '合规与免责',
      infoGainNote: '零订阅收集与独立平台免责边界',
      sourceBasis: '站点合规规范',
      evidenceStatus: '站务声明',
      commercialRelation: '合规声明',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    }
  )

  writePage(
    'contact/index.md',
    `---
title: 联系站长与资料纠错入口｜clash梯子云
shortTitle: 联系站长
description: 通过 Telegram @XXFF555333 联系 clash梯子云 站长反馈品牌价格变动、错漏勘误或合规咨询。
category: 站务与透明度
dataStatusLabel: 官方联系渠道
schemaType: WebPage
updatedAt: 2026-12-19
---

# 联系站长与资料纠错

如果你发现某家品牌套餐已调价、停售、官网变更，或对本站计算口径与证据有补充建议，欢迎直接联系站长：

- **站长 Telegram**：[${SITE_CONFIG.telegramHandle}](${SITE_CONFIG.telegramUrl})
- **受理范围**：数据纠错、历史快照更新、实测证据补充与站务咨询。
- **重要提醒**：本站不是任何机场品牌的官方售后客服，请勿向站长发送你的私人订阅链接、支付密码或个人敏感凭证。
`,
    ledger,
    {
      url: '/contact/',
      title: '联系站长',
      primaryKeyword: 'clash梯子云联系方式',
      intent: '站务联系',
      infoGainNote: '官方 Telegram 通道与反诈骗提示',
      sourceBasis: '站点配置',
      evidenceStatus: '站务页面',
      commercialRelation: '站务入口',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    }
  )

  allGeneratedRoutes.push(
    { url: '/about/', title: '关于 clash梯子云', group: '站务与透明度' },
    { url: '/editorial-policy/', title: '编辑与纠错规范', group: '站务与透明度' },
    { url: '/disclosure/', title: '推广关系披露', group: '站务与透明度' },
    { url: '/privacy/', title: '隐私与免责声明', group: '站务与透明度' },
    { url: '/contact/', title: '联系站长', group: '站务与透明度' },
    { url: '/map/', title: 'HTML 网站地图', group: '站务与透明度' }
  )

  // Group routes for /map/index.md
  const groups = Array.from(new Set(allGeneratedRoutes.map((r) => r.group)))
  const mapSections = groups
    .map((g) => {
      const items = allGeneratedRoutes
        .filter((r) => r.group === g)
        .map((r) => `- [${r.title}](${r.url})`)
        .join('\n')
      return `## ${g}\n\n${items}`
    })
    .join('\n\n')

  writePage(
    'map/index.md',
    `---
title: HTML 网站地图（全站 ${allGeneratedRoutes.length} 个规范页面索引）｜clash梯子云
shortTitle: HTML 网站地图
description: clash梯子云（clashtiziy.homes）全站全部规范页面的结构化 HTML 导航地图，涵盖 34 家机场档案、28 款客户端、10 大消费工具、数据研究、AI 与免费资源。
category: 站务与透明度
dataStatusLabel: 共索引 ${allGeneratedRoutes.length} 页
schemaType: CollectionPage
updatedAt: 2026-12-19
---

# HTML 网站地图（全站 ${allGeneratedRoutes.length} 个规范页面）

以下清单由构建数据自动同步生成，确保站内无孤立页面：

${mapSections}
`,
    ledger,
    {
      url: '/map/',
      title: 'HTML 网站地图',
      primaryKeyword: 'clash梯子云网站地图',
      intent: '全站HTML发现与防孤立页',
      infoGainNote: '全站全部规范URL完整连通',
      sourceBasis: '内容生成器自动汇总',
      evidenceStatus: '同步生成',
      commercialRelation: '导航基础设施',
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
    }
  )

  // Save audit/review-ledger.json
  const auditDir = path.join(process.cwd(), 'audit')
  fs.mkdirSync(auditDir, { recursive: true })
  fs.writeFileSync(
    path.join(auditDir, 'review-ledger.json'),
    JSON.stringify(
      {
        generatedAt: '2026-12-19',
        totalPages: ledger.length,
        approvedCount: 0,
        needsHumanReviewCount: ledger.length,
        note: '自动化程序绝不伪造人工审核通过状态；正式公开推广前请逐项复核。',
        entries: ledger,
      },
      null,
      2
    )
  )

  console.log(`[generate-content] Generated ${ledger.length} total canonical pages & audit/review-ledger.json`)
}

main()
