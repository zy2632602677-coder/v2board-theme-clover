<template>
  <Teleport to="body">
    <Transition name="sub-detail-fade">
      <div
        v-if="show && subscription"
        class="sub-detail-overlay"
        :style="overlayViewportStyle"
        @click.self="handleClose"
      >
        <div
          class="sub-detail-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sub-detail-title"
        >
          <!-- 移动端底部抽屉顶部指示横条 -->
          <div class="sub-detail-sheet-handle" aria-hidden="true"></div>

          <!-- 弹窗头部 -->
          <div class="sub-detail-head" :class="headStateClass">
            <div class="sub-detail-icon" :class="headStateClass" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                <path d="M4 11a9 9 0 0 1 9 9" />
                <path d="M4 4a16 16 0 0 1 16 16" />
                <circle cx="5" cy="19" r="1.6" fill="currentColor" />
              </svg>
            </div>
            <div class="sub-detail-title-wrap">
              <div class="sub-detail-title-row">
                <h3 id="sub-detail-title" class="sub-detail-title">{{ planName }}</h3>
              </div>
              <div class="sub-detail-badges">
                <span v-if="slotLabel" class="sub-detail-badge is-slot">{{ slotLabel }}</span>
                <span class="sub-detail-badge" :class="statusBadgeClass">
                  <span v-if="subscription.is_active && subscription.is_primary" class="status-live-dot" aria-hidden="true"></span>
                  {{ statusText }}
                </span>
                <span class="sub-detail-badge is-billing">
                  {{ subscription.billing_type === 'onetime' ? '一次性套餐' : '周期套餐' }}
                </span>
              </div>
            </div>
            <button
              type="button"
              class="sub-detail-close"
              :disabled="busy"
              @click="handleClose"
              aria-label="关闭"
            >
              ✕
            </button>
          </div>

          <!-- 弹窗主体 -->
          <div ref="bodyRef" class="sub-detail-body">
            <!-- 下发状态提示条 -->
            <div class="sub-detail-delivery-strip" :class="deliveryStripClass">
              <span class="delivery-strip-dot" aria-hidden="true"></span>
              <span>{{ deliveryStripText }}</span>
            </div>

            <!-- 流量配额与上传下载明细 -->
            <div class="sub-detail-traffic-box">
              <div class="sub-detail-traffic-top">
                <div class="sub-detail-traffic-reading">
                  <strong class="used-val">{{ formatTraffic(usedBytes) }}</strong>
                  <span class="sep">/</span>
                  <span class="total-val">{{ formatTraffic(totalBytes) }}</span>
                </div>
                <div class="sub-detail-traffic-right">
                  <span class="remain-text">剩余 <strong>{{ formatTraffic(remainingBytes) }}</strong></span>
                  <span class="percent-pill" :class="trafficLevelClass">{{ Math.round(trafficPercent) }}%</span>
                </div>
              </div>
              <div
                class="sub-detail-progress-track"
                role="progressbar"
                :aria-valuenow="Math.round(trafficPercent)"
                aria-valuemin="0"
                aria-valuemax="100"
              >
                <div
                  class="sub-detail-progress-fill"
                  :class="trafficLevelClass"
                  :style="{ width: `${Math.min(100, Math.max(trafficPercent, usedBytes > 0 ? 1.8 : 0))}%` }"
                ></div>
              </div>
              <div class="sub-detail-traffic-split">
                <span>
                  <em class="split-arrow is-up">↑</em> 上传 <strong>{{ formatTraffic(uploadBytes) }}</strong>
                </span>
                <span>
                  <em class="split-arrow is-down">↓</em> 下载 <strong>{{ formatTraffic(downloadBytes) }}</strong>
                </span>
              </div>
            </div>

            <!-- 4 项关键参数 2x2 网格 -->
            <div class="sub-detail-meta-grid">
              <div class="sub-detail-meta-cell">
                <span class="meta-label">到期时间</span>
                <strong class="meta-value is-mono">{{ expireDisplayText }}</strong>
                <span v-if="expireRemainHint" class="meta-sub">{{ expireRemainHint }}</span>
              </div>
              <div class="sub-detail-meta-cell">
                <span class="meta-label">下次重置时间</span>
                <strong class="meta-value" :class="{ 'is-mono': Boolean(subscription.next_reset_at) }">{{ resetDayDisplayText }}</strong>
                <span v-if="resetRemainHint" class="meta-sub">{{ resetRemainHint }}</span>
              </div>
              <div class="sub-detail-meta-cell">
                <span class="meta-label">同时在线设备</span>
                <strong class="meta-value">{{ deviceLimitDisplayText }}</strong>
              </div>
              <div class="sub-detail-meta-cell">
                <span class="meta-label">速率限制</span>
                <strong class="meta-value">{{ speedLimitDisplayText }}</strong>
              </div>
            </div>

            <!-- 可折叠套餐说明（仅桌面端展示，手机端改为下方轻量跳转） -->
            <div v-if="subscription.plan?.content && !isMobileViewport" ref="introWrapRef" class="sub-detail-intro-wrap">
              <button
                type="button"
                class="sub-detail-intro-toggle"
                :aria-expanded="showPlanIntro"
                @click="togglePlanIntro"
              >
                <span>{{ showPlanIntro ? '收起套餐说明' : '查看套餐说明' }}</span>
                <svg
                  class="intro-chevron"
                  :class="{ 'is-open': showPlanIntro }"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
              <div v-if="showPlanIntro" class="sub-detail-intro-body">
                <PlanContentRenderer
                  :content="subscription.plan.content"
                  :plan="effectivePlanMeta"
                  compact
                />
              </div>
            </div>

            <!-- 手机端替代为一行轻量跳转文字，保持抽屉一屏清爽 -->
            <button
              v-if="subscription.plan?.content"
              type="button"
              class="sub-detail-mobile-plans-link"
              :disabled="busy"
              @click="goToPlansIntro"
            >
              <span>去套餐页查看完整介绍</span>
              <span class="sub-detail-mobile-plans-arrow" aria-hidden="true">→</span>
            </button>
          </div>

          <!-- 底部单订阅操作栏 -->
          <div class="sub-detail-footer">
            <!-- 主操作优先置顶（移动端通栏醒目展示，桌面端靠右） -->
            <button
              v-if="subscription.is_active && !subscription.is_primary"
              type="button"
              class="sub-detail-btn is-primary sub-detail-primary-cta"
              :disabled="busy"
              @click="emit('switch-primary', subscription)"
            >
              {{ settingPrimary ? '切换中...' : '切换为此订阅' }}
            </button>
            <button
              v-else-if="!subscription.is_active && subscription.plan_id"
              type="button"
              class="sub-detail-btn is-primary sub-detail-primary-cta"
              :disabled="busy"
              @click="emit('renew', subscription)"
            >
              重新购买
            </button>

            <!-- 次级操作组（移动端等宽并排，桌面端左右分区） -->
            <div class="sub-detail-secondary-actions">
              <button
                type="button"
                class="sub-detail-btn is-danger"
                :disabled="busy"
                @click="emit('delete', subscription)"
              >
                删除订阅
              </button>

              <button
                v-if="subscription.is_active && canResetThisSubTraffic"
                type="button"
                class="sub-detail-btn is-warning"
                :disabled="busy"
                @click="emit('reset-traffic', subscription)"
              >
                {{ resetTrafficBtnLabel }}
              </button>

              <button
                v-if="subscription.is_active && subscription.plan_id"
                type="button"
                class="sub-detail-btn is-secondary"
                :disabled="busy"
                @click="emit('renew', subscription)"
              >
                续费此订阅
              </button>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import type { UserSubscriptionItem } from '@/api/client'
