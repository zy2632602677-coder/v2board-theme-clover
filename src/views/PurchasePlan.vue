<template>
  <div class="purchase-plan-page">
    <!-- 加载状态（内容区水平垂直居中） -->
    <div v-if="loading" class="loading-container">
      <n-spin size="large">
        <template #description>{{ tString('app.purchase.loadingPlan') }}</template>
      </n-spin>
    </div>

    <template v-else>
      <!-- 页面头部 -->
      <div class="page-header">
        <div class="header-content">
          <button class="back-button" @click="goBack">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M19 12H5M12 19L5 12L12 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span>{{ tString('app.purchase.backToPlans') }}</span>
          </button>

        </div>
      </div>

      <!-- 主要内容 -->
      <div v-if="selectedPlan" class="purchase-content">
      <!-- 套餐信息卡片 -->
      <div class="plan-info-card">
        <div class="plan-header">
          <h2>{{ selectedPlan.name }}</h2>
          <div class="plan-badges">
            <span v-if="isCurrentPlan(selectedPlan)" class="current-badge">{{ tString('app.plans.currentPlan') }}</span>
            <span v-if="selectedPlan.renew" class="renewable-badge">{{ tString('app.purchase.renewable') }}</span>
          </div>
        </div>
        
        <div class="plan-specs">
          <div class="spec-item">
            <span class="spec-label">{{ tString('app.purchase.trafficQuota') }}</span>
            <span class="spec-value">{{ formatTraffic(selectedPlan.transfer_enable || 0) }}</span>
          </div>
          <div class="spec-item">
            <span class="spec-label">{{ tString('app.purchase.deviceLimit') }}</span>
            <span class="spec-value">{{ selectedPlan.device_limit || tString('app.common.unlimited') }}</span>
          </div>
          <div class="spec-item">
            <span class="spec-label">{{ tString('app.purchase.speedLimit') }}</span>
            <span class="spec-value">{{ selectedPlan.speed_limit ? formatSpeed(selectedPlan.speed_limit) : tString('app.common.noSpeedLimit') }}</span>
          </div>
        </div>

        <!-- 套餐介绍（手机端默认折叠，点击展开详情） -->
        <div
          v-if="selectedPlan.content"
          class="plan-description"
          :class="{ 'is-mobile-expanded': isMobileIntroExpanded }"
        >
          <div class="plan-description-header" @click="toggleMobileIntro">
            <h3>{{ tString('app.purchase.planIntro') }}</h3>
            <button
              type="button"
              class="mobile-intro-toggle"
              :aria-expanded="isMobileIntroExpanded"
              @click.stop="toggleMobileIntro"
            >
              <span>{{ isMobileIntroExpanded ? '收起详情' : '查看详情' }}</span>
              <svg
                class="mobile-intro-chevron"
                :class="{ 'is-rotated': isMobileIntroExpanded }"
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
          </div>
          <div class="plan-description-body">
            <PlanContentRenderer class="description-content" :content="selectedPlan.content" :plan="selectedPlan" />
          </div>
        </div>
      </div>

      <!-- 购买选项 -->
      <div class="purchase-options">
        <!-- 订阅购买规则精简提示 -->
        <SubscriptionRulesStrip
          :active-count="userActiveSubscriptions.length"
          :max-count="maxSubCount"
          compact
        />

        <!-- 订阅周期选择 -->
        <div class="option-section">
          <h3>{{ tString('app.purchase.selectPeriod') }}</h3>

          <!-- 当前选择提示 -->
          <div v-if="selectedPeriodInfo" class="current-selection-card">
            <div class="selection-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M20 6L9 17L4 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
            <div class="selection-info">
              <span class="selection-label">{{ tString('app.purchase.selectedPeriod') }}</span>
              <div class="selection-details">
                <span class="selection-period">{{ selectedPeriodInfo.name }}</span>
                <span class="selection-price">¥{{ formatPrice(selectedPeriodInfo.price) }}</span>
                <span v-if="selectedPeriodInfo.activeSubline" class="selection-subline">{{ selectedPeriodInfo.activeSubline }}</span>
              </div>
            </div>
          </div>

          <div class="period-grid">
            <div
              v-for="period in availablePeriods"
              :key="period.key"
              class="period-option"
              :class="{ 'selected': selectedPeriod === period.key, 'disabled': !period.available, 'recommended': Boolean(period.badgeText), 'is-hot': period.badgeTone === 'hot' }"
              @click="selectPeriod(period.key)"
            >
              <div v-if="period.badgeText" class="recommended-badge" :class="`is-${period.badgeTone}`">{{ period.badgeText }}</div>
              <div class="period-info">
                <span class="period-name">{{ period.name }}</span>
                <span class="period-price">¥{{ formatPrice(period.price) }}</span>
              </div>
              <div v-if="period.monthlyEquivalentText" class="period-monthly-eq">{{ period.monthlyEquivalentText }}</div>
            </div>
          </div>

          <div v-if="promoAnchors.length > 0" class="purchase-promo-strip">
            <button
              v-for="anchor in promoAnchors"
              :key="anchor.key"
              type="button"
              class="purchase-promo-btn"
              :class="{ 'is-hot': anchor.tone === 'hot', 'is-active': selectedPeriod === anchor.key }"
              @click="selectedPeriod = anchor.key"
            >
              <span class="purchase-promo-main">{{ anchor.summaryText }}</span>
              <span v-if="anchor.tagText" class="purchase-promo-tag">{{ anchor.tagText }}</span>
            </button>
          </div>
        </div>

        <!-- 优惠券输入 -->
        <div class="option-section">
          <div class="coupon-header">
            <svg class="coupon-icon" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
              <path d="M593.41247 393.109798l-66.647147 66.647147-66.647147-66.647147c-6.682776-6.682776-19.958021-6.682776-26.640797 0-6.682776 10.024164-6.682776 19.958021 0 26.640797l46.689126 46.689126h-23.299409c-10.024164 0-19.958021 10.024164-19.958021 19.958021 0 10.024164 10.024164 19.958021 19.958021 19.958021h50.030514V536.428256h-50.030514c-10.024164 0-19.958021 10.024164-19.958021 19.958021 0 10.024164 10.024164 19.958021 19.958021 19.958021h50.030514v43.347738c0 10.024164 10.024164 19.958021 20.048329 19.958021s19.958021-10.024164 19.958021-19.958021v-43.347738H596.934474c10.024164 0 19.958021-10.024164 19.958021-19.958021C616.892495 546.362113 606.868331 536.428256 596.934474 536.428256h-50.030514v-29.982185H596.934474c10.024164 0 19.958021-10.024164 19.958021-19.958021 0-10.024164-10.024164-19.958021-19.958021-19.958021h-23.480025l46.689126-46.689126c6.682776-6.682776 6.682776-16.706941 0-26.640797-6.682776-6.773084-20.048329-6.773084-26.731105-0.090308z" fill="currentColor"/>
              <path d="M526.765323 39.554811c-261.531352 0-473.574037 212.042685-473.574036 473.574036 0 261.531352 212.042685 473.574037 473.574036 473.574037s473.574037-212.042685 473.574037-473.574037c0-261.531352-212.042685-473.574037-473.574037-473.574036z m266.678896 396.902725c0 10.024164 0 16.706941-13.365552 26.640797-33.323574 13.365553-46.689126 26.640797-43.347738 50.030514 0 26.640797 10.024164 40.00635 43.347738 53.371903 10.024164 6.682776 13.365553 13.365553 13.365552 26.640797v76.671311c0 23.299409-19.958021 40.00635-43.347738 40.00635H303.434165c-23.299409 0-43.347738-19.958021-43.347738-40.00635v-76.671311c0-6.682776 3.341388-19.958021 16.706941-26.640797 16.706941-6.682776 43.347738-16.706941 43.347738-53.371903 0-26.640797-26.640797-43.347738-46.689126-50.030514-13.365553-6.682776-13.365553-16.706941-13.365553-29.982185v-76.671312c0-20.048329 19.958021-36.664962 43.347738-40.006349h446.752624c23.299409 0 43.347738 19.958021 43.347738 40.006349v80.0127z" fill="currentColor"/>
            </svg>
            <h3>{{ tString('app.purchase.coupon') }}</h3>
          </div>

          <div class="coupon-input-container">
            <div class="coupon-input-group">
              <n-input
                v-model:value="couponCode"
                :placeholder="tString('app.purchase.enterCoupon')"
                :disabled="couponApplied"
                @keyup.enter="applyCoupon"
                class="coupon-input"
              />
              <AppButton
                variant="primary"
                size="md"
                :loading="couponLoading"
                :disabled="!couponCode.trim() || couponApplied"
                @click="applyCoupon"
              >
                {{ couponApplied ? tString('app.purchase.applied') : tString('app.purchase.apply') }}
              </AppButton>
            </div>

            <!-- 优惠券信息显示 -->
            <div v-if="couponApplied && couponInfo" class="coupon-success-card">
              <div class="coupon-success-header">
                <svg class="success-icon" viewBox="0 0 24 24" fill="none">
                  <path d="M20 6L9 17L4 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <span class="success-text">{{ tString('app.purchase.couponApplied') }}</span>
              </div>
              <div class="coupon-details">
                <div class="coupon-name">{{ couponInfo.name }}</div>
                <div class="coupon-discount">{{ tString('app.purchase.discountAmountPrefix') }}¥{{ formatPrice(couponDiscount) }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 价格汇总 -->
        <div class="price-summary">
          <div class="price-row">
            <span class="price-label">{{ tString('app.purchase.originalPrice') }}</span>
            <span class="price-value">¥{{ formatPrice(getSelectedPrice()) }}</span>
          </div>
          <div v-if="couponApplied && couponDiscount > 0" class="price-row discount-row">
            <span class="price-label">{{ tString('app.purchase.couponDiscount') }}</span>
            <span class="price-value discount">-¥{{ formatPrice(couponDiscount) }}</span>
          </div>
          <div class="price-row total-row">
            <span class="price-label">{{ tString('app.purchase.finalPrice') }}</span>
            <span class="price-value total">¥{{ formatPrice(calculateFinalPrice(getSelectedPrice())) }}</span>
          </div>
        </div>

        <!-- 同套餐购买方式选择（续费已有订阅 / 新增独立订阅） -->
        <div v-if="hasSamePlanChoice" class="purchase-same-plan-section">
          <div class="purchase-same-plan-heading">已持有相同套餐，请选择购买方式</div>
          <div class="purchase-same-plan-grid">
            <button
              type="button"
              class="purchase-mode-card"
              :class="{ 'is-selected': selectedActionMode === 'renew', 'is-disabled': !canRenewMatched }"
              :disabled="!canRenewMatched"
              @click="selectedActionMode = 'renew'"
            >
              <div class="purchase-mode-title">续费已有订阅</div>
              <div class="purchase-mode-desc">
                {{ !canRenewMatched ? '该套餐已关闭续费' : (selectedPeriod === 'onetime' ? '剩余流量叠加，不清零' : '延长到期时间，保留剩余流量') }}
              </div>
            </button>
            <button
              type="button"
              class="purchase-mode-card"
              :class="{ 'is-selected': selectedActionMode === 'new', 'is-disabled': !canAddNewSub }"
              :disabled="!canAddNewSub"
              @click="selectedActionMode = 'new'"
            >
              <div class="purchase-mode-title">新增独立订阅</div>
              <div class="purchase-mode-desc">
                {{ newSubDisabledReason || `独立流量与设备数 (${userActiveSubscriptions.length + 1}/${maxSubCount})` }}
              </div>
            </button>
          </div>
          <div v-if="selectedActionMode === 'renew' && matchedSameSubs.length > 1" class="purchase-slot-picker">
            <div class="purchase-slot-label">选择要续费的订阅槽位</div>
            <div class="purchase-slot-list">
              <button
                v-for="sub in matchedSameSubs"
                :key="sub.id"
                type="button"
                class="purchase-slot-item"
                :class="{ 'is-selected': selectedRenewSubId === Number(sub.id) }"
                @click="selectedRenewSubId = Number(sub.id)"
              >
                <span class="purchase-slot-title">
                  订阅 {{ getSlotNumber(sub.id) }}
                  <span v-if="sub.is_primary" class="purchase-slot-badge">生效中</span>
                </span>
                <span class="purchase-slot-meta">
                  剩余 {{ formatRemainingBytes(sub) }} · {{ sub.billing_type === 'onetime' ? '长期有效' : formatExpireDate(sub.expired_at) }}
                </span>
              </button>
            </div>
          </div>
        </div>

        <!-- 多订阅购买/续费提示 -->
        <div
          v-if="purchaseMultiSubNotice"
          class="purchase-multi-sub-notice"
          :class="{ 'is-limit': purchaseMultiSubAction.mode === 'limit' }"
        >
          {{ purchaseMultiSubNotice }}
        </div>

        <!-- 购买按钮 -->
        <div class="purchase-actions">
          <AppButton
            variant="primary"
            size="lg"
            block
            :loading="purchasing"
            :disabled="!selectedPeriod || !hasAnyPrice(selectedPlan) || purchaseMultiSubAction.blocked"
            @click="confirmPurchase"
          >
            <span v-if="purchaseMultiSubAction.mode === 'limit'">已达 {{ maxSubCount }} 个订阅上限</span>
            <span v-else-if="purchaseMultiSubAction.mode === 'renew'">{{ tString('app.purchase.confirmRenew') }}</span>
            <span v-else-if="purchaseMultiSubAction.mode === 'add'">新增独立订阅 ({{ userActiveSubscriptions.length + 1 }}/{{ maxSubCount }})</span>
            <span v-else>{{ tString('app.purchase.confirmPurchase') }}</span>
          </AppButton>
        </div>
      </div>
    </div>

    <!-- 错误状态 -->
    <div v-else class="error-container">
      <n-empty :description="tString('app.purchase.notFound')">
        <template #extra>
          <AppButton variant="secondary" size="md" @click="goBack">{{ tString('app.purchase.backToPlans') }}</AppButton>
        </template>
      </n-empty>
    </div>
    </template>

    <!-- 购买确认对话框 -->
    <PurchaseConfirmDialog
      v-model:show="showConfirmModal"
      :plan="confirmModalData.plan"
      :period="confirmModalData.period"
      :original-price="confirmModalData.originalPrice"
      :final-price="confirmModalData.finalPrice"
      :coupon-code="confirmModalData.couponCode"
      :coupon-discount="confirmModalData.couponDiscount"
      :loading="loading"
      @confirm="handleConfirmPurchase"
      @cancel="handleCancelPurchase"
    />

    <!-- 支付方式选择模态框 -->
    <Teleport to="body">
      <div v-if="showPaymentMethodModal" class="modal-overlay" @click="showPaymentMethodModal = false">
        <div class="modal-content payment-modal" @click.stop>
          <div class="modal-header">
            <h3>{{ tString('app.payment.selectMethod') }}</h3>
            <button class="modal-close-btn" @click="showPaymentMethodModal = false">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
              </svg>
            </button>
          </div>

          <div class="modal-body">
            <div class="payment-order-info">
              <div class="order-summary">
                <div class="summary-row">
                  <span class="summary-label">{{ tString('app.payment.orderNo') }}</span>
                  <span class="summary-value">{{ paymentTradeNo }}</span>
                </div>
                <div class="summary-row">
                  <span class="summary-label">{{ tString('app.payment.payAmount') }}</span>
                  <span class="payment-amount">¥{{ (paymentAmount / 100).toFixed(2) }}</span>
                </div>
              </div>
            </div>

            <div class="payment-methods-section">
              <h4>{{ tString('app.payment.chooseMethodTitle') }}</h4>
              <div class="payment-methods-grid">
                <button
                  v-for="method in paymentMethods"
                  :key="method.id"
                  :class="['payment-method-item', { 'selected': selectedPaymentMethod?.id === method.id }]"
                  @click="handlePaymentMethodSelect(method)"
                  :disabled="paymentLoading"
                >
                  <div class="payment-method-icon">
                    <img v-if="method.icon" :src="method.icon" :alt="method.name" />
                    <div v-else class="payment-method-placeholder">
                      {{ method.name.charAt(0) }}
                    </div>
                  </div>
                  <div class="payment-method-info">
                    <div class="payment-method-name">{{ method.name }}</div>
                    <div v-if="method.handling_fee_fixed || method.handling_fee_percent" class="payment-method-fee">
                      <span v-if="method.handling_fee_fixed">{{ tString('app.payment.feeFixed', { amount: (method.handling_fee_fixed / 100).toFixed(2) }) }}</span>
                      <span v-if="method.handling_fee_percent">{{ tString('app.payment.feePercent', { percent: method.handling_fee_percent }) }}</span>
                    </div>
                  </div>
                  <div v-if="selectedPaymentMethod?.id === method.id" class="payment-method-check">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                      <path d="M20 6L9 17L4 12" stroke="#66c9b3" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                  </div>
                </button>
              </div>
            </div>
          </div>

          <div class="modal-footer payment-modal-footer">
            <AppButton variant="secondary" size="md" :disabled="paymentLoading" @click="showPaymentMethodModal = false">
              {{ tString('app.payment.cancelPay') }}
            </AppButton>
            <AppButton
              variant="primary"
              size="md"
              :loading="paymentLoading"
              :disabled="!selectedPaymentMethod"
              @click="confirmPayment"
            >
              {{ paymentLoading ? tString('app.common.processing') : tString('app.payment.confirmPay') }}
            </AppButton>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- 支付二维码模态框 - 桌面端 -->
    <DesktopModal
      v-if="showPaymentModal && !shouldUseMobileLayout()"
      :show="true"
      :title="tString('app.payment.scanPayTitle')"
      max-width="400px"
      @update:show="showPaymentModal = false"
      @close="showPaymentModal = false"
    >
      <div class="payment-info">
        <div class="payment-amount">
          <span class="amount-label">{{ tString('app.payment.payAmount') }}</span>
          <span class="amount-value">¥{{ formatPrice(paymentAmount) }}</span>
        </div>
        <div class="payment-order">
          <span class="order-label">{{ tString('app.payment.orderNo') }}</span>
          <span class="order-value">{{ paymentTradeNo }}</span>
        </div>
      </div>
      <div class="qrcode-container">
        <div class="qrcode-wrapper">
          <img
            v-if="qrCodeImageUrl"
            :src="qrCodeImageUrl"
            :alt="tString('app.payment.qrAlt')"
            class="qrcode-image"

            @error="handleQrCodeError"
          />
          <div v-if="!paymentQrCode" class="qrcode-error">
            {{ tString('app.payment.qrEmpty') }}
          </div>
          <div v-if="qrCodeError" class="qrcode-error">
            {{ tString('app.payment.qrFailed') }}
            <AppButton variant="warning" size="sm" @click="retryQrCode">{{ tString('app.common.retry') }}</AppButton>
          </div>
          <div v-if="paymentQrCode && !qrCodeImageUrl && !qrCodeError" class="qrcode-loading">
            {{ tString('app.payment.qrGenerating') }}
          </div>
        </div>
        <p class="qrcode-tip">{{ tString('app.payment.qrScanTip') }}</p>
        <div class="qrcode-fallback">
          <p class="fallback-text">{{ tString('app.payment.qrFallbackTip') }}</p>
          <AppButton variant="soft" size="sm" @click="openPaymentUrl">
            {{ tString('app.payment.openPayLink') }}
          </AppButton>
        </div>
      </div>

      <template #footer>
        <div class="qrcode-modal-actions">
          <AppButton variant="secondary" size="md" @click="showPaymentModal = false">
            {{ tString('app.payment.closePay') }}
          </AppButton>
          <AppButton variant="primary" size="md" @click="checkPaymentStatus">
            {{ tString('app.payment.checkStatus') }}
          </AppButton>
        </div>
      </template>
    </DesktopModal>

    <!-- 支付二维码模态框 - 移动端 -->
    <MobileSheet
      v-if="showPaymentModal && shouldUseMobileLayout()"
      :show="true"
      :title="tString('app.payment.scanPayTitle')"
      @update:show="showPaymentModal = false"
      @close="showPaymentModal = false"
    >
      <div class="mobile-qrcode-content">
        <div class="payment-info">
          <div class="payment-amount">
            <span class="amount-label">{{ tString('app.payment.payAmount') }}</span>
            <span class="amount-value">¥{{ formatPrice(paymentAmount) }}</span>
          </div>
          <div class="payment-order">
            <span class="order-label">{{ tString('app.payment.orderNo') }}</span>
            <span class="order-value">{{ paymentTradeNo }}</span>
          </div>
        </div>
        <div class="qrcode-container">
          <div class="qrcode-wrapper">
            <img
              v-if="qrCodeImageUrl"
              :src="qrCodeImageUrl"
              :alt="tString('app.payment.qrAlt')"
              class="qrcode-image"

              @error="handleQrCodeError"
            />
            <div v-if="!paymentQrCode" class="qrcode-error">
              {{ tString('app.payment.qrEmpty') }}
            </div>
            <div v-if="qrCodeError" class="qrcode-error">
              {{ tString('app.payment.qrFailed') }}
              <AppButton variant="warning" size="sm" @click="retryQrCode">{{ tString('app.common.retry') }}</AppButton>
            </div>
            <div v-if="paymentQrCode && !qrCodeImageUrl && !qrCodeError" class="qrcode-loading">
              {{ tString('app.payment.qrGenerating') }}
            </div>
          </div>
          <p class="qrcode-tip">{{ tString('app.payment.qrScanTip') }}</p>
          <div class="qrcode-fallback">
            <AppButton variant="soft" size="md" block @click="openPaymentUrl">
              {{ tString('app.payment.openAlipayApp') }}
            </AppButton>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="mobile-qrcode-actions">
          <AppButton variant="secondary" size="md" block @click="showPaymentModal = false">
            {{ tString('app.payment.closePay') }}
          </AppButton>
          <AppButton variant="primary" size="md" block @click="checkPaymentStatus">
            {{ tString('app.payment.checkStatus') }}
          </AppButton>
        </div>
      </template>
    </MobileSheet>

    <!-- 跳转支付兜底与状态核验弹窗 -->
    <PaymentRedirectModal
      v-model:show="showPaymentRedirectModal"
      :pay-url="paymentRedirectUrl"
      :trade-no="paymentTradeNo"
      :amount="paymentAmount"
      :is-mobile="shouldUseMobileLayout()"
      :blocked="paymentRedirectBlocked"
      :checking="checkingPaymentStatus"
      @check-status="checkPaymentStatus"
      @go-orders="() => { showPaymentRedirectModal = false; router.push({ path: '/orders', query: { status: '0' } }) }"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useMessage } from '@/composables/useToast'
