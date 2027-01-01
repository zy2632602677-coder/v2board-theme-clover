<template>
  <div class="dashboard-page">
    <div class="dashboard-content">
      <!-- 全局加载状态：统一等待首屏数据就绪后再整体呈现，避免顶部提醒条先于主体跳出 -->
      <div v-if="loading" class="loading-state">
        <n-spin size="large">
          <template #description>{{ tString('app.dashboard.loadingData') }}</template>
        </n-spin>
      </div>

      <!-- 首屏整体内容（顶部提醒条 + 下方主布局同帧呈现） -->
      <template v-else>
        <!-- 流量使用率提醒 -->
        <div v-if="showTrafficAlert" class="traffic-usage-alert">
          <div class="alert-content">
            <div class="alert-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <path d="M8 14s1.5 2 4 2 4-2 4-2"/>
                <line x1="9" y1="9" x2="9.01" y2="9"/>
                <line x1="15" y1="9" x2="15.01" y2="9"/>
              </svg>
            </div>
            <div class="alert-info">
              <div class="alert-title">{{ tString('app.dashboard.trafficAlertTitle') }}</div>
              <div class="alert-details">
                <span class="traffic-usage">{{ tString('app.dashboard.trafficAlertMsg', { percent: trafficPercentage }) }}</span>
                <span v-if="canResetTraffic" class="reset-link" @click="openPrimarySubDetailModal">
                  <strong>{{ tString('app.dashboard.resetUsedTraffic') }}</strong>
                </span>
              </div>
            </div>
            <div class="alert-actions">
              <n-button quaternary size="small" @click="dismissTrafficAlert">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </n-button>
            </div>
          </div>
        </div>

        <!-- 未支付订单提醒 -->
        <div v-if="unpaidOrder" class="unpaid-order-alert">
          <div class="alert-content">
            <div class="alert-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
            </div>
            <div class="alert-info">
              <div class="alert-title">{{ tString('app.dashboard.unpaidOrderTitle') }}</div>
              <div class="alert-details">
                <span class="order-plan">{{ unpaidOrder.plan?.name || tString('app.dashboard.planOrder') }}</span>
                <span class="order-period">{{ getPeriodText(unpaidOrder.period) }}</span>
                <span class="order-amount">¥{{ formatMoney(unpaidOrder.total_amount) }}</span>
              </div>
            </div>
            <div class="alert-actions">
              <AppButton variant="primary" size="sm" @click="goToPayment">
                {{ tString('app.dashboard.payNow') }}
              </AppButton>
              <n-button quaternary size="small" @click="dismissAlert">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </n-button>
            </div>
          </div>
        </div>

        <!-- 永久网站入口防失联提示卡片 -->
        <div v-if="permanentEntry.enabled" class="permanent-entry-card">
          <div class="permanent-entry-left">
            <div class="permanent-entry-icon" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <line x1="2" y1="12" x2="22" y2="12"/>
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
              </svg>
            </div>
            <div class="permanent-entry-info">
              <div class="permanent-entry-title-row">
                <span class="permanent-entry-title">永久网站入口</span>
                <span class="permanent-entry-badge">防失联 · 建议收藏</span>
                <code class="permanent-entry-domain">{{ permanentEntry.domain }}</code>
              </div>
              <div class="permanent-entry-desc">
                <span class="permanent-entry-hint-desktop">请按 <kbd>Ctrl + D</kbd> 或添加到浏览器书签；</span>
                <span class="permanent-entry-hint-mobile">建议添加到主屏幕或浏览器书签；</span>
                若当前域名无法访问，可通过 <strong>{{ permanentEntry.url }}</strong> 自动测速进入最快线路
              </div>
            </div>
          </div>
          <div class="permanent-entry-actions">
            <button type="button" class="permanent-guide-btn" @click="openManualGuideModal">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
              <span>{{ guideCopy.guideTrigger }}</span>
            </button>
            <AppButton variant="secondary" size="sm" @click="copyPermanentEntry">
              复制地址
            </AppButton>
            <a
              class="permanent-entry-link"
              :href="permanentEntry.url"
              target="_blank"
              rel="noopener noreferrer"
            >
              打开导航页
            </a>
          </div>
        </div>

        <!-- 主要布局 -->
        <div class="main-layout" :class="{ 'is-ios-visitor': visitorPlatform === 'ios' }">
        <!-- 左列 -->
        <div class="left-column">
          <!-- 移动端精简账户概览触发条（桌面端隐藏，点击弹出完整账户概览） -->
          <button
            type="button"
            class="mobile-account-trigger"
            @click="openMobileAccountModal"
            :aria-label="tString('app.dashboard.accountOverview')"
          >
            <div class="mobile-account-trigger__icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
            </div>
            <div class="mobile-account-trigger__main">
              <div class="mobile-account-trigger__top">
                <span class="mobile-account-trigger__title">
                  {{ subscribeInfo?.plan?.name || authStore.user?.email || tString('app.dashboard.userFallback') }}
                </span>
                <span
                  class="mobile-account-trigger__badge"
                  :class="{
                    'is-expired': isSubscriptionExpired,
                    'is-empty': !subscribeInfo?.plan
                  }"
                >
                  {{ subscribeInfo?.plan ? formatExpireDays(effectiveExpiredAt) : tString('app.dashboard.noSubscription') }}
                </span>
              </div>
              <div class="mobile-account-trigger__sub">
                <span>{{ tString('app.dashboard.myWallet') }} ¥{{ formatMoney((authStore.user?.balance || 0) + (authStore.user?.commission_balance || 0)) }}</span>
                <span class="mobile-account-trigger__dot" aria-hidden="true">·</span>
                <span>{{ tString('app.dashboard.usedTraffic') }} {{ Math.round(trafficPercentage) }}%</span>
              </div>
            </div>
            <div class="mobile-account-trigger__action">
              <span>{{ tString('app.dashboard.accountOverview') }}</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="9 18 15 12 9 6"/>
              </svg>
            </div>
          </button>

          <!-- 移动端多订阅栏（轻点胶囊打开详情与操作弹窗，头部仅保留全局操作） -->
          <div v-if="allDashboardSubs.length > 0" class="mobile-multi-sub-bar">
            <div class="mobile-multi-sub-head">
              <div class="mobile-multi-sub-title-group">
                <span>我的订阅</span>
                <span
                  class="multi-sub-count-pill"
                  :class="{ 'is-full': activeDashboardSubs.length >= maxDashboardSubs }"
                >
                  {{ activeDashboardSubs.length }} / {{ maxDashboardSubs }}
                </span>
              </div>
              <div class="mobile-multi-sub-head-actions">
                <button
                  type="button"
                  class="mobile-multi-sub-mini-btn"
                  :disabled="resettingSubLink"
                  @click="handleResetSelectedSubLink"
                >
                  {{ resettingSubLink ? '重置中...' : '重置链接' }}
                </button>
                <button
                  v-if="activeDashboardSubs.length < maxDashboardSubs"
                  type="button"
                  class="mobile-multi-sub-mini-btn is-accent"
                  @click="$router.push('/plans')"
                >
                  + 新增
                </button>
              </div>
            </div>
            <div v-if="activeDashboardSubs.length > 0" class="mobile-multi-sub-pills">
              <button
                v-for="(sub, idx) in activeDashboardSubs"
                :key="sub.id"
                type="button"
                class="mobile-multi-sub-pill"
                :class="{ 'is-primary': sub.is_primary }"
                @click="openDetailSubModal(sub, `订阅 ${idx + 1}`)"
              >
                <div class="mobile-multi-sub-pill__main">
                  <div class="mobile-multi-sub-pill__top">
                    <span class="mobile-multi-sub-slot">订阅{{ idx + 1 }}</span>
                    <span class="mobile-multi-sub-name">{{ sub.plan?.name || sub.plan_name || ('套餐#' + sub.plan_id) }}</span>
                  </div>
                  <div class="mobile-multi-sub-pill__meta">
                    <span>剩余 {{ formatTrafficShort(Math.max(0, (sub.transfer_enable || 0) - ((sub.u || 0) + (sub.d || 0)))) }}</span>
                    <span>·</span>
                    <span>{{ sub.billing_type === 'onetime' ? '长期有效' : formatExpireDays(sub.expired_at) }}</span>
                  </div>
                </div>
                <div class="mobile-multi-sub-pill__right">
                  <em v-if="sub.is_primary" class="multi-sub-default-tag">生效中</em>
                  <em v-else class="mobile-sub-standby-tag">备用</em>
                  <svg class="mobile-multi-sub-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </div>
              </button>
            </div>
            <div v-if="historicalDashboardSubs.length > 0" class="mobile-multi-sub-history-wrap">
              <button
                type="button"
                class="multi-sub-history-toggle"
                @click="showExpiredSubs = !showExpiredSubs"
              >
                {{ showExpiredSubs ? '收起历史订阅' : `历史订阅 (${historicalDashboardSubs.length})` }}
              </button>
              <div v-if="showExpiredSubs" class="mobile-multi-sub-pills is-history">
                <button
                  v-for="sub in historicalDashboardSubs"
                  :key="sub.id"
                  type="button"
                  class="mobile-multi-sub-pill is-history-pill"
                  @click="openDetailSubModal(sub, '历史订阅')"
                >
                  <div class="mobile-multi-sub-pill__main">
                    <div class="mobile-multi-sub-pill__top">
                      <span class="mobile-multi-sub-name">{{ sub.plan?.name || sub.plan_name || ('套餐#' + sub.plan_id) }}</span>
                    </div>
                  </div>
                  <div class="mobile-multi-sub-pill__right">
                    <em class="mobile-history-status-tag">{{ sub.status === 'exhausted' ? '已耗尽' : '已过期' }}</em>
                    <svg class="mobile-multi-sub-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </div>
                </button>
              </div>
            </div>
          </div>

          <!-- 移动端首屏快速获取订阅卡片（紧贴账户条下方，零滑动即可复制或导入客户端） -->
          <div class="mobile-quick-sub-card" :class="{ 'is-guide-highlight': guideHighlightActive }">
            <template v-if="subscribeInfo?.subscribe_url">
              <div class="mobile-quick-sub-head">
                <span class="mobile-quick-sub-icon" aria-hidden="true">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M4 11a9 9 0 0 1 9 9"/>
                    <path d="M4 4a16 16 0 0 1 16 16"/>
                    <circle cx="5" cy="19" r="1.5" fill="currentColor"/>
                  </svg>
                </span>
                <div class="mobile-quick-sub-copy">
                  <div class="mobile-quick-sub-title">
                    <span class="method-step-badge is-secondary is-mobile-inline">{{ guideCopy.method2Short }}</span>
                    <span>{{ tString('app.dashboard.subscriptionLinks') }}</span>
                    <span v-if="visitorPlatform === 'ios'" class="mobile-quick-sub-ios-tag">Nextin 一键导入</span>
                  </div>
                  <div class="mobile-quick-sub-desc">{{ trendCopy.universalDesc }}</div>
                </div>
                <div class="mobile-quick-sub-head-btns">
                  <button type="button" class="mobile-quick-docs-btn" @click="router.push('/docs')">
                    {{ guideCopy.docsShort }}
                  </button>
                  <button type="button" class="mobile-quick-guide-btn" @click="openManualGuideModal">
                    {{ guideCopy.guideShort }}
                  </button>
                </div>
              </div>
              <div class="mobile-quick-sub-actions">
                <button type="button" class="mobile-quick-sub-primary" :disabled="copyingUniversalDirect" @click="copyUniversalDirect">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </svg>
                  <span>{{ copyingUniversalDirect ? '刷新中…' : trendCopy.copyUrl }}</span>
                </button>
                <button type="button" class="mobile-quick-sub-secondary" @click="openMobileSubLinksModal">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <rect x="3" y="3" width="7" height="7" rx="1" />
                    <rect x="14" y="3" width="7" height="7" rx="1" />
                    <rect x="3" y="14" width="7" height="7" rx="1" />
                    <path d="M14 14h3v3h-3zM17 17h4M17 21h4M14 21h1" />
                  </svg>
                  <span>{{ tString('app.subscription.oneClickImport') }}</span>
                </button>
              </div>
              <div class="sub-campus-net-notice is-compact" role="note">
                <svg class="sub-campus-net-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
                <span>{{ trendCopy.campusNetNotice }}</span>
              </div>
            </template>
            <template v-else>
              <div class="mobile-quick-sub-empty">
                <div class="mobile-quick-sub-copy">
                  <div class="mobile-quick-sub-title">{{ tString('app.dashboard.noSubscription') }}</div>
                  <div class="mobile-quick-sub-desc">{{ hubCopy.emptyNodesHint }}</div>
                </div>
                <button type="button" class="mobile-quick-sub-primary" @click="$router.push('/plans')">
                  {{ tString('app.dashboard.buySubscriptionNow') }}
                </button>
              </div>
            </template>
          </div>

          <!-- 用户信息大卡片（桌面端精简一屏形态：合并原三联钱包卡为单行余额条，去掉与多订阅重复的4格元数据条） -->
          <div class="user-card-container">
            <div class="user-hero-top">
              <div class="user-identity">
                <div class="user-greeting-row">
                  <div class="user-email-wrapper" @click="copyEmail" :title="tString('app.dashboard.clickCopyEmail')">
                    <div class="user-email-main">{{ formatEmailDisplay(authStore.user?.email || tString('app.dashboard.userFallback')) }}</div>
                    <div class="user-email-domain" v-if="authStore.user?.email">{{ getEmailDomain(authStore.user.email) }}</div>
                    <div class="copy-hint">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                      </svg>
                    </div>
                  </div>
                  <div class="user-badges">
                    <div class="user-status-badge verified">
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                        <polyline points="22,4 12,14.01 9,11.01"/>
                      </svg>
                      {{ tString('app.dashboard.verified') }}
                    </div>
                    <div class="user-status-badge member" v-if="subscribeInfo?.plan">
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                      </svg>
                      {{ tString('app.dashboard.member') }}
                    </div>
                  </div>
                </div>

                <!-- 合并后的紧凑资产条（余额 / 佣金 + 充值按钮） -->
                <div class="compact-wallet-strip">
                  <div class="compact-wallet-item">
                    <span class="compact-wallet-label">{{ tString('app.dashboard.accountBalance') }}</span>
                    <strong class="compact-wallet-val">¥{{ formatMoney(authStore.user?.balance) }}</strong>
                  </div>
                  <span class="compact-wallet-sep" aria-hidden="true"></span>
                  <div class="compact-wallet-item">
                    <span class="compact-wallet-label">{{ tString('app.dashboard.commissionBalance') }}</span>
                    <strong class="compact-wallet-val">¥{{ formatMoney(authStore.user?.commission_balance) }}</strong>
                  </div>
                  <button
                    v-if="isRechargeEnabled"
                    type="button"
                    class="compact-wallet-recharge-btn"
                    @click="showRechargeModal = true"
                  >
                    {{ tString('app.dashboard.recharge') }}
                  </button>
                  <button
                    v-if="!subscribeInfo?.plan"
                    type="button"
                    class="hero-buy-btn is-inline"
                    @click="$router.push('/plans')"
                  >
                    {{ tString('app.dashboard.buySubscriptionNow') }}
                  </button>
                </div>
              </div>
            </div>

            <!-- 多订阅切换栏（悬停虚化显示点击操作，单订阅操作统一进入弹窗，外部仅保留全局操作） -->
            <div v-if="allDashboardSubs.length > 0" class="multi-sub-bar">
              <div class="multi-sub-bar-head">
                <div class="multi-sub-bar-title">
                  <span>我的订阅</span>
                  <span
                    class="multi-sub-count-pill"
                    :class="{ 'is-full': activeDashboardSubs.length >= maxDashboardSubs }"
                  >
                    有效订阅 {{ activeDashboardSubs.length }} / {{ maxDashboardSubs }}
                  </span>
                </div>
                <div class="multi-sub-bar-actions">
                  <button
                    type="button"
                    class="multi-sub-action-btn"
                    :disabled="resettingSubLink"
                    @click="handleResetSelectedSubLink"
                  >
                    {{ resettingSubLink ? '重置中...' : '重置订阅链接' }}
                  </button>
                  <button
                    v-if="activeDashboardSubs.length < maxDashboardSubs"
                    type="button"
                    class="multi-sub-action-btn is-accent"
                    @click="$router.push('/plans')"
                  >
                    + 新增订阅
                  </button>
                </div>
              </div>

              <div v-if="activeDashboardSubs.length > 0" class="multi-sub-tabs">
                <button
                  v-for="(sub, idx) in activeDashboardSubs"
                  :key="sub.id"
                  type="button"
                  class="multi-sub-tab"
                  :class="{ 'is-primary': sub.is_primary }"
                  @click="openDetailSubModal(sub, `订阅 ${idx + 1}`)"
                >
                  <div class="sub-card-inner">
                    <div class="multi-sub-tab-top">
                      <span class="multi-sub-tab-name">订阅 {{ idx + 1 }} · {{ sub.plan?.name || sub.plan_name || ('套餐 #' + sub.plan_id) }}</span>
                      <span v-if="sub.is_primary" class="multi-sub-default-tag">生效中</span>
                      <span class="multi-sub-type-tag">{{ sub.billing_type === 'onetime' ? '一次性' : '周期' }}</span>
                    </div>
                    <div class="multi-sub-tab-meta">
                      <span>剩余 {{ formatTrafficShort(Math.max(0, (sub.transfer_enable || 0) - ((sub.u || 0) + (sub.d || 0)))) }}</span>
                      <span>·</span>
                      <span>{{ sub.billing_type === 'onetime' ? '长期有效' : formatExpireDays(sub.expired_at) }}</span>
                    </div>
                  </div>
                  <div class="sub-card-hover-mask" aria-hidden="true">
                    <span class="sub-card-hover-pill">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="12" cy="12" r="3" />
                        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                      </svg>
                      <span>点击操作</span>
                    </span>
                  </div>
                </button>
              </div>

              <div v-if="historicalDashboardSubs.length > 0" class="multi-sub-history-wrap">
                <button
                  type="button"
                  class="multi-sub-history-toggle"
                  @click="showExpiredSubs = !showExpiredSubs"
                >
                  {{ showExpiredSubs ? '收起历史订阅' : `查看历史已过期/已耗尽订阅 (${historicalDashboardSubs.length})` }}
                </button>
                <div v-if="showExpiredSubs" class="multi-sub-history-list">
                  <button
                    v-for="sub in historicalDashboardSubs"
                    :key="sub.id"
                    type="button"
                    class="multi-sub-history-item"
                    @click="openDetailSubModal(sub, '历史订阅')"
                  >
                    <div class="sub-card-inner is-history-inner">
                      <span class="history-name">{{ sub.plan?.name || sub.plan_name || ('套餐 #' + sub.plan_id) }}</span>
                      <span class="history-status">{{ sub.status === 'exhausted' ? '已耗尽' : '已过期' }}</span>
                    </div>
                    <div class="sub-card-hover-mask is-compact" aria-hidden="true">
                      <span class="sub-card-hover-pill is-compact">点击操作</span>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            <!-- 兼容非多订阅后端的精简元数据条（当已存在多订阅卡片时不再重复展示） -->
            <div
              v-else-if="subscribeInfo?.plan"
              class="subscription-items is-compact-fallback"
              :class="{ 'has-auto-renewal': !!subscribeInfo?.plan }"
            >
              <div class="user-subscription-item">
                <div class="sub-item-head">
                  <span class="subscription-label">{{ tString('app.dashboard.mySubscription') }}</span>
                </div>
                <div class="subscription-value-text" :title="subscribeInfo?.plan?.name || tString('app.dashboard.noSubscription')">
                  {{ subscribeInfo?.plan?.name || tString('app.dashboard.noSubscription') }}
                </div>
              </div>

              <div class="user-subscription-item">
                <div class="sub-item-head">
                  <span class="subscription-label">{{ tString('app.dashboard.resetTime') }}</span>
                </div>
                <div class="subscription-value-text subscription-value-mono" :title="resetTimeDisplayText">
                  {{ resetTimeDisplayText }}
                </div>
              </div>

              <div class="user-subscription-item">
                <div class="sub-item-head">
                  <span class="subscription-label">{{ tString('app.dashboard.expireTime') }}</span>
                </div>
                <div class="subscription-value-text subscription-value-mono">
                  {{ formatExpireTime(effectiveExpiredAt) }}
                </div>
              </div>

              <!-- 自动续费开关 -->
              <div class="user-subscription-item auto-renewal-item" v-if="subscribeInfo?.plan && !$isXboard">
                <div class="sub-item-head">
                  <span class="subscription-label">{{ tString('app.dashboard.autoRenewal') }}</span>
                </div>
                <div class="auto-renewal-row">
                  <span class="auto-renewal-state">{{ autoRenewalEnabled ? tString('app.common.enabled') : tString('app.common.disabled') }}</span>
                  <div class="auto-renewal-switch">
                    <n-switch
                      v-model:value="autoRenewalEnabled"
                      :checked-value="1"
                      :unchecked-value="0"
                      size="small"
                      :loading="savingAutoRenewal"
                      @update:value="handleAutoRenewalChange"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 左中部分：重要通知（移至左列账户卡与流量趋势之间，精简展示最新 2 条，点击弹出完整详情） -->
          <div class="notice-section is-left-compact">
            <div class="section-title notice-section-title">
              <span class="notice-section-title-left">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="title-icon notice-title-icon">
                  <path d="M15 17H20L18.595 15.595A1.8 1.8 0 0 1 18 14.32V11A6 6 0 0 0 6 11V14.32C6 14.8 5.81 15.26 5.47 15.6L4 17H9"/>
                  <path d="M9 17V18A3 3 0 0 0 15 18V17"/>
                </svg>
                {{ tString('app.dashboard.importantNotices') }}
              </span>
              <span v-if="!noticesLoading && notices.length > 0" class="notice-count-badge">
                {{ tString('app.common.itemsCount', { count: notices.length }) }}
              </span>
            </div>
            <div class="notice-content" v-if="!noticesLoading">
              <div v-if="notices.length === 0" class="no-notices is-compact">
                <div class="no-notices-text">{{ tString('app.dashboard.noNotices') }}</div>
              </div>
              <div v-else class="notices-list is-compact-list">
                <button
                  v-for="notice in notices.slice(0, 2)"
                  :key="notice.id"
                  type="button"
                  class="notice-item is-compact-row"
                  @click="handleNoticeClick(notice)"
                >
                  <div class="notice-compact-left">
                    <span v-if="notice.tags && notice.tags.length > 0" class="notice-tag">{{ notice.tags[0] }}</span>
                    <span class="notice-compact-title" :title="notice.title">{{ notice.title }}</span>
                  </div>
                  <span class="notice-time">{{ formatNoticeTime(notice.created_at) }}</span>
                </button>
              </div>
            </div>
            <div v-else class="notice-loading is-compact">
              <div class="loading-text">{{ tString('app.common.loading') }}</div>
            </div>
          </div>

          <!-- 左下部分：一体化流量监控与使用趋势中心 -->
          <div class="left-bottom">
            <div class="dashboard-trend-card" v-if="authStore.user">
              <div class="trend-card-header">
                <div class="trend-header-left">
                  <span class="trend-title-icon" aria-hidden="true">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M3 3v18h18" />
                      <path d="m19 9-5 5-4-4-3 3" />
                    </svg>
                  </span>
                  <div class="trend-title-row">
                    <span class="trend-title-text">{{ trendCopy.title }}</span>
                    <span class="traffic-status-chip" :class="trafficStatusClass">
                      <span class="status-dot" aria-hidden="true"></span>
                      <span>{{ trafficStatusText }}</span>
                    </span>
                  </div>
                </div>

                <div class="trend-header-actions">
                  <div class="trend-days-switch" role="tablist">
                    <button
                      type="button"
                      role="tab"
                      class="trend-day-btn"
                      :class="{ 'is-active': homeTrendDays === 7 }"
                      @click="setHomeTrendDays(7)"
                    >
                      7{{ trendCopy.dayUnit }}
                    </button>
                    <button
                      type="button"
                      role="tab"
                      class="trend-day-btn"
                      :class="{ 'is-active': homeTrendDays === 14 }"
                      @click="setHomeTrendDays(14)"
                    >
                      14{{ trendCopy.dayUnit }}
                    </button>
                  </div>

                  <button type="button" class="trend-more-link" @click="router.push('/traffic-details')">
                    <span>{{ trendCopy.more }}</span>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </button>
                </div>
              </div>

              <!-- 合并展示：当前套餐流量配额精密进度条 -->
              <div class="unified-quota-panel">
                <div class="unified-quota-top">
                  <div class="unified-quota-reading">
                    <span class="unified-used-val">{{ formatTrafficShort(usedTraffic) }}</span>
                    <span class="unified-sep">/</span>
                    <span class="unified-total-val">{{ formatTrafficShort(totalTraffic) }}</span>
                  </div>
                  <div class="unified-quota-meta">
                    <span class="unified-remain-tag">{{ tString('app.dashboard.remainingTraffic') }} <strong>{{ formatTrafficShort(remainingTraffic) }}</strong></span>
                    <span class="unified-percent-badge" :class="trafficStatusClass">{{ Math.round(trafficPercentage) }}%</span>
                  </div>
                </div>
                <div class="traffic-progress-track" role="progressbar" :aria-valuenow="Math.round(trafficPercentage)" aria-valuemin="0" aria-valuemax="100">
                  <div
                    class="traffic-progress-fill"
                    :class="trafficStatusClass"
                    :style="{ width: `${Math.min(100, Math.max(trafficPercentage, usedTraffic > 0 ? 1.5 : 0))}%` }"
                  ></div>
                </div>
              </div>

              <!-- 周期趋势统计摘要条 -->
              <div class="trend-summary-row">
                <div class="trend-stat-chip">
                  <span class="chip-dot is-down"></span>
                  <span class="chip-label">{{ trendCopy.download }}</span>
                  <strong class="chip-val">{{ homeTrendSummary.downloadGb }} GB</strong>
                </div>
                <div class="trend-stat-chip">
                  <span class="chip-dot is-up"></span>
                  <span class="chip-label">{{ trendCopy.upload }}</span>
                  <strong class="chip-val">{{ homeTrendSummary.uploadGb }} GB</strong>
                </div>
                <div class="trend-stat-chip">
                  <span class="chip-dot is-total"></span>
                  <span class="chip-label">{{ trendCopy.periodTotal }}</span>
                  <strong class="chip-val is-accent">{{ homeTrendSummary.totalGb }} GB</strong>
                </div>
              </div>

              <!-- ECharts 面积折线图（自适应伸展，保持与右侧底边齐平） -->
              <div class="home-trend-chart-wrap">
                <div ref="homeTrendChartRef" class="home-trend-canvas"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- 右列：核心连接「二选一」置顶（方式一官方客户端 → 方式二订阅链接/使用文档）+ 全球专线态势与快捷服务下移至订阅链接下方 -->
        <div class="right-column">
          <!-- 方式一：七号星球官方客户端（置顶第一视觉焦点） -->
          <div
            ref="officialCardWrapRef"
            class="dashboard-official-client-card"
            :class="{ 'is-guide-highlight': guideHighlightActive }"
          >
            <OfficialClientCard
              ref="officialClientCardRef"
              :release="appRelease"
              :loading="appReleaseLoading"
              :detected-platform="visitorPlatform"
              :app-perk="subscribeInfo?.app_perk ?? null"
              :step-badge="guideCopy.method1Badge"
              :compact="!shouldUseMobileLayout()"
            />
          </div>

          <!-- 方式二：订阅链接容器（含醒目「使用文档」入口与专属客户端格式弹窗按钮） -->
          <div
            ref="subscribeCardWrapRef"
            class="subscription-container"
            :class="{ 'is-guide-highlight': guideHighlightActive, 'is-empty-sub': !subscribeInfo?.subscribe_url }"
          >
            <div class="subscription-header" @click="toggleSubscriptionExpanded">
              <div class="section-title">
                <span class="method-step-badge is-secondary">{{ guideCopy.method2Badge }}</span>
                <span class="sub-section-title-text">{{ tString('app.dashboard.subscriptionLinks') }}</span>
                <span v-if="primaryDashboardSub" class="unified-delivery-pill">
                  {{ primaryDashboardSubName }}
                </span>
              </div>

              <div class="sub-header-right-actions" @click.stop>
                <button type="button" class="sub-docs-shortcut-btn" @click="router.push('/docs')">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                  </svg>
                  <span>{{ guideCopy.docsBtn }}</span>
                </button>
                <button
                  v-if="!permanentEntry.enabled"
                  type="button"
                  class="sub-guide-shortcut-btn"
                  @click="openManualGuideModal"
                >
                  {{ guideCopy.guideTrigger }}
                </button>
              </div>
            </div>

            <div v-if="subscribeInfo?.subscribe_url" class="subscription-cards-section" :class="{ 'mobile-expanded': isSubscriptionExpanded }">
              <!-- 通用订阅主操作行 -->
              <div class="universal-sub-hero" @click="openSubscriptionModal('general')">
                <div class="universal-sub-left">
                  <div class="universal-sub-icon" aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M4 11a9 9 0 0 1 9 9" />
                      <path d="M4 4a16 16 0 0 1 16 16" />
                      <circle cx="5" cy="19" r="1.6" fill="currentColor" />
                    </svg>
                  </div>
                  <div class="universal-sub-copy">
                    <div class="universal-sub-title-row">
                      <span class="universal-sub-title">{{ tString('app.dashboard.universalSubscribe') }}</span>
                      <span class="universal-rec-badge">{{ trendCopy.recommended }}</span>
                    </div>
                    <span class="universal-sub-desc">{{ guideCopy.universalHint }}</span>
                  </div>
                </div>

                <div class="universal-sub-actions" @click.stop>
                  <button type="button" class="universal-copy-btn" :disabled="copyingUniversalDirect" @click="copyUniversalDirect">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                    </svg>
                    <span>{{ copyingUniversalDirect ? '刷新中…' : trendCopy.copyUrl }}</span>
                  </button>
                  <button type="button" class="universal-qr-btn" @click="openSubscriptionModal('general')" :title="tString('app.subscription.oneClickImport')">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <rect x="3" y="3" width="7" height="7" rx="1" />
                      <rect x="14" y="3" width="7" height="7" rx="1" />
                      <rect x="3" y="14" width="7" height="7" rx="1" />
                      <path d="M14 14h3v3h-3zM17 17h4M17 21h4M14 21h1" />
                    </svg>
                  </button>
                  <button type="button" class="universal-formats-btn" @click="showOtherSubClients = true">
                    <span>{{ guideCopy.formatsBtn }}</span>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </button>
                </div>
              </div>

              <!-- 校园网/受限网络环境提示 -->
              <div class="sub-campus-net-notice is-compact" role="note">
                <svg class="sub-campus-net-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
                <span>{{ trendCopy.campusNetNotice }}</span>
              </div>
            </div>

            <!-- 未订阅空态引导 -->
            <div v-else class="subscription-empty-guide">
              <div class="sub-empty-copy">
                <div class="sub-empty-title">{{ tString('app.dashboard.noSubscription') }}</div>
                <div class="sub-empty-desc">{{ guideCopy.emptySubHint }}</div>
              </div>
              <button type="button" class="universal-copy-btn" @click="$router.push('/plans')">
                {{ tString('app.dashboard.buySubscriptionNow') }}
              </button>
            </div>
          </div>

          <!-- 全球专线态势与快捷服务（移至订阅链接板块下方，国家地区与快捷入口左右分栏排布） -->
          <div class="network-hub-card">
            <div class="network-hub-header">
              <div class="network-hub-title-wrap">
                <span class="network-hub-icon" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M2 12h20" />
                    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                  </svg>
                </span>
                <div class="network-hub-title">{{ hubCopy.title }}</div>
              </div>

              <div class="network-hub-metrics-inline">
                <span class="network-live-pill" :class="{ 'is-idle': homeServerStats.total === 0 }">
                  <span class="network-live-dot" aria-hidden="true"></span>
                  <span>{{ homeServerStats.total > 0 ? `${hubCopy.onlineLabel} ${homeServerStats.online}/${homeServerStats.total} · ${homeServerStats.onlineRate}%` : (homeServerStats.hasGuestOverview ? hubCopy.guestStandbyLabel : hubCopy.standbyLabel) }}</span>
                </span>
                <span v-if="homeServerStats.minRate !== null" class="network-rate-pill">
                  {{ hubCopy.baseRate }} {{ homeServerStats.minRate }}x
                </span>
              </div>
            </div>

            <!-- 左右并排主体：左侧覆盖国家/地区，右侧 2x2 快捷服务 -->
            <div class="network-hub-split">
              <!-- 左侧：覆盖国家/地区 -->
              <div class="network-regions-pane">
                <div class="network-regions-pane-head">
                  <span class="regions-prefix">{{ homeServerStats.total > 0 ? hubCopy.regionPrefix : (homeServerStats.hasGuestOverview ? hubCopy.guestRegionPrefix : hubCopy.regionPrefix) }}</span>
                  <span v-if="homeServerStats.regions.length > 0" class="regions-total-badge">
                    {{ homeServerStats.regions.length }} {{ hubCopy.regionUnit }}
                  </span>
                </div>
                <div v-if="homeServerStats.regions.length > 0" class="regions-tags is-wrapped">
                  <button
                    v-for="region in homeServerStats.regions"
                    :key="region.code"
                    type="button"
                    class="region-chip is-clickable"
                    @click="handleRegionChipClick(region.code)"
                  >
                    <img
                      :src="`/flags/${region.code.toLowerCase()}.svg`"
                      :alt="region.label"
                      class="region-chip-flag"
                      @error="(e: Event) => { const target = e.target as HTMLImageElement; if (target) target.src = '/flags/un.svg' }"
                    />
                    <span>{{ region.label }}</span>
                    <span class="region-chip-count">{{ region.count }}</span>
                  </button>
                </div>
                <div v-else class="regions-empty-wrap">
                  <span class="regions-empty-text">{{ hubCopy.emptyNodesHint }}</span>
                  <button type="button" class="regions-empty-link" @click="router.push('/plans')">{{ hubCopy.goSubscribe }}</button>
                </div>
              </div>

              <!-- 右侧：2x2 快捷服务矩阵 -->
              <div class="network-shortcuts-pane">
                <div class="quick-hub-grid is-side-grid">
                  <button
                    v-for="tile in quickHubTiles"
                    :key="tile.key"
                    type="button"
                    class="quick-hub-tile"
                    @click="tile.onClick()"
                  >
                    <span class="quick-tile-icon" aria-hidden="true">
                      <svg v-if="tile.icon === 'servers'" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <rect x="2" y="2" width="20" height="8" rx="2" ry="2" />
                        <rect x="2" y="14" width="20" height="8" rx="2" ry="2" />
                        <line x1="6" y1="6" x2="6.01" y2="6" />
                        <line x1="6" y1="18" x2="6.01" y2="18" />
                      </svg>
                      <svg v-else-if="tile.icon === 'docs'" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                      </svg>
                      <svg v-else-if="tile.icon === 'plans'" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polygon points="12 2 2 7 12 12 22 7 12 2" />
                        <polyline points="2 17 12 22 22 17" />
                        <polyline points="2 12 12 17 22 12" />
                      </svg>
                      <svg v-else-if="tile.icon === 'invite'" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                        <circle cx="8.5" cy="7" r="4" />
                        <line x1="20" y1="8" x2="20" y2="14" />
                        <line x1="23" y1="11" x2="17" y2="11" />
                      </svg>
                      <svg v-else width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                      </svg>
                    </span>
                    <span class="quick-tile-body">
                      <span class="quick-tile-title">{{ tile.title }}</span>
                      <span class="quick-tile-desc">{{ tile.desc }}</span>
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      </template>
    </div>
  </div>

  <!-- 桌面端专属客户端格式选择弹窗（弹窗承载全部专属格式，避免撑破一屏高度） -->
  <DesktopModal
    v-model:show="showOtherSubClients"
    :title="guideCopy.formatsModalTitle"
    :show-close-button="true"
    width="520px"
  >
    <div class="formats-modal-body">
      <div class="formats-modal-tip">
        <span>{{ guideCopy.formatsModalTip }}</span>
        <button type="button" class="formats-modal-docs-link" @click="() => { showOtherSubClients = false; router.push('/docs') }">
          {{ guideCopy.docsBtn }} ›
        </button>
      </div>
      <div class="subscription-list-compact is-in-modal">
        <button
          v-for="client in mobileSubscriptionClients"
          :key="client.type"
          type="button"
          class="subscription-item-compact"
          @click="handlePickFormatClient(client.type)"
        >
          <img :src="client.icon" :alt="client.name" class="compact-logo" />
          <span class="compact-name">{{ client.name }}</span>
        </button>
      </div>
    </div>
  </DesktopModal>

  <!-- 新购订阅成功新手引导弹窗（含右侧位置示意、使用文档快捷入口与关闭后 3 秒脉冲高亮） -->
  <PostPurchaseGuideModal
    v-model:show="showPostPurchaseGuideModal"
    :plan-name="guidePlanName"
    :is-mobile="shouldUseMobileLayout()"
    :is-manual-open="isManualGuideOpen"
    :has-official-client="Boolean(officialClientCardRef?.hasDownloadablePlatform)"
    :official-platform-label="officialClientCardRef?.activePlatformLabel || ''"
    :has-subscribe-url="Boolean(subscribeInfo?.subscribe_url)"
    :copying-subscribe="copyingUniversalDirect"
    @locate="triggerGuideCardHighlight"
    @download-official="handleGuideDownloadOfficial"
    @copy-subscribe="copyUniversalDirect"
    @open-docs="router.push('/docs')"
  />

  <!-- 订阅链接模态框 -->
  <SubscriptionDialog
    v-model:show="showSubscriptionModal"
    :title="modalTitle"
    :subtitle="modalSubtitle"
    :subscription-url="currentSubscriptionUrl"
    :supported-clients="getSupportedClients(currentSubscriptionType)"
    :mode="modalMode as 'normal' | 'manual'"
    :manual-instructions="manualInstructions"
    :client-icon="getClientIcon(currentSubscriptionType)"
    :subscribe-expire="subscribeInfo?.subscribe_expire"
    :refreshing="subscriptionLoading"
    @copy="handleCopySubscription"
    @import="handleImportToClient"
    @refresh="() => refreshCurrentSubscriptionUrl(true)"
  />

  <!-- 流量与套餐发放一次性变动提示弹窗（最高优先级，仅「知道了」按钮可关闭） -->
  <TrafficGrantNoticeModal
    :visible="showGrantNoticeModal"
    :notices="pendingGrantNotices"
    @acked="handleGrantNoticeAcked"
    @finished="handleGrantNoticesFinished"
  />

  <!-- 通知详情模态框 -->
  <NoticeDetailModal
    v-model:show="showNoticeModal"
    :notice="selectedNotice"
    :allow-dismiss-auto-popup="canDismissAutoPopup"
    @dismiss-auto-popup="handleDismissAutoPopup"
    @close="handleNoticeModalClose"
  />

  <!-- 跳转支付兜底与状态核验弹窗（不依赖余额充值开关，所有跳转支付共用） -->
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

  <!-- 充值模态框 -->
  <DesktopModal
    v-if="isRechargeEnabled"
    v-model:show="showRechargeModal"
    :title="tString('app.dashboard.rechargeTitle')"
    :show-close-button="true"
    width="520px"
  >
    <div class="recharge-content">
      <div class="current-balance">
        <span class="label">{{ tString('app.dashboard.currentBalance') }}</span>
        <span class="amount">¥{{ formatMoney(authStore.user?.balance) }}</span>
      </div>

      <div class="recharge-form">
        <div class="form-item">
          <label>{{ tString('app.dashboard.rechargeAmount') }}</label>
          <n-input-number
            v-model:value="rechargeAmount"
            :min="1"
            :max="100000"
            :step="1"
            size="large"
            :placeholder="tString('app.dashboard.enterRechargeAmount')"
            style="width: 100%"
          >
            <template #prefix>¥</template>
          </n-input-number>
        </div>

        <div class="quick-amounts">
          <span class="quick-label">{{ tString('app.dashboard.quickAmounts') }}</span>
          <div class="amount-buttons">
            <AppButton
              v-for="amount in quickAmounts"
              :key="amount"
              variant="secondary"
              size="sm"
              block
              :active="rechargeAmount === amount"
              @click="rechargeAmount = amount"
            >
              ¥{{ amount }}
            </AppButton>
          </div>
        </div>

        <div class="recharge-info">
          <div class="info-item">
            <span class="info-label">{{ tString('app.dashboard.estimatedBalance') }}</span>
            <span class="highlight">¥{{ formatMoney((authStore.user?.balance || 0) + (rechargeAmount || 0) * 100) }}</span>
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="modal-actions">
        <AppButton
          variant="secondary"
          size="md"
          :disabled="recharging"
          @click="showRechargeModal = false"
        >
          {{ tString('app.common.cancel') }}
        </AppButton>
        <AppButton
          variant="primary"
          size="md"
          :loading="recharging"
          :disabled="!rechargeAmount || rechargeAmount <= 0"
          @click="handleRecharge"
        >
          {{ recharging ? tString('app.dashboard.recharging') : tString('app.dashboard.confirmRecharge') }}
        </AppButton>
      </div>
    </template>
  </DesktopModal>

  <!-- 支付方式选择模态框 -->
  <DesktopModal
    v-if="isRechargeEnabled"
    v-model:show="showPaymentMethodModal"
    :title="tString('app.payment.selectMethod')"
    :show-close-button="true"
    width="500px"
  >
    <div class="payment-content">
      <div class="payment-info">
        <span class="label">{{ tString('app.dashboard.rechargeAmount') }}</span>
        <span class="amount">¥{{ formatMoney(paymentAmount) }}</span>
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
              <rect x="2" y="4" width="20" height="16" rx="2" fill="#6B7280"/>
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
              <template v-else>{{ method.description || tString('app.payment.safeMethodDesc') }}</template>
            </div>
          </div>
          <div class="method-arrow">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="9,18 15,12 9,6"/>
            </svg>
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="modal-actions">
        <AppButton variant="secondary" size="md" @click="showPaymentMethodModal = false">
          {{ tString('app.common.cancel') }}
        </AppButton>
      </div>
    </template>
  </DesktopModal>

  <!-- 重置流量确认模态框 -->
  <DesktopModal
    v-model:show="showResetTrafficModal"
    :title="tString('app.dashboard.resetModalTitle')"
    :show-close-button="true"
    width="460px"
  >
    <div class="reset-traffic-modal-content">
      <div class="reset-info">
        <div class="reset-info-item">
          <span class="label">{{ tString('app.dashboard.currentPlanLabel') }}</span>
          <span class="value">{{ resetTrafficTargetPlanName }}</span>
        </div>
        <div class="reset-info-item">
          <span class="label">{{ tString('app.dashboard.resetPriceLabel') }}</span>
          <span class="value price">{{ resetTrafficTargetPrice !== null && resetTrafficTargetPrice !== undefined ? `¥${formatMoney(resetTrafficTargetPrice)}` : tString('app.dashboard.subjectToOrder') }}</span>
        </div>
        <div class="reset-info-item">
          <span class="label">{{ tString('app.dashboard.resetEffectLabel') }}</span>
          <span class="value">{{ tString('app.dashboard.resetEffectDesc') }}</span>
        </div>
      </div>

      <div class="reset-warning">
        <div class="warning-icon">⚠️</div>
        <div class="warning-text">
          <p><strong>{{ tString('app.dashboard.resetWarningTitle') }}</strong></p>
          <p>{{ tString('app.dashboard.resetWarning1') }}</p>
          <p>{{ tString('app.dashboard.resetWarning2') }}</p>
          <p>{{ tString('app.dashboard.resetWarning3') }}</p>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="modal-actions">
        <AppButton
          variant="secondary"
          size="md"
          :disabled="resettingTraffic"
          @click="showResetTrafficModal = false"
        >
          {{ tString('app.common.cancel') }}
        </AppButton>
        <AppButton
          variant="warning"
          size="md"
          :loading="resettingTraffic"
          @click="confirmResetTraffic"
        >
          {{ resettingTraffic ? tString('app.common.processing') : tString('app.dashboard.confirmReset') }}
        </AppButton>
      </div>
    </template>
  </DesktopModal>

  <!-- 二维码支付模态框 -->
  <DesktopModal
    v-if="isRechargeEnabled"
    v-model:show="showPaymentModal"
    :title="tString('app.payment.scanPayTitle')"
    :show-close-button="true"
    width="460px"
  >
    <div class="qrcode-pay-body">
      <!-- 支付信息 -->
      <div class="payment-info qrcode-pay-summary">
        <div class="qrcode-pay-col">
          <span class="label">{{ tString('app.dashboard.rechargeAmount') }}</span>
          <span class="amount">¥{{ formatMoney(paymentAmount) }}</span>
        </div>
        <div class="qrcode-pay-col qrcode-pay-col-right">
          <span class="label">{{ tString('app.payment.orderNo') }}</span>
          <span class="trade-no">{{ paymentTradeNo }}</span>
        </div>
      </div>

      <!-- 二维码显示区域 -->
      <div class="qrcode-pay-stage">
        <div class="qrcode-box">
          <img
            v-if="qrCodeImageUrl"
            :src="qrCodeImageUrl"
            :alt="tString('app.payment.qrAlt')"
            style="width: 196px; height: 196px; display: block;"
            @error="handleQrCodeError"
          />
          <div v-if="!paymentQrCode" class="qrcode-placeholder">
            {{ tString('app.payment.qrEmpty') }}
          </div>
          <div v-if="qrCodeError" class="qrcode-placeholder">
            <span>{{ tString('app.payment.qrFailed') }}</span>
            <AppButton variant="warning" size="sm" @click="retryQrCode">{{ tString('app.common.retry') }}</AppButton>
          </div>
          <div v-if="paymentQrCode && !qrCodeImageUrl && !qrCodeError" class="qrcode-placeholder qrcode-loading">
            {{ tString('app.payment.qrGenerating') }}
          </div>
        </div>

        <p class="qrcode-tip">{{ tString('app.payment.qrScanTip') }}</p>

        <!-- 备用方案 -->
        <div class="qrcode-fallback">
          <p class="qrcode-fallback-tip">{{ tString('app.payment.qrFallbackTip') }}</p>
          <AppButton variant="soft" size="sm" @click="openPaymentUrl">
            {{ tString('app.payment.openPayLink') }}
          </AppButton>
        </div>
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

  <!-- 移动端完整账户概览弹窗 -->
  <Teleport to="body">
    <Transition name="clover-mobile-account-fade">
      <div
        v-if="showMobileAccountModal"
        class="clover-mobile-account-overlay"
        role="dialog"
        aria-modal="true"
        :aria-label="tString('app.dashboard.accountOverview')"
        @click.self="closeMobileAccountModal"
      >
        <div class="clover-mobile-account-modal">
          <div class="clover-mobile-account-header">
            <div class="clover-mobile-account-title">
              <span class="clover-mobile-account-title-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                </svg>
              </span>
              <span>{{ tString('app.dashboard.accountOverview') }}</span>
            </div>
            <button
              type="button"
              class="clover-mobile-account-close"
              :aria-label="tString('app.common.close')"
              @click="closeMobileAccountModal"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>

          <div class="clover-mobile-account-body">
            <!-- 翡翠账户主体卡片 -->
            <div class="clover-mobile-account-hero">
              <div class="clover-mobile-account-greeting">
                <span class="clover-mobile-account-welcome">{{ tString('app.dashboard.welcomeBack') }}</span>
                <div class="clover-mobile-account-badges">
                  <span class="clover-mobile-account-pill is-verified">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                      <polyline points="22,4 12,14.01 9,11.01"/>
                    </svg>
                    {{ tString('app.dashboard.verified') }}
                  </span>
                  <span v-if="subscribeInfo?.plan" class="clover-mobile-account-pill is-member">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                    </svg>
                    {{ tString('app.dashboard.member') }}
                  </span>
                </div>
              </div>

              <button
                type="button"
                class="clover-mobile-account-email"
                :title="tString('app.dashboard.clickCopyEmail')"
                @click="copyEmail"
              >
                <span class="clover-mobile-account-email-text">
                  {{ authStore.user?.email || tString('app.dashboard.userFallback') }}
                </span>
                <span class="clover-mobile-account-copy" aria-hidden="true">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                  </svg>
                </span>
              </button>

              <button
                v-if="!subscribeInfo?.plan"
                type="button"
                class="clover-mobile-account-buy"
                @click="goToPlansFromMobileAccount"
              >
                {{ tString('app.dashboard.buySubscriptionNow') }}
              </button>
            </div>

            <!-- 资产三联卡片 -->
            <div class="clover-mobile-account-balances">
              <div class="clover-mobile-account-balance-item">
                <div class="clover-mobile-account-balance-label">{{ tString('app.dashboard.commissionBalance') }}</div>
                <div class="clover-mobile-account-balance-value">¥{{ formatMoney(authStore.user?.commission_balance) }}</div>
              </div>

              <div class="clover-mobile-account-balance-item">
                <div class="clover-mobile-account-balance-label">{{ tString('app.dashboard.accountBalance') }}</div>
                <div class="clover-mobile-account-balance-value">¥{{ formatMoney(authStore.user?.balance) }}</div>
              </div>

              <div class="clover-mobile-account-balance-item is-wallet">
                <div class="clover-mobile-account-wallet-info">
                  <div class="clover-mobile-account-balance-label">{{ tString('app.dashboard.myWallet') }}</div>
                  <div class="clover-mobile-account-balance-value is-highlight">
                    ¥{{ formatMoney((authStore.user?.balance || 0) + (authStore.user?.commission_balance || 0)) }}
                  </div>
                </div>
                <button
                  v-if="isRechargeEnabled"
                  type="button"
                  class="clover-mobile-account-recharge-btn"
                  @click="openRechargeFromMobileAccount"
                >
                  {{ tString('app.dashboard.recharge') }}
                </button>
              </div>
            </div>

            <!-- 订阅元数据 2×2 网格 -->
            <div class="clover-mobile-account-meta">
              <div class="clover-mobile-account-meta-item">
                <div class="clover-mobile-account-meta-head">
                  <span class="clover-mobile-account-meta-label">{{ tString('app.dashboard.mySubscription') }}</span>
                </div>
                <div class="clover-mobile-account-meta-value">
                  {{ subscribeInfo?.plan?.name || tString('app.dashboard.noSubscription') }}
                </div>
              </div>

              <div class="clover-mobile-account-meta-item">
                <div class="clover-mobile-account-meta-head">
                  <span class="clover-mobile-account-meta-label">{{ tString('app.dashboard.resetTime') }}</span>
                </div>
                <div class="clover-mobile-account-meta-value is-mono">
                  {{ resetTimeDisplayText }}
                </div>
              </div>

              <div class="clover-mobile-account-meta-item">
                <div class="clover-mobile-account-meta-head">
                  <span class="clover-mobile-account-meta-label">{{ tString('app.dashboard.expireTime') }}</span>
                </div>
                <div class="clover-mobile-account-meta-value is-mono">
                  {{ formatExpireTime(effectiveExpiredAt) }}
                </div>
              </div>

              <div v-if="subscribeInfo?.plan" class="clover-mobile-account-meta-item">
                <div class="clover-mobile-account-meta-head">
                  <span class="clover-mobile-account-meta-label">{{ tString('app.dashboard.autoRenewal') }}</span>
                </div>
                <div class="clover-mobile-account-renewal">
                  <span class="clover-mobile-account-meta-value">
                    {{ autoRenewalEnabled ? tString('app.common.enabled') : tString('app.common.disabled') }}
                  </span>
                  <n-switch
                    v-model:value="autoRenewalEnabled"
                    :checked-value="1"
                    :unchecked-value="0"
                    size="small"
                    :loading="savingAutoRenewal"
                    @update:value="handleAutoRenewalChange"
                  />
                </div>
              </div>
            </div>

            <!-- 底部快捷操作（个人中心 / 退出登录） -->
            <div class="clover-mobile-account-footer">
              <button
                type="button"
                class="clover-mobile-account-action-btn"
                @click="goToProfileFromMobileAccount"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                </svg>
                <span>{{ tString('navigation.profile') }}</span>
              </button>
              <button
                type="button"
                class="clover-mobile-account-action-btn is-danger"
                @click="handleLogoutFromMobileAccount"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                  <polyline points="16 17 21 12 16 7"/>
                  <line x1="21" y1="12" x2="9" y2="12"/>
                </svg>
                <span>{{ tString('navigation.logout') }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>

  <!-- 移动端订阅链接集合弹窗 -->
  <Teleport to="body">
    <Transition name="clover-mobile-account-fade">
      <div
        v-if="showMobileSubLinksModal"
        class="clover-mobile-account-overlay"
        role="dialog"
        aria-modal="true"
        :aria-label="tString('app.dashboard.subscriptionLinks')"
        @click.self="closeMobileSubLinksModal"
      >
        <div class="clover-mobile-account-modal clover-mobile-sub-modal">
          <div class="clover-mobile-account-header">
            <div class="clover-mobile-account-title">
              <span class="clover-mobile-account-title-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M4 11a9 9 0 0 1 9 9"/>
                  <path d="M4 4a16 16 0 0 1 16 16"/>
                  <circle cx="5" cy="19" r="1.5" fill="currentColor"/>
                </svg>
              </span>
              <span>{{ tString('app.dashboard.subscriptionLinks') }}</span>
            </div>
            <button
              type="button"
              class="clover-mobile-account-close"
              :aria-label="tString('app.common.close')"
              @click="closeMobileSubLinksModal"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>

          <div class="clover-mobile-account-body clover-mobile-sub-body">
            <!-- 通用订阅主入口 -->
            <button
              type="button"
              class="clover-mobile-sub-universal"
              @click="openSubscriptionFromMobileModal('general')"
            >
              <span class="clover-mobile-sub-universal__icon" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M4 11a9 9 0 0 1 9 9"/>
                  <path d="M4 4a16 16 0 0 1 16 16"/>
                  <circle cx="5" cy="19" r="1.5" fill="currentColor"/>
                </svg>
              </span>
              <span class="clover-mobile-sub-universal__info">
                <span class="clover-mobile-sub-universal__name">{{ tString('app.dashboard.universalSubscribe') }}</span>
                <span class="clover-mobile-sub-universal__desc">{{ tString('app.subscription.copyUrl') }} / {{ tString('app.subscription.scanQr') }}</span>
              </span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="clover-mobile-sub-universal__arrow" aria-hidden="true">
                <polyline points="9 18 15 12 9 6"/>
              </svg>
            </button>

            <div class="sub-campus-net-notice is-in-modal" role="note">
              <svg class="sub-campus-net-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
              <span>{{ trendCopy.campusNetNotice }}</span>
            </div>

            <!-- 各客户端一键订阅网格 -->
            <div class="clover-mobile-sub-grid">
              <button
                v-for="item in mobileSubscriptionClients"
                :key="item.type"
                type="button"
                class="clover-mobile-sub-item"
                @click="openSubscriptionFromMobileModal(item.type)"
              >
                <span class="clover-mobile-sub-item__icon">
                  <img :src="item.icon" :alt="item.name" />
                </span>
                <span class="clover-mobile-sub-item__name">{{ item.name }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>

  <SubscriptionDetailModal
    v-model:show="showDetailSubModal"
    :subscription="detailDashboardSub"
    :slot-label="detailDashboardSubLabel"
    :is-xboard="isXboard"
    :setting-primary="settingPrimarySub"
    :resetting-traffic="resettingTraffic"
    @switch-primary="handleSwitchPrimaryFromModal"
    @renew="handleRenewFromModal"
    @reset-traffic="handleResetTrafficFromModal"
    @delete="openDeleteDashboardSubModal"
  />

  <DeleteSubscriptionModal
    v-model:show="showDeleteSubModal"
    :subscription="deletingDashboardSub"
    :loading="deletingSubBusy"
    @confirm="handleConfirmDeleteDashboardSub"
  />
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import echarts, { type ECharts } from '@/lib/echarts'
import { useMessage } from '@/composables/useToast'
import { useAuthStore } from '@/stores/auth'
import { apiClient, type Notice, type TrafficLog, type Server, type TrafficGrantNotice, type AppReleaseInfo, type UserSubscriptionItem } from '@/api/client'
import DeleteSubscriptionModal from '@/components/DeleteSubscriptionModal.vue'
import SubscriptionDetailModal from '@/components/SubscriptionDetailModal.vue'
import {
  detectVisitorPlatformSync,
  detectVisitorPlatform,
  extractSubscribeToken,
  hasValidReleaseDownload,
  type VisitorPlatform
} from '@/utils/clientPlatform'
import {
  isXboardBackend,
  getNoticePopupConfig,
  getPermanentEntryConfig,
  getFeatureFlags,
  getContactConfig
} from '@/utils/configLoader'
import { aggregateServerStats, getRegionDisplayName } from '@/utils/serverRegion'
import { fetchGuestStats, type GuestStatsData } from '@/utils/guestStats'
import { isSupportEnabled, openSupportChat } from '@/utils/support'
import { copyText } from '@/utils/clipboard'
import { isMobileOrTabletBrowser } from '@/utils/deviceDetection'
import {
  preparePaymentWindow,
  executePaymentRedirect,
  closePreopenedWindow
} from '@/utils/paymentRedirect'
import {
  activeNoticeLayer,
  grantNoticeGateBusy,
  claimNoticeLayer,
  releaseNoticeLayer,
  beginGrantNoticeGate,
  finishGrantNoticeGate
} from '@/composables/useNoticeModalSync'
import {
  type NoticeWithPopup,
  normalizeNoticeData,
  shouldShowNoticeToUser,
  markNoticeViewed,
  pickAutoPopupNotice
} from '@/utils/noticePopup'
import { openClientApp, downloadClientApp } from '@/utils/clientUtils'

import SubscriptionDialog from '@/components/SubscriptionDialog.vue'
import OfficialClientCard from '@/components/OfficialClientCard.vue'
import PostPurchaseGuideModal from '@/components/PostPurchaseGuideModal.vue'
import TrafficGrantNoticeModal from '@/components/TrafficGrantNoticeModal.vue'
import NoticeDetailModal from '@/components/NoticeDetailModal.vue'
import PaymentRedirectModal from '@/components/PaymentRedirectModal.vue'
import DesktopModal from '@/components/DesktopModal.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { consumeVerifiedNewSubGuide } from '@/utils/postPurchaseGuide'
import { useGlobalI18n } from '@/i18n'
import QRCode from 'qrcode'

const router = useRouter()
const message = useMessage()
const authStore = useAuthStore()
const { tString, currentLocale } = useGlobalI18n()

const permanentEntry = computed(() => getPermanentEntryConfig())

// 官方客户端多端发布信息与访客操作系统识别（对接 XBoard getVersion）
const appRelease = ref<AppReleaseInfo | null>(null)
const appReleaseLoading = ref(true)
const visitorPlatform = ref<VisitorPlatform>(detectVisitorPlatformSync())

const loadAppRelease = async (fallbackToken?: string, options?: { keepLoadingIfEmpty?: boolean }) => {
  try {
    const data = await apiClient.getAppRelease(fallbackToken)
    if (data && hasValidReleaseDownload(data)) {
      appRelease.value = data
    } else if (data && !appRelease.value) {
      appRelease.value = data
    }
  } catch {
    // 静默降级，不阻塞仪表台主内容
  } finally {
    if (!options?.keepLoadingIfEmpty || hasValidReleaseDownload(appRelease.value)) {
      appReleaseLoading.value = false
    }
  }
}

async function copyPermanentEntry() {
  const ok = await copyText(permanentEntry.value.url)
  if (ok) {
    message.success(`已复制永久入口：${permanentEntry.value.url}`)
  } else {
    message.info(`请手动复制永久入口：${permanentEntry.value.url}`)
  }
}

// 订阅卡片折叠态、首页流量趋势图、全球专线态势与新购引导状态
const showOtherSubClients = ref(false)
const showPostPurchaseGuideModal = ref(false)
const isManualGuideOpen = ref(false)
const guidePlanName = ref('')
const guideHighlightActive = ref(false)
let guideHighlightTimer: number | null = null
const officialClientCardRef = ref<InstanceType<typeof OfficialClientCard> | null>(null)
const officialCardWrapRef = ref<HTMLElement | null>(null)
const subscribeCardWrapRef = ref<HTMLElement | null>(null)

const guideCopy = computed(() => {
  const isEn = currentLocale.value === 'en-US'
  return isEn
    ? {
        guideTrigger: 'Quick Guide',
        guideShort: 'Guide',
        method1Badge: 'Method 1 · Best',
        method2Badge: 'Method 2 · 3rd-Party',
        method2Short: 'Method 2',
        docsBtn: 'User Docs',
        docsShort: 'Docs',
        universalHint: 'For Clash / Shadowrocket / Nextin / V2Ray — see User Docs if not using Official Client',
        formatsBtn: `${mobileSubscriptionClients.length} Formats`,
        formatsModalTitle: `Dedicated Client Formats (${mobileSubscriptionClients.length})`,
        formatsModalTip: 'Pick your third-party client to copy its tailored link or import in one click.',
        emptySubHint: 'Purchase a plan to unlock one-click subscription links & global nodes.'
      }
    : {
        guideTrigger: '新手指引',
        guideShort: '指引',
        method1Badge: '方式一 · 推荐',
        method2Badge: '方式二 · 第三方软件',
        method2Short: '方式二',
        docsBtn: '使用文档',
        docsShort: '文档',
        universalHint: '不使用官方客户端时复制导入（支持 Nextin / Clash / Shadowrocket），不会配请点右上角「使用文档」',
        formatsBtn: `${mobileSubscriptionClients.length}种格式`,
        formatsModalTitle: `选择第三方客户端专属格式（共 ${mobileSubscriptionClients.length} 种）`,
        formatsModalTip: '点击常用客户端可直接复制专属订阅链接、扫码或一键导入；不会配置可查看图文教程。',
        emptySubHint: '购买套餐后即可在此一键复制通用订阅链接，或直接使用上方官方客户端登录连接。'
      }
})

const handlePickFormatClient = (clientType: string) => {
  showOtherSubClients.value = false
  openSubscriptionModal(clientType)
}

const openManualGuideModal = () => {
  isManualGuideOpen.value = true
  guidePlanName.value = primaryDashboardSubName.value || subscribeInfo.value?.plan?.name || ''
  showPostPurchaseGuideModal.value = true
}

const handleGuideDownloadOfficial = () => {
  showPostPurchaseGuideModal.value = false
  officialClientCardRef.value?.triggerActiveDownload()
}

const triggerGuideCardHighlight = () => {
  if (guideHighlightTimer !== null) {
    window.clearTimeout(guideHighlightTimer)
    guideHighlightTimer = null
  }
  guideHighlightActive.value = false
  nextTick(() => {
    guideHighlightActive.value = true
    if (shouldUseMobileLayout()) {
      const targetEl = officialCardWrapRef.value || subscribeCardWrapRef.value
      targetEl?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
    guideHighlightTimer = window.setTimeout(() => {
      guideHighlightActive.value = false
      guideHighlightTimer = null
    }, 3200)
  })
}

const checkAndTriggerPostPurchaseGuide = async (): Promise<boolean> => {
  if (isDashboardUnmounted || showPostPurchaseGuideModal.value) return false
  const result = await consumeVerifiedNewSubGuide(getNoticeUserScope(), {
    currentActiveSubIds: activeDashboardSubs.value.map((s) => Number(s.id)),
    hasActivePlan: Boolean(subscribeInfo.value?.plan || subscribeInfo.value?.subscribe_url || authStore.hasValidPlan),
    checkOrderStatus: (tradeNo) => apiClient.checkOrderStatus(tradeNo)
  })
  if (result.shouldShow && !isDashboardUnmounted) {
    isManualGuideOpen.value = false
    guidePlanName.value = result.planName || primaryDashboardSubName.value || subscribeInfo.value?.plan?.name || ''
    showPostPurchaseGuideModal.value = true
    return true
  }
  return false
}
const homeTrendDays = ref<7 | 14>(14)
const homeTrafficLogs = ref<TrafficLog[]>([])
const homeServers = ref<Server[]>([])
const homeGuestStats = ref<GuestStatsData | null>(null)
const homeTrendChartRef = ref<HTMLElement | null>(null)
let homeTrendChart: ECharts | null = null
let homeThemeObserver: MutationObserver | null = null
let homeTrendResizeObserver: ResizeObserver | null = null

const trendCopy = computed(() => {
  const isEn = currentLocale.value === 'en-US'
  return isEn
    ? {
        title: 'Traffic Quota & Usage Trend',
        subtitle: `Real-time quota & ${homeTrendDays.value}-day consumption curve`,
        dayUnit: 'D',
        more: 'Details',
        download: 'Download',
        upload: 'Upload',
        periodTotal: 'Period Total',
        recommended: 'Recommended',
        universalDesc: 'Auto-adapts to Nextin, Clash, Shadowrocket, V2Ray, Sing-box & more',
        copyUrl: 'Copy Link',
        copied: 'Universal subscription link copied',
        showOtherClients: `Show ${mobileSubscriptionClients.length} dedicated client formats`,
        hideOtherClients: 'Hide dedicated client formats',
        campusNetNotice: 'On campus or restricted networks, please download the official client — it automatically detects your network environment and adapts compatibility to prevent connection issues.'
      }
    : {
        title: '流量监控与使用趋势',
        subtitle: `套餐配额实时读数与最近 ${homeTrendDays.value} 天消耗曲线`,
        dayUnit: '天',
        more: '详情',
        download: '下行',
        upload: '上行',
        periodTotal: '周期合计',
        recommended: '首选推荐',
        universalDesc: '自动识别主流客户端（Nextin、Clash、Shadowrocket 等），支持一键导入与自动更新',
        copyUrl: '复制链接',
        copied: '已复制通用订阅链接',
        showOtherClients: `展开其他 ${mobileSubscriptionClients.length} 种专属客户端格式`,
        hideOtherClients: '收起专属客户端格式',
        campusNetNotice: '在校园网/受限网络下使用请下载官方客户端，内部会检测网络环境后自动兼容，防止网络不可用的情况。'
      }
})

const hubCopy = computed(() => {
  const isEn = currentLocale.value === 'en-US'
  return isEn
    ? {
        title: 'Global Network & Quick Hub',
        subtitle: 'Live transit telemetry & one-click service access',
        onlineLabel: 'Online',
        standbyLabel: 'No Active Nodes',
        guestStandbyLabel: 'Unlock After Subscribe',
        totalNodes: 'Nodes',
        nodeUnit: '',
        onlineRate: 'Availability',
        baseRate: 'Min Rate',
        regionPrefix: 'Covered Regions',
        guestRegionPrefix: 'Global Regions (Subscribe to Unlock)',
        regionUnit: 'Regions',
        emptyNodesHint: 'No active nodes yet. Subscribe to unlock global routes.',
        goSubscribe: 'View Plans',
        navServers: 'Node List',
        navServersDesc: 'Live status & regions',
        navDocs: 'User Guides',
        navDocsDesc: 'Setup tutorials',
        navPlans: 'Store & Renew',
        navPlansDesc: 'Upgrade or extend',
        navTickets: 'Support',
        navTicketsDesc: '1-on-1 assistance',
        navCrisp: 'Live Support',
        navCrispDesc: 'Instant online chat',
        navTelegram: 'Telegram Support',
        navTelegramDesc: 'Reach support team',
        navInvite: 'Invite & Earn',
        navInviteDesc: 'Share & get rewards',
        navProfile: 'Account',
        navProfileDesc: 'Settings & security'
      }
    : {
        title: '全球专线态势与快捷服务',
        subtitle: '全球中转节点实时健康度与常用功能直达',
        onlineLabel: '在线',
        standbyLabel: '待接入专线',
        guestStandbyLabel: '订阅后解锁',
        totalNodes: '可用节点',
        nodeUnit: '枚',
        onlineRate: '在线健康度',
        baseRate: '标准倍率',
        regionPrefix: '覆盖地区',
        guestRegionPrefix: '全站覆盖地区（订阅后解锁）',
        regionUnit: '个国家/地区',
        emptyNodesHint: '暂无可用节点，订阅套餐后自动下发',
        goSubscribe: '前往订阅',
        navServers: '节点列表',
        navServersDesc: '查看实时状态与倍率',
        navDocs: '使用文档',
        navDocsDesc: '各平台图文配置教程',
        navPlans: '订阅套餐',
        navPlansDesc: '续费扩容或升级方案',
        navTickets: '工单支持',
        navTicketsDesc: '联系技术工程师协助',
        navCrisp: '在线客服',
        navCrispDesc: '实时对话快速协助',
        navTelegram: 'Telegram 客服',
        navTelegramDesc: '联系官方支持频道',
        navInvite: '邀请返利',
        navInviteDesc: '分享好友赚取佣金',
        navProfile: '个人中心',
        navProfileDesc: '账户设置与安全管理'
      }
})

const homeServerStats = computed(() => {
  const list = homeServers.value || []
  const agg = aggregateServerStats(list)

  if (agg.total > 0) {
    const regions = agg.regions
      .filter(r => r.code !== 'UN')
      .map(r => ({
        code: r.code,
        label: getRegionDisplayName(r, currentLocale.value),
        count: r.count
      }))

    return {
      total: agg.total,
      online: agg.online,
      onlineRate: agg.onlineRate,
      minRate: agg.minRate,
      displayTotal: agg.total,
      hasGuestOverview: false,
      regions
    }
  }

  const guest = homeGuestStats.value
  const hasGuestOverview = Boolean(guest && guest.is_live_nodes && guest.regions.length > 0)
  const guestRegions = hasGuestOverview && guest
    ? guest.regions.map(r => ({
        code: r.code,
        label: getRegionDisplayName(r, currentLocale.value),
        count: r.count
      }))
    : []

  return {
    total: 0,
    online: 0,
    onlineRate: 0,
    minRate: null as string | null,
    displayTotal: hasGuestOverview && guest ? guest.total_nodes : 0,
    hasGuestOverview,
    regions: guestRegions
  }
})

const handleRegionChipClick = (code: string) => {
  if (homeServerStats.value.total > 0) {
    router.push({ path: '/servers', query: { region: code } })
  } else {
    router.push('/plans')
  }
}

const quickHubTiles = computed(() => {
  const features = getFeatureFlags()
  const contact = getContactConfig()
  const copy = hubCopy.value

  const tiles: Array<{
    key: string
    icon: 'servers' | 'docs' | 'plans' | 'support' | 'invite'
    title: string
    desc: string
    onClick: () => void
  }> = [
    {
      key: 'servers',
      icon: 'servers',
      title: copy.navServers,
      desc: copy.navServersDesc,
      onClick: () => router.push('/servers')
    },
    {
      key: 'docs',
      icon: 'docs',
      title: copy.navDocs,
      desc: copy.navDocsDesc,
      onClick: () => router.push('/docs')
    },
    {
      key: 'plans',
      icon: 'plans',
      title: copy.navPlans,
      desc: copy.navPlansDesc,
      onClick: () => router.push('/plans')
    }
  ]

  if (features.ticketEnabled) {
    tiles.push({
      key: 'tickets',
      icon: 'support',
      title: copy.navTickets,
      desc: copy.navTicketsDesc,
      onClick: () => router.push('/tickets')
    })
  } else if (isSupportEnabled()) {
    tiles.push({
      key: 'support',
      icon: 'support',
      title: copy.navCrisp,
      desc: copy.navCrispDesc,
      onClick: () => openSupportChat()
    })
  } else if (contact.telegramUrl) {
    tiles.push({
      key: 'telegram',
      icon: 'support',
      title: copy.navTelegram,
      desc: copy.navTelegramDesc,
      onClick: () => window.open(contact.telegramUrl, '_blank', 'noopener,noreferrer')
    })
  } else if (features.inviteEnabled) {
    tiles.push({
      key: 'invite',
      icon: 'invite',
      title: copy.navInvite,
      desc: copy.navInviteDesc,
      onClick: () => router.push('/invite')
    })
  } else {
    tiles.push({
      key: 'profile',
      icon: 'support',
      title: copy.navProfile,
      desc: copy.navProfileDesc,
      onClick: () => router.push('/profile')
    })
  }

  return tiles
})

const loadHomeServers = async () => {
  try {
    const list = await apiClient.getServers()
    homeServers.value = Array.isArray(list) ? list : []
  } catch {
    homeServers.value = []
  }

  if (homeServers.value.length === 0) {
    homeGuestStats.value = await fetchGuestStats()
  }
}

const homeTrendSummary = computed(() => {
  const cutoff = Date.now() / 1000 - homeTrendDays.value * 86400
  let u = 0
  let d = 0
  let billed = 0
  homeTrafficLogs.value.forEach(log => {
    if (log.record_at >= cutoff) {
      u += log.u || 0
      d += log.d || 0
      const rate = Number(log.server_rate)
      const r = Number.isFinite(rate) ? rate : 1
      billed += ((log.u || 0) + (log.d || 0)) * r
    }
  })
  const fmt = (bytes: number) => (bytes / 1024 / 1024 / 1024).toFixed(2)
  return {
    downloadGb: fmt(d),
    uploadGb: fmt(u),
    totalGb: fmt(billed)
  }
})

const renderHomeTrendChart = () => {
  if (!homeTrendChartRef.value) return
  const isDark = document.documentElement.classList.contains('dark')
  const axisColor = isDark ? '#94a3b8' : '#64748b'
  const gridLineColor = isDark ? 'rgba(148, 163, 184, 0.12)' : 'rgba(15, 23, 42, 0.06)'
  const tooltipBg = isDark ? 'rgba(15, 23, 33, 0.96)' : 'rgba(255, 255, 255, 0.98)'
  const tooltipText = isDark ? '#f1f5f9' : '#0f172a'

  if (!homeTrendChart || homeTrendChart.isDisposed()) {
    homeTrendChart = echarts.init(homeTrendChartRef.value)
  }

  const dailyStats: Record<string, { upload: number; download: number }> = {}
  homeTrafficLogs.value.forEach(log => {
    const dt = new Date(log.record_at * 1000)
    const key = `${dt.getFullYear()}-${dt.getMonth() + 1}-${dt.getDate()}`
    if (!dailyStats[key]) dailyStats[key] = { upload: 0, download: 0 }
    dailyStats[key].upload += (log.u || 0) / 1024 / 1024 / 1024
    dailyStats[key].download += (log.d || 0) / 1024 / 1024 / 1024
  })

  const dates: string[] = []
  const downloadData: number[] = []
  const uploadData: number[] = []

  for (let i = homeTrendDays.value - 1; i >= 0; i--) {
    const dt = new Date()
    dt.setDate(dt.getDate() - i)
    const key = `${dt.getFullYear()}-${dt.getMonth() + 1}-${dt.getDate()}`
    dates.push(`${String(dt.getMonth() + 1).padStart(2, '0')}/${String(dt.getDate()).padStart(2, '0')}`)
    downloadData.push(Number((dailyStats[key]?.download || 0).toFixed(3)))
    uploadData.push(Number((dailyStats[key]?.upload || 0).toFixed(3)))
  }

  homeTrendChart.setOption({
    animationDuration: 420,
    tooltip: {
      trigger: 'axis',
      backgroundColor: tooltipBg,
      borderColor: gridLineColor,
      borderWidth: 1,
      padding: [8, 12],
      textStyle: { color: tooltipText, fontSize: 12 },
      formatter: (params: any[]) => {
        if (!Array.isArray(params) || params.length === 0) return ''
        const rows = params.map(p => `<div style="display:flex;justify-content:space-between;gap:14px;margin-top:3px;">
          <span>${p.marker}${p.seriesName}</span>
          <strong>${Number(p.value || 0).toFixed(2)} GB</strong>
        </div>`)
        return `<div style="font-weight:600;margin-bottom:2px;">${params[0].name}</div>${rows.join('')}`
      }
    },
    grid: { left: 6, right: 10, top: 14, bottom: 4, containLabel: true },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: dates,
      axisLine: { lineStyle: { color: gridLineColor } },
      axisTick: { show: false },
      axisLabel: { color: axisColor, fontSize: 11, interval: homeTrendDays.value === 7 ? 0 : 1 }
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: gridLineColor, type: 'dashed' } },
      axisLabel: { color: axisColor, fontSize: 11, formatter: '{value} G' }
    },
    series: [
      {
        name: trendCopy.value.download,
        type: 'line',
        smooth: 0.38,
        showSymbol: false,
        lineStyle: { width: 2.3, color: '#0d9488' },
        itemStyle: { color: '#0d9488' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: isDark ? 'rgba(20, 184, 166, 0.30)' : 'rgba(13, 148, 136, 0.22)' },
            { offset: 1, color: 'rgba(13, 148, 136, 0.01)' }
          ])
        },
        data: downloadData
      },
      {
        name: trendCopy.value.upload,
        type: 'line',
        smooth: 0.38,
        showSymbol: false,
        lineStyle: { width: 1.8, color: '#64748b', type: 'dashed' },
        itemStyle: { color: '#64748b' },
        data: uploadData
      }
    ]
  }, true)

  homeTrendChart.resize()
}

