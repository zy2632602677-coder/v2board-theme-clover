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
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useGlobalI18n } from '@/i18n'

const router = useRouter()
const authStore = useAuthStore()
const { tString, currentLocale } = useGlobalI18n()

const defenseLine1 = computed(() => {
  return tString('zujike.defense.description.line1')
})

const PILLARS_I18N: Record<string, Array<{ tag: string; title: string; desc: string }>> = {
  'zh-CN': [
    { tag: 'TLS 1.3', title: '企业级传输架构', desc: '采用标准 TLS 1.3 安全传输与智能拥塞优化，低延迟且稳定可靠' },
    { tag: 'PRIVACY', title: '数据最小化保护', desc: '全程端到端传输保护，遵循最小化数据留存原则，守护办公与访问隐私' },
    { tag: 'MULTI-OS', title: '多端统一协同', desc: '全面适配桌面与移动端主流系统，云端配置同步即可快速启用' }
  ],
  'zh-TW': [
    { tag: 'TLS 1.3', title: '企業級傳輸架構', desc: '採用標準 TLS 1.3 安全傳輸與智慧擁塞優化，低延遲且穩定可靠' },
    { tag: 'PRIVACY', title: '資料最小化保護', desc: '全程端到端傳輸保護，遵循最小化資料留存原則，守護辦公與存取隱私' },
    { tag: 'MULTI-OS', title: '多端統一協同', desc: '全面適配桌面與行動端主流系統，雲端配置同步即可快速啟用' }
  ],
  'en-US': [
    { tag: 'TLS 1.3', title: 'Enterprise Transport', desc: 'Standard TLS 1.3 security with intelligent congestion control for low latency' },
    { tag: 'PRIVACY', title: 'Privacy by Design', desc: 'End-to-end transport protection with minimal data retention practices' },
    { tag: 'MULTI-OS', title: 'Multi-Device Sync', desc: 'Works seamlessly across desktop and mobile platforms with cloud sync' }
  ],
  'ja-JP': [
    { tag: 'TLS 1.3', title: 'エンタープライズ伝送', desc: '標準 TLS 1.3 と最適化されたルーティングで低遅延・安定接続を実現' },
    { tag: 'PRIVACY', title: 'データ最小化設計', desc: 'エンドツーエンド保護と最小限のデータ保持方針で業務プライバシーを保護' },
    { tag: 'MULTI-OS', title: 'マルチプラットフォーム対応', desc: 'デスクトップからモバイルまでクラウド同期でスムーズに利用可能' }
  ],
  'ko-KR': [
    { tag: 'TLS 1.3', title: '엔터프라이즈 전송 아키텍처', desc: '표준 TLS 1.3 보안 전송과 지능형 라우팅으로 저지연 안정성 제공' },
    { tag: 'PRIVACY', title: '데이터 최소화 보호', desc: '종단간 전송 보호와 최소 데이터 보관 원칙으로 업무 프라이버시 보호' },
    { tag: 'MULTI-OS', title: '멀티 플랫폼 동기화', desc: '데스크톱 및 모바일 주요 환경을 클라우드 설정 동기화로 간편하게 지원' }
  ]
}

const securityPillars = computed(() => {
  return PILLARS_I18N[currentLocale.value] || PILLARS_I18N['zh-CN']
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
