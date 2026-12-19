---
title: OpenWrt / 软路由机场代理客户端实战指南（5 款收录、硬件选型与流量防爆手册）｜clash梯子云
shortTitle: OpenWrt / 路由器客户端
description: 汇总 OpenWrt 与软路由平台收录的 5 款代理客户端（OpenClash、PassWall2、Nikki、HomeProxy、v2rayA），深度拆解硬件内存与闪存门槛、firewall4 nftables 与旧 iptables 差异、Redir-Host/Fake-IP/TPROXY 模式对比、全家接入流量暴涨测算及 DNS 泄漏与 IPv6 处理。
category: 平台客户端指南
dataStatusLabel: 收录 5 款软件
schemaType: CollectionPage
updatedAt: 2026-12-19
faqs:
  - q: OpenClash、PassWall2、Nikki 和 HomeProxy 四款 OpenWrt 插件应该如何选择？
    a: 若主力机场提供标准 Clash YAML 且路由器固件涵盖 22.03 至 24.10 多版本，OpenClash 教程和生态最成熟；若已升级到 OpenWrt 24.10 及以上并希望更简洁轻量的 Mihomo 透明代理，可评估 Nikki；若使用 ImmortalWrt 的 ARM64 或 AMD64 设备且偏好原生 sing-box，HomeProxy 贴合度极高；若偏好节点列表与多核心精细访问控制，PassWall2 是经典之选。
  - q: 老旧家用 16MB 闪存、128MB 内存的 MIPS 路由器能不能稳定运行 OpenClash？
    a: 非常吃力且极易崩溃重启。仅 Mihomo 核心二进制文件与基础 GeoSite/GeoIP 数据就往往需要几十 MB 磁盘与上百 MB 运行内存，加上路由系统和 LuCI 界面，128MB 内存几乎没有余量。稳定运行软路由代理强烈建议选择 ARM64 或 x86_64 架构、内存至少 256MB（推荐 512MB 及以上）、可用 Overlay 空间充足的设备。
  - q: OpenWrt 23.05 能不能直接安装当前版本的 Nikki？
    a: 不能直接承诺兼容。根据本站 2026-12-09 核对的 Nikki 官方 README 资料，当前版本明确要求 OpenWrt 不低于 24.10、Linux 内核不低于 5.13 且基于 firewall4（nftables）。使用旧版固件强行安装会出现依赖缺失或透明代理规则注入失败。
  - q: HomeProxy 是不是适配所有 OpenWrt 路由器和软路由固件？
    a: 不是。根据本站 2026-12-09 核对的项目说明，HomeProxy 明确面向 ImmortalWrt 环境以及 ARM64 与 AMD64 架构开发。普通原版 OpenWrt 或老旧 MIPS 架构硬件不可将其视为开箱即用的通用插件，安装前务必先备份配置并核对固件分支。
  - q: OpenWrt 22.03、23.05、24.10 的 firewall4（nftables）和老固件 iptables 有什么影响？
    a: OpenWrt 22.03 起全面将防火墙底层从 firewall3（iptables）切换为 firewall4（nftables）。旧版插件包如果依赖 iptables 转发链，在新固件上会出现插件启动成功但局域网完全不走代理或断网的现象；相反，基于纯 nftables 设计的新插件（如 Nikki）无法在旧版 iptables 固件运行。
  - q: Redir-Host、Fake-IP 和 TUN / TPROXY 几种透明代理模式日常该怎么选？
    a: Fake-IP 响应速度最快、能显著减少 DNS 污染且适合大多数家庭浏览与流媒体，但需要配置好 fake-ip-filter 放行游戏主机 NAT、网银与局域网设备；Redir-Host 返回真实 IP 对特定内网工具与游戏主机更友好，但极度依赖干净的分流 DNS；TPROXY 相比传统 REDIRECT 能更高效地原生处理 UDP 流量（如游戏、语音与 QUIC）。
  - q: 为什么在软路由装好代理后，我原本够用半年的机场套餐不到两周就被刷光了？
    a: 这是典型的局域网流量放大效应。客厅智能电视自动播放 4K 广告与流媒体、PS5/Switch 下载大型游戏更新包、全家手机自动备份 iCloud/Google Photos 以及电脑后台系统更新，只要有任意一项命中了代理规则，单月就能轻松吃掉 200GB 至 500GB 以上流量。必须在路由插件的访问控制里严格排除电视、游戏机、NAS 和监控摄像头，或改用大流量套餐。
  - q: 买机场套餐用在 OpenWrt 软路由上，会不会违反机场的设备数限制？
    a: 需要分情况核对机场条款。技术上全屋设备经由路由器 NAT 转发出去后通常表现为单个出口 IP，但异常高并发连接数、跨地区频繁切换或超高吞吐仍可能触发服务商风控；更重要的是，本站 34 家机场中有隐形人、灵猫网络、闪跃、全球云、SOGO云等明确不提供第三方订阅链接，这类机场根本无法导入 OpenWrt 插件。
  - q: 软路由开启代理后，家里的苹果手机、游戏机或者 BT/PT 下载机出现异常怎么排查？
    a: 首先在插件的“访问控制 / 局域网设备白名单”中把 PT/BT 下载机、NAS 和不需要外网的智能家居设备设置为强制直连（不经代理内核）；其次确认 Fake-IP 过滤列表已放行 STUN、游戏联机认证域名以及苹果推送域；最后检查路由器 IPv6 策略是否造成旁路泄漏。
  - q: 路由器开启 IPv6 后，为什么部分海外网站绕过了代理或者直接打不开？
    a: 当家庭宽带下发了公网 IPv6 地址，而路由器上的代理插件只接管了 IPv4 流量（未启用 IPv6 代理转发或未阻止海外域名的 AAAA 记录解析）时，终端设备会优先通过直连 IPv6 访问目标网站，从而绕过分流规则导致连接超时或 DNS/IP 泄漏。新手最稳妥的起步方案是在透明代理分流阶段先对代理插件关闭 IPv6 代理并过滤非国内 AAAA，待架构熟悉后再开启完整双栈。
