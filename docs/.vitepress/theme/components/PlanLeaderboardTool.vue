<script setup lang="ts">
import { ref, computed } from 'vue'
import { PLANS, formatCycleZh, formatResetZh } from '../data-store'
import { round3 } from '../../../../data/calculator'

type RankMode = 'monthly-price' | 'annual-total' | 'annual-equiv' | 'per-gb-monthly' | 'onetime-per-gb' | 'budget-quota'

const rankMode = ref<RankMode>('annual-total')
const budgetCap = ref(100)
const includeExcluded = ref(false)

const rows = computed(() => {
  const base = includeExcluded.value ? PLANS : PLANS.filter((p) => p.eligibleForMatcher)
  let list = base.filter((p) => p.actualPrice !== null)

  if (rankMode.value === 'monthly-price') {
    list = list.filter((p) => p.billingCycle === 'monthly').sort((a, b) => a.actualPrice! - b.actualPrice!)
  } else if (rankMode.value === 'annual-total') {
    list = list
      .filter((p) => p.billingCycle === 'annual' && p.resetRule === 'monthly_reset')
      .sort((a, b) => a.actualPrice! - b.actualPrice!)
  } else if (rankMode.value === 'annual-equiv') {
    list = list
      .filter((p) => p.billingCycle === 'annual' && p.equivalentMonthlyPrice !== null)
      .sort((a, b) => a.equivalentMonthlyPrice! - b.equivalentMonthlyPrice!)
  } else if (rankMode.value === 'per-gb-monthly') {
    list = list
      .filter((p) => p.billingCycle === 'monthly' && p.monthlyQuotaGb && p.monthlyQuotaGb > 0)
      .sort((a, b) => a.actualPrice! / a.monthlyQuotaGb! - b.actualPrice! / b.monthlyQuotaGb!)
  } else if (rankMode.value === 'onetime-per-gb') {
    list = list
      .filter((p) => p.billingCycle === 'onetime' && p.totalQuotaGb && p.totalQuotaGb > 0)
      .sort((a, b) => a.actualPrice! / a.totalQuotaGb! - b.actualPrice! / b.totalQuotaGb!)
  } else {
    list = list
      .filter((p) => p.actualPrice! <= budgetCap.value && (p.monthlyQuotaGb || p.totalQuotaGb))
      .sort((a, b) => (b.monthlyQuotaGb ?? b.totalQuotaGb ?? 0) - (a.monthlyQuotaGb ?? a.totalQuotaGb ?? 0))
  }

  return list.map((p) => {
    let perGb: number | null = null
    if (p.resetRule === 'monthly_reset' && p.monthlyQuotaGb && p.periodMonths && p.actualPrice !== null) {
      perGb = round3(p.actualPrice / (p.monthlyQuotaGb * p.periodMonths))
    } else if (p.totalQuotaGb && p.actualPrice !== null) {
      perGb = round3(p.actualPrice / p.totalQuotaGb)
    }
    return { plan: p, perGb }
  })
})

