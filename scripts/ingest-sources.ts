import fs from 'node:fs'
import path from 'node:path'
import { SITE_CONFIG } from '../data/site-config'
import type {
  AffiliateLinkRecord,
  AiToolRecord,
  BillingCycle,
  BrandRecord,
  ClientRecord,
  FreeResourceRecord,
  PlanRecord,
  ResetRule,
  ShortDramaToolRecord,
} from '../data/schema'

function getArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag)
  return idx >= 0 ? process.argv[idx + 1] : undefined
}

function findFileByPatterns(dir: string, patterns: string[]): string {
  const files = fs.readdirSync(dir)
  for (const fn of files) {
    if (patterns.every((p) => fn.includes(p))) {
      return path.join(dir, fn)
    }
  }
  throw new Error(`Cannot locate source file matching [${patterns.join(', ')}] in source directory`)
}

function parseNumberFromPrice(text: string): number | null {
  const m = text.match(/(\d+(?:\.\d+)?)/)
  return m ? Number(m[1]) : null
}

function parseQuotaGb(text: string): number | null {
  if (!text) return null
  const tMatch = text.match(/(\d+(?:\.\d+)?)\s*T(?:B)?/i)
  if (tMatch) return Math.round(Number(tMatch[1]) * 1000)
  const gMatch = text.match(/(\d+(?:\.\d+)?)\s*G(?:B)?/i)
  if (gMatch) return Number(gMatch[1])
  return null
}