const setHomeTrendDays = (days: 7 | 14) => {
  if (homeTrendDays.value === days) return
  homeTrendDays.value = days
  renderHomeTrendChart()
}

const loadHomeTrafficLogs = async () => {
  try {
    const logs = await apiClient.getTrafficLog()
    homeTrafficLogs.value = Array.isArray(logs) ? logs : []
  } catch {
    homeTrafficLogs.value = []
  }
}

const copyingUniversalDirect = ref(false)

// 判断 Xboard SubscribeExpire 模式下的待用订阅链接是否已过期或临期（默认剩余不足 90 秒即需刷新）
const isSubscribeGrantStale = (bufferSeconds = 90): boolean => {
  if (!isXboard.value) return false
  const expireMeta = subscribeInfo.value?.subscribe_expire
  if (expireMeta?.never_expire) return false
  let exp = Number(expireMeta?.expires_at || 0)
  if (!exp) {
    const rawUrl = String(subscribeInfo.value?.subscribe_url || '')
    const match = rawUrl.match(/[?&]exp=(\d+)/)
    if (match && match[1]) exp = Number(match[1])
  }
  if (!exp) return false
  const unusedMins = Number(expireMeta?.unused_minutes || expireMeta?.minutes || 0)
  const effectiveBuffer =
    bufferSeconds <= 0
      ? 0
      : unusedMins > 0
        ? Math.min(bufferSeconds, Math.max(30, Math.floor(unusedMins * 30)))
        : bufferSeconds
  return Math.floor(Date.now() / 1000) + effectiveBuffer >= exp
}

