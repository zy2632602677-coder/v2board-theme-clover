<template>
  <div class="profile-page">
    <!-- 首屏加载占位（仅无缓存用户信息时居中展示） -->
    <div v-if="initialLoading && !user" class="page-loading-state">
      <n-spin size="large">
        <template #description>{{ tString('app.profile.loadingProfile') }}</template>
      </n-spin>
    </div>

    <div v-else class="profile-content">
      <!-- 顶部账户身份与资产概览卡（满宽） -->
      <section class="profile-hero-card">
        <div class="hero-identity">
          <div class="hero-avatar" aria-hidden="true">
            <span>{{ avatarLetter }}</span>
          </div>

          <div class="hero-info">
            <div class="hero-title-row">
              <h2 class="hero-email" :title="user?.email || ''">{{ user?.email || '—' }}</h2>
              <span :class="['account-status-pill', user?.banned ? 'is-banned' : 'is-active']">
                <span class="status-dot" aria-hidden="true"></span>
                <span>
                  {{ user?.banned ? tString('app.profile.accountStatusBanned') : tString('app.profile.accountStatusActive') }}
                </span>
              </span>
            </div>

            <div class="hero-meta-row">
              <span v-if="user?.created_at" class="hero-meta-item">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                <span>{{ tString('app.profile.registeredAt') }} {{ formatDate(user.created_at) }}</span>
              </span>

              <span v-if="user?.last_login_at" class="hero-meta-item">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="9" />
                  <polyline points="12 7 12 12 15 14" />
                </svg>
                <span>{{ tString('app.profile.lastLoginAt') }} {{ formatDateTime(user.last_login_at) }}</span>
              </span>
            </div>
          </div>
        </div>

        <div class="hero-metrics">
          <div class="hero-metric-box">
            <span class="metric-label">{{ tString('app.profile.accountBalance') }}</span>
            <span class="metric-value is-accent">¥{{ formatMoney(user?.balance) }}</span>
          </div>

          <div class="hero-metric-box">
            <span class="metric-label">{{ tString('app.profile.commissionBalance') }}</span>
            <span class="metric-value">¥{{ formatMoney(user?.commission_balance) }}</span>
          </div>

          <div class="hero-metric-box">
            <span class="metric-label">{{ tString('app.profile.currentPlan') }}</span>
            <span class="metric-value is-plan" :title="planDisplayName">{{ planDisplayName }}</span>
            <span v-if="planExpireHint" :class="['metric-sub', { 'is-expired': isPlanExpired }]">
              {{ planExpireHint }}
            </span>
          </div>
        </div>
      </section>

      <!-- 主体双栏设置区 -->
      <div class="profile-grid">
        <!-- 左栏：安全设置 + 官方 Telegram 群组 -->
        <div class="profile-left-stack">
          <section class="profile-panel security-panel">
            <div class="panel-header">
              <div class="panel-icon is-emerald" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </div>
              <div class="panel-heading">
                <h3 class="panel-title">{{ tString('app.profile.securityTitle') }}</h3>
                <p class="panel-desc">{{ tString('app.profile.securityDesc') }}</p>
              </div>
            </div>

            <div class="panel-body">
              <n-form
                ref="securityFormRef"
                :model="securityForm"
                :rules="securityRules"
                label-placement="top"
                class="security-form"
              >
                <n-form-item :label="tString('app.profile.currentPassword')" path="currentPassword">
                  <n-input
                    v-model:value="securityForm.currentPassword"
                    type="password"
                    size="large"
                    :placeholder="tString('app.profile.enterCurrentPassword')"
                    show-password-on="mousedown"
                  />
                </n-form-item>

                <n-form-item :label="tString('app.profile.newPassword')" path="newPassword">
                  <n-input
                    v-model:value="securityForm.newPassword"
                    type="password"
                    size="large"
                    :placeholder="tString('app.profile.enterNewPassword')"
                    show-password-on="mousedown"
                  />
                </n-form-item>

                <n-form-item :label="tString('app.profile.confirmPassword')" path="confirmPassword">
                  <n-input
                    v-model:value="securityForm.confirmPassword"
                    type="password"
                    size="large"
                    :placeholder="tString('app.profile.enterConfirmPassword')"
                    show-password-on="mousedown"
                    @keyup.enter="changePassword"
                  />
                </n-form-item>

                <div class="panel-actions">
                  <AppButton variant="primary" size="md" :loading="changingPassword" @click="changePassword">
                    {{ tString('app.profile.changePasswordBtn') }}
                  </AppButton>
                </div>
              </n-form>
            </div>
          </section>

          <!-- Telegram 账号绑定与官方群组入口 -->
          <section v-if="telegramInfo.url || tgStatus?.enabled" class="profile-panel telegram-panel">
            <div class="panel-header">
              <div class="panel-icon is-telegram" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21.8 4.4 2.9 11.7c-.8.3-.8 1.5.1 1.8l4.7 1.5 1.8 5.5c.3.8 1.3 1 1.9.4l2.7-2.7 4.8 3.5c.7.5 1.7.1 1.9-.8l2.5-15.3c.2-.9-.7-1.6-1.5-1.2z" />
                  <path d="m7.7 15 10.6-7.3" />
                </svg>
              </div>
              <div class="panel-heading">
                <h3 class="panel-title">{{ tString('app.profile.telegramTitle') }}</h3>
                <p class="panel-desc">{{ tString('app.profile.telegramDesc') }}</p>
              </div>
            </div>

            <div class="panel-body tg-panel-stack">
              <!-- 一键绑定 / 签到状态卡片 -->
              <div v-if="tgStatus?.enabled" class="tg-bind-card">
                <div v-if="tgStatus.bound" class="tg-bind-bound">
                  <div class="tg-bind-head">
                    <div class="tg-bind-badges">
                      <span class="tg-status-pill is-bound">已绑定 Telegram</span>
                      <span v-if="tgStatus.telegram_id" class="tg-id-badge">ID: {{ tgStatus.telegram_id }}</span>
                      <span v-if="tgStatus.bot_username" class="tg-handle-badge">@{{ tgStatus.bot_username }}</span>
                    </div>
                    <div class="tg-bind-actions">
                      <AppButton variant="ghost" size="sm" :loading="tgLoading" @click="refreshTelegramStatus(true)">
                        刷新状态
                      </AppButton>
                      <AppButton
                        v-if="!confirmUnbindTg"
                        variant="ghost"
                        size="sm"
                        @click="confirmUnbindTg = true"
                      >
                        解除绑定
                      </AppButton>
                      <AppButton
                        v-else
                        variant="danger"
                        size="sm"
                        :loading="tgUnbinding"
                        @click="handleUnbindTelegram"
                      >
                        确认解绑
                      </AppButton>
                    </div>
                  </div>

                  <div v-if="tgStatus.checkin_enabled" class="tg-checkin-grid">
                    <div class="tg-checkin-item">
                      <span class="tg-checkin-label">今日签到</span>
                      <strong class="tg-checkin-val" :class="{ 'is-done': tgStatus.stats?.checked_in_today }">
                        {{ tgStatus.stats?.checked_in_today ? `已签 (+${formatTrafficBytes(tgStatus.stats.today_bytes)})` : '未签到（进群发「签到」）' }}
                      </strong>
                    </div>
                    <div class="tg-checkin-item">
                      <span class="tg-checkin-label">连续签到</span>
                      <strong class="tg-checkin-val">{{ tgStatus.stats?.current_streak || 0 }} 天</strong>
                    </div>
                    <div class="tg-checkin-item">
                      <span class="tg-checkin-label">本周期获赠</span>
                      <strong class="tg-checkin-val">{{ formatTrafficBytes(tgStatus.stats?.cycle_bonus_bytes || 0) }}</strong>
                    </div>
                    <div class="tg-checkin-item">
                      <span class="tg-checkin-label">累计获赠</span>
                      <strong class="tg-checkin-val">{{ formatTrafficBytes(tgStatus.stats?.total_reward_bytes || 0) }}</strong>
                    </div>
                  </div>
                </div>

                <div v-else class="tg-bind-unbound">
                  <div class="tg-bind-head">
                    <div class="tg-group-info">
                      <div class="tg-group-title-row">
                        <span class="tg-group-title">绑定官方机器人账号</span>
                        <span v-if="tgStatus.bot_username" class="tg-handle-badge">@{{ tgStatus.bot_username }}</span>
                      </div>
                      <div class="tg-group-desc">
                        一键跳转 Telegram 点击「开始」即可自动完成绑定，无需复制订阅链接；绑定后可在官方群组每日签到领取流量。
                      </div>
                    </div>
                    <AppButton
                      variant="primary"
                      size="sm"
                      :loading="tgIssuing"
                      @click="handleStartTelegramBind"
                    >
                      {{ tgBindToken ? '重新打开 TG 绑定' : '一键跳转 TG 绑定' }}
                    </AppButton>
                  </div>

                  <div v-if="tgBindToken" class="tg-token-box">
                    <div class="tg-token-meta">
                      <span>已生成一次性绑定指令（剩余有效 <strong>{{ tgCountdownText }}</strong>，自动检测绑定状态中...）</span>
                      <button type="button" class="tg-inline-link" @click="refreshTelegramStatus(true)">我已完成，立即刷新</button>
                    </div>
                    <div v-if="tgBindToken.command" class="tg-token-cmd-row">
                      <code class="tg-token-cmd">{{ tgBindToken.command }}</code>
                      <AppButton variant="ghost" size="sm" @click="copyTelegramBindCmd">复制指令</AppButton>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 官方群组入口 -->
              <a
                v-if="telegramInfo.url"
                :href="telegramInfo.url"
                target="_blank"
                rel="noopener noreferrer"
                class="tg-group-card"
              >
                <div class="tg-group-info">
                  <div class="tg-group-title-row">
                    <span class="tg-group-title">{{ tString('app.profile.telegramGroupName') }}</span>
                    <span v-if="telegramInfo.display" class="tg-handle-badge">{{ telegramInfo.display }}</span>
                  </div>
                  <div class="tg-group-desc">{{ tString('app.profile.telegramGroupHint') }}</div>
                </div>

                <span class="tg-join-btn">
                  <span>{{ tString('app.profile.joinTelegramBtn') }}</span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M7 17L17 7" />
                    <path d="M8 7h9v9" />
                  </svg>
                </span>
              </a>
            </div>
          </section>
        </div>

        <!-- 右栏：通知偏好 + 订阅安全 -->
        <div class="profile-right-stack">
          <!-- 通知设置 -->
          <section class="profile-panel">
            <div class="panel-header">
              <div class="panel-icon is-teal" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
              </div>
              <div class="panel-heading">
                <h3 class="panel-title">{{ tString('app.profile.notificationTitle') }}</h3>
                <p class="panel-desc">{{ tString('app.profile.notificationDesc') }}</p>
              </div>
            </div>

            <div class="panel-body">
              <div class="pref-list">
                <div class="pref-row">
                  <div class="pref-text">
                    <div class="pref-title">{{ tString('app.profile.expireEmail') }}</div>
                    <div class="pref-desc">{{ tString('app.profile.expireEmailDesc') }}</div>
                  </div>
                  <n-switch
                    v-model:value="notificationForm.remind_expire"
                    :checked-value="1"
                    :unchecked-value="0"
                    :loading="savingExpireNotification"
                    @update:value="(value: number) => handleNotificationChange('remind_expire', value)"
                  />
                </div>

                <div class="pref-row">
                  <div class="pref-text">
                    <div class="pref-title">{{ tString('app.profile.trafficEmail') }}</div>
                    <div class="pref-desc">{{ tString('app.profile.trafficEmailDesc') }}</div>
                  </div>
                  <n-switch
                    v-model:value="notificationForm.remind_traffic"
                    :checked-value="1"
                    :unchecked-value="0"
                    :loading="savingTrafficNotification"
                    @update:value="(value: number) => handleNotificationChange('remind_traffic', value)"
                  />
                </div>
              </div>
            </div>
          </section>

          <!-- 订阅管理（仅提供重置能力，订阅链接复制统一收口至仪表盘） -->
          <section class="profile-panel subscription-panel">
            <div class="panel-header">
              <div class="panel-icon is-amber" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                </svg>
              </div>
              <div class="panel-heading">
                <h3 class="panel-title">{{ tString('app.profile.subscriptionTitle') }}</h3>
                <p class="panel-desc">{{ tString('app.profile.subscriptionDesc') }}</p>
              </div>
            </div>

            <div class="panel-body">
              <!-- 重置提示框 -->
              <div class="warning-callout">
                <div class="warning-callout-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                </div>
                <div class="warning-callout-body">
                  <div class="warning-callout-title">{{ tString('app.profile.resetSubTitle') }}</div>
                  <div class="warning-callout-desc">{{ tString('app.profile.resetSubDesc') }}</div>
                </div>
              </div>

              <div class="panel-actions">
                <AppButton variant="warning" size="md" :loading="resetting" @click="showResetConfirm = true">
                  {{ tString('app.profile.resetSubBtn') }}
                </AppButton>
              </div>
            </div>
          </section>

          <!-- 账号退出登录卡片（移动端与桌面端统一可用） -->
          <section class="profile-panel logout-panel">
            <div class="panel-header">
              <div class="panel-icon is-danger" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
              </div>
              <div class="panel-heading">
                <h3 class="panel-title">{{ tString('navigation.logout') }}</h3>
                <p class="panel-desc">{{ logoutCardCopy.desc }}</p>
              </div>
            </div>

            <div class="panel-body">
              <div class="panel-actions">
                <AppButton variant="danger" size="md" @click="showLogoutConfirm = true">
                  {{ tString('navigation.logout') }}
                </AppButton>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>

    <!-- 退出登录二次确认弹窗 -->
    <DesktopModal
      v-model:show="showLogoutConfirm"
      :title="logoutCardCopy.confirmTitle"
      width="420px"
      :show-close-button="true"
      @close="showLogoutConfirm = false"
    >
      <div class="reset-confirm-body">
        <div class="reset-confirm-icon is-danger" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        </div>
        <p class="reset-confirm-text">{{ logoutCardCopy.confirmDesc }}</p>
      </div>

      <template #footer>
        <div class="reset-confirm-footer">
          <AppButton variant="secondary" size="md" @click="showLogoutConfirm = false">
            {{ tString('app.common.cancel') }}
          </AppButton>
          <AppButton variant="danger" size="md" @click="confirmLogout">
            {{ logoutCardCopy.confirmBtn }}
          </AppButton>
        </div>
      </template>
    </DesktopModal>

    <!-- 重置订阅链接二次确认弹窗 -->
    <DesktopModal
      v-model:show="showResetConfirm"
      :title="tString('app.profile.resetConfirmTitle')"
      width="440px"
      :show-close-button="true"
      @close="showResetConfirm = false"
    >
      <div class="reset-confirm-body">
        <div class="reset-confirm-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
        </div>
        <p class="reset-confirm-text">{{ tString('app.profile.resetConfirmDesc') }}</p>
      </div>

      <template #footer>
        <div class="reset-confirm-footer">
          <AppButton variant="secondary" size="md" :disabled="resetting" @click="showResetConfirm = false">
            {{ tString('app.common.cancel') }}
          </AppButton>
          <AppButton variant="warning" size="md" :loading="resetting" @click="confirmResetSubscription">
            {{ tString('app.profile.confirmResetBtn') }}
          </AppButton>
        </div>
      </template>
    </DesktopModal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { useMessage } from '@/composables/useToast'
