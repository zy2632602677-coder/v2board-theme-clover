<!-- Zujike主题 - 首屏3D区域组件 -->
<template>
  <article class="zujike-hero step-1" ref="heroRef">
    <div class="step-1-in">
      <div id="zujike-3d-container" ref="container3D" :style="stageTilt">
        <!-- 头部导航 -->
        <header>
          <div class="layout">
            <h1>
              <img
                v-if="logoInfo.isImage"
                :src="logoInfo.imageUrl"
                :alt="appName"
                :style="{ height: `${logoInfo.size}px`, width: 'auto', maxWidth: '180px', verticalAlign: 'middle' }"
              />
              <template v-else>{{ appName }}</template>
            </h1>
            <nav>
              <!-- Language Toggle - 放在最左侧 -->
              <LanguageToggle variant="outline" size="icon" type="dropdown" theme="zujike" />
              <a href="/" class="nav-button">{{ tString('zujike.navigation.home') }}</a>
              <a @click.prevent="handleLoginButton" class="login-link cursor-pointer">{{ isUserLoggedIn ? tString('zujike.navigation.userCenter') : tString('zujike.navigation.login') }}</a>
            </nav>
          </div>
        </header>

        <!-- 背景元素 -->
        <i class="bg"></i>
        <i class="hr"></i>

        <!-- 简笔星球铺满首屏，跟手在内层，呼吸在外壳 -->
        <div class="shell-box">
          <i class="shell-shadow"></i>
          <i class="shell">
            <span>
              <span class="planet-tilt" :style="planetTilt">
                <PlanetSketch />
              </span>
            </span>
          </i>
        </div>

        <div class="hero-copy">
          <h2>
            <span class="title-depth">
              <span class="line line-1">
                {{ tString('zujike.hero.title.line1.prefix') }}<span class="moji-1">{{ tString('zujike.hero.title.line1.highlight') }}</span>{{ tString('zujike.hero.title.line1.suffix') }}
              </span>
              <span class="line line-2">{{ tString('zujike.hero.title.line2') }}</span>
            </span>
          </h2>
          <a @click.prevent="goToRegister" class="link-reg cursor-pointer">{{ tString('zujike.hero.startButton') }}</a>
        </div>

        <!-- 光效 -->
        <i class="light"></i>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { use3DEffect } from '../composables/use3DEffect'
import { useDeviceOrientation } from '../composables/useDeviceOrientation'
import { getGlobalConfig, getLogoConfig, type AppConfig } from '@/utils/configLoader'
import { useAuthStore } from '@/stores/auth'
// {{ AURA-X: Add - Zujike主题多语言支持. Confirmed via zhi___(ID:1737033400). }}
import { useGlobalI18n } from '@/i18n'
// {{ AURA-X: Add - 语言切换组件. Confirmed via zhi___(ID:1737033500). }}
import LanguageToggle from '@/components/ui/LanguageToggle.vue'
import PlanetSketch from './PlanetSketch.vue'

// 3D容器引用
const heroRef = ref<HTMLElement>()
const container3D = ref<HTMLElement>()

// 3D效果
const { rotateX, rotateY, isMouseTracking, startMouseTracking, stopMouseTracking, disableMouseTracking } = use3DEffect(container3D)

const tiltTransition = computed(() => (isMouseTracking.value ? 'none' : 'transform 0.3s ease'))

// 整页只轻轻带一点，导航和按钮不跟着甩
const stageTilt = computed(() => ({
  transform: `rotateX(${rotateX.value * 0.16}deg) rotateY(${rotateY.value * 0.16}deg)`,
  transition: tiltTransition.value
}))

// 星球自转约 2.6 倍并整体平移，看起来是整颗球在屏上滚
const planetTilt = computed(() => ({
  transform: `rotateX(${rotateX.value * 2.6}deg) rotateY(${rotateY.value * 2.6}deg) translateX(${rotateY.value * 10}px)`,
  transition: tiltTransition.value
}))
const { startOrientationTracking, stopOrientationTracking } = useDeviceOrientation(
  container3D,
  disableMouseTracking // 当设备方向激活时禁用鼠标跟踪
)

// {{ AURA-X: Add - Zujike主题多语言支持. Confirmed via zhi___(ID:1737033400). }}
// 多语言支持
const { tString } = useGlobalI18n()

// 路由和认证
const router = useRouter()
const authStore = useAuthStore()

// 配置和用户信息 (从全局状态获取)
const config = ref<AppConfig | null>(null)

// 计算属性
const logoInfo = computed(() => getLogoConfig(config.value))
const appName = computed(() => logoInfo.value.text)
const isUserLoggedIn = computed(() => authStore.isAuthenticated)