const copyUniversalDirect = async () => {
  if (copyingUniversalDirect.value) return
  let url = subscribeInfo.value?.subscribe_url
  if (!url) return

  // 若内存中缓存的限时订阅链接已过期或临期，先静默拉取最新有效链接再复制，避免复制过期链接导致导入 403
  if (isSubscribeGrantStale(90)) {
    copyingUniversalDirect.value = true
    try {
      await refreshCurrentSubscriptionUrl(false)
      url = subscribeInfo.value?.subscribe_url || ''
    } finally {
      copyingUniversalDirect.value = false
    }
    if (!url) return
    if (isSubscribeGrantStale(0)) {
      openSubscriptionModal('general')
      return
    }
  }

  const ok = await copyText(url)
  if (ok) {
    message.success(trendCopy.value.copied)
  } else {
    openSubscriptionModal('general')
  }
}

// 状态
const loading = ref(true)
const subscriptionLoading = ref(false)

// 自动续费相关状态
const autoRenewalEnabled = ref(0)
const savingAutoRenewal = ref(false)

// 订阅信息状态
const subscribeInfo = ref<any>(null)
const loadingSubscribeInfo = ref(false)
const showRechargeModal = ref(false)
const recharging = ref(false)
const rechargeAmount = ref<number | null>(null)

// 支付相关状态
const showPaymentMethodModal = ref(false)
const showPaymentModal = ref(false) // 二维码支付模态框
const paymentMethods = ref<any[]>([])
const failedPaymentIcons = ref<Record<number, boolean>>({})
const handlePaymentIconError = (id: number) => {
  failedPaymentIcons.value = { ...failedPaymentIcons.value, [id]: true }
}
const selectedPaymentMethod = ref<any>(null)
const paymentTradeNo = ref<string>('')
const paymentAmount = ref<number>(0)
const paymentQrCode = ref('')
const qrCodeError = ref(false)
const qrCodeImageUrl = ref('')
// 根据移动端设备自动预设默认客户端平台（桌面端默认 Windows）
const detectInitialPlatform = (): string => {
  if (typeof window === 'undefined' || window.innerWidth > 768) {
    return 'windows'
  }
  const ua = navigator.userAgent || ''
  if (/iPad|iPhone|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
    return 'ios'
  }
  if (/Android/i.test(ua)) {
    return 'android'
  }
  return 'windows'
}

const selectedPlatform = ref<string>(detectInitialPlatform())
const mobilePlatformTabs = [
  { key: 'ios', label: 'iOS' },
  { key: 'android', label: 'Android' },
  { key: 'windows', label: 'Windows' }
]
const currentPlatformApps = computed(() =>
  getPlatformApps(selectedPlatform.value).filter((app: any) => app.name && app.name.trim())
)
// 客户端图标加载失败兜底状态（避免外链失效出现浏览器破图框）
const brokenClientIcons = ref<Record<string, boolean>>({})
const isClientIconBroken = (platform: string, key: string) => Boolean(brokenClientIcons.value[`${platform}:${key}`])
const markClientIconBroken = (platform: string, key: string) => {
  brokenClientIcons.value[`${platform}:${key}`] = true
}
const getClientInitial = (name?: string) => (name?.trim()?.[0] || 'A').toUpperCase()
// 移动端展开状态管理
const expandedPlatforms = ref<Set<string>>(new Set())
const isSubscriptionExpanded = ref<boolean>(false)
// 移动端完整账户概览弹窗 & 订阅链接集合弹窗状态
const showMobileAccountModal = ref<boolean>(false)
const showMobileSubLinksModal = ref<boolean>(false)

const mobileSubscriptionClients = [
  { type: 'nextin', name: 'Nextin (iOS)', icon: '/icons/clients/nextin.jpg' },
  { type: 'clash-verge', name: 'Clash Verge', icon: '/icons/clients/clash-verge.png' },
  { type: 'shadowrocket', name: 'Shadowrocket', icon: '/icons/clients/shadowrocket.png' },
  { type: 'v2ray', name: 'V2RayN', icon: '/icons/clients/v2ray.png' },
  { type: 'clash-meta', name: 'ClashMeta', icon: '/icons/clients/clash-meta.png' },
  { type: 'flclash', name: 'FlClash', icon: '/icons/clients/flclash.png' },
  { type: 'clash-nyanpasu', name: 'Clash Nyanpasu', icon: '/icons/clients/clash-nyanpasu.png' },
  { type: 'stash', name: 'Stash', icon: '/icons/clients/stash.png' },
  { type: 'singbox', name: 'SingBox', icon: '/icons/clients/singbox.png' },
  { type: 'hiddify', name: 'Hiddify', icon: '/icons/clients/hiddify.png' },
  { type: 'quantumult', name: 'QuantumultX', icon: '/icons/clients/quantumult.png' },
  { type: 'surge', name: 'Surge', icon: '/icons/clients/surge.png' },
  { type: 'loon', name: 'Loon', icon: '/icons/clients/loon.png' }
]

const openMobileSubLinksModal = () => {
  showMobileSubLinksModal.value = true
}

const closeMobileSubLinksModal = () => {
  showMobileSubLinksModal.value = false
}

const openSubscriptionFromMobileModal = (type: string) => {
  showMobileSubLinksModal.value = false
  openSubscriptionModal(type)
}

const isSubscriptionExpired = computed(() => {
  const expiredAt = effectiveExpiredAt.value
  if (!expiredAt) return false
  return expiredAt * 1000 <= Date.now()
})

// 多订阅状态与详情弹窗逻辑（主页面始终展示当前生效的主订阅，单订阅操作统一进入弹窗）
const showExpiredSubs = ref(false)
const settingPrimarySub = ref(false)
const resettingSubLink = ref(false)
const showDetailSubModal = ref(false)
const detailSubscriptionId = ref<number | null>(null)
const detailDashboardSubLabel = ref('')
const showDeleteSubModal = ref(false)
const deletingDashboardSub = ref<UserSubscriptionItem | null>(null)
const deletingSubBusy = ref(false)
const resetTrafficTargetSub = ref<UserSubscriptionItem | null>(null)

const allDashboardSubs = computed<any[]>(() => {
  return Array.isArray(subscribeInfo.value?.subscriptions) ? subscribeInfo.value.subscriptions : []
})

const activeDashboardSubs = computed<any[]>(() => {
  return allDashboardSubs.value.filter((s: any) => Boolean(s.is_active))
})

const historicalDashboardSubs = computed<any[]>(() => {
  return allDashboardSubs.value.filter((s: any) => !s.is_active)
})

const maxDashboardSubs = computed<number>(() => {
  return Number(subscribeInfo.value?.max_subscriptions || 3)
})

const primaryDashboardSub = computed<any | null>(() => {
  return activeDashboardSubs.value.find((s: any) => s.is_primary)
    || activeDashboardSubs.value[0]
    || null
})

const primaryDashboardSubName = computed<string>(() => {
  const s = primaryDashboardSub.value
  if (!s) return ''
  return s.plan?.name || s.plan_name || `套餐 #${s.plan_id}`
})

const detailDashboardSub = computed<UserSubscriptionItem | null>(() => {
  if (!detailSubscriptionId.value) return null
  return (allDashboardSubs.value.find((s: any) => Number(s.id) === detailSubscriptionId.value) as UserSubscriptionItem) || null
})

const resetTrafficTargetPlan = computed(() => {
  return resetTrafficTargetSub.value?.plan ?? subscribeInfo.value?.plan ?? null
})

const resetTrafficTargetPlanName = computed(() => {
  const target = resetTrafficTargetSub.value
  if (target) return target.plan?.name || target.plan_name || `套餐 #${target.plan_id}`
  return subscribeInfo.value?.plan?.name || ''
})

const resetTrafficTargetPrice = computed(() => {
  return resetTrafficTargetPlan.value?.reset_price ?? subscribeInfo.value?.plan?.reset_price ?? null
})

const effectiveExpiredAt = computed<number | null | undefined>(() => {
  if (primaryDashboardSub.value) {
    return primaryDashboardSub.value.expired_at ?? null
  }
  if (subscribeInfo.value && 'expired_at' in subscribeInfo.value) {
    return subscribeInfo.value.expired_at
  }
  return authStore.user?.expired_at
})

const effectiveNextResetAt = computed<number | null>(() => {
  const fromPrimary = primaryDashboardSub.value?.next_reset_at
  if (fromPrimary && Number(fromPrimary) > 0) return Number(fromPrimary)
  const fromInfo = subscribeInfo.value?.next_reset_at
  if (fromInfo && Number(fromInfo) > 0) return Number(fromInfo)
  return null
})

const resetTimeDisplayText = computed<string>(() => {
  if (primaryDashboardSub.value?.billing_type === 'onetime') {
    return tString('app.dashboard.noReset')
  }
  const nextTs = effectiveNextResetAt.value
  if (nextTs) {
    const d = new Date(nextTs * 1000)
    const pad = (n: number) => String(n).padStart(2, '0')
    const dateStr = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
    const diffMs = nextTs * 1000 - Date.now()
    if (diffMs <= 0) return dateStr
    const days = Math.ceil(diffMs / 86400000)
    return `${dateStr} (${tString('app.dashboard.monthlyReset', { day: days })})`
  }
  const resetDay = primaryDashboardSub.value
    ? primaryDashboardSub.value.reset_day
    : subscribeInfo.value?.reset_day
  if (resetDay === null || resetDay === undefined) {
    return tString('app.dashboard.noReset')
  }
  return tString('app.dashboard.monthlyReset', { day: Math.max(0, Number(resetDay)) })
})

const openDetailSubModal = (sub: any, slotLabel = '') => {
  if (!sub) return
  detailSubscriptionId.value = Number(sub.id)
  detailDashboardSubLabel.value = slotLabel
  showDetailSubModal.value = true
}

const openPrimarySubDetailModal = () => {
  const primary = primaryDashboardSub.value
  if (primary) {
    const idx = activeDashboardSubs.value.findIndex((s: any) => Number(s.id) === Number(primary.id))
    openDetailSubModal(primary, idx >= 0 ? `订阅 ${idx + 1}` : '')
    return
  }
  openResetTrafficModal()
}

const handleSetPrimarySub = async (subId: number) => {
  if (settingPrimarySub.value) return
  settingPrimarySub.value = true
  try {
    await apiClient.setPrimarySubscription(subId)
    showDetailSubModal.value = false
    message.success('已切换为当前生效订阅！客户端刷新订阅即可自动下发新节点，无需重新复制链接')
    await Promise.all([loadSubscribeInfo(), authStore.fetchUserInfo()])
  } catch (error: any) {
    message.error(error?.response?.data?.message || '切换当前订阅失败')
  } finally {
    settingPrimarySub.value = false
  }
}

const handleSwitchPrimaryFromModal = async (sub: UserSubscriptionItem) => {
  await handleSetPrimarySub(Number(sub.id))
}

const handleRenewFromModal = (sub: UserSubscriptionItem) => {
  showDetailSubModal.value = false
  if (sub?.plan_id) {
    router.push(`/plans?auto_buy=${sub.plan_id}`)
  } else {
    router.push('/plans')
  }
}

const handleResetTrafficFromModal = (sub: UserSubscriptionItem) => {
  resetTrafficTargetSub.value = sub
  showDetailSubModal.value = false
  openResetTrafficModal(sub)
}

const openDeleteDashboardSubModal = (sub: any) => {
  if (!sub) return
  deletingDashboardSub.value = sub as UserSubscriptionItem
  showDeleteSubModal.value = true
}

const handleConfirmDeleteDashboardSub = async (payload: { subscriptionId: number; confirmText: string }) => {
  if (deletingSubBusy.value) return
  deletingSubBusy.value = true
  try {
    const res = await apiClient.deleteUserSubscription(payload.subscriptionId, payload.confirmText)
    showDeleteSubModal.value = false
    deletingDashboardSub.value = null
    if (detailSubscriptionId.value === payload.subscriptionId) {
      showDetailSubModal.value = false
      detailSubscriptionId.value = null
    }
    if (res.deleted?.was_primary && res.promoted_primary_name) {
      message.success(`订阅已永久作废，已自动切换至「${res.promoted_primary_name}」，客户端刷新订阅即可生效`)
    } else {
      message.success('订阅已永久删除并作废')
    }
    await Promise.all([loadSubscribeInfo(), authStore.fetchUserInfo()])
  } catch (error: any) {
    message.error(error?.response?.data?.message || '删除订阅失败')
  } finally {
    deletingSubBusy.value = false
  }
}

const handleResetSelectedSubLink = async () => {
  if (resettingSubLink.value) return
  if (!window.confirm('重置订阅链接后，原统一链接及该账号下所有有效订阅已导入的旧节点都将立即失效，需在客户端重新导入新链接。确认重置吗？')) {
    return
  }
  resettingSubLink.value = true
  try {
    const newUrl = await apiClient.resetSubscribe()
    if (subscribeInfo.value) {
      subscribeInfo.value.subscribe_url = newUrl
      if (Array.isArray(subscribeInfo.value.subscriptions)) {
        subscribeInfo.value.subscriptions.forEach((s: any) => {
          s.subscribe_url = newUrl
        })
      }
    }
    message.success('统一订阅链接与全部有效订阅密钥已重置，原链接已失效')
    await loadSubscribeInfo()
  } catch (error: any) {
    message.error(error?.response?.data?.message || '重置订阅链接失败')
  } finally {
    resettingSubLink.value = false
  }
}

const openMobileAccountModal = () => {
  showMobileAccountModal.value = true
}

const closeMobileAccountModal = () => {
  showMobileAccountModal.value = false
}

const openRechargeFromMobileAccount = () => {
  showMobileAccountModal.value = false
  showRechargeModal.value = true
}

const goToPlansFromMobileAccount = () => {
  showMobileAccountModal.value = false
  router.push('/plans')
}

const goToProfileFromMobileAccount = () => {
  showMobileAccountModal.value = false
  router.push({ name: 'Profile' })
}

const handleLogoutFromMobileAccount = () => {
  const confirmText = currentLocale.value === 'en-US'
    ? 'Are you sure you want to sign out of your current account?'
    : '确定要退出当前账号登录吗？'
  if (!window.confirm(confirmText)) return
  showMobileAccountModal.value = false
  authStore.logout()
  message.success(tString('common.success.logout'))
  router.replace('/login')
}

const handleMobileAccountKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    if (showMobileAccountModal.value) {
      showMobileAccountModal.value = false
    }
    if (showMobileSubLinksModal.value) {
      showMobileSubLinksModal.value = false
    }
  }
}

// 重置流量相关状态
const resettingTraffic = ref(false)
const showResetTrafficModal = ref(false)

// 未支付订单相关状态
const unpaidOrder = ref<any>(null)

// 流量使用率提醒相关状态
const showTrafficAlert = ref(false)

// 通知相关状态
const notices = ref<NoticeWithPopup[]>([])
const noticesLoading = ref(true)
const noticeDetailsCache = ref<Map<number, NoticeWithPopup>>(new Map()) // 通知详情缓存
const isAutoPopupNotice = ref(false)
let autoPopupTimer: number | null = null
let isDashboardUnmounted = false

// 公告自动弹窗配置
const noticePopupConfig = computed(() => getNoticePopupConfig((window as any).V2BOARD_CONFIG))
const canDismissAutoPopup = computed(
  () => isAutoPopupNotice.value && noticePopupConfig.value.intervalMinutes > 0
)

// 后端类型判断（Xboard 后端自动适配充值开关、流量重置阈值与公告格式）
const isXboard = computed(() => isXboardBackend((window as any).V2BOARD_CONFIG))
const trafficResetThreshold = computed(() => (isXboard.value ? 70 : 80))

// 当前订阅是否允许发起流量重置（V2Board 要求 reset_price 非空，Xboard 只要有套餐即可由后端校验）
const canResetTraffic = computed(() => {
  const plan = subscribeInfo.value?.plan
  if (!plan) return false
  if (isXboard.value) return true
  return plan.reset_price !== null && plan.reset_price !== undefined
})

// 功能开关（Xboard 不支持 V2Board 的余额充值订单链路，自动隐藏）
const isRechargeEnabled = computed(() => {
  if (isXboard.value) return false
  return (window as any).V2BOARD_CONFIG?.FEATURES?.RECHARGE_ENABLED !== false
})
const showNoticeModal = ref(false)
const selectedNotice = ref<Notice | null>(null)
const showPaymentRedirectModal = ref(false)
const paymentRedirectUrl = ref('')
const paymentRedirectBlocked = ref(false)
const checkingPaymentStatus = ref(false)
const payingOrder = ref(false)

// 订阅链接模态框相关
const showSubscriptionModal = ref(false)
const currentSubscriptionType = ref('')
const currentSubscriptionUrl = ref('')
const modalTitle = ref('')
const modalSubtitle = ref('')
const modalMode = ref('normal')
const manualInstructions = ref('')





// 平台图标SVG组件
const platformIconSvgs = {
  windows: `<svg width="20" height="20" viewBox="0 0 1024 1024" fill="currentColor">
    <path d="M0 139.392L409.429333 81.92l0.170667 407.210667-409.216 2.389333L0 139.392z m409.301333 395.818667L409.6 942.08 0 884.181333V532.48l409.301333 2.730667z m41.258667-454.186667L1024 0v487.125333l-573.44 4.394667V81.024zM1024 533.333333L1023.872 1024l-572.501333-79.274667-0.810667-412.245333 573.44 0.896z"/>
  </svg>`,
  android: `<svg width="20" height="20" viewBox="0 0 1024 1024" fill="currentColor">
    <path d="M275.2 748.8c0 21.7344 17.7664 39.4752 39.4752 39.4752h39.4752v138.1376c0 32.7424 26.4448 59.2128 59.2128 59.2128s59.2128-26.4448 59.2128-59.2128v-138.1376h78.9248v138.1376a59.136 59.136 0 0 0 59.2128 59.2128 59.136 59.136 0 0 0 59.2128-59.2128v-138.1376h39.4752c21.7344 0 39.4752-17.7408 39.4752-39.4752V354.1504h-473.6V748.8zM176.5376 354.1504a59.136 59.136 0 0 0-59.2128 59.2128v276.2496c0 32.768 26.4448 59.2128 59.2128 59.2128s59.2128-26.4192 59.2128-59.2128V413.3632a59.136 59.136 0 0 0-59.2128-59.2128z m670.9248 0a59.136 59.136 0 0 0-59.2128 59.2128v276.2496c0 32.768 26.4448 59.2128 59.2128 59.2128s59.2128-26.4192 59.2128-59.2128V413.3632a59.1616 59.1616 0 0 0-59.2128-59.2128z m-196.1728-230.4512l51.5328-51.5072a19.6864 19.6864 0 1 0-27.8528-27.8272l-58.3936 58.2144A235.3152 235.3152 0 0 0 512 77.9008a235.008 235.008 0 0 0-105.1648 24.8576l-58.624-58.624a19.6608 19.6608 0 1 0-27.8016 27.8272l51.712 51.712c-58.5984 43.2128-96.896 112.6656-96.896 191.0016h473.6c-0.0256-78.5152-38.5024-147.968-97.536-190.976z m-218.2144 112.0512h-39.4752V196.3008h39.4752v39.4496z m197.3248 0h-39.4752V196.3008h39.4752v39.4496z"/>
  </svg>`,
  ios: `<svg width="20" height="20" viewBox="0 0 1024 1024" fill="currentColor">
    <path d="M812.2 550.8c-7.2-96.1 56.4-156.8 116.4-199-56.4-50.6-105.4-99.5-209.1-104.5-83.6-3.4-121.8 43.8-200 45.5-72.7 1.7-67.3-52.3-218.2-37.1C170.5 269.2 55.9 390.6 65 560.9c9.1 183.8 147.3 438.3 276.3 438.3 90.9-1.7 112.7-42.1 187.3-42.1 92.7 0 114.5 50.6 187.3 40.5C841.4 980.7 959.5 797 959.5 738c-69.1-33.8-138.2-91.1-147.3-187.2z m-105.4-526C534.1 46.7 485 193.4 494.1 260.8c132.7 6.7 232.7-123.1 212.7-236z"/>
  </svg>`
}

// 平台名称映射
const platformNames = {
  windows: 'Windows 客户端',
  android: 'Android 客户端',
  ios: 'iOS 客户端'
}

// 平台主题色映射
const platformThemes = {
  windows: {
    primary: '#0078D4',
    secondary: '#106EBE',
    background: 'linear-gradient(135deg, rgba(0, 120, 212, 0.15) 0%, rgba(16, 110, 190, 0.25) 100%)'
  },
  android: {
    primary: '#3DDC84',
    secondary: '#00C853',
    background: 'linear-gradient(135deg, rgba(61, 220, 132, 0.15) 0%, rgba(0, 200, 83, 0.25) 100%)'
  },
  ios: {
    primary: '#007AFF',
    secondary: '#0056CC',
    background: 'linear-gradient(135deg, rgba(0, 122, 255, 0.15) 0%, rgba(0, 86, 204, 0.25) 100%)'
  }
}

// 获取当前平台的主题
const currentTheme = computed(() => {
  return platformThemes[selectedPlatform.value as keyof typeof platformThemes] || platformThemes.windows
})



// 格式化邮箱显示
const formatEmailDisplay = (email: string): string => {
  if (!email || !email.includes('@')) return email

  const [username] = email.split('@')

  // 如果用户名太长，进行截断
  if (username.length > 12) {
    return username.substring(0, 12) + '...'
  }

  return username
}

// 获取邮箱域名
const getEmailDomain = (email: string): string => {
  if (!email || !email.includes('@')) return ''
  return '@' + email.split('@')[1]
}

// 复制邮箱到剪贴板
const copyEmail = async () => {
  const email = authStore.user?.email
  if (!email) return

  const ok = await copyText(email)
  if (ok) {
    message.success('邮箱已复制到剪贴板')
  } else {
    message.warning('复制失败，请手动复制')
  }
}

// 获取订阅信息
const fetchSubscribeInfo = async () => {
  if (loadingSubscribeInfo.value) return

  loadingSubscribeInfo.value = true
  try {
    subscribeInfo.value = await apiClient.getSubscribeInfo()
  } catch (error) {
    // 静默处理错误
  } finally {
    loadingSubscribeInfo.value = false
  }
}

// 流量相关计算
const usedTraffic = computed(() => {
  // 优先使用订阅信息中的数据，如果没有则使用authStore中的数据
  if (subscribeInfo.value) {
    return (subscribeInfo.value.u || 0) + (subscribeInfo.value.d || 0)
  }
  return (authStore.user?.u || 0) + (authStore.user?.d || 0)
})

const totalTraffic = computed(() => {
  // 优先使用订阅信息中的数据
  if (subscribeInfo.value) {
    return subscribeInfo.value.transfer_enable || 0
  }
  return authStore.user?.transfer_enable || 0
})

const remainingTraffic = computed(() => {
  return Math.max(0, totalTraffic.value - usedTraffic.value)
})

const trafficPercentage = computed(() => {
  const total = totalTraffic.value
  if (total === 0) return 0
  return Math.min(100, (usedTraffic.value / total) * 100)
})

const trafficColor = computed(() => {
  const percentage = trafficPercentage.value
  if (percentage >= 90) return '#ff4757'
  if (percentage >= 70) return '#ffa502'
  return '#2ed573'
})

const trafficStatusClass = computed(() => {
  const percentage = trafficPercentage.value
  if (percentage >= 90) return 'status-danger'
  if (percentage >= 70) return 'status-warning'
  return 'status-normal'
})

const trafficStatusText = computed(() => {
  const percentage = trafficPercentage.value
  if (percentage >= 100) return tString('app.dashboard.statusExhausted')
  if (percentage >= 90) return tString('app.dashboard.statusDanger')
  if (percentage >= 70) return tString('app.dashboard.statusWarning')
  return tString('app.dashboard.statusNormal')
})

// 生成分段进度弧线 - 确保颜色正确跟随弧形
const getProgressSegments = (percentage: number): Array<{path: string; color: string; opacity: number}> => {
  const segments: Array<{path: string; color: string; opacity: number}> = []
  if (percentage <= 0) return segments

  // 将进度分成多个小段，每段5度
  const totalAngle = (percentage / 100) * 180 // 总角度
  const segmentAngle = 5 // 每段5度
  const numSegments = Math.ceil(totalAngle / segmentAngle)

  for (let i = 0; i < numSegments; i++) {
    const startAngle = i * segmentAngle
    const endAngle = Math.min((i + 1) * segmentAngle, totalAngle)

    // 计算起点和终点坐标
    const startRadians = startAngle * Math.PI / 180
    const endRadians = endAngle * Math.PI / 180

    const startX = 120 + 95 * Math.cos(Math.PI - startRadians)
    const startY = 105 - 95 * Math.sin(Math.PI - startRadians)
    const endX = 120 + 95 * Math.cos(Math.PI - endRadians)
    const endY = 105 - 95 * Math.sin(Math.PI - endRadians)

    // 生成小弧段路径
    const path = `M ${startX} ${startY} A 95 95 0 0 1 ${endX} ${endY}`

    // 根据位置计算颜色和透明度
    const opacity = 1 - (i / numSegments) * 0.3 // 渐变透明度效果

    segments.push({
      path,
      color: trafficColor.value,
      opacity
    })
  }

  return segments
}


// 格式化金额
const formatMoney = (amount?: number) => {
  if (amount === undefined || amount === null) return '0.00'
  return (amount / 100).toFixed(2)
}

// 格式化流量（简短版本）
const formatTrafficShort = (bytes: number) => {
  if (!bytes) return '0GB'
  
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const k = 1024
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  if (i >= units.length) return '∞'
  
  const value = bytes / Math.pow(k, i)
  return `${value.toFixed(i === 0 ? 0 : 1)}${units[i]}`
}

// 格式化剩余天数
const formatExpireDays = (expiredAt?: number | null) => {
  if (!expiredAt) return '永久'

  const now = Date.now()
  const expireTime = expiredAt * 1000
  const diffTime = expireTime - now

  if (diffTime <= 0) return tString('app.dashboard.expired')

  const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return `${days} ${tString('app.common.daysUnit')}`
}