function extractUrls(text: string): string[] {
  const rawMatches = text.match(/`([^`]+)`/g)
  if (rawMatches) {
    return rawMatches
      .map((m) => m.slice(1, -1).trim())
      .filter((u) => u.startsWith('http://') || u.startsWith('https://'))
  }
  const plain = text.match(/https?:\/\/[^\s，。；)）>]+/g)
  return plain ? plain.map((u) => u.trim()) : []
}

function isValidSingleUrl(url: string): boolean {
  if (!url) return false
  if (url.includes('https://https://') || url.includes('http://http://')) return false
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

function parseBrandsAndPlans(brandsFile: string, gsyFile: string) {
  const content = fs.readFileSync(brandsFile, 'utf-8')
  const gsyContent = fs.readFileSync(gsyFile, 'utf-8')
  const lines = content.split(/\r?\n/)
  const sourceFileName = path.basename(brandsFile)
  const gsyFileName = path.basename(gsyFile)

  // Parse master index (lines 38-77) for canonical slugs & research angles
  const indexMeta = new Map<number, { name: string; slug: string; researchAngle: string; typeText: string }>()
  for (const line of lines.slice(35, 80)) {
    const m = line.match(/^\|\s*(\d{2})\s*\|\s*([^|]+)\|\s*([^|]+)\|\s*`\/brands\/([^/`]+)\/`\s*\|\s*(\d+)\s*\|\s*([^|]+)\|/)
    if (m) {
      indexMeta.set(Number(m[1]), {
        name: m[2].trim(),
        typeText: m[3].trim(),
        slug: m[4].trim(),
        researchAngle: m[6].trim(),
      })
    }
  }

  // Locate brand section boundaries
  const appendixLine = lines.findIndex((l) => l.startsWith('## 附录'))
  const limitLine = appendixLine > 0 ? appendixLine : lines.length
  const sectionStarts: Array<{ displayIndex: number; lineIdx: number; titleLine: string }> = []
  for (let i = 75; i < limitLine; i++) {
    const m = lines[i].match(/^## (\d{2})｜(.+)/)
    if (m) {
      sectionStarts.push({ displayIndex: Number(m[1]), lineIdx: i, titleLine: m[2].trim() })
    }
  }

  const brands: BrandRecord[] = []
  const plans: PlanRecord[] = []
  const affiliateLinks: AffiliateLinkRecord[] = []
  const allBrandKeywords: Array<{
    brandSlug: string
    brandName: string
    keyword: string
    intent: string
    priority: string
    canonicalUrl: string
  }> = []
  const allBrandFaqs: Array<{ brandSlug: string; brandName: string; question: string; answer: string }> = []
  const conflicts: Array<{
    id: string
    brandSlug: string
    brandName: string
    topic: string
    detail: string
    resolution: string
    sourceLines: string
  }> = []
  const priceHistorySnapshots: Array<{
    snapshotId: string
    brandSlug: string
    brandName: string
    planName: string
    billingCycle: string
    price: number | null
    currency: string
    quotaText: string
    observedAt: string | null
    status: string
    sourceLine: number
  }> = []

  // Guangsuyun specialist 4 plans from 主推光速云品牌信息.txt
  const gsySpecialistNames = new Set(['光速云·轻量版', '光速云·极速版', '光速云·致敬斯诺克147永久套餐', '光速云·定制套餐'])

  const historicalSlugSet = new Set<string>(SITE_CONFIG.historicalBrandSlugs)
  const commercialOrderMap = new Map<string, number>()
  SITE_CONFIG.commercialOrderSlugs.forEach((s, idx) => commercialOrderMap.set(s, idx + 1))

  for (let sIdx = 0; sIdx < sectionStarts.length; sIdx++) {
    const start = sectionStarts[sIdx]
    const endLine = sIdx + 1 < sectionStarts.length ? sectionStarts[sIdx + 1].lineIdx : limitLine
    const blockLines = lines.slice(start.lineIdx, endLine)
    const meta = indexMeta.get(start.displayIndex)
    const brandName = meta?.name ?? start.titleLine.split('·')[0].trim()
    const slug = meta?.slug ?? `brand-${start.displayIndex}`
    const researchAngle = meta?.researchAngle ?? ''
    const commercialOrder = commercialOrderMap.get(slug) ?? null
    const isHistorical = historicalSlugSet.has(slug)
    const commercialStatus: BrandRecord['commercialStatus'] =
      slug === SITE_CONFIG.leadBrandSlug
        ? 'lead'
        : isHistorical
          ? 'historical_archive'
          : commercialOrder !== null
            ? 'commercial_featured'
            : 'listed'

    // Extract Answer-First section B
    let answerFirstSummary = ''
    const secBIdx = blockLines.findIndex((l) => l.startsWith('### B.'))
    if (secBIdx >= 0) {
      const nextSec = blockLines.findIndex((l, idx) => idx > secBIdx && l.startsWith('### '))
      const sliceB = blockLines.slice(secBIdx + 1, nextSec > 0 ? nextSec : secBIdx + 12)
      answerFirstSummary = sliceB
        .map((l) => l.trim())
        .filter((l) => l && !l.startsWith('>') && !l.startsWith('|'))
        .join(' ')
    }

    // Extract Section C fact table
    const facts: BrandRecord['facts'] = []
    const secCIdx = blockLines.findIndex((l) => l.startsWith('### C.'))
    if (secCIdx >= 0) {
      const nextSec = blockLines.findIndex((l, idx) => idx > secCIdx && l.startsWith('### '))
      const sliceC = blockLines.slice(secCIdx + 1, nextSec > 0 ? nextSec : secCIdx + 30)
      for (const fl of sliceC) {
        const fm = fl.match(/^\|\s*`([^`]+)`\s*\|\s*([^|]+)\|\s*([^|]+)\|\s*([^|]+)\|/)
        if (fm) {
          facts.push({
            factId: fm[1].trim(),
            relation: fm[2].trim(),
            value: fm[3].trim(),
            statusNote: fm[4].trim(),
          })
        }
      }
    }

    const findFact = (suffix: string) => facts.find((f) => f.factId.endsWith(suffix))?.value ?? null

    // Extract Section D candidate keywords
    const candidateKeywords: string[] = []
    const secDIdx = blockLines.findIndex((l) => l.startsWith('### D.'))
    if (secDIdx >= 0) {
      const nextSec = blockLines.findIndex((l, idx) => idx > secDIdx && l.startsWith('### '))
      const sliceD = blockLines.slice(secDIdx + 1, nextSec > 0 ? nextSec : secDIdx + 35)
      for (const kl of sliceD) {
        if (!kl.startsWith('|') || kl.includes('---') || kl.includes('| 关键词 |')) continue
        const cols = kl
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim())
        if (cols.length >= 2 && cols[0] && cols[1] !== '关键词') {
          const kwCell = cols[1]
          const kws = kwCell
            .split(/[、；;，,]/)
            .map((k) => k.trim())
            .filter(Boolean)
          for (const kw of kws) {
            candidateKeywords.push(kw)
            allBrandKeywords.push({
              brandSlug: slug,
              brandName,
              keyword: kw,
              intent: cols[0] ?? '品牌与套餐研究',
              priority: commercialOrder !== null && commercialOrder <= 5 ? 'P1' : 'P2',
              canonicalUrl: `/brands/${slug}/`,
            })
          }
        }
      }
    }

    // Extract Section F AEO Q&A
    const faqs: BrandRecord['faqs'] = []
    const secFIdx = blockLines.findIndex((l) => l.startsWith('### F.'))
    if (secFIdx >= 0) {
      const nextSec = blockLines.findIndex((l, idx) => idx > secFIdx && l.startsWith('### '))
      const sliceF = blockLines.slice(secFIdx + 1, nextSec > 0 ? nextSec : secFIdx + 40)
      let currentQ = ''
      for (const ql of sliceF) {
        const trimmed = ql.trim()
        const qm = trimmed.match(/^\*\*Q\d+[.．：:]\s*([^*]+)\*\*/)
        if (qm) {
          currentQ = qm[1].trim()
          continue
        }
        if (currentQ && trimmed && !trimmed.startsWith('#') && !trimmed.startsWith('>')) {
          const ans = trimmed.replace(/^-\s*/, '').replace(/^\*\*(?:答|A\d*)[：:]\*\*\s*/, '').trim()
          if (ans) {
            faqs.push({ question: currentQ, answer: ans })
            allBrandFaqs.push({ brandSlug: slug, brandName, question: currentQ, answer: ans })
            currentQ = ''
          }
        }
      }
    }

    // Extract affiliate entry
    const entryFact = facts.find((f) => f.factId.endsWith('-entry'))
    const entryLineOffset = blockLines.findIndex((l) => l.includes('-entry`'))
    const entryAbsLine = entryLineOffset >= 0 ? start.lineIdx + entryLineOffset + 1 : start.lineIdx + 1
    let rawUrls = entryFact ? extractUrls(entryFact.value) : []
    // Special rule: Guangsuyun exact URL from specialist file
    if (slug === 'guangsuyun') {
      if (!gsyContent.includes(SITE_CONFIG.leadAffiliateUrl)) {
        throw new Error('Guangsuyun specialist file does not contain expected exact affiliate URL!')
      }
      rawUrls = [SITE_CONFIG.leadAffiliateUrl]
    }
    const validUrls = rawUrls.filter(isValidSingleUrl)
    const hasMalformed = rawUrls.some((u) => !isValidSingleUrl(u))
    const isCommercial = commercialOrder !== null && !isHistorical

    let affStatus: AffiliateLinkRecord['status'] = 'no_link'
    let outboundEnabled = false
    let primaryUrl: string | null = null
    let affReason = '资料未收录有效推广地址'

    if (isHistorical) {
      affStatus = 'historical_disabled'
      outboundEnabled = false
      primaryUrl = validUrls[0] ?? null
      affReason = '历史档案品牌，不开放外部注册跳转'
    } else if (slug === 'kuaili' && validUrls.includes('https://work.kuailicloud.cc/#/?code=AiqyM8oG')) {
      affStatus = 'active_verified_single'
      outboundEnabled = true
      primaryUrl = 'https://work.kuailicloud.cc/#/?code=AiqyM8oG'
      affReason = '用户已人工确认唯一正常格式链接（原记录第 2 条为重复 https:// 笔误，仍保留 rawEntries 供审计）'
    } else if (rawUrls.length === 0) {
      affStatus = 'no_link'
      outboundEnabled = false
      affReason = '原始资料未提供推广或注册入口'
    } else if (hasMalformed || rawUrls.length > 1) {
      affStatus = 'needs_verification'
      outboundEnabled = false
      primaryUrl = null
      affReason = hasMalformed
        ? `原始资料含格式异常候选地址（共 ${rawUrls.length} 条），待人工核实后方可开放跳转`
        : `原始资料含多个候选地址（共 ${rawUrls.length} 条），待核实归属后方可开放跳转`
      conflicts.push({
        id: `conflict-aff-${slug}`,
        brandSlug: slug,
        brandName,
        topic: '推广入口候选冲突或格式异常',
        detail: `原始记录：${rawUrls.join(' ; ')}`,
        resolution: '保留全部原始文本供审计，前端暂不开放外链跳转，导向站内品牌档案与资料核对卡。',
        sourceLines: `${sourceFileName}:L${entryAbsLine}`,
      })
    } else if (isCommercial && validUrls.length === 1) {
      affStatus = 'active_verified_single'
      outboundEnabled = true
      primaryUrl = validUrls[0]
      affReason =
        slug === 'guangsuyun'
          ? '主推品牌专档与 V2.2 逐字符一致，开放带披露推广入口'
          : '15 家商业展示品牌内唯一清晰 URL，按项目授权开放带披露推广入口'
    } else {
      affStatus = 'needs_verification'
      outboundEnabled = false
      primaryUrl = validUrls[0] ?? null
      affReason = '非首批商业展示品牌，暂不开放外链跳转，仅保留站内资料档案'
    }

    affiliateLinks.push({
      brandSlug: slug,
      brandName,
      commercialOrder,
      rawEntries: rawUrls,
      primaryUrl,
      outboundEnabled,
      status: affStatus,
      reason: affReason,
      disclosure: SITE_CONFIG.affiliateDisclosure,
      sourceLine: entryAbsLine,
    })

    // Extract ALL raw pricing rows with ¥ / ￥ inside this brand block
    let curSubheading = ''
    let planSeq = 0
    for (let i = 0; i < blockLines.length; i++) {
      const l = blockLines[i]
      const absLine = start.lineIdx + i + 1
      if (l.startsWith('#### ')) curSubheading = l.trim()
      if (!l.startsWith('|') || (!l.includes('¥') && !l.includes('￥'))) continue
      if (l.includes('---')) continue

      const cols = l
        .trim()
        .replace(/^\|/, '')
        .replace(/\|$/, '')
        .split('|')
        .map((c) => c.trim())
      if (cols.length < 3) continue

      planSeq++
      const planName = cols[0]
      const rawCycleText = cols[1] ?? ''
      const rawPriceText = cols[2] ?? ''
      // Handle 4-column malformed rows like 浪网 入门 (missing quota column!)
      let rawQuotaText = ''
      let rawResetText = ''
      if (cols.length === 4) {
        // Check whether col[3] is reset cycle ("每月") instead of quota
        if (/每月|每年|一次性|未知/.test(cols[3]) && !/\d/.test(cols[3])) {
          rawQuotaText = ''
          rawResetText = cols[3]
        } else {
          rawQuotaText = cols[3]
          rawResetText = ''
        }
      } else {
        rawQuotaText = cols[3] ?? ''
        rawResetText = cols[4] ?? ''
      }

      const isSubHistorical = isHistorical || curSubheading.includes('历史')
      const isLimitedOrPromo =
        /(?<!不)限时|限量|活动|特惠|秒杀|双十一|新年/.test(planName) || /(?<!不)限时|限量|活动/.test(rawCycleText)
      const isIdentityRestricted = /学生|校园|教育|认证/.test(planName)
      const isCustomEnterprise = /定制|独享|企业|专线定制/.test(planName)
      const isConflictExtra = slug === 'guangsuyun' && !gsySpecialistNames.has(planName)

      if (isConflictExtra) {
        conflicts.push({
          id: `conflict-gsy-plan-${planSeq}`,
          brandSlug: 'guangsuyun',
          brandName: '光速云',
          topic: `光速云套餐档位口径差异：${planName}`,
          detail: `综合清单 V2.2 记载 ${planName}（${rawCycleText} ${rawPriceText} / ${rawQuotaText}），但《主推光速云品牌信息.txt》专档未列出该档位。`,
          resolution: '作为综合资料额外记录保留并明确标注“专档未列、当前在售待核实”，不自动纳入智能套餐匹配器计算。',
          sourceLines: `${sourceFileName}:L${absLine} vs ${gsyFileName}`,
        })
      }

      // Parse billing cycle, actualPrice, equivalentMonthlyPrice, quota, resetRule
      const combinedCyclePrice = `${rawCycleText} ${rawPriceText} ${planName}`
      const isEquivMonthlyOnly =
        /折合|折算/.test(rawCycleText) ||
        /折合|折算|\/月（年付/.test(rawPriceText) ||
        (/年付/.test(rawCycleText) && /\/月/.test(rawPriceText) && !/年付总额|¥\d{2,}/.test(rawPriceText.replace(/\/月.*/, '')))

      let billingCycle: BillingCycle = 'unknown'
      let periodMonths: number | null = null
      let actualPrice: number | null = parseNumberFromPrice(rawPriceText)
      let equivalentMonthlyPrice: number | null = null

      if (/免费|¥0(?:\.0+)?(?:\D|$)/.test(rawPriceText) || rawCycleText.includes('免费')) {
        billingCycle = 'free'
        actualPrice = 0
        periodMonths = 1
      } else if (isEquivMonthlyOnly) {
        billingCycle = 'equivalent_monthly_only'
        equivalentMonthlyPrice = parseNumberFromPrice(rawPriceText)
        actualPrice = null // Never reverse-infer actual annual total when only equivalent monthly is listed!
        periodMonths = 12
      } else if (/一次性|不限时|永久/.test(rawCycleText) || /一次性/.test(rawResetText)) {
        billingCycle = 'onetime'
        periodMonths = null
      } else if (/三年/.test(rawCycleText)) {
        billingCycle = 'triennial'
        periodMonths = 36
        if (actualPrice !== null) equivalentMonthlyPrice = Number((actualPrice / 36).toFixed(2))
      } else if (/两年|二年/.test(rawCycleText)) {
        billingCycle = 'biennial'
        periodMonths = 24
        if (actualPrice !== null) equivalentMonthlyPrice = Number((actualPrice / 24).toFixed(2))
      } else if (/半年/.test(rawCycleText)) {
        billingCycle = 'semiannual'
        periodMonths = 6
        if (actualPrice !== null) equivalentMonthlyPrice = Number((actualPrice / 6).toFixed(2))
      } else if (/季付|季度|90天/.test(rawCycleText)) {
        billingCycle = 'quarterly'
        periodMonths = 3
        if (actualPrice !== null) equivalentMonthlyPrice = Number((actualPrice / 3).toFixed(2))
      } else if (/^1年$|365天/.test(rawCycleText) && (/1年|365天|年总/.test(rawResetText) || /365天/.test(planName))) {
        billingCycle = 'annual_total'
        periodMonths = 12
        if (actualPrice !== null) equivalentMonthlyPrice = Number((actualPrice / 12).toFixed(2))
      } else if (/年付|1年|每年/.test(rawCycleText)) {
        billingCycle = 'annual'
        periodMonths = 12
        if (actualPrice !== null) equivalentMonthlyPrice = Number((actualPrice / 12).toFixed(2))
      } else if (/月付|每月|30天/.test(rawCycleText)) {
        billingCycle = 'monthly'
        periodMonths = 1
        equivalentMonthlyPrice = actualPrice
      }

      // Reset rule & quota parsing
      let resetRule: ResetRule = 'unknown'
      let monthlyQuotaGb: number | null = null
      let totalQuotaGb: number | null = null
      const parsedGb = parseQuotaGb(rawQuotaText)

      if (billingCycle === 'onetime' || /一次性/.test(rawResetText)) {
        resetRule = 'onetime_total'
        totalQuotaGb = parsedGb
      } else if (billingCycle === 'annual_total' || (/^1年$|每年|365天总/.test(rawResetText) && !/每月/.test(rawResetText) && !/\/月/.test(rawQuotaText))) {
        resetRule = 'annual_total'
        totalQuotaGb = parsedGb
      } else if (/未注明|未知|缺失|待核/.test(rawResetText) || (!rawResetText && billingCycle === 'annual' && !/\/月/.test(rawQuotaText))) {
        resetRule = 'unknown'
        monthlyQuotaGb = null
      } else if (/每天|每日/.test(rawResetText) || /\/天/.test(rawQuotaText)) {
        resetRule = 'daily_reset'
        monthlyQuotaGb = null
      } else if (/每月|30天|90天|365天/.test(rawResetText) || /\/月/.test(rawQuotaText) || billingCycle === 'monthly') {
        resetRule = 'monthly_reset'
        monthlyQuotaGb = parsedGb
        if (parsedGb !== null && periodMonths !== null) {
          totalQuotaGb = parsedGb * periodMonths
        }
      }

      // Exclusion reasons for automatic matcher
      const exclusionReasons: string[] = []
      if (isSubHistorical) exclusionReasons.push('历史档案或历史补充记录，不纳入当前可比推荐')
      if (isLimitedOrPromo) exclusionReasons.push('限量/限时/活动档位，常规可购性待核实')
      if (isIdentityRestricted) exclusionReasons.push('需特定身份资格（如学生认证），非通用无门槛套餐')
      if (isCustomEnterprise) exclusionReasons.push('企业或定制部署产品，不参与普通自动推荐')
      if (isConflictExtra) exclusionReasons.push('综合资料额外档位，主推专档未列，在售状态待核实')
      if (billingCycle === 'equivalent_monthly_only' || actualPrice === null)
        exclusionReasons.push('仅提供折合月价或缺少明确实付总额，无法精确核算首付')
      if (billingCycle === 'free') exclusionReasons.push('免费/体验档位，权益受限不参与付费性价比自动推荐')
      if (resetRule === 'unknown') exclusionReasons.push('原始资料未明确流量重置周期')
      if (resetRule === 'daily_reset') exclusionReasons.push('按日限额重置，不按常规月度/总量口径计算')
      if (monthlyQuotaGb === null && totalQuotaGb === null) exclusionReasons.push('原始资料缺失明确流量数值')

      const eligibleForMatcher = exclusionReasons.length === 0
      const planId = `${slug}-p${String(planSeq).padStart(2, '0')}`
      const sourceDateMatch = curSubheading.match(/(\d{4}-\d{2}-\d{2})/)

      plans.push({
        planId,
        brandId: `brand-${slug}`,
        brandSlug: slug,
        brandName,
        name: planName,
        rawCycleText,
        rawPriceText,
        rawQuotaText: rawQuotaText || '缺失',
        rawResetText: rawResetText || '未注明',
        billingCycle,
        actualPrice,
        currency: 'CNY',
        equivalentMonthlyPrice,
        monthlyQuotaGb,
        totalQuotaGb,
        resetRule,
        periodMonths,
        multiplierNote: slug === 'guangsuyun' && planName.includes('极速版') ? '资料记载全节点×1' : null,
        deviceLimitText: slug === 'guangsuyun' ? '资料记载不限设备' : null,
        isHistorical: isSubHistorical,
        isLimitedOrPromo,
        isIdentityRestricted,
        isCustomEnterprise,
        isConflictExtra,
        eligibleForMatcher,
        exclusionReasons,
        factStatus: isConflictExtra ? 'conflict' : isSubHistorical ? 'historical' : 'user_supplied',
        sourceFile: sourceFileName,
        sourceLine: absLine,
        sourceDate: sourceDateMatch ? sourceDateMatch[1] : null,
      })

      priceHistorySnapshots.push({
        snapshotId: `snap-${planId}`,
        brandSlug: slug,
        brandName,
        planName,
        billingCycle: rawCycleText,
        price: actualPrice,
        currency: 'CNY',
        quotaText: rawQuotaText || '缺失',
        observedAt: sourceDateMatch ? sourceDateMatch[1] : isHistorical ? '2026-08' : null,
        status: isSubHistorical ? 'historical_snapshot' : 'single_baseline_snapshot',
        sourceLine: absLine,
      })
    }

    // Parse protocol/client/payment/launchYear attributes cleanly from facts
    const networkSummary = findFact('-network')
    const clientSummary = findFact('-client')
    const offerSummary = findFact('-offer')
    const perfSummary = findFact('-performance')
    const availSummary = findFact('-availability')
    const compareFact = findFact('-compare')

    const protocols: string[] = []
    if (!networkSummary || !/协议未统一提供|协议未知|未提供协议/.test(networkSummary)) {
      const protoHaystack = (networkSummary ?? '').replace(/不借用[^。；;\n]*/g, '')
      for (const proto of ['VLESS', 'Trojan', 'Shadowsocks', 'Hysteria 2', 'Hysteria2', 'AnyTLS', 'VMess']) {
        if (new RegExp(proto.replace(' ', '\\s*'), 'i').test(protoHaystack)) {
          const normalized = proto === 'Hysteria2' ? 'Hysteria 2' : proto
          if (!protocols.includes(normalized)) protocols.push(normalized)
        }
      }
    }

    let supportsThirdPartyClash: BrandRecord['supportsThirdPartyClash'] = 'unknown'
    if (clientSummary) {
      if (/仅.*专属|不支持第三方|只支持专属/.test(clientSummary)) {
        supportsThirdPartyClash = 'exclusive_client_only'
      } else if (/Clash|第三方|Shadowrocket|通用订阅/i.test(clientSummary)) {
        supportsThirdPartyClash = /具体|限制|部分套餐/.test(clientSummary) ? 'conditional' : 'yes_reported'
      }
    }

    const launchYearMatch = `${offerSummary ?? ''} ${answerFirstSummary}`.match(/(20\d{2})\s*年(?:开始)?(?:运营|成立|开业)/)
    const paymentMethods: string[] = []
    const payHaystack = blockLines.join(' ')
    if (/支付宝/.test(payHaystack)) paymentMethods.push('支付宝')
    if (/微信/.test(payHaystack)) paymentMethods.push('微信')
    if (/USDT/i.test(payHaystack)) paymentMethods.push('USDT')

    const discountCodes: string[] = []
    if (slug === 'guangsuyun') discountCodes.push('AMM')
    else if (offerSummary) {
      const codeMatches = offerSummary.match(/优惠码[：:\s]*([A-Za-z0-9_-]{2,20})/g)
      if (codeMatches) {
        for (const cm of codeMatches) {
          const val = cm.replace(/优惠码[：:\s]*/, '').trim()
          if (val && !discountCodes.includes(val)) discountCodes.push(val)
        }
      }
    }

    // Parse related brands from compareFact
    const relatedBrandSlugs: string[] = []
    if (compareFact) {
      for (const [, m] of indexMeta.entries()) {
        if (m.slug !== slug && compareFact.includes(m.name)) {
          relatedBrandSlugs.push(m.slug)
        }
      }
    }

    const limitations: string[] = []
    if (isHistorical) {
      limitations.push('历史档案品牌：当前是否仍在运营及实时价格未经独立核验，不纳入常规当前套餐排名')
    } else {
      limitations.push('价格、流量重置时间、优惠码及客户端权限以原始文字资料为依据，下单前须在品牌官网复核当前条款')
    }
    if (supportsThirdPartyClash === 'exclusive_client_only') {
      limitations.push('资料提示存在专属客户端或第三方订阅限制，使用 Clash 前务必先确认具体套餐订阅格式')
    }
    if (perfSummary) {
      limitations.push('含历史文字性能记录或单日节点测速快照，不代表全天候稳定性或所有宽带运营商一致表现')
    } else {
      limitations.push('缺少独立多时段测速样本，不对其速度或晚高峰稳定性做主观排名')
    }

    brands.push({
      brandId: `brand-${slug}`,
      slug,
      name: brandName,
      aliases: slug === 'guangsuyun' ? ['光速云机场', 'Guangsuyun'] : [brandName],
      commercialOrder,
      displayIndex: start.displayIndex,
      commercialStatus,
      isHistorical,
      researchAngle,
      answerFirstSummary: answerFirstSummary || `${brandName}是本站资料库收录的网络订阅服务品牌，重点研究方向为${researchAngle}。`,
      launchYear: launchYearMatch ? `${launchYearMatch[1]}年` : null,
      networkSummary,
      protocols,
      regionsSummary: networkSummary,
      clientsSummary: clientSummary,
      supportsThirdPartyClash,
      paymentMethods,
      discountCodes,
      refundPolicy: null,
      devicePolicy: slug === 'guangsuyun' ? '资料记载轻量版/极速版/147总量包/定制版均不限设备（不等于允许违规共享账号）' : null,
      aiStreamingSummary: availSummary,
      historicalPerfSummary: perfSummary,
      limitations,
      relatedBrandSlugs: relatedBrandSlugs.slice(0, 4),
      canonicalUrl: `/brands/${slug}/`,
      facts,
      faqs,
      candidateKeywords,
      rawSourceLineStart: start.lineIdx + 1,
      rawSourceLineEnd: endLine,
      sourceDate: null,
      updatedAt: '2026-12-19',
      reviewStatus: 'needs_human_review',
    })
  }

  return {
    brands,
    plans,
    affiliateLinks,
    allBrandKeywords,
    allBrandFaqs,
    conflicts,
    priceHistorySnapshots,
  }
}

function parseClients(clientsFile: string): ClientRecord[] {
  const lines = fs.readFileSync(clientsFile, 'utf-8').split(/\r?\n/)
  const clients: ClientRecord[] = []
  const blockStarts: number[] = []
  for (let i = 0; i < lines.length; i++) {
    if (/^04\.\d{2}｜/.test(lines[i])) blockStarts.push(i)
  }

  for (let idx = 0; idx < blockStarts.length; idx++) {
    const start = blockStarts[idx]
    const end = idx + 1 < blockStarts.length ? blockStarts[idx + 1] : lines.length
    const block = lines.slice(start, end)
    const header = block[0]
    const name = header.split('｜')[1]?.trim() ?? `Client-${idx + 1}`

    const getField = (prefix: string) => {
      const found = block.find((l) => l.startsWith(prefix))
      return found ? found.slice(prefix.length).trim() : ''
    }

    const clientId = getField('客户端ID：') || name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    const platformRaw = getField('平台范围：')
    const platforms = platformRaw
      .split(/[、，,；;]/)
      .map((s) => s.trim())
      .filter(Boolean)

    const platformTags: ClientRecord['platformTags'] = []
    if (/Windows/i.test(platformRaw)) platformTags.push('windows')
    if (/macOS|Mac/i.test(platformRaw)) platformTags.push('macos')
    if (/Android/i.test(platformRaw)) platformTags.push('android')
    if (/iOS|iPadOS/i.test(platformRaw)) platformTags.push('ios')
    if (/Linux/i.test(platformRaw)) platformTags.push('linux')
    if (/OpenWrt|路由|网关|ImmortalWrt/i.test(platformRaw)) platformTags.push('router')

    const officialRaw = getField('官方项目/产品入口：')
    const urlMatch = officialRaw.match(/https?:\/\/[^\s，。；)）]+/)
    const officialUrl = urlMatch ? urlMatch[0] : null
    const checkedRaw = getField('资料检查：')
    const checkedMatch = checkedRaw.match(/(\d{4}-\d{2}-\d{2})/)
    const summary = getField('功能事实与更新：')
    const researchAngle = getField('独立研究方向：')
    const answerFirst = getField('Answer-First介绍：')
    const kwRaw = getField('搜索关键词（12组候选）：')
    const candidateKeywords = kwRaw
      .split(/[；;、]/)
      .map((k) => k.trim())
      .filter(Boolean)

    const coreHaystack = `${summary} ${researchAngle} ${answerFirst}`
    const cores: string[] = []
    for (const c of ['Mihomo', 'sing-box', 'Xray', 'V2Ray', 'Clash Meta', 'Surge', 'OpenWrt']) {
      if (new RegExp(c, 'i').test(coreHaystack) && !cores.includes(c)) cores.push(c)
    }

    const protocols: string[] = []
    for (const pr of ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria 2', 'TUIC', 'WireGuard', 'AnyTLS']) {
      if (new RegExp(pr.replace(' ', '\\s*'), 'i').test(coreHaystack) && !protocols.includes(pr)) protocols.push(pr)
    }

    const formats: string[] = []
    for (const fm of ['Clash YAML', 'sing-box JSON', 'Base64', 'SIP008', 'Surge', 'Quantumult X']) {
      if (new RegExp(fm, 'i').test(coreHaystack) && !formats.includes(fm)) formats.push(fm)
    }

    const geoLine = getField('GEO实体关系：')
    const cmpMatch = geoLine.match(/比较对象→([^；;]+)/)
    const compareWith = cmpMatch
      ? cmpMatch[1]
          .split(/[、，,]/)
          .map((s) => s.trim())
          .filter(Boolean)
      : []

    const faqs: ClientRecord['faqs'] = []
    for (let j = 0; j < block.length; j++) {
      const qm = block[j].match(/^AEO问答[一二三四五六七八九十\d]+[：:]\s*(.+)/)
      if (qm) {
        const nextLine = block[j + 1] ?? ''
        const ans = nextLine.replace(/^答[：:]\s*/, '').trim()
        if (ans) faqs.push({ question: qm[1].trim(), answer: ans })
      }
    }

    clients.push({
      clientId,
      slug: clientId,
      name,
      aliases: getField('名称/别名：')
        .split(/[、/／，,]/)
        .map((s) => s.trim())
        .filter(Boolean),
      platforms,
      platformTags,
      officialUrl,
      checkedAt: checkedMatch ? checkedMatch[1] : null,
      summary,
      researchAngle,
      answerFirst,
      cores,
      protocols,
      formats,
      compareWith,
      faqs,
      candidateKeywords,
      canonicalUrl: `/clients/${clientId}/`,
      sourceLine: start + 1,
    })
  }
  return clients
}

