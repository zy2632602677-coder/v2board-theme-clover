<!-- Cool主题价格展示组件 -->
<template>
  <section class="cool-pricing" id="pricing">
    <div class="cool-container">
      <!-- 区域标题 -->
      <div class="cool-section-header cool-text-center cool-scroll-animate">
        <h2 class="cool-section-title">
          {{ tString('cool.pricing.title') }}
        </h2>
        <p class="cool-section-description">
          {{ tString('cool.pricing.subtitle') }}
        </p>
      </div>

      <!-- {{ AURA-X: Modify - 添加滑动指示器效果. Confirmed via zhi___(ID:1737101400). }} -->
      <!-- 套餐类型筛选 -->
      <div v-if="plans.length > 0" class="cool-plan-type-tabs cool-text-center">
        <div ref="tabGroupRef" class="cool-tabs-container">
          <!-- 滑动背景指示器 -->
          <div
            class="cool-tab-indicator"
            :style="indicatorStyle"
          ></div>

          <button
            v-for="(tab, index) in planTypeTabs"
            :key="tab.value"
            :ref="el => { if (el) tabRefs[index] = el as HTMLElement }"
            :class="[
              'cool-tab-button',
              { 'cool-tab-active': planType === tab.value }
            ]"
            @click="handleSetPlanType(tab.value)"
          >
            {{ tab.label }}
            <span v-if="tab.count > 0" class="cool-tab-count">
              {{ tab.count }}
            </span>
          </button>
        </div>
      </div>

      <!-- 价格卡片 -->
      <div
        class="cool-pricing-grid cool-grid"
        :class="getPricingGridClass()"
        :key="`pricing-${planType}`"
        v-if="!isLoadingPlans && currentPlans.length > 0"
      >
        <!-- 动态套餐卡片 -->
        <div
          v-for="(plan, index) in currentPlans"
          :key="plan.id"
          class="cool-pricing-card cool-scroll-animate"
          :class="[`cool-animate-delay-${200 + index * 100}`, { 'is-mobile-expanded': isPlanExpanded(plan.id) }]"
        >
          <div class="cool-mobile-summary" @click="togglePlanExpand(plan.id)">
            <div class="cool-pricing-header">
              <h3 class="cool-plan-name">{{ plan.name }}</h3>
              <button
                type="button"
                class="cool-mobile-expand"
                @click.stop="togglePlanExpand(plan.id)"
              >
                <span>{{ isPlanExpanded(plan.id) ? '收起' : '详情' }}</span>
                <span class="cool-chevron" :class="{ 'is-rotated': isPlanExpanded(plan.id) }">▾</span>
              </button>
            </div>

            <div class="cool-pricing-price">
              <span class="cool-amount">{{ getMainPriceValue(plan) }}</span>
              <span class="cool-period">/{{ getMainPriceLabel(plan) }}</span>
            </div>

            <!-- 基础信息一行显示 -->
            <p class="cool-basic-description">{{ getPlanDescription(plan) }}</p>
          </div>
          
          <div class="cool-collapsible-detail">
            <div class="cool-pricing-features">
              <!-- 套餐特性 -->
              <div v-if="hasApiPlanContent(plan)" class="cool-features-content">
              <!-- Shadow DOM容器，支持完整的HTML+CSS -->
              <div
                :data-plan-id="plan.id"
                class="cool-shadow-html-container"
              ></div>
            </div>
            
            <!-- {{ AURA-X: Add - 后备特性列表，支持JSON格式. Confirmed via zhi___(ID:JSONFeatureSupport). }} -->
            <!-- {{ AURA-X: Fix - 移除未使用的index变量. Approval: zhi___(ID:1737004600). }} -->
            <div v-else-if="plan.features && plan.features.length > 0" class="cool-features-fallback">
              <template v-for="feature in plan.features" :key="feature">
                <!-- JSON格式特性 -->
                <div v-if="parseFeatureJSON(feature)" class="cool-feature-json-list">
                  <div
                    v-for="(item, itemIndex) in parseFeatureJSON(feature)"
                    :key="itemIndex"
                    class="cool-feature-item"
                  >
                    <span v-if="item.support" class="cool-feature-icon cool-feature-supported">✓</span>
                    <span v-else class="cool-feature-icon cool-feature-unsupported">✗</span>
                    <span :class="['cool-feature-text', item.support ? '' : 'cool-feature-text-unsupported']">{{ item.feature }}</span>
                  </div>
                </div>
                <!-- 普通字符串特性 -->
                <div v-else class="cool-feature-item">
                  <span class="cool-feature-icon">✓</span>
                  <span class="cool-feature-text">{{ feature }}</span>
                </div>
              </template>
            </div>
          </div>

          <div class="cool-pricing-footer">
              <router-link
                to="/plans"
                class="cool-btn cool-btn-secondary cool-btn-block"
              >
                {{ tString('cool.pricing.selectPlan') }}
              </router-link>
            </div>
          </div>
        </div>
      </div>

      <!-- 加载状态 -->
      <div v-if="isLoadingPlans" class="cool-loading-state">
        <div class="cool-loading-spinner"></div>
        <p>正在加载套餐信息...</p>
      </div>

      <!-- 错误状态 -->
      <div v-if="plansError" class="cool-error-state">
        <div class="cool-error-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="12" cy="12" r="10"/>
            <line x1="15" y1="9" x2="9" y2="15"/>
            <line x1="9" y1="9" x2="15" y2="15"/>
          </svg>
        </div>
        <p>{{ plansError }}</p>
        <button @click="fetchGuestPlans" class="cool-btn cool-btn-secondary">
          重新加载
        </button>
      </div>

      <!-- 无套餐数据（未配置游客套餐或暂未公开时，引导登录查看） -->
      <div v-if="!isLoadingPlans && !plansError && plans.length === 0" class="cool-empty-state">
        <div class="cool-empty-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="12" cy="12" r="10"/>
            <path d="m9 12 2 2 4-4"/>
          </svg>
        </div>
        <p style="margin-bottom: 16px;">登录后即可查看完整订阅套餐与实时优惠</p>
        <router-link to="/login" class="cool-btn cool-btn-primary">
          前往登录查看
        </router-link>
      </div>

      <!-- 当前分类无套餐数据 -->
      <div v-if="!isLoadingPlans && !plansError && plans.length > 0 && currentPlans.length === 0" class="cool-empty-state">
        <div class="cool-empty-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="12" cy="12" r="10"/>
            <path d="m9 12 2 2 4-4"/>
          </svg>
        </div>
        <p>当前分类暂无可用套餐</p>
      </div>

      <!-- 价格说明 -->
      <div class="cool-pricing-notes cool-text-center cool-scroll-animate cool-animate-delay-500">
        <p class="cool-note">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="12" cy="12" r="10"/>
            <path d="M9,9h6v6H9z"/>
          </svg>
          {{ tString('cool.pricing.prepaidNotice') }}
        </p>
        <p class="cool-note">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            <path d="M9 12l2 2 4-4"/>
          </svg>
          {{ tString('cool.pricing.enterpriseNotice') }}
        </p>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, nextTick, watch } from 'vue'