import { useAuthStore } from '@/stores/auth'
import { apiClient, type Plan, type CouponCheckResponse } from '@/api/client'
import { shouldUseMobileLayout, isMobileOrTabletBrowser } from '@/utils/deviceDetection'
import {
  preparePaymentWindow,
  executePaymentRedirect,
  closePreopenedWindow
} from '@/utils/paymentRedirect'
import PurchaseConfirmDialog from '@/components/PurchaseConfirmDialog.vue'
import PlanContentRenderer from '@/components/PlanContentRenderer.vue'
import SubscriptionRulesStrip from '@/components/SubscriptionRulesStrip.vue'
import PaymentRedirectModal from '@/components/PaymentRedirectModal.vue'
import DesktopModal from '@/components/DesktopModal.vue'
import MobileSheet from '@/components/MobileSheet.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { useGlobalI18n } from '@/i18n'
import {
  getConfiguredPlanPeriods,
  getDefaultPlanPeriodKey,
  getPlanPromoAnchors
} from '@/utils/planPeriodPromo'
import { markPendingNewSubPurchase } from '@/utils/postPurchaseGuide'
import QRCode from 'qrcode'

const { tString, currentLocale } = useGlobalI18n()

const router = useRouter()
const route = useRoute()
const message = useMessage()
const authStore = useAuthStore()

