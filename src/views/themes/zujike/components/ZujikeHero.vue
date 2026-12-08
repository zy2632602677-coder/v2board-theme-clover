<!-- Zujike主题（七号星球专属定制）- 淡灰流光基底 + 无边界同层融合立体星球首屏 -->
<template>
  <article
    ref="heroRef"
    class="zujike-hero step-1"
    @pointermove="handleHeroPointerMove"
    @pointerleave="handleHeroPointerLeave"
  >
    <!-- 淡灰基底上的柔和多彩极光氛围层（与星球完全处于同一空间图层） -->
    <div class="hero-ambient" aria-hidden="true">
      <span class="ambient-orb ambient-cyan"></span>
      <span class="ambient-orb ambient-indigo"></span>
      <span class="ambient-orb ambient-rose"></span>
      <span class="ambient-orb ambient-emerald"></span>
    </div>

    <!-- 顶部通透导航栏 -->
    <header class="hero-header">
      <div class="hero-header-inner">
        <a href="/" class="brand-link">
          <img
            v-if="logoInfo.isImage"
            :src="logoInfo.imageUrl"
            :alt="appName"
            :style="{ height: `${logoInfo.size}px`, width: 'auto', maxWidth: '180px' }"
            class="brand-logo-img"
          />
          <template v-else>
            <img v-if="branding.emblemUrl" :src="branding.emblemUrl" alt="" class="brand-emblem" />
            <span class="brand-name">{{ appName }}</span>
            <span v-if="branding.badgeCode" class="brand-code">{{ branding.badgeCode }}</span>
          </template>
        </a>

        <nav class="hero-nav">
          <div class="nav-anchors">
            <button type="button" class="nav-anchor-link" @click="scrollToSection('.step-2')">
              {{ tString('zujike.techFeatures.title') }}
            </button>
            <button type="button" class="nav-anchor-link" @click="scrollToSection('.step-3')">
              {{ tString('zujike.pricing.title') }}
            </button>
            <button type="button" class="nav-anchor-link" @click="scrollToSection('.step-4')">
              {{ tString('zujike.defense.title') }}
            </button>
          </div>

          <div class="nav-actions">
            <LanguageToggle variant="outline" size="icon" type="dropdown" theme="zujike" />
            <a
              class="nav-cta-pill cursor-pointer"
              @click.prevent="handleLoginButton"
            >
              {{ isUserLoggedIn ? tString('zujike.navigation.userCenter') : tString('zujike.navigation.login') }}
            </a>
          </div>
        </nav>
      </div>
    </header>

    <!-- 主体：左栏通透编辑排版 + 右侧无边界同层悬浮 3D 七号星球 -->
    <div class="hero-stage">
      <!-- 左侧文案区 -->
      <div class="hero-narrative">
        <div class="eyebrow-badge">
          <span class="eyebrow-dot"></span>
          <template v-if="branding.badgeCode">
            <span class="eyebrow-code">{{ branding.badgeCode }}</span>
            <span class="eyebrow-sep">·</span>
          </template>
          <span class="eyebrow-label">{{ branding.badgeLabel || localizedCopy.eyebrow }}</span>
        </div>

        <h2 class="hero-title">
          <span class="title-main">
            <span class="title-accent">{{ branding.heroTitle || appName }}</span>
          </span>
          <span class="title-sub">{{ branding.heroSubtitle || tString('zujike.hero.title.line2') }}</span>
        </h2>

        <p class="hero-description">
          {{ branding.heroDescription || localizedCopy.description }}
        </p>

        <div class="hero-cta-group">
          <a class="btn-primary-orbital cursor-pointer" @click.prevent="goToStart">
            <span>{{ isUserLoggedIn ? tString('zujike.navigation.userCenter') : tString('zujike.hero.startButton') }}</span>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M5 12h14" />
              <path d="M13 5l7 7-7 7" />
            </svg>
          </a>

          <button type="button" class="btn-secondary-orbital" @click="scrollToSection('.step-3')">
            {{ localizedCopy.explorePlans }}
          </button>
        </div>

        <!-- 底部多彩点缀技术指标栏 -->
        <div class="hero-telemetry-metrics">
          <div
            v-for="(metric, index) in heroMetrics"
            :key="`${index}-${metric.value}`"
            class="metric-item"
          >
            <div class="metric-top">
              <span class="metric-dot" :class="`metric-dot-${index + 1}`"></span>
              <span class="metric-value">{{ metric.value }}</span>
            </div>
            <span class="metric-label">{{ metric.label }}</span>
          </div>
        </div>
      </div>

      <!-- 右侧无截断大画幅星球悬浮区 -->
      <div class="hero-planet-column">
        <div class="planet-seamless-bleed">
          <PlanetSketch
            :pointer-x="pointerX"
            :pointer-y="pointerY"
            @longitude-change="handleLongitudeChange"
          />
        </div>

        <!-- 轻盈毛玻璃经度遥测胶囊 -->
        <div class="orbital-telemetry-pill" aria-hidden="true">
          <span class="telemetry-live-dot"></span>
          <span class="telemetry-coords">{{ branding.orbitCode ? `${branding.orbitCode} · ` : '' }}{{ formattedLongitude }}</span>
          <span class="telemetry-divider"></span>
          <span class="telemetry-hint">{{ localizedCopy.rotateHint }}</span>
        </div>
      </div>
    </div>

    <!-- 底部无痕渐变衔接至第二屏淡灰底色 -->
    <div class="hero-bottom-fade" aria-hidden="true"></div>
  </article>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, defineAsyncComponent } from 'vue'
