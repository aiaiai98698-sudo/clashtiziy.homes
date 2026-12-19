<script setup lang="ts">
import { computed } from 'vue'
import { PLANS, BRANDS, MEDIA_EVIDENCE } from '../data-store'
import { filterStandardAnnualPlans } from '../../../../data/calculator'

const props = defineProps<{
  mode: 'annual-under-100' | 'gsy-cost-curve' | 'evidence-coverage'
}>()

const annual100Plans = computed(() => filterStandardAnnualPlans(PLANS, 100, 1))
const maxQuota = computed(() => Math.max(80, ...annual100Plans.value.map((p) => p.monthlyQuotaGb ?? 0)))

const gsyMonths = [1, 2, 3, 4, 6, 9, 12, 18, 24]
const gsySeries = computed(() =>
  gsyMonths.map((m) => ({
    month: m,
    monthlyCum: 25 * m,
    annualCum: Math.ceil(m / 12) * 99,
    onetimeCum: 147,
  }))
)

const coverageStats = computed(() => {
  const total = BRANDS.length
  const withEvidence = new Set(MEDIA_EVIDENCE.assets.map((a) => a.brandSlug)).size
  const withProtocol = BRANDS.filter((b) => b.protocols.length > 0).length
  const withPayment = BRANDS.filter((b) => b.paymentMethods.length > 0).length
  const historical = BRANDS.filter((b) => b.isHistorical).length
  return [
    { label: '已收录完整基础档案', count: total, total, color: '#1556ED' },
    { label: '含 2026 实测截图证据', count: withEvidence, total, color: '#009D88' },
    { label: '原始资料载明具体协议', count: withProtocol, total, color: '#7750DD' },
    { label: '原始资料载明支付方式', count: withPayment, total, color: '#246BFF' },
    { label: '标记为历史档案（排除现行榜）', count: historical, total, color: '#E18122' },
  ]
})
</script>

