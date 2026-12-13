<template>
  <DesktopModal
    v-model:show="showModal"
    :title="tString('app.giftcard.title')"
    :show-close-button="true"
    :width="460"
    @close="handleClose"
  >
    <div class="giftcard-redeem-content">
      <!-- 礼品卡输入区（无套娃，直出清爽表单） -->
      <div class="input-section">
        <label class="input-label" for="clover-giftcard-input">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="input-icon" aria-hidden="true">
            <rect x="3" y="8" width="18" height="4" rx="1"/>
            <path d="M12 8v13"/>
            <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/>
            <path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>
          </svg>
          <span>{{ tString('app.giftcard.codeLabel') }}</span>
        </label>

        <div class="giftcard-input-wrap">
          <input
            id="clover-giftcard-input"
            v-model="giftcardCode"
            type="text"
            :placeholder="tString('app.giftcard.codePlaceholder')"
            class="giftcard-input"
            :disabled="redeeming"
            autocomplete="off"
            @keyup.enter="handleRedeem"
          />
          <button
            v-if="giftcardCode && !redeeming"
            type="button"
            class="giftcard-clear-btn"
            :aria-label="tString('app.common.close')"
            @click="giftcardCode = ''; previewInfo = null"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        <div class="input-hint">
          {{ isXboard ? tString('app.giftcard.hintXboard') : tString('app.giftcard.hintV2board') }}
        </div>

        <!-- Xboard 礼品卡预览信息 -->
        <div v-if="isXboard && previewInfo" class="preview-card" :class="{ 'is-unavailable': !previewInfo.can_redeem }">
          <div class="preview-header">
            <span class="preview-name">{{ previewInfo.code_info?.template?.name || tString('app.giftcard.defaultName') }}</span>
            <span class="preview-status" :class="previewInfo.can_redeem ? 'ok' : 'disabled'">
              {{ previewInfo.can_redeem ? tString('app.giftcard.canRedeem') : (previewInfo.reason || tString('app.giftcard.cannotRedeem')) }}
            </span>
          </div>
          <div v-if="previewRewardsSummary.length > 0" class="preview-rewards">
            {{ tString('app.giftcard.rewardsPrefix') }}{{ previewRewardsSummary.join('、') }}
          </div>
        </div>
      </div>

      <!-- 兑换类型说明（单层轻浅纸感卡片，柔语义徽标，紧凑防换行） -->
      <div class="info-section">
        <div class="info-title">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="info-icon" aria-hidden="true">
            <circle cx="12" cy="12" r="10"/>
            <path d="M12 16v-4"/>
            <path d="M12 8h.01"/>
          </svg>
          <span>{{ tString('app.giftcard.typesTitle') }}</span>
        </div>

        <div class="info-list">
          <div class="info-item">
            <span class="type-badge is-balance">{{ tString('app.giftcard.typeBalance') }}</span>
            <span class="type-desc">{{ tString('app.giftcard.typeBalanceDesc') }}</span>
          </div>
          <div class="info-item">
            <span class="type-badge is-duration">{{ tString('app.giftcard.typeDuration') }}</span>
            <span class="type-desc">{{ tString('app.giftcard.typeDurationDesc') }}</span>
          </div>
          <div class="info-item">
            <span class="type-badge is-traffic">{{ tString('app.giftcard.typeTraffic') }}</span>
            <span class="type-desc">{{ tString('app.giftcard.typeTrafficDesc') }}</span>
          </div>
          <div class="info-item">
            <span class="type-badge is-reset">{{ tString('app.giftcard.typeReset') }}</span>
            <span class="type-desc">{{ tString('app.giftcard.typeResetDesc') }}</span>
          </div>
          <div class="info-item is-full">
            <span class="type-badge is-plan">{{ tString('app.giftcard.typePlan') }}</span>
            <span class="type-desc">{{ tString('app.giftcard.typePlanDesc') }}</span>
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="giftcard-footer-actions">
        <AppButton
          variant="secondary"
          size="md"
          :disabled="redeeming || previewLoading"
          @click="handleClose"
        >
          {{ tString('app.common.cancel') }}
        </AppButton>
        <AppButton
          v-if="isXboard"
          variant="soft"
          size="md"
          :loading="previewLoading"
          :disabled="!giftcardCode.trim() || redeeming"
          @click="handlePreview"
        >
          {{ previewLoading ? tString('app.giftcard.previewing') : tString('app.giftcard.previewBtn') }}
        </AppButton>
        <AppButton
          variant="primary"
          size="md"
          :loading="redeeming"
          :disabled="!giftcardCode.trim()"
          @click="handleRedeem"
        >
          {{ redeeming ? tString('app.giftcard.redeeming') : tString('app.giftcard.redeemBtn') }}
        </AppButton>
      </div>
    </template>
  </DesktopModal>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useMessage } from '@/composables/useToast'
