<!-- Zujike主题 - 服务购买区域组件 -->
<template>
  <article class="zujike-pricing step-3">
    <h3 class="ui-h ui-h-2">{{ tString('zujike.pricing.title') }}</h3>

    <!-- {{ AURA-X: Modify - 添加滑动指示器效果. Confirmed via zhi___(ID:1737101200). }} -->
    <!-- 套餐类型筛选 -->
    <div v-if="apiPlans.length > 0" class="plan-type-tabs">
      <div ref="tabGroupRef" class="tabs-container">
        <!-- 滑动背景指示器 -->
        <div
          class="tab-indicator"
          :style="indicatorStyle"
        ></div>

        <button
          v-for="(tab, index) in planTypeTabs"
          :key="tab.value"
          :ref="el => { if (el) tabRefs[index] = el as HTMLElement }"
          :class="[
            'tab-button',
            { 'tab-active': planType === tab.value }
          ]"
          @click="handleSetPlanType(tab.value)"
        >
          {{ tab.label }}
          <span v-if="tab.count > 0" class="tab-count">
            {{ tab.count }}
          </span>
        </button>
      </div>
    </div>

    <!-- 加载状态 -->
    <div v-if="isLoadingPlans" class="loading-state">
      <p>{{ tString('zujike.pricing.loading') }}</p>
    </div>

    <!-- 错误状态 -->
    <div v-else-if="plansError" class="error-state">
      <p>{{ plansError }}</p>
      <p>{{ tString('zujike.pricing.fallback') }}</p>
    </div>

    <!-- {{ AURA-X: Add - 添加空状态提示. Confirmed via zhi___(ID:1737101300). }} -->
    <!-- 空状态 - 当选择的套餐类型没有数据时 -->
    <div v-else-if="apiPlans.length > 0 && displayPlans.length === 0" class="empty-state">
      <div class="empty-icon">
        <svg width="64" height="64" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10"></path>
        </svg>
      </div>
      <h3 class="empty-title">{{ tString('zujike.pricing.noPlansAvailable') }}</h3>
      <p class="empty-description">{{ tString('zujike.pricing.switchPlanType') }}</p>
    </div>

    <!-- 套餐列表 -->
    <ul v-else-if="displayPlans.length > 0">
      <li v-for="(plan, index) in displayPlans" :key="plan.id || index">
        <div class="head">
          <h4>
            <small>{{ plan.name }}</small>
            <big>{{ plan.mainPrice }}/{{ plan.mainPeriod }}</big>
          </h4>
        </div>

        <!-- 基础信息显示 -->
        <div class="plan-description">
          <p>{{ getPlanDescription(plan) }}</p>
        </div>

        <!-- 套餐特性 - Shadow DOM渲染 -->
        <div v-if="hasApiPlanContent(plan)" class="plan-content">
          <!-- {{ AURA-X: Refactor - 使用Shadow DOM支持完整HTML+CSS. Confirmed via zhi___(ID:1737029000). }} -->
          <div
            :data-plan-id="plan.id"
            class="shadow-html-container"
          ></div>
        </div>

        <div v-else-if="plan.features && plan.features.length > 0" class="features-list">
          <div v-for="feature in plan.features" :key="feature.name" class="feature-item">
            <i>{{ feature.support ? '√' : '×' }}</i>
            <b v-html="formatFeatureText(feature.name)"></b>
          </div>
        </div>

        <a class="button" href="/plans">{{ tString('zujike.pricing.buy') }}</a>
      </li>
    </ul>

    <div class="note layout">
      <p>{{ tString('zujike.pricing.note') }}</p>
    </div>
  </article>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick, watch } from 'vue'
// {{ AURA-X: Add - Zujike主题多语言支持. Confirmed via zhi___(ID:1737033400). }}
import { useGlobalI18n } from '@/i18n'
import { getAllPlansTabLabel, sortPlansRegularFirst } from '@/utils/planFilterLabel'
// {{ AURA-X: Add - 导入marked库用于Markdown转HTML. Confirmed via zhi___(ID:1737101500). }}
import { marked } from '@/utils/markdown'

