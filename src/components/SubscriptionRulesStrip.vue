<template>
  <section
    class="sub-rules-strip"
    :class="{
      'is-limit': isAtLimit,
      'is-compact': compact,
      'is-mobile-open': mobileOpen,
      'is-en': currentLocale === 'en-US'
    }"
    :aria-label="copy.heading"
  >
    <div
      class="sub-rules-header"
      :role="isMobileToggleable ? 'button' : undefined"
      :tabindex="isMobileToggleable ? 0 : undefined"
      :aria-expanded="isMobileToggleable ? mobileOpen : undefined"
      @click="toggleMobile"
      @keydown.enter.prevent="toggleMobile"
      @keydown.space.prevent="toggleMobile"
    >
      <div class="sub-rules-head-left">
        <span class="sub-rules-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 10v6" />
            <path d="M12 7h.01" />
          </svg>
        </span>
        <span class="sub-rules-heading">{{ copy.heading }}</span>
        <span v-if="activeCount > 0" class="sub-rules-quota" :class="{ 'is-limit': isAtLimit }">
          <template v-if="isAtLimit">
            {{ copy.quotaLimit }}
          </template>
          <template v-else>
            {{ copy.quotaActive }}
          </template>
        </span>
      </div>

      <span class="sub-rules-toggle" aria-hidden="true">
        <span class="sub-rules-toggle-text">{{ mobileOpen ? copy.collapse : copy.expand }}</span>
        <svg
          class="sub-rules-chevron"
          :class="{ 'is-rotated': mobileOpen }"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </span>
    </div>

    <div class="sub-rules-body">
      <div class="sub-rules-grid">
        <div
          v-for="(item, idx) in copy.items"
          :key="item.key"
          class="sub-rule-item"
          :class="`is-accent-${idx + 1}`"
        >
          <div class="sub-rule-title-row">
            <span class="sub-rule-dot" aria-hidden="true"></span>
            <span class="sub-rule-title">{{ item.title }}</span>
          </div>
          <p class="sub-rule-desc">{{ item.desc }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useGlobalI18n } from '@/i18n'

interface Props {
  activeCount?: number
  maxCount?: number
  compact?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  activeCount: 0,
  maxCount: 3,
  compact: false
})

const { currentLocale } = useGlobalI18n()
const mobileOpen = ref(false)
const isMobileToggleable = true

const isAtLimit = computed(() => props.activeCount > 0 && props.activeCount >= props.maxCount)

const toggleMobile = () => {
  if (typeof window !== 'undefined' && window.innerWidth > 768) return
  mobileOpen.value = !mobileOpen.value
}

const copy = computed(() => {
  const max = props.maxCount || 3
  const active = props.activeCount || 0
  const locale = currentLocale.value

  if (locale === 'en-US') {
    return {
      heading: 'Purchase Rules',
      expand: 'View Rules',
      collapse: 'Hide',
      quotaActive: `Active ${active}/${max}`,
      quotaLimit: `Active ${active}/${max} · Limit Reached (Renew Only)`,
      items: [
        { key: 'multi', title: 'Multi-Sub', desc: `Hold up to ${max} independent plans and switch freely` },
        { key: 'new', title: 'New Order', desc: 'Buying a new plan creates a separate subscription' },
        { key: 'renew', title: 'Renewal', desc: 'Periodic extends expiry (resets next cycle); onetime stacks immediately' },
        { key: 'reset', title: 'Data Reset', desc: 'Clears used traffic immediately without changing expiry' }
      ]
    }
  }

  if (locale === 'zh-TW') {
    return {
      heading: '訂閱購買規則',
      expand: '展開規則',
      collapse: '收起',
      quotaActive: `有效訂閱 ${active}/${max}`,
      quotaLimit: `有效訂閱 ${active}/${max} · 已達上限（僅可續費）`,
      items: [
        { key: 'multi', title: '多訂閱', desc: `最多同時持有 ${max} 個，流量獨立可切換` },
        { key: 'new', title: '新購', desc: '購入新套餐即開通獨立訂閱' },
        { key: 'renew', title: '續費', desc: '週期順延到期、下週期生效；一次性立即累加' },
        { key: 'reset', title: '重置流量', desc: '立即清零已用流量，到期時間不變' }
      ]
    }
  }

  return {
    heading: '订阅购买规则',
    expand: '查看规则',
    collapse: '收起',
    quotaActive: `有效订阅 ${active}/${max}`,
    quotaLimit: `有效订阅 ${active}/${max} · 已达上限（仅可续费）`,
    items: [
      { key: 'multi', title: '多订阅', desc: `最多同时持有 ${max} 个，流量独立可切换` },
      { key: 'new', title: '新购', desc: '购入新套餐即开通独立订阅' },
      { key: 'renew', title: '续费', desc: '周期顺延到期、下周期生效；一次性立即累加' },
      { key: 'reset', title: '重置流量', desc: '立即清零已用流量，到期时间不变' }
    ]
  }
})
</script>