// 格式化到期时间
const formatExpireTime = (expiredAt?: number | null) => {
  if (!expiredAt) return tString('app.dashboard.neverExpire')

  const expireDate = new Date(expiredAt * 1000)
  const now = new Date()

  if (expireDate <= now) return tString('app.dashboard.expired')

  return expireDate.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 快捷充值金额
const quickAmounts = [10, 20, 50, 100, 200, 500]

// 检测是否为移动端布局
const shouldUseMobileLayout = () => {
  return window.innerWidth <= 768
}

// 处理充值
const handleRecharge = async () => {
  if (!rechargeAmount.value || rechargeAmount.value <= 0) {
    message.error('请输入有效的充值金额')
    return
  }

  try {
    recharging.value = true
    message.loading('正在创建充值订单...')

    // 创建充值订单
    const response = await (apiClient as any).instance.post('/api/v1/user/order/save', {
      plan_id: 0,
      period: 'deposit',
      deposit_amount: rechargeAmount.value * 100 // 转换为分
    })

    const tradeNo = response.data.data
    message.destroyAll()
    message.success('充值订单创建成功！')

    // 关闭充值模态框
    showRechargeModal.value = false

    // 获取支付方式并直接弹出支付选择
    try {
      message.loading('正在获取支付方式...')
      const methods = await apiClient.getPaymentMethods()
      message.destroyAll()

      if (methods && methods.length > 0) {
        // 设置支付信息
        paymentTradeNo.value = tradeNo
        paymentAmount.value = rechargeAmount.value * 100 // 保存为分
        paymentMethods.value = methods

        // 显示支付方式选择模态框
        showPaymentMethodModal.value = true
      } else {
        message.error('没有可用的支付方式，请联系管理员')
        // 跳转到订单页面
        router.push(`/orders?trade_no=${tradeNo}`)
      }
    } catch (error) {
      message.destroyAll()
      message.error('获取支付方式失败，跳转到订单页面')
      // 跳转到订单页面
      router.push(`/orders?trade_no=${tradeNo}`)
    }

    // 重置充值金额
    rechargeAmount.value = null

  } catch (error: any) {
    message.destroyAll()

    let errorMessage = '充值失败，请稍后重试'
    if (error.response?.data?.message) {
      errorMessage = error.response.data.message
    } else if (error.message) {
      errorMessage = error.message
    }

    message.error(errorMessage)
  } finally {
    recharging.value = false
  }
}

// 选择支付方式（在 await 前同步预开窗口，规避 Safari 异步拦截）
const selectPaymentMethod = async (method: any) => {
  if (payingOrder.value) return
  if (!paymentTradeNo.value) {
    message.error('没有可支付的订单，请重试')
    return
  }

  payingOrder.value = true
  selectedPaymentMethod.value = method
  showPaymentMethodModal.value = false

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
    message.loading('正在处理支付...')

    // 调用checkout API对已存在的订单进行支付
    const paymentResult = await apiClient.checkoutOrder(tradeNo, method.id)

    // 检查返回数据结构
    if (!paymentResult || typeof paymentResult.type === 'undefined') {
      closePreopenedWindow(preopenedWindow)
      message.destroyAll()
      message.error('支付结果数据格式错误，请重试')
      return
    }

    message.destroyAll()

    // 根据支付类型处理
    if (paymentResult.type === 0) {
      // 二维码支付
      if (!paymentResult.data) {
        closePreopenedWindow(preopenedWindow)
        message.error('二维码URL为空，请重试')
        return
      }

      // 检测是否为移动端或平板端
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
      // 跳转支付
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
      message.success('支付成功！')

      // 刷新用户信息与订阅状态
      await Promise.all([authStore.fetchUserInfo(), loadSubscribeInfo(), checkUnpaidOrders()])

      // 不跳转，留在当前页面
      return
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
        message.success('支付成功！')
        await Promise.all([authStore.fetchUserInfo(), loadSubscribeInfo(), checkUnpaidOrders()])
      }
    } else {
      closePreopenedWindow(preopenedWindow)
      // 其他类型
      message.error('未知的支付类型，请重试')
    }

  } catch (error: any) {
    closePreopenedWindow(preopenedWindow)
    message.destroyAll()

    let errorMessage = '支付处理失败，请稍后重试'
    if (error.response?.data?.message) {
      errorMessage = error.response.data.message
    } else if (error.message) {
      errorMessage = error.message
    }

    message.error(errorMessage)

    // 支付失败时跳转到订单页面
    router.push(`/orders?trade_no=${tradeNo}`)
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

      // 刷新用户信息、订阅与未支付订单
      await Promise.all([authStore.fetchUserInfo(), loadSubscribeInfo(), checkUnpaidOrders()])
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

// 处理二维码加载错误
const handleQrCodeError = () => {
  qrCodeError.value = true
  message.error('二维码生成失败，请尝试点击下方按钮直接打开支付链接')
}

// 平台选择
const selectPlatform = (platform: string) => {
  selectedPlatform.value = platform
}

// 移动端平台展开切换
const toggleMobilePlatformExpanded = (platform: string) => {
  const expanded = expandedPlatforms.value
  if (expanded.has(platform)) {
    expanded.delete(platform)
  } else {
    expanded.add(platform)
  }
  // 触发响应式更新
  expandedPlatforms.value = new Set(expanded)
}

// 检查移动端平台是否展开
const isMobilePlatformExpanded = (platform: string) => {
  return expandedPlatforms.value.has(platform)
}

// 统一的平台点击处理
const handlePlatformClick = (platform: string) => {
  // 检查是否为移动端
  const isMobile = window.innerWidth <= 768

  if (isMobile) {
    // 移动端：切换展开状态
    toggleMobilePlatformExpanded(platform)
  } else {
    // 桌面端：选择平台
    selectPlatform(platform)
  }
}

// 订阅链接展开切换
const toggleSubscriptionExpanded = () => {
  isSubscriptionExpanded.value = !isSubscriptionExpanded.value
}





// 获取平台标题
const getPlatformTitle = (platform: string) => {
  const prefixMap: Record<string, string> = {
    windows: 'Windows',
    android: 'Android',
    ios: 'iOS'
  }
  const prefix = prefixMap[platform]
  return prefix ? `${prefix} ${tString('app.dashboard.clientSuffix')}` : tString('app.dashboard.clientSuffix')
}

// 获取平台图标SVG
const getPlatformIconSvg = (platform: string) => {
  return platformIconSvgs[platform as keyof typeof platformIconSvgs] || platformIconSvgs.windows
}

// 获取平台对应的应用（从运行时配置文件）
const getPlatformApps = (platform: string) => {
  const config = (window as any).V2BOARD_CONFIG
  if (!config || !config.CLIENTS || !config.CLIENTS[platform]) {
    return []
  }

  // 将对象转换为数组，并添加key信息
  const platformClients = config.CLIENTS[platform]
  return Object.keys(platformClients).map(key => ({
    key,
    ...platformClients[key]
  }))
}



// 加载订阅信息（主页面始终以当前主下发订阅为准）
const loadSubscribeInfo = async () => {
  subscriptionLoading.value = true
  try {
    subscribeInfo.value = await apiClient.getSubscribe()

    // 初始化自动续费状态
    initAutoRenewalStatus()
  } catch (error: any) {
    message.error(error.response?.data?.message || '加载订阅信息失败')
  } finally {
    subscriptionLoading.value = false
  }
}

// 初始化自动续费状态
const initAutoRenewalStatus = () => {
  if (authStore.user) {
    autoRenewalEnabled.value = authStore.user.auto_renewal ?? 0
  }
}

// 处理自动续费开关变化
const handleAutoRenewalChange = async (value: number) => {
  savingAutoRenewal.value = true
  try {
    await apiClient.updateUserSettings({
      auto_renewal: value
    })

    // 更新本地用户信息
    if (authStore.user) {
      authStore.user.auto_renewal = value
      authStore.persistUser()
    }

    message.success(value === 1 ? '自动续费已开启' : '自动续费已关闭')
  } catch (error: any) {
    // 如果保存失败，恢复原来的状态
    autoRenewalEnabled.value = autoRenewalEnabled.value === 1 ? 0 : 1
    const errorMsg = error.response?.data?.message || '设置自动续费失败'
    message.error(errorMsg)
  } finally {
    savingAutoRenewal.value = false
  }
}

// 检查未支付订单
const checkUnpaidOrders = async () => {
  try {
    const orders = await apiClient.getOrders(0) // 获取状态为0的订单
    if (orders && orders.length > 0) {
      // 取最新的未支付订单
      unpaidOrder.value = orders[0]
    }
  } catch (error: any) {
    // 静默处理错误
  }
}

// 前往支付页面
const goToPayment = () => {
  if (unpaidOrder.value) {
    router.push(`/orders?trade_no=${unpaidOrder.value.trade_no}`)
  }
}

// 关闭提醒
const dismissAlert = () => {
  unpaidOrder.value = null
}

// 关闭流量提醒
const dismissTrafficAlert = () => {
  showTrafficAlert.value = false
  // 可以在这里添加本地存储，避免重复提醒
  localStorage.setItem('traffic_alert_dismissed', Date.now().toString())
}

// 检查是否需要显示流量使用率提醒
const checkTrafficAlert = () => {
  const user = authStore.user
  const plan = subscribeInfo.value?.plan

  if (!user || !plan) return

  // 检查流量使用率是否 >= 80%
  const trafficUsageRate = trafficPercentage.value
  const isNotExpired = !user.expired_at || user.expired_at > Date.now() / 1000

  // 检查是否在24小时内已经关闭过提醒
  const lastDismissed = localStorage.getItem('traffic_alert_dismissed')
  const shouldShowAlert = !lastDismissed || (Date.now() - parseInt(lastDismissed)) > 24 * 60 * 60 * 1000

  // 显示条件：流量使用率达到阈值（V2Board 80% / Xboard 70%） && 订阅未过期 && 24小时内未关闭过
  if (trafficUsageRate >= trafficResetThreshold.value && isNotExpired && shouldShowAlert) {
    showTrafficAlert.value = true
  }
}

// 显示重置流量模态框（可绑定指定单条订阅）
const openResetTrafficModal = (targetSub?: UserSubscriptionItem | null) => {
  const sub = targetSub ?? primaryDashboardSub.value ?? null
  resetTrafficTargetSub.value = sub
  const plan = sub?.plan ?? subscribeInfo.value?.plan
  const allowed = Boolean(plan && (isXboard.value || (plan.reset_price !== null && plan.reset_price !== undefined)))
  if (!allowed) {
    message.error('当前套餐不支持重置流量')
    return
  }
  showResetTrafficModal.value = true
}

// 确认重置流量
const confirmResetTraffic = async () => {
  const targetSub = resetTrafficTargetSub.value ?? primaryDashboardSub.value ?? null
  const plan = targetSub?.plan ?? subscribeInfo.value?.plan
  const user = authStore.user

  const allowed = Boolean(plan && (isXboard.value || (plan.reset_price !== null && plan.reset_price !== undefined)))
  if (!allowed) {
    message.error('当前套餐不支持重置流量')
    return
  }

  const targetPlanId = targetSub?.plan_id || subscribeInfo.value?.plan?.id || user?.plan_id
  if (!targetPlanId) {
    message.error('未找到有效订阅信息')
    return
  }

  try {
    resettingTraffic.value = true
    message.loading('正在创建重置流量订单...')

    const orderData: any = {
      period: 'reset_price',
      plan_id: targetPlanId
    }
    if (targetSub?.id) {
      orderData.subscription_id = targetSub.id
    }

    const response = await apiClient.createOrder(orderData)
    message.destroyAll()

    // 关闭模态框
    showResetTrafficModal.value = false
    resetTrafficTargetSub.value = null

    // 如果是免费重置（价格为0），直接完成支付
    if (plan?.reset_price === 0) {
      message.loading('正在激活免费重置...')
      try {
        await apiClient.checkoutOrder(response, 0)
        message.destroyAll()
        message.success('流量重置成功！')

        // 刷新用户信息和订阅信息
        await authStore.fetchUserInfo()
        await loadSubscribeInfo()
        return
      } catch (error) {
        message.destroyAll()
        message.error('自动激活失败，跳转到支付页面')
      }
    }

    // 付费重置，跳转到订单页面进行支付
    router.push(`/orders?trade_no=${response}`)

  } catch (error: any) {
    message.destroyAll()
    const errorMsg = error.response?.data?.message || '创建重置流量订单失败'
    message.error(errorMsg)
    console.error('重置流量失败:', error)
  } finally {
    resettingTraffic.value = false
  }
}

// 获取周期文本
const getPeriodText = (period: string) => {
  const key = `app.period.${period}`
  const translated = tString(key)
  return translated !== key ? translated : period
}



// 下载客户端应用
const openClientAppHandler = (app: any) => {
  downloadClientApp(app)
}

// 刷新订阅链接并同步弹窗内展示的 URL（适配 Xboard SubscribeExpire 限时/单次 grant）
const refreshCurrentSubscriptionUrl = async (force = false) => {
  try {
    subscriptionLoading.value = true
    subscribeInfo.value = await apiClient.getSubscribe({
      refresh: force || undefined,
    })
    if (currentSubscriptionType.value) {
      currentSubscriptionUrl.value = getSubscriptionUrlByType(currentSubscriptionType.value)
    }
    if (force) {
      message.success('已生成新的订阅链接')
    }
  } catch (error: any) {
    message.error(error?.response?.data?.message || '刷新订阅链接失败')
  } finally {
    subscriptionLoading.value = false
  }
}

// 打开订阅链接模态框
const openSubscriptionModal = async (type: string) => {
  if (!subscribeInfo.value?.subscribe_url) {
    message.error('订阅链接不可用')
    return
  }

  currentSubscriptionType.value = type
  currentSubscriptionUrl.value = getSubscriptionUrlByType(type)
  modalTitle.value = getModalTitle(type)
  modalSubtitle.value = getModalSubtitle(type)
  modalMode.value = 'normal'  // 重置为普通模式
  manualInstructions.value = ''  // 清空手动指导
  showSubscriptionModal.value = true

  // Xboard SubscribeExpire 模式下打开弹窗同步最新待用链接（未过期则复用，已过期自动签发）
  if (isXboard.value) {
    refreshCurrentSubscriptionUrl(false)
  }
}

// 根据类型获取订阅链接
const getSubscriptionUrlByType = (type: string) => {
  const baseUrl = subscribeInfo.value?.subscribe_url || ''

  switch (type) {
    case 'nextin':
      return baseUrl + '&flag=meta'
    case 'clash-verge':
      return baseUrl + '&flag=verge'
    case 'clash-meta':
      return baseUrl + '&flag=meta'
    case 'flclash':
      return baseUrl + '&flag=meta'
    case 'clash-nyanpasu':
      return baseUrl + '&flag=meta'
    case 'stash':
      return baseUrl + '&flag=meta'
    case 'v2ray':
      return baseUrl + '&flag=v2ray'
    case 'shadowrocket':
      return baseUrl + '&flag=shadowrocket'
    case 'singbox':
      return baseUrl + '&flag=singbox'
    case 'hiddify':
      return baseUrl + '&flag=sing'  // Hiddify使用Singbox协议
    case 'quantumult':
      return baseUrl + '&flag=quantumult'
    case 'surge':
      return baseUrl + '&flag=surge'
    case 'loon':
      return baseUrl + '&flag=loon'
    default:
      return baseUrl
  }
}

// 获取模态框标题和副标题
const getModalTitle = (type: string) => {
  const titles = {
    general: '通用订阅链接',
    nextin: 'Nextin 订阅链接',
    'clash-verge': 'Clash Verge 订阅链接',
    'clash-meta': 'ClashMeta 订阅链接',
    flclash: 'FlClash 订阅链接',
    'clash-nyanpasu': 'Clash Nyanpasu 订阅链接',
    stash: 'Stash 订阅链接',
    v2ray: 'V2Ray 订阅链接',
    shadowrocket: 'Shadowrocket 订阅链接',

    singbox: 'SingBox 订阅链接',
    hiddify: 'Hiddify 订阅链接',
    quantumult: 'QuantumultX 订阅链接',
    surge: 'Surge 订阅链接',
    loon: 'Loon 订阅链接'
  }
  return titles[type as keyof typeof titles] || '订阅链接'
}

const getModalSubtitle = (type: string) => {
  const subtitles = {
    general: '适用于大部分客户端',
    nextin: '适用于 iOS App Store 正版 Nextin 客户端',
    'clash-verge': '适用于 Clash Verge 客户端',
    'clash-meta': '适用于 ClashMeta 系列客户端',
    flclash: '适用于 FlClash 客户端',
    'clash-nyanpasu': '适用于 Clash Nyanpasu 客户端',
    stash: '适用于 Stash 客户端',
    v2ray: '适用于 V2Ray 系列客户端',
    shadowrocket: '适用于 Shadowrocket 客户端',

    singbox: '适用于 SingBox 系列客户端',
    hiddify: '适用于 Hiddify 系列客户端',
    quantumult: '适用于 QuantumultX 客户端',
    surge: '适用于 Surge 系列客户端',
    loon: '适用于 Loon 系列客户端'
  }
  return subtitles[type as keyof typeof subtitles] || ''
}

const getClientIcon = (type: string) => {
  const icons = {
    general: '', // 通用订阅使用默认SVG图标
    nextin: '/icons/clients/nextin.jpg',
    'clash-verge': '/icons/clients/clash-verge.png',
    'clash-meta': '/icons/clients/clash-meta.png',
    flclash: '/icons/clients/flclash.png',
    'clash-nyanpasu': '/icons/clients/clash-nyanpasu.png',
    stash: '/icons/clients/stash.png',
    v2ray: '/icons/clients/v2ray.png',
    shadowrocket: '/icons/clients/shadowrocket.png',
    singbox: '/icons/clients/singbox.png',
    hiddify: '/icons/clients/hiddify.png',
    quantumult: '/icons/clients/quantumult.png',
    surge: '/icons/clients/surge.png',
    loon: '/icons/clients/loon.png'
  }
  return icons[type as keyof typeof icons] || ''
}



// 获取支持的客户端（基于V2Board原版umi.js扩展）
const getSupportedClients = (type: string) => {
  // 客户端图标映射（确保使用本地图标）
  const clientIconMap: Record<string, string> = {
    'Nextin': '/icons/clients/nextin.jpg',
    'V2rayN': '/icons/clients/v2ray.png',
    'V2rayNG': '/icons/clients/v2ray.png',
    'Clash Verge': '/icons/clients/clash-verge.png',
    'ClashMeta': '/icons/clients/clash-meta.png',
    'ClashX': '/icons/clients/clash-meta.png',
    'Clash Nyanpasu': '/icons/clients/clash-nyanpasu.png',
    'FlClash': '/icons/clients/flclash.png',
    'Stash': '/icons/clients/stash.png',
    'SingBox': '/icons/clients/singbox.png',
    'NekoBox for Android': '/icons/clients/clash-meta.png',
    'ClashMeta For Android': '/icons/clients/clash-meta.png',
    'Shadowrocket': '/icons/clients/shadowrocket.png',
    'QuantumultX': '/icons/clients/quantumult.png',
    'Surge': '/icons/clients/surge.png',
    'Surfboard': '/icons/clients/surge.png',
    'Loon': '/icons/clients/loon.png',
    'hiddify': '/icons/clients/hiddify.png'
  }

  // 根据订阅类型返回对应的客户端（参考V2Board原版umi.js）
  const supportedClientNames: Record<string, string[]> = {
    general: [], // 通用订阅不支持一键导入，需要手动配置
    nextin: ['Nextin'], // iOS App Store 正版 Nextin 一键导入
    'clash-verge': ['Clash Verge'], // Clash Verge专用
    'clash-meta': ['ClashMeta'], // ClashMeta专用
    flclash: ['FlClash'], // FlClash专用
    'clash-nyanpasu': ['Clash Nyanpasu'], // Clash Nyanpasu专用
    stash: ['Stash'], // Stash专用
    v2ray: ['V2rayNG'], // V2Ray系列（移除V2rayN，桌面软件不支持URL scheme）
    shadowrocket: ['Shadowrocket'], // Shadowrocket专用
    singbox: ['SingBox'], // SingBox系列（移除NekoBox，支持不稳定）
    hiddify: ['hiddify'], // Hiddify使用Singbox协议
    quantumult: [], // QuantumultX一键导入复杂，暂时移除
    surge: ['Surge'], // Surge专用
    loon: ['Loon'] // Loon专用
  }

  const clientNames = supportedClientNames[type as keyof typeof supportedClientNames] || []

  // 直接构建客户端列表，确保图标正确
  const supportedClients = clientNames.map(name => ({
    name,
    img: clientIconMap[name as keyof typeof clientIconMap] || '/icons/clients/default.png',
    key: name.toLowerCase().replace(/\s+/g, '-')
  }))

  return supportedClients
}


// 处理复制订阅链接
const handleCopySubscription = async (url: string) => {
  let targetUrl = url
  if (isSubscribeGrantStale(30)) {
    await refreshCurrentSubscriptionUrl(false)
    targetUrl = currentSubscriptionType.value
      ? getSubscriptionUrlByType(currentSubscriptionType.value)
      : (subscribeInfo.value?.subscribe_url || targetUrl)
  }
  const ok = await copyText(targetUrl)
  if (ok) {
    message.success('订阅链接已复制到剪贴板')
  } else {
    message.error('复制失败，请手动复制')
  }
}

// 处理导入到客户端
const handleImportToClient = async (client: any, url: string) => {
  let targetUrl = url
  if (isSubscribeGrantStale(30)) {
    await refreshCurrentSubscriptionUrl(false)
    targetUrl = currentSubscriptionType.value
      ? getSubscriptionUrlByType(currentSubscriptionType.value)
      : (subscribeInfo.value?.subscribe_url || targetUrl)
  }
  openClientApp(client, targetUrl, (config: any) => {
    // 如果需要手动导入，更新模态框为手动模式
    modalTitle.value = config.title
    modalSubtitle.value = config.subtitle
    modalMode.value = config.mode
    manualInstructions.value = config.manualInstructions
    currentSubscriptionUrl.value = config.subscriptionUrl
    // 模态框已经打开，只需要切换模式
  })
}



// 解析公告数据，统一复用 normalizeNoticeData（兼容 Xboard JSON 活动公告与 <popup> 指令）
const normalizeNoticeItem = (notice: Notice): NoticeWithPopup => normalizeNoticeData(notice)

// 获取当前用户的本地记录隔离标识
const getNoticeUserScope = () => authStore.user?.id ?? authStore.user?.email ?? null

// 流量与套餐发放一次性变动提示状态
const pendingGrantNotices = ref<TrafficGrantNotice[]>([])
const showGrantNoticeModal = ref(false)

const loadTrafficGrantNotices = async () => {
  if (!isXboardBackend()) {
    pendingGrantNotices.value = []
    return
  }
  try {
    pendingGrantNotices.value = await apiClient.getTrafficGrantNotices()
  } catch {
    pendingGrantNotices.value = []
  }
}

const handleGrantNoticeAcked = (id: number) => {
  pendingGrantNotices.value = pendingGrantNotices.value.filter((item) => item.id !== id)
}

const handleGrantNoticesFinished = async () => {
  showGrantNoticeModal.value = false
  releaseNoticeLayer('grant')
  finishGrantNoticeGate()
  if (!isDashboardUnmounted) {
    await loadSubscribeInfo().catch(() => undefined)
    const openedGuide = await checkAndTriggerPostPurchaseGuide()
    if (!openedGuide) {
      scheduleAutoPopupNotice()
    }
  }
}

// 判断当前是否已有弹窗打开，避免自动弹窗与其他弹窗叠加冲突（含顶栏铃铛公告列表）
const hasActiveModalOpen = () =>
  showGrantNoticeModal.value ||
  showPostPurchaseGuideModal.value ||
  showOtherSubClients.value ||
  grantNoticeGateBusy.value ||
  activeNoticeLayer.value === 'grant' ||
  activeNoticeLayer.value === 'session' ||
  showNoticeModal.value ||
  activeNoticeLayer.value === 'list' ||
  showSubscriptionModal.value ||
  showRechargeModal.value ||
  showPaymentMethodModal.value ||
  showPaymentModal.value ||
  showPaymentRedirectModal.value ||
  showResetTrafficModal.value ||
  showDetailSubModal.value ||
  showDeleteSubModal.value ||
  showMobileAccountModal.value ||
  showMobileSubLinksModal.value

// 公告详情弹窗与移动端顶栏公告列表保持互斥
watch(showNoticeModal, (visible) => {
  if (visible) {
    claimNoticeLayer('auto')
  } else {
    releaseNoticeLayer('auto')
  }
})

watch(activeNoticeLayer, (layer) => {
  if (layer === 'list') {
    clearAutoPopupTimer()
    if (showNoticeModal.value) {
      showNoticeModal.value = false
    }
  }
})

const clearAutoPopupTimer = () => {
  if (autoPopupTimer !== null) {
    window.clearTimeout(autoPopupTimer)
    autoPopupTimer = null
  }
}

// 检查配置并按需自动弹出最新公告
const scheduleAutoPopupNotice = () => {
  clearAutoPopupTimer()
  const popupCfg = noticePopupConfig.value
  if (!popupCfg.enabled || notices.value.length === 0) {
    return
  }

  const userScope = getNoticeUserScope()
  const targetNotice = pickAutoPopupNotice(notices.value, popupCfg.intervalMinutes, userScope)
  if (!targetNotice) {
    return
  }

  autoPopupTimer = window.setTimeout(async () => {
    autoPopupTimer = null
    if (isDashboardUnmounted || hasActiveModalOpen()) {
      return
    }

    let detailToShow: NoticeWithPopup = noticeDetailsCache.value.get(targetNotice.id) || targetNotice
    if (!noticeDetailsCache.value.has(targetNotice.id)) {
      try {
        const fetched = await apiClient.getNoticeDetail(targetNotice.id)
        detailToShow = normalizeNoticeItem(fetched)
        noticeDetailsCache.value.set(targetNotice.id, detailToShow)
      } catch {
        detailToShow = targetNotice
      }
    }

    if (isDashboardUnmounted || hasActiveModalOpen()) {
      return
    }

    selectedNotice.value = detailToShow
    isAutoPopupNotice.value = true
    showNoticeModal.value = true
    markNoticeViewed(targetNotice.id, { userScope })
  }, 260)
}

// 处理用户在自动弹窗中勾选“不再自动弹出此公告”
const handleDismissAutoPopup = (noticeId: number) => {
  markNoticeViewed(noticeId, { userScope: getNoticeUserScope(), dismissed: true })
}

// 处理公告弹窗关闭
const handleNoticeModalClose = () => {
  selectedNotice.value = null
  isAutoPopupNotice.value = false
}

// 加载通知列表
const loadNotices = async () => {
  try {
    noticesLoading.value = true
    const response = await apiClient.getNotices(1, 5) // 获取最新通知并按 toUser 过滤
    const hasPlan = Boolean(authStore.hasValidPlan)
    notices.value = (response.data || [])
      .map(normalizeNoticeItem)
      .filter((item) => shouldShowNoticeToUser(item, hasPlan))
      .slice(0, 3)

    // 预加载通知详情到缓存
    if (notices.value.length > 0) {
      // 并行加载所有通知的详情
      const detailPromises = notices.value.map(async (notice) => {
        try {
          const detail = await apiClient.getNoticeDetail(notice.id)
          noticeDetailsCache.value.set(notice.id, normalizeNoticeItem(detail))
        } catch (error) {
          // 如果获取详情失败，将列表数据作为缓存
          noticeDetailsCache.value.set(notice.id, notice)
        }
      })

      // 等待所有详情加载完成（不阻塞UI）
      Promise.all(detailPromises).catch(() => {
        // 忽略错误，不影响主流程
      })
    }
  } catch (error) {
    notices.value = []
  } finally {
    noticesLoading.value = false
  }
}

// 格式化通知时间
const formatNoticeTime = (timestamp: number) => {
  const now = Date.now() / 1000
  const diff = now - timestamp

  if (diff < 60 && diff >= 0) {
    return tString('app.common.justNow')
  } else if (diff < 3600 && diff >= 0) {
    return tString('app.common.minutesAgo', { n: Math.floor(diff / 60) })
  } else if (diff < 86400 && diff >= 0) {
    return tString('app.common.hoursAgo', { n: Math.floor(diff / 3600) })
  } else if (diff < 2592000 && diff >= 0) {
    return tString('app.common.daysAgo', { n: Math.floor(diff / 86400) })
  } else {
    const date = new Date(timestamp * 1000)
    return date.toLocaleDateString()
  }
}

// 处理通知点击
const handleNoticeClick = async (notice: Notice) => {
  isAutoPopupNotice.value = false
  markNoticeViewed(notice.id, { userScope: getNoticeUserScope() })

  // 优先使用缓存中的详情
  const cachedDetail = noticeDetailsCache.value.get(notice.id)
  if (cachedDetail) {
    selectedNotice.value = cachedDetail
    showNoticeModal.value = true
    return
  }

  // 如果缓存中没有，则实时获取
  try {
    const noticeDetail = normalizeNoticeItem(await apiClient.getNoticeDetail(notice.id))
    // 获取成功后更新缓存
    noticeDetailsCache.value.set(notice.id, noticeDetail)
    selectedNotice.value = noticeDetail
    showNoticeModal.value = true
  } catch (error) {
    // 如果获取详情失败，使用列表中的数据
    selectedNotice.value = notice
    showNoticeModal.value = true
  }
}

// 响应式布局处理
const handleResize = () => {
  if (window.innerWidth > 768) {
    if (showMobileAccountModal.value) {
      showMobileAccountModal.value = false
    }
    if (showMobileSubLinksModal.value) {
      showMobileSubLinksModal.value = false
    }
  }

  const mainLayout = document.querySelector('.main-layout')
  if (!mainLayout) return

  const containerWidth = mainLayout.parentElement?.clientWidth || 0
  const minRequiredWidth = 980 // 平板竖屏及更窄容器切换单列流式布局

  if (containerWidth < minRequiredWidth) {
    mainLayout.classList.add('force-vertical')
  } else {
    mainLayout.classList.remove('force-vertical')
  }
}

const initResponsiveLayout = () => {
  handleResize()
  window.addEventListener('resize', handleResize)
  window.addEventListener('keydown', handleMobileAccountKeydown)
}

// 初始化
onMounted(async () => {
  if (!authStore.isAuthenticated) {
    router.push('/login')
    return
  }

  // 优先占位最高优先级变动弹窗门禁，防止 SessionNotice 在首屏加载期间抢先弹出重叠
  beginGrantNoticeGate()

  // 初始化响应式布局
  initResponsiveLayout()

  // 异步精细判别访客系统（如 Chrome/Edge UA-CH 区分 Win10/11 与 Win7/32位）
  detectVisitorPlatform().then((plat) => {
    visitorPlatform.value = plat
  })

  loading.value = true
  try {
    // 并行执行首屏所需数据加载（去除重复的 getSubscribe 请求）
    await Promise.all([
      authStore.fetchUserInfo(),
      loadSubscribeInfo(),
      loadAppRelease(undefined, { keepLoadingIfEmpty: true }),
      loadNotices(),
      loadTrafficGrantNotices(),
      checkUnpaidOrders(),
      loadHomeTrafficLogs(),
      loadHomeServers()
    ])

    // 若前置网关未反代 /api/app-release（返回 SPA HTML 或空配置），自动提取订阅 token 静默直连 XBoard getVersion 补拉
    if (!hasValidReleaseDownload(appRelease.value)) {
      const fallbackToken = extractSubscribeToken(subscribeInfo.value)
      if (fallbackToken) {
        loadAppRelease(fallbackToken)
      } else {
        appReleaseLoading.value = false
      }
    } else {
      appReleaseLoading.value = false
    }

    // 所有首屏数据返回后统一计算提醒与开关状态，确保顶部提醒与主体同帧渲染
    initAutoRenewalStatus()
    checkTrafficAlert()
  } catch (error) {
    appReleaseLoading.value = false
    message.error('页面加载失败，请刷新重试')
  } finally {
    loading.value = false
  }

  await nextTick()
  handleResize()
  renderHomeTrendChart()
  window.addEventListener('resize', handleHomeTrendResize)
  document.addEventListener('visibilitychange', handleDashboardVisibilityChange)
  if (typeof ResizeObserver !== 'undefined' && homeTrendChartRef.value) {
    homeTrendResizeObserver = new ResizeObserver(() => {
      homeTrendChart?.resize()
    })
    homeTrendResizeObserver.observe(homeTrendChartRef.value)
  }
  homeThemeObserver = new MutationObserver(() => renderHomeTrendChart())
  homeThemeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

  // 首屏加载完成后：优先弹出未读的「流量与套餐变动」提示，其次检查新购订阅引导弹窗，最后放行普通公告
  if (!isDashboardUnmounted) {
    if (pendingGrantNotices.value.length > 0) {
      claimNoticeLayer('grant')
      showGrantNoticeModal.value = true
    } else {
      finishGrantNoticeGate()
      const openedGuide = await checkAndTriggerPostPurchaseGuide()
      if (!openedGuide) {
        scheduleAutoPopupNotice()
      }
    }
  } else {
    finishGrantNoticeGate()
  }
})

const handleHomeTrendResize = () => {
  homeTrendChart?.resize()
}

// 用户切回面板页签（如支付完成或下载完客户端后返回）时，检查新购订阅引导并按需后台静默刷新限时订阅链接
const handleDashboardVisibilityChange = async () => {
  if (document.visibilityState !== 'visible' || isDashboardUnmounted) return

  if (!showGrantNoticeModal.value && !showPostPurchaseGuideModal.value) {
    const openedGuide = await checkAndTriggerPostPurchaseGuide()
    if (openedGuide) {
      await Promise.all([authStore.fetchUserInfo(), loadSubscribeInfo()]).catch(() => undefined)
    }
  }

  if (
    !subscriptionLoading.value &&
    !copyingUniversalDirect.value &&
    isSubscribeGrantStale(90)
  ) {
    refreshCurrentSubscriptionUrl(false)
  }
}

// 清理事件监听器
onUnmounted(() => {
  isDashboardUnmounted = true
  clearAutoPopupTimer()
  if (guideHighlightTimer !== null) {
    window.clearTimeout(guideHighlightTimer)
    guideHighlightTimer = null
  }
  showGrantNoticeModal.value = false
  releaseNoticeLayer('grant')
  finishGrantNoticeGate()
  releaseNoticeLayer('auto')
  window.removeEventListener('resize', handleResize)
  window.removeEventListener('resize', handleHomeTrendResize)
  window.removeEventListener('keydown', handleMobileAccountKeydown)
  document.removeEventListener('visibilitychange', handleDashboardVisibilityChange)
  homeTrendResizeObserver?.disconnect()
  homeTrendResizeObserver = null
  homeThemeObserver?.disconnect()
  homeTrendChart?.dispose()
  homeTrendChart = null
})
</script>

<style scoped>
@import '@/styles/components/buttons.scss';

.dashboard-page {
  width: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
  background: transparent;
  padding: 0;
}

/* 全局加载状态：严格在内容区水平垂直居中 */
.loading-state {
  flex: 1;
  width: 100%;
  min-height: 280px;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 0;
}

.dashboard-content {
  width: 100%;
  max-width: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0;
}

/* 永久网站入口防失联卡片（桌面端单行高对比醒目窄条） */
.permanent-entry-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 9px 14px;
  margin-bottom: 13px;
  border-radius: 14px;
  background: linear-gradient(135deg, #ecfdf5 0%, #f0f9ff 100%);
  border: 1.5px solid rgba(16, 185, 129, 0.38);
  box-shadow:
    0 8px 22px -8px rgba(13, 148, 136, 0.2),
    0 3px 8px -3px rgba(15, 23, 42, 0.08);
  backdrop-filter: blur(10px);
  flex-wrap: wrap;
  flex-shrink: 0;
}

.permanent-guide-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 32px;
  padding: 0 11px;
  border-radius: 9px;
  border: 1px solid rgba(13, 148, 136, 0.3);
  background: rgba(13, 148, 136, 0.1);
  color: #0f766e;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.16s ease;
}

.permanent-guide-btn:hover {
  background: rgba(13, 148, 136, 0.18);
  border-color: rgba(13, 148, 136, 0.48);
}

html.dark .permanent-entry-card {
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.13), rgba(14, 165, 233, 0.09));
  border-color: rgba(52, 211, 153, 0.26);
}

.permanent-entry-left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  flex: 1;
}