import { useRouter } from 'vue-router'
import { getGlobalConfig, getLogoConfig, getLandingBrandingConfig, type AppConfig } from '@/utils/configLoader'
import { fetchGuestStats, type GuestStatsData } from '@/utils/guestStats'
import { useAuthStore } from '@/stores/auth'
import { useGlobalI18n } from '@/i18n'
import LanguageToggle from '@/components/ui/LanguageToggle.vue'
const PlanetSketch = defineAsyncComponent(() => import('./PlanetSketch.vue'))

interface HeroLocaleCopy {
  eyebrow: string
  description: string
  explorePlans: string
  rotateHint: string
  metrics: Array<{ value: string; label: string }>
}

const HERO_COPY_I18N: Record<string, HeroLocaleCopy> = {
  'zh-CN': {
    eyebrow: '全球星轨专线网络',
    description:
      '甄选全球低延迟骨干星轨节点，融合新一代全链路加密传输协议。每一次连接皆如行星公转般恒定、静谧而迅捷。',
    explorePlans: '查看订阅方案',
    rotateHint: '左右移动或拖拽旋转星球',
    metrics: [
      { value: '99.9%', label: '星轨恒定在线率' },
      { value: 'TLS 1.3', label: '全链路零日志加密' },
      { value: 'Global', label: '多地区低延迟专线' }
    ]
  },
  'zh-TW': {
    eyebrow: '全球星軌專線網路',
    description:
      '甄選全球低延遲骨幹星軌節點，融合新一代全鏈路加密傳輸協定。每一次連線皆如行星公轉般恆定、靜謐而迅捷。',
    explorePlans: '查看訂閱方案',
    rotateHint: '左右移動或拖曳旋轉星球',
    metrics: [
      { value: '99.9%', label: '星軌恆定在線率' },
      { value: 'TLS 1.3', label: '全鏈路零日誌加密' },
      { value: 'Global', label: '多地區低延遲專線' }
    ]
  },
  'en-US': {
    eyebrow: 'Orbital Relay Network',
    description:
      'Curated low-latency global backbone routes paired with next-generation encrypted protocols. Every connection orbits with quiet, unwavering precision.',
    explorePlans: 'Explore Plans',
    rotateHint: 'Move or drag to rotate planet',
    metrics: [
      { value: '99.9%', label: 'Orbital Uptime SLA' },
      { value: 'TLS 1.3', label: 'Zero-Log Encryption' },
      { value: 'Global', label: 'Low-Latency Backbone' }
    ]
  },
  'ja-JP': {
    eyebrow: 'グローバル軌道ネットワーク',
    description:
      '厳選された低遅延グローバル中継ノードと次世代暗号化プロトコルを融合。惑星の公転のように静かで揺るぎない接続体験を届けます。',
    explorePlans: 'プランを見る',
    rotateHint: 'マウス移動・ドラッグで回転',
    metrics: [
      { value: '99.9%', label: '安定稼働率' },
      { value: 'TLS 1.3', label: 'ノーログ暗号化通信' },
      { value: 'Global', label: '低遅延専用ルート' }
    ]
  },
  'ko-KR': {
    eyebrow: '글로벌 궤도 전용 네트워크',
    description:
      '엄선된 글로벌 저지연 백본 노드와 차세대 종단간 암호화 프로토콜의 결합. 행성의 공전처럼 흔들림 없고 정교한 연결을 제공합니다.',
    explorePlans: '요금제 보기',
    rotateHint: '마우스 이동·드래그로 행성 회전',
    metrics: [
      { value: '99.9%', label: '궤도 가동 안정성' },
      { value: 'TLS 1.3', label: '노로그 종단간 암호화' },
      { value: 'Global', label: '저지연 글로벌 전용선' }
    ]
  }
}

