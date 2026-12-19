<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  BRANDS,
  PLANS,
  CLIENTS,
  MEDIA_EVIDENCE,
  getAffiliateBySlug,
  formatResetZh,
  formatClashSupportZh,
} from '../data-store'
import { SITE_CONFIG } from '../../../../data/site-config'
import { filterStandardAnnualPlans } from '../../../../data/calculator'

const brandCount = BRANDS.length
const rawPlansCount = PLANS.length
const clientCount = CLIENTS.length

const activeCycleTab = ref<'monthly' | 'annual' | 'onetime'>('monthly')

const curatedRows = computed(() => {
  const order = SITE_CONFIG.commercialOrderSlugs
  const rows: Array<{
    brandSlug: string
    brandName: string
    isLead: boolean
    commercialOrder: number
    planName: string
    actualPrice: number
    equivalentMonthly: number | null
    quotaDisplay: string
    quotaNumeric: number
    resetDisplay: string
    clientDisplay: string
    canonicalUrl: string
  }> = []

  for (let i = 0; i < order.length; i++) {
    const slug = order[i]
    const brand = BRANDS.find((b) => b.slug === slug)
    if (!brand) continue
    const candidates = PLANS.filter(
      (p) =>
        p.brandSlug === slug &&
        p.eligibleForMatcher &&
        p.billingCycle === activeCycleTab.value &&
        p.actualPrice !== null
    ).sort((a, b) => (a.actualPrice ?? 9999) - (b.actualPrice ?? 9999))

    if (candidates.length === 0) continue
    const pick = candidates[0]
    const quotaNum = pick.monthlyQuotaGb ?? pick.totalQuotaGb ?? 0
    rows.push({
      brandSlug: slug,
      brandName: brand.name,
      isLead: slug === SITE_CONFIG.leadBrandSlug,
      commercialOrder: i + 1,
      planName: pick.name,
      actualPrice: pick.actualPrice!,
      equivalentMonthly: pick.equivalentMonthlyPrice,
      quotaDisplay: pick.resetRule === 'onetime_total' ? `${quotaNum}GB 总量` : `${quotaNum}GB / 月`,
      quotaNumeric: quotaNum,
      resetDisplay: formatResetZh(pick.resetRule),
      clientDisplay: formatClashSupportZh(brand.supportsThirdPartyClash),
      canonicalUrl: brand.canonicalUrl,
    })
  }
  return rows.slice(0, 10)
})

const maxQuotaInTab = computed(() => Math.max(100, ...curatedRows.value.map((r) => r.quotaNumeric)))
const gsyAff = getAffiliateBySlug('guangsuyun')
const gsyEvidenceSample = MEDIA_EVIDENCE.assets.find((e) => e.id === 'ev-gsy-20260819-telecom')

const annual60Count = filterStandardAnnualPlans(PLANS, 100, 60).length
const annual61Count = filterStandardAnnualPlans(PLANS, 100, 61).length
const annual70Count = filterStandardAnnualPlans(PLANS, 100, 70).length

const featuredClients = [
  { name: 'Clash Verge Rev', slug: 'clash-verge-rev', tag: '桌面主流 · Mihomo' },
  { name: 'FlClash', slug: 'flclash', tag: '跨平台 · Flutter' },
  { name: 'Clash Mi', slug: 'clash-mi', tag: '全端 · Mihomo' },
  { name: 'v2rayN', slug: 'v2rayn', tag: 'Windows/macOS/Linux' },
  { name: 'v2rayNG', slug: 'v2rayng', tag: 'Android 主力' },
  { name: 'Shadowrocket', slug: 'shadowrocket', tag: 'iOS 小火箭' },
  { name: 'Stash', slug: 'stash', tag: 'iOS Clash 规则' },
  { name: 'sing-box for iOS', slug: 'sing-box-ios', tag: 'sing-box 内核' },
  { name: 'OpenClash', slug: 'openclash', tag: 'OpenWrt 软路由' },
  { name: 'Hiddify', slug: 'hiddify', tag: '全平台多协议' },
]

const osCards = [
  { name: 'Windows', href: '/clients/windows/', count: CLIENTS.filter((c) => c.platformTags.includes('windows')).length },
  { name: 'macOS', href: '/clients/macos/', count: CLIENTS.filter((c) => c.platformTags.includes('macos')).length },
  { name: 'Android', href: '/clients/android/', count: CLIENTS.filter((c) => c.platformTags.includes('android')).length },
  { name: 'iOS / iPadOS', href: '/clients/ios/', count: CLIENTS.filter((c) => c.platformTags.includes('ios')).length },
  { name: 'Linux', href: '/clients/linux/', count: CLIENTS.filter((c) => c.platformTags.includes('linux')).length },
  { name: '路由器 / OpenWrt', href: '/clients/router/', count: CLIENTS.filter((c) => c.platformTags.includes('router')).length },
]

