---
title: macOS 机场代理客户端完整实战指南（11 款收录、Apple Silicon 选包与终端排障）｜clash梯子云
shortTitle: macOS 客户端
description: 汇总 macOS 平台收录的 11 款代理客户端（Clash Verge Rev、FlClash、Surge Mac、sing-box for macOS、v2rayN 等），详解 M 系列芯片 arm64 与 Intel x86_64 区分、Gatekeeper 与网络扩展 TUN 授权、scutil/networksetup 终端排障及 Homebrew/Git/Docker 代理配置。
category: 平台客户端指南
dataStatusLabel: 收录 11 款软件
schemaType: CollectionPage
updatedAt: 2026-12-19
faqs:
  - q: M1、M2、M3、M4 芯片的 Mac 应该下载哪个架构的安装包？
    a: 搭载 Apple Silicon（M 系列芯片）的 Mac 应优先下载标注 aarch64 或 arm64 的原生安装包，也可以选择同时包含双架构的 Universal 通用包。不要优先使用仅面向 Intel 的 x64 或 x86_64 版本，否则会依赖 Rosetta 2 转译运行，增加内存占用与风扇耗电。
  - q: 为什么在 macOS 打开开源客户端时提示文件已损坏或无法验证开发者？
    a: 这是 macOS 的 Gatekeeper 安全机制对未缴纳苹果开发者年费签名的开源软件触发的拦截，不必然代表文件损坏。前提是你必须先确认安装包下载自官方 GitHub Releases 且通过了 shasum -a 256 哈希校验，再前往系统设置的隐私与安全性面板中手动允许打开。
  - q: 购买了 iPhone 上的 Surge 5 后，在 Mac 上安装 Surge Mac 需要重新购买吗？
    a: 需要按官方授权说明单独核对，不能假定自动通用。根据本站 2026-12-09 核对记录，Surge Mac 通过开发者官方网站独立分发而非 Mac App Store 分发，其授权体系与 iOS 端 Surge 5 分离。
  - q: macOS 开启 TUN 模式或增强模式为什么必须输入管理员密码？
    a: 因为创建虚拟网络接口（utun）和接管系统路由表属于高权限系统级操作。不同客户端通常通过两种途径实现：一是安装后台特权辅助工具（Helper / Service Mode），二是申请 Apple 原生 System Network Extension 系统扩展，两者均需经过管理员密码与系统设置授权。
  - q: 为什么 Safari 和 Chrome 能访问外网，macOS 终端里的 brew install 或 git clone 却卡住不动？
    a: macOS 的图形化浏览器会遵循系统网络设置中的 HTTP/SOCKS 代理，但 zsh 和 bash 终端下的 Homebrew、curl、git、npm、pip 等命令行工具默认不会自动读取系统代理。你可以在 ~/.zshrc 中添加快捷代理别名函数，或者按需开启客户端的 TUN 模式。
  - q: 退出 macOS 代理软件后 Wi-Fi 显示已连接但所有网页都打不开怎么办？
    a: 大概率是系统网络服务里的代理开关未正常复位。可以在终端运行 scutil --proxy 检查 HTTPEnable 与 SOCKSEnable 是否仍为 1，然后使用 networksetup 命令或前往系统设置的网络代理界面关闭手动代理。
  - q: 在 Mac 上同时使用公司 VPN（如 Cisco AnyConnect、GlobalProtect）和代理客户端为什么会断网？
    a: 当代理客户端开启 TUN 模式时，会与企业 VPN 争抢 utun 虚拟网卡的默认路由与 DNS 解析权，导致公司内网域名解析失败或外网流量陷入死循环。稳妥做法是在办公接入公司 VPN 时关闭代理 TUN，仅对需要的浏览器使用局部代理。
  - q: Docker Desktop for Mac 无法拉取镜像时，应该如何配置代理？
    a: Docker Desktop for Mac 运行在轻量级 Linux 虚拟机中，容器与守护进程的网络与 macOS 宿主机存在隔离。可以在 Docker Desktop 的 Settings 进入 Resources 的 Proxies 面板中填入宿主机代理地址（使用 host.docker.internal 加客户端实际端口，且客户端开启允许局域网或本机转发），或开启客户端的 TUN 模式接管虚拟机出站流量。
  - q: sing-box for macOS（SFM）和在终端用 Homebrew 安装的 sing-box 命令行有什么区别？
    a: 两者是完全不同的交付形态。SFM 是面向 macOS 图形桌面封装的官方应用，集成菜单栏控制与 Apple 网络扩展框架；Homebrew 安装的 sing-box 是纯命令行核心程序，适合脚本化与 launchd 服务托管，配置文件与启动方式不能混用。
  - q: 为什么我用 Mac 里的隔空投送（AirDrop）或局域网打印机在开启 TUN 模式后偶尔失灵？
    a: 部分 TUN 配置如果将局域网私有网段（如 192.168.0.0/16、fe80::/10）或 mDNS（.local 域名）错误路由进了代理内核或 Fake-IP 池，就会干扰局域网发现协议。在配置覆写中确保将局域网网段加入排除列表并在 fake-ip-filter 中放行 *.local 即可恢复。