const heroRef = ref<HTMLElement>()
const pointerX = ref(0)
const pointerY = ref(0)
const currentLongitude = ref(30)

const { tString, currentLocale } = useGlobalI18n()
const router = useRouter()
const authStore = useAuthStore()
const config = ref<AppConfig | null>(null)
const guestStats = ref<GuestStatsData | null>(null)

const logoInfo = computed(() => getLogoConfig(config.value))
const branding = computed(() => getLandingBrandingConfig(config.value))
const appName = computed(() => logoInfo.value.text)
const isUserLoggedIn = computed(() => authStore.isAuthenticated)

const localizedCopy = computed<HeroLocaleCopy>(
  () => HERO_COPY_I18N[currentLocale.value] || HERO_COPY_I18N['zh-CN']
)

const heroMetrics = computed(() => {
  if (branding.value.heroMetrics.length > 0) {
    return branding.value.heroMetrics
  }
  const stats = guestStats.value
  const isEn = currentLocale.value === 'en-US'
  if (stats && stats.is_live_nodes) {
    return [
      {
        value: `${stats.total_nodes}+`,
        label: isEn ? 'Active Transit Nodes' : '全球可用专线节点'
      },
      {
        value: `${stats.total_countries}+`,
        label: isEn ? 'Covered Regions' : '实时覆盖国家/地区'
      },
      {
        value: stats.protocols.length > 0 ? stats.protocols.slice(0, 2).join(' / ') : 'TLS 1.3',
        label: isEn ? 'Zero-Log Encryption' : '全链路零日志加密'
      }
    ]
  }
  return localizedCopy.value.metrics
})

const formattedLongitude = computed(() => {
  const absVal = Math.abs(currentLongitude.value).toString().padStart(3, '0')
  const hemisphere = currentLongitude.value >= 0 ? 'E' : 'W'
  return `${absVal}° ${hemisphere}`
})

const handleLongitudeChange = (deg: number) => {
  currentLongitude.value = deg
}

const handleHeroPointerMove = (event: PointerEvent) => {
  if (event.pointerType === 'touch') return
  const width = window.innerWidth || 1
  const height = window.innerHeight || 1
  pointerX.value = ((event.clientX / width) - 0.5) * 2
  pointerY.value = ((event.clientY / height) - 0.5) * 2
}

const handleHeroPointerLeave = () => {
  pointerX.value = 0
  pointerY.value = 0
}

const handleDeviceOrientation = (event: DeviceOrientationEvent) => {
  if (event.gamma === null || event.beta === null) return
  pointerX.value = Math.max(-1, Math.min(1, event.gamma / 35))
  pointerY.value = Math.max(-1, Math.min(1, (event.beta - 40) / 35))
}