import type { FormInst, FormRules } from 'naive-ui'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'
import { apiClient, type SubscribeInfo, type TelegramBindStatus, type TelegramBindTokenResult } from '@/api/client'
import { getGlobalConfig, getContactConfig, type AppConfig } from '@/utils/configLoader'
import { normalizeTelegramLink, formatTelegramDisplay } from '@/utils/telegram'
import { copyText } from '@/utils/clipboard'
import { preparePaymentWindow, openExternalLinkSafely, closePreopenedWindow } from '@/utils/paymentRedirect'
import AppButton from '@/components/ui/AppButton.vue'
import DesktopModal from '@/components/DesktopModal.vue'
import { useGlobalI18n } from '@/i18n'

const { tString, currentLocale } = useGlobalI18n()

const message = useMessage()
const authStore = useAuthStore()
const router = useRouter()

// 页面状态
const initialLoading = ref(!authStore.user)
const changingPassword = ref(false)
const resetting = ref(false)
const showResetConfirm = ref(false)
const showLogoutConfirm = ref(false)

const logoutCardCopy = computed(() =>
  currentLocale.value === 'en-US'
    ? {
        desc: 'Sign out of the current session on this browser or switch to another account.',
        confirmTitle: 'Sign Out',
        confirmDesc: 'Are you sure you want to sign out of your current account?',
        confirmBtn: 'Sign Out'
      }
    : {
        desc: '退出当前浏览器登录状态，或切换到其他七号星球账号。',
        confirmTitle: '确认退出登录',
        confirmDesc: '退出后将清除当前登录状态并返回登录页面，确定继续吗？',
        confirmBtn: '确认退出'
      }
)

