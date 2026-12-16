<template>
  <Teleport to="body">
    <transition name="tgn-fade">
      <div
        v-if="visible && currentNotice"
        class="tgn-mask"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="'tgn-title-' + currentNotice.id"
        @click.stop
      >
        <div class="tgn-card" @click.stop>
          <div class="tgn-hero">
            <div class="tgn-icon-wrap" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 12 20 22 4 22 4 12" />
                <rect x="2" y="7" width="20" height="5" rx="1" />
                <line x1="12" y1="22" x2="12" y2="7" />
                <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
                <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
              </svg>
            </div>
            <div class="tgn-title-block">
              <div class="tgn-title-row">
                <h3 :id="'tgn-title-' + currentNotice.id" class="tgn-title">
                  {{ currentNotice.title || '流量与套餐变动通知' }}
                </h3>
                <span v-if="totalCount > 1" class="tgn-step-pill">
                  {{ currentIndex + 1 }} / {{ totalCount }}
                </span>
              </div>
              <div v-if="currentNotice.created_at_text" class="tgn-time">
                发放时间：{{ currentNotice.created_at_text }}
              </div>
            </div>
          </div>

          <div v-if="changeBadges.length > 0" class="tgn-badges">
            <div
              v-for="(badge, idx) in changeBadges"
              :key="idx"
              class="tgn-badge"
              :class="'tgn-badge--' + badge.tone"
            >
              <span class="tgn-badge-label">{{ badge.label }}</span>
              <strong class="tgn-badge-value">{{ badge.value }}</strong>
              <span v-if="badge.sub" class="tgn-badge-sub">{{ badge.sub }}</span>
            </div>
          </div>

          <div v-if="hasAfterSummary" class="tgn-summary-grid">
            <div v-if="currentNotice.changes?.after_total_gb" class="tgn-summary-item">
              <span class="tgn-summary-k">变动后总流量</span>
              <span class="tgn-summary-v">{{ currentNotice.changes.after_total_gb }} GB</span>
            </div>
            <div v-if="currentNotice.changes?.after_expired_at" class="tgn-summary-item">
              <span class="tgn-summary-k">当前到期时间</span>
              <span class="tgn-summary-v">{{ currentNotice.changes.after_expired_at }}</span>
            </div>
            <div v-if="currentNotice.changes?.reset_shifted_to" class="tgn-summary-item tgn-summary-item--wide">
              <span class="tgn-summary-k">下次重置时间顺延至</span>
              <span class="tgn-summary-v">{{ currentNotice.changes.reset_shifted_to }}</span>
            </div>
          </div>

          <div class="tgn-reason-box">
            <div class="tgn-reason-label">变动说明</div>
            <div class="tgn-reason-body">{{ currentNotice.reason || '系统已为您发放流量与套餐权益，变动现已生效。' }}</div>
          </div>

          <div v-if="errorText" class="tgn-error" role="alert">
            {{ errorText }}
          </div>

          <div class="tgn-foot">
            <button
              type="button"
              class="tgn-ack-btn"
              :disabled="confirming"
              @click="handleAck"
            >
              {{ confirming ? '确认中...' : '知道了' }}
            </button>
          </div>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'
import { apiClient, type TrafficGrantNotice } from '@/api/client'

interface Props {
  visible: boolean
  notices: TrafficGrantNotice[]
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'acked', id: number): void
  (e: 'finished'): void
}>()

const confirming = ref(false)
const errorText = ref('')
const totalInitial = ref(0)
const ackedInSession = ref(0)

watch(
  () => props.visible,
  (isOpen) => {
    if (isOpen) {
      totalInitial.value = Math.max(totalInitial.value, props.notices.length)
      errorText.value = ''
      lockBodyScroll(true)
      window.addEventListener('keydown', blockEscapeKey, true)
    } else {
      totalInitial.value = 0
      ackedInSession.value = 0
      errorText.value = ''
      lockBodyScroll(false)
      window.removeEventListener('keydown', blockEscapeKey, true)
    }
  },
  { immediate: true }
)

const currentNotice = computed<TrafficGrantNotice | null>(() =>
  props.notices.length > 0 ? props.notices[0] : null
)

const totalCount = computed(() => Math.max(totalInitial.value, ackedInSession.value + props.notices.length))
const currentIndex = computed(() => Math.min(ackedInSession.value, Math.max(0, totalCount.value - 1)))