// 定义套餐数据结构
interface PricingFeature {
  name: string
  support: boolean
}

interface PricingPlan {
  id?: number
  name: string
  price?: string
  currency?: string
  billing?: string
  mainPrice: string
  mainPeriod: string
  features: PricingFeature[]
  // 添加原始数据字段用于描述显示
  transfer_enable?: number
  device_limit?: number
  speed_limit?: number
}

// {{ AURA-X: Fix - 添加缺失的show属性. Confirmed via zhi___(). }}
// API套餐数据结构
interface ApiPlan {
  id: number
  name: string
  content?: string
  month_price?: number
  quarter_price?: number
  half_year_price?: number
  year_price?: number
  two_year_price?: number
  three_year_price?: number
  onetime_price?: number
  transfer_enable: number
  device_limit?: number
  speed_limit?: number
  sort?: number
  show: number
}

// {{ AURA-X: Add - Zujike主题多语言支持. Confirmed via zhi___(ID:1737033400). }}
// 多语言支持
const { tString, currentLocale } = useGlobalI18n()

// 响应式状态
const isLoadingPlans = ref(false)
const plansError = ref<string | null>(null)
const apiPlans = ref<ApiPlan[]>([])

// {{ AURA-X: Add - 套餐分类状态管理，参考Cool和Global-Proxy主题. Confirmed via zhi___(ID:1737033600). }}
// 套餐分类状态
type PlanFilterType = 'all' | 'regular' | 'onetime'
const planType = ref<PlanFilterType>('all')

// {{ AURA-X: Add - 标签引用和滑动指示器. Confirmed via zhi___(ID:1737101200). }}
const tabGroupRef = ref<HTMLElement>()
const tabRefs = ref<HTMLElement[]>([])

// 滑动指示器样式
const indicatorStyle = computed(() => {
  const activeIndex = planTypeTabs.value.findIndex(tab => tab.value === planType.value)
  const activeTab = tabRefs.value[activeIndex]

  if (!activeTab) {
    return { width: '0px', transform: 'translateX(0px)' }
  }

  return {
    width: `${activeTab.offsetWidth}px`,
    transform: `translateX(${activeTab.offsetLeft}px)`
  }
})

// 默认套餐数据（作为后备）
const defaultPlans: PricingPlan[] = [
  {
    name: '基础版',
    price: '49',
    currency: '¥',
    billing: '月',
    mainPrice: '¥49.00',
    mainPeriod: '月',
    transfer_enable: 50,
    device_limit: 5,
    speed_limit: 100,
    features: [
      { name: '基础节点', support: true },
      { name: '技术支持', support: true },
      { name: '高级功能', support: false }
    ]
  },
  {
    name: '专业版',
    price: '99',
    currency: '¥',
    billing: '月',
    mainPrice: '¥99.00',
    mainPeriod: '月',
    transfer_enable: 200,
    device_limit: 10,
    speed_limit: 200,
    features: [
      { name: '全部节点', support: true },
      { name: '技术支持', support: true },
      { name: '高级功能', support: true }
    ]
  },
  {
    name: '企业版',
    price: '199',
    currency: '¥',
    billing: '月',
    mainPrice: '¥199.00',
    mainPeriod: '月',
    transfer_enable: 1024,
    device_limit: 0,
    speed_limit: 0,
    features: [
      { name: '全部节点', support: true },
      { name: '技术支持', support: true },
      { name: '高级功能', support: true }
    ]
  }
]