const confirmLogout = () => {
  showLogoutConfirm.value = false
  authStore.logout()
  message.success(tString('common.success.logout'))
  router.replace('/login')
}
const savingExpireNotification = ref(false)
const savingTrafficNotification = ref(false)
const subscribeInfo = ref<SubscribeInfo | null>(null)
const appConfig = ref<AppConfig | null>(
  typeof window !== 'undefined' ? (window as any).V2BOARD_CONFIG || null : null
)
const backendTelegramLink = ref('')

// Telegram 一键绑定与签到状态
const tgStatus = ref<TelegramBindStatus | null>(null)
const tgBindToken = ref<TelegramBindTokenResult | null>(null)
const tgLoading = ref(false)
const tgIssuing = ref(false)
const tgUnbinding = ref(false)
const confirmUnbindTg = ref(false)
const tgRemainingSec = ref(0)
let tgCountdownTimer: ReturnType<typeof setInterval> | null = null
let tgPollTimer: ReturnType<typeof setInterval> | null = null

// 表单引用
const securityFormRef = ref<FormInst | null>(null)

// 安全设置表单
const securityForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// 通知设置表单
const notificationForm = reactive({
  remind_expire: 1,
  remind_traffic: 1
})

// 账户展示衍生数据
const user = computed(() => authStore.user)

