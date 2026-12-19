# 高级预防性 SEO / GEO / AEO 全站只读审计报告（V2.0）

- **审计对象**：clash梯子云（CLASH TIZIY）· `https://clashtiziy.homes`
- **审计模式**：**严格只读**（未修改任何源码、原始资料、路由、配置或部署文件；仅新增 `reports/` 非公开审计产物）
- **审计时间**：2026-12-19
- **环境与产物基线**：VitePress 1.6.4 + Vue 3.5 + Pagefind 1.6.0；`docs/.vitepress/dist/`（538 个静态文件，17.82 MB，104 个可索引规范页 + `404.html`）；本地预览 `http://127.0.0.1:4173`；默认配置 `indexable: true`（`process.env.INDEXABLE !== 'false'`）
- **配套明细文件**：
  - [site-url-inventory.csv](./site-url-inventory.csv)（104 条完整 URL 盘点）
  - [site-content-depth-audit.csv](./site-content-depth-audit.csv)（源稿 vs 静态产物汉字数、章节与指纹）
  - [preventive-seo-findings.json](./preventive-seo-findings.json)（10 项结构化问题台账 `F-001`–`F-010`）
  - [preventive-seo-progress.json](./preventive-seo-progress.json)（覆盖率与阻塞记录）

---

## 一、核心健康评分表（暂定内部评估，非官方搜索得分）

> **评分说明**：按 V2.0 第 12 章口径计算——`已测得分 = (PASS权重 + 0.5×WARN权重) / 可评估权重 × 100`。`BLOCKED / NOT_RUN` 不计入已测通过，也不作零分处理。因生产托管、GSC/Bing 及 CrUX 现场数据尚未接入，总分标注为 **暂定（Provisional）**。

| 评估维度 | 权重 | 已测得分 | 覆盖率 | 主要状态 |
|---|---:|---:|---:|---|
| 1. 抓取 / 索引 / 规范化 | 25% | **96.0** | 80% | `robots.txt`、`sitemap.xml`、Canonical、真实 404 全通；生产 CDN/SSL 标 `BLOCKED` |
| 2. 内容原创性与商业合规 | 20% | **92.0** | 90% | 0 高危重复（最高 `0.6902`）、15/15 推广链接合规；待人工审签 |
| 3. GEO / AEO 与内容完整性 | 20% | **93.0** | 85% | 324,743 个静态汉字、704/704 FAQ 同步；19 个次要客户端页偏短、`llms.txt` 受 `F-001/F-002` 透传影响 |
| 4. 事实证据及可信度 | 15% | **84.0** | 90% | 24 张原图与 6 项冲突留痕；**检出 `F-001` 与 `F-003` 两项事实口径不一致** |
| 5. Head / Schema / SERP | 10% | **80.0** | 100% | 0 重复 Title/Desc、8 套 PNG OG 全通；**检出 `F-002`（3 页 description 截断）与 `F-004`（面包屑英文 slug）** |
| 6. 移动体验 / 性能 / 搜索 / 部署 | 10% | **95.0** | 55% | JS 拆分无大包警告、Pagefind 55,222 词、双端部署配置就绪；Lighthouse/现场 CWV 标 `NOT_RUN/BLOCKED` |
| **加权暂定总分 / 总覆盖率** | **100%** | **91.5（暂定）** | **83.0%** | **P0: 0 项 · P1: 3 项 · P2: 4 项 · P3: 3 项** |

---

## 二、全量检查状态汇总（E1 / E2 / E3 / E4 证据分级）

