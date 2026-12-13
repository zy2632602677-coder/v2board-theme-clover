/**
 * Zujike主题 - 交互功能组合函数
 * 基于原始JavaScript代码的Vue 3 Composition API重构
 * 已集成真实API数据
 */
// {{ AURA-X: Fix - 移除未使用的onUnmounted. Confirmed via zhi___(). }}
import { ref, onMounted, computed } from 'vue'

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
}

export function useZujikeInteractions() {
  // 数据中心选择状态
  const selectedDatacenter = ref('default')

  // API数据状态
  const isLoadingPlans = ref(false)
  const plansError = ref<string | null>(null)
  const apiPlans = ref<ApiPlan[]>([])

  // 默认价格数据（作为后备）
  const defaultPricingData = ref({
    default: {
      price1: { price: '0.07元/小时', monthly: '≈ 49元/月' },
      price2: { price: '0.15元/小时', monthly: '≈ 108元/月' },
      price3: { price: '0.32元/小时', monthly: '≈ 230元/月' },
      price4: { price: '0.62元/小时', monthly: '≈ 446元/月' },
      note: '※ 数据两份副本，精选海外机房全天候稳定，多线优化适合主流网络应用'
    },
    la: {
      price1: { price: '0.05元/小时', monthly: '≈ 36元/月' },
      price2: { price: '0.11元/小时', monthly: '≈ 79元/月' },
      price3: { price: '0.24元/小时', monthly: '≈ 172元/月' },
      price4: { price: '0.52元/小时', monthly: '≈ 374元/月' },
      note: '※ 数据两份副本，洛杉矶 CN2 电信联通高速双向直连，500M 超高公网适合高带宽需求的应用，千兆内网提供开源镜像站加速'
    },
    hk: {
      price1: { price: '0.09元/小时', monthly: '≈ 64元/月' },
      price2: { price: '0.18元/小时', monthly: '≈ 128元/月' },
      price3: { price: '0.36元/小时', monthly: '≈ 256元/月' },
      price4: { price: '0.72元/小时', monthly: '≈ 512元/月' },
      note: '※ 数据两份副本，电信联通移动三网高速直连，提供比 SATA 更高的 IOPS，适合低延迟运算型应用，千兆内网开源镜像站加速'
    }
  })

  // API调用函数
  const fetchGuestPlans = async () => {
    isLoadingPlans.value = true
    plansError.value = null

    try {
      // console.log('[useZujikeInteractions] 开始获取游客套餐信息...')

      const response = await fetch('/api/guest/plans')
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || `HTTP ${response.status}`)
      }

      if (result.success && result.data) {
        // console.log(`[useZujikeInteractions] 成功获取 ${result.data.length} 个套餐`)
        apiPlans.value = result.data
      } else {
        throw new Error(result.message || '获取套餐数据失败')
      }
    } catch (error: any) {
      // console.error('[useZujikeInteractions] 获取套餐信息失败:', error)
      plansError.value = error.message || '获取套餐信息失败'
    } finally {
      isLoadingPlans.value = false
    }
  }

  // 格式化价格（API返回的是分为单位）
  const formatPrice = (price: number) => {
    if (price === null || price === undefined) return '0.00'
    return (price / 100).toFixed(2)
  }

  // 基于API数据生成价格数据
  const pricingData = computed(() => {
    if (apiPlans.value.length === 0) {
      // 如果没有API数据，使用默认数据
      return defaultPricingData.value
    }

    // 使用API数据生成价格信息
    const sortedPlans = [...apiPlans.value].sort((a, b) => (a.sort || 0) - (b.sort || 0))

    // 取前4个套餐作为价格显示
    const plans = sortedPlans.slice(0, 4)

    const generatePriceInfo = (plan: ApiPlan) => {
      let price = '请联系客服'
      let monthly = ''

      if (plan.month_price !== null && plan.month_price !== undefined) {
        const priceValue = formatPrice(plan.month_price)
        price = `¥${priceValue}/月`
        monthly = `≈ ${priceValue}元/月`
      } else if (plan.quarter_price !== null && plan.quarter_price !== undefined) {
        const priceValue = formatPrice(plan.quarter_price)
        price = `¥${priceValue}/季`
        monthly = `≈ ${(parseFloat(priceValue) / 3).toFixed(2)}元/月`
      } else if (plan.year_price !== null && plan.year_price !== undefined) {
        const priceValue = formatPrice(plan.year_price)
        price = `¥${priceValue}/年`
        monthly = `≈ ${(parseFloat(priceValue) / 12).toFixed(2)}元/月`
      }

      return { price, monthly }
    }

    return {
      default: {
        price1: plans[0] ? generatePriceInfo(plans[0]) : defaultPricingData.value.default.price1,
        price2: plans[1] ? generatePriceInfo(plans[1]) : defaultPricingData.value.default.price2,
        price3: plans[2] ? generatePriceInfo(plans[2]) : defaultPricingData.value.default.price3,
        price4: plans[3] ? generatePriceInfo(plans[3]) : defaultPricingData.value.default.price4,
        note: '※ 基于真实API数据的套餐价格，具体功能请查看套餐详情页面'
      },
      la: {
        price1: plans[0] ? generatePriceInfo(plans[0]) : defaultPricingData.value.la.price1,
        price2: plans[1] ? generatePriceInfo(plans[1]) : defaultPricingData.value.la.price2,
        price3: plans[2] ? generatePriceInfo(plans[2]) : defaultPricingData.value.la.price3,
        price4: plans[3] ? generatePriceInfo(plans[3]) : defaultPricingData.value.la.price4,
        note: '※ 基于真实API数据的套餐价格，具体功能请查看套餐详情页面'
      },
      hk: {
        price1: plans[0] ? generatePriceInfo(plans[0]) : defaultPricingData.value.hk.price1,
        price2: plans[1] ? generatePriceInfo(plans[1]) : defaultPricingData.value.hk.price2,
        price3: plans[2] ? generatePriceInfo(plans[2]) : defaultPricingData.value.hk.price3,
        price4: plans[3] ? generatePriceInfo(plans[3]) : defaultPricingData.value.hk.price4,
        note: '※ 基于真实API数据的套餐价格，具体功能请查看套餐详情页面'
      }
    }
  })
  
  // 选择数据中心
  const selectDatacenter = (datacenter: 'default' | 'la' | 'hk') => {
    selectedDatacenter.value = datacenter
    
    // 更新UI状态
    updateDatacenterUI(datacenter)
    
    // 更新价格显示
    updatePricing(datacenter)
  }
  
  // 更新数据中心UI状态
  const updateDatacenterUI = (datacenter: string) => {
    // 移除所有active状态
    const spans = ['span-1', 'span-2', 'span-3']
    spans.forEach(spanId => {
      const element = document.getElementById(spanId)
      if (element) {
        element.classList.remove('active')
      }
    })
    
    // 添加对应的active状态
    let activeSpanId = 'span-1' // default
    if (datacenter === 'la') activeSpanId = 'span-2'
    if (datacenter === 'hk') activeSpanId = 'span-3'
    
    const activeElement = document.getElementById(activeSpanId)
    if (activeElement) {
      activeElement.classList.add('active')
    }
  }
  
  // 更新价格显示
  const updatePricing = (datacenter: 'default' | 'la' | 'hk') => {
    const data = pricingData.value[datacenter]
    
    // 更新价格元素
    const priceElements = ['price-1', 'price-2', 'price-3', 'price-4']
    priceElements.forEach((priceId, index) => {
      const element = document.getElementById(priceId)
      if (element && data) {
        const priceKey = `price${index + 1}` as keyof typeof data
        const priceInfo = data[priceKey] as { price: string; monthly: string }
        if (priceInfo) {
          element.innerHTML = `<big>${priceInfo.price}</big><small>${priceInfo.monthly}</small>`
        }
      }
    })
    
    // 更新说明文字
    const noteElement = document.getElementById('price-note')
    if (noteElement && data.note) {
      noteElement.innerHTML = `<p>${data.note}</p>`
    }
  }
  
  // {{ AURA-X: Fix - 添加类型断言修复索引签名错误. Confirmed via zhi___(). }}
  // 获取当前选中的数据中心数据
  const getCurrentPricing = () => {
    return pricingData.value[selectedDatacenter.value as keyof typeof pricingData.value]
  }
  
  // 获取数据中心列表
  const getDatacenterOptions = () => {
    return [
      { value: 'default', label: '俄罗斯', active: selectedDatacenter.value === 'default' },
      { value: 'la', label: '洛杉矶', active: selectedDatacenter.value === 'la' },
      { value: 'hk', label: '香港', active: selectedDatacenter.value === 'hk' }
    ]
  }
  
  // 初始化数据中心选择器
  const initDatacenterSelector = () => {
    // 设置默认状态
    updateDatacenterUI('default')
    updatePricing('default')
  }
  
  // 组件挂载时初始化
  onMounted(() => {
    // 首先获取API数据
    fetchGuestPlans()

    // 延迟初始化，确保DOM已渲染
    setTimeout(() => {
      initDatacenterSelector()
    }, 100)
  })

  return {
    selectedDatacenter,
    pricingData,
    isLoadingPlans,
    plansError,
    apiPlans,
    selectDatacenter,
    getCurrentPricing,
    getDatacenterOptions,
    initDatacenterSelector,
    fetchGuestPlans
  }
}