const avatarLetter = computed(() => {
  const email = user.value?.email?.trim()
  return email ? email[0].toUpperCase() : 'U'
})

// Telegram 群组信息（优先读取 config.json -> CONTACT.TELEGRAM，留空时回退后端 telegram_discuss_link）
const telegramInfo = computed(() => {
  const fromContact = getContactConfig(appConfig.value)
  if (fromContact.telegramUrl) {
    return {
      url: fromContact.telegramUrl,
      display: fromContact.telegramDisplay
    }
  }

  const fallbackRaw = backendTelegramLink.value.trim()
  if (fallbackRaw) {
    return {
      url: normalizeTelegramLink(fallbackRaw),
      display: formatTelegramDisplay(fallbackRaw)
    }
  }

  return {
    url: '',
    display: ''
  }
})

const planDisplayName = computed(() => {
  return subscribeInfo.value?.plan?.name || user.value?.plan?.name || tString('app.profile.noActivePlan')
})

const isPlanExpired = computed(() => {
  const exp = user.value?.expired_at
  if (!exp) return false
  return exp * 1000 < Date.now()
})

const planExpireHint = computed(() => {
  if (!user.value?.plan_id && !subscribeInfo.value?.plan) return ''
  const exp = user.value?.expired_at
  if (!exp) return tString('app.profile.permanentPlan')
  if (isPlanExpired.value) {
    return `${tString('app.profile.expiredLabel')} · ${formatDate(exp)}`
  }
  return `${formatDate(exp)} ${tString('app.profile.expiresAt')}`
})

// 格式化金额（分 -> 元）
const formatMoney = (cents?: number | null) => {
  const value = Number(cents || 0) / 100
  return value.toFixed(2)
}

