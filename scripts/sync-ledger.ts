import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

interface LedgerEntry {
  url: string
  title: string
  charCount: number
  faqCount: number
  reviewStatus: 'needs_human_review' | 'researched'
  reviewer: string | null
  reviewedAt: string | null
  contentSha256: string
}

const DOCS_DIR = path.join(process.cwd(), 'docs')

function walkMd(dir: string, acc: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (entry.name === '.vitepress' || entry.name === 'public') continue
      walkMd(full, acc)
    } else if (entry.name.endsWith('.md')) {
      acc.push(full)
    }
  }
  return acc
}

function main() {
  const mdFiles = walkMd(DOCS_DIR)
  const entries: LedgerEntry[] = []

  for (const full of mdFiles) {
    const rel = path.relative(DOCS_DIR, full).replace(/\\/g, '/')
    const url = rel === 'index.md' ? '/' : `/${rel.replace(/\/index\.md$/, '/').replace(/\.md$/, '/')}`
    const raw = fs.readFileSync(full, 'utf-8')
    const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)
    const fm = fmMatch ? fmMatch[1] : ''
    const body = fmMatch ? raw.slice(fmMatch[0].length) : raw
    const titleMatch = fm.match(/^title:\s*(.+)$/m)
    const title = titleMatch ? titleMatch[1].replace(/^["']|["']$/g, '').trim() : url
    const faqCount = (fm.match(/^\s+-\s+q:/gm) || []).length
    const charCount = body.replace(/\s+/g, '').length
    const sha = crypto.createHash('sha256').update(raw).digest('hex').slice(0, 16)

    entries.push({
      url,
      title,
      charCount,
      faqCount,
      reviewStatus: 'needs_human_review',
      reviewer: null,
      reviewedAt: null,
      contentSha256: sha,
    })
  }

  entries.sort((a, b) => a.url.localeCompare(b.url))
  const totalChars = entries.reduce((s, e) => s + e.charCount, 0)
  const totalFaqs = entries.reduce((s, e) => s + e.faqCount, 0)

  fs.mkdirSync(path.join(process.cwd(), 'audit'), { recursive: true })
  fs.writeFileSync(
    path.join(process.cwd(), 'audit/review-ledger.json'),
    JSON.stringify(
      {
        generatedAt: '2026-12-19',
        totalPages: entries.length,
        totalBodyChars: totalChars,
        totalFaqSchemaItems: totalFaqs,
        approvedCount: 0,
        needsHumanReviewCount: entries.length,
        note: '所有正文变更均重新计算 SHA-256 指纹并回到 needs_human_review；绝不伪造人工审核通过。',
        entries,
      },
      null,
      2
    )
  )

  console.log(`[sync-ledger] Synced ${entries.length} pages, ${totalChars} total body chars, ${totalFaqs} FAQ items.`)
}

main()
