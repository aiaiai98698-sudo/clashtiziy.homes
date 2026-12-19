<script setup lang="ts">
import { ref, computed } from 'vue'
import { calculateShortDramaCost } from '../../../../data/calculator'

const shots = ref(24)
const retriesPerShot = ref(3.5)
const unitPrice = ref(0.8)
const membershipShare = ref(68)
const voiceoverCost = ref(20)
const musicCost = ref(15)
const assetLicenseCost = ref(0)
const laborCost = ref(0)
const otherCost = ref(0)
const avgMbPerGen = ref(18)

const res = computed(() =>
  calculateShortDramaCost({
    shots: shots.value,
    retriesPerShot: retriesPerShot.value,
    unitPrice: unitPrice.value,
    membershipShare: membershipShare.value,
    voiceoverCost: voiceoverCost.value,
    musicCost: musicCost.value,
    assetLicenseCost: assetLicenseCost.value,
    laborCost: laborCost.value,
    otherCost: otherCost.value,
    avgMbPerGen: avgMbPerGen.value,
  })
)
</script>

<template>
  <div class="ctz-tool-box">
    <span class="ctz-badge ctz-badge--purple">工具 09 · AI 短剧 / AI 漫剧单集成本与传输流量估算器</span>
    <h3 style="margin: 8px 0 14px">按实际镜头数、重试抽卡系数与素材费用预算</h3>

    <div class="ctz-form-grid">
      <div class="ctz-field">
        <label for="sd-shots">单集成片镜头数</label>
        <input id="sd-shots" v-model.number="shots" type="number" min="1" max="500" />
      </div>
      <div class="ctz-field">
        <label for="sd-retry">单镜平均生成次数（含返工）</label>
        <input id="sd-retry" v-model.number="retriesPerShot" type="number" min="1" max="20" step="0.5" />
      </div>
      <div class="ctz-field">
        <label for="sd-unit">每次生成计费单价（元，不含已包月）</label>
        <input id="sd-unit" v-model.number="unitPrice" type="number" min="0" step="0.1" />
      </div>
      <div class="ctz-field">
        <label for="sd-mem">工具会员分摊（元）</label>
        <input id="sd-mem" v-model.number="membershipShare" type="number" min="0" />
      </div>
      <div class="ctz-field">
        <label for="sd-vo">配音与音频（元）</label>
        <input id="sd-vo" v-model.number="voiceoverCost" type="number" min="0" />
      </div>
      <div class="ctz-field">
        <label for="sd-mus">音乐与音效授权（元）</label>
        <input id="sd-mus" v-model.number="musicCost" type="number" min="0" />
      </div>
      <div class="ctz-field">
        <label for="sd-lic">素材/字体/IP 授权（元）</label>
        <input id="sd-lic" v-model.number="assetLicenseCost" type="number" min="0" />
      </div>
      <div class="ctz-field">
        <label for="sd-lab">人工剪辑/校对（元）</label>
        <input id="sd-lab" v-model.number="laborCost" type="number" min="0" />
      </div>
      <div class="ctz-field">
        <label for="sd-mb">单次生成下载/上传均值（MB）</label>
        <input id="sd-mb" v-model.number="avgMbPerGen" type="number" min="0" />
      </div>
    </div>

    <div class="ctz-kpi-grid">
      <div class="ctz-kpi">
        <div class="ctz-kpi-label">预计总生成次数</div>
        <div class="ctz-kpi-value">{{ res.totalGenerations }} 次</div>
        <div class="ctz-kpi-sub">生成费用 ¥{{ res.generationCost }}</div>
      </div>
      <div class="ctz-kpi">
        <div class="ctz-kpi-label">预计单集总预算</div>
        <div class="ctz-kpi-value" style="color: var(--ctz-blue)">¥{{ res.totalCost }}</div>
        <div class="ctz-kpi-sub">含会员/音频/授权/人工 ¥{{ res.extraCost }}</div>
      </div>
      <div class="ctz-kpi">
        <div class="ctz-kpi-label">折合单镜成本</div>
        <div class="ctz-kpi-value">¥{{ res.costPerShot }} / 镜</div>
        <div class="ctz-kpi-sub">假设预算，非平台实时报价</div>
      </div>
      <div class="ctz-kpi">
        <div class="ctz-kpi-label">预计素材传输流量</div>
        <div class="ctz-kpi-value">{{ res.estimatedTransferGb }} GB</div>
        <div class="ctz-kpi-sub">可纳入月度网络流量预算</div>
      </div>
    </div>

    <div class="ctz-notice">
      <strong>计算说明：</strong>本工具纯本地运算、不调用任何付费 API。不同模型（按秒、按积分、按次或包月）计费规则不同，切勿重复计入会员已包含额度；商用发行前须单独核对剧本、人物肖像、声音与平台 AI 标识规范。
    </div>
  </div>
</template>
