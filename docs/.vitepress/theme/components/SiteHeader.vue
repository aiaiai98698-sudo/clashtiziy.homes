<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vitepress'

const emit = defineEmits<{ (e: 'open-search'): void }>()
const route = useRoute()

interface NavChild {
  label: string
  href: string
  desc: string
}

interface NavGroup {
  label: string
  href: string
  children?: NavChild[]
}

const navGroups: NavGroup[] = [
  { label: '首页', href: '/' },
  {
    label: '选套餐',
    href: '/plans/',
    children: [
      { label: '智能套餐匹配器', href: '/plans/match/', desc: '按月均/峰值流量与首付预算精准筛选' },
      { label: '流量计算器', href: '/plans/usage/', desc: '多设备与视频/AI用量换算并一键带入' },
      { label: '品牌横向比较', href: '/plans/compare/', desc: '2–4 家机场套餐、协议与限制并排对比' },
      { label: '套餐价格数据库', href: '/plans/', desc: '231 条原始价格记录客观排行' },
      { label: '付款周期与临界点', href: '/plans/cycles/', desc: '月付、年付、一次性流量包临界点研究' },
      { label: '百元以下年付研究', href: '/plans/budget/', desc: '60GB/61GB/70GB 选购分水岭拆解' },
    ],
  },
  {
    label: '品牌档案',
    href: '/brands/',
    children: [
      { label: '光速云旗舰评测', href: '/brands/guangsuyun/', desc: '99元年付、25元月付与147总量包万字研究' },
      { label: '全部 34 家品牌库', href: '/brands/', desc: '15 家商业展示 + 19 家收录（含 4 家历史档案）' },
      { label: '一次性不限时专题', href: '/plans/lifetime/', desc: '按总量计费与备用场景消费模型' },
      { label: '大流量与多设备专题', href: '/plans/high-traffic/', desc: '150GB–1000GB 重度办公与流媒体研究' },
    ],
  },
  {
    label: '客户端',
    href: '/clients/',
    children: [
      { label: '客户端兼容性查询', href: '/clients/platform/', desc: '按系统、内核、协议与订阅格式检索' },
      { label: '28 款客户端知识库', href: '/clients/', desc: 'Clash Verge Rev / Mihomo / Shadowrocket 等' },
      { label: 'Windows / macOS', href: '/clients/windows/', desc: '桌面端代理软件与 TUN/系统代理指南' },
      { label: 'Android / iOS', href: '/clients/ios/', desc: '移动端小火箭、Stash、FlClash 与 v2rayNG' },
      { label: 'Linux / 软路由', href: '/clients/router/', desc: 'OpenClash、PassWall2、Nikki 与 HomeProxy' },
    ],
  },
  {
    label: '使用指南',
    href: '/guide/',
    children: [
      { label: '新手入门必读', href: '/guide/start/', desc: '第一次选 Clash 订阅与避免踩坑' },
      { label: '故障诊断助手', href: '/guide/diagnose/', desc: '11 类订阅失败、超时与 TUN 异常交互排查' },
      { label: '订阅与配置知识', href: '/guide/subscription/', desc: 'Clash YAML、sing-box JSON 与格式兼容' },
      { label: '网络技术百科', href: '/guide/network/', desc: 'IEPL、IPLC、BGP、VLESS 与流量倍率' },
      { label: '风险与消费保障', href: '/guide/risk/', desc: '预付风险、退款条款与跑路预警核查' },
      { label: 'AI 与流媒体条件', href: '/guide/media/', desc: 'ChatGPT、Claude、Netflix 使用边界' },
    ],
  },
  {
    label: '数据研究',
    href: '/lab/',
    children: [
      { label: '百元年付分水岭报告', href: '/lab/annual/', desc: '231 条原始记录实算 60GB vs 61GB 拐点' },
      { label: '实测证据库（24 张原图）', href: '/lab/evidence/', desc: '2026-08-11 与 08-19 测速及解锁快照' },
      { label: '历史性能文字记录', href: '/lab/history/', desc: '2026-10-19 非晚高峰历史数据与局限' },
      { label: '历史价格与资料冲突', href: '/lab/prices/', desc: '单点快照追踪与光速云 3 档额外记录说明' },
      { label: '研究与核验方法', href: '/lab/method/', desc: '事实状态分类、证据等级与计算口径' },
    ],
  },
  {
    label: 'AI与资源',
    href: '/ai/',
    children: [
      { label: 'AI 工具知识库（45 份）', href: '/ai/', desc: '对话、编程、搜索、图像视频与本地模型' },
      { label: 'AI 短剧与漫剧制作专题', href: '/ai/short-drama/', desc: '40 款工具、九步工作流与成本计算器' },
      { label: '免费资源与开源工具（48 份）', href: '/resources/', desc: '合法测速、SEO、建站、设计与开源清单' },
    ],
  },
]

