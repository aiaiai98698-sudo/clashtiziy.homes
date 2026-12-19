---
title: Clash 订阅格式、规则分流与配置安全完全指南（含安全覆写模板）｜clash梯子云
shortTitle: 订阅与配置知识
description: 深度解析 Clash YAML、sing-box JSON 与 Base64 URI 三大订阅格式差异，拆解 proxies/proxy-groups/rules/rule-providers 核心结构、Fake-IP 与 Redir-Host 原理、安全覆写模板及订阅链接防泄密规范。
category: 订阅与配置
dataStatusLabel: 配置工程手册 · 零隐私收集
schemaType: TechArticle
updatedAt: 2026-12-19
faqs:
  - q: 什么是订阅链接？为什么导入客户端后会自动出现几十个节点？
    a: 订阅链接本质上是一个带个人身份凭证（Token）的 HTTPS 配置下载地址。客户端拉取该地址后，会下载机场后台实时生成的节点清单与分流规则文本（如 Clash YAML 或 sing-box JSON），从而免去手动逐条输入服务器地址与密钥的繁琐步骤。
  - q: 为什么同一个订阅链接在 Clash Verge Rev 里能用，放到老版 Clash 或 sing-box 里却报错？
    a: 一方面不同内核使用不同配置格式（Mihomo 用 Clash YAML，sing-box 用严格 JSON），另一方面老版已停更的 Clash 内核不支持 VLESS、Reality、Hysteria 2 或 AnyTLS 等现代协议字段，必须迁移至现代 Mihomo 或 sing-box 内核客户端。
  - q: 规则模式（Rule）、全局模式（Global）和直连模式（Direct）日常到底该选哪一个？
    a: 日常 95% 以上场景都应固定在规则模式（Rule），让国内站点直连、海外受限站点按策略组走代理；全局模式仅适合临时测试全流量通路或极端规则缺失场景；直连模式则用于关闭代理转发以排查本地宽带本身是否断网。
  - q: Fake-IP 和 Redir-Host 有什么区别？普通用户开启 Fake-IP 会有副作用吗？
    a: Fake-IP 会立刻返回虚拟保留地址（如 198.18.0.0/15）以省去首次 DNS 查询延迟并减少本地 DNS 污染，但可能影响部分依赖真实 IP 的局域网工具、公司内网 VPN 或部分游戏反作弊校验；遇到此类冲突时可将对应内网域名加入 fake-ip-filter 或切换 Redir-Host。
  - q: 把机场订阅链接贴到第三方免费“在线订阅转换网站”有什么安全风险？
    a: 订阅链接中直接包含你的账户 Token，且转换后的完整配置包含所有节点服务器密码与 UUID。提交给来历不明的第三方在线转换服务器，相当于把自己的节点账号凭证原封不动交给了陌生服务器，存在流量被盗刷、配置被注入恶意劫持规则甚至泄露访问记录的风险。
  - q: 如果机场只提供 Base64 节点订阅而我用 Clash，怎么在不泄露隐私的前提下转换？
    a: 最安全的做法是优先使用机场后台自带的“复制 Clash 订阅”按钮；若确实没有，应在本地电脑运行开源内核转换工具或使用支持原生多格式解析的客户端（如 Mihomo 的 proxy-providers 机制、Hiddify、Karing 或 v2rayN），切忌把私人 URL 提交给公共陌生转换站。
  - q: 如何在保留机场自动更新节点的同时，加上自己定制的 AI 和流媒体分流规则？
    a: 不要直接手动修改拉取下来的原始 YAML 文件（下次更新会被覆盖），而应使用 Clash Verge Rev、FlClash 或 Clash Mi 提供的“覆写（Merge / Script）”功能，在合并阶段仅覆盖 dns、proxy-groups 或前置 rules，即可兼顾节点自动更新与自定义分流。
  - q: 订阅自动更新间隔设为多久比较合理？为什么不要设为每 5 分钟更新一次？
    a: 推荐将自动更新间隔设为 12 小时或 24 小时。过于频繁的自动拉取既会触发部分机场面板的 API 频率限制（导致返回 429/403 报错），又会在每次重载配置时短暂打断正在进行的长连接（如 SSH、语音会议或大文件下载）。
  - q: 怀疑自己的订阅链接不小心发到微信群或泄露给了别人，应该怎么补救？
    a: 立即登录机场官方用户面板，找到“重置订阅链接 / Reset Subscription Token”按钮一键作废旧凭证，同时修改面板登录密码；随后在自己全部设备的客户端里删除旧配置并重新导入新生成的订阅链接。
  - q: 为什么有些机场的规则文件里已经分流了，我的百度网盘或国内视频依然走掉了机场流量？
    a: 常见原因有四类：客户端被误切到了全局模式；规则集过于陈旧缺失国内新 CDN 域名；国内软件走了非标准端口或直连 IP 未命中 GeoIP 规则；或者配置末尾兜底规则 `MATCH` 指向了代理且前置直连规则未覆盖对应域名。