const scrollToSection = (selector: string) => {
  const el = document.querySelector(`.zujike-theme ${selector}`) || document.querySelector(selector)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

const handleLoginButton = () => {
  if (authStore.isAuthenticated) {
    router.push('/dashboard')
  } else {
    router.push('/login')
  }
}

const goToStart = () => {
  if (authStore.isAuthenticated) {
    router.push('/dashboard')
  } else {
    router.push('/login?tab=register')
  }
}

const loadConfig = async () => {
  try {
    config.value = await getGlobalConfig()
  } catch {
    // 忽略读取异常
  }
}

onMounted(async () => {
  await Promise.all([
    loadConfig(),
    fetchGuestStats().then(data => {
      guestStats.value = data
    })
  ])
  if (typeof window !== 'undefined' && 'DeviceOrientationEvent' in window) {
    window.addEventListener('deviceorientation', handleDeviceOrientation, { passive: true })
  }
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('deviceorientation', handleDeviceOrientation)
  }
})
</script>

<style scoped>
/* 高级清透淡灰基底（Cool Alabaster Mist）+ 细腻多彩弥散光点缀 */
.zujike-hero {
  position: relative;
  width: 100%;
  max-width: 100%;
  min-height: 100vh;
  min-height: 100svh;
  height: auto;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow-x: hidden;
  overflow-x: clip;
  overflow-y: visible;
  pointer-events: auto;
  color: #0f172a;
  background: linear-gradient(180deg, #f3f5f9 0%, #f5f7fb 62%, #f7f8fc 100%);
}

.zujike-hero,
.zujike-hero * {
  transform-style: flat;
}

/* 柔和弥散极光背景球（点缀丰富而克制的青、靛、紫粉、翠绿光晕） */
.hero-ambient {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
}

.ambient-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(88px);
  will-change: transform;
}

.ambient-cyan {
  top: 6%;
  right: 8%;
  width: 44vw;
  height: 44vw;
  max-width: 640px;
  max-height: 640px;
  background: radial-gradient(circle, rgba(56, 189, 248, 0.16) 0%, transparent 72%);
}

.ambient-indigo {
  top: 26%;
  right: -6%;
  width: 46vw;
  height: 46vw;
  max-width: 680px;
  max-height: 680px;
  background: radial-gradient(circle, rgba(14, 165, 233, 0.12) 0%, transparent 72%);
}

.ambient-rose {
  top: -10%;
  left: 14%;
  width: 38vw;
  height: 38vw;
  max-width: 540px;
  max-height: 540px;
  background: radial-gradient(circle, rgba(56, 189, 248, 0.09) 0%, rgba(20, 184, 166, 0.05) 50%, transparent 74%);
}

.ambient-emerald {
  bottom: 4%;
  left: -6%;
  width: 34vw;
  height: 34vw;
  max-width: 480px;
  max-height: 480px;
  background: radial-gradient(circle, rgba(52, 211, 153, 0.10) 0%, transparent 72%);
}

/* ==================== 顶栏导航 ==================== */
.hero-header {
  position: relative;
  z-index: 10;
  width: 100%;
  padding: 28px 40px 0;
  line-height: 1.4;
  overflow: visible;
  animation: hero-fade-down 0.65s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.hero-header-inner {
  max-width: 1280px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}

.brand-link {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 6px 0 !important;
  color: #0f172a !important;
  text-decoration: none;
  pointer-events: auto;
}

.brand-logo-img {
  display: block;
  object-fit: contain;
}

.brand-emblem {
  display: block;
  height: 48px;
  width: auto;
  object-fit: contain;
}

.brand-name {
  font-size: 16px;
  font-weight: 650;
  letter-spacing: 0.1em;
  color: #0f172a;
}

.brand-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #0369a1;
  background: rgba(14, 165, 233, 0.10);
  border: 1px solid rgba(14, 165, 233, 0.22);
  padding: 2px 7px;
  border-radius: 999px;
}

