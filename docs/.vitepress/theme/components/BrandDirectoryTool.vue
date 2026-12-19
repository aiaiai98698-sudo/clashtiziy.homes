<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  BRANDS,
  getPlansByBrand,
  getEvidenceByBrand,
  formatStatusZh,
  formatClashSupportZh,
} from '../data-store'

const kw = ref('')
const statusFilter = ref<'all' | 'commercial' | 'listed' | 'historical'>('all')
const evidenceOnly = ref(false)
const sortMode = ref<'commercial_order' | 'min_monthly' | 'min_annual'>('commercial_order')

const enriched = computed(() =>
  BRANDS.map((b) => {
    const plans = getPlansByBrand(b.slug)
    const eligible = plans.filter((p) => p.eligibleForMatcher && p.actualPrice !== null)
    const minMonthly = eligible
      .filter((p) => p.billingCycle === 'monthly')
      .sort((a, b) => a.actualPrice! - b.actualPrice!)[0]
    const minAnnual = eligible
      .filter((p) => p.billingCycle === 'annual')
      .sort((a, b) => a.actualPrice! - b.actualPrice!)[0]
    const ev = getEvidenceByBrand(b.slug)
    return { brand: b, plansCount: plans.length, minMonthly, minAnnual, evCount: ev.length }
  })
)

