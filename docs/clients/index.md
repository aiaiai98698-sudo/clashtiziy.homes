---
layout: wide
title: 机场代理客户端知识库（28 款归并软件、内核演进与六大平台选型）｜clash梯子云
shortTitle: 客户端知识库
description: 完整归并 28 款代理客户端实体（Clash Verge Rev、v2rayN、FlClash、Shadowrocket、Stash、OpenClash 等），系统解析 Mihomo、sing-box、Xray 内核演进、四大订阅格式差异、官方安装包防木马校验与六大平台选型决策树。
category: 客户端知识库
dataStatusLabel: 28 款实体已归并
schemaType: CollectionPage
updatedAt: 2026-12-19
faqs:
  - q: 免费开源的代理客户端是否自带可用节点或机场流量？
    a: 不自带。代理客户端是安装在本地设备上的网络配置与连接管理软件，与机场订阅服务完全独立。无论是开源免费的 Clash Verge Rev、v2rayN、FlClash，还是需要在 App Store 付费购买的 Shadowrocket、Stash、Surge 5，软件本身都不包含任何中转服务器或流量额度。
  - q: 原版 Clash 停更归档后，旧的 Clash YAML 订阅还能继续用吗？
    a: 大多数标准节点与分流规则仍可在基于 Mihomo（原 Clash.Meta）的现代客户端中使用，例如 Clash Verge Rev、FlClash、Clash Mi、Clash Party 和 OpenClash。但如果机场已切换到 VLESS Reality、Hysteria 2 或 AnyTLS 等较新协议，必须确保客户端与内核保持更新，而不能停留在归档前的旧版 Clash 内核。
  - q: Mihomo、sing-box 和 Xray 三大内核应该如何选择？
    a: 若你的主力机场提供标准 Clash YAML 订阅且习惯策略组可视化管理，Mihomo 生态上手最直接；若你需要同时在移动端、桌面端和软路由统一管理多协议与原生规则集，sing-box 生态扩展性更强；若你以节点 URI 列表、单节点精细调优或 v2rayN 与 v2rayNG 习惯为主，Xray 与 v2fly 生态更顺手。最终仍应以具体机场套餐实际下发的订阅格式为准。
  - q: 为什么同一份订阅链接在 A 客户端能导入，在 B 客户端却报错？
    a: 常见原因有三类：一是客户端识别的 User-Agent 不同，机场后端据此返回了不同格式（YAML、sing-box JSON 或 Base64 URI）；二是订阅包含目标内核尚未实现的协议字段（例如旧版内核无法解析 Reality 或 Hysteria 2 字段）；三是配置文件存在非标准覆写语法或过期规则集链接。
  - q: 为什么 clash梯子云强调区分软件实体与机场品牌 梯子云？
    a: 站名 clash梯子云 是独立中文消费研究与客户端资料站点，而品牌档案库中编号 31 的 梯子云 是一家独立商业网络订阅服务商。同样，客户端软件也不隶属于任何单一机场，混淆软件与服务商容易误信第三方修改版安装包或捆绑收费。
  - q: 搜索引擎里搜到的中文下载站提供的 Clash 安装包可以安装吗？
    a: 强烈不建议。代理软件具备接管系统网络流量和读取订阅凭据的高权限，非官方中文下载站、网盘搬运包或仿冒官网是木马、剪贴板劫持与订阅窃取的高发渠道。务必直接从项目官方 GitHub Releases 或 Apple App Store 核对开发者身份后再下载，并在安装前校验 SHA256 哈希值。
  - q: 已经归档停更的 NekoBox for Android 还能当作主力推荐吗？
    a: 不宜作为新用户主力推荐。根据本站 2026-12-09 核对记录，MatsuriDayo/NekoBoxForAndroid 已于 2026-11-21 归档，且原资料明确提示其同名 Google Play 版本存在被第三方控制的风险。现有用户应结合自身协议需求，平稳迁移至仍处于活跃维护期的 Android 客户端。
  - q: 买了支持多平台的客户端软件后，是否等于所有机场套餐都能用？
    a: 不等于。本站收录的 34 家机场中，有 15 家第三方订阅状态为未知或正文明确仅提供专属客户端（如隐形人、灵猫网络、闪跃、全球云、SOGO云），另有 13 家属于有条件支持（如快狸资料记载第三方订阅仅限一次性套餐）。下单前必须先确认目标套餐是否下发通用订阅链接。
  - q: 在一台电脑上同时安装多个代理客户端会产生冲突吗？
    a: 同时安装本身通常不冲突，但同时启动并开启系统代理或 TUN 虚拟网卡一定会产生端口占用（如 7890、7897、10808）与路由表抢占冲突。日常只应保持一个主用客户端运行，切换测试前先彻底退出前一个客户端并确认系统代理已还原。
  - q: 跨设备使用（电脑、手机、平板、软路由）是否必须全部用同一款客户端？
    a: 不必强求单一软件，更合理的做法是统一订阅格式或核心协议。例如主力订阅为 Clash YAML 时，Windows 与 macOS 用 Clash Verge Rev 或 FlClash，Android 用 FlClash 或 Clash Meta for Android，iOS 用 Stash 或 Clash Mi，OpenWrt 用 OpenClash 或 Nikki，即可保持接近的策略组与分流逻辑。
