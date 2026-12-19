import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

interface EvidenceOutput {
  id: string
  brandName: string
  brandSlug: string
  category: 'speedtest' | 'unlock' | 'mixed_speed_unlock'
  batch: string
  observedAt: string
  timezone: string
  protocolDisplayed: string
  toolFamily: string
  testEnvironment: string
  dateConfidence: string
  inManifest: boolean
  publicPath: string
  width: number
  height: number
  sourceFileName: string
  limitations: string[]
  summary: string
}

const BRAND_NAME_TO_SLUG: Record<string, string> = {
  '光速云': 'guangsuyun',
  '暮光加速': 'twilight',
  '飞猫云': 'flycat',
  '微风': 'breezenet',
  '微风网络': 'breezenet',
  '大佬云': 'dalaoyun',
  '星岛梦': 'xingdaomeng',
  '极连云': 'jilianyun',
  '速界': 'speedworld',
  '隐形人': 'invisible',
  'U1S1': 'u1s1',
  '唯兔云': 'weitu',
  '光年梯': 'guangnianti',
  '快狸': 'kuaili',
  '二猫云': 'ermaoyun',
  'Roxi': 'roxi',
  '小明 Cloud': 'xiaoming-cloud',
  '无忧链接': 'worryfree',
  'Firefly': 'firefly',
  '宇宙云': 'yuzoucloud',
  '灵猫网络': 'civetnet',
  '一翻云': 'yifanyun',
  'SOGO云': 'sogoyun',
  '可信云': 'kexinyun',
  '闪跃': 'flashleap',
  '全球云': 'globalcloud',
  '闪电鼠': 'shandianshu',
  '云界线': 'yunjiexian',
  '榴莲云': 'liulianyun',
  '神行加速': 'shenxing',
  '环球梯': 'huanqiuti',
  '梯子云': 'tiziyun',
  '灵动云': 'lingdongcloud',
  '浪网': 'wavenet',
  '边缘节点': 'edgenova',
}

function getArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag)
  return idx >= 0 ? process.argv[idx + 1] : undefined
}

