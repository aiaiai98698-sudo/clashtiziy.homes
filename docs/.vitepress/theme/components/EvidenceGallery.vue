<script setup lang="ts">
import { computed, ref } from 'vue'
import { MEDIA_EVIDENCE } from '../data-store'

const props = defineProps<{
  brandSlug?: string
  showFilter?: boolean
}>()

const filterType = ref<'all' | 'speedtest' | 'unlock' | 'mixed_speed_unlock'>('all')
const searchKw = ref('')
const activeLightbox = ref<(typeof MEDIA_EVIDENCE.assets)[number] | null>(null)

const items = computed(() => {
  let list = props.brandSlug
    ? MEDIA_EVIDENCE.assets.filter((e) => e.brandSlug === props.brandSlug)
    : MEDIA_EVIDENCE.assets
  if (filterType.value !== 'all') {
    list = list.filter((e) => e.category === filterType.value)
  }
  if (searchKw.value.trim()) {
    const q = searchKw.value.trim().toLowerCase()
    list = list.filter(
      (e) =>
        e.brandName.toLowerCase().includes(q) ||
        e.protocolDisplayed.toLowerCase().includes(q) ||
        e.testEnvironment.toLowerCase().includes(q)
    )
  }
  return list
})

function catLabel(cat: string) {
  if (cat === 'speedtest') return '节点测速实测'
  if (cat === 'unlock') return '流媒体/AI解锁'
  return '测速 + 解锁综合'
}
</script>

<template>
  <div class="ctz-ev-gallery">
    <div v-if="showFilter" class="ctz-ev-controls">
      <input
        v-model="searchKw"
        type="search"
        placeholder="按品牌、协议或运营商搜索证据（如：光速云、VLESS、电信）"
        class="ctz-ev-search"
      />
      <div class="ctz-ev-pills">
        <button type="button" class="ctz-pill" :class="{ active: filterType === 'all' }" @click="filterType = 'all'">
          全部 ({{ MEDIA_EVIDENCE.totalAssets }})
        </button>
        <button type="button" class="ctz-pill" :class="{ active: filterType === 'speedtest' }" @click="filterType = 'speedtest'">
          节点测速
        </button>
        <button type="button" class="ctz-pill" :class="{ active: filterType === 'mixed_speed_unlock' }" @click="filterType = 'mixed_speed_unlock'">
          测速+解锁
        </button>
        <button type="button" class="ctz-pill" :class="{ active: filterType === 'unlock' }" @click="filterType = 'unlock'">
          专项解锁
        </button>
      </div>
    </div>

    <div v-if="items.length === 0" class="ctz-notice">
      当前筛选条件下无对应实测截图证据。缺失实测证据时，本站只展示原始文字资料，不伪造测速图。
    </div>

    <div v-else class="ctz-ev-grid">
      <figure v-for="item in items" :key="item.id" class="ctz-ev-card">
        <div class="ctz-ev-card-top">
          <div>
            <strong>{{ item.brandName }}</strong>
            <span class="ctz-badge ctz-badge--blue">{{ catLabel(item.category) }}</span>
            <span v-if="!item.inManifest" class="ctz-badge ctz-badge--orange">批次外补充图</span>
          </div>
          <span class="ctz-ev-date ctz-num">{{ item.observedAt }}</span>
        </div>

        <button type="button" class="ctz-ev-img-btn" :aria-label="`放大查看 ${item.brandName} 实测原图`" @click="activeLightbox = item">
          <img
            :src="item.publicPath"
            :width="item.width"
            :height="item.height"
            :alt="item.summary"
            loading="lazy"
            class="ctz-ev-img"
          />
        </button>

        <figcaption class="ctz-ev-body">
          <div class="ctz-ev-meta">
            <span>协议：<strong>{{ item.protocolDisplayed }}</strong></span>
            <span>环境：{{ item.testEnvironment }}</span>
          </div>
          <p class="ctz-ev-sum">{{ item.summary }}</p>
          <ul class="ctz-ev-limits">
            <li v-for="lim in item.limitations" :key="lim">{{ lim }}</li>
          </ul>
          <div class="ctz-ev-foot">
            <span>来源文件：<code>{{ item.sourceFileName }}</code></span>
            <a :href="`/brands/${item.brandSlug}/`">品牌档案 →</a>
          </div>
        </figcaption>
      </figure>
    </div>

    <div v-if="activeLightbox" class="ctz-lightbox" role="dialog" aria-modal="true" @click.self="activeLightbox = null">
      <div class="ctz-lightbox-inner">
        <div class="ctz-lightbox-head">
          <strong>{{ activeLightbox.brandName }} · {{ activeLightbox.observedAt }} · {{ activeLightbox.testEnvironment }}</strong>
          <button type="button" class="ctz-btn ctz-btn--secondary ctz-btn--sm" @click="activeLightbox = null">关闭</button>
        </div>
        <div class="ctz-lightbox-body">
          <img
            :src="activeLightbox.publicPath"
            :width="activeLightbox.width"
            :height="activeLightbox.height"
            :alt="activeLightbox.summary"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ctz-ev-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  margin: 18px 0 22px;
}

