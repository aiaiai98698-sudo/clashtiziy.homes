---
title: "sing-box for iOS（SFI）使用指南：JSON 架构解析、.srs 二进制规则集与 50MB 内存优势｜clash梯子云"
shortTitle: "sing-box for iOS"
description: "sing-box for iOS（SFI）iPhone/iPad 实战手册：官方 Apple 文档与 SFI/SFM/SFT 命名辨别、sing-box 原生 JSON 配置与 Clash YAML 根本差异、.srs 二进制规则集为何在 iOS 50MB 内存红线下表现出色，以及与 Hiddify、Karing 对比。"
category: 客户端档案
dataStatusLabel: 官方入口核查：2026-12-09
schemaType: TechArticle
updatedAt: 2026-12-19
faqs:
  - q: "找不到旧名称的sing-box应用怎么办？"
    a: "不要凭记忆在 App Store 随便搜索并安装同名应用。Apple 商店分发策略和商品名称可能随周期调整，正确做法是先访问官方 Apple 客户端文档页核对当前有效的商店入口、TestFlight 说明与开发者身份，避免误装山寨软件。"
  - q: "sing-box for iOS官方下载入口在哪里？"
    a: "经 2026-12-09 核对，官方权威入口为 sing-box 官方 Apple 平台文档页（sing-box.sagernet.org/clients/apple/）。由于商店上架名称或地区可见性可能变化，实际下载安装应以该官方文档当下给出的正版跳转链接为准。"
  - q: "sing-box for iOS能使用所有机场套餐吗？"
    a: "不能保证。SFI 是面向原生 sing-box JSON 配置文件的官方图形客户端，不会自动兼容所有机场的 Clash YAML 或老旧 Base64 订阅；导入前须确认机场直接下发合规版本的 sing-box 配置，或通过自己可控的本地转换流程生成与当前内核版本匹配的 JSON。"
  - q: "为什么把机场的 Clash YAML 订阅链接直接填进 SFI 会报错无法解析？"
    a: "因为 SFI 只识别 sing-box 原生 JSON 结构（顶层由 log、dns、inbounds、outbounds、route 等对象组成），不解析 Clash 的 proxies、proxy-groups 和 YAML 缩进语法。如果机场未提供 sing-box 专用订阅链接，需确认服务商是否支持输出 sing-box 格式，或改用内置格式适配层的第三方客户端。"
  - q: "同样受限于 iOS 50MB 扩展内存上限，为什么 SFI 配合 .srs 规则集不容易闪退？"
    a: "传统客户端加载纯文本规则集或庞大 GeoSite.dat 时，需要在内存中反序列化整棵词典树，极易逼近 iOS 对 NEPacketTunnelProvider 的 50MB 物理内存天花板；而 sing-box 推出的 .srs（rule-set）二进制编译格式经过压缩与结构优化，按需加载且内存占用显著收窄，非常适合移动终端长期驻留。"
  - q: "升级新版 SFI 后原本能用的 JSON 配置文件突然报 deprecated 或启动失败怎么办？"
    a: "sing-box 内核版本演进节奏很快，大版本（如 1.11/1.12 等周期）常会废弃旧版 geoip/geosite 字段或调整 DNS/inbound 参数格式。升级前先保留旧版配置副本，遇到报错时查看 SFI 日志中的具体废弃字段提示，并对照官方文档更新为新版 rule_set 与对应路由字段。"
  - q: "SFI 和 Hiddify、Karing 同样基于 sing-box 内核，日常用 iPhone 应该选哪一款？"
    a: "如果你追求零中间层、完全透明的原生 sing-box JSON 控制权、习惯自己维护精简配置或机场已提供高质量 sing-box 订阅，选官方 SFI 最纯粹；如果手头只有传统机场 Clash/Base64 订阅且不想手工编写 JSON，第三方封装客户端 Hiddify 或 Karing 的开箱门槛更低。"
---

# sing-box for iOS（SFI）移动端实战指南：JSON 体系、.srs 二进制规则与内存优化