---

# Clash 订阅格式、规则分流与配置安全完全指南

> **Answer-First 核心结论：** 代理订阅链接本质上是一段**携带个人账号凭证的动态配置文件地址**。绝大多数“导入空白”“解析报错”“国内网站变卡”或“流量异常偷跑”，根源都落在三件事上：**配置格式与客户端内核不匹配**、**分流模式与 DNS 机制未理解透彻**，以及**把私人订阅链接交给陌生第三方在线转换站带来的安全隐患**。本文系统拆解三大订阅格式、Clash YAML 四大核心区块、Fake-IP 工作机制，并提供可直接套用的零敏感信息安全覆写模板。

## 一、三大主流订阅格式与 28 款客户端内核对照

在本站收录的 **28 款主流跨平台客户端**（完整名单与官方入口见[客户端总览](/clients/)与[客户端兼容性查询器](/clients/platform/)）中，虽然界面各异，但底层几乎全部围绕三种主流订阅配置格式运作：

| 配置格式 | 核心数据结构 | 对应主流内核 | 代表客户端（本站已收录） | 典型优势与常见排坑点 |
|---|---|---|---|---|
| **Clash YAML** | 缩进敏感的 YAML 文本（含节点 + 策略组 + DNS + 规则） | **Mihomo**（原 Clash Meta） | [Clash Verge Rev](/clients/clash-verge-rev/)、[FlClash](/clients/flclash/)、[Clash Mi](/clients/clash-mi/)、[Clash Nyanpasu](/clients/clash-nyanpasu/)、[Stash](/clients/stash/)、[OpenClash](/clients/openclash/)、[Nikki](/clients/nikki/) | 生态最完善、支持节点与精细分流一体化下发；**严禁使用早已停更的老旧原版 Clash 内核**，否则遇到 VLESS / Reality / Hysteria 2 / AnyTLS 节点会直接解析失败 |
| **sing-box JSON** | 严格语法的 JSON 树（`log` / `dns` / `inbounds` / `outbounds` / `route`） | **sing-box** | [sing-box for iOS](/clients/sing-box-ios/)、[sing-box for Android](/clients/sing-box-android/)、[sing-box for macOS](/clients/sing-box-macos/)、[Hiddify](/clients/hiddify/)、[Karing](/clients/karing/)、[HomeProxy](/clients/homeproxy/) | 内存控制优秀、原生全平台协议齐备；**JSON 对逗号与字段版本极敏感**，sing-box 1.11+ 与旧版配置字段存在不兼容变更，需保持模板与内核同代 |
| **Base64 / 分享 URI** | 将多行 `ss://`、`vmess://`、`vless://`、`trojan://` 链接做 Base64 编码 | **Xray / V2Ray**（及部分多内核前端） | [v2rayN](/clients/v2rayn/)、[v2rayNG](/clients/v2rayng/)、[Shadowrocket](/clients/shadowrocket/)、[v2rayA](/clients/v2raya/)、[PassWall2](/clients/passwall2/) | 体积轻量、导入速度快；**本身通常不包含分流规则**，需要依赖客户端本地内置的 GeoSite/GeoIP 或自定义路由规则来完成国内外分流 |

此外，苹果生态的 [Surge 5](/clients/surge-ios/) / [Surge Mac](/clients/surge-mac/) 与 [Quantumult X](/clients/quantumult-x/) 还拥有各自独立的 `.conf` 托管配置语法。购买机场前，请先确认机场后台提供对应格式的订阅链接，避免反复做不可控的格式转换。

## 二、彻底看懂 Clash YAML 的四大核心区块

