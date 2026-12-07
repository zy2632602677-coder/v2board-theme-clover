<!-- V2Board Theme NexGen - Zujike主题落地页 -->
<!-- 基于SSPanel-Metron zujike主题的完整移植 -->
<template>
  <div class="zujike-theme" :step="currentStep">
    <!-- 顶部永久防失联入口滚动横幅 -->
    <PermanentDomainBanner />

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
    
    <!-- 首屏底部精致滚动引导 -->
    <div class="scroll-tip" :class="`tip-${currentStep}`" aria-hidden="true">
      <span class="scroll-tip-text">{{ tString('zujike.common.scrollTip') }}</span>
      <span class="scroll-tip-line"></span>
    </div>
  </div>
</template>

<script setup lang="ts">
// {{ AURA-X: Fix - 移除未使用的ref导入. Confirmed via zhi___(). }}
// import { ref } from 'vue'
import PermanentDomainBanner from '@/components/PermanentDomainBanner.vue'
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
  /* Zujike主题全局样式（淡灰高级流光色盘） */
  width: 100%;
  max-width: 100vw;
  overflow-x: hidden;
  overflow-x: clip;
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'PingFang SC', 'Helvetica Neue', 'Microsoft YaHei', sans-serif;
  color: #0f172a;
  font-size: 1.5em;
  line-height: 1.4;

  /* 文本渲染优化 */
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;

  /* 淡雅冷银灰背景色 */
  background: linear-gradient(180deg, #f3f5f9 0%, #eef1f7 100%);
}

.scroll-tip {
  position: fixed;
  bottom: 22px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 6;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  color: #64748b;
  font-size: 11.5px;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-align: center;
  opacity: 0;
  transition: opacity 0.4s ease;
  pointer-events: none;
}

.scroll-tip.tip-1 {
  opacity: 0.82;
}

.scroll-tip-line {
  width: 1.5px;
  height: 22px;
  background: linear-gradient(180deg, #6366f1 0%, rgba(6, 182, 212, 0) 100%);
  animation: float 2.4s ease-in-out infinite;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0);
    opacity: 0.55;
  }
  50% {
    transform: translateY(4px);
    opacity: 1;
  }
}

@media (max-height: 900px), (max-width: 768px) {
  .scroll-tip {
    display: none;
  }
}
</style>
