import type { PlanRecord } from './schema'

export interface MatcherInput {
  normalMonthlyGb: number
  peakMonthlyGb: number
  months: number
  maxUpfrontBudget: number | null
  maxMonthlyAvgBudget?: number | null
  cycleFilter: 'all' | 'monthly' | 'annual' | 'onetime' | 'quarterly' | 'semiannual'
  multiplier: number
  deviceCount: number
  allowLongPrepay: boolean
  onlyOnetime: boolean
  brandSlugFilter?: string | null
}

export interface MatcherResultItem {
  plan: PlanRecord
  matched: boolean
  rejectReasons: string[]
  requiredTotalGb: number
  requiredPeakGb: number
  upfrontCost: number | null
  periodTotalCost: number | null
  effectiveMonthlyCost: number | null
  nominalCostPerGb: number | null
  effectiveCostPerUsedGb: number | null
  estimatedRemainingGb: number | null
  coverageNote: string
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100
}

export function round3(n: number): number {
  return Math.round(n * 1000) / 1000
}

/**
 * Core deterministic total traffic formula (Chapter 10):
 * 预计总流量 = (普通月流量 × (使用月数 - 1) + 最高月流量) × 倍率
 * When months === 1: 最高月流量 × 倍率 (or max(normal, peak) × 倍率)
 */
export function calculateRequiredTraffic(
  normalMonthlyGb: number,
  peakMonthlyGb: number,
  months: number,
  multiplier = 1
): { requiredTotalGb: number; requiredPeakGb: number } {
  const safeNormal = Math.max(0, normalMonthlyGb)
  const safePeak = Math.max(safeNormal, peakMonthlyGb)
  const safeMonths = Math.max(1, Math.floor(months))
  const safeMult = Math.max(0.1, multiplier)
  const rawTotal = safeMonths === 1 ? safePeak : safeNormal * (safeMonths - 1) + safePeak
  return {
    requiredTotalGb: round2(rawTotal * safeMult),
    requiredPeakGb: round2(safePeak * safeMult),
  }
}