---

# 机场代理客户端知识库（28 款归并软件与六大平台选型）

> **Answer-First 核心边界：** 代理客户端是运行在用户终端上的网络配置与连接管理软件，与机场订阅服务完全独立。开源免费软件不自带节点与流量；App Store 付费软件（如 Shadowrocket、Stash、Surge 5）的软件买断或内购费用，也完全不包含任何机场服务。选对客户端的核心不是追捧单一软件名，而是按“操作系统 → 底层内核 → 订阅格式 → 机场第三方政策 → 官方下载校验”五步逐层核对。

- **按六大操作系统进入实操指南：** [Windows 指南（10 款）](/clients/windows/) · [macOS 指南（11 款）](/clients/macos/) · [Android 指南（8 款）](/clients/android/) · [iOS / iPadOS 指南（11 款）](/clients/ios/) · [Linux 指南（10 款）](/clients/linux/) · [OpenWrt / 路由器指南（5 款）](/clients/router/)
- **交互式筛查工具：** [客户端兼容性查询工具（联动 34 家机场订阅政策）](/clients/platform/) · [订阅导入与断连故障诊断助手](/guide/diagnose/)
- **套餐与订阅配合核查：** [231 档机场套餐横向对比](/plans/) · [34 家机场品牌与客户端政策总库](/brands/)

## 一、28 款归并客户端实体总表（核对日期 2026-12-09）

本站将跨平台同名、历史更名及不同端分支归并为 28 个独立软件实体（数据来源为 `data/clients/clients.json`，最近一次官方入口核对日期为 2026-12-09）。下表严格区分“官方或资料明确提及的内核”与“需按当前版本核对的细节”，不做未经核实的协议承诺。

