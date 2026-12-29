<template>
  <!-- 桌面端购买弹窗 -->
  <DesktopModal
    v-if="!isMobile"
    :show="show"
    :title="plan?.name || tString('app.purchase.confirmPurchase')"
    :show-close-button="true"
    width="580px"
    max-width="calc(100vw - 32px)"
    @update:show="handleVisibilityChange"
    @close="handleClose"
  >
    <div v-if="plan" class="purchase-modal-body">
      <!-- 三列紧凑规格条 -->
      <div class="modal-specs-strip">
        <div class="modal-spec-cell">
          <div class="modal-spec-meta">
            <svg class="modal-spec-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="2" y="3" width="20" height="14" rx="2" />
              <path d="M8 21h8M12 17v4" />
            </svg>
            <span>{{ tString('app.plans.deviceCount') }}</span>
          </div>
          <div class="modal-spec-value" :class="{ 'is-accent': !plan.device_limit }">
            {{ plan.device_limit || tString('app.common.unlimited') }}
          </div>
        </div>

        <div class="modal-spec-cell">
          <div class="modal-spec-meta">
            <svg class="modal-spec-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
            </svg>
            <span>{{ tString('app.plans.networkSpeed') }}</span>
          </div>
          <div class="modal-spec-value" :class="{ 'is-accent': !plan.speed_limit }">
            {{ plan.speed_limit ? formatSpeed(plan.speed_limit) : tString('app.common.noSpeedLimit') }}
          </div>
        </div>

        <div class="modal-spec-cell">
          <div class="modal-spec-meta">
            <svg class="modal-spec-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <ellipse cx="12" cy="5" rx="9" ry="3" />
              <path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5" />
              <path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3" />
            </svg>
            <span>{{ tString('app.purchase.trafficQuota') }}</span>
          </div>
          <div class="modal-spec-value is-accent">
            {{ formatTraffic(plan.transfer_enable) }}
          </div>
        </div>
      </div>

      <!-- 订阅周期选择 -->
      <div v-if="availablePeriods.length > 0" class="modal-section">
        <div class="section-heading-row">
          <div class="section-heading">{{ tString('app.purchase.selectPeriod') }}</div>
          <span v-if="promoAnchors.length > 0" class="section-promo-hint">{{ promoHeadline }}</span>
        </div>
        <div
          class="period-grid"
          :class="{
            'cols-1': availablePeriods.length === 1,
            'cols-2': availablePeriods.length === 2 || availablePeriods.length === 4,
            'cols-3': availablePeriods.length === 3 || availablePeriods.length >= 5
          }"
        >
          <button
            v-for="period in availablePeriods"
            :key="period.key"
            type="button"
            class="period-option"
            :class="{
              'is-selected': selectedPeriod === period.key,
              'has-badge': Boolean(period.badgeText),
              'is-hot-period': period.badgeTone === 'hot'
            }"
            @click="selectedPeriod = period.key"
          >
            <span
              v-if="period.badgeText"
              class="period-corner-badge"
              :class="`is-${period.badgeTone}`"
            >
              {{ period.badgeText }}
            </span>
            <div class="period-option-top">
              <span class="period-radio">
                <span class="period-radio-dot"></span>
              </span>
              <span class="period-name">{{ period.label }}</span>
            </div>
            <div class="period-price-col">
              <div class="period-price">
                {{ period.price === 0 ? tString('app.purchase.freeGet') : `¥${formatPrice(period.price)}` }}
              </div>
              <div v-if="period.monthlyEquivalentText" class="period-monthly-eq">
                {{ period.monthlyEquivalentText }}
              </div>
            </div>
          </button>
        </div>

        <!-- 弹窗内长周期省钱引导条 -->
        <div v-if="promoAnchors.length > 0" class="modal-promo-nudge">
          <button
            v-for="anchor in promoAnchors"
            :key="anchor.key"
            type="button"
            class="modal-promo-chip"
            :class="{
              'is-hot': anchor.tone === 'hot',
              'is-selected': selectedPeriod === anchor.key
            }"
            @click="selectedPeriod = anchor.key"
          >
            <span class="modal-promo-chip-main">{{ anchor.summaryText }}</span>
            <span v-if="anchor.tagText" class="modal-promo-chip-tag">{{ anchor.tagText }}</span>
          </button>
        </div>
      </div>

      <!-- 优惠券 -->
      <div class="modal-section">
        <div class="section-heading">{{ tString('app.purchase.coupon') }}</div>
        <div class="coupon-bar">
          <div class="coupon-input-wrap">
            <svg class="coupon-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
              <path d="M13 5v2M13 17v2M13 11v2" />
            </svg>
            <input
              v-model="couponCode"
              type="text"
              class="coupon-input"
              :placeholder="tString('app.purchase.enterCoupon')"
              :disabled="couponLoading"
              @input="handleCouponInput"
              @keyup.enter="applyCoupon"
            />
            <button
              v-if="couponCode"
              type="button"
              class="coupon-clear-btn"
              @click="clearCoupon"
              aria-label="Clear"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
          <AppButton
            variant="secondary"
            size="md"
            :disabled="!couponCode.trim() || couponLoading"
            :loading="couponLoading"
            @click="applyCoupon"
          >
            {{ couponApplied ? tString('app.purchase.applied') : tString('app.purchase.apply') }}
          </AppButton>
        </div>

        <div v-if="couponApplied && couponInfo" class="coupon-feedback is-success">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M5 13l4 4L19 7" />
          </svg>
          <span class="feedback-text">
            {{ couponInfo.name }} · {{ tString('app.purchase.discountAmountPrefix') }}-¥{{ formatPrice(couponDiscount) }}
          </span>
        </div>

        <div v-else-if="couponError" class="coupon-feedback is-error">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 8v4M12 16h.01" />
          </svg>
          <span class="feedback-text">{{ couponError }}</span>
        </div>
      </div>

      <!-- 同套餐购买方式选择（续费已有订阅 / 新增独立订阅） -->
      <div v-if="hasSamePlanChoice" class="modal-section same-plan-choice-section">
        <div class="section-heading">已持有相同套餐，请选择购买方式</div>
        <div class="same-plan-mode-grid">
          <button
            type="button"
            class="same-plan-mode-card"
            :class="{ 'is-selected': selectedActionMode === 'renew', 'is-disabled': !canRenewMatched }"
            :disabled="!canRenewMatched"
            @click="selectedActionMode = 'renew'"
          >
            <div class="same-plan-mode-top">
              <span class="period-radio"><span class="period-radio-dot"></span></span>
              <span class="same-plan-mode-title">续费已有订阅</span>
            </div>
            <div class="same-plan-mode-desc">
              {{ !canRenewMatched ? '该套餐已关闭续费' : (selectedPeriod === 'onetime' ? '剩余流量叠加，不清零' : '延长到期时间，保留剩余流量') }}
            </div>
          </button>

          <button
            type="button"
            class="same-plan-mode-card"
            :class="{ 'is-selected': selectedActionMode === 'new', 'is-disabled': !canAddNewSub }"
            :disabled="!canAddNewSub"
            @click="selectedActionMode = 'new'"
          >
            <div class="same-plan-mode-top">
              <span class="period-radio"><span class="period-radio-dot"></span></span>
              <span class="same-plan-mode-title">新增独立订阅</span>
            </div>
            <div class="same-plan-mode-desc">
              {{ newSubDisabledReason || `独立流量与设备数 (${activeSubsList.length + 1}/${maxSubsCount})` }}
            </div>
          </button>
        </div>

        <!-- 同套餐持有 ≥2 条时，允许精确指定续费槽位 -->
        <div v-if="selectedActionMode === 'renew' && matchedSameSubs.length > 1" class="same-plan-slot-picker">
          <div class="same-plan-slot-label">选择要续费的订阅槽位</div>
          <div class="same-plan-slot-list">
            <button
              v-for="sub in matchedSameSubs"
              :key="sub.id"
              type="button"
              class="same-plan-slot-item"
              :class="{ 'is-selected': selectedRenewSubId === Number(sub.id) }"
              @click="selectedRenewSubId = Number(sub.id)"
            >
              <span class="period-radio"><span class="period-radio-dot"></span></span>
              <div class="same-plan-slot-info">
                <div class="same-plan-slot-title">
                  <span>订阅 {{ getSlotNumber(sub.id) }}</span>
                  <span v-if="sub.is_primary" class="same-plan-slot-badge">生效中</span>
                </div>
                <div class="same-plan-slot-meta">
                  剩余 {{ formatRemainingBytes(sub) }} · {{ sub.billing_type === 'onetime' ? '长期有效' : formatExpireDate(sub.expired_at) }}
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      <!-- 多订阅规则提示条（续费 / 新增独立订阅 / 已达 3 个上限） -->
      <div
        v-if="multiSubNotice"
        class="multi-sub-modal-notice"
        :class="`is-${multiSubAction.mode}`"
      >
        {{ multiSubNotice }}
      </div>

      <!-- 价格摘要 -->
      <div class="price-summary-card">
        <div class="summary-row">
          <span class="summary-label">{{ tString('app.purchase.originalPrice') }}</span>
          <span class="summary-value">¥{{ formatPrice(originalPrice) }}</span>
        </div>

        <div v-if="couponApplied && couponDiscount > 0" class="summary-row">
          <span class="summary-label">{{ tString('app.purchase.couponDiscount') }}</span>
          <span class="summary-value is-discount">-¥{{ formatPrice(couponDiscount) }}</span>
        </div>

        <div v-if="estimatedUsedBalance > 0" class="summary-row">
          <span class="summary-label">{{ tString('app.purchase.balanceDeduction') }}</span>
          <span class="summary-value is-balance">-¥{{ formatPrice(estimatedUsedBalance) }}</span>
        </div>

        <div class="summary-divider"></div>

        <div class="summary-row is-total">
          <span class="summary-total-label">{{ tString('app.purchase.actualAmount') }}</span>
          <span class="summary-total-value">¥{{ formatPrice(estimatedPayablePrice) }}</span>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="modal-footer-actions">
        <AppButton variant="secondary" size="md" :disabled="loading" @click="handleClose">
          {{ tString('app.common.cancel') }}
        </AppButton>
        <AppButton
          variant="primary"
          size="md"
          :disabled="!canSubmit"
          :loading="loading"
          @click="handleConfirm"
        >
          {{ confirmButtonText }}
        </AppButton>
      </div>
    </template>
  </DesktopModal>

  <!-- 移动端底部抽屉 -->
  <MobileSheet
    v-else
    :show="show"
    :title="plan?.name || tString('app.purchase.confirmPurchase')"
    @update:show="handleVisibilityChange"
    @close="handleClose"
  >
    <div v-if="plan" class="purchase-modal-body is-mobile">
      <!-- 三列紧凑规格条 -->
      <div class="modal-specs-strip">
        <div class="modal-spec-cell">
          <div class="modal-spec-meta">
            <span>{{ tString('app.plans.deviceCount') }}</span>
          </div>
          <div class="modal-spec-value" :class="{ 'is-accent': !plan.device_limit }">
            {{ plan.device_limit || tString('app.common.unlimited') }}
          </div>
        </div>

        <div class="modal-spec-cell">
          <div class="modal-spec-meta">
            <span>{{ tString('app.plans.networkSpeed') }}</span>
          </div>
          <div class="modal-spec-value" :class="{ 'is-accent': !plan.speed_limit }">
            {{ plan.speed_limit ? formatSpeed(plan.speed_limit) : tString('app.common.noSpeedLimit') }}
          </div>
        </div>

        <div class="modal-spec-cell">
          <div class="modal-spec-meta">
            <span>{{ tString('app.purchase.trafficQuota') }}</span>
          </div>
          <div class="modal-spec-value is-accent">
            {{ formatTraffic(plan.transfer_enable) }}
          </div>
        </div>
      </div>

      <!-- 订阅周期选择 -->
      <div v-if="availablePeriods.length > 0" class="modal-section">
        <div class="section-heading-row">
          <div class="section-heading">{{ tString('app.purchase.selectPeriod') }}</div>
          <span v-if="promoAnchors.length > 0" class="section-promo-hint">{{ promoHeadline }}</span>
        </div>
        <div class="period-grid cols-2">
          <button
            v-for="period in availablePeriods"
            :key="period.key"
            type="button"
            class="period-option"
            :class="{
              'is-selected': selectedPeriod === period.key,
              'has-badge': Boolean(period.badgeText),
              'is-hot-period': period.badgeTone === 'hot'
            }"
            @click="selectedPeriod = period.key"
          >
            <span
              v-if="period.badgeText"
              class="period-corner-badge"
              :class="`is-${period.badgeTone}`"
            >
              {{ period.badgeText }}
            </span>
            <div class="period-option-top">
              <span class="period-radio">
                <span class="period-radio-dot"></span>
              </span>
              <span class="period-name">{{ period.label }}</span>
            </div>
            <div class="period-price-col">
              <div class="period-price">
                {{ period.price === 0 ? tString('app.purchase.freeGet') : `¥${formatPrice(period.price)}` }}
              </div>
              <div v-if="period.monthlyEquivalentText" class="period-monthly-eq">
                {{ period.monthlyEquivalentText }}
              </div>
            </div>
          </button>
        </div>

        <div v-if="promoAnchors.length > 0" class="modal-promo-nudge">
          <button
            v-for="anchor in promoAnchors"
            :key="anchor.key"
            type="button"
            class="modal-promo-chip"
            :class="{
              'is-hot': anchor.tone === 'hot',
              'is-selected': selectedPeriod === anchor.key
            }"
            @click="selectedPeriod = anchor.key"
          >
            <span class="modal-promo-chip-main">{{ anchor.summaryText }}</span>
            <span v-if="anchor.tagText" class="modal-promo-chip-tag">{{ anchor.tagText }}</span>
          </button>
        </div>
      </div>

      <!-- 优惠券 -->
      <div class="modal-section">
        <div class="section-heading">{{ tString('app.purchase.coupon') }}</div>
        <div class="coupon-bar">
          <div class="coupon-input-wrap">
            <input
              v-model="couponCode"
              type="text"
              class="coupon-input is-compact"
              :placeholder="tString('app.purchase.enterCoupon')"
              :disabled="couponLoading"
              @input="handleCouponInput"
              @keyup.enter="applyCoupon"
            />
          </div>
          <AppButton
            variant="secondary"
            size="md"
            :disabled="!couponCode.trim() || couponLoading"
            :loading="couponLoading"
            @click="applyCoupon"
          >
            {{ couponApplied ? tString('app.purchase.applied') : tString('app.purchase.apply') }}
          </AppButton>
        </div>

        <div v-if="couponApplied && couponInfo" class="coupon-feedback is-success">
          <span class="feedback-text">
            {{ couponInfo.name }} · {{ tString('app.purchase.discountAmountPrefix') }}-¥{{ formatPrice(couponDiscount) }}
          </span>
        </div>

        <div v-else-if="couponError" class="coupon-feedback is-error">
          <span class="feedback-text">{{ couponError }}</span>
        </div>
      </div>

      <!-- 同套餐购买方式选择（续费已有订阅 / 新增独立订阅） -->
      <div v-if="hasSamePlanChoice" class="modal-section same-plan-choice-section">
        <div class="section-heading">已持有相同套餐，请选择购买方式</div>
        <div class="same-plan-mode-grid">
          <button
            type="button"
            class="same-plan-mode-card"
            :class="{ 'is-selected': selectedActionMode === 'renew', 'is-disabled': !canRenewMatched }"
            :disabled="!canRenewMatched"
            @click="selectedActionMode = 'renew'"
          >
            <div class="same-plan-mode-top">
              <span class="period-radio"><span class="period-radio-dot"></span></span>
              <span class="same-plan-mode-title">续费已有订阅</span>
            </div>
            <div class="same-plan-mode-desc">
              {{ !canRenewMatched ? '该套餐已关闭续费' : (selectedPeriod === 'onetime' ? '剩余流量叠加，不清零' : '延长到期时间，保留剩余流量') }}
            </div>
          </button>

          <button
            type="button"
            class="same-plan-mode-card"
            :class="{ 'is-selected': selectedActionMode === 'new', 'is-disabled': !canAddNewSub }"
            :disabled="!canAddNewSub"
            @click="selectedActionMode = 'new'"
          >
            <div class="same-plan-mode-top">
              <span class="period-radio"><span class="period-radio-dot"></span></span>
              <span class="same-plan-mode-title">新增独立订阅</span>
            </div>
            <div class="same-plan-mode-desc">
              {{ newSubDisabledReason || `独立流量与设备数 (${activeSubsList.length + 1}/${maxSubsCount})` }}
            </div>
          </button>
        </div>

        <!-- 同套餐持有 ≥2 条时，允许精确指定续费槽位 -->
        <div v-if="selectedActionMode === 'renew' && matchedSameSubs.length > 1" class="same-plan-slot-picker">
          <div class="same-plan-slot-label">选择要续费的订阅槽位</div>
          <div class="same-plan-slot-list">
            <button
              v-for="sub in matchedSameSubs"
              :key="sub.id"
              type="button"
              class="same-plan-slot-item"
              :class="{ 'is-selected': selectedRenewSubId === Number(sub.id) }"
              @click="selectedRenewSubId = Number(sub.id)"
            >
              <span class="period-radio"><span class="period-radio-dot"></span></span>
              <div class="same-plan-slot-info">
                <div class="same-plan-slot-title">
                  <span>订阅 {{ getSlotNumber(sub.id) }}</span>
                  <span v-if="sub.is_primary" class="same-plan-slot-badge">生效中</span>
                </div>
                <div class="same-plan-slot-meta">
                  剩余 {{ formatRemainingBytes(sub) }} · {{ sub.billing_type === 'onetime' ? '长期有效' : formatExpireDate(sub.expired_at) }}
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      <!-- 多订阅规则提示条（续费 / 新增独立订阅 / 已达 3 个上限） -->
      <div
        v-if="multiSubNotice"
        class="multi-sub-modal-notice"
        :class="`is-${multiSubAction.mode}`"
      >
        {{ multiSubNotice }}
      </div>

      <!-- 价格摘要 -->
      <div class="price-summary-card">
        <div class="summary-row">
          <span class="summary-label">{{ tString('app.purchase.originalPrice') }}</span>
          <span class="summary-value">¥{{ formatPrice(originalPrice) }}</span>
        </div>

        <div v-if="couponApplied && couponDiscount > 0" class="summary-row">
          <span class="summary-label">{{ tString('app.purchase.couponDiscount') }}</span>
          <span class="summary-value is-discount">-¥{{ formatPrice(couponDiscount) }}</span>
        </div>

        <div v-if="estimatedUsedBalance > 0" class="summary-row">
          <span class="summary-label">{{ tString('app.purchase.balanceDeduction') }}</span>
          <span class="summary-value is-balance">-¥{{ formatPrice(estimatedUsedBalance) }}</span>
        </div>

        <div class="summary-divider"></div>

        <div class="summary-row is-total">
          <span class="summary-total-label">{{ tString('app.purchase.actualAmount') }}</span>
          <span class="summary-total-value">¥{{ formatPrice(estimatedPayablePrice) }}</span>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="mobile-footer-actions">
        <AppButton variant="secondary" size="lg" block :disabled="loading" @click="handleClose">
          {{ tString('app.common.cancel') }}
        </AppButton>
        <AppButton
          variant="primary"
          size="lg"
          block
          :disabled="!canSubmit"
          :loading="loading"
          @click="handleConfirm"
        >
          {{ confirmButtonText }}
        </AppButton>
      </div>
    </template>
  </MobileSheet>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import DesktopModal from '@/components/DesktopModal.vue'
