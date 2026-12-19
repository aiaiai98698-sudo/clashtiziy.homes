<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  BRANDS,
  getPlansByBrand,
  getEvidenceByBrand,
  getAffiliateBySlug,
  formatClashSupportZh,
  formatStatusZh,
} from '../data-store'

const selectedSlugs = ref<string[]>(['guangsuyun', 'twilight', 'xingdaomeng'])

onMounted(() => {
  if (typeof window === 'undefined') return
  const params = new URLSearchParams(window.location.search)
  const a = params.get('a')
  const b = params.get('b')
  if (a && BRANDS.some((x) => x.slug === a)) {
    const rest = selectedSlugs.value.filter((s) => s !== a)
    selectedSlugs.value = [a, ...(b ? [b] : rest.slice(0, 2))]
  }
})

function addSlot() {
  if (selectedSlugs.value.length >= 4) return
  const next = BRANDS.find((b) => !selectedSlugs.value.includes(b.slug))
  if (next) selectedSlugs.value.push(next.slug)
}

function removeSlot(idx: number) {
  if (selectedSlugs.value.length <= 2) return
  selectedSlugs.value.splice(idx, 1)
}

const compared = computed(() =>
  selectedSlugs.value
    .map((slug) => {
      const brand = BRANDS.find((b) => b.slug === slug)
      if (!brand) return null
      const plans = getPlansByBrand(slug)
      const eligible = plans.filter((p) => p.eligibleForMatcher && p.actualPrice !== null)
      const minMonthly = eligible
        .filter((p) => p.billingCycle === 'monthly')
        .sort((a, b) => (a.actualPrice ?? 9999) - (b.actualPrice ?? 9999))[0]
      const minAnnual = eligible
        .filter((p) => p.billingCycle === 'annual')
        .sort((a, b) => (a.actualPrice ?? 9999) - (b.actualPrice ?? 9999))[0]
      const minOnetime = eligible
        .filter((p) => p.billingCycle === 'onetime')
        .sort((a, b) => (a.actualPrice ?? 9999) - (b.actualPrice ?? 9999))[0]
      const ev = getEvidenceByBrand(slug)
      const aff = getAffiliateBySlug(slug)
      return { brand, plans, minMonthly, minAnnual, minOnetime, ev, aff }
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)
)
</script>

<template>
  <div class="ctz-tool-box">
    <div class="ctz-compare-selectors">
      <div v-for="(_, idx) in selectedSlugs" :key="idx" class="ctz-field">
        <label>对比品牌 {{ idx + 1 }}</label>
        <div class="ctz-sel-row">
          <select v-model="selectedSlugs[idx]">
            <option v-for="b in BRANDS" :key="b.slug" :value="b.slug">
              {{ b.name }}{{ b.isHistorical ? '（历史档案）' : '' }}
            </option>
          </select>
          <button
            v-if="selectedSlugs.length > 2"
            type="button"
            class="ctz-btn ctz-btn--secondary ctz-btn--sm"
            @click="removeSlot(idx)"
          >
            移除
          </button>
        </div>
      </div>
      <div v-if="selectedSlugs.length < 4" class="ctz-add-wrap">
        <button type="button" class="ctz-btn ctz-btn--secondary" @click="addSlot">+ 添加第 {{ selectedSlugs.length + 1 }} 家品牌</button>
      </div>
    </div>

    <div class="ctz-data-table-scroll" style="margin-top: 18px">
      <table class="ctz-data-table">
        <thead>
          <tr>
            <th style="width: 150px">对比维度</th>
            <th v-for="c in compared" :key="c.brand.slug">
              <a :href="c.brand.canonicalUrl">{{ c.brand.name }}</a>
              <div style="margin-top: 4px">
                <span class="ctz-badge ctz-badge--gray">{{ formatStatusZh(c.brand.commercialStatus) }}</span>
              </div>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>最低可比月付</strong></td>
            <td v-for="c in compared" :key="c.brand.slug" class="ctz-num">
              <template v-if="c.minMonthly">
                <strong>¥{{ c.minMonthly.actualPrice }}/月</strong>（{{ c.minMonthly.monthlyQuotaGb }}GB/月）
              </template>
              <span v-else class="ctz-unk">无现行可比月付 / 未知</span>
            </td>
          </tr>
          <tr>
            <td><strong>最低可比年付</strong></td>
            <td v-for="c in compared" :key="c.brand.slug" class="ctz-num">
              <template v-if="c.minAnnual">
                <strong>¥{{ c.minAnnual.actualPrice }}/年</strong>（{{ c.minAnnual.monthlyQuotaGb }}GB/月，折合 ¥{{ c.minAnnual.equivalentMonthlyPrice }}/月）
              </template>
              <span v-else class="ctz-unk">无现行可比年付 / 未知</span>
            </td>
          </tr>
          <tr>
            <td><strong>一次性总量包</strong></td>
            <td v-for="c in compared" :key="c.brand.slug" class="ctz-num">
              <template v-if="c.minOnetime">
                <strong>¥{{ c.minOnetime.actualPrice }}</strong>（{{ c.minOnetime.totalQuotaGb }}GB 总量）
              </template>
              <span v-else class="ctz-unk">资料未列 / 未知</span>
            </td>
          </tr>
          <tr>
            <td><strong>原始套餐记录数</strong></td>
            <td v-for="c in compared" :key="c.brand.slug" class="ctz-num">{{ c.plans.length }} 条</td>
          </tr>
          <tr>
            <td><strong>资料记载协议</strong></td>
            <td v-for="c in compared" :key="c.brand.slug">
              {{ c.brand.protocols.length ? c.brand.protocols.join(' / ') : '未知' }}
            </td>
          </tr>
          <tr>
            <td><strong>第三方 Clash 兼容</strong></td>
            <td v-for="c in compared" :key="c.brand.slug">
              {{ formatClashSupportZh(c.brand.supportsThirdPartyClash) }}
              <div class="ctz-small-text">{{ c.brand.clientsSummary || '资料未提供完整客户端细节' }}</div>
            </td>
          </tr>
          <tr>
            <td><strong>线路与节点资料</strong></td>
            <td v-for="c in compared" :key="c.brand.slug" class="ctz-small-text">
              {{ c.brand.networkSummary || '未知' }}
            </td>
          </tr>
          <tr>
            <td><strong>支付与优惠码</strong></td>
            <td v-for="c in compared" :key="c.brand.slug" class="ctz-small-text">
              支付：{{ c.brand.paymentMethods.length ? c.brand.paymentMethods.join(' / ') : '未知' }}<br />
              优惠码：{{ c.brand.discountCodes.length ? c.brand.discountCodes.join(' / ') : '未收录' }}
            </td>
          </tr>
          <tr>
            <td><strong>实测截图证据</strong></td>
            <td v-for="c in compared" :key="c.brand.slug">
              <span v-if="c.ev.length" class="ctz-badge ctz-badge--teal">已归档 {{ c.ev.length }} 张</span>
              <span v-else class="ctz-unk">尚未收录截图</span>
            </td>
          </tr>
          <tr>
            <td><strong>退款与风险提示</strong></td>
            <td v-for="c in compared" :key="c.brand.slug" class="ctz-small-text">
              退款条款：{{ c.brand.refundPolicy || '资料未明示（未知）' }}<br />
              {{ c.brand.limitations[0] }}
            </td>
          </tr>
          <tr>
            <td><strong>进入档案</strong></td>
            <td v-for="c in compared" :key="c.brand.slug">
              <a :href="c.brand.canonicalUrl" class="ctz-btn ctz-btn--secondary ctz-btn--sm">查看完整档案</a>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="ctz-notice" style="margin-top: 14px">
      <strong>中立对比原则：</strong>未知项明确显示“未知”或“未收录”，绝不因字段缺失自动扣分或加分；历史档案品牌不与在售品牌做实时性价比胜负评判。
    </div>
  </div>
</template>

<style scoped>
.ctz-compare-selectors {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 14px;
  align-items: end;
}

.ctz-sel-row {
  display: flex;
  gap: 6px;
}

.ctz-unk {
  color: var(--ctz-muted);
  font-size: 13px;
}

.ctz-small-text {
  font-size: 12.5px;
  color: var(--ctz-muted);
  line-height: 1.55;
}
</style>