export function evaluatePlanForInput(plan: PlanRecord, input: MatcherInput): MatcherResultItem {
  const { requiredTotalGb, requiredPeakGb } = calculateRequiredTraffic(
    input.normalMonthlyGb,
    input.peakMonthlyGb,
    input.months,
    input.multiplier
  )

  const rejectReasons: string[] = [...plan.exclusionReasons]

  if (input.brandSlugFilter && plan.brandSlug !== input.brandSlugFilter) {
    rejectReasons.push('不符合指定品牌筛选范围')
  }

  if (input.onlyOnetime && plan.billingCycle !== 'onetime') {
    rejectReasons.push('仅筛选一次性总量套餐')
  }

  if (input.cycleFilter !== 'all' && plan.billingCycle !== input.cycleFilter) {
    rejectReasons.push(`付款周期（${plan.rawCycleText}）与当前筛选条件不符`)
  }

  if (
    !input.allowLongPrepay &&
    ['annual', 'biennial', 'triennial', 'semiannual', 'annual_total'].includes(plan.billingCycle)
  ) {
    rejectReasons.push('用户已关闭长期预付周期')
  }

  // Upfront & period total cost calculation
  const upfrontCost = plan.actualPrice
  let periodTotalCost: number | null = null
  let effectiveMonthlyCost: number | null = null
  let nominalCostPerGb: number | null = null
  let effectiveCostPerUsedGb: number | null = null
  let estimatedRemainingGb: number | null = null
  let coverageNote = ''

  if (upfrontCost !== null) {
    if (input.maxUpfrontBudget !== null && upfrontCost > input.maxUpfrontBudget) {
      rejectReasons.push(`真实首付 ¥${upfrontCost} 超出上限 ¥${input.maxUpfrontBudget}`)
    }

    if (plan.resetRule === 'monthly_reset' && plan.monthlyQuotaGb !== null && plan.periodMonths !== null) {
      if (plan.monthlyQuotaGb < requiredPeakGb) {
        rejectReasons.push(`单月额度 ${plan.monthlyQuotaGb}GB 低于最忙月需求 ${requiredPeakGb}GB`)
      }
      const cyclesNeeded = Math.ceil(input.months / plan.periodMonths)
      periodTotalCost = round2(upfrontCost * cyclesNeeded)
      effectiveMonthlyCost = round2(periodTotalCost / input.months)
      const nominalQuotaTotal = plan.monthlyQuotaGb * plan.periodMonths * cyclesNeeded
      nominalCostPerGb = nominalQuotaTotal > 0 ? round3(periodTotalCost / nominalQuotaTotal) : null
      effectiveCostPerUsedGb = requiredTotalGb > 0 ? round3(periodTotalCost / requiredTotalGb) : null
      // Monthly reset does NOT carry over unused quota, show nominal headroom over period
      estimatedRemainingGb = round2(Math.max(0, plan.monthlyQuotaGb * input.months - requiredTotalGb))
      coverageNote = `按月重置 ${plan.monthlyQuotaGb}GB/月，${input.months} 个月需购 ${cyclesNeeded} 个付款周期（未用月额度不结转）`
    } else if (plan.resetRule === 'onetime_total' && plan.totalQuotaGb !== null) {
      if (plan.totalQuotaGb < requiredTotalGb) {
        rejectReasons.push(`一次性总量 ${plan.totalQuotaGb}GB 低于 ${input.months} 个月累计需求 ${requiredTotalGb}GB`)
      }
      periodTotalCost = upfrontCost
      effectiveMonthlyCost = round2(upfrontCost / input.months)
      nominalCostPerGb = plan.totalQuotaGb > 0 ? round3(upfrontCost / plan.totalQuotaGb) : null
      effectiveCostPerUsedGb = requiredTotalGb > 0 ? round3(upfrontCost / requiredTotalGb) : null
      estimatedRemainingGb = round2(plan.totalQuotaGb - requiredTotalGb)
      coverageNote = `一次性总流量 ${plan.totalQuotaGb}GB，扣除 ${input.months} 个月预计用量 ${requiredTotalGb}GB 后剩余 ${estimatedRemainingGb}GB（不构成永久运营承诺）`
    } else if (plan.resetRule === 'annual_total' && plan.totalQuotaGb !== null) {
      const yearsNeeded = Math.ceil(input.months / 12)
      const totalAvailable = plan.totalQuotaGb * yearsNeeded
      if (totalAvailable < requiredTotalGb) {
        rejectReasons.push(`年度总量 ${totalAvailable}GB 低于期间累计需求 ${requiredTotalGb}GB`)
      }
      periodTotalCost = round2(upfrontCost * yearsNeeded)
      effectiveMonthlyCost = round2(periodTotalCost / input.months)
      nominalCostPerGb = totalAvailable > 0 ? round3(periodTotalCost / totalAvailable) : null
      effectiveCostPerUsedGb = requiredTotalGb > 0 ? round3(periodTotalCost / requiredTotalGb) : null
      estimatedRemainingGb = round2(totalAvailable - requiredTotalGb)
      coverageNote = `年度总流量 ${plan.totalQuotaGb}GB/年（非每月重置），${input.months} 个月需 ${yearsNeeded} 个年周期`
    }

    if (
      input.maxMonthlyAvgBudget !== null &&
      input.maxMonthlyAvgBudget !== undefined &&
      effectiveMonthlyCost !== null &&
      effectiveMonthlyCost > input.maxMonthlyAvgBudget
    ) {
      rejectReasons.push(`折合月成本 ¥${effectiveMonthlyCost} 高于长期月均预算 ¥${input.maxMonthlyAvgBudget}`)
    }
  }

  return {
    plan,
    matched: rejectReasons.length === 0,
    rejectReasons,
    requiredTotalGb,
    requiredPeakGb,
    upfrontCost,
    periodTotalCost,
    effectiveMonthlyCost,
    nominalCostPerGb,
    effectiveCostPerUsedGb,
    estimatedRemainingGb,
    coverageNote,
  }
}