很多人面对几千行的 `.yaml` 配置文件望而生畏。实际上，一份标准 Mihomo（Clash Meta）配置文件无论多长，都由四个核心逻辑模块组成，再加上基础端口与 DNS 设置：

### 1. 基础运行参数与 `dns` 模块

控制本地代理监听端口（如 `mixed-port: 7897` 同时支持 HTTP 与 SOCKS5）、运行模式（`mode: rule`）以及域名解析策略。本地程序请求一个域名时，内核必须先决定“是否需要解析真实 IP，还是直接返回 Fake-IP 再按域名匹配规则”。

### 2. `proxies`（代理节点池）

保存机场下发的每一个具体海外节点参数，包括名称、协议类型（`ss`、`vmess`、`vless`、`trojan`、`hysteria2`、`tuic`、`anytls`）、服务器域名/IP、端口、加密方式、TLS/Reality 参数与个人身份密钥（`uuid` 或 `password`）。**注意：这一区块包含你的私密凭据，任何时候截图求助都必须彻底打码或删去。**

### 3. `proxy-groups`（策略组与路由大脑）

策略组决定了“流量命中某条规则后，究竟交给哪一个节点或哪一组节点去转发”。常见四种核心类型：

- `select`（手动选择）：由用户手动点选节点，最适合主入口“节点选择”或“AI 专属节点”组，避免 IP 频繁跳动。
- `url-test`（自动测速选优）：定期向测试 URL 发送请求并自动切到延迟最低节点；**注意：高频自动切换不适合对 IP 稳定性敏感的 ChatGPT / Claude / 银行服务**。
- `fallback`（故障转移）：严格按顺序使用第一个可用节点，仅当主节点彻底失联时才顺延切换到下一个，比 `url-test` 更稳重。
- `load-balance`（负载均衡）：按哈希或轮询将请求分散到多个节点，一般仅适合无状态并发抓取，**普通日常浏览与登录态站点不建议开启**，否则极易触发风控。

### 4. `rules` 与 `rule-providers`（分流规则与规则集）

Mihomo 内核采用 **自上而下、首次命中即停止**（First-Match）的匹配顺序。每一条规则包含三个部分：`匹配类型, 匹配值, 目标策略组`。例如：

- `DOMAIN-SUFFIX,openai.com,AI-Work`：只要域名以 `openai.com` 结尾，立刻交由 `AI-Work` 策略组处理，不再往下继续匹配。
- `DOMAIN-KEYWORD,anthropic,AI-Work`：域名包含关键字即命中。
- `IP-CIDR,192.168.0.0/16,DIRECT,no-resolve`：局域网网段强制直连，并加 `no-resolve` 避免触发多余的反向 DNS 查询。
- `GEOIP,CN,DIRECT`：根据 IP 地理库判定为中国大陆 IP 时直连。
- `RULE-SET,cn-domains,DIRECT`：引用外部 `rule-providers` 维护的大规模规则集，无需在主配置里塞进上万行规则。
- `MATCH,Proxy`：必须放在整张规则表最底部作为兜底出口，代表前面全部未命中的未知流量走向何处。

## 三、规则（Rule）、全局（Global）与直连（Direct）深度对比

| 维度 | 规则模式（Rule，日常首选） | 全局模式（Global，仅排障/特例） | 直连模式（Direct，对比诊断） |
|---|---|---|---|
| **国内常见站点与视频** | 命中直连规则，走本地宽带（低延迟、不扣机场流量） | 强制绕道海外节点（延迟翻倍、白白烧光机场流量） | 走本地宽带 |
| **海外受限与 AI 站点** | 命中代理或专属策略组，精准分区出口 | 全部走全局选定的单一节点 | 走本地宽带（通常超时或无法访问） |
| **月度流量消耗效率** | 最高（仅海外代理流量计入套餐） | 最低（国内刷剧、更新软件全额扣套餐流量，甚至乘以节点倍率） | 0 机场流量消耗 |
| **推荐应用场景** | 95% 以上日常办公、影音、开发与手机常驻 | 临时验证某个冷门海外域名是否漏写进规则；全链路排障 | 验证本地宽带本身是否正常，排除代理客户端干扰 |

### 假设计算案例：误开全局模式 1 个月会白烧多少流量？

> **说明（假设计算案例）：** 以下算术基于常规家庭宽带使用行为设定，用于直观量化规则模式与全局模式的成本差距。

