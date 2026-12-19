<script setup lang="ts">
import { computed } from 'vue'
import { getAffiliateBySlug, getBrandBySlug } from '../data-store'

const props = defineProps<{
  brandSlug: string
  ctaLabel?: string
}>()

const affiliate = computed(() => getAffiliateBySlug(props.brandSlug))
const brand = computed(() => getBrandBySlug(props.brandSlug))
</script>

<template>
  <div v-if="affiliate && brand" class="ctz-aff-box">
    <div class="ctz-aff-head">
      <div>
        <span
          class="ctz-badge"
          :class="affiliate.outboundEnabled ? 'ctz-badge--blue' : 'ctz-badge--gray'"
        >
          {{
            affiliate.outboundEnabled
              ? brand.slug === 'guangsuyun'
                ? '第一主推 · 合作入口'
                : '商业展示 · 合作入口'
              : brand.isHistorical
                ? '历史档案 · 未开放跳转'
                : '站内资料核对 · 暂未开放跳转'
          }}
        </span>
        <h3>{{ brand.name }} 注册与核对入口</h3>
      </div>
      <div v-if="brand.discountCodes.length" class="ctz-aff-coupon">
        资料记载优惠码：<code>{{ brand.discountCodes.join(' / ') }}</code>
      </div>
    </div>

    <p class="ctz-aff-note">
      <template v-if="affiliate.outboundEnabled && affiliate.primaryUrl">
        {{ affiliate.disclosure }} 下单前请核对实时套餐价格、流量重置日与退款说明。
      </template>
      <template v-else>
        {{ affiliate.reason }}。为保证数据透明，本站不猜测或改写原始推广链接，你可先在站内使用套餐匹配器或品牌对比工具核对参数。
      </template>
    </p>

    <div class="ctz-aff-actions">
      <a
        v-if="affiliate.outboundEnabled && affiliate.primaryUrl"
        :href="affiliate.primaryUrl"
        target="_blank"
        rel="nofollow sponsored noopener"
        class="ctz-btn ctz-btn--primary"
      >
        {{ ctaLabel || `前往 ${brand.name} 合作入口 ↗` }}
      </a>
      <a :href="`/plans/match/?brand=${brand.slug}`" class="ctz-btn ctz-btn--secondary">
        按用量匹配 {{ brand.name }} 套餐
      </a>
      <a :href="`/plans/compare/?a=${brand.slug}`" class="ctz-btn ctz-btn--secondary">
        与其他品牌横向对比
      </a>
    </div>
  </div>
</template>

<style scoped>
.ctz-aff-box {
  margin: 24px 0;
  padding: 20px 22px;
  border-radius: 16px;
  border: 1px solid #cfe0ff;
  background: linear-gradient(135deg, #ffffff 0%, #f3f8ff 100%);
}

.ctz-aff-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.ctz-aff-head h3 {
  margin: 8px 0 0;
  font-size: 18px;
  color: var(--ctz-navy);
}

.ctz-aff-coupon {
  font-size: 13.5px;
  color: var(--ctz-body);
}

.ctz-aff-note {
  margin: 10px 0 16px;
  font-size: 13.5px;
  color: var(--ctz-muted);
  line-height: 1.65;
}

.ctz-aff-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
</style>