const latestArticles = [
  {
    date: '2026-12-19',
    category: '旗舰评测',
    title: '光速云机场深度评测：99元年付、25元月付与147元总量包怎么选？',
    summary: '基于专档 4 档套餐、V2.2 额外 3 档口径核查、6 组假设计算案例及 2026-08-19 三网 5 张测速解锁原图，拆解光速云真实消费边界。',
    href: '/brands/guangsuyun/',
  },
  {
    date: '2026-12-19',
    category: '数据研究',
    title: '100 元以内年付机场研究：为什么 60GB 与 61GB 会彻底改变选购结果？',
    summary: `排除历史、学生认证、限量与折合月价后，全库 231 条记录中百元年付在 60GB 有 ${annual60Count} 档，到 61GB 骤降至 ${annual61Count} 档，70GB 为 ${annual70Count} 档。`,
    href: '/lab/annual/',
  },
  {
    date: '2026-12-19',
    category: '实测证据',
    title: '24 张节点测速与流媒体解锁原图归档（含异常节点与局限说明）',
    summary: '汇总 2026-08-11 16 品牌测速批次、光速云 2026-08-19 5 张测速解锁图及微风/无忧链接补充证据，完整保留 0B 与送中记录。',
    href: '/lab/evidence/',
  },
  {
    date: '2026-12-19',
    category: '消费模型',
    title: '月付、年付与一次性总量包：如何算出自己的真实临界点？',
    summary: '拆解首付现金流占用、单月峰值击穿风险、未用流量不结转规则，以及低频备用场景下总量包的真实单价。',
    href: '/plans/cycles/',
  },
]

const homeFaqs = [
  {
    q: '光速云 99 元轻量版是每月支付 8.25 元吗？',
    a: '不是。资料记载该套餐的实际付款为 99 元/年，8.25 元是按 12 个月折算的月均参考价。套餐额度为 69GB/月，具体重置日期与在售条款需在注册前核实。',
  },
  {
    q: '光速云 147 元致敬斯诺克套餐是每月重置 247GB 吗？',
    a: '不是。247GB 为一次性总流量，用完即止，不能理解为每月重置 247GB；产品名称中的“永久”指不按月清零的设计定位，不构成服务商永久运营承诺。',
  },
  {
    q: '为什么不能只看月均流量来选按月重置套餐？',
    a: '按月重置套餐通常不结转未用流量，因此最忙单月的峰值流量决定了你是否会中途断流。例如普通月 45GB、最忙月 70GB 时，69GB/月的年付档位就会在峰值月不够用。',
  },
  {
    q: '商业展示顺序等于综合性能排名吗？',
    a: '不等于。clash梯子云将商业展示顺序（15 家）与客观价格排行、智能套餐匹配严格分离。套餐匹配器和价格排行完全按用户输入的用量、周期和真实金额计算，不受佣金权重干预。',
  },
]
</script>

