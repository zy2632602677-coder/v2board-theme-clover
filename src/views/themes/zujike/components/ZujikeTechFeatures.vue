<!-- Zujike主题 - 七号星球技术优势：淡灰星轨底 + 能力卡片 -->
<template>
  <article class="zujike-tech-features step-2">
    <div class="orbit-field" aria-hidden="true">
      <span class="orbit-ring ring-a"></span>
      <span class="orbit-ring ring-b"></span>
    </div>

    <div class="content">
      <div class="section-header">
        <div class="section-heading">
          <span class="section-eyebrow">
            <span class="eyebrow-dot"></span>
            <template v-if="orbitCode">
              <span class="eyebrow-code">{{ orbitCode }}</span>
              <span class="eyebrow-sep">·</span>
            </template>
            <span>{{ tString('zujike.techFeatures.eyebrow') }}</span>
          </span>
          <h3 class="section-title">
            {{ tString('zujike.techFeatures.headline.lead') }}
            <span class="title-accent">{{ tString('zujike.techFeatures.headline.accent') }}</span>
          </h3>
        </div>
        <p class="section-subtitle">{{ tString('zujike.techFeatures.subtitle') }}</p>
      </div>

      <div class="features-bento">
        <article
          v-for="item in featureItems"
          :key="item.key"
          class="orbit-card"
          :class="[`tone-${item.tone}`, item.lead ? 'is-lead' : 'is-compact', `col-${item.span}`]"
        >
          <div class="card-topline">
            <span class="card-index">{{ tString(`zujike.techFeatures.items.${item.key}.index`) }}</span>
            <span class="card-metric">
              <strong>{{ getItemMetric(item.key) }}</strong>
              <em>{{ getItemUnit(item.key) }}</em>
            </span>
          </div>

          <div class="card-body">
            <span class="card-icon" aria-hidden="true">
              <svg v-if="item.key === 'nodes'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="9" />
                <path d="M3.6 9h16.8" />
                <path d="M3.6 15h16.8" />
                <path d="M12 3c2.2 2.4 3.4 5.5 3.4 9s-1.2 6.6-3.4 9c-2.2-2.4-3.4-5.5-3.4-9S9.8 5.4 12 3z" />
              </svg>
              <svg v-else-if="item.key === 'backbone'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
              </svg>
              <svg v-else-if="item.key === 'routing'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="6" cy="6" r="2.2" />
                <circle cx="6" cy="18" r="2.2" />
                <circle cx="18" cy="12" r="2.2" />
                <path d="M8.2 6H12a4 4 0 0 1 4 4" />
                <path d="M8.2 18H12a4 4 0 0 0 4-4" />
              </svg>
              <svg v-else-if="item.key === 'probe'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
              </svg>
              <svg v-else-if="item.key === 'streaming'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="5" width="18" height="14" rx="2.2" />
                <polygon points="10 9 16 12 10 15 10 9" />
              </svg>
              <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                <rect x="2" y="4" width="13" height="10" rx="1.6" />
                <path d="M6 18h6" />
                <rect x="16.5" y="8" width="5.5" height="10" rx="1.2" />
              </svg>
            </span>

            <div class="card-copy">
              <h4>{{ tString(`zujike.techFeatures.items.${item.key}.title`) }}</h4>
              <p>{{ getItemDescription(item.key) }}</p>
            </div>
          </div>
        </article>
      </div>
    </div>
    <i class="after" aria-hidden="true"></i>
  </article>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useGlobalI18n } from '@/i18n'
import { getGlobalConfig, getLandingBrandingConfig, type AppConfig } from '@/utils/configLoader'
import { fetchGuestStats, type GuestStatsData } from '@/utils/guestStats'
import { getRegionDisplayName } from '@/utils/serverRegion'

const { tString, currentLocale } = useGlobalI18n()
const config = ref<AppConfig | null>(null)
const guestStats = ref<GuestStatsData | null>(null)

const orbitCode = computed(() => getLandingBrandingConfig(config.value).orbitCode)

const featureItems = [
  { key: 'nodes', tone: 'steel', lead: true, span: 7 },
  { key: 'backbone', tone: 'teal', lead: true, span: 5 },
  { key: 'routing', tone: 'navy', lead: false, span: 3 },
  { key: 'probe', tone: 'emerald', lead: false, span: 3 },
  { key: 'streaming', tone: 'cyan', lead: false, span: 3 },
  { key: 'devices', tone: 'sky', lead: false, span: 3 }
]

