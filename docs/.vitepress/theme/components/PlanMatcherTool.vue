<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { BRANDS, PLANS, formatCycleZh, formatResetZh } from '../data-store'
import { calculateRequiredTraffic, matchPlans } from '../../../../data/calculator'

const normalMonthlyGb = ref(45)
const peakMonthlyGb = ref(65)
const months = ref(12)
const maxUpfrontBudget = ref<number | null>(100)
const maxMonthlyAvgBudget = ref<number | null>(null)
const cycleFilter = ref<'all' | 'monthly' | 'annual' | 'onetime' | 'quarterly' | 'semiannual'>('all')
const multiplier = ref(1)
const deviceCount = ref(2)
const allowLongPrepay = ref(true)
const onlyOnetime = ref(false)
const brandSlugFilter = ref('')
const showExcluded = ref(false)

const activeBrands = BRANDS.filter((b) => !b.isHistorical)

onMounted(() => {
  if (typeof window === 'undefined') return
  const params = new URLSearchParams(window.location.search)
  if (params.get('normal')) normalMonthlyGb.value = Math.max(0, Number(params.get('normal')))
  if (params.get('peak')) peakMonthlyGb.value = Math.max(0, Number(params.get('peak')))
  if (params.get('months')) months.value = Math.max(1, Number(params.get('months')))
  if (params.get('budget')) maxUpfrontBudget.value = Number(params.get('budget'))
  if (params.get('mult')) multiplier.value = Math.max(0.1, Number(params.get('mult')))
  if (params.get('brand')) brandSlugFilter.value = params.get('brand') || ''
})

const required = computed(() =>
  calculateRequiredTraffic(normalMonthlyGb.value, peakMonthlyGb.value, months.value, multiplier.value)
)

const result = computed(() =>
  matchPlans(PLANS, {
    normalMonthlyGb: normalMonthlyGb.value,
    peakMonthlyGb: peakMonthlyGb.value,
    months: months.value,
    maxUpfrontBudget: maxUpfrontBudget.value && maxUpfrontBudget.value > 0 ? maxUpfrontBudget.value : null,
    maxMonthlyAvgBudget: maxMonthlyAvgBudget.value && maxMonthlyAvgBudget.value > 0 ? maxMonthlyAvgBudget.value : null,
    cycleFilter: cycleFilter.value,
    multiplier: multiplier.value,
    deviceCount: deviceCount.value,
    allowLongPrepay: allowLongPrepay.value,
    onlyOnetime: onlyOnetime.value,
    brandSlugFilter: brandSlugFilter.value || null,
  })
)

function applyPreset(name: 'case1' | 'case2' | 'case3' | 'heavy') {
  brandSlugFilter.value = ''
  onlyOnetime.value = false
  allowLongPrepay.value = true
  cycleFilter.value = 'all'
  multiplier.value = 1
  if (name === 'case1') {
    normalMonthlyGb.value = 45
    peakMonthlyGb.value = 65
    months.value = 12
    maxUpfrontBudget.value = 100
  } else if (name === 'case2') {
    normalMonthlyGb.value = 45
    peakMonthlyGb.value = 70
    months.value = 12
    maxUpfrontBudget.value = 100
  } else if (name === 'case3') {
    normalMonthlyGb.value = 20
    peakMonthlyGb.value = 20
    months.value = 12
    maxUpfrontBudget.value = 200
    onlyOnetime.value = true
  } else {
    normalMonthlyGb.value = 120
    peakMonthlyGb.value = 160
    months.value = 6
    maxUpfrontBudget.value = 200
  }
}
</script>

