<template>
  <!-- 桌面端使用IOSDialog -->
  <IOSDialog
    v-if="!shouldUseMobileLayout() && show"
    :show="show"
    :type="dialogType"
    :title="dialogTitle"
    :subtitle="dialogSubtitle"
    :positive-text="positiveText"
    :negative-text="tString('app.common.cancel')"
    :loading="loading"
    @update:show="$emit('update:show', $event)"
    @positive="handleConfirm"
    @negative="handleCancel"
  >
    <template #content>
      <div class="purchase-confirm-content">
        <!-- 订单摘要 -->
        <div class="order-summary">
          <div class="summary-item">
            <span class="summary-label">{{ tString('app.purchase.planName') }}</span>
            <span class="summary-value">{{ plan?.name }}</span>
          </div>
          <div class="summary-item">
            <span class="summary-label">{{ tString('app.purchase.subscriptionPeriod') }}</span>
            <span class="summary-value">{{ periodText }}</span>
          </div>
          <div class="summary-item">
            <span class="summary-label">{{ tString('app.purchase.trafficQuota') }}</span>
            <span class="summary-value">{{ trafficText }}</span>
          </div>
        </div>

        <!-- 价格信息 -->
        <div class="price-summary">
          <div v-if="couponCode" class="price-item">
            <span class="price-label">{{ tString('app.purchase.originalPrice') }}</span>
            <span class="price-value">¥{{ formatPrice(originalPrice) }}</span>
          </div>
          <div v-if="couponCode" class="price-item discount">
            <span class="price-label">{{ tString('app.purchase.couponLabel', { code: couponCode }) }}</span>
            <span class="price-value">-¥{{ formatPrice(couponDiscount) }}</span>
          </div>
          <div class="price-divider" v-if="couponCode"></div>
          <div class="price-item total" :class="{ 'free': finalPrice === 0 }">
            <span class="price-label">{{ couponCode ? tString('app.purchase.actualAmount') : tString('app.purchase.planPrice') }}</span>
            <span class="price-value">¥{{ formatPrice(finalPrice) }}</span>
          </div>
        </div>

        <!-- 免费提示 -->
        <div v-if="finalPrice === 0" class="free-highlight">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M9 12L11 14L15 10" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2"/>
          </svg>
          <span>{{ tString('app.purchase.freeOrderTip') }}</span>
        </div>
      </div>
    </template>
  </IOSDialog>

  <!-- 移动端使用 MobileSheet 底部抽屉 -->
  <MobileSheet
    v-else-if="show"
    :show="show"
    :title="dialogTitle"
    @update:show="$emit('update:show', $event)"
    @close="handleCancel"
  >
    <div class="mobile-confirm-content">
      <!-- 套餐信息 -->
      <div class="mobile-section">
        <div class="mobile-specs">
          <div class="mobile-spec-item">
            <span class="mobile-spec-label">{{ tString('app.purchase.planName') }}</span>
            <span class="mobile-spec-value">{{ plan?.name }}</span>
          </div>
          <div class="mobile-spec-item">
            <span class="mobile-spec-label">{{ tString('app.purchase.subscriptionPeriod') }}</span>
            <span class="mobile-spec-value">{{ periodText }}</span>
          </div>
          <div class="mobile-spec-item">
            <span class="mobile-spec-label">{{ tString('app.purchase.trafficQuota') }}</span>
            <span class="mobile-spec-value">{{ trafficText }}</span>
          </div>
        </div>
      </div>

      <!-- 价格信息 -->
      <div class="mobile-price-display">
        <div v-if="couponCode" class="mobile-price-row">
          <span>{{ tString('app.purchase.originalPrice') }}</span>
          <span>¥{{ formatPrice(originalPrice) }}</span>
        </div>
        <div v-if="couponCode" class="mobile-price-row discount">
          <span>{{ tString('app.purchase.couponLabel', { code: couponCode }) }}</span>
          <span>-¥{{ formatPrice(couponDiscount) }}</span>
        </div>
        <div class="mobile-price-row total" :class="{ 'free': finalPrice === 0 }">
          <span>{{ couponCode ? tString('app.purchase.actualAmount') : tString('app.purchase.planPrice') }}</span>
          <span>¥{{ formatPrice(finalPrice) }}</span>
        </div>
      </div>

      <!-- 免费提示 -->
      <div v-if="finalPrice === 0" class="mobile-status success">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
          <path d="M20 6L9 17L4 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span>{{ tString('app.purchase.freeOrderMobileTip') }}</span>
      </div>
    </div>

    <template #footer>
      <div class="mobile-confirm-footer">
        <AppButton variant="secondary" size="md" block @click="handleCancel" :disabled="loading">
          {{ tString('app.common.cancel') }}
        </AppButton>
        <AppButton
          variant="primary"
          size="md"
          block
          @click="handleConfirm"
          :loading="loading"
        >
          {{ loading ? tString('app.common.processing') : positiveText }}
        </AppButton>
      </div>
    </template>
  </MobileSheet>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import IOSDialog from './IOSDialog.vue'