// 状态
const loading = ref(true)
const purchasing = ref(false)
const isMobileIntroExpanded = ref(false)
const toggleMobileIntro = () => {
  if (typeof window !== 'undefined' && window.innerWidth > 768) return
  isMobileIntroExpanded.value = !isMobileIntroExpanded.value
}
const selectedPlan = ref<Plan | null>(null)
const selectedPeriod = ref<string>('')
const couponCode = ref('')
const couponLoading = ref(false)
const couponApplied = ref(false)
const couponDiscount = ref(0)
const couponInfo = ref<CouponCheckResponse | null>(null)
const showConfirmModal = ref(false)
const confirmModalData = ref({
  type: 'purchase' as 'purchase' | 'free',
  plan: null as Plan | null,
  period: '',
  originalPrice: 0,
  finalPrice: 0,
  couponCode: '',
  couponDiscount: 0
})

// 支付相关状态
const showPaymentModal = ref(false)
const showPaymentMethodModal = ref(false)
const paymentMethods = ref<any[]>([])
const selectedPaymentMethod = ref<any>(null)
const paymentLoading = ref(false)
const paymentQrCode = ref('')
const paymentTradeNo = ref('')
const paymentAmount = ref(0)
const qrCodeError = ref(false)
const qrCodeImageUrl = ref('')

// 计算属性
const availablePeriods = computed(() => {
  return getConfiguredPlanPeriods(selectedPlan.value, tString, currentLocale.value).map(item => ({
    ...item,
    name: item.label,
    discount: null,
    recommended: item.badgeTone !== 'none',
    available: true
  }))
})

const promoAnchors = computed(() =>
  getPlanPromoAnchors(selectedPlan.value, tString, currentLocale.value)
)

// 获取当前选择的周期信息
const selectedPeriodInfo = computed(() => {
  if (!selectedPeriod.value || !availablePeriods.value.length) return null
  return availablePeriods.value.find(period => period.key === selectedPeriod.value) || null
})

// 初始化
onMounted(async () => {
  if (!authStore.isAuthenticated) {
    router.push('/login')
    return
  }

  const planId = route.params.planId as string
  if (!planId) {
    message.error('套餐ID无效')
    router.push('/plans')
    return
  }

  try {
    await Promise.all([
      loadPlan(planId),
      apiClient.getSubscribe().then(sub => { userSubscribeInfo.value = sub }).catch(() => {})
    ])
  } catch (error: any) {
    message.error(getChineseErrorMessage(error, '加载套餐失败，请重试'))
  } finally {
    loading.value = false
  }
})

