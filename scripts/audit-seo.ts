import fs from 'node:fs'
import path from 'node:path'
import { SITE_CONFIG } from '../data/site-config'

const IS_INDEXABLE = process.env.INDEXABLE !== 'false'
const DIST_DIR = path.join(process.cwd(), 'docs/.vitepress/dist')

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

function stripTags(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

function main() {
  if (!fs.existsSync(DIST_DIR)) {
    throw new Error('Missing docs/.vitepress/dist. Run npm run build first.')
  }

  const htmlFiles = walkHtml(DIST_DIR)
  const errors: string[] = []
  const warnings: string[] = []
  const titleMap = new Map<string, string[]>()
  const descMap = new Map<string, string[]>()
  const knownRoutes = new Set<string>()

  for (const f of htmlFiles) {
    const rel = path.relative(DIST_DIR, f).replace(/\\/g, '/')
    if (rel === '404.html') continue
    if (rel === 'index.html') knownRoutes.add('/')
    else if (rel.endsWith('/index.html')) knownRoutes.add(`/${rel.slice(0, -'index.html'.length)}`)
    else knownRoutes.add(`/${rel.replace(/\.html$/, '/')}`)
  }

  let faqTotalChecked = 0
  let faqMismatchCount = 0
  let unparsedBoldPages = 0
  let duplicateH2Pages = 0
  let brokenInternalLinks = 0
  let missingImgDims = 0

  for (const file of htmlFiles) {
    const rel = path.relative(DIST_DIR, file).replace(/\\/g, '/')
    const html = fs.readFileSync(file, 'utf-8')
    const is404 = rel === '404.html'

    // 1. Robots meta check
    const robotsMatch = html.match(/<meta[^>]+name="robots"[^>]+content="([^"]+)"/i)
    const robotsVal = robotsMatch ? robotsMatch[1].toLowerCase().replace(/\s+/g, '') : ''
    if (is404) {
      if (robotsVal !== 'noindex,nofollow') {
        errors.push(`[404] 404.html must emit noindex,nofollow; got "${robotsVal}"`)
      }
      continue
    }

    const expectedRobots = IS_INDEXABLE ? 'index,follow' : 'noindex,nofollow'
    if (robotsVal !== expectedRobots) {
      errors.push(`[robots] ${rel}: expected "${expectedRobots}", got "${robotsVal}"`)
    }

    // 2. Unique Title & Description
    const titleMatch = html.match(/<title>([^<]+)<\/title>/i)
    const title = titleMatch ? titleMatch[1].trim() : ''
    if (!title) errors.push(`[title] ${rel}: missing <title>`)
    else titleMap.set(title, [...(titleMap.get(title) || []), rel])

    const descMatch = html.match(/<meta[^>]+name="description"[^>]+content="([^"]*)"/i)
    const desc = descMatch ? descMatch[1].trim() : ''
    if (!desc) errors.push(`[desc] ${rel}: missing meta description`)
    else if (desc.length < 40) errors.push(`[desc-short] ${rel}: meta description truncated (${desc.length} chars): "${desc}"`)
    else descMap.set(desc, [...(descMap.get(desc) || []), rel])

    // 3. Canonical check
    const canonMatch = html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i)
    if (!canonMatch || !canonMatch[1].startsWith(SITE_CONFIG.domain)) {
      errors.push(`[canonical] ${rel}: invalid or missing canonical`)
    }

    // 4. Single H1 & Zero Duplicate H2 inside <main>
    const mainMatch = html.match(/<main[\s\S]*?<\/main>/i)
    const mainHtml = mainMatch ? mainMatch[0] : html
    const h1Matches = mainHtml.match(/<h1[\s>]/gi) || []
    if (h1Matches.length !== 1) {
      errors.push(`[h1] ${rel}: expected exactly 1 <h1> in main, got ${h1Matches.length}`)
    }

    const h2Texts: string[] = []
    for (const m of mainHtml.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)) {
      const t = stripTags(m[1])
      if (t) h2Texts.push(t)
    }
    const h2Seen = new Set<string>()
    for (const t of h2Texts) {
      if (h2Seen.has(t)) {
        duplicateH2Pages++
        errors.push(`[h2-dup] ${rel}: duplicate <h2> "${t}"`)
      }
      h2Seen.add(t)
    }

    // 5. Unparsed ** bold check in visible main text
    const plainMain = stripTags(mainHtml)
    if (plainMain.includes('**')) {
      unparsedBoldPages++
      errors.push(`[unparsed-bold] ${rel}: found raw "**" in visible text`)
    }

    // 6. ISO timestamp leak check (T00:00:00.000Z)
    if (plainMain.includes('T00:00:00.000Z')) {
      errors.push(`[date-format] ${rel}: leaked raw ISO T00:00:00.000Z in visible UI`)
    }

    // 7. JSON-LD validation + Verbatim FAQPage vs visible <h3> sync
    const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i)
    if (!ldMatch) {
      errors.push(`[json-ld] ${rel}: missing JSON-LD`)
    } else {
      try {
        const parsed = JSON.parse(ldMatch[1])
        const graph = Array.isArray(parsed['@graph']) ? parsed['@graph'] : [parsed]
        for (const node of graph) {
          if (node['@type'] === 'AggregateRating') {
            errors.push(`[schema] ${rel}: forbidden fabricated AggregateRating detected`)
          }
          if (node['@type'] === 'FAQPage' && Array.isArray(node.mainEntity)) {
            const visibleH3s = new Set<string>()
            for (const m of mainHtml.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>/gi)) {
              visibleH3s.add(stripTags(m[1]).replace(/\u200b/g, '').trim())
            }
            for (const qa of node.mainEntity) {
              faqTotalChecked++
              const qText = String(qa.name || '').trim()
              if (!visibleH3s.has(qText)) {
                faqMismatchCount++
                errors.push(`[faq-sync] ${rel}: FAQPage Q not found verbatim in <h3>: "${qText}"`)
              }
            }
          }
        }
      } catch (e) {
        errors.push(`[json-ld] ${rel}: invalid JSON-LD (${String(e)})`)
      }
    }

    // 8. Check images have explicit width and height
    for (const img of mainHtml.matchAll(/<img\b[^>]*>/gi)) {
      const tag = img[0]
      if (!/\bwidth=/.test(tag) || !/\bheight=/.test(tag)) {
        missingImgDims++
        errors.push(`[img-dims] ${rel}: <img> missing explicit width/height: ${tag.slice(0, 90)}`)
      }
    }

    // 9. Check external links have rel="noopener" & internal links resolve
    for (const a of mainHtml.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/gi)) {
      const tag = a[0]
      const href = a[1]
      if (/^https?:\/\//i.test(href) && !href.startsWith(SITE_CONFIG.domain)) {
        if (!/rel="[^"]*noopener/i.test(tag)) {
          errors.push(`[ext-rel] ${rel}: external link missing noopener: ${href}`)
        }
        if (href.includes('gsyvipaff.com') || href.includes('aff.com') || href.includes('aff.cc')) {
          if (!/rel="[^"]*sponsored/i.test(tag) || !/rel="[^"]*nofollow/i.test(tag)) {
            errors.push(`[aff-rel] ${rel}: affiliate link missing nofollow sponsored: ${href}`)
          }
        }
      } else if (href.startsWith('/') && !href.startsWith('//') && !href.startsWith('/evidence/') && !href.startsWith('/brand/')) {
        const cleanHref = href.split('#')[0].split('?')[0]
        const norm = cleanHref.endsWith('/') ? cleanHref : `${cleanHref}/`
        if (!knownRoutes.has(norm)) {
          brokenInternalLinks++
          errors.push(`[broken-link] ${rel}: broken internal link "${href}"`)
        }
      }
    }
  }

  for (const [t, pages] of titleMap.entries()) {
    if (pages.length > 1) errors.push(`[dup-title] Duplicate title "${t}" on ${pages.join(', ')}`)
  }
  for (const [d, pages] of descMap.entries()) {
    if (pages.length > 1) errors.push(`[dup-desc] Duplicate description on ${pages.join(', ')}`)
  }

  // Verify robots.txt & sitemap.xml
  const robotsTxt = fs.readFileSync(path.join(DIST_DIR, 'robots.txt'), 'utf-8')
  if (IS_INDEXABLE) {
    if (!robotsTxt.includes('Allow: /') || !robotsTxt.includes(`Sitemap: ${SITE_CONFIG.domain}/sitemap.xml`)) {
      errors.push('[robots.txt] Production robots.txt missing Allow: / or Sitemap URL')
    }
  } else if (!robotsTxt.includes('Disallow: /')) {
    errors.push('[robots.txt] Non-indexable robots.txt missing Disallow: /')
  }

  const report = {
    generatedAt: '2026-12-19',
    indexableMode: IS_INDEXABLE,
    pagesAudited: htmlFiles.length - 1,
    faqTotalChecked,
    faqMismatchCount,
    unparsedBoldPages,
    duplicateH2Pages,
    brokenInternalLinks,
    missingImgDims,
    errorCount: errors.length,
    warningCount: warnings.length,
    errors,
    warnings,
  }

  fs.mkdirSync(path.join(process.cwd(), 'reports'), { recursive: true })
  fs.writeFileSync(path.join(process.cwd(), 'reports/seo-audit.json'), JSON.stringify(report, null, 2))

  if (errors.length > 0) {
    console.error(`[audit:seo] FAILED with ${errors.length} errors:`)
    errors.slice(0, 30).forEach((e) => console.error('  -', e))
    process.exit(1)
  }

  console.log(
    `[audit:seo] PASS — ${report.pagesAudited} pages audited, 0 errors, ${faqTotalChecked} FAQPage QAs synced verbatim (0 mismatches), 0 unparsed **, 0 duplicate H2, 0 broken internal links.`
  )
}

main()