---

# macOS 机场代理客户端完整实战指南（11 款收录、芯片选包与排障手册）

> **Answer-First 平台核心结论：** macOS 是代理客户端生态最丰富的桌面系统之一，本站共收录 11 款覆盖 macOS 的软件实体。选包与部署抓住四个关键点：**① 先查芯片架构（M 系列芯片务必选 `aarch64` / `arm64` 或 `Universal`，Intel 机型选 `x64`）**；**② 开源软件过 Gatekeeper 前必须先做 `shasum -a 256` 哈希校验**；**③ 日常网页用系统代理最省电，终端开发或全机接管再启用 TUN / 增强模式并注意避开公司 VPN 路由冲突**；**④ 商用软件 Surge Mac 与 iOS 端 Surge 5 分开发行与授权，下单前须核实官网条款**。

## 一、macOS 平台收录的 11 款代理客户端对照表

以下 11 款软件均核对自本站 `data/clients/clients.json`（核对日期 2026-12-09），涵盖开源免费跨平台客户端、Apple 原生生态以及商业级网络调试工具。

| 客户端名称 | 资料提及内核 | 核心研究重点与适用定位 | 官方项目 / 产品入口 |
|---|---|---|---|
| [Clash Verge Rev](/clients/clash-verge-rev/) | Mihomo | Mihomo、Clash YAML、系统代理与 TUN，Tauri 轻量级桌面体验 | [官方入口](https://github.com/clash-verge-rev/clash-verge-rev) |
| [v2rayN](/clients/v2rayn/) | sing-box / Xray / V2Ray | 多核心切换与节点列表管理，已扩展覆盖 macOS 桌面端 | [官方入口](https://github.com/2dust/v2rayN) |
| [FlClash](/clients/flclash/) | 基于 ClashMeta（见官方） | Flutter 跨平台规则管理与 Clash 配置，仓库现位于 `concord-net/FlClash` | [官方入口](https://github.com/concord-net/FlClash) |
| [Clash Nyanpasu](/clients/clash-nyanpasu/) | 多内核（见官方） | 桌面配置增强、多内核切换与规则迁移 | [官方入口](https://github.com/LibNyanpasu/clash-nyanpasu) |
| [Hiddify](/clients/hiddify/) | sing-box / Xray | 五端跨平台多协议及简化导入，对轻度用户友好 | [官方入口](https://github.com/hiddify/hiddify-app) |
| [Karing](/clients/karing/) | sing-box | 多订阅整合、支持 Clash/sing-box 路由规则与 sing-box 生态 | [官方入口](https://github.com/KaringX/karing) |
| [Clash Mi](/clients/clash-mi/) | Mihomo | 五端跨平台 Mihomo 与 YAML 配置管理 | [官方入口](https://github.com/KaringX/clashmi) |
| [Clash Party](/clients/clash-party/) | Mihomo 系（见官方） | 原名 Mihomo Party，侧重可视化覆写与配置迁移 | [官方入口](https://github.com/mihomo-party-org/clash-party) |
| [Surge Mac](/clients/surge-mac/) | Surge | 专业桌面网络调试、HTTP 抓包、网关模式，官网独立分发非 MAS | [官方入口](https://nssurge.com/support/mac/release-notes/) |
| [sing-box for macOS](/clients/sing-box-macos/) | sing-box | 官方 Apple 生态图形客户端（SFM），原生 JSON 配置与独立安装包 | [官方入口](https://sing-box.sagernet.org/clients/apple/) |
| [v2rayA](/clients/v2raya/) | Xray / V2Ray | 浏览器 Web 界面管理，原资料侧重 Linux 与网关，项目亦列 macOS | [官方入口](https://github.com/v2rayA/v2rayA) |

### macOS 端按使用画像快速选型

- **绝大多数 Clash YAML 订阅用户（免费开源首选）：** [Clash Verge Rev](/clients/clash-verge-rev/)、[FlClash](/clients/flclash/) 或 [Clash Party](/clients/clash-party/)。三者都提供 Apple Silicon 原生 DMG，菜单栏托盘切换策略组非常顺手。
- **追求 Apple 原生体验与极低后台功耗：** 如果你的机场提供规范的 sing-box JSON 配置，可测试 [sing-box for macOS](/clients/sing-box-macos/)（SFM）；若预算充足且同时有抓包分析、局域网软网关或精细重写需求，可参考官网评估 [Surge Mac](/clients/surge-mac/)。
- **需要在 Mac 与 iPhone / Android 间统一多订阅操作逻辑：** [Karing](/clients/karing/)、[Hiddify](/clients/hiddify/) 与 [Clash Mi](/clients/clash-mi/) 均覆盖全部五大系统。

## 二、Apple Silicon（arm64）与 Intel（x86_64）选包及 Gatekeeper 安全放行

### 1. 一秒确认芯片架构与系统版本

在 macOS 终端运行以下命令，避免下载错架构安装包：

```bash
uname -m && sw_vers
```

- 返回 `arm64`：你的电脑是 Apple Silicon（M1 / M2 / M3 / M4 系列）。下载 DMG 时务必选文件名包含 **`aarch64`**、**`arm64`** 或 **`universal`** 的包。
- 返回 `x86_64`：你的电脑是 Intel 处理器 Mac，选择 **`x64`**、**`x86_64`** 或 **`universal`** 安装包。

### 2. 正确且安全地处理 Gatekeeper 拦截（切忌无脑放行不明软件）

由于不少开源免费客户端未缴纳 Apple 开发者年费进行公证（Notarization），拖进 `/Applications` 后首次双击常会看到“无法打开，因为无法验证开发者”或“文件已损坏，应移到废纸篓”。

**绝对禁止在没有核对官方来源和 SHA256 哈希之前直接绕过 Gatekeeper！** 规范放行流程如下：

1. **校验文件完整性：** 在终端运行 `shasum -a 256 ~/Downloads/你的安装包.dmg`，与官方 GitHub Releases 公布的哈希值逐字比对，确保一字不差。
2. **标准界面放行（首选）：** 先双击尝试打开一次让系统记录拦截，随后打开 **系统设置 → 隐私与安全性**，滚动到底部“安全性”区域，点击“仍要打开”并输入管理员密码或验证 Touch ID。
3. **仅在确认官方哈希一致后清理隔离属性：** 若 macOS 较新版本提示“已损坏”且界面未显示放行按钮，确认来源为官方 Release 后，可在终端针对**单个指定应用**移除 `com.apple.quarantine` 扩展属性（切勿执行关闭全机 Gatekeeper 的危险命令）：

```bash
# 仅在确认下载自官方 Releases 且 SHA256 校验通过后执行（替换为实际应用名）
xattr -dr com.apple.quarantine "/Applications/Clash Verge.app"
```

## 三、系统代理 vs TUN / 系统网络扩展权限解析

macOS 上的流量接管同样分为“系统网络代理”与“虚拟网卡（`utun`）接管”两个层级，但在权限模型上比 Windows 更严格。

| 维度 | macOS 系统代理（Web / SOCKS Proxy） | TUN 模式 / System Network Extension |
|---|---|---|
| **系统配置位置** | 系统设置 → 网络 → 当前 Wi-Fi/以太网 → 详细信息 → 代理 | 依赖后台特权辅助工具（Helper）或 Apple 网络扩展（登录项与扩展 → 网络扩展） |
| **覆盖软件范围** | Safari、Chrome、Edge、App Store、部分原生 Cocoa 应用 | 覆盖终端命令行、Docker 虚拟机、非代理感知桌面 App、UDP 通信等全机流量 |
| **对电池与休眠的影响** | 极低，合盖休眠唤醒后通常自动恢复 | 开启后可能增加后台唤醒与 DNS 处理开销；部分旧版内核在合盖唤醒后偶发 `utun` 路由短暂卡顿 |
| **企业 VPN 兼容度** | 较好（但需核对公司 PAC 脚本是否被覆盖） | 容易与 Cisco AnyConnect、GlobalProtect、Tailscale、WireGuard 抢夺默认路由与 DNS |

### 授权系统网络扩展的正确顺序

当使用 SFM、Surge Mac 或开启 Clash Verge Rev / FlClash 的 TUN 模式时：
1. 在客户端内点击安装服务模式或启用 TUN，根据提示输入管理员密码。
2. 若系统弹出“系统扩展已被阻止”，进入 **系统设置 → 通用 → 登录项与扩展 → 网络扩展**（较旧系统位于“隐私与安全性”）中开启对应客户端开关。
3. 开启后务必验证国内常用网站、局域网设备（AirDrop / 打印机 / NAS）以及公司内网访问是否正常；如出现内网失联，立刻关闭 TUN 并检查 `route-exclude-address` 与 `fake-ip-filter` 配置。

## 四、macOS 终端排障黄金命令集（`scutil` / `networksetup` / `lsof`）

遇到网页打不开、退出软件后全机断网或端口被占用，不必重装系统，直接在“终端”执行以下四组命令即可锁定根因：

### 1. 查看系统当前真实的代理状态（一眼揪出残留代理）

```bash
scutil --proxy
```

重点观察输出中的 `HTTPEnable`、`HTTPProxy`、`HTTPPort`、`SOCKSEnable`、`SOCKSPort`。如果代理软件已经完全退出，这里依然显示 `HTTPEnable : 1` 且指向 `127.0.0.1:7897`，这就是退软后断网的元凶！

### 2. 一键用命令行复位异常残留的 Wi-Fi 系统代理

```bash
# 先查看你的活跃网络服务准确名称（通常是 Wi-Fi 或 USB 10/100/1000 LAN）
networksetup -listallnetworkservices

# 关闭 Wi-Fi 的 HTTP、HTTPS 与 SOCKS 系统代理（将 Wi-Fi 替换为实际服务名）
networksetup -setwebproxystate "Wi-Fi" off
networksetup -setsecurewebproxystate "Wi-Fi" off
networksetup -setsocksfirewallproxystate "Wi-Fi" off
```

### 3. 检查本地监听端口归属进程与冲突

```bash
# 检查 7897 端口正在被哪个进程占用（按需替换为 7890 / 10808 / 6152）
lsof -nP -iTCP:7897 -sTCP:LISTEN
```

如果你同时打开过两款代理客户端，或者前一个客户端的内核进程成了僵尸进程残留后台，`lsof` 会直接显示占用者的 PID 与进程名，方便你精准结束冲突进程。

### 4. 用 `curl` 独立测试本地代理与节点握手

```bash
# 通过本地混合代理端口测试 204 响应（不经过浏览器缓存）
curl -I -x http://127.0.0.1:7897 --max-time 8 https://www.gstatic.com/generate_204

# 查看当前是否激活了虚拟网卡 utun 以及默认路由指向
route -n get default
```

如果 `curl` 返回 `204`，说明客户端与节点链路畅通；若超时或报错，请结合客户端内核日志与 [故障诊断助手](/guide/diagnose/) 判断是 DNS、协议版本还是机场节点端单日波动问题。

## 五、macOS 开发者环境：Homebrew、Git、Node 与 Docker 代理配置

macOS 的开发者往往不希望全天候开着 TUN 接管（以免影响公司 VPN、本地虚拟机或电池续航），此时在 `~/.zshrc` 里配置一对“按需开关函数”是最高效、副作用最小的方案。

### 1. 在 `~/.zshrc` 中添加一键开关代理函数

```bash
# 将以下代码追加到 ~/.zshrc，执行 source ~/.zshrc 后生效（端口按实际客户端调整）
proxy_on() {
  export http_proxy="http://127.0.0.1:7897"
  export https_proxy="http://127.0.0.1:7897"
  export all_proxy="socks5://127.0.0.1:7897"
  export NO_PROXY="localhost,127.0.0.1,::1,.local,192.168.0.0/16,10.0.0.0/8"
  echo "终端代理已开启 -> 127.0.0.1:7897"
}

proxy_off() {
  unset http_proxy https_proxy all_proxy HTTP_PROXY HTTPS_PROXY ALL_PROXY
  echo "终端代理已关闭"
}
```

需要运行 `brew update`、`brew install`、`pip install`、`npm install` 或 `curl` 时，在当前终端窗口敲一下 `proxy_on`，用完敲 `proxy_off`，既不影响其他终端标签页，也不干扰图形软件。

### 2. Git 与 SSH 协议分开处理

- **HTTPS 克隆（仅限 GitHub 走代理）：**

```bash
git config --global http.https://github.com.proxy http://127.0.0.1:7897
```

- **SSH 协议（`git@github.com:...`）：** SSH 默认完全不理会 `http_proxy`。如果公司网络屏蔽了 22 端口，可以在 `~/.ssh/config` 中为 GitHub 单独配置 `nc` 通过本地代理转发（使用 443 端口）：

```txt
Host github.com
  HostName ssh.github.com
  Port 443
  User git
  ProxyCommand nc -X 5 -x 127.0.0.1:7897 %h %p
```

### 3. Docker Desktop / OrbStack 镜像拉取配置

- **Docker Desktop for Mac：** 打开界面右上角设置 → **Resources → Proxies**，开启 Manual proxy configuration，在 Web Server (HTTP) 与 Secure Web Server (HTTPS) 填入 `http://host.docker.internal:7897`（同时确保代理客户端允许本机或局域网回环接入），点击 Apply & Restart 即可。
- **OrbStack：** 默认可自动继承 macOS 系统代理设置；若拉取特定仓库依旧超时，可按需在宿主机短时开启 TUN 模式或检查代理客户端是否放行了容器虚拟网段。

## 六、避开 macOS 办公环境虚拟网卡冲突的 4 条铁律

在企业办公 MacBook 上，同时存在安全合规软件、公司 VPN（GlobalProtect / Cisco AnyConnect / WireGuard）和个人代理客户端时，极易发生“一开代理就全网瘫痪”。守住以下四条底线可大幅降低故障率：

1. **绝不双开虚拟网卡：** 只要连着公司 VPN，个人代理客户端就不要开 TUN / 增强模式。
2. **用 `NO_PROXY` 和浏览器分身隔离办公流量：** 为公司内网（OA、GitLab、飞书/钉钉、财务系统）保留一个不走个人代理的独立浏览器配置文件，或在代理客户端的“系统代理忽略列表（Bypass）”中把公司内网域名后缀（如 `*.corp.example`）和私有 IP 段全部加入直连。
3. **定期检查 `scutil --dns`：** 很多时候“断网”其实是 DNS 解析器被残留修改。如果退出所有代理与 VPN 后依然无法解析域名，可在终端运行 `scutil --dns | head -n 40` 检查 `nameserver` 是否仍指向无效的 `198.18.0.x` 或本地死端口，切换一次 Wi-Fi 开关通常可刷新 DHCP 下发的 DNS。
4. **不在受公司 MDM 管控的电脑上存储个人高敏感订阅凭据：** 遵守企业信息安全规范，先确认公司终端合规要求，不要在共享或受监控设备上随意安装未核验来源的网络工具。

## 七、延伸工具与跨平台衔接

- **核查 34 家机场第三方订阅支持政策：** [客户端兼容性查询工具](/clients/platform/)
- **系统排查订阅报错与节点超时：** [故障诊断助手](/guide/diagnose/) · [订阅导入与配置规范](/guide/subscription/)
- **同生态其他设备指南：** [iOS / iPadOS 11 款指南](/clients/ios/) · [Windows 10 款指南](/clients/windows/) · [Linux 10 款指南](/clients/linux/) · [OpenWrt 5 款指南](/clients/router/)
- **避免多设备买错套餐周期：** [智能套餐匹配器](/plans/match/) · [34 家机场品牌档案](/brands/)

## 八、常见问题解答（FAQ）

### M1、M2、M3、M4 芯片的 Mac 应该下载哪个架构的安装包？

搭载 Apple Silicon（M 系列芯片）的 Mac 应优先下载标注 aarch64 或 arm64 的原生安装包，也可以选择同时包含双架构的 Universal 通用包。不要优先使用仅面向 Intel 的 x64 或 x86_64 版本，否则会依赖 Rosetta 2 转译运行，增加内存占用与风扇耗电。

### 为什么在 macOS 打开开源客户端时提示文件已损坏或无法验证开发者？

这是 macOS 的 Gatekeeper 安全机制对未缴纳苹果开发者年费签名的开源软件触发的拦截，不必然代表文件损坏。前提是你必须先确认安装包下载自官方 GitHub Releases 且通过了 shasum -a 256 哈希校验，再前往系统设置的隐私与安全性面板中手动允许打开。

### 购买了 iPhone 上的 Surge 5 后，在 Mac 上安装 Surge Mac 需要重新购买吗？

需要按官方授权说明单独核对，不能假定自动通用。根据本站 2026-12-09 核对记录，Surge Mac 通过开发者官方网站独立分发而非 Mac App Store 分发，其授权体系与 iOS 端 Surge 5 分离。

### macOS 开启 TUN 模式或增强模式为什么必须输入管理员密码？

因为创建虚拟网络接口（utun）和接管系统路由表属于高权限系统级操作。不同客户端通常通过两种途径实现：一是安装后台特权辅助工具（Helper / Service Mode），二是申请 Apple 原生 System Network Extension 系统扩展，两者均需经过管理员密码与系统设置授权。

### 为什么 Safari 和 Chrome 能访问外网，macOS 终端里的 brew install 或 git clone 却卡住不动？

macOS 的图形化浏览器会遵循系统网络设置中的 HTTP/SOCKS 代理，但 zsh 和 bash 终端下的 Homebrew、curl、git、npm、pip 等命令行工具默认不会自动读取系统代理。你可以在 ~/.zshrc 中添加快捷代理别名函数，或者按需开启客户端的 TUN 模式。

### 退出 macOS 代理软件后 Wi-Fi 显示已连接但所有网页都打不开怎么办？

大概率是系统网络服务里的代理开关未正常复位。可以在终端运行 scutil --proxy 检查 HTTPEnable 与 SOCKSEnable 是否仍为 1，然后使用 networksetup 命令或前往系统设置的网络代理界面关闭手动代理。

### 在 Mac 上同时使用公司 VPN（如 Cisco AnyConnect、GlobalProtect）和代理客户端为什么会断网？

当代理客户端开启 TUN 模式时，会与企业 VPN 争抢 utun 虚拟网卡的默认路由与 DNS 解析权，导致公司内网域名解析失败或外网流量陷入死循环。稳妥做法是在办公接入公司 VPN 时关闭代理 TUN，仅对需要的浏览器使用局部代理。

### Docker Desktop for Mac 无法拉取镜像时，应该如何配置代理？

Docker Desktop for Mac 运行在轻量级 Linux 虚拟机中，容器与守护进程的网络与 macOS 宿主机存在隔离。可以在 Docker Desktop 的 Settings 进入 Resources 的 Proxies 面板中填入宿主机代理地址（使用 `host.docker.internal:7897` 加实际混合端口，且客户端开启允许局域网或本机转发），或开启客户端的 TUN 模式接管虚拟机出站流量。

### sing-box for macOS（SFM）和在终端用 Homebrew 安装的 sing-box 命令行有什么区别？

两者是完全不同的交付形态。SFM 是面向 macOS 图形桌面封装的官方应用，集成菜单栏控制与 Apple 网络扩展框架；Homebrew 安装的 sing-box 是纯命令行核心程序，适合脚本化与 launchd 服务托管，配置文件与启动方式不能混用。

### 为什么我用 Mac 里的隔空投送（AirDrop）或局域网打印机在开启 TUN 模式后偶尔失灵？

部分 TUN 配置如果将局域网私有网段（如 192.168.0.0/16、fe80::/10）或 mDNS（.local 域名）错误路由进了代理内核或 Fake-IP 池，就会干扰局域网发现协议。在配置覆写中确保将局域网网段加入排除列表并在 fake-ip-filter 中放行 *.local 即可恢复。
