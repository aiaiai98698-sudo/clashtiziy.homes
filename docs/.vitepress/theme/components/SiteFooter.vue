<script setup lang="ts">
import { SITE_CONFIG } from '../../../../data/site-config'
</script>

<template>
  <footer class="ctz-footer" data-pagefind-ignore>
    <div class="ctz-container">
      <div class="ctz-footer-grid">
        <div class="ctz-footer-brand">
          <a href="/" class="ctz-footer-logo">
            <img src="/brand/logo.svg" alt="clash梯子云 标志" width="34" height="34" />
            <div>
              <strong>clash梯子云</strong>
              <small>CLASH TIZIY · clashtiziy.homes</small>
            </div>
          </a>
          <p class="ctz-footer-desc">
            独立中文 Clash 订阅选购、机场套餐数据库、客户端兼容性与消费决策研究平台。先算清真实流量与付款周期，再决定如何选择。
          </p>
          <p class="ctz-footer-disambig">{{ SITE_CONFIG.brandDisambiguationNote }}</p>
        </div>

        <div>
          <h3>消费工具与数据库</h3>
          <ul>
            <li><a href="/plans/match/">智能套餐匹配器</a></li>
            <li><a href="/plans/usage/">流量计算器</a></li>
            <li><a href="/plans/compare/">品牌横向比较</a></li>
            <li><a href="/plans/">套餐价格数据库（231条）</a></li>
            <li><a href="/brands/">机场品牌数据库（34家）</a></li>
            <li><a href="/brands/guangsuyun/">光速云旗舰评测</a></li>
          </ul>
        </div>

        <div>
          <h3>客户端与知识研究</h3>
          <ul>
            <li><a href="/clients/">28 款客户端知识库</a></li>
            <li><a href="/clients/platform/">客户端兼容性查询</a></li>
            <li><a href="/guide/start/">新手订阅入门</a></li>
            <li><a href="/guide/diagnose/">故障诊断助手</a></li>
            <li><a href="/lab/annual/">百元年付分水岭报告</a></li>
            <li><a href="/lab/evidence/">实测证据库（24张）</a></li>
            <li><a href="/ai/">AI 工具与短剧制作</a></li>
            <li><a href="/resources/">免费资源与开源工具</a></li>
          </ul>
        </div>

        <div>
          <h3>透明度与站务</h3>
          <ul>
            <li><a href="/about/">关于 clash梯子云</a></li>
            <li><a href="/lab/method/">研究与核验方法</a></li>
            <li><a href="/disclosure/">推广关系披露</a></li>
            <li><a href="/editorial-policy/">编辑与纠错规范</a></li>
            <li><a href="/privacy/">隐私与免责声明</a></li>
            <li><a href="/contact/">联系站长</a></li>
            <li><a href="/map/">HTML 网站地图</a></li>
            <li>
              <a :href="SITE_CONFIG.telegramUrl" target="_blank" rel="noopener noreferrer">
                Telegram：{{ SITE_CONFIG.telegramHandle }}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div class="ctz-footer-bottom">
        <div>© 2026 clash梯子云（CLASH TIZIY）· 独立研究平台 · 非任何机场或软件官方机构</div>
        <div>数据版本 {{ SITE_CONFIG.dataVersion }} · 推广链接均含商业披露</div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.ctz-footer {
  margin-top: 72px;
  background: var(--ctz-surface);
  border-top: 1px solid var(--ctz-border);
  padding: 52px 0 32px;
  font-size: 14px;
  color: var(--ctz-muted);
}

.ctz-footer-grid {
  display: grid;
  grid-template-columns: 1.7fr 1fr 1fr 1fr;
  gap: 32px;
}

.ctz-footer-logo {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: var(--ctz-navy);
  margin-bottom: 14px;
}

.ctz-footer-logo strong {
  display: block;
  font-size: 16px;
  font-weight: 800;
}

.ctz-footer-logo small {
  display: block;
  font-size: 11px;
  color: var(--ctz-blue);
  font-weight: 600;
}

.ctz-footer-desc {
  margin: 0 0 12px;
  line-height: 1.7;
  color: var(--ctz-body);
}

.ctz-footer-disambig {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.6;
  padding: 10px 12px;
  background: #ffffff;
  border: 1px solid var(--ctz-border);
  border-radius: 10px;
}

.ctz-footer h3 {
  margin: 0 0 12px;
  font-size: 14px;
  font-weight: 750;
  color: var(--ctz-navy);
}

.ctz-footer ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 8px;
}

.ctz-footer li a {
  color: var(--ctz-muted);
  transition: color 0.15s;
}

.ctz-footer li a:hover {
  color: var(--ctz-blue);
}

.ctz-footer-bottom {
  margin-top: 36px;
  padding-top: 20px;
  border-top: 1px solid var(--ctz-border);
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 10px;
  font-size: 12.5px;
}

@media (max-width: 900px) {
  .ctz-footer-grid {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 560px) {
  .ctz-footer-grid {
    grid-template-columns: 1fr;
  }
}
</style>
