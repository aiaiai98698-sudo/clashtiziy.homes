<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick, defineAsyncComponent } from 'vue'
import { useData, useRoute } from 'vitepress'
import SiteHeader from './components/SiteHeader.vue'
import SiteFooter from './components/SiteFooter.vue'

const HomePortal = defineAsyncComponent(() => import('./components/HomePortal.vue'))
const PagefindSearchModal = defineAsyncComponent(() => import('./components/PagefindSearchModal.vue'))

const { frontmatter, page } = useData()
const route = useRoute()
const searchOpen = ref(false)
const searchMounted = ref(false)

function openSearch() {
  searchMounted.value = true
  searchOpen.value = true
}

const isHome = computed(() => frontmatter.value.layout === 'home')
const isWide = computed(() => frontmatter.value.layout === 'wide')
const isNotFound = computed(() => page.value.isNotFound)

interface TocItem {
  id: string
  text: string
  level: 2 | 3
}

const tocItems = ref<TocItem[]>([])
const activeHeadingId = ref('')
const mobileTocOpen = ref(false)
const showBackTop = ref(false)
const estimatedChars = ref(0)

function collectToc() {
  if (typeof document === 'undefined' || isHome.value || isNotFound.value) {
    tocItems.value = []
    estimatedChars.value = 0
    return
  }
  const article = document.querySelector('article.ctz-prose')
  if (!article) {
    tocItems.value = []
    estimatedChars.value = 0
    return
  }
  const textLen = (article.textContent || '').replace(/\s+/g, '').length
  estimatedChars.value = textLen

  const nodes = Array.from(article.querySelectorAll('h2[id]'))
  tocItems.value = nodes
    .map((el) => ({
      id: el.id,
      text: (el.textContent || '').replace(/\u200b/g, '').replace(/^#\s*/, '').trim(),
      level: 2 as const,
    }))
    .filter((item) => item.id && item.text)

  if (tocItems.value.length > 0) {
    activeHeadingId.value = tocItems.value[0].id
  }

  // Enhance <pre> blocks with one-click copy buttons
  for (const pre of Array.from(article.querySelectorAll('pre'))) {
    if (pre.dataset.copyEnhanced) continue
    pre.dataset.copyEnhanced = '1'
    pre.style.position = 'relative'
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'ctz-code-copy-btn'
    btn.textContent = '复制'
    btn.setAttribute('aria-label', '复制代码片段')
    btn.addEventListener('click', async () => {
      const codeEl = pre.querySelector('code')
      const text = (codeEl ? codeEl.textContent : pre.textContent) || ''
      try {
        await navigator.clipboard.writeText(text.trim())
        btn.textContent = '已复制 ✓'
        btn.classList.add('is-copied')
        setTimeout(() => {
          btn.textContent = '复制'
          btn.classList.remove('is-copied')
        }, 1800)
      } catch {
        btn.textContent = '请手动复制'
      }
    })
    pre.appendChild(btn)
  }

  // Enhance wide prose tables with subtle mobile horizontal scroll hint
  for (const tbl of Array.from(article.querySelectorAll('table'))) {
    if (tbl.dataset.scrollHintAdded || tbl.closest('.ctz-data-table-scroll')) continue
    tbl.dataset.scrollHintAdded = '1'
    const hint = document.createElement('div')
    hint.className = 'ctz-table-scroll-hint'
    hint.setAttribute('data-pagefind-ignore', '')
    hint.textContent = '← 移动端可左右滑动查看完整表格 →'
    tbl.parentElement?.insertBefore(hint, tbl)
  }
}

const nextStepCard = computed(() => {
  const p = route.path
  if (p === '/' || p.startsWith('/about/') || p.startsWith('/privacy/') || p.startsWith('/contact/') || p.startsWith('/map/') || p.startsWith('/disclosure/') || p.startsWith('/editorial-policy/')) {
    return null
  }
  if (p.startsWith('/lab/annual/') || p.startsWith('/plans/budget/')) {
    return {
      badge: '实算带入',
      title: '用你的真实峰值验证百元年付是否够用',
      desc: '已预设 45GB 普通月 / 65GB 峰值月 / 12 个月 / 首付 ≤100 元，点击直接查看客观匹配结果。',
      primary: { label: '带入百元场景匹配 →', href: '/plans/match/?normal=45&peak=65&months=12&budget=100' },
      secondary: { label: '估算每月流量', href: '/plans/usage/' },
    }
  }
  if (p.startsWith('/plans/lifetime/')) {
    return {
      badge: '实算带入',
      title: '测算一次性总量包在你的低频用量下能用几个月',
      desc: '已预设 20GB/月 · 12 个月场景，支持对比一次性总量包与按月重置年付的真实总支出。',
      primary: { label: '进入一次性寿命与临界点工具 →', href: '/plans/cycles/' },
      secondary: { label: '带入 20GB 匹配器', href: '/plans/match/?normal=20&peak=20&months=12&budget=200' },
    }
  }
  if (p.startsWith('/clients/')) {
    return {
      badge: '下一步核查',
      title: '选好客户端后，记得核对目标机场是否开放通用订阅',
      desc: '用客户端兼容性查询器按系统与内核交叉核对 34 家机场的第三方订阅条件。',
      primary: { label: '打开客户端兼容性查询器 →', href: '/clients/platform/' },
      secondary: { label: '遇到导入失败？故障诊断', href: '/guide/diagnose/' },
    }
  }
  return {
    badge: '决策工具直达',
    title: '算清自己的普通月与最忙月流量，再对比 34 家真实报价',
    desc: '全站工具纯本地运算、零隐私收集，客观按真实首付与总成本排序，不受推广权重干预。',
    primary: { label: '打开智能套餐匹配器 →', href: '/plans/match/' },
    secondary: { label: '并排横向对比品牌', href: '/plans/compare/' },
  }
})

function onScroll() {
  if (typeof window === 'undefined') return
  showBackTop.value = window.scrollY > 480
  if (tocItems.value.length === 0) return
  let current = tocItems.value[0].id
  for (const item of tocItems.value) {
    const el = document.getElementById(item.id)
    if (el && el.getBoundingClientRect().top <= 120) {
      current = item.id
    }
  }
  activeHeadingId.value = current
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(async () => {
  await nextTick()
  collectToc()
  window.addEventListener('scroll', onScroll, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
})

watch(
  () => route.path,
  async () => {
    mobileTocOpen.value = false
    await nextTick()
    setTimeout(collectToc, 50)
  }
)

const readingMinutes = computed(() => Math.max(1, Math.round(estimatedChars.value / 500)))
const hasRichToc = computed(() => tocItems.value.length >= 3)

const breadcrumbs = computed(() => {
  const path = route.path.replace(/\/$/, '')
  if (!path || path === '/') return []
  const segs = path.split('/').filter(Boolean)
  const labelMap: Record<string, string> = {
    plans: '选套餐与工具',
    match: '智能套餐匹配器',
    compare: '品牌横向比较',
    usage: '流量计算器',
    cycles: '付款周期研究',
    monthly: '月付套餐',
    yearly: '年付套餐',
    lifetime: '一次性流量包',
    budget: '百元以下预算',
    'high-traffic': '大流量套餐',
    brands: '机场品牌库',
    clients: '客户端知识库',
    platform: '兼容性查询',
    windows: 'Windows',
    macos: 'macOS',
    android: 'Android',
    ios: 'iOS / iPadOS',
    linux: 'Linux',
    router: '路由器 / OpenWrt',
    guide: '使用指南',
    start: '新手入门',
    subscription: '订阅知识',
    diagnose: '故障诊断助手',
    network: '网络技术百科',
    risk: '风险与避坑',
    media: 'AI与流媒体条件',
    lab: '数据研究实验室',
    annual: '百元年付研究',
    history: '历史性能资料',
    method: '研究与核验方法',
    prices: '历史价格与冲突',
    evidence: '实测证据库',
    ai: 'AI工具知识库',
    'short-drama': 'AI短剧与漫剧制作',
    resources: '免费资源库',
    about: '关于本站',
    'editorial-policy': '编辑规范',
    disclosure: '推广披露',
    privacy: '隐私与免责声明',
    contact: '联系站长',
    map: 'HTML网站地图',
  }
  const crumbs: Array<{ label: string; href: string }> = [{ label: '首页', href: '/' }]
  let acc = ''
  segs.forEach((seg, idx) => {
    acc += `/${seg}`
    const isLast = idx === segs.length - 1
    crumbs.push({
      label: isLast && frontmatter.value.shortTitle ? frontmatter.value.shortTitle : (labelMap[seg] ?? seg),
      href: `${acc}/`,
    })
  })
  return crumbs
})

function formatDate(d: unknown): string {
  if (!d) return ''
  return String(d).slice(0, 10)
}
</script>

<template>
  <div class="ctz-app">
    <SiteHeader @open-search="openSearch" />

    <main v-if="isNotFound" class="ctz-container ctz-not-found" data-pagefind-ignore>
      <div class="ctz-nf-card">
        <span class="ctz-badge ctz-badge--blue">HTTP 404</span>
        <h1>页面未找到</h1>
        <p>你访问的链接可能已调整或不存在。可以直接前往品牌库、套餐匹配器或使用站内搜索定位内容。</p>
        <div class="ctz-nf-actions">
          <a href="/" class="ctz-btn ctz-btn--primary">返回首页</a>
          <a href="/plans/match/" class="ctz-btn ctz-btn--secondary">按用量选套餐</a>
          <a href="/brands/" class="ctz-btn ctz-btn--secondary">浏览 34 家品牌库</a>
        </div>
      </div>
    </main>

    <main v-else-if="isHome" data-pagefind-body>
      <HomePortal />
    </main>

    <main v-else class="ctz-main" data-pagefind-body>
      <div
        class="ctz-container"
        :class="[
          isWide ? 'ctz-wide-shell' : 'ctz-article-shell',
          hasRichToc && !isWide ? 'ctz-has-aside' : '',
        ]"
      >
        <div class="ctz-content-col">
          <nav v-if="breadcrumbs.length" class="ctz-breadcrumb" aria-label="面包屑导航" data-pagefind-ignore>
            <template v-for="(c, i) in breadcrumbs" :key="c.href">
              <a v-if="i < breadcrumbs.length - 1" :href="c.href">{{ c.label }}</a>
              <span v-else aria-current="page">{{ c.label }}</span>
              <span v-if="i < breadcrumbs.length - 1" class="ctz-bc-sep" aria-hidden="true">/</span>
            </template>
          </nav>

          <div v-if="frontmatter.category || frontmatter.updatedAt" class="ctz-meta-strip" data-pagefind-ignore>
            <span v-if="frontmatter.category" class="ctz-badge ctz-badge--blue">{{ frontmatter.category }}</span>
            <span v-if="frontmatter.dataStatusLabel" class="ctz-badge ctz-badge--gray">{{ frontmatter.dataStatusLabel }}</span>
            <span v-if="frontmatter.updatedAt" class="ctz-meta-date">整理更新：{{ formatDate(frontmatter.updatedAt) }}</span>
            <span v-if="estimatedChars >= 2500" class="ctz-meta-date ctz-num">
              · 约 {{ Math.round(estimatedChars / 100) / 10 }} 千字 · 预计阅读 {{ readingMinutes }} 分钟
            </span>
          </div>

          <!-- Inline quick TOC bar for wide pages & mobile -->
          <div
            v-if="hasRichToc"
            class="ctz-inline-toc"
            :class="{ 'is-desktop-visible': isWide }"
            data-pagefind-ignore
          >
            <button
              type="button"
              class="ctz-inline-toc-toggle"
              :aria-expanded="mobileTocOpen"
              @click="mobileTocOpen = !mobileTocOpen"
            >
              <span>本页章节快速目录（共 {{ tocItems.length }} 节）</span>
              <span>{{ mobileTocOpen ? '收起 ▲' : '展开 ▼' }}</span>
            </button>
            <ol v-if="mobileTocOpen" class="ctz-inline-toc-list">
              <li v-for="item in tocItems" :key="item.id">
                <a :href="`#${item.id}`" @click="mobileTocOpen = false">{{ item.text }}</a>
              </li>
            </ol>
          </div>

          <article class="ctz-prose">
            <Content />
          </article>

          <section v-if="nextStepCard" class="ctz-next-card" data-pagefind-ignore>
            <span class="ctz-badge ctz-badge--blue">{{ nextStepCard.badge }}</span>
            <h3>{{ nextStepCard.title }}</h3>
            <p>{{ nextStepCard.desc }}</p>
            <div class="ctz-next-actions">
              <a :href="nextStepCard.primary.href" class="ctz-btn ctz-btn--primary ctz-btn--sm">
                {{ nextStepCard.primary.label }}
              </a>
              <a :href="nextStepCard.secondary.href" class="ctz-btn ctz-btn--secondary ctz-btn--sm">
                {{ nextStepCard.secondary.label }}
              </a>
            </div>
          </section>
        </div>

        <!-- Sticky right-hand TOC sidebar for standard deep editorial articles -->
        <aside v-if="hasRichToc && !isWide" class="ctz-toc-aside" aria-label="本页目录" data-pagefind-ignore>
          <div class="ctz-toc-card">
            <div class="ctz-toc-title">本页深度目录</div>
            <nav class="ctz-toc-nav">
              <a
                v-for="item in tocItems"
                :key="item.id"
                :href="`#${item.id}`"
                class="ctz-toc-link"
                :class="{ active: activeHeadingId === item.id }"
              >
                {{ item.text }}
              </a>
            </nav>
            <div class="ctz-toc-shortcuts">
              <a href="/plans/match/">→ 按用量选套餐</a>
              <a href="/plans/usage/">→ 流量计算器</a>
            </div>
          </div>
        </aside>
      </div>
    </main>

    <button
      v-if="showBackTop"
      type="button"
      class="ctz-back-top"
      aria-label="返回顶部"
      data-pagefind-ignore
      @click="scrollToTop"
    >
      ↑ 顶部
    </button>

    <SiteFooter />
    <PagefindSearchModal v-if="searchMounted" :open="searchOpen" @close="searchOpen = false" />
  </div>
</template>

<style scoped>
.ctz-app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.ctz-main {
  flex: 1;
  padding: 28px 0 40px;
}

.ctz-article-shell {
  max-width: 920px;
}

.ctz-article-shell.ctz-has-aside {
  max-width: var(--ctz-max-width);
  display: grid;
  grid-template-columns: minmax(0, 1fr) 264px;
  gap: 36px;
  align-items: start;
}

.ctz-content-col {
  min-width: 0;
}

.ctz-wide-shell {
  max-width: var(--ctz-max-width);
}

.ctz-breadcrumb {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--ctz-muted);
  margin-bottom: 14px;
}

.ctz-breadcrumb a {
  color: var(--ctz-muted);
}

.ctz-breadcrumb a:hover {
  color: var(--ctz-blue);
}

.ctz-bc-sep {
  color: var(--ctz-border-strong);
}

.ctz-meta-strip {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-bottom: 18px;
}

.ctz-meta-date {
  font-size: 13px;
  color: var(--ctz-muted);
}

/* Inline collapsible TOC */
.ctz-inline-toc {
  display: none;
  margin: 0 0 20px;
  border: 1px solid var(--ctz-border);
  border-radius: 12px;
  background: var(--ctz-surface);
  overflow: hidden;
}

.ctz-inline-toc.is-desktop-visible {
  display: block;
}

.ctz-inline-toc-toggle {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 11px 16px;
  border: none;
  background: transparent;
  font-size: 13.5px;
  font-weight: 700;
  color: var(--ctz-navy);
  cursor: pointer;
}

.ctz-inline-toc-list {
  margin: 0;
  padding: 10px 18px 14px 36px;
  border-top: 1px solid var(--ctz-border);
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 8px 28px;
  font-size: 13.5px;
  background: #ffffff;
}

.ctz-inline-toc-list li {
  min-width: 0;
  overflow-wrap: break-word;
  line-height: 1.5;
}

.ctz-inline-toc-list a {
  color: var(--ctz-body);
}

.ctz-inline-toc-list a:hover {
  color: var(--ctz-blue);
}

/* Sticky desktop right-hand TOC */
.ctz-toc-aside {
  position: sticky;
  top: calc(var(--ctz-header-h) + 20px);
}

.ctz-toc-card {
  border: 1px solid var(--ctz-border);
  border-radius: 14px;
  background: #ffffff;
  padding: 16px;
  box-shadow: var(--ctz-shadow-sm);
  max-height: calc(100vh - 120px);
  overflow-y: auto;
}

.ctz-toc-title {
  font-size: 12.5px;
  font-weight: 750;
  letter-spacing: 0.04em;
  color: var(--ctz-muted);
  margin-bottom: 10px;
}

.ctz-toc-nav {
  display: grid;
  gap: 4px;
  border-left: 2px solid var(--ctz-border);
  padding-left: 10px;
}

.ctz-toc-link {
  display: block;
  font-size: 13px;
  line-height: 1.45;
  color: var(--ctz-muted);
  padding: 4px 6px;
  border-radius: 6px;
  transition: color 0.14s, background-color 0.14s;
}

.ctz-toc-link:hover {
  color: var(--ctz-blue);
  background: var(--ctz-sky-soft);
}

.ctz-toc-link.active {
  color: var(--ctz-blue);
  font-weight: 700;
  background: var(--ctz-sky-soft);
}

.ctz-toc-shortcuts {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--ctz-border);
  display: grid;
  gap: 6px;
  font-size: 12.5px;
  font-weight: 650;
}