<template>
  <div class="ctz-tool-box">
    <div class="ctz-presets">
      <span>快速验证场景：</span>
      <button type="button" class="ctz-btn ctz-btn--secondary ctz-btn--sm" @click="applyPreset('case1')">
        45GB/峰值65GB · 12月 · 首付≤100元
      </button>
      <button type="button" class="ctz-btn ctz-btn--secondary ctz-btn--sm" @click="applyPreset('case2')">
        峰值升至70GB · 首付≤100元
      </button>
      <button type="button" class="ctz-btn ctz-btn--secondary ctz-btn--sm" @click="applyPreset('case3')">
        低频20GB/月 · 12月 · 仅看一次性
      </button>
      <button type="button" class="ctz-btn ctz-btn--secondary ctz-btn--sm" @click="applyPreset('heavy')">
        重度办公120GB/峰值160GB
      </button>
    </div>

    <div class="ctz-form-grid">
      <div class="ctz-field">
        <label for="m-normal">普通月流量（GB）</label>
        <input id="m-normal" v-model.number="normalMonthlyGb" type="number" min="0" max="5000" />
      </div>
      <div class="ctz-field">
        <label for="m-peak">最忙月峰值流量（GB）</label>
        <input id="m-peak" v-model.number="peakMonthlyGb" type="number" min="0" max="5000" />
      </div>
      <div class="ctz-field">
        <label for="m-months">预计使用月数</label>
        <input id="m-months" v-model.number="months" type="number" min="1" max="36" />
      </div>
      <div class="ctz-field">
        <label for="m-budget">首次付款上限（元，留空不限）</label>
        <input id="m-budget" v-model.number="maxUpfrontBudget" type="number" min="0" max="10000" placeholder="不限" />
      </div>
      <div class="ctz-field">
        <label for="m-cycle">付款周期筛选</label>
        <select id="m-cycle" v-model="cycleFilter">
          <option value="all">全部可比周期</option>
          <option value="monthly">仅月付</option>
          <option value="annual">仅年付（按月重置）</option>
          <option value="onetime">仅一次性总量包</option>
          <option value="quarterly">仅季付</option>
          <option value="semiannual">仅半年付</option>
        </select>
      </div>
      <div class="ctz-field">
        <label for="m-mult">节点流量倍率</label>
        <select id="m-mult" v-model.number="multiplier">
          <option :value="1">1.0×（标准一倍）</option>
          <option :value="1.5">1.5×（含高倍专线）</option>
          <option :value="2">2.0×（双倍节点为主）</option>
        </select>
      </div>
      <div class="ctz-field">
        <label for="m-brand">限定品牌（可选）</label>
        <select id="m-brand" v-model="brandSlugFilter">
          <option value="">全部在售可比品牌</option>
          <option v-for="b in activeBrands" :key="b.slug" :value="b.slug">{{ b.name }}</option>
        </select>
      </div>
      <div class="ctz-field">
        <label for="m-dev">同时使用设备数（参考）</label>
        <input id="m-dev" v-model.number="deviceCount" type="number" min="1" max="20" />
      </div>
    </div>

    <div class="ctz-checks">
      <label class="ctz-check-item">
        <input v-model="allowLongPrepay" type="checkbox" />
        <span>接受长期预付（年付/半年付）</span>
      </label>
      <label class="ctz-check-item">
        <input v-model="onlyOnetime" type="checkbox" />
        <span>仅筛选一次性总量套餐</span>
      </label>
    </div>

    <div class="ctz-kpi-grid">
      <div class="ctz-kpi">
        <div class="ctz-kpi-label">期间预计累计流量</div>
        <div class="ctz-kpi-value">{{ required.requiredTotalGb }} GB</div>
        <div class="ctz-kpi-sub">公式：({{ normalMonthlyGb }}×{{ Math.max(0, months - 1) }}+{{ Math.max(normalMonthlyGb, peakMonthlyGb) }})×{{ multiplier }}</div>
      </div>
      <div class="ctz-kpi">
        <div class="ctz-kpi-label">单月峰值门槛</div>
        <div class="ctz-kpi-value">{{ required.requiredPeakGb }} GB</div>
        <div class="ctz-kpi-sub">按月重置套餐必须 ≥ 此值</div>
      </div>
      <div class="ctz-kpi">
        <div class="ctz-kpi-label">符合条件档位</div>
        <div class="ctz-kpi-value">{{ result.matched.length }} 档</div>
        <div class="ctz-kpi-sub">客观按期间总支出从低到高排序</div>
      </div>
      <div class="ctz-kpi">
        <div class="ctz-kpi-label">已自动排除档位</div>
        <div class="ctz-kpi-value">{{ result.excluded.length }} 档</div>
        <div class="ctz-kpi-sub">含历史/限量/学生/折合月价/额度不足</div>
      </div>
    </div>

    <div v-if="result.matched.length === 0" class="ctz-warn">
      <strong>无完全匹配套餐：</strong>当前首付上限、周期或单月峰值条件下没有合格档位。常见原因包括：单月峰值超过百元年付常见的 60–69GB 上限、或所选周期缺少对应规格。建议放宽首付上限、切换月付或取消一次性限定后重算。
    </div>

    <div v-else class="ctz-data-table-scroll">
      <table class="ctz-data-table">
        <thead>
          <tr>
            <th>客观排名</th>
            <th>品牌与套餐</th>
            <th>付款周期</th>
            <th>真实首付</th>
            <th>{{ months }} 个月总支出</th>
            <th>折合月成本</th>
            <th>覆盖与剩余</th>
            <th>详情</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, idx) in result.matched.slice(0, 40)" :key="item.plan.planId">
            <td class="ctz-num"><strong>#{{ idx + 1 }}</strong></td>
            <td>
              <strong>{{ item.plan.brandName }}</strong> · {{ item.plan.name }}
              <div class="ctz-sub-note">{{ formatResetZh(item.plan.resetRule) }}</div>
            </td>
            <td><span class="ctz-badge ctz-badge--gray">{{ formatCycleZh(item.plan.billingCycle) }}</span></td>
            <td class="ctz-num"><strong>¥{{ item.upfrontCost }}</strong></td>
            <td class="ctz-num"><strong style="color: var(--ctz-blue)">¥{{ item.periodTotalCost }}</strong></td>
            <td class="ctz-num">¥{{ item.effectiveMonthlyCost }}/月</td>
            <td class="ctz-sub-note">
              {{ item.coverageNote }}
              <div v-if="item.nominalCostPerGb !== null">名义单价 ¥{{ item.nominalCostPerGb }}/GB</div>
            </td>
            <td>
              <a :href="`/brands/${item.plan.brandSlug}/`" class="ctz-btn ctz-btn--secondary ctz-btn--sm">档案</a>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="ctz-excl-toggle">
      <button type="button" class="ctz-btn ctz-btn--secondary ctz-btn--sm" @click="showExcluded = !showExcluded">
        {{ showExcluded ? '收起排除原因明细' : `查看被排除的 ${result.excluded.length} 档及透明原因` }}
      </button>
    </div>

    <div v-if="showExcluded" class="ctz-data-table-scroll" style="margin-top: 12px">
      <table class="ctz-data-table">
        <thead>
          <tr>
            <th>品牌与套餐</th>
            <th>原始周期/价格/流量</th>
            <th>未入选原因</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in result.excluded.slice(0, 80)" :key="item.plan.planId">
            <td><strong>{{ item.plan.brandName }}</strong> · {{ item.plan.name }}</td>
            <td class="ctz-sub-note">{{ item.plan.rawCycleText }} / {{ item.plan.rawPriceText }} / {{ item.plan.rawQuotaText }}</td>
            <td class="ctz-sub-note">{{ item.rejectReasons.join('；') }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.ctz-presets {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 18px;
  font-size: 13px;
  color: var(--ctz-muted);
}

.ctz-checks {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  margin-top: 14px;
  font-size: 14px;
}

.ctz-check-item {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  cursor: pointer;
}

.ctz-sub-note {
  font-size: 12.5px;
  color: var(--ctz-muted);
  line-height: 1.5;
}

.ctz-excl-toggle {
  margin-top: 16px;
}
</style>