<template>
  <div class="ctz-home">
    <!-- 01 Hero Section -->
    <section class="ctz-hero">
      <div class="ctz-hero-bg-wrap">
        <img
          src="/brand/hero-paperplane.webp"
          alt="蓝天白云与向右上方飞行的蓝色立体折纸飞机插画"
          width="1344"
          height="756"
          fetchpriority="high"
          class="ctz-hero-bg-img"
        />
        <div class="ctz-hero-scrim" aria-hidden="true"></div>
      </div>

      <div class="ctz-container ctz-hero-content">
        <div class="ctz-hero-copy">
          <div class="ctz-hero-eyebrow">CLASH 订阅选购指南 · 独立消费研究平台</div>
          <h1 class="ctz-hero-h1">
            选机场，<span class="ctz-hero-accent">先算清流量</span>
          </h1>
          <p class="ctz-hero-sub">
            对比 <strong>{{ brandCount }}</strong> 家机场的 <strong>{{ rawPlansCount }}</strong> 条原始套餐记录、付款周期与
            <strong>{{ clientCount }}</strong> 款客户端支持，看懂真实首付后再决定怎么选。
          </p>
          <div class="ctz-hero-actions">
            <a href="/plans/match/" class="ctz-btn ctz-btn--primary">按用量选套餐</a>
            <a href="/brands/" class="ctz-btn ctz-btn--secondary">浏览品牌库</a>
          </div>
          <div class="ctz-hero-trust">
            <span>✓ 客观计算不受佣金干扰</span>
            <span>✓ 区分实付金额与折合月价</span>
            <span>✓ 含 24 张原始测速解锁证据</span>
          </div>
        </div>
      </div>
    </section>

    <!-- 02 Floating Quick Tools Dock -->
    <section class="ctz-dock-wrap" aria-label="快捷消费工具">
      <div class="ctz-container">
        <div class="ctz-dock-grid">
          <a href="/plans/usage/" class="ctz-dock-item">
            <span class="ctz-dock-icon ctz-dock-icon--blue" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <rect x="4" y="3" width="16" height="18" rx="3" stroke="currentColor" stroke-width="1.9" />
                <path d="M8 8H16M8 12H10M12 12H14M8 16H10M12 16H16" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" />
              </svg>
            </span>
            <div>
              <strong>流量计算器</strong>
              <span>估算每月用量并带入匹配</span>
            </div>
          </a>

          <a href="/plans/compare/" class="ctz-dock-item">
            <span class="ctz-dock-icon ctz-dock-icon--teal" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path d="M9 5H5V19H9V5ZM19 9H15V19H19V9ZM14 13H10V19H14V13Z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" />
              </svg>
            </span>
            <div>
              <strong>品牌对比</strong>
              <span>并排看套餐、协议与限制</span>
            </div>
          </a>

          <a href="/clients/platform/" class="ctz-dock-item">
            <span class="ctz-dock-icon ctz-dock-icon--purple" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="4" width="14" height="10" rx="2" stroke="currentColor" stroke-width="1.9" />
                <rect x="14" y="10" width="7" height="10" rx="1.8" fill="#FFFFFF" stroke="currentColor" stroke-width="1.9" />
                <path d="M7 18H11" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" />
              </svg>
            </span>
            <div>
              <strong>客户端查询</strong>
              <span>按设备与内核查兼容性</span>
            </div>
          </a>

          <a href="/guide/start/" class="ctz-dock-item">
            <span class="ctz-dock-icon ctz-dock-icon--orange" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path d="M4 6.5A2.5 2.5 0 016.5 4H12V20H6.5A2.5 2.5 0 014 17.5V6.5Z" stroke="currentColor" stroke-width="1.9" />
                <path d="M20 6.5A2.5 2.5 0 0017.5 4H12V20H17.5A2.5 2.5 0 0020 17.5V6.5Z" stroke="currentColor" stroke-width="1.9" />
              </svg>
            </span>
            <div>
              <strong>新手指南</strong>
              <span>第一次买 Clash 订阅必读</span>
            </div>
          </a>
        </div>
      </div>
    </section>

    <!-- 03 Curated Plans Comparison Table -->
    <section class="ctz-section">
      <div class="ctz-container">
        <div class="ctz-section-head">
          <div>
            <span class="ctz-badge ctz-badge--blue">商业展示序列 · 统一数据库直出</span>
            <h2>精选套餐对照表</h2>
            <p class="ctz-section-desc">
              按商业展示顺序呈现各品牌入门可比档位（光速云为本站第一主推）；如需按真实费用客观排序，请前往
              <a href="/plans/match/">智能套餐匹配器</a> 或 <a href="/plans/">完整价格排行榜</a>。
            </p>
          </div>
          <div class="ctz-tab-group" role="tablist" aria-label="切换付款周期">
            <button
              type="button"
              role="tab"
              :aria-selected="activeCycleTab === 'monthly'"
              class="ctz-tab-btn"
              :class="{ active: activeCycleTab === 'monthly' }"
              @click="activeCycleTab = 'monthly'"
            >
              月付
            </button>
            <button
              type="button"
              role="tab"
              :aria-selected="activeCycleTab === 'annual'"
              class="ctz-tab-btn"
              :class="{ active: activeCycleTab === 'annual' }"
              @click="activeCycleTab = 'annual'"
            >
              年付
            </button>
            <button
              type="button"
              role="tab"
              :aria-selected="activeCycleTab === 'onetime'"
              class="ctz-tab-btn"
              :class="{ active: activeCycleTab === 'onetime' }"
              @click="activeCycleTab = 'onetime'"
            >
              一次性总量
            </button>
          </div>
        </div>

        <div class="ctz-data-table-scroll">
          <table class="ctz-data-table">
            <thead>
              <tr>
                <th>品牌（商业序）</th>
                <th>代表套餐</th>
                <th>实付金额</th>
                <th>流量额度</th>
                <th>流量周期</th>
                <th>客户端条件</th>
                <th>档案</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in curatedRows" :key="row.brandSlug + row.planName" :class="{ 'ctz-row-lead': row.isLead }">
                <td>
                  <div class="ctz-brand-cell">
                    <span class="ctz-order-dot">{{ String(row.commercialOrder).padStart(2, '0') }}</span>
                    <strong>{{ row.brandName }}</strong>
                    <span v-if="row.isLead" class="ctz-badge ctz-badge--blue">主推</span>
                  </div>
                </td>
                <td>{{ row.planName }}</td>
                <td class="ctz-num">
                  <strong class="ctz-price-main">¥{{ row.actualPrice }}</strong>
                  <div v-if="activeCycleTab === 'annual' && row.equivalentMonthly" class="ctz-price-sub">
                    折合 ¥{{ row.equivalentMonthly }}/月（实付年费）
                  </div>
                </td>
                <td class="ctz-num">
                  <div>{{ row.quotaDisplay }}</div>
                  <div class="ctz-quota-bar" aria-hidden="true">
                    <div
                      class="ctz-quota-bar-fill"
                      :style="{ width: Math.min(100, Math.round((row.quotaNumeric / maxQuotaInTab) * 100)) + '%' }"
                    ></div>
                  </div>
                </td>
                <td>
                  <span class="ctz-badge ctz-badge--gray">{{ row.resetDisplay }}</span>
                </td>
                <td class="ctz-muted-cell">{{ row.clientDisplay }}</td>
                <td>
                  <a :href="row.canonicalUrl" class="ctz-btn ctz-btn--secondary ctz-btn--sm">查看档案</a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="ctz-rule-strip">
          <span><strong>读表原则：</strong></span>
          <span>年付折合月价 ≠ 实际月付</span>
          <span>一次性总流量 ≠ 每月重置</span>
          <span>不限时 ≠ 无限流量或永久运营</span>
          <span>标称带宽 ≠ 真实下载速度</span>
        </div>
      </div>
    </section>

    <!-- 04 Guangsuyun Flagship Study Spotlight -->
    <section class="ctz-section ctz-section--tinted">
      <div class="ctz-container">
        <div class="ctz-flagship-grid">
          <div class="ctz-flagship-main">
            <span class="ctz-badge ctz-badge--blue">第一主推品牌旗舰研究 · 含推广披露</span>
            <h2>光速云套餐怎么选？<br />99元年付、25元月付和147元总量包有什么区别？</h2>
            <p class="ctz-flagship-lead">
              资料记载光速云自 2020 年运营，提供自研客户端及 Clash / Shadowrocket 订阅支持，支付覆盖支付宝、微信与 USDT（新人优惠码
              <code>AMM</code>，具体折扣与适用档位须在下单页核实）。三档核心个人套餐分别对应轻量年付、高频月付和低频备用三种完全不同的流量曲线。
            </p>

            <div class="ctz-gsy-cards">
              <div class="ctz-gsy-tier">
                <div class="ctz-gsy-tier-top">
                  <strong>轻量版（年付）</strong>
                  <span class="ctz-badge ctz-badge--blue">不打折</span>
                </div>
                <div class="ctz-gsy-price ctz-num">¥99 <span>/ 年实付</span></div>
                <div class="ctz-gsy-meta">69GB / 月重置 · 折合 ¥8.25/月 · 不限设备</div>
                <p>适合单月峰值 ≤ 69GB 的轻量常驻用户；超过 70GB/月则不应选此档。</p>
              </div>

              <div class="ctz-gsy-tier">
                <div class="ctz-gsy-tier-top">
                  <strong>极速版（月付）</strong>
                  <span class="ctz-badge ctz-badge--teal">全节点 ×1</span>
                </div>
                <div class="ctz-gsy-price ctz-num">¥25 <span>/ 月实付</span></div>
                <div class="ctz-gsy-meta">168GB / 月 · 全球 IPLC · 标称最高 2.5Gbps</div>
                <p>适合 AI 办公、视频会议或短周期高峰使用；长期折扣条款待下单页核实。</p>
              </div>

              <div class="ctz-gsy-tier">
                <div class="ctz-gsy-tier-top">
                  <strong>致敬斯诺克 147（一次性）</strong>
                  <span class="ctz-badge ctz-badge--orange">总量非月额</span>
                </div>
                <div class="ctz-gsy-price ctz-num">¥147 <span>/ 一次性</span></div>
                <div class="ctz-gsy-meta">247GB 一次性总量 · 不限设备 · 不打折</div>
                <p>适合月均 10–20GB 的低频备用用户；非每月重置，也不构成永久运营承诺。</p>
              </div>
            </div>

            <div class="ctz-flagship-actions">
              <a href="/brands/guangsuyun/" class="ctz-btn ctz-btn--primary">阅读光速云万字深度评测</a>
              <a href="/plans/match/?brand=guangsuyun" class="ctz-btn ctz-btn--secondary">带入光速云算一算</a>
              <a
                v-if="gsyAff?.outboundEnabled && gsyAff.primaryUrl"
                :href="gsyAff.primaryUrl"
                target="_blank"
                rel="nofollow sponsored noopener"
                class="ctz-btn ctz-btn--secondary"
              >
                前往光速云合作入口 ↗
              </a>
            </div>
            <p class="ctz-disclosure-line">{{ SITE_CONFIG.affiliateDisclosure }}</p>
          </div>

          <aside class="ctz-flagship-side">
            <div class="ctz-evidence-card">
              <div class="ctz-ev-head">
                <span class="ctz-badge ctz-badge--teal">实测快照证据</span>
                <span>2026-08-19</span>
              </div>
              <img
                v-if="gsyEvidenceSample"
                :src="gsyEvidenceSample.publicPath"
                :width="gsyEvidenceSample.width"
                :height="gsyEvidenceSample.height"
                alt="光速云 2026-08-19 长沙电信 2Gbps 62节点测速与流媒体AI解锁快照"
                loading="lazy"
                class="ctz-ev-thumb"
              />
              <p class="ctz-ev-caption">
                光速云 2026-08-19 实测快照（全套 5 张含电信/移动/联通 62 节点及 VLESS 70 节点解锁图），原始异常节点与限制完整保留。
              </p>
              <a href="/lab/evidence/" class="ctz-ev-link">查看全部 24 张原始证据图 →</a>
            </div>
          </aside>
        </div>
      </div>
    </section>

    <!-- 05 Original Data Research Highlights -->
    <section class="ctz-section">
      <div class="ctz-container">
        <div class="ctz-section-head">
          <div>
            <span class="ctz-badge ctz-badge--purple">原创数据计算 · 可复核口径</span>
            <h2>数据研究实验室精选结论</h2>
          </div>
          <a href="/lab/" class="ctz-btn ctz-btn--secondary ctz-btn--sm">进入数据研究实验室 →</a>
        </div>

        <div class="ctz-research-grid">
          <a href="/lab/annual/" class="ctz-research-card">
            <div class="ctz-research-metric ctz-num">8 → 1 → 0</div>
            <h3>百元年付 60GB / 61GB / 70GB 分水岭</h3>
            <p>
              从 231 条原始记录排除历史、限量、学生认证与折合月价后，首付 ≤100 元常规年付在 60GB 有 {{ annual60Count }} 档，到 61GB 仅剩 {{ annual61Count }} 档，70GB 为 {{ annual70Count }} 档。
            </p>
          </a>

          <a href="/plans/cycles/" class="ctz-research-card">
            <div class="ctz-research-metric ctz-num">第 4 个月</div>
            <h3>25 元月付 vs 99 元年付成本临界点</h3>
            <p>
              假设单月需求不超过 69GB，连续付费满 4 个月时月付累计达 ¥100，超过 99 元年付；但若单月峰值超 70GB 或仅短期使用 2 个月，月付更理性。
            </p>
          </a>

          <a href="/plans/lifetime/" class="ctz-research-card">
            <div class="ctz-research-metric ctz-num">余 7 GB</div>
            <h3>147 元 247GB 总量包的 12 个月寿命边界</h3>
            <p>
              按每月 20GB、1 倍率估算，12 个月累计消耗 240GB，刚好覆盖全年并余 7GB；但若月均仅 10GB 使用 24 个月，总量包首付低于两次年付（¥198）。
            </p>
          </a>
        </div>
      </div>
    </section>

    <!-- 06 Clients & Platforms -->
    <section class="ctz-section ctz-section--tinted">
      <div class="ctz-container">
        <div class="ctz-section-head">
          <div>
            <span class="ctz-badge ctz-badge--teal">28 款归并客户端 · 六大操作系统</span>
            <h2>客户端与系统兼容性入口</h2>
            <p class="ctz-section-desc">严格区分“软件支持平台”“内核支持协议”与“具体机场套餐开放第三方订阅”三个独立层级。</p>
          </div>
          <a href="/clients/platform/" class="ctz-btn ctz-btn--secondary ctz-btn--sm">打开兼容性查询器 →</a>
        </div>

        <div class="ctz-os-grid">
          <a v-for="os in osCards" :key="os.name" :href="os.href" class="ctz-os-card">
            <strong>{{ os.name }}</strong>
            <span class="ctz-num">收录 {{ os.count }} 款软件</span>
          </a>
        </div>

        <div class="ctz-client-pills">
          <a v-for="cl in featuredClients" :key="cl.slug" :href="`/clients/${cl.slug}/`" class="ctz-client-pill">
            <strong>{{ cl.name }}</strong>
            <span>{{ cl.tag }}</span>
          </a>
        </div>
      </div>
    </section>

    <!-- 07 Latest Editorial Articles -->
    <section class="ctz-section">
      <div class="ctz-container">
        <div class="ctz-section-head">
          <div>
            <span class="ctz-badge ctz-badge--gray">编辑部研究归档</span>
            <h2>最新专题与深度研究</h2>
          </div>
          <a href="/guide/" class="ctz-btn ctz-btn--secondary ctz-btn--sm">浏览全部指南 →</a>
        </div>

        <div class="ctz-article-grid">
          <a v-for="art in latestArticles" :key="art.href" :href="art.href" class="ctz-article-card">
            <div class="ctz-art-meta">
              <span class="ctz-badge ctz-badge--blue">{{ art.category }}</span>
              <time :datetime="art.date">{{ art.date }}</time>
            </div>
            <h3>{{ art.title }}</h3>
            <p>{{ art.summary }}</p>
          </a>
        </div>
      </div>
    </section>

    <!-- 08 Core Home FAQs (verbatim synced with FAQPage JSON-LD) -->
    <section class="ctz-section">
      <div class="ctz-container">
        <div class="ctz-faq-wrap">
          <div class="ctz-faq-head">
            <span class="ctz-badge ctz-badge--blue">Answer-First 核心问答</span>
            <h2>选购 Clash 机场前最常见的 4 个误区</h2>
          </div>
          <div class="ctz-faq-list">
            <div v-for="item in homeFaqs" :key="item.q" class="ctz-faq-item">
              <h3>{{ item.q }}</h3>
              <p>{{ item.a }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.ctz-hero {
  position: relative;
  overflow: hidden;
  background: linear-gradient(120deg, #ffffff 0%, #f4f8ff 54%, #dcebff 100%);
  border-bottom: 1px solid var(--ctz-border);
  padding: 58px 0 92px;
}

.ctz-hero-bg-wrap {
  position: absolute;
  inset: 0;
  pointer-events: none;
  display: flex;
  justify-content: flex-end;
}

.ctz-hero-bg-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: right center;
  max-width: 1520px;
}

.ctz-hero-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, rgba(255, 255, 255, 0.96) 0%, rgba(255, 255, 255, 0.88) 44%, rgba(255, 255, 255, 0.08) 76%, rgba(255, 255, 255, 0) 100%);
}