import MobileSheet from '@/components/MobileSheet.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { apiClient, type Plan, type CouponCheckResponse, type UserSubscriptionItem } from '@/api/client'
import { useAuthStore } from '@/stores/auth'
import { useGlobalI18n } from '@/i18n'
import {
  getConfiguredPlanPeriods,
  getDefaultPlanPeriodKey,
  getPlanPromoAnchors,
  getPromoHeadline,
  type PurchasePeriodKey
} from '@/utils/planPeriodPromo'

export type { PurchasePeriodKey }

export interface PlanPurchaseSubmitPayload {
  plan: Plan
  period: PurchasePeriodKey
  cycle: string
  couponCode: string
  originalPrice: number
  discountAmount: number
  finalPrice: number
  subscriptionId?: number
  purchaseMode: 'renew' | 'new'
}

const props = withDefaults(defineProps<{
  show: boolean
  plan: Plan | null
  loading?: boolean
  isMobile?: boolean
  isRenew?: boolean
  initialPeriod?: string
  initialCouponCode?: string
  initialSubscriptionId?: number | null
  initialPurchaseMode?: 'renew' | 'new' | ''
  activeSubscriptions?: UserSubscriptionItem[]
  maxSubscriptions?: number
}>(), {
  loading: false,
  isMobile: false,
  isRenew: false,
  initialPeriod: '',
  initialCouponCode: '',
  initialSubscriptionId: null,
  initialPurchaseMode: '',
  activeSubscriptions: () => [],
  maxSubscriptions: 3
})