<style scoped>
.sub-rules-strip {
  margin: 0 0 18px;
  border-radius: 15px;
  background: linear-gradient(135deg, rgba(13, 148, 136, 0.055), rgba(2, 132, 199, 0.035));
  border: 1px solid rgba(13, 148, 136, 0.16);
  overflow: hidden;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.sub-rules-strip.is-limit {
  background: linear-gradient(135deg, rgba(245, 158, 11, 0.08), rgba(217, 119, 6, 0.035));
  border-color: rgba(245, 158, 11, 0.28);
}

.sub-rules-strip.is-compact {
  margin: 0 0 16px;
  border-radius: 13px;
}

.sub-rules-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 9px 15px;
  border-bottom: 1px solid rgba(13, 148, 136, 0.1);
}

.sub-rules-strip.is-limit .sub-rules-header {
  border-bottom-color: rgba(245, 158, 11, 0.16);
}

.sub-rules-head-left {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  min-width: 0;
}

.sub-rules-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  color: #0d9488;
  flex-shrink: 0;
}

.sub-rules-strip.is-limit .sub-rules-icon {
  color: #d97706;
}

.sub-rules-icon svg {
  width: 100%;
  height: 100%;
}

.sub-rules-heading {
  font-size: 12.5px;
  font-weight: 650;
  color: #0f766e;
  letter-spacing: 0.01em;
}

.sub-rules-strip.is-limit .sub-rules-heading {
  color: #b45309;
}

.sub-rules-quota {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  background: rgba(13, 148, 136, 0.12);
  color: #0f766e;
}

.sub-rules-quota.is-limit {
  background: rgba(245, 158, 11, 0.16);
  color: #b45309;
}

.sub-rules-toggle {
  display: none;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 500;
  color: #0f766e;
  flex-shrink: 0;
}

.sub-rules-strip.is-limit .sub-rules-toggle {
  color: #b45309;
}

.sub-rules-chevron {
  width: 14px;
  height: 14px;
  transition: transform 0.2s ease;
}

.sub-rules-chevron.is-rotated {
  transform: rotate(180deg);
}

.sub-rules-body {
  padding: 10px 15px 12px;
}

.sub-rules-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px 0;
}

.sub-rules-strip.is-compact .sub-rules-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px 14px;
}

.sub-rule-item {
  position: relative;
  padding: 0 14px;
  min-width: 0;
}

.sub-rule-item:first-child {
  padding-left: 0;
}

.sub-rule-item:last-child {
  padding-right: 0;
}

.sub-rules-strip:not(.is-compact) .sub-rule-item + .sub-rule-item::before {
  content: '';
  position: absolute;
  left: 0;
  top: 2px;
  bottom: 2px;
  width: 1px;
  background: rgba(15, 23, 42, 0.08);
}

.sub-rules-strip.is-compact .sub-rule-item {
  padding: 0;
}

.sub-rule-title-row {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 3px;
}

.sub-rule-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex-shrink: 0;
}