import {
  apiClient,
  type XboardGiftcardCheckResponse,
  type XboardGiftcardRewards,
  type XboardGiftcardResponse,
  type V2BoardGiftcardResponse
} from '@/api/client'
import { isXboardBackend } from '@/utils/configLoader'
import { extractBackendErrorMessage } from '@/utils/apiError'
import DesktopModal from '@/components/DesktopModal.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { useGlobalI18n } from '@/i18n'

interface Props {
  show: boolean
}

interface Emits {
  (e: 'update:show', value: boolean): void
  (e: 'success', data: any): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const message = useMessage()
const { tString } = useGlobalI18n()
const isXboard = computed(() => isXboardBackend((window as any).V2BOARD_CONFIG))

// 响应式数据
const giftcardCode = ref('')
const redeeming = ref(false)
const previewLoading = ref(false)
const previewInfo = ref<XboardGiftcardCheckResponse | null>(null)

// 计算属性
const showModal = computed({
  get: () => props.show,
  set: (value) => emit('update:show', value)
})

const formatXboardRewards = (rewards?: XboardGiftcardRewards | null): string[] => {
  if (!rewards) return []
  const items: string[] = []
  if (rewards.balance) {
    items.push(`余额 ¥${(rewards.balance / 100).toFixed(2)}`)
  }
  if (rewards.transfer_enable) {
    const gb = (rewards.transfer_enable / 1073741824).toFixed(2)
    items.push(`流量 ${gb}GB`)
  }
  if (rewards.device_limit) {
    items.push(`设备数 +${rewards.device_limit}`)
  }
  if (rewards.expire_days) {
    items.push(`有效期 +${rewards.expire_days}天`)
  }
  if (rewards.reset_package) {
    items.push('重置已用流量')
  }
  if (rewards.plan_id) {
    const days = rewards.plan_validity_days
    items.push(days ? `激活套餐(${days}天)` : '激活套餐')
  }
  return items
}

const previewRewardsSummary = computed(() =>
  formatXboardRewards(previewInfo.value?.reward_preview)
)

// 处理关闭
const handleClose = () => {
  if (!redeeming.value && !previewLoading.value) {
    giftcardCode.value = ''
    previewInfo.value = null
    emit('update:show', false)
  }
}

// 翻译 V2Board 英文错误消息（Xboard 原生中文错误直接透传）
const translateErrorMessage = (msg: string): string => {
  const translations: Record<string, string> = {
    'The gift card has already been used by this user': '该礼品卡已被您使用过',
    'The gift card does not exist': '礼品卡不存在',
    'The gift card is not yet valid': '礼品卡尚未生效',
    'The gift card has expired': '礼品卡已过期',
    'The gift card usage limit has been reached': '礼品卡使用次数已达上限',
    'Not suitable gift card type': '礼品卡类型不适用',
    'Unknown gift card type': '未知的礼品卡类型',
    'Save failed': '保存失败',
    'The user does not exist': '用户不存在'
  }
  return translations[msg] || msg
}

// Xboard 礼品卡预览
const handlePreview = async () => {
  const code = giftcardCode.value.trim()
  if (!code) {
    message.warning('请输入礼品卡兑换码')
    return
  }
  if (previewLoading.value) return

  try {
    previewLoading.value = true
    previewInfo.value = null
    const preview = await apiClient.checkGiftcard(code)
    previewInfo.value = preview
    if (!preview.can_redeem && preview.reason) {
      message.warning(preview.reason)
    }
  } catch (error: any) {
    const rawMsg = extractBackendErrorMessage(error, '查询失败，请检查兑换码是否正确')
    message.error(translateErrorMessage(rawMsg))
  } finally {
    previewLoading.value = false
  }
}

// 处理兑换（兼容 V2Board 与 Xboard 双后端）
const handleRedeem = async () => {
  const code = giftcardCode.value.trim()
  if (!code) {
    message.warning('请输入礼品卡卡密')
    return
  }

  if (redeeming.value) return

  try {
    redeeming.value = true

    const response = await apiClient.redeemGiftcard(code)

    // Xboard 响应格式：{ message, rewards, invite_rewards, template_name }
    if (response && typeof response === 'object' && 'rewards' in response) {
      const xboardResp = response as XboardGiftcardResponse
      const rewardItems = formatXboardRewards(xboardResp.rewards)
      const successMessage = rewardItems.length > 0
        ? `兑换成功：${rewardItems.join('、')}`
        : (xboardResp.message || '礼品卡兑换成功')

      message.success(successMessage)
      emit('success', xboardResp)
      handleClose()
      return
    }

    // V2Board 响应格式：{ data, type, value }
    const v2Resp = response as V2BoardGiftcardResponse
    if (v2Resp?.data !== false) {
      const typeMessages: Record<number, string> = {
        1: `成功兑换 ¥${((v2Resp.value || 0) / 100).toFixed(2)} 余额`,
        2: `成功延长 ${v2Resp.value} 天有效期`,
        3: `成功增加 ${v2Resp.value}GB 流量`,
        4: '成功重置已用流量',
        5: `成功激活 ${v2Resp.value} 天套餐`
      }

      const successMessage = typeMessages[v2Resp.type] || '礼品卡兑换成功'
      message.success(successMessage)
      emit('success', { type: v2Resp.type, value: v2Resp.value })
      handleClose()
    }
  } catch (error: any) {
    console.error('礼品卡兑换失败:', error)
    const rawMsg = extractBackendErrorMessage(error, '兑换失败，请稍后重试')
    message.error(translateErrorMessage(rawMsg))
  } finally {
    redeeming.value = false
  }
}
</script>

<style scoped>
.giftcard-redeem-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* ==================== 输入区 ==================== */
.input-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.input-label {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 13px;
  font-weight: 600;
  color: #334155;
}

.input-icon {
  color: #298773;
  flex-shrink: 0;
}

.giftcard-input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.giftcard-input {
  width: 100%;
  height: 44px;
  padding: 0 36px 0 14px;
  border: 1px solid #dbe4e1;
  border-radius: 11px;
  background: #f8fbfa;
  color: #0f172a;
  font-size: 14.5px;
  font-weight: 600;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  letter-spacing: 0.8px;
  text-transform: uppercase;
  box-sizing: border-box;
  transition: border-color 0.18s ease, background-color 0.18s ease, box-shadow 0.18s ease;
}

@media (max-width: 768px) {
  .giftcard-input {
    font-size: 16px;
  }
}

.giftcard-input::placeholder {
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'PingFang SC', sans-serif;
  font-size: 13.5px;
  font-weight: 400;
  letter-spacing: 0;
  text-transform: none;
  color: #94a3b8;
}

.giftcard-input:focus {
  outline: none;
  background: #ffffff;
  border-color: #298773;
  box-shadow: 0 0 0 3px rgba(41, 135, 115, 0.12);
}

.giftcard-input:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.giftcard-clear-btn {
  position: absolute;
  right: 10px;
  width: 22px;
  height: 22px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: rgba(15, 23, 42, 0.08);
  color: #475569;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.giftcard-clear-btn:hover {
  background: rgba(15, 23, 42, 0.14);
  color: #0f172a;
}

.input-hint {
  font-size: 12px;
  color: #64748b;
  line-height: 1.45;
}

/* Xboard 预览信息卡片 */
.preview-card {
  margin-top: 4px;
  padding: 11px 13px;
  border-radius: 11px;
  background: rgba(41, 135, 115, 0.08);
  border: 1px solid rgba(41, 135, 115, 0.22);
}

.preview-card.is-unavailable {
  background: rgba(239, 68, 68, 0.06);
  border-color: rgba(239, 68, 68, 0.22);
}

.preview-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.preview-name {
  font-size: 13px;
  font-weight: 600;
  color: #0f172a;
}

.preview-status {
  font-size: 11.5px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 999px;
}

.preview-status.ok {
  background: rgba(41, 135, 115, 0.15);
  color: #1f6b5b;
}

.preview-status.disabled {
  background: rgba(239, 68, 68, 0.14);
  color: #dc2626;
}

.preview-rewards {
  margin-top: 5px;
  font-size: 12px;
  color: #475569;
  line-height: 1.5;
}

/* ==================== 礼品卡类型说明（单层轻浅纸感卡片） ==================== */
.info-section {
  padding: 13px 14px;
  border-radius: 12px;
  background: #f6f9f8;
  border: 1px solid rgba(15, 23, 42, 0.06);
}

.info-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  font-weight: 600;
  color: #475569;
  margin-bottom: 10px;
}

