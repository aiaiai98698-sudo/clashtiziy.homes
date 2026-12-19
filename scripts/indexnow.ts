import fs from 'node:fs'
import path from 'node:path'
import { SITE_CONFIG } from '../data/site-config'

const isDryRun = !process.argv.includes('--submit')
const indexable = process.env.INDEXABLE !== 'false'

async function main() {
  const candidatesPath = path.join(process.cwd(), 'audit/sitemap-candidates.json')
  if (!fs.existsSync(candidatesPath)) {
    console.error('Missing audit/sitemap-candidates.json. Run npm run build first.')
    process.exit(1)
  }
  const data = JSON.parse(fs.readFileSync(candidatesPath, 'utf-8')) as {
    urls: Array<{ url: string; indexable: boolean }>
  }
  const urlList = data.urls.filter((u) => u.indexable).map((u) => u.url)

  const key = process.env.INDEXNOW_KEY || ''
  const payload = {
    host: SITE_CONFIG.hostname,
    key: key ? '<configured-from-env>' : '<unset>',
    keyLocation: key ? `${SITE_CONFIG.domain}/${key}.txt` : '<unset>',
    urlList,
  }

  if (isDryRun || !indexable) {
    console.log('[indexnow] DRY-RUN MODE (no external request sent):')
    console.log(JSON.stringify({ ...payload, urlCount: urlList.length, sampleUrls: urlList.slice(0, 5) }, null, 2))
    return
  }

  if (!key) {
    console.error('INDEXNOW_KEY env variable is required for --submit mode.')
    process.exit(1)
  }

  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: SITE_CONFIG.hostname,
      key,
      keyLocation: `${SITE_CONFIG.domain}/${key}.txt`,
      urlList,
    }),
  })
  console.log(`[indexnow] Submitted ${urlList.length} URLs, HTTP status: ${res.status}`)
}

main()
