<!-- Malio主题 - 套餐价格组件 -->
<template>
  <section id="pricing" class="pricing-section">
    <div class="pricing-skew">
      <div class="container">
        <!-- 标题区域 -->
        <div class="row">
          <div class="col-12">
            <div class="section-header text-center">
              <h2 class="section-title text-white">{{ tString('malio.pricing.title') }}</h2>
              <p class="section-subtitle text-white-50">
                {{ tString('malio.pricing.subtitle') }}
              </p>
            </div>
          </div>
        </div>

        <!-- {{ AURA-X: Modify - 添加滑动指示器. Confirmed via zhi___(ID:1737103400). }} -->
        <!-- 套餐类型筛选 -->
        <div v-if="apiPlans.length > 0" class="row">
          <div class="col-12">
            <div class="pricing-tabs-container text-center mb-5">
              <div ref="tabGroupRef" class="pricing-tabs">
                <!-- 滑动背景指示器 -->
                <div class="tab-indicator" :style="indicatorStyle"></div>

                <button
                  v-for="(tab, index) in planTypeTabs"
                  :key="tab.value"
                  :ref="el => { if (el) tabRefs[index] = el as HTMLElement }"
                  :class="[
                    'pricing-tab btn',
                    { active: planType === tab.value }
                  ]"
                  @click="setPlanType(tab.value)"
                >
                  {{ tab.label }}
                  <span v-if="tab.count > 0" class="badge badge-light ml-2">{{ tab.count }}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- 加载状态 -->
        <div v-if="isLoadingPlans" class="row">
          <div class="col-12 text-center">
            <div class="loading-spinner">
              <div class="spinner-border text-light" role="status">
                <span class="sr-only">{{ tString('malio.pricing.loading') }}</span>
              </div>
              <p class="text-white mt-3">{{ tString('malio.pricing.loading') }}</p>
            </div>
          </div>
        </div>

        <!-- 错误状态 -->
        <div v-else-if="plansError" class="row">
          <div class="col-12 text-center">
            <div class="error-message">
              <i class="fas fa-exclamation-triangle text-warning mb-3" style="font-size: 3rem;"></i>
              <p class="text-white">{{ plansError }}</p>
              <button @click="fetchGuestPlans" class="btn btn-outline-light">{{ tString('malio.pricing.retry') }}</button>
            </div>
          </div>
        </div>

        <!-- {{ AURA-X: Add - 空状态显示. Confirmed via zhi___(ID:1737103500). }} -->
        <!-- 空状态 -->
        <div v-else-if="displayPlans.length === 0 && !isLoadingPlans" class="row">
          <div class="col-12 text-center">
            <div class="empty-state py-5">
              <i class="fas fa-inbox text-white-50 mb-3" style="font-size: 3rem;"></i>
              <p class="text-white mb-2">暂无可用套餐</p>
              <p class="text-white-50">请切换到其他套餐类型查看</p>
            </div>
          </div>
        </div>

        <!-- 价格卡片（居中对称 + 等高拉伸） -->
        <div v-else class="row pricing-cards-row">
          <div class="col-lg-4 col-md-6 pricing-card-col" v-for="(plan, index) in displayPlans" :key="plan.id || index">
            <div class="pricing-card" :class="{ 'is-mobile-expanded': isPlanExpanded(plan.id ?? index) }">
              <!-- 套餐头部（手机端点击展开/收起详情） -->
              <div class="pricing-header" @click="togglePlanExpand(plan.id ?? index)">
                <div class="malio-title-bar">
                  <h3 class="plan-name">{{ plan.name }}</h3>
                  <button
                    type="button"
                    class="malio-mobile-expand"
                    @click.stop="togglePlanExpand(plan.id ?? index)"
                  >
                    <span>{{ isPlanExpanded(plan.id ?? index) ? '收起' : '详情' }}</span>
                    <span class="malio-chevron" :class="{ 'is-rotated': isPlanExpanded(plan.id ?? index) }">▾</span>
                  </button>
                </div>
                <div class="plan-price">
                  <span class="currency">¥</span>
                  <span class="amount">{{ getMainPriceValue(plan) }}</span>
                  <span class="period">/{{ getMainPriceLabel(plan) }}</span>
                </div>
                <p class="plan-description">{{ getPlanDescription(plan) }}</p>
              </div>

              <!-- {{ AURA-X: Fix - 使用Shadow DOM实现真正的原生HTML+CSS渲染（参照global-proxy主题）. Confirmed via zhi___(ID:1737038800). }} -->
              <!-- 套餐内容（手机端默认折叠） -->
              <div class="malio-collapsible-detail">
                <div class="pricing-body">
                <div v-if="hasApiPlanContent(plan)" class="plan-content">
                  <!-- Shadow DOM容器，支持完整的HTML+CSS -->
                  <div
                    :data-plan-id="plan.id"
                    class="shadow-html-container"
                  ></div>
                </div>

                <!-- {{ AURA-X: Add - 支持JSON格式特性列表. Confirmed via zhi___(ID:JSONFeatureSupport). }} -->
                <ul v-else-if="plan.features && plan.features.length > 0" class="feature-list">
                  <template v-for="(feature, fIndex) in plan.features" :key="fIndex">
                    <!-- JSON格式特性 -->
                    <template v-if="parseFeatureJSON(feature)">
                      <li v-for="(item, itemIndex) in parseFeatureJSON(feature)" :key="`${fIndex}-${itemIndex}`" class="feature-item">
                        <i class="fas fa-check text-success" v-if="item.support"></i>
                        <i class="fas fa-times text-muted" v-else></i>
                        <span :class="{ 'text-muted': !item.support }">{{ item.feature }}</span>
                      </li>
                    </template>
                    <!-- 旧格式特性（保持兼容） -->
                    <li v-else-if="typeof feature === 'object' && feature.name" class="feature-item">
                      <i class="fas fa-check text-success" v-if="feature.included"></i>
                      <i class="fas fa-times text-muted" v-else></i>
                      <span v-html="formatFeatureText(feature.name)"></span>
                    </li>
                    <!-- 普通字符串特性 -->
                    <li v-else class="feature-item">
                      <i class="fas fa-check text-success"></i>
                      <span>{{ feature }}</span>
                    </li>
                  </template>
                </ul>
              </div>

              <!-- 购买按钮 -->
                <div class="pricing-footer">
                  <router-link to="/plans" class="btn btn-block btn-outline-light">
                    {{ tString('malio.pricing.selectButton') }}
                  </router-link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