// {{ AURA-X: Add - Cool主题多语言支持. Confirmed via zhi___(ID:1737032900). }}
import { useGlobalI18n } from '@/i18n'
import { getAllPlansTabLabel, sortPlansRegularFirst } from '@/utils/planFilterLabel'
// {{ AURA-X: Add - 导入marked库用于Markdown转HTML. Confirmed via zhi___(ID:1737101500). }}
import { marked } from '@/utils/markdown'

const { tString, currentLocale } = useGlobalI18n()

// 套餐数据类型
// {{ AURA-X: Fix - 添加features字段. Approval: zhi___(ID:1737004600). }}
interface Plan {
  id: number
  name: string
  content: string | null
  month_price: number | null
  quarter_price: number | null
  half_year_price: number | null
  year_price: number | null
  two_year_price: number | null
  three_year_price: number | null
  onetime_price: number | null
  transfer_enable: number
  device_limit: number | null
  speed_limit: number | null
  show: number
  sort: number | null
  features?: string[]
}

// 响应式数据
const plans = ref<Plan[]>([])
const isLoadingPlans = ref(false)
const plansError = ref<string | null>(null)

// 套餐分类状态
type PlanFilterType = 'all' | 'regular' | 'onetime'
const planType = ref<PlanFilterType>('all')
const expandedPlans = ref<Record<number, boolean>>({})
const isPlanExpanded = (id: number) => Boolean(expandedPlans.value[id])
const togglePlanExpand = (id: number) => {
  if (typeof window !== 'undefined' && window.innerWidth > 768) return
  expandedPlans.value = { ...expandedPlans.value, [id]: !expandedPlans.value[id] }
}