// {{ AURA-X: Modify - 使用全局配置管理器，避免重复请求. Confirmed via zhi___(ID:1737569600). }}
// 加载配置
const loadConfig = async () => {
  try {
    config.value = await getGlobalConfig()
  } catch (error) {
    // console.error('Failed to load config:', error)
  }
}

// {{ AURA-X: Fix - 使用router.push实现路由跳转，避免页面刷新. Confirmed via zhi___(). }}
// 路由跳转函数
const handleLoginButton = () => {
  if (authStore.isAuthenticated) {
    router.push('/dashboard')
  } else {
    router.push('/login')
  }
}

const goToRegister = () => {
  router.push('/login?tab=register')
}

onMounted(async () => {
  // 加载配置
  await loadConfig()

  // 启动3D效果
  startMouseTracking()
  startOrientationTracking()
})

onUnmounted(() => {
  stopMouseTracking()
  stopOrientationTracking()
})
</script>

<style scoped>
/* 基础样式 - 将在后续步骤中完善 */
.zujike-hero {
  height: max(100vh, 960px);
  min-height: 960px;
  perspective: 1200px;
  transform-style: preserve-3d;
  position: relative;
  overflow: hidden; /* 裁切背景斜切装饰防止覆盖下方区域，语言弹窗已 Teleport 至 body 不受影响 */
  pointer-events: none;
  background:
    radial-gradient(ellipse 90% 70% at 50% 110%, rgba(28, 27, 25, 0.07), transparent 46%),
    radial-gradient(ellipse 55% 45% at 24% 38%, rgba(255, 250, 244, 0.95), transparent 62%),
    radial-gradient(ellipse 42% 36% at 78% 16%, rgba(196, 165, 116, 0.18), transparent 68%),
    linear-gradient(180deg, #f6f1ea 0%, #efe8de 58%, #e6dfd4 100%);
  color: #1c1b19;
}

.zujike-hero * {
  transform-style: preserve-3d;
}

/* 排除语言下拉框，不应用3D样式 */
.zujike-hero :deep(.language-dropdown),
.zujike-hero :deep(.language-dropdown) * {
  transform-style: flat !important;
  transform: none !important;
}

.zujike-hero a {
  pointer-events: auto;
  display: inline-block;
  color: #1c1b19;
  padding: 0 0.5em;
}

/* 语言切换按钮样式 */
.zujike-hero :deep(.language-trigger),
.zujike-hero :deep(.language-dropdown),
.zujike-hero :deep(.language-toggle),
.zujike-hero :deep(button) {
  pointer-events: auto !important;
}


/* 确保LanguageToggle组件可点击 */
header nav :deep(.language-trigger),
header nav :deep(button) {
  pointer-events: auto !important;
}

/* 确保整个LanguageToggle组件区域可点击 */
header nav > * {
  pointer-events: auto;
}

/* 语言切换按钮位置与图标绝对居中 */
header nav :deep(.language-trigger) {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  vertical-align: middle;
  padding: 0 !important;
  line-height: 1 !important;
  height: 40px;
  width: 40px;
  transition: all 0.25s ease;
}

/* 确保LanguageToggle组件与导航元素在同一行 */
header nav > * {
  display: inline-block;
  vertical-align: middle;
}

.step-1-in {
  animation: hero-in 1s;
}

#zujike-3d-container {
  height: max(100vh, 960px);
  min-height: 960px;
  transform: rotateY(10deg) rotateZ(0);
  transform-origin: 50% 50%;
}

/* 头部导航样式 */
header {
  position: relative;
  z-index: 3;
  line-height: 40px;
  padding: 36px 0;
  overflow: visible; /* 允许下拉菜单显示，不裁剪子元素 */
  animation: fade-in-top 0.3s ease;
}

.layout {
  width: 1120px;
  margin: auto;
  overflow: visible; /* 确保下拉菜单不被裁剪 */
}

header h1 {
  float: left;
  font-size: 15px;
  width: auto;
  height: auto;
  line-height: 40px;
  font-weight: 500;
  letter-spacing: 0.14em;
}

header nav {
  float: right;
  padding: 20px;
}

header nav a {
  display: inline-block;
  color: #1c1b19;
  padding: 0 0.5em;
  text-decoration: none;
}

/* 首页按钮样式 - 与登录按钮相同 */
header nav a.nav-button {
  margin-left: 1em;
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.16);
  border-radius: 980px;
  font-weight: 500;
  transition: background 0.3s ease, color 0.3s ease;
}

header nav a.nav-button:hover {
  background: #1c1b19;
  color: #fff;
}

/* 登录按钮样式 */
header nav a.login-link {
  margin-left: 1em;
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.16);
  border-radius: 980px;
  font-weight: 500;
  transition: background 0.3s ease, color 0.3s ease;
}

header nav a.login-link:hover {
  background: #1c1b19;
  color: #fff;
}