<template>
  <div class="ctz-chart-frame">
    <!-- Mode 1: Annual <= 100 RMB Quota vs Price SVG Bar Chart -->
    <template v-if="mode === 'annual-under-100'">
      <div class="ctz-chart-head">
        <div>
          <span class="ctz-badge ctz-badge--blue">零基线横向对照 · 单位：GB/月 与 ¥/年</span>
          <h3>首付 ≤ ¥100 常规在售月重置年付套餐月度额度对照</h3>
        </div>
        <span class="ctz-chart-src">口径：排除历史/学生/限量/折合月价/总流量包 · 整理：clash梯子云</span>
      </div>

      <svg
        viewBox="0 0 760 390"
        width="760"
        height="390"
        role="img"
        aria-label="首付不超过100元的常规在售月重置年付套餐月度流量柱状图"
        class="ctz-svg-chart"
      >
        <rect x="0" y="0" width="760" height="390" rx="12" fill="#F8FBFF" stroke="#E3EAF3" />
        <!-- Vertical gridlines (0, 20, 40, 60, 80GB) -->
        <g v-for="tick in [0, 20, 40, 60, 80]" :key="tick">
          <line
            :x1="210 + (tick / maxQuota) * 440"
            y1="26"
            :x2="210 + (tick / maxQuota) * 440"
            y2="346"
            :stroke="tick === 60 ? '#E18122' : '#E3EAF3'"
            :stroke-dasharray="tick === 60 ? '4 4' : undefined"
            stroke-width="1.2"
          />
          <text
            :x="210 + (tick / maxQuota) * 440"
            y="368"
            text-anchor="middle"
            fill="#52647D"
            font-size="11.5"
          >
            {{ tick }}GB
          </text>
        </g>

        <g v-for="(p, idx) in annual100Plans.slice(0, 11)" :key="p.planId">
          <text x="198" :y="48 + idx * 28" text-anchor="end" fill="#101D36" font-size="12.5" font-weight="600">
            {{ p.brandName }}（¥{{ p.actualPrice }}）
          </text>
          <rect
            x="210"
            :y="34 + idx * 28"
            :width="Math.max(8, ((p.monthlyQuotaGb ?? 0) / maxQuota) * 440)"
            height="18"
            rx="5"
            :fill="p.brandSlug === 'guangsuyun' ? '#1556ED' : '#80AEFF'"
          />
          <text
            :x="218 + ((p.monthlyQuotaGb ?? 0) / maxQuota) * 440"
            :y="48 + idx * 28"
            fill="#101D36"
            font-size="12"
            font-weight="700"
          >
            {{ p.monthlyQuotaGb }}GB/月
          </text>
        </g>

        <text x="742" y="382" text-anchor="end" fill="#8A9BB3" font-size="10.5">
          制图：clash梯子云（clashtiziy.homes）· 数据来源：品牌清单 V2.2
        </text>
      </svg>
    </template>

    <!-- Mode 2: Guangsuyun 25/m vs 99/y vs 147/onetime cumulative cost -->
    <template v-else-if="mode === 'gsy-cost-curve'">
      <div class="ctz-chart-head">
        <div>
          <span class="ctz-badge ctz-badge--teal">假设计算模型 · 单位：人民币（元）</span>
          <h3>光速云三档套餐累计支出对照（1–24 个月）</h3>
        </div>
        <span class="ctz-chart-src">假设条件：按标准标价计算，不含未核实折扣，147 套餐仅计首购 ¥147</span>
      </div>

      <svg
        viewBox="0 0 760 320"
        width="760"
        height="320"
        role="img"
        aria-label="光速云 25元月付、99元年付、147元一次性套餐 1至24个月累计支出折线图"
        class="ctz-svg-chart"
      >
        <rect x="0" y="0" width="760" height="320" rx="12" fill="#F8FBFF" stroke="#E3EAF3" />
        <g v-for="yVal in [0, 150, 300, 450, 600]" :key="yVal">
          <line
            x1="64"
            :y1="260 - (yVal / 600) * 210"
            x2="720"
            :y2="260 - (yVal / 600) * 210"
            stroke="#E3EAF3"
          />
          <text x="54" :y="264 - (yVal / 600) * 210" text-anchor="end" fill="#52647D" font-size="11.5">
            ¥{{ yVal }}
          </text>
        </g>

        <!-- Monthly 25x line -->
        <polyline
          fill="none"
          stroke="#E18122"
          stroke-width="2.8"
          :points="gsySeries.map((pt, i) => `${76 + i * 78},${260 - (pt.monthlyCum / 600) * 210}`).join(' ')"
        />
        <!-- Annual 99 step line -->
        <polyline
          fill="none"
          stroke="#1556ED"
          stroke-width="2.8"
          :points="gsySeries.map((pt, i) => `${76 + i * 78},${260 - (pt.annualCum / 600) * 210}`).join(' ')"
        />
        <!-- Onetime 147 flat line -->
        <polyline
          fill="none"
          stroke="#009D88"
          stroke-width="2.4"
          stroke-dasharray="6 4"
          :points="gsySeries.map((pt, i) => `${76 + i * 78},${260 - (pt.onetimeCum / 600) * 210}`).join(' ')"
        />

        <g v-for="(pt, i) in gsySeries" :key="pt.month">
          <circle :cx="76 + i * 78" :cy="260 - (pt.monthlyCum / 600) * 210" r="4" fill="#E18122" />
          <circle :cx="76 + i * 78" :cy="260 - (pt.annualCum / 600) * 210" r="4" fill="#1556ED" />
          <text :x="76 + i * 78" y="282" text-anchor="middle" fill="#52647D" font-size="11.5">
            {{ pt.month }}月
          </text>
        </g>

        <!-- Legend -->
        <rect x="76" y="14" width="12" height="12" rx="3" fill="#E18122" />
        <text x="94" y="24" fill="#101D36" font-size="12">极速版 25元/月（168GB/月）</text>
        <rect x="278" y="14" width="12" height="12" rx="3" fill="#1556ED" />
        <text x="296" y="24" fill="#101D36" font-size="12">轻量版 99元/年（69GB/月）</text>
        <rect x="478" y="14" width="12" height="12" rx="3" fill="#009D88" />
        <text x="496" y="24" fill="#101D36" font-size="12">147元一次性（247GB总量）</text>

        <text x="742" y="308" text-anchor="end" fill="#8A9BB3" font-size="10.5">
          制图：clash梯子云 · 临界点：第 4 个月月付 ¥100 首超 ¥99 年付（前提单月≤69GB）
        </text>
      </svg>
    </template>

    <!-- Mode 3: Evidence Coverage Chart -->
    <template v-else>
      <div class="ctz-chart-head">
        <div>
          <span class="ctz-badge ctz-badge--purple">资料完整度统计 · 非品牌质量评分</span>
          <h3>全站 34 家品牌事实证据覆盖统计</h3>
        </div>
        <span class="ctz-chart-src">统计分母：34 家收录品牌 · 覆盖率仅表示资料完整度</span>
      </div>

      <div class="ctz-cov-list">
        <div v-for="row in coverageStats" :key="row.label" class="ctz-cov-row">
          <div class="ctz-cov-top">
            <span>{{ row.label }}</span>
            <strong class="ctz-num">{{ row.count }} / {{ row.total }}（{{ Math.round((row.count / row.total) * 100) }}%）</strong>
          </div>
          <div class="ctz-cov-bar">
            <div class="ctz-cov-fill" :style="{ width: (row.count / row.total) * 100 + '%', backgroundColor: row.color }"></div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.ctz-chart-frame {
  margin: 22px 0;
  padding: 20px 22px;
  border: 1px solid var(--ctz-border);
  border-radius: 16px;
  background: #ffffff;
}

.ctz-chart-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 10px;
  margin-bottom: 16px;
}

.ctz-chart-head h3 {
  margin: 8px 0 0;
  font-size: 17px;
  color: var(--ctz-navy);
}

.ctz-chart-src {
  font-size: 12px;
  color: var(--ctz-muted);
}

.ctz-svg-chart {
  width: 100%;
  height: auto;
  display: block;
}

.ctz-cov-list {
  display: grid;
  gap: 14px;
}

.ctz-cov-top {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  margin-bottom: 6px;
}

.ctz-cov-bar {
  height: 10px;
  border-radius: 999px;
  background: var(--ctz-surface);
  overflow: hidden;
  border: 1px solid var(--ctz-border);
}

.ctz-cov-fill {
  height: 100%;
  border-radius: 999px;
}
</style>