.permanent-entry-icon {
  width: 38px;
  height: 38px;
  border-radius: 11px;
  background: linear-gradient(135deg, #10b981, #0ea5e9);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.permanent-entry-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.permanent-entry-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.permanent-entry-title {
  font-size: 14.5px;
  font-weight: 700;
  color: var(--text-primary, #0f172a);
}

html.dark .permanent-entry-title {
  color: #f1f5f9;
}

.permanent-entry-badge {
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(16, 185, 129, 0.14);
  color: #059669;
}

html.dark .permanent-entry-badge {
  color: #34d399;
}

.permanent-entry-domain {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13.5px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 7px;
  background: rgba(14, 165, 233, 0.12);
  color: #0284c7;
}

html.dark .permanent-entry-domain {
  color: #38bdf8;
}

.permanent-entry-desc {
  font-size: 12.5px;
  color: var(--text-secondary, #475569);
  line-height: 1.5;
}

html.dark .permanent-entry-desc {
  color: #94a3b8;
}

.permanent-entry-desc kbd {
  padding: 1px 5px;
  border-radius: 4px;
  border: 1px solid rgba(148, 163, 184, 0.45);
  background: rgba(255, 255, 255, 0.6);
  font-size: 11px;
  font-family: inherit;
}

html.dark .permanent-entry-desc kbd {
  background: rgba(15, 23, 42, 0.6);
}

.permanent-entry-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.permanent-entry-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 32px;
  padding: 0 12px;
  border-radius: 9px;
  background: linear-gradient(135deg, #10b981, #0ea5e9);
  color: #fff;
  font-size: 12.5px;
  font-weight: 600;
  text-decoration: none;
  transition: opacity 0.15s ease;
}

.permanent-entry-link:hover {
  opacity: 0.9;
}

.permanent-entry-hint-mobile {
  display: none;
}

.permanent-entry-desc strong {
  overflow-wrap: anywhere;
}

@media (max-width: 768px) {
  .permanent-entry-card {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
    padding: 14px;
    margin-bottom: 12px;
  }

  .permanent-entry-left {
    align-items: flex-start;
    width: 100%;
  }

  .permanent-entry-icon {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    margin-top: 1px;
  }

  .permanent-entry-title-row {
    align-items: flex-start;
    gap: 6px;
  }

  .permanent-entry-domain {
    max-width: 100%;
    overflow-wrap: anywhere;
    box-sizing: border-box;
  }

  .permanent-entry-desc {
    overflow-wrap: anywhere;
  }

  .permanent-entry-hint-desktop {
    display: none;
  }

  .permanent-entry-hint-mobile {
    display: inline;
  }

  .permanent-entry-actions {
    width: 100%;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }

  .permanent-entry-actions :deep(.app-btn),
  .permanent-entry-link {
    width: 100%;
    min-height: 40px;
    height: auto;
    padding: 8px 10px;
    justify-content: center;
    text-align: center;
    box-sizing: border-box;
  }
}

/* 流量使用率提醒样式 */
.traffic-usage-alert {
  background: linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%);
  border-radius: 12px;
  padding: 16px 20px;
  margin-bottom: 20px;
  box-shadow: 0 4px 16px rgba(59, 130, 246, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.traffic-usage-alert .alert-details .reset-link {
  margin-left: 8px;
  color: #fbbf24;
  cursor: pointer;
  text-decoration: underline;
  transition: color 0.2s ease;
}

.traffic-usage-alert .alert-details .reset-link:hover {
  color: #f59e0b;
}

/* 未支付订单提醒样式 */
.unpaid-order-alert {
  background: linear-gradient(135deg, #ff6b6b 0%, #ff8e8e 100%);
  border-radius: 12px;
  padding: 16px 20px;
  margin-bottom: 20px;
  box-shadow: 0 4px 16px rgba(255, 107, 107, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.alert-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.alert-icon {
  color: white;
  flex-shrink: 0;
}

.alert-info {
  flex: 1;
  color: white;
  background: transparent !important; /* 确保没有绿色背景 */
}

.alert-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 4px;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
  background: transparent !important; /* 确保标题没有绿色背景 */
}

.alert-details {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
  opacity: 0.95;
  background: transparent !important; /* 确保详情没有绿色背景 */
}

.order-plan {
  font-weight: 500;
}

.order-period {
  background: rgba(255, 255, 255, 0.2);
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.order-amount {
  font-weight: 600;
  font-size: 16px;
}

.alert-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

/* 桌面端 5:7 一屏双栏工作台（左列：账户多订阅+2条公告+自适应流量趋势；右列：方式一官方端→方式二订阅链接→全球专线态势） */
.main-layout {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: 16px;
  align-items: stretch;
  width: 100%;
  max-width: 100%;
  flex: 1;
  min-height: 0;
  box-sizing: border-box;
}

.left-column,
.right-column {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
  min-height: 0;
}

.user-card-container {
  min-width: 0;
  flex-shrink: 0;
}

.notice-section {
  min-width: 0;
  flex-shrink: 0;
}

.left-bottom {
  min-width: 0;
  width: 100%;
  flex: 1 1 auto;
  min-height: 240px;
}

/* 桌面一屏自适应伸展：大屏自然铺满对齐底边，MacBook 等中小高度屏幕自动平滑滚动不压扁内容 */
@media (min-width: 1024px) and (min-height: 680px) {
  .dashboard-page,
  .dashboard-content {
    min-height: 100%;
    height: auto;
  }

  .permanent-entry-icon {
    width: 32px;
    height: 32px;
    border-radius: 9px;
  }

  .permanent-entry-desc {
    font-size: 11.5px;
    line-height: 1.35;
  }

  .permanent-entry-title {
    font-size: 13.5px;
  }
}

/* 确保通知内容自动断词不溢出 */
.notice-section .notice-content {
  word-wrap: break-word;
  overflow-wrap: break-word;
  hyphens: auto;
  min-width: 0;
}

/* 现代浏览器容器查询支持：平板竖屏及窄容器自动切换单列，并把核心连接卡片提到公告与趋势图之前 */
@supports (container-type: inline-size) {
  .dashboard-content {
    container-type: inline-size;
  }

  @container (max-width: 980px) {
    .main-layout {
      display: flex !important;
      flex-direction: column !important;
      grid-template-columns: none !important;
      gap: 14px !important;
      height: auto !important;
    }

    .left-column,
    .right-column {
      display: contents !important;
    }

    .user-card-container { order: 1; }
    .dashboard-official-client-card { order: 2; }
    .subscription-container { order: 3; }
    .network-hub-card { order: 4; }
    .notice-section { order: 5; }
    .left-bottom { order: 6; flex: none !important; min-height: auto !important; }
  }
}

/* JavaScript动态布局控制（兜底旧版浏览器平板竖屏） */
.main-layout.force-vertical {
  display: flex !important;
  flex-direction: column !important;
  grid-template-columns: none !important;
  gap: 14px !important;
  height: auto !important;
}

.main-layout.force-vertical .left-column,
.main-layout.force-vertical .right-column {
  display: contents !important;
}

.main-layout.force-vertical .user-card-container { order: 1; }
.main-layout.force-vertical .dashboard-official-client-card { order: 2; }
.main-layout.force-vertical .subscription-container { order: 3; }
.main-layout.force-vertical .network-hub-card { order: 4; }
.main-layout.force-vertical .notice-section { order: 5; }
.main-layout.force-vertical .left-bottom { order: 6; flex: none !important; height: auto !important; }

/* 订阅链接容器（方式二 · 第三方软件，天蓝顶部强调条 + 立体阴影突出核心焦点） */
.subscription-container {
  background: #ffffff;
  border-radius: 18px;
  padding: 13px 16px;
  box-shadow:
    0 12px 28px -10px rgba(2, 132, 199, 0.16),
    0 5px 12px -5px rgba(15, 23, 42, 0.1),
    0 1px 3px rgba(15, 23, 42, 0.06);
  border: 1.5px solid rgba(2, 132, 199, 0.24);
  border-top: 3px solid #0284c7;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 9px;
  box-sizing: border-box;
  transition: box-shadow 0.22s ease, border-color 0.22s ease;
}

.subscription-container:hover {
  border-color: rgba(2, 132, 199, 0.38);
  border-top-color: #0284c7;
  box-shadow:
    0 16px 34px -10px rgba(2, 132, 199, 0.2),
    0 6px 15px -5px rgba(15, 23, 42, 0.12),
    0 1px 3px rgba(15, 23, 42, 0.07);
}

/* 用户信息大卡片 */
.user-card {
  background: linear-gradient(180deg,
    #0d9488 0%,
    #84d2c1 33%,
    #aae0d5 66%,
    #c0e8df 100%);
  border-radius: 20px;
  padding: 32px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

/* 重要通知容器（左列中部紧凑摘要卡，展示最新 2 条，强化边界与阴影） */
.notice-section {
  background: #ffffff;
  border-radius: 18px;
  padding: 11px 15px;
  box-shadow:
    0 10px 26px -10px rgba(15, 23, 42, 0.15),
    0 4px 10px -4px rgba(15, 23, 42, 0.09),
    0 1px 2px rgba(15, 23, 42, 0.06);
  border: 1px solid rgba(15, 23, 42, 0.11);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  height: auto;
  flex-shrink: 0;
  transition: box-shadow 0.22s ease, border-color 0.22s ease;
}

.notice-section:hover {
  border-color: rgba(15, 23, 42, 0.18);
  box-shadow:
    0 14px 30px -10px rgba(15, 23, 42, 0.18),
    0 5px 12px -4px rgba(15, 23, 42, 0.1);
}

/* 左下部分 */
.left-bottom {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  min-height: 240px;
  gap: 12px;
}

/* 流量使用情况卡片 */
.traffic-dashboard {
  background: #ffffff;
  border-radius: 20px;
  padding: 22px 24px;
  box-shadow:
    0 2px 12px rgba(15, 23, 42, 0.04),
    0 1px 3px rgba(15, 23, 42, 0.03);
  border: 1px solid rgba(15, 23, 42, 0.06);
  height: fit-content;
  overflow: hidden;
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

/* 用户信息大卡片 - 精简紧凑一屏形态 */
.user-card-container {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 11px;
  background:
    radial-gradient(circle at 92% 10%, rgba(255, 255, 255, 0.22) 0%, transparent 44%),
    linear-gradient(135deg, #10b981 0%, #0d9488 58%, #0f766e 100%);
  border-radius: 18px;
  padding: 14px 16px;
  color: #ffffff;
  position: relative;
  overflow: visible;
  border: 1px solid rgba(15, 118, 110, 0.35);
  box-shadow:
    0 16px 34px -10px rgba(13, 148, 136, 0.36),
    0 6px 14px -6px rgba(15, 23, 42, 0.18),
    inset 0 1px 0 rgba(255, 255, 255, 0.35);
  min-height: 0;
  height: auto;
  box-sizing: border-box;
}

/* 上层：左身份 + 紧凑单行余额条 */
.user-hero-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.user-identity {
  flex: 1 1 100%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.user-greeting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.compact-wallet-strip {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  padding: 7px 11px;
  border-radius: 11px;
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.24);
  backdrop-filter: blur(8px);
}

.compact-wallet-item {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
}

.compact-wallet-label {
  font-size: 11.5px;
  color: rgba(255, 255, 255, 0.85);
}

.compact-wallet-val {
  font-size: 14px;
  font-weight: 800;
  color: #ffffff;
  font-variant-numeric: tabular-nums;
}

.compact-wallet-sep {
  width: 1px;
  height: 14px;
  background: rgba(255, 255, 255, 0.28);
}

.compact-wallet-recharge-btn {
  margin-left: auto;
  padding: 3px 10px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.42);
  background: rgba(255, 255, 255, 0.22);
  color: #ffffff;
  font-size: 11.5px;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.16s ease;
}

.compact-wallet-recharge-btn:hover {
  background: rgba(255, 255, 255, 0.34);
}

.hero-buy-btn.is-inline {
  margin-left: auto;
  padding: 4px 12px;
  font-size: 11.5px;
}

.greeting-text {
  font-size: 13.5px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.92);
  letter-spacing: 0.01em;
}

.user-badges {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 0;
  flex-wrap: wrap;
}

.user-status-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.32);
  border-radius: 999px;
  padding: 3px 10px;
  font-size: 11.5px;
  font-weight: 600;
  color: #ffffff;
  width: fit-content;
  transition: background-color 0.2s ease, transform 0.2s ease;
}

.user-status-badge:hover {
  background: rgba(255, 255, 255, 0.28);
  transform: translateY(-1px);
}

.user-status-badge.verified svg {
  color: #ecfdf5;
}

.user-status-badge.member {
  background: linear-gradient(135deg, rgba(255, 215, 0, 0.26), rgba(245, 158, 11, 0.32));
  border-color: rgba(254, 240, 138, 0.48);
}

.user-status-badge.member svg {
  color: #fef08a;
}

.user-email-wrapper {
  display: inline-flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 4px;
  cursor: pointer;
  padding: 2px 8px;
  margin: 0 -8px;
  border-radius: 10px;
  transition: background-color 0.2s ease;
  width: fit-content;
  max-width: calc(100% + 16px);
}

.user-email-wrapper:hover {
  background: rgba(255, 255, 255, 0.14);
}

.user-email-wrapper:hover .copy-hint {
  opacity: 1;
  transform: translateX(0);
}

.user-email-main {
  font-size: 18px;
  font-weight: 700;
  color: #ffffff;
  letter-spacing: -0.01em;
  line-height: 1.2;
}

.user-email-domain {
  font-size: 15px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.86);
}

.copy-hint {
  display: inline-flex;
  align-items: center;
  opacity: 0;
  transform: translateX(-6px);
  transition: opacity 0.2s ease, transform 0.2s ease;
  color: rgba(255, 255, 255, 0.85);
}

.hero-buy-btn {
  align-self: flex-start;
  margin-top: 2px;
  padding: 7px 16px;
  border-radius: 999px;
  border: none;
  background: #ffffff;
  color: #0f766e;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(15, 118, 110, 0.18);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.hero-buy-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(15, 118, 110, 0.26);
}

/* 右侧资产三联卡：为带充值按钮的钱包卡分配更充裕宽度 */
.balance-cards-grid-layout {
  flex: 1.65 1 390px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.25fr);
  align-items: stretch;
  gap: 10px;
  min-width: 0;
  width: auto;
  margin-right: 0;
}

.balance-card-new {
  position: relative;
  width: 100%;
  min-height: 106px;
  height: 100%;
  padding: 14px 14px;
  background: linear-gradient(
    145deg,
    rgba(255, 255, 255, 0.28) 0%,
    rgba(255, 255, 255, 0.16) 100%
  );
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.38);
  box-shadow:
    0 8px 20px rgba(15, 76, 67, 0.08),
    inset 0 1px 0 rgba(255, 255, 255, 0.45);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 12px;
  transition: transform 0.22s ease, box-shadow 0.22s ease, background 0.22s ease, border-color 0.22s ease;
  overflow: hidden;
  box-sizing: border-box;
}

.balance-card-new:hover {
  transform: translateY(-2px);
  background: linear-gradient(
    145deg,
    rgba(255, 255, 255, 0.36) 0%,
    rgba(255, 255, 255, 0.22) 100%
  );
  border-color: rgba(255, 255, 255, 0.56);
  box-shadow:
    0 12px 26px rgba(15, 76, 67, 0.12),
    inset 0 1px 0 rgba(255, 255, 255, 0.55);
}

.balance-card-head {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
}

.balance-card-new .card-icon-premium {
  width: 30px;
  height: 30px;
  min-width: 30px;
  min-height: 30px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  flex-shrink: 0;
  border: 1px solid rgba(255, 255, 255, 0.36);
}

.balance-card-new .card-icon-premium svg {
  width: 15px !important;
  height: 15px !important;
}

.balance-card-new.commission-theme .card-icon-premium {
  background: rgba(254, 243, 199, 0.26);
  border-color: rgba(254, 243, 199, 0.48);
  color: #fef3c7;
}

.balance-card-new.account-theme .card-icon-premium {
  background: rgba(255, 255, 255, 0.24);
  border-color: rgba(255, 255, 255, 0.44);
  color: #ffffff;
}

.balance-card-new.wallet-theme .card-icon-premium {
  background: rgba(204, 251, 241, 0.28);
  border-color: rgba(204, 251, 241, 0.5);
  color: #ecfdf5;
}

.balance-card-new .card-label-premium {
  font-size: 12.5px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.92);
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.balance-card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px;
  min-width: 0;
}

.balance-card-new .card-amount {
  font-size: clamp(17px, 1.35vw, 21px);
  font-weight: 700;
  color: #ffffff;
  letter-spacing: -0.02em;
  line-height: 1.15;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  text-shadow: 0 1px 2px rgba(15, 76, 67, 0.16);
}

.balance-card-new .ios-card-action {
  position: static;
  flex-shrink: 0;
  font-size: 11.5px;
  color: #0f766e;
  font-weight: 700;
  background: rgba(255, 255, 255, 0.96);
  border: 1px solid rgba(255, 255, 255, 0.9);
  padding: 4px 10px;
  border-radius: 999px;
  cursor: pointer;
  white-space: nowrap;
  transition: transform 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
  box-shadow: 0 4px 12px rgba(15, 118, 110, 0.18);
  line-height: 1.15;
}

.balance-card-new .ios-card-action:hover {
  background: #ffffff;
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(15, 118, 110, 0.26);
}

.balance-card-new .ios-card-action:active {
  transform: translateY(0);
}

/* 下层：底部通栏 4 格订阅元数据条 */
.subscription-items {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-top: 0;
  width: 100%;
}

.subscription-items.has-auto-renewal {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.user-subscription-item {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: stretch;
  gap: 8px;
  background: rgba(255, 255, 255, 0.18);
  border-radius: 14px;
  padding: 12px 15px;
  margin-bottom: 0;
  border: 1px solid rgba(255, 255, 255, 0.28);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22);
  transition: background-color 0.2s ease, border-color 0.2s ease, transform 0.2s ease;
  min-width: 0;
  box-sizing: border-box;
}

.user-subscription-item:hover {
  background: rgba(255, 255, 255, 0.24);
  border-color: rgba(255, 255, 255, 0.42);
  transform: translateY(-1px);
}

.sub-item-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  min-height: 20px;
}

.subscription-label {
  color: rgba(255, 255, 255, 0.88);
  font-weight: 500;
  font-size: 12px;
  line-height: 1.2;
  white-space: nowrap;
}

.subscription-value-text {
  color: #ffffff;
  font-weight: 700;
  font-size: 15px;
  line-height: 1.3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.subscription-value-mono {
  font-size: 14px;
  font-variant-numeric: tabular-nums;
}

.auto-renewal-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 22px;
}

.auto-renewal-state {
  font-size: 14px;
  font-weight: 700;
  color: #ffffff;
  line-height: 1.2;
}

.auto-renewal-switch {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  padding: 0;
}

.auto-renewal-switch :deep(.n-switch) {
  --n-rail-color: rgba(255, 255, 255, 0.34);
  --n-rail-color-active: #0f766e;
  --n-button-color: #ffffff;
  --n-button-box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
  --n-box-shadow-focus: 0 0 0 2px rgba(255, 255, 255, 0.35);
}

.auto-renewal-switch :deep(.n-switch.n-switch--active) {
  --n-rail-color-active: #065f46;
}

.auto-renewal-switch :deep(.n-switch.n-switch--active .n-switch__rail) {
  background-color: #065f46 !important;
}

.auto-renewal-switch :deep(.n-switch__button) {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
}

/* 重置流量按钮 - 紧凑琥珀胶囊 */
.reset-traffic-btn {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%) !important;
  border: 1px solid rgba(254, 243, 199, 0.55) !important;
  color: #ffffff !important;
  font-weight: 600 !important;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  justify-content: center;
  font-size: 10.5px;
  padding: 2px 7px;
  border-radius: 999px;
  line-height: 1.3;
  white-space: nowrap;
  flex-shrink: 0;
}

.reset-traffic-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 3px 8px rgba(217, 119, 6, 0.38);
}

.reset-traffic-btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
  transform: none;
}

.loading-spinner-small {
  width: 10px;
  height: 10px;
  border: 2px solid rgba(255, 255, 255, 0.4);
  border-top: 2px solid #ffffff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@media (max-width: 1280px) {
  .subscription-items.has-auto-renewal {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .user-card-container {
    padding: 16px !important;
    gap: 12px !important;
    min-height: auto !important;
    border-radius: 18px !important;
  }

  .user-hero-top {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }

  /* 关键：在纵向 flex 中重置桌面端的 flex-basis: 210px，避免撑出大段空白 */
  .user-identity {
    flex: none !important;
    width: 100%;
    gap: 6px;
  }

  .user-email-wrapper {
    padding: 2px 6px;
    margin: 0 -6px;
  }

  .user-email-main {
    font-size: 19px !important;
  }

  .user-email-domain {
    font-size: 13px !important;
  }

  /* 移动端 2+1 紧凑资产网格：上排佣金/余额，下排通栏钱包+充值 */
  .balance-cards-grid-layout {
    flex: none !important;
    width: 100%;
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    gap: 8px !important;
  }

  .balance-card-new {
    min-height: 68px !important;
    padding: 10px 12px !important;
    gap: 6px !important;
    border-radius: 13px !important;
  }

  .balance-card-new .card-icon-premium {
    width: 24px !important;
    height: 24px !important;
    min-width: 24px !important;
    min-height: 24px !important;
    border-radius: 7px !important;
  }

  .balance-card-new .card-icon-premium svg {
    width: 13px !important;
    height: 13px !important;
  }

  .balance-card-new .card-label-premium {
    font-size: 12px !important;
  }

  .balance-card-new .card-amount {
    font-size: 17px !important;
  }

  .balance-card-new.wallet-theme {
    grid-column: 1 / -1 !important;
    flex-direction: row !important;
    align-items: center !important;
    justify-content: space-between !important;
    min-height: 50px !important;
    padding: 10px 14px !important;
  }

  .balance-card-new.wallet-theme .balance-card-foot {
    flex-wrap: nowrap !important;
    gap: 10px !important;
    margin-left: auto;
  }

  .subscription-items,
  .subscription-items.has-auto-renewal {
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    gap: 8px !important;
  }

  .user-subscription-item {
    padding: 9px 11px !important;
    border-radius: 12px !important;
    gap: 4px !important;
  }

  .subscription-label {
    font-size: 11px !important;
  }

  .subscription-value {
    font-size: 13.5px !important;
  }
}

/* 重置流量模态框样式 */
.reset-traffic-modal-content {
  padding: 20px 0;
}

.reset-info {
  margin-bottom: 24px;
}

.reset-info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);
}

.reset-info-item:last-child {
  border-bottom: none;
}

.reset-info-item .label {
  font-size: 14px;
  color: #666;
  font-weight: 500;
}

.reset-info-item .value {
  font-size: 14px;
  color: #333;
  font-weight: 600;
}

.reset-info-item .value.price {
  color: #f59e0b;
  font-size: 16px;
}