const formatDate = (timestamp?: number | null) => {
  if (!timestamp) return '—'
  const date = new Date(timestamp * 1000)
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

const formatDateTime = (timestamp?: number | null) => {
  if (!timestamp) return '—'
  const date = new Date(timestamp * 1000)
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  const hh = String(date.getHours()).padStart(2, '0')
  const mm = String(date.getMinutes()).padStart(2, '0')
  return `${y}-${m}-${d} ${hh}:${mm}`
}

// 安全设置验证规则
const securityRules: FormRules = {
  currentPassword: [
    { required: true, message: '请输入当前密码', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 8, message: '密码长度不能少于8位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    {
      validator: (_rule: any, value: string) => {
        return value === securityForm.newPassword
      },
      message: '两次输入的密码不一致',
      trigger: 'blur'
    }
  ]
}

// 修改密码
const changePassword = async () => {
  if (!securityFormRef.value) return

  try {
    await securityFormRef.value.validate()
    changingPassword.value = true

    await apiClient.changePassword({
      old_password: securityForm.currentPassword,
      new_password: securityForm.newPassword
    })

    message.success('密码修改成功，即将跳转到登录页面')
    authStore.logout()

    setTimeout(() => {
      router.push('/login')
    }, 2000)
  } catch (error: any) {
    if (Array.isArray(error)) return
    const errorMsg = error?.response?.data?.message || '密码修改失败'
    message.error(errorMsg)
    console.error('修改密码失败:', error)
  } finally {
    changingPassword.value = false
  }
}

// 初始化通知设置
const initNotificationSettings = () => {
  const currentUser = authStore.user
  if (currentUser) {
    notificationForm.remind_expire = currentUser.remind_expire ?? 1
    notificationForm.remind_traffic = currentUser.remind_traffic ?? 1
  }
}

// 处理通知设置变化
const handleNotificationChange = async (type: 'remind_expire' | 'remind_traffic', value: number) => {
  const loadingRef = type === 'remind_expire' ? savingExpireNotification : savingTrafficNotification
  loadingRef.value = true

  try {
    const updateData = { [type]: value }
    await apiClient.updateUserSettings(updateData)

    if (authStore.user) {
      authStore.user[type] = value
      authStore.persistUser()
    }

    const messages = {
      remind_expire: value === 1 ? '到期邮件提醒已开启' : '到期邮件提醒已关闭',
      remind_traffic: value === 1 ? '流量邮件提醒已开启' : '流量邮件提醒已关闭'
    }
    message.success(messages[type])
  } catch (error: any) {
    notificationForm[type] = notificationForm[type] === 1 ? 0 : 1
    const errorMsg = error?.response?.data?.message || '设置通知失败'
    message.error(errorMsg)
    console.error('设置通知失败:', error)
  } finally {
    loadingRef.value = false
  }
}

// 确认重置订阅链接
const confirmResetSubscription = async () => {
  resetting.value = true
  try {
    const newSubscribeUrl = await apiClient.resetSubscribe()
    if (typeof newSubscribeUrl === 'string' && newSubscribeUrl.trim()) {
      if (subscribeInfo.value) {
        subscribeInfo.value = {
          ...subscribeInfo.value,
          subscribe_url: newSubscribeUrl.trim()
        }
      } else {
        subscribeInfo.value = {
          plan: user.value?.plan || null,
          subscribe_url: newSubscribeUrl.trim(),
          reset_day: null
        }
      }
    } else {
      try {
        subscribeInfo.value = await apiClient.getSubscribe()
      } catch {
        // 静默忽略刷新失败
      }
    }
    showResetConfirm.value = false
    message.success('订阅链接已重置，请前往仪表盘复制最新订阅配置')
  } catch (error: any) {
    const errorMsg = error?.response?.data?.message || '重置订阅链接失败'
    message.error(errorMsg)
    console.error('重置失败:', error)
  } finally {
    resetting.value = false
  }
}

// 加载最新账户与订阅摘要
const loadProfileData = async () => {
  try {
    const tasks: Promise<any>[] = [
      apiClient.getSubscribe().then((info) => {
        subscribeInfo.value = info
      }).catch(() => {
        // 未订阅或接口失败时不阻断页面
      }),
      apiClient.getTelegramStatus().then((status) => {
        tgStatus.value = status
        if (status?.discuss_link && !backendTelegramLink.value) {
          backendTelegramLink.value = status.discuss_link
        }
      }).catch(() => {
        // 静默忽略可选 TG 状态异常
      })
    ]

    if (!getContactConfig(appConfig.value).telegramUrl) {
      tasks.push(
        getGlobalConfig()
          .then(async (cfg) => {
            appConfig.value = cfg
            if (!getContactConfig(cfg).telegramUrl) {
              const commConfig = await apiClient.getWithdrawConfig().catch(() => null)
              if (commConfig?.telegram_discuss_link) {
                backendTelegramLink.value = String(commConfig.telegram_discuss_link)
              }
            }
          })
          .catch(() => {
            // 静默忽略可选群组配置加载异常
          })
      )
    }

    if (!authStore.user) {
      tasks.push(authStore.fetchUserInfo())
    } else {
      tasks.push(
        authStore.fetchUserInfo().catch(() => {
          // 保留缓存数据，静默忽略后台刷新异常
        })
      )
    }

    await Promise.all(tasks)
    initNotificationSettings()
  } finally {
    initialLoading.value = false
  }
}

const formatTrafficBytes = (bytes?: number | null) => {
  const val = Math.max(0, Number(bytes || 0))
  if (val >= 1073741824) return `${(val / 1073741824).toFixed(2).replace(/\.00$/, '')} GB`
  if (val >= 1048576) return `${Math.round(val / 1048576)} MB`
  if (val >= 1024) return `${Math.round(val / 1024)} KB`
  return `${val} B`
}

const tgCountdownText = computed(() => {
  const sec = Math.max(0, tgRemainingSec.value)
  const m = String(Math.floor(sec / 60)).padStart(2, '0')
  const s = String(sec % 60).padStart(2, '0')
  return `${m}:${s}`
})

const stopTgBindTimers = () => {
  if (tgCountdownTimer) {
    clearInterval(tgCountdownTimer)
    tgCountdownTimer = null
  }
  if (tgPollTimer) {
    clearInterval(tgPollTimer)
    tgPollTimer = null
  }
}

const refreshTelegramStatus = async (notify = false) => {
  tgLoading.value = true
  try {
    const status = await apiClient.getTelegramStatus()
    tgStatus.value = status
    if (status?.bound) {
      stopTgBindTimers()
      tgBindToken.value = null
      confirmUnbindTg.value = false
      if (notify) {
        message.success('Telegram 绑定状态已更新')
      }
    } else if (notify) {
      message.info('尚未检测到绑定完成，请在机器人私聊中点击「开始」')
    }
  } catch (error: any) {
    if (notify) {
      message.error(error?.response?.data?.message || '刷新 Telegram 状态失败')
    }
  } finally {
    tgLoading.value = false
  }
}

const handleStartTelegramBind = async () => {
  if (tgIssuing.value) return
  tgIssuing.value = true
  // 在 await 前同步预开窗口（移动端自动返回 null 走当前页跳转，彻底规避 Safari 异步拦截）
  const preopenedWindow = preparePaymentWindow()
  try {
    const res = await apiClient.createTelegramBindToken()
    if (res.bound) {
      closePreopenedWindow(preopenedWindow)
      await refreshTelegramStatus(false)
      message.success('当前账号已绑定 Telegram')
      return
    }
    tgBindToken.value = res
    tgRemainingSec.value = Number(res.expires_in || 600)
    if (res.deep_link) {
      const opened = openExternalLinkSafely(res.deep_link, preopenedWindow)
      if (!opened) {
        message.info('已生成绑定链接，请点击下方「打开 Telegram」按钮完成绑定')
      }
    } else {
      closePreopenedWindow(preopenedWindow)
    }
    stopTgBindTimers()
    tgCountdownTimer = setInterval(() => {
      if (tgRemainingSec.value > 0) {
        tgRemainingSec.value -= 1
      } else {
        stopTgBindTimers()
        tgBindToken.value = null
      }
    }, 1000)
    tgPollTimer = setInterval(async () => {
      try {
        const latest = await apiClient.getTelegramStatus()
        if (latest?.bound) {
          tgStatus.value = latest
          stopTgBindTimers()
          tgBindToken.value = null
          message.success('Telegram 账号绑定成功！')
        }
      } catch {
        // 轮询时忽略单次网络波动
      }
    }, 4000)
  } catch (error: any) {
    closePreopenedWindow(preopenedWindow)
    message.error(error?.response?.data?.message || '生成 Telegram 绑定链接失败')
  } finally {
    tgIssuing.value = false
  }
}

const copyTelegramBindCmd = async () => {
  const cmd = tgBindToken.value?.command
  if (!cmd) return
  const ok = await copyText(cmd)
  if (ok) {
    message.success('绑定指令已复制')
  } else {
    message.warning('复制失败，请手动选中复制')
  }
}

const handleUnbindTelegram = async () => {
  tgUnbinding.value = true
  try {
    await apiClient.unbindTelegram()
    confirmUnbindTg.value = false
    stopTgBindTimers()
    tgBindToken.value = null
    await refreshTelegramStatus(false)
    message.success('已解除 Telegram 账号绑定')
  } catch (error: any) {
    message.error(error?.response?.data?.message || '解除绑定失败')
  } finally {
    tgUnbinding.value = false
  }
}

onMounted(() => {
  initNotificationSettings()
  loadProfileData()
})

onUnmounted(() => {
  stopTgBindTimers()
})
</script>

<style scoped>
.profile-page {
  width: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 0;
  background: transparent;
  box-sizing: border-box;
}

.page-loading-state {
  flex: 1;
  width: 100%;
  min-height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.profile-content {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* ==================== 顶部账户身份与资产卡 ==================== */
.profile-hero-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 24px 28px;
  border-radius: 16px;
  background:
    radial-gradient(circle at 96% 8%, rgba(41, 135, 115, 0.08) 0%, transparent 42%),
    #ffffff;
  border: 1px solid #e6ecea;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.03);
  flex-wrap: wrap;
}

.hero-identity {
  display: flex;
  align-items: center;
  gap: 18px;
  min-width: 0;
  flex: 1 1 320px;
}

.hero-avatar {
  width: 56px;
  height: 56px;
  border-radius: 16px;
  background: linear-gradient(135deg, #298773 0%, #1f6b5b 100%);
  color: #ffffff;
  font-size: 22px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 6px 16px rgba(41, 135, 115, 0.24);
  user-select: none;
}

.hero-info {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.hero-title-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.hero-email {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #111827;
  letter-spacing: -0.01em;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 100%;
}

.account-status-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.4;
  flex-shrink: 0;
}

.account-status-pill .status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

.account-status-pill.is-active {
  background: #edf7f4;
  color: #1f6b5b;
  border: 1px solid rgba(41, 135, 115, 0.22);
}

.account-status-pill.is-active .status-dot {
  background: #298773;
}

.account-status-pill.is-banned {
  background: #fef2f2;
  color: #b91c1c;
  border: 1px solid rgba(220, 38, 38, 0.2);
}

.account-status-pill.is-banned .status-dot {
  background: #dc2626;
}

.hero-meta-row {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.hero-meta-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #6b7280;
}

.hero-meta-item svg {
  width: 14px;
  height: 14px;
  color: #9ca3af;
  flex-shrink: 0;
}

/* 右侧资产指标卡 */
.hero-metrics {
  display: grid;
  grid-template-columns: repeat(3, minmax(144px, 1fr));
  gap: 12px;
  flex: 0 1 520px;
}

.hero-metric-box {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 16px;
  border-radius: 12px;
  background: #f8faf9;
  border: 1px solid #e9efed;
  min-width: 0;
}

.metric-label {
  font-size: 12px;
  color: #6b7280;
  font-weight: 500;
}

.metric-value {
  font-size: 18px;
  font-weight: 700;
  color: #111827;
  font-variant-numeric: tabular-nums;
  line-height: 1.3;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.metric-value.is-accent {
  color: #298773;
}

.metric-value.is-plan {
  font-size: 15px;
  font-weight: 600;
}

.metric-sub {
  font-size: 11px;
  color: #6b7280;
  line-height: 1.3;
}

.metric-sub.is-expired {
  color: #dc2626;
}

/* ==================== 主体双栏设置区 ==================== */
.profile-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.08fr) minmax(0, 1fr);
  gap: 20px;
  align-items: stretch;
}

.profile-left-stack,
.profile-right-stack {
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}

.profile-panel {
  background: #ffffff;
  border: 1px solid #e6ecea;
  border-radius: 16px;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.03);
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.security-panel,
.subscription-panel {
  flex: 1;
}

.panel-header {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 22px 24px 18px;
  border-bottom: 1px solid #f0f4f2;
}

.panel-icon {
  width: 40px;
  height: 40px;
  border-radius: 11px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.panel-icon svg {
  width: 20px;
  height: 20px;
}

.panel-icon.is-emerald {
  background: #edf7f4;
  color: #298773;
}

.panel-icon.is-teal {
  background: #eef6f8;
  color: #0f766e;
}

.panel-icon.is-amber {
  background: #fef6e7;
  color: #b45309;
}

.panel-icon.is-telegram {
  background: #eaf5fe;
  color: #0284c7;
}

.panel-heading {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.panel-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  line-height: 1.35;
}

.panel-desc {
  margin: 0;
  font-size: 13px;
  color: #6b7280;
  line-height: 1.5;
}

.panel-body {
  padding: 22px 24px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  flex: 1;
}

/* 安全设置表单 */
.security-form {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.security-form :deep(.n-form-item) {
  margin-bottom: 4px;
}

.security-form :deep(.n-form-item-label) {
  font-size: 13px;
  font-weight: 500;
  color: #374151;
  padding-bottom: 6px;
}

.security-form :deep(.n-input) {
  border-radius: 10px;
  --n-border-hover: 1px solid #298773;
  --n-border-focus: 1px solid #298773;
  --n-box-shadow-focus: 0 0 0 2px rgba(41, 135, 115, 0.14);
}

.panel-actions {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  padding-top: 4px;
  margin-top: auto;
}

/* 通知偏好列表 */
.pref-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.pref-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 15px 18px;
  border-radius: 12px;
  background: #f8faf9;
  border: 1px solid #e9efed;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.pref-row:hover {
  border-color: #d2e4de;
  background: #f3f8f6;
}

.pref-text {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.pref-title {
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
  line-height: 1.4;
}

.pref-desc {
  font-size: 13px;
  color: #6b7280;
  line-height: 1.5;
}

.pref-row :deep(.n-switch) {
  flex-shrink: 0;
  --n-rail-color-active: #298773;
}

/* 官方 Telegram 群组与绑定卡片 */
.tg-panel-stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.tg-bind-card {
  padding: 16px 18px;
  border-radius: 12px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
}

.tg-bind-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.tg-bind-badges,
.tg-bind-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.tg-status-pill {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
}

.tg-status-pill.is-bound {
  background: rgba(16, 185, 129, 0.12);
  color: #047857;
}

.tg-id-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 999px;
  background: #e2e8f0;
  color: #334155;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12px;
}

.tg-checkin-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px dashed #cbd5e1;
}

.tg-checkin-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px 10px;
  border-radius: 8px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
}

.tg-checkin-label {
  font-size: 12px;
  color: #64748b;
}

.tg-checkin-val {
  font-size: 13px;
  font-weight: 600;
  color: #0f172a;
}

.tg-checkin-val.is-done {
  color: #047857;
}

.tg-token-box {
  margin-top: 12px;
  padding: 10px 12px;
  border-radius: 8px;
  background: #ffffff;
  border: 1px solid #cbd5e1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.tg-token-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 12px;
  color: #475569;
}

.tg-inline-link {
  border: none;
  background: none;
  padding: 0;
  color: #0284c7;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.tg-inline-link:hover {
  text-decoration: underline;
}

.tg-token-cmd-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.tg-token-cmd {
  flex: 1;
  min-width: 180px;
  padding: 6px 10px;
  border-radius: 6px;
  background: #f1f5f9;
  color: #0f172a;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12px;
  word-break: break-all;
}

.tg-group-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 18px;
  border-radius: 12px;
  background: linear-gradient(135deg, #f4fafe 0%, #f8faf9 100%);
  border: 1px solid #dbeaf6;
  text-decoration: none;
  transition: border-color 0.2s ease, background 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
}

.tg-group-card:hover {
  border-color: #7cc4f5;
  background: linear-gradient(135deg, #edf7fe 0%, #f2f9f7 100%);
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(2, 132, 199, 0.08);
}

.tg-group-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.tg-group-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.tg-group-title {
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
  line-height: 1.4;
}

.tg-handle-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(2, 132, 199, 0.1);
  color: #0369a1;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.4;
}

.tg-group-desc {
  font-size: 13px;
  color: #6b7280;
  line-height: 1.5;
}

.tg-join-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 14px;
  border-radius: 10px;
  background: linear-gradient(135deg, #0284c7 0%, #0369a1 100%);
  color: #ffffff;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.3;
  flex-shrink: 0;
  box-shadow: 0 4px 12px rgba(2, 132, 199, 0.22);
  transition: filter 0.2s ease, box-shadow 0.2s ease;
}

.tg-group-card:hover .tg-join-btn {
  filter: brightness(1.06);
  box-shadow: 0 6px 16px rgba(2, 132, 199, 0.3);
}

.tg-join-btn svg {
  width: 15px;
  height: 15px;
}

/* 柔和警示提示卡 */
.warning-callout {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px 16px;
  border-radius: 12px;
  background: #fffbeb;
  border: 1px solid #fde68a;
}

.warning-callout-icon {
  width: 20px;
  height: 20px;
  color: #d97706;
  flex-shrink: 0;
  margin-top: 1px;
}

.warning-callout-icon svg {
  width: 20px;
  height: 20px;
}

.warning-callout-body {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.warning-callout-title {
  font-size: 13.5px;
  font-weight: 600;
  color: #92400e;
  line-height: 1.4;
}

.warning-callout-desc {
  font-size: 13px;
  color: #a16207;
  line-height: 1.55;
}

/* 重置确认弹窗内容 */
.reset-confirm-body {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 4px 0;
}

.reset-confirm-icon {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: #fef3c7;
  color: #d97706;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.reset-confirm-icon svg {
  width: 20px;
  height: 20px;
}

.reset-confirm-text {
  margin: 0;
  font-size: 14px;
  line-height: 1.65;
  color: #374151;
}

.reset-confirm-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
}

/* ==================== 响应式布局 ==================== */
@media (max-width: 1120px) {
  .profile-hero-card {
    flex-direction: column;
    align-items: stretch;
  }

  .hero-identity {
    flex: none;
  }

  .hero-metrics {
    flex: none;
    width: 100%;
  }
}

@media (max-width: 960px) {
  .profile-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .profile-hero-card {
    padding: 18px;
    gap: 16px;
  }

  .hero-avatar {
    width: 48px;
    height: 48px;
    font-size: 19px;
    border-radius: 14px;
  }

  .hero-email {
    font-size: 17px;
  }

  .hero-metrics {
    grid-template-columns: 1fr 1fr;
  }

  .hero-metrics .hero-metric-box:last-child {
    grid-column: 1 / -1;
  }

  .panel-header {
    padding: 18px 18px 14px;
  }

  .panel-body {
    padding: 18px;
  }

  .pref-row {
    padding: 14px;
  }

  .tg-group-card {
    flex-direction: column;
    align-items: stretch;
    padding: 14px;
  }

  .tg-join-btn {
    width: 100%;
  }
}

/* ==================== 深色模式适配 ==================== */
:global(html.dark) .profile-hero-card {
  background:
    radial-gradient(circle at 96% 8%, rgba(41, 135, 115, 0.2) 0%, transparent 45%),
    linear-gradient(145deg, rgba(19, 28, 38, 0.96) 0%, rgba(15, 23, 33, 0.94) 100%);
  border-color: rgba(148, 163, 184, 0.14);
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.28);
}

