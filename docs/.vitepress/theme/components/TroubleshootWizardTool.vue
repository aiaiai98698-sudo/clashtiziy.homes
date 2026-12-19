<script setup lang="ts">
import { ref, computed } from 'vue'

interface FaultCase {
  id: string
  title: string
  category: string
  symptom: string
  checks: string[]
  nextAction: string
  relatedLink: { label: string; href: string }
}

const faultCases: FaultCase[] = [
  {
    id: 'launch-fail',
    title: '客户端无法启动或闪退',
    category: '安装与权限',
    symptom: '双击客户端无响应、Windows 拦截提示、macOS 提示“无法验证开发者”或缺少运行库。',
    checks: [
      '核对 CPU 架构（x86_64 与 arm64/Apple Silicon 不可混装）与最低系统版本要求。',
      '仅从官方 GitHub Release 或官方商店重新获取安装包，核对 SHA256 校验值。',
      'Windows 检查是否安装 WebView2 Runtime；macOS 在系统设置“隐私与安全性”中确认来源。',
    ],
    nextAction: '先确认软件版本与系统架构匹配，再排查配置文件问题。',
    relatedLink: { label: '查看 28 款客户端官方入口与系统要求', href: '/clients/' },
  },
  {
    id: 'sub-update',
    title: '订阅链接无法拉取或更新失败',
    category: '订阅导入',
    symptom: '导入订阅后提示超时、SSL 证书错误、403/404 或下载为空白文件。',
    checks: [
      '在浏览器或本地网络确认机场面板是否变更最新订阅域名（勿直接粘贴私人地址给陌生工具）。',
      '核对系统时间是否与网络标准时间同步（偏差超过数分钟会导致 TLS 握手失败）。',
      '先关闭旧的代理开关再拉取订阅，或尝试切换移动热点排查本地 DNS 污染。',
    ],
    nextAction: '确认机场面板状态与订阅有效期；若该机场仅限专属客户端，通用 Clash 将无法直接拉取。',
    relatedLink: { label: '阅读订阅与格式兼容知识', href: '/guide/subscription/' },
  },
  {
    id: 'format-mismatch',
    title: '订阅格式不兼容（YAML / JSON / Base64）',
    category: '订阅导入',
    symptom: '导入后节点列表为空，或客户端提示“Invalid YAML / Unsupported profile format”。',
    checks: [
      'Clash Verge Rev / Mihomo / Stash 使用 Clash YAML；sing-box 系列使用 sing-box JSON；v2rayN/v2rayNG 常见 Base64/URI。',
      '检查机场后台是否提供对应客户端的一键订阅格式选项，不要盲目使用来历不明的在线订阅转换服务。',
      '确认具体套餐是否包含第三方订阅权限（部分品牌低价档或专属端策略限制第三方拉取）。',
    ],
    nextAction: '先在客户端兼容性查询器核对软件支持的格式与品牌资料条件。',
    relatedLink: { label: '打开客户端兼容性查询器', href: '/clients/platform/' },
  },
  {
    id: 'config-parse',
    title: '配置文件解析报错 / 内核启动失败',
    category: '配置与内核',
    symptom: 'Clash 内核报错退出，提示端口占用、规则语法错误或不支持某字段（如 VLESS/Hysteria2）。',
    checks: [
      '检查旧版 Clash（已归档内核）是否无法解析 VLESS、Reality、Hysteria 2 或 AnyTLS 字段，应迁移至 Mihomo / sing-box 内核客户端。',
      '检查 7890/7897 等本地混合端口是否被另一款代理软件占用。',
      '回退最近手动修改的覆写规则（Script/Merge），先测试机场原始配置。',
    ],
    nextAction: '避免混用已停止维护的旧内核客户端与新协议订阅。',
    relatedLink: { label: '查看 Clash Verge Rev 与 Mihomo 指南', href: '/clients/clash-verge-rev/' },
  },
  {
    id: 'node-timeout',
    title: '所有节点测速超时或连接无响应',
    category: '连接排查',
    symptom: '订阅导入成功但全部节点显示 Timeout，网页完全无法打开。',
    checks: [
      '检查机场后台是否剩余流量为 0、套餐已到期或触发账户风控暂停。',
      '核对本机系统时钟是否准确（VMess / TLS 类协议对时钟误差敏感）。',
      '切换直连测速验证本地宽带是否正常，再切换不同地区节点排查单线波动。',
    ],
    nextAction: '若全节点长期失联且官网与公告同步异常，应参考风险排查清单核验服务状态。',
    relatedLink: { label: '阅读服务风险与核查清单', href: '/guide/risk/' },
  },
  {
    id: 'dns-issue',
    title: 'DNS 异常：能连上节点但打不开域名 / 国内外分流错乱',
    category: '路由与 DNS',
    symptom: '部分网站无法解析域名，或国内网站全部走代理变慢、海外网站直连超时。',
    checks: [
      '检查是否同时开启了浏览器 DoH、VPN 插件或其他 DNS 加密工具导致冲突。',
      '确认规则模式处于“规则（Rule）”而非误切到“全局（Global）”或“直连（Direct）”。',
      '检查 Fake-IP 与系统 DNS 缓存，必要时刷新系统 DNS 缓存后重连。',
    ],
    nextAction: '先使用单一代理客户端与默认规则模式排查，再逐步开启高级分流。',
    relatedLink: { label: '了解网络技术与路由基础', href: '/guide/network/' },
  },
  {
    id: 'sys-proxy',
    title: '系统代理异常：浏览器能用但终端/桌面应用不走代理',
    category: '代理接管',
    symptom: 'Chrome 正常访问，但 Git、命令行、部分桌面客户端或游戏依旧直连超时。',
    checks: [
      '系统代理仅对遵循系统 HTTP/SOCKS 设置的应用生效，命令行和部分原生应用默认忽略系统代理。',
      '核对代理端口是否在系统网络设置中正确写入，避免浏览器代理扩展（如 SwitchyOmega）覆盖端口。',
      '需要接管全部进程时再按需启用 TUN 模式，或为终端单独配置代理环境变量。',
    ],
    nextAction: '区分系统代理与 TUN 接管边界，按需切换。',
    relatedLink: { label: '查看桌面端客户端指南', href: '/clients/windows/' },
  },
  {
    id: 'tun-fail',
    title: 'TUN 模式开启失败或开启后断网',
    category: '代理接管',
    symptom: '点击 TUN 开关后无权限报错，或开启 TUN 后整个系统无法上网。',
    checks: [
      'Windows 需安装并启动客户端系统服务（Service Mode）或以管理员权限运行；macOS 需授权系统网络扩展权限。',
      '检查是否与其他 VPN、公司内网客户端或安全软件虚拟网卡冲突。',
      '确认网卡名称与路由表未残留旧规则，关闭 TUN 后重启客户端重新初始化。',
    ],
    nextAction: '日常仅浏览网页优先使用系统代理，避免不必要的虚拟网卡冲突。',
    relatedLink: { label: '查看 macOS 客户端配置要点', href: '/clients/macos/' },
  },
  {
    id: 'device-limit',
    title: '设备并发限制：多台设备同时用频繁掉线',
    category: '套餐权益',
    symptom: '手机和电脑同时在线时频繁断流、节点强制踢出或订阅拉取受限。',
    checks: [
      '核对套餐具体条款：部分品牌“不限设备”不等于允许账号共享，而部分套餐明确限制 2–5 台在线 IP。',
      '检查路由器与手机/电脑是否同时加载同一订阅导致额外并发计数。',
      '在机场面板重置订阅或清理闲置旧设备连接（注意勿泄露订阅地址）。',
    ],
    nextAction: '多设备家庭或办公场景应在购买前先核查并发与设备数条款。',
    relatedLink: { label: '使用流量计算器核算多设备用量', href: '/plans/usage/' },
  },
  {
    id: 'plan-expired',
    title: '套餐到期或周期误解导致中断',
    category: '账单与周期',
    symptom: '以为买了“不限时”或“年付”，但到了某天突然失效。',
    checks: [
      '核对购买记录：确认是按月重置、年度总流量还是一次性总量包，以及账单日而非自然月 1 号重置。',
      '注意“折合月价”并非按月自动续费，实际到期时间以所购周期为准。',
    ],
    nextAction: '对比各付款周期规则后再续费，避免一次性长期重仓。',
    relatedLink: { label: '阅读付款周期与重置规则研究', href: '/plans/cycles/' },
  },
  {
    id: 'quota-empty',
    title: '流量提前耗尽（倍率或后台同步导致）',
    category: '账单与周期',
    symptom: '实际感觉没看多少视频，但面板流量在半个月内迅速归零。',
    checks: [
      '检查是否误选了 2× / 3× / 5× 高倍率专线节点（同样下载 10GB 会扣 20–50GB）。',
      '检查云盘同步（iCloud/OneDrive/Google Drive）、系统更新或 4K 视频自动最高画质是否走代理。',
      '核对最忙单月峰值是否超过了套餐月度重置上限。',
    ],
    nextAction: '调整分流规则与倍率选择，或重新测算适合峰值的套餐。',
    relatedLink: { label: '按峰值流量重新匹配套餐', href: '/plans/match/' },
  },
]