// {{ AURA-X: Add - 添加marked库支持Markdown. Confirmed via zhi___(ID:1737103400). }}
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useGlobalI18n } from '@/i18n'
import { getAllPlansTabLabel, sortPlansRegularFirst } from '@/utils/planFilterLabel'
import { marked } from '@/utils/markdown'

const { tString, currentLocale } = useGlobalI18n()

// {{ AURA-X: Fix - 添加缺失的Plan属性. Confirmed via zhi___(). }}
// API数据结构
interface ApiPlan {
  id: number
  name: string
  sort: number
  transfer_enable: number
  device_limit: number | null
  speed_limit: number | null
  month_price: number | null
  quarter_price: number | null
  half_year_price: number | null
  year_price: number | null
  two_year_price: number | null
  three_year_price: number | null
  onetime_price: number | null
  content: string | null
  show: number
}

// 套餐数据结构
interface PricingFeature {
  name: string
  included: boolean
}

interface PricingPlan {
  id?: number
  name: string
  price?: number
  description?: string
  featured?: boolean
  features: PricingFeature[]
  // 添加API数据字段
  transfer_enable?: number
  device_limit?: number | null
  speed_limit?: number | null
  mainPrice?: string
  mainPeriod?: string
}

// {{ AURA-X: Add - 添加Tab引用和指示器状态. Confirmed via zhi___(ID:1737103400). }}
// 响应式状态
const isLoadingPlans = ref(false)
const plansError = ref<string | null>(null)
const apiPlans = ref<ApiPlan[]>([])
type PlanFilterType = 'all' | 'regular' | 'onetime'
const planType = ref<PlanFilterType>('all')
const expandedPlans = ref<Record<string | number, boolean>>({})
const isPlanExpanded = (key: string | number) => Boolean(expandedPlans.value[key])
const togglePlanExpand = (key: string | number) => {
  if (typeof window !== 'undefined' && window.innerWidth > 767.98) return
  expandedPlans.value = { ...expandedPlans.value, [key]: !expandedPlans.value[key] }
}