// API调用函数
const fetchGuestPlans = async () => {
  isLoadingPlans.value = true
  plansError.value = null

  try {
    // console.log('[ZujikePricing] 开始获取游客套餐信息...')

    const response = await fetch('/api/guest/plans')
    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.message || `HTTP ${response.status}`)
    }

    if (result.success && Array.isArray(result.data)) {
      apiPlans.value = result.data
    } else {
      apiPlans.value = []
    }
  } catch (_error: any) {
    // 静默降级为默认套餐展示，不向访客暴露后台内部错误提示
    apiPlans.value = []
    plansError.value = null
  } finally {
    isLoadingPlans.value = false
  }
}

// 格式化价格（API返回的是分为单位）
const formatPrice = (price: number) => {
  if (price === null || price === undefined) return '0.00'
  return (price / 100).toFixed(2)
}

// 格式化流量
const formatTraffic = (transferEnable: number) => {
  if (!transferEnable) return '0GB'

  if (transferEnable > 1000000000) {
    const gb = transferEnable / (1024 * 1024 * 1024)
    if (gb >= 1024) {
      return `${(gb / 1024).toFixed(1)}TB`
    }
    return `${gb.toFixed(0)}GB`
  } else {
    if (transferEnable >= 1024) {
      return `${(transferEnable / 1024).toFixed(1)}TB`
    }
    return `${transferEnable}GB`
  }
}

// 获取主要价格值
const getMainPriceValue = (plan: ApiPlan) => {
  if (plan.month_price !== null && plan.month_price !== undefined) {
    return '¥' + formatPrice(plan.month_price)
  }
  if (plan.quarter_price !== null && plan.quarter_price !== undefined) {
    return '¥' + formatPrice(plan.quarter_price)
  }
  if (plan.half_year_price !== null && plan.half_year_price !== undefined) {
    return '¥' + formatPrice(plan.half_year_price)
  }
  if (plan.year_price !== null && plan.year_price !== undefined) {
    return '¥' + formatPrice(plan.year_price)
  }
  if (plan.onetime_price !== null && plan.onetime_price !== undefined) {
    return '¥' + formatPrice(plan.onetime_price)
  }
  return tString('zujike.pricing.contactService')
}

// 获取主要价格标签
const getMainPriceLabel = (plan: ApiPlan) => {
  if (plan.month_price !== null && plan.month_price !== undefined) return tString('zujike.pricing.monthly')
  if (plan.quarter_price !== null && plan.quarter_price !== undefined) return tString('zujike.pricing.quarterly')
  if (plan.half_year_price !== null && plan.half_year_price !== undefined) return tString('zujike.pricing.halfYearly')
  if (plan.year_price !== null && plan.year_price !== undefined) return tString('zujike.pricing.yearly')
  if (plan.onetime_price !== null && plan.onetime_price !== undefined) return tString('zujike.pricing.onetime')
  return tString('zujike.pricing.monthly')
}

// 解析V2Board套餐内容为特性列表（暂时保留，可能后续需要）
// const parseV2BoardPlanContent = (content: string): PricingFeature[] => {
//   if (!content) {
//     return [] // 没有内容就返回空数组
//   }

//   // 如果内容包含HTML标签，直接返回原始HTML内容
//   if (content.includes('<') && content.includes('>')) {
//     return [{
//       support: true,
//       name: content // 保持原始HTML内容，在模板中使用v-html渲染
//     }]
//   }

//   // 尝试解析多行内容，每行作为一个特性
//   const lines = content.split('\n').filter(line => line.trim())

//   if (lines.length > 1) {
//     // 多行内容，每行作为一个特性
//     return lines.map(line => ({
//       support: true,
//       name: line.trim()
//     }))
//   } else {
//     // 单行内容，直接返回
//     return [{
//       support: true,
//       name: content.trim()
//     }]
//   }
// }

