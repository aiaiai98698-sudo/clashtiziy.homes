import { defineAsyncComponent } from 'vue'
import type { Theme } from 'vitepress'
import Layout from './Layout.vue'
import './styles/editorial.css'

export default {
  Layout,
  enhanceApp({ app }) {
    app.component('AffiliateCtaCard', defineAsyncComponent(() => import('./components/AffiliateCtaCard.vue')))
    app.component('AiResourceDirectoryTool', defineAsyncComponent(() => import('./components/AiResourceDirectoryTool.vue')))
    app.component('BrandCharts', defineAsyncComponent(() => import('./components/BrandCharts.vue')))
    app.component('BrandCompareTool', defineAsyncComponent(() => import('./components/BrandCompareTool.vue')))
    app.component('BrandDirectoryTool', defineAsyncComponent(() => import('./components/BrandDirectoryTool.vue')))
    app.component('ClientCompatibilityTool', defineAsyncComponent(() => import('./components/ClientCompatibilityTool.vue')))
    app.component('EvidenceGallery', defineAsyncComponent(() => import('./components/EvidenceGallery.vue')))
    app.component('LifespanBreakevenTool', defineAsyncComponent(() => import('./components/LifespanBreakevenTool.vue')))
    app.component('PlanLeaderboardTool', defineAsyncComponent(() => import('./components/PlanLeaderboardTool.vue')))
    app.component('PlanMatcherTool', defineAsyncComponent(() => import('./components/PlanMatcherTool.vue')))
    app.component('ShortDramaCostTool', defineAsyncComponent(() => import('./components/ShortDramaCostTool.vue')))
    app.component('TrafficCalculatorTool', defineAsyncComponent(() => import('./components/TrafficCalculatorTool.vue')))
    app.component('TroubleshootWizardTool', defineAsyncComponent(() => import('./components/TroubleshootWizardTool.vue')))
  },
} satisfies Theme