.reset-warning {
  background: linear-gradient(135deg,
    rgba(245, 158, 11, 0.1) 0%,
    rgba(251, 191, 36, 0.1) 100%);
  border: 1px solid rgba(245, 158, 11, 0.3);
  border-radius: 12px;
  padding: 16px;
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.warning-icon {
  font-size: 20px;
  flex-shrink: 0;
}

.warning-text {
  flex: 1;
}

.warning-text p {
  margin: 0 0 8px 0;
  font-size: 13px;
  line-height: 1.5;
  color: #666;
}

.warning-text p:last-child {
  margin-bottom: 0;
}

.warning-text strong {
  color: #f59e0b;
  font-weight: 600;
}

.modal-footer-buttons {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.modal-footer-buttons .btn-base {
  min-width: 80px;
}

/* 旧版平衡卡片占位样式已由上方 Bento 布局接管 */

.balance-card-mini:hover {
  transform: translateY(-12px) scale(1.02);
  box-shadow:
    0 32px 64px rgba(0, 0, 0, 0.15),
    0 16px 32px rgba(0, 0, 0, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
  border-color: rgba(255, 255, 255, 1);
}

/* 发光效果 */
.card-glow {
  position: absolute;
  top: -4px;
  left: -4px;
  right: -4px;
  bottom: -4px;
  background: linear-gradient(45deg,
    rgba(255, 107, 107, 0.4) 0%,
    rgba(78, 205, 196, 0.4) 25%,
    rgba(69, 183, 209, 0.4) 50%,
    rgba(255, 154, 158, 0.4) 75%,
    rgba(255, 107, 107, 0.4) 100%);
  border-radius: 28px;
  opacity: 0;
  transition: opacity 0.4s ease;
  z-index: 0;
}

.balance-card-mini:hover .card-glow {
  opacity: 1;
}

/* 使用原来的premium样式，只调整尺寸 */
/* balance-card-mini 复用 balance-card-new 的样式，避免重复定义 */
.balance-card-mini .card-content-premium,
.balance-card-mini .card-header-premium,
.balance-card-mini .card-main-content,
.balance-card-mini .card-icon-premium,
.balance-card-mini .card-icon-premium svg,
.balance-card-mini .card-amount,
.balance-card-mini .card-label-premium {
  /* 继承 balance-card-new 的对应样式 */
}

/* 世界一流设计师风格 - 精致卡片组 (保留原样式以防其他地方使用) */
.balance-cards-premium {
  display: flex;
  gap: 20px;
  align-items: flex-start;
}

.balance-card-premium {
  position: relative;
  width: 160px;
  height: 200px;
  min-width: 160px;
  max-width: 160px;
  flex-shrink: 0;
  background: rgba(255, 255, 255, 0.96);
  border-radius: 24px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow:
    0 20px 40px rgba(0, 0, 0, 0.1),
    0 8px 16px rgba(0, 0, 0, 0.05),
    inset 0 1px 0 rgba(255, 255, 255, 0.8);
  transition: all 0.4s cubic-bezier(0.23, 1, 0.32, 1);
  cursor: pointer;
  overflow: hidden;
}

.balance-card-premium::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg,
    rgba(255, 255, 255, 0.1) 0%,
    rgba(255, 255, 255, 0.05) 100%);
  border-radius: 24px;
  z-index: 1;
}

.balance-card-premium:hover {
  transform: translateY(-12px) scale(1.02);
  box-shadow:
    0 32px 64px rgba(0, 0, 0, 0.15),
    0 16px 32px rgba(0, 0, 0, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
}

.card-glow {
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  background: linear-gradient(135deg, transparent 0%, transparent 100%);
  border-radius: 26px;
  opacity: 0;
  transition: opacity 0.4s ease;
  z-index: 0;
}

.balance-card-premium:hover .card-glow {
  opacity: 1;
}

/* 浮动充值按钮 */
.recharge-btn-float {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 4px 10px;
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 12px;
  color: #3b82f6;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow:
    0 4px 12px rgba(59, 130, 246, 0.2),
    0 2px 6px rgba(0, 0, 0, 0.1);
  white-space: nowrap;
}

.recharge-btn-float:hover {
  background: rgba(255, 255, 255, 1);
  border-color: rgba(59, 130, 246, 0.3);
  transform: translateY(-2px) scale(1.05);
  box-shadow:
    0 8px 24px rgba(59, 130, 246, 0.3),
    0 4px 12px rgba(0, 0, 0, 0.15);
}

/* 佣金余额卡片 - 橙色主题 */
.commission-premium {
  background: linear-gradient(135deg,
    rgba(251, 146, 60, 0.1) 0%,
    rgba(249, 115, 22, 0.1) 100%);
}

.commission-premium .card-glow {
  background: linear-gradient(135deg,
    rgba(251, 146, 60, 0.3) 0%,
    rgba(249, 115, 22, 0.3) 100%);
}

.commission-premium .card-icon-premium {
  background: linear-gradient(135deg, #fb923c 0%, #f97316 100%);
  color: white;
}

.commission-premium .card-indicator {
  background: linear-gradient(135deg, #fb923c 0%, #f97316 100%);
}

/* 账户余额卡片 - 紫色主题 */
.account-premium {
  background: linear-gradient(135deg,
    rgba(168, 85, 247, 0.1) 0%,
    rgba(147, 51, 234, 0.1) 100%);
}

.account-premium .card-glow {
  background: linear-gradient(135deg,
    rgba(168, 85, 247, 0.3) 0%,
    rgba(147, 51, 234, 0.3) 100%);
}

.account-premium .card-icon-premium {
  background: linear-gradient(135deg, #a855f7 0%, #9333ea 100%);
  color: white;
}

.account-premium .card-indicator {
  background: linear-gradient(135deg, #a855f7 0%, #9333ea 100%);
}

/* 我的钱包卡片 - 蓝色主题 */
.wallet-premium {
  background: linear-gradient(135deg,
    rgba(59, 130, 246, 0.1) 0%,
    rgba(37, 99, 235, 0.1) 100%);
}

.wallet-premium .card-glow {
  background: linear-gradient(135deg,
    rgba(59, 130, 246, 0.3) 0%,
    rgba(37, 99, 235, 0.3) 100%);
}

.wallet-premium .card-icon-premium {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
}

.wallet-premium .card-indicator {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
}

.card-content-premium {
  position: relative;
  padding: 32px 24px;
  height: 100%;
  display: flex;
  flex-direction: column;
  z-index: 2;
}

.card-main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 16px;
}

.card-header-premium {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}

.card-icon-premium {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  min-width: 48px;
  min-height: 48px;
  border-radius: 16px;
  box-shadow:
    0 8px 16px rgba(0, 0, 0, 0.1),
    0 4px 8px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
  overflow: hidden;
  flex-shrink: 0;
}

.card-icon-premium svg {
  width: 24px !important;
  height: 24px !important;
  min-width: 24px;
  min-height: 24px;
  max-width: 24px;
  max-height: 24px;
  color: white;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.1));
  flex-shrink: 0;
  display: block;
}

.card-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
}

.card-type {
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: #64748b;
  opacity: 0.8;
}

.card-indicator {
  width: 32px;
  height: 4px;
  border-radius: 2px;
  opacity: 0.8;
}

.card-amount {
  font-size: 28px;
  font-weight: 800;
  color: #1e293b;
  letter-spacing: -1px;
  line-height: 1.1;
  margin-bottom: 8px;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

.card-label-premium {
  font-size: 14px;
  font-weight: 500;
  color: #64748b;
  opacity: 0.9;
}



/* 充值模态框样式 */
.modal-header {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #1e293b;
  font-weight: 600;
}

.modal-header svg {
  color: #3b82f6;
}

.recharge-content {
  padding: 2px 0;
}

.current-balance {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 13px 16px;
  background: #f3f9f7;
  border: 1px solid #dfece8;
  border-radius: 10px;
  margin-bottom: 16px;
}

.current-balance .label {
  font-size: 13.5px;
  color: #64748b;
  font-weight: 500;
}

.current-balance .amount {
  font-size: 20px;
  font-weight: 700;
  color: #0f766e;
  font-variant-numeric: tabular-nums;
}

.recharge-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.form-item {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.form-item label {
  font-size: 13.5px;
  font-weight: 500;
  color: #334155;
}

.quick-amounts {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.quick-label {
  font-size: 13.5px;
  font-weight: 500;
  color: #334155;
}

.amount-buttons {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 8px;
}

@media (max-width: 560px) {
  .amount-buttons {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.recharge-info {
  padding: 12px 16px;
  background: #f8faf9;
  border-radius: 10px;
  border: 1px solid #e7eeec;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13.5px;
}

.info-item .info-label {
  color: #64748b;
}

.info-item .highlight {
  font-size: 16px;
  font-weight: 700;
  color: #0d9488;
  font-variant-numeric: tabular-nums;
}

:global(html.dark) .current-balance {
  background: rgba(102, 201, 179, 0.08);
  border-color: rgba(102, 201, 179, 0.22);
}

:global(html.dark) .current-balance .label,
:global(html.dark) .info-item .info-label {
  color: #94a3b8;
}

:global(html.dark) .current-balance .amount,
:global(html.dark) .info-item .highlight {
  color: #7ad3bf;
}

:global(html.dark) .form-item label,
:global(html.dark) .quick-label {
  color: #cbd5e1;
}

:global(html.dark) .recharge-info {
  background: rgba(148, 163, 184, 0.06);
  border-color: rgba(148, 163, 184, 0.14);
}

.modal-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  align-items: center;
}

/* 支付方式选择与扫码支付样式 */
.payment-content {
  padding: 4px 0;
}

.payment-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  background: #f3f9f7;
  border: 1px solid #dfece8;
  border-radius: 10px;
  margin-bottom: 18px;
}

.payment-info .label {
  font-size: 13px;
  color: #64748b;
  font-weight: 500;
}

.payment-info .amount {
  font-size: 18px;
  font-weight: 700;
  color: #0f766e;
  font-variant-numeric: tabular-nums;
}

.qrcode-pay-body {
  padding: 4px 0;
  text-align: center;
}

.qrcode-pay-summary {
  text-align: left;
}

.qrcode-pay-col {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.qrcode-pay-col-right {
  text-align: right;
}

.qrcode-pay-col .trade-no {
  font-size: 13px;
  font-weight: 600;
  color: #334155;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}

.qrcode-pay-stage {
  padding: 8px 0 4px;
  text-align: center;
}

.qrcode-box {
  display: inline-block;
  padding: 16px;
  background: #ffffff;
  border: 1px solid #e7eeec;
  border-radius: 12px;
  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.06);
  margin-bottom: 14px;
}

.qrcode-placeholder {
  width: 196px;
  height: 196px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #f8faf9;
  color: #64748b;
  border-radius: 8px;
  gap: 12px;
  font-size: 13.5px;
}

.qrcode-placeholder.qrcode-loading {
  background: #f3f9f7;
  color: #0d9488;
  font-weight: 500;
}

.qrcode-tip {
  color: #64748b;
  font-size: 13.5px;
  margin: 0 0 14px 0;
}

.qrcode-fallback {
  padding: 12px 14px;
  background: #f8faf9;
  border-radius: 10px;
  border: 1px solid #e7eeec;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  text-align: left;
}

.qrcode-fallback-tip {
  font-size: 12.5px;
  color: #64748b;
  margin: 0;
}

.payment-methods-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.no-payment-methods {
  text-align: center;
  padding: 40px 20px;
  color: #64748b;
}

.payment-method-item {
  display: flex;
  align-items: center;
  padding: 16px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  background: white;
}

.payment-method-item:hover {
  border-color: #0d9488;
  background: #f5fbf9;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(41, 135, 115, 0.1);
}

.method-icon {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  background: #f4f7f6;
  margin-right: 14px;
  flex-shrink: 0;
  overflow: hidden;
}

.method-icon-img {
  width: 28px;
  height: 28px;
  object-fit: contain;
  display: block;
}

.method-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.method-name {
  font-size: 15px;
  font-weight: 600;
  color: #1e293b;
}

.method-desc {
  font-size: 13px;
  color: #64748b;
}

.method-arrow {
  color: #94a3b8;
  transition: all 0.2s ease;
}

.payment-method-item:hover .method-arrow {
  color: #0d9488;
  transform: translateX(2px);
}

:global(html.dark) .payment-method-item {
  background: #17222e;
  border-color: rgba(148, 163, 184, 0.18);
}

:global(html.dark) .payment-method-item:hover {
  background: rgba(102, 201, 179, 0.08);
  border-color: rgba(102, 201, 179, 0.45);
}

:global(html.dark) .method-icon {
  background: rgba(148, 163, 184, 0.1);
}

:global(html.dark) .method-name {
  color: #f1f5f9;
}

:global(html.dark) .method-desc {
  color: #94a3b8;
}



/* 客户端平台选择 */
.clients-section {
  background: #ffffff;
  border-radius: 20px;
  padding: 24px 28px;
  box-shadow:
    0 2px 12px rgba(15, 23, 42, 0.04),
    0 1px 3px rgba(15, 23, 42, 0.03);
  border: 1px solid rgba(15, 23, 42, 0.06);
  margin-top: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

/* 移动端箭头指示器 - 桌面端默认隐藏 */
.mobile-platform-arrow {
  display: none;
}

/* 平台容器 - 桌面端保持原有布局 */
.platform-container {
  display: contents; /* 桌面端不影响布局 */
}

/* 订阅链接标题容器 */
.subscription-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: default;
}

/* 移动端订阅箭头指示器 - 桌面端默认隐藏 */
.mobile-subscription-arrow {
  display: none;
}

/* 展开动画 */
@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
    max-height: 0;
  }
  to {
    opacity: 1;
    transform: translateY(0);
    max-height: 500px;
  }
}

.platform-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
  margin-bottom: 20px;
}

.platform-card {
  border-radius: 16px;
  padding: 20px 16px;
  text-align: center;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  border: none;
  min-height: 120px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  position: relative;
  overflow: hidden;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

/* Windows平台 - 蓝色渐变 */
.platform-card.windows {
  background: linear-gradient(135deg, #e3f2fd 0%, #a4caf4 100%);
  color: #1565c0;
}

/* Android平台 - 绿色渐变 */
.platform-card.android {
  background: linear-gradient(135deg, #e8f5e8 0%, #a9ddc5 100%);
  color: #2e7d32;
}

/* iOS平台 - 紫蓝色渐变 */
.platform-card.ios {
  background: linear-gradient(135deg, #f3f4ff 0%, #9ea3ff 100%);
  color: #3f51b5;
}

/* 悬停效果 - 统一处理 */
.platform-card.windows:hover {
  transform: translateY(-8px) scale(1.05);
  box-shadow: 0 16px 48px rgba(0, 120, 212, 0.4);
}

.platform-card.android:hover {
  transform: translateY(-8px) scale(1.05);
  box-shadow: 0 16px 48px rgba(61, 220, 132, 0.4);
}

.platform-card.ios:hover {
  transform: translateY(-8px) scale(1.05);
  box-shadow: 0 16px 48px rgba(0, 122, 255, 0.4);
}

/* 激活状态 - 统一处理 */
.platform-card.active {
  transform: translateY(-4px) scale(1.02);
  border: 3px solid #FFD700;
  position: relative;
}

.platform-card.windows.active {
  box-shadow: 0 12px 40px rgba(0, 120, 212, 0.5);
}

.platform-card.android.active {
  box-shadow: 0 12px 40px rgba(61, 220, 132, 0.5);
}

.platform-card.ios.active {
  box-shadow: 0 12px 40px rgba(0, 122, 255, 0.5);
}

/* 激活状态的选中标识 */
.platform-card.active::after {
  content: '✓';
  position: absolute;
  top: 12px;
  right: 12px;
  background: rgba(255, 255, 255, 0.9);
  color: #333;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: bold;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

/* 添加光泽效果 */
.platform-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0) 50%);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.platform-card:hover::before {
  opacity: 1;
}

.platform-icon {
  margin-bottom: 12px;
  transition: all 0.3s ease;
  position: relative;
  z-index: 1;
}

.platform-icon svg {
  width: 40px;
  height: 40px;
}

.platform-card:hover .platform-icon {
  transform: scale(1.1);
}

.platform-name {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 6px;
  position: relative;
  z-index: 1;
}

.platform-desc {
  font-size: 12px;
  opacity: 0.8;
  font-weight: 400;
  position: relative;
  z-index: 1;
}

/* 客户端应用（flex-basis: 0% 自动填满卡片底部色块且不反推撑高外框，切换平台零跳变） */
.client-apps {
  border-top: none;
  border-radius: 16px;
  padding: 20px 22px;
  margin-top: 0;
  flex: 1 1 0%;
  min-height: 224px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transition: background 0.3s ease;
}

.main-layout.force-vertical .client-apps {
  flex: none;
  min-height: 220px;
}

.apps-title {
  font-size: 16px;
  font-weight: 700;
  color: #333;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.title-icon {
  display: inline-flex;
  align-items: center;
  color: #333;
}

/* 客户端应用网格布局：桌面端一行可稳健容纳 6 个客户端，更多时容器内平滑滚动不撑高外框 */
.app-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(76px, 1fr));
  gap: 12px 10px;
  padding: 4px 2px;
}

.client-apps .app-grid {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  align-content: flex-start;
  align-content: safe center;
  scrollbar-width: thin;
  scrollbar-color: rgba(15, 23, 42, 0.14) transparent;
}

.client-apps .app-grid::-webkit-scrollbar {
  width: 5px;
}

.client-apps .app-grid::-webkit-scrollbar-thumb {
  background: rgba(15, 23, 42, 0.14);
  border-radius: 999px;
}

.app-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 10px 6px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.25s ease;
  background: transparent;
  min-width: 0;
}

.app-item:hover {
  background: rgba(255, 255, 255, 0.65);
  transform: translateY(-3px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.app-icon-wrapper {
  width: 54px;
  height: 54px;
  border-radius: 14px;
  overflow: hidden;
  margin-bottom: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
  transition: all 0.25s ease;
  background: white;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  flex-shrink: 0;
}

.app-item:hover .app-icon-wrapper {
  transform: scale(1.05);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.16);
}

.app-icon {
  width: 100%;
  height: 100%;
  max-width: 46px;
  max-height: 46px;
  object-fit: contain;
  border-radius: 8px;
  /* 禁止右键和拖拽保护 */
  user-select: none;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
  -webkit-user-drag: none;
  -khtml-user-drag: none;
  -moz-user-drag: none;
  -o-user-drag: none;
  /* 保持点击功能，只禁用右键菜单 */
}

.app-icon-fallback {
  width: 100%;
  height: 100%;
  border-radius: 10px;
  background: linear-gradient(135deg, #0d9488 0%, #10b981 100%);
  color: #ffffff;
  font-size: 20px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  user-select: none;
}

.app-name {
  font-size: 13px;
  font-weight: 600;
  color: #333;
  text-align: center;
  margin-bottom: 3px;
  line-height: 1.25;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  word-break: break-word;
}

.app-version {
  font-size: 11.5px;
  color: #666;
  text-align: center;
  line-height: 1.1;
}

/* 订阅链接卡片区域 —— 纵向伸缩排列，避免展开专属客户端时横向挤压错乱 */
.subscription-cards-section {
  margin-top: 14px;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  justify-content: flex-start;
  gap: 12px;
  min-width: 0;
  width: 100%;
}

/* 简洁的订阅链接列表 */
.subscription-list-all {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 0;
  max-width: 100%;
}



.subscription-item-simple {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.8);
  border: 1px solid rgba(102, 201, 179, 0.15);
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  min-width: 0;
  flex-shrink: 0;
}

.subscription-item-simple:hover {
  background: rgba(102, 201, 179, 0.1);
  border-color: rgba(102, 201, 179, 0.3);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(102, 201, 179, 0.2);
}

.subscription-icon-simple {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.subscription-logo-simple {
  width: 20px;
  height: 20px;
  object-fit: contain;
}

.subscription-icon-simple.general svg {
  width: 20px;
  height: 20px;
}

.subscription-name-simple {
  font-size: 13px;
  font-weight: 500;
  color: #333;
  white-space: nowrap;
  line-height: 1.2;
}



.subscription-item {
  background: rgba(255, 255, 255, 0.96);
  border-radius: 16px;
  padding: 18px 14px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  min-height: 120px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

/* 订阅卡片的背景色 */
.subscription-item:nth-child(1) {
  background: linear-gradient(135deg, rgba(248, 249, 250, 0.95) 0%, rgba(233, 236, 239, 0.95) 100%);
}

.subscription-item:nth-child(2) {
  background: linear-gradient(135deg, rgba(255, 59, 48, 0.08) 0%, rgba(255, 149, 0, 0.08) 100%);
}

.subscription-item:nth-child(3) {
  background: linear-gradient(135deg, rgba(52, 199, 89, 0.08) 0%, rgba(48, 209, 88, 0.08) 100%);
}

.subscription-item:nth-child(4) {
  background: linear-gradient(135deg, rgba(88, 86, 214, 0.08) 0%, rgba(175, 82, 222, 0.08) 100%);
}

.subscription-item:nth-child(5) {
  background: linear-gradient(135deg, rgba(255, 149, 0, 0.08) 0%, rgba(255, 204, 2, 0.08) 100%);
}

.subscription-item:nth-child(6) {
  background: linear-gradient(135deg, rgba(50, 215, 75, 0.08) 0%, rgba(0, 199, 190, 0.08) 100%);
}

.subscription-item:nth-child(7) {
  background: linear-gradient(135deg, rgba(139, 69, 19, 0.08) 0%, rgba(160, 82, 45, 0.08) 100%);
}

.subscription-item:nth-child(8) {
  background: linear-gradient(135deg, rgba(255, 20, 147, 0.08) 0%, rgba(199, 21, 133, 0.08) 100%);
}

.subscription-item:nth-child(9) {
  background: linear-gradient(135deg, rgba(30, 144, 255, 0.08) 0%, rgba(0, 123, 255, 0.08) 100%);
}

.subscription-item:nth-child(10) {
  background: linear-gradient(135deg, rgba(255, 165, 0, 0.08) 0%, rgba(255, 140, 0, 0.08) 100%);
}

.subscription-item:nth-child(11) {
  background: linear-gradient(135deg, rgba(128, 0, 128, 0.08) 0%, rgba(147, 112, 219, 0.08) 100%);
}

.subscription-item:nth-child(12) {
  background: linear-gradient(135deg, rgba(220, 20, 60, 0.08) 0%, rgba(255, 69, 0, 0.08) 100%);
}

.subscription-item:nth-child(13) {
  background: linear-gradient(135deg, rgba(0, 128, 128, 0.08) 0%, rgba(72, 209, 204, 0.08) 100%);
}

.subscription-item:hover {
  transform: translateY(-3px) scale(1.01);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  border-color: rgba(255, 255, 255, 0.4);
}

.subscription-item:active {
  transform: translateY(-1px) scale(1.005);
  transition: all 0.1s ease;
}

.subscription-icon {
  width: 44px;
  height: 44px;
  margin: 0 auto 10px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.12);
  overflow: hidden;
  flex-shrink: 0;
}

/* 禁止订阅图标被右键保存或拖拽 */
.subscription-icon svg,
.subscription-icon img {
  pointer-events: none;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
  user-select: none;
  -webkit-touch-callout: none;
  -webkit-user-drag: none;
  -khtml-user-drag: none;
  -moz-user-drag: none;
  -o-user-drag: none;
  user-drag: none;
  -webkit-context-menu: none;
  -moz-context-menu: none;
  context-menu: none;
}

.subscription-icon.general {
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
}

.subscription-icon.clash {
  background: rgba(255, 255, 255, 0.16);
}

.subscription-icon.v2ray {
  background: rgba(255, 255, 255, 0.16);
}

.subscription-icon.shadowsocks {
  background: rgba(255, 255, 255, 0.16);
}

.subscription-icon.singbox {
  background: rgba(255, 255, 255, 0.16);
}

.subscription-icon.hiddify {
  background: rgba(255, 255, 255, 0.16);
}

.subscription-logo {
  width: 28px;
  height: 28px;
  object-fit: contain;
  border-radius: 6px;
  /* 禁止右键保存和新标签打开 */
  pointer-events: none;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
  user-select: none;
  -webkit-touch-callout: none;
  -webkit-user-drag: none;
  -khtml-user-drag: none;
  -moz-user-drag: none;
  -o-user-drag: none;
  user-drag: none;
  /* 禁用右键菜单 */
  -webkit-context-menu: none;
  -moz-context-menu: none;
  context-menu: none;
}

.subscription-name {
  font-size: 14px;
  font-weight: 600;
  color: #1d1d1f;
  margin-bottom: 3px;
  line-height: 1.3;
  text-align: center;
}

.subscription-desc {
  font-size: 11px;
  color: #8e8e93;
  line-height: 1.2;
  font-weight: 500;
  text-align: center;
  margin-top: auto;
}





.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 16px;
}

.link-input-container {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.link-input {
  flex: 1;
}

.copy-button {
  border-radius: 8px;
}

.quick-import {
  margin-bottom: 16px;
}

.import-title {
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.import-buttons {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.client-icons {
  display: flex;
  gap: 12px;
  justify-content: center;
  margin-top: 16px;
}

.client-icon-item {
  font-size: 24px;
  opacity: 0.6;
}



/* 通知区域样式 */
.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 16px;
  flex-shrink: 0;
}

.title-icon {
  color: #007AFF;
}

.notice-section-title {
  justify-content: space-between;
  margin-bottom: 12px !important;
  font-size: 16px !important;
  line-height: 1.25;
}

.notice-section-title-left {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.notice-title-icon {
  color: #3da892 !important;
  flex-shrink: 0;
}

.notice-count-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  color: #1f7a68;
  background: rgba(67, 179, 156, 0.14);
  border: 1px solid rgba(67, 179, 156, 0.24);
  line-height: 1.4;
}

.notice-content {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  /* 确保内容不超出容器 */
  width: 100%;
  box-sizing: border-box;
}

.notices-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 2px 4px 2px 0;
  /* 确保容器不超出边界 */
  width: 100%;
  box-sizing: border-box;
}

/* 细薄荷滚动条 */
.notice-content::-webkit-scrollbar {
  width: 4px;
}

.notice-content::-webkit-scrollbar-track {
  background: transparent;
  border-radius: 2px;
}

.notice-content::-webkit-scrollbar-thumb {
  background: rgba(67, 179, 156, 0.28);
  border-radius: 999px;
  transition: background-color 0.2s ease;
}

.notice-content::-webkit-scrollbar-thumb:hover {
  background: rgba(67, 179, 156, 0.5);
}

.notice-item {
  padding: 11px 14px;
  background: rgba(255, 255, 255, 0.92);
  border-radius: 13px;
  cursor: pointer;
  transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease, background-color 0.22s ease;
  border: 1px solid rgba(67, 179, 156, 0.18);
  margin-bottom: 0;
  box-shadow:
    0 2px 8px rgba(67, 179, 156, 0.06),
    0 1px 2px rgba(15, 23, 42, 0.03);
  /* 确保通知项不超出容器 */
  width: 100%;
  box-sizing: border-box;
}

.notice-item:hover {
  background: rgba(255, 255, 255, 0.98);
  transform: translateY(-1px);
  box-shadow:
    0 6px 18px rgba(67, 179, 156, 0.14),
    0 2px 6px rgba(15, 23, 42, 0.05);
  border-color: rgba(67, 179, 156, 0.42);
}

.notice-content-wrapper {
  display: flex;
  gap: 12px;
  align-items: center;
  min-width: 0;
}

/* 通知缩略图样式（与双行文字齐平） */
.notice-image {
  flex-shrink: 0;
  width: 46px;
  height: 46px;
  border-radius: 10px;
  overflow: hidden;
  background: #e9ecef;
}

.notice-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.notice-text-content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.notice-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  min-width: 0;
  margin-bottom: 0;
}

.notice-title-group {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  flex: 1;
}

.notice-title {
  font-size: 14px;
  font-weight: 600;
  color: #1e293b;
  line-height: 1.35;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}

.notice-time {
  font-size: 11.5px;
  color: #94a3b8;
  white-space: nowrap;
  flex-shrink: 0;
}

/* 自适应占满整行宽度，超出自然显示省略号 */
.notice-text {
  font-size: 12.5px;
  color: #64748b;
  line-height: 1.45;
  margin-bottom: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}

.notice-tags {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex-shrink: 0;
}

.notice-tag {
  padding: 2px 8px;
  background: rgba(67, 179, 156, 0.13);
  color: #1f7a68;
  border: 1px solid rgba(67, 179, 156, 0.28);
  font-size: 11px;
  line-height: 1.3;
  border-radius: 999px;
  font-weight: 600;
  white-space: nowrap;
}

/* 无通知状态 */
.no-notices {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  padding: 24px 16px;
  color: #94a3b8;
}

.no-notices-icon {
  margin-bottom: 10px;
  opacity: 0.5;
}

.no-notices-text {
  font-size: 13.5px;
}

/* 加载状态 */
.notice-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  padding: 24px 16px;
  color: #94a3b8;
}

.loading-spinner {
  width: 24px;
  height: 24px;
  border: 2px solid rgba(67, 179, 156, 0.2);
  border-top: 2px solid #10b981;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 10px;
}

.loading-text {
  font-size: 14px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}







/* ==================== 流量使用情况（极简精密风格） ==================== */
.traffic-panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.traffic-section-title {
  margin-bottom: 0 !important;
  display: inline-flex;
  align-items: center;
  gap: 9px;
}

.traffic-title-badge {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: #edf7f4;
  color: #0d9488;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.traffic-status-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.3;
  white-space: nowrap;
}

.traffic-status-chip .status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex-shrink: 0;
}

.traffic-status-chip.status-normal {
  background: #edf7f4;
  color: #0f766e;
  border: 1px solid rgba(41, 135, 115, 0.22);
}

.traffic-status-chip.status-normal .status-dot {
  background: #0d9488;
}

.traffic-status-chip.status-warning {
  background: #fef7e6;
  color: #b45309;
  border: 1px solid rgba(217, 119, 6, 0.24);
}

.traffic-status-chip.status-warning .status-dot {
  background: #d97706;
}

.traffic-status-chip.status-danger {
  background: #fef2f2;
  color: #b91c1c;
  border: 1px solid rgba(220, 38, 38, 0.22);
}

.traffic-status-chip.status-danger .status-dot {
  background: #dc2626;
}

/* 核心用量读数 + 线性进度轨 */
.traffic-meter-block {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.traffic-meter-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.traffic-primary-reading {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
  min-width: 0;
  font-variant-numeric: tabular-nums;
}

.traffic-used-num {
  font-size: 28px;
  font-weight: 700;
  color: #111827;
  letter-spacing: -0.025em;
  line-height: 1.1;
}

.traffic-divider {
  font-size: 15px;
  color: #cbd5e1;
  font-weight: 400;
}

.traffic-total-num {
  font-size: 14px;
  font-weight: 500;
  color: #6b7280;
}

.traffic-percent-value {
  font-size: 20px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
  line-height: 1.1;
  flex-shrink: 0;
}

.traffic-percent-value.status-normal {
  color: #0f766e;
}

.traffic-percent-value.status-warning {
  color: #b45309;
}

.traffic-percent-value.status-danger {
  color: #b91c1c;
}

.traffic-percent-unit {
  font-size: 13px;
  font-weight: 600;
  margin-left: 1px;
  opacity: 0.85;
}

.traffic-progress-track {
  width: 100%;
  height: 10px;
  border-radius: 999px;
  background: #eef3f1;
  overflow: hidden;
  position: relative;
}

.traffic-progress-fill {
  height: 100%;
  border-radius: 999px;
  transition: width 0.6s cubic-bezier(0.22, 1, 0.36, 1);
}

.traffic-progress-fill.status-normal {
  background: linear-gradient(90deg, #0d9488 0%, #10b981 100%);
}

.traffic-progress-fill.status-warning {
  background: linear-gradient(90deg, #d97706 0%, #f59e0b 100%);
}

.traffic-progress-fill.status-danger {
  background: linear-gradient(90deg, #dc2626 0%, #ef4444 100%);
}

.traffic-meter-caption {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 12px;
  color: #6b7280;
  font-variant-numeric: tabular-nums;
}

/* 一体化 4 格浅纸感指标带 */
.traffic-metrics-strip {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  background: #f8faf9;
  border: 1px solid #e7eeec;
  border-radius: 14px;
  overflow: hidden;
}

.traffic-metric-cell {
  padding: 13px 14px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  position: relative;
}

.traffic-metric-cell + .traffic-metric-cell {
  border-left: 1px solid #e7eeec;
}

.traffic-metric-label {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  font-weight: 500;
  color: #6b7280;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.traffic-metric-label svg {
  width: 13px;
  height: 13px;
  color: #94a3b8;
  flex-shrink: 0;
}

.traffic-metric-value {
  font-size: 15.5px;
  font-weight: 700;
  color: #111827;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.015em;
  line-height: 1.25;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.traffic-metric-value.is-accent {
  color: #0f766e;
}

@media (max-width: 640px) {
  .traffic-metrics-strip {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .traffic-metric-cell:nth-child(3) {
    border-left: none;
  }

  .traffic-metric-cell:nth-child(n + 3) {
    border-top: 1px solid #e7eeec;
  }
}

/* 专业响应式设计系统 - 保持左 5 : 右 7 的信息密度比例，不让旧规则覆盖回 1:1 */

/* 宽屏桌面 */
@media (min-width: 1440px) {
  .main-layout {
    grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
    gap: 18px;
  }
}

/* 主流笔记本 / MacBook 屏幕（1200px - 1439px） */
@media (min-width: 1200px) and (max-width: 1439px) {
  .main-layout {
    grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
    gap: 15px;
  }
}

/* 紧凑桌面屏幕（1000px - 1199px） */
@media (min-width: 1000px) and (max-width: 1199px) {
  .main-layout {
    grid-template-columns: minmax(0, 5.2fr) minmax(0, 6.8fr);
    gap: 14px;
  }

  .balance-cards-right {
    min-width: 180px;
    max-width: 200px;
    gap: 10px;
  }

  .balance-card-mini {
    padding: 12px;
  }

  .card-amount-mini {
    font-size: 14px;
  }
}

/* 小屏幕：垂直单列流式布局 */
@media (max-width: 999px) {
  .main-layout {
    display: flex !important;
    flex-direction: column !important;
    gap: 18px !important;
    grid-template-columns: none !important;
    grid-template-rows: none !important;
  }

  .left-column,
  .right-column {
    display: flex !important;
    flex-direction: column !important;
    gap: 18px !important;
    width: 100% !important;
    min-width: 0 !important;
  }

  .right-column {
    order: 2;
  }

  .left-column {
    order: 1;
  }

  .notice-section {
    contain: none !important;
    height: auto !important;
    min-height: 180px !important;
    max-height: 280px !important;
  }

  .notice-section.is-left-compact {
    min-height: auto !important;
    max-height: none !important;
  }

  .left-bottom,
  .right-lower-stack,
  .clients-section,
  .subscription-container {
    flex: none !important;
    height: auto !important;
  }

  /* 小屏幕下切换到垂直布局 */
  .user-card-container {
    flex-direction: column !important;
    gap: 16px !important;
    padding: 20px !important;
    height: auto !important; /* 移除固定高度，让内容自然流动 */
    overflow-y: visible !important; /* 确保没有滚动条 */
  }

  .balance-cards-right {
    min-width: 0 !important;
    max-width: none !important;
    flex-direction: row !important;
    gap: 8px !important;
  }

  .balance-card-mini {
    flex: 1 !important;
    min-width: 0 !important;
    padding: 10px !important;
    flex-direction: column !important;
    align-items: center !important;
    text-align: center !important;
  }

  .card-content-mini {
    align-items: center !important;
  }

  .card-amount-mini {
    font-size: 13px !important;
  }

  .card-label-mini {
    font-size: 10px !important;
  }

  .recharge-btn-mini {
    margin-left: 0 !important;
    margin-top: 4px !important;
  }

  .balance-cards-premium {
    gap: 16px !important;
  }

  .balance-card-premium {
    width: 140px !important;
    height: 180px !important;
  }

  /* card-content-premium padding在480px媒体查询中有更详细的定义 */

  /* card-amount font-size在其他媒体查询中有更具体的定义 */
}

@media (max-width: 768px) and (max-height: 1000px) {
  .dashboard-page {
    padding: 12px !important;
  }

  /* 768px下右侧列宽度重置 - 防止溢出 */
  .right-column {
    min-width: 0 !important;
    width: 100% !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
  }

  /* main-layout gap继承480px媒体查询中的定义 */

  /* 移动端平台卡片优化 */
  .platform-card {
    display: flex !important;
    justify-content: space-between !important;
    align-items: center !important;
    cursor: pointer !important;
  }

  /* 移动端隐藏选中标识 */
  .platform-card.active::after {
    display: none !important;
  }

  .platform-content {
    display: flex !important;
    align-items: center !important;
    gap: 12px !important;
  }

  .platform-info {
    display: flex !important;
    flex-direction: column !important;
  }

  /* 移动端箭头指示器 */
  .mobile-platform-arrow {
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    width: 24px !important;
    height: 24px !important;
    transition: transform 0.3s ease !important;
    opacity: 0.6 !important;
  }

  .mobile-platform-arrow.rotated {
    transform: rotate(180deg) !important;
  }

  .mobile-platform-arrow svg {
    width: 16px !important;
    height: 16px !important;
  }

  /* 移动端平台容器 */
  .platform-container {
    display: block !important;
    margin-bottom: 16px !important;
  }

  .platform-container:last-child {
    margin-bottom: 0 !important;
  }

  .mobile-client-apps {
    margin-top: 12px !important;
    padding: 16px !important;
    background: var(--el-bg-color-page) !important;
    border-radius: 12px !important;
    border: 1px solid var(--el-border-color-light) !important;
    animation: slideDown 0.3s ease !important;
  }

  /* 隐藏桌面端客户端显示 */
  .client-apps {
    display: none !important;
  }

  /* 移动端订阅链接优化 */
  .subscription-header {
    cursor: pointer !important;
    display: flex !important;
    justify-content: space-between !important;
    align-items: center !important;
    padding: 12px 16px !important;
    background: rgba(136, 193, 82, 0.08) !important;
    border-radius: 10px !important;
    margin-bottom: 8px !important;
    transition: all 0.2s ease !important;
  }

  .subscription-header:active {
    background: rgba(136, 193, 82, 0.12) !important;
    transform: scale(0.98) !important;
  }

  .mobile-subscription-arrow {
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    width: 28px !important;
    height: 28px !important;
    background: rgba(136, 193, 82, 0.15) !important;
    border-radius: 50% !important;
    transition: all 0.3s ease !important;
    opacity: 0.9 !important;
  }

  .mobile-subscription-arrow.rotated {
    transform: rotate(180deg) !important;
    background: rgba(136, 193, 82, 0.2) !important;
  }

  .mobile-subscription-arrow svg {
    width: 16px !important;
    height: 16px !important;
    color: #88C152 !important;
  }

  /* 移动端订阅卡片展开/收缩 */
  .subscription-cards-section {
    max-height: 0 !important;
    overflow: hidden !important;
    transition: max-height 0.3s ease, opacity 0.3s ease !important;
    opacity: 0 !important;
  }

  .subscription-cards-section.mobile-expanded {
    max-height: 1000px !important;
    opacity: 1 !important;
    margin-top: 16px !important;
  }

  /* left-column, right-column样式继承480px媒体查询中的定义 */

  /* user-card padding继承基础样式定义 */

  .user-main-info {
    flex-direction: column !important;
    gap: 16px !important;
  }

  /* 移动端用户资料区域控制 */
  .user-profile {
    width: 100% !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
    overflow: hidden !important;
  }

  .user-details {
    width: 100% !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
    overflow: hidden !important;
  }

  /* 移动端订阅信息容器控制 */
  .user-card .subscription-items {
    width: 100% !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
    margin: 0 !important;
    padding: 0 !important;
  }

  .user-card .user-subscription-item {
    width: 100% !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
    overflow: hidden !important;
    padding: 4px 6px !important;
    margin-bottom: 2px !important;
  }

  .user-card .subscription-value,
  .user-card .subscription-value-container {
    max-width: 100px !important;
    overflow: hidden !important;
    text-overflow: ellipsis !important;
    white-space: nowrap !important;
    box-sizing: border-box !important;
  }

  .user-profile {
    align-self: center !important;
  }



  .balance-cards-premium {
    flex-direction: column !important;
    gap: 12px !important;
    align-items: center !important; /* 改为居中对齐 */
    justify-content: center !important; /* 垂直居中 */
  }

  /* 移动端优化 - 强制解除所有容器限制 */
  .user-card {
    overflow: visible !important; /* 解除用户卡片限制 */
  }

  /* 移动端用户卡片优化 - 合并重复定义 */

  .balance-card-mini {
    padding: 12px !important;
    flex-direction: row !important;
    align-items: center !important;
    gap: 12px !important;
  }

  .card-content-mini {
    flex: 1 !important;
    flex-direction: row !important;
    justify-content: space-between !important;
    align-items: center !important;
  }

  .card-amount-mini {
    font-size: 14px !important;
  }

  .recharge-btn-mini {
    margin-left: 8px !important;
    margin-top: 0 !important;
  }

  .balance-cards-premium {
    overflow: visible !important; /* 允许子元素溢出 */
    width: auto !important; /* 解除宽度限制 */
    max-width: none !important; /* 解除最大宽度 */
  }

  /* 移动端卡片样式 - 保持在容器内 */
  .balance-card-premium.commission-card-wide {
    width: 100% !important; /* 保持在容器内 */
    min-width: auto !important; /* 解除最小宽度 */
    max-width: 100% !important; /* 限制最大宽度 */
    position: relative !important;
    margin-right: 0 !important; /* 移除负边距 */
    z-index: 10 !important;
    flex-shrink: 0 !important; /* 不被压缩 */
    overflow: hidden !important; /* 防止内容溢出 */
    box-sizing: border-box !important; /* 确保正确的盒模型 */
  }

  .commission-card-wide .card-content-premium {
    display: flex !important;
    flex-direction: row !important;
    align-items: center !important;
    justify-content: space-between !important;
    padding: 16px 20px !important;
    gap: 16px !important;
    width: 100% !important; /* 确保占满容器宽度 */
  }

  /* 左侧：图标 */
  .commission-card-wide .card-header-premium {
    flex-shrink: 0 !important;
    margin: 0 !important;
  }

  .commission-card-wide .card-icon-premium {
    width: 40px !important;
    height: 40px !important;
    border-radius: 10px !important;
    background: #FF9500 !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
  }

  .commission-card-wide .card-icon-premium svg {
    width: 20px !important;
    height: 20px !important;
    color: white !important;
  }

  /* 隐藏不需要的元素 */
  .commission-card-wide .card-meta {
    display: none !important;
  }

  /* 右侧：文字和金额区域 */
  .commission-card-wide .card-main-content {
    display: flex !important;
    flex-direction: column !important;
    align-items: flex-end !important;
    gap: 4px !important;
    margin-left: auto !important;
    flex: 1 !important; /* 占据剩余空间 */
    justify-content: center !important;
    text-align: right !important;
  }

  .commission-card-wide .card-label-premium {
    font-size: 13px !important;
    color: #8E8E93 !important;
    font-weight: 400 !important;
    margin: 0 !important;
    order: 1 !important;
  }

  .commission-card-wide .card-amount {
    font-size: 17px !important;
    font-weight: 600 !important;
    color: #000000 !important;
    margin: 0 !important;
    order: 2 !important;
  }

  /* account-card-wide继承commission-card-wide的样式，只调整overflow */
  .balance-card-premium.account-card-wide {
    overflow: visible !important; /* 与commission-card-wide的差异 */
  }

  .account-card-wide .card-content-premium {
    display: flex !important;
    flex-direction: row !important;
    align-items: center !important;
    justify-content: space-between !important;
    padding: 16px 20px !important;
    gap: 16px !important;
    width: 100% !important;
  }

  /* account-card-wide .card-header-premium继承commission-card-wide的样式 */

  .account-card-wide .card-icon-premium {
    width: 40px !important;
    height: 40px !important;
    border-radius: 10px !important;
    background: #007AFF !important; /* iOS蓝色 */
    /* display, align-items, justify-content继承commission-card-wide的定义 */
  }

  .account-card-wide .card-icon-premium svg {
    width: 20px !important;
    height: 20px !important;
    color: white !important;
  }

  .account-card-wide .card-meta {
    display: none !important;
  }

  /* account-card-wide .card-main-content继承commission-card-wide的样式 */

  /* account-card-wide .card-label-premium继承commission-card-wide的样式 */

  /* account-card-wide .card-amount继承commission-card-wide的样式 */

  /* 钱包卡片拉宽样式 - 移动端保持在容器内 */
  /* wallet-card-wide继承commission-card-wide的样式，只调整overflow */
  .balance-card-premium.wallet-card-wide {
    overflow: visible !important; /* 与commission-card-wide的差异 */
  }

  .wallet-card-wide .card-content-premium {
    display: flex !important;
    flex-direction: row !important;
    align-items: center !important;
    justify-content: space-between !important;
    padding: 16px 20px !important;
    gap: 16px !important;
    width: 100% !important;
  }

  /* wallet-card-wide .card-header-premium继承commission-card-wide的样式 */

  .wallet-card-wide .card-icon-premium {
    width: 40px !important;
    height: 40px !important;
    border-radius: 10px !important;
    background: #34C759 !important; /* iOS绿色 */
    /* display, align-items, justify-content继承commission-card-wide的定义 */
  }

  .wallet-card-wide .card-icon-premium svg {
    width: 20px !important;
    height: 20px !important;
    color: white !important;
  }

  .wallet-card-wide .card-meta {
    display: none !important;
  }

  /* wallet-card-wide .card-main-content继承commission-card-wide的样式 */

  /* wallet-card-wide .card-label-premium继承commission-card-wide的样式 */

  /* wallet-card-wide .card-amount继承commission-card-wide的样式 */

  /* 钱包卡片充值按钮 */
  .wallet-card-wide .ios-card-action {
    font-size: 13px !important;
    color: #007AFF !important;
    font-weight: 400 !important;
    background: none !important;
    border: none !important;
    padding: 0 !important;
    line-height: 1 !important;
    cursor: pointer !important;
    order: 3 !important;
    margin-top: 2px !important;
  }

  .wallet-card-wide .ios-card-action:active {
    opacity: 0.6 !important;
  }

  /* 移动端隐藏桌面端浮动按钮 */
  .wallet-card-wide .recharge-btn-float {
    display: none !important;
  }

  .balance-card-premium {
    width: 100% !important;
    height: 120px !important;
    border-radius: 20px !important;
  }

  /* 移动端重置流量按钮适配 */
  .subscription-value-container {
    flex-direction: column !important;
    align-items: flex-start !important;
    gap: 6px !important;
  }

  .reset-traffic-btn {
    font-size: 11px !important;
    padding: 4px 8px !important;
    min-height: 24px !important;
    width: auto !important;
    align-self: flex-start !important;
  }

  /* 佣金卡片特殊处理 - 移动端保持在容器内 */
  .balance-card-premium.commission-premium {
    width: 100% !important; /* 移动端保持在容器内 */
    max-width: 100% !important;
    margin-right: 0 !important;
    box-sizing: border-box !important;
  }

  .card-content-premium {
    padding: 20px 16px !important;
    flex-direction: row !important;
    align-items: center !important;
  }

  .card-header-premium {
    margin-bottom: 0 !important;
    margin-right: 16px !important;
  }

  .card-icon-premium {
    width: 40px !important;
    height: 40px !important;
    border-radius: 12px !important;
  }

  .card-meta {
    display: none !important;
  }

  .card-main-content {
    gap: 8px !important;
  }

  .card-amount {
    font-size: 20px !important;
    margin-bottom: 0 !important;
  }

  .card-label-premium {
    font-size: 12px !important;
  }

  .recharge-btn-float {
    top: 6px !important;
    right: 6px !important;
    padding: 3px 8px !important;
    font-size: 10px !important;
    border-radius: 10px !important;
  }

  .greeting-text {
    font-size: 12px !important;
  }

  .user-email-main {
    font-size: 20px !important;
  }

  .user-email-domain {
    font-size: 14px !important;
  }

  .user-status-badge {
    font-size: 11px !important;
    padding: 4px 8px !important;
  }

  .user-badges {
    gap: 6px !important;
  }

  .notice-section {
    padding: 16px !important;
    height: auto !important;
    min-height: auto !important;
    max-height: 240px !important;
    border-radius: 18px !important;
    width: 100% !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
  }

  .main-layout {
    gap: 14px !important;
  }

  .left-column,
  .right-column {
    gap: 14px !important;
  }

  .clients-section,
  .subscription-container {
    padding: 16px !important;
    border-radius: 18px !important;
  }

  /* 中等屏幕通知容器控制 - 防止白色容器超出边界 */
  /* notice相关样式简化，box-sizing继承全局设置 */
  .notices-list {
    padding-right: 6px !important;
  }

  .notice-item {
    margin-right: 0 !important;
  }

  .traffic-dashboard {
    padding: 18px !important;
    height: auto !important;
    min-height: auto !important;
    overflow: hidden !important;
    display: flex !important;
    flex-direction: column !important;
    max-width: 100% !important;
  }

  .traffic-used-num {
    font-size: 24px !important;
  }

  .stat-value {
    font-size: 13px !important;
  }

  .platform-cards {
    grid-template-columns: 1fr !important;
    gap: 12px !important;
  }

  .platform-card {
    padding: 20px 16px !important;
    min-height: 120px !important;
  }

  .app-grid {
    grid-template-columns: repeat(auto-fit, minmax(80px, 1fr)) !important;
    gap: 12px !important;
  }

  /* subscription-container padding继承基础样式 */

  .subscription-grid {
    grid-template-columns: 1fr !important;
    gap: 12px !important;
  }

  .subscription-item {
    padding: 12px !important;
  }
}

@media (max-width: 480px) {
  .dashboard-page {
    padding: 0 !important;
  }

  .main-layout {
    gap: 12px !important;
  }

  .left-column,
  .right-column {
    gap: 12px !important;
  }

  /* 手机端右侧列宽度重置 - 防止溢出 */
  .right-column {
    min-width: 0 !important;
    width: 100% !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
  }

  .notice-section {
    padding: 14px !important;
    height: auto !important;
    min-height: auto !important;
    max-height: 240px !important;
    border-radius: 18px !important;
    width: 100% !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
    margin: 0 !important;
  }

  .notice-content {
    width: 100% !important;
    box-sizing: border-box !important;
  }

  .notices-list {
    padding-right: 4px !important;
  }

  .notice-item {
    padding: 10px 12px !important;
  }

  .traffic-dashboard {
    padding: 16px !important;
    height: auto !important;
    min-height: auto !important;
    border-radius: 18px !important;
    overflow: hidden !important;
    display: flex !important;
    flex-direction: column !important;
    max-width: 100% !important;
  }

  .platform-card {
    padding: 14px 12px !important;
    min-height: 92px !important;
  }

  .platform-icon svg {
    width: 30px !important;
    height: 30px !important;
  }

  .platform-name {
    font-size: 14px !important;
  }

  .platform-desc {
    font-size: 11px !important;
  }

  .app-grid {
    grid-template-columns: repeat(auto-fit, minmax(70px, 1fr)) !important;
    gap: 8px !important;
  }

  .app-item {
    padding: 8px !important;
  }

  .app-icon {
    width: 32px !important;
    height: 32px !important;
  }

  .app-name {
    font-size: 11px !important;
  }

  .app-version {
    font-size: 9px !important;
  }

  .clients-section,
  .subscription-container {
    padding: 14px !important;
    border-radius: 18px !important;
  }

  .subscription-item {
    padding: 10px !important;
  }

  .subscription-icon svg,
  .subscription-icon img {
    width: 24px !important;
    height: 24px !important;
  }

  .subscription-name {
    font-size: 12px !important;
  }

  .subscription-desc {
    font-size: 10px !important;
  }

  /* 超小屏幕重置流量按钮适配 */
  .reset-traffic-btn {
    font-size: 10px !important;
    padding: 3px 6px !important;
    min-height: 22px !important;
  }
}

/* 桌面端隐藏移动端精简账户概览触发条、分段客户端 Tabs 与首屏快速订阅卡 */
.mobile-account-trigger,
.mobile-clients-tabs-view,
.mobile-quick-sub-card {
  display: none;
}

/* 移动端订阅链接、精简账户摘要条与分段客户端 Tabs */
@media (max-width: 768px) {
  /* 移动端永久入口已固定在顶部滚动条中展示，隐藏底部重复卡片 */
  .permanent-entry-card {
    display: none;
  }

  .main-layout {
    display: flex !important;
    flex-direction: column !important;
    gap: 12px !important;
  }

  .left-column,
  .left-bottom,
  .right-column,
  .right-lower-stack {
    display: contents !important;
  }

  .mobile-account-trigger {
    order: 1;
  }

  .mobile-multi-sub-bar {
    order: 2;
  }

  .dashboard-official-client-card {
    order: 3;
  }

  .mobile-quick-sub-card {
    order: 4;
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 13px 14px;
    border-radius: 16px;
    background: #ffffff;
    border: 1px solid rgba(41, 135, 115, 0.22);
    box-shadow: 0 4px 16px rgba(15, 23, 42, 0.05);
  }

  /* iOS 访客与全平台保持一致：先通过客户端卡片下载 App Store 正版 Nextin，再使用下方订阅链接导入 */
  .mobile-quick-sub-ios-tag {
    display: inline-flex;
    align-items: center;
    margin-left: 6px;
    padding: 1px 6px;
    border-radius: 999px;
    font-size: 10px;
    font-weight: 600;
    background: rgba(245, 158, 11, 0.14);
    border: 1px solid rgba(245, 158, 11, 0.28);
    color: #b45309;
    vertical-align: middle;
  }

  :global(html.dark) .mobile-quick-sub-ios-tag {
    background: rgba(245, 158, 11, 0.18);
    border-color: rgba(251, 191, 36, 0.3);
    color: #fcd34d;
  }

  .mobile-quick-sub-head {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }

  .mobile-quick-sub-icon {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: rgba(41, 135, 115, 0.12);
    color: #1f6b5b;
  }

  .mobile-quick-sub-copy {
    flex: 1;
    min-width: 0;
  }

  .mobile-quick-sub-title {
    font-size: 14px;
    font-weight: 700;
    color: #0f172a;
    line-height: 1.25;
  }

  .mobile-quick-sub-desc {
    margin-top: 2px;
    font-size: 11.5px;
    color: #64748b;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .mobile-quick-sub-actions {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }

  .mobile-quick-sub-primary,
  .mobile-quick-sub-secondary {
    height: 36px;
    padding: 0 10px;
    border-radius: 10px;
    font-size: 12.5px;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    cursor: pointer;
    white-space: nowrap;
    transition: transform 0.14s ease, opacity 0.16s ease;
    -webkit-tap-highlight-color: transparent;
  }

  .mobile-quick-sub-primary {
    border: none;
    background: linear-gradient(135deg, #0d9488 0%, #10b981 100%);
    color: #ffffff;
    box-shadow: 0 4px 12px rgba(13, 148, 136, 0.24);
  }

  .mobile-quick-sub-secondary {
    border: 1px solid rgba(41, 135, 115, 0.25);
    background: rgba(41, 135, 115, 0.08);
    color: #1f6b5b;
  }

  .mobile-quick-sub-primary:active,
  .mobile-quick-sub-secondary:active {
    transform: scale(0.97);
  }

  .mobile-quick-sub-empty {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }

  .mobile-quick-sub-empty .mobile-quick-sub-primary {
    flex-shrink: 0;
    padding: 0 14px;
  }

  :global(html.dark) .mobile-quick-sub-card {
    background: #131c26;
    border-color: rgba(102, 201, 179, 0.24);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.28);
  }

  :global(html.dark) .mobile-quick-sub-icon {
    background: rgba(41, 135, 115, 0.22);
    color: #7cd4c0;
  }

  :global(html.dark) .mobile-quick-sub-title {
    color: #f1f5f9;
  }

  :global(html.dark) .mobile-quick-sub-desc {
    color: #94a3b8;
  }

  :global(html.dark) .mobile-quick-sub-secondary {
    background: rgba(41, 135, 115, 0.16);
    border-color: rgba(102, 201, 179, 0.3);
    color: #7cd4c0;
  }

  .dashboard-trend-card {
    order: 5;
  }

  .network-hub-card {
    order: 6;
  }

  /* 移动端公告已整合至顶栏工具胶囊铃铛入口，首页隐藏重复公告卡片（自动弹窗机制仍保留） */
  .notice-section {
    display: none !important;
  }

  /* 移动端合并独立的订阅链接卡片，统一从首屏快速订阅卡弹出 */
  .subscription-container {
    display: none !important;
  }

  .user-card-container {
    display: none !important;
  }

  /* 移动端客户端下载：隐藏原三块大彩虹卡片与手风琴，改为清爽分段 Tabs 直接切换 */
  .clients-section .platform-cards,
  .clients-section .client-apps {
    display: none !important;
  }

  .mobile-clients-tabs-view {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .mobile-platform-tabs {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 4px;
    padding: 4px;
    border-radius: 13px;
    background: #f1f5f4;
    border: 1px solid rgba(15, 23, 42, 0.05);
  }

  .mobile-platform-tab {
    height: 34px;
    padding: 0 8px;
    border: none;
    border-radius: 10px;
    background: transparent;
    color: #64748b;
    font-size: 12.5px;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    cursor: pointer;
    transition: background-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease, transform 0.14s ease;
    -webkit-tap-highlight-color: transparent;
  }

  .mobile-platform-tab:active {
    transform: scale(0.97);
  }

  .mobile-platform-tab-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    line-height: 1;
  }

  .mobile-platform-tab-icon :deep(svg) {
    width: 14px;
    height: 14px;
    display: block;
  }

  .mobile-platform-tab.is-active {
    background: #ffffff;
    color: #0f766e;
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.08);
  }

  .mobile-client-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }

  .mobile-client-grid.is-single {
    grid-template-columns: 1fr;
  }

  .mobile-client-card {
    width: 100%;
    padding: 10px 10px;
    border-radius: 13px;
    border: 1px solid rgba(15, 23, 42, 0.07);
    background: #f9fbfb;
    display: flex;
    align-items: center;
    gap: 9px;
    text-align: left;
    cursor: pointer;
    box-sizing: border-box;
    transition: background-color 0.18s ease, border-color 0.18s ease, transform 0.15s ease;
    -webkit-tap-highlight-color: transparent;
  }

  .mobile-client-card:active {
    transform: scale(0.98);
    background: #eef7f4;
    border-color: rgba(41, 135, 115, 0.28);
  }

  .mobile-client-card__icon {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    flex-shrink: 0;
    overflow: hidden;
    background: #ffffff;
    border: 1px solid rgba(15, 23, 42, 0.06);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .mobile-client-card__icon img {
    width: 24px;
    height: 24px;
    object-fit: contain;
    display: block;
  }

  .mobile-client-card__fallback {
    width: 100%;
    height: 100%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 13px;
    font-weight: 700;
    color: #0f766e;
    background: rgba(41, 135, 115, 0.12);
  }

  .mobile-client-card__info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .mobile-client-card__name {
    font-size: 12.5px;
    font-weight: 600;
    color: #0f172a;
    line-height: 1.25;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .mobile-client-card__version {
    font-size: 10.5px;
    font-weight: 500;
    color: #64748b;
    line-height: 1.2;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-variant-numeric: tabular-nums;
  }

  .mobile-client-card__dl {
    flex-shrink: 0;
    width: 24px;
    height: 24px;
    border-radius: 8px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: #0d9488;
    background: rgba(41, 135, 115, 0.1);
  }

  :global(html.dark) .mobile-platform-tabs {
    background: rgba(148, 163, 184, 0.1);
    border-color: rgba(148, 163, 184, 0.12);
  }

  :global(html.dark) .mobile-platform-tab {
    color: #94a3b8;
  }

  :global(html.dark) .mobile-platform-tab.is-active {
    background: rgba(24, 36, 48, 0.96);
    color: #5eead4;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
  }

  :global(html.dark) .mobile-client-card {
    background: rgba(30, 41, 59, 0.56);
    border-color: rgba(148, 163, 184, 0.12);
  }

  :global(html.dark) .mobile-client-card:active {
    background: rgba(41, 135, 115, 0.18);
    border-color: rgba(67, 179, 156, 0.3);
  }

  :global(html.dark) .mobile-client-card__icon {
    background: rgba(15, 23, 33, 0.85);
    border-color: rgba(148, 163, 184, 0.14);
  }

  :global(html.dark) .mobile-client-card__name {
    color: #f1f5f9;
  }

  :global(html.dark) .mobile-client-card__version {
    color: #94a3b8;
  }

  :global(html.dark) .mobile-client-card__dl {
    color: #5eead4;
    background: rgba(67, 179, 156, 0.16);
  }

  .mobile-account-trigger {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 11px;
    padding: 12px 13px;
    border-radius: 18px;
    border: 1px solid rgba(41, 135, 115, 0.16);
    background: linear-gradient(135deg, #ffffff 0%, #f3faf7 100%);
    box-shadow: 0 4px 16px rgba(15, 23, 42, 0.045);
    text-align: left;
    cursor: pointer;
    box-sizing: border-box;
    transition: transform 0.18s ease, box-shadow 0.2s ease, border-color 0.2s ease;
    -webkit-tap-highlight-color: transparent;
  }

  .mobile-account-trigger:active {
    transform: scale(0.985);
    border-color: rgba(41, 135, 115, 0.32);
  }

  .mobile-account-trigger__icon {
    width: 38px;
    height: 38px;
    border-radius: 12px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, rgba(41, 135, 115, 0.14) 0%, rgba(67, 179, 156, 0.2) 100%);
    color: #0f766e;
    border: 1px solid rgba(41, 135, 115, 0.14);
  }

  .mobile-account-trigger__main {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .mobile-account-trigger__top {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }

  .mobile-account-trigger__title {
    font-size: 14px;
    font-weight: 700;
    color: #0f172a;
    line-height: 1.25;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .mobile-account-trigger__badge {
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    padding: 2px 7px;
    border-radius: 999px;
    font-size: 10.5px;
    font-weight: 600;
    line-height: 1.2;
    color: #0f766e;
    background: rgba(41, 135, 115, 0.12);
  }

  .mobile-account-trigger__badge.is-expired {
    color: #dc2626;
    background: rgba(239, 68, 68, 0.12);
  }

  .mobile-account-trigger__badge.is-empty {
    color: #64748b;
    background: rgba(148, 163, 184, 0.16);
  }

  .mobile-account-trigger__sub {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 11.5px;
    font-weight: 500;
    color: #64748b;
    line-height: 1.2;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-variant-numeric: tabular-nums;
  }

  .mobile-account-trigger__dot {
    opacity: 0.55;
  }

  .mobile-account-trigger__action {
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    gap: 2px;
    font-size: 11.5px;
    font-weight: 600;
    color: #0d9488;
    padding-left: 4px;
  }

  :global(html.dark) .mobile-account-trigger {
    background: linear-gradient(135deg, rgba(20, 29, 38, 0.96) 0%, rgba(18, 41, 37, 0.94) 100%);
    border-color: rgba(67, 179, 156, 0.22);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.28);
  }

  :global(html.dark) .mobile-account-trigger__icon {
    background: rgba(67, 179, 156, 0.16);
    border-color: rgba(67, 179, 156, 0.22);
    color: #5eead4;
  }

  :global(html.dark) .mobile-account-trigger__title {
    color: #f1f5f9;
  }

  :global(html.dark) .mobile-account-trigger__badge {
    color: #5eead4;
    background: rgba(67, 179, 156, 0.18);
  }

  :global(html.dark) .mobile-account-trigger__badge.is-expired {
    color: #fca5a5;
    background: rgba(239, 68, 68, 0.2);
  }

  :global(html.dark) .mobile-account-trigger__badge.is-empty {
    color: #94a3b8;
    background: rgba(148, 163, 184, 0.16);
  }

  :global(html.dark) .mobile-account-trigger__sub {
    color: #94a3b8;
  }

  :global(html.dark) .mobile-account-trigger__action {
    color: #5eead4;
  }

  .subscription-list-all {
    gap: 8px !important;
  }

  .subscription-item-simple {
    padding: 6px 10px !important;
    gap: 6px !important;
    border-radius: 16px !important;
  }

  .subscription-icon-simple {
    width: 20px !important;
    height: 20px !important;
  }

  .subscription-logo-simple {
    width: 18px !important;
    height: 18px !important;
  }

  .subscription-icon-simple.general svg {
    width: 18px !important;
    height: 18px !important;
  }

  .subscription-name-simple {
    font-size: 12px !important;
  }

  .show-more-button-simple {
    font-size: 11px !important;
    padding: 5px 10px !important;
  }
}
</style>

<style>
/* 移动端完整账户概览弹窗（Teleport 至 body，独立命名空间避免样式冲突） */
.clover-mobile-account-overlay {
  position: fixed;
  inset: 0;
  z-index: 1050;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: max(16px, env(safe-area-inset-top, 16px)) 14px max(16px, env(safe-area-inset-bottom, 16px));
  background: rgba(15, 23, 42, 0.48);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  box-sizing: border-box;
}

.clover-mobile-account-modal {
  width: 100%;
  max-width: 420px;
  max-height: calc(100dvh - 36px);
  display: flex;
  flex-direction: column;
  border-radius: 22px;
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.08);
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.24);
  overflow: hidden;
  box-sizing: border-box;
}

.clover-mobile-account-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid rgba(15, 23, 42, 0.07);
  flex-shrink: 0;
}

.clover-mobile-account-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
}

.clover-mobile-account-title-icon {
  width: 28px;
  height: 28px;
  border-radius: 9px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(41, 135, 115, 0.12);
  color: #0f766e;
}

.clover-mobile-account-close {
  width: 32px;
  height: 32px;
  min-width: 32px;
  min-height: 32px;
  padding: 0;
  flex-shrink: 0;
  border-radius: 50%;
  border: none;
  background: rgba(15, 23, 42, 0.06);
  color: #475569;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-sizing: border-box;
  transition: background 0.18s ease, color 0.18s ease, transform 0.15s ease;
}

.clover-mobile-account-close svg {
  width: 17px;
  height: 17px;
  flex-shrink: 0;
  display: block;
}

.clover-mobile-account-close:active {
  transform: scale(0.92);
  background: rgba(15, 23, 42, 0.1);
}

.clover-mobile-account-body {
  padding: 14px 16px 16px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
  -webkit-overflow-scrolling: touch;
}

.clover-mobile-account-hero {
  padding: 14px 15px;
  border-radius: 16px;
  background: linear-gradient(135deg, #0d9488 0%, #10b981 100%);
  color: #ffffff;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.clover-mobile-account-greeting {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.clover-mobile-account-welcome {
  font-size: 12px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.88);
}

.clover-mobile-account-badges {
  display: flex;
  align-items: center;
  gap: 6px;
}

.clover-mobile-account-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.2;
}

.clover-mobile-account-pill.is-verified {
  background: rgba(255, 255, 255, 0.18);
  color: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.24);
}

.clover-mobile-account-pill.is-member {
  background: rgba(254, 240, 138, 0.22);
  color: #fef9c3;
  border: 1px solid rgba(254, 240, 138, 0.32);
}

.clover-mobile-account-email {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 0;
  border: none;
  background: transparent;
  color: #ffffff;
  text-align: left;
  cursor: pointer;
}

.clover-mobile-account-email-text {
  font-size: 15px;
  font-weight: 700;
  word-break: break-all;
  line-height: 1.3;
}

.clover-mobile-account-copy {
  width: 26px;
  height: 26px;
  border-radius: 8px;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.16);
  color: #ffffff;
}

.clover-mobile-account-buy {
  align-self: flex-start;
  margin-top: 2px;
  padding: 6px 14px;
  border-radius: 999px;
  border: none;
  background: #ffffff;
  color: #0f766e;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

.clover-mobile-account-balances {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.clover-mobile-account-balance-item {
  padding: 12px 13px;
  border-radius: 14px;
  background: #f6f9f8;
  border: 1px solid rgba(15, 23, 42, 0.06);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.clover-mobile-account-balance-item.is-wallet {
  grid-column: 1 / -1;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  background: rgba(41, 135, 115, 0.07);
  border-color: rgba(41, 135, 115, 0.16);
}

.clover-mobile-account-wallet-info {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.clover-mobile-account-balance-label {
  font-size: 11.5px;
  font-weight: 500;
  color: #64748b;
}

.clover-mobile-account-balance-value {
  font-size: 18px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.2;
  font-variant-numeric: tabular-nums;
}

.clover-mobile-account-balance-value.is-highlight {
  color: #0f766e;
  font-size: 20px;
}

.clover-mobile-account-recharge-btn {
  flex-shrink: 0;
  padding: 7px 16px;
  border-radius: 999px;
  border: none;
  background: linear-gradient(135deg, #0d9488 0%, #10b981 100%);
  color: #ffffff;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(41, 135, 115, 0.28);
  transition: transform 0.15s ease, opacity 0.15s ease;
}

.clover-mobile-account-recharge-btn:active {
  transform: scale(0.95);
}

.clover-mobile-account-meta {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.clover-mobile-account-meta-item {
  padding: 11px 12px;
  border-radius: 14px;
  background: #f8fafc;
  border: 1px solid rgba(15, 23, 42, 0.06);
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.clover-mobile-account-meta-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.clover-mobile-account-meta-label {
  font-size: 11.5px;
  font-weight: 500;
  color: #64748b;
}

.clover-mobile-account-meta-value {
  font-size: 13.5px;
  font-weight: 600;
  color: #0f172a;
  line-height: 1.3;
  word-break: break-word;
}

.clover-mobile-account-meta-value.is-mono {
  font-size: 12.5px;
  font-variant-numeric: tabular-nums;
}

.clover-mobile-account-reset-btn {
  padding: 2px 7px;
  border-radius: 999px;
  border: 1px solid rgba(245, 158, 11, 0.35);
  background: rgba(245, 158, 11, 0.12);
  color: #b45309;
  font-size: 10.5px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}

.clover-mobile-account-renewal {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.clover-mobile-account-footer {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  padding-top: 4px;
}

.clover-mobile-account-action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 40px;
  border-radius: 12px;
  border: 1px solid rgba(15, 23, 42, 0.1);
  background: #f8fafc;
  color: #334155;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.16s ease, transform 0.12s ease;
  -webkit-tap-highlight-color: transparent;
}

.clover-mobile-account-action-btn:active {
  transform: scale(0.97);
}

.clover-mobile-account-action-btn.is-danger {
  border-color: rgba(220, 38, 38, 0.24);
  background: rgba(239, 68, 68, 0.08);
  color: #dc2626;
}

html.dark .clover-mobile-account-action-btn {
  background: rgba(30, 41, 59, 0.65);
  border-color: rgba(148, 163, 184, 0.16);
  color: #e2e8f0;
}

html.dark .clover-mobile-account-action-btn.is-danger {
  border-color: rgba(248, 113, 113, 0.3);
  background: rgba(239, 68, 68, 0.16);
  color: #fca5a5;
}

/* 弹窗进入/退出过渡 */
.clover-mobile-account-fade-enter-active,
.clover-mobile-account-fade-leave-active {
  transition: opacity 0.22s ease;
}

.clover-mobile-account-fade-enter-active .clover-mobile-account-modal,
.clover-mobile-account-fade-leave-active .clover-mobile-account-modal {
  transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.22s ease;
}

.clover-mobile-account-fade-enter-from,
.clover-mobile-account-fade-leave-to {
  opacity: 0;
}

.clover-mobile-account-fade-enter-from .clover-mobile-account-modal,
.clover-mobile-account-fade-leave-to .clover-mobile-account-modal {
  transform: translateY(14px) scale(0.96);
  opacity: 0;
}

/* 深色模式适配 */
html.dark .clover-mobile-account-overlay {
  background: rgba(2, 6, 23, 0.68);
}

html.dark .clover-mobile-account-modal {
  background: #121a22;
  border-color: rgba(148, 163, 184, 0.14);
  box-shadow: 0 28px 64px rgba(0, 0, 0, 0.52);
}

html.dark .clover-mobile-account-header {
  border-bottom-color: rgba(148, 163, 184, 0.12);
}

html.dark .clover-mobile-account-title {
  color: #f1f5f9;
}

html.dark .clover-mobile-account-title-icon {
  background: rgba(67, 179, 156, 0.18);
  color: #5eead4;
}

html.dark .clover-mobile-account-close {
  background: rgba(148, 163, 184, 0.12);
  color: #cbd5e1;
}

html.dark .clover-mobile-account-hero {
  background: linear-gradient(135deg, #1a5c4e 0%, #247866 100%);
}

html.dark .clover-mobile-account-balance-item,
html.dark .clover-mobile-account-meta-item {
  background: rgba(30, 41, 59, 0.56);
  border-color: rgba(148, 163, 184, 0.12);
}

html.dark .clover-mobile-account-balance-item.is-wallet {
  background: rgba(41, 135, 115, 0.16);
  border-color: rgba(67, 179, 156, 0.26);
}

html.dark .clover-mobile-account-balance-label,
html.dark .clover-mobile-account-meta-label {
  color: #94a3b8;
}

html.dark .clover-mobile-account-balance-value,
html.dark .clover-mobile-account-meta-value {
  color: #f1f5f9;
}

html.dark .clover-mobile-account-balance-value.is-highlight {
  color: #5eead4;
}

html.dark .clover-mobile-account-reset-btn {
  background: rgba(245, 158, 11, 0.18);
  border-color: rgba(251, 191, 36, 0.32);
  color: #fcd34d;
}

/* ==================== 移动端订阅链接集合弹窗 ==================== */
.clover-mobile-sub-body {
  gap: 10px;
}

.clover-mobile-sub-universal {
  width: 100%;
  padding: 12px 13px;
  border-radius: 15px;
  border: 1px solid rgba(41, 135, 115, 0.2);
  background: linear-gradient(135deg, rgba(41, 135, 115, 0.1) 0%, rgba(67, 179, 156, 0.05) 100%);
  display: flex;
  align-items: center;
  gap: 10px;
  text-align: left;
  cursor: pointer;
  box-sizing: border-box;
  transition: transform 0.15s ease, border-color 0.18s ease, background 0.18s ease;
  -webkit-tap-highlight-color: transparent;
}

.clover-mobile-sub-universal:active {
  transform: scale(0.985);
  border-color: rgba(41, 135, 115, 0.36);
}

.clover-mobile-sub-universal__icon {
  width: 36px;
  height: 36px;
  border-radius: 11px;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #0d9488 0%, #10b981 100%);
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(41, 135, 115, 0.24);
}

.clover-mobile-sub-universal__info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.clover-mobile-sub-universal__name {
  font-size: 14px;
  font-weight: 700;
  color: #0f766e;
  line-height: 1.25;
}

.clover-mobile-sub-universal__desc {
  font-size: 11.5px;
  font-weight: 500;
  color: #64748b;
  line-height: 1.25;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.clover-mobile-sub-universal__arrow {
  flex-shrink: 0;
  color: #0d9488;
}

.clover-mobile-sub-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.clover-mobile-sub-item {
  width: 100%;
  padding: 10px 11px;
  border-radius: 13px;
  border: 1px solid rgba(15, 23, 42, 0.07);
  background: #f8fafb;
  display: flex;
  align-items: center;
  gap: 9px;
  text-align: left;
  cursor: pointer;
  box-sizing: border-box;
  transition: transform 0.14s ease, background-color 0.18s ease, border-color 0.18s ease;
  -webkit-tap-highlight-color: transparent;
}

.clover-mobile-sub-item:active {
  transform: scale(0.975);
  background: #eef7f4;
  border-color: rgba(41, 135, 115, 0.28);
}

.clover-mobile-sub-item__icon {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  flex-shrink: 0;
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.06);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.clover-mobile-sub-item__icon img {
  width: 20px;
  height: 20px;
  object-fit: contain;
  display: block;
}

.clover-mobile-sub-item__name {
  flex: 1;
  min-width: 0;
  font-size: 12.5px;
  font-weight: 600;
  color: #0f172a;
  line-height: 1.25;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

html.dark .clover-mobile-sub-universal {
  background: linear-gradient(135deg, rgba(41, 135, 115, 0.2) 0%, rgba(67, 179, 156, 0.1) 100%);
  border-color: rgba(67, 179, 156, 0.3);
}

html.dark .clover-mobile-sub-universal__name {
  color: #5eead4;
}

html.dark .clover-mobile-sub-universal__desc {
  color: #94a3b8;
}

html.dark .clover-mobile-sub-universal__arrow {
  color: #5eead4;
}

html.dark .clover-mobile-sub-item {
  background: rgba(30, 41, 59, 0.56);
  border-color: rgba(148, 163, 184, 0.12);
}

html.dark .clover-mobile-sub-item:active {
  background: rgba(41, 135, 115, 0.2);
  border-color: rgba(67, 179, 156, 0.3);
}

html.dark .clover-mobile-sub-item__icon {
  background: rgba(15, 23, 33, 0.85);
  border-color: rgba(148, 163, 184, 0.14);
}

html.dark .clover-mobile-sub-item__name {
  color: #f1f5f9;
}

/* ===== Unified Traffic Quota & Trend Card (Left Bottom) ===== */
.dashboard-trend-card {
  flex: 1;
  height: 100%;
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.06);
  border-radius: 22px;
  padding: 22px 24px;
  box-shadow:
    0 2px 12px rgba(15, 23, 42, 0.04),
    0 1px 3px rgba(15, 23, 42, 0.03);
  display: flex;
  flex-direction: column;
  gap: 14px;
  box-sizing: border-box;
  min-width: 0;
}

.trend-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.trend-header-left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.trend-title-icon {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, rgba(13, 148, 136, 0.14), rgba(16, 185, 129, 0.14));
  color: #0d9488;
  flex-shrink: 0;
}

.trend-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.trend-title-text {
  margin: 0;
  font-size: 15.5px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.3;
}

.trend-subtitle-text {
  margin: 2px 0 0;
  font-size: 12px;
  color: #64748b;
  line-height: 1.35;
}

.trend-header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.trend-days-switch {
  display: inline-flex;
  align-items: center;
  padding: 3px;
  border-radius: 10px;
  background: rgba(15, 23, 42, 0.05);
  border: 1px solid rgba(15, 23, 42, 0.06);
}

.trend-day-btn {
  border: none;
  background: transparent;
  color: #64748b;
  font-size: 12px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 7px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.trend-day-btn.is-active {
  background: #ffffff;
  color: #0d9488;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.08);
}

.trend-more-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px 11px;
  border: none;
  border-radius: 9px;
  font-size: 12px;
  font-weight: 600;
  color: #0d9488;
  background: rgba(13, 148, 136, 0.08);
  cursor: pointer;
  transition: all 0.2s ease;
}

.trend-more-link:hover {
  background: rgba(13, 148, 136, 0.15);
}

/* 一体化配额读数条 */
.unified-quota-panel {
  padding: 12px 14px;
  border-radius: 14px;
  background: linear-gradient(135deg, rgba(240, 253, 250, 0.78) 0%, rgba(248, 250, 252, 0.92) 100%);
  border: 1px solid rgba(13, 148, 136, 0.14);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.unified-quota-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.unified-quota-reading {
  display: flex;
  align-items: baseline;
  gap: 5px;
  font-variant-numeric: tabular-nums;
}

.unified-used-val {
  font-size: 20px;
  font-weight: 800;
  color: #0f172a;
  letter-spacing: -0.02em;
}

.unified-sep {
  font-size: 13px;
  color: #94a3b8;
}

.unified-total-val {
  font-size: 13.5px;
  font-weight: 600;
  color: #64748b;
}

.unified-quota-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #64748b;
}

.unified-remain-tag strong {
  color: #0f766e;
  font-weight: 700;
}

.unified-percent-badge {
  padding: 2px 7px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 700;
  background: rgba(13, 148, 136, 0.12);
  color: #0f766e;
}

.unified-percent-badge.warning {
  background: rgba(245, 158, 11, 0.15);
  color: #b45309;
}

.unified-percent-badge.danger {
  background: rgba(239, 68, 68, 0.15);
  color: #b91c1c;
}

.trend-summary-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.trend-stat-chip {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 8px 12px;
  border-radius: 12px;
  background: rgba(248, 250, 252, 0.9);
  border: 1px solid rgba(15, 23, 42, 0.06);
  min-width: 0;
}

.chip-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.chip-dot.is-down {
  background: #0d9488;
}

.chip-dot.is-up {
  background: #64748b;
}

.chip-dot.is-total {
  background: #10b981;
}

.chip-label {
  font-size: 12px;
  color: #64748b;
  white-space: nowrap;
}

.chip-val {
  margin-left: auto;
  font-size: 12.5px;
  font-weight: 700;
  color: #0f172a;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.chip-val.is-accent {
  color: #0d9488;
}

.home-trend-chart-wrap {
  position: relative;
  width: 100%;
  flex: 1 1 200px;
  min-height: 200px;
  border-radius: 14px;
  background: rgba(248, 250, 252, 0.65);
  border: 1px solid rgba(15, 23, 42, 0.05);
  padding: 8px 6px 4px;
  box-sizing: border-box;
}

.home-trend-canvas {
  width: 100%;
  height: 100%;
  min-height: 186px;
}

/* ===== New Module: Global Network Pulse & Quick Hub (Right Middle) ===== */
.network-hub-card {
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.06);
  border-radius: 22px;
  padding: 20px 22px;
  box-shadow:
    0 2px 12px rgba(15, 23, 42, 0.04),
    0 1px 3px rgba(15, 23, 42, 0.03);
  display: flex;
  flex-direction: column;
  gap: 14px;
  box-sizing: border-box;
  min-width: 0;
}

.right-lower-stack > .network-hub-card:only-child {
  flex: 1;
  justify-content: space-between;
}

.network-hub-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.network-hub-title-wrap {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
}

.network-hub-icon {
  width: 36px;
  height: 36px;
  border-radius: 11px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, rgba(13, 148, 136, 0.14), rgba(20, 184, 166, 0.12));
  color: #0d9488;
  flex-shrink: 0;
}

.network-hub-title {
  font-size: 15.5px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.3;
}

.network-hub-subtitle {
  margin-top: 2px;
  font-size: 12px;
  color: #64748b;
  line-height: 1.35;
}

.network-live-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 700;
  color: #0f766e;
  background: rgba(16, 185, 129, 0.12);
  border: 1px solid rgba(13, 148, 136, 0.2);
}

.network-live-pill.is-idle {
  color: #64748b;
  background: rgba(148, 163, 184, 0.12);
  border-color: rgba(148, 163, 184, 0.22);
}

.network-live-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #10b981;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.22);
}

.network-live-pill.is-idle .network-live-dot {
  background: #94a3b8;
  box-shadow: none;
}

.network-telemetry-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 14px;
  border-radius: 13px;
  background: rgba(248, 250, 252, 0.9);
  border: 1px solid rgba(15, 23, 42, 0.06);
}

.telemetry-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  flex: 1;
}

.telemetry-label {
  font-size: 11px;
  color: #64748b;
  white-space: nowrap;
}

.telemetry-value {
  font-size: 13.5px;
  font-weight: 700;
  color: #0f172a;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.telemetry-value.is-accent {
  color: #0d9488;
}

.telemetry-divider {
  width: 1px;
  height: 24px;
  background: rgba(15, 23, 42, 0.07);
  flex-shrink: 0;
}

.network-regions-row {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 8px;
}

.regions-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.regions-prefix {
  font-size: 11.5px;
  font-weight: 600;
  color: #64748b;
  flex-shrink: 0;
}

.regions-total-badge {
  display: inline-flex;
  align-items: center;
  padding: 1.5px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  color: #0f766e;
  background: rgba(13, 148, 136, 0.1);
}

.regions-tags {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.region-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  color: #0f766e;
  background: rgba(13, 148, 136, 0.08);
  border: 1px solid rgba(13, 148, 136, 0.16);
  transition: transform 0.16s ease, background 0.16s ease, border-color 0.16s ease;
}

.region-chip-flag {
  width: 14px;
  height: 10px;
  border-radius: 2px;
  object-fit: cover;
  flex-shrink: 0;
  box-shadow: 0 0 0 1px rgba(15, 23, 42, 0.08);
}

.region-chip.is-clickable {
  cursor: pointer;
}

.region-chip.is-clickable:hover {
  background: rgba(13, 148, 136, 0.16);
  border-color: rgba(13, 148, 136, 0.32);
  transform: translateY(-1px);
}

.region-chip-count {
  font-size: 10.5px;
  font-weight: 700;
  opacity: 0.78;
}

.regions-empty-wrap {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.regions-empty-text {
  font-size: 12px;
  color: #64748b;
}

.regions-empty-link {
  border: none;
  background: rgba(13, 148, 136, 0.1);
  color: #0f766e;
  font-size: 11.5px;
  font-weight: 600;
  padding: 2px 9px;
  border-radius: 999px;
  cursor: pointer;
}

.regions-empty-link:hover {
  background: rgba(13, 148, 136, 0.18);
}

.quick-hub-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 9px;
}

.quick-hub-tile {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 13px;
  border: 1px solid rgba(15, 23, 42, 0.07);
  background: rgba(248, 250, 252, 0.72);
  cursor: pointer;
  text-align: left;
  transition: all 0.2s ease;
  min-width: 0;
}

.quick-hub-tile:hover {
  background: rgba(240, 253, 250, 0.9);
  border-color: rgba(13, 148, 136, 0.32);
  transform: translateY(-1px);
}

.quick-tile-icon {
  width: 32px;
  height: 32px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(13, 148, 136, 0.1);
  color: #0d9488;
  flex-shrink: 0;
}

.quick-tile-body {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
  flex: 1;
}

.quick-tile-title {
  font-size: 13px;
  font-weight: 700;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.quick-tile-desc {
  font-size: 11px;
  color: #64748b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.quick-tile-arrow {
  color: #94a3b8;
  flex-shrink: 0;
  transition: transform 0.18s ease, color 0.18s ease;
}

.quick-hub-tile:hover .quick-tile-arrow {
  color: #0d9488;
  transform: translateX(2px);
}

/* ===== Enlarged Universal Subscription Hero & 3-Col Dedicated Clients Grid ===== */
.universal-sub-hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  width: 100%;
  box-sizing: border-box;
  padding: 16px 18px;
  border-radius: 16px;
  background: linear-gradient(135deg, rgba(13, 148, 136, 0.1) 0%, rgba(16, 185, 129, 0.08) 55%, rgba(255, 255, 255, 0.95) 100%);
  border: 1.5px solid rgba(13, 148, 136, 0.28);
  box-shadow: 0 8px 24px rgba(13, 148, 136, 0.08);
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
}

.universal-sub-hero:hover {
  transform: translateY(-1px);
  border-color: rgba(13, 148, 136, 0.45);
  box-shadow: 0 12px 28px rgba(13, 148, 136, 0.12);
}

.universal-sub-left {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
  flex: 1;
}

.universal-sub-icon {
  width: 46px;
  height: 46px;
  border-radius: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #0d9488, #10b981);
  color: #ffffff;
  box-shadow: 0 8px 18px rgba(13, 148, 136, 0.26);
  flex-shrink: 0;
}

.universal-sub-copy {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.universal-sub-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.universal-sub-title {
  font-size: 15.5px;
  font-weight: 700;
  color: #0f172a;
}

.universal-rec-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  color: #0f766e;
  background: rgba(16, 185, 129, 0.16);
  border: 1px solid rgba(13, 148, 136, 0.25);
}

.universal-sub-desc {
  font-size: 12px;
  color: #475569;
  line-height: 1.45;
}

.universal-sub-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.universal-copy-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 36px;
  padding: 0 14px;
  border: none;
  border-radius: 10px;
  background: linear-gradient(135deg, #0d9488, #10b981);
  color: #ffffff;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 6px 14px rgba(13, 148, 136, 0.22);
  transition: all 0.2s ease;
  white-space: nowrap;
}

.universal-copy-btn:hover {
  filter: brightness(1.05);
  transform: translateY(-1px);
}

.universal-qr-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  padding: 0;
  border-radius: 10px;
  border: 1px solid rgba(13, 148, 136, 0.24);
  background: rgba(255, 255, 255, 0.92);
  color: #0f766e;
  cursor: pointer;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.universal-qr-btn:hover {
  background: rgba(13, 148, 136, 0.08);
}

.other-clients-toggle-row {
  display: flex;
  width: 100%;
}

.other-clients-toggle-btn {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  padding: 8px 13px;
  border-radius: 11px;
  border: 1px dashed rgba(15, 23, 42, 0.13);
  background: rgba(248, 250, 252, 0.85);
  color: #475569;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.other-clients-toggle-btn:hover {
  color: #0d9488;
  border-color: rgba(13, 148, 136, 0.35);
  background: rgba(13, 148, 136, 0.05);
}

.other-clients-toggle-btn svg {
  transition: transform 0.22s ease;
  flex-shrink: 0;
}

.other-clients-toggle-btn svg.is-rotated {
  transform: rotate(180deg);
}

/* 12 种专属客户端格式：规整 3 列等宽网格（4行x3列 = 12项，绝不错乱溢出） */
.subscription-list-compact {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  width: 100%;
  box-sizing: border-box;
}

.subscription-item-compact {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 7px;
  width: 100%;
  min-width: 0;
  padding: 8px 10px;
  border-radius: 10px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: rgba(248, 250, 252, 0.88);
  color: #334155;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.18s ease;
  box-sizing: border-box;
}

.subscription-item-compact:hover {
  border-color: rgba(13, 148, 136, 0.35);
  color: #0d9488;
  background: rgba(240, 253, 250, 0.95);
  transform: translateY(-1px);
}

.compact-logo {
  width: 17px;
  height: 17px;
  object-fit: contain;
  border-radius: 4px;
  flex-shrink: 0;
}

.compact-name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (max-width: 1220px) {
  .universal-sub-hero {
    flex-wrap: wrap;
  }

  .universal-sub-actions {
    width: 100%;
  }

  .universal-copy-btn {
    flex: 1;
    justify-content: center;
  }
}

@media (max-width: 768px) {
  .dashboard-trend-card,
  .network-hub-card {
    padding: 16px;
    border-radius: 18px;
    height: auto;
  }

  .trend-summary-row {
    grid-template-columns: 1fr;
    gap: 7px;
  }

  .home-trend-chart-wrap {
    flex: none;
    height: 185px;
    min-height: 185px;
  }

  .network-telemetry-bar {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .telemetry-divider {
    display: none;
  }

  .quick-hub-grid {
    grid-template-columns: 1fr;
  }

  .subscription-list-compact {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

html.dark .dashboard-trend-card,
html.dark .network-hub-card {
  background: rgba(18, 25, 36, 0.88);
  border-color: rgba(148, 163, 184, 0.14);
}

html.dark .trend-title-text,
html.dark .unified-used-val,
html.dark .chip-val,
html.dark .network-hub-title,
html.dark .telemetry-value,
html.dark .quick-tile-title,
html.dark .universal-sub-title {
  color: #f1f5f9;
}

html.dark .trend-subtitle-text,
html.dark .unified-total-val,
html.dark .unified-quota-meta,
html.dark .chip-label,
html.dark .network-hub-subtitle,
html.dark .telemetry-label,
html.dark .regions-prefix,
html.dark .quick-tile-desc,
html.dark .universal-sub-desc {
  color: #94a3b8;
}

html.dark .unified-quota-panel {
  background: linear-gradient(135deg, rgba(13, 148, 136, 0.14) 0%, rgba(15, 23, 35, 0.8) 100%);
  border-color: rgba(45, 212, 191, 0.2);
}

html.dark .unified-remain-tag strong,
html.dark .chip-val.is-accent,
html.dark .telemetry-value.is-accent {
  color: #5eead4;
}

html.dark .trend-days-switch {
  background: rgba(30, 41, 59, 0.72);
  border-color: rgba(148, 163, 184, 0.14);
}

html.dark .trend-day-btn {
  color: #94a3b8;
}

html.dark .trend-day-btn.is-active {
  background: rgba(13, 148, 136, 0.24);
  color: #5eead4;
}

html.dark .trend-more-link,
html.dark .region-chip,
html.dark .regions-total-badge,
html.dark .network-live-pill:not(.is-idle) {
  background: rgba(13, 148, 136, 0.16);
  color: #5eead4;
  border-color: rgba(45, 212, 191, 0.24);
}

html.dark .trend-stat-chip,
html.dark .home-trend-chart-wrap,
html.dark .network-telemetry-bar,
html.dark .quick-hub-tile {
  background: rgba(15, 23, 35, 0.72);
  border-color: rgba(148, 163, 184, 0.12);
}

html.dark .quick-hub-tile:hover {
  background: rgba(13, 148, 136, 0.14);
  border-color: rgba(45, 212, 191, 0.34);
}

html.dark .universal-sub-hero {
  background: linear-gradient(135deg, rgba(13, 148, 136, 0.22) 0%, rgba(16, 185, 129, 0.12) 55%, rgba(18, 25, 36, 0.92) 100%);
  border-color: rgba(45, 212, 191, 0.34);
}

html.dark .universal-rec-badge {
  background: rgba(45, 212, 191, 0.16);
  color: #5eead4;
  border-color: rgba(45, 212, 191, 0.28);
}

html.dark .universal-qr-btn,
html.dark .other-clients-toggle-btn,
html.dark .subscription-item-compact {
  background: rgba(30, 41, 59, 0.72);
  border-color: rgba(148, 163, 184, 0.16);
  color: #cbd5e1;
}

html.dark .universal-qr-btn:hover,
html.dark .other-clients-toggle-btn:hover,
html.dark .subscription-item-compact:hover {
  color: #5eead4;
  border-color: rgba(45, 212, 191, 0.35);
}

/* ==================== 多订阅切换栏 ==================== */
.multi-sub-bar {
  margin: 14px 0 12px;
  padding: 12px 14px;
  border-radius: 14px;
  background: rgba(13, 148, 136, 0.04);
  border: 1px solid rgba(13, 148, 136, 0.16);
}

.multi-sub-bar-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 10px;
}

.multi-sub-bar-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 700;
  color: #0f172a;
}

.multi-sub-count-pill {
  font-size: 11.5px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(13, 148, 136, 0.14);
  color: #0f766e;
}

.multi-sub-count-pill.is-full {
  background: rgba(245, 158, 11, 0.16);
  color: #b45309;
}

.multi-sub-bar-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.multi-sub-action-btn {
  padding: 4px 10px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  border: 1px solid rgba(148, 163, 184, 0.3);
  background: #ffffff;
  color: #334155;
  cursor: pointer;
  transition: all 0.15s ease;
}

.multi-sub-action-btn:hover:not(:disabled) {
  border-color: #0d9488;
  color: #0f766e;
}

.multi-sub-action-btn.is-primary {
  background: #0d9488;
  border-color: #0d9488;
  color: #ffffff;
}

.multi-sub-action-btn.is-accent {
  background: rgba(13, 148, 136, 0.1);
  border-color: rgba(13, 148, 136, 0.32);
  color: #0f766e;
}

.multi-sub-action-btn.is-danger {
  background: rgba(239, 68, 68, 0.08);
  border-color: rgba(239, 68, 68, 0.32);
  color: #dc2626;
}

.multi-sub-action-btn.is-danger:hover:not(:disabled) {
  background: #dc2626;
  border-color: #dc2626;
  color: #ffffff;
}

.unified-delivery-pill {
  display: inline-flex;
  align-items: center;
  margin-left: 8px;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  background: rgba(13, 148, 136, 0.12);
  color: #0f766e;
}

.multi-sub-tabs {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 8px;
}

.multi-sub-tab {
  position: relative;
  overflow: hidden;
  text-align: left;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid rgba(148, 163, 184, 0.24);
  background: #ffffff;
  cursor: pointer;
  transition: border-color 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
}

.multi-sub-tab:hover {
  border-color: rgba(13, 148, 136, 0.52);
  box-shadow: 0 6px 18px rgba(13, 148, 136, 0.12);
}

.multi-sub-tab.is-primary {
  border-color: #0d9488;
  background: rgba(13, 148, 136, 0.06);
  box-shadow: 0 0 0 1px rgba(13, 148, 136, 0.22);
}

.sub-card-inner {
  transition: filter 0.2s ease, transform 0.2s ease, opacity 0.2s ease;
}

.sub-card-inner.is-history-inner {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.sub-card-hover-mask {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.34);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease;
}

.sub-card-hover-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  color: #0f766e;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid rgba(13, 148, 136, 0.36);
  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.12);
  transform: translateY(3px);
  transition: transform 0.2s ease;
}

.sub-card-hover-pill.is-compact {
  padding: 2px 9px;
  font-size: 11px;
}

@media (hover: hover) and (pointer: fine) {
  .multi-sub-tab:hover .sub-card-inner,
  .multi-sub-history-item:hover .sub-card-inner {
    filter: blur(2.6px);
    transform: scale(0.985);
    opacity: 0.72;
  }

  .multi-sub-tab:hover .sub-card-hover-mask,
  .multi-sub-history-item:hover .sub-card-hover-mask {
    opacity: 1;
  }

  .multi-sub-tab:hover .sub-card-hover-pill,
  .multi-sub-history-item:hover .sub-card-hover-pill {
    transform: translateY(0);
  }
}

.multi-sub-tab-top {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-wrap: wrap;
}

.multi-sub-tab-name {
  font-size: 12.5px;
  font-weight: 700;
  color: #0f172a;
}

.multi-sub-default-tag {
  font-style: normal;
  font-size: 10.5px;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 999px;
  background: rgba(13, 148, 136, 0.16);
  color: #0f766e;
}

.multi-sub-type-tag {
  font-size: 10.5px;
  padding: 1px 6px;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.18);
  color: #475569;
}

.multi-sub-tab-meta {
  margin-top: 4px;
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 11.5px;
  color: #64748b;
}

.multi-sub-history-wrap {
  margin-top: 10px;
  padding-top: 8px;
  border-top: 1px dashed rgba(148, 163, 184, 0.25);
}

.multi-sub-history-toggle {
  background: none;
  border: none;
  padding: 0;
  font-size: 12px;
  color: #64748b;
  cursor: pointer;
}

.multi-sub-history-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}

.multi-sub-history-item {
  position: relative;
  overflow: hidden;
  display: inline-flex;
  align-items: center;
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid rgba(148, 163, 184, 0.25);
  background: #ffffff;
  color: #334155;
  font-size: 12px;
  cursor: pointer;
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.multi-sub-history-item:hover {
  border-color: rgba(13, 148, 136, 0.45);
}

.multi-sub-history-item .history-status {
  font-size: 11px;
  padding: 1px 6px;
  border-radius: 999px;
  background: rgba(239, 68, 68, 0.12);
  color: #dc2626;
}

.mobile-multi-sub-bar {
  display: none;
}

@media (max-width: 768px) {
  .mobile-multi-sub-bar {
    display: block;
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
    margin: 0;
    padding: 12px 13px;
    border-radius: 16px;
    background: #ffffff;
    border: 1px solid rgba(13, 148, 136, 0.2);
    box-shadow: 0 4px 16px rgba(15, 23, 42, 0.045);
  }
  .mobile-multi-sub-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
    font-size: 13px;
    font-weight: 700;
    color: #0f172a;
    margin-bottom: 9px;
  }
  .mobile-multi-sub-title-group {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }
  .mobile-multi-sub-head-actions {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
  }
  .mobile-multi-sub-mini-btn {
    padding: 4px 9px;
    border-radius: 8px;
    font-size: 11.5px;
    font-weight: 600;
    border: 1px solid rgba(148, 163, 184, 0.3);
    background: #f8fafc;
    color: #334155;
    cursor: pointer;
    white-space: nowrap;
  }
  .mobile-multi-sub-mini-btn.is-accent {
    background: rgba(13, 148, 136, 0.12);
    border-color: rgba(13, 148, 136, 0.32);
    color: #0f766e;
  }
  .mobile-multi-sub-pills {
    display: flex;
    flex-direction: column;
    gap: 7px;
    width: 100%;
  }
  .mobile-multi-sub-pills.is-history {
    margin-top: 7px;
  }
  .mobile-multi-sub-pill {
    width: 100%;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 9px 11px;
    border-radius: 12px;
    border: 1px solid rgba(148, 163, 184, 0.25);
    background: #f8fafc;
    text-align: left;
    color: #334155;
    cursor: pointer;
    transition: transform 0.14s ease, border-color 0.16s ease;
  }
  .mobile-multi-sub-pill:active {
    transform: scale(0.985);
  }
  .mobile-multi-sub-pill.is-primary {
    border-color: rgba(13, 148, 136, 0.55);
    background: linear-gradient(135deg, rgba(13, 148, 136, 0.1) 0%, rgba(16, 185, 129, 0.04) 100%);
    color: #0f766e;
  }
  .mobile-multi-sub-pill.is-history-pill {
    padding: 7px 11px;
    border-style: dashed;
    color: #64748b;
  }
  .mobile-multi-sub-pill__main {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 3px;
  }
  .mobile-multi-sub-pill__top {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }
  .mobile-multi-sub-slot {
    flex-shrink: 0;
    font-size: 10.5px;
    font-weight: 700;
    padding: 1px 6px;
    border-radius: 6px;
    background: rgba(15, 23, 42, 0.07);
    color: #475569;
  }
  .mobile-multi-sub-pill.is-primary .mobile-multi-sub-slot {
    background: rgba(13, 148, 136, 0.16);
    color: #0f766e;
  }
  .mobile-multi-sub-name {
    font-size: 13px;
    font-weight: 700;
    color: #0f172a;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .mobile-multi-sub-pill.is-history-pill .mobile-multi-sub-name {
    font-size: 12.5px;
    font-weight: 600;
    color: #64748b;
  }
  .mobile-multi-sub-pill__meta {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 11.5px;
    font-weight: 500;
    color: #64748b;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .mobile-multi-sub-pill__right {
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }
  .mobile-sub-standby-tag {
    font-style: normal;
    font-size: 10.5px;
    font-weight: 600;
    padding: 1px 6px;
    border-radius: 999px;
    background: rgba(59, 130, 246, 0.12);
    color: #2563eb;
  }
  .mobile-history-status-tag {
    font-style: normal;
    font-size: 10px;
    padding: 1px 6px;
    border-radius: 999px;
    background: rgba(239, 68, 68, 0.12);
    color: #dc2626;
  }
  .mobile-multi-sub-chevron {
    opacity: 0.55;
    flex-shrink: 0;
  }
  .mobile-multi-sub-history-wrap {
    margin-top: 9px;
    padding-top: 7px;
    border-top: 1px dashed rgba(148, 163, 184, 0.25);
  }
}

html.dark .multi-sub-bar,
html.dark .mobile-multi-sub-bar {
  background: rgba(19, 28, 38, 0.92);
  border-color: rgba(45, 212, 191, 0.22);
}

html.dark .multi-sub-bar-title,
html.dark .multi-sub-tab-name,
html.dark .mobile-multi-sub-head,
html.dark .mobile-multi-sub-name {
  color: #f1f5f9;
}

html.dark .mobile-multi-sub-pill__meta {
  color: #94a3b8;
}

html.dark .mobile-multi-sub-slot {
  background: rgba(148, 163, 184, 0.16);
  color: #cbd5e1;
}

html.dark .mobile-multi-sub-pill.is-primary .mobile-multi-sub-slot {
  background: rgba(45, 212, 191, 0.2);
  color: #5eead4;
}

html.dark .mobile-sub-standby-tag {
  background: rgba(96, 165, 250, 0.18);
  color: #93c5fd;
}

html.dark .multi-sub-tab,
html.dark .multi-sub-action-btn,
html.dark .multi-sub-history-item,
html.dark .mobile-multi-sub-pill,
html.dark .mobile-multi-sub-mini-btn {
  background: rgba(30, 41, 59, 0.78);
  border-color: rgba(148, 163, 184, 0.2);
  color: #cbd5e1;
}

html.dark .multi-sub-tab.is-primary,
html.dark .mobile-multi-sub-pill.is-primary {
  border-color: #2dd4bf;
  background: rgba(13, 148, 136, 0.22);
  color: #5eead4;
}

html.dark .sub-card-hover-mask {
  background: rgba(15, 23, 42, 0.38);
}

html.dark .sub-card-hover-pill {
  background: rgba(15, 23, 42, 0.9);
  border-color: rgba(45, 212, 191, 0.45);
  color: #5eead4;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.35);
}

html.dark .multi-sub-count-pill,
html.dark .multi-sub-default-tag,
html.dark .unified-delivery-pill,
html.dark .mobile-multi-sub-mini-btn.is-accent {
  background: rgba(45, 212, 191, 0.18);
  color: #5eead4;
}

html.dark .multi-sub-action-btn.is-danger {
  background: rgba(239, 68, 68, 0.16);
  border-color: rgba(248, 113, 113, 0.36);
  color: #fca5a5;
}

.sub-campus-net-notice {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-top: 10px;
  padding: 8px 11px;
  border-radius: 10px;
  background: rgba(13, 148, 136, 0.07);
  border: 1px solid rgba(13, 148, 136, 0.18);
  color: #0f766e;
  font-size: 11.5px;
  line-height: 1.5;
  box-sizing: border-box;
}

.sub-campus-net-notice.is-compact {
  margin-top: 8px;
  padding: 7px 10px;
}

.sub-campus-net-notice.is-in-modal {
  margin: 0 0 10px;
}

.sub-campus-net-icon {
  flex-shrink: 0;
  margin-top: 2px;
  color: #0d9488;
}

html.dark .sub-campus-net-notice {
  background: rgba(20, 184, 166, 0.11);
  border-color: rgba(45, 212, 191, 0.24);
  color: #99f6e4;
}

html.dark .sub-campus-net-icon {
  color: #2dd4bf;
}

/* ==================== 一屏紧凑工作台、二选一引导、12格式弹窗与脉冲高亮样式 ==================== */
@keyframes dashboardGuidePulse {
  0%, 100% {
    box-shadow: 0 0 0 0 rgba(13, 148, 136, 0.55), 0 12px 30px -8px rgba(13, 148, 136, 0.35);
  }
  50% {
    box-shadow: 0 0 0 6px rgba(16, 185, 129, 0.22), 0 16px 36px -6px rgba(16, 185, 129, 0.45);
  }
}

.dashboard-official-client-card {
  border-radius: 18px;
  flex-shrink: 0;
  transition: box-shadow 0.25s ease;
}

.dashboard-official-client-card.is-guide-highlight,
.subscription-container.is-guide-highlight,
.mobile-quick-sub-card.is-guide-highlight {
  animation: dashboardGuidePulse 1s ease-in-out 3;
  outline: 2px solid #0d9488;
  outline-offset: 1px;
}

.method-step-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 7px;
  font-size: 11px;
  font-weight: 700;
  background: linear-gradient(135deg, #0d9488 0%, #10b981 100%);
  color: #ffffff;
  white-space: nowrap;
  flex-shrink: 0;
}

.method-step-badge.is-secondary {
  background: rgba(15, 23, 42, 0.07);
  border: 1px solid rgba(15, 23, 42, 0.1);
  color: #334155;
}

.method-step-badge.is-mobile-inline {
  margin-right: 5px;
  padding: 1px 6px;
  font-size: 10px;
  vertical-align: middle;
}

.sub-section-title-text {
  font-size: 14px;
  font-weight: 700;
  color: #0f172a;
}

.sub-header-right-actions {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.sub-docs-shortcut-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 8px;
  border: 1px solid rgba(14, 165, 233, 0.3);
  background: rgba(14, 165, 233, 0.1);
  color: #0369a1;
  font-size: 11.5px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.16s ease;
}

.sub-docs-shortcut-btn:hover {
  background: rgba(14, 165, 233, 0.18);
  border-color: rgba(14, 165, 233, 0.45);
}

.sub-guide-shortcut-btn {
  display: inline-flex;
  align-items: center;
  padding: 4px 9px;
  border-radius: 8px;
  border: 1px solid rgba(13, 148, 136, 0.28);
  background: rgba(13, 148, 136, 0.08);
  color: #0f766e;
  font-size: 11.5px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
}

.universal-formats-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 34px;
  padding: 0 10px;
  border-radius: 9px;
  border: 1px solid rgba(15, 23, 42, 0.12);
  background: #ffffff;
  color: #334155;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.16s ease;
}

.universal-formats-btn:hover {
  border-color: rgba(13, 148, 136, 0.36);
  color: #0f766e;
  background: #f0fdfa;
}

.subscription-empty-guide {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 12px;
  background: rgba(248, 250, 252, 0.9);
  border: 1px dashed rgba(13, 148, 136, 0.3);
}

.sub-empty-copy {
  min-width: 0;
  flex: 1;
}

.sub-empty-title {
  font-size: 13px;
  font-weight: 700;
  color: #0f172a;
}

.sub-empty-desc {
  margin-top: 2px;
  font-size: 11.5px;
  color: #64748b;
  line-height: 1.4;
}

/* 桌面端紧凑公告行（左列中部，最新 2 条） */
.notice-section.is-left-compact .notice-section-title {
  margin-bottom: 0;
  font-size: 13.5px;
}

.notices-list.is-compact-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 0;
  overflow: visible;
}