.hero-nav {
  float: none !important;
  padding: 0 !important;
  display: flex;
  align-items: center;
  gap: 28px;
}

.nav-anchors {
  display: flex;
  align-items: center;
  gap: 6px;
}

.nav-anchor-link {
  appearance: none;
  border: none;
  background: transparent;
  color: #475569;
  font-size: 14px;
  font-weight: 500;
  padding: 8px 14px;
  border-radius: 999px;
  cursor: pointer;
  transition: color 0.22s ease, background 0.22s ease;
}

.nav-anchor-link:hover {
  color: #0f172a;
  background: rgba(15, 23, 42, 0.05);
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.nav-actions :deep(.language-trigger) {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  height: 38px;
  width: 38px;
  padding: 0 !important;
  border-radius: 999px;
  border: 1px solid rgba(15, 23, 42, 0.10);
  background: rgba(255, 255, 255, 0.72);
  backdrop-filter: blur(10px);
  color: #334155;
  transition: all 0.22s ease;
}

.nav-actions :deep(.language-trigger:hover) {
  background: #ffffff;
  border-color: rgba(99, 102, 241, 0.32);
  color: #0f172a;
}

.nav-cta-pill {
  display: inline-flex !important;
  align-items: center;
  justify-content: center;
  height: 38px;
  padding: 0 20px !important;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 500;
  color: #0f172a !important;
  background: rgba(255, 255, 255, 0.78);
  border: 1px solid rgba(15, 23, 42, 0.11);
  backdrop-filter: blur(10px);
  box-shadow: 0 4px 14px -6px rgba(15, 23, 42, 0.08);
  text-decoration: none;
  transition: all 0.25s ease;
}

.nav-cta-pill:hover {
  background: #0f172a;
  color: #ffffff !important;
  border-color: #0f172a;
}

/* ==================== 首屏双栏无界舞台 ==================== */
.hero-stage {
  position: relative;
  z-index: 2;
  flex: 1;
  width: 100%;
  max-width: 1280px;
  margin: 0 auto;
  padding: 18px 40px 44px;
  display: grid;
  grid-template-columns: minmax(0, 0.96fr) minmax(0, 1.18fr);
  align-items: center;
  gap: 16px;
}

/* 左栏品牌叙事排版 */
.hero-narrative {
  position: relative;
  z-index: 4;
  max-width: 550px;
  animation: hero-rise-in 0.85s cubic-bezier(0.22, 1, 0.36, 1) 0.08s both;
}

.eyebrow-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 15px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.84);
  border: 1px solid rgba(15, 23, 42, 0.08);
  box-shadow: 0 10px 26px -18px rgba(15, 23, 42, 0.16);
  backdrop-filter: blur(12px);
  margin-bottom: 26px;
}

.eyebrow-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #10b981;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.20);
  animation: dot-pulse 2.6s ease-in-out infinite;
}

.eyebrow-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: #0369a1;
}

.eyebrow-sep {
  color: rgba(15, 23, 42, 0.24);
  font-size: 12px;
}

.eyebrow-label {
  font-size: 12.5px;
  font-weight: 500;
  letter-spacing: 0.04em;
  color: #475569;
}

.hero-title {
  margin: 0;
  font-weight: 700;
  letter-spacing: -0.04em;
  color: #0f172a;
}

.title-main {
  display: block;
  font-size: clamp(50px, 5.4vw, 82px);
  line-height: 1.07;
  letter-spacing: -0.045em;
  color: #0f172a;
}