const emit = defineEmits<{
  'update:show': [value: boolean]
  'close': []
  'confirm': [payload: PlanPurchaseSubmitPayload]
}>()

const { tString, currentLocale } = useGlobalI18n()
const authStore = useAuthStore()

const selectedPeriod = ref<PurchasePeriodKey | ''>('')
const selectedActionMode = ref<'renew' | 'new'>('renew')
const selectedRenewSubId = ref<number | null>(null)
const couponCode = ref('')
const couponLoading = ref(false)
const couponApplied = ref(false)
const couponInfo = ref<CouponCheckResponse | null>(null)
const couponError = ref('')

const periodCycleMap: Record<PurchasePeriodKey, string> = {
  month: 'month_price',
  quarter: 'quarter_price',
  half_year: 'half_year_price',
  year: 'year_price',
  two_year: 'two_year_price',
  three_year: 'three_year_price',
  onetime: 'onetime_price'
}

const availablePeriods = computed(() =>
  getConfiguredPlanPeriods(props.plan, tString, currentLocale.value)
)

const promoAnchors = computed(() =>
  getPlanPromoAnchors(props.plan, tString, currentLocale.value)
)

const promoHeadline = computed(() => getPromoHeadline(currentLocale.value))

const originalPrice = computed(() => {
  const found = availablePeriods.value.find(item => item.key === selectedPeriod.value)
  return found ? found.price : 0
})

