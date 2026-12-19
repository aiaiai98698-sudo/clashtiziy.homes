# 搜索引擎平台接入与人工上线操作手册（`clashtiziy.homes`）

> **重要边界声明**：以下所有平台验证、Sitemap 提交与 IndexNow 推送均需在**正式域名完成部署且线上 HTTP 状态核验通过后**，由站长在各自官方控制台人工操作或明确授权后执行。**本仓库不包含任何伪造验证码或占位符 Token，也未向任何外部搜索引擎发起未经授权的提交请求。**

---

## 一、部署前环境与验证变量（零占位符预留）

[config.ts](../docs/.vitepress/config.ts) 已预留以下按需注入的环境变量，**未设置时不会向 HTML 输出空 Meta 标签**：

| 环境变量 | 对应平台 Meta 标签 | 用途 |
|---|---|---|
| `SITE_VERIFY_GOOGLE` | `<meta name="google-site-verification" content="...">` | Google Search Console 网址前缀验证 |
| `SITE_VERIFY_BING` | `<meta name="msvalidate.01" content="...">` | Bing Webmaster Tools 所有权验证 |
| `SITE_VERIFY_BAIDU` | `<meta name="baidu-site-verification" content="...">` | 百度搜索资源平台验证 |
| `SITE_VERIFY_SHENMA` | `<meta name="shenma-site-verification" content="...">` | 神马站长平台验证（仅平台实际提供时使用） |
| `INDEXABLE` | `<meta name="robots">` / `robots.txt` / `sitemap.xml` | 默认 `true`（生产可收录）；传 `false` 切回审阅锁定态 |

---

## 二、正式上线后核查清单（提交搜索引擎前必查）

```bash
# 替换实际部署后的公网地址做只读检查（要求真实返回 200 / 301 / 404）
curl -I https://clashtiziy.homes/
curl -I https://clashtiziy.homes/robots.txt
curl -I https://clashtiziy.homes/sitemap.xml
curl -I https://clashtiziy.homes/rss.xml
curl -I https://clashtiziy.homes/llms.txt
curl -I https://clashtiziy.homes/this-url-should-404/
```

核查预期：
- `/robots.txt` 返回 `200`、`text/plain`，内容含 `Allow: /` 与 `Sitemap: https://clashtiziy.homes/sitemap.xml`。
- `/sitemap.xml` 返回 `200`、`text/xml` 或 `application/xml`（**绝不能**返回首页 HTML）。
- `/this-url-should-404/` 返回真实 HTTP **`404`**（绝不能返回 `200` 软 404）。
- 响应头**不含** `X-Robots-Tag: noindex`。
- `http://` 与 `https://www.clashtiziy.homes/` 通过 `301` 永久重定向保留路径跳转至 `https://clashtiziy.homes/`。

---

## 三、四大搜索平台接入步骤（待线上核验后人工执行）

### 1. Google Search Console
- **官方入口**：[https://search.google.com/search-console](https://search.google.com/search-console)
- **当前状态**：`未配置`（无已授权账户）
- **操作步骤**：
  1. 推荐选择 **“网域（Domain）”** 添加 `clashtiziy.homes` 并按提示添加 DNS TXT 验证记录；若使用“网址前缀”添加 `https://clashtiziy.homes/`，可将验证码填入构建环境变量 `SITE_VERIFY_GOOGLE` 后重新构建部署。
  2. 验证通过后，进入 **“站点地图（Sitemaps）”** 提交 `sitemap.xml`（完整地址：`https://clashtiziy.homes/sitemap.xml`）。
  3. 使用 **“网址检查”** 抽检 `/`、`/brands/guangsuyun/`、`/plans/match/`、`/lab/annual/` 与 `/clients/clash-verge-rev/`。
  4. **注意**：Google 不使用 IndexNow，普通文章请勿滥用 Indexing API。

### 2. Bing Webmaster Tools & IndexNow
- **官方入口**：[https://www.bing.com/webmasters](https://www.bing.com/webmasters)
- **当前状态**：`未配置`（本地已备妥 `--dry-run` 脚本 [scripts/indexnow.ts](../scripts/indexnow.ts)）
- **操作步骤**：
  1. 验证 `https://clashtiziy.homes/`（支持直接从 Google Search Console 导入或配置 `SITE_VERIFY_BING`）。
  2. 在 **“Sitemaps”** 提交 `https://clashtiziy.homes/sitemap.xml`。
  3. （可选）如需启用 IndexNow：
     - 生成 32 位十六进制随机 key，将 `<key>.txt`（内容仅为该 key 字符串）放入 `docs/public/` 并部署使其可公网访问。
     - 先运行安全预演：`npm run indexnow`（默认 `--dry-run`，不发外部请求）。
     - 确认清单无误且正式上线后，再在授权环境中运行：`INDEXNOW_KEY=<your-key> npx tsx scripts/indexnow.ts --submit`。

### 3. 百度搜索资源平台
- **官方入口**：[https://ziyuan.baidu.com/](https://ziyuan.baidu.com/)
- **当前状态**：`未配置`（需国内账号实名与实际平台权限核对）
- **操作步骤**：在平台添加站点后选择 HTML 标签验证（注入 `SITE_VERIFY_BAIDU`）或文件验证；根据当前账号实际权限核对 Sitemap 提交入口。

### 4. 神马站长平台 / UC / 夸克
- **状态**：`待核实`（按平台当前实际开放的验证与提交能力核对，不预设共享验证机制，亦不承诺 UC/夸克 收录）。

---

## 四、状态层级提醒

`所有权验证` → `Sitemap 提交` → `平台接受请求` → `URL 发现` → `抓取` → `索引` → `排名` → `AI 引用` 为八个独立阶段。HTTP 200 与 Sitemap 处理成功仅代表可抓取，不代表已获收录或保证排名/AI 引用。
