import { defineConfig, type HeadConfig } from 'vitepress'
import { SITE_CONFIG } from '../../data/site-config'

const IS_INDEXABLE = process.env.INDEXABLE !== 'false'

function normalizeCanonical(relativePath: string): string {
  if (relativePath === 'index.md') return `${SITE_CONFIG.domain}/`
  const cleaned = relativePath.replace(/\/index\.md$/, '/').replace(/\.md$/, '/')
  return `${SITE_CONFIG.domain}/${cleaned.replace(/^\/+/, '')}`
}

const BREADCRUMB_LABELS: Record<string, string> = {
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

function buildBreadcrumbs(relativePath: string, pageTitle: string) {
  if (relativePath === 'index.md') return null
  const clean = relativePath.replace(/\/index\.md$/, '').replace(/\.md$/, '')
  const parts = clean.split('/').filter(Boolean)
  const items = [
    {
      '@type': 'ListItem',
      position: 1,
      name: '首页',
      item: `${SITE_CONFIG.domain}/`,
    },
  ]
  let acc = ''
  parts.forEach((seg, idx) => {
    acc += `/${seg}`
    items.push({
      '@type': 'ListItem',
      position: idx + 2,
      name: idx === parts.length - 1 ? pageTitle : (BREADCRUMB_LABELS[seg] ?? seg),
      item: `${SITE_CONFIG.domain}${acc}/`,
    })
  })
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items,
  }
}