.ctz-hero-content {
  position: relative;
  z-index: 2;
}

.ctz-hero-copy {
  max-width: 560px;
}

.ctz-hero-eyebrow {
  display: inline-flex;
  align-items: center;
  padding: 5px 12px;
  border-radius: 999px;
  background: var(--ctz-sky);
  color: var(--ctz-blue);
  font-size: 12.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  margin-bottom: 18px;
}

.ctz-hero-h1 {
  margin: 0 0 18px;
  font-size: clamp(2.15rem, 4.4vw, 3.3rem);
  line-height: 1.16;
  font-weight: 850;
  color: var(--ctz-navy);
  letter-spacing: -0.025em;
}

.ctz-hero-accent {
  color: var(--ctz-blue-bright);
}

.ctz-hero-sub {
  margin: 0 0 26px;
  font-size: 17px;
  line-height: 1.72;
  color: var(--ctz-body);
}

.ctz-hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.ctz-hero-trust {
  margin-top: 22px;
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  font-size: 13px;
  color: var(--ctz-muted);
  font-weight: 500;
}

/* Quick Tool Dock */
.ctz-dock-wrap {
  position: relative;
  z-index: 5;
  margin-top: -42px;
}

.ctz-dock-grid {
  background: #ffffff;
  border: 1px solid var(--ctz-border);
  border-radius: 18px;
  box-shadow: var(--ctz-shadow-lg);
  padding: 16px;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.ctz-dock-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 12px;
  transition: background-color 0.16s ease, transform 0.16s ease;
}

