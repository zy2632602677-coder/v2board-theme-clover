<!-- Zujike主题 - 核心技术优势区域（淡灰基底 + 六色宝石光晕卡片） -->
<template>
  <article class="zujike-tech-features step-2">
    <div class="content">
      <div class="section-header">
        <span class="section-eyebrow">ORBITAL ARCHITECTURE</span>
        <h3 class="ui-h ui-h-1">{{ tString('zujike.techFeatures.title') }}</h3>
      </div>

      <div class="features-grid">
        <div
          v-for="item in featureItems"
          :key="item.key"
          class="feature-card"
          :class="`tone-${item.tone}`"
        >
          <div class="card-top">
            <span class="card-icon" aria-hidden="true">
              <!-- 秒级状态监控 -->
              <svg v-if="item.key === 'monitoring'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
              </svg>
              <!-- 即开即用 -->
              <svg v-else-if="item.key === 'quickStart'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
              </svg>
              <!-- 弹性稳定 -->
              <svg v-else-if="item.key === 'billing'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="9" />
                <polyline points="12 7 12 12 15.5 14" />
              </svg>
              <!-- 千兆高速互联 -->
              <svg v-else-if="item.key === 'network'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="9" />
                <path d="M3.6 9h16.8" />
                <path d="M3.6 15h16.8" />
                <path d="M11.5 3a17 17 0 0 0 0 18" />
                <path d="M12.5 3a17 17 0 0 1 0 18" />
              </svg>
              <!-- 智能调度 -->
              <svg v-else-if="item.key === 'quota'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
              <!-- 全端支持 -->
              <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <rect x="2" y="3" width="20" height="14" rx="2" />
                <line x1="8" y1="21" x2="16" y2="21" />
                <line x1="12" y1="17" x2="12" y2="21" />
              </svg>
            </span>

            <div class="card-metric">
              <big v-if="item.big">{{ item.big }}</big>
              <cite>{{ item.unit }}</cite>
            </div>
          </div>
          <h4>{{ tString(`zujike.techFeatures.items.${item.key}.title`) }}</h4>
          <p>{{ tString(`zujike.techFeatures.items.${item.key}.description`) }}</p>
        </div>
      </div>
    </div>
    <i class="after" aria-hidden="true"></i>
  </article>
</template>

<script setup lang="ts">
import { useGlobalI18n } from '@/i18n'

const { tString } = useGlobalI18n()

const featureItems = [
  { key: 'monitoring', tone: 'cyan', big: '1', unit: 'Second' },
  { key: 'quickStart', tone: 'indigo', big: '1', unit: 'Minute' },
  { key: 'billing', tone: 'emerald', big: '24/7', unit: 'Stable' },
  { key: 'network', tone: 'violet', big: '1000', unit: 'Mbps' },
  { key: 'quota', tone: 'amber', big: '', unit: 'SmartRoute' },
  { key: 'api', tone: 'rose', big: '', unit: 'Multi-OS' }
]
</script>

<style scoped>
.zujike-tech-features {
  background: #f7f8fc;
  color: #0f172a;
  position: relative;
  z-index: 2;
  padding: 84px 28px 104px;
}

.content {
  position: relative;
  z-index: 2;
  max-width: 1180px;
  margin: 0 auto;
}

.section-header {
  text-align: center;
  margin-bottom: 52px;
}

.section-eyebrow {
  display: inline-block;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.14em;
  color: #4f46e5;
  background: rgba(99, 102, 241, 0.10);
  border: 1px solid rgba(99, 102, 241, 0.16);
  border-radius: 999px;
  padding: 4px 13px;
  margin-bottom: 14px;
}

.ui-h {
  text-align: center;
  font-size: clamp(34px, 3.8vw, 48px);
  line-height: 1.2;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: #0f172a;
  min-width: 0;
  margin: 0;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 22px;
}

.feature-card {
  --tone-color: #4f46e5;
  --tone-bg: rgba(99, 102, 241, 0.10);
  --tone-border: rgba(99, 102, 241, 0.24);
  position: relative;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.88);
  border: 1px solid rgba(15, 23, 42, 0.06);
  border-radius: 22px;
  padding: 28px 28px 30px;
  backdrop-filter: blur(12px);
  box-shadow: 0 14px 36px -22px rgba(15, 23, 42, 0.10);
  transition: transform 0.26s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.26s ease, border-color 0.26s ease;
}

.feature-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: var(--tone-color);
  opacity: 0.55;
  transition: opacity 0.25s ease;
}

.feature-card:hover {
  transform: translateY(-5px);
  border-color: var(--tone-border);
  box-shadow: 0 22px 44px -20px rgba(15, 23, 42, 0.14);
}

.feature-card:hover::before {
  opacity: 1;
}

/* 六套柔和宝石点缀色 */
.tone-cyan {
  --tone-color: #0891b2;
  --tone-bg: rgba(6, 182, 212, 0.11);
  --tone-border: rgba(6, 182, 212, 0.28);
}

.tone-indigo {
  --tone-color: #4f46e5;
  --tone-bg: rgba(99, 102, 241, 0.11);
  --tone-border: rgba(99, 102, 241, 0.28);
}

.tone-emerald {
  --tone-color: #059669;
  --tone-bg: rgba(16, 185, 129, 0.11);
  --tone-border: rgba(16, 185, 129, 0.28);
}

.tone-violet {
  --tone-color: #7c3aed;
  --tone-bg: rgba(139, 92, 246, 0.11);
  --tone-border: rgba(139, 92, 246, 0.28);
}

.tone-amber {
  --tone-color: #d97706;
  --tone-bg: rgba(245, 158, 11, 0.12);
  --tone-border: rgba(245, 158, 11, 0.28);
}

.tone-rose {
  --tone-color: #e11d48;
  --tone-bg: rgba(244, 63, 94, 0.10);
  --tone-border: rgba(244, 63, 94, 0.26);
}

.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.card-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 46px;
  border-radius: 14px;
  background: var(--tone-bg);
  color: var(--tone-color);
}

.card-icon svg {
  width: 22px;
  height: 22px;
}

.card-metric {
  display: flex;
  align-items: baseline;
  gap: 5px;
}

.card-metric big {
  font-size: 26px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: #0f172a;
}

.card-metric cite {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12.5px;
  font-style: normal;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--tone-color);
}

.feature-card h4 {
  font-size: 19px;
  line-height: 1.35;
  font-weight: 650;
  color: #0f172a;
  margin: 0 0 8px;
}

.feature-card p {
  font-size: 14.5px;
  line-height: 1.65;
  font-weight: 400;
  color: #64748b;
  margin: 0;
}

.after {
  content: '';
  position: absolute;
  top: 100%;
  z-index: 0;
  left: 50%;
  width: 4000px;
  height: 693px;
  margin-left: -2000px;
  background: #f7f8fc;
  margin-top: -350px;
  transform: rotateZ(5deg);
  pointer-events: none;
}

@media (max-width: 980px) {
  .features-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .zujike-tech-features {
    padding: 64px 20px 80px;
  }

  .features-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .feature-card {
    padding: 22px 22px 24px;
  }
}
</style>
