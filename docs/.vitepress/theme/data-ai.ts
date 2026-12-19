import aiToolsData from '../../../data/ui/ui-ai-tools.json'
import freeResourcesData from '../../../data/ui/ui-free-resources.json'
import shortDramaData from '../../../data/ui/ui-short-drama.json'

export interface UiAiTool {
  toolId: string
  name: string
  category: string
  provider: string
  officialUrl: string | null
  summary: string
}

export interface UiFreeResource {
  resourceId: string
  name: string
  category: string
  freeType: string
  officialUrl: string | null
  summary: string
}

export interface UiShortDramaTool {
  sdId: string
  entityId: string
  reusedAiEntityId: string | null
  name: string
  category: string
  productType: string
  officialUrl: string | null
  positioning: string
  limitations: string
}

export const AI_TOOLS = aiToolsData as UiAiTool[]
export const FREE_RESOURCES = freeResourcesData as UiFreeResource[]
export const SHORT_DRAMA = shortDramaData as {
  categories: string[]
  tools: UiShortDramaTool[]
}
