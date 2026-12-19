import { execSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { SITE_CONFIG } from '../data/site-config'

const IS_INDEXABLE = process.env.INDEXABLE !== 'false'
const REPO_ROOT = process.cwd()
const DIST_DIR = path.join(REPO_ROOT, 'docs/.vitepress/dist')
const DOCS_DIR = path.join(REPO_ROOT, 'docs')

function walkHtml(dir: string, acc: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (entry.name === 'assets' || entry.name === 'pagefind') continue
      walkHtml(full, acc)
    } else if (entry.name.endsWith('.html')) {
      acc.push(full)
    }
  }
  return acc
}

function htmlFileToUrlPath(fullPath: string): string {
  const rel = path.relative(DIST_DIR, fullPath).replace(/\\/g, '/')
  if (rel === 'index.html') return '/'
  if (rel.endsWith('/index.html')) return `/${rel.slice(0, -'index.html'.length)}`
  return `/${rel.replace(/\.html$/, '/')}`
}

function extractMetaDate(html: string): string {
  const m = html.match(/"dateModified":"(\d{4}-\d{2}-\d{2})"/)
  return m ? m[1] : '2026-12-19'
}

function extractTitle(html: string): string {
  const m = html.match(/<title>([^<]+)<\/title>/i)
  return m ? m[1].trim() : 'clash梯子云'
}