// 格式化特性文本显示
const formatFeatureText = (text: string): string => {
  if (!text) return ''

  // 处理常见的特性格式
  return text
    .replace(/(\d+)(GB|MB|TB)/gi, '<strong>$1$2</strong>') // 突出显示流量数字
    .replace(/(\d+)个/g, '<strong>$1</strong>个') // 突出显示设备数量
    .replace(/(24\/7|7x24)/gi, '<strong>$1</strong>') // 突出显示24/7支持
    .replace(/(IPLC|专线|中转|国际|标准|高级|基础|全部)/gi, '<strong>$1</strong>') // 突出显示关键词
    .replace(/(无限|不限)/gi, '<strong>$1</strong>') // 突出显示无限制
    .replace(/(\d+)Mbps/gi, '<strong>$1Mbps</strong>') // 突出显示速度
}

// 获取套餐描述（流量 • 设备 • 速度）- 与Cool主题一致
const getPlanDescription = (plan: any) => {
  const traffic = formatTraffic(plan.transfer_enable || 0)
  const devices = plan.device_limit || tString('plans.planInfo.unlimited')
  const speedText = plan.speed_limit && plan.speed_limit > 0
    ? `${plan.speed_limit}Mbps`
    : tString('plans.planInfo.unlimitedSpeed')

  return `${traffic} ${tString('plans.planInfo.traffic')} • ${devices} ${tString('plans.planInfo.devices')} • ${speedText}`
}

// 检查是否有API套餐内容
const hasApiPlanContent = (plan: any) => {
  const apiPlan = apiPlans.value.find(p => p.id === plan.id)
  return apiPlan && apiPlan.content && apiPlan.content.trim()
}

// {{ AURA-X: Modify - 添加Markdown转HTML支持. Confirmed via zhi___(ID:1737101500). }}
// 获取API套餐原始内容并转换Markdown为HTML
const getApiPlanContent = (plan: any) => {
  const apiPlan = apiPlans.value.find(p => p.id === plan.id)
  let content = apiPlan?.content || ''

  if (!content) return ''

  // 标准化常见的emoji图标，确保显示正确
  content = content.replace(/🖥/g, '💻')
  content = content.replace(/📱/g, '📱')
  content = content.replace(/🌐/g, '🌐')
  content = content.replace(/⚡/g, '⚡')
  content = content.replace(/🔒/g, '🔒')
  content = content.replace(/🚀/g, '🚀')

  // 检测是否包含Markdown语法标记
  const hasMarkdown = content.includes('##') ||
                      content.includes('- ') ||
                      content.includes('**') ||
                      content.includes('* ')

  if (hasMarkdown) {
    // 转换Markdown为HTML
    const htmlContent = marked.parse(content, {
      breaks: true,  // 支持换行
      gfm: true      // 支持GitHub风格Markdown
    }) as string

    // console.log(`[Zujike] 套餐 ${plan.name} Markdown已转换为HTML`)
    return htmlContent
  }

  return content
}

// {{ AURA-X: Modify - 添加基础样式到Shadow DOM. Confirmed via zhi___(ID:1737101600). }}
// 初始化Shadow DOM
const initShadowDOM = (plan: any) => {
  nextTick(() => {
    const container = document.querySelector(`[data-plan-id="${plan.id}"]`)
    if (!container) return

    // 检查是否已经创建了Shadow DOM
    if (container.shadowRoot) {
      container.shadowRoot.innerHTML = ''
    } else {
      // 创建Shadow DOM
      container.attachShadow({ mode: 'open' })
    }

    const content = getApiPlanContent(plan)
    if (content && container.shadowRoot) {
      // {{ AURA-X: Fix - 优化列表样式. Confirmed via zhi___(ID:1737103300). }}
      // 添加基础样式
      const baseStyles = `
        <style>
          :host {
            display: block;
            font-size: 14px;
            line-height: 1.6;
            color: #222;
            text-align: left;
          }
          ul, ol {
            margin: 0.5em 0;
            padding-left: 1.2em;
            list-style-position: outside;
          }
          li {
            margin: 0.3em 0;
            padding-left: 0.3em;
          }
          p {
            margin: 0.5em 0;
          }
          h1, h2, h3, h4, h5, h6 {
            margin: 0.8em 0 0.4em 0;
            font-weight: 600;
          }
          strong {
            font-weight: 600;
            color: #8d7355;
          }
        </style>
      `

      // 设置HTML内容，包括基础样式和原始内容
      container.shadowRoot.innerHTML = baseStyles + content

      // console.log(`[Zujike Shadow DOM] 套餐 ${plan.name} HTML+CSS已完整渲染`)
    }
  })
}