// {{ AURA-X: Add - 标签引用和滑动指示器. Confirmed via zhi___(ID:1737101400). }}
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

// 常规套餐：有任何周期性价格字段不为null的套餐
const regularPlans = computed(() => {
  // {{ AURA-X: Fix - 修复show字段类型检查,show是number类型. Confirmed via zhi___(). }}
  return plans.value.filter(plan => {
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
  return plans.value.filter(plan => {
    // {{ AURA-X: Fix - 修复show字段类型检查,show是number类型. Confirmed via zhi___(). }}
    // 检查套餐是否显示（show为number类型,1表示显示）
    if (plan.show !== undefined && plan.show !== 1) {
      return false
    }

    // 一次性套餐：有一次性价格字段不为null的套餐
    return plan.onetime_price !== null
  })
})

// 全部可见套餐（常规套餐优先排在左侧，不限时套餐排在右侧）
const allPlans = computed(() => {
  const visiblePlans = plans.value.filter(plan => {
    if (plan.show !== undefined && plan.show !== 1) {
      return false
    }
    return true
  })
  return sortPlansRegularFirst(visiblePlans)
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
    label: tString('cool.pricing.planTypes.regular'),
    count: regularPlans.value.length
  },
  {
    value: 'onetime',
    label: tString('cool.pricing.planTypes.onetime'),
    count: onetimePlans.value.length
  }
])

// {{ AURA-X: Modify - 添加handleSetPlanType包装函数. Confirmed via zhi___(ID:1737101400). }}
// 切换套餐类型（包装函数，用于模板调用）
const handleSetPlanType = (type: PlanFilterType) => {
  planType.value = type
  // 强制触发响应式更新和动画重新初始化
  nextTick(() => {
    // console.log(`[Cool PricingSection] 切换到 ${type} 套餐，当前显示 ${currentPlans.value.length} 个套餐`)

    // 手动触发scroll事件来激活scroll-animate动画
    window.dispatchEvent(new Event('scroll'))

    // {{ AURA-X: Fix - 添加类型转换修复offsetHeight访问. Confirmed via zhi___(). }}
    // 或者直接查找并激活动画元素
    const animateElements = document.querySelectorAll('.cool-scroll-animate')
    animateElements.forEach(el => {
      el.classList.remove('cool-animate-in')
      // 强制重排
      ;(el as HTMLElement).offsetHeight
      el.classList.add('cool-animate-in')
    })
  })
}

// {{ AURA-X: Fix - 注释掉未使用的函数. Confirmed via zhi___(). }}
// 原始setPlanType函数（保留用于其他地方调用）
/*
const _setPlanType = (type: 'regular' | 'onetime') => {
  planType.value = type
}
*/

// 获取套餐数据
const fetchGuestPlans = async () => {
  isLoadingPlans.value = true
  plansError.value = null

  try {
    // console.log('[CoolPricing] 开始获取游客套餐信息...')

    const response = await fetch('/api/guest/plans')
    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.message || `HTTP ${response.status}`)
    }

    if (result.success && Array.isArray(result.data)) {
      plans.value = result.data
    } else {
      plans.value = []
    }
  } catch (_error: any) {
    // 静默降级为访客引导态，不暴露后台内部报错
    plans.value = []
    plansError.value = null
  } finally {
    isLoadingPlans.value = false
  }
}

// 获取网格布局类名
const getPricingGridClass = () => {
  const count = currentPlans.value.length
  if (count === 1) return 'cool-grid-cols-1'
  if (count === 2) return 'cool-grid-cols-2'
  if (count >= 3) return 'cool-grid-cols-3'
  return 'cool-grid-cols-1'
}