假设一位用户每月购买的是本站常见入门月付档：**¥20 / 120 GB**。他本月实际海外工作与 1080P YouTube 仅消耗 50 GB，但同时在电脑和手机上观看了 40 小时国内 1080P 长视频（约 70 GB），并自动完成了 1 次系统更新与 1 款游戏补丁下载（约 30 GB）：

- **开启规则模式（Rule）**：国内 70 GB 视频 + 30 GB 系统与游戏更新全部命中 `DIRECT` 走本地宽带，机场套餐仅扣除 **50 GB**，月末剩余 70 GB，轻松够用。
- **误开全局模式（Global）**：全部 `50 + 70 + 30 = 150 GB` 全部灌入海外代理通道！不仅第 24 天就把 120 GB 套餐彻底打爆断网，而且如果恰好选了一个 `2×` 倍率节点，实际扣费量会飙升到 `150 × 2 = 300 GB`，相当于额外浪费了价值近 ¥30 的流量额度，还让国内视频全程绕远路卡顿。

## 四、Fake-IP 与 Redir-Host 通俗原理解析

在 Clash / Mihomo 配置文件的 `dns.enhanced-mode` 字段中，经常能看到 `fake-ip` 与 `redir-host` 两个选项。用通俗语言拆解它们的区别：

### 1. Redir-Host（传统真实解析模式）

当浏览器访问一个海外网站时，系统必须先向本地 DNS 服务器发起真实查询，等待拿到真实的海外 IP 后，再把连接交给代理内核，内核同时反查域名来匹配分流规则。
- **优点**：系统里看到的是真实 IP，对局域网设备、公司内网客户端、部分严格校验真实 IP 的游戏反作弊程序兼容性极高。
- **缺点**：每次首次访问新域名都要经历一轮真实的 DNS 往返等待，不仅多出一跳延迟，如果上游 DNS 配置不当还更容易遭遇本地 DNS 污染或泄漏。

### 2. Fake-IP（虚拟映射加速模式）

开启 `fake-ip` 后，浏览器向本地 DNS 询问任何域名，Mihomo 内核**不需要等待远程解析，而是毫秒级直接返回一个本地保留段虚拟 IP（默认 `198.18.0.0/15`）**，并在内存里记下“这个虚拟 IP 对应哪个真实域名”。紧接着浏览器发起连接，内核看到虚拟 IP 后直接取出原始域名匹配分流规则，并把域名原封不动交给海外落地节点去做最终解析。
- **优点**：大幅降低首包响应延迟，彻底避免本地运营商对海外域名的 DNS 污染与本地解析泄漏，是现代桌面与 OpenWrt 软路由的高效方案。
- **缺点**：如果某些软件（如企业内网 VPN、局域网 NAS 发现工具、在线游戏联机客户端或 NTP 时间同步服务）强依赖真实 IP 地址，收到 `198.18.x.x` 会工作异常。
- **最佳实践**：日常开启 `fake-ip` 时，务必配置完善的 `fake-ip-filter` 白名单，把 `*.lan`、`*.local`、NTP 时间服务器、局域网服务与常见联机游戏检测域名排除在虚拟 IP 之外。

## 五、可直接套用的安全覆写模板（Mihomo / Clash YAML 占位版）

> **安全说明：** 以下模板严格采用占位节点参数（`example.invalid` 与 `REPLACE_WITH_YOUR_NODE`），不含任何真实服务器地址或敏感凭证。实际使用时，**不要直接修改机场拉取的原始文件**，建议在 Clash Verge Rev、FlClash 或 Clash Mi 的“配置覆写（Merge / Profiles Override）”功能中仅合并 `dns`、`proxy-groups` 与前置 `rules` 区块。