interface ChangeBadge {
  label: string
  value: string
  sub?: string
  tone: 'traffic' | 'days' | 'plan'
}

const changeBadges = computed<ChangeBadge[]>(() => {
  const c = currentNotice.value?.changes
  if (!c) return []
  const list: ChangeBadge[] = []

  if (c.kind === 'plan_assign' && c.plan_name) {
    const modeText = c.assign_mode === 'reset' ? '重置为新套餐额度' : '叠加新套餐额度'
    list.push({
      label: '套餐发放',
      value: c.plan_name,
      sub: c.plan_gb ? `${c.plan_gb} GB · ${modeText}` : modeText,
      tone: 'plan'
    })
  }
  if (c.add_gb !== null && c.add_gb !== undefined && String(c.add_gb) !== '' && Number(c.add_gb) > 0) {
    list.push({
      label: '追加流量',
      value: `+${c.add_gb} GB`,
      sub: c.copies ? `按当前套餐 ×${c.copies} 份` : undefined,
      tone: 'traffic'
    })
  }
  if (c.days !== null && c.days !== undefined && Number(c.days) > 0) {
    list.push({
      label: '延长有效期',
      value: `+${c.days} 天`,
      tone: 'days'
    })
  }
  if (list.length === 0 && c.summary_text) {
    list.push({
      label: '权益变动',
      value: c.summary_text,
      tone: 'traffic'
    })
  }
  return list
})

const hasAfterSummary = computed(() => {
  const c = currentNotice.value?.changes
  return Boolean(c && (c.after_total_gb || c.after_expired_at || c.reset_shifted_to))
})

let previousOverflow = ''
function lockBodyScroll(lock: boolean): void {
  if (typeof document === 'undefined') return
  if (lock) {
    previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
  } else {
    document.body.style.overflow = previousOverflow
  }
}

// 严格遵守“仅「知道了」按钮可关闭”约束：拦截 ESC 按键
function blockEscapeKey(event: KeyboardEvent): void {
  if (event.key === 'Escape' || event.key === 'Esc') {
    event.preventDefault()
    event.stopPropagation()
  }
}

async function handleAck(): Promise<void> {
  const item = currentNotice.value
  if (!item || confirming.value) return
  confirming.value = true
  errorText.value = ''
  try {
    await apiClient.ackTrafficGrantNotice(item.id)
    ackedInSession.value += 1
    const isLast = props.notices.length <= 1
    emit('acked', item.id)
    if (isLast) {
      emit('finished')
    }
  } catch {
    errorText.value = '确认失败，请检查网络后重试'
  } finally {
    confirming.value = false
  }
}

onUnmounted(() => {
  lockBodyScroll(false)
  window.removeEventListener('keydown', blockEscapeKey, true)
})
</script>

<style scoped>
.tgn-mask {
  position: fixed;
  inset: 0;
  z-index: 99995;
  background: rgba(15, 23, 42, 0.58);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: max(18px, env(safe-area-inset-top, 18px)) 16px max(18px, env(safe-area-inset-bottom, 18px));
  overscroll-behavior: contain;
}

.tgn-card {
  width: 440px;
  max-width: 100%;
  max-height: 88dvh;
  overflow-y: auto;
  overscroll-behavior: contain;
  border-radius: 22px;
  padding: 24px 22px 20px;
  background: #ffffff;
  color: #0f172a;
  border: 1px solid rgba(15, 23, 42, 0.08);
  box-shadow: 0 28px 64px rgba(15, 23, 42, 0.28);
  display: flex;
  flex-direction: column;
  gap: 16px;
}

:global(html.dark) .tgn-card {
  background: #141d26;
  color: #f1f5f9;
  border-color: rgba(148, 163, 184, 0.16);
  box-shadow: 0 28px 64px rgba(0, 0, 0, 0.52);
}

.tgn-hero {
  display: flex;
  align-items: flex-start;
  gap: 14px;
}

