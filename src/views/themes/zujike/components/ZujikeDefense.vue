<!-- Zujike主题 - 端到端安全加密区域组件（淡灰基底 + 多彩安全徽章卡片） -->
<template>
  <article class="zujike-defense step-4">
    <div id="step4" class="defense-inner">
      <div class="content">
        <!-- 虹彩渐变安全加密盾牌徽章 -->
        <div class="security-badge" aria-hidden="true">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <path d="M9 12l2 2 4-4" />
          </svg>
        </div>

        <h3 class="ui-h ui-h-3">{{ tString('zujike.defense.headline') }}</h3>

        <div class="note">
          <p class="lead">{{ defenseLine1 }}</p>
          <p class="sub">{{ tString('zujike.defense.description.line2') }}</p>
        </div>

        <!-- 三大安全与畅联特性卡片 -->
        <div class="security-pillars">
          <div
            v-for="(item, index) in securityPillars"
            :key="item.tag"
            class="pillar-card"
            :class="`pillar-tone-${index + 1}`"
          >
            <span class="pillar-tag">{{ item.tag }}</span>
            <h4 class="pillar-title">{{ item.title }}</h4>
            <p class="pillar-desc">{{ item.desc }}</p>
          </div>
        </div>

        <button type="button" class="cta-button" @click="handleStartUsing">
          <span>{{ tString('zujike.defense.button') }}</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M5 12h14" />
            <path d="M13 5l7 7-7 7" />
          </svg>
        </button>

        <p class="platform-note">{{ tString('zujike.defense.note') }}</p>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useGlobalI18n } from '@/i18n'
import { fetchGuestStats, type GuestStatsData } from '@/utils/guestStats'

const router = useRouter()
const authStore = useAuthStore()
const { tString, currentLocale } = useGlobalI18n()
const guestStats = ref<GuestStatsData | null>(null)

const liveProtocolsText = computed(() => {
  const protos = guestStats.value?.is_live_nodes ? guestStats.value.protocols : []
  return protos.length > 0 ? protos.join(' / ') : ''
})

const defenseLine1 = computed(() => {
  if (!liveProtocolsText.value) {
    return tString('zujike.defense.description.line1')
  }
  return currentLocale.value === 'en-US'
    ? `Powered by TLS 1.3 and ${liveProtocolsText.value} encrypted transport protocols`
    : `采用 TLS 1.3 与 ${liveProtocolsText.value} 等新一代传输协议`
})

const PILLARS_I18N: Record<string, Array<{ tag: string; title: string; desc: string }>> = {
  'zh-CN': [
    { tag: 'PROTOCOL', title: '新一代加密协议', desc: '支持主流高速加密传输协议，低延迟且强抗干扰' },
    { tag: 'ZERO-LOG', title: '严格零日志策略', desc: '全程加密隧道传输，不记录任何浏览与连接日志' },
    { tag: 'MULTI-OS', title: '全平台一键订阅', desc: '兼容主流客户端与软路由，导入链接即可畅联' }
  ],
  'zh-TW': [
    { tag: 'PROTOCOL', title: '新一代加密協定', desc: '支援主流高速加密傳輸協定，低延遲且強抗干擾' },
    { tag: 'ZERO-LOG', title: '嚴格零日誌策略', desc: '全程加密隧道傳輸，不記錄任何瀏覽與連線日誌' },
    { tag: 'MULTI-OS', title: '全平台一鍵訂閱', desc: '相容主流用戶端與軟路由，匯入連結即可暢聯' }
  ],
  'en-US': [
    { tag: 'PROTOCOL', title: 'Next-Gen Protocols', desc: 'Modern encrypted protocols built for speed and resilience' },
    { tag: 'ZERO-LOG', title: 'Strict Zero-Log', desc: 'Encrypted end-to-end tunnels with zero activity tracking' },
    { tag: 'MULTI-OS', title: 'One-Click Sync', desc: 'Works seamlessly across desktop, mobile & router clients' }
  ],
  'ja-JP': [
    { tag: 'PROTOCOL', title: '次世代暗号化プロトコル', desc: '高速かつ安定した次世代暗号化プロトコルに対応' },
    { tag: 'ZERO-LOG', title: '厳格なノーログ方針', desc: '全通信を暗号化し、閲覧・接続履歴を一切保存しません' },
    { tag: 'MULTI-OS', title: '全端末ワンクリック対応', desc: '主要クライアントやルーターへURL一つで簡単登録' }
  ],
  'ko-KR': [
    { tag: 'PROTOCOL', title: '차세대 암호화 프로토콜', desc: '빠르고 안정적인 차세대 암호화 전송 프로토콜 지원' },
    { tag: 'ZERO-LOG', title: '엄격한 노로그 정책', desc: '전 구간 암호화 터널로 어떠한 접속 기록도 남기지 않음' },
    { tag: 'MULTI-OS', title: '원클릭 멀티 플랫폼', desc: '주요 클라이언트 및 라우터에서 링크 하나로 간편 설정' }
  ]
}

