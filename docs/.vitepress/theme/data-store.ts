import brandsData from '../../../data/ui/ui-brands.json'
import plansData from '../../../data/ui/ui-plans.json'
import affiliatesData from '../../../data/affiliate/affiliate-links.json'
import clientsData from '../../../data/ui/ui-clients.json'
import mediaEvidenceData from '../../../data/evidence/media-evidence.json'
import type { AffiliateLinkRecord, BrandRecord, ClientRecord, PlanRecord } from '../../../data/schema'

export type UiBrandRecord = Pick<
  BrandRecord,
  | 'brandId'
  | 'slug'
  | 'name'
  | 'commercialOrder'
  | 'displayIndex'
  | 'commercialStatus'
  | 'isHistorical'
  | 'researchAngle'
  | 'answerFirstSummary'
  | 'networkSummary'
  | 'protocols'
  | 'clientsSummary'
  | 'supportsThirdPartyClash'
  | 'paymentMethods'
  | 'discountCodes'
  | 'refundPolicy'
  | 'limitations'
  | 'canonicalUrl'
>

export type UiClientRecord = Pick<
  ClientRecord,
  | 'clientId'
  | 'slug'
  | 'name'
  | 'platforms'
  | 'platformTags'
  | 'summary'
  | 'researchAngle'
  | 'cores'
  | 'protocols'
  | 'formats'
  | 'canonicalUrl'
>

export const BRANDS = brandsData as UiBrandRecord[]
export const PLANS = plansData as PlanRecord[]
export const AFFILIATES = affiliatesData as AffiliateLinkRecord[]
export const CLIENTS = clientsData as UiClientRecord[]
export const MEDIA_EVIDENCE = mediaEvidenceData as {
  generatedAt: string
  totalAssets: number
  manifestCount: number
  extraUnmanifestedCount: number
  assets: Array<{
    id: string
    brandName: string
    brandSlug: string
    category: string
    batch: string
    observedAt: string
    timezone: string
    protocolDisplayed: string
    toolFamily: string
    testEnvironment: string
    dateConfidence: string
    inManifest: boolean
    publicPath: string
    width: number
    height: number
    sourceFileName: string
    limitations: string[]
    summary: string
  }>
}

export function getBrandBySlug(slug: string): UiBrandRecord | undefined {
  return BRANDS.find((b) => b.slug === slug)
}

export function getPlansByBrand(slug: string): PlanRecord[] {
  return PLANS.filter((p) => p.brandSlug === slug)
}

export function getAffiliateBySlug(slug: string): AffiliateLinkRecord | undefined {
  return AFFILIATES.find((a) => a.brandSlug === slug)
}

export function getEvidenceByBrand(slug: string) {
  return MEDIA_EVIDENCE.assets.filter((e) => e.brandSlug === slug)
}

export function formatCycleZh(cycle: PlanRecord['billingCycle']): string {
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
  return map[cycle] ?? '周期未注明'
}

export function formatResetZh(reset: PlanRecord['resetRule']): string {
  const map: Record<PlanRecord['resetRule'], string> = {
    monthly_reset: '按月重置',
    onetime_total: '一次性总流量',
    annual_total: '年度总流量',
    daily_reset: '按日重置',
    unknown: '重置周期未注明',
  }
  return map[reset] ?? '未知'
}

export function formatStatusZh(status: BrandRecord['commercialStatus']): string {
  const map: Record<BrandRecord['commercialStatus'], string> = {
    lead: '本站第一主推',
    commercial_featured: '商业展示品牌',
    listed: '资料库收录',
    historical_archive: '历史档案',
  }
  return map[status]
}

export function formatClashSupportZh(status: BrandRecord['supportsThirdPartyClash']): string {
  const map: Record<BrandRecord['supportsThirdPartyClash'], string> = {
    yes_reported: '资料记载支持通用订阅',
    conditional: '按套餐/条件支持',
    exclusive_client_only: '提示专属客户端限制',
    unknown: '待核实',
  }
  return map[status]
}
