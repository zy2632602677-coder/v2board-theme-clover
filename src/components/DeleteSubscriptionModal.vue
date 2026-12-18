<template>
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="show && subscription"
        class="del-sub-overlay"
        @click.self="handleClose"
      >
        <div class="del-sub-dialog" role="dialog" aria-modal="true" aria-labelledby="del-sub-title">
          <div class="del-sub-head" :class="{ 'is-danger': subscription.is_active }">
            <div class="del-sub-icon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </div>
            <div class="del-sub-title-wrap">
              <h3 id="del-sub-title" class="del-sub-title">
                {{ subscription.is_active ? '永久删除有效订阅（不可恢复）' : '删除历史订阅记录' }}
              </h3>
              <p class="del-sub-subtitle">
                {{ planName }} · {{ subscription.billing_type === 'onetime' ? '一次性套餐' : '周期套餐' }}
              </p>
            </div>
            <button type="button" class="del-sub-close" :disabled="loading" @click="handleClose" aria-label="关闭">
              ✕
            </button>
          </div>

          <div class="del-sub-body">
            <!-- 有效订阅：高危警示 + 明确列出作废流量/到期 + 口令输入 -->
            <template v-if="subscription.is_active">
              <div class="del-sub-warning-box">
                <div class="del-sub-warning-title">⚠️ 重要提醒：订阅删除即报废，不会退回钱包和流量</div>
                <ul class="del-sub-warning-list">
                  <li><strong>删除即永久报废</strong>：该订阅将立即从所有节点下线并永久作废，<strong>无法找回或恢复</strong>。</li>
                  <li><strong>不会退回钱包余额</strong>：已支付的套餐费用不会退回到您的账号钱包或原支付渠道。</li>
                  <li><strong>不会退回或合并流量</strong>：以下剩余流量与有效期将直接清零作废，不会转移到其他订阅。</li>
                </ul>
              </div>

              <div class="del-sub-summary">
                <div class="del-sub-summary-row">
                  <span>订阅套餐</span>
                  <strong>{{ planName }}</strong>
                </div>
                <div class="del-sub-summary-row">
                  <span>即将作废的剩余流量</span>
                  <strong class="is-loss">{{ remainingTrafficText }}</strong>
                </div>
                <div class="del-sub-summary-row">
                  <span>即将作废的有效期</span>
                  <strong class="is-loss">{{ expireText }}</strong>
                </div>
                <div v-if="subscription.is_primary" class="del-sub-summary-row">
                  <span>当前下发状态</span>
                  <strong class="is-warn">当前统一链接正在下发此订阅</strong>
                </div>
              </div>

              <div class="del-sub-confirm-field">
                <label class="del-sub-label" for="del-sub-confirm-input">
                  请手动输入 <code class="del-sub-code">确认删除</code> 以确认您已知晓删除即报废且不退钱包与流量：
                </label>
                <input
                  id="del-sub-confirm-input"
                  v-model="confirmText"
                  type="text"
                  class="del-sub-input"
                  placeholder="请输入：确认删除"
                  autocomplete="off"
                  :disabled="loading"
                  @keyup.enter="handleConfirm"
                />
              </div>
            </template>

            <!-- 历史已过期/已耗尽订阅：轻量二次确认 -->
            <template v-else>
              <p class="del-sub-history-desc">
                该订阅已处于<strong>{{ subscription.status === 'exhausted' ? '流量已耗尽' : '已过期' }}</strong>状态，删除后将永久从您的订阅列表中移除，且不可恢复（不会退回钱包余额或流量）。确认要删除吗？
              </p>
            </template>
          </div>

          <div class="del-sub-footer">
            <button type="button" class="del-sub-btn is-cancel" :disabled="loading" @click="handleClose">
              取消
            </button>
            <button
              type="button"
              class="del-sub-btn is-confirm"
              :disabled="!canSubmit || loading"
              @click="handleConfirm"
            >
              {{ loading ? '删除中...' : (subscription.is_active ? '确认永久删除并作废' : '确认删除') }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import type { UserSubscriptionItem } from '@/api/client'

const props = defineProps<{
  show: boolean
  subscription: UserSubscriptionItem | null
  loading?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:show', value: boolean): void
  (e: 'confirm', payload: { subscriptionId: number; confirmText: string }): void
}>()

const confirmText = ref('')

watch(
  () => [props.show, props.subscription?.id],
  () => {
    confirmText.value = ''
  }
)

const planName = computed(() => {
  const s = props.subscription
  if (!s) return ''
  return s.plan?.name || s.plan_name || `套餐 #${s.plan_id}`
})

const remainingTrafficText = computed(() => {
  const s = props.subscription
  if (!s) return '0 B'
  const rem = Math.max(0, (s.transfer_enable || 0) - ((s.u || 0) + (s.d || 0)))
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let size = rem
  let idx = 0
  while (size >= 1024 && idx < units.length - 1) {
    size /= 1024
    idx++
  }
  return `${size.toFixed(2)} ${units[idx]}`
})

const expireText = computed(() => {
  const s = props.subscription
  if (!s) return '-'
  if (s.billing_type === 'onetime' || !s.expired_at) return '长期有效（一次性不限时）'
  const d = new Date(s.expired_at * 1000)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())} 到期`
})

const canSubmit = computed(() => {
  if (!props.subscription) return false
  if (!props.subscription.is_active) return true
  return confirmText.value.trim() === '确认删除'
})

const handleClose = () => {
  if (props.loading) return
  emit('update:show', false)
}

const handleConfirm = () => {
  if (!props.subscription || !canSubmit.value || props.loading) return
  emit('confirm', {
    subscriptionId: Number(props.subscription.id),
    confirmText: confirmText.value.trim()
  })
}
</script>

<style scoped>
.del-sub-overlay {
  position: fixed;
  inset: 0;
  z-index: 2600;
  background: rgba(15, 23, 42, 0.62);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.del-sub-dialog {
  width: 100%;
  max-width: 460px;
  border-radius: 16px;
  background: #ffffff;
  color: #0f172a;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.28);
  border: 1px solid rgba(239, 68, 68, 0.28);
  overflow: hidden;
}

.del-sub-head {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 18px 20px 14px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.2);
}

.del-sub-head.is-danger {
  background: linear-gradient(135deg, rgba(239, 68, 68, 0.1), rgba(220, 38, 38, 0.03));
}

.del-sub-icon {
  flex-shrink: 0;
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: rgba(239, 68, 68, 0.14);
  color: #dc2626;
  display: flex;
  align-items: center;
  justify-content: center;
}

.del-sub-title-wrap {
  flex: 1;
  min-width: 0;
}

.del-sub-title {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: #b91c1c;
  line-height: 1.35;
}

.del-sub-subtitle {
  margin: 4px 0 0;
  font-size: 13px;
  color: #64748b;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.del-sub-close {
  border: none;
  background: transparent;
  color: #94a3b8;
  font-size: 16px;
  cursor: pointer;
  padding: 4px;
  line-height: 1;
}

.del-sub-close:hover:not(:disabled) {
  color: #334155;
}

.del-sub-body {
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.del-sub-warning-box {
  padding: 12px 14px;
  border-radius: 10px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #991b1b;
}

.del-sub-warning-title {
  font-size: 13.5px;
  font-weight: 700;
  margin-bottom: 6px;
}

.del-sub-warning-list {
  margin: 0;
  padding-left: 18px;
  font-size: 12.5px;
  line-height: 1.65;
}

.del-sub-summary {
  padding: 10px 14px;
  border-radius: 10px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13px;
}

.del-sub-summary-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.del-sub-summary-row span {
  color: #64748b;
}

.del-sub-summary-row strong.is-loss {
  color: #dc2626;
}

.del-sub-summary-row strong.is-warn {
  color: #d97706;
}

.del-sub-confirm-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.del-sub-label {
  font-size: 13px;
  color: #334155;
  line-height: 1.5;
}

.del-sub-code {
  display: inline-block;
  padding: 1px 6px;
  border-radius: 5px;
  background: rgba(220, 38, 38, 0.12);
  color: #b91c1c;
  font-weight: 700;
  font-family: inherit;
}

.del-sub-input {
  width: 100%;
  box-sizing: border-box;
  padding: 10px 12px;
  border-radius: 9px;
  border: 1.5px solid #cbd5e1;
  font-size: 14px;
  outline: none;
  background: #ffffff;
  color: #0f172a;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.del-sub-input:focus {
  border-color: #dc2626;
  box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.14);
}

.del-sub-history-desc {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.65;
  color: #334155;
}

.del-sub-footer {
  padding: 12px 20px 18px;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.del-sub-btn {
  padding: 9px 16px;
  border-radius: 9px;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  border: 1px solid transparent;
  transition: all 0.15s ease;
}

.del-sub-btn.is-cancel {
  background: #f1f5f9;
  color: #334155;
  border-color: #cbd5e1;
}

.del-sub-btn.is-cancel:hover:not(:disabled) {
  background: #e2e8f0;
}

.del-sub-btn.is-confirm {
  background: #dc2626;
  color: #ffffff;
}

.del-sub-btn.is-confirm:hover:not(:disabled) {
  background: #b91c1c;
}

.del-sub-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.16s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

:global(html.dark) .del-sub-dialog {
  background: #0f172a;
  color: #f1f5f9;
  border-color: rgba(248, 113, 113, 0.35);
}

:global(html.dark) .del-sub-title {
  color: #fca5a5;
}

:global(html.dark) .del-sub-subtitle,
:global(html.dark) .del-sub-summary-row span {
  color: #94a3b8;
}

:global(html.dark) .del-sub-warning-box {
  background: rgba(127, 29, 29, 0.35);
  border-color: rgba(248, 113, 113, 0.38);
  color: #fecaca;
}

:global(html.dark) .del-sub-summary {
  background: rgba(30, 41, 59, 0.72);
  border-color: rgba(148, 163, 184, 0.2);
}

:global(html.dark) .del-sub-label,
:global(html.dark) .del-sub-history-desc {
  color: #cbd5e1;
}

:global(html.dark) .del-sub-code {
  background: rgba(248, 113, 113, 0.2);
  color: #fca5a5;
}

:global(html.dark) .del-sub-input {
  background: #1e293b;
  border-color: rgba(148, 163, 184, 0.32);
  color: #f8fafc;
}

:global(html.dark) .del-sub-btn.is-cancel {
  background: #1e293b;
  border-color: rgba(148, 163, 184, 0.28);
  color: #e2e8f0;
}
</style>