const securityPillars = computed(() => {
  const base = PILLARS_I18N[currentLocale.value] || PILLARS_I18N['zh-CN']
  if (!liveProtocolsText.value) return base
  return base.map((item, idx) => {
    if (idx !== 0) return item
    return {
      ...item,
      desc: currentLocale.value === 'en-US'
        ? `${liveProtocolsText.value} built for speed and resilience`
        : `支持 ${liveProtocolsText.value}，高速且抗干扰`
    }
  })
})

onMounted(async () => {
  guestStats.value = await fetchGuestStats()
})

const handleStartUsing = () => {
  if (authStore.isAuthenticated) {
    router.push('/dashboard')
  } else {
    router.push('/login?tab=register')
  }
}
</script>

<style scoped>
.zujike-defense {
  position: relative;
  z-index: 2;
  width: 100%;
  overflow-x: hidden;
  overflow-x: clip;
  background:
    radial-gradient(ellipse 60% 50% at 50% 25%, rgba(99, 102, 241, 0.08) 0%, rgba(6, 182, 212, 0.05) 45%, transparent 72%),
    #f6f8fc;
  padding: 96px 24px 68px;
  color: #0f172a;
}

.defense-inner {
  position: relative;
  max-width: 1080px;
  margin: 0 auto;
}

.content {
  position: relative;
  z-index: 2;
  max-width: 860px;
  margin: 0 auto;
  text-align: center;
}

.security-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 74px;
  height: 74px;
  border-radius: 22px;
  background: linear-gradient(135deg, #0f172a 0%, #0369a1 58%, #0d9488 100%);
  color: #ffffff;
  box-shadow: 0 16px 32px -12px rgba(3, 105, 161, 0.32);
  margin-bottom: 24px;
}

.ui-h {
  text-align: center;
  font-size: 46px;
  line-height: 1.25;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: #0f172a;
  margin: 0 0 18px;
}

.ui-h-3 {
  color: #0f172a;
}

.note {
  max-width: 640px;
  margin: 0 auto 36px;
}

.note p {
  margin: 0;
}

.note .lead {
  font-size: 17px;
  line-height: 1.7;
  color: #334155;
  font-weight: 500;
  margin-bottom: 6px;
}

.note .sub {
  font-size: 15px;
  line-height: 1.7;
  color: #64748b;
}

.security-pillars {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
  margin: 0 auto 36px;
  text-align: left;
}

.pillar-card {
  --pillar-accent: #4f46e5;
  --pillar-bg: rgba(99, 102, 241, 0.10);
  background: rgba(255, 255, 255, 0.90);
  border: 1px solid rgba(15, 23, 42, 0.06);
  border-radius: 20px;
  padding: 22px 22px 24px;
  box-shadow: 0 12px 30px -18px rgba(15, 23, 42, 0.10);
  transition: transform 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease;
}

.pillar-tone-1 {
  --pillar-accent: #4f46e5;
  --pillar-bg: rgba(99, 102, 241, 0.11);
}

.pillar-tone-2 {
  --pillar-accent: #059669;
  --pillar-bg: rgba(16, 185, 129, 0.11);
}

.pillar-tone-3 {
  --pillar-accent: #0284c7;
  --pillar-bg: rgba(14, 165, 233, 0.11);
}

.pillar-card:hover {
  transform: translateY(-4px);
  border-color: rgba(99, 102, 241, 0.22);
  box-shadow: 0 18px 36px -16px rgba(15, 23, 42, 0.14);
}

.pillar-tag {
  display: inline-block;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--pillar-accent);
  background: var(--pillar-bg);
  border-radius: 999px;
  padding: 3px 10px;
  margin-bottom: 12px;
}

.pillar-title {
  font-size: 16px;
  font-weight: 650;
  color: #0f172a;
  margin: 0 0 8px;
  line-height: 1.4;
}

.pillar-desc {
  font-size: 13.5px;
  line-height: 1.65;
  color: #64748b;
  margin: 0;
}

.cta-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 0 34px;
  height: 52px;
  border: none;
  border-radius: 980px;
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 58%, #312e81 100%);
  color: #ffffff;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  box-shadow: 0 16px 32px -12px rgba(79, 70, 229, 0.32);
  transition: transform 0.22s ease, box-shadow 0.22s ease, filter 0.22s ease;
}

.cta-button:hover {
  transform: translateY(-2px);
  filter: brightness(1.08);
  box-shadow: 0 20px 38px -12px rgba(79, 70, 229, 0.42);
}

.cta-button svg {
  transition: transform 0.22s ease;
}

.cta-button:hover svg {
  transform: translateX(3px);
}

.platform-note {
  margin: 18px auto 0;
  font-size: 13.5px;
  line-height: 1.6;
  color: #64748b;
}

@media (max-width: 960px) {
  .security-pillars {
    grid-template-columns: minmax(0, 1fr);
    max-width: 460px;
  }

  .ui-h {
    font-size: 34px;
  }
}

@media (max-width: 640px) {
  .zujike-defense {
    padding: 64px 16px 48px;
  }

  .ui-h {
    font-size: clamp(26px, 7.5vw, 32px);
  }

  .note .lead {
    font-size: 15px;
  }

  .note .sub {
    font-size: 13.5px;
  }

  .cta-button {
    width: 100%;
    max-width: 340px;
  }
}
</style>