// 加载套餐信息
const loadPlan = async (planId: string) => {
  const plans = await apiClient.getPlans()
  selectedPlan.value = plans.find(plan => plan.id.toString() === planId) || null

  if (!selectedPlan.value) {
    throw new Error('套餐不存在')
  }

  // 自动选择默认订阅周期
  selectDefaultPeriod()
}

// 选择默认订阅周期（优先读取路由参数，其次月付）
const selectDefaultPeriod = () => {
  if (!selectedPlan.value || selectedPeriod.value) return
  const queryPeriod = String(route.query.period || '').trim().toLowerCase().replace(/_price$/, '')
  if (queryPeriod && availablePeriods.value.some(p => p.key === queryPeriod)) {
    selectedPeriod.value = queryPeriod
    return
  }
  selectedPeriod.value = getDefaultPlanPeriodKey(selectedPlan.value)
}

// 返回套餐列表
const goBack = () => {
  router.push('/plans')
}

// 判断是否为当前套餐（支持多订阅）
const userSubscribeInfo = ref<any>(null)
const userActiveSubscriptions = computed<any[]>(() =>
  (userSubscribeInfo.value?.subscriptions || []).filter((s: any) => Boolean(s.is_active))
)
const maxSubCount = computed(() => Number(userSubscribeInfo.value?.max_subscriptions || 3))
const selectedActionMode = ref<'renew' | 'new'>('renew')
const selectedRenewSubId = ref<number | null>(null)

const isSelectedPlanSoldOut = computed(() => {
  const plan = selectedPlan.value
  if (!plan) return true
  const cap: any = (plan as any).capacity_limit
  if (typeof cap === 'string' || (plan as any).sell === false) return true
  return cap !== null && cap !== undefined && Number(cap) <= 0
})

const matchedSameSubs = computed<any[]>(() => {
  const plan = selectedPlan.value
  if (!plan || !selectedPeriod.value) return []
  const billingType = selectedPeriod.value === 'onetime' ? 'onetime' : 'periodic'
  return userActiveSubscriptions.value.filter(
    (s: any) => Number(s.plan_id) === Number(plan.id) && s.billing_type === billingType
  )
})

const hasSamePlanChoice = computed(() => matchedSameSubs.value.length > 0)
const canRenewMatched = computed(() => matchedSameSubs.value.length > 0 && Boolean(selectedPlan.value?.renew))
const canAddNewSub = computed(() => userActiveSubscriptions.value.length < maxSubCount.value && !isSelectedPlanSoldOut.value)
const newSubDisabledReason = computed(() => {
  if (userActiveSubscriptions.value.length >= maxSubCount.value) {
    return `已达 ${maxSubCount.value}/${maxSubCount.value} 上限`
  }
  if (isSelectedPlanSoldOut.value) return '当前已停售或售罄'
  return ''
})

const selectedRenewSub = computed<any | null>(() => {
  if (matchedSameSubs.value.length === 0) return null
  if (selectedRenewSubId.value) {
    const exact = matchedSameSubs.value.find((s: any) => Number(s.id) === Number(selectedRenewSubId.value))
    if (exact) return exact
  }
  return matchedSameSubs.value.find((s: any) => Boolean(s.is_primary)) || matchedSameSubs.value[0] || null
})

const getSlotNumber = (subId: number) => {
  const idx = userActiveSubscriptions.value.findIndex((s: any) => Number(s.id) === Number(subId))
  return idx >= 0 ? idx + 1 : subId
}