const selectedId = ref(faultCases[0].id)
const activeCase = computed(() => faultCases.find((f) => f.id === selectedId.value) ?? faultCases[0])
</script>

<template>
  <div class="ctz-tool-box">
    <div class="ctz-notice" style="margin-top: 0">
      <strong>隐私安全声明：</strong>本排查助手全程在本地浏览器运行，<strong>绝不会</strong>要求你输入或上传真实订阅链接、账号密码、访问令牌、二维码或私人配置文件。
    </div>

    <div class="ctz-diag-layout">
      <div class="ctz-diag-list" role="listbox" aria-label="选择故障症状">
        <button
          v-for="(item, idx) in faultCases"
          :key="item.id"
          type="button"
          class="ctz-diag-btn"
          :class="{ active: item.id === selectedId }"
          @click="selectedId = item.id"
        >
          <span class="ctz-diag-idx">{{ String(idx + 1).padStart(2, '0') }}</span>
          <div>
            <strong>{{ item.title }}</strong>
            <small>{{ item.category }}</small>
          </div>
        </button>
      </div>

      <div class="ctz-diag-detail">
        <span class="ctz-badge ctz-badge--blue">{{ activeCase.category }}</span>
        <h3>{{ activeCase.title }}</h3>
        <p class="ctz-diag-symptom"><strong>典型表现：</strong>{{ activeCase.symptom }}</p>

        <h4>建议按顺序核查：</h4>
        <ol class="ctz-diag-steps">
          <li v-for="step in activeCase.checks" :key="step">{{ step }}</li>
        </ol>

        <div class="ctz-panel" style="margin-top: 16px">
          <strong>下一步建议：</strong>{{ activeCase.nextAction }}
          <div style="margin-top: 12px">
            <a :href="activeCase.relatedLink.href" class="ctz-btn ctz-btn--primary ctz-btn--sm">
              {{ activeCase.relatedLink.label }} →
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ctz-diag-layout {
  display: grid;
  grid-template-columns: 310px 1fr;
  gap: 20px;
  margin-top: 16px;
}