/* 克制高级的深海钢蓝—冰川青渐变点缀“七号”，彻底去除突兀紫色 */
.title-accent {
  background: linear-gradient(135deg, #1e3a8a 0%, #0369a1 52%, #0d9488 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.title-sub {
  display: block;
  margin-top: 16px;
  font-size: clamp(22px, 2.1vw, 30px);
  line-height: 1.32;
  font-weight: 500;
  letter-spacing: 0.01em;
  color: #334155;
}

.hero-description {
  margin: 22px 0 0;
  max-width: 480px;
  font-size: 16px;
  line-height: 1.78;
  font-weight: 400;
  color: #64748b;
}

.hero-cta-group {
  margin-top: 36px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
}

.btn-primary-orbital {
  display: inline-flex !important;
  align-items: center;
  justify-content: center;
  gap: 10px;
  height: 52px;
  padding: 0 30px !important;
  border-radius: 999px;
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 65%, #0f304d 100%);
  color: #ffffff !important;
  font-size: 15.5px;
  font-weight: 500;
  letter-spacing: 0.02em;
  text-decoration: none;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.18),
    0 18px 34px -14px rgba(15, 23, 42, 0.34);
  transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.24s ease, filter 0.24s ease;
}

.btn-primary-orbital:hover {
  transform: translateY(-2px);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.24),
    0 22px 40px -14px rgba(15, 23, 42, 0.44);
  filter: brightness(1.08);
}

.btn-primary-orbital svg {
  transition: transform 0.24s ease;
}

.btn-primary-orbital:hover svg {
  transform: translateX(3px);
}

.btn-secondary-orbital {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 52px;
  padding: 0 26px;
  border-radius: 999px;
  border: 1px solid rgba(15, 23, 42, 0.11);
  background: rgba(255, 255, 255, 0.78);
  backdrop-filter: blur(12px);
  color: #0f172a;
  font-size: 15px;
  font-weight: 500;
  box-shadow: 0 8px 22px -14px rgba(15, 23, 42, 0.12);
  cursor: pointer;
  transition: all 0.24s ease;
}

.btn-secondary-orbital:hover {
  background: #ffffff;
  border-color: rgba(3, 105, 161, 0.28);
  color: #0369a1;
  transform: translateY(-2px);
}

/* 左下角三色宝石点缀遥测指标栏 */
.hero-telemetry-metrics {
  margin-top: 48px;
  padding-top: 26px;
  border-top: 1px solid rgba(15, 23, 42, 0.08);
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
}

.metric-item {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.metric-top {
  display: flex;
  align-items: center;
  gap: 7px;
}

.metric-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
}

.metric-dot-1 {
  background: #10b981;
  box-shadow: 0 0 8px rgba(16, 185, 129, 0.45);
}

.metric-dot-2 {
  background: #0284c7;
  box-shadow: 0 0 8px rgba(2, 132, 199, 0.42);
}

.metric-dot-3 {
  background: #f59e0b;
  box-shadow: 0 0 8px rgba(245, 158, 11, 0.42);
}

.metric-value {
  font-size: 21px;
  line-height: 1.2;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: #0f172a;
}

.metric-label {
  font-size: 12.5px;
  line-height: 1.4;
  color: #64748b;
}

/* ==================== 右侧无边界同层悬浮星球区 ==================== */
.hero-planet-column {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  overflow: visible;
}

/* 超宽无裁切外溢画布层：让行星环、光晕与伴星自由舒展，无任何方框或切边 */
.planet-seamless-bleed {
  position: relative;
  width: clamp(500px, 56vw, 820px);
  aspect-ratio: 1.06 / 1;
  margin: -36px -72px -28px -32px;
  overflow: visible;
}

.orbital-telemetry-pill {
  position: relative;
  z-index: 4;
  margin-top: -12px;
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 7px 16px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.78);
  border: 1px solid rgba(15, 23, 42, 0.08);
  backdrop-filter: blur(12px);
  box-shadow: 0 10px 26px -16px rgba(15, 23, 42, 0.14);
  white-space: nowrap;
  pointer-events: none;
}

.telemetry-live-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #0d9488;
  box-shadow: 0 0 8px rgba(13, 148, 136, 0.55);
}

.telemetry-coords {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: #0369a1;
}

.telemetry-divider {
  width: 1px;
  height: 11px;
  background: rgba(15, 23, 42, 0.12);
}