.sub-rule-item.is-accent-1 .sub-rule-dot { background: #0d9488; }
.sub-rule-item.is-accent-2 .sub-rule-dot { background: #0284c7; }
.sub-rule-item.is-accent-3 .sub-rule-dot { background: #f59e0b; }
.sub-rule-item.is-accent-4 .sub-rule-dot { background: #10b981; }

.sub-rule-title {
  font-size: 12.5px;
  font-weight: 650;
  color: #0f172a;
  line-height: 1.3;
}

.sub-rule-desc {
  margin: 0;
  font-size: 11.5px;
  line-height: 1.48;
  color: #475569;
}

/* ==================== 暗色模式 ==================== */
:global(html.dark) .sub-rules-strip {
  background: linear-gradient(135deg, rgba(13, 148, 136, 0.13), rgba(14, 165, 233, 0.06));
  border-color: rgba(45, 212, 191, 0.22);
}

:global(html.dark) .sub-rules-strip.is-limit {
  background: linear-gradient(135deg, rgba(245, 158, 11, 0.14), rgba(217, 119, 6, 0.06));
  border-color: rgba(251, 191, 36, 0.28);
}

:global(html.dark) .sub-rules-header {
  border-bottom-color: rgba(45, 212, 191, 0.14);
}

:global(html.dark) .sub-rules-strip.is-limit .sub-rules-header {
  border-bottom-color: rgba(251, 191, 36, 0.18);
}

:global(html.dark) .sub-rules-icon,
:global(html.dark) .sub-rules-heading,
:global(html.dark) .sub-rules-toggle {
  color: #5eead4;
}

:global(html.dark) .sub-rules-strip.is-limit .sub-rules-icon,
:global(html.dark) .sub-rules-strip.is-limit .sub-rules-heading,
:global(html.dark) .sub-rules-strip.is-limit .sub-rules-toggle {
  color: #fcd34d;
}

:global(html.dark) .sub-rules-quota {
  background: rgba(45, 212, 191, 0.16);
  color: #5eead4;
}

:global(html.dark) .sub-rules-quota.is-limit {
  background: rgba(251, 191, 36, 0.18);
  color: #fcd34d;
}

:global(html.dark) .sub-rules-strip:not(.is-compact) .sub-rule-item + .sub-rule-item::before {
  background: rgba(255, 255, 255, 0.09);
}

:global(html.dark) .sub-rule-title {
  color: #f1f5f9;
}

:global(html.dark) .sub-rule-desc {
  color: #94a3b8;
}

/* ==================== 平板适配 ==================== */
@media (max-width: 1080px) {
  .sub-rules-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px 14px;
  }

  .sub-rule-item {
    padding: 0;
  }

  .sub-rules-strip:not(.is-compact) .sub-rule-item + .sub-rule-item::before {
    display: none;
  }
}

/* ==================== 移动端折叠态（默认单行不挡首屏） ==================== */
@media (max-width: 768px) {
  .sub-rules-strip {
    margin: 0 0 14px;
    border-radius: 12px;
  }

  .sub-rules-header {
    padding: 9px 12px;
    cursor: pointer;
    user-select: none;
    border-bottom-color: transparent;
  }

  .sub-rules-strip.is-mobile-open .sub-rules-header {
    border-bottom-color: rgba(13, 148, 136, 0.12);
  }

  .sub-rules-strip.is-limit.is-mobile-open .sub-rules-header {
    border-bottom-color: rgba(245, 158, 11, 0.18);
  }

  .sub-rules-toggle {
    display: inline-flex;
  }

  .sub-rules-body {
    display: none;
    padding: 9px 12px 11px;
  }

  .sub-rules-strip.is-mobile-open .sub-rules-body {
    display: block;
  }

  .sub-rules-grid,
  .sub-rules-strip.is-compact .sub-rules-grid {
    grid-template-columns: 1fr;
    gap: 8px;
  }

  .sub-rule-item {
    display: flex;
    align-items: baseline;
    gap: 6px;
  }

  .sub-rule-title-row {
    margin-bottom: 0;
    flex-shrink: 0;
  }

  .sub-rule-title::after {
    content: '：';
    font-weight: 500;
  }

  .sub-rules-strip.is-en .sub-rule-title::after {
    content: ':';
  }

  .sub-rule-desc {
    font-size: 12px;
  }
}
</style>
