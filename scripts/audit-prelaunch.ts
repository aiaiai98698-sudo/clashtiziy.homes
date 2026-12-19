import fs from 'node:fs'
import path from 'node:path'
import { SITE_CONFIG } from '../data/site-config'

const REPO_ROOT = process.cwd()
const DIST_DIR = path.join(REPO_ROOT, 'docs/.vitepress/dist')

function walkFiles(dir: string, acc: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (['node_modules', '.git', 'cache'].includes(entry.name)) continue
      walkFiles(full, acc)
    } else {
      acc.push(full)
    }
  }
  return acc
}

function main() {
  const errors: string[] = []

  // 1. Cloudflare Pages & Apache deployment artifacts
  const nodeVerPath = path.join(REPO_ROOT, '.node-version')
  if (!fs.existsSync(nodeVerPath) || fs.readFileSync(nodeVerPath, 'utf-8').trim() !== '22') {
    errors.push('.node-version must exist and equal "22"')
  }

  const headersPath = path.join(DIST_DIR, '_headers')
  if (!fs.existsSync(headersPath)) {
    errors.push('Missing docs/.vitepress/dist/_headers')
  } else {
    const h = fs.readFileSync(headersPath, 'utf-8')
    if (/X-Robots-Tag:\s*noindex/i.test(h)) {
      errors.push('_headers must NEVER contain X-Robots-Tag: noindex in production')
    }
  }

  const htaccessPath = path.join(DIST_DIR, '.htaccess')
  if (!fs.existsSync(htaccessPath)) {
    errors.push('Missing docs/.vitepress/dist/.htaccess for Apache static deployment')
  }

  // 2. Pagefind search index exists
  if (!fs.existsSync(path.join(DIST_DIR, 'pagefind/pagefind.js'))) {
    errors.push('Missing Pagefind bundle at docs/.vitepress/dist/pagefind/pagefind.js')
  }

  // 3. No sensitive / raw source files leaked into public dist
  const distFiles = walkFiles(DIST_DIR)
  for (const df of distFiles) {
    const rel = path.relative(DIST_DIR, df)
    const isIndexNowKeyFile = /^[0-9a-f]{32}\.txt$/.test(rel)
    if (rel.endsWith('.txt') && rel !== 'robots.txt' && rel !== 'llms.txt' && !isIndexNowKeyFile) {
      errors.push(`Unexpected TXT file inside public dist: ${rel}`)
    }
    if (rel.includes('review-ledger') || rel.includes('affiliate-links')) {
      errors.push(`Internal audit/config file leaked into dist: ${rel}`)
    }
  }

  // 4. Zero machine-local absolute home paths anywhere in repo source/scripts/docs/data/reports
  const localPathPattern = new RegExp(`/${'Users'}/[A-Za-z0-9._-]+/`)
  const scanRoots = ['docs', 'data', 'scripts', 'tests', 'deploy', 'audit']
  for (const r of scanRoots) {
    const p = path.join(REPO_ROOT, r)
    if (!fs.existsSync(p)) continue
    for (const f of walkFiles(p)) {
      if (f.includes(`${path.sep}dist${path.sep}`) || f.includes(`${path.sep}cache${path.sep}`)) continue
      if (/\.(webp|png|jpg|jpeg|svg|wasm)$/i.test(f)) continue
      const content = fs.readFileSync(f, 'utf-8')
      if (localPathPattern.test(content)) {
        errors.push(`Machine-local absolute path leaked into ${path.relative(REPO_ROOT, f)}`)
      }
    }
  }

  // 5. Verify Guangsuyun exact affiliate URL exists verbatim in built Guangsuyun HTML
  const gsyHtmlPath = path.join(DIST_DIR, 'brands/guangsuyun/index.html')
  if (!fs.existsSync(gsyHtmlPath)) {
    errors.push('Missing built docs/.vitepress/dist/brands/guangsuyun/index.html')
  } else {
    const gsyHtml = fs.readFileSync(gsyHtmlPath, 'utf-8')
    if (!gsyHtml.includes(SITE_CONFIG.leadAffiliateUrl)) {
      errors.push(`Built Guangsuyun page does not contain exact affiliate URL: ${SITE_CONFIG.leadAffiliateUrl}`)
    }
  }

  const report = {
    generatedAt: '2026-12-19',
    indexableDefault: process.env.INDEXABLE !== 'false',
    distFilesCount: distFiles.length,
    errorCount: errors.length,
    errors,
  }

  fs.mkdirSync(path.join(REPO_ROOT, 'reports'), { recursive: true })
  fs.writeFileSync(path.join(REPO_ROOT, 'reports/prelaunch-audit.json'), JSON.stringify(report, null, 2))

  if (errors.length > 0) {
    console.error(`[audit:prelaunch] FAILED with ${errors.length} errors:`)
    errors.forEach((e) => console.error('  -', e))
    process.exit(1)
  }

  console.log(`[audit:prelaunch] PASS — ${distFiles.length} static dist files verified, zero leaked paths/secrets, Pagefind + _headers + .htaccess + exact affiliate URL verified.`)
}

main()
