<template>
  <div class="plans-container">
    <!-- 主要内容 -->
    <div class="content">
      <div class="content-wrapper">
        <!-- 加载状态 -->
        <div v-if="loading" class="loading-state">
          <n-spin size="large">
            <template #description>{{ tString('app.plans.loadingList') }}</template>
          </n-spin>
        </div>

        <!-- 加载完成后筛选栏与套餐列表同帧整体出现 -->
        <template v-else>
          <!-- 顶部七号星球核心网络权益总览条 -->
          <div class="plans-highlights-bar">
            <div v-for="(item, idx) in planHighlights" :key="item.title" class="highlight-pill" :class="`is-tone-${idx + 1}`">
              <span class="highlight-dot" aria-hidden="true"></span>
              <div class="highlight-text">
                <span class="highlight-title">{{ item.title }}</span>
                <span class="highlight-desc">{{ item.desc }}</span>
              </div>
            </div>
          </div>

          <!-- 订阅购买规则速览条（全用户可见，合并展示老用户多订阅配额；手机端默认单行折叠） -->
          <SubscriptionRulesStrip
            :active-count="activeSubCount"
            :max-count="maxSubCount"
          />

          <!-- 套餐类型筛选 -->
          <div v-if="allPlans.length > 0" class="plan-type-filter">
            <div class="plan-type-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                :aria-selected="planType === 'all'"
                class="plan-type-button"
                :class="{ 'plan-type-active': planType === 'all' }"
                @click="setPlanType('all')"
              >
                <span class="plan-type-label">{{ tString('app.plans.allTab') }}</span>
                <span class="plan-type-badge">{{ allPlans.length }}</span>
              </button>
              <button
                type="button"
                role="tab"
                :aria-selected="planType === 'regular'"
                class="plan-type-button"
                :class="{ 'plan-type-active': planType === 'regular' }"
                @click="setPlanType('regular')"
              >
                <span class="plan-type-label">{{ tString('app.plans.regularTab') }}</span>
                <span class="plan-type-badge">{{ regularPlans.length }}</span>
              </button>
              <button
                type="button"
                role="tab"
                :aria-selected="planType === 'onetime'"
                class="plan-type-button"
                :class="{ 'plan-type-active': planType === 'onetime' }"
                @click="setPlanType('onetime')"
              >
                <span class="plan-type-label">{{ tString('app.plans.onetimeTab') }}</span>
                <span class="plan-type-badge">{{ onetimePlans.length }}</span>
              </button>
            </div>
          </div>

          <!-- 套餐列表 -->
          <div v-if="plans.length > 0" class="plans-grid" :class="plansGridClass">
          <div v-for="plan in plans" :key="plan.id" class="plan-card-wrapper">
            <div
              class="plan-card"
              :class="{
                'is-featured': isHotPlan(plan),
                'is-mobile-expanded': isPlanExpanded(plan.id)
              }"
            >
              <!-- 直观热销推荐横幅（七号星球·畅享版专属） -->
              <div
                v-if="isHotPlan(plan)"
                class="plan-hot-banner"
                @click="togglePlanExpand(plan.id)"
              >
                <div class="plan-hot-banner-left">
                  <svg class="plan-hot-flame" width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M13.5 2.2c.3 2.5-.8 4.6-2.4 6.2-1.2 1.2-2.1 2.4-2.1 4.1 0 1.4.8 2.6 2 3.2-.4-.8-.3-1.8.3-2.5.7-.8 1.7-1.4 2.1-2.5.9 1 1.7 2.2 1.7 3.7 0 1.7-1.2 3.2-2.9 3.6 2.8-.1 5.3-2.3 5.3-5.6 0-3.7-2.2-7-4-10.2zM8.1 7.6C6.2 9.7 5 12.1 5 14.8 5 18.8 8.1 22 12 22c-1.8-.6-3.1-2.2-3.1-4.1 0-1.6.9-2.9 1.8-4-.9.2-1.8-.2-2.3-1-.5-.9-.6-2.4-.3-5.3z"/>
                  </svg>
                  <span class="plan-hot-title">{{ hotPlanCopy.bannerTitle }}</span>
                </div>
                <span class="plan-hot-tag">{{ hotPlanCopy.bannerTag }}</span>
              </div>

              <!-- 手机端可点击摘要区（桌面端保持原有头部 + 价格排版） -->
              <div class="plan-summary-trigger" @click="togglePlanExpand(plan.id)">
                <!-- 套餐头部 -->
                <div class="plan-header">
                  <div class="plan-title-section">
                    <h3 class="plan-name">{{ plan.name }}</h3>
                    <div class="plan-badges">
                      <div class="plan-traffic-badge">
                        {{ formatTraffic(plan.transfer_enable) }}
                      </div>
                      <!-- 已售罄标签 -->
                      <div v-if="isSoldOut(plan)" class="plan-status-badge sold-out">
                        {{ tString('app.plans.soldOut') }}
                      </div>
                      <!-- 即将售罄标签 -->
                      <div v-else-if="isAlmostSoldOut(plan)" class="plan-status-badge almost-sold-out">
                        {{ tString('app.plans.lowStock') }}
                      </div>
                    </div>
                  </div>
                </div>

                <!-- 价格展示区域 + 手机端折叠提示 -->
                <div class="plan-pricing">
                  <div class="price-main-wrap">
                    <div class="price-main">
                      <span class="price-value">{{ getMainPriceValue(plan) }}</span>
                      <span class="price-period">{{ getMainPriceLabel(plan) }}</span>
                    </div>
                    <div
                      v-if="getSelectedPeriodOption(plan)?.activeSubline"
                      class="price-active-promo"
                      :class="{ 'is-hot': getSelectedPeriodOption(plan)?.badgeTone === 'hot' }"
                    >
                      {{ getSelectedPeriodOption(plan)?.activeSubline }}
                    </div>
                  </div>

                  <button
                    type="button"
                    class="mobile-plan-expand-btn"
                    :aria-expanded="isPlanExpanded(plan.id)"
                    @click.stop="togglePlanExpand(plan.id)"
                  >
                    <span>{{ isPlanExpanded(plan.id) ? mobileCollapseCopy.collapse : mobileCollapseCopy.expand }}</span>
                    <svg
                      class="mobile-plan-chevron"
                      :class="{ 'is-rotated': isPlanExpanded(plan.id) }"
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

                <!-- 卡片内快捷周期切换按钮（按后台实际配置周期动态渲染） -->
                <div
                  v-if="getCardPeriods(plan).length > 1"
                  class="plan-period-switcher"
                  @click.stop
                >
                  <button
                    v-for="period in getCardPeriods(plan)"
                    :key="period.key"
                    type="button"
                    class="period-switch-btn"
                    :class="{
                      'is-active': getSelectedPeriodKey(plan) === period.key,
                      'is-recommend': period.badgeTone === 'recommend',
                      'is-hot': period.badgeTone === 'hot'
                    }"
                    @click.stop="selectCardPeriod(plan.id, period.key)"
                  >
                    <span class="period-switch-label">{{ period.label }}</span>
                    <span
                      v-if="period.badgeText"
                      class="period-switch-badge"
                      :class="`is-${period.badgeTone}`"
                    >
                      {{ period.badgeText }}
                    </span>
                  </button>
                </div>

                <!-- 常驻长周期省钱宣传标语条（点击可直接切换对应周期） -->
                <div
                  v-if="getCardPromoAnchors(plan).length > 0"
                  class="plan-promo-strip"
                  @click.stop
                >
                  <div class="plan-promo-header">
                    <span class="plan-promo-dot" aria-hidden="true"></span>
                    <span class="plan-promo-headline">{{ promoStripHeadline }}</span>
                  </div>
                  <div class="plan-promo-items">
                    <button
                      v-for="anchor in getCardPromoAnchors(plan)"
                      :key="anchor.key"
                      type="button"
                      class="plan-promo-item"
                      :class="{
                        'is-hot': anchor.tone === 'hot',
                        'is-active': getSelectedPeriodKey(plan) === anchor.key
                      }"
                      @click.stop="selectCardPeriod(plan.id, anchor.key)"
                    >
                      <span class="promo-item-main">{{ anchor.summaryText }}</span>
                      <span
                        v-if="anchor.tagText"
                        class="promo-item-tag"
                      >
                        {{ anchor.tagText }}
                      </span>
                    </button>
                  </div>
                </div>

                <!-- 手机端折叠态关键信息速览 -->
                <div class="mobile-plan-brief">
                  <span class="mobile-brief-item">
                    {{ tString('app.plans.deviceCount') }}: {{ plan.device_limit || tString('app.common.unlimited') }}
                  </span>
                  <span class="mobile-brief-sep">·</span>
                  <span class="mobile-brief-item">
                    {{ plan.speed_limit ? formatSpeed(plan.speed_limit) : tString('app.common.noSpeedLimit') }}
                  </span>
                </div>
              </div>

              <!-- 可折叠详情区（桌面端始终展示，手机端点击展开） -->
              <div class="plan-collapsible-body">
                <!-- 规格参数条（当套餐描述内已包含自定义配额卡片/表格时自动隐藏，避免重复） -->
                <div v-if="!(plan.content && /(?:流量额度|速率限制|设备数量|<table\b)/i.test(plan.content))" class="plan-features">
                  <div class="plan-specs-strip">
                    <div class="plan-spec-cell">
                      <div class="plan-spec-meta">
                        <svg class="plan-spec-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                          <rect x="2" y="3" width="20" height="14" rx="2" />
                          <path d="M8 21h8M12 17v4" />
                        </svg>
                        <span class="plan-spec-label">{{ tString('app.plans.deviceCount') }}</span>
                      </div>
                      <div class="plan-spec-value" :class="{ 'is-accent': !plan.device_limit }">
                        {{ plan.device_limit || tString('app.common.unlimited') }}
                      </div>
                    </div>

                    <div class="plan-spec-cell">
                      <div class="plan-spec-meta">
                        <svg class="plan-spec-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                          <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                        </svg>
                        <span class="plan-spec-label">{{ tString('app.plans.networkSpeed') }}</span>
                      </div>
                      <div class="plan-spec-value" :class="{ 'is-accent': !plan.speed_limit }">
                        {{ plan.speed_limit ? formatSpeed(plan.speed_limit) : tString('app.common.noSpeedLimit') }}
                      </div>
                    </div>
                  </div>
                </div>

                <!-- 套餐介绍 -->
                <div v-if="plan.content" class="plan-description">
                  <PlanContentRenderer class="description-content" :content="plan.content" :plan="plan" framed />
                </div>

                <!-- 购买按钮 -->
                <div class="plan-action">
                  <AppButton
                    variant="primary"
                    size="lg"
                    block
                    :class="{
                      'current-plan-button': getPlanActionMeta(plan).mode === 'renew',
                      'disabled-button': getPlanActionMeta(plan).disabled || (planPurchaseStatus[plan.id] && !planPurchaseStatus[plan.id].canPurchase),
                      'sold-out-button': isSoldOut(plan)
                    }"
                    @click="goToPurchasePage(plan)"
                    :disabled="!hasAnyPrice(plan) || getPlanActionMeta(plan).disabled || (planPurchaseStatus[plan.id] && !planPurchaseStatus[plan.id].canPurchase) || isSoldOut(plan)"
                  >
                    <span v-if="isSoldOut(plan)">{{ tString('app.plans.soldOut') }}</span>
                    <span v-else-if="planPurchaseStatus[plan.id] && !planPurchaseStatus[plan.id].canPurchase">{{ tString('app.plans.alreadyOwned') }}</span>
                    <span v-else>{{ getPlanActionMeta(plan).label }}</span>
                  </AppButton>
                </div>
              </div>
            </div>
          </div>
        </div>

          <!-- 空状态 -->
          <div v-else class="empty-state">
            <n-empty :description="tString('app.plans.empty')" />
          </div>

          <!-- 底部订阅保障与服务说明条 -->
          <div v-if="plans.length > 0" class="plans-assurance-strip">
            <div v-for="item in planAssurances" :key="item.title" class="assurance-item">
              <span class="assurance-check" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M5 13l4 4L19 7" />
                </svg>
              </span>
              <div class="assurance-copy">
                <span class="assurance-title">{{ item.title }}</span>
                <span class="assurance-desc">{{ item.desc }}</span>
              </div>
            </div>
          </div>
        </template>
      </div>
    </div>












    <!-- 套餐购买弹窗（桌面端模态框 / 移动端抽屉） -->
    <PlanPurchaseModal
      :show="showPurchaseModal"
      :plan="activePurchasePlan"
      :loading="creatingOrder"
      :is-mobile="shouldUseMobileLayout()"
      :is-renew="Boolean(activePurchasePlan && isCurrentPlan(activePurchasePlan))"
      :active-subscriptions="userActiveSubscriptions"
      :max-subscriptions="maxSubCount"
      :initial-period="initialModalPeriod"
      :initial-coupon-code="initialModalCoupon"
      :initial-subscription-id="initialModalSubscriptionId"
      :initial-purchase-mode="initialModalPurchaseMode"
      @update:show="showPurchaseModal = $event"
      @close="handlePurchaseModalClose"
      @confirm="handlePurchaseConfirm"
    />

    <!-- 支付方式选择模态框 - 桌面端 -->
    <DesktopModal
      v-if="showPaymentMethodModal && !shouldUseMobileLayout()"
      :show="true"
      :title="tString('app.payment.selectMethod')"
      :show-close-button="true"
      width="500px"
      max-width="calc(100vw - 32px)"
      @update:show="showPaymentMethodModal = false"
      @close="showPaymentMethodModal = false"
    >
      <div v-if="paymentAmount > 0" class="payment-amount-banner">
        <span class="payment-amount-label">{{ tString('app.purchase.actualAmount') }}</span>
        <span class="payment-amount-value">¥{{ formatMoney(paymentAmount) }}</span>
      </div>
      <div class="payment-methods-list">
        <div v-if="paymentMethods.length === 0" class="no-payment-methods">
          <p>{{ tString('app.payment.noMethods') }}</p>
        </div>
        <div
          v-for="method in paymentMethods"
          :key="method.id"
          class="payment-method-item"
          @click="selectPaymentMethod(method)"
        >
          <div class="method-icon">
            <img
              v-if="method.icon && !failedPaymentIcons[method.id]"
              :src="method.icon"
              :alt="method.name"
              class="method-icon-img"
              @error="handlePaymentIconError(method.id)"
            />
            <svg v-else-if="method.name.includes('支付宝')" width="24" height="24" viewBox="0 0 24 24" fill="none">
              <rect x="2" y="4" width="20" height="16" rx="2" fill="#1677FF"/>
              <path d="M8 12h8M8 8h8M8 16h4" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
            <svg v-else-if="method.name.includes('微信')" width="24" height="24" viewBox="0 0 24 24" fill="none">
              <rect x="2" y="4" width="20" height="16" rx="2" fill="#07C160"/>
              <path d="M8 12h8M8 8h8M8 16h4" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
            <svg v-else width="24" height="24" viewBox="0 0 24 24" fill="none">
              <rect x="2" y="4" width="20" height="16" rx="2" fill="#666"/>
              <path d="M8 12h8M8 8h8M8 16h4" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
          </div>
          <div class="method-info">
            <div class="method-name">{{ method.name }}</div>
            <div class="method-desc">
              <template v-if="method.handling_fee_fixed || method.handling_fee_percent">
                <span v-if="method.handling_fee_fixed">{{ tString('app.payment.feeFixed', { amount: formatMoney(method.handling_fee_fixed) }) }}</span>
                <span v-if="method.handling_fee_fixed && method.handling_fee_percent"> · </span>
                <span v-if="method.handling_fee_percent">{{ tString('app.payment.feePercent', { percent: method.handling_fee_percent }) }}</span>
              </template>
              <template v-else>{{ method.description || tString('app.payment.fastMethodDesc') }}</template>
            </div>
          </div>
          <div class="method-arrow">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M9 18l6-6-6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="modal-actions">
          <AppButton variant="secondary" size="md" @click="showPaymentMethodModal = false">
            {{ tString('app.payment.cancelPay') }}
          </AppButton>
        </div>
      </template>
    </DesktopModal>

    <!-- 支付方式选择模态框 - 移动端 -->
    <MobileSheet
      v-if="showPaymentMethodModal && shouldUseMobileLayout()"
      :show="true"
      :title="tString('app.payment.selectMethod')"
      @update:show="showPaymentMethodModal = false"
      @close="showPaymentMethodModal = false"
    >
      <div class="mobile-payment-methods">
        <div v-if="paymentAmount > 0" class="payment-amount-banner mobile-payment-banner">
          <span class="payment-amount-label">{{ tString('app.purchase.actualAmount') }}</span>
          <span class="payment-amount-value">¥{{ formatMoney(paymentAmount) }}</span>
        </div>
        <div v-if="paymentMethods.length === 0" class="no-payment-methods">
          <p>{{ tString('app.payment.noMethods') }}</p>
        </div>
        <div
          v-for="method in paymentMethods"
          :key="method.id"
          class="mobile-payment-method"
          @click="selectPaymentMethod(method)"
        >
          <div class="mobile-method-icon">
            <img
              v-if="method.icon && !failedPaymentIcons[method.id]"
              :src="method.icon"
              :alt="method.name"
              class="mobile-method-icon-img"
              @error="handlePaymentIconError(method.id)"
            />
            <svg v-else-if="method.name.includes('支付宝')" width="32" height="32" viewBox="0 0 24 24" fill="none">
              <rect x="2" y="4" width="20" height="16" rx="2" fill="#1677FF"/>
              <path d="M8 12h8M8 8h8M8 16h4" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
            <svg v-else-if="method.name.includes('微信')" width="32" height="32" viewBox="0 0 24 24" fill="none">
              <rect x="2" y="4" width="20" height="16" rx="2" fill="#07C160"/>
              <path d="M8 12h8M8 8h8M8 16h4" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
            <svg v-else width="32" height="32" viewBox="0 0 24 24" fill="none">
              <rect x="2" y="4" width="20" height="16" rx="2" fill="#666"/>
              <path d="M8 12h8M8 8h8M8 16h4" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
          </div>
          <div class="mobile-method-info">
            <div class="mobile-method-name">{{ method.name }}</div>
            <div class="mobile-method-desc">
              <template v-if="method.handling_fee_fixed || method.handling_fee_percent">
                <span v-if="method.handling_fee_fixed">{{ tString('app.payment.feeFixed', { amount: formatMoney(method.handling_fee_fixed) }) }}</span>
                <span v-if="method.handling_fee_fixed && method.handling_fee_percent"> · </span>
                <span v-if="method.handling_fee_percent">{{ tString('app.payment.feePercent', { percent: method.handling_fee_percent }) }}</span>
              </template>
              <template v-else>{{ method.description || tString('app.payment.fastMethodDesc') }}</template>
            </div>
          </div>
          <div class="mobile-method-check">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M9 18l6-6-6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
        </div>
      </div>

      <template #footer>
        <AppButton variant="secondary" size="md" block @click="showPaymentMethodModal = false">
          {{ tString('app.payment.cancelPay') }}
        </AppButton>
      </template>
    </MobileSheet>

    <!-- 购买提醒模态框 -->
    <DesktopModal
      v-if="showPurchaseWarningModal && !shouldUseMobileLayout()"
      :show="true"
      :title="tString('app.plans.warningModalTitle')"
      :show-close-button="true"
      width="540px"
      max-width="calc(100vw - 32px)"
      @update:show="showPurchaseWarningModal = false"
      @close="showPurchaseWarningModal = false"
    >
      <div class="purchase-warning-content">
        <PlanNotice
          type="warning"
          :title="tString('app.plans.warningNoticeTitle')"
          :bordered="false"
        >
          <div class="warning-text">
            <p>{{ tString('app.plans.warningLeadPrefix') }}<strong>{{ tString('app.plans.warningLeadStrong') }}</strong>{{ tString('app.plans.warningLeadSuffix') }}</p>
            <ul class="warning-list">
              <li>{{ tString('app.plans.warningItem1') }}</li>
              <li>{{ tString('app.plans.warningItem2') }}</li>
              <li>{{ tString('app.plans.warningItem3') }}</li>
              <li>{{ tString('app.plans.warningItem4') }}</li>
            </ul>
            <p class="warning-tip">{{ tString('app.plans.warningTip') }}</p>
          </div>
        </PlanNotice>

        <!-- 套餐对比信息 -->
        <div v-if="currentPlanInfo && pendingPurchase" class="plan-comparison">
          <h4>{{ tString('app.plans.planComparison') }}</h4>
          <div class="comparison-container">
            <!-- 当前套餐 -->
            <div class="plan-column current">
              <div class="column-header">
                <span class="column-title">{{ tString('app.plans.currentPlan') }}</span>
                <span class="status-badge current">
                  <svg class="status-icon" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
                  </svg>
                  {{ tString('app.plans.inUse') }}
                </span>
              </div>
              <div class="plan-info">
                <div class="plan-name">{{ currentPlanInfo.name }}</div>
                <div class="plan-specs">
                  <div class="spec-item">
                    <span class="spec-label">{{ tString('app.plans.traffic') }}</span>
                    <span class="spec-value">{{ formatTraffic(currentPlanInfo.transfer_enable) }}</span>
                  </div>
                  <div class="spec-item">
                    <span class="spec-label">{{ tString('app.plans.device') }}</span>
                    <span class="spec-value">{{ currentPlanInfo.device_limit ? `${currentPlanInfo.device_limit} ${tString('app.common.devicesUnit')}` : tString('app.common.unlimited') }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- 箭头 -->
            <div class="arrow-container">
              <svg class="arrow-icon" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clip-rule="evenodd" />
              </svg>
              <div class="arrow-text">{{ tString('app.plans.switchTo') }}</div>
            </div>

            <!-- 新套餐 -->
            <div class="plan-column new">
              <div class="column-header">
                <span class="column-title">{{ tString('app.plans.newPlan') }}</span>
                <span class="status-badge new">
                  <svg class="status-icon" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clip-rule="evenodd" />
                  </svg>
                  {{ tString('app.plans.aboutToBuy') }}
                </span>
              </div>
              <div class="plan-info">
                <div class="plan-name">{{ pendingPurchase.plan.name }}</div>
                <div class="plan-specs">
                  <div class="spec-item">
                    <span class="spec-label">{{ tString('app.plans.traffic') }}</span>
                    <span class="spec-value">{{ formatTraffic(pendingPurchase.plan.transfer_enable) }}</span>
                  </div>
                  <div class="spec-item">
                    <span class="spec-label">{{ tString('app.plans.device') }}</span>
                    <span class="spec-value">{{ pendingPurchase.plan.device_limit ? `${pendingPurchase.plan.device_limit} ${tString('app.common.devicesUnit')}` : tString('app.common.unlimited') }}</span>
                  </div>
                  <div class="spec-item">
                    <span class="spec-label">{{ tString('app.plans.price') }}</span>
                    <span class="spec-value price">¥{{ formatMoney(pendingPurchase.originalPrice) }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="modal-actions">
          <AppButton variant="secondary" size="md" @click="cancelPurchaseWarning">
            {{ tString('app.plans.cancelPurchase') }}
          </AppButton>
          <AppButton variant="primary" size="md" @click="confirmPurchaseWarning">
            {{ tString('app.plans.confirmPurchase') }}
          </AppButton>
        </div>
      </template>
    </DesktopModal>

    <!-- 购买提醒模态框 - 移动端 -->
    <MobileSheet
      v-if="showPurchaseWarningModal && shouldUseMobileLayout()"
      :show="true"
      :title="tString('app.plans.warningModalTitle')"
      @update:show="cancelPurchaseWarning"
      @close="cancelPurchaseWarning"
    >
      <div class="mobile-warning-content">
        <PlanNotice
          type="warning"
          :title="tString('app.plans.warningNoticeTitle')"
          :bordered="false"
        >
          <div class="warning-text">
            <p>{{ tString('app.plans.warningLeadPrefix') }}<strong>{{ tString('app.plans.warningLeadStrong') }}</strong>{{ tString('app.plans.warningLeadSuffix') }}</p>
            <ul class="warning-list">
              <li>{{ tString('app.plans.warningItem1') }}</li>
              <li>{{ tString('app.plans.warningItem2') }}</li>
              <li>{{ tString('app.plans.warningItem3') }}</li>
              <li>{{ tString('app.plans.warningItem4') }}</li>
            </ul>
            <p class="warning-tip">{{ tString('app.plans.warningTip') }}</p>
          </div>
        </PlanNotice>

        <!-- 套餐对比信息 - 移动端 -->
        <div v-if="currentPlanInfo && pendingPurchase" class="plan-comparison mobile">
          <h4>{{ tString('app.plans.planComparison') }}</h4>
          <div class="comparison-container mobile">
            <!-- 当前套餐 -->
            <div class="plan-column current">
              <div class="column-header">
                <span class="column-title">{{ tString('app.plans.currentPlan') }}</span>
                <span class="status-badge current">
                  <svg class="status-icon" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
                  </svg>
                </span>
              </div>
              <div class="plan-info">
                <div class="plan-name">{{ currentPlanInfo.name }}</div>
                <div class="plan-specs">
                  <span class="spec-item">{{ formatTraffic(currentPlanInfo.transfer_enable) }}</span>
                  <span class="spec-item">{{ currentPlanInfo.device_limit ? `${currentPlanInfo.device_limit} ${tString('app.common.devicesUnit')}` : tString('app.common.unlimited') }}</span>
                </div>
              </div>
            </div>

            <!-- 箭头 -->
            <div class="arrow-container mobile">
              <svg class="arrow-icon mobile" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M15.707 4.293a1 1 0 010 1.414l-5 5a1 1 0 01-1.414 0l-5-5a1 1 0 011.414-1.414L10 8.586l4.293-4.293a1 1 0 011.414 0zm0 6a1 1 0 010 1.414l-5 5a1 1 0 01-1.414 0l-5-5a1 1 0 111.414-1.414L10 14.586l4.293-4.293a1 1 0 011.414 0z" clip-rule="evenodd" />
              </svg>
            </div>

            <!-- 新套餐 -->
            <div class="plan-column new">
              <div class="column-header">
                <span class="column-title">{{ tString('app.plans.newPlan') }}</span>
                <span class="status-badge new">
                  <svg class="status-icon" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clip-rule="evenodd" />
                  </svg>
                </span>
              </div>
              <div class="plan-info">
                <div class="plan-name">{{ pendingPurchase.plan.name }}</div>
                <div class="plan-specs">
                  <span class="spec-item">{{ formatTraffic(pendingPurchase.plan.transfer_enable) }}</span>
                  <span class="spec-item">{{ pendingPurchase.plan.device_limit ? `${pendingPurchase.plan.device_limit} ${tString('app.common.devicesUnit')}` : tString('app.common.unlimited') }}</span>
                  <span class="spec-item price">¥{{ formatMoney(pendingPurchase.originalPrice) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="mobile-sheet-footer-actions">
          <AppButton variant="secondary" size="md" block @click="cancelPurchaseWarning">
            {{ tString('app.plans.cancelPurchase') }}
          </AppButton>
          <AppButton variant="primary" size="md" block @click="confirmPurchaseWarning">
            {{ tString('app.plans.confirmPurchase') }}
          </AppButton>
        </div>
      </template>
    </MobileSheet>

    <!-- 支付二维码模态框 - 桌面端 -->
    <DesktopModal
      v-if="showPaymentModal && !shouldUseMobileLayout()"
      :show="true"
      :title="tString('app.payment.scanPayTitle')"
      :show-close-button="true"
      width="440px"
      max-width="calc(100vw - 32px)"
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
      <div class="payment-status">
        <div class="status-checking">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" class="loading-icon">
            <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2" fill="none" stroke-dasharray="31.416" stroke-dashoffset="31.416">
              <animate attributeName="stroke-dasharray" dur="2s" values="0 31.416;15.708 15.708;0 31.416" repeatCount="indefinite"/>
              <animate attributeName="stroke-dashoffset" dur="2s" values="0;-15.708;-31.416" repeatCount="indefinite"/>
            </circle>
          </svg>
          <span>{{ tString('app.payment.waitingPay') }}</span>
        </div>
      </div>

      <template #footer>
        <div class="modal-actions">
          <AppButton variant="secondary" size="md" @click="showPaymentModal = false">
            {{ tString('app.payment.cancelPay') }}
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
        <div class="mobile-sheet-footer-actions">
          <AppButton variant="secondary" size="md" block @click="showPaymentModal = false">
            {{ tString('app.payment.cancelPay') }}
          </AppButton>
          <AppButton variant="primary" size="md" block @click="checkPaymentStatus">
            {{ tString('app.payment.checkStatus') }}
          </AppButton>
        </div>
      </template>
    </MobileSheet>

    <!-- 跳转支付兜底与状态核验弹窗（Safari / 移动端返回与桌面拦截降级共用） -->
    <PaymentRedirectModal
      v-model:show="showPaymentRedirectModal"
      :pay-url="paymentRedirectUrl"
      :trade-no="paymentTradeNo"
      :amount="paymentAmount"
      :is-mobile="shouldUseMobileLayout()"
      :blocked="paymentRedirectBlocked"
      :checking="checkingPaymentStatus"
      @check-status="checkPaymentStatus"
      @go-orders="goToPendingOrders"
    />

    <!-- 未支付订单冲突引导弹窗 -->
    <DesktopModal
      v-if="showUnpaidConflictModal && !shouldUseMobileLayout()"
      :show="true"
      title="检测到待支付订单"
      :show-close-button="true"
      width="440px"
      @update:show="showUnpaidConflictModal = false"
      @close="showUnpaidConflictModal = false"
    >
      <div class="unpaid-conflict-body">
        <p>{{ unpaidConflictMessage }}</p>
        <p class="unpaid-conflict-tip">您可以前往「我的订单」继续支付或取消该笔未付款订单后再重新下单。</p>
      </div>
      <template #footer>
        <div class="modal-actions">
          <AppButton variant="secondary" size="md" @click="showUnpaidConflictModal = false">
            稍后处理
          </AppButton>
          <AppButton variant="primary" size="md" @click="goToPendingOrders">
            前往订单页处理
          </AppButton>
        </div>
      </template>
    </DesktopModal>

    <MobileSheet
      v-if="showUnpaidConflictModal && shouldUseMobileLayout()"
      :show="true"
      title="检测到待支付订单"
      @update:show="showUnpaidConflictModal = false"
      @close="showUnpaidConflictModal = false"
    >
      <div class="unpaid-conflict-body is-mobile">
        <p>{{ unpaidConflictMessage }}</p>
        <p class="unpaid-conflict-tip">您可以前往「我的订单」继续支付或取消该笔未付款订单后再重新下单。</p>
      </div>
      <template #footer>
        <div class="mobile-sheet-footer-actions">
          <AppButton variant="secondary" size="md" block @click="showUnpaidConflictModal = false">
            稍后处理
          </AppButton>
          <AppButton variant="primary" size="md" block @click="goToPendingOrders">
            前往订单页处理
          </AppButton>
        </div>
      </template>
    </MobileSheet>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useMessage } from '@/composables/useToast'
import { useAuthStore } from '@/stores/auth'
import PlanNotice from '@/components/PlanNotice.vue'
import SubscriptionRulesStrip from '@/components/SubscriptionRulesStrip.vue'
import PlanContentRenderer from '@/components/PlanContentRenderer.vue'
import PlanPurchaseModal, { type PlanPurchaseSubmitPayload } from '@/components/PlanPurchaseModal.vue'
import {
  getConfiguredPlanPeriods,
  getDefaultPlanPeriodKey,
  getPlanPromoAnchors,
  getPromoHeadline,
  type PurchasePeriodKey,
  type PlanPeriodOption,
  type PlanPromoAnchor
} from '@/utils/planPeriodPromo'
import PaymentRedirectModal from '@/components/PaymentRedirectModal.vue'
import DesktopModal from '@/components/DesktopModal.vue'
import MobileSheet from '@/components/MobileSheet.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { useGlobalI18n } from '@/i18n'
import { apiClient, type Plan, type SubscribeInfo, type UserSubscriptionItem } from '@/api/client'
import QRCode from 'qrcode'
import { isXboardBackend, getPlansDisplayConfig, getFeatureFlags, getContactConfig } from '@/utils/configLoader'
import { aggregateServerStats, getRegionDisplayName } from '@/utils/serverRegion'
import { fetchGuestStats, type GuestStatsData } from '@/utils/guestStats'
import { isSupportEnabled } from '@/utils/support'
import { isMobileOrTabletBrowser } from '@/utils/deviceDetection'
import {
  preparePaymentWindow,
  executePaymentRedirect,
  closePreopenedWindow,
  isUnpaidOrderConflictError
} from '@/utils/paymentRedirect'
import { markPendingNewSubPurchase } from '@/utils/postPurchaseGuide'
import type { Server } from '@/api/client'

const { tString, currentLocale } = useGlobalI18n()

const plansServers = ref<Server[]>([])
const plansGuestStats = ref<GuestStatsData | null>(null)
const userSubscribeInfo = ref<SubscribeInfo | null>(null)
const userActiveSubscriptions = computed<UserSubscriptionItem[]>(() => {
  return (userSubscribeInfo.value?.subscriptions || []).filter(s => Boolean(s.is_active))
})
const activeSubCount = computed(() => userActiveSubscriptions.value.length)
const maxSubCount = computed(() => Number(userSubscribeInfo.value?.max_subscriptions || 3))
const plansDisplayCfg = computed(() => getPlansDisplayConfig())

// 顶部核心权益条与底部保障条多语言文案（优先读取 config.PLANS.HIGHLIGHTS，否则联动真实节点与地区）
const planHighlights = computed(() => {
  if (plansDisplayCfg.value.highlights.length > 0) {
    return plansDisplayCfg.value.highlights
  }

  const isEn = currentLocale.value === 'en-US'
  const isTw = currentLocale.value === 'zh-TW'
  const agg = aggregateServerStats(plansServers.value)
  const liveRegions = agg.total > 0
    ? agg.regions.filter(r => r.code !== 'UN')
    : (plansGuestStats.value?.is_live_nodes ? plansGuestStats.value.regions : [])
  const liveProtocols = agg.total > 0
    ? agg.protocols
    : (plansGuestStats.value?.is_live_nodes ? plansGuestStats.value.protocols : [])
  const nodeTotal = agg.total > 0
    ? agg.total
    : (plansGuestStats.value?.is_live_nodes ? plansGuestStats.value.total_nodes : 0)

  const regionNames = liveRegions
    .slice(0, 8)
    .map(r => getRegionDisplayName(r, currentLocale.value))
    .join(' · ') + (liveRegions.length > 8 ? (isEn ? ' & more' : ' 等') : '')

  const regionTitle = liveRegions.length > 0
    ? (isEn ? `${liveRegions.length} Global Regions` : isTw ? `覆蓋 ${liveRegions.length} 個國家/地區` : `覆盖 ${liveRegions.length} 个国家/地区`)
    : (isEn ? 'Global Multi-Region' : isTw ? '全球多地區節點' : '全球多地区节点')

  const regionDesc = regionNames || (isEn ? 'Intelligent low-latency routing' : isTw ? '智能低延遲骨幹接入' : '智能低延迟骨干接入')

  const nodeTitle = nodeTotal > 0
    ? (isEn ? `${nodeTotal}+ Transit Nodes` : isTw ? `${nodeTotal}+ 枚高速節點` : `${nodeTotal}+ 枚高速节点`)
    : (isEn ? 'High-Speed Backbone' : isTw ? '高可用骨幹專線' : '高可用骨干专线')

  const protocolDesc = liveProtocols.length > 0
    ? liveProtocols.join(' / ')
    : (isEn ? 'End-to-end encrypted transport' : isTw ? '全鏈路加密傳輸協定' : '全链路加密传输协议')

  return [
    {
      title: nodeTitle,
      desc: isEn ? 'Smart routing & health monitoring' : isTw ? '智能優選與即時健康巡檢' : '智能优选与实时健康巡检'
    },
    {
      title: regionTitle,
      desc: regionDesc
    },
    {
      title: isEn ? 'Multi-Platform Sync' : isTw ? '全平台一鍵訂閱' : '全平台一键订阅',
      desc: 'iOS · Android · macOS · Windows'
    },
    {
      title: isEn ? 'Zero-Log Encryption' : isTw ? '全鏈路零日誌加密' : '全链路零日志加密',
      desc: protocolDesc
    }
  ]
})

const planAssurances = computed(() => {
  if (plansDisplayCfg.value.assurances.length > 0) {
    return plansDisplayCfg.value.assurances
  }

  const features = getFeatureFlags()
  const contact = getContactConfig()
  const hasSupport = isSupportEnabled()

  const supportAssurance = hasSupport
    ? {
        'zh-CN': { title: '在线客服实时支持', desc: '右下角随时呼出专属客服协助配置' },
        'zh-TW': { title: '線上客服即時支援', desc: '右下角隨時呼出專屬客服協助配置' },
        'en-US': { title: 'Live Support', desc: 'Reach support anytime at bottom-right' }
      }
    : features.ticketEnabled
      ? {
          'zh-CN': { title: '工单技术支持', desc: '提交工单即可获得技术团队快速响应' },
          'zh-TW': { title: '工單技術支援', desc: '提交工單即可獲得技術團隊快速響應' },
          'en-US': { title: 'Ticket Support', desc: 'Submit tickets for fast technical assistance' }
        }
      : contact.telegramUrl
        ? {
            'zh-CN': { title: 'Telegram 客服支持', desc: `联系 ${contact.telegramDisplay} 获取快速协助` },
            'zh-TW': { title: 'Telegram 客服支援', desc: `聯繫 ${contact.telegramDisplay} 獲取快速協助` },
            'en-US': { title: 'Telegram Support', desc: `Reach ${contact.telegramDisplay} for assistance` }
          }
        : {
            'zh-CN': { title: '稳定持续运维保障', desc: '节点状态持续巡检，保障连接体验' },
            'zh-TW': { title: '穩定持續維運保障', desc: '節點狀態持續巡檢，保障連線體驗' },
            'en-US': { title: 'Continuous Operations', desc: 'Automated health checks for reliable uptime' }
          }

  const map: Record<string, Array<{ title: string; desc: string }>> = {
    'zh-CN': [
      { title: '支付即刻自动开通', desc: '无需人工等待，秒级下发订阅节点' },
      { title: '全平台一键导入', desc: '支持 iOS / Android / macOS / Windows' },
      { title: '随时升级或续费', desc: '灵活周期按需切换，账单透明清晰' },
      supportAssurance['zh-CN']
    ],
    'zh-TW': [
      { title: '支付即刻自動開通', desc: '無需人工等待，秒級下發訂閱節點' },
      { title: '全平台一鍵匯入', desc: '支援 iOS / Android / macOS / Windows' },
      { title: '隨時升級或續費', desc: '靈活週期按需切換，帳單透明清晰' },
      supportAssurance['zh-TW']
    ],
    'en-US': [
      { title: 'Instant Activation', desc: 'Automated node provisioning in seconds' },
      { title: 'One-Click Client Sync', desc: 'iOS / Android / macOS / Windows' },
      { title: 'Flexible Upgrades', desc: 'Switch billing cycles or plans anytime' },
      supportAssurance['en-US']
    ]
  }
  return map[currentLocale.value] || map['zh-CN']
})

const router = useRouter()
const route = useRoute()
const message = useMessage()
const authStore = useAuthStore()

// 状态
const loading = ref(true)
const allPlans = ref<Plan[]>([])
const planType = ref<'all' | 'regular' | 'onetime'>('all')
const expandedPlans = ref<Record<number, boolean>>({})
const selectedCardPeriods = ref<Record<number, PurchasePeriodKey>>({})
const promoStripHeadline = computed(() => getPromoHeadline(currentLocale.value))

const getCardPeriods = (plan: Plan): PlanPeriodOption[] =>
  getConfiguredPlanPeriods(plan, tString, currentLocale.value)

const getCardPromoAnchors = (plan: Plan): PlanPromoAnchor[] =>
  getPlanPromoAnchors(plan, tString, currentLocale.value)

const getSelectedPeriodKey = (plan: Plan): PurchasePeriodKey | '' => {
  const options = getCardPeriods(plan)
  if (options.length === 0) return ''
  const chosen = selectedCardPeriods.value[plan.id]
  if (chosen && options.some(o => o.key === chosen)) return chosen
  return getDefaultPlanPeriodKey(plan)
}

const getSelectedPeriodOption = (plan: Plan): PlanPeriodOption | null => {
  const options = getCardPeriods(plan)
  if (options.length === 0) return null
  const activeKey = getSelectedPeriodKey(plan)
  return options.find(o => o.key === activeKey) || options[0]
}

const selectCardPeriod = (planId: number, key: PurchasePeriodKey) => {
  selectedCardPeriods.value = {
    ...selectedCardPeriods.value,
    [planId]: key
  }
}

const isPlanExpanded = (planId: number) => Boolean(expandedPlans.value[planId])

const togglePlanExpand = (planId: number) => {
  if (typeof window !== 'undefined' && window.innerWidth > 768) return
  expandedPlans.value = {
    ...expandedPlans.value,
    [planId]: !expandedPlans.value[planId]
  }
}

const mobileCollapseCopy = computed(() => {
  const map: Record<string, { expand: string; collapse: string }> = {
    'zh-CN': { expand: '查看详情', collapse: '收起详情' },
    'zh-TW': { expand: '查看詳情', collapse: '收起詳情' },
    'en-US': { expand: 'Details', collapse: 'Less' },
    'ja-JP': { expand: '詳細を見る', collapse: '閉じる' },
    'ko-KR': { expand: '상세 보기', collapse: '접기' }
  }
  return map[currentLocale.value] || map['zh-CN']
})
const showPurchaseWarningModal = ref(false)
const pendingPurchase = ref<any>(null)
const showPurchaseModal = ref(false)
const activePurchasePlan = ref<Plan | null>(null)
const initialModalPeriod = ref('')
const initialModalCoupon = ref('')
const initialModalSubscriptionId = ref<number | null>(null)
const initialModalPurchaseMode = ref<'renew' | 'new' | ''>('')
const creatingOrder = ref(false)
const showUnpaidConflictModal = ref(false)
const unpaidConflictMessage = ref('')

// 套餐购买状态
const planPurchaseStatus = ref<Record<number, {
  canPurchase: boolean
  reason: string
  hasActivePlan?: boolean
  expiredAt?: number
}>>({})
const checkingPurchaseStatus = ref(false)

// 优惠券相关状态
// const couponCode = ref('')
// const couponApplied = ref(false)
// const couponDiscount = ref(0)
// const couponInfo = ref<CouponCheckResponse | null>(null)
// const applyingCoupon = ref(false)

// 购买流程相关状态
// const selectedPlan = ref<Plan | null>(null)
// const selectedPeriod = ref<string>('')
// const showPurchaseModal = ref(false)
// const showConfirmModal = ref(false)
// const confirmModalData = ref<{
//   type: 'free' | 'purchase'
//   plan: Plan | null
//   period: string
//   originalPrice: number
//   finalPrice: number
//   couponCode: string
//   couponDiscount: number
// }>({
//   type: 'purchase',
//   plan: null,
//   period: '',
//   originalPrice: 0,
//   finalPrice: 0,
//   couponCode: '',
//   couponDiscount: 0
// })



// 计算属性 - 筛选不同类型的套餐（完全按照V2Board原版逻辑）
const isRegularPlan = (plan: Plan) =>
  plan.month_price !== null ||
  plan.quarter_price !== null ||
  plan.half_year_price !== null ||
  plan.year_price !== null ||
  plan.two_year_price !== null ||
  plan.three_year_price !== null

const regularPlans = computed(() => {
  return allPlans.value.filter(isRegularPlan)
})

const onetimePlans = computed(() => {
  return allPlans.value.filter(plan => {
    // 按流量套餐：有一次性价格字段不为null的套餐（包括0值）
    return plan.onetime_price !== null
  })
})

const plans = computed(() => {
  if (planType.value === 'all') {
    // 全部套餐视图下常规套餐优先排在左侧，不限时套餐排在后面，组内保持后端原顺序
    return [...allPlans.value].sort((a, b) => Number(isRegularPlan(b)) - Number(isRegularPlan(a)))
  }
  return planType.value === 'regular' ? regularPlans.value : onetimePlans.value
})

// 根据当前展示的套餐数量动态决定网格列数，避免 4 张套餐出现 3+1 落单排版
const plansGridClass = computed(() => {
  const count = plans.value.length
  if (count === 1) return 'is-count-1'
  if (count === 2) return 'is-count-2'
  if (count === 3) return 'is-count-3'
  if (count === 4 || count === 8) return 'is-cols-4'
  return 'is-count-many'
})

// 添加CSS样式
const planBadgeStyles = `
.plan-badges {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: flex-start;
}

.plan-status-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
}

.sold-out {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.almost-sold-out {
  background-color: #fff3cd;
  color: #856404;
  border: 1px solid #ffeaa7;
}

/* 已售罄按钮样式 - 使用最高优先级 */
button.purchase-button.sold-out-button,
.purchase-button.sold-out-button {
  background: #6c757d !important;
  background-color: #6c757d !important;
  background-image: none !important;
  border: 1px solid #6c757d !important;
  border-color: #6c757d !important;
  color: #ffffff !important;
  cursor: not-allowed !important;
  opacity: 0.8 !important;
}

button.purchase-button.sold-out-button:hover,
.purchase-button.sold-out-button:hover {
  background: #6c757d !important;
  background-color: #6c757d !important;
  background-image: none !important;
  border-color: #6c757d !important;
  color: #ffffff !important;
  transform: none !important;
  box-shadow: none !important;
}

button.purchase-button.sold-out-button:active,
.purchase-button.sold-out-button:active {
  background: #6c757d !important;
  background-color: #6c757d !important;
  background-image: none !important;
  border-color: #6c757d !important;
  color: #ffffff !important;
  transform: none !important;
  box-shadow: none !important;
}

button.purchase-button.sold-out-button:focus,
.purchase-button.sold-out-button:focus {
  background: #6c757d !important;
  background-color: #6c757d !important;
  background-image: none !important;
  border-color: #6c757d !important;
  color: #ffffff !important;
  box-shadow: none !important;
  outline: none !important;
}

button.purchase-button.sold-out-button:disabled,
.purchase-button.sold-out-button:disabled {
  background: #6c757d !important;
  background-color: #6c757d !important;
  background-image: none !important;
  border-color: #6c757d !important;
  color: #ffffff !important;
  cursor: not-allowed !important;
  opacity: 0.8 !important;
}
`

// 动态添加样式
if (typeof document !== 'undefined') {
  const styleElement = document.createElement('style')
  styleElement.textContent = planBadgeStyles
  document.head.appendChild(styleElement)
}

// 当前套餐信息
const currentPlanInfo = computed(() => {
  if (!authStore.user?.plan_id) return null
  return allPlans.value.find(plan => plan.id === authStore.user?.plan_id) || null
})



// 支付相关状态
const showPaymentMethodModal = ref(false) // 支付方式选择模态框
const showPaymentModal = ref(false) // 二维码支付模态框
const showPaymentRedirectModal = ref(false) // 跳转支付兜底与查单弹窗
const paymentRedirectUrl = ref('')
const paymentRedirectBlocked = ref(false)
const checkingPaymentStatus = ref(false)
const payingOrder = ref(false)
const paymentMethods = ref<any[]>([]) // 可用支付方式
const failedPaymentIcons = ref<Record<number, boolean>>({})
const handlePaymentIconError = (id: number) => {
  failedPaymentIcons.value = { ...failedPaymentIcons.value, [id]: true }
}
const selectedPaymentMethod = ref<any>(null) // 选择的支付方式
const paymentQrCode = ref('')
const paymentTradeNo = ref('')
const paymentAmount = ref(0)
const qrCodeError = ref(false)
const qrCodeImageUrl = ref('')
// const currentOrderTradeNo = ref('') // 当前支付的订单号

// 待创建的订单数据
const pendingOrderData = ref<{
  plan: Plan | null
  period: string
  originalPrice: number
  finalPrice: number
  couponCode: string
} | null>(null)

// 计算属性（已删除，保留注释供参考）
// const availablePeriods = computed(() => {
//   if (!selectedPlan.value) return []

//   const periods = []

//   if (selectedPlan.value.month_price !== null) {
//     periods.push({
//       key: 'month',
//       name: '月付',
//       price: `¥${formatPrice(selectedPlan.value.month_price)}`
//     })
//   }

//   if (selectedPlan.value.quarter_price !== null) {
//     periods.push({
//       key: 'quarter',
//       name: '季付',
//       price: `¥${formatPrice(selectedPlan.value.quarter_price)}`
//     })
//   }

//   if (selectedPlan.value.half_year_price !== null) {
//     periods.push({
//       key: 'half_year',
//       name: '半年付',
//       price: `¥${formatPrice(selectedPlan.value.half_year_price)}`
//     })
//   }

//   if (selectedPlan.value.year_price !== null) {
//     periods.push({
//       key: 'year',
//       name: '年付',
//       price: `¥${formatPrice(selectedPlan.value.year_price)}`
//     })
//   }

//   if (selectedPlan.value.two_year_price !== null) {
//     periods.push({
//       key: 'two_year',
//       name: '两年付',
//       price: `¥${formatPrice(selectedPlan.value.two_year_price)}`
//     })
//   }

//   if (selectedPlan.value.three_year_price !== null) {
//     periods.push({
//       key: 'three_year',
//       name: '三年付',
//       price: `¥${formatPrice(selectedPlan.value.three_year_price)}`
//     })
//   }

//   if (selectedPlan.value.onetime_price !== null) {
//     periods.push({
//       key: 'onetime',
//       name: '一次性',
//       price: `¥${formatPrice(selectedPlan.value.onetime_price)}`
//     })
//   }

//   return periods
// })

// 初始化
onMounted(async () => {
  if (!authStore.isAuthenticated) {
    router.push('/login')
    return
  }



  loading.value = true
  try {
    // 并行执行用户信息刷新、多订阅状态和套餐加载，避免延迟
    await Promise.all([
      authStore.fetchUserInfo(),
      apiClient.getSubscribe().then(sub => {
        userSubscribeInfo.value = sub
      }).catch(() => {}),
      loadPlans(),
      apiClient.getServers().then(list => {
        plansServers.value = Array.isArray(list) ? list : []
      }).catch(() => {}),
      fetchGuestStats().then(stats => {
        plansGuestStats.value = stats
      })
    ])
    applyAutoBuyQuery()
  } catch (error) {
    message.error('页面加载失败，请刷新重试')
  } finally {
    loading.value = false
  }
})

// 承接活动公告跳转参数（auto_buy / auto_buy_name / period / code）
const applyAutoBuyQuery = () => {
  const autoBuyId = String(route.query.auto_buy || '').trim()
  const autoBuyName = String(route.query.auto_buy_name || '').trim()
  if (!autoBuyId && !autoBuyName) return

  let targetPlan: Plan | undefined
  if (autoBuyId) {
    const idNum = Number(autoBuyId)
    if (Number.isFinite(idNum)) {
      targetPlan = allPlans.value.find(p => p.id === idNum)
    }
  }
  if (!targetPlan && autoBuyName) {
    const lower = autoBuyName.toLowerCase()
    targetPlan =
      allPlans.value.find(p => p.name.toLowerCase() === lower) ||
      allPlans.value.find(p => p.name.toLowerCase().includes(lower))
  }

  if (targetPlan) {
    const queryPeriod = String(route.query.period || '').trim()
    const querySubIdRaw = Number(route.query.subscription_id || 0)
    const querySubId = Number.isFinite(querySubIdRaw) && querySubIdRaw > 0 ? querySubIdRaw : null
    const queryModeRaw = String(route.query.mode || '').trim().toLowerCase()
    const queryMode: 'renew' | 'new' | '' = queryModeRaw === 'renew' ? 'renew' : (queryModeRaw === 'new' ? 'new' : '')
    const canOpenForRenew = queryMode === 'renew' && Boolean(targetPlan.renew) && isCurrentPlan(targetPlan)

    if (!isSoldOut(targetPlan) || canOpenForRenew) {
      initialModalPeriod.value = queryPeriod
      initialModalCoupon.value = String(route.query.code || '').trim()
      initialModalSubscriptionId.value = querySubId
      initialModalPurchaseMode.value = queryMode
      goToPurchasePage(targetPlan, queryPeriod)
    }
  }
}

const handlePurchaseModalClose = () => {
  showPurchaseModal.value = false
  initialModalPeriod.value = ''
  initialModalCoupon.value = ''
  initialModalSubscriptionId.value = null
  initialModalPurchaseMode.value = ''
}

const goToPendingOrders = () => {
  showUnpaidConflictModal.value = false
  showPaymentRedirectModal.value = false
  router.push({ path: '/orders', query: { status: '0' } })
}

// 加载套餐列表
const loadPlans = async () => {
  allPlans.value = await apiClient.getPlans()
  // 加载完套餐后检查购买状态
  await checkPlansPurchaseStatus()
}

// 检查套餐购买状态（仅对有购买限制的套餐）
const checkPlansPurchaseStatus = async () => {
  // Xboard 无限购探测接口，跳过以避免大量 404
  if (isXboardBackend()) return
  if (!authStore.isAuthenticated || checkingPurchaseStatus.value) return

  try {
    checkingPurchaseStatus.value = true

    // 并行检查各套餐的购买状态，避免串行等待拖慢首屏
    await Promise.all(
      allPlans.value.map(async plan => {
        try {
          const status = await apiClient.checkPlanPurchaseStatus(plan.id)
          if (!status.canPurchase) {
            planPurchaseStatus.value[plan.id] = status
          }
        } catch (error) {
          // 忽略单个套餐的检查错误，不影响其他套餐
          console.warn(`检查套餐 ${plan.id} 购买状态失败:`, error)
        }
      })
    )
  } catch (error) {
    console.error('检查套餐购买状态失败:', error)
  } finally {
    checkingPurchaseStatus.value = false
  }
}

// 判断是否已持有该套餐（支持多订阅）
const isCurrentPlan = (plan: Plan) => {
  if (userActiveSubscriptions.value.length > 0) {
    return userActiveSubscriptions.value.some(s => Number(s.plan_id) === Number(plan.id))
  }
  const userPlanId = authStore.user?.plan_id
  return userPlanId === plan.id
}

// 计算套餐卡片上的操作状态与文案（续费 / 新增独立订阅 / 已达上限）
const getPlanActionMeta = (plan: Plan): { mode: 'renew' | 'add' | 'limit' | 'buy'; label: string; disabled: boolean } => {
  const activeSubs = userActiveSubscriptions.value
  const matched = activeSubs.filter(s => Number(s.plan_id) === Number(plan.id))
  const canAddMore = activeSubs.length < maxSubCount.value && !isSoldOut(plan)

  if (matched.length > 0) {
    if (plan.renew && canAddMore) {
      return { mode: 'renew', label: '续费 / 新增订阅', disabled: false }
    }
    if (!plan.renew && canAddMore) {
      return { mode: 'add', label: `新增独立订阅 (${activeSubs.length}/${maxSubCount.value})`, disabled: false }
    }
    if (!plan.renew) {
      return { mode: 'renew', label: tString('app.plans.currentPlan'), disabled: true }
    }
    return { mode: 'renew', label: '续费当前订阅', disabled: false }
  }

  if (activeSubs.length >= maxSubCount.value) {
    return { mode: 'limit', label: `已达 ${maxSubCount.value} 个订阅上限`, disabled: true }
  }

  if (activeSubs.length > 0) {
    return { mode: 'add', label: `新增独立订阅 (${activeSubs.length}/${maxSubCount.value})`, disabled: false }
  }

  return { mode: 'buy', label: tString('app.plans.buyNow'), disabled: false }
}

// 判断套餐是否为热销主推（由 config.json -> PLANS.HOT_KEYWORDS 控制）
const isHotPlan = (plan: Plan) => {
  const keywords = plansDisplayCfg.value.hotKeywords
  if (keywords.length === 0) return false
  const normalized = (plan?.name || '').replace(/\s+/g, '').toLowerCase()
  return keywords.some(kw => normalized.includes(kw.replace(/\s+/g, '').toLowerCase()))
}

const hotPlanCopy = computed(() => {
  const isEn = currentLocale.value === 'en-US'
  return isEn
    ? { bannerTitle: 'HOT · BEST VALUE', bannerTag: 'Most Popular' }
    : { bannerTitle: '热销爆款 · 最多人选', bannerTag: '性价比首选' }
})

// 判断套餐是否已售罄（与V2Board原版逻辑一致）
const isSoldOut = (plan: Plan) => {
  const cap: any = plan.capacity_limit
  // Xboard 售罄时 capacity_limit 返回文字（如 "Sold out"），且可能 sell=false
  if (typeof cap === 'string' || (plan as any).sell === false) return true
  return cap !== null && cap <= 0
}

// 判断套餐是否即将售罄（与V2Board原版逻辑一致）
const isAlmostSoldOut = (plan: Plan) => {
  return plan.capacity_limit !== null && plan.capacity_limit <= 5 && plan.capacity_limit >= 1
}





// 格式化价格
const formatPrice = (price: number) => {
  if (price === null || price === undefined) return '0.00'
  // V2Board价格以分为单位存储，需要除以100转换为元
  return (price / 100).toFixed(2)
}

// 检查是否有任何价格（包括免费）
const hasAnyPrice = (plan: Plan) => {
  return plan.month_price !== null ||
         plan.quarter_price !== null ||
         plan.half_year_price !== null ||
         plan.year_price !== null ||
         plan.two_year_price !== null ||
         plan.three_year_price !== null ||
         plan.onetime_price !== null
}

// 购买套餐（直接执行，确认已在iOS对话框中完成）
// const purchasePlan = async (plan: Plan, period: string) => {
//   // 转换为API期望的cycle格式
//   const cycleMap = {
//     month: 'month_price',
//     quarter: 'quarter_price',
//     half_year: 'half_year_price',
//     year: 'year_price',
//     two_year: 'two_year_price',
//     three_year: 'three_year_price',
//     onetime: 'onetime_price'
//   }

//   const cycle = cycleMap[period as keyof typeof cycleMap]
//   const priceField = `${period}_price` as keyof Plan
//   const price = plan[priceField] as number

//   // 计算最终价格（考虑优惠券）
//   const finalPrice = couponApplied.value && couponDiscount.value > 0
//     ? Math.max(0, price - couponDiscount.value)
//     : price

//   try {
//     loading.value = true
//     message.loading(`正在创建订单...`)

//     // 创建订单
//     const orderData: CreateOrderRequest = {
//       plan_id: plan.id,
//       period: cycle
//     }

//     // 如果有优惠券代码，添加到订单数据中
//     if (couponCode.value.trim()) {
//       orderData.coupon_code = couponCode.value.trim()
//     }

//     const tradeNo = await apiClient.createOrder(orderData)

//     message.destroyAll()

//     // 如果最终价格为0（包括优惠券导致的0元），自动完成支付
//     if (finalPrice === 0) {
//       message.success(`订单创建成功！订单号: ${tradeNo}`)
//       message.loading('正在激活免费订单...')

//       try {
//         // 对于0元订单，尝试多种支付方式

//         // 方案1: 尝试使用余额支付 (method: 0 通常表示余额)
//         try {
//           await apiClient.checkoutOrder(tradeNo, 0)

//           message.destroyAll()
//           if (couponApplied.value && couponDiscount.value > 0) {
//             message.success('优惠券订单已激活！享受免费服务！')
//           } else {
//             message.success('免费套餐已激活！')
//           }

//           // 刷新用户信息
//           await authStore.fetchUserInfo()
//           // 跳转到仪表板页面
//           router.push('/dashboard')
//           return
//         } catch (balanceError) {
//           // 余额支付失败，尝试其他方式
//         }

//         // 方案2: 获取支付方式列表
//         const paymentMethods = await apiClient.getPaymentMethods()

//         if (paymentMethods && paymentMethods.length > 0) {
//           await apiClient.checkoutOrder(tradeNo, paymentMethods[0].id)

//           message.destroyAll()
//           if (couponApplied.value && couponDiscount.value > 0) {
//             message.success('优惠券订单已激活！享受免费服务！')
//           } else {
//             message.success('免费套餐已激活！')
//           }

//           // 刷新用户信息
//           await authStore.fetchUserInfo()
//           // 跳转到仪表板页面
//           router.push('/dashboard')
//         } else {
//           // 方案3: 提示用户手动处理
//           message.destroyAll()
//           if (couponApplied.value && couponDiscount.value > 0) {
//             message.warning('优惠券订单已创建，请到后台手动激活订单，或联系管理员配置支付方式')
//           } else {
//             message.warning('免费套餐订单已创建，请到后台手动激活订单，或联系管理员配置支付方式')
//           }
//         }
//       } catch (error: any) {
//         message.destroyAll()
//         if (couponApplied.value && couponDiscount.value > 0) {
//           message.error(`优惠券订单激活失败: ${error.response?.data?.message || error.message}`)
//         } else {
//           message.error(`免费套餐激活失败: ${error.response?.data?.message || error.message}`)
//         }
//       }
//     } else {
//       // 付费套餐，直接调用支付处理（订单已在支付方式选择后创建）
//       // 这里的逻辑已经移动到 createOrderAndPay 函数中
//     }

//   } catch (error: any) {
//     message.destroyAll()

//     if (error.response?.status === 500) {
//       message.error(error.response.data?.message || '创建订单失败')
//     } else {
//       message.error('创建订单失败，请稍后重试')
//     }
//   } finally {
//     loading.value = false
//   }
// }

// 选择支付方式（在 await 之前同步预开窗口，彻底规避 Safari 异步 window.open 拦截）
const selectPaymentMethod = async (method: any) => {
  if (payingOrder.value) return

  if (!paymentTradeNo.value) {
    message.error('没有可支付的订单，请重试')
    return
  }

  payingOrder.value = true
  selectedPaymentMethod.value = method
  showPaymentMethodModal.value = false

  // 必须在同步点击回调里预开窗口；移动端会自动返回 null 走当前页跳转
  const preopenedWindow = method.id === 0 ? null : preparePaymentWindow()

  try {
    await processPayment(paymentTradeNo.value, method, preopenedWindow)
  } finally {
    payingOrder.value = false
  }
}



// 处理支付
const processPayment = async (tradeNo: string, method: any, preopenedWindow: Window | null = null) => {
  try {
    // 特殊处理余额支付
    if (method.id === 0) {
      closePreopenedWindow(preopenedWindow)
      message.loading('正在使用余额支付...')

      // 对于余额支付，我们需要先检查后端是否支持直接余额支付
      // 如果不支持，可能需要使用其他方式
      try {
        const paymentResult = await apiClient.checkoutOrder(tradeNo, 0)

        message.destroyAll()

        // 处理余额支付结果
        if (paymentResult.type === -1) {
          message.success('余额支付成功！')
          await authStore.fetchUserInfo()
          router.push('/dashboard')
          return
        } else if (paymentResult.type === 2) {
          // 余额部分支付，需要继续支付剩余金额
          message.success('已使用余额支付部分金额，请选择其他支付方式完成剩余支付')

          const remainingAmount = paymentResult.data || 0
          if (remainingAmount > 0) {
            message.info(`剩余需要支付：¥${(remainingAmount / 100).toFixed(2)}`)

            // 获取其他支付方式（排除余额支付）
            try {
              const methods = await apiClient.getPaymentMethods()
              if (methods && methods.length > 0) {
                paymentAmount.value = remainingAmount
                paymentMethods.value = methods
                showPaymentMethodModal.value = true
                pendingOrderData.value = {
                  plan: pendingOrderData.value?.plan || null,
                  period: pendingOrderData.value?.period || '',
                  originalPrice: pendingOrderData.value?.originalPrice || 0,
                  finalPrice: remainingAmount,
                  couponCode: pendingOrderData.value?.couponCode || ''
                }
              } else {
                message.error('没有其他支付方式可用，请联系管理员')
              }
            } catch (error) {
              message.error('获取支付方式失败，请重试')
            }
          }
          return
        } else {
          message.error('余额支付失败，请尝试其他支付方式')
          return
        }
      } catch (error: any) {
        message.destroyAll()
        message.error(`余额支付失败：${error.response?.data?.message || error.message || '未知错误'}`)
        return
      }
    }

    // 非余额支付的正常处理
    message.loading('正在跳转支付...')

    const paymentResult = await apiClient.checkoutOrder(tradeNo, method.id)

    message.destroyAll()

    // 根据支付类型处理
    if (paymentResult.type === 0) {
      // 二维码支付
      if (!paymentResult.data) {
        closePreopenedWindow(preopenedWindow)
        message.error('二维码URL为空，请重试')
        return
      }

      // 检测是否为移动端或平板端（兼容 iPadOS 13+）
      if (isMobileOrTabletBrowser() || shouldUseMobileLayout()) {
        paymentTradeNo.value = tradeNo
        paymentRedirectUrl.value = paymentResult.data
        paymentRedirectBlocked.value = false
        showPaymentRedirectModal.value = true
        executePaymentRedirect(paymentResult.data, preopenedWindow)
        message.info('正在跳转到支付页面，请完成支付')
      } else {
        closePreopenedWindow(preopenedWindow)
        // 桌面端显示二维码模态框
        paymentQrCode.value = paymentResult.data
        paymentTradeNo.value = tradeNo

        // 获取订单详情以确定实际支付金额
        try {
          const orderDetail = await apiClient.getOrderDetail(tradeNo)
          // 使用订单的实际剩余金额（不需要除以100，formatPrice函数会处理）
          paymentAmount.value = orderDetail.total_amount
        } catch (error) {
          // 如果获取失败，保持当前值
        }

        qrCodeError.value = false
        qrCodeImageUrl.value = '' // 重置图片URL
        showPaymentModal.value = true

        // 异步生成二维码图片
        generateQrCodeUrl(paymentResult.data).then(imageUrl => {
          qrCodeImageUrl.value = imageUrl
        }).catch(() => {
          qrCodeError.value = true
        })

        message.info('请使用支付宝扫描二维码完成支付')
      }

    } else if (paymentResult.type === 1) {
      // 跳转支付（EPay 等）
      if (!paymentResult.data) {
        closePreopenedWindow(preopenedWindow)
        message.error('跳转URL为空，请重试')
        return
      }

      paymentTradeNo.value = tradeNo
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
    } else if (paymentResult.type === -1) {
      closePreopenedWindow(preopenedWindow)
      // 免费订单或余额支付成功
      if (method.id === 0) {
        message.success('余额支付成功！')
      } else {
        message.success('免费订单处理成功')
      }
      // 刷新用户信息
      await authStore.fetchUserInfo()
      // 跳转到仪表板页面
      router.push('/dashboard')
    } else if (paymentResult.type === 2) {
      closePreopenedWindow(preopenedWindow)
      // 余额部分支付，需要继续支付剩余金额
      message.success('已使用余额支付部分金额，请选择其他支付方式完成剩余支付')

      // 获取剩余需要支付的金额
      const remainingAmount = paymentResult.data || 0

      if (remainingAmount > 0) {
        message.info(`剩余需要支付：¥${(remainingAmount / 100).toFixed(2)}`)

        // 获取支付方式并直接弹出选择模态框
        try {
          const methods = await apiClient.getPaymentMethods()
          if (methods && methods.length > 0) {
            // 更新支付金额和订单信息（保持分为单位）
            paymentAmount.value = remainingAmount
            paymentTradeNo.value = tradeNo

            // 直接显示支付方式选择（不包含余额支付）
            paymentMethods.value = methods
            showPaymentMethodModal.value = true
          } else {
            message.error('没有其他支付方式可用，请联系管理员')
          }
        } catch (error) {
          message.error('获取支付方式失败，请重试')
        }
      } else {
        // 余额已完全支付
        message.success('余额支付成功！')
        await authStore.fetchUserInfo()
        router.push('/dashboard')
      }
    } else {
      closePreopenedWindow(preopenedWindow)
      // 其他情况
      if (method.id === 0) {
        // 余额支付的其他情况，可能是余额不足
        message.error('余额支付失败，可能是余额不足')
      } else {
        message.warning(`支付类型未知 (type: ${paymentResult.type})，请检查支付配置`)
      }
    }

  } catch (error: any) {
    closePreopenedWindow(preopenedWindow)
    message.destroyAll()

    const errorMessage = error.response?.data?.message || error.message || '支付失败'
    message.error(`支付失败: ${errorMessage}`)
  }
}

// 生成二维码图片URL（使用本地生成）
const generateQrCodeUrl = async (url: string) => {
  try {
    // 使用本地qrcode库生成base64格式的二维码
    const qrCodeDataUrl = await QRCode.toDataURL(url, {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      },
      errorCorrectionLevel: 'M'
    })
    return qrCodeDataUrl
  } catch (error) {
    // 如果本地生成失败，回退到外部服务
    const encodedUrl = encodeURIComponent(url)
    return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodedUrl}`
  }
}

// 处理二维码加载错误
const handleQrCodeError = () => {
  qrCodeError.value = true
  message.error('二维码生成失败，请尝试点击下方按钮直接打开支付链接')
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
      message.success('支付成功！')
      showPaymentModal.value = false
      showPaymentRedirectModal.value = false

      // 刷新用户信息
      await authStore.fetchUserInfo()
      // 跳转到仪表板页面
      router.push('/dashboard')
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

    const errorMessage = error.response?.data?.message || error.message || '检查支付状态失败'
    message.error(`检查支付状态失败: ${errorMessage}`)
  } finally {
    checkingPaymentStatus.value = false
  }
}



// 格式化流量
const formatTraffic = (transferEnable: number) => {
  if (!transferEnable) return '0GB'

  // V2Board中transfer_enable通常是字节数，需要转换
  // 如果数值很大（>1000000000），说明是字节数，需要转换
  // 如果数值较小（<10000），说明可能已经是GB数值
  if (transferEnable > 1000000000) {
    // 字节数转换
    const gb = transferEnable / (1024 * 1024 * 1024)
    if (gb >= 1024) {
      return `${(gb / 1024).toFixed(1)}TB`
    }
    return `${gb.toFixed(0)}GB`
  } else {
    // 已经是GB数值
    if (transferEnable >= 1024) {
      return `${(transferEnable / 1024).toFixed(1)}TB`
    }
    return `${transferEnable}GB`
  }
}

// 格式化速度
const formatSpeed = (mbps: number) => {
  // 后台存储的已经是Mbps单位，直接显示
  return `${mbps >= 10 ? mbps.toFixed(0) : mbps.toFixed(1)} Mbps`
}

// 获取首个有效价格项（严格判断非 null/undefined，完整支持两年/三年付及 0 元免费套餐）
const getFirstAvailablePrice = (plan: Plan): { period: string; label: string; price: number } | null => {
  const entries: Array<{ period: string; label: string; price: number | null | undefined }> = [
    { period: 'month', label: tString('app.period.month_price'), price: plan.month_price },
    { period: 'quarter', label: tString('app.period.quarter_price'), price: plan.quarter_price },
    { period: 'half_year', label: tString('app.period.half_year_price'), price: plan.half_year_price },
    { period: 'year', label: tString('app.period.year_price'), price: plan.year_price },
    { period: 'two_year', label: tString('app.period.two_year_price'), price: plan.two_year_price },
    { period: 'three_year', label: tString('app.period.three_year_price'), price: plan.three_year_price },
    { period: 'onetime', label: tString('app.period.onetime_price'), price: plan.onetime_price }
  ]
  const found = entries.find(item => item.price !== null && item.price !== undefined)
  return found ? { period: found.period, label: found.label, price: found.price as number } : null
}

// 获取主要价格标签（随卡片选中的付费周期动态联动）
const getMainPriceLabel = (plan: Plan) => {
  return getSelectedPeriodOption(plan)?.label || getFirstAvailablePrice(plan)?.label || tString('app.plans.price')
}

// 获取主要价格值（随卡片选中的付费周期动态联动）
const getMainPriceValue = (plan: Plan) => {
  const active = getSelectedPeriodOption(plan)
  if (!active) return '请联系客服'
  return active.price === 0 ? '免费' : '¥' + formatPrice(active.price)
}

// 打开页内套餐购买弹窗（自动带入当前卡片选中的计费周期）
const openPurchaseModal = (plan: Plan, explicitPeriod?: string) => {
  const chosen = (explicitPeriod || '').trim() || getSelectedPeriodKey(plan)
  if (chosen) {
    initialModalPeriod.value = chosen
  }
  activePurchasePlan.value = plan
  showPurchaseModal.value = true
}

// 处理购买按钮点击
const goToPurchasePage = (plan: Plan, explicitPeriod?: string) => {
  if (getPlanActionMeta(plan).disabled) {
    return
  }

  // Xboard 多订阅模式：购买不同套餐会自动新增独立订阅（不覆盖旧订阅），直接弹出购买窗口展示清晰提示
  if (isXboardBackend()) {
    openPurchaseModal(plan, explicitPeriod)
    return
  }

  // 检查是否是购买其他套餐（不是当前套餐）
  const isCurrent = authStore.user?.plan_id === plan.id
  const hasCurrentPlan = authStore.user?.plan_id && authStore.user?.plan_id > 0

  // 如果用户有当前套餐且购买的不是当前套餐，先显示切换提醒弹窗
  if (hasCurrentPlan && !isCurrent) {
    const active = getSelectedPeriodOption(plan)
    const first = getFirstAvailablePrice(plan)
    const basePrice = active ? active.price : (first ? first.price : 0)

    pendingPurchase.value = {
      plan: plan,
      period: explicitPeriod || active?.key || first?.period || 'month',
      originalPrice: basePrice,
      finalPrice: basePrice,
      couponCode: '',
      couponDiscount: 0
    }

    showPurchaseWarningModal.value = true
    return
  }

  // 直接在当前页弹出购买窗口
  openPurchaseModal(plan, explicitPeriod)
}


// 切换套餐类型
const setPlanType = (type: 'all' | 'regular' | 'onetime') => {
  planType.value = type
}

// 响应式移动端布局检测
const isMobileLayout = ref(typeof window !== 'undefined' ? window.innerWidth <= 768 : false)
const handleViewportResize = () => {
  isMobileLayout.value = window.innerWidth <= 768
}
const shouldUseMobileLayout = () => isMobileLayout.value

onMounted(() => {
  window.addEventListener('resize', handleViewportResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleViewportResize)
})



// 取消购买提醒
const cancelPurchaseWarning = () => {
  showPurchaseWarningModal.value = false
  pendingPurchase.value = null
}

// 确认购买提醒 -> 直接打开页内购买弹窗
const confirmPurchaseWarning = () => {
  if (!pendingPurchase.value) return

  const targetPlan = pendingPurchase.value.plan
  const targetPeriod = pendingPurchase.value.period
  showPurchaseWarningModal.value = false
  pendingPurchase.value = null
  openPurchaseModal(targetPlan, targetPeriod)
}

// 处理购买弹窗提交：创建订单并衔接免费激活 / 余额全额支付 / 第三方支付方式弹窗
const handlePurchaseConfirm = async (payload: PlanPurchaseSubmitPayload) => {
  if (creatingOrder.value) return
  creatingOrder.value = true

  try {
    const orderPayload: {
      plan_id: number
      period: string
      coupon_code?: string
      subscription_id?: number
      purchase_mode?: 'auto' | 'renew' | 'new'
    } = {
      plan_id: payload.plan.id,
      period: payload.cycle,
      purchase_mode: payload.purchaseMode
    }
    if (payload.couponCode) {
      orderPayload.coupon_code = payload.couponCode
    }
    if (payload.purchaseMode === 'renew' && payload.subscriptionId) {
      orderPayload.subscription_id = payload.subscriptionId
    }

    const isNewPurchase = payload.purchaseMode !== 'renew'
    const tradeNo = await apiClient.createOrder(orderPayload)

    if (isNewPurchase) {
      markPendingNewSubPurchase(authStore.user?.id ?? authStore.user?.email, {
        tradeNo,
        planName: payload.plan.name,
        prevSubIds: userActiveSubscriptions.value.map(s => Number(s.id))
      })
    }

    // 免费订单（0元套餐或优惠券全额抵扣）
    if (payload.finalPrice === 0) {
      try {
        await apiClient.checkoutOrder(tradeNo, 0)
        showPurchaseModal.value = false
        message.success(payload.couponCode ? '优惠券订单已激活！' : '免费套餐已激活！')
        await Promise.all([
          authStore.fetchUserInfo(),
          apiClient.getSubscribe().then(sub => { userSubscribeInfo.value = sub }).catch(() => {})
        ])
        if (isNewPurchase) {
          router.push('/dashboard')
        }
        return
      } catch {
        const methods = await apiClient.getPaymentMethods()
        if (methods && methods.length > 0) {
          await apiClient.checkoutOrder(tradeNo, methods[0].id)
          showPurchaseModal.value = false
          message.success(payload.couponCode ? '优惠券订单已激活！' : '免费套餐已激活！')
          await Promise.all([
            authStore.fetchUserInfo(),
            apiClient.getSubscribe().then(sub => { userSubscribeInfo.value = sub }).catch(() => {})
          ])
          if (isNewPurchase) {
            router.push('/dashboard')
          }
          return
        }
        showPurchaseModal.value = false
        message.warning('订单已创建，请联系管理员或前往订单页处理')
        return
      }
    }

    // 付费订单：查询后端订单详情以确认余额抵扣与实际应付金额
    const orderDetail = await apiClient.getOrderDetail(tradeNo)
    const balanceUsed = orderDetail.balance_amount || 0
    const payableAmount = orderDetail.total_amount ?? payload.finalPrice

    if (balanceUsed > 0 && payableAmount === 0) {
      await apiClient.checkoutOrder(tradeNo, 0)
      showPurchaseModal.value = false
      message.success(`余额支付成功！已使用余额 ¥${formatMoney(balanceUsed)}`)
      await Promise.all([
        authStore.fetchUserInfo(),
        apiClient.getSubscribe().then(sub => { userSubscribeInfo.value = sub }).catch(() => {})
      ])
      if (isNewPurchase) {
        router.push('/dashboard')
      }
      return
    }

    if (balanceUsed > 0 && payableAmount > 0) {
      message.info(`已使用余额抵扣 ¥${formatMoney(balanceUsed)}，剩余需支付 ¥${formatMoney(payableAmount)}`)
    }

    // 获取支付方式并无缝切换到支付方式选择弹窗
    const methods = await apiClient.getPaymentMethods()
    if (!methods || methods.length === 0) {
      showPurchaseModal.value = false
      message.error(tString('app.payment.noMethods'))
      return
    }

    paymentAmount.value = payableAmount
    paymentTradeNo.value = tradeNo
    paymentMethods.value = methods
    pendingOrderData.value = {
      plan: payload.plan,
      period: payload.period,
      originalPrice: payload.originalPrice,
      finalPrice: payableAmount,
      couponCode: payload.couponCode
    }

    showPurchaseModal.value = false
    showPaymentMethodModal.value = true
  } catch (error: any) {
    const errorMsg = error?.response?.data?.message || error?.message || '创建订单失败，请重试'
    if (isUnpaidOrderConflictError(errorMsg)) {
      showPurchaseModal.value = false
      unpaidConflictMessage.value = errorMsg
      showUnpaidConflictModal.value = true
    } else {
      message.error(errorMsg)
    }
  } finally {
    creatingOrder.value = false
  }
}

// 格式化金额
const formatMoney = (amount?: number) => {
  if (!amount) return '0.00'
  return (amount / 100).toFixed(2)
}


// 处理确认购买（内部功能，已删除）
// const handleConfirmPurchase = async () => {
//   if (!confirmModalData.value.plan || !confirmModalData.value.period) return

//   showConfirmModal.value = false

//   // 如果是免费订单，直接创建订单并激活
//   if (confirmModalData.value.finalPrice === 0) {
//     await purchasePlan(confirmModalData.value.plan, confirmModalData.value.period)
//     return
//   }

//   // 付费订单：直接创建订单，V2Board后端会自动处理余额

//   // 直接创建订单，让V2Board后端自动处理余额
//   try {
//     message.loading('正在创建订单...')

//     // 转换为API期望的cycle格式
//     const cycleMap = {
//       month: 'month_price',
//       quarter: 'quarter_price',
//       half_year: 'half_year_price',
//       year: 'year_price',
//       two_year: 'two_year_price',
//       three_year: 'three_year_price',
//       onetime: 'onetime_price'
//     }

//     const cycle = cycleMap[confirmModalData.value.period as keyof typeof cycleMap]
//     if (!cycle) {
//       message.destroyAll()
//       message.error('无效的订阅周期')
//       return
//     }

//     const createOrderRequest: CreateOrderRequest = {
//       plan_id: confirmModalData.value.plan.id,
//       period: cycle
//     }

//     // 如果有优惠券代码，添加到订单数据中
//     if (confirmModalData.value.couponCode.trim()) {
//       createOrderRequest.coupon_code = confirmModalData.value.couponCode.trim()
//     }

//     const tradeNo = await apiClient.createOrder(createOrderRequest)

//     message.destroyAll()

//     // 获取订单详情，检查V2Board自动处理的余额使用情况
//     try {
//       const orderDetail = await apiClient.getOrderDetail(tradeNo)

//       if ((orderDetail.balance_amount || 0) > 0 && orderDetail.total_amount === 0) {
//         // 余额完全支付，但需要调用支付接口完成订单
//         message.loading('正在完成余额支付...')

//         try {
//           // 调用支付接口完成0元订单
//           await apiClient.checkoutOrder(tradeNo, 0)

//           message.destroyAll()
//           message.success(`余额支付成功！已使用余额 ¥${((orderDetail.balance_amount || 0) / 100).toFixed(2)}`)
//           await authStore.fetchUserInfo()
//           router.push('/dashboard')
//           return
//         } catch (error) {
//           message.destroyAll()
//           message.error('余额支付失败，请重试')
//           return
//         }
//       } else if ((orderDetail.balance_amount || 0) > 0 && orderDetail.total_amount > 0) {
//         // 使用了部分余额，还需要支付剩余金额
//         message.success(`已使用余额支付 ¥${((orderDetail.balance_amount || 0) / 100).toFixed(2)}，剩余需要支付：¥${(orderDetail.total_amount / 100).toFixed(2)}`)

//         // 获取支付方式并直接弹出选择模态框，使用同一个订单继续支付
//         try {
//           const methods = await apiClient.getPaymentMethods()
//           if (methods && methods.length > 0) {
//             // 设置支付信息，使用同一个订单号（保持分为单位）
//             paymentAmount.value = orderDetail.total_amount
//             paymentTradeNo.value = tradeNo
//             currentOrderTradeNo.value = tradeNo

//             // 显示支付方式选择，支付剩余金额
//             paymentMethods.value = methods
//             showPaymentMethodModal.value = true
//             return
//           } else {
//             message.error('没有可用的支付方式，请联系管理员')
//             return
//           }
//         } catch (error) {
//           message.error('获取支付方式失败，请重试')
//           return
//         }
//       } else {
//         // 没有使用余额，需要正常支付
//         message.success(`订单创建成功！订单号: ${tradeNo}`)

//         // 获取支付方式并显示选择
//         try {
//           const methods = await apiClient.getPaymentMethods()
//           if (methods && methods.length > 0) {
//             paymentAmount.value = orderDetail.total_amount
//             paymentTradeNo.value = tradeNo
//             currentOrderTradeNo.value = tradeNo

//             paymentMethods.value = methods
//             showPaymentMethodModal.value = true
//             return
//           } else {
//             message.error('没有可用的支付方式，请联系管理员')
//             return
//           }
//         } catch (error) {
//           message.error('获取支付方式失败，请重试')
//           return
//         }
//       }
//     } catch (error) {
//       message.error('获取订单详情失败，请重试')
//       return
//     }

//   } catch (error: any) {
//     message.destroyAll()
//     message.error(`创建订单失败: ${error.response?.data?.message || error.message}`)
//   }
// }


// 优惠券相关功能（已删除）
// const applyCoupon = async () => {
//   if (!couponCode.value.trim()) return

//   applyingCoupon.value = true
//   try {
//     // 调用API验证优惠券
//     const planId = selectedPlan.value?.id
//     const couponData = await apiClient.checkCoupon(couponCode.value.trim(), planId)

//     // 保存优惠券信息
//     couponInfo.value = couponData
//     couponApplied.value = true

//     // 计算折扣金额
//     if (selectedPeriod.value) {
//       const originalPrice = getSelectedPrice()
//       if (couponData.type === 1) {
//         // 固定金额折扣
//         couponDiscount.value = couponData.value
//       } else if (couponData.type === 2) {
//         // 百分比折扣
//         couponDiscount.value = Math.floor(originalPrice * couponData.value / 100)
//       }
//     }

//     message.success(`优惠券"${couponData.name}"验证成功！`)
//   } catch (error: any) {
//     couponApplied.value = false
//     couponInfo.value = null
//     couponDiscount.value = 0

//     // 显示具体的错误信息
//     const errorMsg = error.response?.data?.message || error.message || '优惠券验证失败'
//     message.error(errorMsg)
//   } finally {
//     applyingCoupon.value = false
//   }
// }

// 获取选中的价格
// const getSelectedPrice = () => {
//   if (!selectedPlan.value || !selectedPeriod.value) return 0

//   switch (selectedPeriod.value) {
//     case 'month':
//       return selectedPlan.value.month_price || 0
//     case 'quarter':
//       return selectedPlan.value.quarter_price || 0
//     case 'half_year':
//       return selectedPlan.value.half_year_price || 0
//     case 'year':
//       return selectedPlan.value.year_price || 0
//     case 'two_year':
//       return selectedPlan.value.two_year_price || 0
//     case 'three_year':
//       return selectedPlan.value.three_year_price || 0
//     case 'onetime':
//       return selectedPlan.value.onetime_price || 0
//     default:
//       return 0
//   }
// }

// 计算最终价格（应用优惠券后）
// const calculateFinalPrice = (originalPrice: number) => {
//   if (couponApplied.value && couponDiscount.value > 0) {
//     const finalPrice = Math.max(0, originalPrice - couponDiscount.value)
//     return finalPrice
//   }
//   return originalPrice
// }
</script>

<style scoped>
/* 防止布局偏移 */
* {
  box-sizing: border-box;
}
.plans-container {
  width: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
  background: transparent;
  position: relative;
  overflow: visible;
}

.unpaid-conflict-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 14px;
  line-height: 1.6;
  color: #1e293b;
}

.unpaid-conflict-body.is-mobile {
  padding: 16px 18px 20px;
}

.unpaid-conflict-body p {
  margin: 0;
}

.unpaid-conflict-tip {
  font-size: 13px;
  color: #64748b;
}

:global(html.dark) .unpaid-conflict-body {
  color: #f1f5f9;
}

:global(html.dark) .unpaid-conflict-tip {
  color: #94a3b8;
}

.content {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 0;
  background: transparent;
}

.content-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  max-width: 100%;
  margin: 0 auto;
  width: 100%;
  padding: 0;
}





/* 购买提醒模态框样式 */
.purchase-warning-content {
  padding: 0;
}

.warning-text {
  line-height: 1.7;
  font-size: 15px;
}

.warning-text p {
  margin: 0 0 16px 0;
  color: #2c3e50;
}

.warning-text p:last-child {
  margin-bottom: 0;
}

.warning-text strong {
  color: #e74c3c;
  font-weight: 600;
}

.warning-list {
  margin: 16px 0;
  padding-left: 0;
  list-style: none;
}

.warning-list li {
  position: relative;
  margin-bottom: 10px;
  padding-left: 24px;
  color: #34495e;
  font-size: 14px;
  line-height: 1.5;
}

.warning-list li::before {
  content: '⚠️';
  position: absolute;
  left: 0;
  top: 0;
  font-size: 14px;
}

.warning-tip {
  font-size: 13px;
  color: #7f8c8d;
  font-style: italic;
  background: #f8f9fa;
  padding: 12px;
  border-radius: 8px;
  border-left: 4px solid #f39c12;
  margin-top: 16px;
}

/* 套餐对比样式 */
.plan-comparison {
  margin-bottom: 20px;
  padding: 20px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-radius: 16px;
  border: 1px solid #dee2e6;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.plan-comparison h4 {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 700;
  color: #2c3e50;
  display: flex;
  align-items: center;
  gap: 8px;
}

.plan-comparison h4::before {
  content: '';
  display: inline-block;
  width: 20px;
  height: 20px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='%232c3e50'%3E%3Cpath fill-rule='evenodd' d='M10 2a1 1 0 011 1v1.323l3.954 1.582 1.599-.8a1 1 0 01.894 1.79l-1.233.616 1.738 5.42a1 1 0 01-.285 1.05A3.989 3.989 0 0115 14a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.715-5.349L11 7.618V16a1 1 0 11-2 0V7.618L6.237 6.582l1.715 5.349a1 1 0 01-.285 1.05A3.989 3.989 0 015 14a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.738-5.42-1.233-.617a1 1 0 01.894-1.788l1.599.799L9 4.323V3a1 1 0 011-1zm-5 8.274l-.818 2.552c.25.112.526.174.818.174.292 0 .569-.062.818-.174L5 10.274zm10 0l-.818 2.552c.25.112.526.174.818.174.292 0 .569-.062.818-.174L15 10.274z' clip-rule='evenodd'/%3E%3C/svg%3E");
  background-size: contain;
  background-repeat: no-repeat;
}

.comparison-container {
  display: flex;
  align-items: center;
  gap: 16px;
}

.plan-column {
  flex: 1;
  background: white;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  border: 2px solid transparent;
  transition: all 0.3s ease;
}

.plan-column.current {
  border-color: #28a745;
  background: linear-gradient(135deg, #f8fff8 0%, #e8f5e8 100%);
}

.plan-column.new {
  border-color: #007AFF;
  background: linear-gradient(135deg, #f0f8ff 0%, #e6f3ff 100%);
}

.column-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.column-title {
  font-size: 14px;
  font-weight: 600;
  color: #495057;
}

.status-badge {
  font-size: 11px;
  padding: 4px 8px;
  border-radius: 12px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 4px;
}

.status-icon {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
}

.status-badge.current {
  background: rgba(40, 167, 69, 0.1);
  color: #28a745;
}

.status-badge.new {
  background: rgba(0, 122, 255, 0.1);
  color: #007AFF;
}

.plan-info .plan-name {
  font-size: 16px;
  font-weight: 700;
  margin-bottom: 12px;
  color: #2c3e50;
}

.plan-specs {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.spec-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 0;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  font-size: 14px;
}

.spec-item:last-child {
  border-bottom: none;
}

.spec-label {
  color: #6c757d;
  font-weight: 500;
}

.spec-value {
  font-weight: 600;
  color: #2c3e50;
}

.spec-value.price {
  color: #e74c3c;
  font-weight: 700;
  font-size: 15px;
}

.arrow-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.arrow-icon {
  width: 24px;
  height: 24px;
  color: #6c757d;
}

.arrow-icon.mobile {
  width: 20px;
  height: 20px;
}

.arrow-text {
  font-size: 12px;
  color: #6c757d;
  font-weight: 500;
}

/* 移动端对比样式 */
.plan-comparison.mobile {
  padding: 16px;
}

.comparison-container.mobile {
  flex-direction: column;
  gap: 12px;
}

.comparison-container.mobile .plan-column {
  width: 100%;
}

.comparison-container.mobile .plan-specs {
  flex-direction: row;
  flex-wrap: wrap;
  gap: 8px;
}

.comparison-container.mobile .spec-item {
  background: rgba(0, 0, 0, 0.03);
  padding: 6px 10px;
  border-radius: 8px;
  border-bottom: none;
  font-size: 13px;
  flex: none;
}

.comparison-container.mobile .spec-item.price {
  background: rgba(231, 76, 60, 0.1);
  color: #e74c3c;
  font-weight: 700;
}



.purchase-summary {
  margin-top: 24px;
  padding: 20px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-radius: 12px;
  border: 1px solid #dee2e6;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.purchase-summary h4 {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 700;
  color: #2c3e50;
  display: flex;
  align-items: center;
  gap: 8px;
}

.purchase-summary h4::before {
  content: '📋';
  font-size: 16px;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding: 8px 0;
  font-size: 14px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

.summary-item:last-child {
  margin-bottom: 0;
  border-bottom: none;
}

.summary-item .label {
  color: #6c757d;
  font-weight: 500;
}

.summary-item .value {
  font-weight: 600;
  color: #2c3e50;
}

.summary-item .price {
  color: #e74c3c;
  font-weight: 700;
  font-size: 16px;
}

.summary-item .original-price {
  color: #dc3545;
  text-decoration: line-through;
}

.summary-item .final-price {
  color: #27ae60;
  font-weight: 700;
  font-size: 16px;
}

/* 移动端购买提醒样式 */
.mobile-warning-content {
  padding: 16px 18px 20px;
}

.mobile-sheet-footer-actions {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  gap: 10px;
}

.mobile-payment-banner {
  margin-bottom: 14px;
}

:global(html.dark) .mobile-payment-method {
  background: rgba(30, 41, 59, 0.72);
  border-color: rgba(148, 163, 184, 0.14);
}

:global(html.dark) .mobile-method-name {
  color: #f1f5f9;
}

:global(html.dark) .mobile-method-desc {
  color: #94a3b8;
}

.mobile-warning-content .purchase-summary {
  margin: 20px 0;
  padding: 16px;
}

.mobile-warning-content .mobile-actions {
  display: flex;
  gap: 24px !important;
  margin-top: 24px;
  justify-content: center;
  align-items: center;
}

.mobile-btn {
  flex: 1;
  padding: 14px 20px;
  border: none;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.mobile-btn.secondary {
  background: #f8f9fa;
  color: #6c757d;
  border: 1px solid #dee2e6;
}

.mobile-btn.secondary:hover {
  background: #e9ecef;
  color: #495057;
}

.mobile-btn.primary {
  background: #007AFF;
  color: white;
  box-shadow: 0 2px 8px rgba(0, 122, 255, 0.3);
}

.mobile-btn.primary:hover {
  background: #0056CC;
  box-shadow: 0 4px 12px rgba(0, 122, 255, 0.4);
}

.plans-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-items: stretch;
  gap: 24px;
  width: 100%;
  margin: 0 auto;
  padding: 0;
}

.plans-grid.is-count-1 {
  grid-template-columns: minmax(0, 420px);
  justify-content: center;
}

.plans-grid.is-count-2 {
  grid-template-columns: repeat(2, minmax(0, 400px));
  justify-content: center;
}

.plans-grid.is-count-3 {
  grid-template-columns: repeat(3, minmax(0, 420px));
  justify-content: center;
}

/* 4 个（或 8 个）套餐在桌面宽屏下 4 列一字排开，避免 3+1 孤立折行 */
.plans-grid.is-cols-4 {
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 20px;
}

@media (min-width: 1200px) {
  .plans-grid.is-cols-4 .plan-card {
    min-height: 390px;
  }

  .plans-grid.is-cols-4 .plan-header {
    padding: 20px 20px 16px;
  }

  .plans-grid.is-cols-4 .plan-title-section {
    gap: 10px;
  }

  .plans-grid.is-cols-4 .plan-name {
    font-size: 19px;
    min-width: 0;
  }

  .plans-grid.is-cols-4 .plan-badges {
    flex-shrink: 0;
  }

  .plans-grid.is-cols-4 .plan-pricing {
    padding: 18px 20px 16px;
  }

  .plans-grid.is-cols-4 .price-value {
    font-size: 28px;
  }

  .plans-grid.is-cols-4 .plan-features {
    padding: 0 20px 16px;
  }

  .plans-grid.is-cols-4 .plan-spec-cell {
    padding: 2px 8px;
  }

  .plans-grid.is-cols-4 .plan-spec-value {
    font-size: 14px;
  }

  .plans-grid.is-cols-4 .plan-description {
    margin: 0 20px 18px;
  }

  .plans-grid.is-cols-4 .plan-action {
    padding: 0 20px 20px;
  }
}

.plan-card-wrapper {
  position: relative;
  width: 100%;
  min-width: 0;
  display: flex;
}

/* 中等屏幕自适应：4 个套餐切为 2x2 对称方阵，其余 5+ 套餐切为 2 列 */
@media (min-width: 769px) and (max-width: 1199px) {
  .plans-grid,
  .plans-grid.is-cols-4,
  .plans-grid.is-count-many {
    grid-template-columns: repeat(2, minmax(0, 420px));
    justify-content: center;
    gap: 20px;
  }

  .plans-grid.is-count-1 {
    grid-template-columns: minmax(0, 420px);
  }

  .plans-grid.is-count-2 {
    grid-template-columns: repeat(2, minmax(0, 400px));
  }

  .plans-grid.is-count-3 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 18px;
  }
}

@media (min-width: 769px) and (max-width: 960px) {
  .plans-grid.is-count-3 {
    grid-template-columns: repeat(2, minmax(0, 400px));
    justify-content: center;
  }
}

/* 移动端统一单列满宽 */
@media (max-width: 768px) {
  .plans-grid,
  .plans-grid.is-count-1,
  .plans-grid.is-count-2,
  .plans-grid.is-count-3,
  .plans-grid.is-cols-4,
  .plans-grid.is-count-many {
    grid-template-columns: minmax(0, 1fr);
    justify-content: stretch;
    gap: 16px;
  }
}

.plan-card {
  width: 100%;
  height: 100%;
  background: #ffffff;
  border-radius: 20px;
  border: 1px solid rgba(15, 23, 42, 0.06);
  padding: 0;
  transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
  position: relative;
  box-shadow:
    0 1px 3px rgba(15, 23, 42, 0.04),
    0 6px 18px rgba(15, 23, 42, 0.04);
  overflow: hidden;
  min-height: 420px;
  display: flex;
  flex-direction: column;
}

.plan-card:hover {
  transform: translateY(-3px);
  border-color: rgba(13, 148, 136, 0.28);
  box-shadow:
    0 4px 12px rgba(15, 23, 42, 0.06),
    0 14px 32px rgba(13, 148, 136, 0.12);
}

.plan-card.is-featured {
  border: 1.5px solid rgba(13, 148, 136, 0.45);
  box-shadow:
    0 18px 40px -14px rgba(13, 148, 136, 0.24),
    0 0 0 1px rgba(16, 185, 129, 0.14);
  transform: translateY(-4px);
}

.plan-card.is-featured:hover {
  transform: translateY(-6px);
  border-color: rgba(13, 148, 136, 0.65);
  box-shadow:
    0 22px 46px -14px rgba(13, 148, 136, 0.30),
    0 0 0 1px rgba(16, 185, 129, 0.2);
}

.plan-hot-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 9px 18px;
  background: linear-gradient(90deg, #0f766e 0%, #0d9488 55%, #10b981 100%);
  color: #ffffff;
  font-size: 12.5px;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.plan-hot-banner-left {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.plan-hot-flame {
  color: #fde047;
  flex-shrink: 0;
  filter: drop-shadow(0 1px 3px rgba(250, 204, 21, 0.45));
}

.plan-hot-title {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.plan-hot-tag {
  display: inline-flex;
  align-items: center;
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  color: #fffbeb;
  background: rgba(255, 255, 255, 0.18);
  border: 1px solid rgba(255, 255, 255, 0.28);
  white-space: nowrap;
  flex-shrink: 0;
}

.plan-card.is-featured .plan-header {
  background: linear-gradient(180deg, rgba(16, 185, 129, 0.07) 0%, rgba(255, 255, 255, 0) 100%);
  padding-top: 20px;
}

/* 套餐头部区域 */
.plan-header {
  padding: 24px 24px 20px;
  border-bottom: 0.5px solid rgba(0, 0, 0, 0.05);
}

.plan-title-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.plan-name {
  font-size: 22px;
  font-weight: 700;
  color: #1D1D1F;
  margin: 0;
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.plan-traffic-badge {
  display: inline-flex;
  align-items: center;
  padding: 5px 10px;
  background: rgba(13, 148, 136, 0.10);
  border: 1px solid rgba(13, 148, 136, 0.22);
  border-radius: 999px;
  color: #0f766e;
  font-size: 13px;
  font-weight: 650;
  line-height: 1.2;
  letter-spacing: 0.01em;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

/* 价格展示区域 */
.plan-pricing {
  padding: 20px 24px 18px;
  text-align: center;
}

.mobile-plan-expand-btn,
.mobile-plan-brief {
  display: none;
}

.plan-collapsible-body {
  flex: 1;
  display: flex;
  flex-direction: column;
}

@media (max-width: 768px) {
  .plan-card {
    min-height: 0;
    height: auto;
    border-radius: 18px;
    transform: none !important;
  }

  .plan-summary-trigger {
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }

  .plan-hot-banner {
    padding: 7px 16px;
    font-size: 12px;
    cursor: pointer;
  }

  .plan-card.is-featured .plan-header,
  .plan-header {
    padding: 16px 16px 10px;
    border-bottom: none;
  }

  .plan-name {
    font-size: 17.5px;
  }

  .plan-traffic-badge {
    padding: 3px 9px;
    font-size: 12px;
  }

  .plan-pricing {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 2px 16px 12px;
    text-align: left;
  }

  .price-main {
    justify-content: flex-start;
    gap: 6px;
  }

  .price-value {
    font-size: 26px;
  }

  .price-period {
    font-size: 13.5px;
  }

  .mobile-plan-expand-btn {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;
    padding: 5px 11px;
    border-radius: 999px;
    border: 1px solid rgba(13, 148, 136, 0.22);
    background: rgba(13, 148, 136, 0.08);
    color: #0f766e;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .mobile-plan-chevron {
    transition: transform 0.24s ease;
  }

  .mobile-plan-chevron.is-rotated {
    transform: rotate(180deg);
  }

  .mobile-plan-brief {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    margin: 0 16px 14px;
    padding-top: 10px;
    border-top: 1px dashed rgba(15, 23, 42, 0.08);
    font-size: 12px;
    color: #64748b;
  }

  .mobile-brief-item {
    font-weight: 500;
    color: #475569;
  }

  .mobile-brief-sep {
    color: #cbd5e1;
  }

  .plan-collapsible-body {
    display: none;
  }

  .plan-card.is-mobile-expanded .plan-collapsible-body {
    display: flex;
    padding-top: 14px;
    border-top: 1px solid rgba(15, 23, 42, 0.06);
  }

  .plan-card.is-mobile-expanded .mobile-plan-brief {
    display: none;
  }

  .plan-features {
    padding: 0 16px 14px;
  }

  .plan-description {
    margin: 0 16px 16px;
  }

  .plan-action {
    padding: 0 16px 16px;
  }
}

.price-main-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.price-main {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 8px;
}

.price-active-promo,
.price-active-promo.is-hot {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1.35;
  color: #0f766e;
  background: rgba(13, 148, 136, 0.09);
  border: 1px solid rgba(13, 148, 136, 0.18);
  font-variant-numeric: tabular-nums;
}

/* 卡片内快捷周期切换按钮行 */
.plan-period-switcher {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
  padding: 0 18px 12px;
}

.plans-grid.is-cols-4 .plan-period-switcher {
  padding: 0 14px 10px;
  gap: 5px;
}

.period-switch-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 6px 10px;
  border-radius: 10px;
  border: 1px solid rgba(15, 23, 42, 0.10);
  background: #f8fafc;
  color: #475569;
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1.2;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.18s ease;
  appearance: none;
  -webkit-appearance: none;
}

.plans-grid.is-cols-4 .period-switch-btn {
  padding: 5px 8px;
  font-size: 12px;
}

.period-switch-btn:hover:not(.is-active) {
  border-color: rgba(13, 148, 136, 0.36);
  background: #f0fdfa;
  color: #0f766e;
}

.period-switch-btn.is-active,
.period-switch-btn.is-hot.is-active {
  background: linear-gradient(135deg, #0f766e 0%, #0d9488 100%);
  border-color: #0d9488;
  color: #ffffff;
  box-shadow: 0 4px 12px -4px rgba(13, 148, 136, 0.45);
}

.period-switch-badge {
  display: inline-flex;
  align-items: center;
  padding: 1px 5px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: 0.01em;
}

.period-switch-badge.is-recommend,
.period-switch-badge.is-hot {
  background: rgba(13, 148, 136, 0.12);
  color: #0f766e;
}

.period-switch-btn.is-active .period-switch-badge {
  background: rgba(255, 255, 255, 0.22);
  color: #ffffff;
}

/* 常驻长周期省钱宣传标语条 */
.plan-promo-strip {
  margin: 0 18px 14px;
  padding: 9px 11px;
  border-radius: 12px;
  background: rgba(240, 253, 250, 0.78);
  border: 1px solid rgba(13, 148, 136, 0.18);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.plans-grid.is-cols-4 .plan-promo-strip {
  margin: 0 14px 12px;
  padding: 8px 9px;
}

.plan-promo-header {
  display: flex;
  align-items: center;
  gap: 6px;
}

.plan-promo-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #0d9488;
  flex-shrink: 0;
}

.plan-promo-headline {
  font-size: 11px;
  font-weight: 700;
  color: #0f766e;
  letter-spacing: 0.02em;
}

.plan-promo-items {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.plan-promo-item,
.plan-promo-item.is-hot {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 6px 9px;
  border-radius: 8px;
  border: 1px solid rgba(15, 23, 42, 0.07);
  background: rgba(255, 255, 255, 0.86);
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

.plan-promo-item:hover:not(.is-active),
.plan-promo-item.is-hot:hover:not(.is-active) {
  background: #ffffff;
  border-color: rgba(13, 148, 136, 0.34);
  color: #0f766e;
}

.plan-promo-item.is-active,
.plan-promo-item.is-hot.is-active {
  background: linear-gradient(135deg, rgba(13, 148, 136, 0.14) 0%, rgba(16, 185, 129, 0.08) 100%);
  border-color: #0d9488;
  color: #0f766e;
  font-weight: 700;
  box-shadow: 0 3px 10px -3px rgba(13, 148, 136, 0.32);
}

.promo-item-main {
  flex: 1;
  min-width: 0;
}

.promo-item-tag {
  flex-shrink: 0;
  padding: 1px 6px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 700;
  background: rgba(13, 148, 136, 0.11);
  color: #0f766e;
  transition: all 0.16s ease;
}

.plan-promo-item.is-active .promo-item-tag,
.plan-promo-item.is-hot.is-active .promo-item-tag {
  background: #0d9488;
  color: #ffffff;
}

@media (max-width: 768px) {
  .price-main-wrap {
    align-items: flex-start;
  }

  .plan-period-switcher {
    justify-content: flex-start;
    padding: 0 16px 10px;
  }

  .plan-promo-strip {
    margin: 0 16px 12px;
  }
}

:global(html.dark) .price-active-promo,
:global(html.dark) .price-active-promo.is-hot {
  color: #5eead4;
  background: rgba(20, 184, 166, 0.14);
  border-color: rgba(45, 212, 191, 0.28);
}

:global(html.dark) .period-switch-btn {
  background: rgba(30, 41, 59, 0.76);
  border-color: rgba(148, 163, 184, 0.18);
  color: #cbd5e1;
}

:global(html.dark) .period-switch-btn:hover:not(.is-active) {
  background: rgba(20, 184, 166, 0.14);
  border-color: rgba(45, 212, 191, 0.38);
  color: #5eead4;
}

:global(html.dark) .period-switch-badge.is-recommend,
:global(html.dark) .period-switch-badge.is-hot {
  background: rgba(45, 212, 191, 0.16);
  color: #5eead4;
}

:global(html.dark) .period-switch-btn.is-active .period-switch-badge {
  background: rgba(255, 255, 255, 0.22);
  color: #ffffff;
}

:global(html.dark) .plan-promo-strip {
  background: rgba(13, 148, 136, 0.10);
  border-color: rgba(45, 212, 191, 0.22);
}

:global(html.dark) .plan-promo-dot {
  background: #2dd4bf;
}

:global(html.dark) .plan-promo-headline {
  color: #5eead4;
}

:global(html.dark) .plan-promo-item,
:global(html.dark) .plan-promo-item.is-hot {
  background: rgba(15, 23, 42, 0.64);
  border-color: rgba(148, 163, 184, 0.14);
  color: #e2e8f0;
}

:global(html.dark) .plan-promo-item:hover:not(.is-active),
:global(html.dark) .plan-promo-item.is-hot:hover:not(.is-active) {
  background: rgba(15, 23, 42, 0.88);
  border-color: rgba(45, 212, 191, 0.38);
  color: #5eead4;
}

:global(html.dark) .plan-promo-item.is-active,
:global(html.dark) .plan-promo-item.is-hot.is-active {
  background: linear-gradient(135deg, rgba(20, 184, 166, 0.24) 0%, rgba(16, 185, 129, 0.14) 100%);
  border-color: #2dd4bf;
  color: #5eead4;
  box-shadow: 0 3px 12px -3px rgba(20, 184, 166, 0.4);
}

:global(html.dark) .promo-item-tag {
  background: rgba(45, 212, 191, 0.16);
  color: #5eead4;
}

:global(html.dark) .plan-promo-item.is-active .promo-item-tag,
:global(html.dark) .plan-promo-item.is-hot.is-active .promo-item-tag {
  background: #14b8a6;
  color: #042f2e;
}

.price-value {
  font-size: 34px;
  font-weight: 750;
  background: linear-gradient(135deg, #0f172a 0%, #0f766e 68%, #10b981 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  letter-spacing: -0.03em;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.price-period {
  font-size: 15px;
  font-weight: 500;
  color: #64748b;
  margin-left: 2px;
}

/* 规格参数条（一体化双栏设计） */
.plan-features {
  padding: 0 24px 18px;
}

.plan-specs-strip {
  display: grid;
  grid-template-columns: 1fr 1fr;
  background: #f8faf9;
  border: 1px solid rgba(15, 23, 42, 0.06);
  border-radius: 12px;
  padding: 12px 0;
}

.plan-spec-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 2px 12px;
  min-width: 0;
}

.plan-spec-cell + .plan-spec-cell {
  border-left: 1px solid rgba(15, 23, 42, 0.07);
}

.plan-spec-meta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  color: #64748b;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.2;
}

.plan-spec-icon {
  width: 14px;
  height: 14px;
  color: #64748b;
  flex-shrink: 0;
}

.plan-spec-label {
  white-space: nowrap;
}

.plan-spec-value {
  font-size: 15px;
  font-weight: 600;
  color: #0f172a;
  line-height: 1.25;
  letter-spacing: -0.01em;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.plan-spec-value.is-accent {
  color: #0d9488;
}

/* ==================== 顶部七号星球核心网络权益条 & 底部保障条 ==================== */
.plans-highlights-bar {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 14px;
}

.highlight-pill {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px 16px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.88);
  border: 1px solid rgba(15, 23, 42, 0.06);
  box-shadow: 0 6px 20px -14px rgba(15, 23, 42, 0.12);
}

.highlight-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  flex-shrink: 0;
}

.highlight-pill.is-tone-1 .highlight-dot { background: #0284c7; box-shadow: 0 0 8px rgba(2, 132, 199, 0.45); }
.highlight-pill.is-tone-2 .highlight-dot { background: #0d9488; box-shadow: 0 0 8px rgba(13, 148, 136, 0.45); }
.highlight-pill.is-tone-3 .highlight-dot { background: #10b981; box-shadow: 0 0 8px rgba(16, 185, 129, 0.45); }
.highlight-pill.is-tone-4 .highlight-dot { background: #f59e0b; box-shadow: 0 0 8px rgba(245, 158, 11, 0.45); }

.highlight-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.highlight-title {
  font-size: 13px;
  font-weight: 650;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.highlight-desc {
  font-size: 11.5px;
  color: #64748b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.plans-assurance-strip {
  margin-top: 28px;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  padding: 18px 20px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.78);
  border: 1px solid rgba(15, 23, 42, 0.06);
}

.assurance-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.assurance-check {
  width: 22px;
  height: 22px;
  border-radius: 8px;
  background: rgba(13, 148, 136, 0.11);
  color: #0d9488;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 1px;
}

.assurance-check svg {
  width: 13px;
  height: 13px;
}

.assurance-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.assurance-title {
  font-size: 13px;
  font-weight: 650;
  color: #0f172a;
}

.assurance-desc {
  font-size: 12px;
  color: #64748b;
  line-height: 1.45;
}

@media (max-width: 1080px) {
  .plans-highlights-bar,
  .plans-assurance-strip {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .plans-highlights-bar {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    margin-bottom: 16px;
  }

  .highlight-pill {
    padding: 10px 11px;
    gap: 8px;
    border-radius: 13px;
  }

  .highlight-title {
    font-size: 12px;
  }

  .highlight-desc {
    font-size: 10.5px;
  }

  .plans-assurance-strip {
    grid-template-columns: 1fr;
    gap: 10px;
    padding: 14px 16px;
  }
}

.indicator-dot {
  width: 8px;
  height: 8px;
  background: #34c759;
  border-radius: 50%;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% { opacity: 1; }
  50% { opacity: 0.5; }
  100% { opacity: 1; }
}

.indicator-text {
  font-size: 13px;
  color: #34c759;
  font-weight: 600;
}





/* 套餐介绍区域（由 PlanContentRenderer 按内容类型决定是否带浅玉外框，避免富文本卡片双层套壳） */
.plan-description {
  flex: 1;
  display: flex;
  flex-direction: column;
  margin: 0 24px 20px;
  padding: 0;
  background: transparent;
  border: none;
}

.description-content {
  font-size: 13.5px;
  line-height: 1.55;
  color: #475569;
  text-align: left;
}

.description-content p {
  margin: 0 0 10px 0;
}

.description-content p:last-child {
  margin-bottom: 0;
}

.description-content ul, .description-content ol {
  margin: 10px 0;
  padding-left: 18px;
}

.description-content li {
  margin: 6px 0;
}

.description-content strong {
  color: #1D1D1F;
  font-weight: 600;
}

.description-content em {
  color: #007AFF;
  font-style: normal;
  font-weight: 500;
}

/* 购买按钮区域 */
.plan-action {
  margin-top: auto;
  padding: 0 24px 24px;
}

.subscribe-button {
  width: 100%;
  padding: 16px 24px;
  background: linear-gradient(135deg, #007AFF 0%, #5AC8FA 100%);
  border: none;
  border-radius: 14px;
  color: white;
  font-size: 17px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  box-shadow:
    0 4px 16px rgba(0, 122, 255, 0.25),
    0 1px 3px rgba(0, 122, 255, 0.15),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
  position: relative;
  overflow: hidden;
}

.subscribe-button::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.subscribe-button:hover::before {
  opacity: 1;
}

.subscribe-button:hover {
  transform: translateY(-2px);
  box-shadow:
    0 8px 24px rgba(0, 122, 255, 0.35),
    0 2px 6px rgba(0, 122, 255, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.3);
}

.subscribe-button:active {
  transform: translateY(-1px);
  box-shadow:
    0 4px 16px rgba(0, 122, 255, 0.25),
    0 1px 3px rgba(0, 122, 255, 0.15);
}

.subscribe-button.current-plan-button {
  background: linear-gradient(135deg, #34C759 0%, #30D158 100%);
  box-shadow:
    0 4px 16px rgba(52, 199, 89, 0.25),
    0 1px 3px rgba(52, 199, 89, 0.15),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
}

.subscribe-button.current-plan-button:hover {
  box-shadow:
    0 8px 24px rgba(52, 199, 89, 0.35),
    0 2px 6px rgba(52, 199, 89, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.3);
}

/* 当前套餐不可续费时的样式 */
.subscribe-button.current-plan-button:disabled {
  background: linear-gradient(135deg, #8E8E93 0%, #AEAEB2 100%);
  box-shadow:
    0 2px 8px rgba(142, 142, 147, 0.15),
    0 1px 3px rgba(142, 142, 147, 0.1);
  cursor: not-allowed;
}

.subscribe-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1) !important;
}

/* iOS风格模态框样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.4);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.purchase-modal-ios {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  max-width: 500px;
  width: 100%;
  max-height: 80vh;
  overflow-y: auto;
  position: relative;
}

.modal-header {
  padding: 20px 20px 16px;
  display: flex;
  align-items: flex-start;
  gap: 16px;
  border-bottom: 1px solid rgba(142, 142, 147, 0.2);
}

.modal-close-btn {
  width: 32px;
  height: 32px;
  background: rgba(142, 142, 147, 0.1);
  border: 1px solid rgba(142, 142, 147, 0.2);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  color: #8e8e93;
  flex-shrink: 0;
}

.modal-close-btn:hover {
  background: rgba(142, 142, 147, 0.15);
  border-color: rgba(142, 142, 147, 0.3);
}

.modal-title {
  flex: 1;
}

.modal-title h3 {
  margin: 0 0 4px 0;
  font-size: 20px;
  font-weight: 700;
  color: #1d1d1f;
}

.modal-title p {
  margin: 0;
  font-size: 14px;
  color: #8e8e93;
  font-weight: 500;
}

.plan-info-card {
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  border-bottom: 1px solid rgba(142, 142, 147, 0.2);
}

.plan-icon-large {
  width: 60px;
  height: 60px;
  background: linear-gradient(135deg, #007AFF 0%, #5856D6 100%);
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 24px;
  font-weight: 700;
  box-shadow: 0 4px 16px rgba(0, 122, 255, 0.3);
  flex-shrink: 0;
}

.plan-details h4 {
  margin: 0 0 8px 0;
  font-size: 18px;
  font-weight: 700;
  color: #1d1d1f;
}

.plan-specs {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.spec-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
}

.spec-label {
  color: #8e8e93;
  font-weight: 500;
}

.spec-value {
  color: #1d1d1f;
  font-weight: 600;
}

/* 优惠券部分 */
.coupon-section {
  padding: 20px;
  border-bottom: 1px solid rgba(142, 142, 147, 0.2);
}

.coupon-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 16px;
  font-weight: 600;
  color: #1d1d1f;
}

.coupon-input-group {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}

.coupon-input {
  flex: 1;
  padding: 12px 16px;
  border: 1px solid rgba(142, 142, 147, 0.3);
  border-radius: 12px;
  font-size: 14px;
  background: rgba(255, 255, 255, 0.8);
  transition: all 0.2s ease;
}

.coupon-input:focus {
  outline: none;
  border-color: #007AFF;
  background: white;
}

.coupon-input:disabled {
  background: rgba(142, 142, 147, 0.1);
  color: #8e8e93;
}

.coupon-apply-btn {
  padding: 12px 20px;
  background: #007AFF;
  border: none;
  border-radius: 12px;
  color: white;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.coupon-apply-btn:hover:not(:disabled) {
  background: #0056CC;
}

.coupon-apply-btn:disabled {
  background: rgba(142, 142, 147, 0.3);
  cursor: not-allowed;
}

.coupon-success {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: rgba(52, 199, 89, 0.1);
  border: 1px solid rgba(52, 199, 89, 0.2);
  border-radius: 8px;
  color: #34C759;
  font-size: 13px;
  font-weight: 500;
}

/* 购买选项 */
.purchase-options-ios {
  padding: 20px;
  border-bottom: 1px solid rgba(142, 142, 147, 0.2);
}

.purchase-options-ios h4 {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 600;
  color: #1d1d1f;
}

.selection-hint {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: rgba(255, 149, 0, 0.1);
  border: 1px solid rgba(255, 149, 0, 0.2);
  border-radius: 8px;
  color: #FF9500;
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 16px;
}

.options-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.option-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  border: 2px solid rgba(142, 142, 147, 0.2);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
}

.option-item:hover {
  border-color: rgba(0, 122, 255, 0.3);
  background: rgba(0, 122, 255, 0.05);
}

.option-item.selected {
  border-color: #007AFF;
  background: rgba(0, 122, 255, 0.1);
}

.option-item.recommended {
  border-color: #34C759;
  background: rgba(52, 199, 89, 0.05);
}

.option-item.recommended.selected {
  border-color: #34C759;
  background: rgba(52, 199, 89, 0.1);
}

.recommended-badge {
  position: absolute;
  top: -8px;
  left: 16px;
  background: #34C759;
  color: white;
  font-size: 10px;
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 6px;
}

.option-info {
  flex: 1;
}

.option-period {
  font-size: 16px;
  font-weight: 600;
  color: #1d1d1f;
  margin-bottom: 2px;
}

.option-desc {
  font-size: 13px;
  color: #8e8e93;
  font-weight: 500;
}

.option-pricing {
  text-align: right;
}

.original-price {
  font-size: 12px;
  color: #8e8e93;
  text-decoration: line-through;
  margin-bottom: 2px;
}

.final-price {
  font-size: 16px;
  font-weight: 700;
  color: #1d1d1f;
}

.option-radio {
  width: 20px;
  height: 20px;
  border: 2px solid rgba(142, 142, 147, 0.3);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.option-item.selected .option-radio {
  border-color: #007AFF;
}

.option-item.recommended.selected .option-radio {
  border-color: #34C759;
}

.radio-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: transparent;
  transition: all 0.2s ease;
}

.radio-dot.active {
  background: #007AFF;
}

.option-item.recommended .radio-dot.active {
  background: #34C759;
}

/* 价格汇总 */
.price-summary {
  padding: 20px;
  border-bottom: 1px solid rgba(142, 142, 147, 0.2);
}

.summary-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-size: 14px;
}

.summary-row:last-child {
  margin-bottom: 0;
}

.summary-row.discount {
  color: #FF3B30;
}

.summary-row.total {
  font-size: 16px;
  font-weight: 700;
  color: #1d1d1f;
  margin-top: 8px;
}

.summary-divider {
  height: 1px;
  background: rgba(142, 142, 147, 0.2);
  margin: 12px 0;
}

.coupon-note {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: rgba(0, 122, 255, 0.1);
  border: 1px solid rgba(0, 122, 255, 0.2);
  border-radius: 8px;
  color: #007AFF;
  font-size: 12px;
  font-weight: 500;
  margin-top: 12px;
}

.summary-row.total.free {
  color: #34C759;
  font-weight: 700;
}

.free-notice {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: rgba(52, 199, 89, 0.1);
  border: 1px solid rgba(52, 199, 89, 0.2);
  border-radius: 8px;
  color: #34C759;
  font-size: 12px;
  font-weight: 500;
  margin-top: 12px;
}



/* 操作按钮 */
.modal-actions {
  padding: 20px;
  display: flex;
  gap: 24px !important;
  justify-content: center;
  align-items: center;
}

.cancel-btn {
  flex: 1;
  padding: 14px 20px;
  background: rgba(142, 142, 147, 0.1);
  border: 1px solid rgba(142, 142, 147, 0.2);
  border-radius: 12px;
  color: #8e8e93;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.cancel-btn:hover {
  background: rgba(142, 142, 147, 0.15);
  border-color: rgba(142, 142, 147, 0.3);
}

.confirm-btn {
  flex: 2;
  padding: 14px 20px;
  background: #007AFF;
  border: none;
  border-radius: 12px;
  color: white;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 4px 12px rgba(0, 122, 255, 0.3);
}

.confirm-btn:hover:not(:disabled) {
  background: #0056CC;
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(0, 122, 255, 0.4);
}

.confirm-btn:disabled {
  background: rgba(142, 142, 147, 0.3);
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.confirm-btn.loading {
  background: rgba(0, 122, 255, 0.7);
  cursor: not-allowed;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .modal-overlay {
    padding: 10px;
  }

  .purchase-modal-ios {
    max-height: 90vh;
  }

  .plan-info-card {
    flex-direction: column;
    text-align: center;
  }

  .plan-specs {
    width: 100%;
  }

  .spec-item {
    justify-content: center;
    gap: 8px;
  }

  .option-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .option-pricing {
    text-align: left;
    width: 100%;
  }

  .option-radio {
    position: absolute;
    top: 16px;
    right: 16px;
  }

  /* 移动端规格参数条适配 */
  .plan-specs-strip {
    padding: 10px 0;
  }

  .plan-spec-cell {
    padding: 2px 8px;
    gap: 4px;
  }

  .plan-spec-meta {
    font-size: 11.5px;
  }

  .plan-spec-value {
    font-size: 14px;
  }
}

.modal-plan-info {
  margin-bottom: 24px;
}

.purchase-options h4 {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

.options-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 12px;
  margin-bottom: 24px;
}

.purchase-option {
  padding: 16px;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.purchase-option:hover {
  border-color: #3b82f6;
  background-color: #f8fafc;
}

.purchase-option.selected {
  border-color: #3b82f6;
  background-color: #eff6ff;
}

.purchase-option.onetime-option {
  border-color: #f59e0b;
}

.purchase-option.onetime-option:hover,
.purchase-option.onetime-option.selected {
  border-color: #d97706;
  background-color: #fffbeb;
}

.option-period {
  font-size: 14px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 4px;
}

.option-price {
  font-size: 18px;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 4px;
}

.option-desc {
  font-size: 12px;
  color: #6b7280;
}

.modal-plan-description {
  margin-top: 24px;
}

.plan-content-html {
  font-size: 14px;
  line-height: 1.6;
  color: #6b7280;
}

.plan-content-html ul,
.plan-content-html ol {
  margin: 8px 0;
  padding-left: 20px;
}

.plan-content-html li {
  margin: 4px 0;
}

.loading-state,
.empty-state {
  flex: 1;
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 280px;
}

/* 支付方式列表样式 */
.payment-amount-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 0 20px 14px;
  padding: 12px 16px;
  background: #f0f7f5;
  border: 1px solid rgba(41, 135, 115, 0.16);
  border-radius: 10px;
}

.payment-amount-label {
  font-size: 13.5px;
  font-weight: 500;
  color: #475569;
}

.payment-amount-value {
  font-size: 18px;
  font-weight: 700;
  color: #1f6b5b;
  font-variant-numeric: tabular-nums;
}

.payment-methods-list {
  padding: 0 20px 16px;
}

.payment-method-item {
  display: flex;
  align-items: center;
  padding: 16px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid rgba(142, 142, 147, 0.2);
  margin-bottom: 12px;
}

.payment-method-item:hover {
  background: rgba(0, 122, 255, 0.1);
  border-color: rgba(0, 122, 255, 0.3);
  transform: translateY(-1px);
}

.method-icon {
  flex-shrink: 0;
  margin-right: 16px;
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(142, 142, 147, 0.1);
  overflow: hidden;
}

.method-icon-img {
  width: 26px;
  height: 26px;
  object-fit: contain;
  display: block;
}

.method-info {
  flex: 1;
}

.method-name {
  font-size: 16px;
  font-weight: 600;
  color: #1d1d1f;
  margin-bottom: 4px;
}

.method-desc {
  font-size: 14px;
  color: #8e8e93;
}

.method-arrow {
  flex-shrink: 0;
  color: #8e8e93;
}

/* 支付信息样式 */
.payment-info {
  padding: 20px;
  border-bottom: 1px solid rgba(142, 142, 147, 0.2);
}

.payment-amount {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.amount-label {
  color: #666;
  font-size: 14px;
}

.amount-value {
  color: #ff6b6b;
  font-size: 24px;
  font-weight: 700;
}

.payment-order {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.order-label {
  color: #666;
  font-size: 14px;
}

.order-value {
  color: #333;
  font-size: 14px;
  font-family: monospace;
}

/* 二维码样式 */
.qrcode-container {
  padding: 30px;
  text-align: center;
}

.qrcode-wrapper {
  display: inline-block;
  padding: 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.qrcode-image {
  width: 200px;
  height: 200px;
  display: block;
}

.qrcode-error {
  width: 200px;
  height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f5f5;
  color: #999;
  border-radius: 8px;
}

.qrcode-loading {
  width: 200px;
  height: 200px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg,
    rgba(102, 201, 179, 0.1) 0%,
    rgba(240, 253, 250, 0.8) 100%);
  color: #66c9b3;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
}

.qrcode-tip {
  color: #666;
  font-size: 14px;
  margin: 0;
}

/* 二维码备用方案样式 */
.qrcode-fallback {
  margin-top: 20px;
  text-align: center;
}

.fallback-text {
  font-size: 12px;
  color: #999;
  margin: 0 0 10px 0;
}

.payment-url-btn {
  padding: 8px 16px;
  background: #1890ff;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.payment-url-btn:hover {
  background: #40a9ff;
}

.retry-btn {
  display: block;
  margin: 10px auto 0;
  padding: 6px 12px;
  background: #52c41a;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.retry-btn:hover {
  background: #73d13d;
}

/* 支付状态样式 */
.payment-status {
  padding: 0 20px 20px;
  text-align: center;
}

.status-checking {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #1890ff;
  font-size: 14px;
}

.loading-icon {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* 模态框按钮 */
.modal-btn {
  flex: 1;
  padding: 14px 24px;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  letter-spacing: 0.5px;
  min-height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
  min-width: 120px;
}

.modal-btn.primary {
  background: #007AFF;
  color: white;
  font-weight: 700;
  box-shadow: 0 2px 8px rgba(0, 122, 255, 0.3);
}

.modal-btn.primary:hover {
  background: #0056CC;
  box-shadow: 0 4px 12px rgba(0, 122, 255, 0.4);
  transform: translateY(-1px);
}

.modal-btn.secondary {
  background: rgba(142, 142, 147, 0.1);
  color: #1d1d1f;
  font-weight: 600;
  border: 1px solid rgba(142, 142, 147, 0.2);
}

.modal-btn.secondary:hover {
  background: rgba(142, 142, 147, 0.2);
  border-color: rgba(142, 142, 147, 0.3);
}

/* 移动端支付方式样式 */
.mobile-payment-methods {
  padding: 16px 24px;
}

.mobile-payment-method {
  display: flex;
  align-items: center;
  padding: 16px 20px;
  background: #f8f9fa;
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-bottom: 12px;
  border: 1px solid rgba(0, 0, 0, 0.04);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.mobile-payment-method:last-child {
  margin-bottom: 0;
}

.mobile-payment-method:active {
  background: #e8f4fd;
  border-color: rgba(0, 122, 255, 0.2);
  transform: scale(0.98);
}

.mobile-method-icon {
  flex-shrink: 0;
  margin-right: 16px;
  width: 52px;
  height: 52px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(142, 142, 147, 0.1);
  overflow: hidden;
}

.mobile-method-icon-img {
  width: 32px;
  height: 32px;
  object-fit: contain;
  display: block;
}

.mobile-method-info {
  flex: 1;
}

.mobile-method-name {
  font-size: 17px;
  font-weight: 600;
  color: #1d1d1f;
  margin-bottom: 4px;
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'PingFang SC', sans-serif;
}

.mobile-method-desc {
  font-size: 15px;
  color: #8e8e93;
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'PingFang SC', sans-serif;
}

.mobile-method-check {
  flex-shrink: 0;
  color: #8e8e93;
}

/* 移动端购买模态框 - 使用通用样式，只定义特殊布局 */
.mobile-purchase-content {
  padding: 0 24px 24px;
}

/* 套餐类型筛选器样式 - 紧凑分段胶囊控件 */
.plan-type-filter {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24px;
  padding: 0;
}

.plan-type-tabs {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  background: #edf2f0;
  border: 1px solid rgba(15, 23, 42, 0.06);
  border-radius: 12px;
  position: relative;
}

.plan-type-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 8px 16px;
  border: 1px solid transparent;
  border-radius: 9px;
  background: transparent;
  color: #5b6d68;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.25;
  white-space: nowrap;
  outline: none;
  box-shadow: none;
  transition: background-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
  appearance: none;
  -webkit-appearance: none;
}

.plan-type-button:hover:not(.plan-type-active) {
  color: #1f2937;
  background: rgba(255, 255, 255, 0.55);
}

.plan-type-button.plan-type-active {
  color: #1f6b5b;
  font-weight: 600;
  background: #ffffff;
  border-color: rgba(41, 135, 115, 0.16);
  box-shadow:
    0 1px 3px rgba(15, 23, 42, 0.08),
    0 1px 2px rgba(41, 135, 115, 0.06);
}

.plan-type-label {
  font-weight: inherit;
  line-height: 1.2;
}

.plan-type-badge {
  background: rgba(15, 23, 42, 0.06);
  color: #64748b;
  padding: 0 7px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  min-width: 20px;
  height: 19px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
  transition: background-color 0.2s ease, color 0.2s ease;
}

.plan-type-button:hover:not(.plan-type-active) .plan-type-badge {
  background: rgba(15, 23, 42, 0.08);
  color: #334155;
}

.plan-type-button.plan-type-active .plan-type-badge {
  background: rgba(41, 135, 115, 0.12);
  color: #1f6b5b;
}

@media (max-width: 768px) {
  .plan-type-filter {
    margin-bottom: 18px;
  }

  .plan-type-tabs {
    display: flex;
    width: 100%;
  }

  .plan-type-button {
    flex: 1;
    padding: 8px 10px;
    font-size: 13px;
    gap: 5px;
  }
}

/* 禁用状态的购买按钮 */
.purchase-button.disabled-button {
  background: #f5f5f5 !important;
  color: #999 !important;
  cursor: not-allowed !important;
  border-color: #e5e5e5 !important;
}

.purchase-button.disabled-button:hover {
  background: #f5f5f5 !important;
  color: #999 !important;
  transform: none !important;
}
</style>