const getItemMetric = (key: string) => {
  if (key === 'nodes' && guestStats.value?.is_live_nodes && guestStats.value.total_countries > 0) {
    return `${guestStats.value.total_countries}+`
  }
  return tString(`zujike.techFeatures.items.${key}.metric`)
}

const getItemUnit = (key: string) => {
  if (key === 'nodes' && guestStats.value?.is_live_nodes && guestStats.value.total_countries > 0) {
    return currentLocale.value === 'en-US' ? 'Regions' : '地区'
  }
  return tString(`zujike.techFeatures.items.${key}.unit`)
}

const getItemDescription = (key: string) => {
  if (key === 'nodes' && guestStats.value?.is_live_nodes && guestStats.value.regions.length > 0) {
    const names = guestStats.value.regions
      .slice(0, 10)
      .map(r => getRegionDisplayName(r, currentLocale.value))
      .join(' · ')
    return currentLocale.value === 'en-US'
      ? `Covering ${guestStats.value.total_nodes}+ active nodes across ${guestStats.value.total_countries} regions including ${names} for low-latency direct access.`
      : `已实时覆盖 ${names}${guestStats.value.regions.length > 10 ? ' 等' : ''}共计 ${guestStats.value.total_countries} 个国家与地区、${guestStats.value.total_nodes}+ 枚在线节点。`
  }
  return tString(`zujike.techFeatures.items.${key}.description`)
}

onMounted(async () => {
  const [cfg, stats] = await Promise.all([
    getGlobalConfig().catch(() => null),
    fetchGuestStats()
  ])
  config.value = cfg
  guestStats.value = stats
})
</script>

<style scoped>
.zujike-tech-features {
  position: relative;
  z-index: 2;
  width: 100%;
  overflow: hidden;
  overflow-x: clip;
  padding: 88px 28px 108px;
  color: #0f172a;
  font-size: 16px;
  background:
    radial-gradient(ellipse 48% 42% at 8% 0%, rgba(14, 165, 233, 0.09), transparent 68%),
    radial-gradient(ellipse 42% 38% at 92% 12%, rgba(13, 148, 136, 0.08), transparent 70%),
    #f7f8fc;
}

.orbit-field {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}

.orbit-ring {
  position: absolute;
  left: 62%;
  top: 46%;
  border: 1px solid rgba(3, 105, 161, 0.12);
  border-radius: 50%;
  transform: translate(-50%, -50%) rotate(-18deg);
}

.ring-a {
  width: 640px;
  height: 240px;
}

.ring-b {
  width: 920px;
  height: 340px;
  border-color: rgba(13, 148, 136, 0.10);
}

.content {
  position: relative;
  z-index: 2;
  max-width: 1180px;
  margin: 0 auto;
}

.section-header {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(280px, 0.85fr);
  gap: 28px 56px;
  align-items: end;
  margin-bottom: 40px;
}

.section-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  padding: 6px 14px 6px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.86);
  border: 1px solid rgba(15, 23, 42, 0.08);
  box-shadow: 0 10px 26px -18px rgba(15, 23, 42, 0.18);
  color: #334155;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
}

.eyebrow-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #10b981;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.18);
}

.eyebrow-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: #0369a1;
}

.eyebrow-sep {
  color: #94a3b8;
}

.section-title {
  margin: 0;
  max-width: 14em;
  font-size: clamp(32px, 3.6vw, 46px);
  line-height: 1.18;
  font-weight: 700;
  letter-spacing: -0.035em;
  color: #0f172a;
}

.title-accent {
  background: linear-gradient(135deg, #1e3a8a 0%, #0369a1 52%, #0d9488 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  white-space: nowrap;
}

.section-subtitle {
  margin: 0;
  justify-self: end;
  max-width: 380px;
  font-size: 15.5px;
  line-height: 1.75;
  color: #64748b;
}

.features-bento {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 16px;
}

.orbit-card {
  --tone-color: #0369a1;
  --tone-bg: rgba(3, 105, 161, 0.10);
  --tone-border: rgba(3, 105, 161, 0.24);
  position: relative;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(15, 23, 42, 0.06);
  border-radius: 22px;
  min-width: 0;
  padding: 22px 22px 24px;
  box-shadow: 0 16px 36px -26px rgba(15, 23, 42, 0.28);
  transition: transform 0.26s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.26s ease, border-color 0.26s ease;
}

.orbit-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 22px;
  right: 22px;
  height: 2px;
  border-radius: 999px;
  background: linear-gradient(90deg, var(--tone-color), transparent 82%);
  opacity: 0.7;
}

.orbit-card::after {
  content: '';
  position: absolute;
  width: 180px;
  height: 180px;
  right: -70px;
  top: -80px;
  background: radial-gradient(circle, var(--tone-bg) 0%, transparent 68%);
  pointer-events: none;
}