export function matchPlans(plans: PlanRecord[], input: MatcherInput): {
  matched: MatcherResultItem[]
  excluded: MatcherResultItem[]
} {
  const evaluated = plans.map((p) => evaluatePlanForInput(p, input))
  const matched = evaluated
    .filter((r) => r.matched)
    .sort((a, b) => {
      // Strictly objective sort: lowest total period cost -> lowest upfront -> highest monthly/total quota
      const costDiff = (a.periodTotalCost ?? Infinity) - (b.periodTotalCost ?? Infinity)
      if (costDiff !== 0) return costDiff
      const upDiff = (a.upfrontCost ?? Infinity) - (b.upfrontCost ?? Infinity)
      if (upDiff !== 0) return upDiff
      return (b.plan.monthlyQuotaGb ?? b.plan.totalQuotaGb ?? 0) - (a.plan.monthlyQuotaGb ?? a.plan.totalQuotaGb ?? 0)
    })
  const excluded = evaluated.filter((r) => !r.matched)
  return { matched, excluded }
}

/**
 * Filter standard active annual monthly-reset plans (Chapter 24 Test Case 5):
 * Excludes historical, promo/limited, identity-restricted, custom, conflict, unknown reset, equivalent-only, and total-quota plans.
 */
export function filterStandardAnnualPlans(
  plans: PlanRecord[],
  maxUpfrontPrice: number,
  minMonthlyGb: number
): PlanRecord[] {
  return plans
    .filter(
      (p) =>
        p.eligibleForMatcher &&
        p.billingCycle === 'annual' &&
        p.resetRule === 'monthly_reset' &&
        p.actualPrice !== null &&
        p.actualPrice <= maxUpfrontPrice &&
        p.monthlyQuotaGb !== null &&
        p.monthlyQuotaGb >= minMonthlyGb
    )
    .sort((a, b) => (a.actualPrice ?? 0) - (b.actualPrice ?? 0))
}

export function calculateOnetimeLifespan(
  totalQuotaGb: number,
  monthlyGb: number,
  multiplier = 1,
  bufferPercent = 15
) {
  const effectiveMonthly = monthlyGb * multiplier * (1 + bufferPercent / 100)
  if (effectiveMonthly <= 0 || totalQuotaGb <= 0) {
    return { effectiveMonthlyGb: 0, monthsCovered: 0, fullMonths: 0, remainderGb: totalQuotaGb }
  }
  const monthsCovered = round2(totalQuotaGb / effectiveMonthly)
  const fullMonths = Math.floor(totalQuotaGb / effectiveMonthly)
  const remainderGb = round2(totalQuotaGb - fullMonths * effectiveMonthly)
  return {
    effectiveMonthlyGb: round2(effectiveMonthly),
    monthsCovered,
    fullMonths,
    remainderGb,
  }
}

export function calculateBreakeven(monthlyPrice: number, annualPrice: number) {
  if (monthlyPrice <= 0 || annualPrice <= 0) {
    return { breakevenMonths: null, fullMonthsToBeat: null, equivalentMonthly: null, annualSavings12m: null }
  }
  const breakevenMonths = round2(annualPrice / monthlyPrice)
  const fullMonthsToBeat = Math.ceil(annualPrice / monthlyPrice)
  const equivalentMonthly = round2(annualPrice / 12)
  const annualSavings12m = round2(monthlyPrice * 12 - annualPrice)
  return { breakevenMonths, fullMonthsToBeat, equivalentMonthly, annualSavings12m }
}

export interface ShortDramaCostInput {
  shots: number
  retriesPerShot: number
  unitPrice: number
  membershipShare: number
  voiceoverCost: number
  musicCost: number
  assetLicenseCost: number
  laborCost: number
  otherCost: number
  avgMbPerGen: number
}

export function calculateShortDramaCost(input: ShortDramaCostInput) {
  const shots = Math.max(0, input.shots)
  const retries = Math.max(1, input.retriesPerShot)
  const totalGenerations = Math.round(shots * retries)
  const generationCost = round2(totalGenerations * Math.max(0, input.unitPrice))
  const extraCost = round2(
    Math.max(0, input.membershipShare) +
      Math.max(0, input.voiceoverCost) +
      Math.max(0, input.musicCost) +
      Math.max(0, input.assetLicenseCost) +
      Math.max(0, input.laborCost) +
      Math.max(0, input.otherCost)
  )
  const totalCost = round2(generationCost + extraCost)
  const costPerShot = shots > 0 ? round2(totalCost / shots) : 0
  const estimatedTransferGb = round2((totalGenerations * Math.max(0, input.avgMbPerGen)) / 1024)
  return {
    totalGenerations,
    generationCost,
    extraCost,
    totalCost,
    costPerShot,
    estimatedTransferGb,
  }
}