const formatRemainingBytes = (sub: any) => {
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

const selectedBillingType = computed<'onetime' | 'periodic'>(() =>
  selectedPeriod.value === 'onetime' ? 'onetime' : 'periodic'
)

watch(
  () => [selectedPlan.value?.id, selectedBillingType.value, matchedSameSubs.value.map((s: any) => s.id).join(',')],
  () => {
    const matched = matchedSameSubs.value
    if (matched.length === 0) {
      selectedRenewSubId.value = null
      selectedActionMode.value = 'new'
      return
    }
    const querySubId = Number(route.query.subscription_id || 0)
    if (querySubId > 0 && matched.some((s: any) => Number(s.id) === querySubId)) {
      selectedRenewSubId.value = querySubId
    } else if (!selectedRenewSubId.value || !matched.some((s: any) => Number(s.id) === Number(selectedRenewSubId.value))) {
      const primary = matched.find((s: any) => Boolean(s.is_primary)) || matched[0]
      selectedRenewSubId.value = Number(primary.id)
    }
    const queryMode = String(route.query.mode || '').toLowerCase()
    if (queryMode === 'new' && canAddNewSub.value) {
      selectedActionMode.value = 'new'
    } else if (canRenewMatched.value) {
      selectedActionMode.value = 'renew'
    } else if (canAddNewSub.value) {
      selectedActionMode.value = 'new'
    } else {
      selectedActionMode.value = 'renew'
    }
  },
  { immediate: true }
)

const purchaseMultiSubAction = computed(() => {
  const plan = selectedPlan.value
  const subs = userActiveSubscriptions.value
  const maxSubs = maxSubCount.value
  if (!plan || !selectedPeriod.value) {
    return { mode: 'new' as const, matchedSub: null as any, blocked: false }
  }
  if (hasSamePlanChoice.value) {
    if (selectedActionMode.value === 'renew') {
      const target = selectedRenewSub.value
      return { mode: 'renew' as const, matchedSub: target, blocked: !canRenewMatched.value || !target }
    }
    if (!canAddNewSub.value) {
      return { mode: 'limit' as const, matchedSub: null, blocked: true }
    }
    return { mode: 'add' as const, matchedSub: null, blocked: false }
  }
  if (subs.length >= maxSubs || isSelectedPlanSoldOut.value) {
    return { mode: 'limit' as const, matchedSub: null, blocked: true }
  }
  if (subs.length > 0) {
    return { mode: 'add' as const, matchedSub: null, blocked: false }
  }
  return { mode: 'new' as const, matchedSub: null, blocked: false }
})

const purchaseMultiSubNotice = computed(() => {
  const plan = selectedPlan.value
  const subs = userActiveSubscriptions.value
  const maxSubs = maxSubCount.value
  if (!plan || !selectedPeriod.value) return ''
  const action = purchaseMultiSubAction.value
  if (action.mode === 'renew') {
    if (!plan.renew) return '该套餐已关闭续费，可切换上方「新增独立订阅」或更换其他套餐。'
    const slotTag = action.matchedSub && matchedSameSubs.value.length > 1
      ? `（订阅 ${getSlotNumber(action.matchedSub.id)}）`
      : ''
    return selectedPeriod.value === 'onetime'
      ? `将续费一次性订阅「${plan.name}」${slotTag}：当前剩余流量自动累计叠加，不清零。`
      : `将续费周期订阅「${plan.name}」${slotTag}：仅顺延到期时间，保留当前剩余流量不变。`
  }
  if (action.mode === 'limit') {
    return subs.length >= maxSubs
      ? `您当前已持有 ${subs.length}/${maxSubs} 个有效订阅，已达上限，请先续费已有订阅或等待到期后再新增。`
      : '该套餐当前已停售或售罄，暂无法新增订阅。'
  }
  if (action.mode === 'add') {
    const sameHint = hasSamePlanChoice.value ? '同套餐新增将生成一条全新独立订阅，' : ''
    return `${sameHint}不会覆盖已有订阅，将新增一条独立订阅（有效订阅 ${subs.length + 1}/${maxSubs}）。`
  }
  return ''
})

const isCurrentPlan = (plan: Plan) => {
  if (userActiveSubscriptions.value.length > 0) {
    return userActiveSubscriptions.value.some((s: any) => Number(s.plan_id) === Number(plan.id))
  }
  const userPlanId = authStore.user?.plan_id
  return userPlanId === plan.id
}

// 检查套餐是否有任何价格（包括免费）
const hasAnyPrice = (plan: Plan) => {
  return plan.month_price !== null ||
         plan.quarter_price !== null ||
         plan.half_year_price !== null ||
         plan.year_price !== null ||
         plan.two_year_price !== null ||
         plan.three_year_price !== null ||
         plan.onetime_price !== null
}

// 格式化流量
const formatTraffic = (transferEnable: number) => {
  if (!transferEnable) return '0 GB'
  // 根据API文档，transfer_enable直接就是GB数值
  return `${transferEnable} GB`
}

// 格式化价格
const formatPrice = (price: number) => {
  if (price === null || price === undefined) return '0.00'
  return (price / 100).toFixed(2)
}

// 通用错误处理函数
const getChineseErrorMessage = (error: any, defaultMessage: string = '操作失败') => {
  const originalError = error.response?.data?.message || error.message || defaultMessage

  // 错误信息中文映射
  const errorMap: Record<string, string> = {
    'Network Error': '网络连接失败，请检查网络连接',
    'timeout': '请求超时，请稍后重试',
    'Request failed with status code 400': '请求参数错误',
    'Request failed with status code 401': '身份验证失败，请重新登录',
    'Request failed with status code 403': '权限不足，无法执行此操作',
    'Request failed with status code 404': '请求的资源不存在',
    'Request failed with status code 500': '服务器内部错误，请稍后重试',
    'Request failed with status code 502': '服务器网关错误，请稍后重试',
    'Request failed with status code 503': '服务暂时不可用，请稍后重试',
    'Request failed with status code 504': '服务器响应超时，请稍后重试',
    'Payment method not found': '支付方式不存在或已停用',
    'Order not found': '订单不存在或已失效',
    'Order already paid': '订单已支付，无需重复支付',
    'Insufficient balance': '余额不足，请充值后重试',
    'Payment gateway error': '支付网关错误，请稍后重试',
    'Invalid payment method': '无效的支付方式',
    'Order expired': '订单已过期，请重新下单',
    'User not found': '用户不存在',
    'Plan not found': '套餐不存在或已下架',
    'Coupon not found': '优惠券不存在或已失效',
    'Coupon expired': '优惠券已过期',
    'Coupon used': '优惠券已被使用'
  }

  // 查找匹配的中文错误信息
  for (const [englishError, chineseMessage] of Object.entries(errorMap)) {
    if (originalError.toLowerCase().includes(englishError.toLowerCase())) {
      return chineseMessage
    }
  }

  return originalError
}

// 格式化速度
const formatSpeed = (speed: number) => {
  if (speed >= 1000) {
    return `${(speed / 1000).toFixed(1)}Gbps`
  }
  return `${speed}Mbps`
}

// 选择订阅周期
const selectPeriod = (period: string) => {
  if (selectedPeriod.value === period) {
    selectedPeriod.value = ''
  } else {
    selectedPeriod.value = period
  }
}

// 获取选中周期的价格
const getSelectedPrice = () => {
  if (!selectedPlan.value || !selectedPeriod.value) return 0
  const priceField = `${selectedPeriod.value}_price` as keyof Plan
  return selectedPlan.value[priceField] as number || 0
}

// 计算最终价格
const calculateFinalPrice = (originalPrice: number) => {
  if (couponApplied.value && couponDiscount.value > 0) {
    return Math.max(0, originalPrice - couponDiscount.value)
  }
  return originalPrice
}

// 应用优惠券
const applyCoupon = async () => {
  if (!couponCode.value.trim()) {
    message.warning('请输入优惠券代码')
    return
  }

  couponLoading.value = true
  try {
    const response = await apiClient.checkCoupon(couponCode.value.trim(), selectedPlan.value?.id, selectedPeriod.value ? `${selectedPeriod.value}_price` : undefined)
    couponInfo.value = response
    couponDiscount.value = response.type === 2
      ? Math.round(getSelectedPrice() * (response.value || 0) / 100)
      : (response.value || 0)
    couponApplied.value = true
    message.success('优惠券应用成功')
  } catch (error: any) {
    message.error(getChineseErrorMessage(error, '优惠券无效'))
    couponCode.value = ''
    couponDiscount.value = 0
    couponApplied.value = false
    couponInfo.value = null
  } finally {
    couponLoading.value = false
  }
}

// 确认购买
const confirmPurchase = () => {
  if (!selectedPlan.value || !selectedPeriod.value) return

  const originalPrice = getSelectedPrice()
  const finalPrice = calculateFinalPrice(originalPrice)

  confirmModalData.value = {
    type: finalPrice === 0 ? 'free' : 'purchase',
    plan: selectedPlan.value,
    period: selectedPeriod.value,
    originalPrice,
    finalPrice,
    couponCode: couponCode.value.trim(),
    couponDiscount: couponDiscount.value
  }

  showConfirmModal.value = true
}

// 处理确认购买
const handleConfirmPurchase = async () => {
  if (!selectedPlan.value || !selectedPeriod.value) return

  purchasing.value = true

  // 立即关闭确认模态框
  showConfirmModal.value = false

  try {
    await purchasePlan(selectedPlan.value, selectedPeriod.value)
    // 不在这里显示成功消息，让purchasePlan函数自己处理
  } catch (error: any) {
    message.error(getChineseErrorMessage(error, '购买失败，请重试'))
  } finally {
    purchasing.value = false
  }
}

// 处理取消购买
const handleCancelPurchase = () => {
  showConfirmModal.value = false
}

// 处理支付方式选择
const handlePaymentMethodSelect = (method: any) => {
  selectedPaymentMethod.value = method
}

// 确认支付（同步预开窗口 + Safari / 移动端兜底跳转）
const showPaymentRedirectModal = ref(false)
const paymentRedirectUrl = ref('')
const paymentRedirectBlocked = ref(false)
const checkingPaymentStatus = ref(false)
const lastOrderIsNewPurchase = ref(false)

const confirmPayment = async () => {
  if (!selectedPaymentMethod.value || !paymentTradeNo.value) {
    message.error('请选择支付方式')
    return
  }
  if (paymentLoading.value) return

  paymentLoading.value = true
  const preopenedWindow = selectedPaymentMethod.value.id === 0 ? null : preparePaymentWindow()

  try {
    await processPayment(paymentTradeNo.value, selectedPaymentMethod.value, preopenedWindow)
    // 关闭支付方式选择模态框
    showPaymentMethodModal.value = false
  } catch (error: any) {
    closePreopenedWindow(preopenedWindow)
    const errorMessage = getChineseErrorMessage(error, '支付处理失败，请重试')
    message.error(errorMessage)
  } finally {
    paymentLoading.value = false
  }
}

// 处理支付
const processPayment = async (tradeNo: string, method: any, preopenedWindow: Window | null = null) => {
  try {

    message.loading('正在处理支付...')

    // 调用支付API
    const paymentResult = await apiClient.checkoutOrder(tradeNo, method.id)

    message.destroyAll()

    // 检测设备类型（兼容 iPadOS 13+）
    const isMobile = isMobileOrTabletBrowser()

    if (paymentResult.type === 1) {
      if (!paymentResult.data) {
        closePreopenedWindow(preopenedWindow)
        throw new Error('支付链接为空，请重试')
      }
      paymentRedirectUrl.value = paymentResult.data
      const outcome = executePaymentRedirect(paymentResult.data, preopenedWindow)
      paymentRedirectBlocked.value = !outcome.opened
      showPaymentRedirectModal.value = true

      if (!outcome.opened) {
        message.warning('浏览器已拦截自动跳转，请点击弹窗中的按钮前往支付')
      } else if (outcome.mode === 'same-tab') {
        message.info('正在跳转到支付页面，请完成支付')
      } else {
        message.info('已打开支付页面，请完成支付')
      }
    } else if (paymentResult.type === 0) {
      // 二维码支付
      if (!paymentResult.data) {
        closePreopenedWindow(preopenedWindow)
        throw new Error('支付链接为空，请重试')
      }

      if (isMobile) {
        paymentRedirectUrl.value = paymentResult.data
        paymentRedirectBlocked.value = false
        showPaymentRedirectModal.value = true
        executePaymentRedirect(paymentResult.data, preopenedWindow)
        message.info('正在跳转到支付应用，请完成支付')
      } else {
        closePreopenedWindow(preopenedWindow)
        // 桌面端生成二维码
        await generatePaymentQRCode(paymentResult.data)
      }
    } else if (paymentResult.type === -1) {
      closePreopenedWindow(preopenedWindow)
      message.success('订单已完成，套餐已激活')
      showPaymentMethodModal.value = false
      await authStore.fetchUserInfo()
      if (lastOrderIsNewPurchase.value) {
        router.push('/dashboard')
      }
    } else {
      closePreopenedWindow(preopenedWindow)
      message.error('未知的支付类型，请重试')
    }

  } catch (error: any) {
    closePreopenedWindow(preopenedWindow)
    message.destroyAll()
    const errorMessage = getChineseErrorMessage(error, '支付处理失败，请重试')
    message.error(errorMessage)
  }
}

// 生成二维码图片URL
const generateQrCodeUrl = async (text: string): Promise<string> => {
  try {
    const url = await QRCode.toDataURL(text, {
      width: 200,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    })
    return url
  } catch (error) {
    throw error
  }
}

// 生成支付二维码并显示模态框
const generatePaymentQRCode = async (paymentUrl: string) => {
  try {
    // 设置支付相关状态
    paymentQrCode.value = paymentUrl

    // 生成二维码图片
    qrCodeImageUrl.value = await generateQrCodeUrl(paymentUrl)
    qrCodeError.value = false

    // 显示支付模态框
    showPaymentModal.value = true
    message.info('请使用支付宝扫描二维码完成支付')
  } catch (error) {
    qrCodeError.value = true

    // 即使生成失败也显示模态框，用户可以使用备用方案
    showPaymentModal.value = true
    message.warning('二维码生成失败，请点击下方按钮直接打开支付链接')
  }
}

// 处理二维码错误
const handleQrCodeError = () => {
  qrCodeError.value = true
}

// 重试生成二维码
const retryQrCode = async () => {
  qrCodeError.value = false
  qrCodeImageUrl.value = ''

  if (paymentQrCode.value) {
    try {
      const imageUrl = await generateQrCodeUrl(paymentQrCode.value)
      qrCodeImageUrl.value = imageUrl
    } catch (error) {
      qrCodeError.value = true
    }
  }
}

// 打开支付链接（兼容 Safari 与移动端）
const openPaymentUrl = () => {
  if (!paymentQrCode.value) {
    message.error('支付链接为空')
    return
  }

  if (isMobileOrTabletBrowser()) {
    window.location.assign(paymentQrCode.value)
    return
  }

  const opened = window.open(paymentQrCode.value, '_blank', 'noopener,noreferrer')
  if (opened) {
    message.info('已在新窗口打开支付链接')
  } else {
    window.location.assign(paymentQrCode.value)
  }
}

// 检查支付状态
const checkPaymentStatus = async () => {
  if (!paymentTradeNo.value || checkingPaymentStatus.value) return

  checkingPaymentStatus.value = true
  try {
    message.loading('正在检查支付状态...')

    const status = await apiClient.checkOrderStatus(paymentTradeNo.value)
    message.destroyAll()

    if (status === 1 || status === 3) {
      // 支付成功
      message.success('支付成功！套餐已激活')
      showPaymentModal.value = false
      showPaymentRedirectModal.value = false

      // 刷新用户信息
      await authStore.fetchUserInfo()
      if (lastOrderIsNewPurchase.value) {
        router.push('/dashboard')
      }
    } else if (status === 0) {
      // 仍未支付
      message.warning('订单尚未支付，请完成支付后再次核验')
    } else if (status === 2) {
      // 订单已取消
      message.error('订单已取消')
      showPaymentModal.value = false
      showPaymentRedirectModal.value = false
    } else {
      message.info('订单状态未知，请稍后再试')
    }

  } catch (error: any) {
    message.destroyAll()

    const errorMessage = getChineseErrorMessage(error, '检查支付状态失败')
    message.error(`检查支付状态失败: ${errorMessage}`)
  } finally {
    checkingPaymentStatus.value = false
  }
}

// 购买套餐逻辑（从Plans.vue复制）
const purchasePlan = async (plan: Plan, period: string) => {
  const cycleMap = {
    month: 'month_price',
    quarter: 'quarter_price',
    half_year: 'half_year_price',
    year: 'year_price',
    two_year: 'two_year_price',
    three_year: 'three_year_price',
    onetime: 'onetime_price'
  }

  const cycle = cycleMap[period as keyof typeof cycleMap]
  const priceField = `${period}_price` as keyof Plan
  const price = plan[priceField] as number

  const finalPrice = couponApplied.value && couponDiscount.value > 0
    ? Math.max(0, price - couponDiscount.value)
    : price

  const isRenewAction = purchaseMultiSubAction.value.mode === 'renew'
  const orderData: any = {
    plan_id: plan.id,
    period: cycle,
    coupon_code: couponApplied.value ? couponCode.value.trim() : undefined,
    purchase_mode: isRenewAction ? 'renew' : 'new'
  }
  if (isRenewAction && purchaseMultiSubAction.value.matchedSub?.id) {
    orderData.subscription_id = purchaseMultiSubAction.value.matchedSub.id
  }

  message.loading('正在创建订单...')
  const tradeNo = await apiClient.createOrder(orderData)
  message.destroyAll()

  lastOrderIsNewPurchase.value = !isRenewAction
  if (!isRenewAction) {
    markPendingNewSubPurchase(authStore.user?.id ?? authStore.user?.email, {
      tradeNo,
      planName: plan.name,
      prevSubIds: userActiveSubscriptions.value.map((s: any) => Number(s.id))
    })
  }

  // 如果最终价格为0（包括优惠券导致的0元），自动完成支付
  if (finalPrice === 0) {
    message.success(`订单创建成功！订单号: ${tradeNo}`)
    message.loading('正在激活免费订单...')

    try {
      // 对于0元订单，尝试多种支付方式
      // 方案1: 尝试使用余额支付 (method: 0 通常表示余额)
      try {
        await apiClient.checkoutOrder(tradeNo, 0)

        message.destroyAll()
        if (couponApplied.value && couponDiscount.value > 0) {
          message.success('优惠券订单已激活！享受免费服务！')
        } else {
          message.success('免费套餐已激活！')
        }

        // 刷新用户信息
        await authStore.fetchUserInfo()
        if (!isRenewAction) {
          router.push('/dashboard')
        }
        return
      } catch (balanceError) {
        // 余额支付失败，尝试其他方式
      }

      // 方案2: 获取支付方式列表
      const paymentMethods = await apiClient.getPaymentMethods()

      if (paymentMethods && paymentMethods.length > 0) {
        await apiClient.checkoutOrder(tradeNo, paymentMethods[0].id)

        message.destroyAll()
        if (couponApplied.value && couponDiscount.value > 0) {
          message.success('优惠券订单已激活！享受免费服务！')
        } else {
          message.success('免费套餐已激活！')
        }

        // 刷新用户信息
        await authStore.fetchUserInfo()
        if (!isRenewAction) {
          router.push('/dashboard')
        }
        return
      } else {
        // 方案3: 提示用户手动处理
        message.destroyAll()
        if (couponApplied.value && couponDiscount.value > 0) {
          message.warning('优惠券订单已创建，请到后台手动激活订单，或联系管理员配置支付方式')
        } else {
          message.warning('免费套餐订单已创建，请到后台手动激活订单，或联系管理员配置支付方式')
        }
      }
    } catch (error: any) {
      message.destroyAll()
      if (couponApplied.value && couponDiscount.value > 0) {
        message.error(`优惠券订单激活失败: ${getChineseErrorMessage(error)}`)
      } else {
        message.error(`免费套餐激活失败: ${getChineseErrorMessage(error)}`)
      }
    }
  } else {
    // 付费套餐，先获取订单详情检查余额使用情况
    try {
      const orderDetail = await apiClient.getOrderDetail(tradeNo)

      if (orderDetail.balance_amount! > 0 && orderDetail.total_amount === 0) {
        // 余额完全支付，但需要调用支付接口完成订单
        message.loading('正在完成余额支付...')

        try {
          // 调用支付接口完成0元订单
          await apiClient.checkoutOrder(tradeNo, 0)
          message.destroyAll()
          message.success(`余额支付成功！已使用余额 ¥${(orderDetail.balance_amount! / 100).toFixed(2)}`)
          await authStore.fetchUserInfo()
          if (!isRenewAction) {
            router.push('/dashboard')
          }
          return
        } catch (error) {
          message.destroyAll()
          message.error('余额支付失败，请重试')
          return
        }
      } else if (orderDetail.balance_amount! > 0 && orderDetail.total_amount > 0) {
        // 使用了部分余额，还需要支付剩余金额
        message.info(`已使用余额支付 ¥${(orderDetail.balance_amount! / 100).toFixed(2)}，剩余需要支付：¥${(orderDetail.total_amount / 100).toFixed(2)}`)

        // 等待一下让用户看到余额使用信息，然后显示支付方式加载
        await new Promise(resolve => setTimeout(resolve, 1500))

        // 获取支付方式并显示选择模态框
        try {
          message.loading('正在加载支付方式，请稍候...', { duration: 0 })
          const availablePaymentMethods = await apiClient.getPaymentMethods()
          message.destroyAll()

          if (availablePaymentMethods.length === 0) {
            message.error('没有可用的支付方式，请联系管理员')
            return
          }

          // 设置支付相关状态
          paymentMethods.value = availablePaymentMethods
          paymentTradeNo.value = tradeNo
          paymentAmount.value = orderDetail.total_amount

          // 显示支付方式选择模态框
          showPaymentMethodModal.value = true
          message.success('支付方式加载完成，请选择支付方式')
          return

        } catch (error: any) {
          message.destroyAll()

          const errorMessage = getChineseErrorMessage(error, '支付处理失败')
          message.error(`支付处理失败: ${errorMessage}`)
          return
        }
      } else {
        // 没有使用余额，需要正常支付
        message.success(`订单创建成功！订单号: ${tradeNo}`)

        // 等待一下让用户看到订单创建成功信息，然后显示支付方式加载
        await new Promise(resolve => setTimeout(resolve, 1500))

        // 获取支付方式并显示选择模态框
        message.loading('正在加载支付方式，请稍候...', { duration: 0 })

        try {
          const availablePaymentMethods = await apiClient.getPaymentMethods()
          message.destroyAll()

          if (availablePaymentMethods.length === 0) {
            message.error('没有可用的支付方式，请联系管理员')
            return
          }

          // 设置支付相关状态
          paymentMethods.value = availablePaymentMethods
          paymentTradeNo.value = tradeNo
          paymentAmount.value = orderDetail.total_amount

          // 显示支付方式选择模态框
          showPaymentMethodModal.value = true
          message.success('支付方式加载完成，请选择支付方式')
          return
        } catch (error) {
          message.destroyAll()
          message.error('加载支付方式失败，请重试')
          throw error
        }
      }
    } catch (error: any) {
      message.error(getChineseErrorMessage(error, '获取订单详情失败，请重试'))
      return
    }
  }
}
</script>

<style scoped>
@import '@/styles/components/buttons.scss';
.purchase-plan-page {
  width: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
  background: transparent;
  padding: 0;
  box-sizing: border-box;
}

.page-header {
  margin-bottom: 24px;
}

.header-content {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
}

/* 返回按钮样式现在使用通用样式 */



.loading-container, .error-container {
  flex: 1;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 280px;
  background: transparent;
  border-radius: 16px;
  text-align: center;
}

.loading-container p {
  margin-top: 16px;
  color: #666;
}

.purchase-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  width: 100%;
  max-width: 100%;
  margin: 0 auto;
}