// 按优惠券类型动态计算抵扣金额（type === 1 固定金额分，type === 2 百分比）
const couponDiscount = computed(() => {
  if (!couponApplied.value || !couponInfo.value) return 0
  const base = originalPrice.value
  if (couponInfo.value.type === 2) {
    return Math.min(base, Math.floor((base * couponInfo.value.value) / 100))
  }
  return Math.min(base, couponInfo.value.value || 0)
})

const finalPrice = computed(() => Math.max(0, originalPrice.value - couponDiscount.value))

const userBalance = computed(() => Math.max(0, authStore.user?.balance || 0))
const estimatedUsedBalance = computed(() => Math.min(userBalance.value, finalPrice.value))
const estimatedPayablePrice = computed(() => Math.max(0, finalPrice.value - estimatedUsedBalance.value))

const activeSubsList = computed(() => (Array.isArray(props.activeSubscriptions) ? props.activeSubscriptions : []))
const maxSubsCount = computed(() => props.maxSubscriptions || 3)

const isPlanSoldOut = computed(() => {
  const plan = props.plan
  if (!plan) return true
  const cap: any = (plan as any).capacity_limit
  if (typeof cap === 'string' || (plan as any).sell === false) return true
  return cap !== null && cap !== undefined && Number(cap) <= 0
})

const selectedBillingType = computed<'onetime' | 'periodic'>(() =>
  selectedPeriod.value === 'onetime' ? 'onetime' : 'periodic'
)

const matchedSameSubs = computed<UserSubscriptionItem[]>(() => {
  const plan = props.plan
  if (!plan || !selectedPeriod.value) return []
  return activeSubsList.value.filter(
    s => Number(s.plan_id) === Number(plan.id) && s.billing_type === selectedBillingType.value
  )
})

const hasSamePlanChoice = computed(() => matchedSameSubs.value.length > 0)
const canRenewMatched = computed(() => matchedSameSubs.value.length > 0 && Boolean(props.plan?.renew))
const canAddNewSub = computed(() => activeSubsList.value.length < maxSubsCount.value && !isPlanSoldOut.value)

const newSubDisabledReason = computed(() => {
  if (activeSubsList.value.length >= maxSubsCount.value) {
    return `已达 ${maxSubsCount.value}/${maxSubsCount.value} 上限`
  }
  if (isPlanSoldOut.value) {
    return '当前已停售或售罄'
  }
  return ''
})

const selectedRenewSub = computed<UserSubscriptionItem | null>(() => {
  if (matchedSameSubs.value.length === 0) return null
  if (selectedRenewSubId.value) {
    const exact = matchedSameSubs.value.find(s => Number(s.id) === Number(selectedRenewSubId.value))
    if (exact) return exact
  }
  return matchedSameSubs.value.find(s => Boolean(s.is_primary)) || matchedSameSubs.value[0] || null
})

const syncPurchaseModeDefaults = (preferInitial = false) => {
  const matched = matchedSameSubs.value
  if (matched.length === 0) {
    selectedRenewSubId.value = null
    selectedActionMode.value = 'new'
    return
  }

  const initSubId = props.initialSubscriptionId ? Number(props.initialSubscriptionId) : null
  if (preferInitial && initSubId && matched.some(s => Number(s.id) === initSubId)) {
    selectedRenewSubId.value = initSubId
  } else if (!selectedRenewSubId.value || !matched.some(s => Number(s.id) === Number(selectedRenewSubId.value))) {
    const primary = matched.find(s => Boolean(s.is_primary)) || matched[0]
    selectedRenewSubId.value = Number(primary.id)
  }

  if (preferInitial && props.initialPurchaseMode === 'new' && canAddNewSub.value) {
    selectedActionMode.value = 'new'
  } else if (preferInitial && props.initialPurchaseMode === 'renew' && canRenewMatched.value) {
    selectedActionMode.value = 'renew'
  } else if (canRenewMatched.value) {
    selectedActionMode.value = 'renew'
  } else if (canAddNewSub.value) {
    selectedActionMode.value = 'new'
  } else {
    selectedActionMode.value = 'renew'
  }
}