function parseAiTools(aiFile: string): AiToolRecord[] {
  const lines = fs.readFileSync(aiFile, 'utf-8').split(/\r?\n/)
  const starts: number[] = []
  for (let i = 0; i < lines.length; i++) {
    if (/^===== AI-\d{3}｜/.test(lines[i])) starts.push(i)
  }

  const tools: AiToolRecord[] = []
  for (let idx = 0; idx < starts.length; idx++) {
    const start = starts[idx]
    const end = idx + 1 < starts.length ? starts[idx + 1] : lines.length
    const block = lines.slice(start, end)
    const header = block[0]
    const hm = header.match(/^===== (AI-\d{3})｜(.+?)\s*=====$/)
    const name = hm ? hm[2].trim() : `AI-${idx + 1}`

    const getField = (prefix: string) => {
      const found = block.find((l) => l.startsWith(prefix))
      return found ? found.slice(prefix.length).trim() : ''
    }

    const toolId = getField('实体ID：') || `ai-${idx + 1}`
    const slug = toolId.replace(/^ai-/, '')
    const category = getField('分类：') || '综合AI工具'
    const provider = getField('提供方：') || '未注明'
    const entryRaw = getField('入口：')
    const urlMatch = entryRaw.match(/https?:\/\/[^\s;；，。]+/)
    const statusText = getField('状态：') || '待核实'
    const sourceRaw = getField('来源：')
    const sourceUrls = sourceRaw
      .split(/[;；\s]+/)
      .map((s) => s.trim())
      .filter((s) => s.startsWith('http'))
    const summary = getField('Description：') || getField('定位：') || `${name}（${category}），提供方为 ${provider}。`
    const useCases = getField('适用场景：') || getField('核心用途：') || category
    const limitations = getField('使用限制：') || getField('注意事项：') || '具体套餐额度、地区资格与商用条款以官方入口为准。'

    tools.push({
      toolId,
      slug,
      name,
      category,
      provider,
      officialUrl: urlMatch ? urlMatch[0] : null,
      statusText,
      summary,
      useCases,
      limitations,
      sourceUrls,
      sourceLine: start + 1,
    })
  }
  return tools
}

