<script setup lang="ts">
import { ref, watch, nextTick, computed } from 'vue'
import { BRANDS, CLIENTS } from '../data-store'
import { AI_TOOLS, FREE_RESOURCES, SHORT_DRAMA } from '../data-ai'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ (e: 'close'): void }>()

interface SearchHit {
  url: string
  title: string
  excerpt: string
  section: string
}

const query = ref('')
const activeSection = ref('全部')
const results = ref<SearchHit[]>([])
const loading = ref(false)
const usingPagefind = ref(false)
const activeIndex = ref(0)
const inputEl = ref<HTMLInputElement | null>(null)

const sections = ['全部', '品牌', '套餐与工具', '客户端', '使用指南', '数据研究', 'AI与资源']
const quickQueries = ['光速云', '99元', '147元', 'Clash', '流量计算', '年付', '订阅失败', 'Shadowrocket', 'AI短剧', '免费资源']

let pagefindApi: any = null

function classifyUrl(url: string): string {
  if (url.startsWith('/brands/')) return '品牌'
  if (url.startsWith('/plans/')) return '套餐与工具'
  if (url.startsWith('/clients/')) return '客户端'
  if (url.startsWith('/guide/')) return '使用指南'
  if (url.startsWith('/lab/')) return '数据研究'
  if (url.startsWith('/ai/') || url.startsWith('/resources/')) return 'AI与资源'
  return '其他'
}

// Local structured fallback index (used during vitepress dev before pagefind static bundle exists)
const fallbackIndex = computed<SearchHit[]>(() => {
  const list: SearchHit[] = [
    { url: '/plans/match/', title: '智能套餐匹配器｜按月均与峰值流量筛选', excerpt: '输入普通月流量、最高月流量、使用月数与首付上限，计算 560GB 累计需求并排除历史与折合月价档位。', section: '套餐与工具' },
    { url: '/plans/usage/', title: '机场流量计算器｜多设备与视频/AI 估算', excerpt: '估算每月流量消耗并一键带入套餐匹配器，支持倍率与预留余量换算。', section: '套餐与工具' },
    { url: '/plans/compare/', title: '机场品牌横向比较｜2–4 家并排对照', excerpt: '对比实付金额、月度额度、一次性总量、客户端兼容与实测证据。', section: '套餐与工具' },
    { url: '/plans/', title: '套餐价格数据库与客观排行榜（231 条原始记录）', excerpt: '按月付、年付、一次性总量、每 GB 名义成本客观排序。', section: '套餐与工具' },
    { url: '/plans/cycles/', title: '月付、年付与一次性总量包临界点研究', excerpt: '计算年付与月付成本临界点、一次性流量包寿命与预付风险。', section: '套餐与工具' },
    { url: '/lab/annual/', title: '100元以内年付机场研究｜60GB 与 61GB 分水岭', excerpt: '基于 231 条原始记录实算百元年付在 60GB、61GB、70GB 时的候选变化。', section: '数据研究' },
    { url: '/lab/evidence/', title: '实测证据库｜24 张节点测速与流媒体/AI 解锁原图', excerpt: '汇总 2026-08-19 光速云 5 张测速解锁图及 2026-08-11 多品牌测速快照。', section: '数据研究' },
    { url: '/guide/diagnose/', title: '故障诊断助手｜订阅失败、节点超时与 TUN 异常排查', excerpt: '11 类交互式排查决策树，不收集任何订阅地址或密码。', section: '使用指南' },
    { url: '/ai/', title: 'AI 工具知识库（45 份实体档案）', excerpt: 'ChatGPT、Claude、Gemini、Cursor、Perplexity 与本地模型条件研究。', section: 'AI与资源' },
    { url: '/ai/short-drama/', title: 'AI 短剧与 AI 漫剧制作专题（40 款工具与成本计算器）', excerpt: '6 类短剧工具、九步创作工作流、版权核查与镜头成本计算器。', section: 'AI与资源' },
    { url: '/resources/', title: '免费资源与开源工具库（48 份合法资源）', excerpt: '涵盖网络检测、SEO 工具、静态建站、开源软件与免费 AI 入口。', section: 'AI与资源' },
  ]
  for (const b of BRANDS) {
    list.push({
      url: b.canonicalUrl,
      title: `${b.name} 品牌档案与套餐研究｜${b.researchAngle}`,
      excerpt: `${b.answerFirstSummary} ${b.discountCodes.join(' ')}`,
      section: '品牌',
    })
  }
  for (const c of CLIENTS) {
    list.push({
      url: c.canonicalUrl,
      title: `${c.name} 客户端指南｜${c.platforms.join(' / ')}`,
      excerpt: `${c.researchAngle}：${c.summary}`,
      section: '客户端',
    })
  }
  for (const t of AI_TOOLS) {
    list.push({
      url: '/ai/',
      title: `${t.name}（${t.category}）｜AI 工具档案`,
      excerpt: `${t.provider} · ${t.summary}`,
      section: 'AI与资源',
    })
  }
  for (const r of FREE_RESOURCES) {
    list.push({
      url: '/resources/',
      title: `${r.name}（${r.category}）｜免费资源档案`,
      excerpt: `${r.freeType} · ${r.summary}`,
      section: 'AI与资源',
    })
  }
  for (const s of SHORT_DRAMA.tools) {
    list.push({
      url: '/ai/short-drama/',
      title: `${s.name}（${s.category}）｜AI 短剧制作工具`,
      excerpt: s.positioning,
      section: 'AI与资源',
    })
  }
  return list
})