> **Answer-First 核心结论：** **sing-box for iOS（官方简称 SFI）** 是新一代通用代理核心 `sing-box` 面向 **iPhone 与 iPad** 推出的官方图形化客户端。与主流付费 iOS 客户端不同，SFI 不做任何“魔改格式”或闭源黑盒，而是**原汁原味执行标准 sing-box JSON 配置**。它在 iOS 平台最硬核的工程红利，是借助编译型 **`.srs` 二进制规则集（rule-set）** 显著压缩内存占用，在 Apple 严苛的 **50MB 网络扩展内存红线**下依然能够稳定常驻；但它的前置门槛也很明确——**无法直接吞下普通机场的 Clash YAML**，需要原生 sing-box 订阅或自行维护兼容版本的 JSON 配置。

## 基础档案与 Apple 官方分发状态核验

以下信息依据 2026-12-09 客户端资料库整理。由于 Apple 商店名称与审核分发状态具有动态变化特性，每次下载或换机重装前务必先回到官方文档页核实当下有效入口：

| 档案条目 | 资料库核对事实 | 移动端装机核验重点 |
|---|---|---|
| 软件名称与简称 | sing-box for iOS（`sing-box-ios` / 别名 `SFI`） | 属于官方 `SFI`（iOS）/ `SFM`（macOS）/ `SFT`（tvOS）三端命名体系 |
| 目标运行设备 | iOS / iPadOS | 与桌面端 [sing-box for macOS](/clients/sing-box-macos/) 属于不同交互形态与权限沙盒 |
| 核心引擎与格式 | 原生 `sing-box` 内核 / 标准 JSON 配置 | 不内置 Clash YAML 解析器，需确保 JSON 字段与客户端内置核心版本匹配 |
| 官方权威文档入口 | [sing-box Apple 客户端官方文档](https://sing-box.sagernet.org/clients/apple/) | 认准官方文档指向的当前 App Store 入口或官方渠道，拒绝仿冒付费应用 |
| 资料查阅日期 | 2026-12-09 | 升级前务必阅读 Changelog，核对是否存在旧版 JSON 字段废弃变更 |
| 移动端横向对比 | [Hiddify](/clients/hiddify/)、[Karing](/clients/karing/)、[Shadowrocket](/clients/shadowrocket/) | 覆盖“第三方 sing-box 封装”与“传统付费买断生态”两类选择 |

**为什么必须认识官方 `SFI / SFM / SFT` 命名体系？**
在 iOS 商店生态里，官方 `sing-box` 曾因名称调整让不少用户搜不到旧标题，进而误装名称近似的第三方订阅制或广告软件。记住这套缩写后，你只需核对两件事：

1. 直接通过 `sing-box.sagernet.org/clients/apple/` 跳转商店页面，确认开发者身份与官方仓库一致；
2. 明确你需要在 iPhone/iPad 上找的是 **SFI**，而不是命令行核心或桌面安装包。

## sing-box JSON 与 Clash YAML 的本质结构差异

很多从 Clash 体系转来的 iPhone 用户第一次打开 SFI 时会卡壳：“我把机场订阅链接贴进 Remote Profile，为什么直接提示 `invalid character` 或 `unknown field`？”核心原因在于两者不仅文件语法（JSON vs YAML）不同，**路由和策略的建模哲学也完全不同**：

| 结构维度 | Clash YAML 体系 | sing-box 原生 JSON 体系（SFI） |
|---|---|---|
| 配置文件语法 | YAML 缩进语法，允许注释与灵活锚点 | 严格标准 JSON（双引号键值、无尾随逗号、需严格符合对应版本 Schema） |
| 入口流量声明 | 在移动客户端常由 App 自动封装，不总需手写 `inbounds` | 显式声明 `inbounds`，iOS 上通常为 `tun` 虚拟接口类型 |
| 节点与策略组 | 节点放在 `proxies`，策略组放在 `proxy-groups` | 节点、直连、拦截与策略组（`selector` / `urltest`）**统一抽象为 `outbounds`** |
| 分流规则库机制 | 传统多用 `GEOIP` / `RULE-SET` 文本规则或 `GeoSite.dat` | 现代版本全面推行模块化 **`rule_set`（`.srs` 二进制规则集）**，大幅淘汰笨重全量数据库 |
| DNS 分流架构 | `default-nameserver` + `nameserver` + `fallback` 组合 | `dns.servers` + `dns.rules` 显式按规则绑定不同上游解析器，逻辑更像编程语言 |

搞清楚“**策略组也是 outbound**”和“**规则集转向 `.srs`**”这两点，你看懂任何一份 SFI 配置文件都会轻松一大半。

## iOS 50MB 内存天花板下的杀手锏：`.srs` 二进制规则集

iOS 操作系统对所有第三方代理应用的 `NEPacketTunnelProvider` 网络扩展进程都设有一条无法绕过的铁律——**物理内存上限约 50MB**。在传统客户端上，只要同时加载完整的 `geosite.dat`、庞大去广告纯文本列表和上百个节点，iPhone 锁屏切后台几分钟就会因为内存超标被系统静默终止连接。

SFI 在这方面的工程优势非常直接：

1. **`.srs`（sing-box rule-set）二进制格式瘦身**：与动辄数十兆、启动时需要全量解析进内存的纯文本规则或旧版 `.dat` 文件不同，`.srs` 是预先编译优化过的紧凑二进制规则集。客户端在 iOS 上只需按需引入真正用到的几个小体积 `.srs` 模块（如国内域名集、国内 IP 段集、特定流媒体或 AI 服务域名集），内存峰值往往能压在远低于 50MB 的安全水位。
2. **明确控制 TUN 的 `auto_route` 与 MTU**：iPhone 蜂窝网络与 Wi-Fi 频繁切换时，合理的 `tun` 地址段与严格路由排除能让扩展进程保持低占用、少重连。
3. **关闭非必要的远程规则高频刷新与 `trace/debug` 日志**：移动端保持 `log.level` 为 `warn` 或 `error`，既省内存又减少闪存写入和电池消耗。

### 面向 iPhone 的轻量化 SFI 原生 JSON 骨架示例（纯占位符）

下面展示一份**仅含占位符、不含任何真实节点和订阅 URL** 的 SFI 结构示范，帮助你理解 iOS 上 `tun` 入站、`selector` 出站与 `.srs` 规则集是如何串联起来的（实际使用时请按你当前安装的 SFI 内核版本文档核对最新字段写法）：

```json
{
  "log": {
    "level": "warn",
    "timestamp": true
  },
  "dns": {
    "servers": [
      {
        "tag": "dns_local",
        "address": "223.5.5.5",
        "detour": "direct"
      },
      {
        "tag": "dns_remote",
        "address": "https://dns.google/dns-query",
        "detour": "proxy_select"
      }
    ],
    "rules": [
      {
        "domain_suffix": ["corp.example.invalid", "local.example.invalid"],
        "server": "dns_local"
      }
    ],
    "final": "dns_remote",
    "strategy": "ipv4_only"
  },
  "inbounds": [
    {
      "type": "tun",
      "tag": "tun-in",
      "interface_name": "utun0",
      "inet4_address": "172.19.0.1/30",
      "auto_route": true,
      "strict_route": true,
      "stack": "system"
    }
  ],
  "outbounds": [
    {
      "type": "selector",
      "tag": "proxy_select",
      "outbounds": ["node_placeholder_a", "direct"]
    },
    {
      "type": "vless",
      "tag": "node_placeholder_a",
      "server": "203.0.113.10",
      "server_port": 443,
      "uuid": "REPLACE_WITH_YOUR_UUID",
      "tls": {
        "enabled": true,
        "server_name": "edge.example.invalid"
      }
    },
    {
      "type": "direct",
      "tag": "direct"
    }
  ],
  "route": {
    "rules": [
      {
        "ip_is_private": true,
        "outbound": "direct"
      },
      {
        "domain_suffix": ["corp.example.invalid"],
        "outbound": "direct"
      },
      {
        "rule_set": ["geoip-cn-placeholder", "geosite-cn-placeholder"],
        "outbound": "direct"
      }
    ],
    "rule_set": [
      {
        "tag": "geoip-cn-placeholder",
        "type": "remote",
        "format": "binary",
        "url": "https://rules.example.invalid/geoip-cn.srs",
        "download_detour": "proxy_select"
      },
      {
        "tag": "geosite-cn-placeholder",
        "type": "remote",
        "format": "binary",
        "url": "https://rules.example.invalid/geosite-cn.srs",
        "download_detour": "proxy_select"
      }
    ],
    "final": "proxy_select",
    "auto_detect_interface": true
  }
}
```

**阅读这份骨架时的 3 条关键安全提醒：**
1. `203.0.113.10` 和 `*.example.invalid` 均为 RFC 保留的测试占位地址，直接导入无法上网，仅用于校验 JSON 层级；
2. 切勿把你的私人机场订阅链接发给来历不明的在线“Clash 转 sing-box”转换网站，如需转换务必使用机场官方自带的 sing-box 订阅出口，或在个人可控的本地/私有环境中处理（详见[订阅安全防护指南](/guide/subscription/)）；
3. `download_detour` 用于指定首次拉取远程 `.srs` 文件所走的出口，若当前尚未连通代理，初次拉取远端托管在海外仓库的规则集可能会超时，需要确保规则源在本地可达或先准备本地离线 `.srs`。

## iPhone 日常导入与故障定位实操

在 SFI 中管理配置文件时，优先利用以下移动工作流提升效率：

1. **三类导入路径**：
   - **Remote（远程订阅）**：适用于机场直接提供合规 sing-box JSON 链接的场景，支持设置合理的自动更新间隔（建议 24 小时以上，减少移动流量消耗）；
   - **Local（本地文件 / iCloud 同步）**：在电脑上用编辑器写好并通过命令行检验语法无误的 `.json` 文件，通过 AirDrop 或个人 iCloud Drive 传进 iPhone 的 SFI 沙盒导入，杜绝在手机小屏幕上敲大括号出错；
   - **二维码扫描**：适合把单套精简配置或远程配置链接快速录入 iPad / 备用机。
2. **三类高频报错快速排查**：
   - **提示 `decode config` / `unknown field`**：绝大多数是因为 JSON 模板写于旧版 sing-box，而当前 App Store 更新后的 SFI 已经升级了内核版本并移除了废弃字段。打开 SFI 日志页定位具体报错键名，对照官方文档修正即可；
   - **打开开关后一直停留在“正在连接”或秒断**：检查 `inbounds` 是否声明了 `tun` 入站，以及 `rule_set` 指向的远程 `.srs` 链接是否全部超时无法下载；
   - **连上后国内银行/支付 App 异常或无法打开局域网路由器**：确认 `route.rules` 最顶部保留了 `"ip_is_private": true` 指向 `direct`，避免局域网段被吞进代理隧道。

## 横向对比：sing-box for iOS（SFI）vs Hiddify vs Karing

同样在 iPhone 上运行 `sing-box` 内核，官方原版与第三方封装的定位差异极大：

| 对比维度 | sing-box for iOS（SFI） | [Hiddify](/clients/hiddify/) | [Karing](/clients/karing/) |
|---|---|---|---|
| 产品来源与定位 | `sing-box` 官方原生 Apple 客户端 | 跨五端开源多协议客户端 | 基于 `sing-box` 生态的多订阅跨平台客户端 |
| 机场订阅开箱门槛 | 较高：要求原生合规 sing-box JSON 配置 | 较低：兼容多种常见机场订阅与自动转换 | 较低：资料记录支持 Clash/sing-box 路由规则解析 |
| 50MB 内存可控度 | 极高：原生 `.srs` + 无冗余中间层，最纯粹省内存 | 中等：自动封装带来的便利性伴随一定额外开销 | 中高：支持多订阅管理，需留意规则体积控制 |
| 适合的 iPhone 用户 | 熟悉 JSON、拥有原生 sing-box 订阅或自建节点、追求极致轻稳的极客用户 | 不想折腾配置文件、追求一键导入即用的新手 | 同时持有多个机场订阅、希望兼顾 Clash 规则习惯的跨端用户 |

如果你在 MacBook 上也想使用同源官方客户端，注意桌面端的架构、权限与终端联动和 iOS 完全不同，请单独查阅 [sing-box for macOS（SFM）实战指南](/clients/sing-box-macos/)。

## 常见问题（FAQ）

### 找不到旧名称的sing-box应用怎么办？

不要凭记忆在 App Store 随便搜索并安装同名应用。Apple 商店分发策略和商品名称可能随周期调整，正确做法是先访问 [sing-box 官方 Apple 客户端文档页](https://sing-box.sagernet.org/clients/apple/) 核对当前有效的商店入口、TestFlight 说明与开发者身份，避免误装山寨软件。

### sing-box for iOS官方下载入口在哪里？

经 2026-12-09 核对，官方权威入口为 [sing-box 官方 Apple 平台文档页](https://sing-box.sagernet.org/clients/apple/)。由于商店上架名称或地区可见性可能变化，实际下载安装应以该官方文档当下给出的正版跳转链接为准。

### sing-box for iOS能使用所有机场套餐吗？

不能保证。SFI 是面向原生 `sing-box` JSON 配置文件的官方图形客户端，不会自动兼容所有机场的 Clash YAML 或老旧 Base64 订阅；导入前须确认机场直接下发合规版本的 `sing-box` 配置，或通过自己可控的本地转换流程生成与当前内核版本匹配的 JSON。

### 为什么把机场的 Clash YAML 订阅链接直接填进 SFI 会报错无法解析？

因为 SFI 只识别 `sing-box` 原生 JSON 结构（顶层由 `log`、`dns`、`inbounds`、`outbounds`、`route` 等对象组成），不解析 Clash 的 `proxies`、`proxy-groups` 和 YAML 缩进语法。如果机场未提供 `sing-box` 专用订阅链接，需确认服务商是否支持输出 `sing-box` 格式，或改用内置格式适配层的第三方客户端。

### 同样受限于 iOS 50MB 扩展内存上限，为什么 SFI 配合 .srs 规则集不容易闪退？

传统客户端加载纯文本规则集或庞大 `GeoSite.dat` 时，需要在内存中反序列化整棵词典树，极易逼近 iOS 对 `NEPacketTunnelProvider` 的 50MB 物理内存天花板；而 `sing-box` 推出的 `.srs`（rule-set）二进制编译格式经过压缩与结构优化，按需加载且内存占用显著收窄，非常适合移动终端长期驻留。

### 升级新版 SFI 后原本能用的 JSON 配置文件突然报 deprecated 或启动失败怎么办？

`sing-box` 内核版本演进节奏很快，大版本（如 1.11/1.12 等周期）常会废弃旧版 `geoip`/`geosite` 字段或调整 DNS/`inbound` 参数格式。升级前先保留旧版配置副本，遇到报错时查看 SFI 日志中的具体废弃字段提示，并对照官方文档更新为新版 `rule_set` 与对应路由字段。

### SFI 和 Hiddify、Karing 同样基于 sing-box 内核，日常用 iPhone 应该选哪一款？

如果你追求零中间层、完全透明的原生 `sing-box` JSON 控制权、习惯自己维护精简配置或机场已提供高质量 `sing-box` 订阅，选官方 SFI 最纯粹；如果手头只有传统机场 Clash/Base64 订阅且不想手工编写 JSON，第三方封装客户端 [Hiddify](/clients/hiddify/) 或 [Karing](/clients/karing/) 的开箱门槛更低。

## 相关延伸阅读

- [返回 28 款客户端完整知识库](/clients/)
- [打开客户端兼容性筛选工具](/clients/platform/)
- [iOS / iPadOS 代理客户端生态全览](/clients/ios/)
- [sing-box for macOS（SFM）桌面端部署与开发集成指南](/clients/sing-box-macos/)
- [订阅格式差异与隐私安全防护手册](/guide/subscription/)
- [代理连接与配置报错本地诊断工具](/guide/diagnose/)