| 序 | 客户端实体 | 覆盖平台范围 | 资料提及内核 | 核心研究方向与选型重点 |
|---:|---|---|---|---|
| 01 | [Clash Verge Rev](/clients/clash-verge-rev/) | Windows、macOS、Linux | Mihomo | Mihomo、Clash YAML、系统代理与 TUN |
| 02 | [v2rayN](/clients/v2rayn/) | Windows、macOS、Linux | sing-box / Xray / V2Ray | 多核心切换、节点管理与多格式配置 |
| 03 | [FlClash](/clients/flclash/) | Windows、Android、macOS、Linux | 基于 ClashMeta（见官方说明） | 跨平台规则管理与 Clash 配置，仓库已迁至 concord-net |
| 04 | [Clash Nyanpasu](/clients/clash-nyanpasu/) | Windows、macOS、Linux | 多内核（见官方说明） | 桌面配置增强、内核切换与规则迁移 |
| 05 | [Hiddify](/clients/hiddify/) | Windows、Android、iOS/iPadOS、macOS、Linux | sing-box / Xray | 五端跨平台多协议及简化订阅导入 |
| 06 | [Karing](/clients/karing/) | Windows、Android、iOS/iPadOS、macOS、Linux | sing-box | 多订阅合并、路由规则与 sing-box 生态 |
| 07 | [Clash Mi](/clients/clash-mi/) | Windows、Android、iOS/iPadOS、macOS、Linux | Mihomo | 五端跨平台 Mihomo 与 YAML 配置管理 |
| 08 | [Clash Party](/clients/clash-party/) | Windows（原资料）、macOS、Linux（按发行版核对） | Mihomo 系（见官方说明） | 原名 Mihomo Party，项目更名、配置迁移及覆写 |
| 09 | [v2rayNG](/clients/v2rayng/) | Android | Xray / V2Ray | Android 节点管理、Xray 与 v2fly 核心 |
| 10 | [Clash Meta for Android](/clients/clash-meta-for-android/) | Android | Clash Meta | Android 规则配置、VPN 权限与包名校验 |
| 11 | [NekoBox for Android](/clients/nekobox-android/) | Android | 见官方说明 | 历史归档客户端（2026-11-21 归档）与安全迁移 |
| 12 | [sing-box for Android](/clients/sing-box-android/) | Android | sing-box | 官方图形客户端（SFA）与原生 JSON 配置 |
| 13 | [Shadowrocket](/clients/shadowrocket/) | iOS/iPadOS（原资料）、其他 Apple 设备以商店为准 | 见官方说明 | Apple 设备规则代理、节点订阅及买断边界 |
| 14 | [Stash](/clients/stash/) | iOS/iPadOS（原资料）、Apple TV 等以商店为准 | 见官方说明 | Clash 风格规则、策略组与 YAML 覆写 |
| 15 | [Quantumult X](/clients/quantumult-x/) | iOS/iPadOS（原资料）、其他 Apple 设备以商店为准 | 见官方说明 | 高级分流规则、HTTP 请求重写、脚本与 DNS |
| 16 | [Surge 5](/clients/surge-ios/) | iOS/iPadOS | Surge | 移动端网络抓包诊断、规则与内购授权 |
| 17 | [sing-box for iOS](/clients/sing-box-ios/) | iOS/iPadOS | sing-box | Apple 官方客户端（SFI）与分发状态复核 |
| 18 | [Streisand](/clients/streisand/) | iOS/iPadOS | 见官方说明（资料列 VLESS/VMess/Trojan/Hysteria） | 多协议节点管理及 Apple 端版本条件 |
| 19 | [Potatso](/clients/potatso/) | iOS/iPadOS（原资料） | Mihomo（现商店资料称兼容） | 协议演进、历史定位变化与订阅/买断收费 |
| 20 | [OneClick](/clients/oneclick/) | iOS/iPadOS（原资料）、其他 Apple 设备以商店为准 | 见官方说明（资料列 SS/Trojan/VMess） | 轻量客户端与 App Store ID 身份辨别 |
| 21 | [Surge Mac](/clients/surge-mac/) | macOS | Surge | 桌面网络调试、独立官网分发授权与版本迁移 |
| 22 | [sing-box for macOS](/clients/sing-box-macos/) | macOS | sing-box | Apple 原生配置（SFM）与独立安装包 |
| 23 | [v2rayA](/clients/v2raya/) | Linux、部分路由与网关（原资料）、亦列 Windows/macOS | Xray / V2Ray | Web 界面管理、Linux 主机与透明代理 |
| 24 | [sing-box for Desktop](/clients/sing-box-desktop/) | Linux（原资料）、官方目录另列 Windows | sing-box | 官方图形桌面端（SFW/SFL）与命令行核心区分 |
| 25 | [OpenClash](/clients/openclash/) | OpenWrt | Mihomo / OpenWrt | 路由器规则代理、内核与防火墙依赖核查 |
| 26 | [PassWall2](/clients/passwall2/) | OpenWrt | sing-box / Xray / OpenWrt | LuCI 管理、多核心协作与局域网访问控制 |
| 27 | [Nikki](/clients/nikki/) | OpenWrt | Mihomo / OpenWrt | Mihomo 透明代理，要求 OpenWrt 24.10+ 与 firewall4 |
| 28 | [HomeProxy](/clients/homeproxy/) | OpenWrt/ImmortalWrt（具体固件需核实） | sing-box / OpenWrt | ImmortalWrt 定位，明确 ARM64/AMD64 架构 |

按六大平台交叉统计（同一款跨平台软件会出现在多个平台清单中）：Windows 收录 10 款、macOS 收录 11 款、Android 收录 8 款、iOS / iPadOS 收录 11 款、Linux 收录 10 款、OpenWrt / 路由器收录 5 款。其中 Hiddify、Karing、Clash Mi 三款覆盖全部五大个人终端系统（Windows、macOS、Linux、Android、iOS/iPadOS），FlClash 覆盖除 iOS 外的四大系统。

## 二、核心引擎演进史：从原版 Clash 归档到 Mihomo、sing-box 与 Xray 三足鼎立

很多新手在搜索教程时，容易被“Clash”、“Clash for Windows”、“Clash.Meta”、“Mihomo”、“sing-box”、“Xray”等名词绕晕，甚至误下载已经停止维护多年的旧软件，导致机场下发的新协议订阅无法解析。理解底层的“内核（Core）”与上层的“图形壳（GUI）”分离，是避免踩坑的第一步。

### 1. 为什么原版 Clash 与 Clash for Windows 不再适合日常主力