.ctz-dock-item:hover {
  background: var(--ctz-surface);
  transform: translateY(-1px);
}

.ctz-dock-item strong {
  display: block;
  font-size: 15px;
  font-weight: 750;
  color: var(--ctz-navy);
}

.ctz-dock-item span {
  display: block;
  font-size: 12.5px;
  color: var(--ctz-muted);
}

.ctz-dock-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.ctz-dock-icon--blue {
  background: var(--ctz-sky);
  color: var(--ctz-blue);
}
.ctz-dock-icon--teal {
  background: var(--ctz-teal-bg);
  color: var(--ctz-teal);
}
.ctz-dock-icon--purple {
  background: var(--ctz-purple-bg);
  color: var(--ctz-purple);
}
.ctz-dock-icon--orange {
  background: var(--ctz-orange-bg);
  color: var(--ctz-orange);
}

/* Sections */
.ctz-section {
  padding: 60px 0;
}

.ctz-section--tinted {
  background: var(--ctz-surface);
  border-top: 1px solid var(--ctz-border);
  border-bottom: 1px solid var(--ctz-border);
}

.ctz-section-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
}

.ctz-section-head h2 {
  margin: 10px 0 6px;
  font-size: clamp(1.45rem, 2.5vw, 1.9rem);
  color: var(--ctz-navy);
  font-weight: 800;
  line-height: 1.25;
}

