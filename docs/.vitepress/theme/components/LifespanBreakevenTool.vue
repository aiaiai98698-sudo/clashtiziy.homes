<script setup lang="ts">
import { ref, computed } from 'vue'
import { calculateBreakeven, calculateOnetimeLifespan, round2, round3 } from '../../../../data/calculator'

// Tool 06: One-time lifespan
const packGb = ref(247)
const packPrice = ref(147)
const estMonthlyGb = ref(20)
const packMult = ref(1)
const packBuffer = ref(0)

const lifespan = computed(() =>
  calculateOnetimeLifespan(packGb.value, estMonthlyGb.value, packMult.value, packBuffer.value)
)
const packPerGb = computed(() => (packGb.value > 0 ? round3(packPrice.value / packGb.value) : null))

// Tool 07: Annual vs Monthly breakeven
const monthlyPrice = ref(25)
const monthlyQuota = ref(168)
const annualPrice = ref(99)
const annualMonthlyQuota = ref(69)
const userPeakGb = ref(65)
const userAvgGb = ref(45)

const breakeven = computed(() => calculateBreakeven(monthlyPrice.value, annualPrice.value))
const annualQuotaSufficient = computed(() => annualMonthlyQuota.value >= userPeakGb.value)
const monthlyQuotaSufficient = computed(() => monthlyQuota.value >= userPeakGb.value)

// Tool 10: Effective utilization & prepay risk check
const effectiveAnnualUtilization = computed(() => {
  if (annualMonthlyQuota.value <= 0) return 0
  return round2(Math.min(100, (userAvgGb.value / annualMonthlyQuota.value) * 100))
})
const effectiveAnnualRealCostPerGb = computed(() => {
  const usedYear = userAvgGb.value * 12
  return usedYear > 0 ? round3(annualPrice.value / usedYear) : null
})
</script>