.hero-copy {
  position: absolute;
  left: 50%;
  top: 48%;
  z-index: 2;
  width: min(960px, 92vw);
  transform: translate(-50%, -50%);
  text-align: center;
  pointer-events: none;
}

/* 主标题浮在星球中心 */
h2 {
  position: relative;
  left: auto;
  top: auto;
  margin: 0;
  width: auto;
  font-size: 104px;
  line-height: 1.02;
  font-weight: 600;
  letter-spacing: -0.055em;
  color: #1c1b19;
  transform: none;
  animation: none;
  pointer-events: none;
}

.title-depth {
  display: block;
  transform: translateZ(80px);
  animation: title-in 1.3s;
}

h2 .line {
  display: block;
  position: relative;
  background: none;
  width: auto;
  height: auto;
}

h2 .line-1 {
  color: #1c1b19;
}

h2 .line-1 .moji-1 {
  position: relative;
  display: inline;
  width: auto;
  height: auto;
  background: none;
  color: #8d7355;
  font-style: normal;
  transform: translateZ(50px);
}

h2 .line-2 {
  margin-top: 18px;
  font-size: 22px;
  font-weight: 400;
  letter-spacing: 0.06em;
  color: #6f6a63;
}

/* 背景和装饰元素 */
.bg {
  position: absolute;
  top: 0;
  left: 50%;
  margin-left: -500px;
  width: 1128px;
  height: 821px;
  background:
    radial-gradient(circle at 32% 42%, rgba(141, 115, 85, 0.16), transparent 46%),
    radial-gradient(circle at 68% 30%, rgba(255, 248, 240, 0.7), transparent 38%);
  transform: translateZ(-300px) scale(1.2);
}

.hr {
  position: absolute;
  top: 420px;
  left: 50%;
  margin-left: -2000px;
  width: 4000px;
  height: 1360px;
  background: url('../assets/zujike/icons/step-1.svg') 50% 50% no-repeat;
  background-size: cover;
  pointer-events: none;
}

/* 3D贝壳动画 */
.shell-box {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: 1;
  width: min(150vmax, 2200px);
  height: min(150vmax, 2200px);
  margin: 0;
  transform: translate(-50%, -50%);
  animation: none;
  pointer-events: none;
}

.shell {
  position: absolute;
  inset: 0;
  animation: planet-breathe 7s ease-in-out infinite;
}

.shell span {
  display: block;
  width: 100%;
  height: 100%;
  background: none;
  transform: none;
}

.planet-tilt {
  display: block;
  width: 100%;
  height: 100%;
  transform-origin: 50% 50%;
  transform-style: preserve-3d;
}

.shell span :deep(svg) {
  width: 100%;
  height: 100%;
}

.shell-shadow {
  position: absolute;
  inset: 0;
  background: none;
  opacity: 1;
  transform: none;
}

.shell-shadow::after {
  content: '';
  position: absolute;
  left: 50%;
  top: 88%;
  width: 34%;
  height: 40px;
  transform: translateX(-50%);
  border-radius: 50%;
  background: rgba(28, 27, 25, 0.1);
  filter: blur(18px);
}

/* 光效 */
.light {
  position: absolute;
  top: 170px;
  left: 50%;
  width: 470px;
  height: 470px;
  margin-left: -235px;
  background: radial-gradient(circle, rgba(255, 248, 240, 0.78) 0%, rgba(196, 165, 116, 0.1) 42%, rgba(196, 165, 116, 0) 70%);
  transform: translateZ(820px);
  pointer-events: none;
}

/* 注册按钮样式 */
.link-reg {
  position: relative;
  top: auto;
  left: auto;
  display: inline-block;
  margin: 36px 0 0;
  padding: 0 28px;
  font-size: 17px;
  line-height: 48px;
  font-weight: 500;
  color: #fff;
  background: #1c1b19;
  border-radius: 980px;
  transform: translateZ(150px);
  transition: transform 0.3s ease, background 0.3s ease, color 0.3s ease;
  animation: opacity-in 3s;
  text-decoration: none;
}

.link-reg:hover {
  background: #3a342c;
  color: #fff;
  transform: translateZ(180px);
}

/* 动画定义 */
@keyframes hero-in {
  from {
    transform: translateY(-500px);
  }
  to {
    transform: translateY(0);
  }
}

@keyframes fade-in-top {
  0% {
    opacity: 0;
    transform: translateY(-100px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes title-in {
  from, 50% {
    transform: translateZ(2000px);
  }
}

@keyframes opacity-in {
  from, 50% {
    opacity: 0;
  }
  from {
    transform: translateZ(0);
  }
}

@keyframes planet-breathe {
  50% {
    transform: translateY(-8px);
  }
}

@keyframes shell-in {
  from, 30% {
    transform: translateX(-1000px) translateZ(200px) rotateY(-20deg) rotateZ(70deg);
  }
}
</style>