// {{ AURA-X: Remove - 删除推荐套餐判断功能. Confirmed via zhi___(ID:1737575000). }}

// 格式化价格（API返回的是分为单位）
const formatPrice = (price: number) => {
  if (price === null || price === undefined) return '0.00'
  return (price / 100).toFixed(2)
}

// 格式化流量显示（与Plans页面保持一致）
const formatTraffic = (transferEnable: number) => {
  if (!transferEnable) return `0${tString('cool.pricing.units.gb')}`

  if (transferEnable > 1000000000) {
    const gb = transferEnable / (1024 * 1024 * 1024)
    if (gb >= 1024) {
      return `${(gb / 1024).toFixed(1)}${tString('cool.pricing.units.tb')}`
    }
    return `${gb.toFixed(0)}${tString('cool.pricing.units.gb')}`
  } else {
    if (transferEnable >= 1024) {
      return `${(transferEnable / 1024).toFixed(1)}${tString('cool.pricing.units.tb')}`
    }
    return `${transferEnable}${tString('cool.pricing.units.gb')}`
  }
}

// 获取主要价格值（与Plans页面保持一致）
const getMainPriceValue = (plan: Plan) => {
  if (plan.month_price !== null) {
    return plan.month_price === 0 ? '免费' : '¥' + formatPrice(plan.month_price)
  }
  if (plan.quarter_price !== null) {
    return plan.quarter_price === 0 ? '免费' : '¥' + formatPrice(plan.quarter_price)
  }
  if (plan.half_year_price !== null) {
    return plan.half_year_price === 0 ? '免费' : '¥' + formatPrice(plan.half_year_price)
  }
  if (plan.year_price !== null) {
    return plan.year_price === 0 ? '免费' : '¥' + formatPrice(plan.year_price)
  }
  if (plan.onetime_price !== null) {
    return plan.onetime_price === 0 ? '免费' : '¥' + formatPrice(plan.onetime_price)
  }
  return '请联系客服'
}

// 获取主要价格标签（与Plans页面保持一致）
const getMainPriceLabel = (plan: Plan) => {
  if (plan.month_price !== null) return tString('cool.pricing.periods.monthly')
  if (plan.quarter_price !== null) return tString('cool.pricing.periods.quarterly')
  if (plan.half_year_price !== null) return tString('cool.pricing.periods.halfYearly')
  if (plan.year_price !== null) return tString('cool.pricing.periods.yearly')
  if (plan.onetime_price !== null) return tString('cool.pricing.periods.onetime')
  return tString('cool.pricing.periods.price')
}

// 获取套餐描述（流量 • 设备 • 速度）
const getPlanDescription = (plan: Plan) => {
  const traffic = formatTraffic(plan.transfer_enable)
  const devices = plan.device_limit || tString('cool.pricing.description.unlimited')
  const speedText = plan.speed_limit && plan.speed_limit > 0
    ? `${plan.speed_limit}${tString('cool.pricing.units.mbps')}`
    : tString('cool.pricing.description.unlimitedSpeed')

  return `${traffic} ${tString('cool.pricing.description.traffic')} • ${devices} ${tString('cool.pricing.description.devices')} • ${speedText}`
}

// 检查是否有API套餐内容
const hasApiPlanContent = (plan: Plan) => {
  return plan.content && plan.content.trim()
}

// {{ AURA-X: Add - 解析JSON格式的特性列表. Confirmed via zhi___(ID:JSONFeatureSupport). }}
interface FeatureItem {
  feature: string
  support: boolean
}

const parseFeatureJSON = (feature: string): FeatureItem[] | null => {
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

// 获取API套餐原始内容（添加emoji标准化处理）
// {{ AURA-X: Modify - 添加Markdown转HTML支持. Confirmed via zhi___(ID:1737101500). }}
const getApiPlanContent = (plan: Plan) => {
  let content = plan.content || ''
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

    // console.log(`[Cool] 套餐 ${plan.name} Markdown已转换为HTML`)
    return htmlContent
  }

  return content
}