.ctz-section-desc {
  margin: 0;
  font-size: 14.5px;
  color: var(--ctz-muted);
  max-width: 720px;
}

.ctz-tab-group {
  display: inline-flex;
  padding: 4px;
  background: var(--ctz-surface);
  border: 1px solid var(--ctz-border);
  border-radius: 12px;
  gap: 4px;
}

.ctz-tab-btn {
  border: none;
  background: transparent;
  padding: 8px 16px;
  border-radius: 9px;
  font-size: 14px;
  font-weight: 650;
  color: var(--ctz-muted);
  cursor: pointer;
}

.ctz-tab-btn.active {
  background: #ffffff;
  color: var(--ctz-blue);
  box-shadow: 0 1px 4px rgba(16, 29, 54, 0.1);
}

.ctz-row-lead {
  background: #f5f9ff;
}

.ctz-brand-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.ctz-order-dot {
  font-family: var(--ctz-font-mono);
  font-size: 11.5px;
  color: var(--ctz-muted);
  background: var(--ctz-surface);
  border: 1px solid var(--ctz-border);
  padding: 1px 6px;
  border-radius: 6px;
}

.ctz-price-main {
  font-size: 16px;
  color: var(--ctz-navy);
}

.ctz-price-sub {
  font-size: 11.5px;
  color: var(--ctz-muted);
}