2023 年底原版 Clash 核心及相关早期图形客户端陆续删库归档后，原有代码树停止演进。早期 Clash 核心主要面向 Shadowsocks、VMess、Trojan 等传统协议设计，缺少对后续广泛普及的 VLESS Reality、Hysteria 2、TUIC v5 以及较新 TLS 指纹与传输参数的原生支持。

翻看本站 [34 家机场品牌数据库](/brands/) 可以看到，在明确标注协议的品牌中，**VLESS** 已成为最高频出现的协议之一（超过 18 家品牌在资料中提及 VLESS，如 [光速云](/brands/guangsuyun/)、[大佬云](/brands/dalaoyun/)、[一翻云](/brands/yifanyun/)、[闪跃](/brands/flashleap/)、[梯子云](/brands/tiziyun/) 等），部分品牌如 [一翻云](/brands/yifanyun/) 还同时标注了 Shadowsocks 与 Hysteria 2。如果继续沿用归档前的旧版 Clash 客户端，就会出现“订阅能下载但节点列表为空”或“全部节点显示超时”的典型兼容故障。

### 2. 当代三大主流开源内核与商业内核定位对比

| 内核体系 | 典型原生配置格式 | 代表性图形客户端（本站收录） | 工程优势与核心特征 | 主要局限与常见坑点 |
|---|---|---|---|---|
| **Mihomo（原 Clash.Meta）** | Clash YAML（`.yaml` / `.yml`） | Clash Verge Rev、FlClash、Clash Party、Clash Mi、Clash Meta for Android、OpenClash、Nikki | 延续 Clash 策略组与规则集语法，国内机场订阅适配率高，支持覆写（Override）脚本与 TUN 接管 | 配置文件体积膨胀时（超大 GeoSite 规则）在低内存路由器和旧手机上内存占用明显；部分覆写脚本跨客户端不通用 |
| **sing-box** | sing-box JSON（`.json`） | Karing、Hiddify、sing-box for Android / iOS / macOS / Desktop、v2rayN、PassWall2、HomeProxy | 架构高度统一、内存控制优秀、原生覆盖现代多协议与规则集（`.srs` 二进制规则集） | 原生 JSON 手写门槛高于 YAML；很多传统机场后端尚未默认输出规范的 sing-box 1.11+ / 1.12+ 订阅，需要客户端转换或机场适配 |
| **Xray / v2fly** | Xray JSON / Base64 节点 URI | v2rayN、v2rayNG、v2rayA、Hiddify、PassWall2 | VLESS、XTLS Vision 与 Reality 协议的源头生态，单节点参数可控性极强 | 原生更偏向“节点列表 + 路由数组”，缺少 Clash 式的可视化多层策略组交互；部分功能依赖 GUI 自行封装 |
| **Surge / 闭源商业内核** | Surge `.conf` / Stash YAML / QX `.conf` | Surge 5、Surge Mac、Stash、Quantumult X、Shadowrocket | Apple 生态深度优化、系统网络扩展（NEPacketTunnelProvider）内存控制成熟、提供 MITM / 请求重写 / 网络诊断工具 | 商业授权门槛较高（如 Surge Mac 与 Surge 5 授权分离），跨平台到 Windows/Linux 时无法直接复用同一套桌面配置 |

### 3. 容易混淆的软件更名与仓库迁移记录（防踩坑备忘）

开源代理软件常发生维护者交接、仓库迁移或品牌重塑。以下四条核对记录直接关系到你是否会搜到假冒站点或过时教程：

1. **Mihomo Party → Clash Party：** 项目已更名为 [Clash Party](/clients/clash-party/)，官方仓库为 `mihomo-party-org/clash-party`。旧教程中的路径与配置文件目录名称可能与新版不同，升级前务必导出备份自定义覆写脚本。
2. **FlClash 仓库迁移：** 原地址 `chen08209/FlClash` 在 2026-12-09 核对时跳转至 `concord-net/FlClash`。看到旧仓库跳转时，仍应核对新组织的 Release 签名与哈希，绝不因此信任任意第三方搬运站。
3. **NekoBox for Android 归档警告：** 原仓库 `MatsuriDayo/NekoBoxForAndroid` 已于 2026-11-21 归档，且原资料明确记录其 Google Play 同名版本已被第三方控制。切勿直接在应用商店凭名字下载安装。
4. **sing-box 官方命名体系：** 官方将多端图形客户端分别简称为 SFA（Android）、SFI（iOS）、SFM（macOS）、SFT（tvOS）及 Desktop（Windows/Linux），它们与命令行核心 `sing-box` 属于不同交付形态，不能混用安装步骤。

