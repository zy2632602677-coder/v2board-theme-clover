/**
 * Zujike主题 - 滚动步骤控制组合函数
 * 基于原始JavaScript代码的Vue 3 Composition API重构
 */
import { ref, onMounted, onUnmounted } from 'vue'

export function useScrollStep() {
  // 当前步骤状态
  const currentStep = ref(1)
  
  // 步骤触发点 (基于原始代码的滚动位置)
  const stepTriggerPoints = [0, 700, 2000, 3100, 3800]
  
  // 滚动处理函数：基于真实区块位置动态计算当前步骤，适配不同屏幕高度与套餐数量
  const handleScroll = () => {
    const scrollTop = Math.max(
      window.scrollY || 0,
      document.documentElement.scrollTop,
      document.body.scrollTop
    )
    const clientHeight = document.documentElement.clientHeight || window.innerHeight
    const viewportMid = scrollTop + clientHeight * 0.45

    const stepSelectors = ['.step-1', '.step-2', '.step-4', '.step-5']
    const dynamicPoints = stepSelectors
      .map(selector => {
        const el = document.querySelector(`.zujike-theme ${selector}`) as HTMLElement | null
        if (!el) return null
        return {
          step: Number(selector.replace('.step-', '')),
          top: el.getBoundingClientRect().top + scrollTop
        }
      })
      .filter((item): item is { step: number; top: number } => item !== null)

    let nextStep = 1
    for (let i = 0; i < dynamicPoints.length; i++) {
      if (viewportMid >= dynamicPoints[i].top) {
        nextStep = dynamicPoints[i].step
      }
    }

    if (nextStep !== currentStep.value) {
      currentStep.value = nextStep
    }
    updateDocumentStep(nextStep)
  }
  
  // 更新文档的step属性 (用于CSS选择器)
  const updateDocumentStep = (step: number) => {
    document.documentElement.setAttribute('step', step.toString())
  }
  
  // 滚动到指定步骤
  const scrollToStep = (step: number) => {
    if (step < 1 || step > stepTriggerPoints.length) return
    
    const targetPosition = stepTriggerPoints[step - 1]
    window.scrollTo({
      top: targetPosition,
      behavior: 'smooth'
    })
  }
  
  // 获取步骤信息
  const getStepInfo = (step: number) => {
    const stepNames = [
      '首屏区域',
      '技术优势',
      '服务购买', 
      '硬件高防',
      '页脚区域'
    ]
    
    return {
      name: stepNames[step - 1] || '未知区域',
      position: stepTriggerPoints[step - 1] || 0,
      isActive: step === currentStep.value
    }
  }
  
  // 获取所有步骤信息
  const getAllSteps = () => {
    return stepTriggerPoints.map((_, index) => getStepInfo(index + 1))
  }
  
  // 节流函数
  const throttle = (func: Function, limit: number) => {
    let inThrottle: boolean
    return function(this: any, ...args: any[]) {
      if (!inThrottle) {
        func.apply(this, args)
        inThrottle = true
        setTimeout(() => inThrottle = false, limit)
      }
    }
  }
  
  // 节流后的滚动处理函数
  const throttledHandleScroll = throttle(handleScroll, 16) // ~60fps
  
  // 初始化滚动监听（立即生效，不延迟 1 秒）
  const initScrollListener = () => {
    if (typeof window === 'undefined') return
    window.addEventListener('scroll', throttledHandleScroll, { passive: true })
    handleScroll()
  }
  
  // 清理滚动监听与文档属性
  const cleanupScrollListener = () => {
    if (typeof window === 'undefined') return
    window.removeEventListener('scroll', throttledHandleScroll)
    document.documentElement.removeAttribute('step')
  }
  
  // 组件挂载时初始化
  onMounted(() => {
    initScrollListener()
  })
  
  // 组件卸载时清理
  onUnmounted(() => {
    cleanupScrollListener()
  })
  
  return {
    currentStep,
    stepTriggerPoints,
    scrollToStep,
    getStepInfo,
    getAllSteps,
    initScrollListener,
    cleanupScrollListener
  }
}