:global(html.dark) .hero-email {
  color: #f1f5f9;
}

:global(html.dark) .account-status-pill.is-active {
  background: rgba(41, 135, 115, 0.18);
  color: #8be0cc;
  border-color: rgba(102, 201, 179, 0.28);
}

:global(html.dark) .account-status-pill.is-active .status-dot {
  background: #66c9b3;
}

:global(html.dark) .account-status-pill.is-banned {
  background: rgba(239, 68, 68, 0.16);
  color: #fca5a5;
  border-color: rgba(248, 113, 113, 0.28);
}

:global(html.dark) .hero-meta-item {
  color: #94a3b8;
}

:global(html.dark) .hero-meta-item svg {
  color: #64748b;
}

:global(html.dark) .hero-metric-box {
  background: rgba(255, 255, 255, 0.035);
  border-color: rgba(148, 163, 184, 0.12);
}

:global(html.dark) .metric-label,
:global(html.dark) .metric-sub {
  color: #94a3b8;
}

:global(html.dark) .metric-value {
  color: #f1f5f9;
}

:global(html.dark) .metric-value.is-accent {
  color: #7cd4c0;
}

:global(html.dark) .metric-sub.is-expired {
  color: #fca5a5;
}

:global(html.dark) .profile-panel {
  background: linear-gradient(145deg, rgba(19, 28, 38, 0.95) 0%, rgba(15, 23, 33, 0.93) 100%);
  border-color: rgba(148, 163, 184, 0.14);
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.26);
}

