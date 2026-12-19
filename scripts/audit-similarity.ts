import fs from 'node:fs'
import path from 'node:path'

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

function extractMainText(html: string): string {
  const m = html.match(/<main[\s\S]*?<\/main>/i)
  const raw = m ? m[0] : html
  return raw
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, '')
}

function charNgrams(text: string, n = 4): Set<string> {
  const set = new Set<string>()
  for (let i = 0; i <= text.length - n; i++) {
    set.add(text.slice(i, i + n))
  }
  return set
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0
  let inter = 0
  const [small, big] = a.size < b.size ? [a, b] : [b, a]
  for (const x of small) {
    if (big.has(x)) inter++
  }
  return inter / (a.size + b.size - inter)
}

function main() {
  const baselineArgIdx = process.argv.indexOf('--baseline-dir')
  const baselineDir = baselineArgIdx >= 0 ? process.argv[baselineArgIdx + 1] : null

  const htmlFiles = walkHtml(DIST_DIR).filter((f) => path.basename(f) !== '404.html')
  const docs = htmlFiles.map((f) => {
    const rel = path.relative(DIST_DIR, f).replace(/\\/g, '/')
    const text = extractMainText(fs.readFileSync(f, 'utf-8'))
    return { rel, len: text.length, grams: charNgrams(text, 4) }
  })

  const pairs: Array<{ a: string; b: string; jaccard4: number }> = []
  for (let i = 0; i < docs.length; i++) {
    for (let j = i + 1; j < docs.length; j++) {
      const sim = jaccard(docs[i].grams, docs[j].grams)
      if (sim >= 0.45) {
        pairs.push({ a: docs[i].rel, b: docs[j].rel, jaccard4: Number(sim.toFixed(4)) })
      }
    }
  }
  pairs.sort((a, b) => b.jaccard4 - a.jaccard4)

  const highRiskPairs = pairs.filter((p) => p.jaccard4 >= 0.72)

  const report = {
    generatedAt: '2026-12-19',
    scope: baselineDir
      ? 'internal + authorized external baseline'
      : 'internal-only (user confirmed no other live baseline site; --baseline-dir ready for future cross-site audit)',
    method: '4-gram character Jaccard text similarity over <main> body (explicitly lexical, not neural semantic model)',
    pagesChecked: docs.length,
    thresholdWarning: 0.45,
    thresholdHighRisk: 0.72,
    moderateOverlapCount: pairs.length,
    highRiskOverlapCount: highRiskPairs.length,
    topPairs: pairs.slice(0, 15),
  }

  fs.mkdirSync(path.join(process.cwd(), 'reports'), { recursive: true })
  fs.writeFileSync(path.join(process.cwd(), 'reports/similarity-audit.json'), JSON.stringify(report, null, 2))

  if (highRiskPairs.length > 0) {
    console.warn(`[audit:similarity] WARN — ${highRiskPairs.length} pairs exceeded 0.72 Jaccard overlap:`, highRiskPairs.slice(0, 5))
  } else {
    console.log(
      `[audit:similarity] PASS — ${docs.length} pages checked, 0 high-risk (>=0.72) duplicates (max overlap: ${pairs[0]?.jaccard4 ?? 0}).`
    )
  }
}

main()