```yaml
# Mihomo (原 Clash Meta) 安全分流与 DNS 基准模板（仅示例占位，无真实凭据）
mixed-port: 7897
allow-lan: false
bind-address: 127.0.0.1
mode: rule
log-level: info
ipv6: false

# 1. DNS 与 Fake-IP 安全配置（防止本地污染并排除内网/时间同步域名）
dns:
  enable: true
  listen: 127.0.0.1:1053
  ipv6: false
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "localhost.ptlogin2.qq.com"
    - "time.*.com"
    - "ntp.*.com"
    - "+.stun.*.*"
    - "+.msftconnecttest.com"
    - "+.msftncsi.com"
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query
  proxy-server-nameserver:
    - https://dns.alidns.com/dns-query

# 2. 占位节点示例（实际由你的合法订阅自动注入，切勿把真实节点公开分享）
proxies:
  - name: "JP-Example-Node-01"
    type: vless
    server: jp-node.example.invalid
    port: 443
    uuid: 00000000-0000-0000-0000-000000000000
    network: tcp
    tls: true
    udp: true
    servername: www.example.com

  - name: "SG-Example-Node-01"
    type: vless
    server: sg-node.example.invalid
    port: 443
    uuid: 00000000-0000-0000-0000-000000000000
    network: tcp
    tls: true
    udp: true
    servername: www.example.com

# 3. 策略组：将 AI 办公、流媒体与日常代理彻底隔离
proxy-groups:
  - name: "Proxy-Main"
    type: select
    proxies:
      - "Auto-Fallback"
      - "JP-Example-Node-01"
      - "SG-Example-Node-01"
      - DIRECT

  - name: "AI-Work"
    type: select
    # 强烈建议手动固定在官方支持地区的单一干净节点（如日/新/美），避免自动跳 IP
    proxies:
      - "JP-Example-Node-01"
      - "SG-Example-Node-01"

  - name: "Streaming-Media"
    type: select
    proxies:
      - "SG-Example-Node-01"
      - "JP-Example-Node-01"
      - "Proxy-Main"

  - name: "Auto-Fallback"
    type: fallback
    proxies:
      - "JP-Example-Node-01"
      - "SG-Example-Node-01"
    url: "https://www.gstatic.com/generate_204"
    interval: 300

# 4. 核心分流规则（自上而下首次命中即停止）
rules:
  # 局域网与私有地址段强制直连（no-resolve 避免触发多余 DNS 查询）
  - IP-CIDR,127.0.0.0/8,DIRECT,no-resolve
  - IP-CIDR,10.0.0.0/8,DIRECT,no-resolve
  - IP-CIDR,172.16.0.0/12,DIRECT,no-resolve
  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve

  # AI 办公服务固定走独立低风控地区策略组
  - DOMAIN-SUFFIX,openai.com,AI-Work
  - DOMAIN-SUFFIX,chatgpt.com,AI-Work
  - DOMAIN-SUFFIX,oaistatic.com,AI-Work
  - DOMAIN-SUFFIX,oaiusercontent.com,AI-Work
  - DOMAIN-SUFFIX,anthropic.com,AI-Work
  - DOMAIN-SUFFIX,claude.ai,AI-Work
  - DOMAIN-SUFFIX,gemini.google.com,AI-Work
  - DOMAIN-SUFFIX,generativelanguage.googleapis.com,AI-Work

  # 主流海外流媒体定向策略组
  - DOMAIN-SUFFIX,netflix.com,Streaming-Media
  - DOMAIN-SUFFIX,nflxvideo.net,Streaming-Media
  - DOMAIN-SUFFIX,disneyplus.com,Streaming-Media
  - DOMAIN-SUFFIX,youtube.com,Streaming-Media
  - DOMAIN-SUFFIX,googlevideo.com,Streaming-Media

  # 常见国内高频站点与系统/云盘直连防偷跑示例
  - DOMAIN-SUFFIX,cn,DIRECT
  - DOMAIN-SUFFIX,baidu.com,DIRECT
  - DOMAIN-SUFFIX,bilibili.com,DIRECT
  - DOMAIN-SUFFIX,qq.com,DIRECT
  - DOMAIN-SUFFIX,weixin.qq.com,DIRECT
  - DOMAIN-SUFFIX,taobao.com,DIRECT
  - DOMAIN-SUFFIX,jd.com,DIRECT
  - DOMAIN-SUFFIX,steamcontent.com,DIRECT

  # 中国大陆 IP 兜底直连，其余未命中流量走主代理
  - GEOIP,CN,DIRECT
  - MATCH,Proxy-Main
```

### 上述模板的 4 个安全工程要点