// Tab引用
const tabGroupRef = ref<HTMLElement>()
const tabRefs = ref<HTMLElement[]>([])

// 指示器样式
const indicatorStyle = ref({
  left: '0px',
  width: '0px'
})

// 默认套餐数据（作为后备）
const defaultPlans: PricingPlan[] = [
  {
    id: 1,
    name: '基础版',
    price: 19,
    description: '适合轻度使用的个人用户',
    featured: false,
    transfer_enable: 50,
    device_limit: 5,
    speed_limit: 100,
    features: [
      { name: '基础节点访问', included: true },
      { name: '标准客服支持', included: true },
      { name: '高级节点访问', included: false },
      { name: '流媒体解锁', included: false }
    ]
  },
  {
    id: 2,
    name: '专业版',
    price: 39,
    description: '最受欢迎的选择，性价比最高',
    featured: true,
    transfer_enable: 200,
    device_limit: 10,
    speed_limit: 200,
    features: [
      { name: '全部节点访问', included: true },
      { name: '优先客服支持', included: true },
      { name: '高级节点访问', included: true },
      { name: '流媒体解锁', included: true }
    ]
  },
  {
    id: 3,
    name: '企业版',
    price: 99,
    description: '适合团队和企业用户',
    featured: false,
    transfer_enable: 1024,
    device_limit: 0,
    speed_limit: 0,
    features: [
      { name: '全部节点访问', included: true },
      { name: '专属客服支持', included: true },
      { name: '高级节点访问', included: true },
      { name: '流媒体解锁', included: true }
    ]
  }
]

