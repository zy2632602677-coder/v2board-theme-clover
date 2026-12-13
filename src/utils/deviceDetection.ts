/**
 * 设备检测工具
 * 用于智能判断设备类型并选择合适的布局
 */

export interface DeviceInfo {
  isMobile: boolean
  isTablet: boolean
  isDesktop: boolean
  screenWidth: number
  screenHeight: number
  userAgent: string
  touchSupport: boolean
  orientation: 'portrait' | 'landscape'
}

/**
 * 获取设备信息
 */
export function getDeviceInfo(): DeviceInfo {
  const screenWidth = window.innerWidth
  const screenHeight = window.innerHeight
  const userAgent = navigator.userAgent.toLowerCase()
  
  // 检测触摸支持
  const touchSupport = 'ontouchstart' in window || navigator.maxTouchPoints > 0
  
  // 检测设备类型
  const isMobileUA = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(userAgent)
  const isTabletUA = /ipad|android(?!.*mobile)|tablet/i.test(userAgent)
  
  // 基于屏幕尺寸的判断
  const isMobileScreen = screenWidth <= 768
  const isTabletScreen = screenWidth > 768 && screenWidth <= 1024

  // 综合判断
  const isMobile = (isMobileUA && !isTabletUA) || (isMobileScreen && touchSupport)
  const isTablet = isTabletUA || (isTabletScreen && touchSupport)
  const isDesktop = !isMobile && !isTablet
  
  // 屏幕方向
  const orientation = screenWidth > screenHeight ? 'landscape' : 'portrait'
  
  return {
    isMobile,
    isTablet,
    isDesktop,
    screenWidth,
    screenHeight,
    userAgent,
    touchSupport,
    orientation
  }
}

/**
 * 判断是否应该使用移动端布局
 */
export function shouldUseMobileLayout(): boolean {
  const device = getDeviceInfo()
  
  // 强制移动端布局的条件
  if (device.isMobile) return true
  
  // 小屏幕平板在竖屏模式下使用移动端布局
  if (device.isTablet && device.orientation === 'portrait' && device.screenWidth <= 768) {
    return true
  }
  
  // 桌面端小窗口使用移动端布局
  if (device.isDesktop && device.screenWidth <= 768) {
    return true
  }
  
  return false
}

/**
 * 监听设备变化
 */
export function watchDeviceChange(callback: (useMobile: boolean) => void) {
  let currentUseMobile = shouldUseMobileLayout()
  
  const handleResize = () => {
    const newUseMobile = shouldUseMobileLayout()
    if (newUseMobile !== currentUseMobile) {
      currentUseMobile = newUseMobile
      callback(newUseMobile)
    }
  }
  
  const handleOrientationChange = () => {
    // 延迟执行，等待屏幕尺寸更新
    setTimeout(handleResize, 100)
  }
  
  window.addEventListener('resize', handleResize)
  window.addEventListener('orientationchange', handleOrientationChange)
  
  // 返回清理函数
  return () => {
    window.removeEventListener('resize', handleResize)
    window.removeEventListener('orientationchange', handleOrientationChange)
  }
}

/**
 * 获取安全区域信息
 */
export function getSafeAreaInsets() {
  const style = getComputedStyle(document.documentElement)
  
  return {
    top: parseInt(style.getPropertyValue('env(safe-area-inset-top)') || '0'),
    right: parseInt(style.getPropertyValue('env(safe-area-inset-right)') || '0'),
    bottom: parseInt(style.getPropertyValue('env(safe-area-inset-bottom)') || '0'),
    left: parseInt(style.getPropertyValue('env(safe-area-inset-left)') || '0')
  }
}

/**
 * 检测是否为 iOS / iPadOS 设备（兼容 iPadOS 13+ 桌面 UA 伪装）
 */
export function isIOS(): boolean {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent || ''
  if (/iPad|iPhone|iPod/i.test(ua)) return true
  // iPadOS 13+ 默认发送 Macintosh UA，通过多点触控区分
  return /Macintosh/i.test(ua) && navigator.maxTouchPoints > 1
}

/**
 * 检测是否为 Android 设备
 */
export function isAndroid(): boolean {
  if (typeof navigator === 'undefined') return false
  return /Android/i.test(navigator.userAgent || '')
}

/**
 * 检测是否为 Safari 浏览器（含 iOS / iPadOS / macOS Safari 与 iOS WKWebView）
 */
export function isSafariBrowser(): boolean {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent || ''
  if (isIOS()) return true
  return /Safari/i.test(ua) && !/Chrome|Chromium|CriOS|FxiOS|Edg|OPR|Android/i.test(ua)
}

/**
 * 检测是否为移动或平板端浏览器（用于支付跳转与外链策略判断）
 */
export function isMobileOrTabletBrowser(): boolean {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent || ''
  if (isIOS() || isAndroid()) return true
  if (/webOS|BlackBerry|IEMobile|Opera Mini|Mobile|Tablet|MicroMessenger|QQ\//i.test(ua)) {
    return true
  }
  return typeof window !== 'undefined' && window.innerWidth <= 768 && ('ontouchstart' in window || navigator.maxTouchPoints > 0)
}

/**
 * 检测是否为 PWA 模式
 */
export function isPWA(): boolean {
  return window.matchMedia('(display-mode: standalone)').matches ||
         (window.navigator as any).standalone === true
}

/**
 * 获取设备像素比
 */
export function getDevicePixelRatio(): number {
  return window.devicePixelRatio || 1
}

/**
 * 检测是否支持触觉反馈
 */
export function supportsHapticFeedback(): boolean {
  return 'vibrate' in navigator
}

/**
 * 触发触觉反馈
 */
export function triggerHapticFeedback(pattern: number | number[] = 10) {
  if (supportsHapticFeedback()) {
    navigator.vibrate(pattern)
  }
}

/**
 * 检测网络连接状态
 */
export function getNetworkInfo() {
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
}

/**
 * 设备性能等级评估
 */
export function getPerformanceLevel(): 'low' | 'medium' | 'high' {
  const device = getDeviceInfo()
  const pixelRatio = getDevicePixelRatio()
  const cores = navigator.hardwareConcurrency || 4
  
  // 基于多个因素评估性能
  let score = 0
  
  // 屏幕分辨率评分
  const totalPixels = device.screenWidth * device.screenHeight * pixelRatio
  if (totalPixels > 2000000) score += 3
  else if (totalPixels > 1000000) score += 2
  else score += 1
  
  // CPU 核心数评分
  if (cores >= 8) score += 3
  else if (cores >= 4) score += 2
  else score += 1
  
  // 内存评分（如果可获取）
  const memory = (performance as any).memory
  if (memory) {
    const totalMemory = memory.totalJSHeapSize
    if (totalMemory > 100000000) score += 3
    else if (totalMemory > 50000000) score += 2
    else score += 1
  } else {
    score += 2 // 默认中等
  }
  
  // 根据总分判断性能等级
  if (score >= 8) return 'high'
  else if (score >= 5) return 'medium'
  else return 'low'
}