.ctz-diag-list {
  display: grid;
  gap: 6px;
  align-content: start;
}

.ctz-diag-btn {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  text-align: left;
  padding: 10px 12px;
  border: 1px solid var(--ctz-border);
  border-radius: 10px;
  background: #ffffff;
  cursor: pointer;
  transition: border-color 0.15s, background-color 0.15s;
}

.ctz-diag-btn:hover {
  background: var(--ctz-surface);
}

.ctz-diag-btn.active {
  border-color: var(--ctz-blue);
  background: var(--ctz-sky-soft);
}

.ctz-diag-idx {
  font-family: var(--ctz-font-mono);
  font-size: 11.5px;
  color: var(--ctz-blue);
  font-weight: 700;
  padding-top: 2px;
}

.ctz-diag-btn strong {
  display: block;
  font-size: 13.5px;
  color: var(--ctz-navy);
}

.ctz-diag-btn small {
  font-size: 11.5px;
  color: var(--ctz-muted);
}

.ctz-diag-detail {
  padding: 20px 22px;
  border: 1px solid var(--ctz-border);
  border-radius: 14px;
  background: #ffffff;
}

.ctz-diag-detail h3 {
  margin: 10px 0 8px;
  font-size: 20px;
  color: var(--ctz-navy);
}

.ctz-diag-symptom {
  margin: 0 0 16px;
  font-size: 14.5px;
  color: var(--ctz-body);
}

.ctz-diag-detail h4 {
  margin: 0 0 10px;
  font-size: 15px;
  color: var(--ctz-navy);
}

.ctz-diag-steps {
  margin: 0;
  padding-left: 20px;
  display: grid;
  gap: 8px;
  font-size: 14.5px;
}

@media (max-width: 820px) {
  .ctz-diag-layout {
    grid-template-columns: 1fr;
  }
}
</style>