import MobileSheet from './MobileSheet.vue'
import AppButton from './ui/AppButton.vue'
import { useGlobalI18n } from '@/i18n'
import { shouldUseMobileLayout } from '@/utils/deviceDetection'
import type { Plan } from '@/api/client'

const { tString } = useGlobalI18n()

// Props定义
interface Props {
  show: boolean
  plan: Plan | null
  period: string
  originalPrice: number
  finalPrice: number
  couponCode?: string
  couponDiscount?: number
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  couponCode: '',
  couponDiscount: 0,
  loading: false
})

// Emits定义
const emit = defineEmits<{
  'update:show': [value: boolean]
  'confirm': []
  'cancel': []
}>()

// 计算属性
const dialogType = computed(() => {
  return props.finalPrice === 0 ? 'success' : 'purchase'
})

const dialogTitle = computed(() => {
  return props.finalPrice === 0 ? tString('app.purchase.freeSubscriptionTitle') : tString('app.purchase.confirmPurchase')
})

const dialogSubtitle = computed(() => {
  return props.finalPrice === 0 ? tString('app.purchase.freeSubscriptionSubtitle') : tString('app.purchase.confirmOrderSubtitle')
})

const positiveText = computed(() => {
  return props.finalPrice === 0 ? tString('app.purchase.confirmSubscription') : tString('app.purchase.confirmPurchase')
})

const periodText = computed(() => {
  const periodMap: Record<string, string> = {
    'month': tString('app.period.month_price'),
    'quarter': tString('app.period.quarter_price'),
    'half_year': tString('app.period.half_year_price'),
    'year': tString('app.period.year_price'),
    'two_year': tString('app.period.two_year_price'),
    'three_year': tString('app.period.three_year_price'),
    'onetime': tString('app.period.onetime_price')
  }
  return periodMap[props.period] || props.period
})

const trafficText = computed(() => {
  if (!props.plan?.transfer_enable) return tString('app.common.unlimited')

  // 根据V2Board API，transfer_enable直接就是GB数值
  const gb = props.plan.transfer_enable
  if (gb >= 1024) {
    return `${(gb / 1024).toFixed(1)} TB`
  } else {
    return `${gb} GB`
  }
})

// 工具函数
const formatPrice = (amount: number) => {
  return (amount / 100).toFixed(2)
}

// 事件处理
const handleConfirm = () => {
  emit('confirm')
}

const handleCancel = () => {
  emit('cancel')
}
</script>

<style scoped>
.purchase-confirm-content {
  text-align: left;
}

.order-summary {
  margin-bottom: 20px;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid rgba(142, 142, 147, 0.1);
}

.summary-item:last-child {
  border-bottom: none;
}

.summary-label {
  font-size: 14px;
  color: #8e8e93;
  font-weight: 500;
}

.summary-value {
  font-size: 14px;
  color: #1d1d1f;
  font-weight: 600;
}

.price-summary {
  background: rgba(142, 142, 147, 0.05);
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 16px;
}

.price-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.price-item:last-child {
  margin-bottom: 0;
}

.price-item.discount .price-value {
  color: #FF3B30;
}

.price-item.total {
  border-top: 1px solid rgba(142, 142, 147, 0.2);
  padding-top: 8px;
  margin-top: 8px;
  font-weight: 700;
}

.price-item.total.free {
  color: #34C759;
}

.price-divider {
  height: 1px;
  background: rgba(142, 142, 147, 0.2);
  margin: 8px 0;
}

.price-label {
  font-size: 14px;
  color: #8e8e93;
  font-weight: 500;
}

.price-value {
  font-size: 14px;
  color: #1d1d1f;
  font-weight: 600;
}

.price-item.total .price-label,
.price-item.total .price-value {
  font-size: 16px;
  color: #1d1d1f;
  font-weight: 700;
}

.free-highlight {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: rgba(52, 199, 89, 0.1);
  border: 1px solid rgba(52, 199, 89, 0.2);
  border-radius: 12px;
  color: #34C759;
  font-size: 14px;
  font-weight: 500;
}

/* 移动端样式 */
.mobile-confirm-content {
  padding: 16px 18px 20px;
}

.mobile-confirm-footer {
  display: grid;
  grid-template-columns: 1fr 1.3fr;
  gap: 10px;
}

:global(html.dark) .mobile-confirm-content .mobile-spec-item,
:global(html.dark) .mobile-confirm-content .mobile-price-display {
  background: rgba(255, 255, 255, 0.04);
}

:global(html.dark) .mobile-confirm-content .mobile-spec-label {
  color: #94a3b8;
}

:global(html.dark) .mobile-confirm-content .mobile-spec-value,
:global(html.dark) .mobile-confirm-content .mobile-price-row {
  color: #f1f5f9;
}

:global(html.dark) .mobile-confirm-content .mobile-price-row.total {
  border-top-color: rgba(148, 163, 184, 0.16);
}

.mobile-price-row.free {
  color: var(--mobile-success);
  font-weight: var(--mobile-font-bold);
}
</style>