.ctz-muted-cell {
  font-size: 13px;
  color: var(--ctz-muted);
}

.ctz-rule-strip {
  margin-top: 14px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px 18px;
  padding: 12px 16px;
  background: var(--ctz-sky-soft);
  border: 1px solid #d5e4ff;
  border-radius: 12px;
  font-size: 13px;
  color: var(--ctz-body);
}

/* Flagship Guangsuyun */
.ctz-flagship-grid {
  display: grid;
  grid-template-columns: 1.55fr 1fr;
  gap: 28px;
  align-items: start;
}

.ctz-flagship-main h2 {
  margin: 12px 0 12px;
  font-size: clamp(1.45rem, 2.5vw, 1.95rem);
  line-height: 1.3;
  color: var(--ctz-navy);
}

.ctz-flagship-lead {
  margin: 0 0 22px;
  font-size: 15.5px;
  line-height: 1.75;
}

.ctz-gsy-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
}

.ctz-gsy-tier {
  background: #ffffff;
  border: 1px solid var(--ctz-border);
  border-radius: 14px;
  padding: 16px;
}

.ctz-gsy-tier-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 14px;
  color: var(--ctz-navy);
}

.ctz-gsy-price {
  margin: 10px 0 4px;
  font-size: 26px;
  font-weight: 850;
  color: var(--ctz-blue);
}

.ctz-gsy-price span {
  font-size: 13px;
  font-weight: 500;
  color: var(--ctz-muted);
}

.ctz-gsy-meta {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ctz-navy);
  margin-bottom: 8px;
}

.ctz-gsy-tier p {
  margin: 0;
  font-size: 13px;
  color: var(--ctz-muted);
  line-height: 1.55;
}

.ctz-flagship-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 20px;
}

.ctz-disclosure-line {
  margin: 10px 0 0;
  font-size: 12.5px;
  color: var(--ctz-muted);
}

.ctz-evidence-card {
  background: #ffffff;
  border: 1px solid var(--ctz-border);
  border-radius: 16px;
  padding: 16px;
  box-shadow: var(--ctz-shadow-sm);
}

.ctz-ev-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  font-size: 12.5px;
  color: var(--ctz-muted);
}

.ctz-ev-thumb {
  width: 100%;
  border-radius: 10px;
  border: 1px solid var(--ctz-border);
  display: block;
}

.ctz-ev-caption {
  margin: 12px 0 10px;
  font-size: 13px;
  line-height: 1.6;
  color: var(--ctz-muted);
}

