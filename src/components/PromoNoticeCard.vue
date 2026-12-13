<template>
  <div
    class="promo-notice-card"
    :class="[`is-theme-${resolvedTheme}`, { 'is-compact': compact, 'is-expired': isExpired }]"
  >
    <!-- 顶部品牌活动头 -->
    <div class="promo-header">
      <span class="promo-icon-badge" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
          <line x1="3" y1="6" x2="21" y2="6"/>
          <path d="M16 10a4 4 0 0 1-8 0"/>
        </svg>
      </span>
      <div class="promo-heading">
        <h3 class="promo-title">{{ notice.title }}</h3>
        <p v-if="notice.content" class="promo-desc">{{ notice.content }}</p>
      </div>
    </div>

    <!-- 优惠码虚线礼券盒 -->
    <div v-if="notice.code" class="promo-code-box">
      <div class="promo-code-info">
        <span class="promo-code-label">优惠券代码</span>
        <span class="promo-code-value">{{ notice.code }}</span>
      </div>
      <button type="button" class="promo-copy-btn" @click="copyCode">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
        </svg>
        <span>{{ copied ? '已复制' : '复制' }}</span>
      </button>
    </div>

    <!-- 实时倒计时栏 -->
    <div v-if="notice.countdown" class="promo-countdown-bar" :class="{ 'is-expired': isExpired }">
      <span class="promo-countdown-left">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10"/>
          <polyline points="12 6 12 12 16 14"/>
        </svg>
        <span>{{ isExpired ? '活动状态' : '剩余时间' }}</span>
      </span>
      <span class="promo-countdown-pill" :class="{ 'is-expired': isExpired }">
        {{ isExpired ? '已过期' : countdownState.formatted }}
      </span>
    </div>

    <!-- 抢购/跳转主行动按钮 -->
    <button
      v-if="notice.btnText"
      type="button"
      class="promo-action-btn"
      :disabled="isExpired"
      @click="handleActionClick"
    >
      {{ isExpired ? '活动已结束' : notice.btnText }}
    </button>

    <p v-if="notice.countdown && isExpired" class="promo-expired-hint">
      此优惠活动已结束，敬请期待下次活动
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useMessage } from '@/composables/useToast'
import type { Notice } from '@/api/client'
import { getNoticeCountdownState } from '@/utils/noticePopup'
import { copyText } from '@/utils/clipboard'
import { openExternalLinkSafely } from '@/utils/paymentRedirect'

type PromoTheme = 'gold' | 'red' | 'purple' | 'green' | 'blue' | 'orange' | 'pink' | 'dark'
const VALID_THEMES = new Set<PromoTheme>(['gold', 'red', 'purple', 'green', 'blue', 'orange', 'pink', 'dark'])

interface Props {
  notice: Notice
  compact?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  compact: false
})

const emit = defineEmits<{
  close: []
}>()

const router = useRouter()
const message = useMessage()

const copied = ref(false)
let copyResetTimer: ReturnType<typeof setTimeout> | null = null
let countdownTimer: ReturnType<typeof setInterval> | null = null

const resolvedTheme = computed<PromoTheme>(() => {
  const raw = (props.notice.theme || 'green').toLowerCase() as PromoTheme
  return VALID_THEMES.has(raw) ? raw : 'green'
})

const countdownState = ref(getNoticeCountdownState(props.notice.countdown))

const isExpired = computed(() => Boolean(props.notice.countdown) && countdownState.value.expired)

const refreshCountdown = () => {
  if (!props.notice.countdown) return
  countdownState.value = getNoticeCountdownState(props.notice.countdown)
  if (countdownState.value.expired && countdownTimer) {
    clearInterval(countdownTimer)
    countdownTimer = null
  }
}

const startCountdown = () => {
  if (countdownTimer) {
    clearInterval(countdownTimer)
    countdownTimer = null
  }
  if (!props.notice.countdown) return
  refreshCountdown()
  if (!countdownState.value.expired) {
    countdownTimer = setInterval(refreshCountdown, 1000)
  }
}

watch(() => props.notice.countdown, startCountdown, { deep: true })

onMounted(startCountdown)

onUnmounted(() => {
  if (countdownTimer) {
    clearInterval(countdownTimer)
    countdownTimer = null
  }
  if (copyResetTimer) {
    clearTimeout(copyResetTimer)
    copyResetTimer = null
  }
})