## 三、四大主流订阅格式深度对照矩阵

很多用户把“订阅链接”当成放之四海皆准的通用钥匙，实际上同一个 URL 背后可能根据请求头（`User-Agent`）返回完全不同结构的文本。理解以下四种主流格式，能解决八成以上的“订阅导入失败”问题。

| 订阅格式 | 文件形态与核心结构 | 原生支持代表客户端 | 包含内容边界 | 常见导入报错与排障要点 |
|---|---|---|---|---|
| **Clash YAML** | 缩进敏感的 `.yaml` 文本，含 `proxies`、`proxy-groups`、`rules`、`dns` | Clash Verge Rev、FlClash、Clash Party、Clash Mi、CMFA、Stash、OpenClash、Nikki | 同时下发节点参数、策略组结构与分流规则，开箱即用 | YAML 缩进错误、旧内核不识别 `reality-opts` / `hysteria2` 字段、机场返回了 HTML 验证页而非 YAML |
| **sing-box JSON** | 严格 JSON 结构，含 `inbounds`、`outbounds`、`route`、`dns` | sing-box（SFA/SFI/SFM/Desktop）、Karing、Hiddify、HomeProxy | 面向 sing-box 内核的完整运行配置，常搭配 `.srs` 规则集 | sing-box 版本升级常废弃旧字段（如 legacy DNS / inbound sniffing 语法变更），旧机场模板易触发 schema 报错 |
| **Base64 节点 URI 列表** | Base64 编码的多行链接（`ss://`、`vmess://`、`vless://`、`trojan://`、`hysteria2://`） | v2rayN、v2rayNG、Shadowrocket、Streisand、v2rayA、PassWall2 | 仅包含节点连接参数，不含复杂策略组，分流由客户端本地规则决定 | 节点 URI 扩展参数各客户端解析不完全一致（例如 `fp`、`pbk`、`sid` 或 `obfs` 编码差异），需核对单节点日志 |
| **Surge / Quantumult X `.conf`** | INI 分段格式（`[General]`、`[Proxy]`、`[Proxy Group]`、`[Rule]`） | Surge 5、Surge Mac、Quantumult X | 面向 Apple 商业生态的高级配置，支持模块（Module）、重写（Rewrite）与 MITM | Clash 订阅不能直接当作 Surge/QX 完整配置使用；若用在线订阅转换，存在把私有订阅凭据暴露给第三方服务器的风险 |

### 订阅转换的隐私边界提醒

当你的机场只下发 Base64 或 Clash YAML，而你使用的是原生 sing-box 客户端或 Quantumult X 时，网络上常见各种“免费在线订阅转换网站”。**高危提醒：** 一旦把完整订阅 URL 粘贴进不受信任的公网在线转换接口，该站点服务器日志就会直接拿到你的订阅令牌（Token），理论上可盗刷你套餐内的全部流量。

安全替代方案按优先级排序如下：
1. 优先确认机场面板自身是否已提供对应格式的一键订阅入口（或通过客户端自定义 `User-Agent` 获取）。
2. 优先使用内置多格式解析能力的本地客户端（如 Karing、Hiddify、Stash 或 v2rayN），在本地设备完成格式解析，订阅不经过第三方中转。
3. 确需转换时，仅使用自己在本地或受控主机上部署的开源转换后端，并在怀疑泄露后第一时间在机场面板执行“重置订阅链接”。

## 四、官方安装包安全核验与防木马检查清单

代理客户端不仅接管全机网络流量，还往往以管理员权限（Windows Service Mode / macOS Network Extension / Linux `CAP_NET_ADMIN`）运行。一旦安装了被篡改的“中文破解版”、“高速内置节点版”或仿冒 GitHub 仓库的恶意包，轻则流量与订阅被盗，重则面临键盘记录、浏览器 Cookie 窃取与加密资产损失。

### 下载与安装前必做 6 步核验