---

# OpenWrt / 软路由机场代理客户端完整实战指南（5 款收录与流量防爆手册）

> **Answer-First 平台核心结论：** 把代理部署在 OpenWrt 路由器或 x86 / ARM64 旁路软路由上，可以让 Apple TV、游戏主机、工作手机和全家设备免装客户端透明联网，但同时也是**硬件翻车、防火墙冲突和机场流量暴涨**的重灾区。部署前务必过四关：**① 硬件底线优先 ARM64 / x86_64 + 至少 256MB–512MB RAM，别拿 16MB 闪存老路由硬扛**；**② 严查固件分支与 `firewall4`（`nftables`）版本门槛（Nikki 要求 OpenWrt 24.10+，HomeProxy 定位 ImmortalWrt ARM64/AMD64）**；**③ 提前做局域网设备访问控制，防止一台 4K 电视或 PS5 把整月套餐吃光**；**④ 先确认机场提供通用订阅链接（专属客户端机场无法导入软路由）**。

## 一、OpenWrt / 路由器平台收录的 5 款客户端对照表

以下 5 款软件均核对自本站 `data/clients/clients.json`（核对日期 2026-12-09）。路由器端插件强依赖固件内核版本、防火墙框架与 CPU 架构，切勿看到网传教程就直接照搬安装命令。