const copyCode = async () => {
  if (!props.notice.code) return
  const ok = await copyText(props.notice.code)
  if (ok) {
    copied.value = true
    message.success('优惠券代码已复制')
    if (copyResetTimer) clearTimeout(copyResetTimer)
    copyResetTimer = setTimeout(() => {
      copied.value = false
    }, 1800)
  } else {
    message.error('复制失败，请手动复制')
  }
}

const handleActionClick = () => {
  if (isExpired.value) return

  const code = props.notice.code
  const targetPath = props.notice.btnRoute || '/plans'
  const isExternal = /^https?:\/\//i.test(targetPath)

  if (props.notice.planName || props.notice.planId) {
    const query: Record<string, any> = {}
    if (props.notice.planName) query.auto_buy_name = props.notice.planName
    else if (props.notice.planId) query.auto_buy = props.notice.planId
    if (code) query.code = code
    if (props.notice.period) query.period = props.notice.period
    router.push({ path: '/plans', query })
    if (code) {
      copyText(code).catch(() => {})
    }
    emit('close')
    return
  }

  if (isExternal) {
    if (!openExternalLinkSafely(targetPath)) {
      window.location.assign(targetPath)
    }
    emit('close')
    return
  }

  router.push({
    path: targetPath,
    query: code ? { code } : undefined
  })
  if (code) {
    copyText(code).catch(() => {})
  }
  emit('close')
}
</script>