- [ ] **第一步：核对唯一官方组织名与仓库路径。** 不要只看软件名！例如 Clash Verge Rev 是 `clash-verge-rev/clash-verge-rev`，v2rayN 与 v2rayNG 是 `2dust`，Clash Meta for Android 是 `MetaCubeX/ClashMetaForAndroid`，Clash Party 是 `mihomo-party-org/clash-party`。
- [ ] **第二步：警惕搜索引擎付费广告与仿冒域名。** 很多以“软件名 + 官网 / 中文下载”排在搜索广告位的站点并非开源团队维护，而是套壳木马站。始终通过本站收录核对页或开源组织 GitHub 主页跳转。
- [ ] **第三步：核对 App Store 开发者与产品 ID。** 在 iOS 端存在大量同名山寨工具，务必核对产品 ID（例如 Shadowrocket 为 `id932747118`、Stash 为 `id1596063349`、Quantumult X 为 `id1443988620`、Surge 5 为 `id1442620678`、OneClick 为 `id1545555197`）。
- [ ] **第四步：核对 CPU 架构与安装包类型。** Windows 区分 `x64` 与 `arm64`；macOS 区分 `aarch64`（Apple Silicon）与 `x64`（Intel）；Android 优先 `arm64-v8a`；Linux 区分 `amd64` 与 `arm64`。
- [ ] **第五步：本地计算并比对 SHA256 校验和。** 官方 Release 页面或 `checksums.txt` 提供哈希时，务必在本地终端算一遍再双击安装。
- [ ] **第六步：拒绝任何“免配置自带免费高速节点”的第三方整合包。** 正规开源客户端绝不会预装不明商业节点；所谓整合包往往夹带恶意根证书或劫持规则。

### 各平台一键计算 SHA256 校验和命令

```powershell
# Windows (PowerShell)：将文件名替换为实际下载的安装包
Get-FileHash .\Clash.Verge_x64-setup.exe -Algorithm SHA256
```

```bash
# macOS：计算 DMG 或 PKG 文件的 SHA256
shasum -a 256 ~/Downloads/Clash.Verge_aarch64.dmg

# Linux：计算 AppImage / DEB / RPM 文件的 SHA256
sha256sum ~/Downloads/Clash.Verge_amd64.deb
```

比对结果必须与官方 GitHub Releases 公布的哈希值**逐字符完全一致**（忽略大小写差异）。若有任何一位不同，立即删除文件，切勿运行。

## 五、按操作系统与用户经验分层的客户端选型决策树

不存在一款“全宇宙最好”的代理客户端。下面按用户技能层级与实际使用场景，给出可直接落地的选型路径。选择任何一款之前，仍请先通过 [客户端兼容性查询工具](/clients/platform/) 核对你的机场是否支持第三方订阅。

### 1. 桌面主力（Windows / macOS / Linux）选型矩阵

| 用户画像与核心需求 | 优先评估软件（本站收录） | 为什么这样选 | 需提前规避的坑点 |
|---|---|---|---|
| **Clash YAML 主流用户 / 新手桌面办公** | [Clash Verge Rev](/clients/clash-verge-rev/)、[FlClash](/clients/flclash/)、[Clash Party](/clients/clash-party/) | 界面清晰、Mihomo 内核生态完整，支持系统代理与 TUN 一键切换，规则与策略组可视化直观 | 不要把软件下载进中文或带空格的奇怪目录；开启 TUN 前需了解服务模式权限，并避开同时开启公司 VPN |
| **多核心测试 / VLESS 与 sing-box 玩家** | [v2rayN](/clients/v2rayn/)、[Hiddify](/clients/hiddify/)、[Karing](/clients/karing/) | v2rayN 可按节点切换 Xray/sing-box 核心；Karing 与 Hiddify 擅长多订阅整合与跨平台一致体验 | 同一节点切换不同内核时，部分传输参数行为会不同，排查需看对应核心日志 |
| **macOS 专业网络调试 / 开发者** | [Surge Mac](/clients/surge-mac/)、[sing-box for macOS](/clients/sing-box-macos/)、[Clash Verge Rev](/clients/clash-verge-rev/) | Surge Mac 提供抓包分析、增强模式与精细化规则；SFM 贴近 Apple 原生网络框架 | Surge Mac 非 App Store 分发且独立授权；macOS 终端命令默认不走系统代理，需配合代理环境变量或 TUN |
| **Linux 无头服务器 / 旁路网关主机** | [v2rayA](/clients/v2raya/)、[sing-box for Desktop](/clients/sing-box-desktop/)（或官方命令行核心） | v2rayA 提供浏览器 Web UI 远程管理与透明代理；命令行内核适合 `systemd` 常驻托管 | 严禁将 Web 管理端口裸露到公网无鉴权访问；配置透明代理前先保留 SSH 直连通道防止失联 |

### 2. 移动终端（Android / iOS）与软路由选型矩阵