1. **`bind-address: 127.0.0.1` 与 `allow-lan: false`**：普通个人电脑无需局域网共享代理时务必保持关闭，防止连接咖啡馆、酒店或公司公共 Wi-Fi 时，局域网内其他设备扫描并盗用你的本地代理端口。
2. **AI 策略组采用 `select` 而非 `url-test`**：把 ChatGPT、Claude、Gemini 锁定在固定地区节点，避免内核每 5 分钟测速把出口从日本切到美国又切回香港，从而大幅降低账号风控与重新登录频率。
3. **`steamcontent.com` 等大体积下载域直连**：防止游戏下载、系统镜像更新误走海外代理瞬间榨干月度流量。
4. **遵循“覆写优先于手改”**：在桌面端把上述片段保存为局部覆写脚本（Merge），既能继续同步机场新增或替换的节点，又能永久保留自己的分流与安全边界。

## 六、为什么绝不能把订阅链接发给陌生在线转换网站？

搜索引擎里充斥着大量“免费 Clash 订阅在线转换”网页。很多新手为了把 Base64 或 V2Ray 链接转成 Clash YAML，随手就把自己的私人订阅链接粘贴了进去。这背后的风险极其严重：

1. **完整凭证实时暴露**：在线转换后端必须主动去请求你的原始订阅 URL 才能下载并改写配置。只要对方服务器记录一行访问日志，就同时拿到了你的**机场账户订阅 Token + 全部节点服务器地址与密码**。
2. **隐蔽流量盗刷与节点倒卖**：恶意转换站可以把收集到的有效订阅池打包分发或做成“免费公益节点”引流，你的 150 GB 月流量可能在几天内被陌生人悄悄刷空，甚至因为多地高并发导致你的机场账号被封禁。
3. **规则投毒与流量劫持**：不可信的在线转换器完全可以在生成的 YAML 规则顶部悄悄插入几条指向恶意中间人节点的规则（例如劫持加密货币交易所、网银登录或软件下载域名），普通用户面对上千行规则根本无从察觉。

### 安全转换与格式兼容的 3 种合规替代方案

- **方案 1（最省心）**：直接在机场官方后台选择对应客户端的专用订阅按钮（如今大多数正规支持 Clash 的面板都原生提供 Clash YAML / sing-box / Base64 多入口）。
- **方案 2（多格式原生客户端）**：直接选用同时兼容多种格式的现代开源客户端，例如桌面端 [v2rayN](/clients/v2rayn/)、全平台 [Hiddify](/clients/hiddify/) 或 [Karing](/clients/karing/)，在本地直接解析订阅，无需经过任何第三方中转服务器。
- **方案 3（本地自建或本地转换工具）**：确有高级自定义分流需求的技术用户，在本地机器（`127.0.0.1`）通过 Docker 或开源本地二进制运行开源转换器，或直接使用 Mihomo 原生的 `proxy-providers` 节点集引用机制加载远程节点。

## 七、订阅自动更新频率与 Token 重置卫生习惯

配置跑通只是开始，养成良好的日常维护习惯同样重要：

1. **自动更新间隔设为 12–24 小时**：机场偶尔会更换落地机房 IP 或调整入口域名，开启 12–24 小时自动更新既能及时拿到新节点，又不会因为高频刷新触发面板限流（HTTP 429/403）或频繁打断长连接。
2. **定期核查客户端版本与内核代际**：当某天更新订阅后突然出现“不支持的协议类型”报错，多半是机场新增了 `VLESS + Reality`、`Hysteria 2` 或 `AnyTLS` 节点。前往[客户端总览](/clients/)检查你的软件是否仍基于活跃维护的 Mihomo 或 sing-box 内核。
3. **更换设备或怀疑泄露时立即重置订阅**：卖掉旧手机、重装公共电脑，或者不小心在录屏/截图中露出了订阅地址时，第一时间登录机场官网后台点击**重置订阅链接（Reset Token）**，旧链接立即作废。
4. **遇错先隔离再求助**：遇到订阅无法更新、配置解析报错或 DNS 分流异常时，请直接使用本站纯前端本地运行的[故障诊断助手](/guide/diagnose/)逐层排查，切勿在公开聊天群里直接贴完整原始 YAML 文件。

## 八、常见问题（FAQ）

### 什么是订阅链接？为什么导入客户端后会自动出现几十个节点？

订阅链接本质上是一个带个人身份凭证（Token）的 HTTPS 配置下载地址。客户端拉取该地址后，会下载机场后台实时生成的节点清单与分流规则文本（如 Clash YAML 或 sing-box JSON），从而免去手动逐条输入服务器地址与密钥的繁琐步骤。当机场更换或新增服务器时，你只需点击一次更新订阅即可同步全部变动。