| 检查项 | 证据等级 | 范围 | 结果 | 实测结论 |
|---|---|---|---|---|
| `robots.txt` 语法与 Sitemap 声明 | E2 / E3 | 根路径 | **PASS** | HTTP 200，`text/plain`，`Allow: /` + `Sitemap: https://clashtiziy.homes/sitemap.xml` |
| `sitemap.xml` 与 `rss.xml` 解析 | E2 / E3 | 104 URL / 17 RSS | **PASS** | 合法 XML、0 重复、全绝对 HTTPS 规范 URL、无 404/noindex 混入 |
| `meta robots` & `404.html` | E2 / E3 | 104 + 1 页 | **PASS** | 104 公开页均为 `index,follow`；`404.html` 为 `noindex,nofollow`；不存在路径真实返回 HTTP **404** |
| 规范化 `canonical` / `lang` / `viewport` | E2 | 104 页 | **PASS** | 104/104 自引用绝对 HTTPS canonical、`zh-CN`、`viewport` 齐全 |
| 标题与描述唯一性 | E2 | 104 页 | **PASS** | 0 重复 `<title>`、0 重复 `<meta description>` |
| **描述完整性（YAML `#` 截断）** | **E2** | **104 页** | **FAIL (`F-002`)** | **3 页（`huanqiuti`/`liulianyun`/`shandianshu`）被截断为 9–11 字** |
| **快狸标题口径一致性** | **E1 / E2** | **单页 + `llms.txt`** | **FAIL (`F-001`)** | **标题仍留“外链暂缓开放”，与已启用 CTA 矛盾** |
| **榴莲云结构化协议字段真实性** | **E1 / E2** | **JSON + 工具** | **FAIL (`F-003`)** | **`brands.json` 将榴莲云 `protocols` 误提为 `["VLESS"]`，与原文“协议未统一提供”冲突** |
| 单 H1 / 零重复 H2 / 零未解析 `**` | E2 | 104 页 | **PASS** | 全站 0 异常、0 `T00:00:00.000Z` 泄漏 |
| `FAQPage` JSON-LD 逐字同步 | E2 | 704 条问答 | **PASS** | **704 / 704 逐字匹配可见 `<h3>`（0 错位）**，无伪造 `AggregateRating` |
| `BreadcrumbList` 中文化 | E2 | 90 深层页 | **WARN (`F-004`)** | 中间项输出英文 slug（`brands`/`clients` 等）而非中文名 |
| 站内链接图与孤立页检测 | E2 | 104 页 | **PASS** | **0 孤立页**、0 失效内链、**全部 104 页 1–3 次点击可达** |
| SSR 初始 HTML 正文与推广链接 | E2 | 全站 | **PASS** | 首页初始 HTML 含 1,869 汉字；15/15 推广链接均在静态 HTML 中输出且带 `nofollow sponsored noopener` |
| 敏感凭据 / 本机路径 / 源码泄露 | E2 | 538 个产物文件 | **PASS** | 0 `/Users/` 路径、0 密钥/令牌、0 非法 `.txt` 或内部台账混入 `dist/` |
| `_headers` / `.htaccess` 防误配 | E1 / E2 | 部署配置 | **PASS** | 无 `X-Robots-Tag: noindex`，无 SPA 全站回退首页规则 |
| 8 套 `1200×630` PNG 社交封面 | E2 / E3 | 104 页 | **PASS** | 全部指向真实存在的 `image/png` 文件，无 SVG 分享图兼容隐患 |
| Pagefind 中文全文索引 | E2 / E3 | 104 页 | **PASS** | `pagefind.js` HTTP 200，55,222 词，排除导航/页脚/404 |
| 生产服务器 HTTPS/301/缓存头 | E3 (Prod) | 线上域名 | **BLOCKED** | 尚未正式部署至 Cloudflare Pages 或 Apache |
| GSC / Bing / 百度 / 神马后台 | E4 | 站长平台 | **BLOCKED** | 未接入已授权账号，不伪造收录/点击/抓取日志 |
| Lighthouse 实验室测速 | E3 | 核心模板页 | **NOT_RUN** | 本轮只读审计未安装/调用 Lighthouse CLI |
| 现场 CWV（真实 INP/LCP/CLS） | E4 | 真实用户 | **NOT_RUN** | 上线积累流量前无 CrUX 数据 |
| 跨站原创性对比 | — | 多站点 | **N/A** | 用户已确认无其他已上线基线站点 |
| 外部 AI 搜索真实引用检测 | E4 | ChatGPT/Perplexity 等 | **NOT_RUN** | 无法在本地离线验证外部引擎引用次数 |

---

## 三、P0–P3 问题清单（共 10 项：0 P0 · 3 P1 · 4 P2 · 3 P3）

### P1 高影响（上线前强烈建议修复）

1. **`F-001`｜快狸页 `<title>` 仍残留“外链暂缓开放”**
   - 影响：`https://clashtiziy.homes/brands/kuaili/` 及 `/llms.txt`
   - 证据：`docs/brands/kuaili/index.md` 第 2 行 `title` 未同步更新，与正文和已启用 CTA（`https://work.kuailicloud.cc/#/?code=AiqyM8oG`）冲突。
   - 修复：修改 `title` 为“入口核验”或“推广入口说明”，重建并复核 `/llms.txt`。

