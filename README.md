<div align="center">

<img src="./docs/public/brand/logo.svg" alt="clash梯子云 Logo" width="84" height="84" />

# clash梯子云（CLASH TIZIY）

**选机场，先算清流量 · 看懂套餐，再决定怎么选**

[![Domain](https://img.shields.io/badge/Site-clashtiziy.homes-1556ED?style=flat-square)](https://clashtiziy.homes)
[![Framework](https://img.shields.io/badge/VitePress-1.6%20%2B%20Vue%203-009D88?style=flat-square)](https://vitepress.dev)
[![Indexable](https://img.shields.io/badge/Indexable-true%20(default)-246BFF?style=flat-square)](#生产收录与公网索引开关)
[![Content](https://img.shields.io/badge/Pages-104%20%C2%B7%2058.9%E4%B8%87%E5%AD%97-7750DD?style=flat-square)](#核实规模总览)
[![FAQ Sync](https://img.shields.io/badge/FAQPage-704%2F704%20Synced-009D88?style=flat-square)](#质量审计与验收)
[![Search](https://img.shields.io/badge/Pagefind-55%2C222%20zh%20words-1556ED?style=flat-square)](#核心架构与特性)
[![Audit](https://img.shields.io/badge/Audit-P0%3D0%20%C2%B7%20P1%3D0-009D88?style=flat-square)](#质量审计与验收)
[![Node](https://img.shields.io/badge/Node-%3E%3D20%20(.node--version%2022)-101D36?style=flat-square)](#本地开发与构建命令)

<br />

<img src="./docs/public/og/default.png" alt="clash梯子云 Blue Sky Editorial 预览封面" width="760" />

</div>

---

## 核心定位与独立 Site DNA

**clash梯子云（CLASH TIZIY）** 是一个围绕 **Clash 订阅选购、机场套餐数据库、客户端兼容性研究与本地消费决策工具** 打造的中文网络服务研究平台（非 Clash 官方、非光速云官方，亦与资料库第 31 号品牌“梯子云”无隶属关系）。

- **Blue Sky Editorial 简白科技编辑风**：原创矢量蓝色折纸飞机 Logo、20KB 高清 WebP 主视觉、零基线 SVG 数据图表、8 套 `1200×630` PNG 栏目社交封面。
- **商业与客观严格分离**：15 家商业展示顺序（均含 `nofollow sponsored noopener` 与佣金披露）与智能套餐匹配器、客观价格排行榜、百元年付分水岭研究完全隔离，佣金权重绝不干预计算结果。
- **证据驱动与冲突透明留痕**：全库 231 条原始含价格套餐记录均保留来源行号与排除理由；24 张 2026 原始测速/解锁证据图完整保留 `0.00B`、KB 级异常低速、Gemini 失败与 YouTube 送中记录，绝不伪造评分或假趋势线。
- **纯前端零隐私收集**：10 类消费计算与排查工具全部在浏览器本地运行，不索取或上传任何用户的订阅地址、账号密码或私钥。

---

## 核实规模总览

| 数据与工程维度 | 实测核验数量 | 说明 |
|---|---:|---|
| 静态规范页面 | **104 页（58.9 万字）** | 35 个一级/二级专题万字级 + 15 家商业品牌与 9 款核心客户端 A 级深评 |
| 机场品牌档案 | **34 家** | 01–15 商业展示序列 + 15 家常规收录 + 4 家历史档案隔离 |
| 原始含价格套餐记录 | **231 条** | **122 条**现行可比进入匹配器；历史/限量/学生/企业定制/折合价/冲突全部隔离 |
| 关键量化研究结论 | **8 → 1 → 0** | 首付 ≤ ¥100 常规月重置年付：≥60GB 有 8 档，≥61GB 仅光速云轻量版 1 档，≥70GB 为 0 档 |
| 实测测速与解锁原图 | **24 张 WebP** | 光速云 2026-08-19 五张 + 2026-08-11 16 品牌 + 3 张批次外补充图 |
| 归并代理客户端实体 | **28 款（6 大平台）** | 覆盖 Windows / macOS / Android / iOS / Linux / OpenWrt |
| AI 工具 / 免费资源 / AI 短剧 | **45 / 48 / 40 份** | 跨库实体去重，含 480 组短剧词、120+20 问答与单集成本计算器 |
| AEO 结构化 FAQ | **704 条（0 错位）** | 全部 `FAQPage` JSON-LD 与正文可见 `<h3>` 逐字同步 |
| Pagefind 中文全文索引 | **104 页 / 55,222 词** | 仅索引 `data-pagefind-body` 正文，排除导航、页脚与 404 |
| 商业推广入口核验 | **15 / 15 已启用** | 集中式管理，光速云等 15 家商业展示品牌均带合规披露与原链保留 |

---

## 核心架构与特性

```mermaid
flowchart LR
    A["结构化数据底座<br/>data/ (Zod 校验)"] --> B["精简 UI 按需数据集<br/>data/ui/"]
    A --> C["VitePress 1.6 SSG<br/>104 静态 HTML + JSON-LD"]
    B --> D["13 个 Vue 3 懒加载工具组件"]
    C --> E["postbuild 流水线"]
    E --> F["Pagefind 中文全文索引<br/>55,222 词"]
    E --> G["robots.txt / sitemap.xml<br/>rss.xml / llms.txt"]
    C --> H["Cloudflare Pages (_headers)<br/>Apache (.htaccess)"]
```

- **10 类交互式消费决策工具**：智能套餐匹配器、流量计算器、2–4 家品牌横向比较、客观价格排行榜（支持导出脱敏 CSV/JSON）、五层客户端兼容性查询、一次性流量包寿命计算器、年付/月付临界点与有效利用率、11 类交互式故障诊断助手、AI 短剧单集成本计算器、34 家品牌筛选检索。
- **极致阅读体验与性能瘦身**：桌面右侧悬浮目录（Sticky TOC）、工具页/移动端可折叠目录、字数与阅读时长估算、代码块一键复制、移动端宽表滑动提示、一键回顶、文末情境化决策跳转卡；JS 懒加载消除大包警告（核心框架仅 `98.8 KB`）。
- **SEO / GEO / AEO 全栈就绪**：104/104 唯一 Title & Description（含 `>=40` 字防截断断言）、自引用 HTTPS Canonical、全中文 `BreadcrumbList`、`FAQPage` 704/704 逐字同步、8 套 `1200×630` PNG 社交分享图、`/llms.txt` AI 直读索引。

---

## 项目目录结构

```text
.
├── .node-version                  # Cloudflare Pages 自动锁定 Node 22
├── package.json                   # engines: node >= 20 与完整工程脚本
├── SITE-DNA.md                    # 站点独立定位与视觉基因说明
├── DATA-AUDIT.md                  # 资料来源、核验计数与冲突台账摘要
├── data/                          # 统一结构化数据底座与 Zod Schema
│   ├── site-config.ts             # 域名、品牌、商业顺序与动态 INDEXABLE 开关
│   ├── schema.ts                  # 全实体 Zod 严格字段校验模型
│   ├── calculator.ts              # 统一流量/临界点/寿命/匹配/短剧成本算法
│   ├── ui/                        # 构建期生成的精简前端按需数据集
│   ├── brands/                    # 34 家机场品牌结构化档案
│   ├── plans/                     # 231 条原始套餐与匹配资格标记
│   ├── affiliate/                 # 集中式推广链接管理（严格保留原始 URL）
│   ├── clients/                   # 28 款代理客户端实体
│   ├── ai/                        # 45 份 AI 工具 + 40 份 AI 短剧工具
│   ├── resources/                 # 48 份合法免费资源
│   └── evidence/                  # 24 张实测图清单与 9 份资料审计台账
├── docs/                          # VitePress 站点源码与原创内容矩阵
│   ├── .vitepress/                # SEO/JSON-LD 配置、自定义简白科技主题与 13 个 Vue 组件
│   ├── public/                    # Logo/Hero/8套PNG封面、24张WebP证据、_headers、.htaccess、llms.txt
│   ├── brands/                    # 光速云万字旗舰评测 + 其余 33 家独立档案
│   ├── plans/                     # 套餐库、匹配器、流量计算器、横向对比与周期专题
│   ├── clients/                   # 兼容性查询器、6 大系统指南与 28 款客户端档案
│   ├── guide/                     # 新手入门、11 类故障诊断助手、网络百科与风险清单
│   ├── lab/                       # 百元年付报告、证据库、历史性能与冲突台账
│   ├── ai/ & resources/           # AI 工具库、AI 短剧专题与合法免费资源库
│   └── about/ ... map/            # 透明度、推广披露、隐私免责与 HTML 网站地图
├── scripts/                       # 资料解析、图片转码、UI数据集、PNG封面、后处理与审计脚本
├── tests/                         # 确定性计算与业务口径单元测试
├── audit/                         # 人工审核台账（含 SHA-256 指纹）与 Sitemap 候选清单
├── reports/                       # V2.0 只读审计与 V6.0 上线前验收报告
└── deploy/apache-vhost.conf       # Apache 生产虚拟主机参考配置
```

---

## 本地开发与构建命令

环境要求：`Node.js >= 20`（推荐 Node 22）。

```bash
# 1. 安装依赖
npm install

# 2. 本地开发热更新预览
npm run dev

# 3. 数据校验 + 精简数据集 + 静态构建 + Sitemap/RSS/llms.txt + Pagefind 中文索引
npm run build

# 4. 本地静态预览（含完整 Pagefind 索引）
npm run preview

# 5. 全链路工程审计（Zod 校验 + SEO/FAQ 同步 + 文本查重 + 上线前检查）
npm run audit

# 6. 确定性计算验收单元测试
npm test

# 7. IndexNow 安全预演（默认 --dry-run，不发送外部请求）
npm run indexnow
```

---

## 生产收录与公网索引开关

- **仓库默认开启公网索引（`indexable: true`）**：由 `process.env.INDEXABLE !== 'false'` 统一控制。
  - 公开页输出 `<meta name="robots" content="index, follow">`；`404.html` 始终输出 `noindex, nofollow`。
  - `docs/public/robots.txt` 输出 `User-agent: *`、`Allow: /`、`Sitemap: https://clashtiziy.homes/sitemap.xml`。
  - `sitemap.xml` 收录全部 104 条绝对 HTTPS 规范 URL，`_headers` 严禁注入 `X-Robots-Tag: noindex`。
- **如需临时锁定私有审阅构建**：运行 `npm run build:noindex`（即 `INDEXABLE=false npm run build`）。
- **站长验证环境变量（零占位符，按需注入）**：`SITE_VERIFY_GOOGLE`、`SITE_VERIFY_BING`、`SITE_VERIFY_BAIDU`、`SITE_VERIFY_SHENMA`。

---

## 部署说明

### 方式一：Cloudflare Pages（零配置推荐）

1. 在 Cloudflare Dashboard → **Workers & Pages** → **Create** → 连接 GitHub 仓库 `aiaiai98698-sudo/clashtiziy.homes`。
2. 构建设置：
   - **Framework preset**：`None`（或 `VitePress`）
   - **Build command**：`npm run build`
   - **Build output directory**：`docs/.vitepress/dist`
   - **Node version**：自动读取仓库根目录 `.node-version`（`22`），无需手动配置环境变量。
3. 绑定自定义域名 `clashtiziy.homes`，并在 **Rules → Redirect Rules** 配置 `www` → 裸域及 HTTP → HTTPS `301` 永久重定向。
4. `docs/public/_headers` 会自动生效（安全响应头、`/robots.txt` 与 `/llms.txt` 300s 缓存、`/sitemap.xml` 与 `/rss.xml` 零缓存、`/assets/*` 不可变缓存、`/brand/*` `/evidence/*` `/og/*` 30 天缓存）。

### 方式二：Apache 静态服务器

- 仅将 `docs/.vitepress/dist/` 内文件上传至 Apache `DocumentRoot`（切勿上传 `data/`、`audit/`、`scripts/` 或 `reports/`）。
- 产物已自带 `.htaccess`（真实 HTTP 404 返回 `/404.html`，无 SPA 误回退），可配合 `deploy/apache-vhost.conf` 使用。

---

## 质量审计与验收

| 检查项 | 当前状态 | 报告路径 |
|---|---|---|
| Zod 数据与商业原链校验（`npm run validate`） | **PASS** | `scripts/validate-data.ts` |
| 技术 SEO / 描述完整性 / `BreadcrumbList` / `FAQPage` 同步 | **PASS（0 错误）** | `reports/seo-audit.json` |
| 站内 4-gram Jaccard 查重 | **PASS（0 高危重复，最高 `0.6902`）** | `reports/similarity-audit.json` |
| 敏感信息与部署配置审计（`npm run audit:prelaunch`） | **PASS（538 产物，0 泄漏）** | `reports/prelaunch-audit.json` |
| 预防性 SEO/GEO/AEO 全站审计 V2.0 | **PASS（P0=0 · P1=0）** | `reports/Preventive_SEO_Audit_Report.md` |
| 基础设施上线前验收 V6.0 | **PASS（本地与配置门槛）** | `reports/prelaunch-final-report.md` |
| 搜索引擎接入与人工上线步骤 | **就绪待部署后提交** | `reports/search-platform-setup.md` |

---

## 推送说明与联系方式

含大量 WebP 证据图片时，通过 HTTPS 推送 GitHub 建议携带大缓冲与 HTTP/1.1 参数：

```bash
git -c http.postBuffer=524288000 -c http.version=HTTP/1.1 push -u origin main
```

- 站长 Telegram：[@XXFF555333](https://t.me/XXFF555333)
- 正式域名：[https://clashtiziy.homes](https://clashtiziy.homes)