// 监听数据变化，重新渲染Shadow DOM（与 global-proxy 主题一致，确保切换/排序后正常渲染）
watch(apiPlans, () => {
  nextTick(() => {
    displayPlans.value.forEach(plan => {
      if (hasApiPlanContent(plan)) {
        initShadowDOM(plan)
      }
    })
  })
}, { deep: true })





// 转换API数据为显示格式
const convertApiPlanToDisplay = (apiPlan: ApiPlan): PricingPlan => {
  const mainPrice = getMainPriceValue(apiPlan)
  const mainPeriod = getMainPriceLabel(apiPlan)

  // 不再将内容解析为特性，而是单独处理
  const features: PricingFeature[] = []

  return {
    id: apiPlan.id,
    name: apiPlan.name,
    mainPrice,
    mainPeriod,
    features,
    // 添加原始数据用于描述显示
    transfer_enable: apiPlan.transfer_enable,
    device_limit: apiPlan.device_limit,
    speed_limit: apiPlan.speed_limit
  }
}

// {{ AURA-X: Fix - 修复show字段类型检查,show是number类型. Confirmed via zhi___(). }}
// {{ AURA-X: Add - 套餐分类计算逻辑，参考Cool和Global-Proxy主题. Confirmed via zhi___(ID:1737033700). }}
// 常规套餐：有任何周期性价格字段不为null的套餐
const regularPlans = computed(() => {
  return apiPlans.value.filter(plan => {
    // 检查套餐是否显示（show为number类型,1表示显示）
    if (plan.show !== undefined && plan.show !== 1) {
      return false
    }

    // 常规套餐：有任何周期性价格字段不为null的套餐
    return plan.month_price !== null || plan.quarter_price !== null ||
           plan.half_year_price !== null || plan.year_price !== null ||
           plan.two_year_price !== null || plan.three_year_price !== null
  })
})

// 一次性套餐：有一次性价格字段不为null的套餐
const onetimePlans = computed(() => {
  return apiPlans.value.filter(plan => {
    // {{ AURA-X: Fix - 修复show字段类型检查,show是number类型. Confirmed via zhi___(). }}
    // 检查套餐是否显示（show为number类型,1表示显示）
    if (plan.show !== undefined && plan.show !== 1) {
      return false
    }

    // 一次性套餐：有一次性价格字段不为null的套餐
    return plan.onetime_price !== null
  })
})

// 全部可见套餐
const allPlans = computed(() => {
  return apiPlans.value.filter(plan => {
    if (plan.show !== undefined && plan.show !== 1) {
      return false
    }
    return true
  })
})

// 当前显示的套餐
const currentPlans = computed(() => {
  if (planType.value === 'all') return allPlans.value
  return planType.value === 'regular' ? regularPlans.value : onetimePlans.value
})

// 套餐类型标签配置
const planTypeTabs = computed((): Array<{ value: PlanFilterType; label: string; count: number }> => [
  {
    value: 'all',
    label: getAllPlansTabLabel(currentLocale.value),
    count: allPlans.value.length
  },
  {
    value: 'regular',
    label: tString('zujike.pricing.planTypes.regular'),
    count: regularPlans.value.length
  },
  {
    value: 'onetime',
    label: tString('zujike.pricing.planTypes.onetime'),
    count: onetimePlans.value.length
  }
])