2. **`F-002`｜3 个品牌页 `meta description` 因 YAML `#` 注释被静默截断**
   - 影响：`/brands/huanqiuti/`（仅 11 字）、`/brands/liulianyun/`（仅 9 字）、`/brands/shandianshu/`（仅 11 字）及 `/llms.txt`。
   - 证据：构建产物 `<meta name="description" content="深度核查环球梯（品牌库">` 等。
   - 修复：对这 3 个文件的 `description:` 整体加双引号，并在 `scripts/audit-seo.ts` 增加 `description.length >= 40` 断言防止后续复发。

3. **`F-003`｜榴莲云 `data/brands/brands.json` 误将 `protocols` 提取为 `["VLESS"]`**
   - 影响：`brands.json`、`ui-brands.json`、`/plans/compare/?a=liulianyun` 与 `/clients/platform/`。
   - 证据：原文明确声明“协议未统一提供；不借用其他品牌 VLESS 资料”，但 `ingest-sources.ts` 宽泛正则误匹配否定句中的 `VLESS`。
   - 修复：收紧 `ingest-sources.ts` 协议提取作用域（仅解析肯定性 `-network` 事实字段），重跑 `ingest`、`build-ui-data` 与校验。

### P2 优化项

- **`F-004`**：90 个深层页面的 JSON-LD `BreadcrumbList` 中间层级使用了英文 slug（`ai`、`brands`、`clients`、`guide`、`lab`、`plans`），建议在 `docs/.vitepress/config.ts` 复用中文映射表。
- **`F-005`**：10 页 `<title>` 超过 60 字符（最长 86 字符），12 页 `<meta description>` 超过 160 字符（最长 207 字符），属 SERP 截断风险提示，建议精简前置核心词。
- **`F-006`**：`audit/review-ledger.json` 目前 `approvedCount: 0`（104/104 `needs_human_review`，如实反映未人工审签）；19 个次要客户端页均长约 1,283 字（最高 Jaccard `0.6902`），可后续按搜索需求差异化深化。
- **`F-007`**：`sitemap.xml` 当前 104 条 `lastmod` 均为 `2026-12-19`（符合同日全新上线事实），未来增量编辑须避免脚本全局刷新未变动页日期。

### P3 建议项

- **`F-008`**：`SiteHeader.vue` 桌面端下拉箭头按钮存在鼠标 `mouseenter` + `click` 竞态导致 `aria-expanded` 偶发切回 `false`（键盘 `Enter` 正常）。
- **`F-009`**：静态产物总计 17.82 MB（其中 `evidence/` 5.52 MB），建议为 `/lab/evidence/` 增加 600w 缩略图、点击灯箱加载 1200w 原图。
- **`F-010`**：`/map/` 列表未单独列出首页 `/`（103/104）；`source-audit.json` 的 `conflict-aff-kuaili` 可追加人工确认日期备注。

---

## 四、上线门槛结论

- **当前是否存 P0 阻塞**：**否（0 项 P0）**。无生产误加 `noindex`、无死链、无孤立页、无敏感信息泄露、无 `FAQPage` 错位、无 `AggregateRating` 造假、15/15 推广链接合规。
- **是否建议直接上线**：**建议先花约 10 分钟修完 3 项 P1（`F-001`、`F-002`、`F-003`）及 `F-004`（面包屑中文化）后再正式部署**；并完成 `review-ledger.json` 中核心商业页与首页的人工抽审。

---

## 五、按影响与成本排序的 Top 5 修复 SOP（待授权后执行）

1. **修复 `F-002`（成本极低 / 影响高）**：给 `huanqiuti`、`liulianyun`、`shandianshu` 的 YAML `description` 加双引号，并给 `audit-seo.ts` 加上最短描述长度门禁。
2. **修复 `F-003`（成本低 / 影响高）**：修复 `scripts/ingest-sources.ts` 协议提取正则，确保榴莲云 `protocols: []`（不误报 `VLESS`）。
3. **修复 `F-001`（成本极低 / 影响高）**：更新 `docs/brands/kuaili/index.md` 的 frontmatter `title` 去除“外链暂缓开放”。
4. **修复 `F-004`（成本低 / 影响中）**：在 `docs/.vitepress/config.ts` 中文化 `BreadcrumbList` 中间项名称。
5. **完成 `F-005` & `F-010`（成本中低 / 影响中）**：精简最长 10 个标题与 12 个描述；补列 `/map/` 首页并在冲突台账记录快狸确认时间。

> **复测标准**：修复授权执行完毕后，重跑 `npm run sync:ledger && npm run build && npm run audit && npm test`，确认 `F-001`–`F-004` 全部转 `PASS`、总发现 P0=0 且 P1=0。