<style scoped>
.promo-notice-card {
  --promo-accent: #1f6b5b;
  --promo-accent-strong: #298773;
  --promo-bg: linear-gradient(145deg, rgba(41, 135, 115, 0.1) 0%, rgba(255, 255, 255, 0.96) 65%);
  --promo-border: rgba(41, 135, 115, 0.24);
  --promo-soft-bg: rgba(41, 135, 115, 0.1);
  --promo-code-bg: rgba(41, 135, 115, 0.06);
  --promo-code-border: rgba(41, 135, 115, 0.34);
  --promo-btn-bg: linear-gradient(135deg, #298773 0%, #37a38c 100%);

  padding: 18px;
  border-radius: 16px;
  background: var(--promo-bg);
  border: 1.5px solid var(--promo-border);
  display: flex;
  flex-direction: column;
  gap: 14px;
  box-sizing: border-box;
}

.promo-notice-card.is-compact {
  padding: 14px;
  border-radius: 14px;
  gap: 11px;
}

/* 主题色变体 */
.promo-notice-card.is-theme-gold {
  --promo-accent: #b45309;
  --promo-accent-strong: #d97706;
  --promo-bg: linear-gradient(145deg, rgba(245, 158, 11, 0.14) 0%, rgba(254, 249, 195, 0.32) 45%, #ffffff 100%);
  --promo-border: rgba(217, 119, 6, 0.28);
  --promo-soft-bg: rgba(245, 158, 11, 0.14);
  --promo-code-bg: rgba(254, 243, 199, 0.48);
  --promo-code-border: rgba(217, 119, 6, 0.38);
  --promo-btn-bg: linear-gradient(135deg, #d97706 0%, #f59e0b 100%);
}

.promo-notice-card.is-theme-red {
  --promo-accent: #dc2626;
  --promo-accent-strong: #ef4444;
  --promo-bg: linear-gradient(145deg, rgba(239, 68, 68, 0.1) 0%, #ffffff 70%);
  --promo-border: rgba(239, 68, 68, 0.26);
  --promo-soft-bg: rgba(239, 68, 68, 0.12);
  --promo-code-bg: rgba(254, 226, 226, 0.45);
  --promo-code-border: rgba(239, 68, 68, 0.34);
  --promo-btn-bg: linear-gradient(135deg, #dc2626 0%, #ef4444 100%);
}

.promo-notice-card.is-theme-purple {
  --promo-accent: #7e22ce;
  --promo-accent-strong: #9333ea;
  --promo-bg: linear-gradient(145deg, rgba(168, 85, 247, 0.1) 0%, #ffffff 70%);
  --promo-border: rgba(147, 51, 234, 0.26);
  --promo-soft-bg: rgba(168, 85, 247, 0.12);
  --promo-code-bg: rgba(243, 232, 255, 0.5);
  --promo-code-border: rgba(147, 51, 234, 0.34);
  --promo-btn-bg: linear-gradient(135deg, #7e22ce 0%, #9333ea 100%);
}

.promo-notice-card.is-theme-blue {
  --promo-accent: #1d4ed8;
  --promo-accent-strong: #2563eb;
  --promo-bg: linear-gradient(145deg, rgba(59, 130, 246, 0.1) 0%, #ffffff 70%);
  --promo-border: rgba(59, 130, 246, 0.26);
  --promo-soft-bg: rgba(59, 130, 246, 0.12);
  --promo-code-bg: rgba(219, 234, 254, 0.48);
  --promo-code-border: rgba(59, 130, 246, 0.34);
  --promo-btn-bg: linear-gradient(135deg, #1d4ed8 0%, #3b82f6 100%);
}

.promo-notice-card.is-theme-orange {
  --promo-accent: #c2410c;
  --promo-accent-strong: #ea580c;
  --promo-bg: linear-gradient(145deg, rgba(249, 115, 22, 0.12) 0%, #ffffff 70%);
  --promo-border: rgba(234, 88, 12, 0.26);
  --promo-soft-bg: rgba(249, 115, 22, 0.13);
  --promo-code-bg: rgba(255, 237, 213, 0.52);
  --promo-code-border: rgba(234, 88, 12, 0.34);
  --promo-btn-bg: linear-gradient(135deg, #ea580c 0%, #f97316 100%);
}

.promo-notice-card.is-theme-pink {
  --promo-accent: #be185d;
  --promo-accent-strong: #db2777;
  --promo-bg: linear-gradient(145deg, rgba(236, 72, 153, 0.1) 0%, #ffffff 70%);
  --promo-border: rgba(219, 39, 119, 0.24);
  --promo-soft-bg: rgba(236, 72, 153, 0.12);
  --promo-code-bg: rgba(252, 231, 243, 0.5);
  --promo-code-border: rgba(219, 39, 119, 0.34);
  --promo-btn-bg: linear-gradient(135deg, #db2777 0%, #ec4899 100%);
}

.promo-notice-card.is-theme-dark {
  --promo-accent: #334155;
  --promo-accent-strong: #0f172a;
  --promo-bg: linear-gradient(145deg, rgba(15, 23, 42, 0.08) 0%, #ffffff 70%);
  --promo-border: rgba(15, 23, 42, 0.18);
  --promo-soft-bg: rgba(15, 23, 42, 0.08);
  --promo-code-bg: rgba(241, 245, 249, 0.8);
  --promo-code-border: rgba(100, 116, 139, 0.35);
  --promo-btn-bg: linear-gradient(135deg, #1e293b 0%, #334155 100%);
}

.promo-header {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.promo-icon-badge {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--promo-soft-bg);
  color: var(--promo-accent);
}

.promo-heading {
  flex: 1;
  min-width: 0;
}

.promo-title {
  margin: 0;
  font-size: 16.5px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.4;
  white-space: pre-line;
  word-break: break-word;
}

.promo-notice-card.is-compact .promo-title {
  font-size: 15px;
}

.promo-desc {
  margin: 6px 0 0;
  font-size: 13px;
  color: #475569;
  line-height: 1.6;
  white-space: pre-line;
  word-break: break-word;
}

.promo-code-box {
  padding: 12px 14px;
  border-radius: 12px;
  border: 1.5px dashed var(--promo-code-border);
  background: var(--promo-code-bg);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.promo-code-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.promo-code-label {
  font-size: 11px;
  font-weight: 500;
  color: #64748b;
}

.promo-code-value {
  font-size: 20px;
  font-weight: 700;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  letter-spacing: 1.2px;
  color: var(--promo-accent);
  line-height: 1.25;
  word-break: break-all;
}

.promo-notice-card.is-compact .promo-code-value {
  font-size: 17px;
}

.promo-copy-btn {
  flex-shrink: 0;
  height: 32px;
  padding: 0 12px;
  border-radius: 9px;
  border: 1px solid var(--promo-code-border);
  background: #ffffff;
  color: var(--promo-accent);
  font-size: 12.5px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
  transition: transform 0.14s ease, background-color 0.16s ease;
}

.promo-copy-btn:hover {
  background: var(--promo-soft-bg);
}

.promo-copy-btn:active {
  transform: scale(0.95);
}

.promo-countdown-bar {
  padding: 9px 12px;
  border-radius: 10px;
  background: var(--promo-soft-bg);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.promo-countdown-bar.is-expired {
  background: rgba(148, 163, 184, 0.14);
}

.promo-countdown-left {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  font-weight: 500;
  color: #475569;
}

.promo-countdown-left svg {
  color: var(--promo-accent);
  flex-shrink: 0;
}

.promo-countdown-bar.is-expired .promo-countdown-left svg {
  color: #64748b;
}

.promo-countdown-pill {
  padding: 3px 10px;
  border-radius: 999px;
  background: var(--promo-accent-strong);
  color: #ffffff;
  font-size: 13px;
  font-weight: 700;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-variant-numeric: tabular-nums;
}

.promo-countdown-pill.is-expired {
  background: rgba(239, 68, 68, 0.14);
  color: #dc2626;
  font-family: inherit;
  font-size: 12px;
}

.promo-action-btn {
  width: 100%;
  height: 42px;
  padding: 0 16px;
  border: none;
  border-radius: 11px;
  background: var(--promo-btn-bg);
  color: #ffffff;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 6px 16px rgba(15, 23, 42, 0.12);
  transition: transform 0.15s ease, opacity 0.16s ease;
}

.promo-action-btn:hover:not(:disabled) {
  opacity: 0.94;
}

.promo-action-btn:active:not(:disabled) {
  transform: scale(0.985);
}

.promo-action-btn:disabled {
  background: #e2e8f0;
  color: #94a3b8;
  box-shadow: none;
  cursor: not-allowed;
}

.promo-expired-hint {
  margin: -4px 0 0;
  font-size: 11.5px;
  color: #94a3b8;
  text-align: center;
}

/* ==================== 深色模式适配 ==================== */
:global(html.dark) .promo-notice-card {
  --promo-bg: linear-gradient(145deg, rgba(41, 135, 115, 0.18) 0%, rgba(19, 28, 38, 0.96) 70%);
  --promo-code-bg: rgba(41, 135, 115, 0.14);
  --promo-accent: #5eead4;
}

:global(html.dark) .promo-notice-card.is-theme-gold {
  --promo-bg: linear-gradient(145deg, rgba(245, 158, 11, 0.18) 0%, rgba(19, 28, 38, 0.96) 70%);
  --promo-code-bg: rgba(245, 158, 11, 0.12);
  --promo-accent: #fcd34d;
}

:global(html.dark) .promo-notice-card.is-theme-red {
  --promo-bg: linear-gradient(145deg, rgba(239, 68, 68, 0.16) 0%, rgba(19, 28, 38, 0.96) 70%);
  --promo-code-bg: rgba(239, 68, 68, 0.12);
  --promo-accent: #fca5a5;
}

:global(html.dark) .promo-notice-card.is-theme-purple {
  --promo-bg: linear-gradient(145deg, rgba(168, 85, 247, 0.18) 0%, rgba(19, 28, 38, 0.96) 70%);
  --promo-code-bg: rgba(168, 85, 247, 0.12);
  --promo-accent: #d8b4fe;
}

:global(html.dark) .promo-notice-card.is-theme-blue {
  --promo-bg: linear-gradient(145deg, rgba(59, 130, 246, 0.18) 0%, rgba(19, 28, 38, 0.96) 70%);
  --promo-code-bg: rgba(59, 130, 246, 0.12);
  --promo-accent: #93c5fd;
}

:global(html.dark) .promo-notice-card.is-theme-orange {
  --promo-bg: linear-gradient(145deg, rgba(249, 115, 22, 0.18) 0%, rgba(19, 28, 38, 0.96) 70%);
  --promo-code-bg: rgba(249, 115, 22, 0.12);
  --promo-accent: #fdba74;
}

:global(html.dark) .promo-notice-card.is-theme-pink {
  --promo-bg: linear-gradient(145deg, rgba(236, 72, 153, 0.18) 0%, rgba(19, 28, 38, 0.96) 70%);
  --promo-code-bg: rgba(236, 72, 153, 0.12);
  --promo-accent: #f9a8d4;
}

:global(html.dark) .promo-notice-card.is-theme-dark {
  --promo-bg: linear-gradient(145deg, rgba(51, 65, 85, 0.35) 0%, rgba(19, 28, 38, 0.96) 70%);
  --promo-code-bg: rgba(30, 41, 59, 0.65);
  --promo-accent: #e2e8f0;
}

:global(html.dark) .promo-title {
  color: #f1f5f9;
}

:global(html.dark) .promo-desc,
:global(html.dark) .promo-code-label,
:global(html.dark) .promo-countdown-left {
  color: #94a3b8;
}

:global(html.dark) .promo-copy-btn {
  background: rgba(15, 23, 33, 0.85);
}

:global(html.dark) .promo-action-btn:disabled {
  background: rgba(148, 163, 184, 0.16);
  color: #64748b;
}
</style>
