import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

interface OgSpec {
  file: string
  eyebrow: string
  line1: string
  line2: string
  sub1: string
  sub2: string
  accent: string
}

const OG_SPECS: OgSpec[] = [
  {
    file: 'default.png',
    eyebrow: 'CLASH TIZIY · 独立消费研究平台',
    line1: '选机场，',
    line2: '先算清流量',
    sub1: '34 家品牌档案 · 231 条原始套餐记录 · 28 款客户端兼容性',
    sub2: '看懂真实付款周期、实测证据与消费决策工具',
    accent: '#1556ED',
  },
  {
    file: 'plans.png',
    eyebrow: 'CLASH TIZIY · 套餐价格数据库与决策工具',
    line1: '231 条原始套餐',
    line2: '客观核算与匹配',
    sub1: '月付 / 年付 / 一次性总量全透明 · 商业序不干预算法',
    sub2: '内置智能套餐匹配器、流量计算器与临界点模拟',
    accent: '#1556ED',
  },
  {
    file: 'brands.png',
    eyebrow: 'CLASH TIZIY · 34 家机场品牌档案库',
    line1: '34 家机场档案',
    line2: '实付价格与证据',
    sub1: '15 家商业展示序 · 15 家常规收录 · 4 家历史档案隔离',
    sub2: '附 24 张 2026 原始测速与解锁快照，异常节点不美化',
    accent: '#009D88',
  },
  {
    file: 'guangsuyun.png',
    eyebrow: 'CLASH TIZIY · 第一主推品牌旗舰研究',
    line1: '光速云深度评测',
    line2: '99/25/147 怎么选',
    sub1: '专档 4 档 + V2.2 额外 3 档透明核查 · 6 组假设计算案例',
    sub2: '含 2026-08-19 三网 5 张测速解锁原图与优惠码说明',
    accent: '#1556ED',
  },
  {
    file: 'clients.png',
    eyebrow: 'CLASH TIZIY · 28 款代理客户端知识库',
    line1: '六大平台客户端',
    line2: '内核与兼容查询',
    sub1: 'Clash Verge Rev / FlClash / Shadowrocket / Stash / OpenClash',
    sub2: 'Windows · macOS · Android · iOS · Linux · OpenWrt 全指南',
    accent: '#7750DD',
  },
  {
    file: 'guide.png',
    eyebrow: 'CLASH TIZIY · 使用指南与故障排查手册',
    line1: '新手入门与排障',
    line2: '避开订阅消费坑',
    sub1: '11 类交互式故障诊断 · YAML 分流配置 · IEPL/IPLC 技术百科',
    sub2: '零隐私收集 · 拒绝虚假测速与折合月价陷阱',
    accent: '#E18122',
  },
  {
    file: 'lab.png',
    eyebrow: 'CLASH TIZIY · 原创数据研究实验室',
    line1: '百元年付分水岭',
    line2: '24 张实测证据库',
    sub1: '231 条记录实算 60GB(8档) → 61GB(1档) → 70GB(0档)',
    sub2: '公开 6 项资料冲突台账与 9 种事实状态核验标准',
    accent: '#1556ED',
  },
  {
    file: 'ai.png',
    eyebrow: 'CLASH TIZIY · AI 工具与短剧制作扩展库',
    line1: 'AI 工具与短剧',
    line2: '成本与合法资源',
    sub1: '45 份 AI 工具 · 40 款短剧制作工具 · 48 份合法免费资源',
    sub2: '内置单集成本计算器、九步工作流与版权商用核查',
    accent: '#7750DD',
  },
]

function buildOgSvg(spec: OgSpec): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630" fill="none">
  <defs>
    <linearGradient id="og-bg" x1="0" y1="0" x2="1200" y2="630" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="56%" stop-color="#F2F7FF"/>
      <stop offset="100%" stop-color="#DCEBFF"/>
    </linearGradient>
    <linearGradient id="og-w1" x1="740" y1="260" x2="1090" y2="120" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#246BFF"/>
      <stop offset="100%" stop-color="${spec.accent}"/>
    </linearGradient>
    <linearGradient id="og-w2" x1="890" y1="360" x2="1090" y2="120" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${spec.accent}"/>
      <stop offset="100%" stop-color="#0E3FB8"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#og-bg)"/>
  <circle cx="965" cy="485" r="215" fill="#FFFFFF" opacity="0.68"/>
  <circle cx="815" cy="525" r="145" fill="#FFFFFF" opacity="0.82"/>
  <circle cx="1115" cy="540" r="165" fill="#FFFFFF" opacity="0.88"/>
  <path d="M560 515C655 535 750 495 835 415" stroke="#246BFF" stroke-width="5" stroke-linecap="round" stroke-dasharray="12 16" opacity="0.72"/>
  <path d="M1085 128L750 268l124 52L1085 128z" fill="url(#og-w1)"/>
  <path d="M1085 128L874 320l34 108 50-68L1085 128z" fill="#FFFFFF"/>
  <path d="M1085 128L958 360l80 52L1085 128z" fill="url(#og-w2)"/>
  <path d="M874 320l84 40-50 68-34-108z" fill="#C7DCFF"/>
  <rect x="74" y="72" width="380" height="40" rx="20" fill="#EAF3FF" stroke="#CFE1FF" stroke-width="1.5"/>
  <text x="96" y="98" fill="${spec.accent}" font-family="PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans SC, sans-serif" font-size="16" font-weight="700">${spec.eyebrow}</text>
  <text x="74" y="216" fill="#101D36" font-family="PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans SC, sans-serif" font-size="62" font-weight="800">${spec.line1}</text>
  <text x="74" y="298" fill="${spec.accent}" font-family="PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans SC, sans-serif" font-size="62" font-weight="800">${spec.line2}</text>
  <text x="74" y="374" fill="#3B4E6B" font-family="PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans SC, sans-serif" font-size="23" font-weight="600">${spec.sub1}</text>
  <text x="74" y="416" fill="#52647D" font-family="PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans SC, sans-serif" font-size="22">${spec.sub2}</text>
  <text x="74" y="548" fill="#101D36" font-family="PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans SC, sans-serif" font-size="25" font-weight="800">clash梯子云</text>
  <text x="236" y="548" fill="#52647D" font-family="PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans SC, sans-serif" font-size="22">clashtiziy.homes</text>
</svg>`
}

async function main() {
  const outDir = path.join(process.cwd(), 'docs/public/og')
  fs.mkdirSync(outDir, { recursive: true })
  for (const spec of OG_SPECS) {
    const svgBuf = Buffer.from(buildOgSvg(spec), 'utf-8')
    const outPath = path.join(outDir, spec.file)
    const info = await sharp(svgBuf).png({ compressionLevel: 9, palette: true }).toFile(outPath)
    console.log(`[generate-og] ${spec.file} (${info.width}x${info.height}, ${(info.size / 1024).toFixed(1)}KB)`)
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