async function main() {
  const repoRoot = process.cwd()
  const heroSrc = getArg('--hero')
  const gsyDir = getArg('--gsy-dir')
  const speedtestDir = getArg('--speedtest-dir')

  const brandDir = path.join(repoRoot, 'docs/public/brand')
  const evidenceOutDir = path.join(repoRoot, 'docs/public/evidence')
  const dataEvidenceDir = path.join(repoRoot, 'data/evidence')
  fs.mkdirSync(brandDir, { recursive: true })
  fs.mkdirSync(evidenceOutDir, { recursive: true })
  fs.mkdirSync(dataEvidenceDir, { recursive: true })

  // 1. Convert Hero illustration to crisp WebP (desktop 1440w + mobile 800w)
  if (heroSrc && fs.existsSync(heroSrc)) {
    const heroOut = path.join(brandDir, 'hero-paperplane.webp')
    const meta = await sharp(heroSrc)
      .resize({ width: 1440, withoutEnlargement: true })
      .webp({ quality: 88, effort: 5 })
      .toFile(heroOut)
    console.log(`Hero WebP generated: ${meta.width}x${meta.height}, ${Math.round(meta.size / 1024)}KB`)
  }

  const evidenceItems: EvidenceOutput[] = []

  // 2. Process Guangsuyun 5 test & unlock screenshots (2026-08-19)
  const gsyMetaMap: Record<string, Omit<EvidenceOutput, 'publicPath' | 'width' | 'height' | 'sourceFileName'>> = {
    'photo_2026-08-19_12-13-01.jpg': {
      id: 'ev-gsy-20260819-telecom',
      brandName: '光速云',
      brandSlug: 'guangsuyun',
      category: 'mixed_speed_unlock',
      batch: 'guangsuyun-2026-08-19',
      observedAt: '2026-08-19',
      timezone: 'Asia/Shanghai',
      protocolDisplayed: 'Shadowsocks',
      toolFamily: 'MiaoKo 主端 4.3.3 (697) / 喵速 SC-2.3.1',
      testEnvironment: '长沙电信 2Gbps 后端，6 线程，62/62 节点',
      dateConfidence: 'file-timestamp-2026-08-19',
      inManifest: true,
      limitations: [
        '单次多线程测速与脚本解锁快照，不代表全天候或长期稳定速度',
        '香港专线节点在本次快照中 OpenAI 显示“仅APP(HK)”，Gemini 多节点显示失败（新加坡与马来西亚部分节点显示解锁）',
        '欧洲个别节点（如德国01）存在 4.32KB/s 极低速记录，原始结果完整保留',
      ],
      summary: '光速云长沙电信 2Gbps 6 线程 62 节点测速与流媒体/AI 解锁快照：日本09 均值 49.38MB/s、新加坡05 均值 42.75MB/s 且显示解锁 Gemini/OpenAI/Netflix/Disney+，香港专线均值约 35–42MB/s。',
    },
    'photo_2026-08-19_12-13-50.jpg': {
      id: 'ev-gsy-20260819-cmcc',
      brandName: '光速云',
      brandSlug: 'guangsuyun',
      category: 'mixed_speed_unlock',
      batch: 'guangsuyun-2026-08-19',
      observedAt: '2026-08-19',
      timezone: 'Asia/Shanghai',
      protocolDisplayed: 'Shadowsocks',
      toolFamily: 'MiaoKo 主端 4.3.3 (697) / 喵速 SC-2.3.1',
      testEnvironment: '广西移动 2Gbps 后端，6 线程，62/62 节点',
      dateConfidence: 'file-timestamp-2026-08-19',
      inManifest: true,
      limitations: [
        '单次快照仅反映该移动测试后端与时间点表现，不代表全国移动宽带一致结果',
        '部分节点（如台湾节点）Disney+ 显示失败，德国01 均值 43.08KB/s',
      ],
      summary: '光速云广西移动 2Gbps 6 线程 62 节点测速与解锁快照：新加坡01 均值 53.12MB/s、日本01 均值 52.89MB/s、香港专线19 均值 52.04MB/s。',
    },
    'photo_2026-08-19_12-13-58.jpg': {
      id: 'ev-gsy-20260819-unicom',
      brandName: '光速云',
      brandSlug: 'guangsuyun',
      category: 'mixed_speed_unlock',
      batch: 'guangsuyun-2026-08-19',
      observedAt: '2026-08-19',
      timezone: 'Asia/Shanghai',
      protocolDisplayed: 'Shadowsocks',
      toolFamily: 'MiaoKo 主端 4.3.3 (697) / 喵速 SC-2.3.1',
      testEnvironment: '河北联通 2Gbps 后端，6 线程，62/62 节点',
      dateConfidence: 'file-timestamp-2026-08-19',
      inManifest: true,
      limitations: [
        '河北联通后端 HTTPS 延迟整体高于南方电信/移动样本，美国与部分欧洲节点延迟较高',
        '单次测试快照不可外推为所有北方联通宽带长期体验',
      ],
      summary: '光速云河北联通 2Gbps 6 线程 62 节点测速与解锁快照：新加坡01 均值 41.85MB/s、台湾03 均值 37.49MB/s、香港专线07 均值 35.93MB/s。',
    },
    'photo_2026-08-19_12-18-40.jpg': {
      id: 'ev-gsy-20260819-vless-unlock',
      brandName: '光速云',
      brandSlug: 'guangsuyun',
      category: 'unlock',
      batch: 'guangsuyun-2026-08-19',
      observedAt: '2026-08-19',
      timezone: 'Asia/Shanghai',
      protocolDisplayed: 'VLESS / AnyTLS',
      toolFamily: 'MiaoKo 主端 4.3.3 (696) / 喵速 4.7.0 (A14-1)',
      testEnvironment: '珠海联通 9Gbps 单线程，70/70 节点基础流媒体与 OpenAI 检测',
      dateConfidence: 'file-timestamp-2026-08-19',
      inManifest: true,
      limitations: [
        '新加坡与台湾部分节点在本次快照中 YouTube 标示“送中(CN)”，日本节点 Abema 显示失败',
        '部分节点 TikTok 显示失败或 N/A，AnyTLS 电信节点多项检测为 N/A',
        '脚本检测不等于真实账号长期无风控可用',
      ],
      summary: '光速云 VLESS/AnyTLS 70 节点流媒体与 AI 解锁快照：覆盖 YouTube、Netflix、Disney+、Bilibili、TikTok、DAZN、Abema、巴哈姆特、OpenAI 与 Steam 货币区识别。',
    },
    'photo_2026-08-19_12-20-10.jpg': {
      id: 'ev-gsy-20260819-vless-speed',
      brandName: '光速云',
      brandSlug: 'guangsuyun',
      category: 'speedtest',
      batch: 'guangsuyun-2026-08-19',
      observedAt: '2026-08-19',
      timezone: 'Asia/Shanghai',
      protocolDisplayed: 'VLESS',
      toolFamily: 'MiaoKo 主端 4.3.3 (696) / 喵速 4.7.0 (A14-1)',
      testEnvironment: '珠海联通 9Gbps 单线程（展示 60/70 节点）',
      dateConfidence: 'file-timestamp-2026-08-19',
      inManifest: true,
      limitations: [
        '测试端为 9Gbps 高速机房后端，普通家庭千兆/百兆宽带实际吞吐量受本地接入上限制约',
        '美国02 节点出现 1.60KB/s 异常低速记录，原始结果完整保留未删减',
      ],
      summary: '光速云 VLESS 单线程速度快照：香港多节点均值 375–424MB/s（FullCone），新加坡均值 219–315MB/s，美国多数节点 313–370MB/s（美国02 异常为 1.60KB/s）。',
    },
  }

  if (gsyDir && fs.existsSync(gsyDir)) {
    for (const [fileName, meta] of Object.entries(gsyMetaMap)) {
      const fullSrc = path.join(gsyDir, fileName)
      if (!fs.existsSync(fullSrc)) continue
      const outName = `${meta.id}.webp`
      const outPath = path.join(evidenceOutDir, outName)
      const info = await sharp(fullSrc)
        .resize({ width: 1200, withoutEnlargement: true })
        .webp({ quality: 84, effort: 4 })
        .toFile(outPath)
      evidenceItems.push({
        ...meta,
        publicPath: `/evidence/${outName}`,
        width: info.width,
        height: info.height,
        sourceFileName: fileName,
      })
    }
  }

  // 3. Process 16-brand speedtest manifest + 3 extra files
  if (speedtestDir && fs.existsSync(speedtestDir)) {
    const manifestPath = path.join(speedtestDir, 'speedtest-manifest.json')
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'))
    const commonLimits = [
      '2026-08-11 单日不同时间点快照，并非同一时刻受控横向测速排名',
      '仅代表截图所示后端与线程条件下的节点测速，不证明 AI/流媒体解锁或长期稳定性',
      '图中可能包含 0B、KB 级异常节点或 UDP Unknown 记录，原始截图不做删改',
    ]

    for (const asset of manifest.assets) {
      const fullSrc = path.join(speedtestDir, asset.file)
      if (!fs.existsSync(fullSrc)) continue
      const slug = BRAND_NAME_TO_SLUG[asset.brand] ?? asset.brand.toLowerCase()
      const id = `ev-speed-20260811-${slug}`
      const outName = `${id}.webp`
      const outPath = path.join(evidenceOutDir, outName)
      const info = await sharp(fullSrc)
        .resize({ width: 1122, withoutEnlargement: true })
        .webp({ quality: 82, effort: 4 })
        .toFile(outPath)
      const extraLimits = asset.reviewNote
        ? [...commonLimits, '可信云截图底部未完整显示年月日，按压缩包批次暂记为 2026-08-11，正式发布前应复核原始记录']
        : commonLimits
      evidenceItems.push({
        id,
        brandName: asset.brand,
        brandSlug: slug,
        category: 'speedtest',
        batch: manifest.batchId,
        observedAt: asset.testedAt.slice(0, 10),
        timezone: manifest.measurementTimezone,
        protocolDisplayed: asset.protocolDisplayed,
        toolFamily: asset.toolFamily,
        testEnvironment: asset.toolFamily.includes('miaosu')
          ? '珠海联通 9Gbps 后端，32 线程，TLS RTT / HTTPS 延迟'
          : '珠海联通 5Gbps 后端，32 线程，Ping 5 次',
        dateConfidence: asset.dateConfidence,
        inManifest: true,
        publicPath: `/evidence/${outName}`,
        width: info.width,
        height: info.height,
        sourceFileName: asset.file,
        limitations: extraLimits,
        summary: `${asset.brand} 节点测速实测快照（采集时间 ${asset.testedAt.replace('T', ' ').replace('+08:00', ' CST')}，展示协议 ${asset.protocolDisplayed}，工具 ${asset.toolFamily}）。`,
      })
    }

    // 3 extra files in the same folder not listed in speedtest-manifest.json
    const extraAssets: Array<{
      file: string
      id: string
      brandName: string
      brandSlug: string
      category: 'speedtest' | 'unlock'
      observedAt: string
      protocolDisplayed: string
      toolFamily: string
      testEnvironment: string
      summary: string
      limitations: string[]
    }> = [
      {
        file: '微风-节点测速实测.png',
        id: 'ev-speed-20260719-breezenet',
        brandName: '微风网络',
        brandSlug: 'breezenet',
        category: 'speedtest',
        observedAt: '2026-07-19',
        protocolDisplayed: 'VLESS',
        toolFamily: 'MiaoKo 主端 4.3.3 (696) / 喵速 4.7.0 (A11-32)',
        testEnvironment: '珠海联通 9Gbps 32 线程，50/50 节点（2026-07-19 18:38:20 CST）',
        summary: '微风网络 50 节点 VLESS 测速快照（资料包附带文件，未录入 2026-08-11 manifest）：香港 01–15 均值 468–546MB/s，台湾 02 为 0.00B、日本 05 为 8.00KB/s。',
        limitations: [
          '该图片位于资料包目录内但未列于 2026-08-11 speedtest-manifest.json，属于独立 2026-07-19 批次补充证据',
          '台湾 02 (0.00B) 与日本 05 (8.00KB/s) 异常节点完整保留，不作删改',
        ],
      },
      {
        file: '无忧链接.jpg',
        id: 'ev-speed-20260718-worryfree',
        brandName: '无忧链接',
        brandSlug: 'worryfree',
        category: 'speedtest',
        observedAt: '2026-07-18',
        protocolDisplayed: 'VLESS',
        toolFamily: 'MiaoKo 主端 4.3.3 (696) / 喵速 4.7.0 (A11-32)',
        testEnvironment: '珠海联通 9Gbps 32 线程，50/50 节点（2026-07-18 21:40:48 CST）',
        summary: '无忧链接 50 节点 VLESS 晚间测速快照（资料包附带文件，未录入 2026-08-11 manifest）：香港多节点均值 392–554MB/s，新加坡 SIN-02 异常低速为 17.59KB/s。',
        limitations: [
          '该图片属于资料包附带的 2026-07-18 补充文件，未列入 2026-08-11 manifest 清单',
          '新加坡 SIN-02 (17.59KB/s) 异常低速完整保留，不代表长期或全地区稳定速率',
        ],
      },
      {
        file: '无忧链接2.jpg',
        id: 'ev-unlock-20260718-worryfree',
        brandName: '无忧链接',
        brandSlug: 'worryfree',
        category: 'unlock',
        observedAt: '2026-07-18',
        protocolDisplayed: 'VLESS',
        toolFamily: 'MiaoKo 主端 4.3.3 (696) / 喵速 4.7.0 (A11-32)',
        testEnvironment: '珠海联通 9Gbps 32 线程，50/50 节点御三家流媒体检测（2026-07-18 21:47:23 CST）',
        summary: '无忧链接 50 节点 YouTube / Netflix / Disney+ 御三家解锁快照：多数节点显示对应地区解锁，香港 HKG-01 的 YouTube 标示“送中(CN)”。',
        limitations: [
          '该图片属于资料包附带的 2026-07-18 补充文件，仅检测 YouTube/Netflix/Disney+，未检测 ChatGPT/Claude/Gemini',
          '香港 HKG-01 YouTube 送中记录完整保留，脚本解锁结果可能随节点 IP 变动',
        ],
      },
    ]

    for (const extra of extraAssets) {
      const fullSrc = path.join(speedtestDir, extra.file)
      if (!fs.existsSync(fullSrc)) continue
      const outName = `${extra.id}.webp`
      const outPath = path.join(evidenceOutDir, outName)
      const info = await sharp(fullSrc)
        .resize({ width: 1122, withoutEnlargement: true })
        .webp({ quality: 82, effort: 4 })
        .toFile(outPath)
      evidenceItems.push({
        id: extra.id,
        brandName: extra.brandName,
        brandSlug: extra.brandSlug,
        category: extra.category,
        batch: 'extra-unmanifested-2026-07',
        observedAt: extra.observedAt,
        timezone: 'Asia/Shanghai',
        protocolDisplayed: extra.protocolDisplayed,
        toolFamily: extra.toolFamily,
        testEnvironment: extra.testEnvironment,
        dateConfidence: 'visible-in-image',
        inManifest: false,
        publicPath: `/evidence/${outName}`,
        width: info.width,
        height: info.height,
        sourceFileName: extra.file,
        limitations: extra.limitations,
        summary: extra.summary,
      })
    }
  }

  fs.writeFileSync(
    path.join(dataEvidenceDir, 'media-evidence.json'),
    JSON.stringify(
      {
        generatedAt: '2026-12-19',
        totalAssets: evidenceItems.length,
        manifestCount: evidenceItems.filter((x) => x.inManifest).length,
        extraUnmanifestedCount: evidenceItems.filter((x) => !x.inManifest).length,
        assets: evidenceItems,
      },
      null,
      2
    )
  )
  console.log(`Processed ${evidenceItems.length} evidence images into docs/public/evidence/ and data/evidence/media-evidence.json`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