import PlanContentRenderer from '@/components/PlanContentRenderer.vue'

const router = useRouter()

const props = withDefaults(
  defineProps<{
    show: boolean
    subscription: UserSubscriptionItem | null
    slotLabel?: string
    isXboard?: boolean
    settingPrimary?: boolean
    resettingTraffic?: boolean
  }>(),
  {
    slotLabel: '',
    isXboard: true,
    settingPrimary: false,
    resettingTraffic: false
  }
)

const emit = defineEmits<{
  (e: 'update:show', value: boolean): void
  (e: 'switch-primary', sub: UserSubscriptionItem): void
  (e: 'renew', sub: UserSubscriptionItem): void
  (e: 'reset-traffic', sub: UserSubscriptionItem): void
  (e: 'delete', sub: UserSubscriptionItem): void
}>()

const showPlanIntro = ref(false)
const bodyRef = ref<HTMLElement | null>(null)
const introWrapRef = ref<HTMLElement | null>(null)

const togglePlanIntro = () => {
  showPlanIntro.value = !showPlanIntro.value
  if (showPlanIntro.value) {
    nextTick(() => {
      introWrapRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }
}

const effectivePlanMeta = computed(() => {
  const s = props.subscription
  if (!s) return null
  return {
    name: planName.value,
    transfer_enable: s.transfer_enable || s.plan?.transfer_enable || null,
    speed_limit: s.speed_limit ?? s.plan?.speed_limit ?? null,
    device_limit: s.device_limit ?? s.plan?.device_limit ?? null
  }
})
const visualViewportHeight = ref<number | null>(null)
const visualViewportOffsetTop = ref(0)
const isMobileViewport = ref(typeof window !== 'undefined' ? window.innerWidth <= 768 : false)

const goToPlansIntro = () => {
  if (busy.value) return
  emit('update:show', false)
  router.push('/plans')
}

const updateVisualViewport = () => {
  if (typeof window === 'undefined') return
  isMobileViewport.value = window.innerWidth <= 768
  const vv = window.visualViewport
  if (vv && vv.height > 0) {
    visualViewportHeight.value = Math.round(vv.height)
    visualViewportOffsetTop.value = Math.max(0, Math.round(vv.offsetTop))
  } else if (window.innerHeight > 0) {
    visualViewportHeight.value = Math.round(window.innerHeight)
    visualViewportOffsetTop.value = 0
  }
}

const overlayViewportStyle = computed(() => {
  if (!visualViewportHeight.value) return undefined
  return {
    '--sub-modal-vvh': `${visualViewportHeight.value}px`,
    '--sub-modal-vvt': `${visualViewportOffsetTop.value}px`
  } as Record<string, string>
})

const bindViewportListeners = () => {
  if (typeof window === 'undefined') return
  updateVisualViewport()
  window.addEventListener('resize', updateVisualViewport)
  window.visualViewport?.addEventListener('resize', updateVisualViewport)
  window.visualViewport?.addEventListener('scroll', updateVisualViewport)
}

const unbindViewportListeners = () => {
  if (typeof window === 'undefined') return
  window.removeEventListener('resize', updateVisualViewport)
  window.visualViewport?.removeEventListener('resize', updateVisualViewport)
  window.visualViewport?.removeEventListener('scroll', updateVisualViewport)
}

// 锁定底层页面滚动，避免手机端滑动弹窗内容时穿透带动页面滚动
let lockedByDetailModal = false
let prevBodyOverflow = ''
let prevHtmlOverflow = ''

const lockPageScroll = () => {
  if (lockedByDetailModal || typeof document === 'undefined') return
  lockedByDetailModal = true
  prevBodyOverflow = document.body.style.overflow
  prevHtmlOverflow = document.documentElement.style.overflow
  document.documentElement.style.overflow = 'hidden'
  document.body.style.overflow = 'hidden'
}

const unlockPageScroll = () => {
  if (!lockedByDetailModal || typeof document === 'undefined') return
  lockedByDetailModal = false
  document.documentElement.style.overflow = prevHtmlOverflow
  document.body.style.overflow = prevBodyOverflow
}

watch(
  () => props.show,
  (val) => {
    if (val) {
      lockPageScroll()
      bindViewportListeners()
    } else {
      unlockPageScroll()
      unbindViewportListeners()
    }
  },
  { immediate: true }
)

watch(
  () => [props.show, props.subscription?.id],
  () => {
    showPlanIntro.value = false
  }
)

const busy = computed(() => Boolean(props.settingPrimary || props.resettingTraffic))

const planName = computed(() => {
  const s = props.subscription
  if (!s) return ''
  return s.plan?.name || s.plan_name || `套餐 #${s.plan_id}`
})

const headStateClass = computed(() => {
  const s = props.subscription
  if (!s) return ''
  if (s.is_active && s.is_primary) return 'is-primary'
  if (s.is_active) return 'is-standby'
  return 'is-inactive'
})

const statusText = computed(() => {
  const s = props.subscription
  if (!s) return ''
  if (s.is_active && s.is_primary) return '当前下发中'
  if (s.is_active) return '备用生效中'
  if (s.status === 'exhausted') return '流量已耗尽'
  return '已过期'
})

const statusBadgeClass = computed(() => {
  const s = props.subscription
  if (!s) return ''
  if (s.is_active && s.is_primary) return 'is-primary'
  if (s.is_active) return 'is-standby'
  return 'is-inactive'
})

const deliveryStripClass = computed(() => {
  const s = props.subscription
  if (!s) return ''
  if (s.is_active && s.is_primary) return 'is-primary'
  if (s.is_active) return 'is-standby'
  return 'is-inactive'
})

const deliveryStripText = computed(() => {
  const s = props.subscription
  if (!s) return ''
  if (s.is_active && s.is_primary) {
    return '当前账号的统一订阅链接正在下发此订阅节点，客户端刷新即可同步最新状态。'
  }
  if (s.is_active) {
    return '点击下方「切换为此订阅」后，在客户端点一次更新订阅即可自动下发此订阅（无需重新复制链接）。'
  }
  return '该订阅已失效，无法再作为统一订阅链接下发；您可以重新购买或删除此历史记录。'
})

const uploadBytes = computed(() => Number(props.subscription?.u || 0))
const downloadBytes = computed(() => Number(props.subscription?.d || 0))
const usedBytes = computed(() => uploadBytes.value + downloadBytes.value)
const totalBytes = computed(() => Number(props.subscription?.transfer_enable || 0))
const remainingBytes = computed(() => Math.max(0, totalBytes.value - usedBytes.value))

const trafficPercent = computed(() => {
  if (totalBytes.value <= 0) return 0
  return Math.min((usedBytes.value / totalBytes.value) * 100, 100)
})

const trafficLevelClass = computed(() => {
  if (trafficPercent.value >= 90) return 'level-danger'
  if (trafficPercent.value >= 70) return 'level-warning'
  return 'level-normal'
})

const isExpiredNow = computed(() => {
  const exp = props.subscription?.expired_at
  if (!exp) return false
  return exp * 1000 <= Date.now()
})

const canResetThisSubTraffic = computed(() => {
  const s = props.subscription
  if (!s || !s.is_active || isExpiredNow.value) return false
  const plan = s.plan
  if (!plan) return false
  const threshold = props.isXboard ? 70 : 80
  if (trafficPercent.value < threshold) return false
  if (props.isXboard) return true
  return plan.reset_price !== null && plan.reset_price !== undefined
})

const resetTrafficBtnLabel = computed(() => {
  if (props.resettingTraffic) return '重置中...'
  const rp = props.subscription?.plan?.reset_price
  if (rp !== null && rp !== undefined) {
    return `重置流量 ¥${(Number(rp) / 100).toFixed(2)}`
  }
  return '重置流量'
})

const expireDisplayText = computed(() => {
  const s = props.subscription
  if (!s) return '-'
  if (s.billing_type === 'onetime' || !s.expired_at) return '长期有效'
  const d = new Date(s.expired_at * 1000)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
})

const expireRemainHint = computed(() => {
  const s = props.subscription
  if (!s || s.billing_type === 'onetime' || !s.expired_at) {
    return s?.billing_type === 'onetime' ? '一次性不限时' : ''
  }
  const diffMs = s.expired_at * 1000 - Date.now()
  if (diffMs <= 0) return '已过期'
  const days = Math.ceil(diffMs / 86400000)
  return `剩余约 ${days} 天`
})

const resetDayDisplayText = computed(() => {
  const s = props.subscription
  if (!s) return '-'
  if (s.billing_type === 'onetime') return '无周期重置'
  if (s.next_reset_at && Number(s.next_reset_at) > 0) {
    const d = new Date(Number(s.next_reset_at) * 1000)
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
  }
  if (s.reset_day === null || s.reset_day === undefined) return '无周期重置'
  const days = Number(s.reset_day)
  return days <= 0 ? '即将重置' : `${days} 天后重置`
})

const resetRemainHint = computed(() => {
  const s = props.subscription
  if (!s || s.billing_type === 'onetime') return ''
  if (!s.next_reset_at || Number(s.next_reset_at) <= 0) return ''
  const diffMs = Number(s.next_reset_at) * 1000 - Date.now()
  if (diffMs <= 0) return '即将重置'
  const days = Math.ceil(diffMs / 86400000)
  return `${days} 天后按购买周期重置`
})

const deviceLimitDisplayText = computed(() => {
  const s = props.subscription
  if (!s) return '-'
  const limit = s.device_limit ?? s.plan?.device_limit
  if (!limit || Number(limit) <= 0) return '不限制'
  return `${limit} 台`
})

const speedLimitDisplayText = computed(() => {
  const s = props.subscription
  if (!s) return '-'
  const limit = s.speed_limit ?? s.plan?.speed_limit
  if (!limit || Number(limit) <= 0) return '不限速'
  const num = Number(limit)
  return `${num >= 10 ? num.toFixed(0) : num.toFixed(1)} Mbps`
})

const formatTraffic = (bytes: number): string => {
  if (!bytes || bytes <= 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let size = bytes
  let idx = 0
  while (size >= 1024 && idx < units.length - 1) {
    size /= 1024
    idx++
  }
  return `${size.toFixed(2)} ${units[idx]}`
}

const handleClose = () => {
  if (busy.value) return
  emit('update:show', false)
}

const handleKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && props.show && !busy.value) {
    emit('update:show', false)
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  unlockPageScroll()
  unbindViewportListeners()
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<style scoped>
.sub-detail-overlay {
  position: fixed;
  inset: 0;
  z-index: 2500;
  background: rgba(15, 23, 42, 0.58);
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: max(16px, env(safe-area-inset-top, 16px)) 16px max(16px, env(safe-area-inset-bottom, 16px));
  box-sizing: border-box;
  overscroll-behavior: contain;
}

.sub-detail-dialog {
  width: 100%;
  max-width: 520px;
  max-height: calc(100vh - 32px);
  max-height: calc(100dvh - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px) - 32px);
  display: flex;
  flex-direction: column;
  border-radius: 18px;
  background: #ffffff;
  color: #0f172a;
  box-shadow: 0 24px 64px rgba(15, 23, 42, 0.28);
  border: 1px solid rgba(148, 163, 184, 0.24);
  overflow: hidden;
  box-sizing: border-box;
}

.sub-detail-sheet-handle {
  display: none;
}

.sub-detail-head {
  flex-shrink: 0;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 18px 20px 14px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.18);
}

.sub-detail-head.is-primary {
  background: linear-gradient(135deg, rgba(13, 148, 136, 0.11), rgba(13, 148, 136, 0.02));
}

.sub-detail-head.is-standby {
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.09), rgba(148, 163, 184, 0.02));
}

