<!-- V2Board Theme NexGen - Cool主题落地页 -->
<!-- 基于SSPanel-Metron Cool主题的完整重构版本 -->
<template>
  <div class="cool-theme">
    <!-- 导航头部 -->
    <CoolHeader />
    
    <!-- 主横幅区域 -->
    <CoolHero />
    
    <!-- 特性展示区域 -->
    <CoolFeatures />
    
    <!-- 服务介绍区域 -->
    <CoolServices />
    
    <!-- 价格展示区域 -->
    <CoolPricing />
    
    <!-- 页脚区域 -->
    <CoolFooter />
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import CoolHeader from './components/CoolHeader.vue'
import CoolHero from './components/CoolHero.vue'
import CoolFeatures from './components/CoolFeatures.vue'
import CoolServices from './components/CoolServices.vue'
import CoolPricing from './components/CoolPricing.vue'
import CoolFooter from './components/CoolFooter.vue'

// 导入自定义样式
import '@fontsource/poppins/400.css'
import '@fontsource/poppins/600.css'
import './assets/cool/cool-base.css'
import './assets/cool/cool-animations.css'
import './assets/cool/cool-responsive.css'

// 导入组合式函数
import { useCoolScrolling } from './composables/useCoolScrolling'
import { useCoolAnimations } from './composables/useCoolAnimations'

// 初始化功能
const { initScrollOptimization, cleanupScrollOptimization } = useCoolScrolling()
const { initAnimations, cleanupAnimations } = useCoolAnimations()

// 组件挂载时初始化
onMounted(() => {
  // console.log('✅ Cool主题：现代化Vue 3版本已加载')

  // 动态加载原项目CSS
  const cssFiles = [
    { href: '/theme/cool/bootstrap.min.css', id: 'cool-bootstrap-css' },
    { href: '/theme/cool/animate.min.css', id: 'cool-animate-css' },
    { href: '/theme/cool/meanmenu.css', id: 'cool-meanmenu-css' },
    { href: '/theme/cool/slick.min.css', id: 'cool-slick-css' },
    { href: '/theme/cool/style.css', id: 'cool-theme-css' },
    { href: '/theme/cool/responsive.css', id: 'cool-responsive-css' }
  ]

  cssFiles.forEach(css => {
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = css.href
    link.id = css.id
    document.head.appendChild(link)
  })

  initScrollOptimization()
  initAnimations()
})

// 组件卸载时清理
onUnmounted(() => {
  cleanupScrollOptimization()
  cleanupAnimations()

  // 清理动态加载的CSS
  const cssIds = [
    'cool-bootstrap-css',
    'cool-animate-css',
    'cool-meanmenu-css',
    'cool-slick-css',
    'cool-theme-css',
    'cool-responsive-css'
  ]

  cssIds.forEach(id => {
    const link = document.getElementById(id)
    if (link) {
      document.head.removeChild(link)
    }
  })

  // console.log('✅ Cool主题已清理')
})
</script>

<style scoped>
.cool-theme {
  /* Cool主题容器样式 */
  width: 100%;
  max-width: 100vw;
  min-height: 100vh;
  overflow-x: hidden;
  overflow-x: clip;
  padding-bottom: env(safe-area-inset-bottom, 0px);
  
  /* 字体设置 */
  font-family: 'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  
  /* 滚动优化 */
  scroll-behavior: smooth;
  -webkit-overflow-scrolling: touch;
  
  /* 硬件加速 */
  transform: translateZ(0);
  will-change: scroll-position;
}

/* 确保主题样式完全隔离 */
.cool-theme * {
  box-sizing: border-box;
}
</style>