:global(html.dark) .panel-header {
  border-bottom-color: rgba(148, 163, 184, 0.12);
}

:global(html.dark) .panel-icon.is-emerald {
  background: rgba(41, 135, 115, 0.2);
  color: #7cd4c0;
}

:global(html.dark) .panel-icon.is-teal {
  background: rgba(20, 184, 166, 0.16);
  color: #5eead4;
}

:global(html.dark) .panel-icon.is-amber {
  background: rgba(245, 158, 11, 0.16);
  color: #fbbf24;
}

:global(html.dark) .panel-icon.is-telegram {
  background: rgba(14, 165, 233, 0.16);
  color: #38bdf8;
}

.panel-icon.is-danger {
  background: rgba(239, 68, 68, 0.1);
  color: #dc2626;
}

.reset-confirm-icon.is-danger {
  background: rgba(239, 68, 68, 0.12);
  color: #dc2626;
}

:global(html.dark) .panel-icon.is-danger,
:global(html.dark) .reset-confirm-icon.is-danger {
  background: rgba(239, 68, 68, 0.18);
  color: #f87171;
}

:global(html.dark) .panel-title {
  color: #f1f5f9;
}

:global(html.dark) .panel-desc {
  color: #94a3b8;
}

:global(html.dark) .security-form :deep(.n-form-item-label) {
  color: #cbd5e1;
}