// {{ AURA-X: Modify - 添加handleSetPlanType包装函数. Confirmed via zhi___(ID:1737101200). }}
// 切换套餐类型（包装函数，用于模板调用）
const handleSetPlanType = (type: PlanFilterType) => {
  planType.value = type
  // 强制触发Shadow DOM重新渲染
  nextTick(() => {
    displayPlans.value.forEach(plan => {
      if (hasApiPlanContent(plan)) {
        initShadowDOM(plan)
      }
    })
  })
}

// 原始setPlanType函数（保留用于其他地方调用）
// {{ AURA-X: Fix - 删除未使用的函数. Confirmed via zhi___(). }}
// 计算显示的套餐列表
const displayPlans = computed(() => {
  if (apiPlans.value.length > 0) {
    // 使用API数据，根据当前选择的套餐类型过滤；全部视图下常规套餐优先排在左侧，同类内按 sort 排序
    const orderedRawPlans = planType.value === 'all'
      ? sortPlansRegularFirst(currentPlans.value, { sortBySortField: true })
      : currentPlans.value.slice().sort((a, b) => (a.sort || 0) - (b.sort || 0))
    return orderedRawPlans.map(convertApiPlanToDisplay)
  } else {
    // 使用默认数据
    return defaultPlans
  }
})

// {{ AURA-X: Fix - 监听displayPlans变化，确保套餐类型切换时Shadow DOM正确渲染. Confirmed via zhi___(ID:1737034000). }}
// 监听displayPlans变化，重新渲染Shadow DOM
watch(displayPlans, () => {
  nextTick(() => {
    displayPlans.value.forEach(plan => {
      if (hasApiPlanContent(plan)) {
        initShadowDOM(plan)
      }
    })
  })
}, { deep: true })

// 组件挂载时获取数据
onMounted(() => {
  fetchGuestPlans()
})
</script>

