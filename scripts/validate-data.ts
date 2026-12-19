import fs from 'node:fs'
import path from 'node:path'
import { z } from 'zod'
import {
  AffiliateLinkSchema,
  AiToolRecordSchema,
  BrandRecordSchema,
  ClientRecordSchema,
  FreeResourceRecordSchema,
  PlanRecordSchema,
  ShortDramaToolSchema,
} from '../data/schema'
import { SITE_CONFIG } from '../data/site-config'

function readJson<T>(relPath: string): T {
  const full = path.join(process.cwd(), relPath)
  return JSON.parse(fs.readFileSync(full, 'utf-8')) as T
}

function main() {
  const brands = z.array(BrandRecordSchema).parse(readJson('data/brands/brands.json'))
  const plans = z.array(PlanRecordSchema).parse(readJson('data/plans/plans.json'))
  const affiliates = z.array(AffiliateLinkSchema).parse(readJson('data/affiliate/affiliate-links.json'))
  const clients = z.array(ClientRecordSchema).parse(readJson('data/clients/clients.json'))
  const aiTools = z.array(AiToolRecordSchema).parse(readJson('data/ai/ai-tools.json'))
  const freeResources = z.array(FreeResourceRecordSchema).parse(readJson('data/resources/free-resources.json'))
  const shortDrama = readJson<{ tools: unknown[]; categories: string[]; topicFaqs: unknown[] }>('data/ai/short-drama.json')
  z.array(ShortDramaToolSchema).parse(shortDrama.tools)

  // Critical invariants
  if (brands.length !== 34) throw new Error(`Expected 34 brands, got ${brands.length}`)
  if (plans.length !== 231) throw new Error(`Expected 231 raw plan rows, got ${plans.length}`)
  if (clients.length !== 28) throw new Error(`Expected 28 clients, got ${clients.length}`)
  if (aiTools.length !== 45) throw new Error(`Expected 45 AI tools, got ${aiTools.length}`)
  if (freeResources.length !== 48) throw new Error(`Expected 48 free resources, got ${freeResources.length}`)
  if (shortDrama.tools.length !== 40) throw new Error(`Expected 40 short drama tools, got ${shortDrama.tools.length}`)

  // Commercial order exact check (01..15)
  SITE_CONFIG.commercialOrderSlugs.forEach((slug, idx) => {
    const b = brands.find((x) => x.slug === slug)
    if (!b || b.commercialOrder !== idx + 1) {
      throw new Error(`Commercial order mismatch for ${slug}: expected ${idx + 1}, got ${b?.commercialOrder}`)
    }
  })

  // Exact char-by-char Guangsuyun affiliate check
  const gsyAff = affiliates.find((a) => a.brandSlug === 'guangsuyun')
  if (!gsyAff || gsyAff.primaryUrl !== SITE_CONFIG.leadAffiliateUrl || !gsyAff.outboundEnabled) {
    throw new Error(`Guangsuyun exact affiliate URL check failed! Got: ${gsyAff?.primaryUrl}`)
  }

  // Verify historical brands are never eligible for active matcher
  const badHist = plans.filter((p) => p.isHistorical && p.eligibleForMatcher)
  if (badHist.length > 0) {
    throw new Error(`Historical plans leaked into matcher: ${badHist.map((p) => p.planId).join(', ')}`)
  }

  // Verify Guangsuyun extra 3 V2.2 conflict plans are excluded from matcher
  const gsyEligible = plans.filter((p) => p.brandSlug === 'guangsuyun' && p.eligibleForMatcher)
  const gsyConflict = plans.filter((p) => p.brandSlug === 'guangsuyun' && p.isConflictExtra)
  if (gsyConflict.length !== 3) {
    throw new Error(`Expected 3 Guangsuyun conflict extra plans, got ${gsyConflict.length}`)
  }
  if (gsyEligible.length !== 3) {
    // 轻量版 99, 极速版 25, 147永久套餐 (定制版 680 excluded as custom enterprise)
    throw new Error(`Expected 3 Guangsuyun matcher-eligible plans (99/25/147), got ${gsyEligible.length}`)
  }

  // Verify zero machine-local paths leaked into data JSON files
  const dataJsonFiles = [
    'data/brands/brands.json',
    'data/plans/plans.json',
    'data/affiliate/affiliate-links.json',
    'data/evidence/source-audit.json',
    'data/evidence/media-evidence.json',
  ]
  const localPathPattern = new RegExp(`/${'Users'}/[A-Za-z0-9._-]+/`)
  for (const rel of dataJsonFiles) {
    const raw = fs.readFileSync(path.join(process.cwd(), rel), 'utf-8')
    if (localPathPattern.test(raw)) {
      throw new Error(`Machine-local path leaked into ${rel}!`)
    }
  }

  console.log(
    `[validate-data] PASS — 34 brands, 231 raw plans (${plans.filter((p) => p.eligibleForMatcher).length} matcher-eligible), 28 clients, 45 AI tools, 48 free resources, 40 short-drama tools, exact affiliate URL verified.`
  )
}

main()