.orbit-card:hover {
  transform: translateY(-4px);
  border-color: var(--tone-border);
  box-shadow: 0 22px 44px -24px rgba(15, 23, 42, 0.32);
}

.col-7 { grid-column: span 7; }
.col-5 { grid-column: span 5; }
.col-3 { grid-column: span 3; }

.tone-steel {
  --tone-color: #0369a1;
  --tone-bg: rgba(3, 105, 161, 0.12);
  --tone-border: rgba(3, 105, 161, 0.30);
}

.tone-teal {
  --tone-color: #0f766e;
  --tone-bg: rgba(13, 148, 136, 0.12);
  --tone-border: rgba(13, 148, 136, 0.30);
}

.tone-navy {
  --tone-color: #1e40af;
  --tone-bg: rgba(30, 64, 175, 0.10);
  --tone-border: rgba(30, 64, 175, 0.26);
}

.tone-emerald {
  --tone-color: #047857;
  --tone-bg: rgba(5, 150, 105, 0.12);
  --tone-border: rgba(5, 150, 105, 0.28);
}

.tone-cyan {
  --tone-color: #0e7490;
  --tone-bg: rgba(8, 145, 178, 0.12);
  --tone-border: rgba(8, 145, 178, 0.28);
}

.tone-sky {
  --tone-color: #075985;
  --tone-bg: rgba(2, 132, 199, 0.12);
  --tone-border: rgba(2, 132, 199, 0.28);
}

.card-topline {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
}

.card-index {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.14em;
  color: #94a3b8;
}

.card-metric {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
}

.card-metric strong {
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: #0f172a;
}

.card-metric em {
  font-style: normal;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--tone-color);
}

.is-lead {
  padding: 26px 28px 28px;
}

.is-lead .card-metric strong {
  font-size: 28px;
}

.card-body {
  position: relative;
  z-index: 1;
}

.is-lead .card-body {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  min-width: 0;
}

.card-copy {
  min-width: 0;
  flex: 1;
}

.card-icon {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 48px;
  height: 48px;
  border-radius: 15px;
  background: var(--tone-bg);
  color: var(--tone-color);
}

.card-icon::after {
  content: '';
  position: absolute;
  left: 50%;
  top: 50%;
  width: 64px;
  height: 24px;
  border: 1.5px solid var(--tone-color);
  border-radius: 50%;
  opacity: 0.28;
  transform: translate(-50%, -50%) rotate(-22deg);
  pointer-events: none;
}

.card-icon svg {
  width: 22px;
  height: 22px;
}

.is-compact .card-icon {
  margin-bottom: 16px;
}

.card-copy h4 {
  margin: 0 0 8px;
  font-size: 18px;
  line-height: 1.35;
  font-weight: 650;
  letter-spacing: -0.02em;
  color: #0f172a;
}

.is-lead .card-copy h4 {
  font-size: 22px;
}

.card-copy p {
  margin: 0;
  font-size: 14.5px;
  line-height: 1.7;
  color: #64748b;
  text-wrap: pretty;
}

.is-lead .card-copy p {
  max-width: 28em;
}

.after {
  position: absolute;
  top: 100%;
  z-index: 0;
  left: 50%;
  width: 4000px;
  height: 693px;
  margin-left: -2000px;
  margin-top: -350px;
  background: #f7f8fc;
  transform: rotateZ(5deg);
  pointer-events: none;
}

@media (max-width: 980px) {
  .section-header {
    grid-template-columns: 1fr;
    gap: 14px;
  }

  .section-title {
    max-width: none;
  }

  .section-subtitle {
    justify-self: start;
    max-width: 520px;
  }

  .col-7,
  .col-5,
  .col-3 {
    grid-column: span 6;
  }
}

@media (max-width: 680px) {
  .zujike-tech-features {
    padding: 60px 16px 76px;
  }

  .section-eyebrow {
    max-width: 100%;
    flex-wrap: wrap;
  }

  .title-accent {
    white-space: normal;
  }

  .features-bento {
    grid-template-columns: minmax(0, 1fr);
  }

  .col-7,
  .col-5,
  .col-3 {
    grid-column: auto;
  }

  .is-lead {
    padding: 20px 18px 22px;
  }

  .orbit-card {
    padding: 18px 18px 20px;
  }

  .is-lead .card-body {
    display: block;
  }

  .is-lead .card-icon {
    margin-bottom: 14px;
  }

  .section-title {
    font-size: clamp(26px, 7.5vw, 30px);
  }
}
</style>