.sub-detail-head.is-inactive {
  background: linear-gradient(135deg, rgba(239, 68, 68, 0.08), rgba(245, 158, 11, 0.02));
}

.sub-detail-icon {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sub-detail-icon.is-primary {
  background: rgba(13, 148, 136, 0.16);
  color: #0f766e;
}

.sub-detail-icon.is-standby {
  background: rgba(59, 130, 246, 0.14);
  color: #2563eb;
}

.sub-detail-icon.is-inactive {
  background: rgba(239, 68, 68, 0.14);
  color: #dc2626;
}

.sub-detail-title-wrap {
  flex: 1;
  min-width: 0;
}

.sub-detail-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.sub-detail-title {
  margin: 0;
  font-size: 16.5px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.35;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sub-detail-badges {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 6px;
}

.sub-detail-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
}

.sub-detail-badge.is-slot {
  background: rgba(15, 23, 42, 0.07);
  color: #334155;
}

.sub-detail-badge.is-primary {
  background: rgba(13, 148, 136, 0.16);
  color: #0f766e;
}

.sub-detail-badge.is-standby {
  background: rgba(59, 130, 246, 0.14);
  color: #1d4ed8;
}

.sub-detail-badge.is-inactive {
  background: rgba(239, 68, 68, 0.14);
  color: #dc2626;
}

.sub-detail-badge.is-billing {
  background: rgba(148, 163, 184, 0.18);
  color: #475569;
}

.status-live-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #0d9488;
  box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.22);
}