.notice-item.is-compact-row {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 6px 10px;
  border-radius: 9px;
  border: 1px solid rgba(15, 23, 42, 0.06);
  background: #f8fafc;
  text-align: left;
  cursor: pointer;
  margin: 0;
  transition: all 0.16s ease;
  appearance: none;
  -webkit-appearance: none;
}

.notice-item.is-compact-row:hover {
  border-color: rgba(13, 148, 136, 0.32);
  background: rgba(240, 253, 250, 0.9);
}

.notice-compact-left {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  flex: 1;
}

.notice-compact-title {
  font-size: 12px;
  font-weight: 600;
  color: #1e293b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.no-notices.is-compact,
.notice-loading.is-compact {
  padding: 8px 0;
  min-height: 0;
}

/* 桌面端一屏紧凑调优：订阅英雄条、流量趋势卡、多订阅卡与全球专线态势卡 */
.dashboard-page .universal-sub-hero {
  padding: 10px 13px;
  border-radius: 13px;
  gap: 12px;
}

.dashboard-page .universal-sub-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
}

.dashboard-page .universal-sub-title {
  font-size: 13.5px;
}

.dashboard-page .universal-sub-desc {
  font-size: 11px;
  line-height: 1.35;
}

.dashboard-page .universal-copy-btn {
  height: 34px;
  padding: 0 12px;
  font-size: 12px;
}