@media (max-width: 768px) {
  .purchase-content {
    grid-template-columns: minmax(0, 1fr);
    gap: 14px;
  }

  .purchase-plan-page {
    padding: 0;
  }

  .plan-info-card,
  .purchase-options {
    padding: 16px;
    border-radius: 16px;
    min-width: 0;
  }

  .period-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .period-option {
    padding: 12px;
  }
}

.plan-info-card, .purchase-options {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  padding: 24px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);
}

.plan-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
}

.plan-header h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: #333;
}

.plan-badges {
  display: flex;
  gap: 8px;
}

.current-badge, .renewable-badge {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.current-badge {
  background: #e8f5e8;
  color: #2e7d32;
}

.renewable-badge {
  background: #e3f2fd;
  color: #1976d2;
}

.plan-specs {
  display: grid;
  gap: 12px;
  margin-bottom: 20px;
}

.spec-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.spec-item:last-child {
  border-bottom: none;
}

.spec-label {
  color: #666;
  font-size: 14px;
}

.spec-value {
  color: #333;
  font-weight: 500;
}

.plan-description {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
}

.plan-description-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.plan-description h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.mobile-intro-toggle {
  display: none;
}

@media (max-width: 768px) {
  .plan-description {
    margin-top: 14px;
    padding-top: 14px;
  }

  .plan-description-header {
    margin-bottom: 0;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }

  .mobile-intro-toggle {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px 10px;
    border-radius: 999px;
    border: 1px solid rgba(13, 148, 136, 0.22);
    background: rgba(13, 148, 136, 0.08);
    color: #0f766e;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }

  .mobile-intro-chevron {
    transition: transform 0.24s ease;
  }

  .mobile-intro-chevron.is-rotated {
    transform: rotate(180deg);
  }

  .plan-description-body {
    display: none;
  }

  .plan-description.is-mobile-expanded .plan-description-body {
    display: block;
    margin-top: 12px;
  }
}

.description-content {
  color: #666;
  line-height: 1.6;
}

.option-section {
  margin-bottom: 24px;
}

.option-section:last-child {
  margin-bottom: 0;
}

.option-section h3 {
  margin: 0 0 16px 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

/* 当前选择提示卡片 */
.current-selection-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: linear-gradient(135deg, #e3f2fd 0%, #f0f8ff 100%);
  border: 1px solid #2196f3;
  border-radius: 12px;
  margin-bottom: 16px;
  box-shadow: 0 2px 8px rgba(33, 150, 243, 0.1);
}

.selection-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: #2196f3;
  border-radius: 50%;
  color: white;
  flex-shrink: 0;
}

.selection-info {
  flex: 1;
}

.selection-label {
  display: block;
  font-size: 12px;
  color: #1976d2;
  font-weight: 500;
  margin-bottom: 4px;
}

.selection-details {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
}

.selection-subline {
  font-size: 12px;
  font-weight: 600;
  color: #c2410c;
  background: rgba(249, 115, 22, 0.1);
  padding: 2px 8px;
  border-radius: 999px;
}

.selection-period {
  font-size: 16px;
  font-weight: 600;
  color: #1976d2;
}

.selection-price {
  font-size: 16px;
  font-weight: 600;
  color: #66c9b3;
}

.period-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(145px, 1fr));
  gap: 12px;
}