.sub-detail-close {
  flex-shrink: 0;
  width: 30px;
  height: 30px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: rgba(148, 163, 184, 0.12);
  color: #64748b;
  font-size: 14px;
  cursor: pointer;
  padding: 0;
  line-height: 1;
  border-radius: 50%;
  transition: color 0.15s ease, background 0.15s ease;
}

.sub-detail-close:hover:not(:disabled) {
  color: #334155;
  background: rgba(148, 163, 184, 0.22);
}

.sub-detail-body {
  flex: 1;
  min-height: 0;
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  overflow-y: auto;
  overflow-x: hidden;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
}

/* 严禁 Flex 列滚动容器压缩子卡片（尤其是带 overflow:hidden 的套餐说明折叠框） */
.sub-detail-body > * {
  flex-shrink: 0;
}

.sub-detail-delivery-strip {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 9px 12px;
  border-radius: 10px;
  font-size: 12.5px;
  line-height: 1.5;
}

.sub-detail-delivery-strip.is-primary {
  background: rgba(13, 148, 136, 0.08);
  border: 1px solid rgba(13, 148, 136, 0.22);
  color: #0f766e;
}

.sub-detail-delivery-strip.is-standby {
  background: rgba(59, 130, 246, 0.07);
  border: 1px solid rgba(59, 130, 246, 0.2);
  color: #1e40af;
}