### 为什么同一个订阅链接在 Clash Verge Rev 里能用，放到老版 Clash 或 sing-box 里却报错？

一方面不同内核使用不同配置格式（Mihomo 用 Clash YAML，sing-box 用严格 JSON），另一方面老版已停更的 Clash 内核不支持 VLESS、Reality、Hysteria 2 或 AnyTLS 等现代协议字段，必须迁移至现代 Mihomo 或 sing-box 内核客户端。你可以在[客户端兼容性查询器](/clients/platform/)核对各软件对应的内核与格式。

### 规则模式（Rule）、全局模式（Global）和直连模式（Direct）日常到底该选哪一个？

日常 95% 以上场景都应固定在规则模式（Rule），让国内站点直连、海外受限站点按策略组走代理；全局模式仅适合临时测试全流量通路或极端规则缺失场景；直连模式则用于关闭代理转发以排查本地宽带本身是否断网。

### Fake-IP 和 Redir-Host 有什么区别？普通用户开启 Fake-IP 会有副作用吗？

Fake-IP 会立刻返回虚拟保留地址（如 `198.18.0.0/15`）以省去首次 DNS 查询延迟并减少本地 DNS 污染，但可能影响部分依赖真实 IP 的局域网工具、公司内网 VPN 或部分游戏反作弊校验；遇到此类冲突时可将对应内网域名加入 `fake-ip-filter` 或切换 Redir-Host。

### 把机场订阅链接贴到第三方免费“在线订阅转换网站”有什么安全风险？

订阅链接中直接包含你的账户 Token，且转换后的完整配置包含所有节点服务器密码与 UUID。提交给来历不明的第三方在线转换服务器，相当于把自己的节点账号凭证原封不动交给了陌生服务器，存在流量被盗刷、配置被注入恶意劫持规则甚至泄露访问记录的风险。

### 如果机场只提供 Base64 节点订阅而我用 Clash，怎么在不泄露隐私的前提下转换？

最安全的做法是优先使用机场后台自带的“复制 Clash 订阅”按钮；若确实没有，应在本地电脑运行开源内核转换工具或使用支持原生多格式解析的客户端（如 Mihomo 的 `proxy-providers` 机制、[Hiddify](/clients/hiddify/)、[Karing](/clients/karing/) 或 [v2rayN](/clients/v2rayn/)），切忌把私人 URL 提交给公共陌生转换站。

### 如何在保留机场自动更新节点的同时，加上自己定制的 AI 和流媒体分流规则？

不要直接手动修改拉取下来的原始 YAML 文件（下次更新会被覆盖），而应使用 [Clash Verge Rev](/clients/clash-verge-rev/)、[FlClash](/clients/flclash/) 或 [Clash Mi](/clients/clash-mi/) 提供的“覆写（Merge / Script）”功能，在合并阶段仅覆盖 `dns`、`proxy-groups` 或前置 `rules`，即可兼顾节点自动更新与自定义分流。

### 订阅自动更新间隔设为多久比较合理？为什么不要设为每 5 分钟更新一次？

推荐将自动更新间隔设为 12 小时或 24 小时。过于频繁的自动拉取既会触发部分机场面板的 API 频率限制（导致返回 429/403 报错），又会在每次重载配置时短暂打断正在进行的长连接（如 SSH、语音会议或大文件下载）。

### 怀疑自己的订阅链接不小心发到微信群或泄露给了别人，应该怎么补救？

立即登录机场官方用户面板，找到“重置订阅链接 / Reset Subscription Token”按钮一键作废旧凭证，同时修改面板登录密码；随后在自己全部设备的客户端里删除旧配置并重新导入新生成的订阅链接。

### 为什么有些机场的规则文件里已经分流了，我的百度网盘或国内视频依然走掉了机场流量？

常见原因有四类：客户端被误切到了全局模式；规则集过于陈旧缺失国内新 CDN 域名；国内软件走了非标准端口或直连 IP 未命中 GeoIP 规则；或者配置末尾兜底规则 `MATCH` 指向了代理且前置直连规则未覆盖对应域名。可以在客户端的“连接（Connections）”面板实时搜索对应进程或域名，查看它究竟命中了哪一条规则。