.ctz-ev-search {
  flex: 1;
  min-width: 240px;
  min-height: 42px;
  padding: 8px 14px;
  border: 1px solid var(--ctz-border-strong);
  border-radius: 10px;
  font-size: 14.5px;
}

.ctz-ev-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.ctz-pill {
  border: 1px solid var(--ctz-border);
  background: #ffffff;
  color: var(--ctz-muted);
  border-radius: 999px;
  padding: 6px 13px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.ctz-pill.active {
  background: var(--ctz-blue);
  border-color: var(--ctz-blue);
  color: #ffffff;
}

.ctz-ev-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(310px, 1fr));
  gap: 18px;
  margin: 18px 0;
}

.ctz-ev-card {
  margin: 0;
  background: #ffffff;
  border: 1px solid var(--ctz-border);
  border-radius: 16px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.ctz-ev-card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding: 13px 16px;
  background: var(--ctz-surface);
  border-bottom: 1px solid var(--ctz-border);
}

.ctz-ev-card-top > div {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.ctz-ev-date {
  font-size: 12.5px;
  color: var(--ctz-muted);
  white-space: nowrap;
}

.ctz-ev-img-btn {
  border: none;
  padding: 0;
  background: #f8fafd;
  cursor: zoom-in;
  display: block;
}

.ctz-ev-img {
  width: 100%;
  max-height: 360px;
  object-fit: cover;
  object-position: top;
  display: block;
}

.ctz-ev-body {
  padding: 14px 16px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
}

.ctz-ev-meta {
  display: flex;
  flex-direction: column;
  gap: 3px;
  font-size: 12.5px;
  color: var(--ctz-muted);
}

.ctz-ev-sum {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--ctz-body);
}

.ctz-ev-limits {
  margin: 0;
  padding-left: 18px;
  font-size: 12px;
  color: var(--ctz-muted);
  line-height: 1.55;
}

.ctz-ev-foot {
  margin-top: auto;
  padding-top: 10px;
  border-top: 1px solid var(--ctz-border);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--ctz-muted);
}

.ctz-lightbox {
  position: fixed;
  inset: 0;
  z-index: 150;
  background: rgba(16, 29, 54, 0.75);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.ctz-lightbox-inner {
  width: 100%;
  max-width: 1080px;
  max-height: 92vh;
  background: #ffffff;
  border-radius: 16px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.ctz-lightbox-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 12px 18px;
  border-bottom: 1px solid var(--ctz-border);
  font-size: 14px;
  color: var(--ctz-navy);
}

.ctz-lightbox-body {
  overflow: auto;
  padding: 16px;
  text-align: center;
  background: #f6f8fc;
}

.ctz-lightbox-body img {
  max-width: 100%;
  height: auto;
  border-radius: 8px;
}
</style>
