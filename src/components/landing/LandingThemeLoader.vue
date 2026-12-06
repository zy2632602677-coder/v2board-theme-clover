<template>
  <div
    class="landing-theme-loader"
    :class="{ 'is-fullscreen': fullscreen }"
    :data-landing-theme="resolvedTheme || 'default'"
    role="status"
    aria-live="polite"
    aria-label="Loading"
  >
    <div class="ltl-stage">
      <div class="ltl-orbit" aria-hidden="true">
        <span class="ltl-ring ltl-ring-outer"></span>
        <span class="ltl-ring ltl-ring-inner"></span>
        <span class="ltl-core"></span>
      </div>
      <div v-if="siteName" class="ltl-brand">{{ siteName }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { normalizeLandingTheme } from '@/utils/landingThemeCache'

interface Props {
  theme?: string
  siteName?: string
  fullscreen?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  theme: '',
  siteName: '',
  fullscreen: true
})

const resolvedTheme = computed(() => normalizeLandingTheme(props.theme))
</script>

<style scoped>
/* 使用固定 px 尺寸，避免 Bootstrap 3 主题(html{font-size:10px})导致缩放异常 */
.landing-theme-loader {
  --ltl-bg: #f8fafc;
  --ltl-track: rgba(15, 23, 42, 0.08);
  --ltl-primary: #3b82f6;
  --ltl-secondary: #60a5fa;
  --ltl-core: #3b82f6;
  --ltl-text: rgba(15, 23, 42, 0.72);
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 100vh;
  background: var(--ltl-bg);
}

.landing-theme-loader.is-fullscreen {
  position: fixed;
  inset: 0;
  z-index: 9998;
}

@media (prefers-color-scheme: dark) {
  .landing-theme-loader[data-landing-theme="default"] {
    --ltl-bg: #0f172a;
    --ltl-track: rgba(255, 255, 255, 0.1);
    --ltl-primary: #60a5fa;
    --ltl-secondary: #93c5fd;
    --ltl-core: #60a5fa;
    --ltl-text: rgba(248, 250, 252, 0.72);
  }
}

/* Wukong：暖珊瑚红橙柔光 */
.landing-theme-loader[data-landing-theme="wukong"] {
  --ltl-bg: radial-gradient(circle at 50% 42%, #fff8f6 0%, #ffe8e2 100%);
  --ltl-track: rgba(255, 95, 109, 0.14);
  --ltl-primary: #ff5f6d;
  --ltl-secondary: #ffb270;
  --ltl-core: #ff5f6d;
  --ltl-text: rgba(136, 46, 56, 0.78);
}

/* Jobfolio：深邃黑金琥珀光纤 */
.landing-theme-loader[data-landing-theme="jobfolio"] {
  --ltl-bg: radial-gradient(circle at 50% 42%, #140c06 0%, #050507 65%);
  --ltl-track: rgba(255, 255, 255, 0.08);
  --ltl-primary: #f97316;
  --ltl-secondary: #fdba74;
  --ltl-core: #fb923c;
  --ltl-text: rgba(255, 237, 213, 0.78);
}

/* Cool：清透科技蓝绿 */
.landing-theme-loader[data-landing-theme="cool"] {
  --ltl-bg: radial-gradient(circle at 50% 42%, #ffffff 0%, #edf6ff 100%);
  --ltl-track: rgba(9, 132, 227, 0.12);
  --ltl-primary: #0984e3;
  --ltl-secondary: #44ce6f;
  --ltl-core: #0984e3;
  --ltl-text: rgba(14, 49, 76, 0.78);
}

/* Astra：赛博深紫青粉霓虹 */
.landing-theme-loader[data-landing-theme="astra"] {
  --ltl-bg: radial-gradient(circle at 50% 42%, #130b29 0%, #070614 68%);
  --ltl-track: rgba(32, 212, 255, 0.14);
  --ltl-primary: #20d4ff;
  --ltl-secondary: #c084fc;
  --ltl-core: #67e8f9;
  --ltl-text: rgba(224, 242, 254, 0.8);
}

/* Global-Proxy / Nebula：深空星轨蓝紫 */
.landing-theme-loader[data-landing-theme="global-proxy"] {
  --ltl-bg: radial-gradient(circle at 50% 42%, #101d3c 0%, #070d1f 68%);
  --ltl-track: rgba(96, 165, 250, 0.14);
  --ltl-primary: #3b82f6;
  --ltl-secondary: #a855f7;
  --ltl-core: #60a5fa;
  --ltl-text: rgba(226, 232, 240, 0.78);
}

/* Malio：清雅雾紫靛青 */
.landing-theme-loader[data-landing-theme="malio"] {
  --ltl-bg: radial-gradient(circle at 50% 42%, #ffffff 0%, #eef0ff 100%);
  --ltl-track: rgba(103, 119, 239, 0.14);
  --ltl-primary: #6777ef;
  --ltl-secondary: #a5b4fc;
  --ltl-core: #6777ef;
  --ltl-text: rgba(51, 65, 85, 0.78);
}

/* Zujike / 七号星球：清透淡灰基底，天青与电光靛紫双环点缀 */
.landing-theme-loader[data-landing-theme="zujike"] {
  --ltl-bg: linear-gradient(180deg, #f3f5f9 0%, #eef1f7 100%);
  --ltl-track: rgba(15, 23, 42, 0.08);
  --ltl-primary: #4f46e5;
  --ltl-secondary: #06b6d4;
  --ltl-core: #6366f1;
  --ltl-text: rgba(15, 23, 42, 0.78);
}

/* Logoisum：极简暗黑编辑风 */
.landing-theme-loader[data-landing-theme="logoisum"] {
  --ltl-bg: #09090b;
  --ltl-track: rgba(255, 255, 255, 0.1);
  --ltl-primary: #ffffff;
  --ltl-secondary: rgba(255, 255, 255, 0.45);
  --ltl-core: #ffffff;
  --ltl-text: rgba(255, 255, 255, 0.72);
}

.ltl-stage {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
}

.ltl-orbit {
  position: relative;
  width: 52px;
  height: 52px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ltl-ring {
  position: absolute;
  border-radius: 50%;
  border-style: solid;
  border-color: var(--ltl-track);
  box-sizing: border-box;
}

.ltl-ring-outer {
  inset: 0;
  border-width: 2.5px;
  border-top-color: var(--ltl-primary);
  border-right-color: var(--ltl-primary);
  animation: ltl-spin 0.95s cubic-bezier(0.55, 0.25, 0.45, 0.75) infinite;
}

.ltl-ring-inner {
  inset: 9px;
  border-width: 2px;
  border-bottom-color: var(--ltl-secondary);
  border-left-color: var(--ltl-secondary);
  animation: ltl-spin-reverse 1.35s linear infinite;
}

.ltl-core {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--ltl-core);
  animation: ltl-pulse 1.6s ease-in-out infinite;
}

.ltl-brand {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.16em;
  color: var(--ltl-text);
  max-width: 240px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@keyframes ltl-spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes ltl-spin-reverse {
  to {
    transform: rotate(-360deg);
  }
}

@keyframes ltl-pulse {
  0%, 100% {
    opacity: 0.55;
    transform: scale(0.82);
  }
  50% {
    opacity: 1;
    transform: scale(1.15);
  }
}

@media (prefers-reduced-motion: reduce) {
  .ltl-ring-outer,
  .ltl-ring-inner,
  .ltl-core {
    animation: none;
  }
}
</style>
