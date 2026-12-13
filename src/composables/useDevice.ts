// 设备检测组合式函数

import { ref, computed, onMounted, onUnmounted } from 'vue'

export function useDevice() {
  // 响应式状态
  const windowWidth = ref(0)
  const windowHeight = ref(0)

  // 更新窗口尺寸
  const updateWindowSize = () => {
    windowWidth.value = window.innerWidth
    windowHeight.value = window.innerHeight
  }

  // 计算属性
  const isMobile = computed(() => {
    return windowWidth.value < 768
  })

  const isTablet = computed(() => {
    return windowWidth.value >= 768 && windowWidth.value < 1024
  })

  const isDesktop = computed(() => {
    return windowWidth.value >= 1024
  })

  const isLargeDesktop = computed(() => {
    return windowWidth.value >= 1440
  })

  const deviceType = computed(() => {
    if (isMobile.value) return 'mobile'
    if (isTablet.value) return 'tablet'
    if (isLargeDesktop.value) return 'large-desktop'
    return 'desktop'
  })

  // 检测触摸设备
  const isTouchDevice = computed(() => {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0
  })

  // 检测iOS / iPadOS设备（兼容 iPadOS 13+ 桌面模式 UA）
  const isIOS = computed(() => {
    const ua = navigator.userAgent || ''
    return /iPad|iPhone|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1)
  })

  // 检测Android设备
  const isAndroid = computed(() => {
    return /Android/.test(navigator.userAgent)
  })

  // 检测Safari浏览器
  const isSafari = computed(() => {
    return /^((?!chrome|android).)*safari/i.test(navigator.userAgent)
  })

  // 检测Chrome浏览器
  const isChrome = computed(() => {
    return /Chrome/.test(navigator.userAgent) && /Google Inc/.test(navigator.vendor)
  })

  // 检测Firefox浏览器
  const isFirefox = computed(() => {
    return /Firefox/.test(navigator.userAgent)
  })

  // 检测Edge浏览器
  const isEdge = computed(() => {
    return /Edg/.test(navigator.userAgent)
  })

  // 检测是否为PWA模式
  const isPWA = computed(() => {
    return window.matchMedia('(display-mode: standalone)').matches ||
           (window.navigator as any).standalone === true
  })

  // 检测是否支持WebP
  const supportsWebP = ref(false)

  // 检测WebP支持
  const checkWebPSupport = () => {
    const canvas = document.createElement('canvas')
    canvas.width = 1
    canvas.height = 1
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.fillStyle = 'rgba(0,0,0,0.5)'
      ctx.fillRect(0, 0, 1, 1)
      supportsWebP.value = canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0
    }
  }

  // 获取设备像素比
  const pixelRatio = computed(() => {
    return window.devicePixelRatio || 1
  })

  // 检测是否为高分辨率屏幕
  const isHighDPI = computed(() => {
    return pixelRatio.value > 1
  })

  // 获取屏幕方向
  const orientation = computed(() => {
    if (windowWidth.value > windowHeight.value) {
      return 'landscape'
    }
    return 'portrait'
  })

  // 检测是否支持hover
  const supportsHover = computed(() => {
    return window.matchMedia('(hover: hover)').matches
  })

  // 检测网络连接类型
  const connectionType = computed(() => {
    const connection = (navigator as any).connection || 
                      (navigator as any).mozConnection || 
                      (navigator as any).webkitConnection
    
    if (connection) {
      return {
        effectiveType: connection.effectiveType,
        downlink: connection.downlink,
        rtt: connection.rtt,
        saveData: connection.saveData
      }
    }
    
    return null
  })

  // 检测是否为慢速网络
  const isSlowConnection = computed(() => {
    if (!connectionType.value) return false
    
    const { effectiveType, saveData } = connectionType.value
    return effectiveType === 'slow-2g' || effectiveType === '2g' || saveData
  })

  // 生命周期钩子
  onMounted(() => {
    updateWindowSize()
    checkWebPSupport()
    window.addEventListener('resize', updateWindowSize)
  })

  onUnmounted(() => {
    window.removeEventListener('resize', updateWindowSize)
  })

  return {
    // 窗口尺寸
    windowWidth,
    windowHeight,
    
    // 设备类型检测
    isMobile,
    isTablet,
    isDesktop,
    isLargeDesktop,
    deviceType,
    
    // 设备特性检测
    isTouchDevice,
    isIOS,
    isAndroid,
    
    // 浏览器检测
    isSafari,
    isChrome,
    isFirefox,
    isEdge,
    
    // 显示特性
    pixelRatio,
    isHighDPI,
    orientation,
    supportsHover,
    supportsWebP,
    
    // 应用模式
    isPWA,
    
    // 网络检测
    connectionType,
    isSlowConnection,
    
    // 方法
    updateWindowSize
  }
}