const getSlotNumber = (subId: number) => {
  const idx = activeSubsList.value.findIndex(s => Number(s.id) === Number(subId))
  return idx >= 0 ? idx + 1 : subId
}

const formatRemainingBytes = (sub: UserSubscriptionItem) => {
  const remaining = Math.max(0, Number(sub.transfer_enable || 0) - (Number(sub.u || 0) + Number(sub.d || 0)))
  if (remaining <= 0) return '0 GB'
  const gb = remaining / (1024 * 1024 * 1024)
  if (gb >= 1024) return `${(gb / 1024).toFixed(2)} TB`
  return `${gb.toFixed(gb >= 100 ? 0 : 1)} GB`
}

const formatExpireDate = (ts?: number | null) => {
  if (!ts) return '长期有效'
  const d = new Date(ts * 1000)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} 到期`
}

const multiSubAction = computed<{
  mode: 'new' | 'renew' | 'add' | 'limit'
  matchedSub: UserSubscriptionItem | null
  blocked: boolean
}>(() => {
  const plan = props.plan
  const subs = activeSubsList.value
  const maxSubs = maxSubsCount.value
  if (!plan || !selectedPeriod.value) {
    return { mode: 'new', matchedSub: null, blocked: false }
  }
  if (hasSamePlanChoice.value) {
    if (selectedActionMode.value === 'renew') {
      const target = selectedRenewSub.value
      return { mode: 'renew', matchedSub: target, blocked: !canRenewMatched.value || !target }
    }
    if (!canAddNewSub.value) {
      return { mode: 'limit', matchedSub: null, blocked: true }
    }
    return { mode: 'add', matchedSub: null, blocked: false }
  }
  if (subs.length >= maxSubs) {
    return { mode: 'limit', matchedSub: null, blocked: true }
  }
  if (isPlanSoldOut.value) {
    return { mode: 'limit', matchedSub: null, blocked: true }
  }
  if (subs.length > 0) {
    return { mode: 'add', matchedSub: null, blocked: false }
  }
  return { mode: 'new', matchedSub: null, blocked: false }
})

const multiSubNotice = computed(() => {
  const plan = props.plan
  const subs = activeSubsList.value
  const maxSubs = maxSubsCount.value
  if (!plan || !selectedPeriod.value) return ''
  const action = multiSubAction.value
  if (action.mode === 'renew') {
    if (!plan.renew) return '该套餐已关闭续费，可切换上方「新增独立订阅」或更换其他套餐。'
    const slotTag = action.matchedSub && matchedSameSubs.value.length > 1
      ? `（订阅 ${getSlotNumber(action.matchedSub.id)}）`
      : ''
    return selectedPeriod.value === 'onetime'
      ? `将续费一次性订阅「${plan.name}」${slotTag}：当前剩余流量将自动累计叠加，不清零。`
      : `将续费周期订阅「${plan.name}」${slotTag}：仅顺延到期时间，保留当前剩余流量不变（下次定时重置日恢复配额）。`
  }
  if (action.mode === 'limit') {
    if (subs.length >= maxSubs) {
      return `您当前已持有 ${subs.length}/${maxSubs} 个有效订阅，已达上限。可续费已有订阅，或待任一订阅到期/耗尽后再新增。`
    }
    return '该套餐当前已停售或售罄，暂无法新增订阅。'
  }
  if (action.mode === 'add') {
    const sameHint = hasSamePlanChoice.value ? '同套餐新增将生成一条全新独立订阅，' : ''
    return `${sameHint}不会覆盖您已有的订阅！将为账号新增一条独立订阅（有效订阅 ${subs.length + 1}/${maxSubs}），各自独立计算流量、设备数与节点。`
  }
  return ''
})

const canSubmit = computed(() => Boolean(props.plan && selectedPeriod.value && !props.loading && !multiSubAction.value.blocked))

const confirmButtonText = computed(() => {
  if (props.loading) return tString('app.purchase.creatingOrder')
  const action = multiSubAction.value
  const subs = activeSubsList.value
  const maxSubs = maxSubsCount.value
  if (action.mode === 'limit') return subs.length >= maxSubs ? `已达 ${maxSubs} 个订阅上限` : '当前不可购买'
  if (action.mode === 'renew') return planRenewLabel()
  if (action.mode === 'add') return `新增独立订阅 (${subs.length + 1}/${maxSubs})`
  if (finalPrice.value === 0) return tString('app.purchase.freeGet')
  if (props.isRenew && !hasSamePlanChoice.value) return tString('app.purchase.confirmRenew')
  return tString('app.purchase.confirmPurchase')
})

const planRenewLabel = () => (props.plan && !props.plan.renew ? '该套餐不可续费' : tString('app.purchase.confirmRenew'))

const formatPrice = (cents: number) => ((cents || 0) / 100).toFixed(2)

const formatTraffic = (gb: number) => {
  if (!gb) return '0 GB'
  if (gb >= 1024) return `${(gb / 1024).toFixed(gb % 1024 === 0 ? 0 : 1)} TB`
  return `${gb} GB`
}

const formatSpeed = (mbps: number) => {
  return `${mbps >= 10 ? mbps.toFixed(0) : mbps.toFixed(1)} Mbps`
}

const clearCoupon = () => {
  couponCode.value = ''
  couponApplied.value = false
  couponInfo.value = null
  couponError.value = ''
}

const handleCouponInput = () => {
  if (couponApplied.value || couponError.value) {
    couponApplied.value = false
    couponInfo.value = null
    couponError.value = ''
  }
}

const applyCoupon = async () => {
  const code = couponCode.value.trim()
  if (!code || !props.plan) return

  couponLoading.value = true
  couponError.value = ''
  try {
    const result = await apiClient.checkCoupon(
      code,
      props.plan.id,
      selectedPeriod.value ? periodCycleMap[selectedPeriod.value] : undefined
    )
    couponInfo.value = result
    couponApplied.value = true
  } catch (error: any) {
    couponApplied.value = false
    couponInfo.value = null
    couponError.value = error?.response?.data?.message || error?.message || tString('app.purchase.enterCoupon')
  } finally {
    couponLoading.value = false
  }
}

const resolveInitialPeriodKey = (raw?: string): PurchasePeriodKey | '' => {
  const normalized = (raw || '').trim().toLowerCase().replace(/_price$/, '')
  if (!normalized) return ''
  const matched = availablePeriods.value.find(item => item.key === normalized)
  return matched ? matched.key : ''
}

const resetStateForPlan = () => {
  clearCoupon()
  const periods = availablePeriods.value
  const preferred = resolveInitialPeriodKey(props.initialPeriod)
  selectedPeriod.value = preferred || getDefaultPlanPeriodKey(props.plan) || (periods.length > 0 ? periods[0].key : '')
  syncPurchaseModeDefaults(true)

  const presetCode = (props.initialCouponCode || '').trim()
  if (presetCode) {
    couponCode.value = presetCode
    applyCoupon()
  }
}

watch(
  () => [props.show, props.plan?.id, props.initialPeriod, props.initialCouponCode, props.initialSubscriptionId, props.initialPurchaseMode],
  ([visible]) => {
    if (visible) {
      resetStateForPlan()
    }
  },
  { immediate: true }
)

watch(
  () => [selectedBillingType.value, matchedSameSubs.value.map(s => s.id).join(',')],
  () => {
    if (props.show) {
      syncPurchaseModeDefaults(false)
    }
  }
)

const handleVisibilityChange = (val: boolean) => {
  emit('update:show', val)
}

const handleClose = () => {
  if (props.loading) return
  emit('update:show', false)
  emit('close')
}

const handleConfirm = () => {
  if (!props.plan || !selectedPeriod.value || props.loading || multiSubAction.value.blocked) return
  const isRenewAction = multiSubAction.value.mode === 'renew'
  emit('confirm', {
    plan: props.plan,
    period: selectedPeriod.value,
    cycle: periodCycleMap[selectedPeriod.value],
    couponCode: couponApplied.value ? couponCode.value.trim() : '',
    originalPrice: originalPrice.value,
    discountAmount: couponDiscount.value,
    finalPrice: finalPrice.value,
    subscriptionId: isRenewAction ? multiSubAction.value.matchedSub?.id : undefined,
    purchaseMode: isRenewAction ? 'renew' : 'new'
  })
}
</script>

<style scoped>
.purchase-modal-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.purchase-modal-body.is-mobile {
  padding: 14px 18px 18px;
  gap: 14px;
}

.multi-sub-modal-notice {
  padding: 10px 12px;
  border-radius: 10px;
  font-size: 12.5px;
  line-height: 1.5;
  border: 1px solid rgba(13, 148, 136, 0.25);
  background: rgba(13, 148, 136, 0.08);
  color: #0f766e;
}

.multi-sub-modal-notice.is-limit {
  border-color: rgba(245, 158, 11, 0.35);
  background: rgba(245, 158, 11, 0.1);
  color: #b45309;
}

:global(html.dark) .multi-sub-modal-notice {
  background: rgba(13, 148, 136, 0.16);
  border-color: rgba(45, 212, 191, 0.3);
  color: #5eead4;
}

:global(html.dark) .multi-sub-modal-notice.is-limit {
  background: rgba(245, 158, 11, 0.16);
  border-color: rgba(251, 191, 36, 0.32);
  color: #fcd34d;
}

/* 三列紧凑规格条 */
.modal-specs-strip {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  background: #f8faf9;
  border: 1px solid rgba(15, 23, 42, 0.06);
  border-radius: 12px;
  padding: 12px 0;
}

.modal-spec-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 2px 8px;
  min-width: 0;
}

.modal-spec-cell + .modal-spec-cell {
  border-left: 1px solid rgba(15, 23, 42, 0.07);
}

.modal-spec-meta {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: #64748b;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.2;
}

.modal-spec-icon {
  width: 13px;
  height: 13px;
  flex-shrink: 0;
}

.modal-spec-value {
  font-size: 14.5px;
  font-weight: 600;
  color: #0f172a;
  line-height: 1.25;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.modal-spec-value.is-accent {
  color: #1f6b5b;
}

/* 区块标题 */
.modal-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.section-heading-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.section-heading {
  font-size: 13.5px;
  font-weight: 600;
  color: #334155;
  line-height: 1.2;
}

.section-promo-hint {
  font-size: 11.5px;
  font-weight: 600;
  color: #0f766e;
}

/* 订阅周期网格 */
.period-grid {
  display: grid;
  gap: 10px;
}

.period-grid.cols-1 {
  grid-template-columns: 1fr;
}

.period-grid.cols-2 {
  grid-template-columns: repeat(2, 1fr);
}

.period-grid.cols-3 {
  grid-template-columns: repeat(3, 1fr);
}

.period-option {
  position: relative;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 14px;
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.1);
  border-radius: 10px;
  cursor: pointer;
  text-align: left;
  transition: border-color 0.18s ease, background-color 0.18s ease, box-shadow 0.18s ease;
  appearance: none;
  -webkit-appearance: none;
}

.period-option.has-badge {
  padding-top: 15px;
}

.period-corner-badge {
  position: absolute;
  top: -8px;
  right: 8px;
  padding: 1px 7px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 700;
  line-height: 1.4;
  white-space: nowrap;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.12);
}

.period-corner-badge.is-recommend,
.period-corner-badge.is-hot {
  background: #e6f7f4;
  border: 1px solid rgba(13, 148, 136, 0.28);
  color: #0f766e;
}

.period-option.is-selected .period-corner-badge {
  background: linear-gradient(135deg, #0f766e 0%, #0d9488 100%);
  border-color: transparent;
  color: #ffffff;
}

.period-price-col {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
  flex-shrink: 0;
}

.period-monthly-eq,
.period-option.is-hot-period .period-monthly-eq {
  font-size: 11px;
  font-weight: 600;
  color: #0f766e;
  line-height: 1.2;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.modal-promo-nudge {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 8px 10px;
  border-radius: 10px;
  background: rgba(240, 253, 250, 0.8);
  border: 1px solid rgba(13, 148, 136, 0.18);
}

.modal-promo-chip,
.modal-promo-chip.is-hot {
  flex: 1 1 200px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 6px 9px;
  border-radius: 8px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: rgba(255, 255, 255, 0.88);
  color: #334155;
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1.35;
  text-align: left;
  cursor: pointer;
  font-variant-numeric: tabular-nums;
  transition: all 0.16s ease;
  appearance: none;
  -webkit-appearance: none;
}

.modal-promo-chip:hover:not(.is-selected) {
  border-color: rgba(13, 148, 136, 0.34);
  background: #ffffff;
  color: #0f766e;
}

.modal-promo-chip.is-selected,
.modal-promo-chip.is-hot.is-selected {
  background: linear-gradient(135deg, rgba(13, 148, 136, 0.14) 0%, rgba(16, 185, 129, 0.08) 100%);
  border-color: #0d9488;
  color: #0f766e;
  font-weight: 700;
  box-shadow: 0 2px 8px -3px rgba(13, 148, 136, 0.3);
}

.modal-promo-chip-main {
  flex: 1;
  min-width: 0;
}

.modal-promo-chip-tag {
  flex-shrink: 0;
  padding: 1px 6px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 700;
  background: rgba(13, 148, 136, 0.11);
  color: #0f766e;
}

.modal-promo-chip.is-selected .modal-promo-chip-tag {
  background: #0d9488;
  color: #ffffff;
}

.period-option:hover:not(.is-selected) {
  border-color: rgba(41, 135, 115, 0.4);
  background: #fafcfb;
}

.period-option.is-selected {
  border-color: #298773;
  background: #f0f7f5;
  box-shadow: 0 0 0 1px rgba(41, 135, 115, 0.15);
}

.period-option-top {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.period-radio {
  width: 15px;
  height: 15px;
  border-radius: 50%;
  border: 1.5px solid #cbd5e1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: border-color 0.18s ease;
}

.period-option.is-selected .period-radio {
  border-color: #298773;
}

.period-radio-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: transparent;
  transition: background-color 0.18s ease;
}

.period-option.is-selected .period-radio-dot {
  background: #298773;
}

.period-name {
  font-size: 13.5px;
  font-weight: 500;
  color: #334155;
  line-height: 1.2;
  white-space: nowrap;
}

.period-option.is-selected .period-name {
  color: #1f6b5b;
  font-weight: 600;
}

.period-price {
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.2;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  flex-shrink: 0;
}

.purchase-modal-body.is-mobile .period-option {
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
}

.purchase-modal-body.is-mobile .period-price-col {
  align-items: flex-start;
  padding-left: 23px;
}

.purchase-modal-body.is-mobile .period-price {
  padding-left: 0;
}

.period-option.is-selected .period-price {
  color: #1f6b5b;
}

/* 优惠券条 */
.coupon-bar {
  display: flex;
  align-items: center;
  gap: 8px;
}

.coupon-input-wrap {
  position: relative;
  flex: 1;
  display: flex;
  align-items: center;
}

.coupon-icon {
  position: absolute;
  left: 12px;
  width: 15px;
  height: 15px;
  color: #94a3b8;
  pointer-events: none;
}

.coupon-input {
  width: 100%;
  height: 38px;
  padding: 0 32px 0 36px;
  border: 1px solid rgba(15, 23, 42, 0.12);
  border-radius: 9px;
  background: #ffffff;
  color: #0f172a;
  font-size: 13.5px;
  outline: none;
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.purchase-modal-body.is-mobile .coupon-input {
  height: 42px;
  font-size: 16px;
}

.coupon-input.is-compact {
  padding-left: 12px;
  padding-right: 12px;
}

.coupon-input::placeholder {
  color: #94a3b8;
}

.coupon-input:focus {
  border-color: #298773;
  box-shadow: 0 0 0 3px rgba(41, 135, 115, 0.12);
}

.coupon-clear-btn {
  position: absolute;
  right: 8px;
  width: 22px;
  height: 22px;
  border: none;
  background: transparent;
  color: #94a3b8;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
}

.coupon-clear-btn:hover {
  color: #475569;
  background: rgba(15, 23, 42, 0.06);
}

.coupon-clear-btn svg {
  width: 13px;
  height: 13px;
}

.coupon-feedback {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 12.5px;
  line-height: 1.4;
}

.coupon-feedback svg {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
}

.coupon-feedback.is-success {
  background: #f0f7f5;
  border: 1px solid rgba(41, 135, 115, 0.22);
  color: #1f6b5b;
}

.coupon-feedback.is-error {
  background: #fef2f2;
  border: 1px solid rgba(220, 38, 38, 0.18);
  color: #b91c1c;
}

/* 价格摘要 */
.price-summary-card {
  display: flex;
  flex-direction: column;
  gap: 9px;
  padding: 14px 16px;
  background: #f8faf9;
  border: 1px solid rgba(15, 23, 42, 0.06);
  border-radius: 12px;
}

.summary-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13.5px;
  line-height: 1.3;
}

.summary-label {
  color: #64748b;
}

.summary-value {
  color: #334155;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.summary-value.is-discount {
  color: #1f6b5b;
  font-weight: 600;
}

.summary-value.is-balance {
  color: #0284c7;
  font-weight: 600;
}

.summary-divider {
  height: 1px;
  background: rgba(15, 23, 42, 0.07);
  margin: 2px 0;
}

.summary-row.is-total {
  align-items: baseline;
}

.summary-total-label {
  font-size: 14px;
  font-weight: 600;
  color: #0f172a;
}

.summary-total-value {
  font-size: 20px;
  font-weight: 700;
  color: #1f6b5b;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
}

.modal-footer-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  width: 100%;
}

.mobile-footer-actions {
  display: grid;
  grid-template-columns: 1fr 1.6fr;
  gap: 10px;
}

@media (max-width: 360px) {
  .purchase-modal-body.is-mobile {
    padding: 12px 14px 14px;
    gap: 12px;
  }

  .purchase-modal-body.is-mobile .period-option {
    padding: 10px 11px;
  }

  .purchase-modal-body.is-mobile .modal-spec-cell {
    padding: 2px 4px;
  }
}

/* 深色模式适配 */
:global(html.dark) .modal-specs-strip,
:global(html.dark) .price-summary-card {
  background: rgba(255, 255, 255, 0.03);
  border-color: rgba(148, 163, 184, 0.14);
}

:global(html.dark) .modal-spec-cell + .modal-spec-cell {
  border-left-color: rgba(148, 163, 184, 0.14);
}

:global(html.dark) .modal-spec-meta,
:global(html.dark) .summary-label {
  color: #94a3b8;
}

:global(html.dark) .modal-spec-value,
:global(html.dark) .section-heading,
:global(html.dark) .summary-total-label,
:global(html.dark) .period-price {
  color: #f1f5f9;
}

:global(html.dark) .modal-spec-value.is-accent,
:global(html.dark) .summary-total-value,
:global(html.dark) .period-option.is-selected .period-name,
:global(html.dark) .period-option.is-selected .period-price {
  color: #7cd4c0;
}

:global(html.dark) .period-option {
  background: rgba(19, 28, 38, 0.85);
  border-color: rgba(148, 163, 184, 0.16);
}

:global(html.dark) .period-option:hover:not(.is-selected) {
  border-color: rgba(102, 201, 179, 0.35);
  background: rgba(26, 38, 52, 0.9);
}

:global(html.dark) .period-option.is-selected {
  background: rgba(41, 135, 115, 0.18);
  border-color: rgba(102, 201, 179, 0.45);
}

:global(html.dark) .period-name,
:global(html.dark) .summary-value {
  color: #cbd5e1;
}

:global(html.dark) .coupon-input {
  background: rgba(19, 28, 38, 0.9);
  border-color: rgba(148, 163, 184, 0.18);
  color: #f1f5f9;
}

:global(html.dark) .summary-divider {
  background: rgba(148, 163, 184, 0.14);
}

:global(html.dark) .coupon-feedback.is-success {
  background: rgba(41, 135, 115, 0.16);
  border-color: rgba(102, 201, 179, 0.28);
  color: #8be0cc;
}

:global(html.dark) .coupon-feedback.is-error {
  background: rgba(239, 68, 68, 0.14);
  border-color: rgba(248, 113, 113, 0.26);
  color: #fca5a5;
}

:global(html.dark) .section-promo-hint {
  color: #5eead4;
}

:global(html.dark) .period-corner-badge.is-recommend,
:global(html.dark) .period-corner-badge.is-hot {
  background: rgba(19, 42, 46, 0.96);
  border-color: rgba(45, 212, 191, 0.35);
  color: #5eead4;
}

:global(html.dark) .period-option.is-selected .period-corner-badge {
  background: linear-gradient(135deg, #0f766e 0%, #0d9488 100%);
  border-color: transparent;
  color: #ffffff;
}

:global(html.dark) .period-monthly-eq,
:global(html.dark) .period-option.is-hot-period .period-monthly-eq {
  color: #5eead4;
}

:global(html.dark) .modal-promo-nudge {
  background: rgba(13, 148, 136, 0.10);
  border-color: rgba(45, 212, 191, 0.22);
}

:global(html.dark) .modal-promo-chip,
:global(html.dark) .modal-promo-chip.is-hot {
  background: rgba(15, 23, 42, 0.65);
  border-color: rgba(148, 163, 184, 0.14);
  color: #cbd5e1;
}

:global(html.dark) .modal-promo-chip:hover:not(.is-selected) {
  border-color: rgba(45, 212, 191, 0.38);
  color: #5eead4;
}

:global(html.dark) .modal-promo-chip.is-selected,
:global(html.dark) .modal-promo-chip.is-hot.is-selected {
  background: linear-gradient(135deg, rgba(20, 184, 166, 0.24) 0%, rgba(16, 185, 129, 0.14) 100%);
  border-color: #2dd4bf;
  color: #5eead4;
}

:global(html.dark) .modal-promo-chip-tag {
  background: rgba(45, 212, 191, 0.16);
  color: #5eead4;
}

:global(html.dark) .modal-promo-chip.is-selected .modal-promo-chip-tag {
  background: #14b8a6;
  color: #042f2e;
}

/* 同套餐「续费 / 新增」切换卡片与多槽位选择器 */
.same-plan-choice-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.same-plan-mode-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.same-plan-mode-card {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 11px 12px;
  border-radius: 11px;
  border: 1.5px solid rgba(15, 23, 42, 0.10);
  background: #ffffff;
  text-align: left;
  cursor: pointer;
  transition: all 0.18s ease;
}

.same-plan-mode-card:hover:not(.is-disabled):not(.is-selected) {
  border-color: rgba(13, 148, 136, 0.45);
  background: rgba(13, 148, 136, 0.03);
}

.same-plan-mode-card.is-selected {
  border-color: #0d9488;
  background: rgba(13, 148, 136, 0.07);
  box-shadow: 0 0 0 1px rgba(13, 148, 136, 0.16);
}

.same-plan-mode-card.is-selected .period-radio {
  border-color: #0d9488;
}

.same-plan-mode-card.is-selected .period-radio-dot {
  transform: scale(1);
  background: #0d9488;
}

.same-plan-mode-card.is-disabled {
  opacity: 0.52;
  cursor: not-allowed;
  background: #f8fafc;
}

.same-plan-mode-top {
  display: flex;
  align-items: center;
  gap: 7px;
}

.same-plan-mode-title {
  font-size: 13.5px;
  font-weight: 600;
  color: #0f172a;
}

.same-plan-mode-desc {
  font-size: 11.5px;
  line-height: 1.4;
  color: #64748b;
  padding-left: 22px;
}

.same-plan-slot-picker {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px 12px;
  border-radius: 10px;
  background: #f8faf9;
  border: 1px solid rgba(15, 23, 42, 0.07);
}

.same-plan-slot-label {
  font-size: 12px;
  font-weight: 600;
  color: #475569;
}

.same-plan-slot-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.same-plan-slot-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: #ffffff;
  text-align: left;
  cursor: pointer;
  transition: all 0.16s ease;
}

.same-plan-slot-item.is-selected {
  border-color: #0d9488;
  background: rgba(13, 148, 136, 0.06);
}

.same-plan-slot-item.is-selected .period-radio {
  border-color: #0d9488;
}

.same-plan-slot-item.is-selected .period-radio-dot {
  transform: scale(1);
  background: #0d9488;
}

.same-plan-slot-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.same-plan-slot-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  font-weight: 600;
  color: #0f172a;
}

.same-plan-slot-badge {
  padding: 1px 6px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 600;
  background: rgba(13, 148, 136, 0.14);
  color: #0f766e;
}

.same-plan-slot-meta {
  font-size: 11.5px;
  color: #64748b;
}

:global(html.dark) .same-plan-mode-card {
  background: rgba(15, 23, 42, 0.6);
  border-color: rgba(148, 163, 184, 0.18);
}

:global(html.dark) .same-plan-mode-card.is-selected {
  border-color: #2dd4bf;
  background: rgba(20, 184, 166, 0.16);
}

:global(html.dark) .same-plan-mode-card.is-disabled {
  background: rgba(15, 23, 42, 0.35);
}

:global(html.dark) .same-plan-mode-title,
:global(html.dark) .same-plan-slot-title {
  color: #f1f5f9;
}

:global(html.dark) .same-plan-mode-desc,
:global(html.dark) .same-plan-slot-meta,
:global(html.dark) .same-plan-slot-label {
  color: #94a3b8;
}

:global(html.dark) .same-plan-slot-picker {
  background: rgba(15, 23, 42, 0.45);
  border-color: rgba(148, 163, 184, 0.14);
}

:global(html.dark) .same-plan-slot-item {
  background: rgba(15, 23, 42, 0.7);
  border-color: rgba(148, 163, 184, 0.16);
}

:global(html.dark) .same-plan-slot-item.is-selected {
  border-color: #2dd4bf;
  background: rgba(20, 184, 166, 0.14);
}

:global(html.dark) .same-plan-slot-badge {
  background: rgba(45, 212, 191, 0.18);
  color: #5eead4;
}
</style>