const openDropdown = ref<string | null>(null)
const pinnedDropdown = ref<string | null>(null)
const suppressedDropdown = ref<string | null>(null)
const mobileOpen = ref(false)
const mobileExpanded = ref<string | null>(null)
let closeTimer: ReturnType<typeof setTimeout> | null = null
let lastHoverAt = 0

function isActive(href: string) {
  if (href === '/') return route.path === '/'
  return route.path.startsWith(href)
}

function handleEnter(label: string, hasChildren?: boolean) {
  if (closeTimer) {
    clearTimeout(closeTimer)
    closeTimer = null
  }
  if (suppressedDropdown.value === label) {
    suppressedDropdown.value = null
  }
  if (hasChildren && openDropdown.value !== label) {
    lastHoverAt = Date.now()
  }
  openDropdown.value = hasChildren ? label : null
}

function handleLeave(label: string) {
  if (pinnedDropdown.value === label) return
  if (closeTimer) clearTimeout(closeTimer)
  closeTimer = setTimeout(() => {
    if (openDropdown.value === label && pinnedDropdown.value !== label) {
      openDropdown.value = null
    }
    if (suppressedDropdown.value === label) {
      suppressedDropdown.value = null
    }
  }, 160)
}

function toggleDropdown(label: string) {
  if (closeTimer) {
    clearTimeout(closeTimer)
    closeTimer = null
  }
  suppressedDropdown.value = null
  // If user just hovered onto the group to click the chevron, pin it open instead of closing it immediately
  if (openDropdown.value === label && pinnedDropdown.value !== label && Date.now() - lastHoverAt < 650) {
    pinnedDropdown.value = label
    return
  }
  if (pinnedDropdown.value === label || openDropdown.value === label) {
    pinnedDropdown.value = null
    openDropdown.value = null
  } else {
    pinnedDropdown.value = label
    openDropdown.value = label
  }
}

function closeAll(fromLabel?: string) {
  openDropdown.value = null
  pinnedDropdown.value = null
  mobileOpen.value = false
  if (fromLabel) {
    suppressedDropdown.value = fromLabel
  }
}

function onDocClick(e: MouseEvent) {
  const target = e.target as HTMLElement | null
  if (target && !target.closest('.ctz-nav-desktop')) {
    openDropdown.value = null
    pinnedDropdown.value = null
  }
}

function onKeydown(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    emit('open-search')
  } else if (e.key === 'Escape') {
    openDropdown.value = null
    mobileOpen.value = false
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  document.addEventListener('click', onDocClick)
})
onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
  document.removeEventListener('click', onDocClick)
  if (closeTimer) clearTimeout(closeTimer)
})
</script>