.sub-detail-delivery-strip.is-inactive {
  background: rgba(239, 68, 68, 0.07);
  border: 1px solid rgba(239, 68, 68, 0.22);
  color: #991b1b;
}

.delivery-strip-dot {
  flex-shrink: 0;
  width: 7px;
  height: 7px;
  margin-top: 5px;
  border-radius: 50%;
  background: currentColor;
}

.sub-detail-traffic-box {
  padding: 13px 14px;
  border-radius: 12px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.sub-detail-traffic-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
}

.sub-detail-traffic-reading {
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
}

.sub-detail-traffic-reading .used-val {
  font-size: 17px;
  font-weight: 700;
  color: #0f172a;
}

.sub-detail-traffic-reading .sep,
.sub-detail-traffic-reading .total-val {
  font-size: 13px;
  color: #64748b;
}

.sub-detail-traffic-right {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 12.5px;
  color: #475569;
}

.percent-pill {
  padding: 1px 7px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 700;
}

.percent-pill.level-normal {
  background: rgba(16, 185, 129, 0.14);
  color: #047857;
}

.percent-pill.level-warning {
  background: rgba(245, 158, 11, 0.16);
  color: #b45309;
}

.percent-pill.level-danger {
  background: rgba(239, 68, 68, 0.15);
  color: #dc2626;
}