<template>
  <div class="ctz-dual-tools">
    <!-- Tool 06 -->
    <div class="ctz-tool-box">
      <span class="ctz-badge ctz-badge--teal">工具 06 · 一次性流量包寿命计算器</span>
      <h3 style="margin: 8px 0 14px">算清一次性总量包能覆盖几个月</h3>

      <div class="ctz-form-grid">
        <div class="ctz-field">
          <label for="lb-gb">套餐一次性总流量（GB）</label>
          <input id="lb-gb" v-model.number="packGb" type="number" min="1" />
        </div>
        <div class="ctz-field">
          <label for="lb-price">套餐实付总价（元）</label>
          <input id="lb-price" v-model.number="packPrice" type="number" min="1" />
        </div>
        <div class="ctz-field">
          <label for="lb-use">预计月均用量（GB）</label>
          <input id="lb-use" v-model.number="estMonthlyGb" type="number" min="1" />
        </div>
        <div class="ctz-field">
          <label for="lb-mult">节点倍率</label>
          <select id="lb-mult" v-model.number="packMult">
            <option :value="1">1.0×</option>
            <option :value="1.5">1.5×</option>
            <option :value="2">2.0×</option>
          </select>
        </div>
        <div class="ctz-field">
          <label for="lb-buf">波动余量（%）</label>
          <input id="lb-buf" v-model.number="packBuffer" type="number" min="0" max="100" />
        </div>
      </div>

      <div class="ctz-kpi-grid">
        <div class="ctz-kpi">
          <div class="ctz-kpi-label">预计覆盖月数</div>
          <div class="ctz-kpi-value" style="color: var(--ctz-blue)">{{ lifespan.monthsCovered }} 个月</div>
          <div class="ctz-kpi-sub">完整覆盖 {{ lifespan.fullMonths }} 个月，余 {{ lifespan.remainderGb }} GB</div>
        </div>
        <div class="ctz-kpi">
          <div class="ctz-kpi-label">单 GB 购置单价</div>
          <div class="ctz-kpi-value">¥{{ packPerGb ?? '—' }}/GB</div>
          <div class="ctz-kpi-sub">折合月均支出 ¥{{ lifespan.monthsCovered > 0 ? round2(packPrice / lifespan.monthsCovered) : '—' }}</div>
        </div>
      </div>

      <div class="ctz-notice">
        <strong>边界提醒：</strong>计算结果仅反映流量容量上限，不构成服务商永久运营、长期有效或零停服承诺。
      </div>
    </div>

    <!-- Tool 07 & 10 -->
    <div class="ctz-tool-box">
      <span class="ctz-badge ctz-badge--purple">工具 07 & 10 · 年付与月付临界点 + 有效利用率分析</span>
      <h3 style="margin: 8px 0 14px">比较实际月付累计金额与年付首付临界点</h3>

      <div class="ctz-form-grid">
        <div class="ctz-field">
          <label for="bk-mp">月付实付价格（元/月）</label>
          <input id="bk-mp" v-model.number="monthlyPrice" type="number" min="1" />
        </div>
        <div class="ctz-field">
          <label for="bk-mq">月付流量额度（GB/月）</label>
          <input id="bk-mq" v-model.number="monthlyQuota" type="number" min="1" />
        </div>
        <div class="ctz-field">
          <label for="bk-ap">年付实付总价（元/年）</label>
          <input id="bk-ap" v-model.number="annualPrice" type="number" min="1" />
        </div>
        <div class="ctz-field">
          <label for="bk-aq">年付月重置额度（GB/月）</label>
          <input id="bk-aq" v-model.number="annualMonthlyQuota" type="number" min="1" />
        </div>
        <div class="ctz-field">
          <label for="bk-avg">你的月均用量（GB）</label>
          <input id="bk-avg" v-model.number="userAvgGb" type="number" min="1" />
        </div>
        <div class="ctz-field">
          <label for="bk-peak">你的最忙月峰值（GB）</label>
          <input id="bk-peak" v-model.number="userPeakGb" type="number" min="1" />
        </div>
      </div>

      <div class="ctz-kpi-grid">
        <div class="ctz-kpi">
          <div class="ctz-kpi-label">费用反超临界点</div>
          <div class="ctz-kpi-value" style="color: var(--ctz-blue)">第 {{ breakeven.fullMonthsToBeat ?? '—' }} 个月</div>
          <div class="ctz-kpi-sub">精确比值 {{ breakeven.breakevenMonths ?? '—' }} 个月</div>
        </div>
        <div class="ctz-kpi">
          <div class="ctz-kpi-label">年付折合月价（非月付）</div>
          <div class="ctz-kpi-value">¥{{ breakeven.equivalentMonthly ?? '—' }}/月</div>
          <div class="ctz-kpi-sub">用满 12 个月相比月付省 ¥{{ breakeven.annualSavings12m ?? '—' }}</div>
        </div>
        <div class="ctz-kpi">
          <div class="ctz-kpi-label">年付有效利用率</div>
          <div class="ctz-kpi-value">{{ effectiveAnnualUtilization }}%</div>
          <div class="ctz-kpi-sub">实际已用成本 ¥{{ effectiveAnnualRealCostPerGb ?? '—' }}/GB</div>
        </div>
      </div>

      <div v-if="!annualQuotaSufficient" class="ctz-warn">
        <strong>峰值击穿预警：</strong>你的最忙月需求（{{ userPeakGb }}GB）超过年付月重置上限（{{ annualMonthlyQuota }}GB）。即使年付总价更低，在峰值月仍可能断流；请检查月付档位（当前 {{ monthlyQuotaSufficient ? '满足' : '亦不足' }}）。
      </div>
      <div v-else class="ctz-notice">
        <strong>额度核查通过：</strong>年付单月额度（{{ annualMonthlyQuota }}GB）能够覆盖你的峰值月需求（{{ userPeakGb }}GB）。若确定连续使用 ≥ {{ breakeven.fullMonthsToBeat }} 个月且接受一次性预付 ¥{{ annualPrice }} 风险，年付具备账面成本优势。
      </div>
    </div>
  </div>
</template>