.info-icon {
  color: #298773;
  flex-shrink: 0;
}

.info-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px 12px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.info-item.is-full {
  grid-column: 1 / -1;
}

.type-badge {
  flex-shrink: 0;
  padding: 3px 8px;
  border-radius: 6px;
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1.25;
  text-align: center;
}

.type-badge.is-balance {
  background: #fef3c7;
  color: #b45309;
}

.type-badge.is-duration {
  background: #e0f2fe;
  color: #0369a1;
}

.type-badge.is-traffic {
  background: #e8f6f2;
  color: #1f6b5b;
}

.type-badge.is-reset {
  background: #f3e8ff;
  color: #7e22ce;
}

.type-badge.is-plan {
  background: #ffe4e6;
  color: #be123c;
}

.type-desc {
  font-size: 12.5px;
  font-weight: 500;
  color: #475569;
  line-height: 1.35;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* ==================== 干净底栏操作组（与 DesktopModal 底栏无缝融合） ==================== */
.giftcard-footer-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  width: 100%;
}

/* ==================== 深色模式适配 ==================== */
:global(html.dark) .input-label,
:global(html.dark) .info-title {
  color: #cbd5e1;
}

:global(html.dark) .input-icon,
:global(html.dark) .info-icon {
  color: #5eead4;
}

