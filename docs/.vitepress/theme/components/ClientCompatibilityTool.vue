<script setup lang="ts">
import { ref, computed } from 'vue'
import { CLIENTS, BRANDS, formatClashSupportZh } from '../data-store'

const selectedPlatform = ref<string>('all')
const selectedCore = ref<string>('all')
const selectedBrand = ref<string>('')
const kw = ref('')

const platforms = [
  { key: 'all', label: '全部平台' },
  { key: 'windows', label: 'Windows' },
  { key: 'macos', label: 'macOS' },
  { key: 'android', label: 'Android' },
  { key: 'ios', label: 'iOS / iPadOS' },
  { key: 'linux', label: 'Linux' },
  { key: 'router', label: 'OpenWrt / 软路由' },
]

const cores = ['all', 'Mihomo', 'sing-box', 'Xray', 'Surge']

const filteredClients = computed(() => {
  return CLIENTS.filter((c) => {
    if (selectedPlatform.value !== 'all' && !c.platformTags.includes(selectedPlatform.value as any)) return false
    if (selectedCore.value !== 'all' && !c.cores.some((cr) => cr.toLowerCase().includes(selectedCore.value.toLowerCase()))) return false
    if (kw.value.trim()) {
      const q = kw.value.trim().toLowerCase()
      const hay = `${c.name} ${c.summary} ${c.researchAngle} ${c.protocols.join(' ')} ${c.formats.join(' ')}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
})

const brandCompatInfo = computed(() => {
  if (!selectedBrand.value) return null
  return BRANDS.find((b) => b.slug === selectedBrand.value) ?? null
})
</script>

<template>
  <div class="ctz-tool-box">
    <div class="ctz-form-grid">
      <div class="ctz-field">
        <label for="cc-os">操作系统</label>
        <select id="cc-os" v-model="selectedPlatform">
          <option v-for="p in platforms" :key="p.key" :value="p.key">{{ p.label }}</option>
        </select>
      </div>
      <div class="ctz-field">
        <label for="cc-core">内核倾向</label>
        <select id="cc-core" v-model="selectedCore">
          <option value="all">全部内核</option>
          <option v-for="cr in cores.slice(1)" :key="cr" :value="cr">{{ cr }}</option>
        </select>
      </div>
      <div class="ctz-field">
        <label for="cc-brand">联动核查机场订阅条件（可选）</label>
        <select id="cc-brand" v-model="selectedBrand">
          <option value="">不限定具体机场</option>
          <option v-for="b in BRANDS" :key="b.slug" :value="b.slug">{{ b.name }}</option>
        </select>
      </div>
      <div class="ctz-field">
        <label for="cc-kw">关键词（协议/软件名/格式）</label>
        <input id="cc-kw" v-model="kw" type="search" placeholder="如：Clash、VLESS、TUN、YAML" />
      </div>
    </div>

    <div v-if="brandCompatInfo" class="ctz-notice" style="margin-top: 16px">
      <strong>{{ brandCompatInfo.name }} 客户端与订阅条件核对：</strong>
      <span class="ctz-badge ctz-badge--blue" style="margin-left: 6px">{{ formatClashSupportZh(brandCompatInfo.supportsThirdPartyClash) }}</span>
      <p style="margin: 8px 0 0; font-size: 13.5px">
        资料记载：{{ brandCompatInfo.clientsSummary || '未提供详细客户端列表' }}；资料记载协议：{{ brandCompatInfo.protocols.join(' / ') || '未注明' }}。
        <strong>重要区分：</strong>软件支持某种协议不自动等于该品牌全部套餐均提供第三方订阅链接，下单前请先核对具体套餐订阅格式。
      </p>
    </div>

    <div class="ctz-data-table-scroll" style="margin-top: 18px">
      <table class="ctz-data-table">
        <thead>
          <tr>
            <th>客户端软件</th>
            <th>平台范围</th>
            <th>资料提及内核/格式</th>
            <th>研究重点</th>
            <th>实测状态</th>
            <th>详情</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in filteredClients" :key="c.clientId">
            <td><strong>{{ c.name }}</strong></td>
            <td>{{ c.platforms.join('、') }}</td>
            <td class="ctz-small">
              {{ [...c.cores, ...c.formats].join(' · ') || '以官方说明为准' }}
            </td>
            <td class="ctz-small">{{ c.researchAngle }}</td>
            <td><span class="ctz-badge ctz-badge--gray">官方文档查阅 · 未逐套餐实测</span></td>
            <td><a :href="c.canonicalUrl" class="ctz-btn ctz-btn--secondary ctz-btn--sm">查看指南</a></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.ctz-small {
  font-size: 13px;
  color: var(--ctz-muted);
}
</style>
