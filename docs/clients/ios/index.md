---
title: iOS / iPadOS 机场代理客户端完整实战指南（11 款收录、防共享账号与 50MB 内存优化）｜clash梯子云
shortTitle: iOS / iPadOS 客户端
description: 汇总 iOS / iPadOS 平台收录的 11 款代理客户端（Shadowrocket、Stash、Quantumult X、Surge 5、sing-box for iOS、Karing、Clash Mi 等），详解 App Store 地区差异与共享 Apple ID 风险、NEPacketTunnelProvider 约 50MB 内存上限、按需连接与 Apple TV 边界。
category: 平台客户端指南
dataStatusLabel: 收录 11 款软件
schemaType: CollectionPage
updatedAt: 2026-12-19
faqs:
  - q: 购买 Shadowrocket（小火箭）、Stash 或 Surge 5 后，里面自带机场节点吗？
    a: 完全不自带。App Store 的一次性买断或应用内购费用仅仅购买了客户端软件本身的使用授权，与机场订阅服务完全独立。购买前请先确认你手头的机场提供第三方订阅链接；若机场仅提供专属 App（如隐形人、灵猫网络、闪跃等），买下第三方 iOS 软件也无法直接导入。
  - q: 为什么强烈警告不要在电商或免费渠道购买登录共享 Apple ID 下载小火箭？
    a: 共享 Apple ID 存在两类极高安全风险：一是一旦误在系统设置顶部的 iCloud 区域登录他人账号，账号持有人可远程触发丢失模式直接锁死你的 iPhone 并勒索赎金；二是共享账号频繁触发风控失效，后续软件升级必须不断重新验证，甚至可能被诱导安装植入恶意配置的伪装工具。最安全的方式是按合规流程使用本人完全掌控的独立账号。
  - q: Shadowrocket、Stash、Quantumult X 和 Surge 5 四个付费软件有什么核心区别？
    a: Shadowrocket（小火箭）定位轻量全能与高性价比，支持大量节点 URI 与基础规则；Stash 主打 Clash 风格 YAML 配置与策略组覆写，适合桌面端用 Clash Verge Rev 或 FlClash 的用户；Quantumult X（圈X）侧重高级分流、HTTP 请求重写与脚本生态；Surge 5 则是面向进阶用户和开发者的移动网络调试与抓包工具。具体收费与功能以对应地区 App Store 页面为准。
  - q: iOS 上有没有开源免费生态的代理客户端可以选择？
    a: 本站收录的 11 款 iOS 客户端中，包括 Karing、Clash Mi、Hiddify、sing-box for iOS（SFI）、Streisand、OneClick 等跨平台或轻量入口。但它们在各地区 App Store 的上架状态、版本号及是否包含免费与增值内购项可能随时调整，下载前应直接以官方 GitHub 说明和对应地区商店页面为准。
  - q: 为什么 iPhone 开着代理刷着刷着突然自己断开，尤其是导入超大 Clash 规则订阅后？
    a: 这是 iOS 系统对 NEPacketTunnelProvider（网络扩展进程）施加的硬性内存上限限制（约 50MB 级天花板）。一旦客户端加载了数十万条明细规则、体积庞大的 GeoSite/GeoIP 数据库或高并发连接表，网络扩展进程就会被 iOS 系统直接 OOM 强杀，表现为状态栏 VPN 图标瞬间消失。精简规则集、改用二进制 rule-set 或精简版 GeoIP 即可显著缓解。
  - q: 为什么在 App Store 搜索 Shadowrocket 或 OneClick 会搜出一堆名字极像的软件？
    a: App Store 存在大量高仿名称和近似图标的仿冒软件，部分甚至捆绑高额周订阅自动扣费。下载前绝不能只看图标和中文译名，必须核对准确的产品 ID 与开发者名称（例如 Shadowrocket 为 id932747118、Stash 为 id1596063349、Quantumult X 为 id1443988620、Surge 5 为 id1442620678、OneClick 为 id1545555197）。
  - q: Potatso 还是以前只支持旧版 Shadowsocks 的老工具吗？
    a: 不是可靠的当前概括。根据本站 2026-12-09 核对的 App Store 产品页资料，Potatso 当前商店描述已提及兼容 Mihomo（Clash），并列出了月订阅、年订阅或一次性购买等多种付费模式；早期互联网流传的“只支持 Shadowsocks”教程仅属历史资料，选型时应重新核对现行商店页条款。
  - q: iOS 上开启了按需连接（On-Demand），在家里 Wi-Fi 和外面 5G 切换时需要注意什么？
    a: 按需连接可以在断线、重启或切换网络后自动拉起代理隧道，但若配置了“连接任意网络即强制开启”，在酒店、机场或咖啡厅等需要网页弹窗认证（Captive Portal）的公共 Wi-Fi 下会导致登录页打不开。建议在按需规则里把常见的公共 Wi-Fi SSID 或认证阶段设为暂不接管，或者遇到认证页时先手动暂停按需开关。
  - q: 在 iPhone 上购买的 Stash 或 Shadowrocket 能不能同步装到 iPad 和 Apple TV 上？
    a: 是否支持 iPadOS、macOS（Apple Silicon）或 tvOS（Apple TV）取决于该 App 在 App Store 标注的兼容设备清单与授权模式。例如本站核对记录中，Stash 资料明确提示 Apple TV 等以商店为准，sing-box 官方文档则将 Apple TV 客户端单独命名为 SFT。切勿假定单次购买自动覆盖全部苹果硬件，应以 App Store 详情页“兼容性”一栏为准。
  - q: iOS 端能像 Android 一样设置“微信和手机银行完全不走代理”的分应用代理吗？
    a: 不能直接按 App 粒度实现原生排除。由于 iOS 沙盒与 NetworkExtension 权限模型限制，个人级代理软件无法像 Android VPNService 那样直接勾选“排除某个 App”，而是完全依赖域名规则（DOMAIN-SUFFIX / RULE-SET）、IP CIDR 规则（GEOIP,CN,DIRECT）与跳过代理列表（skip-proxy）将国内银行与微信流量指向 DIRECT 直连。