.tgn-icon-wrap {
  width: 46px;
  height: 46px;
  border-radius: 14px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  background: linear-gradient(135deg, #298773, #43b39c);
  box-shadow: 0 10px 22px rgba(41, 135, 115, 0.28);
}

.tgn-title-block {
  flex: 1;
  min-width: 0;
}

.tgn-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.tgn-title {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  line-height: 1.35;
  word-break: break-word;
}

.tgn-step-pill {
  flex-shrink: 0;
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  color: #1f6f5d;
  background: rgba(67, 179, 156, 0.14);
}

:global(html.dark) .tgn-step-pill {
  color: #7ee3cd;
  background: rgba(67, 179, 156, 0.2);
}

.tgn-time {
  margin-top: 4px;
  font-size: 12.5px;
  color: #64748b;
}

:global(html.dark) .tgn-time {
  color: #94a3b8;
}

.tgn-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.tgn-badge {
  flex: 1 1 130px;
  padding: 12px 14px;
  border-radius: 14px;
  display: flex;
  flex-direction: column;
  gap: 3px;
  border: 1px solid transparent;
}

.tgn-badge--traffic {
  background: rgba(67, 179, 156, 0.1);
  border-color: rgba(67, 179, 156, 0.28);
}

.tgn-badge--days {
  background: rgba(59, 130, 246, 0.09);
  border-color: rgba(59, 130, 246, 0.24);
}

.tgn-badge--plan {
  background: rgba(168, 85, 247, 0.09);
  border-color: rgba(168, 85, 247, 0.24);
}

.tgn-badge-label {
  font-size: 12px;
  color: #64748b;
  font-weight: 500;
}

:global(html.dark) .tgn-badge-label {
  color: #94a3b8;
}

.tgn-badge-value {
  font-size: 18px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.25;
}

:global(html.dark) .tgn-badge-value {
  color: #f8fafc;
}

.tgn-badge--traffic .tgn-badge-value {
  color: #1f7a67;
}

:global(html.dark) .tgn-badge--traffic .tgn-badge-value {
  color: #6ee7ce;
}

.tgn-badge-sub {
  font-size: 11.5px;
  color: #64748b;
}

:global(html.dark) .tgn-badge-sub {
  color: #94a3b8;
}

.tgn-summary-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px 12px;
  padding: 11px 14px;
  border-radius: 12px;
  background: #f8fafc;
  border: 1px solid rgba(15, 23, 42, 0.06);
}

:global(html.dark) .tgn-summary-grid {
  background: rgba(255, 255, 255, 0.04);
  border-color: rgba(148, 163, 184, 0.12);
}

.tgn-summary-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.tgn-summary-item--wide {
  grid-column: 1 / -1;
}

.tgn-summary-k {
  font-size: 11.5px;
  color: #64748b;
}

:global(html.dark) .tgn-summary-k {
  color: #94a3b8;
}

.tgn-summary-v {
  font-size: 13.5px;
  font-weight: 600;
}

.tgn-reason-box {
  padding: 12px 14px;
  border-radius: 14px;
  background: #f1f5f9;
  border: 1px solid rgba(15, 23, 42, 0.06);
}

:global(html.dark) .tgn-reason-box {
  background: rgba(148, 163, 184, 0.08);
  border-color: rgba(148, 163, 184, 0.14);
}

.tgn-reason-label {
  font-size: 12px;
  font-weight: 600;
  color: #475569;
  margin-bottom: 5px;
}

:global(html.dark) .tgn-reason-label {
  color: #cbd5e1;
}

.tgn-reason-body {
  white-space: pre-wrap;
  word-break: break-word;
  font-size: 14px;
  line-height: 1.65;
  color: #1e293b;
}

:global(html.dark) .tgn-reason-body {
  color: #e2e8f0;
}

.tgn-error {
  font-size: 13px;
  color: #dc2626;
  background: rgba(239, 68, 68, 0.1);
  border-radius: 10px;
  padding: 8px 12px;
}

:global(html.dark) .tgn-error {
  color: #fca5a5;
}

.tgn-foot {
  margin-top: 2px;
}

.tgn-ack-btn {
  width: 100%;
  border: none;
  border-radius: 14px;
  min-height: 46px;
  padding: 0 24px;
  font-size: 15px;
  font-weight: 600;
  color: #ffffff;
  background: linear-gradient(135deg, #298773, #43b39c);
  box-shadow: 0 8px 20px rgba(41, 135, 115, 0.25);
  cursor: pointer;
  touch-action: manipulation;
  transition: transform 0.15s ease, opacity 0.15s ease, box-shadow 0.15s ease;
}

.tgn-ack-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 10px 24px rgba(41, 135, 115, 0.34);
}

.tgn-ack-btn:active:not(:disabled) {
  transform: translateY(0);
}

.tgn-ack-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.tgn-fade-enter-active,
.tgn-fade-leave-active {
  transition: opacity 0.2s ease;
}

.tgn-fade-enter-from,
.tgn-fade-leave-to {
  opacity: 0;
}
</style>