:global(html.dark) .giftcard-input {
  background: rgba(15, 23, 33, 0.78);
  border-color: rgba(148, 163, 184, 0.2);
  color: #f1f5f9;
}

:global(html.dark) .giftcard-input:focus {
  background: rgba(15, 23, 33, 0.96);
  border-color: #5eead4;
  box-shadow: 0 0 0 3px rgba(67, 179, 156, 0.18);
}

:global(html.dark) .giftcard-clear-btn {
  background: rgba(148, 163, 184, 0.16);
  color: #cbd5e1;
}

:global(html.dark) .input-hint,
:global(html.dark) .type-desc,
:global(html.dark) .preview-rewards {
  color: #94a3b8;
}

:global(html.dark) .preview-name {
  color: #f1f5f9;
}

:global(html.dark) .preview-card {
  background: rgba(41, 135, 115, 0.16);
  border-color: rgba(94, 234, 212, 0.26);
}

:global(html.dark) .preview-status.ok {
  background: rgba(67, 179, 156, 0.22);
  color: #5eead4;
}

:global(html.dark) .info-section {
  background: rgba(30, 41, 59, 0.56);
  border-color: rgba(148, 163, 184, 0.12);
}

:global(html.dark) .type-badge.is-balance {
  background: rgba(245, 158, 11, 0.2);
  color: #fcd34d;
}

:global(html.dark) .type-badge.is-duration {
  background: rgba(56, 189, 248, 0.2);
  color: #7dd3fc;
}

:global(html.dark) .type-badge.is-traffic {
  background: rgba(67, 179, 156, 0.2);
  color: #5eead4;
}

:global(html.dark) .type-badge.is-reset {
  background: rgba(168, 85, 247, 0.22);
  color: #d8b4fe;
}

:global(html.dark) .type-badge.is-plan {
  background: rgba(244, 63, 94, 0.2);
  color: #fda4af;
}

@media (max-width: 480px) {
  .info-list {
    grid-template-columns: 1fr;
  }

  .info-item.is-full {
    grid-column: auto;
  }
}
</style>