.telemetry-hint {
  font-size: 12px;
  color: #64748b;
}

.hero-bottom-fade {
  position: relative;
  z-index: 1;
  height: 36px;
  background: linear-gradient(180deg, rgba(247, 248, 252, 0) 0%, #f7f8fc 100%);
  pointer-events: none;
}

/* ==================== 入场与呼吸动效 ==================== */
@keyframes hero-fade-down {
  from {
    opacity: 0;
    transform: translateY(-16px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes hero-rise-in {
  from {
    opacity: 0;
    transform: translateY(22px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes dot-pulse {
  0%, 100% {
    opacity: 0.75;
    transform: scale(0.92);
  }
  50% {
    opacity: 1;
    transform: scale(1.12);
  }
}

/* ==================== 响应式平板与移动端适配 ==================== */
@media (max-width: 1080px) {
  .hero-header {
    padding: 22px 24px 0;
  }

  .nav-anchors {
    display: none;
  }

  .hero-stage {
    grid-template-columns: minmax(0, 1fr);
    text-align: center;
    padding: 16px 24px 40px;
    gap: 8px;
  }

  .hero-narrative {
    margin: 0 auto;
    min-width: 0;
    width: 100%;
    max-width: 600px;
    order: 2;
  }

  .hero-description {
    margin-left: auto;
    margin-right: auto;
  }

  .hero-cta-group {
    justify-content: center;
  }

  .metric-top {
    justify-content: center;
  }

  .hero-planet-column {
    order: 1;
    min-width: 0;
    width: 100%;
    max-width: 100%;
  }

  .planet-seamless-bleed {
    width: min(100%, 500px);
    margin: -12px auto -10px;
  }
}

@media (max-width: 640px) {
  .hero-header {
    padding: calc(14px + env(safe-area-inset-top, 0px)) 16px 0;
  }

  .hero-header-inner {
    gap: 10px;
  }

  .brand-link {
    gap: 8px;
    min-width: 0;
  }

  .brand-emblem {
    height: 36px;
  }

  .brand-name {
    font-size: 14.5px;
    letter-spacing: 0.06em;
    white-space: nowrap;
  }

  .nav-actions {
    gap: 8px;
    flex-shrink: 0;
  }

  .nav-cta-pill {
    height: 36px;
    padding: 0 15px !important;
    font-size: 13.5px;
    white-space: nowrap;
  }

  .hero-stage {
    padding: 6px 16px calc(32px + env(safe-area-inset-bottom, 0px));
  }

  .planet-seamless-bleed {
    width: min(100%, 320px);
    margin: -4px auto -8px;
  }

  .orbital-telemetry-pill {
    max-width: 100%;
    padding: 6px 12px;
    white-space: normal;
    text-align: center;
  }

  .eyebrow-badge {
    max-width: 100%;
    flex-wrap: wrap;
    justify-content: center;
    margin-bottom: 16px;
    padding: 5px 12px;
  }

  .title-main {
    font-size: clamp(32px, 9.2vw, 42px);
    word-break: break-word;
  }

  .title-sub {
    font-size: clamp(17px, 4.8vw, 19px);
    margin-top: 10px;
  }

  .hero-description {
    font-size: 14px;
    line-height: 1.7;
    margin-top: 14px;
  }

  .hero-cta-group {
    margin-top: 22px;
    flex-direction: column;
    width: 100%;
    gap: 10px;
  }

  .btn-primary-orbital,
  .btn-secondary-orbital {
    width: 100%;
    max-width: 100%;
    height: 48px;
  }

  .hero-telemetry-metrics {
    margin-top: 26px;
    padding-top: 18px;
    gap: 8px;
  }

  .metric-item {
    min-width: 0;
  }

  .metric-value {
    font-size: 16px;
  }

  .metric-label {
    font-size: 11px;
    word-break: break-word;
  }

  .telemetry-coords,
  .telemetry-divider {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero-header,
  .hero-narrative,
  .eyebrow-dot {
    animation: none;
  }
}
</style>