function triggerDownload(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

function exportSanitizedCsv() {
  const header = ['品牌', '套餐名称', '付款周期', '实付金额(CNY)', '折合月价(参考)', '月度额度(GB)', '总流量(GB)', '重置规则', '名义每GB(CNY)', '可比状态']
  const body = rows.value.map(({ plan: p, perGb }) =>
    [
      p.brandName,
      p.name,
      formatCycleZh(p.billingCycle),
      p.actualPrice ?? '',
      p.equivalentMonthlyPrice ?? '',
      p.monthlyQuotaGb ?? '',
      p.totalQuotaGb ?? '',
      formatResetZh(p.resetRule),
      perGb ?? '',
      p.eligibleForMatcher ? '现行可比' : p.isHistorical ? '历史记录' : '已标注限制',
    ]
      .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
      .join(',')
  )
  triggerDownload('\uFEFF' + [header.join(','), ...body].join('\n'), `clashtiziy-plans-${rankMode.value}.csv`, 'text/csv;charset=utf-8')
}

function exportSanitizedJson() {
  const payload = {
    source: 'https://clashtiziy.homes/plans/',
    exportedAt: new Date().toISOString().slice(0, 10),
    rankMode: rankMode.value,
    count: rows.value.length,
    note: '公开脱敏套餐研究数据，不含任何推广链接或内部审计字段；下单前请以品牌官网实时报价为准。',
    plans: rows.value.map(({ plan: p, perGb }) => ({
      brandName: p.brandName,
      brandSlug: p.brandSlug,
      planName: p.name,
      billingCycle: formatCycleZh(p.billingCycle),
      actualPriceCny: p.actualPrice,
      equivalentMonthlyCny: p.equivalentMonthlyPrice,
      monthlyQuotaGb: p.monthlyQuotaGb,
      totalQuotaGb: p.totalQuotaGb,
      resetRule: formatResetZh(p.resetRule),
      nominalCostPerGb: perGb,
      eligibleForMatcher: p.eligibleForMatcher,
    })),
  }
  triggerDownload(JSON.stringify(payload, null, 2), `clashtiziy-plans-${rankMode.value}.json`, 'application/json;charset=utf-8')
}
</script>

<template>
  <div class="ctz-tool-box">
    <div class="ctz-rank-tabs">
      <button type="button" class="ctz-pill" :class="{ active: rankMode === 'annual-total' }" @click="rankMode = 'annual-total'">
        最低年付总价
      </button>
      <button type="button" class="ctz-pill" :class="{ active: rankMode === 'monthly-price' }" @click="rankMode = 'monthly-price'">
        最低实际月付
      </button>
      <button type="button" class="ctz-pill" :class="{ active: rankMode === 'annual-equiv' }" @click="rankMode = 'annual-equiv'">
        年付折合月价
      </button>
      <button type="button" class="ctz-pill" :class="{ active: rankMode === 'per-gb-monthly' }" @click="rankMode = 'per-gb-monthly'">
        月付每GB名义成本
      </button>
      <button type="button" class="ctz-pill" :class="{ active: rankMode === 'onetime-per-gb' }" @click="rankMode = 'onetime-per-gb'">
        一次性每GB单价
      </button>
      <button type="button" class="ctz-pill" :class="{ active: rankMode === 'budget-quota' }" @click="rankMode = 'budget-quota'">
        按预算买最大额度
      </button>
    </div>

    <div class="ctz-rank-controls">
      <div v-if="rankMode === 'budget-quota'" class="ctz-field" style="max-width: 240px">
        <label for="lb-budget">首付预算上限（元）</label>
        <input id="lb-budget" v-model.number="budgetCap" type="number" min="10" max="2000" />
      </div>
      <label class="ctz-check-item">
        <input v-model="includeExcluded" type="checkbox" />
        <span>显示被默认排除的历史/限量/学生/额外冲突记录（仅审计参考）</span>
      </label>
      <div class="ctz-export-btns">
        <button type="button" class="ctz-btn ctz-btn--secondary ctz-btn--sm" @click="exportSanitizedCsv">
          导出脱敏 CSV（{{ rows.length }} 条）
        </button>
        <button type="button" class="ctz-btn ctz-btn--secondary ctz-btn--sm" @click="exportSanitizedJson">
          导出 JSON
        </button>
      </div>
    </div>

    <div class="ctz-data-table-scroll" style="margin-top: 14px">
      <table class="ctz-data-table">
        <thead>
          <tr>
            <th>序</th>
            <th>品牌</th>
            <th>套餐名称</th>
            <th>付款周期</th>
            <th>实付金额</th>
            <th>折合月价</th>
            <th>流量额度</th>
            <th>名义每GB</th>
            <th>状态</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(r, idx) in rows.slice(0, 60)" :key="r.plan.planId">
            <td class="ctz-num">{{ idx + 1 }}</td>
            <td><a :href="`/brands/${r.plan.brandSlug}/`"><strong>{{ r.plan.brandName }}</strong></a></td>
            <td>{{ r.plan.name }}</td>
            <td>{{ formatCycleZh(r.plan.billingCycle) }}</td>
            <td class="ctz-num"><strong>¥{{ r.plan.actualPrice }}</strong></td>
            <td class="ctz-num">{{ r.plan.equivalentMonthlyPrice ? `¥${r.plan.equivalentMonthlyPrice}/月` : '—' }}</td>
            <td class="ctz-num">
              {{ r.plan.monthlyQuotaGb ? `${r.plan.monthlyQuotaGb}GB/月` : r.plan.totalQuotaGb ? `${r.plan.totalQuotaGb}GB 总量` : '缺失' }}
              <div class="ctz-small-note">{{ formatResetZh(r.plan.resetRule) }}</div>
            </td>
            <td class="ctz-num">{{ r.perGb !== null ? `¥${r.perGb}` : '—' }}</td>
            <td>
              <span v-if="r.plan.eligibleForMatcher" class="ctz-badge ctz-badge--teal">现行可比</span>
              <span v-else class="ctz-badge ctz-badge--orange">{{ r.plan.isHistorical ? '历史记录' : '已标注限制' }}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.ctz-rank-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
}

.ctz-pill {
  border: 1px solid var(--ctz-border);
  background: var(--ctz-surface);
  color: var(--ctz-body);
  border-radius: 999px;
  padding: 7px 14px;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
}

.ctz-pill.active {
  background: var(--ctz-blue);
  border-color: var(--ctz-blue);
  color: #ffffff;
}

.ctz-rank-controls {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 12px 16px;
  align-items: center;
  font-size: 13.5px;
}

.ctz-export-btns {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.ctz-check-item {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  cursor: pointer;
}

.ctz-small-note {
  font-size: 11.5px;
  color: var(--ctz-muted);
}
</style>
