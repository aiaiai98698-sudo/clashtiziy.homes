<script setup lang="ts">
import { ref, computed } from 'vue'
import { round2 } from '../../../../data/calculator'

const dailyWebHours = ref(2)
const video1080Hours = ref(15)
const video4kHours = ref(2)
const fileSyncGb = ref(8)
const aiMediaGb = ref(5)
const deviceCount = ref(2)
const multiplier = ref(1)
const bufferPercent = ref(20)
const peakBoostPercent = ref(35)

// Standard editorial traffic estimation coefficients (clearly disclosed as assumptions)
const baseMonthlyGb = computed(() => {
  const web = dailyWebHours.value * 30 * 0.12 // ~120MB/hour
  const hd = video1080Hours.value * 1.5 // ~1.5GB/hour
  const uhd = video4kHours.value * 6.0 // ~6GB/hour
  const multiDeviceFactor = 1 + Math.max(0, deviceCount.value - 1) * 0.2
  return round2((web + hd + uhd + fileSyncGb.value + aiMediaGb.value) * multiDeviceFactor)
})

const billedNormalGb = computed(() =>
  round2(baseMonthlyGb.value * multiplier.value * (1 + bufferPercent.value / 100))
)

const billedPeakGb = computed(() =>
  round2(billedNormalGb.value * (1 + peakBoostPercent.value / 100))
)

const matcherLink = computed(
  () =>
    `/plans/match/?normal=${Math.ceil(billedNormalGb.value)}&peak=${Math.ceil(billedPeakGb.value)}&months=12&mult=${multiplier.value}`
)
</script>

<template>
  <div class="ctz-tool-box">
    <div class="ctz-form-grid">
      <div class="ctz-field">
        <label for="t-web">日均网页/聊天/AI文字（小时/天）</label>
        <input id="t-web" v-model.number="dailyWebHours" type="number" min="0" max="24" step="0.5" />
      </div>
      <div class="ctz-field">
        <label for="t-1080">每月 1080P 流媒体（小时/月）</label>
        <input id="t-1080" v-model.number="video1080Hours" type="number" min="0" max="500" />
      </div>
      <div class="ctz-field">
        <label for="t-4k">每月 4K 超清视频（小时/月）</label>
        <input id="t-4k" v-model.number="video4kHours" type="number" min="0" max="300" />
      </div>
      <div class="ctz-field">
        <label for="t-file">每月文件同步/代码/网盘（GB）</label>
        <input id="t-file" v-model.number="fileSyncGb" type="number" min="0" max="2000" />
      </div>
      <div class="ctz-field">
        <label for="t-ai">每月 AI 图像/视频/大文件传输（GB）</label>
        <input id="t-ai" v-model.number="aiMediaGb" type="number" min="0" max="1000" />
      </div>
      <div class="ctz-field">
        <label for="t-dev">常用设备数量（手机/电脑/平板）</label>
        <input id="t-dev" v-model.number="deviceCount" type="number" min="1" max="12" />
      </div>
      <div class="ctz-field">
        <label for="t-mult">节点流量倍率</label>
        <select id="t-mult" v-model.number="multiplier">
          <option :value="1">1.0×（全节点 1 倍）</option>
          <option :value="1.5">1.5×</option>
          <option :value="2">2.0×</option>
        </select>
      </div>
      <div class="ctz-field">
        <label for="t-buf">安全预留余量（%）</label>
        <input id="t-buf" v-model.number="bufferPercent" type="number" min="0" max="100" />
      </div>
    </div>

    <div class="ctz-kpi-grid">
      <div class="ctz-kpi">
        <div class="ctz-kpi-label">基础月均估算（未乘倍率）</div>
        <div class="ctz-kpi-value">{{ baseMonthlyGb }} GB</div>
        <div class="ctz-kpi-sub">含多设备并发修正系数</div>
      </div>
      <div class="ctz-kpi">
        <div class="ctz-kpi-label">建议普通月账单流量</div>
        <div class="ctz-kpi-value" style="color: var(--ctz-blue)">{{ billedNormalGb }} GB</div>
        <div class="ctz-kpi-sub">已计入 {{ multiplier }}× 倍率与 {{ bufferPercent }}% 余量</div>
      </div>
      <div class="ctz-kpi">
        <div class="ctz-kpi-label">建议最忙月峰值门槛</div>
        <div class="ctz-kpi-value" style="color: var(--ctz-orange)">{{ billedPeakGb }} GB</div>
        <div class="ctz-kpi-sub">按普通月上浮 {{ peakBoostPercent }}% 估算</div>
      </div>
    </div>

    <div class="ctz-actions-row">
      <a :href="matcherLink" class="ctz-btn ctz-btn--primary">一键带入智能套餐匹配器 →</a>
      <a href="/plans/cycles/" class="ctz-btn ctz-btn--secondary">测算年付与月付临界点</a>
    </div>

    <div class="ctz-notice" style="margin-top: 16px">
      <strong>估算口径说明：</strong>网页/图文约 0.12GB/小时、1080P 流媒体约 1.5GB/小时、4K 流媒体约 6GB/小时；每增加 1 台活跃设备按 +20% 同步与后台开销估算。该结果为消费规划假设值，实际消耗取决于码率、分流规则及节点倍率。
    </div>
  </div>
</template>

<style scoped>
.ctz-actions-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 12px;
}
</style>