// {{ AURA-X: Fix - 修改API调用支持多语言内容获取. Confirmed via zhi___(ID:1737038300). }}
// API调用函数
const fetchGuestPlans = async () => {
  isLoadingPlans.value = true
  plansError.value = null

  try {
    // console.log('[MalioPricing] 开始获取游客套餐信息...')

    // 根据当前语言构建API URL
    const apiUrl = `/api/guest/plans?lang=${currentLocale.value}`
    const response = await fetch(apiUrl)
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

// {{ AURA-X: Fix - 修复流量格式化函数，参照global-proxy主题处理逻辑. Confirmed via zhi___(ID:1737037800). }}
// 格式化流量显示
const formatTraffic = (transferEnable: number) => {
  if (!transferEnable) return '0GB'

  // 如果是大数值（字节），转换为GB
  if (transferEnable > 1000000000) {
    const gb = transferEnable / (1024 * 1024 * 1024)
    if (gb >= 1024) {
      return `${(gb / 1024).toFixed(1)}TB`
    }
    return `${gb.toFixed(0)}GB`
  } else {
    // 否则直接当作GB处理
    if (transferEnable >= 1024) {
      return `${(transferEnable / 1024).toFixed(1)}TB`
    }
    return `${transferEnable}GB`
  }
}

// 获取主要价格值
const getMainPriceValue = (plan: any) => {
  // 如果是API数据
  const apiPlan = apiPlans.value.find(p => p.id === plan.id)
  if (apiPlan) {
    if (apiPlan.month_price !== null && apiPlan.month_price !== undefined) {
      return formatPrice(apiPlan.month_price)
    }
    if (apiPlan.quarter_price !== null && apiPlan.quarter_price !== undefined) {
      return formatPrice(apiPlan.quarter_price)
    }
    if (apiPlan.half_year_price !== null && apiPlan.half_year_price !== undefined) {
      return formatPrice(apiPlan.half_year_price)
    }
    if (apiPlan.year_price !== null && apiPlan.year_price !== undefined) {
      return formatPrice(apiPlan.year_price)
    }
    if (apiPlan.onetime_price !== null && apiPlan.onetime_price !== undefined) {
      return formatPrice(apiPlan.onetime_price)
    }
  }

  // 后备：使用默认数据
  return plan.price?.toString() || '0'
}

// {{ AURA-X: Modify - 更新价格标签使用多语言翻译. Confirmed via zhi___(ID:1737035300). }}
// 获取主要价格标签
const getMainPriceLabel = (plan: any) => {
  const apiPlan = apiPlans.value.find(p => p.id === plan.id)
  if (apiPlan) {
    if (apiPlan.month_price !== null && apiPlan.month_price !== undefined) return tString('malio.pricing.monthly')
    if (apiPlan.quarter_price !== null && apiPlan.quarter_price !== undefined) return tString('malio.pricing.quarterly')
    if (apiPlan.half_year_price !== null && apiPlan.half_year_price !== undefined) return tString('malio.pricing.halfYearly')
    if (apiPlan.year_price !== null && apiPlan.year_price !== undefined) return tString('malio.pricing.yearly')
    if (apiPlan.onetime_price !== null && apiPlan.onetime_price !== undefined) return tString('malio.pricing.onetime')
  }
  return tString('malio.pricing.monthly')
}

// {{ AURA-X: Modify - 更新套餐描述函数支持多语言（参照global-proxy主题）. Confirmed via zhi___(ID:1737037700). }}
// 获取套餐描述（流量 • 设备 • 速度）
const getPlanDescription = (plan: any) => {
  const apiPlan = apiPlans.value.find(p => p.id === plan.id)
  if (apiPlan) {
    const traffic = formatTraffic(apiPlan.transfer_enable || 0)
    const devices = apiPlan.device_limit || tString('malio.pricing.description.unlimited')
    const speedText = apiPlan.speed_limit && apiPlan.speed_limit > 0
      ? `${apiPlan.speed_limit}Mbps`
      : tString('malio.pricing.description.unlimitedSpeed')
    return `${traffic} ${tString('malio.pricing.description.traffic')} • ${devices} ${tString('malio.pricing.description.devices')} • ${speedText}`
  }

  // 后备：使用默认描述或生成描述
  if (plan.description) {
    return plan.description
  }

  // 使用计算的数据生成描述
  return `${plan.traffic || '100GB'} ${tString('malio.pricing.description.traffic')} • ${plan.devices || '5'} ${tString('malio.pricing.description.devices')} • ${plan.speed || '100Mbps'}`
}

// 检查是否有API套餐内容
const hasApiPlanContent = (plan: any) => {
  const apiPlan = apiPlans.value.find(p => p.id === plan.id)
  return apiPlan && apiPlan.content && apiPlan.content.trim()
}

// {{ AURA-X: Add - 解析JSON格式的特性列表. Confirmed via zhi___(ID:JSONFeatureSupport). }}
interface FeatureItem {
  feature: string
  support: boolean
}

const parseFeatureJSON = (feature: any): FeatureItem[] | null => {
  // 如果是对象，不尝试解析
  if (typeof feature === 'object') {
    return null
  }
  
  try {
    const parsed = JSON.parse(feature)
    if (Array.isArray(parsed) && parsed.length > 0 &&
        parsed.every(item => typeof item === 'object' && 'feature' in item && 'support' in item)) {
      return parsed as FeatureItem[]
    }
  } catch {
    return null
  }
  return null
}

// 获取API套餐内容
const getApiPlanContent = (plan: any) => {
  const apiPlan = apiPlans.value.find(p => p.id === plan.id)
  return apiPlan?.content || ''
}

// {{ AURA-X: Add - 根据API数据生成功能特性（参照global-proxy主题）. Confirmed via zhi___(ID:1737037900). }}
// 根据API数据生成功能特性
const generateFeaturesFromApiData = (plan: any) => {
  const features = []

  // 设备数量
  if (plan.device_limit) {
    features.push(`${plan.device_limit}个${tString('malio.pricing.description.devices')}同时连接`)
  } else {
    features.push(`无限${tString('malio.pricing.description.devices')}连接`)
  }

  // 流量限制
  if (plan.transfer_enable) {
    const traffic = formatTraffic(plan.transfer_enable)
    features.push(`${traffic} 月${tString('malio.pricing.description.traffic')}`)
  } else {
    features.push(`无限${tString('malio.pricing.description.traffic')}`)
  }

  // 速度限制
  if (plan.speed_limit && plan.speed_limit > 0) {
    features.push(`${plan.speed_limit}Mbps 带宽`)
  } else {
    features.push('无限速度')
  }

  // 根据套餐等级添加其他功能
  const planName = plan.name.toLowerCase()
  if (planName.includes('基础') || planName.includes('basic')) {
    features.push('20+国家节点', '标准加密', '基础流媒体解锁')
  } else if (planName.includes('专业') || planName.includes('pro')) {
    features.push('50+国家节点', '军用级加密', '全流媒体解锁', '优先客服支持')
  } else if (planName.includes('企业') || planName.includes('enterprise')) {
    features.push('全球所有节点', '顶级加密', '全流媒体解锁', '专属客服经理', 'API接口支持')
  } else {
    // 默认功能
    features.push('全球节点', '高级加密', '流媒体解锁')
  }

  return features
}

// 格式化特性文本显示
const formatFeatureText = (text: string): string => {
  if (!text) return ''

  // 处理常见的特性格式
  return text
    .replace(/(\d+)(GB|MB|TB)/gi, '<strong>$1$2</strong>') // 突出显示流量数字
    .replace(/(\d+)个/g, '<strong>$1</strong>个') // 突出显示设备数量
    .replace(/(24\/7|7x24)/gi, '<strong>$1</strong>') // 突出显示24/7支持
    .replace(/(IPLC|专线|中转|国际|标准)/gi, '<strong>$1</strong>') // 突出显示关键词
}

// {{ AURA-X: Remove - 删除推荐套餐判断功能. Confirmed via zhi___(ID:1737575000). }}

// {{ AURA-X: Modify - 更新转换函数使用生成的功能特性. Confirmed via zhi___(ID:1737038000). }}
// 转换API数据为显示格式
const convertApiPlanToDisplay = (apiPlan: ApiPlan): PricingPlan => {
  // 生成多语言功能特性列表
  const generatedFeatures = generateFeaturesFromApiData(apiPlan).map(feature => ({
    name: feature,
    included: true
  }))

  return {
    id: apiPlan.id,
    name: apiPlan.name,
    transfer_enable: apiPlan.transfer_enable,
    device_limit: apiPlan.device_limit,
    speed_limit: apiPlan.speed_limit,
    features: generatedFeatures // 使用生成的多语言功能特性
  }
}

// {{ AURA-X: Add - 套餐分类计算属性（参照global-proxy主题）. Confirmed via zhi___(ID:1737037300). }}
// 常规套餐：有任何周期性价格字段不为null的套餐
// {{ AURA-X: Fix - 修复show字段类型检查,show是number类型. Confirmed via zhi___(). }}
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

// 不限时套餐：有一次性价格字段不为null的套餐
const onetimePlans = computed(() => {
  return apiPlans.value.filter(plan => {
    // {{ AURA-X: Fix - 修复show字段类型检查,show是number类型. Confirmed via zhi___(). }}
    // 检查套餐是否显示（show为number类型,1表示显示）
    if (plan.show !== undefined && plan.show !== 1) {
      return false
    }

    // 不限时套餐：有一次性价格字段不为null的套餐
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
    label: tString('malio.pricing.planTypes.regular'),
    count: regularPlans.value.length
  },
  {
    value: 'onetime',
    label: tString('malio.pricing.planTypes.onetime'),
    count: onetimePlans.value.length
  }
])

// {{ AURA-X: Add - 添加指示器更新函数. Confirmed via zhi___(ID:1737103400). }}
// 更新指示器位置
const updateIndicatorPosition = () => {
  nextTick(() => {
    const currentIndex = planTypeTabs.value.findIndex(tab => tab.value === planType.value)
    const activeTab = tabRefs.value[currentIndex]

    if (activeTab && tabGroupRef.value) {
      const tabRect = activeTab.getBoundingClientRect()
      const containerRect = tabGroupRef.value.getBoundingClientRect()

      const left = tabRect.left - containerRect.left
      const width = tabRect.width

      indicatorStyle.value = {
        left: `${left}px`,
        width: `${width}px`
      }
    }
  })
}

// 切换套餐类型
const setPlanType = (type: PlanFilterType) => {
  planType.value = type
  updateIndicatorPosition()

  // 重新初始化Shadow DOM
  nextTick(() => {
    displayPlans.value.forEach(plan => {
      if (hasApiPlanContent(plan)) {
        initShadowDOM(plan)
      }
    })
  })
}

// 计算显示的套餐列表
const displayPlans = computed(() => {
  if (apiPlans.value.length > 0) {
    // 使用当前选中类型的套餐；全部视图下常规套餐优先排在左侧，同类内按 sort 排序
    const orderedRawPlans = planType.value === 'all'
      ? sortPlansRegularFirst(currentPlans.value, { sortBySortField: true })
      : currentPlans.value.slice().sort((a, b) => (a.sort || 0) - (b.sort || 0))
    return orderedRawPlans.map(convertApiPlanToDisplay)
  } else {
    // 使用默认数据
    return defaultPlans
  }
})



// {{ AURA-X: Add - Shadow DOM初始化函数（参照global-proxy主题）. Confirmed via zhi___(ID:1737038900). }}
// 初始化Shadow DOM
const initShadowDOM = (plan: any) => {
  nextTick(() => {
    const container = document.querySelector(`[data-plan-id="${plan.id}"]`) as HTMLElement
    if (!container) return

    // 检查是否已经创建了Shadow DOM
    if (container.shadowRoot) {
      container.shadowRoot.innerHTML = ''
    } else {
      // 创建Shadow DOM
      container.attachShadow({ mode: 'open' })
    }

    let content = getApiPlanContent(plan)
    if (!content) return

    // {{ AURA-X: Add - 添加Markdown转HTML支持. Confirmed via zhi___(ID:1737103400). }}
    // Emoji标准化
    content = content.replace(/🖥/g, '💻')

    // 检测Markdown语法
    const hasMarkdown = content.includes('##') ||
                        content.includes('- ') ||
                        content.includes('**') ||
                        content.includes('* ')

    if (hasMarkdown) {
      content = marked.parse(content, {
        breaks: true,
        gfm: true
      }) as string

      // console.log(`[Malio] 套餐 ${plan.name} Markdown已转换为HTML`)
    }

    if (content && container.shadowRoot) {
      // 添加基础样式
      const baseStyles = `
        <style>
          :host {
            display: block;
            font-size: 14px;
            line-height: 1.65;
            text-align: left;
            color: #475569;
          }
          ul, ol {
            margin: 0.5em 0;
            padding-left: 1.2em;
            list-style-position: outside;
            color: #475569;
          }
          li {
            margin: 0.3em 0;
            padding-left: 0.3em;
            color: #475569;
          }
          p {
            margin: 0.5em 0;
            color: #475569;
          }
          h1, h2, h3, h4, h5, h6 {
            margin: 0.8em 0 0.4em 0;
            font-weight: 600;
            color: #1e293b;
          }
          hr {
            border: 0;
            border-top: 1px solid #e2e8f0;
            margin: 0.85em 0;
          }
          strong {
            font-weight: 600;
            color: #34395e;
          }
        </style>
      `

      // 设置HTML内容，包括基础样式和原始内容
      container.shadowRoot.innerHTML = baseStyles + content

      // console.log(`[Shadow DOM] 套餐 ${plan.name} 原生HTML+CSS渲染成功 ✅`)
    }
  })
}

// 在组件更新时重新渲染Shadow DOM
watch(apiPlans, () => {
  nextTick(() => {
    displayPlans.value.forEach(plan => {
      if (hasApiPlanContent(plan)) {
        initShadowDOM(plan)
      }
    })
  })
}, { deep: true })

// 在displayPlans变化时也重新渲染
watch(displayPlans, () => {
  nextTick(() => {
    displayPlans.value.forEach(plan => {
      if (hasApiPlanContent(plan)) {
        initShadowDOM(plan)
      }
    })
  })
}, { deep: true })

// {{ AURA-X: Add - 监听语言切换，重新获取对应语言的套餐内容. Confirmed via zhi___(ID:1737038400). }}
// 监听语言切换
watch(currentLocale, () => {
  // console.log(`[MalioPricing] 语言切换到 ${currentLocale.value}，重新获取套餐数据`)
  fetchGuestPlans()
})

// {{ AURA-X: Modify - 添加指示器初始化. Confirmed via zhi___(ID:1737103400). }}
// 组件挂载时获取数据
onMounted(async () => {
  await fetchGuestPlans()

  // 延迟初始化指示器位置（确保DOM已渲染）
  setTimeout(() => {
    updateIndicatorPosition()
  }, 100)
})
</script>

<style scoped>
.pricing-section {
  position: relative;
  background-image: linear-gradient(to right, #697ded, #5e30c1);
  overflow: hidden;
}

.pricing-skew {
  position: relative;
  padding: 100px 0;
  transform: skewY(-4deg);
  transform-origin: top left;
}

.pricing-skew > .container {
  transform: skewY(4deg);
}

.section-header {
  margin-bottom: 4rem;
}

.section-title {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 1rem;
}

.section-subtitle {
  font-size: 1.125rem;
  max-width: 600px;
  margin: 0 auto;
  line-height: 1.6;
}

/* {{ AURA-X: Modify - 添加滑动指示器样式. Confirmed via zhi___(ID:1737103400). }} */
.pricing-tabs-container {
  margin-bottom: 3rem;
}

.pricing-tabs {
  position: relative;
  display: inline-flex;
  gap: 0.25rem;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50px;
  padding: 0.25rem;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

/* 滑动背景指示器：契合 Malio 蓝紫背景的纯白胶囊高亮 */
.tab-indicator {
  position: absolute;
  top: 0.25rem;
  bottom: 0.25rem;
  border-radius: 50px;
  background: #ffffff;
  box-shadow: 0 6px 18px -6px rgba(32, 44, 136, 0.38);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 1;
}

.pricing-tab {
  position: relative;
  z-index: 2;
  padding: 0.65rem 1.45rem;
  border-radius: 50px;
  font-weight: 600;
  font-size: 0.875rem;
  transition: color 0.25s ease;
  border: none !important;
  background: transparent !important;
  color: rgba(255, 255, 255, 0.86) !important;
  cursor: pointer;
  box-shadow: none !important;
}

.pricing-tab:hover {
  color: #ffffff !important;
  background: transparent !important;
}

.pricing-tab.active {
  color: #5565e6 !important;
  background: transparent !important;
  box-shadow: none !important;
}

.pricing-tab .badge {
  margin-left: 0.45rem;
  font-size: 0.75rem;
  padding: 0.22rem 0.52rem;
  background: rgba(255, 255, 255, 0.22);
  color: inherit;
  border-radius: 999px;
  transition: background-color 0.25s ease, color 0.25s ease;
}

.pricing-tab.active .badge {
  background: rgba(103, 119, 239, 0.14);
  color: #5565e6;
}

.pricing-cards-row {
  justify-content: center;
  align-items: stretch;
}

.pricing-card-col {
  display: flex;
  margin-bottom: 2rem;
}

.pricing-card {
  position: relative;
  width: 100%;
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 12px 32px rgba(24, 34, 108, 0.16);
  margin-bottom: 0;
  overflow: hidden;
  transition: transform 0.28s ease, box-shadow 0.28s ease;
}

.pricing-card:hover {
  transform: translateY(-10px);
  box-shadow: 0 20px 40px rgba(0,0,0,0.15);
}

.pricing-card.featured {
  transform: scale(1.05);
  box-shadow: 0 20px 40px rgba(0,0,0,0.2);
}

.pricing-card.featured:hover {
  transform: scale(1.05) translateY(-10px);
}

.featured-badge {
  position: absolute;
  top: 20px;
  right: 20px;
  z-index: 2;
}

.pricing-header {
  padding: 2rem 2rem 1rem;
  text-align: center;
}

.plan-name {
  font-size: 1.5rem;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 1rem;
}

.plan-price {
  margin-bottom: 1rem;
  text-align: center;
  position: relative;
}

.currency {
  font-size: 1.25rem;
  color: #6c757d;
  position: relative;
  top: -0.5em; /* 向上调整位置 */
  margin-right: 0.1rem;
}

.amount {
  font-size: 3rem;
  font-weight: 800;
  color: #2c3e50;
}

.period {
  font-size: 1rem;
  color: #6c757d;
}

.plan-description {
  color: #6c757d;
  margin: 0;
}

.pricing-body {
  flex: 1;
  padding: 0 2rem;
}

.feature-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.feature-item {
  display: flex;
  align-items: center;
  padding: 0.75rem 0;
  border-bottom: 1px solid #f8f9fa;
}

.feature-item:last-child {
  border-bottom: none;
}

.feature-item i {
  width: 20px;
  margin-right: 0.75rem;
  flex-shrink: 0;
}

/* 套餐内容样式 */
.plan-content {
  padding: 0; /* 移除左右间距，避免与pricing-body的间距重复 */
  margin-bottom: 1rem;
}

/* {{ AURA-X: Fix - 参照global-proxy主题，移除HTML内容样式干扰，实现原生显示. Confirmed via zhi___(ID:1737038700). }} */
.plan-content {
  margin-bottom: 1rem;
}

/* 移除所有 .html-content 相关样式，让HTML内容保持完全原生 */

.plan-content .text-content {
  margin: 0;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.9);
  font-size: 0.95rem;
}

/* HTML内容样式 */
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
  color: #2c3e50;
}

/* 特性文本强调样式 */
.feature-item span :deep(strong) {
  font-weight: 600;
  color: #2c3e50;
}

/* 加载和错误状态样式 */
.loading-spinner,
.error-message {
  padding: 3rem 0;
}

.loading-spinner .spinner-border {
  width: 3rem;
  height: 3rem;
}

.error-message i {
  display: block;
  margin-bottom: 1rem;
}

.feature-item span {
  color: #2c3e50;
  font-weight: 500;
}

.pricing-footer {
  margin-top: auto;
  padding: 1rem 2rem 2rem;
}

.btn-block {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: auto;
  line-height: 1.4;
  border-radius: 10px;
  font-weight: 600;
  padding: 0.65rem 1rem;
}

.btn-outline-light {
  color: #6777ef;
  border-color: #6777ef;
  background-color: transparent;
}

.btn-outline-light:hover {
  color: #fff;
  background-color: #6777ef;
  border-color: #6777ef;
}

/* 响应式设计 */
@media (max-width: 991.98px) {
  .pricing-skew {
    padding: 80px 0;
  }
  
  .section-title {
    font-size: 2rem;
  }
  
  .pricing-card.featured {
    transform: none;
  }
  
  .pricing-card.featured:hover {
    transform: translateY(-10px);
  }
}

.malio-mobile-expand {
  display: none;
}

.malio-collapsible-detail {
  flex: 1;
  display: flex;
  flex-direction: column;
}

@media (max-width: 767.98px) {
  .pricing-skew {
    padding: 60px 0;
    transform: none;
  }
  
  .pricing-skew > .container {
    transform: none;
  }
  
  .section-title {
    font-size: 1.75rem;
  }
  
  .pricing-header {
    padding: 1.25rem 1.25rem 1rem;
    cursor: pointer;
  }

  .malio-title-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .malio-mobile-expand {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px 10px;
    border-radius: 999px;
    border: 1px solid rgba(103, 119, 239, 0.28);
    background: rgba(103, 119, 239, 0.1);
    color: #6777ef;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }

  .malio-chevron {
    display: inline-block;
    transition: transform 0.22s ease;
  }

  .malio-chevron.is-rotated {
    transform: rotate(180deg);
  }

  .malio-collapsible-detail {
    display: none;
  }

  .pricing-card.is-mobile-expanded .malio-collapsible-detail {
    display: flex;
    padding-top: 0.75rem;
    border-top: 1px solid rgba(0, 0, 0, 0.06);
  }
  
  .pricing-body {
    padding: 0 1.25rem;
  }
  
  .pricing-footer {
    padding: 1rem 1.25rem 1.25rem;
  }
  
  .amount {
    font-size: 2rem;
  }
}

/* 工具类 */
.text-white {
  color: #fff !important;
}

.text-white-50 {
  color: rgba(255,255,255,0.5) !important;
}

.text-success {
  color: #63ed7a !important;
}

.text-muted {
  color: #6c757d !important;
}

.btn-warning {
  background-color: #ffa426;
  border-color: #ffa426;
  color: #fff;
}

.btn-warning:hover {
  background-color: #ff8f00;
  border-color: #ff8f00;
  color: #fff;
}

/* {{ AURA-X: Add - 为Shadow DOM容器添加中文字体统一样式（参照global-proxy主题）. Confirmed via zhi___(ID:1737039000). }} */
/* 针对非中文语言环境，统一Shadow DOM中的中文字体显示 */
:global(.shadow-html-container) {
  font-family: 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'WenQuanYi Micro Hei', sans-serif;
  font-weight: 400;
  line-height: 1.6;
}

/* 确保Shadow DOM内的所有元素继承统一字体 */
:global(.shadow-html-container *) {
  font-family: inherit;
  font-weight: inherit;
}
</style>