.sub-detail-progress-track {
  flex-shrink: 0;
  height: 8px;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.22);
  overflow: hidden;
}

.sub-detail-progress-fill {
  height: 100%;
  border-radius: 999px;
  transition: width 0.25s ease;
}

.sub-detail-progress-fill.level-normal {
  background: linear-gradient(90deg, #0d9488, #10b981);
}

.sub-detail-progress-fill.level-warning {
  background: linear-gradient(90deg, #f59e0b, #fb923c);
}

.sub-detail-progress-fill.level-danger {
  background: linear-gradient(90deg, #ef4444, #f43f5e);
}

.sub-detail-traffic-split {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 12px;
  color: #64748b;
}

.sub-detail-traffic-split strong {
  color: #334155;
  font-weight: 600;
}

.split-arrow {
  font-style: normal;
  font-weight: 700;
}

.split-arrow.is-up {
  color: #3b82f6;
}

.split-arrow.is-down {
  color: #0d9488;
}

.sub-detail-meta-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.sub-detail-meta-cell {
  padding: 10px 12px;
  border-radius: 10px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.meta-label {
  font-size: 11.5px;
  color: #64748b;
}

.meta-value {
  font-size: 13.5px;
  font-weight: 700;
  color: #0f172a;
}

.meta-value.is-mono {
  font-variant-numeric: tabular-nums;
}

.meta-sub {
  font-size: 11px;
  color: #0f766e;
  font-weight: 600;
}

.sub-detail-intro-wrap {
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  overflow: hidden;
}

.sub-detail-mobile-plans-link {
  display: none;
}

.sub-detail-intro-toggle {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 9px 12px;
  background: transparent;
  border: none;
  font-size: 12.5px;
  font-weight: 600;
  color: #334155;
  cursor: pointer;
}

.sub-detail-intro-toggle:hover {
  color: #0f766e;
}

.intro-chevron {
  transition: transform 0.2s ease;
}

.intro-chevron.is-open {
  transform: rotate(180deg);
}

.sub-detail-intro-body {
  padding: 12px;
  border-top: 1px dashed rgba(148, 163, 184, 0.28);
  font-size: 12.5px;
  color: #334155;
  --pcr-heading: #0f172a;
  --pcr-strong: #0f766e;
  --pcr-accent: #0d9488;
}

.sub-detail-footer {
  flex-shrink: 0;
  padding: 13px 20px 16px;
  border-top: 1px solid rgba(148, 163, 184, 0.18);
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  background: #fafafa;
}

.sub-detail-secondary-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  flex: 1;
}

.sub-detail-secondary-actions > .sub-detail-btn.is-danger {
  margin-right: auto;
}

.sub-detail-primary-cta {
  order: 2;
}

.sub-detail-btn {
  padding: 8px 14px;
  border-radius: 9px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  border: 1px solid transparent;
  transition: all 0.15s ease;
  white-space: nowrap;
}

.sub-detail-btn.is-primary {
  background: #0d9488;
  border-color: #0d9488;
  color: #ffffff;
}

.sub-detail-btn.is-primary:hover:not(:disabled) {
  background: #0f766e;
  border-color: #0f766e;
}

.sub-detail-btn.is-secondary {
  background: rgba(13, 148, 136, 0.1);
  border-color: rgba(13, 148, 136, 0.32);
  color: #0f766e;
}

.sub-detail-btn.is-secondary:hover:not(:disabled) {
  background: rgba(13, 148, 136, 0.18);
}

.sub-detail-btn.is-warning {
  background: rgba(245, 158, 11, 0.14);
  border-color: rgba(245, 158, 11, 0.36);
  color: #b45309;
}

.sub-detail-btn.is-warning:hover:not(:disabled) {
  background: #f59e0b;
  border-color: #f59e0b;
  color: #ffffff;
}

.sub-detail-btn.is-danger {
  background: rgba(239, 68, 68, 0.08);
  border-color: rgba(239, 68, 68, 0.3);
  color: #dc2626;
}

.sub-detail-btn.is-danger:hover:not(:disabled) {
  background: #dc2626;
  border-color: #dc2626;
  color: #ffffff;
}

.sub-detail-btn:disabled {
  opacity: 0.48;
  cursor: not-allowed;
}

.sub-detail-fade-enter-active,
.sub-detail-fade-leave-active {
  transition: opacity 0.18s ease;
}

.sub-detail-fade-enter-active .sub-detail-dialog,
.sub-detail-fade-leave-active .sub-detail-dialog {
  transition: transform 0.18s ease, opacity 0.18s ease;
}

.sub-detail-fade-enter-from,
.sub-detail-fade-leave-to {
  opacity: 0;
}

.sub-detail-fade-enter-from .sub-detail-dialog,
.sub-detail-fade-leave-to .sub-detail-dialog {
  transform: scale(0.96) translateY(6px);
  opacity: 0;
}

@media (max-width: 768px) {
  .sub-detail-overlay {
    top: var(--sub-modal-vvt, 0px);
    bottom: auto;
    height: var(--sub-modal-vvh, 100%);
    align-items: flex-end;
    justify-content: center;
    /* 针对 iOS Chrome / Safari 可视视口：严格基于真实可视高度定位，顶部留出遮罩空白方便关闭 */
    padding: max(36px, env(safe-area-inset-top, 0px)) 0 0;
  }

  .sub-detail-dialog {
    max-width: 100%;
    max-height: min(88%, calc(100% - 12px));
    border-radius: 22px 22px 0 0;
    border-bottom: none;
    box-shadow: 0 -12px 40px rgba(15, 23, 42, 0.24);
  }

  .sub-detail-sheet-handle {
    display: block;
    flex-shrink: 0;
    width: 38px;
    height: 4px;
    border-radius: 999px;
    background: rgba(148, 163, 184, 0.38);
    margin: 9px auto 2px;
  }

  .sub-detail-head {
    padding: 12px 16px 12px;
    gap: 10px;
  }

  .sub-detail-icon {
    width: 36px;
    height: 36px;
    border-radius: 10px;
  }

  .sub-detail-title {
    font-size: 15.5px;
    white-space: normal;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
  }

  .sub-detail-close {
    width: 32px;
    height: 32px;
  }

  .sub-detail-body {
    padding: 13px 16px 14px;
    gap: 11px;
  }

  .sub-detail-delivery-strip {
    padding: 8px 11px;
    font-size: 12px;
    line-height: 1.45;
  }

  .sub-detail-traffic-box {
    padding: 11px 12px;
    gap: 8px;
  }

  .sub-detail-traffic-top {
    align-items: center;
    justify-content: space-between;
    gap: 6px;
  }

  .sub-detail-traffic-reading .used-val {
    font-size: 15.5px;
  }

  .sub-detail-traffic-reading .sep,
  .sub-detail-traffic-reading .total-val {
    font-size: 12px;
  }

  .sub-detail-traffic-right {
    gap: 6px;
    font-size: 12px;
  }

  .sub-detail-traffic-split {
    flex-wrap: wrap;
    gap: 6px 12px;
    font-size: 11.5px;
  }

  /* 保持规整的 2×2 双列紧凑参数网格，避免单列拉长导致主体内容挤出屏幕 */
  .sub-detail-meta-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }

  .sub-detail-meta-cell {
    padding: 9px 10px;
    min-width: 0;
  }

  .meta-label {
    font-size: 11px;
  }

  .meta-value {
    font-size: 12.5px;
    line-height: 1.3;
    word-break: break-word;
  }

  .meta-sub {
    font-size: 10.5px;
  }

  .sub-detail-intro-wrap {
    display: none !important;
  }

  .sub-detail-mobile-plans-link {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    align-self: center;
    gap: 5px;
    padding: 4px 10px;
    margin-top: -2px;
    border: none;
    border-radius: 999px;
    background: transparent;
    color: #0d9488;
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
    transition: opacity 0.15s ease, transform 0.15s ease;
    -webkit-tap-highlight-color: transparent;
  }

  .sub-detail-mobile-plans-link:active:not(:disabled) {
    opacity: 0.72;
    transform: translateX(2px);
  }

  .sub-detail-mobile-plans-link:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .sub-detail-mobile-plans-arrow {
    font-size: 13px;
    line-height: 1;
  }

  .sub-detail-footer {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
    padding: 12px 16px calc(14px + env(safe-area-inset-bottom, 0px));
  }

  .sub-detail-primary-cta {
    order: 0;
    width: 100%;
    min-height: 42px;
    font-size: 14px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .sub-detail-secondary-actions {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(0, 1fr));
    gap: 8px;
    width: 100%;
  }

  .sub-detail-secondary-actions > .sub-detail-btn.is-danger {
    margin-right: 0;
  }

  .sub-detail-secondary-actions .sub-detail-btn {
    width: 100%;
    min-height: 39px;
    padding: 8px 6px;
    font-size: 12.5px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    text-align: center;
  }

  .sub-detail-fade-enter-from .sub-detail-dialog,
  .sub-detail-fade-leave-to .sub-detail-dialog {
    transform: translateY(28px);
    opacity: 0;
  }
}

@media (max-width: 350px) {
  .sub-detail-meta-grid {
    grid-template-columns: 1fr;
  }
}

/* ==================== Dark Mode ==================== */
:global(html.dark) .sub-detail-dialog {
  background: #0f172a;
  color: #f1f5f9;
  border-color: rgba(148, 163, 184, 0.22);
}

:global(html.dark) .sub-detail-sheet-handle {
  background: rgba(148, 163, 184, 0.35);
}

:global(html.dark) .sub-detail-close {
  background: rgba(148, 163, 184, 0.16);
  color: #cbd5e1;
}

:global(html.dark) .sub-detail-title,
:global(html.dark) .sub-detail-traffic-reading .used-val,
:global(html.dark) .meta-value {
  color: #f8fafc;
}

:global(html.dark) .sub-detail-badge.is-slot {
  background: rgba(148, 163, 184, 0.2);
  color: #e2e8f0;
}

:global(html.dark) .sub-detail-badge.is-primary {
  background: rgba(45, 212, 191, 0.18);
  color: #5eead4;
}

:global(html.dark) .sub-detail-badge.is-standby {
  background: rgba(96, 165, 250, 0.18);
  color: #93c5fd;
}

:global(html.dark) .sub-detail-badge.is-inactive {
  background: rgba(248, 113, 113, 0.2);
  color: #fca5a5;
}

:global(html.dark) .sub-detail-badge.is-billing {
  background: rgba(148, 163, 184, 0.16);
  color: #cbd5e1;
}

:global(html.dark) .sub-detail-delivery-strip.is-primary {
  background: rgba(13, 148, 136, 0.16);
  border-color: rgba(45, 212, 191, 0.28);
  color: #5eead4;
}

:global(html.dark) .sub-detail-delivery-strip.is-standby {
  background: rgba(59, 130, 246, 0.14);
  border-color: rgba(96, 165, 250, 0.28);
  color: #93c5fd;
}

:global(html.dark) .sub-detail-delivery-strip.is-inactive {
  background: rgba(127, 29, 29, 0.32);
  border-color: rgba(248, 113, 113, 0.34);
  color: #fecaca;
}

:global(html.dark) .sub-detail-traffic-box,
:global(html.dark) .sub-detail-meta-cell,
:global(html.dark) .sub-detail-intro-wrap {
  background: rgba(30, 41, 59, 0.72);
  border-color: rgba(148, 163, 184, 0.2);
}

:global(html.dark) .sub-detail-traffic-reading .sep,
:global(html.dark) .sub-detail-traffic-reading .total-val,
:global(html.dark) .sub-detail-traffic-right,
:global(html.dark) .sub-detail-traffic-split,
:global(html.dark) .meta-label {
  color: #94a3b8;
}

:global(html.dark) .sub-detail-traffic-split strong,
:global(html.dark) .sub-detail-intro-toggle {
  color: #e2e8f0;
}

:global(html.dark) .sub-detail-intro-body {
  border-top-color: rgba(148, 163, 184, 0.22);
  color: #cbd5e1;
  --pcr-heading: #f8fafc;
  --pcr-strong: #5eead4;
  --pcr-accent: #2dd4bf;
}

:global(html.dark) .meta-sub,
:global(html.dark) .sub-detail-mobile-plans-link {
  color: #5eead4;
}

:global(html.dark) .sub-detail-footer {
  background: rgba(15, 23, 42, 0.92);
  border-top-color: rgba(148, 163, 184, 0.18);
}

:global(html.dark) .sub-detail-btn.is-secondary {
  background: rgba(45, 212, 191, 0.14);
  border-color: rgba(45, 212, 191, 0.32);
  color: #5eead4;
}

:global(html.dark) .sub-detail-btn.is-warning {
  background: rgba(245, 158, 11, 0.18);
  border-color: rgba(251, 191, 36, 0.36);
  color: #fde68a;
}

:global(html.dark) .sub-detail-btn.is-danger {
  background: rgba(239, 68, 68, 0.16);
  border-color: rgba(248, 113, 113, 0.36);
  color: #fca5a5;
}
</style>
