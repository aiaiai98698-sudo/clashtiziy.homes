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

const REPO_ROOT = process.cwd()

function readJson<T>(rel: string): T {
  return JSON.parse(fs.readFileSync(path.join(REPO_ROOT, rel), 'utf-8')) as T
}

function writeJson(rel: string, data: unknown) {
  const full = path.join(REPO_ROOT, rel)
  fs.mkdirSync(path.dirname(full), { recursive: true })
  fs.writeFileSync(full, JSON.stringify(data), 'utf-8')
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
  }>('data/ai/short-drama.json')

  // Slim UI brand records (strips verbose raw facts/faqs/keywords not needed by interactive tools)
  const uiBrands = brands.map((b) => ({
    brandId: b.brandId,
    slug: b.slug,
    name: b.name,
    commercialOrder: b.commercialOrder,
    displayIndex: b.displayIndex,
    commercialStatus: b.commercialStatus,
    isHistorical: b.isHistorical,
    researchAngle: b.researchAngle,
    answerFirstSummary: b.answerFirstSummary,
    networkSummary: b.networkSummary,
    protocols: b.protocols,
    clientsSummary: b.clientsSummary,
    supportsThirdPartyClash: b.supportsThirdPartyClash,
    paymentMethods: b.paymentMethods,
    discountCodes: b.discountCodes,
    refundPolicy: b.refundPolicy,
    limitations: b.limitations.slice(0, 2),
    canonicalUrl: b.canonicalUrl,
  }))

  // Slim UI plans (keeps all numeric/matcher/leaderboard fields, drops redundant text)
  const uiPlans = plans.map((p) => ({
    planId: p.planId,
    brandId: p.brandId,
    brandSlug: p.brandSlug,
    brandName: p.brandName,
    name: p.name,
    rawCycleText: p.rawCycleText,
    rawPriceText: p.rawPriceText,
    rawQuotaText: p.rawQuotaText,
    rawResetText: p.rawResetText,
    billingCycle: p.billingCycle,
    actualPrice: p.actualPrice,
    currency: p.currency,
    equivalentMonthlyPrice: p.equivalentMonthlyPrice,
    monthlyQuotaGb: p.monthlyQuotaGb,
    totalQuotaGb: p.totalQuotaGb,
    resetRule: p.resetRule,
    periodMonths: p.periodMonths,
    isHistorical: p.isHistorical,
    isLimitedOrPromo: p.isLimitedOrPromo,
    isIdentityRestricted: p.isIdentityRestricted,
    isCustomEnterprise: p.isCustomEnterprise,
    isConflictExtra: p.isConflictExtra,
    eligibleForMatcher: p.eligibleForMatcher,
    exclusionReasons: p.exclusionReasons,
    factStatus: p.factStatus,
    sourceFile: p.sourceFile,
    sourceLine: p.sourceLine,
    sourceDate: p.sourceDate,
  }))

  // Slim UI clients
  const uiClients = clients.map((c) => ({
    clientId: c.clientId,
    slug: c.slug,
    name: c.name,
    platforms: c.platforms,
    platformTags: c.platformTags,
    summary: c.summary,
    researchAngle: c.researchAngle,
    cores: c.cores,
    protocols: c.protocols,
    formats: c.formats,
    canonicalUrl: c.canonicalUrl,
  }))

  // Slim UI AI tools, free resources, short drama
  const uiAiTools = aiTools.map((t) => ({
    toolId: t.toolId,
    name: t.name,
    category: t.category,
    provider: t.provider,
    officialUrl: t.officialUrl,
    summary: t.summary,
  }))

  const uiFreeResources = freeResources.map((r) => ({
    resourceId: r.resourceId,
    name: r.name,
    category: r.category,
    freeType: r.freeType,
    officialUrl: r.officialUrl,
    summary: r.summary,
  }))

  const uiShortDrama = {
    categories: shortDrama.categories,
    tools: shortDrama.tools.map((s) => ({
      sdId: s.sdId,
      entityId: s.entityId,
      reusedAiEntityId: s.reusedAiEntityId,
      name: s.name,
      category: s.category,
      productType: s.productType,
      officialUrl: s.officialUrl,
      positioning: s.positioning,
      limitations: s.limitations,
    })),
  }

  writeJson('data/ui/ui-brands.json', uiBrands)
  writeJson('data/ui/ui-plans.json', uiPlans)
  writeJson('data/ui/ui-clients.json', uiClients)
  writeJson('data/ui/ui-ai-tools.json', uiAiTools)
  writeJson('data/ui/ui-free-resources.json', uiFreeResources)
  writeJson('data/ui/ui-short-drama.json', uiShortDrama)

  const sizes = [
    'data/ui/ui-brands.json',
    'data/ui/ui-plans.json',
    'data/ui/ui-clients.json',
    'data/ui/ui-ai-tools.json',
    'data/ui/ui-free-resources.json',
    'data/ui/ui-short-drama.json',
  ].map((rel) => `${path.basename(rel)}: ${(fs.statSync(path.join(REPO_ROOT, rel)).size / 1024).toFixed(1)}KB`)
  console.log(`[build-ui-data] Generated slim UI datasets — ${sizes.join(', ')}`)
}

main()