| 设备环境 | 优先评估软件（本站收录） | 核心决策逻辑 | 关键前置约束 |
|---|---|---|---|
| **Android 手机 / 平板** | [FlClash](/clients/flclash/)、[Clash Meta for Android](/clients/clash-meta-for-android/)、[v2rayNG](/clients/v2rayng/)、[Karing](/clients/karing/)、[Hiddify](/clients/hiddify/) | 习惯 Clash 策略组选 FlClash 或 CMFA；偏好轻量节点 URI 选 v2rayNG；多订阅多协议选 Karing 或 Hiddify | Android 同一时刻仅允许一个 VPNService 活跃；国产 ROM 必须关闭省电限制并锁定后台，避免锁屏断流 |
| **iOS / iPadOS（付费生态）** | [Shadowrocket](/clients/shadowrocket/)、[Stash](/clients/stash/)、[Quantumult X](/clients/quantumult-x/)、[Surge 5](/clients/surge-ios/) | 预算友好且兼容大量节点 URI 选 Shadowrocket；习惯 Clash YAML 选 Stash；需要脚本重写与网络调试选 QX 或 Surge 5 | 严禁登录来历不明的共享 Apple ID；注意 iOS 网络扩展约 50MB 内存硬上限，避免加载超大规则集导致闪退断连 |
| **iOS / iPadOS（跨平台开源/免费入口）** | [Karing](/clients/karing/)、[Clash Mi](/clients/clash-mi/)、[Hiddify](/clients/hiddify/)、[sing-box for iOS](/clients/sing-box-ios/)、[Streisand](/clients/streisand/) | 与桌面端保持相同操作逻辑，或验证 sing-box / Mihomo 原生配置 | App Store 各地区上架状态与免费/内购策略可能动态调整，以实际商店页面为准 |
| **OpenWrt / ImmortalWrt 软路由** | [OpenClash](/clients/openclash/)、[PassWall2](/clients/passwall2/)、[Nikki](/clients/nikki/)、[HomeProxy](/clients/homeproxy/) | 熟悉 Clash YAML 且固件通用选 OpenClash；OpenWrt 24.10+ 轻量化 Mihomo 选 Nikki；ImmortalWrt ARM64/AMD64 原生 sing-box 选 HomeProxy；多核心分流选 PassWall2 | 建议内存至少 256MB–512MB；核对 `firewall4`（`nftables`）与闪存空间；警惕全家智能电视/游戏主机接入后流量暴涨 |

### 3. 多设备家庭/个人组合示例（假设计算案例）

以下为**假设计算案例**，演示一位同时拥有 Windows 台式机、MacBook Air、iPhone 和 Android 备用机的用户，如何在预算与维护成本之间做客户端搭配：

- **方案 A（零软件购置费，Clash YAML 统一口径）：** Windows 与 macOS 使用 Clash Verge Rev，Android 使用 FlClash，iOS 使用 Clash Mi（视实际商店地区与免费策略核实）。软件采购成本 0 元，四端均围绕 Mihomo 内核与同一份 Clash YAML 订阅运转，学习成本最低。
- **方案 B（Apple 深度优化组合）：** 桌面端使用 Clash Verge Rev，Android 使用 v2rayNG 或 FlClash，iPhone 一次性购买 Shadowrocket 或 Stash（实际售价以对应地区 App Store 实时页面为准，此处不编造固定汇率折算价）。适合重视 iOS 后台稳定性与按需自动连接（On-Demand）体验的用户。
- **核心提醒：** 无论采用方案 A 还是方案 B，如果购买的机场本身属于“专属客户端且不提供订阅链接”（例如资料库中的 [隐形人](/brands/invisible/)、[灵猫网络](/brands/civetnet/)、[闪跃](/brands/flashleap/)、[全球云](/brands/globalcloud/) 等），上述第三方开源或付费客户端都**无法直接导入使用**。因此务必先查机场政策，再折腾客户端！

## 六、从安装到排障的站内知识路径

如果你在配置过程中遇到具体故障，可按以下顺序直接跳转到对应的专项文档：

1. **还没买机场，想确认套餐与软件匹配度：** 使用 [客户端兼容性查询工具](/clients/platform/) 与 [智能套餐匹配器](/plans/match/)。
2. **刚拿到订阅链接，不知如何导入：** 阅读 [订阅导入与配置规范指南](/guide/subscription/) 与 [新手五分钟入门手册](/guide/start/)。
3. **节点全超时、能连上但打不开网页或 DNS 异常：** 使用 [交互式故障诊断助手](/guide/diagnose/) 与 [网络协议与分流基础](/guide/network/)。
4. **担心 AI 账号风控、流媒体解锁与安全边界：** 查看 [AI 与流媒体解锁核验指南](/guide/media/) 与 [代理使用安全与风险防范](/guide/risk/)。