async function ensurePagefind() {
  if (pagefindApi !== null) return pagefindApi
  try {
    const pfPath = '/pagefind/pagefind.js'
    const mod = await import(/* @vite-ignore */ pfPath)
    if (mod && typeof mod.search === 'function') {
      await mod.init?.()
      pagefindApi = mod
      usingPagefind.value = true
      return mod
    }
  } catch {
    usingPagefind.value = false
  }
  pagefindApi = false
  return false
}

async function runSearch() {
  const q = query.value.trim()
  activeIndex.value = 0
  if (!q) {
    results.value = []
    return
  }
  loading.value = true
  try {
    const pf = await ensurePagefind()
    if (pf) {
      const search = await pf.search(q)
      const sliced = search.results.slice(0, 24)
      const items = await Promise.all(sliced.map((r: any) => r.data()))
      const mapped: SearchHit[] = items.map((d: any) => {
        const cleanUrl = (d.url || '/').replace(/index\.html$/, '')
        return {
          url: cleanUrl,
          title: d.meta?.title || cleanUrl,
          excerpt: d.excerpt || '',
          section: classifyUrl(cleanUrl),
        }
      })
      results.value = mapped
    } else {
      const lower = q.toLowerCase()
      results.value = fallbackIndex.value
        .filter(
          (item) =>
            item.title.toLowerCase().includes(lower) ||
            item.excerpt.toLowerCase().includes(lower) ||
            item.url.toLowerCase().includes(lower)
        )
        .slice(0, 20)
    }
  } finally {
    loading.value = false
  }
}

const filteredResults = computed(() => {
  if (activeSection.value === '全部') return results.value
  return results.value.filter((r) => r.section === activeSection.value)
})

watch(
  () => props.open,
  async (val) => {
    if (val) {
      await nextTick()
      inputEl.value?.focus()
    }
  }
)

watch(query, () => {
  runSearch()
})

function onListKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    emit('close')
  } else if (e.key === 'ArrowDown') {
    e.preventDefault()
    if (filteredResults.value.length) {
      activeIndex.value = (activeIndex.value + 1) % filteredResults.value.length
    }
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    if (filteredResults.value.length) {
      activeIndex.value = (activeIndex.value - 1 + filteredResults.value.length) % filteredResults.value.length
    }
  } else if (e.key === 'Enter' && filteredResults.value[activeIndex.value]) {
    window.location.href = filteredResults.value[activeIndex.value].url
    emit('close')
  }
}
</script>

