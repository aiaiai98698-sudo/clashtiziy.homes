---
title: Windows 机场代理客户端完整实战指南（10 款收录、TUN 模式与终端配置）｜clash梯子云
shortTitle: Windows 客户端
description: 汇总 Windows 平台收录的 10 款代理客户端（Clash Verge Rev、v2rayN、FlClash、Clash Party、Hiddify 等），深度拆解 x64/arm64 选包、WebView2 依赖、系统代理与 Service Mode TUN 对比、PowerShell 排障命令、Defender 误报核验与 WSL2/Git 代理配置。
category: 平台客户端指南
dataStatusLabel: 收录 10 款软件
schemaType: CollectionPage
updatedAt: 2026-12-19
faqs:
  - q: Windows 电脑应该选 Clash Verge Rev、FlClash 还是 v2rayN？
    a: 若主力机场提供标准 Clash YAML 订阅并习惯可视化策略组与覆写，Clash Verge Rev、FlClash 和 Clash Party 更顺手；若习惯管理 Base64 节点列表、单节点精细调优或在 Xray 与 sing-box 双核心间随时切换，v2rayN 更具优势。
  - q: 安装 Windows 客户端时如何区分 x64 和 arm64 安装包？
    a: 绝大多数 Intel 与 AMD 处理器的台式机和笔记本都属于 x64（也写作 amd64 或 x86_64）；只有搭载高通骁龙等 ARM 处理器的 Windows 轻薄本（如部分 Surface Pro X 或 Copilot+ PC ARM 机型）才需要下载 arm64 版本。可在 PowerShell 运行 systeminfo 或查看设置里的系统类型确认。
  - q: 为什么 Windows 打开 Clash Verge Rev 时提示缺少 WebView2 Runtime？
    a: 基于 Tauri 框架构建的桌面客户端复用系统自带的 Microsoft Edge WebView2 组件渲染界面。Windows 11 通常已预装，但精简版 Windows 10、LTSC 长期服务版或卸载过 Edge 组件的系统可能缺失该运行库，需从微软官方渠道安装 Evergreen Bootstrapper 或选择内置渲染引擎的客户端。
  - q: 开启系统代理和开启 Service Mode 加 TUN 模式有什么本质区别？
    a: 系统代理只在 Windows 注册表中写入 HTTP/SOCKS 本地代理地址，仅对遵守系统代理的浏览器和常规软件生效；TUN 模式会创建一块虚拟网卡并接管底层路由，能够覆盖终端命令行、游戏客户端、UWP 应用及不走系统代理的桌面程序，但需要管理员服务权限且容易与公司 VPN 冲突。
  - q: 为什么关掉代理软件后 Windows 浏览器完全上不了网？
    a: 通常是客户端异常崩溃、强杀进程或直接关机导致系统代理注册表开关未自动还原，浏览器仍在把流量发往已经关闭的 127.0.0.1 本地端口。只需打开 Windows 设置进入网络和 Internet 的代理页面，关闭手动设置代理即可恢复直连。
  - q: Windows Defender 拦截或报毒开源代理软件时，如何分辨误报与真木马？
    a: 首先核对安装包是否直接来自官方 GitHub Releases 且 SHA256 哈希与发布页逐字一致；其次可将安装包哈希上传至多引擎扫描服务复核。若来源为官方且仅个别启发式引擎因 Go/Rust 打包或网络接管行为触发泛报，才可能是误报；若来自网盘搬运、搜索广告或修改版压缩包，则必须直接删除，绝不添加白名单。
  - q: 为什么浏览器能正常打开外网，PowerShell 里的 curl 或 git clone 却一直超时？
    a: Windows 下的 Git、PowerShell 命令行、npm、pip、winget 等开发工具默认不读取系统代理（或仅部分读取 WinHTTP）。解决方法有两种：一是在终端会话中手动设置 HTTP_PROXY 与 HTTPS_PROXY 环境变量，二是为客户端安装服务模式并开启 TUN 虚拟网卡接管。
  - q: WSL2 里如何共享宿主机 Windows 上的代理客户端？
    a: 在 Windows 11 22H2 及以上版本的 WSL2 中，可在用户目录的 .wslconfig 启用 mirrored 镜像网络模式，让 WSL2 直接通过 127.0.0.1 访问宿主机代理端口；旧版 NAT 模式下则需开启客户端的允许局域网连接并在 Windows 防火墙放行 WSL 虚拟网卡子网。
  - q: Windows 客户端的混合端口 7897、7890 和 10808 可以同时被多个软件使用吗？
    a: 不可以。同一台电脑上每个本地 TCP/UDP 监听端口只能由一个进程占用。如果你在电脑上安装了多个客户端，务必确保同一时间只运行一个；若需并行调试不同核心，必须把第二个软件的混合端口修改为不冲突的端口并关闭其系统代理接管。
  - q: 买完机场后怎么确认它能在 Windows 第三方客户端上导入？
    a: 不能仅看品牌主页写着支持 Windows 就默认兼容第三方软件。本站 34 家机场档案中，隐形人、灵猫网络、闪跃、全球云、SOGO云等在正文中明确仅提供专属客户端且无订阅链接，快狸则限制第三方订阅仅适用于一次性套餐。务必先在面板确认存在通用订阅链接再折腾第三方软件。