:global(html.dark) .pref-row {
  background: rgba(255, 255, 255, 0.03);
  border-color: rgba(148, 163, 184, 0.12);
}

:global(html.dark) .pref-row:hover {
  background: rgba(41, 135, 115, 0.08);
  border-color: rgba(102, 201, 179, 0.24);
}

:global(html.dark) .pref-title {
  color: #e2e8f0;
}

:global(html.dark) .pref-desc {
  color: #94a3b8;
}

:global(html.dark) .tg-group-card {
  background: linear-gradient(135deg, rgba(14, 165, 233, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%);
  border-color: rgba(56, 189, 248, 0.2);
}

:global(html.dark) .tg-group-card:hover {
  background: linear-gradient(135deg, rgba(14, 165, 233, 0.14) 0%, rgba(41, 135, 115, 0.08) 100%);
  border-color: rgba(56, 189, 248, 0.38);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.24);
}

:global(html.dark) .tg-group-title {
  color: #e2e8f0;
}

:global(html.dark) .tg-handle-badge {
  background: rgba(56, 189, 248, 0.16);
  color: #7dd3fc;
}

:global(html.dark) .tg-group-desc {
  color: #94a3b8;
}

:global(html.dark) .tg-join-btn {
  background: linear-gradient(135deg, #0284c7 0%, #0369a1 100%);
  box-shadow: 0 4px 14px rgba(2, 132, 199, 0.34);
}

:global(html.dark) .warning-callout {
  background: rgba(217, 119, 6, 0.1);
  border-color: rgba(245, 158, 11, 0.26);
}

:global(html.dark) .warning-callout-icon {
  color: #fbbf24;
}

:global(html.dark) .warning-callout-title {
  color: #fcd34d;
}

:global(html.dark) .warning-callout-desc {
  color: #fde68a;
  opacity: 0.88;
}

:global(html.dark) .reset-confirm-icon {
  background: rgba(245, 158, 11, 0.16);
  color: #fbbf24;
}

:global(html.dark) .reset-confirm-text {
  color: #cbd5e1;
}
</style>
