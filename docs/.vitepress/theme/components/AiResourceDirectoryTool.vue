<script setup lang="ts">
import { ref, computed } from 'vue'
import { AI_TOOLS, FREE_RESOURCES, SHORT_DRAMA } from '../data-ai'

const props = defineProps<{
  kind: 'ai-tools' | 'free-resources' | 'short-drama'
}>()

const kw = ref('')
const activeCat = ref('全部')

const categories = computed(() => {
  if (props.kind === 'ai-tools') {
    return ['全部', ...Array.from(new Set(AI_TOOLS.map((t) => t.category)))]
  }
  if (props.kind === 'free-resources') {
    return ['全部', ...Array.from(new Set(FREE_RESOURCES.map((r) => r.category)))]
  }
  return ['全部', ...SHORT_DRAMA.categories]
})

const filteredAi = computed(() =>
  AI_TOOLS.filter((t) => {
    if (activeCat.value !== '全部' && t.category !== activeCat.value) return false
    if (kw.value.trim()) {
      const q = kw.value.trim().toLowerCase()
      return `${t.name} ${t.provider} ${t.category} ${t.summary}`.toLowerCase().includes(q)
    }
    return true
  })
)

const filteredResources = computed(() =>
  FREE_RESOURCES.filter((r) => {
    if (activeCat.value !== '全部' && r.category !== activeCat.value) return false
    if (kw.value.trim()) {
      const q = kw.value.trim().toLowerCase()
      return `${r.name} ${r.category} ${r.freeType} ${r.summary}`.toLowerCase().includes(q)
    }
    return true
  })
)

const filteredSd = computed(() =>
  SHORT_DRAMA.tools.filter((s) => {
    if (activeCat.value !== '全部' && s.category !== activeCat.value) return false
    if (kw.value.trim()) {
      const q = kw.value.trim().toLowerCase()
      return `${s.name} ${s.category} ${s.productType} ${s.positioning}`.toLowerCase().includes(q)
    }
    return true
  })
)
</script>

<template>
  <div class="ctz-tool-box">
    <div class="ctz-dir-top">
      <input v-model="kw" type="search" placeholder="输入名称、分类或用途快速过滤…" class="ctz-dir-input" />
      <div class="ctz-dir-pills">
        <button
          v-for="cat in categories"
          :key="cat"
          type="button"
          class="ctz-pill"
          :class="{ active: activeCat === cat }"
          @click="activeCat = cat"
        >
          {{ cat }}
        </button>
      </div>
    </div>

    <div v-if="kind === 'ai-tools'" class="ctz-data-table-scroll" style="margin-top: 16px">
      <table class="ctz-data-table">
        <thead>
          <tr>
            <th>工具名称</th>
            <th>分类</th>
            <th>提供方</th>
            <th>核心定位与限制</th>
            <th>官方入口</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="t in filteredAi" :key="t.toolId">
            <td><strong>{{ t.name }}</strong><div class="ctz-mini">{{ t.toolId }}</div></td>
            <td><span class="ctz-badge ctz-badge--blue">{{ t.category }}</span></td>
            <td>{{ t.provider }}</td>
            <td class="ctz-mini">{{ t.summary }}</td>
            <td>
              <a v-if="t.officialUrl" :href="t.officialUrl" target="_blank" rel="noopener noreferrer" class="ctz-btn ctz-btn--secondary ctz-btn--sm">官网 ↗</a>
              <span v-else class="ctz-mini">待核实</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-else-if="kind === 'free-resources'" class="ctz-data-table-scroll" style="margin-top: 16px">
      <table class="ctz-data-table">
        <thead>
          <tr>
            <th>资源名称</th>
            <th>分类</th>
            <th>免费属性</th>
            <th>说明与限制</th>
            <th>官方入口</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in filteredResources" :key="r.resourceId">
            <td><strong>{{ r.name }}</strong></td>
            <td><span class="ctz-badge ctz-badge--teal">{{ r.category }}</span></td>
            <td class="ctz-mini">{{ r.freeType }}</td>
            <td class="ctz-mini">{{ r.summary }}</td>
            <td>
              <a v-if="r.officialUrl" :href="r.officialUrl" target="_blank" rel="noopener noreferrer" class="ctz-btn ctz-btn--secondary ctz-btn--sm">访问 ↗</a>
              <span v-else class="ctz-mini">待核实</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-else class="ctz-data-table-scroll" style="margin-top: 16px">
      <table class="ctz-data-table">
        <thead>
          <tr>
            <th>工具（编号）</th>
            <th>制作环节</th>
            <th>产品类型</th>
            <th>短剧研究定位与限制</th>
            <th>跨库映射</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="s in filteredSd" :key="s.sdId">
            <td>
              <strong>{{ s.name }}</strong>
              <div class="ctz-mini">{{ s.sdId }}</div>
            </td>
            <td><span class="ctz-badge ctz-badge--purple">{{ s.category }}</span></td>
            <td class="ctz-mini">{{ s.productType }}</td>
            <td class="ctz-mini">
              {{ s.positioning }}
              <div v-if="s.limitations" style="margin-top: 4px; color: #7c3f08">限制：{{ s.limitations }}</div>
            </td>
            <td>
              <span v-if="s.reusedAiEntityId" class="ctz-badge ctz-badge--blue">复用 {{ s.reusedAiEntityId }}</span>
              <span v-else class="ctz-badge ctz-badge--gray">独立短剧实体</span>
              <div v-if="s.officialUrl" style="margin-top: 6px">
                <a :href="s.officialUrl" target="_blank" rel="noopener noreferrer">官方入口 ↗</a>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.ctz-dir-top {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ctz-dir-input {
  width: 100%;
  max-width: 420px;
  min-height: 42px;
  padding: 8px 14px;
  border: 1px solid var(--ctz-border-strong);
  border-radius: 10px;
  font-size: 14.5px;
}

.ctz-dir-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.ctz-pill {
  border: 1px solid var(--ctz-border);
  background: var(--ctz-surface);
  color: var(--ctz-body);
  border-radius: 999px;
  padding: 6px 12px;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}

.ctz-pill.active {
  background: var(--ctz-blue);
  border-color: var(--ctz-blue);
  color: #ffffff;
}

.ctz-mini {
  font-size: 12.5px;
  color: var(--ctz-muted);
  line-height: 1.55;
}
</style>