<template>
  <header class="ctz-header" data-pagefind-ignore>
    <div class="ctz-container ctz-header-inner">
      <a href="/" class="ctz-brand-link" aria-label="clash梯子云 首页" @click="closeAll">
        <img src="/brand/logo.svg" alt="clash梯子云 蓝色折纸飞机标志" width="38" height="38" class="ctz-logo-img" />
        <span class="ctz-brand-text">
          <strong>clash梯子云</strong>
          <small>CLASH TIZIY</small>
        </span>
      </a>

      <nav class="ctz-nav-desktop" aria-label="主导航">
        <div
          v-for="(group, idx) in navGroups"
          :key="group.label"
          class="ctz-nav-item"
          :class="{
            'has-children': !!group.children,
            'is-open': openDropdown === group.label,
            'is-suppressed': suppressedDropdown === group.label,
            'is-align-right': idx >= navGroups.length - 2,
          }"
          @mouseenter="handleEnter(group.label, !!group.children)"
          @mouseleave="handleLeave(group.label)"
        >
          <div class="ctz-nav-trigger-group" :class="{ 'is-active': isActive(group.href) }">
            <a
              :href="group.href"
              class="ctz-nav-trigger"
              @keydown.down.prevent="group.children && (openDropdown = group.label)"
              @click="closeAll(group.label)"
            >
              {{ group.label }}
            </a>
            <button
              v-if="group.children"
              type="button"
              class="ctz-caret-btn"
              :aria-label="`展开或收起${group.label}下拉菜单`"
              :aria-expanded="openDropdown === group.label ? 'true' : 'false'"
              @click.stop.prevent="toggleDropdown(group.label)"
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 12 12"
                fill="none"
                aria-hidden="true"
                class="ctz-caret"
              >
                <path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>
          </div>

          <div
            v-if="group.children"
            class="ctz-dropdown-wrap"
            role="menu"
            :aria-label="`${group.label}子栏目`"
          >
            <div class="ctz-dropdown">
              <a
                v-for="item in group.children"
                :key="item.href"
                :href="item.href"
                class="ctz-dropdown-item"
                role="menuitem"
                @click="closeAll(group.label)"
              >
                <span class="ctz-dropdown-title">{{ item.label }}</span>
                <span class="ctz-dropdown-desc">{{ item.desc }}</span>
              </a>
            </div>
          </div>
        </div>
      </nav>

      <div class="ctz-header-actions">
        <button
          type="button"
          class="ctz-search-trigger"
          aria-label="全文搜索"
          @click="emit('open-search')"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2" />
            <path d="M20 20L16.2 16.2" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
          <span class="ctz-search-placeholder">搜索品牌、套餐、客户端…</span>
          <kbd class="ctz-kbd">⌘K</kbd>
        </button>

        <button
          type="button"
          class="ctz-mobile-toggle"
          :aria-expanded="mobileOpen"
          aria-label="打开导航菜单"
          @click="mobileOpen = !mobileOpen"
        >
          <svg v-if="!mobileOpen" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 7H20M4 12H20M4 17H20" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
          <svg v-else width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 6L18 18M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
        </button>
      </div>
    </div>

    <div v-if="mobileOpen" class="ctz-mobile-drawer">
      <div class="ctz-container">
        <div v-for="group in navGroups" :key="group.label" class="ctz-mobile-group">
          <div class="ctz-mobile-row">
            <a :href="group.href" class="ctz-mobile-link" @click="closeAll">{{ group.label }}</a>
            <button
              v-if="group.children"
              type="button"
              class="ctz-mobile-expand"
              :aria-expanded="mobileExpanded === group.label"
              @click="mobileExpanded = mobileExpanded === group.label ? null : group.label"
            >
              {{ mobileExpanded === group.label ? '收起' : '展开' }}
            </button>
          </div>
          <div v-if="group.children && mobileExpanded === group.label" class="ctz-mobile-sub">
            <a
              v-for="item in group.children"
              :key="item.href"
              :href="item.href"
              class="ctz-mobile-sublink"
              @click="closeAll"
            >
              <strong>{{ item.label }}</strong>
              <span>{{ item.desc }}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<style scoped>
.ctz-header {
  position: sticky;
  top: 0;
  z-index: 60;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--ctz-border);
}

.ctz-header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  height: var(--ctz-header-h);
}

.ctz-brand-link {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
  color: var(--ctz-navy);
}

.ctz-logo-img {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  display: block;
}

.ctz-brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
}

.ctz-brand-text strong {
  font-size: 17px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--ctz-navy);
}

.ctz-brand-text small {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--ctz-blue);
}

.ctz-nav-desktop {
  display: flex;
  align-items: center;
  gap: 4px;
}

.ctz-nav-item {
  position: relative;
}

.ctz-nav-trigger-group {
  display: inline-flex;
  align-items: center;
  border-radius: 9px;
  color: var(--ctz-body);
  transition: background-color 0.15s, color 0.15s;
}

.ctz-nav-item:hover .ctz-nav-trigger-group,
.ctz-nav-item.is-open .ctz-nav-trigger-group,
.ctz-nav-trigger-group.is-active {
  color: var(--ctz-blue);
  background: var(--ctz-sky-soft);
}

.ctz-nav-trigger {
  display: inline-flex;
  align-items: center;
  padding: 8px 6px 8px 11px;
  font-size: 14.5px;
  font-weight: 600;
  color: inherit;
  white-space: nowrap;
}

.ctz-nav-item:not(.has-children) .ctz-nav-trigger {
  padding-right: 11px;
}