.dashboard-page .universal-qr-btn {
  width: 34px;
  height: 34px;
}

.dashboard-page .dashboard-trend-card {
  border-radius: 18px;
  padding: 13px 15px;
  gap: 8px;
  flex: 1 0 auto;
  min-height: 0;
  border: 1px solid rgba(15, 23, 42, 0.11);
  box-shadow:
    0 10px 26px -10px rgba(15, 23, 42, 0.15),
    0 4px 10px -4px rgba(15, 23, 42, 0.09),
    0 1px 2px rgba(15, 23, 42, 0.06);
  transition: box-shadow 0.22s ease, border-color 0.22s ease;
}

.dashboard-page .dashboard-trend-card:hover {
  border-color: rgba(15, 23, 42, 0.18);
  box-shadow:
    0 14px 30px -10px rgba(15, 23, 42, 0.18),
    0 5px 12px -4px rgba(15, 23, 42, 0.1);
}

.dashboard-page .trend-title-icon {
  width: 30px;
  height: 30px;
  border-radius: 9px;
}

.dashboard-page .trend-title-text {
  font-size: 13.5px;
}

.dashboard-page .unified-quota-panel {
  padding: 8px 11px;
  border-radius: 11px;
  gap: 6px;
}

.dashboard-page .unified-used-val {
  font-size: 16.5px;
}

.dashboard-page .trend-summary-row {
  gap: 7px;
}

.dashboard-page .trend-stat-chip {
  padding: 5px 8px;
  gap: 5px;
  border-radius: 9px;
}

.dashboard-page .chip-label {
  font-size: 11px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dashboard-page .chip-val {
  font-size: 11.5px;
}

.dashboard-page .home-trend-chart-wrap {
  flex: 1 1 155px;
  min-height: 155px;
  padding: 4px 4px 2px;
}

.dashboard-page .home-trend-canvas {
  min-height: 145px;
}

/* 绿色账户主卡内嵌的多订阅栏：采用磨砂玻璃外框 + 高对比纯白订阅卡，彻底消除绿底暗字难以辨认问题 */
.dashboard-page .user-card-container .multi-sub-bar {
  margin: 0;
  padding: 10px 12px;
  border-radius: 13px;
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 255, 255, 0.24);
  backdrop-filter: blur(8px);
}

.dashboard-page .user-card-container .multi-sub-bar-head {
  margin-bottom: 8px;
}

.dashboard-page .user-card-container .multi-sub-bar-title {
  color: #ffffff;
}

.dashboard-page .user-card-container .multi-sub-count-pill {
  background: rgba(255, 255, 255, 0.22);
  border: 1px solid rgba(255, 255, 255, 0.26);
  color: #ffffff;
}

.dashboard-page .user-card-container .multi-sub-count-pill.is-full {
  background: rgba(254, 243, 199, 0.94);
  border-color: rgba(251, 191, 36, 0.45);
  color: #92400e;
}

.dashboard-page .user-card-container .multi-sub-action-btn {
  background: rgba(255, 255, 255, 0.18);
  border: 1px solid rgba(255, 255, 255, 0.36);
  color: #ffffff;
}

.dashboard-page .user-card-container .multi-sub-action-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.3);
  border-color: rgba(255, 255, 255, 0.6);
  color: #ffffff;
}

.dashboard-page .user-card-container .multi-sub-action-btn.is-accent {
  background: #ffffff;
  border-color: #ffffff;
  color: #0f766e;
  box-shadow: 0 2px 8px rgba(6, 78, 59, 0.18);
}

.dashboard-page .user-card-container .multi-sub-action-btn.is-accent:hover:not(:disabled) {
  background: #f0fdfa;
  border-color: #ffffff;
  color: #0d9488;
}

.dashboard-page .user-card-container .multi-sub-tab {
  padding: 8px 11px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid rgba(255, 255, 255, 0.62);
  box-shadow: 0 3px 10px rgba(6, 78, 59, 0.12);
}

.dashboard-page .user-card-container .multi-sub-tab:hover {
  background: #ffffff;
  border-color: #ffffff;
  box-shadow: 0 6px 16px rgba(6, 78, 59, 0.2);
}

.dashboard-page .user-card-container .multi-sub-tab.is-primary {
  background: #ffffff;
  border: 1.5px solid #ffffff;
  box-shadow: 0 6px 18px -4px rgba(6, 78, 59, 0.24);
}

.dashboard-page .user-card-container .multi-sub-tab-name {
  color: #0f172a;
}

.dashboard-page .user-card-container .multi-sub-default-tag {
  background: rgba(16, 185, 129, 0.15);
  color: #047857;
}

.dashboard-page .user-card-container .multi-sub-type-tag {
  background: rgba(15, 23, 42, 0.06);
  color: #475569;
}

.dashboard-page .user-card-container .multi-sub-tab-meta {
  color: #475569;
}

.dashboard-page .user-card-container .multi-sub-history-wrap {
  border-top-color: rgba(255, 255, 255, 0.26);
}

.dashboard-page .user-card-container .multi-sub-history-toggle {
  color: rgba(255, 255, 255, 0.9);
}

.dashboard-page .user-card-container .multi-sub-history-toggle:hover {
  color: #ffffff;
}

.dashboard-page .user-card-container .multi-sub-history-item {
  background: rgba(255, 255, 255, 0.92);
  border-color: rgba(255, 255, 255, 0.62);
  color: #1e293b;
}

/* 全球专线态势与快捷服务（宽屏左右分栏，中小屏自动上下叠放避免国家标签折叠与卡片溢出） */
.dashboard-page .network-hub-card {
  border-radius: 18px;
  padding: 12px 15px;
  gap: 10px;
  flex: 1 0 auto;
  min-height: 0;
  border: 1px solid rgba(15, 23, 42, 0.11);
  box-shadow:
    0 10px 26px -10px rgba(15, 23, 42, 0.15),
    0 4px 10px -4px rgba(15, 23, 42, 0.09),
    0 1px 2px rgba(15, 23, 42, 0.06);
  transition: box-shadow 0.22s ease, border-color 0.22s ease;
}

.dashboard-page .network-hub-card:hover {
  border-color: rgba(15, 23, 42, 0.18);
  box-shadow:
    0 14px 30px -10px rgba(15, 23, 42, 0.18),
    0 5px 12px -4px rgba(15, 23, 42, 0.1);
}

.dashboard-page .network-hub-icon {
  width: 30px;
  height: 30px;
  border-radius: 9px;
}

.dashboard-page .network-hub-title {
  font-size: 13.5px;
}

.network-hub-metrics-inline {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.network-rate-pill {
  display: inline-flex;
  align-items: center;
  padding: 2.5px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  color: #475569;
  background: rgba(15, 23, 42, 0.05);
}

.network-hub-split {
  flex: 1 0 auto;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 1.2fr);
  gap: 10px;
  align-items: stretch;
}

.network-regions-pane {
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 9px 11px;
  border-radius: 13px;
  background: rgba(248, 250, 252, 0.85);
  border: 1px solid rgba(15, 23, 42, 0.06);
  min-width: 0;
  min-height: 0;
  box-sizing: border-box;
}

.network-regions-pane-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  flex-shrink: 0;
}

.regions-tags.is-wrapped {
  display: flex;
  flex-wrap: wrap;
  align-content: flex-start;
  gap: 6px;
  overflow-y: auto;
  min-height: 0;
  scrollbar-width: thin;
  scrollbar-color: rgba(148, 163, 184, 0.32) transparent;
}

.regions-tags.is-wrapped .region-chip {
  padding: 3px 8px;
  font-size: 11px;
}

.network-shortcuts-pane {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}

.quick-hub-grid.is-side-grid {
  flex: 1 1 auto;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-auto-rows: 1fr;
  gap: 8px;
  height: 100%;
}

.quick-hub-grid.is-side-grid .quick-hub-tile {
  padding: 8px 10px;
  border-radius: 12px;
  gap: 8px;
  height: 100%;
  box-sizing: border-box;
}

.quick-hub-grid.is-side-grid .quick-tile-icon {
  width: 28px;
  height: 28px;
  border-radius: 8px;
}

.quick-hub-grid.is-side-grid .quick-tile-title {
  font-size: 12px;
}

.quick-hub-grid.is-side-grid .quick-tile-desc {
  font-size: 10.5px;
}

@media (max-width: 1520px) {
  .network-hub-split {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .regions-tags.is-wrapped {
    overflow-y: visible;
    max-height: none;
  }

  .quick-hub-grid.is-side-grid {
    grid-auto-rows: auto;
    height: auto;
  }

  .quick-hub-grid.is-side-grid .quick-hub-tile {
    height: auto;
    min-height: 52px;
    padding: 9px 12px;
  }
}

@supports (container-type: inline-size) {
  @container (max-width: 1380px) {
    .network-hub-split {
      grid-template-columns: 1fr;
      gap: 10px;
    }

    .regions-tags.is-wrapped {
      overflow-y: visible;
      max-height: none;
    }

    .quick-hub-grid.is-side-grid {
      grid-auto-rows: auto;
      height: auto;
    }

    .quick-hub-grid.is-side-grid .quick-hub-tile {
      height: auto;
      min-height: 52px;
      padding: 9px 12px;
    }
  }
}

/* 12+ 专属客户端格式弹窗内部样式 */
.formats-modal-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.formats-modal-tip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 9px 12px;
  border-radius: 10px;
  background: rgba(14, 165, 233, 0.08);
  border: 1px solid rgba(14, 165, 233, 0.22);
  font-size: 12px;
  color: #0369a1;
  line-height: 1.45;
}

.formats-modal-docs-link {
  border: none;
  background: none;
  color: #0284c7;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
  padding: 2px 4px;
}

.subscription-list-compact.is-in-modal {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

/* 移动端快捷卡头部文档/指引按钮 */
.mobile-quick-sub-head-btns {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex-shrink: 0;
}

.mobile-quick-docs-btn,
.mobile-quick-guide-btn {
  padding: 4px 8px;
  border-radius: 8px;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
}

.mobile-quick-docs-btn {
  border: 1px solid rgba(14, 165, 233, 0.3);
  background: rgba(14, 165, 233, 0.1);
  color: #0369a1;
}

.mobile-quick-guide-btn {
  border: 1px solid rgba(13, 148, 136, 0.28);
  background: rgba(13, 148, 136, 0.09);
  color: #0f766e;
}

@media (max-width: 768px) {
  .network-hub-split {
    grid-template-columns: 1fr;
  }

  .subscription-list-compact.is-in-modal {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 520px) {
  .quick-hub-grid.is-side-grid {
    grid-template-columns: 1fr;
  }
}

/* 深色模式适配新增元素与统一强化卡片轮廓阴影 */
html.dark .dashboard-page .dashboard-trend-card,
html.dark .dashboard-page .network-hub-card,
html.dark .notice-section.is-left-compact {
  background: #131d29;
  border-color: rgba(148, 163, 184, 0.22);
  box-shadow:
    0 14px 32px -10px rgba(0, 0, 0, 0.56),
    0 4px 12px -4px rgba(0, 0, 0, 0.36);
}

html.dark .subscription-container {
  background: #131d29;
  border-color: rgba(56, 189, 248, 0.3);
  border-top: 3px solid #38bdf8;
  box-shadow:
    0 14px 32px -10px rgba(0, 0, 0, 0.56),
    0 4px 12px -4px rgba(56, 189, 248, 0.14);
}

html.dark .permanent-entry-card {
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.16), rgba(14, 165, 233, 0.12));
  border-color: rgba(52, 211, 153, 0.34);
  box-shadow: 0 10px 26px -10px rgba(0, 0, 0, 0.5);
}

html.dark .permanent-guide-btn {
  background: rgba(20, 184, 166, 0.16);
  border-color: rgba(45, 212, 191, 0.32);
  color: #5eead4;
}

html.dark .permanent-guide-btn:hover {
  background: rgba(20, 184, 166, 0.24);
  border-color: rgba(45, 212, 191, 0.48);
}

html.dark .permanent-entry-actions .app-btn--secondary {
  background: rgba(30, 41, 59, 0.82);
  border-color: rgba(148, 163, 184, 0.28);
  color: #e2e8f0;
}

html.dark .permanent-entry-actions .app-btn--secondary:hover {
  background: rgba(30, 41, 59, 0.96);
  border-color: rgba(45, 212, 191, 0.45);
  color: #5eead4;
}

.mobile-quick-sub-card,
.mobile-multi-sub-bar {
  border-color: rgba(15, 23, 42, 0.12) !important;
  box-shadow:
    0 10px 24px -10px rgba(15, 23, 42, 0.16),
    0 3px 8px -3px rgba(15, 23, 42, 0.08) !important;
}

.mobile-quick-sub-card {
  border-top: 3px solid #0284c7 !important;
}

html.dark .mobile-quick-sub-card,
html.dark .mobile-multi-sub-bar {
  border-color: rgba(148, 163, 184, 0.24) !important;
  box-shadow: 0 12px 28px -8px rgba(0, 0, 0, 0.52) !important;
}

html.dark .mobile-quick-sub-card {
  border-top: 3px solid #38bdf8 !important;
}

html.dark .notice-item.is-compact-row {
  background: rgba(30, 41, 59, 0.56);
  border-color: rgba(148, 163, 184, 0.14);
}

html.dark .notice-item.is-compact-row:hover {
  border-color: rgba(45, 212, 191, 0.36);
  background: rgba(20, 184, 166, 0.12);
}

html.dark .notice-compact-title,
html.dark .sub-section-title-text,
html.dark .sub-empty-title {
  color: #f1f5f9;
}

html.dark .method-step-badge.is-secondary {
  background: rgba(148, 163, 184, 0.16);
  border-color: rgba(148, 163, 184, 0.22);
  color: #e2e8f0;
}

html.dark .sub-docs-shortcut-btn,
html.dark .mobile-quick-docs-btn {
  background: rgba(14, 165, 233, 0.16);
  border-color: rgba(56, 189, 248, 0.34);
  color: #7dd3fc;
}

html.dark .sub-guide-shortcut-btn,
html.dark .mobile-quick-guide-btn {
  background: rgba(20, 184, 166, 0.16);
  border-color: rgba(45, 212, 191, 0.32);
  color: #5eead4;
}

html.dark .universal-formats-btn {
  background: rgba(30, 41, 59, 0.8);
  border-color: rgba(148, 163, 184, 0.22);
  color: #e2e8f0;
}

html.dark .universal-formats-btn:hover {
  border-color: rgba(45, 212, 191, 0.42);
  color: #5eead4;
  background: rgba(20, 184, 166, 0.14);
}

html.dark .subscription-empty-guide {
  background: rgba(30, 41, 59, 0.56);
  border-color: rgba(45, 212, 191, 0.28);
}

html.dark .sub-empty-desc {
  color: #94a3b8;
}

html.dark .network-rate-pill {
  background: rgba(148, 163, 184, 0.14);
  color: #cbd5e1;
}

html.dark .network-regions-pane {
  background: rgba(15, 23, 42, 0.56);
  border-color: rgba(148, 163, 184, 0.14);
}

html.dark .formats-modal-tip {
  background: rgba(14, 165, 233, 0.14);
  border-color: rgba(56, 189, 248, 0.28);
  color: #7dd3fc;
}

html.dark .formats-modal-docs-link {
  color: #38bdf8;
}

/* 深色模式下同步适配账户主卡内嵌的多订阅栏与卡片对比度 */
html.dark .dashboard-page .user-card-container .multi-sub-bar {
  background: rgba(10, 22, 28, 0.52);
  border-color: rgba(102, 201, 179, 0.24);
}

html.dark .dashboard-page .user-card-container .multi-sub-bar-title {
  color: #f1f5f9;
}

html.dark .dashboard-page .user-card-container .multi-sub-count-pill {
  background: rgba(45, 212, 191, 0.18);
  border-color: rgba(45, 212, 191, 0.28);
  color: #5eead4;
}

html.dark .dashboard-page .user-card-container .multi-sub-count-pill.is-full {
  background: rgba(245, 158, 11, 0.2);
  border-color: rgba(251, 191, 36, 0.35);
  color: #fcd34d;
}

html.dark .dashboard-page .user-card-container .multi-sub-action-btn {
  background: rgba(30, 41, 59, 0.78);
  border-color: rgba(148, 163, 184, 0.24);
  color: #e2e8f0;
}

html.dark .dashboard-page .user-card-container .multi-sub-action-btn:hover:not(:disabled) {
  background: rgba(30, 41, 59, 0.94);
  border-color: rgba(45, 212, 191, 0.45);
  color: #5eead4;
}

html.dark .dashboard-page .user-card-container .multi-sub-action-btn.is-accent {
  background: rgba(20, 184, 166, 0.22);
  border-color: rgba(45, 212, 191, 0.42);
  color: #5eead4;
  box-shadow: none;
}

html.dark .dashboard-page .user-card-container .multi-sub-action-btn.is-accent:hover:not(:disabled) {
  background: rgba(20, 184, 166, 0.32);
  border-color: #2dd4bf;
  color: #99f6e4;
}

html.dark .dashboard-page .user-card-container .multi-sub-tab {
  background: rgba(15, 23, 35, 0.78);
  border-color: rgba(148, 163, 184, 0.22);
  box-shadow: none;
}

html.dark .dashboard-page .user-card-container .multi-sub-tab:hover {
  background: rgba(22, 34, 51, 0.92);
  border-color: rgba(45, 212, 191, 0.45);
}

html.dark .dashboard-page .user-card-container .multi-sub-tab.is-primary {
  background: rgba(13, 148, 136, 0.24);
  border-color: #2dd4bf;
  box-shadow: 0 0 0 1px rgba(45, 212, 191, 0.24);
}

html.dark .dashboard-page .user-card-container .multi-sub-tab-name {
  color: #f8fafc;
}

html.dark .dashboard-page .user-card-container .multi-sub-default-tag {
  background: rgba(45, 212, 191, 0.22);
  color: #5eead4;
}

html.dark .dashboard-page .user-card-container .multi-sub-type-tag {
  background: rgba(148, 163, 184, 0.18);
  color: #cbd5e1;
}

html.dark .dashboard-page .user-card-container .multi-sub-tab-meta {
  color: #cbd5e1;
}

html.dark .dashboard-page .user-card-container .multi-sub-history-wrap {
  border-top-color: rgba(148, 163, 184, 0.22);
}

html.dark .dashboard-page .user-card-container .multi-sub-history-toggle {
  color: #94a3b8;
}

html.dark .dashboard-page .user-card-container .multi-sub-history-toggle:hover {
  color: #e2e8f0;
}

html.dark .dashboard-page .user-card-container .multi-sub-history-item {
  background: rgba(15, 23, 35, 0.78);
  border-color: rgba(148, 163, 184, 0.22);
  color: #e2e8f0;
}
</style>