---

# iOS / iPadOS 机场代理客户端完整实战指南（11 款收录与内存优化手册）

> **Answer-First 平台核心结论：** Apple iOS / iPadOS 平台因沙盒机制与 App Store 地区分发规则，选型逻辑与 Android 完全不同。记住四条核心边界：**① 任何付费软件（Shadowrocket、Stash、Quantumult X、Surge 5 等）都只卖工具授权、绝不含机场节点，且下单前必须核对 App Store 唯一产品 ID 防山寨**；**② 坚决拒绝来历不明的共享 Apple ID（尤其严禁登录系统 iCloud 区域，谨防远程锁机勒索）**；**③ iOS 后台网络扩展（`NEPacketTunnelProvider`）受限于约 50MB 的严格内存天花板，精简规则集与关闭冗余脚本是杜绝随机断连的根本**；**④ iOS 无法按 App 排除流量，国内银行与微信全靠干净的直连分流规则保护**。

## 一、iOS / iPadOS 平台收录的 11 款代理客户端对照表

以下 11 款软件均核对自本站 `data/clients/clients.json`（核对日期 2026-12-09），涵盖商业付费主力与跨平台开源/免费入口。各软件实时售价、内购方案及在特定地区 App Store 的上架状态均以 Apple 官方商店页为准，本站不虚构固定价格或汇率折算。

