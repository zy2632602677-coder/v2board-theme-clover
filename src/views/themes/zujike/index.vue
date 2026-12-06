<!-- V2Board Theme NexGen - Zujike主题落地页 -->
<!-- 基于SSPanel-Metron zujike主题的完整移植 -->
<template>
  <div class="zujike-theme" :step="currentStep">
    <!-- 首屏3D区域 -->
    <ZujikeHero />
    
    <!-- 技术优势区域 -->
    <ZujikeTechFeatures />
    
    <!-- 服务购买区域 -->
    <ZujikePricing />
    
    <!-- 硬件高防区域 -->
    <ZujikeDefense />
    
    <!-- 页脚区域 -->
    <ZujikeFooter />
    
    <!-- 滚动提示 -->
    <div class="scroll-tip" :class="`tip-${currentStep}`">
      {{ tString('zujike.common.scrollTip') }}
    </div>
  </div>
</template>

<script setup lang="ts">
// {{ AURA-X: Fix - 移除未使用的ref导入. Confirmed via zhi___(). }}
// import { ref } from 'vue'
import ZujikeHero from './components/ZujikeHero.vue'
import ZujikeTechFeatures from './components/ZujikeTechFeatures.vue'
import ZujikePricing from './components/ZujikePricing.vue'
import ZujikeDefense from './components/ZujikeDefense.vue'
import ZujikeFooter from './components/ZujikeFooter.vue'
import { useScrollStep } from './composables/useScrollStep'
// {{ AURA-X: Add - Zujike主题多语言支持. Confirmed via zhi___(ID:1737033400). }}
import { useGlobalI18n } from '@/i18n'

// 导入完整的Zujike样式
import './assets/zujike/zujike-base.css'
import './assets/zujike/zujike-animations.css'
import './assets/zujike/zujike-steps.css'
import './assets/zujike/zujike-states.css'

// {{ AURA-X: Add - Zujike主题多语言支持. Confirmed via zhi___(ID:1737033400). }}
// 多语言支持
const { tString } = useGlobalI18n()

// 滚动步骤控制
const { currentStep } = useScrollStep()
</script>

<style scoped>
.zujike-theme {
  /* Zujike主题全局样式 */
  overflow-x: hidden;
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'PingFang SC', 'Helvetica Neue', 'Microsoft YaHei', sans-serif;
  color: #1c1b19;
  font-size: 1.5em;
  line-height: 1.4;

  /* 全局3D设置 */
  transform-style: preserve-3d;

  /* 文本渲染优化 */
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;

  /* 背景色 */
  background: linear-gradient(180deg, #f6f1ea 0%, #e6dfd4 100%);
}

.scroll-tip {
  position: fixed;
  bottom: 2em;
  left: 50%;
  width: 120px;
  margin-left: -60px;
  color: #6f6a63;
  font-size: 24px;
  text-align: center;
  opacity: 0;
  transition: opacity 0.3s ease;
  pointer-events: none;
  animation: float 5s infinite;
}

.scroll-tip.tip-1,
.scroll-tip.tip-2,
.scroll-tip.tip-3 {
  opacity: 1;
  transition: opacity 3s ease;
}

@keyframes float {
  50% {
    transform: translateY(-4px);
  }
}

@media (max-height: 900px) {
  .scroll-tip {
    display: none;
  }
}
</style>