const filtered = computed(() => {
  let list = enriched.value.filter((item) => {
    if (statusFilter.value === 'commercial' && item.brand.commercialOrder === null) return false
    if (statusFilter.value === 'listed' && (item.brand.commercialOrder !== null || item.brand.isHistorical)) return false
    if (statusFilter.value === 'historical' && !item.brand.isHistorical) return false
    if (evidenceOnly.value && item.evCount === 0) return false
    if (kw.value.trim()) {
      const q = kw.value.trim().toLowerCase()
      const hay = `${item.brand.name} ${item.brand.slug} ${item.brand.researchAngle} ${item.brand.protocols.join(' ')}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })

  if (sortMode.value === 'min_monthly') {
    list = [...list].sort(
      (a, b) => (a.minMonthly?.actualPrice ?? 99999) - (b.minMonthly?.actualPrice ?? 99999)
    )
  } else if (sortMode.value === 'min_annual') {
    list = [...list].sort(
      (a, b) => (a.minAnnual?.actualPrice ?? 99999) - (b.minAnnual?.actualPrice ?? 99999)
    )
  } else {
    list = [...list].sort((a, b) => a.brand.displayIndex - b.brand.displayIndex)
  }
  return list
})
</script>

<template>
  <div class="ctz-tool-box">
    <div class="ctz-form-grid">
      <div class="ctz-field">
        <label for="bd-kw">检索品牌 / 协议 / 特点</label>
        <input id="bd-kw" v-model="kw" type="search" placeholder="如：光速云、VLESS、年付、IPLC" />
      </div>
      <div class="ctz-field">
        <label for="bd-status">资料分类</label>
        <select id="bd-status" v-model="statusFilter">
          <option value="all">全部 34 家收录品牌</option>
          <option value="commercial">15 家商业展示序列（01–15）</option>
          <option value="listed">15 家其他常规收录</option>
          <option value="historical">4 家历史档案（宇宙云/灵动云/浪网/边缘节点）</option>
        </select>
      </div>
      <div class="ctz-field">
        <label for="bd-sort">排序口径</label>
        <select id="bd-sort" v-model="sortMode">
          <option value="commercial_order">原始资料商业展示序（非性能排名）</option>
          <option value="min_monthly">客观最低可比月付（从低到高）</option>
          <option value="min_annual">客观最低可比年付（从低到高）</option>
        </select>
      </div>
    </div>

    <div style="margin-top: 12px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px">
      <label style="display: inline-flex; align-items: center; gap: 7px; font-size: 13.5px; cursor: pointer">
        <input v-model="evidenceOnly" type="checkbox" />
        <span>仅看含 2026 实测截图证据的品牌</span>
      </label>
      <span style="font-size: 13px; color: var(--ctz-muted)">当前显示 {{ filtered.length }} / 34 家品牌</span>
    </div>

    <div v-if="filtered.length === 0" class="ctz-warn">
      当前筛选条件下没有匹配品牌，请清空关键词或放宽条件。
    </div>

    <div v-else class="ctz-brand-grid">
      <article v-for="item in filtered" :key="item.brand.slug" class="ctz-b-card" :class="{ 'is-lead': item.brand.slug === 'guangsuyun', 'is-hist': item.brand.isHistorical }">
        <div class="ctz-b-top">
          <div class="ctz-b-title">
            <span class="ctz-b-idx">{{ String(item.brand.displayIndex).padStart(2, '0') }}</span>
            <h3><a :href="item.brand.canonicalUrl">{{ item.brand.name }}</a></h3>
          </div>
          <span
            class="ctz-badge"
            :class="
              item.brand.commercialStatus === 'lead'
                ? 'ctz-badge--blue'
                : item.brand.isHistorical
                  ? 'ctz-badge--orange'
                  : 'ctz-badge--gray'
            "
          >
            {{ formatStatusZh(item.brand.commercialStatus) }}
          </span>
        </div>

        <p class="ctz-b-angle">{{ item.brand.researchAngle }}</p>

        <div class="ctz-b-prices ctz-num">
          <div>
            <span>最低可比月付</span>
            <strong>{{ item.minMonthly ? `¥${item.minMonthly.actualPrice} / ${item.minMonthly.monthlyQuotaGb}GB` : '无现行可比 / 未知' }}</strong>
          </div>
          <div>
            <span>最低可比年付</span>
            <strong>{{ item.minAnnual ? `¥${item.minAnnual.actualPrice} / ${item.minAnnual.monthlyQuotaGb}GB` : '无现行可比 / 未知' }}</strong>
          </div>
        </div>

        <div class="ctz-b-tags">
          <span class="ctz-badge ctz-badge--gray">{{ formatClashSupportZh(item.brand.supportsThirdPartyClash) }}</span>
          <span v-if="item.evCount" class="ctz-badge ctz-badge--teal">实测图 {{ item.evCount }} 张</span>
          <span class="ctz-badge ctz-badge--gray">原始套餐 {{ item.plansCount }} 条</span>
        </div>

        <div class="ctz-b-foot">
          <a :href="item.brand.canonicalUrl" class="ctz-btn ctz-btn--secondary ctz-btn--sm">阅读品牌档案</a>
          <a :href="`/plans/compare/?a=${item.brand.slug}`" class="ctz-b-cmp">加入对比 →</a>
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped>
.ctz-brand-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(310px, 1fr));
  gap: 16px;
  margin-top: 18px;
}

.ctz-b-card {
  background: #ffffff;
  border: 1px solid var(--ctz-border);
  border-radius: 15px;
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ctz-b-card.is-lead {
  border-color: #9ec0ff;
  background: linear-gradient(180deg, #f8fbff 0%, #ffffff 100%);
}

.ctz-b-card.is-hist {
  background: #fcfcfd;
}

.ctz-b-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.ctz-b-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.ctz-b-idx {
  font-family: var(--ctz-font-mono);
  font-size: 12px;
  color: var(--ctz-muted);
  background: var(--ctz-surface);
  border: 1px solid var(--ctz-border);
  border-radius: 6px;
  padding: 2px 6px;
}

.ctz-b-title h3 {
  margin: 0;
  font-size: 17px;
}

.ctz-b-title h3 a {
  color: var(--ctz-navy);
}

.ctz-b-angle {
  margin: 0;
  font-size: 13.5px;
  color: var(--ctz-muted);
  line-height: 1.55;
}

.ctz-b-prices {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  padding: 10px 12px;
  background: var(--ctz-surface);
  border-radius: 10px;
}

.ctz-b-prices span {
  display: block;
  font-size: 11.5px;
  color: var(--ctz-muted);
}

.ctz-b-prices strong {
  font-size: 13px;
  color: var(--ctz-navy);
}

.ctz-b-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.ctz-b-foot {
  margin-top: auto;
  padding-top: 10px;
  border-top: 1px solid var(--ctz-border);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.ctz-b-cmp {
  font-size: 13px;
  font-weight: 650;
}
</style>