.ctz-caret-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 8px 9px 8px 3px;
  border: none;
  background: transparent;
  color: inherit;
  cursor: pointer;
}

.ctz-caret {
  opacity: 0.72;
  transition: transform 0.18s ease;
}

.ctz-nav-item.has-children:not(.is-suppressed):hover .ctz-caret,
.ctz-nav-item.is-open .ctz-caret {
  transform: rotate(180deg);
  opacity: 1;
}

.ctz-dropdown-wrap {
  position: absolute;
  top: 100%;
  left: 0;
  padding-top: 8px;
  z-index: 90;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transform: translateY(-4px);
  transition: opacity 0.16s ease, transform 0.16s ease, visibility 0.16s ease;
}

.ctz-nav-item.is-align-right .ctz-dropdown-wrap {
  left: auto;
  right: 0;
}

.ctz-nav-item.has-children:not(.is-suppressed):hover .ctz-dropdown-wrap,
.ctz-nav-item.has-children:not(.is-suppressed):focus-within .ctz-dropdown-wrap,
.ctz-nav-item.is-open .ctz-dropdown-wrap {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transform: translateY(0);
}

.ctz-dropdown {
  min-width: 318px;
  padding: 10px;
  background: #ffffff;
  border: 1px solid var(--ctz-border);
  border-radius: 16px;
  box-shadow: var(--ctz-shadow-lg);
  display: grid;
  gap: 4px;
}

.ctz-dropdown-item {
  display: flex;
  flex-direction: column;
  padding: 9px 12px;
  border-radius: 10px;
  transition: background-color 0.15s;
}

.ctz-dropdown-item:hover {
  background: var(--ctz-sky-soft);
}

.ctz-dropdown-title {
  font-size: 14px;
  font-weight: 700;
  color: var(--ctz-navy);
}

.ctz-dropdown-desc {
  font-size: 12px;
  color: var(--ctz-muted);
  margin-top: 2px;
}

.ctz-header-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.ctz-search-trigger {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 40px;
  padding: 0 12px;
  background: var(--ctz-surface);
  border: 1px solid var(--ctz-border);
  border-radius: 10px;
  color: var(--ctz-muted);
  font-size: 13.5px;
  cursor: pointer;
  transition: border-color 0.15s, color 0.15s;
}

.ctz-search-trigger:hover {
  border-color: var(--ctz-blue);
  color: var(--ctz-navy);
}

.ctz-kbd {
  font-family: var(--ctz-font-mono);
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 5px;
  background: #ffffff;
  border: 1px solid var(--ctz-border-strong);
  color: var(--ctz-muted);
}

.ctz-mobile-toggle {
  display: none;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  border-radius: 10px;
  border: 1px solid var(--ctz-border);
  background: #ffffff;
  color: var(--ctz-navy);
  cursor: pointer;
}

.ctz-mobile-drawer {
  background: #ffffff;
  border-top: 1px solid var(--ctz-border);
  padding: 12px 0 20px;
  max-height: calc(100vh - var(--ctz-header-h));
  overflow-y: auto;
}

.ctz-mobile-group {
  border-bottom: 1px solid var(--ctz-border);
  padding: 8px 0;
}

.ctz-mobile-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.ctz-mobile-link {
  font-size: 16px;
  font-weight: 700;
  color: var(--ctz-navy);
  padding: 8px 0;
}

.ctz-mobile-expand {
  border: 1px solid var(--ctz-border);
  background: var(--ctz-surface);
  color: var(--ctz-muted);
  border-radius: 8px;
  padding: 5px 10px;
  font-size: 12.5px;
  cursor: pointer;
}

.ctz-mobile-sub {
  display: grid;
  gap: 8px;
  padding: 6px 0 10px 10px;
}

.ctz-mobile-sublink {
  display: flex;
  flex-direction: column;
  padding: 8px 10px;
  border-radius: 8px;
  background: var(--ctz-surface);
}

.ctz-mobile-sublink strong {
  font-size: 14px;
  color: var(--ctz-navy);
}

.ctz-mobile-sublink span {
  font-size: 12px;
  color: var(--ctz-muted);
}

@media (max-width: 1120px) {
  .ctz-search-placeholder {
    display: none;
  }
}

@media (max-width: 960px) {
  .ctz-nav-desktop {
    display: none;
  }
  .ctz-mobile-toggle {
    display: inline-flex;
  }
  .ctz-kbd {
    display: none;
  }
}
</style>