export default defineConfig({
  lang: 'zh-CN',
  title: 'clash梯子云',
  titleTemplate: false,
  description: '选机场，先算清流量。对比 34 家机场套餐、付款周期与 28 款 Clash 客户端支持。',
  cleanUrls: true,
  lastUpdated: false,
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    ['meta', { name: 'theme-color', content: '#1556ED' }],
  ],
  markdown: {
    config(md) {
      const defaultRender =
        md.renderer.rules.link_open ||
        ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options))

      md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
        const href = tokens[idx].attrGet('href') || ''
        if (/^https?:\/\//i.test(href) && !href.startsWith(SITE_CONFIG.domain)) {
          tokens[idx].attrSet('target', '_blank')
          const existingRel = tokens[idx].attrGet('rel') || ''
          if (!existingRel.includes('noopener')) {
            tokens[idx].attrSet('rel', 'noopener noreferrer')
          }
        }
        return defaultRender(tokens, idx, options, env, self)
      }
    },
  },
  transformHead({ pageData }) {
    const head: HeadConfig[] = []
    const fm = pageData.frontmatter || {}
    const is404 = pageData.isNotFound || pageData.relativePath === '404.md'
    const canonical = normalizeCanonical(pageData.relativePath)
    const title = fm.title || pageData.title || 'clash梯子云（CLASH TIZIY）'
    const desc = fm.description || '选机场，先算清流量。clash梯子云独立中文 Clash 订阅与机场套餐研究平台。'
    const dateModified = fm.updatedAt ? String(fm.updatedAt).slice(0, 10) : '2026-12-19'

    // Robots meta
    const robotsValue = is404 || !IS_INDEXABLE ? 'noindex, nofollow' : 'index, follow'
    head.push(['meta', { name: 'robots', content: robotsValue }])

    if (!is404) {
      head.push(['link', { rel: 'canonical', href: canonical }])
    }

    // Open Graph & Twitter
    head.push(['meta', { property: 'og:locale', content: 'zh_CN' }])
    head.push(['meta', { property: 'og:site_name', content: 'clash梯子云（CLASH TIZIY）' }])
    head.push(['meta', { property: 'og:type', content: pageData.relativePath === 'index.md' ? 'website' : 'article' }])
    head.push(['meta', { property: 'og:title', content: title }])
    head.push(['meta', { property: 'og:description', content: desc }])
    head.push(['meta', { property: 'og:url', content: canonical }])
    // Select crisp 1200x630 PNG social card by section (compatible with Telegram / X / WeChat / Discover)
    let ogFile = 'default.png'
    if (pageData.relativePath.startsWith('brands/guangsuyun/')) ogFile = 'guangsuyun.png'
    else if (pageData.relativePath.startsWith('brands/')) ogFile = 'brands.png'
    else if (pageData.relativePath.startsWith('plans/')) ogFile = 'plans.png'
    else if (pageData.relativePath.startsWith('clients/')) ogFile = 'clients.png'
    else if (pageData.relativePath.startsWith('guide/')) ogFile = 'guide.png'
    else if (pageData.relativePath.startsWith('lab/')) ogFile = 'lab.png'
    else if (pageData.relativePath.startsWith('ai/') || pageData.relativePath.startsWith('resources/')) ogFile = 'ai.png'

    const ogImageUrl = `${SITE_CONFIG.domain}/og/${ogFile}`
    head.push(['meta', { property: 'og:image', content: ogImageUrl }])
    head.push(['meta', { property: 'og:image:type', content: 'image/png' }])
    head.push(['meta', { property: 'og:image:width', content: '1200' }])
    head.push(['meta', { property: 'og:image:height', content: '630' }])
    head.push(['meta', { name: 'twitter:card', content: 'summary_large_image' }])
    head.push(['meta', { name: 'twitter:title', content: title }])
    head.push(['meta', { name: 'twitter:description', content: desc }])
    head.push(['meta', { name: 'twitter:image', content: ogImageUrl }])

    // Zero-placeholder search engine verification env hooks
    if (process.env.SITE_VERIFY_GOOGLE) {
      head.push(['meta', { name: 'google-site-verification', content: process.env.SITE_VERIFY_GOOGLE }])
    }
    if (process.env.SITE_VERIFY_BING) {
      head.push(['meta', { name: 'msvalidate.01', content: process.env.SITE_VERIFY_BING }])
    }
    if (process.env.SITE_VERIFY_BAIDU) {
      head.push(['meta', { name: 'baidu-site-verification', content: process.env.SITE_VERIFY_BAIDU }])
    }
    if (process.env.SITE_VERIFY_SHENMA) {
      head.push(['meta', { name: 'shenma-site-verification', content: process.env.SITE_VERIFY_SHENMA }])
    }

    // Semantic Schema.org JSON-LD graph
    if (!is404) {
      const graph: Record<string, unknown>[] = [
        {
          '@type': 'Organization',
          '@id': `${SITE_CONFIG.domain}/#organization`,
          name: 'clash梯子云（CLASH TIZIY）',
          url: `${SITE_CONFIG.domain}/`,
          logo: `${SITE_CONFIG.domain}/brand/logo.svg`,
          sameAs: [SITE_CONFIG.telegramUrl],
        },
        {
          '@type': 'WebSite',
          '@id': `${SITE_CONFIG.domain}/#website`,
          url: `${SITE_CONFIG.domain}/`,
          name: 'clash梯子云',
          alternateName: 'CLASH TIZIY',
          inLanguage: 'zh-CN',
          publisher: { '@id': `${SITE_CONFIG.domain}/#organization` },
        },
      ]

      const schemaType = fm.schemaType || 'WebPage'
      const pageNode: Record<string, unknown> = {
        '@type': schemaType,
        '@id': `${canonical}#webpage`,
        url: canonical,
        name: title,
        headline: title,
        description: desc,
        inLanguage: 'zh-CN',
        dateModified,
        isPartOf: { '@id': `${SITE_CONFIG.domain}/#website` },
        publisher: { '@id': `${SITE_CONFIG.domain}/#organization` },
      }
      if (schemaType === 'WebApplication') {
        pageNode.applicationCategory = 'UtilitiesApplication'
        pageNode.operatingSystem = 'All'
      }
      if (schemaType === 'TechArticle' || schemaType === 'Article') {
        pageNode.datePublished = dateModified
        pageNode.author = { '@id': `${SITE_CONFIG.domain}/#organization` }
      }
      graph.push(pageNode)

      const bc = buildBreadcrumbs(pageData.relativePath, fm.shortTitle || title)
      if (bc) graph.push(bc)

      if (Array.isArray(fm.faqs) && fm.faqs.length > 0) {
        graph.push({
          '@type': 'FAQPage',
          mainEntity: fm.faqs.map((item: { q: string; a: string }) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.a,
            },
          })),
        })
      }

      head.push([
        'script',
        { type: 'application/ld+json' },
        JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }),
      ])
    }

    return head
  },
})
