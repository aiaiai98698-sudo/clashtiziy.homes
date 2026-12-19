import { z } from 'zod'

export const FactStatusEnum = z.enum([
  'user_supplied',
  'vendor_reported',
  'historical',
  'verified',
  'measured',
  'derived',
  'conflict',
  'unknown',
  'not_tested',
])

export type FactStatus = z.infer<typeof FactStatusEnum>

export const BillingCycleEnum = z.enum([
  'monthly',
  'quarterly',
  'semiannual',
  'annual',
  'biennial',
  'triennial',
  'onetime',
  'annual_total',
  'equivalent_monthly_only',
  'free',
  'unknown',
])

export type BillingCycle = z.infer<typeof BillingCycleEnum>

export const ResetRuleEnum = z.enum([
  'monthly_reset',
  'onetime_total',
  'annual_total',
  'daily_reset',
  'unknown',
])

export type ResetRule = z.infer<typeof ResetRuleEnum>

export const PlanRecordSchema = z.object({
  planId: z.string(),
  brandId: z.string(),
  brandSlug: z.string(),
  brandName: z.string(),
  name: z.string(),
  rawCycleText: z.string(),
  rawPriceText: z.string(),
  rawQuotaText: z.string(),
  rawResetText: z.string(),
  billingCycle: BillingCycleEnum,
  actualPrice: z.number().nullable(),
  currency: z.string(),
  equivalentMonthlyPrice: z.number().nullable(),
  monthlyQuotaGb: z.number().nullable(),
  totalQuotaGb: z.number().nullable(),
  resetRule: ResetRuleEnum,
  periodMonths: z.number().nullable(),
  multiplierNote: z.string().nullable(),
  deviceLimitText: z.string().nullable(),
  isHistorical: z.boolean(),
  isLimitedOrPromo: z.boolean(),
  isIdentityRestricted: z.boolean(),
  isCustomEnterprise: z.boolean(),
  isConflictExtra: z.boolean(),
  eligibleForMatcher: z.boolean(),
  exclusionReasons: z.array(z.string()),
  factStatus: FactStatusEnum,
  sourceFile: z.string(),
  sourceLine: z.number(),
  sourceDate: z.string().nullable(),
})

export type PlanRecord = z.infer<typeof PlanRecordSchema>

export const BrandFactSchema = z.object({
  factId: z.string(),
  relation: z.string(),
  value: z.string(),
  statusNote: z.string(),
})

export const BrandQASchema = z.object({
  question: z.string(),
  answer: z.string(),
})

export const BrandRecordSchema = z.object({
  brandId: z.string(),
  slug: z.string(),
  name: z.string(),
  aliases: z.array(z.string()),
  commercialOrder: z.number().nullable(),
  displayIndex: z.number(),
  commercialStatus: z.enum(['lead', 'commercial_featured', 'listed', 'historical_archive']),
  isHistorical: z.boolean(),
  researchAngle: z.string(),
  answerFirstSummary: z.string(),
  launchYear: z.string().nullable(),
  networkSummary: z.string().nullable(),
  protocols: z.array(z.string()),
  regionsSummary: z.string().nullable(),
  clientsSummary: z.string().nullable(),
  supportsThirdPartyClash: z.enum(['yes_reported', 'conditional', 'exclusive_client_only', 'unknown']),
  paymentMethods: z.array(z.string()),
  discountCodes: z.array(z.string()),
  refundPolicy: z.string().nullable(),
  devicePolicy: z.string().nullable(),
  aiStreamingSummary: z.string().nullable(),
  historicalPerfSummary: z.string().nullable(),
  limitations: z.array(z.string()),
  relatedBrandSlugs: z.array(z.string()),
  canonicalUrl: z.string(),
  facts: z.array(BrandFactSchema),
  faqs: z.array(BrandQASchema),
  candidateKeywords: z.array(z.string()),
  rawSourceLineStart: z.number(),
  rawSourceLineEnd: z.number(),
  sourceDate: z.string().nullable(),
  updatedAt: z.string(),
  reviewStatus: z.enum(['researched', 'needs_verification', 'needs_human_review', 'approved', 'archived']),
})

export type BrandRecord = z.infer<typeof BrandRecordSchema>

export const AffiliateLinkSchema = z.object({
  brandSlug: z.string(),
  brandName: z.string(),
  commercialOrder: z.number().nullable(),
  rawEntries: z.array(z.string()),
  primaryUrl: z.string().nullable(),
  outboundEnabled: z.boolean(),
  status: z.enum(['active_verified_single', 'needs_verification', 'historical_disabled', 'no_link']),
  reason: z.string(),
  disclosure: z.string(),
  sourceLine: z.number(),
})

export type AffiliateLinkRecord = z.infer<typeof AffiliateLinkSchema>

export const ClientRecordSchema = z.object({
  clientId: z.string(),
  slug: z.string(),
  name: z.string(),
  aliases: z.array(z.string()),
  platforms: z.array(z.string()),
  platformTags: z.array(z.enum(['windows', 'macos', 'android', 'ios', 'linux', 'router'])),
  officialUrl: z.string().nullable(),
  checkedAt: z.string().nullable(),
  summary: z.string(),
  researchAngle: z.string(),
  answerFirst: z.string(),
  cores: z.array(z.string()),
  protocols: z.array(z.string()),
  formats: z.array(z.string()),
  compareWith: z.array(z.string()),
  faqs: z.array(BrandQASchema),
  candidateKeywords: z.array(z.string()),
  canonicalUrl: z.string(),
  sourceLine: z.number(),
})

export type ClientRecord = z.infer<typeof ClientRecordSchema>

export const AiToolRecordSchema = z.object({
  toolId: z.string(),
  slug: z.string(),
  name: z.string(),
  category: z.string(),
  provider: z.string(),
  officialUrl: z.string().nullable(),
  statusText: z.string(),
  summary: z.string(),
  useCases: z.string(),
  limitations: z.string(),
  sourceUrls: z.array(z.string()),
  sourceLine: z.number(),
})

export type AiToolRecord = z.infer<typeof AiToolRecordSchema>

export const FreeResourceRecordSchema = z.object({
  resourceId: z.string(),
  slug: z.string(),
  name: z.string(),
  category: z.string(),
  freeType: z.string(),
  officialUrl: z.string().nullable(),
  summary: z.string(),
  limitations: z.string(),
  licenseNote: z.string(),
  sourceLine: z.number(),
})

export type FreeResourceRecord = z.infer<typeof FreeResourceRecordSchema>

export const ShortDramaToolSchema = z.object({
  sdId: z.string(),
  entityId: z.string(),
  reusedAiEntityId: z.string().nullable(),
  name: z.string(),
  category: z.string(),
  productType: z.string(),
  officialUrl: z.string().nullable(),
  sourceStatus: z.string(),
  positioning: z.string(),
  testTask: z.string(),
  limitations: z.string(),
  compareWith: z.array(z.string()),
  keywords: z.array(z.string()),
  faqs: z.array(BrandQASchema),
  sourceLine: z.number(),
})

export type ShortDramaToolRecord = z.infer<typeof ShortDramaToolSchema>