---

# Windows 机场代理客户端完整实战指南（10 款收录与排障手册）

> **Answer-First 平台核心结论：** 在 Windows 10 / 11 上配置代理客户端，第一步是核对 CPU 架构（95% 以上日常 PC 为 `x64`，高通骁龙等 ARM 笔记本选 `arm64`）以及是否缺少 WebView2 Runtime；第二步按用途选择流量接管层级——**仅网页浏览用系统代理最轻量，涉及终端、Git、游戏或全机软件再按需启用 Service Mode + TUN 模式**；第三步务必坚持官方 GitHub Releases 下载并做 SHA256 校验，绝不把来源不明的打包文件加入 Windows Defender 白名单。

## 一、Windows 平台收录的 10 款代理客户端对照表

以下 10 款客户端均提取自本站 `data/clients/clients.json`（核对日期 2026-12-09），全部覆盖 Windows 平台标签。各软件的具体协议能力与最新版本资产请以对应官方发布页为准，本站不将“软件支持 Windows”等同于“兼容所有机场套餐”。

| 客户端名称 | 资料提及内核 | 核心研究重点与适用定位 | 官方项目 / 产品入口 |
|---|---|---|---|
| [Clash Verge Rev](/clients/clash-verge-rev/) | Mihomo | Mihomo、Clash YAML、系统代理与 Service Mode TUN，Tauri 轻量界面 | [官方入口](https://github.com/clash-verge-rev/clash-verge-rev) |
| [v2rayN](/clients/v2rayn/) | sing-box / Xray / V2Ray | 经典多核心管理器，支持节点 URI 列表、细粒度路由与多核心切换 | [官方入口](https://github.com/2dust/v2rayN) |
| [FlClash](/clients/flclash/) | 基于 ClashMeta（见官方） | Flutter 跨平台规则管理与 Clash 配置，已迁移至 `concord-net/FlClash` | [官方入口](https://github.com/concord-net/FlClash) |
| [Clash Nyanpasu](/clients/clash-nyanpasu/) | 多内核（见官方） | 桌面配置增强、内核切换与规则迁移，适合进阶 Clash 玩家 | [官方入口](https://github.com/LibNyanpasu/clash-nyanpasu) |
| [Hiddify](/clients/hiddify/) | sing-box / Xray | 五端跨平台多协议与极简导入体验，适合希望少折腾规则的新手 | [官方入口](https://github.com/hiddify/hiddify-app) |
| [Karing](/clients/karing/) | sing-box | 多订阅合并、支持 Clash/sing-box 路由规则与 sing-box 生态 | [官方入口](https://github.com/KaringX/karing) |
| [Clash Mi](/clients/clash-mi/) | Mihomo | 五端跨平台 Mihomo 与 YAML 配置管理，与 Karing 同属 KaringX 组织 | [官方入口](https://github.com/KaringX/clashmi) |
| [Clash Party](/clients/clash-party/) | Mihomo 系（见官方） | 原名 Mihomo Party，侧重配置可视化编辑与覆写脚本管理 | [官方入口](https://github.com/mihomo-party-org/clash-party) |
| [v2rayA](/clients/v2raya/) | Xray / V2Ray | 浏览器 Web 界面管理，原资料主攻 Linux 与网关，项目亦列 Windows | [官方入口](https://github.com/v2rayA/v2rayA) |
| [sing-box for Desktop](/clients/sing-box-desktop/) | sing-box | 官方图形桌面端（SFW），原生解析 sing-box JSON，与命令行核心区分 | [官方入口](https://sing-box.sagernet.org/clients/) |

### Windows 端快速分流选型建议

- **如果你拿到的是标准 Clash YAML 订阅：** 优先从 [Clash Verge Rev](/clients/clash-verge-rev/)、[FlClash](/clients/flclash/) 或 [Clash Party](/clients/clash-party/) 起步。三者界面现代、策略组直观，且对 Mihomo 新协议（VLESS Reality、Hysteria 2 等）跟进及时。
- **如果你需要同时管理几十个独立节点 URI 或测试 Xray / sing-box 双核心：** [v2rayN](/clients/v2rayn/) 是 Windows 上历史最久、调试粒度最细的工具之一，支持批量测速、分流路由规则集与独立核心文件更新。
- **如果你希望 Windows、Android 和 iOS 保持一致的多订阅逻辑：** 可重点评估 [Karing](/clients/karing/)、[Hiddify](/clients/hiddify/) 或 [Clash Mi](/clients/clash-mi/)。

## 二、安装前置检查：x64 vs arm64、便携版 vs 安装版、WebView2 依赖

很多 Windows 新手在 GitHub Releases 页面看到七八个文件名就迷茫了。安装前只需花 30 秒核对以下三项硬件与系统环境：

### 1. 架构确认（一行 PowerShell 命令搞定）

```powershell
# 查看处理器架构与 Windows 版本号
$env:PROCESSOR_ARCHITECTURE
(Get-CimInstance Win32_OperatingSystem).Caption
```

- 输出为 `AMD64`：无论你的 CPU 是 Intel Core 还是 AMD Ryzen，一律选择文件名带 **`x64`** 或 **`amd64`** 的安装包。
- 输出为 `ARM64`：适用于高通骁龙等 ARM 芯片的 Windows 笔记本，优先选择 **`arm64`** 原生包，避免靠仿真运行产生额外耗电与虚拟网卡驱动不兼容。

### 2. 安装包形态选择：`setup.exe` / `.msi` 与便携版 `.zip`

- **安装版（`setup.exe` / `.msi`）：** 自动创建开始菜单快捷方式，方便注册开机自启与安装 TUN 所需的 Windows 系统服务，适合大多数个人主力电脑。
- **便携解压版（`.zip` / `portable`）：** 不写多余卸载项，适合多版本并行测试或装在非系统盘。**注意避坑：** 切勿把便携版解压到 `C:\Program Files\`（普通用户无写入权限会导致配置保存失败），也尽量避开带中文、全角标点或超长空格的路径，推荐使用类似 `D:\Tools\ProxyClient\` 的纯英文短路径。

### 3. WebView2 Runtime 与 .NET 运行库准备

- **Clash Verge Rev / Clash Nyanpasu（Tauri 框架）：** 依赖系统级 Microsoft Edge WebView2 Runtime。在 Windows 11 正式版中默认存在；如果你使用的是精简版 Windows 10、LTSC 版本或用第三方优化脚本彻底移除过 Edge，双击软件可能出现白屏或弹窗提示缺失运行库，此时从微软官网补装 Evergreen WebView2 Runtime 即可，或改用自带 Flutter 渲染引擎的 [FlClash](/clients/flclash/)。
- **v2rayN：** 需区分下载页面标注的“含核心自包含包（`With-Core-SelfContained`）”与“仅主程序包”。不熟悉 `.NET 8 Desktop Runtime` 依赖的新手，建议直接核对官方说明选择含运行库与核心的完整压缩包，省去手动补齐 `xray.exe` / `sing-box.exe` 的麻烦。

## 三、系统代理 vs Service Mode + TUN 模式深度对比

理解 Windows 上这两种流量接管机制的边界，能避免 90% 的“浏览器能上但终端/游戏/桌面客户端连不上”或“开启代理后网银/公司内网全崩”问题。

| 对比维度 | 系统代理（System Proxy） | Service Mode + TUN 虚拟网卡模式 |
|---|---|---|
| **工作原理** | 修改当前用户的 WinINet 注册表项（`ProxyEnable=1`、`ProxyServer=127.0.0.1:端口`），软件主动发请求给本地代理端口 | 通过后台高权限服务（Service Mode）创建虚拟网络适配器（如 Wintun），在 IP 层拦截并重写系统默认路由表 |
| **覆盖程序范围** | Chrome、Edge、Firefox（需设为跟随系统）、Telegram Desktop（手动填代理）等遵守系统代理的应用 | 几乎覆盖全部 TCP/UDP 流量，包括 PowerShell、CMD、Git、Docker、Python、桌面 AI 客户端、游戏启动器与 UWP 应用 |
| **所需系统权限** | 普通用户权限即可，无需 UAC 提权 | 必须通过 UAC 授权安装系统服务，或以管理员身份运行客户端 |
| **DNS 处理机制** | 由代理内核在收到域名请求后代为解析，本地网卡 DNS 不受侵入式改动 | 强依赖 Fake-IP 或 Redir-Host 劫持本地 DNS（53 端口）；DNS 配置不当时极易出现国内网站解析缓慢或局域网域名打不开 |
| **常见副作用与风险** | 异常强退易残留系统代理导致断网；不支持 UDP 转发（如部分语音/游戏流量） | 与企业 VPN（GlobalProtect、Cisco AnyConnect、EasyConnect）、Hyper-V/WSL 虚拟交换机及部分网银安全控件容易冲突 |
| **推荐启用策略** | **日常默认常开**，最稳妥、最省资源、对国内软件干扰最小 | **按需开启**，仅在开发调试、全局 UDP 应用或特定不遵守系统代理的软件需要时打开 |

### 安全覆写示例：在 Clash YAML 中补充国内直连与局域网放行（脱敏模板）

使用 [Clash Verge Rev](/clients/clash-verge-rev/)、[Clash Party](/clients/clash-party/) 等 Mihomo 客户端时，不必直接修改机场每次更新都会被覆盖的原配置文件，可以通过客户端的“全局覆写（Merge / Script）”追加局部配置。下面是一份**不含任何真实节点与订阅链接的安全示例**，用于开启 TUN 时保护内网与公司私有域名不被误劫持：

```yaml
# 安全脱敏示例：仅作 Mihomo 覆写结构参考，请勿在其中粘贴真实订阅令牌
tun:
  enable: true
  stack: mixed
  auto-route: true
  auto-detect-interface: true
  dns-hijack:
    - any:53
  route-exclude-address:
    - 192.168.0.0/16
    - 10.0.0.0/8
    - 172.16.0.0/12

dns:
  enable: true
  enhanced-mode: fake-ip
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "localhost.ptlogin2.qq.com"
    - "+.msftconnecttest.com"
    - "+.msftncsi.com"
    - "ntp.*.com"
```

注意：配置 `fake-ip-filter` 放行 `msftconnecttest.com` 与 `msftncsi.com`，可以有效防止 Windows 任务栏右下角网络图标误显示“无 Internet 连接（小地球图标）”。

## 四、Windows PowerShell 网络诊断与排障命令手册

当网页打不开、软件提示超时或分流异常时，不要盲目重启电脑或反复重装客户端。打开 PowerShell，用以下四条无害只读命令在 60 秒内精准定位问题出在“本地端口”、“系统代理”、“链路连通性”还是“远端节点”。

### 1. 检查本地代理端口是否真的在监听

```powershell
# 以常见混合端口 7897 / 7890 / 10808 为例（按你客户端实际端口替换）
Test-NetConnection -ComputerName 127.0.0.1 -Port 7897
Get-NetTCPConnection -LocalPort 7897 -ErrorAction SilentlyContinue | Format-Table LocalAddress, LocalPort, State, OwningProcess
```

- 如果 `TcpTestSucceeded` 为 `False`，说明代理内核根本没启动成功，或端口被修改为其他值，此时应直接查看客户端日志而不是折腾浏览器。

### 2. 检查 WinHTTP 与当前用户系统代理状态

```powershell
# 查看底层 WinHTTP 代理配置
netsh winhttp show proxy

# 查看当前用户 WinINet 系统代理注册表值（仅读取）
Get-ItemProperty -Path "HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings" | Select-Object ProxyEnable, ProxyServer, ProxyOverride
```

- 如果你已经退出代理软件，但 `ProxyEnable` 仍然为 `1`，说明系统代理残留未清理，导致所有浏览器断网。到 Windows 设置里关闭“手动代理”即可瞬间恢复。

### 3. 用 `curl.exe` 绕过浏览器缓存，直测本地代理通道

Windows 10/11 内置了真实的 `curl.exe`（注意在 PowerShell 里必须写 `curl.exe`，否则 `curl` 是 `Invoke-WebRequest` 的别名）：

```powershell
# 测试通过本地代理访问目标响应头（将 7897 替换为你客户端实际混合端口）
curl.exe -I --proxy http://127.0.0.1:7897 --max-time 8 https://www.gstatic.com/generate_204
```

- 返回 `HTTP/1.1 204 No Content`（或 `HTTP/2 204`）：证明**客户端内核与当前选中节点完全通畅**！如果此时某款软件依然连不上，问题一定是该软件没走系统代理，或是目标网站对当前节点 IP 触发了风控。
- 返回 `Connection refused`：本地端口未开启或端口号填错。
- 返回 `Operation timed out` 或 `SSL_ERROR_SYSCALL`：本地通道已进内核，但所选机场节点超时、协议参数不匹配或线路出现类似本站 [实验室实测证据库](/lab/evidence/) 中记录的 0B 故障，需切换节点并核对内核日志。

### 4. 检查系统时间误差（排查 VMess / TLS 握手失败）

```powershell
# 查看本机当前时间与最近一次时间同步状态
w32tm /query /status
```

TLS 证书校验与 VMess 协议对本地时钟极其敏感（通常允许误差不超过 90 秒）。如果双系统（Windows + Linux）切换后系统时钟偏移了 8 小时，会导致所有节点集体握手失败；在“日期和时间”里点击“立即同步”即可解决。

## 五、Windows Defender 误报 vs 真实木马的安全分辨流程

在 Windows 平台上，使用 Go 或 Rust 编译的代理内核（Mihomo、sing-box、Xray）以及负责注入虚拟网卡的服务程序，偶尔会触发 Windows Defender 或部分第三方杀毒软件的启发式告警（例如标记为 `Trojan:Win32/Wacatac` 或 `HackTool`）。新手最容易犯两个极端错误：**要么一看到报毒就慌乱卸载官方软件，要么养成“只要报毒就无脑加白名单”的致命习惯。**

请严格遵循以下 4 步决策流程：

1. **先溯源下载渠道：** 如果安装包不是你亲手从上表官方 GitHub Releases 页面下载的（例如来自QQ群文件、网盘分享、搜索引擎中文下载站、第三方“机场定制破解版”），**一律按真实木马处理，立刻彻底删除并全盘查杀，绝对不要加白名单**。
2. **比对官方 SHA256：** 用 `Get-FileHash <文件路径> -Algorithm SHA256` 算出哈希，与官方 Release 页的校验文件逐位核对。哪怕差一个字符，立刻删除。
3. **核对多引擎扫描结果：** 在不上传包含你个人配置的文件前提下，仅把官方原始安装包的 SHA256 哈希值拿去多引擎查毒平台比对，确认是否为广为人知的开源版本误报。
4. **最小范围排除：** 仅在完成前 3 步确认为官方原版文件后，再在 Windows 安全中心仅排除该客户端对应的单个可执行目录，切勿关闭整个实时保护，也不要把整个 `C:\Downloads\` 目录加入白名单。

## 六、开发者刚需：终端、Git、Node、Python 与 WSL2 代理配置

对于使用 Windows 编程、拉取 GitHub 代码或运行 AI CLI 工具的用户，不必全天挂着全局 TUN，掌握按需终端代理配置往往更稳定、更干净。

### 1. PowerShell 当前窗口临时代理（关闭窗口即自动失效）

```powershell
# 开启当前 PowerShell 会话代理（端口按实际修改）
$env:HTTP_PROXY  = "http://127.0.0.1:7897"
$env:HTTPS_PROXY = "http://127.0.0.1:7897"
$env:ALL_PROXY   = "socks5://127.0.0.1:7897"

# 取消当前会话代理
Remove-Item Env:HTTP_PROXY, Env:HTTPS_PROXY, Env:ALL_PROXY -ErrorAction SilentlyContinue
```

### 2. Git 针对性配置（仅对 GitHub 走代理，不影响公司内网 GitLab）

```bash
# 仅让 github.com 域名走本地代理，避免拖慢企业私有仓库
git config --global http.https://github.com.proxy http://127.0.0.1:7897

# 如需取消该配置
git config --global --unset http.https://github.com.proxy
```

### 3. WSL2 网络共享代理的两种主流模式

- **Windows 11（推荐）镜像网络模式：** 在 `C:\Users\<你的用户名>\.wslconfig` 中加入：

```ini
[wsl2]
networkingMode=mirrored
autoProxy=true
```

保存后在 PowerShell 执行 `wsl --shutdown` 重启 WSL2。此后 WSL2 内部会与 Windows 共享 `127.0.0.1` 回环地址，并可自动同步宿主机 HTTP 代理变量，无需再折腾复杂的动态宿主机 IP 脚本。

- **旧版 Windows 10 / 默认 NAT 模式：** 需先在代理客户端开启“允许局域网连接（Allow LAN）”，再在 Windows Defender 防火墙放行对应端口对 `vEthernet (WSL)` 接口的入站连接，并在 WSL2 里把代理目标指向 `/etc/resolv.conf` 中的宿主机网关 IP。注意：**开启 Allow LAN 后请务必确认 Windows 防火墙没有对公共 Wi-Fi 开放该端口**，防止同咖啡厅局域网内的陌生人蹭用你的机场流量。

## 七、Windows 多软件冲突与排障速查表

| 冲突软件类型 | 典型症状 | 排查与规避办法 |
|---|---|---|
| **企业 VPN（AnyConnect / GlobalProtect / EasyConnect）** | 开了代理就断公司内网，开了公司 VPN 就全网断流 | 严禁与代理客户端同时开启 TUN 模式；上班期间改用浏览器扩展代理（如仅特定浏览器配置走本地代理端口）或分时启停 |
| **网游加速器（UU / 雷神等）** | 游戏延迟飙升、反作弊系统报错或路由环路 | 游戏加速前先关闭代理客户端的 TUN 与系统代理；两者都依赖 WFP / 虚拟网卡驱动，不可叠加 |
| **国产安全管家 / 网络优化工具** | 代理端口被静默拦截、代理规则不断被重置 | 检查防火墙出站与本地回环拦截日志，避免把“网络修复一键重置”当作排障手段 |
| **本地杀软 HTTPS 扫描功能** | 导入订阅时提示证书校验失败（`x509: certificate signed by unknown authority`） | 关闭杀软对 HTTPS 流量进行中间人解密扫描的选项，防止破坏 TLS 证书链 |

## 八、延伸工具与相关平台指南

- **先查你的机场是否开放第三方订阅：** [客户端兼容性查询工具（联动 34 家机场）](/clients/platform/)
- **系统化排查订阅报错与断连：** [订阅导入与配置指南](/guide/subscription/) · [代理故障交互诊断助手](/guide/diagnose/)
- **切换到其他终端系统：** [macOS 11 款指南](/clients/macos/) · [Android 8 款指南](/clients/android/) · [iOS 11 款指南](/clients/ios/) · [Linux 10 款指南](/clients/linux/) · [OpenWrt 5 款指南](/clients/router/)
- **预算与流量统筹规划：** [231 档机场套餐排行榜](/plans/) · [单月峰值流量估算器](/plans/usage/)

## 九、常见问题解答（FAQ）

### Windows 电脑应该选 Clash Verge Rev、FlClash 还是 v2rayN？

若主力机场提供标准 Clash YAML 订阅并习惯可视化策略组与覆写，Clash Verge Rev、FlClash 和 Clash Party 更顺手；若习惯管理 Base64 节点列表、单节点精细调优或在 Xray 与 sing-box 双核心间随时切换，v2rayN 更具优势。

### 安装 Windows 客户端时如何区分 x64 和 arm64 安装包？

绝大多数 Intel 与 AMD 处理器的台式机和笔记本都属于 x64（也写作 amd64 或 x86_64）；只有搭载高通骁龙等 ARM 处理器的 Windows 轻薄本（如部分 Surface Pro X 或 Copilot+ PC ARM 机型）才需要下载 arm64 版本。可在 PowerShell 运行 systeminfo 或查看设置里的系统类型确认。

### 为什么 Windows 打开 Clash Verge Rev 时提示缺少 WebView2 Runtime？

基于 Tauri 框架构建的桌面客户端复用系统自带的 Microsoft Edge WebView2 组件渲染界面。Windows 11 通常已预装，但精简版 Windows 10、LTSC 长期服务版或卸载过 Edge 组件的系统可能缺失该运行库，需从微软官方渠道安装 Evergreen Bootstrapper 或选择内置渲染引擎的客户端。

### 开启系统代理和开启 Service Mode 加 TUN 模式有什么本质区别？

系统代理只在 Windows 注册表中写入 HTTP/SOCKS 本地代理地址，仅对遵守系统代理的浏览器和常规软件生效；TUN 模式会创建一块虚拟网卡并接管底层路由，能够覆盖终端命令行、游戏客户端、UWP 应用及不走系统代理的桌面程序，但需要管理员服务权限且容易与公司 VPN 冲突。

### 为什么关掉代理软件后 Windows 浏览器完全上不了网？

通常是客户端异常崩溃、强杀进程或直接关机导致系统代理注册表开关未自动还原，浏览器仍在把流量发往已经关闭的 127.0.0.1 本地端口。只需打开 Windows 设置进入网络和 Internet 的代理页面，关闭手动设置代理即可恢复直连。

### Windows Defender 拦截或报毒开源代理软件时，如何分辨误报与真木马？

首先核对安装包是否直接来自官方 GitHub Releases 且 SHA256 哈希与发布页逐字一致；其次可将安装包哈希上传至多引擎扫描服务复核。若来源为官方且仅个别启发式引擎因 Go/Rust 打包或网络接管行为触发泛报，才可能是误报；若来自网盘搬运、搜索广告或修改版压缩包，则必须直接删除，绝不添加白名单。

### 为什么浏览器能正常打开外网，PowerShell 里的 curl 或 git clone 却一直超时？

Windows 下的 Git、PowerShell 命令行、npm、pip、winget 等开发工具默认不读取系统代理（或仅部分读取 WinHTTP）。解决方法有两种：一是在终端会话中手动设置 HTTP_PROXY 与 HTTPS_PROXY 环境变量，二是为客户端安装服务模式并开启 TUN 虚拟网卡接管。

### WSL2 里如何共享宿主机 Windows 上的代理客户端？

在 Windows 11 22H2 及以上版本的 WSL2 中，可在用户目录的 .wslconfig 启用 mirrored 镜像网络模式，让 WSL2 直接通过 127.0.0.1 访问宿主机代理端口；旧版 NAT 模式下则需开启客户端的允许局域网连接并在 Windows 防火墙放行 WSL 虚拟网卡子网。

### Windows 客户端的混合端口 7897、7890 和 10808 可以同时被多个软件使用吗？

不可以。同一台电脑上每个本地 TCP/UDP 监听端口只能由一个进程占用。如果你在电脑上安装了多个客户端，务必确保同一时间只运行一个；若需并行调试不同核心，必须把第二个软件的混合端口修改为不冲突的端口并关闭其系统代理接管。

### 买完机场后怎么确认它能在 Windows 第三方客户端上导入？

不能仅看品牌主页写着支持 Windows 就默认兼容第三方软件。本站 34 家机场档案中，隐形人、灵猫网络、闪跃、全球云、SOGO云等在正文中明确仅提供专属客户端且无订阅链接，快狸则限制第三方订阅仅适用于一次性套餐。务必先在面板确认存在通用订阅链接再折腾第三方软件。