.ctz-back-top {
  position: fixed;
  right: 22px;
  bottom: 24px;
  z-index: 50;
  padding: 9px 14px;
  border-radius: 999px;
  border: 1px solid var(--ctz-border-strong);
  background: rgba(255, 255, 255, 0.96);
  color: var(--ctz-navy);
  font-size: 13px;
  font-weight: 700;
  box-shadow: var(--ctz-shadow-md);
  cursor: pointer;
}

.ctz-back-top:hover {
  border-color: var(--ctz-blue);
  color: var(--ctz-blue);
}

.ctz-next-card {
  margin-top: 40px;
  padding: 22px 24px;
  border-radius: 16px;
  border: 1px solid #cfe0ff;
  background: linear-gradient(135deg, #ffffff 0%, #f2f7ff 100%);
}

.ctz-next-card h3 {
  margin: 10px 0 6px;
  font-size: 18px;
  color: var(--ctz-navy);
}

.ctz-next-card p {
  margin: 0 0 14px;
  font-size: 14px;
  color: var(--ctz-muted);
}

.ctz-next-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

:deep(.ctz-code-copy-btn) {
  position: absolute;
  top: 10px;
  right: 10px;
  padding: 4px 10px;
  border-radius: 7px;
  border: 1px solid rgba(255, 255, 255, 0.22);
  background: rgba(255, 255, 255, 0.1);
  color: #e6effd;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s, border-color 0.15s;
}

:deep(.ctz-code-copy-btn:hover) {
  background: rgba(36, 107, 255, 0.45);
  border-color: rgba(147, 197, 253, 0.6);
}

:deep(.ctz-code-copy-btn.is-copied) {
  background: #009d88;
  border-color: #009d88;
  color: #ffffff;
}

:deep(.ctz-table-scroll-hint) {
  display: none;
  font-size: 12px;
  color: var(--ctz-muted);
  text-align: right;
  margin: 14px 0 -14px;
}

@media (max-width: 768px) {
  :deep(.ctz-table-scroll-hint) {
    display: block;
  }
}

.ctz-not-found {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 80px 16px;
}

.ctz-nf-card {
  max-width: 560px;
  text-align: center;
  padding: 40px 28px;
  border: 1px solid var(--ctz-border);
  border-radius: 20px;
  background: var(--ctz-surface);
}

.ctz-nf-card h1 {
  margin: 14px 0 10px;
  color: var(--ctz-navy);
}

.ctz-nf-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  margin-top: 22px;
}

@media (max-width: 1080px) {
  .ctz-article-shell.ctz-has-aside {
    grid-template-columns: 1fr;
  }
  .ctz-toc-aside {
    display: none;
  }
  .ctz-inline-toc {
    display: block;
  }
}
</style>
