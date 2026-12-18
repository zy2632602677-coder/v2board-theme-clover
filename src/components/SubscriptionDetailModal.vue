<template>
  <Teleport to="body">
    <Transition name="sub-detail-fade">
      <div
        v-if="show && subscription"
        class="sub-detail-overlay"
        @click.self="handleClose"
      >
        <div
          class="sub-detail-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sub-detail-title"
        >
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
          <div class="sub-detail-body">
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

            <!-- 可折叠套餐说明 -->
            <div v-if="subscription.plan?.content" class="sub-detail-intro-wrap">
              <button
                type="button"
                class="sub-detail-intro-toggle"
                :aria-expanded="showPlanIntro"
                @click="showPlanIntro = !showPlanIntro"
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
                <PlanContentRenderer :content="subscription.plan.content" :plan="subscription.plan" />
              </div>
            </div>
          </div>

          <!-- 底部单订阅操作栏 -->
          <div class="sub-detail-footer">
            <button
              type="button"
              class="sub-detail-btn is-danger"
              :disabled="busy"
              @click="emit('delete', subscription)"
            >
              删除订阅
            </button>

            <div class="sub-detail-footer-right">
              <template v-if="subscription.is_active">
                <button
                  v-if="canResetThisSubTraffic"
                  type="button"
                  class="sub-detail-btn is-warning"
                  :disabled="busy"
                  @click="emit('reset-traffic', subscription)"
                >
                  {{ resetTrafficBtnLabel }}
                </button>

                <button
                  v-if="subscription.plan_id"
                  type="button"
                  class="sub-detail-btn is-secondary"
                  :disabled="busy"
                  @click="emit('renew', subscription)"
                >
                  续费此订阅
                </button>

                <button
                  v-if="!subscription.is_primary"
                  type="button"
                  class="sub-detail-btn is-primary"
                  :disabled="busy"
                  @click="emit('switch-primary', subscription)"
                >
                  {{ settingPrimary ? '切换中...' : '切换为此订阅' }}
                </button>
              </template>

              <template v-else>
                <button
                  v-if="subscription.plan_id"
                  type="button"
                  class="sub-detail-btn is-primary"
                  :disabled="busy"
                  @click="emit('renew', subscription)"
                >
                  重新购买
                </button>
              </template>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import type { UserSubscriptionItem } from '@/api/client'
import PlanContentRenderer from '@/components/PlanContentRenderer.vue'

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
  padding: 16px;
}

.sub-detail-dialog {
  width: 100%;
  max-width: 520px;
  max-height: calc(100vh - 32px);
  display: flex;
  flex-direction: column;
  border-radius: 18px;
  background: #ffffff;
  color: #0f172a;
  box-shadow: 0 24px 64px rgba(15, 23, 42, 0.28);
  border: 1px solid rgba(148, 163, 184, 0.24);
  overflow: hidden;
}

.sub-detail-head {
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
  border: none;
  background: transparent;
  color: #94a3b8;
  font-size: 16px;
  cursor: pointer;
  padding: 4px;
  line-height: 1;
  border-radius: 6px;
  transition: color 0.15s ease, background 0.15s ease;
}

.sub-detail-close:hover:not(:disabled) {
  color: #334155;
  background: rgba(148, 163, 184, 0.14);
}

.sub-detail-body {
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  overflow-y: auto;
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
  padding: 0 12px 12px;
  border-top: 1px dashed rgba(148, 163, 184, 0.28);
  max-height: 200px;
  overflow-y: auto;
  font-size: 12.5px;
}

.sub-detail-footer {
  padding: 13px 20px 16px;
  border-top: 1px solid rgba(148, 163, 184, 0.18);
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  background: #fafafa;
}

.sub-detail-footer-right {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-left: auto;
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

@media (max-width: 520px) {
  .sub-detail-meta-grid {
    grid-template-columns: 1fr;
  }

  .sub-detail-footer {
    flex-direction: column-reverse;
    align-items: stretch;
  }

  .sub-detail-footer-right {
    margin-left: 0;
    justify-content: stretch;
  }

  .sub-detail-footer-right .sub-detail-btn,
  .sub-detail-footer > .sub-detail-btn {
    flex: 1;
    text-align: center;
  }
}

/* ==================== Dark Mode ==================== */
:global(html.dark) .sub-detail-dialog {
  background: #0f172a;
  color: #f1f5f9;
  border-color: rgba(148, 163, 184, 0.22);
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

:global(html.dark) .meta-sub {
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