.ctz-ev-link {
  font-size: 13.5px;
  font-weight: 700;
}

/* Research Highlights */
.ctz-research-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
}

.ctz-research-card {
  display: block;
  background: #ffffff;
  border: 1px solid var(--ctz-border);
  border-radius: 16px;
  padding: 22px;
  transition: border-color 0.16s, transform 0.16s, box-shadow 0.16s;
}

.ctz-research-card:hover {
  border-color: var(--ctz-blue);
  transform: translateY(-2px);
  box-shadow: var(--ctz-shadow-md);
}

.ctz-research-metric {
  font-size: 26px;
  font-weight: 850;
  color: var(--ctz-blue);
  margin-bottom: 10px;
}

.ctz-research-card h3 {
  margin: 0 0 8px;
  font-size: 16.5px;
  color: var(--ctz-navy);
}

.ctz-research-card p {
  margin: 0;
  font-size: 14px;
  color: var(--ctz-muted);
  line-height: 1.65;
}

/* OS & Clients */
.ctz-os-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 12px;
  margin-bottom: 18px;
}

.ctz-os-card {
  background: #ffffff;
  border: 1px solid var(--ctz-border);
  border-radius: 12px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  transition: border-color 0.15s;
}

.ctz-os-card:hover {
  border-color: var(--ctz-blue);
}

.ctz-os-card strong {
  color: var(--ctz-navy);
  font-size: 15px;
}

.ctz-os-card span {
  font-size: 12.5px;
  color: var(--ctz-muted);
}

.ctz-client-pills {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 10px;
}

.ctz-client-pill {
  background: #ffffff;
  border: 1px solid var(--ctz-border);
  border-radius: 11px;
  padding: 11px 13px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.ctz-client-pill:hover {
  border-color: var(--ctz-blue);
}

.ctz-client-pill strong {
  font-size: 14px;
  color: var(--ctz-navy);
}

.ctz-client-pill span {
  font-size: 12px;
  color: var(--ctz-muted);
}

/* Editorial Articles */
.ctz-article-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 18px;
}

.ctz-article-card {
  display: block;
  background: #ffffff;
  border: 1px solid var(--ctz-border);
  border-radius: 16px;
  padding: 22px;
  transition: border-color 0.16s, box-shadow 0.16s;
}

.ctz-article-card:hover {
  border-color: var(--ctz-blue);
  box-shadow: var(--ctz-shadow-md);
}

.ctz-art-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
  font-size: 12.5px;
  color: var(--ctz-muted);
}

.ctz-article-card h3 {
  margin: 0 0 8px;
  font-size: 17px;
  line-height: 1.4;
  color: var(--ctz-navy);
}

.ctz-article-card p {
  margin: 0;
  font-size: 14px;
  line-height: 1.65;
  color: var(--ctz-muted);
}

/* Home FAQ */
.ctz-faq-wrap {
  background: var(--ctz-surface);
  border: 1px solid var(--ctz-border);
  border-radius: 20px;
  padding: 32px;
}

.ctz-faq-head h2 {
  margin: 10px 0 22px;
  font-size: 24px;
  color: var(--ctz-navy);
}

.ctz-faq-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 18px;
}

.ctz-faq-item {
  background: #ffffff;
  border: 1px solid var(--ctz-border);
  border-radius: 14px;
  padding: 18px 20px;
}

.ctz-faq-item h3 {
  margin: 0 0 8px;
  font-size: 15.5px;
  color: var(--ctz-navy);
}

.ctz-faq-item p {
  margin: 0;
  font-size: 14px;
  line-height: 1.68;
  color: var(--ctz-body);
}

@media (max-width: 1024px) {
  .ctz-dock-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .ctz-flagship-grid {
    grid-template-columns: 1fr;
  }
  .ctz-os-grid {
    grid-template-columns: repeat(3, 1fr);
  }
  .ctz-client-pills {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .ctz-hero {
    padding: 38px 0 74px;
  }
  .ctz-hero-scrim {
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.94) 0%, rgba(255, 255, 255, 0.85) 62%, rgba(234, 243, 255, 0.65) 100%);
  }
  .ctz-gsy-cards,
  .ctz-research-grid,
  .ctz-article-grid,
  .ctz-faq-list {
    grid-template-columns: 1fr;
  }
  .ctz-os-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .ctz-faq-wrap {
    padding: 22px 16px;
  }
}

@media (max-width: 480px) {
  .ctz-dock-grid {
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    padding: 10px;
  }
  .ctz-dock-item {
    flex-direction: column;
    align-items: flex-start;
    padding: 10px;
    gap: 8px;
  }
}
</style>