<template>
  <div v-if="open" class="ctz-search-backdrop" role="dialog" aria-modal="true" aria-label="全站中文搜索" @click.self="emit('close')">
    <div class="ctz-search-dialog" @keydown="onListKeydown">
      <div class="ctz-search-head">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="11" cy="11" r="7" stroke="#1556ED" stroke-width="2" />
          <path d="M20 20L16.2 16.2" stroke="#1556ED" stroke-width="2" stroke-linecap="round" />
        </svg>
        <input
          ref="inputEl"
          v-model="query"
          type="search"
          placeholder="输入品牌、价格、客户端、故障词，如：光速云、99元、Shadowrocket、AI短剧…"
          class="ctz-search-input"
        />
        <button type="button" class="ctz-search-close" @click="emit('close')">ESC</button>
      </div>

      <div class="ctz-search-filters">
        <button
          v-for="sec in sections"
          :key="sec"
          type="button"
          class="ctz-filter-pill"
          :class="{ active: activeSection === sec }"
          @click="activeSection = sec"
        >
          {{ sec }}
        </button>
      </div>

      <div class="ctz-search-body">
        <div v-if="!query.trim()" class="ctz-search-empty">
          <p class="ctz-quick-label">常用测试与高频检索词：</p>
          <div class="ctz-quick-tags">
            <button
              v-for="kw in quickQueries"
              :key="kw"
              type="button"
              class="ctz-quick-tag"
              @click="query = kw"
            >
              {{ kw }}
            </button>
          </div>
        </div>

        <div v-else-if="loading" class="ctz-search-state">正在检索全站中文索引…</div>

        <div v-else-if="filteredResults.length === 0" class="ctz-search-state">
          未找到与「<strong>{{ query }}</strong>」匹配的内容，可切换栏目筛选或尝试更短关键词（如：光速云、年付、Clash、订阅失败）。
        </div>

        <ul v-else class="ctz-result-list">
          <li
            v-for="(item, idx) in filteredResults"
            :key="item.url + idx"
            :class="{ 'is-selected': idx === activeIndex }"
            @mouseenter="activeIndex = idx"
          >
            <a :href="item.url" class="ctz-result-link" @click="emit('close')">
              <div class="ctz-result-top">
                <span class="ctz-result-title">{{ item.title }}</span>
                <span class="ctz-badge ctz-badge--blue">{{ item.section }}</span>
              </div>
              <p class="ctz-result-excerpt" v-html="item.excerpt"></p>
            </a>
          </li>
        </ul>
      </div>

      <div class="ctz-search-foot">
        <span>{{ usingPagefind ? 'Pagefind 中文全文静态索引' : '本地结构化索引（构建后自动启用 Pagefind）' }}</span>
        <span>↑↓ 选择 · Enter 跳转 · Esc 关闭</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ctz-search-backdrop {
  position: fixed;
  inset: 0;
  z-index: 120;
  background: rgba(16, 29, 54, 0.45);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 68px 16px 24px;
}

.ctz-search-dialog {
  width: 100%;
  max-width: 700px;
  background: #ffffff;
  border: 1px solid var(--ctz-border);
  border-radius: 18px;
  box-shadow: 0 24px 60px rgba(16, 29, 54, 0.22);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  max-height: 78vh;
}

.ctz-search-head {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 18px;
  border-bottom: 1px solid var(--ctz-border);
}

.ctz-search-input {
  flex: 1;
  border: none;
  outline: none;
  font-size: 16px;
  color: var(--ctz-navy);
  font-family: inherit;
}

.ctz-search-close {
  border: 1px solid var(--ctz-border);
  background: var(--ctz-surface);
  color: var(--ctz-muted);
  border-radius: 6px;
  padding: 4px 8px;
  font-size: 11px;
  font-family: var(--ctz-font-mono);
  cursor: pointer;
}

.ctz-search-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 10px 18px;
  background: var(--ctz-surface);
  border-bottom: 1px solid var(--ctz-border);
}

.ctz-filter-pill {
  border: 1px solid var(--ctz-border);
  background: #ffffff;
  color: var(--ctz-muted);
  border-radius: 999px;
  padding: 4px 11px;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}

.ctz-filter-pill.active {
  background: var(--ctz-blue);
  border-color: var(--ctz-blue);
  color: #ffffff;
}

.ctz-search-body {
  overflow-y: auto;
  padding: 14px 18px;
  flex: 1;
}

.ctz-quick-label {
  margin: 0 0 10px;
  font-size: 13px;
  color: var(--ctz-muted);
}

.ctz-quick-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.ctz-quick-tag {
  border: 1px solid var(--ctz-border-strong);
  background: var(--ctz-sky-soft);
  color: var(--ctz-blue);
  border-radius: 999px;
  padding: 5px 12px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.ctz-search-state {
  padding: 24px 8px;
  text-align: center;
  color: var(--ctz-muted);
  font-size: 14.5px;
}

.ctz-result-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 8px;
}

.ctz-result-list li {
  border: 1px solid var(--ctz-border);
  border-radius: 12px;
  transition: border-color 0.14s, background-color 0.14s;
}

.ctz-result-list li.is-selected {
  border-color: var(--ctz-blue);
  background: var(--ctz-sky-soft);
}

.ctz-result-link {
  display: block;
  padding: 12px 14px;
  color: inherit;
}

.ctz-result-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.ctz-result-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--ctz-navy);
}

.ctz-result-excerpt {
  margin: 6px 0 0;
  font-size: 13px;
  color: var(--ctz-muted);
  line-height: 1.55;
}

.ctz-result-excerpt :deep(mark) {
  background: #dbe9ff;
  color: var(--ctz-blue-dark);
  padding: 0 2px;
  border-radius: 3px;
}

.ctz-search-foot {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 18px;
  border-top: 1px solid var(--ctz-border);
  background: var(--ctz-surface);
  font-size: 12px;
  color: var(--ctz-muted);
}
</style>
