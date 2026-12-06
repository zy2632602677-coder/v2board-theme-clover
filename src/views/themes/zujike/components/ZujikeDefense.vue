<!-- Zujike主题 - 端到端安全加密区域组件 -->
<template>
  <article class="zujike-defense step-4">
    <div id="step4" class="defense-inner">
      <div class="content">
        <!-- 科技蓝安全加密盾牌徽章 -->
        <div class="security-badge" aria-hidden="true">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <path d="M9 12l2 2 4-4" />
          </svg>
        </div>

        <h3 class="ui-h ui-h-3">{{ tString('zujike.defense.title') }}</h3>

        <div class="note">
          <p class="lead">{{ tString('zujike.defense.description.line1') }}</p>
          <p class="sub">{{ tString('zujike.defense.description.line2') }}</p>
        </div>

        <!-- 三大安全与畅联特性卡片 -->
        <div class="security-pillars">
          <div v-for="item in securityPillars" :key="item.tag" class="pillar-card">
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
      <i class="shell-2" aria-hidden="true">
        <PlanetSketch />
      </i>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useGlobalI18n } from '@/i18n'
import PlanetSketch from './PlanetSketch.vue'

const router = useRouter()
const authStore = useAuthStore()
const { tString, currentLocale } = useGlobalI18n()

const PILLARS_I18N: Record<string, Array<{ tag: string; title: string; desc: string }>> = {
  'zh-CN': [
    { tag: 'PROTOCOL', title: '新一代加密协议', desc: '支持 VLESS / Trojan / Hysteria2，高速且抗干扰' },
    { tag: 'ZERO-LOG', title: '严格零日志策略', desc: '全程加密隧道传输，不记录任何浏览与连接日志' },
    { tag: 'MULTI-OS', title: '全平台一键订阅', desc: '兼容主流客户端与软路由，导入链接即可畅联' }
  ],
  'zh-TW': [
    { tag: 'PROTOCOL', title: '新一代加密協定', desc: '支援 VLESS / Trojan / Hysteria2，高速且抗干擾' },
    { tag: 'ZERO-LOG', title: '嚴格零日誌策略', desc: '全程加密隧道傳輸，不記錄任何瀏覽與連線日誌' },
    { tag: 'MULTI-OS', title: '全平台一鍵訂閱', desc: '相容主流用戶端與軟路由，匯入連結即可暢聯' }
  ],
  'en-US': [
    { tag: 'PROTOCOL', title: 'Next-Gen Protocols', desc: 'VLESS, Trojan & Hysteria2 built for speed and resilience' },
    { tag: 'ZERO-LOG', title: 'Strict Zero-Log', desc: 'Encrypted end-to-end tunnels with zero activity tracking' },
    { tag: 'MULTI-OS', title: 'One-Click Sync', desc: 'Works seamlessly across desktop, mobile & router clients' }
  ],
  'ja-JP': [
    { tag: 'PROTOCOL', title: '次世代暗号化プロトコル', desc: 'VLESS / Trojan / Hysteria2 で高速かつ安定した接続' },
    { tag: 'ZERO-LOG', title: '厳格なノーログ方針', desc: '全通信を暗号化し、閲覧・接続履歴を一切保存しません' },
    { tag: 'MULTI-OS', title: '全端末ワンクリック対応', desc: '主要クライアントやルーターへURL一つで簡単登録' }
  ],
  'ko-KR': [
    { tag: 'PROTOCOL', title: '차세대 암호화 프로토콜', desc: 'VLESS / Trojan / Hysteria2로 빠르고 안정적인 연결' },
    { tag: 'ZERO-LOG', title: '엄격한 노로그 정책', desc: '전 구간 암호화 터널로 어떠한 접속 기록도 남기지 않음' },
    { tag: 'MULTI-OS', title: '원클릭 멀티 플랫폼', desc: '주요 클라이언트 및 라우터에서 링크 하나로 간편 설정' }
  ]
}

const securityPillars = computed(
  () => PILLARS_I18N[currentLocale.value] || PILLARS_I18N['zh-CN']
)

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
  background: #f6f1ea;
  padding: 280px 24px 68px;
  color: #1c1b19;
}

.defense-inner {
  position: relative;
  max-width: 1080px;
  margin: 0 auto;
}

.shell-2 {
  position: absolute;
  top: -210px;
  left: 50%;
  margin-left: 190px;
  height: 540px;
  width: 550px;
  background: none;
  pointer-events: none;
}

.shell-2 :deep(svg) {
  width: 100%;
  height: 100%;
  opacity: 0.96;
  z-index: 1;
}

.content {
  position: relative;
  z-index: 2;
  max-width: 820px;
  margin: 0 auto;
  text-align: center;
}

.security-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 76px;
  height: 76px;
  border-radius: 22px;
  background: #1c1b19;
  color: #ffffff;
  box-shadow: 0 12px 24px -14px rgba(28, 27, 25, 0.45);
  margin-bottom: 24px;
}

.ui-h {
  text-align: center;
  font-size: 46px;
  line-height: 1.25;
  font-weight: 600;
  letter-spacing: -0.03em;
  color: #1c1b19;
  margin: 0 0 18px;
}

.ui-h-3 {
  color: #1c1b19;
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
  color: #6f6a63;
  font-weight: 500;
  margin-bottom: 6px;
}

.note .sub {
  font-size: 15px;
  line-height: 1.7;
  color: #8a847b;
}

.security-pillars {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
  margin: 0 auto 36px;
  text-align: left;
}

.pillar-card {
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid rgba(0, 0, 0, 0.06);
  border-radius: 18px;
  padding: 20px 20px 22px;
  box-shadow: 0 12px 28px -18px rgba(0, 0, 0, 0.16);
  transition: transform 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease;
}

.pillar-card:hover {
  transform: translateY(-4px);
  border-color: rgba(0, 0, 0, 0.1);
  box-shadow: 0 18px 34px -16px rgba(0, 0, 0, 0.18);
}

.pillar-tag {
  display: inline-block;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: #8d7355;
  background: rgba(141, 115, 85, 0.12);
  border-radius: 999px;
  padding: 3px 10px;
  margin-bottom: 12px;
}

.pillar-title {
  font-size: 16px;
  font-weight: 600;
  color: #1c1b19;
  margin: 0 0 8px;
  line-height: 1.4;
}

.pillar-desc {
  font-size: 13.5px;
  line-height: 1.65;
  color: #8a847b;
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
  background: #1c1b19;
  color: #ffffff;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  box-shadow: none;
  transition: transform 0.22s ease, box-shadow 0.22s ease, filter 0.22s ease;
}

.cta-button:hover {
  transform: translateY(-2px);
  background: #3a342c;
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
  color: #8a847b;
}

@media (max-width: 960px) {
  .shell-2 {
    display: none;
  }

  .security-pillars {
    grid-template-columns: 1fr;
    max-width: 460px;
  }

  .ui-h {
    font-size: 34px;
  }
}
</style>