## 七、常见问题解答（FAQ）

### 免费开源的代理客户端是否自带可用节点或机场流量？

不自带。代理客户端是安装在本地设备上的网络配置与连接管理软件，与机场订阅服务完全独立。无论是开源免费的 Clash Verge Rev、v2rayN、FlClash，还是需要在 App Store 付费购买的 Shadowrocket、Stash、Surge 5，软件本身都不包含任何中转服务器或流量额度。

### 原版 Clash 停更归档后，旧的 Clash YAML 订阅还能继续用吗？

大多数标准节点与分流规则仍可在基于 Mihomo（原 Clash.Meta）的现代客户端中使用，例如 Clash Verge Rev、FlClash、Clash Mi、Clash Party 和 OpenClash。但如果机场已切换到 VLESS Reality、Hysteria 2 或 AnyTLS 等较新协议，必须确保客户端与内核保持更新，而不能停留在归档前的旧版 Clash 内核。

### Mihomo、sing-box 和 Xray 三大内核应该如何选择？

若你的主力机场提供标准 Clash YAML 订阅且习惯策略组可视化管理，Mihomo 生态上手最直接；若你需要同时在移动端、桌面端和软路由统一管理多协议与原生规则集，sing-box 生态扩展性更强；若你以节点 URI 列表、单节点精细调优或 v2rayN 与 v2rayNG 习惯为主，Xray 与 v2fly 生态更顺手。最终仍应以具体机场套餐实际下发的订阅格式为准。

### 为什么同一份订阅链接在 A 客户端能导入，在 B 客户端却报错？

常见原因有三类：一是客户端识别的 User-Agent 不同，机场后端据此返回了不同格式（YAML、sing-box JSON 或 Base64 URI）；二是订阅包含目标内核尚未实现的协议字段（例如旧版内核无法解析 Reality 或 Hysteria 2 字段）；三是配置文件存在非标准覆写语法或过期规则集链接。

### 为什么 clash梯子云强调区分软件实体与机场品牌 梯子云？

站名 clash梯子云 是独立中文消费研究与客户端资料站点，而品牌档案库中编号 31 的 梯子云 是一家独立商业网络订阅服务商。同样，客户端软件也不隶属于任何单一机场，混淆软件与服务商容易误信第三方修改版安装包或捆绑收费。

### 搜索引擎里搜到的中文下载站提供的 Clash 安装包可以安装吗？

强烈不建议。代理软件具备接管系统网络流量和读取订阅凭据的高权限，非官方中文下载站、网盘搬运包或仿冒官网是木马、剪贴板劫持与订阅窃取的高发渠道。务必直接从项目官方 GitHub Releases 或 Apple App Store 核对开发者身份后再下载，并在安装前校验 SHA256 哈希值。

### 已经归档停更的 NekoBox for Android 还能当作主力推荐吗？

不宜作为新用户主力推荐。根据本站 2026-12-09 核对记录，MatsuriDayo/NekoBoxForAndroid 已于 2026-11-21 归档，且原资料明确提示其同名 Google Play 版本存在被第三方控制的风险。现有用户应结合自身协议需求，平稳迁移至仍处于活跃维护期的 Android 客户端。

### 买了支持多平台的客户端软件后，是否等于所有机场套餐都能用？

不等于。本站收录的 34 家机场中，有 15 家第三方订阅状态为未知或正文明确仅提供专属客户端（如隐形人、灵猫网络、闪跃、全球云、SOGO云），另有 13 家属于有条件支持（如快狸资料记载第三方订阅仅限一次性套餐）。下单前必须先确认目标套餐是否下发通用订阅链接。

### 在一台电脑上同时安装多个代理客户端会产生冲突吗？

同时安装本身通常不冲突，但同时启动并开启系统代理或 TUN 虚拟网卡一定会产生端口占用（如 7890、7897、10808）与路由表抢占冲突。日常只应保持一个主用客户端运行，切换测试前先彻底退出前一个客户端并确认系统代理已还原。

### 跨设备使用（电脑、手机、平板、软路由）是否必须全部用同一款客户端？

不必强求单一软件，更合理的做法是统一订阅格式或核心协议。例如主力订阅为 Clash YAML 时，Windows 与 macOS 用 Clash Verge Rev 或 FlClash，Android 用 FlClash 或 Clash Meta for Android，iOS 用 Stash 或 Clash Mi，OpenWrt 用 OpenClash 或 Nikki，即可保持接近的策略组与分流逻辑。