function extractDesc(html: string): string {
  const m = html.match(/<meta name="description" content="([^"]*)"/i)
  return m ? m[1].trim() : ''
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function main() {
  if (!fs.existsSync(DIST_DIR)) {
    throw new Error('Build output docs/.vitepress/dist does not exist!')
  }

  // 1. Write robots.txt to BOTH docs/public/robots.txt and dist/robots.txt
  const robotsTxt = IS_INDEXABLE
    ? `User-agent: *\nAllow: /\n\nSitemap: ${SITE_CONFIG.domain}/sitemap.xml\n`
    : `User-agent: *\nDisallow: /\n`
  fs.writeFileSync(path.join(DOCS_DIR, 'public/robots.txt'), robotsTxt, 'utf-8')
  fs.writeFileSync(path.join(DIST_DIR, 'robots.txt'), robotsTxt, 'utf-8')

  // 2. Scan built HTML pages and emit sitemap.xml with real per-URL lastmod
  const htmlFiles = walkHtml(DIST_DIR)
  const candidates: Array<{ url: string; lastmod: string; title: string; description: string; indexable: boolean }> = []

  for (const file of htmlFiles) {
    const baseName = path.basename(file)
    if (baseName === '404.html') continue
    const html = fs.readFileSync(file, 'utf-8')
    const urlPath = htmlFileToUrlPath(file)
    if (urlPath === '/search/') continue
    const hasNoindex = /<meta[^>]+name="robots"[^>]+noindex/i.test(html)
    candidates.push({
      url: `${SITE_CONFIG.domain}${urlPath}`,
      lastmod: extractMetaDate(html),
      title: extractTitle(html),
      description: extractDesc(html),
      indexable: !hasNoindex,
    })
  }

  candidates.sort((a, b) => a.url.localeCompare(b.url))

  // Save candidate sitemap list to audit/
  fs.mkdirSync(path.join(REPO_ROOT, 'audit'), { recursive: true })
  fs.writeFileSync(
    path.join(REPO_ROOT, 'audit/sitemap-candidates.json'),
    JSON.stringify({ generatedAt: '2026-12-19', indexableMode: IS_INDEXABLE, total: candidates.length, urls: candidates }, null, 2)
  )

  const sitemapUrls = IS_INDEXABLE ? candidates.filter((c) => c.indexable) : []
  const sitemapXml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    sitemapUrls
      .map(
        (u) =>
          `  <url>\n    <loc>${escapeXml(u.url)}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n  </url>`
      )
      .join('\n') +
    `\n</urlset>\n`
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf-8')

  // 3. Emit RSS 2.0 feed for key research & flagship brand pages
  const rssItems = candidates
    .filter((c) => c.url.includes('/brands/guangsuyun/') || c.url.includes('/lab/') || c.url.includes('/plans/'))
    .slice(0, 20)
  const rssXml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<rss version="2.0">\n` +
    `  <channel>\n` +
    `    <title>clash梯子云（CLASH TIZIY）研究更新</title>\n` +
    `    <link>${SITE_CONFIG.domain}/</link>\n` +
    `    <description>独立中文 Clash 订阅选购、机场套餐数据库与消费决策研究</description>\n` +
    `    <language>zh-CN</language>\n` +
    rssItems
      .map(
        (i) =>
          `    <item>\n      <title>${escapeXml(i.title)}</title>\n      <link>${escapeXml(i.url)}</link>\n      <guid>${escapeXml(i.url)}</guid>\n      <pubDate>${new Date(`${i.lastmod}T08:00:00+08:00`).toUTCString()}</pubDate>\n      <description>${escapeXml(i.description)}</description>\n    </item>`
      )
      .join('\n') +
    `\n  </channel>\n</rss>\n`
  fs.writeFileSync(path.join(DIST_DIR, 'rss.xml'), rssXml, 'utf-8')

  // 3.5 Emit llms.txt (GEO / AI Search Discovery standard)
  const groupBucket = (u: string) => {
    if (u === `${SITE_CONFIG.domain}/`) return '首页'
    if (u.includes('/plans/')) return '选套餐与消费决策工具'
    if (u.includes('/brands/')) return '机场品牌档案（34 家）'
    if (u.includes('/clients/')) return '代理客户端知识库（28 款）'
    if (u.includes('/guide/')) return '使用指南与故障排查'
    if (u.includes('/lab/')) return '原创数据研究与实测证据'
    if (u.includes('/ai/') || u.includes('/resources/')) return 'AI 工具、短剧制作与免费资源'
    return '站务与透明度'
  }
  const bucketMap = new Map<string, typeof candidates>()
  for (const c of candidates) {
    const g = groupBucket(c.url)
    bucketMap.set(g, [...(bucketMap.get(g) || []), c])
  }
  const llmsSections = Array.from(bucketMap.entries())
    .map(
      ([groupName, list]) =>
        `## ${groupName}\n\n` +
        list.map((c) => `- [${c.title}](${c.url}): ${c.description || c.title}`).join('\n')
    )
    .join('\n\n')

  const llmsTxt = `# clash梯子云（CLASH TIZIY）\n\n> 独立中文 Clash 订阅选购、机场套餐数据库、客户端兼容性与消费决策研究平台（${SITE_CONFIG.domain}）。核心主张：选机场，先算清流量。\n\n- 品牌防混淆声明：${SITE_CONFIG.brandDisambiguationNote}\n- 商业与客观分离：15 家商业展示序与智能套餐匹配器、客观价格排行榜严格隔离，推广链接含商业披露。\n- 核实数据规模：34 家机场品牌（含 4 家历史档案隔离）、231 条原始含价格套餐记录（122 条现行可比）、24 张 2026 原始测速/解锁证据图、28 款归并客户端、45 份 AI 工具、48 份免费资源、40 款 AI 短剧工具。\n- 核心量化发现：首付 ≤ ¥100 常规在售月重置年付套餐在 ≥60GB/月有 8 档，≥61GB/月仅剩 1 档（光速云轻量版 ¥99/69GB），≥70GB/月为 0 档。\n\n${llmsSections}\n`
  fs.writeFileSync(path.join(DOCS_DIR, 'public/llms.txt'), llmsTxt, 'utf-8')
  fs.writeFileSync(path.join(DIST_DIR, 'llms.txt'), llmsTxt, 'utf-8')

  // 4. Generate Pagefind Chinese full-text search index
  console.log('[postbuild] Running Pagefind Chinese indexer...')
  execSync('npx pagefind --site docs/.vitepress/dist --force-language zh', {
    stdio: 'inherit',
  })

  console.log(
    `[postbuild] Done! indexable=${IS_INDEXABLE}, sitemap URLs=${sitemapUrls.length}, RSS items=${rssItems.length}`
  )
}

main()