.period-option {
  padding: 16px;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  background: #fff;
}

.period-option:hover {
  border-color: #66c9b3;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 201, 179, 0.2);
}

.period-option.selected {
  border-color: #66c9b3;
  background: rgba(102, 201, 179, 0.1);
}

.period-option.recommended {
  border-color: #ff9800;
  position: relative;
}

.period-option.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.recommended-badge,
.recommended-badge.is-hot {
  position: absolute;
  top: -8px;
  right: 12px;
  background: #e6f7f4;
  border: 1px solid rgba(13, 148, 136, 0.28);
  color: #0f766e;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
}

.period-option.selected .recommended-badge {
  background: linear-gradient(135deg, #0f766e 0%, #0d9488 100%);
  border-color: transparent;
  color: #fff;
}

.period-monthly-eq,
.period-option.is-hot .period-monthly-eq {
  font-size: 12px;
  font-weight: 600;
  color: #0f766e;
  margin-top: 2px;
}

.purchase-promo-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
  padding: 10px 12px;
  border-radius: 12px;
  background: rgba(240, 253, 250, 0.8);
  border: 1px solid rgba(13, 148, 136, 0.18);
}

.purchase-promo-btn,
.purchase-promo-btn.is-hot {
  flex: 1 1 210px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 10px;
  border-radius: 8px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: rgba(255, 255, 255, 0.88);
  color: #334155;
  font-size: 12px;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
  transition: all 0.16s ease;
}

.purchase-promo-btn:hover:not(.is-active) {
  border-color: rgba(13, 148, 136, 0.34);
  background: #ffffff;
  color: #0f766e;
}

.purchase-promo-btn.is-active,
.purchase-promo-btn.is-hot.is-active {
  background: linear-gradient(135deg, rgba(13, 148, 136, 0.14) 0%, rgba(16, 185, 129, 0.08) 100%);
  border-color: #0d9488;
  color: #0f766e;
  font-weight: 700;
  box-shadow: 0 2px 8px -3px rgba(13, 148, 136, 0.3);
}

.purchase-promo-main {
  flex: 1;
  min-width: 0;
}

.purchase-promo-tag {
  flex-shrink: 0;
  padding: 1px 7px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 700;
  background: rgba(13, 148, 136, 0.11);
  color: #0f766e;
}

.purchase-promo-btn.is-active .purchase-promo-tag {
  background: #0d9488;
  color: #ffffff;
}

.period-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.period-name {
  font-weight: 500;
  color: #333;
}

.period-price {
  font-weight: 600;
  color: #66c9b3;
  font-size: 16px;
}



.coupon-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
}

.coupon-header h3 {
  margin: 0;
  line-height: 1;
}

.coupon-icon {
  width: 20px;
  height: 20px;
  color: #22C67F;
  flex-shrink: 0;
}

.coupon-input-container {
  background: #f8f9fa;
  border-radius: 12px;
  padding: 16px;
  border: 1px solid #e9ecef;
}

.coupon-input-group {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
}

.coupon-input-group .n-input {
  flex: 1;
}

/* 优惠券应用按钮样式现在使用通用样式 */