<style scoped>
.zujike-pricing {
  position: relative;
  z-index: 2;
  perspective: 1000px;
  transform-style: preserve-3d;
  padding: 240px 50px 80px;
  transition: transform 0.3s ease, opacity 0.3s ease;
  transform: none;
  opacity: 1;
  background: linear-gradient(180deg, #efe8de 0%, #e6dfd4 100%);
  color: #1c1b19;
}

.zujike-pricing * {
  transform-style: preserve-3d;
}

/* {{ AURA-X: Add - 套餐类型切换标签样式，参考Cool主题. Confirmed via zhi___(ID:1737033900). }} */
/* 套餐类型切换标签样式 */
.plan-type-tabs {
  text-align: center;
  margin: 40px 0 60px 0;
}

/* {{ AURA-X: Modify - 添加relative定位以支持滑动指示器. Confirmed via zhi___(ID:1737101200). }} */
.tabs-container {
  position: relative;
  display: inline-flex;
  background: rgba(0, 0, 0, 0.05);
  border-radius: 50px;
  padding: 4px;
  border: 1px solid transparent;
}

/* {{ AURA-X: Add - 滑动指示器样式. Confirmed via zhi___(ID:1737101200). }} */
.tab-indicator {
  position: absolute;
  top: 4px;
  bottom: 4px;
  left: 4px;
  background: #fff;
  border-radius: 46px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

/* {{ AURA-X: Modify - 添加z-index确保按钮在指示器上方. Confirmed via zhi___(ID:1737101200). }} */
.tab-button {
  position: relative;
  padding: 12px 24px;
  border: none;
  background: transparent;
  color: #6f6a63;
  font-size: 14px;
  font-weight: 500;
  border-radius: 46px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 120px;
  justify-content: center;
  z-index: 1;
}

/* {{ AURA-X: Modify - 移除悬停背景，因为有滑动指示器. Confirmed via zhi___(ID:1737101200). }} */
.tab-button:hover {
  color: #1c1b19;
}

/* {{ AURA-X: Modify - 移除激活背景和阴影，使用滑动指示器. Confirmed via zhi___(ID:1737101200). }} */
.tab-button.tab-active {
  color: #1c1b19;
}

.tab-count {
  background: rgba(0, 0, 0, 0.06);
  color: #1c1b19;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  min-width: 20px;
  text-align: center;
}

.tab-active .tab-count {
  background: rgba(141, 115, 85, 0.14);
  color: #8d7355;
}

/* 当步骤3激活时显示内容 */
:global(html[step="3"]) .zujike-pricing {
  opacity: 1;
  transform: scale(1);
}

.ui-h-2 {
  color: #1c1b19;
  font-weight: 600;
  letter-spacing: -0.03em;
}

/* {{ AURA-X: Modify - 扩展状态样式，添加空状态. Confirmed via zhi___(ID:1737101300). }} */
/* 加载、错误和空状态样式 */
.loading-state,
.error-state,
.empty-state {
  text-align: center;
  padding: 3rem 2rem;
  color: #6f6a63;
}

/* {{ AURA-X: Add - 空状态特定样式. Confirmed via zhi___(ID:1737101300). }} */
.empty-state {
  background: rgba(0, 0, 0, 0.03);
  border-radius: 1rem;
  margin: 2rem auto;
  max-width: 500px;
  backdrop-filter: blur(10px);
}

.empty-icon {
  margin-bottom: 1.5rem;
  opacity: 0.6;
}

.empty-icon svg {
  display: inline-block;
}

.empty-title {
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: #1c1b19;
}

.empty-description {
  font-size: 1rem;
  opacity: 0.8;
  margin: 0;
}

.loading-state p {
  font-size: 1.2rem;
  opacity: 0.8;
}

.error-state p {
  font-size: 1rem;
  opacity: 0.7;
  margin-bottom: 0.5rem;
}

.ui-h {
  text-align: center;
  font-size: 60px;
  line-height: 70px;
  font-weight: 600;
  letter-spacing: -0.03em;
  min-width: 500px;
}

.zujike-pricing ul {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: stretch;
  gap: 28px;
  max-width: 1160px;
  padding: 20px 24px 40px !important;
  text-align: center;
  list-style-type: none;
  margin: 0 auto;
  pointer-events: none;
}

.zujike-pricing ul > li {
  display: flex;
  flex-direction: column;
  background: #fff;
  pointer-events: auto;
  width: 340px;
  max-width: 100%;
  box-shadow: 0 18px 40px -24px rgba(0, 0, 0, 0.18);
  border-radius: 18px;
  margin: 0;
  transition: transform 0.25s ease, box-shadow 0.25s ease;
  color: #222;
  /* 放开卡片溢出以确保 Shadow DOM 内原生 HTML 完整显示 */
  overflow: visible;
  position: relative;
}

.zujike-pricing ul > li:hover {
  transform: translateY(-6px);
  box-shadow: 0 24px 44px -20px rgba(0, 0, 0, 0.22);
}

.head {
  padding: 1.2em 2em; /* 增加头部内边距，包括左右间距 */
}

.head h4 {
  margin: 0;
  font-weight: 400;
}

.head h4 small {
  display: block;
  font-size: 18px; /* 套餐名字体大小 */
  font-weight: 600; /* 套餐名加粗 */
  color: #222; /* 套餐名使用深色 */
  margin-bottom: 0.5em; /* 与价格的间距 */
}

.head h4 big {
  display: block;
  line-height: 1.6; /* 价格行高 */
  font-size: 1.3em; /* 价格字体 */
  font-weight: 600;
  color: #8d7355;
}

/* 特性列表样式 */
.features-list {
  flex: 1;
  display: block;
  padding: 1.5em 2em; /* 进一步增加内边距，特别是左右间距 */
  text-align: left;
  font-size: 14px; /* 减小字体大小 */
}

.feature-item {
  display: block;
  padding: 0;
  line-height: 32px; /* 减小行高 */
  margin-bottom: 0.3em; /* 增加项目间距 */
}

.feature-item i {
  display: inline-block;
  vertical-align: top;
  width: 50px; /* 减小图标宽度 */
  margin-right: 0.5em; /* 增加图标与文字间距 */
  text-align: right;
  font-weight: 200;
  font-style: normal;
  font-size: 12px; /* 减小图标字体 */
  opacity: 0.5;
}

.feature-item b {
  font-size: 14px; /* 减小字体大小 */
  font-weight: 400;
  word-wrap: break-word;
  overflow-wrap: break-word;
  width: calc(100% - 60px); /* 调整宽度计算 */
  display: inline-block;
  vertical-align: top;
}

/* 特性文本中的强调样式 */
.feature-item b :deep(strong) {
  font-weight: 600;
  color: #8d7355;
}

/* 确保HTML内容不会溢出 */
.feature-item b :deep(*) {
  max-width: 100%;
  word-wrap: break-word;
  overflow-wrap: break-word;
}

/* HTML内容样式 */
.feature-item b :deep(p) {
  margin: 0;
  line-height: inherit;
}

.feature-item b :deep(ul) {
  margin: 0;
  padding-left: 1em;
}

.feature-item b :deep(li) {
  margin: 0.2em 0;
}

/* 套餐内容样式 */
.plan-content {
  flex: 1;
  padding: 1.5em 2em;
  text-align: left;
  font-size: 14px;
}

.plan-content .html-content {
  line-height: 1.6;
}

.plan-content .text-content {
  margin: 0;
  line-height: 1.6;
}

/* 确保HTML内容样式正常 */
.plan-content :deep(p) {
  margin: 0.5em 0;
  line-height: 1.6;
}

.plan-content :deep(ul) {
  margin: 0.5em 0;
  padding-left: 1.5em;
}

.plan-content :deep(li) {
  margin: 0.3em 0;
  line-height: 1.5;
}

.plan-content :deep(strong) {
  font-weight: 600;
  color: #8d7355;
}

/* {{ AURA-X: Add - Shadow DOM容器样式，支持完整HTML+CSS渲染. Confirmed via zhi___(ID:1737029200). }} */
.shadow-html-container {
  /* Shadow DOM容器基础样式 */
  display: block;
  width: 100%;
  min-height: 50px; /* 确保容器有最小高度 */

  /* 确保Shadow DOM内容可见 */
  overflow: visible;
}

/* 套餐描述样式 */
.plan-description {
  padding: 1em 2em; /* 进一步增加内边距 */
  text-align: center;
  background: rgba(141, 115, 85, 0.1);
  margin: 0 2em; /* 进一步增加左右间距 */
  border-radius: 0.3em; /* 增加圆角 */
  font-size: 13px; /* 稍微减小字体 */
  color: #666;
}

.plan-description p {
  margin: 0;
  font-weight: 500;
  line-height: 1.4; /* 优化行高 */
  /* {{ AURA-X: Modify - 移除不换行限制，利用扩展的卡片宽度. Confirmed via zhi___(ID:1737025600). }} */
  text-align: center;
}

.button {
  display: block;
  background: #1c1b19;
  color: #fff;
  margin: auto 2em 1.5em; /* 固定在等高卡片底部对齐 */
  border: 0;
  line-height: 48px;
  border-radius: 980px;
  cursor: pointer;
  text-decoration: none;
  transition: background 0.3s ease;
  font-size: 14px;
  font-weight: 500;
}

.button:hover {
  background: #3a342c;
}

.note {
  color: #6f6a63;
  margin-bottom: 0;
  box-sizing: border-box;
  padding: 0 2em;
  font-size: 16px;
  line-height: 28px;
  text-align: center;
}

.layout {
  width: 1120px;
  margin: auto;
}

.note p {
  margin: 0;
  padding: 1em 0;
}
</style>