// {{ AURA-X: Modify - 添加基础样式到Shadow DOM. Confirmed via zhi___(ID:1737101600). }}
// 初始化Shadow DOM
const initShadowDOM = (plan: Plan) => {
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
            color: #333;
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
            color: #747eea;
          }
        </style>
      `

      // 设置HTML内容，包括基础样式和原始内容
      container.shadowRoot.innerHTML = baseStyles + content

      // console.log(`[Cool Shadow DOM] 套餐 ${plan.name} 原生HTML+CSS渲染成功 ✅`)
    }
  })
}

// 在套餐数据变化时重新渲染Shadow DOM
watch(plans, () => {
  nextTick(() => {
    currentPlans.value.forEach(plan => {
      if (hasApiPlanContent(plan)) {
        initShadowDOM(plan)
      }
    })
  })
}, { deep: true })

// 在当前显示套餐变化时也重新渲染
watch(currentPlans, () => {
  nextTick(() => {
    currentPlans.value.forEach(plan => {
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
.cool-pricing {
  padding: 5rem 0;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  position: relative;
}

.cool-pricing::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="dots" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r="1" fill="%23dee2e6"/></pattern></defs><rect width="100" height="100" fill="url(%23dots)"/></svg>');
  opacity: 0.5;
  pointer-events: none;
}

/* 区域标题 */
.cool-section-header {
  margin-bottom: 3rem;
  position: relative;
  z-index: 2;
}

.cool-section-title {
  font-size: 2.5rem;
  font-weight: 700;
  color: var(--cool-accent);
  margin-bottom: 1rem;
}

.cool-section-description {
  font-size: 1.125rem;
  color: #6c757d;
  max-width: 600px;
  margin: 0 auto;
}



/* 价格网格 */
.cool-pricing-grid {
  display: grid;
  gap: 2rem;
  margin-top: 3rem;
  margin-bottom: 3rem;
  position: relative;
  z-index: 2;
}

.cool-grid-cols-1 {
  grid-template-columns: 1fr;
  max-width: 400px;
  margin-left: auto;
  margin-right: auto;
}

.cool-grid-cols-2 {
  grid-template-columns: repeat(2, 1fr);
  max-width: 800px;
  margin-left: auto;
  margin-right: auto;
}

.cool-grid-cols-3 {
  grid-template-columns: repeat(3, 1fr);
}

/* 价格卡片 */
.cool-pricing-card {
  background: white;
  border-radius: var(--cool-radius-xl);
  padding: 2rem;
  text-align: center;
  box-shadow: var(--cool-shadow-sm);
  transition: all var(--cool-transition-base);
  position: relative;
  overflow: hidden;
}

.cool-pricing-card:hover {
  transform: translateY(-8px);
  box-shadow: var(--cool-shadow-xl);
}

/* 推荐卡片 */
.cool-pricing-card-featured {
  background: var(--cool-gradient-primary);
  color: white;
  transform: scale(1.05);
  z-index: 1;
}

.cool-pricing-card-featured:hover {
  transform: scale(1.05) translateY(-8px);
}

.cool-featured-badge {
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: rgba(255, 255, 255, 0.2);
  color: white;
  padding: 0.5rem 1rem;
  border-radius: var(--cool-radius-full);
  font-size: 0.875rem;
  font-weight: 600;
  backdrop-filter: blur(10px);
}

/* 价格头部 */
.cool-pricing-header {
  margin-bottom: 2rem;
}

.cool-plan-name {
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 1rem;
  color: var(--cool-accent);
}

.cool-pricing-card-featured .cool-plan-name {
  color: white;
}



/* 价格显示 */
.cool-pricing-price {
  margin-bottom: 2rem;
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 0.25rem;
}

.cool-currency {
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--cool-primary);
}

.cool-pricing-card-featured .cool-currency {
  color: white;
}

.cool-amount {
  font-size: 3rem;
  font-weight: 700;
  color: var(--cool-primary);
}

.cool-pricing-card-featured .cool-amount {
  color: white;
}

.cool-period {
  font-size: 1rem;
  color: #6c757d;
}

.cool-pricing-card-featured .cool-period {
  color: rgba(255, 255, 255, 0.8);
}

/* 功能列表 */
.cool-pricing-features {
  margin-bottom: 2rem;
}

/* 基础描述一行显示 */
.cool-basic-description {
  color: #6c757d;
  font-size: 0.9rem;
  text-align: center;
  margin: 0 0 1.5rem 0;
  line-height: 1.4;
}

.cool-pricing-card-featured .cool-basic-description {
  color: rgba(255, 255, 255, 0.8);
}

/* 特性内容样式 */
.cool-features-content {
  padding-top: 1rem;
  border-top: 1px solid #f0f0f0;
}

.cool-pricing-card-featured .cool-features-content {
  border-top-color: rgba(255, 255, 255, 0.2);
}

/* {{ AURA-X: Add - JSON格式特性列表样式. Confirmed via zhi___(ID:JSONFeatureSupport). }} */
.cool-features-fallback {
  margin-top: 1rem;
}

.cool-feature-item {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
  line-height: 1.5;
}

.cool-feature-icon {
  font-weight: bold;
  font-size: 1rem;
  flex-shrink: 0;
}

.cool-feature-supported {
  color: #10b981;
}

.cool-feature-unsupported {
  color: rgba(255, 255, 255, 0.3);
}

.cool-feature-text {
  flex: 1;
  overflow-wrap: break-word;
}

.cool-feature-text-unsupported {
  color: rgba(255, 255, 255, 0.5);
  text-decoration: line-through;
}

.cool-html-content,
.cool-text-content {
  color: #6c757d;
  font-size: 0.9rem;
  line-height: 1.5;
  margin: 0;
}

.cool-pricing-card-featured .cool-html-content,
.cool-pricing-card-featured .cool-text-content {
  color: rgba(255, 255, 255, 0.9);
}

.cool-html-content ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.cool-html-content li {
  margin-bottom: 0.5rem;
  padding-left: 1rem;
  position: relative;
}

.cool-html-content li:before {
  content: '✓';
  position: absolute;
  left: 0;
  color: var(--cool-primary);
  font-weight: bold;
}

.cool-pricing-card-featured .cool-html-content li:before {
  color: white;
}

/* 价格底部 */
.cool-pricing-footer {
  margin-top: auto;
}

.cool-btn-block {
  width: 100%;
  display: block;
}

/* 价格说明 */
.cool-pricing-notes {
  position: relative;
  z-index: 2;
}

.cool-note {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
  color: #6c757d;
  font-size: 0.875rem;
}

.cool-note svg {
  width: 16px;
  height: 16px;
  color: var(--cool-primary);
  flex-shrink: 0;
}

/* 响应式设计 */
@media (max-width: 991px) {
  .cool-grid-cols-2,
  .cool-grid-cols-3 {
    grid-template-columns: 1fr;
    max-width: 400px;
  }

  .cool-pricing-grid {
    gap: 2rem;
  }
  
  .cool-pricing-card-featured {
    transform: none;
  }
  
  .cool-pricing-card-featured:hover {
    transform: translateY(-8px);
  }
}

@media (max-width: 767px) {
  .cool-pricing {
    padding: 3rem 0;
  }
  
  .cool-section-title {
    font-size: 2rem;
  }
  
  .cool-pricing-card {
    padding: 1.25rem;
  }

  .cool-mobile-summary {
    cursor: pointer;
  }

  .cool-pricing-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .cool-mobile-expand {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px 10px;
    border-radius: 999px;
    border: 1px solid rgba(9, 132, 227, 0.25);
    background: rgba(9, 132, 227, 0.08);
    color: #0984e3;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }

  .cool-chevron {
    display: inline-block;
    transition: transform 0.22s ease;
  }

  .cool-chevron.is-rotated {
    transform: rotate(180deg);
  }

  .cool-collapsible-detail {
    display: none;
  }

  .cool-pricing-card.is-mobile-expanded .cool-collapsible-detail {
    display: flex;
    flex-direction: column;
    margin-top: 0.75rem;
    padding-top: 0.75rem;
    border-top: 1px solid rgba(0, 0, 0, 0.08);
  }
  
  .cool-amount {
    font-size: 2rem;
  }

  .cool-note {
    flex-direction: column;
    text-align: center;
    gap: 0.25rem;
  }
}

.cool-mobile-expand {
  display: none;
}

.cool-collapsible-detail {
  flex: 1;
  display: flex;
  flex-direction: column;
}

/* 套餐类型切换标签样式 */
.cool-plan-type-tabs {
  margin-bottom: 3rem;
}

/* {{ AURA-X: Modify - 添加relative定位以支持滑动指示器. Confirmed via zhi___(ID:1737101400). }} */
.cool-tabs-container {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem;
  background: rgba(0, 0, 0, 0.2);
  backdrop-filter: blur(10px);
  border-radius: 9999px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

/* {{ AURA-X: Add - 滑动指示器样式. Confirmed via zhi___(ID:1737101400). }} */
.cool-tab-indicator {
  position: absolute;
  top: 0.25rem;
  bottom: 0.25rem;
  left: 0.25rem;
  background: var(--cool-gradient-primary);
  border-radius: 9999px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 0;
  box-shadow: 0 4px 8px rgba(116, 126, 234, 0.3);
}

/* {{ AURA-X: Modify - 添加z-index确保按钮在指示器上方. Confirmed via zhi___(ID:1737101400). }} */
.cool-tab-button {
  position: relative;
  padding: 0.75rem 1.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  border-radius: 9999px;
  border: none;
  background: transparent;
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;
  transition: all 0.3s ease;
  white-space: nowrap;
  outline: none;
  z-index: 1;
}

/* {{ AURA-X: Modify - 移除悬停背景，因为有滑动指示器. Confirmed via zhi___(ID:1737101400). }} */
.cool-tab-button:hover {
  color: white;
}

.cool-tab-button:focus {
  outline: none;
  box-shadow: 0 0 0 2px rgba(116, 126, 234, 0.3);
}

.cool-tab-button:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px rgba(116, 126, 234, 0.5);
}

/* {{ AURA-X: Modify - 移除激活背景和阴影，使用滑动指示器. Confirmed via zhi___(ID:1737101400). }} */
.cool-tab-button.cool-tab-active {
  color: white;
}

.cool-tab-button.cool-tab-active:focus {
  box-shadow: 0 0 0 2px rgba(116, 126, 234, 0.3);
}

.cool-tab-count {
  margin-left: 0.5rem;
  padding: 0.25rem 0.5rem;
  font-size: 0.75rem;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 9999px;
}

.cool-tab-active .cool-tab-count {
  background: rgba(255, 255, 255, 0.3);
}

/* 加载状态样式 */
.cool-loading-state,
.cool-error-state,
.cool-empty-state {
  text-align: center;
  padding: 3rem 2rem;
  color: #6c757d;
}

.cool-loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid var(--cool-primary);
  border-radius: 50%;
  animation: cool-spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes cool-spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.cool-error-icon,
.cool-empty-icon {
  width: 48px;
  height: 48px;
  margin: 0 auto 1rem;
  color: #dc3545;
}

.cool-empty-icon {
  color: #28a745;
}

.cool-error-state .cool-btn {
  margin-top: 1rem;
}

/* Shadow DOM容器样式，支持完整HTML+CSS渲染 */
.cool-shadow-html-container {
  /* Shadow DOM容器基础样式 */
  display: block;
  width: 100%;
  min-height: 50px; /* 确保容器有最小高度 */

  /* 确保Shadow DOM内容可见 */
  overflow: visible;
}

/* 为Shadow DOM容器添加中文字体统一样式（与global-proxy主题一致） */
/* 针对非中文语言环境，统一Shadow DOM中的中文字体显示 */
:global(.cool-shadow-html-container) {
  font-family: 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'WenQuanYi Micro Hei', sans-serif;
  font-weight: 400;
  line-height: 1.6;
}

/* 确保Shadow DOM内的所有元素继承统一字体 */
:global(.cool-shadow-html-container *) {
  font-family: inherit;
  font-weight: inherit;
}
</style>