.coupon-success-card {
  background: linear-gradient(135deg, #e8f5e8 0%, #f0f8f0 100%);
  border: 1px solid #22C67F;
  border-radius: 8px;
  padding: 12px;
  margin-top: 12px;
}

.coupon-success-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.success-icon {
  width: 16px;
  height: 16px;
  color: #22C67F;
}

.success-text {
  color: #2e7d32;
  font-weight: 500;
  font-size: 14px;
}

.coupon-details {
  padding-left: 24px;
}

.coupon-name {
  color: #2e7d32;
  font-weight: 500;
  margin-bottom: 4px;
}

.coupon-discount {
  color: #22C67F;
  font-size: 14px;
  font-weight: 600;
}

.price-summary {
  background: #f8f9fa;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 20px;
}

.price-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.price-row:last-child {
  margin-bottom: 0;
}

.price-label {
  color: #666;
  font-size: 14px;
}

.price-value {
  font-weight: 500;
  color: #333;
}

.discount-row .price-value.discount {
  color: #f44336;
}

.total-row {
  padding-top: 8px;
  border-top: 1px solid #e0e0e0;
  margin-top: 8px;
}

.total-row .price-label {
  font-weight: 600;
  color: #333;
  font-size: 16px;
}

.total-row .price-value.total {
  font-weight: 600;
  color: #66c9b3;
  font-size: 18px;
}

/* 购买按钮样式现在使用通用样式 */
.purchase-actions {
  margin-top: 20px;
}

/* 支付模态框样式 */
.payment-info {
  margin-bottom: 20px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
}

.payment-amount, .payment-order {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.payment-order {
  margin-bottom: 0;
}

.amount-label, .order-label {
  color: #666;
  font-size: 14px;
}

.amount-value {
  color: #22C67F;
  font-weight: 600;
  font-size: 18px;
}

.order-value {
  color: #333;
  font-size: 12px;
  font-family: monospace;
}

.qrcode-container {
  text-align: center;
  margin-bottom: 20px;
}

.qrcode-wrapper {
  margin-bottom: 16px;
  min-height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f8f9fa;
  border-radius: 8px;
}

.qrcode-image {
  max-width: 200px;
  max-height: 200px;
  border-radius: 8px;
}

.qrcode-error, .qrcode-loading {
  color: #666;
  padding: 20px;
}

.retry-btn {
  background: #ff4d4f;
  color: #fff;
  border: none;
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  margin-top: 8px;
}

.retry-btn:hover {
  background: #ff7875;
}

.qrcode-fallback {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #e0e0e0;
}

.fallback-text {
  color: #666;
  font-size: 12px;
  margin: 0 0 8px 0;
}

.payment-url-btn {
  background: #1677FF;
  color: #fff;
  border: none;
  padding: 12px 24px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  margin-top: 12px;
}

.payment-url-btn:hover {
  background: #0958d9;
}

.payment-url-btn.mobile {
  background: #22C67F;
  padding: 16px 32px;
  font-size: 16px;
}

.payment-url-btn.mobile:hover {
  background: #1ea86f;
}

.qrcode-tip {
  color: #666;
  font-size: 14px;
  margin: 0;
}

.modal-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.modal-btn {
  padding: 8px 16px;
  border-radius: 6px;
  border: none;
  cursor: pointer;
  font-size: 14px;
}

.modal-btn.secondary {
  background: #f0f0f0;
  color: #666;
}

.modal-btn.primary {
  background: #22C67F;
  color: #fff;
}

.modal-btn:hover {
  opacity: 0.8;
}

.mobile-qrcode-content {
  padding: 16px;
}

.mobile-actions {
  display: flex;
  gap: 12px;
  margin-top: 20px;
}

.mobile-btn {
  flex: 1;
  padding: 12px;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  font-size: 16px;
}

.mobile-btn.secondary {
  background: #f0f0f0;
  color: #666;
}

.mobile-btn.primary {
  background: #22C67F;
  color: #fff;
}

/* 支付方式选择模态框样式 - 与Orders.vue保持一致 */
.modal-overlay {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal-content {
  background: white;
  width: 100%;
  max-width: 600px;
  max-height: 84vh;
  max-height: 84dvh;
  border-radius: 16px;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24px 32px;
  border-bottom: 1px solid #e5e7eb;
  background: white;
}

.modal-header h3 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #111827;
}

.modal-close-btn {
  background: none;
  border: none;
  padding: 8px;
  cursor: pointer;
  color: #6b7280;
  border-radius: 6px;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-close-btn:hover {
  background: #f3f4f6;
  color: #374151;
}

.modal-body {
  flex: 1;
  padding: 32px;
  overflow-y: auto;
}

.modal-footer {
  padding: 24px 32px;
  border-top: 1px solid #e5e7eb;
  background: #f9fafb;
}

.payment-modal {
  max-width: 500px !important;
  width: 500px !important;
}

.payment-order-info {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 24px;
}

.order-summary {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.summary-label {
  font-size: 14px;
  color: #6b7280;
  font-weight: 500;
}

.summary-value {
  font-size: 14px;
  color: #374151;
  font-weight: 600;
  font-family: monospace;
}

.payment-amount {
  font-size: 18px;
  font-weight: 700;
  color: #ef4444;
}

.payment-methods-section h4 {
  font-size: 16px;
  font-weight: 600;
  color: #374151;
  margin: 0 0 16px 0;
}

.payment-methods-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
}

.payment-method-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  background: white;
  cursor: pointer;
  transition: all 0.2s ease;
  text-align: left;
}

.payment-method-item:hover {
  border-color: #66c9b3;
  background: #f0fdf4;
}

.payment-method-item:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.payment-method-item.selected {
  border-color: #66c9b3;
  background: #f0fdf4;
}

.payment-method-check {
  margin-left: auto;
  display: flex;
  align-items: center;
  justify-content: center;
}

.payment-method-icon {
  width: 40px;
  height: 40px;
  border-radius: 6px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f3f4f6;
}

.payment-method-icon img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.payment-method-placeholder {
  font-size: 18px;
  font-weight: 600;
  color: #6b7280;
}

.payment-method-info {
  flex: 1;
}

.payment-method-name {
  font-size: 16px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 4px;
}

.payment-method-fee {
  font-size: 12px;
  color: #6b7280;
}

.payment-modal-footer {
  display: flex;
  justify-content: center;
  gap: 12px;
}

.payment-modal-footer .btn-base {
  min-width: 120px;
}

/* 扫码支付模态框按钮优化 */
.qrcode-modal-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
  padding: 8px 0;
}

.mobile-qrcode-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px 0;
}

.qrcode-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 24px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
  min-width: 140px;
  text-decoration: none;
}

.qrcode-btn-mobile {
  width: 100%;
  min-width: auto;
  padding: 14px 20px;
  font-size: 15px;
}

.qrcode-btn-primary {
  background: linear-gradient(135deg, #66c9b3 0%, #5bb8a5 100%);
  color: white;
  box-shadow: 0 2px 8px rgba(102, 201, 179, 0.3);
}

.qrcode-btn-primary:hover {
  background: linear-gradient(135deg, #5bb8a5 0%, #4fa896 100%);
  box-shadow: 0 4px 12px rgba(102, 201, 179, 0.4);
  transform: translateY(-1px);
}

.qrcode-btn-primary:active {
  transform: translateY(0);
  box-shadow: 0 2px 6px rgba(102, 201, 179, 0.3);
}

.qrcode-btn-secondary {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  color: white;
  border: none;
  box-shadow: 0 2px 8px rgba(239, 68, 68, 0.3);
}

.qrcode-btn-secondary:hover {
  background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
  color: white;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.4);
}

.qrcode-btn-secondary:active {
  transform: translateY(0);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
}

.qrcode-btn .btn-icon {
  flex-shrink: 0;
}

/* 移动端按钮优化 */
@media (max-width: 768px) {
  .period-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .period-option {
    padding: 12px;
  }

  .coupon-input-group {
    gap: 8px;
  }

  .modal-overlay {
    height: 100vh;
    height: 100dvh;
    padding: 12px;
    box-sizing: border-box;
  }

  .qrcode-btn-mobile {
    padding: 16px 20px;
    font-size: 16px;
    border-radius: 10px;
  }

  .mobile-qrcode-actions {
    display: grid;
    grid-template-columns: 1fr 1.2fr;
    gap: 10px;
    padding: 0;
  }
}

.purchase-multi-sub-notice {
  margin: 0 0 12px;
  padding: 10px 12px;
  border-radius: 10px;
  font-size: 12.5px;
  line-height: 1.5;
  border: 1px solid rgba(13, 148, 136, 0.25);
  background: rgba(13, 148, 136, 0.08);
  color: #0f766e;
}

.purchase-multi-sub-notice.is-limit {
  border-color: rgba(245, 158, 11, 0.35);
  background: rgba(245, 158, 11, 0.1);
  color: #b45309;
}

.purchase-same-plan-section {
  margin: 0 0 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.purchase-same-plan-heading {
  font-size: 13px;
  font-weight: 600;
  color: #334155;
}

.purchase-same-plan-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.purchase-mode-card {
  padding: 10px 12px;
  border-radius: 10px;
  border: 1.5px solid rgba(15, 23, 42, 0.12);
  background: #ffffff;
  text-align: left;
  cursor: pointer;
  transition: all 0.18s ease;
}

.purchase-mode-card.is-selected {
  border-color: #0d9488;
  background: rgba(13, 148, 136, 0.08);
}

.purchase-mode-card.is-disabled {
  opacity: 0.52;
  cursor: not-allowed;
}

.purchase-mode-title {
  font-size: 13.5px;
  font-weight: 600;
  color: #0f172a;
}

.purchase-mode-desc {
  margin-top: 3px;
  font-size: 11.5px;
  color: #64748b;
}

.purchase-slot-picker {
  padding: 10px 12px;
  border-radius: 10px;
  background: #f8faf9;
  border: 1px solid rgba(15, 23, 42, 0.08);
}

.purchase-slot-label {
  font-size: 12px;
  font-weight: 600;
  color: #475569;
  margin-bottom: 6px;
}

.purchase-slot-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.purchase-slot-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: #ffffff;
  cursor: pointer;
}

.purchase-slot-item.is-selected {
  border-color: #0d9488;
  background: rgba(13, 148, 136, 0.07);
}

.purchase-slot-title {
  font-size: 12.5px;
  font-weight: 600;
  color: #0f172a;
}

.purchase-slot-badge {
  margin-left: 6px;
  padding: 1px 6px;
  border-radius: 999px;
  font-size: 10.5px;
  background: rgba(13, 148, 136, 0.15);
  color: #0f766e;
}

.purchase-slot-meta {
  font-size: 11.5px;
  color: #64748b;
}
</style>