function parseFreeResources(frFile: string): FreeResourceRecord[] {
  const lines = fs.readFileSync(frFile, 'utf-8').split(/\r?\n/)
  const resources: FreeResourceRecord[] = []
  let currentCategory = '免费资源'
  const starts: Array<{ lineIdx: number; category: string }> = []

  for (let i = 0; i < lines.length; i++) {
    if (lines[i].startsWith('## ')) {
      currentCategory = lines[i].replace(/^##\s+/, '').split('—')[0].trim()
    }
    if (/^### FR-\d{3}｜/.test(lines[i])) {
      starts.push({ lineIdx: i, category: currentCategory })
    }
  }

  for (let idx = 0; idx < starts.length; idx++) {
    const { lineIdx: start, category } = starts[idx]
    const end = idx + 1 < starts.length ? starts[idx + 1].lineIdx : Math.min(start + 30, lines.length)
    const block = lines.slice(start, end)
    const hm = block[0].match(/^### (FR-\d{3})｜(.+)/)
    const resourceId = hm ? hm[1].toLowerCase() : `fr-${idx + 1}`
    const name = hm ? hm[2].trim() : `Resource-${idx + 1}`

    const findLineVal = (regex: RegExp) => {
      const l = block.find((x) => regex.test(x))
      return l ? l.replace(regex, '').trim() : ''
    }

    const urlLine = block.find((l) => /https?:\/\//.test(l)) ?? ''
    const urlMatch = urlLine.match(/https?:\/\/[^\s)）`>，。；;]+/)
    const freeType = findLineVal(/^-\s*\*\*(?:免费类型|资源类型|类别)[：:]\*\*\s*/) || '免费基础版/开源服务'
    const summary =
      findLineVal(/^-\s*\*\*(?:简介|核心用途|定位|说明|Answer-First)[：:]\*\*\s*/) ||
      block
        .filter((l) => l.startsWith('- ') && !l.includes('http'))
        .slice(0, 2)
        .map((l) => l.replace(/^-\s*/, '').replace(/\*\*/g, ''))
        .join(' ')
    const limitations =
      findLineVal(/^-\s*\*\*(?:限制|使用条件|注意事项)[：:]\*\*\s*/) ||
      '免费额度、授权范围及地区访问条件以官方最新条款为准，免费不等于可无条件商用。'
    const licenseNote = findLineVal(/^-\s*\*\*(?:许可|授权|商用)[：:]\*\*\s*/) || '按官方协议与免费条款核实'

    resources.push({
      resourceId,
      slug: resourceId,
      name,
      category,
      freeType,
      officialUrl: urlMatch ? urlMatch[0] : null,
      summary: summary || `${name}（${category}）`,
      limitations,
      licenseNote,
      sourceLine: start + 1,
    })
  }
  return resources
}

function parseShortDrama(sdFile: string, aiTools: AiToolRecord[]) {
  const lines = fs.readFileSync(sdFile, 'utf-8').split(/\r?\n/)
  const starts: number[] = []
  for (let i = 0; i < lines.length; i++) {
    if (/^SD-\d{3}｜/.test(lines[i])) starts.push(i)
  }

  const aiByNormName = new Map<string, string>()
  for (const t of aiTools) {
    aiByNormName.set(t.name.toLowerCase().replace(/（.*）/, '').trim(), t.toolId)
  }

  const tools: ShortDramaToolRecord[] = []
  const allKeywords: string[] = []
  const allToolFaqs: Array<{ sdId: string; name: string; question: string; answer: string }> = []

  for (let idx = 0; idx < starts.length; idx++) {
    const start = starts[idx]
    const end = idx + 1 < starts.length ? starts[idx + 1] : Math.min(start + 35, lines.length)
    const block = lines.slice(start, end)
    const hm = block[0].match(/^(SD-\d{3})｜(.+)/)
    const sdId = hm ? hm[1] : `SD-${idx + 1}`
    const name = hm ? hm[2].trim() : `Tool-${idx + 1}`

    const getField = (prefix: string) => {
      const found = block.find((l) => l.startsWith(prefix))
      return found ? found.slice(prefix.length).trim() : ''
    }

    const rawEntity = getField('实体ID：')
    const entityId = rawEntity.split('（')[0].trim() || `sd-${idx + 1}`
    const catType = getField('分类：')
    const catParts = catType.split(/[；;]/)
    const category = catParts[0]?.trim() || 'AI短剧工具'
    const productType = (catParts[1] ?? '').replace(/^产品类型[：:]/, '').trim() || 'AI创作工具'
    const urlRaw = getField('官方或候选入口：')
    const urlMatch = urlRaw.match(/https?:\/\/[^\s，。；;]+/)
    const sourceStatus = getField('资料状态：')
    const positioning = getField('核心定位：')
    const testTask = getField('原创教程与测试任务：')
    const limitations = getField('使用条件与限制：')
    const compareRaw = getField('比较对象：')
    const compareWith = compareRaw
      .split('。')[0]
      .split(/[、，,]/)
      .map((s) => s.trim())
      .filter(Boolean)

    const kwRaw = getField('关键词候选（12组）：')
    const keywords = kwRaw
      .split(/[；;、]/)
      .map((s) => s.trim())
      .filter(Boolean)
    allKeywords.push(...keywords)

    const faqs: ShortDramaToolRecord['faqs'] = []
    for (let j = 0; j < block.length; j++) {
      const qm = block[j].match(/^AEO Q(\d+)[：:]\s*(.+)/)
      if (qm) {
        const nextLine = block[j + 1] ?? ''
        const am = nextLine.match(/^A\d+[：:]\s*(.+)/)
        if (am) {
          const qa = { question: qm[2].trim(), answer: am[1].trim() }
          faqs.push(qa)
          allToolFaqs.push({ sdId, name, ...qa })
        }
      }
    }

    // Strict cross-library dedup: do NOT conflate 即梦 & Seedance, Flow & Veo, ChatGPT & ChatGPT Image
    const normName = name.toLowerCase().replace(/（.*）/, '').trim()
    const reusedAiEntityId = aiByNormName.get(normName) ?? null

    tools.push({
      sdId,
      entityId,
      reusedAiEntityId,
      name,
      category,
      productType,
      officialUrl: urlMatch ? urlMatch[0] : null,
      sourceStatus,
      positioning,
      testTask,
      limitations,
      compareWith,
      keywords,
      faqs,
      sourceLine: start + 1,
    })
  }

  // Parse 20 topic Q&As
  const topicFaqs: Array<{ id: string; question: string; answer: string }> = []
  for (const l of lines) {
    const tm = l.match(/^Q(\d+)\s+(.+?)\s*A[：:]\s*(.+)$/)
    if (tm) {
      topicFaqs.push({
        id: `sd-topic-q${tm[1]}`,
        question: tm[2].trim(),
        answer: tm[3].trim(),
      })
    }
  }

  const categories = Array.from(new Set(tools.map((t) => t.category)))
  return { tools, categories, allKeywords, allToolFaqs, topicFaqs }
}

function main() {
  const sourceDir = getArg('--source-dir')
  if (!sourceDir || !fs.existsSync(sourceDir)) {
    console.error('Usage: npx tsx scripts/ingest-sources.ts --source-dir <path-to-9-source-files>')
    process.exit(1)
  }

  const gsyFile = findFileByPatterns(sourceDir, ['主推光速云品牌信息'])
  const brandsFile = findFileByPatterns(sourceDir, ['推广机场品牌清单', 'V2.2'])
  const chartsFile = findFileByPatterns(sourceDir, ['机场品牌图表样式'])
  const matrixFile = findFileByPatterns(sourceDir, ['通用全站内容矩阵生产系统', 'V3.0'])
  const clientsFile = findFileByPatterns(sourceDir, ['通用机场代理客户端大全', 'V2.0'])
  const freeResFile = findFileByPatterns(sourceDir, ['通用免费资源分享大全', 'V1.0'])
  const aiToolsFile = findFileByPatterns(sourceDir, ['通用AI工具大全', 'V1.0'])
  const shortDramaFile = findFileByPatterns(sourceDir, ['通用AI短剧与AI漫剧', 'V1.0'])
  const fusionFile = findFileByPatterns(sourceDir, ['八份知识资料融合补充指令', 'V2.0'])

  const sourceFiles = [
    gsyFile,
    brandsFile,
    chartsFile,
    matrixFile,
    clientsFile,
    freeResFile,
    aiToolsFile,
    shortDramaFile,
    fusionFile,
  ]

  const { brands, plans, affiliateLinks, allBrandKeywords, allBrandFaqs, conflicts, priceHistorySnapshots } =
    parseBrandsAndPlans(brandsFile, gsyFile)
  const clients = parseClients(clientsFile)
  const aiTools = parseAiTools(aiToolsFile)
  const freeResources = parseFreeResources(freeResFile)
  const shortDrama = parseShortDrama(shortDramaFile, aiTools)

  const repoRoot = process.cwd()
  const writeJson = (relPath: string, data: unknown) => {
    const full = path.join(repoRoot, relPath)
    fs.mkdirSync(path.dirname(full), { recursive: true })
    fs.writeFileSync(full, JSON.stringify(data, null, 2), 'utf-8')
  }

  writeJson('data/brands/brands.json', brands)
  writeJson('data/plans/plans.json', plans)
  writeJson('data/price-history/price-history.json', priceHistorySnapshots)
  writeJson('data/affiliate/affiliate-links.json', affiliateLinks)
  writeJson('data/clients/clients.json', clients)
  writeJson('data/ai/ai-tools.json', aiTools)
  writeJson('data/resources/free-resources.json', freeResources)
  writeJson('data/ai/short-drama.json', shortDrama)
  writeJson('data/faq/faq.json', {
    brandFaqsCount: allBrandFaqs.length,
    clientFaqsCount: clients.reduce((s, c) => s + c.faqs.length, 0),
    shortDramaToolFaqsCount: shortDrama.allToolFaqs.length,
    shortDramaTopicFaqsCount: shortDrama.topicFaqs.length,
    brandFaqs: allBrandFaqs,
    shortDramaTopicFaqs: shortDrama.topicFaqs,
  })

  // Build unified keyword-url map
  const coreKeywords = [
    { keyword: '机场推荐', intent: '商业决策', priority: 'P0', cluster: '核心选购', canonicalUrl: '/' },
    { keyword: 'Clash订阅怎么选', intent: '消费决策', priority: 'P0', cluster: '核心选购', canonicalUrl: '/plans/match/' },
    { keyword: 'Clash机场套餐对比', intent: '价格对比', priority: 'P0', cluster: '套餐研究', canonicalUrl: '/plans/' },
    { keyword: '机场流量计算器', intent: '消费工具', priority: 'P0', cluster: '消费工具', canonicalUrl: '/plans/usage/' },
    { keyword: '机场品牌横向对比', intent: '横向比较', priority: 'P1', cluster: '横向比较', canonicalUrl: '/plans/compare/' },
    { keyword: '100元以内年付机场对比', intent: '百元年付研究', priority: 'P1', cluster: '数据研究', canonicalUrl: '/lab/annual/' },
    { keyword: '机场年付和月付哪个好', intent: '周期研究', priority: 'P1', cluster: '套餐研究', canonicalUrl: '/plans/cycles/' },
    { keyword: '机场不限时套餐怎么选', intent: '总量包研究', priority: 'P1', cluster: '套餐研究', canonicalUrl: '/plans/lifetime/' },
    { keyword: '光速云套餐怎么选', intent: '主推品牌评测', priority: 'P0', cluster: '品牌深评', canonicalUrl: '/brands/guangsuyun/' },
    { keyword: '机场客户端兼容性查询', intent: '兼容性工具', priority: 'P1', cluster: '客户端', canonicalUrl: '/clients/platform/' },
    { keyword: 'Clash Verge Rev使用指南', intent: '客户端教程', priority: 'P2', cluster: '客户端', canonicalUrl: '/clients/clash-verge-rev/' },
    { keyword: '订阅失败与节点超时排查', intent: '故障诊断', priority: 'P2', cluster: '故障诊断', canonicalUrl: '/guide/diagnose/' },
    { keyword: 'IEPL与IPLC专线区别', intent: '网络技术', priority: 'P2', cluster: '网络技术', canonicalUrl: '/guide/network/' },
    { keyword: 'AI短剧与AI漫剧制作工具', intent: '扩展专题', priority: 'P3', cluster: 'AI短剧', canonicalUrl: '/ai/short-drama/' },
  ]

  writeJson('data/keywords/keyword-url-map.json', {
    generatedAt: '2026-12-19',
    counts: {
      coreKeywords: coreKeywords.length,
      brandCandidateKeywords: allBrandKeywords.length,
      clientCandidateKeywords: clients.reduce((s, c) => s + c.candidateKeywords.length, 0),
      shortDramaCandidateKeywords: shortDrama.allKeywords.length,
    },
    coreKeywords,
    brandKeywords: allBrandKeywords,
    shortDramaKeywordsCount: shortDrama.allKeywords.length,
  })

  // Cross-library entity deduplication map
  const dedupMappings = shortDrama.tools
    .filter((t) => t.reusedAiEntityId)
    .map((t) => ({
      shortDramaId: t.sdId,
      shortDramaEntityId: t.entityId,
      reusedAiEntityId: t.reusedAiEntityId,
      name: t.name,
      canonicalUrl: '/ai/',
      verticalSectionUrl: '/ai/short-drama/',
    }))

  writeJson('data/entities/entity-relations.json', {
    generatedAt: '2026-12-19',
    totals: {
      brands: brands.length,
      plansRaw: plans.length,
      plansMatcherEligible: plans.filter((p) => p.eligibleForMatcher).length,
      clients: clients.length,
      aiTools: aiTools.length,
      freeResources: freeResources.length,
      shortDramaTools: shortDrama.tools.length,
      crossLibraryDeduplicated: dedupMappings.length,
    },
    dedupMappings,
  })

  // Source registry & audit report (NO machine-local paths!)
  const sourceRegistry = sourceFiles.map((fp, i) => ({
    index: i + 1,
    fileName: path.basename(fp),
    bytes: fs.statSync(fp).size,
    lines: fs.readFileSync(fp, 'utf-8').split(/\r?\n/).length,
    status: 'ingested',
  }))

  writeJson('data/evidence/source-audit.json', {
    generatedAt: '2026-12-19',
    sourceFilesCount: sourceRegistry.length,
    sourceRegistry,
    verifiedCounts: {
      brands: brands.length,
      commercialFeaturedBrands: brands.filter((b) => b.commercialOrder !== null).length,
      historicalArchiveBrands: brands.filter((b) => b.isHistorical).length,
      rawPriceRows: plans.length,
      matcherEligiblePlans: plans.filter((p) => p.eligibleForMatcher).length,
      brandCandidateKeywords: allBrandKeywords.length,
      brandFaqs: allBrandFaqs.length,
      clients: clients.length,
      aiTools: aiTools.length,
      freeResources: freeResources.length,
      shortDramaTools: shortDrama.tools.length,
      shortDramaCategories: shortDrama.categories.length,
      shortDramaKeywords: shortDrama.allKeywords.length,
      shortDramaToolFaqs: shortDrama.allToolFaqs.length,
      shortDramaTopicFaqs: shortDrama.topicFaqs.length,
      affiliateOutboundActive: affiliateLinks.filter((a) => a.outboundEnabled).length,
      affiliateNeedsVerification: affiliateLinks.filter((a) => a.status === 'needs_verification').length,
    },
    conflicts,
  })

  console.log('=== INGEST SUMMARY ===')
  console.log(JSON.stringify(JSON.parse(fs.readFileSync(path.join(repoRoot, 'data/evidence/source-audit.json'), 'utf-8')).verifiedCounts, null, 2))
  console.log(`Conflicts logged: ${conflicts.length}`)
}

main()