| 客户端名称 | 资料提及内核 / 环境 | 核心研究重点与前置门槛（2026-12-09 核对） | 官方项目入口 |
|---|---|---|---|
| [OpenClash](/clients/openclash/) | Mihomo / OpenWrt | 生态最全的 OpenWrt Clash 客户端，支持 Mihomo 规则、覆写与多种透明代理模式，依赖包较多 | [官方入口](https://github.com/vernesong/OpenClash) |
| [PassWall2](/clients/passwall2/) | sing-box / Xray / OpenWrt | LuCI 多核心代理应用，擅长精细化局域网 MAC/IP 访问控制与多协议节点分流（勿与旧 PassWall 混同） | [官方入口](https://github.com/Openwrt-Passwall/openwrt-passwall2) |
| [Nikki](/clients/nikki/) | Mihomo / OpenWrt | 现代轻量 Mihomo 透明代理，**官方 README 明确要求 OpenWrt ≥ 24.10、Linux 内核 ≥ 5.13 及 `firewall4`** | [官方入口](https://github.com/nikkinikki-org/OpenWrt-nikki) |
| [HomeProxy](/clients/homeproxy/) | sing-box / OpenWrt | **官方定位 ImmortalWrt，明确支持 ARM64 / AMD64**；不可误当作适配全部原版 OpenWrt 设备的通用包 | [官方入口](https://github.com/immortalwrt/homeproxy) |
| [v2rayA](/clients/v2raya/) | Xray / V2Ray | 独立浏览器 Web 界面管理，适合高配软路由、Debian/Armbian 旁路网关主机与透明代理 | [官方入口](https://github.com/v2rayA/v2rayA) |

### 四大 LuCI 路由器插件一眼决策表

- **固件较杂（OpenWrt 22.03 / 23.05 / 24.10）且主力订阅是标准 Clash YAML：** 首选 [OpenClash](/clients/openclash/)，社区排障资料最全。
- **已运行全新 OpenWrt 24.10+ 且讨厌 OpenClash 庞杂依赖与脚本开销：** 优先评估 [Nikki](/clients/nikki/)，纯 `nftables` + Mihomo 结构干净利落。
- **使用 ImmortalWrt（ARM64 / x86_64）且机场提供原生 sing-box 或节点订阅：** 优先评估 [HomeProxy](/clients/homeproxy/)，内存占用控制表现优秀。
- **习惯像 v2rayN 一样按节点和分流规则逐条控制、重视局域网单设备黑白名单：** 首选 [PassWall2](/clients/passwall2/)。

## 二、硬件 sizing 与架构选型：别让 128MB 内存路由器反复重启

很多新手翻出十年前几十块钱的 16MB Flash / 64MB 或 128MB RAM 老式 MIPS 路由器刷入 OpenWrt，结果刚装完内核就提示 `No space left on device`，或者一开启规则分流路由器就卡死重启。这是因为现代代理内核（Mihomo / sing-box / Xray）需要同时承载加密加解密计算、数万条规则内存索引、DNS 缓存以及几十台局域网设备的 NAT 连接追踪。

| 硬件等级 | CPU 架构与典型配置 | 内存（RAM）与可用闪存（Overlay） | 实际承载能力评估 |
|---|---|---|---|
| **不推荐 / 极易崩盘** | 老旧单核/双核 MIPS（如 MT7620 / AR9341） | RAM ≤ 128MB，可用闪存 < 32MB | 装不下完整依赖与 Geo 数据库；即便勉强塞进精简内核，百兆宽带下加密跑满 CPU，极易 OOM 死机断全屋网 |
| **入门可用底线** | 现代双核/四核 ARM64（如 MT7981 / MT7986 / RK3568 等常见硬件） | **RAM ≥ 256MB–512MB**，可用闪存 ≥ 64MB–128MB | 可稳定运行精简规则的 Nikki、HomeProxy、PassWall2 或精简配置 OpenClash；建议定期清理无用规则集并控制日志体积 |
| **宽裕主力推荐** | 四核 ARM64（如 RK3588 / 树莓派）或低功耗 x86_64（如 N100 / J4125 软路由） | **RAM ≥ 1GB–4GB**，可用存储 ≥ 16GB SSD/eMMC | 轻松应对千兆宽带加密转发、全量规则集与多用户高并发，可同时跑主路由或独立旁路网关（单臂/透明网关）互不干扰 |

### SSH 登录后 10 秒摸底路由器硬件与防火墙环境

安装任何代理插件前，先 SSH 连进 OpenWrt 跑完以下四条只读命令并记下输出：

```sh
# 1. 查看系统固件发行版（区分 OpenWrt 与 ImmortalWrt）及版本号
cat /etc/openwrt_release

# 2. 查看内核版本与 CPU 架构（例如 aarch64 / x86_64 / mipsel）
uname -a

# 3. 查看剩余可用内存与 Overlay 磁盘空间
free -h && df -h /overlay

# 4. 确认当前防火墙是 firewall4 (nftables) 还是旧版 firewall3 (iptables)
which nft fw4 iptables 2>/dev/null
```

**安装前必做安全动作：** 进入 LuCI 网页的 **系统 → 备份与升级 → 生成备份**，将当前可正常拨号上网的配置归档下载到本地电脑！一旦透明代理防火墙规则改坏导致局域网全断，可通过 Failsafe 安全模式或备份迅速恢复。

## 三、防火墙代际差异与三大透明代理模式深度对比

### 1. `firewall4`（`nftables`）与旧版 `iptables` 的硬边界

从 OpenWrt 22.03 开始，官方正式用 `firewall4`（底层 `nftables`）取代沿用多年的 `firewall3`（底层 `iptables`）。进入 23.05 与 24.10 后，系统默认不再预装旧版 `iptables` 兼容链：
- 安装旧版依赖 `iptables-mod-tproxy` 的教程命令会直接报依赖冲突或注入无效规则。
- 面向新一代固件的 [Nikki](/clients/nikki/) 彻底抛弃历史包袱，明确要求 OpenWrt 24.10+、内核 5.13+ 与 `firewall4`。
- 如果你使用的是 [OpenClash](/clients/openclash/)，务必在依赖核对时按当前固件准确安装 `kmod-nft-tproxy` / `kmod-inet-diag` / `kmod-tun` 等对应 `nftables` 模块，切勿混装旧版 `iptables` 脚本。

### 2. Redir-Host vs Fake-IP vs TUN / TPROXY 模式选型对照

| 路由 / 接管机制 | 工作原理简述 | 核心优势 | 常见副作用与适用人群 |
|---|---|---|---|
| **Fake-IP 模式** | 路由器拦截局域网 DNS 请求，立即向终端返回一个保留段虚拟 IP（如 `198.18.0.x`），内核记住域名映射后再决定直连或走代理 | 解析几乎零等待、抗本地 DNS 污染能力最强、免去代理侧重复反查域名 | 某些强依赖真实 IP 的应用（如部分游戏主机 NAT 类型检测、个别银行/企业 VPN、内网服务）可能报错；**必须维护好 `fake-ip-filter` 放行列表** |
| **Redir-Host 模式** | 路由器先向真实上游 DNS 解析出真实 IP 返回给终端，再根据 IP/域名规则决定流量走向 | 终端拿到的是真实公网 IP，对游戏联机、内网工具与 Ping 测试直观友好 | 配置不当时极易发生国内网站解析慢或海外域名 DNS 泄漏；查询延迟略高于 Fake-IP |
| **TPROXY（透明代理）** | 借助 Linux 内核 `nftables` / `iptables` 的 `TPROXY` 目标同时无缝接管 TCP 与 UDP 流量，无需额外虚拟网卡拷贝 | **原生支持 UDP 转发**（游戏、语音、QUIC/HTTP3 表现好），性能损耗低于传统 TUN | 对固件内核模块（`kmod-nft-tproxy`）与防火墙脚本准确性要求高 |
| **TUN 模式** | 内核在路由器创建虚拟三层网卡并修改策略路由接管流量 | 配置跨内核统一，同样支持 TCP + UDP 全流量接管 | 在低配 ARM 路由器上用户态/内核态数据包拷贝开销略高于纯 TPROXY，内存占用稍高 |

## 四、高危警告：软路由“流量放大效应”与家庭月耗数学测算

绝大多数人装软路由前，只算了自己手机和笔记本平时的流量（比如每月 50GB），结果软路由一上线，全家老小的设备无感知全部挂进网关，**半个月就把原本计划用一年的机场流量包烧光了！**

### 假设计算案例：一台智能电视 + 一台 PS5 如何在一个月吃掉 260GB+ 流量

以下为**假设计算案例**（按常见媒体码率与更新包体积估算，非特定品牌实测值）：

| 局域网设备 | 常见无感知后台或娱乐行为 | 估算单次/日均耗流 | 单月累计流量估算 |
|---|---|---|---|
| **客厅智能电视 / Apple TV** | 每天晚间播放 1.5 小时 YouTube / Netflix 4K 流媒体（按 6GB/小时估算，且未走直连） | `1.5 × 6 = 9GB/天` | `9 × 30 = 270GB` |
| **PS5 / Xbox / Switch 游戏机** | 下载 2 款大型 3A 游戏本体及补丁更新（若误命中共用 CDN 代理规则） | 每次约 60GB | `2 × 60 = 120GB` |
| **2 台主力手机 + 1 台笔记本** | 日常查资料、AI 工具、1080P 视频与代码拉取 | 合计约 2GB/天 | `2 × 30 = 60GB` |
| **家庭 NAS / 手机云相册同步** | 若海外云盘（iCloud / Google Photos / OneDrive）自动备份视频误走代理 | 约 1.5GB/天 | `1.5 × 30 = 45GB` |

**算账结果：** 仅把客厅 4K 电视和日常三台个人设备放在同一套代理规则下，单月就能轻松产生 `270 + 60 = 330GB` 消耗；一旦游戏机下载和云相册再误入代理，单月峰值直接冲破 **495GB**！
如果你之前只买了一档 **69GB/月** 的年付轻量包，或者一次性总量 **160GB–247GB** 的不限时包，挂上软路由不到半个月就会断流甚至报废整张总量卡。

### 四条“软路由防爆流量”必做铁律

1. **严格划分局域网设备白名单 / 黑名单（Access Control）：** 在 OpenClash、PassWall2、Nikki 或 HomeProxy 的局域网访问控制中，优先采用“仅代理指定固定 IP / MAC 的设备”，或者明确把 **NAS、PT/BT 下载机、监控摄像头、国产机顶盒、不需要外网的老人手机与访客 Wi-Fi 网段** 排除在代理内核之外。
2. **给游戏主机和电视单独分配静态 DHCP 地址：** 仅在需要登录海外商店或观影时放行对应策略组，大型游戏下载 CDN（如国内可直连的 Steam / PlayStation / Xbox 下载节点）通过分流规则明确指向 `DIRECT` 直连。
3. **核算真实家庭峰值后再选机场套餐：** 使用本站 [流量消耗估算器](/plans/usage/) 与 [高流量大包套餐指南](/plans/high-traffic/) 提前匹配月付大流量档位，不要把轻度个人年付包当成全屋千兆路由的油箱。
4. **先核对机场第三方订阅与并发政策：** 本站 34 家品牌档案中，[隐形人](/brands/invisible/)、[灵猫网络](/brands/civetnet/)、[闪跃](/brands/flashleap/)、[全球云](/brands/globalcloud/)、[SOGO云](/brands/sogoyun/) 等正文明确不提供通用订阅链接，无法直接填入 OpenWrt 插件；部分按设备数限制或禁止路由并发的套餐也可能触发风控，下单前请先用 [客户端兼容性查询工具](/clients/platform/) 与品牌官网条款核实。

## 五、软路由 DNS 泄漏、IPv6 旁路与稳定性排查清单

### 1. 排查与堵住 DNS 泄漏

软路由同时运行着 `dnsmasq` 和代理内核内置 DNS（Mihomo / sing-box），最容易形成“DNS 死循环（dnsmasq 转给代理，代理又转发回系统 resolv.conf 指向的 dnsmasq）”导致全屋无法解析任何域名。
- **规范链路：** 局域网终端 → `dnsmasq`（端口 53）→ 代理内核本地 DNS（如端口 7874 / 1053）→ 国内域名走国内加密 DNS（DoH/DoT），海外域名通过代理节点或无污染上游解析。
- **验证方法：** 确认代理内核的 `nameserver` 与 `default-nameserver` 使用明确的公共 IP（如国内 223.5.5.5 / 119.29.29.29 用于解析机场节点域名本身），绝不能填 `127.0.0.1` 形成自环。

### 2. IPv6 双栈环境下的“静默绕过”处理

如今国内三大运营商家庭宽带普遍默认下发了公网 IPv6。如果你在 OpenWrt 上只配置了 IPv4 透明代理，却放任局域网设备获取 IPv6 地址，就会发生以下典型怪象：
- 浏览器访问 Google / YouTube 时，系统优先拿到 `AAAA`（IPv6）记录并试图从本地运营商 IPv6 直连出口发包，完全绕过了 IPv4 代理规则，结果就是网页一直转圈直到超时后才缓慢回退到 IPv4！
- **稳妥处置方案（按经验分层）：**
  - **新手稳定路线：** 在代理插件中勾选“过滤海外域名的 IPv6 AAAA 解析”或“禁用代理通道的 IPv6 转发”（仅保留国内网站直连 IPv6 或干脆在代理生效的 LAN 接口关闭非必要的 IPv6 分配），立刻消除 90% 的随机卡顿与泄漏。
  - **进阶全栈路线：** 仅当确认你的机场节点本身支持 IPv6 出站、且插件防火墙规则完整接管 `ip6` / `inet` 双栈表时，再开启完整 IPv6 代理转发。

### 3. 旁路网关（单臂软路由）防环路安全要点

不想动家里原本稳定的主路由器 Wi-Fi？很多人会买一台低功耗 ARM/x86 盒子做“旁路网关（只把需要科学上网的设备网关指向它）”：
- **必须关闭旁路网关上的 DHCP 服务器**（由主路由统一分配 IP，或精准配置主路由 DHCP 选项），避免局域网同时存在两个 DHCP 导致全家断网。
- 旁路网关的 LAN 接口不要勾选“强制接管 IPv6 通告”，且在防火墙确认开启了正确的 LAN 区域伪装（Masquerade / NAT）或关闭主路由与旁路由间的非对称路由拦截，防止国内网站访问变慢或丢包。

## 六、延伸工具与跨平台衔接

- **核对 34 家机场中哪些明确支持第三方订阅导入软路由：** [客户端兼容性查询工具](/clients/platform/)
- **全屋联网别买小包！算清多设备峰值流量：** [流量消耗估算器](/plans/usage/) · [智能套餐匹配器](/plans/match/) · [大流量月付套餐筛选](/plans/high-traffic/)
- **如果只需单设备使用而不折腾路由器：** [Windows 10 款](/clients/windows/) · [macOS 11 款](/clients/macos/) · [Android 8 款](/clients/android/) · [iOS 11 款](/clients/ios/) · [Linux 10 款](/clients/linux/)

## 七、常见问题解答（FAQ）

### OpenClash、PassWall2、Nikki 和 HomeProxy 四款 OpenWrt 插件应该如何选择？

若主力机场提供标准 Clash YAML 且路由器固件涵盖 22.03 至 24.10 多版本，OpenClash 教程和生态最成熟；若已升级到 OpenWrt 24.10 及以上并希望更简洁轻量的 Mihomo 透明代理，可评估 Nikki；若使用 ImmortalWrt 的 ARM64 或 AMD64 设备且偏好原生 sing-box，HomeProxy 贴合度极高；若偏好节点列表与多核心精细访问控制，PassWall2 是经典之选。

### 老旧家用 16MB 闪存、128MB 内存的 MIPS 路由器能不能稳定运行 OpenClash？

非常吃力且极易崩溃重启。仅 Mihomo 核心二进制文件与基础 GeoSite/GeoIP 数据就往往需要几十 MB 磁盘与上百 MB 运行内存，加上路由系统和 LuCI 界面，128MB 内存几乎没有余量。稳定运行软路由代理强烈建议选择 ARM64 或 x86_64 架构、内存至少 256MB（推荐 512MB 及以上）、可用 Overlay 空间充足的设备。

### OpenWrt 23.05 能不能直接安装当前版本的 Nikki？

不能直接承诺兼容。根据本站 2026-12-09 核对的 Nikki 官方 README 资料，当前版本明确要求 OpenWrt 不低于 24.10、Linux 内核不低于 5.13 且基于 firewall4（nftables）。使用旧版固件强行安装会出现依赖缺失或透明代理规则注入失败。

### HomeProxy 是不是适配所有 OpenWrt 路由器和软路由固件？

不是。根据本站 2026-12-09 核对的项目说明，HomeProxy 明确面向 ImmortalWrt 环境以及 ARM64 与 AMD64 架构开发。普通原版 OpenWrt 或老旧 MIPS 架构硬件不可将其视为开箱即用的通用插件，安装前务必先备份配置并核对固件分支。

### OpenWrt 22.03、23.05、24.10 的 firewall4（nftables）和老固件 iptables 有什么影响？

OpenWrt 22.03 起全面将防火墙底层从 firewall3（iptables）切换为 firewall4（nftables）。旧版插件包如果依赖 iptables 转发链，在新固件上会出现插件启动成功但局域网完全不走代理或断网的现象；相反，基于纯 nftables 设计的新插件（如 Nikki）无法在旧版 iptables 固件运行。

### Redir-Host、Fake-IP 和 TUN / TPROXY 几种透明代理模式日常该怎么选？

Fake-IP 响应速度最快、能显著减少 DNS 污染且适合大多数家庭浏览与流媒体，但需要配置好 fake-ip-filter 放行游戏主机 NAT、网银与局域网设备；Redir-Host 返回真实 IP 对特定内网工具与游戏主机更友好，但极度依赖干净的分流 DNS；TPROXY 相比传统 REDIRECT 能更高效地原生处理 UDP 流量（如游戏、语音与 QUIC）。

### 为什么在软路由装好代理后，我原本够用半年的机场套餐不到两周就被刷光了？

这是典型的局域网流量放大效应。客厅智能电视自动播放 4K 广告与流媒体、PS5/Switch 下载大型游戏更新包、全家手机自动备份 iCloud/Google Photos 以及电脑后台系统更新，只要有任意一项命中了代理规则，单月就能轻松吃掉 200GB 至 500GB 以上流量。必须在路由插件的访问控制里严格排除电视、游戏机、NAS 和监控摄像头，或改用大流量套餐。

### 买机场套餐用在 OpenWrt 软路由上，会不会违反机场的设备数限制？

需要分情况核对机场条款。技术上全屋设备经由路由器 NAT 转发出去后通常表现为单个出口 IP，但异常高并发连接数、跨地区频繁切换或超高吞吐仍可能触发服务商风控；更重要的是，本站 34 家机场中有隐形人、灵猫网络、闪跃、全球云、SOGO云等明确不提供第三方订阅链接，这类机场根本无法导入 OpenWrt 插件。

### 软路由开启代理后，家里的苹果手机、游戏机或者 BT/PT 下载机出现异常怎么排查？

首先在插件的“访问控制 / 局域网设备白名单”中把 PT/BT 下载机、NAS 和不需要外网的智能家居设备设置为强制直连（不经代理内核）；其次确认 Fake-IP 过滤列表已放行 STUN、游戏联机认证域名以及苹果推送域；最后检查路由器 IPv6 策略是否造成旁路泄漏。

### 路由器开启 IPv6 后，为什么部分海外网站绕过了代理或者直接打不开？

当家庭宽带下发了公网 IPv6 地址，而路由器上的代理插件只接管了 IPv4 流量（未启用 IPv6 代理转发或未阻止海外域名的 AAAA 记录解析）时，终端设备会优先通过直连 IPv6 访问目标网站，从而绕过分流规则导致连接超时或 DNS/IP 泄漏。新手最稳妥的起步方案是在透明代理分流阶段先对代理插件关闭 IPv6 代理并过滤非国内 AAAA，待架构熟悉后再开启完整双栈。
