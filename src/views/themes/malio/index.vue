<!-- V2Board Theme NexGen - Malio主题落地页 -->
<!-- 基于SSPanel-Metron malio主题的完整移植 -->
<template>
  <div class="malio-theme">
    <!-- 导航栏 -->
    <MalioNavbar />
    
    <!-- Hero主区域 -->
    <MalioHero />
    
    <!-- 统计展示区域 -->
    <MalioCallout />
    
    <!-- 功能特色区域 -->
    <MalioFeatures />
    
    <!-- 产品展示区域 -->
    <MalioSections />
    
    <!-- 套餐价格区域 -->
    <MalioPricing />
    
    <!-- 用户评价区域 -->
    <MalioReviews />
    
    <!-- CTA行动区域 -->
    <MalioCTA />
    
    <!-- 联系支持区域 -->
    <MalioSupport />
    
    <!-- 页脚区域 -->
    <MalioFooter />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import MalioNavbar from './components/MalioNavbar.vue'
import MalioHero from './components/MalioHero.vue'
import MalioCallout from './components/MalioCallout.vue'
import MalioFeatures from './components/MalioFeatures.vue'
import MalioSections from './components/MalioSections.vue'
import MalioPricing from './components/MalioPricing.vue'
import MalioReviews from './components/MalioReviews.vue'
import MalioCTA from './components/MalioCTA.vue'
import MalioSupport from './components/MalioSupport.vue'
import MalioFooter from './components/MalioFooter.vue'

// 导入Malio主题样式
import './assets/css/malio-base.css'
import './assets/css/malio-components.css'
import './assets/css/malio-responsive.css'

// {{ AURA-X: Fix - 追踪动态加载的CSS，以便在组件卸载时移除. Confirmed via zhi___(). }}
// 存储动态加载的CSS link元素
const loadedCSSLinks = ref<HTMLLinkElement[]>([])

onMounted(() => {
  // 初始化主题
  document.body.classList.add('malio-theme-body')

  // 加载外部资源
  loadExternalResources()
})

// {{ AURA-X: Fix - 组件卸载时移除动态加载的CSS和body类名，避免污染其他页面. Confirmed via zhi___(). }}
onUnmounted(() => {
  // 移除body类名
  document.body.classList.remove('malio-theme-body')
  
  // 移除所有动态加载的CSS文件
  loadedCSSLinks.value.forEach(link => {
    if (link.parentNode) {
      link.parentNode.removeChild(link)
    }
  })
  loadedCSSLinks.value = []
})

// 加载主题样式资源（优先使用本地静态文件，避免外部 CDN 不可达导致布局错位）
const loadExternalResources = () => {
  // 加载本地 Bootstrap 4.1.3
  if (!document.querySelector('link[href*="/theme/malio/index/css/bootstrap.min.css"]')) {
    const bootstrapLink = document.createElement('link')
    bootstrapLink.rel = 'stylesheet'
    bootstrapLink.href = '/theme/malio/index/css/bootstrap.min.css'
    bootstrapLink.setAttribute('data-malio-theme', 'true')
    document.head.appendChild(bootstrapLink)
    loadedCSSLinks.value.push(bootstrapLink)
  }

  // 加载 FontAwesome 5.8.2（本地目录缺少 webfonts 字体文件，使用 CDN 确保图标完整显示）
  if (!document.querySelector('link[href*="fontawesome-free@5.8.2"]')) {
    const faLink = document.createElement('link')
    faLink.rel = 'stylesheet'
    faLink.href = 'https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@5.8.2/css/all.min.css'
    faLink.setAttribute('data-malio-theme', 'true')
    document.head.appendChild(faLink)
    loadedCSSLinks.value.push(faLink)
  }

  // 加载 Swiper 4.5.0
  if (!document.querySelector('link[href*="swiper@4.5.0"]')) {
    const swiperLink = document.createElement('link')
    swiperLink.rel = 'stylesheet'
    swiperLink.href = 'https://cdn.jsdelivr.net/npm/swiper@4.5.0/dist/css/swiper.min.css'
    swiperLink.setAttribute('data-malio-theme', 'true')
    document.head.appendChild(swiperLink)
    loadedCSSLinks.value.push(swiperLink)
  }
}
</script>

<style scoped>
.malio-theme {
  /* Malio主题全局样式 */
  width: 100%;
  max-width: 100vw;
  overflow-x: hidden;
  overflow-x: clip;
  padding-bottom: env(safe-area-inset-bottom, 0px);
  font-family: 'Nunito', sans-serif;
  color: #000;
  background-color: #fff;
  
  /* 文本渲染优化 */
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* 全局字体定义 */
:global(.malio-theme-body) {
  font-family: 'Nunito', sans-serif;
}
</style>
