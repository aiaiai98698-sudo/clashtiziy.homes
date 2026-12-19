import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import type { PlanRecord } from '../data/schema'
import {
  calculateBreakeven,
  calculateOnetimeLifespan,
  calculateRequiredTraffic,
  calculateShortDramaCost,
  filterStandardAnnualPlans,
  matchPlans,
} from '../data/calculator'

const plans: PlanRecord[] = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), 'data/plans/plans.json'), 'utf-8')
)

console.log('=== Running Chapter 24 Deterministic Calculator & Data Acceptance Tests ===')

// Test Case 1: Normal 45GB, Peak 65GB, 12 months, Upfront <= 100 RMB
const req1 = calculateRequiredTraffic(45, 65, 12, 1)
assert.equal(req1.requiredTotalGb, 560, 'Test 1: 45*11 + 65 must equal 560GB')
const gsyRes1 = matchPlans(plans, {
  normalMonthlyGb: 45,
  peakMonthlyGb: 65,
  months: 12,
  maxUpfrontBudget: 100,
  cycleFilter: 'all',
  multiplier: 1,
  deviceCount: 2,
  allowLongPrepay: true,
  onlyOnetime: false,
  brandSlugFilter: 'guangsuyun',
})
const gsyMatchedNames1 = gsyRes1.matched.map((r) => r.plan.name)
assert.ok(gsyMatchedNames1.some((n) => n.includes('轻量版')), 'Test 1: 光速云轻量版 (99元/年 69GB/月) must match')
const gsyMonthly1 = gsyRes1.matched.find((r) => r.plan.name.includes('极速版'))
assert.ok(gsyMonthly1, 'Test 1: 光速云极速版 (25元/月 168GB/月) must match')
assert.equal(gsyMonthly1.periodTotalCost, 300, 'Test 1: 25元/月 × 12个月 = 300元')
assert.ok(!gsyMatchedNames1.some((n) => n.includes('147')), 'Test 1: 147元247GB套餐 must NOT match 560GB/100元上限')
console.log('PASS Test 1: 45GB/65GB/12m/<=100元 => 560GB; 光速云轻量版(99)与极速版(25×12=300)入选，147套餐排除')

// Test Case 2: Peak changed to 70GB => 69GB 轻量版 must drop out!
const gsyRes2 = matchPlans(plans, {
  normalMonthlyGb: 45,
  peakMonthlyGb: 70,
  months: 12,
  maxUpfrontBudget: 100,
  cycleFilter: 'all',
  multiplier: 1,
  deviceCount: 2,
  allowLongPrepay: true,
  onlyOnetime: false,
  brandSlugFilter: 'guangsuyun',
})
assert.ok(
  !gsyRes2.matched.some((r) => r.plan.name.includes('轻量版')),
  'Test 2: 69GB 轻量版 must drop out when peak monthly is 70GB'
)
console.log('PASS Test 2: 最高月升至 70GB => 光速云 69GB 轻量版自动退出匹配')

// Test Case 3: 12 months × 20GB = 240GB => 147元 247GB 总量包剩余 7GB
const gsyRes3 = matchPlans(plans, {
  normalMonthlyGb: 20,
  peakMonthlyGb: 20,
  months: 12,
  maxUpfrontBudget: 200,
  cycleFilter: 'onetime',
  multiplier: 1,
  deviceCount: 1,
  allowLongPrepay: true,
  onlyOnetime: true,
  brandSlugFilter: 'guangsuyun',
})
const p147 = gsyRes3.matched.find((r) => r.plan.name.includes('147'))
assert.ok(p147, 'Test 3: 147元 247GB 总量包 must match 240GB total')
assert.equal(p147.requiredTotalGb, 240)
assert.equal(p147.estimatedRemainingGb, 7, 'Test 3: 247GB - 240GB must leave 7GB')
console.log('PASS Test 3: 12个月×20GB=240GB => 147元247GB总量包剩余 7GB')

// Test Case 4: 99 / 12 = 8.25 equivalent monthly, actual billingCycle = annual, NOT monthly
const lightPlan = plans.find((p) => p.brandSlug === 'guangsuyun' && p.name.includes('轻量版'))
assert.ok(lightPlan)
assert.equal(lightPlan.billingCycle, 'annual')
assert.equal(lightPlan.actualPrice, 99)
assert.equal(lightPlan.equivalentMonthlyPrice, 8.25)
console.log('PASS Test 4: 99÷12=8.25 仅作折合月价，实付周期严格标注为 annual (¥99)')

// Test Case 5: Standard active annual monthly-reset plans <= 100 RMB for 60GB / 61GB / 70GB
const annual60 = filterStandardAnnualPlans(plans, 100, 60)
const annual61 = filterStandardAnnualPlans(plans, 100, 61)
const annual70 = filterStandardAnnualPlans(plans, 100, 70)
console.log(`INFO Test 5 (<=100元常规在售月重置年付套餐):`)
console.log(`  >=60GB/月: ${annual60.length} 档 -> ${annual60.map((p) => `${p.brandName}:${p.name}(¥${p.actualPrice}/${p.monthlyQuotaGb}GB)`).join(', ')}`)
console.log(`  >=61GB/月: ${annual61.length} 档 -> ${annual61.map((p) => `${p.brandName}:${p.name}(¥${p.actualPrice}/${p.monthlyQuotaGb}GB)`).join(', ')}`)
console.log(`  >=70GB/月: ${annual70.length} 档 -> ${annual70.map((p) => `${p.brandName}:${p.name}(¥${p.actualPrice}/${p.monthlyQuotaGb}GB)`).join(', ') || '无'}`)
assert.ok(annual60.length >= 6, 'Test 5: >=60GB <=100元 should include multiple 60GB plans + Guangsuyun 69GB')
assert.equal(annual61.length, 1, 'Test 5: >=61GB <=100元 should uniquely leave 光速云轻量版 (69GB)')
assert.equal(annual61[0].brandSlug, 'guangsuyun')
assert.equal(annual70.length, 0, 'Test 5: >=70GB <=100元 should have 0 active standard plans (灵动云70GB is historical, 暮光70GB is ¥109)')

// Bonus unit checks: lifespan, breakeven, short drama cost
const life = calculateOnetimeLifespan(247, 20, 1, 0)
assert.equal(life.fullMonths, 12)
assert.equal(life.remainderGb, 7)

const brk = calculateBreakeven(25, 99)
assert.equal(brk.fullMonthsToBeat, 4)
assert.equal(brk.equivalentMonthly, 8.25)

const sd = calculateShortDramaCost({
  shots: 20,
  retriesPerShot: 3,
  unitPrice: 0.5,
  membershipShare: 30,
  voiceoverCost: 10,
  musicCost: 0,
  assetLicenseCost: 0,
  laborCost: 0,
  otherCost: 0,
  avgMbPerGen: 15,
})
assert.equal(sd.totalGenerations, 60)
assert.equal(sd.generationCost, 30)
assert.equal(sd.totalCost, 70)

console.log('=== ALL CALCULATOR & DATA INVARIANT TESTS PASSED ===')