| 客户端名称 | 资料提及内核 / 协议特征 | 核心研究重点与选型定位 | 官方产品 / 文档入口（核对 ID） |
|---|---|---|---|
| [Shadowrocket](/clients/shadowrocket/) | 见官方说明（广泛兼容多协议 URI） | 俗称“小火箭”，Apple 设备规则代理与节点订阅常青树，仅软件不含节点 | [官方入口（id932747118）](https://apps.apple.com/us/app/shadowrocket/id932747118) |
| [Stash](/clients/stash/) | 见官方说明（Clash 风格规则） | 主打 Clash YAML 策略组与覆写，桌面端用 Clash 系用户的平滑衔接首选 | [官方入口（id1596063349）](https://apps.apple.com/us/app/stash-rule-based-proxy/id1596063349) |
| [Quantumult X](/clients/quantumult-x/) | 见官方说明（QX 专用 `.conf`） | 俗称“圈 X”，强项在高级分流规则、HTTP 请求重写、JS 脚本与 DNS | [官方入口（id1443988620）](https://apps.apple.com/us/app/quantumult-x/id1443988620) |
| [Surge 5](/clients/surge-ios/) | Surge | 移动端专业网络抓包诊断、规则与模块生态，含应用内购，与 Mac 版授权独立 | [官方入口（id1442620678）](https://apps.apple.com/us/app/surge-5/id1442620678) |
| [sing-box for iOS](/clients/sing-box-ios/) | sing-box | 官方 Apple 生态客户端（SFI），原生 sing-box 配置，分发名称与入口须看官方文档 | [官方入口](https://sing-box.sagernet.org/clients/apple/) |
| [Karing](/clients/karing/) | sing-box | 五端跨平台多订阅整合，支持 Clash/sing-box 路由规则 | [官方入口](https://github.com/KaringX/karing) |
| [Clash Mi](/clients/clash-mi/) | Mihomo | 五端跨平台 Mihomo 与 YAML 配置管理，与 Karing 同属 KaringX 组织 | [官方入口](https://github.com/KaringX/clashmi) |
| [Hiddify](/clients/hiddify/) | sing-box / Xray | 五端跨平台多协议与极简订阅导入，对新手操作友好 | [官方入口](https://github.com/hiddify/hiddify-app) |
| [Streisand](/clients/streisand/) | 资料列 VLESS / VMess / Trojan / Hysteria | 多协议节点管理与 Apple 端轻量客户端，具体版本协议按商店核对 | [官方入口（id6450534064）](https://apps.apple.com/us/app/streisand/id6450534064) |
| [Potatso](/clients/potatso/) | Mihomo（现商店资料称兼容） | 商店资料已转向 Mihomo 兼容并列出月/年订阅或一次性购买，旧 SS 资料已过时 | [官方入口（id1239860606）](https://apps.apple.com/us/app/potatso/id1239860606) |
| [OneClick](/clients/oneclick/) | 资料列 Shadowsocks / Trojan / VMess | 轻量客户端，**重名应用极多**，务必核对产品 ID 与开发者身份 | [官方入口（id1545555197）](https://apps.apple.com/us/app/oneclick-safe-easy-fast/id1545555197) |

### iOS 端按预算与桌面搭配快速决策

- **已习惯桌面端 Clash YAML（Clash Verge Rev / FlClash / OpenClash）：** 付费梯队优先评估 [Stash](/clients/stash/)，跨平台开源系优先评估 [Clash Mi](/clients/clash-mi/) 或 [Karing](/clients/karing/)，这样策略组与订阅格式基本无缝衔接。
- **需要兼容多种节点 URI、多机场并存且预算精简：** [Shadowrocket](/clients/shadowrocket/) 是长期被验证的通用选择，或按需核查 [Streisand](/clients/streisand/)、[Hiddify](/clients/hiddify/) 与 [Karing](/clients/karing/) 的实时商店政策。
- **有进阶抓包分析、请求重写（Rewrite）或网络模块调试需求：** 在确认自身真的用得上高级功能的前提下，再对比 [Quantumult X](/clients/quantumult-x/) 与 [Surge 5](/clients/surge-ios/) 的授权条款，避免为用不上的专业功能多花冤枉钱。

## 二、App Store 地区差异、付费模式与反“共享 Apple ID”安全红线

### 1. 一次买断 vs 订阅内购：买前看清两件事

在 Apple App Store 上，代理工具的收费结构存在明显分化：
- **一次性买断型：** 如 Shadowrocket、Stash、Quantumult X 通常在对应地区商店采用一次性买断（具体金额以实际地区商店页显示为准）。买断后仍需自备合法的第三方机场订阅或自有服务器配置。
- **应用内购 / 订阅与买断并存型：** 如 Surge 5 采用下载后内购功能授权模式，且与 [Surge Mac](/clients/surge-mac/) 并非自动共享同一份授权；Potatso 2026-12-09 核对的商店信息也同时列出了月订阅、年订阅和一次性购买选项。
- **免费跨平台入口：** Karing、Clash Mi、Hiddify、sing-box for iOS 等提供基础免费下载（部分平台或地区上架状态及可选赞助/内购条款可能变动，下载前务必核对 App Store 详情页“App 内购买项目”）。

### 2. 为什么绝对不能登录来历不明的“共享 Apple ID”

在社交平台和低价电商上，经常能看到“3 元租借共享美区账号下载小火箭”的广告。这堪称 iOS 代理新手最大的资产与隐私陷阱：

1. **远程锁机勒索风险（最致命）：** 一旦操作不慎把共享账号登录到了 **系统设置最顶部的 Apple 账户（iCloud）** 而非仅在 App Store 媒体与购买项目中登录，对方可以在几分钟内通过“查找（Find My）”开启丢失模式，直接锁死整台价值数千元的 iPhone，并留下联系方式索要高额解锁费。
2. **订阅更新瘫痪：** 通过共享 ID 下载的 App 与该 ID 绑定，只要共享 ID 被苹果风控锁定或改密，今后每次软件升级（例如适配新协议或修复 iOS 新版本断连 Bug）都无法更新，最终只能卸载重装并丢失本地配置。
3. **捆绑恶意描述文件风险：** 部分黑产卖家在提供共享账号的同时，诱导用户下载安装不明来源的“网络配置描述文件（MobileConfig）”或根证书，直接劫持手机流量。

**正确合规做法：** 仅使用由你本人注册、绑定本人可控邮箱与双重认证的个人 Apple 账户；在选购第三方付费软件之前，先到 [客户端兼容性查询工具](/clients/platform/) 核实你的机场是否真的开放通用订阅链接，避免买完软件却发现机场是 [隐形人](/brands/invisible/)、[灵猫网络](/brands/civetnet/) 或 [闪跃](/brands/flashleap/) 这类专属客户端服务。

## 三、iOS 核心技术痛点：`NEPacketTunnelProvider` 约 50MB 内存上限与防断连调优

几乎所有 iPhone 用户都遇到过一个诡异问题：**电脑上同一份 Clash 订阅稳如磐石，导入 iPhone 后却隔三差五突然自己断开 VPN，或者一刷新大网页就闪断。** 这往往不是机场节点掉线，而是触碰了 Apple iOS 操作系统的硬性架构限制！

### 1. 为什么会出现随机闪断（OOM Kill）

在 iOS 中，代理客户端的主 App 界面和后台真正转发流量的网络扩展进程（`NEPacketTunnelProvider`）是分离运行的。为了防止后台 VPN 耗尽整机内存，iOS 对 `NEPacketTunnelProvider` 施加了极其严苛的内存硬限制——**约 50MB**（早期旧系统甚至只有 15MB）。

以下四个操作会瞬间把这 50MB 内存吃干，触发系统直接静默强杀隧道进程：
1. **一次性加载十几万条纯文本明细规则：** 某些机场的默认 Clash YAML 或网传“全功能大杂烩配置”动辄塞进十万行域名规则和完整版大型 GeoSite/GeoIP 文件，光规则编译进内存就会占掉 30–40MB。
2. **开启过多远程规则集且设置高频自动更新：** 在后台拉取并解析多个数十 MB 的外部规则列表时，峰值内存瞬间突破红线。
3. **在移动端开启高开销的 MITM 解密与大量第三方 JS 重写脚本：** 对大量图片、视频流主机启用 HTTPS 解密会急剧抬高扩展进程内存水位。
4. **短时间并发上百个连接或大文件 BT/测速并发：** 尤其是全节点批量测速同时建立几十条 TLS 握手时，容易把剩余几 MB 内存直接打爆。

### 2. iOS 端“永不爆内存”五项实操减负清单

- [ ] **精简规则集：** 在 Stash、Clash Mi、Karing 或 Shadowrocket 中优先选择“精简分流规则”或现代二进制规则集（`.srs` / `.mrs`），删除重复堆叠的去广告规则列表（一条 20 万行的去广告黑名单足以让 iOS 扩展频频崩溃）。
- [ ] **使用精简版 GeoIP 数据库：** 如果客户端支持切换 GeoIP 数据源，优先选择仅含中国 IP 段（CN-Only）的轻量数据库（体积通常仅数百 KB），而非动辄十几 MB 的全量 MaxMind GeoLite2 数据库。
- [ ] **减少无意义的后台高频测速：** 将策略组的 `url-test` 间隔设为 300–600 秒以上，或日常改用“手动选择”固定在稳定地区节点，既省内存又省电池。
- [ ] **审慎开启 MITM 与重写：** 普通日常代理用户**完全不需要**在手机上安装自签名 MITM 根证书或加载来路不明的第三方重写脚本；既保护网银与账号安全，又能把内存占用压到最低。
- [ ] **警惕全量节点机场带来的配置膨胀：** 遇到节点数量多达上百个、YAML 文件体积超过 1MB 的机场订阅时，在客户端或本地安全过滤掉自己从不使用的冷门地区节点。

## 四、按需连接（On-Demand）、网络切换与 iPadOS / Apple TV 实战细节

### 1. 按需连接（On-Demand）与公共 Wi-Fi 认证页兼容

开启客户端内置的“按需连接（On-Demand）”后，哪怕 iOS 偶发杀掉网络扩展，或者手机从飞行模式恢复、从 5G 切回 Wi-Fi，系统都会自动拉起隧道，极大改善“断网无感知”的体验。

但有两个常见坑必须提前避开：
- **酒店 / 咖啡厅 / 机场公共 Wi-Fi 登录页（Captive Portal）打不开：** 当你连上需要网页输入手机号验证码的公共 Wi-Fi 时，如果按需连接立刻劫持了本地 DNS，会导致跳转认证页彻底白屏。解决方法是在按需规则里把常见的公共 Wi-Fi 排除，或遇到认证页前先临时关闭按需连接与代理开关，认证通过后再打开。
- **蜂窝数据与 Wi-Fi 切换瞬断：** 切换网络瞬间（如走出电梯），老旧 UDP 会话容易短暂卡住，保持客户端内核更新并开启系统的“低数据模式关闭（确保代理流量不被降级）”能减少卡顿。

### 2. 国内银行与微信在 iOS 端的正确保护方式

由于 iOS 不支持 Android 那样直接按 App 勾选黑名单，保护金融与社交应用依靠的是两道配置防线：
1. **开启客户端自带的 `skip-proxy`（跳过代理列表）：** 确保局域网私有地址（`192.168.0.0/16`、`10.0.0.0/8`、`172.16.0.0/12`、`127.0.0.1`、`*.local`）、Apple 推送通知域（`*.push.apple.com`）以及国内常用直连域保持放行。
2. **使用规则分流模式（Rule / Config）而非全局模式（Proxy / Global）：** 只要不是临时测试单个境外网站，日常务必停留在规则模式，确保 `GEOIP,CN,DIRECT` 生效。若遇到特定银行 App 或国内软件对 Fake-IP 敏感（报证书错或环境异常），可在自定义直连规则中将该银行主域名加入 `DOMAIN-SUFFIX,...,DIRECT` 或直接加入 `fake-ip-filter` 跳过虚拟 IP 分配。

### 3. iPadOS、Apple Silicon Mac 与 Apple TV（tvOS）兼容性边界

很多苹果全家桶用户希望“买一次全家用”，实际必须区分三类终端：
- **iPadOS：** 绝大多数 iOS 代理客户端均可原生适配 iPad 分屏与横屏界面，但注意 iPad 经常用来观看 4K 流媒体（YouTube / Netflix / Disney+）。按常见 4K 视频码率估算，观看 1 小时大约消耗 **5–7GB** 流量——如果在 iPad 上每天追剧 2 小时，仅这一台设备每月就会消耗约 **300–420GB**！务必用 [流量消耗估算器](/plans/usage/) 提前核算套餐额度，不要用 60–100GB 的轻度年付包去喂 iPad 4K 追剧。
- **Apple Silicon Mac 运行 iOS 版应用：** 部分 iOS 商店软件允许在 M 系列 Mac 上安装运行，但受限于 iPad 兼容层和网络扩展权限，桌面体验与稳定性通常不如原生 macOS 客户端（如 [Clash Verge Rev](/clients/clash-verge-rev/)、[FlClash](/clients/flclash/)、[Surge Mac](/clients/surge-mac/) 或 [sing-box for macOS](/clients/sing-box-macos/)）。
- **Apple TV（tvOS 17+）：** 自 tvOS 17 开放 VPN 应用 API 后，部分客户端陆续提供 tvOS 版本（例如 Stash 与 sing-box 的 SFT 入口，具体支持与内购授权须以对应商店页实时说明为准）。没有独立 tvOS 代理或不想在电视上频繁维护订阅的家庭，往往更适合在 [OpenWrt 软路由](/clients/router/) 上统一处理客厅影音设备分流。

## 五、延伸工具与跨平台衔接

- **购买付费 iOS 软件前，先核实你的机场支持第三方订阅：** [客户端兼容性查询工具](/clients/platform/)
- **苹果全家桶协同配置：** [macOS 11 款客户端指南](/clients/macos/) · [OpenWrt / 软路由 5 款指南](/clients/router/)
- **订阅导入报错、iOS 规则异常排查：** [故障诊断助手](/guide/diagnose/) · [订阅导入与配置规范](/guide/subscription/) · [AI 与流媒体解锁核验指南](/guide/media/)

## 六、常见问题解答（FAQ）

### 购买 Shadowrocket（小火箭）、Stash 或 Surge 5 后，里面自带机场节点吗？

完全不自带。App Store 的一次性买断或应用内购费用仅仅购买了客户端软件本身的使用授权，与机场订阅服务完全独立。购买前请先确认你手头的机场提供第三方订阅链接；若机场仅提供专属 App（如隐形人、灵猫网络、闪跃等），买下第三方 iOS 软件也无法直接导入。

### 为什么强烈警告不要在电商或免费渠道购买登录共享 Apple ID 下载小火箭？

共享 Apple ID 存在两类极高安全风险：一是一旦误在系统设置顶部的 iCloud 区域登录他人账号，账号持有人可远程触发丢失模式直接锁死你的 iPhone 并勒索赎金；二是共享账号频繁触发风控失效，后续软件升级必须不断重新验证，甚至可能被诱导安装植入恶意配置的伪装工具。最安全的方式是按合规流程使用本人完全掌控的独立账号。

### Shadowrocket、Stash、Quantumult X 和 Surge 5 四个付费软件有什么核心区别？

Shadowrocket（小火箭）定位轻量全能与高性价比，支持大量节点 URI 与基础规则；Stash 主打 Clash 风格 YAML 配置与策略组覆写，适合桌面端用 Clash Verge Rev 或 FlClash 的用户；Quantumult X（圈X）侧重高级分流、HTTP 请求重写与脚本生态；Surge 5 则是面向进阶用户和开发者的移动网络调试与抓包工具。具体收费与功能以对应地区 App Store 页面为准。

### iOS 上有没有开源免费生态的代理客户端可以选择？

本站收录的 11 款 iOS 客户端中，包括 Karing、Clash Mi、Hiddify、sing-box for iOS（SFI）、Streisand、OneClick 等跨平台或轻量入口。但它们在各地区 App Store 的上架状态、版本号及是否包含免费与增值内购项可能随时调整，下载前应直接以官方 GitHub 说明和对应地区商店页面为准。

### 为什么 iPhone 开着代理刷着刷着突然自己断开，尤其是导入超大 Clash 规则订阅后？

这是 iOS 系统对 NEPacketTunnelProvider（网络扩展进程）施加的硬性内存上限限制（约 50MB 级天花板）。一旦客户端加载了数十万条明细规则、体积庞大的 GeoSite/GeoIP 数据库或高并发连接表，网络扩展进程就会被 iOS 系统直接 OOM 强杀，表现为状态栏 VPN 图标瞬间消失。精简规则集、改用二进制 rule-set 或精简版 GeoIP 即可显著缓解。

### 为什么在 App Store 搜索 Shadowrocket 或 OneClick 会搜出一堆名字极像的软件？

App Store 存在大量高仿名称和近似图标的仿冒软件，部分甚至捆绑高额周订阅自动扣费。下载前绝不能只看图标和中文译名，必须核对准确的产品 ID 与开发者名称（例如 Shadowrocket 为 id932747118、Stash 为 id1596063349、Quantumult X 为 id1443988620、Surge 5 为 id1442620678、OneClick 为 id1545555197）。

### Potatso 还是以前只支持旧版 Shadowsocks 的老工具吗？

不是可靠的当前概括。根据本站 2026-12-09 核对的 App Store 产品页资料，Potatso 当前商店描述已提及兼容 Mihomo（Clash），并列出了月订阅、年订阅或一次性购买等多种付费模式；早期互联网流传的“只支持 Shadowsocks”教程仅属历史资料，选型时应重新核对现行商店页条款。

### iOS 上开启了按需连接（On-Demand），在家里 Wi-Fi 和外面 5G 切换时需要注意什么？

按需连接可以在断线、重启或切换网络后自动拉起代理隧道，但若配置了“连接任意网络即强制开启”，在酒店、机场或咖啡厅等需要网页弹窗认证（Captive Portal）的公共 Wi-Fi 下会导致登录页打不开。建议在按需规则里把常见的公共 Wi-Fi SSID 或认证阶段设为暂不接管，或者遇到认证页时先手动暂停按需开关。

### 在 iPhone 上购买的 Stash 或 Shadowrocket 能不能同步装到 iPad 和 Apple TV 上？

是否支持 iPadOS、macOS（Apple Silicon）或 tvOS（Apple TV）取决于该 App 在 App Store 标注的兼容设备清单与授权模式。例如本站核对记录中，Stash 资料明确提示 Apple TV 等以商店为准，sing-box 官方文档则将 Apple TV 客户端单独命名为 SFT。切勿假定单次购买自动覆盖全部苹果硬件，应以 App Store 详情页“兼容性”一栏为准。

### iOS 端能像 Android 一样设置“微信和手机银行完全不走代理”的分应用代理吗？

不能直接按 App 粒度实现原生排除。由于 iOS 沙盒与 NetworkExtension 权限模型限制，个人级代理软件无法像 Android VPNService 那样直接勾选“排除某个 App”，而是完全依赖域名规则（DOMAIN-SUFFIX / RULE-SET）、IP CIDR 规则（GEOIP,CN,DIRECT）与跳过代理列表（skip-proxy）将国内银行与微信流量指向 DIRECT 直连。
