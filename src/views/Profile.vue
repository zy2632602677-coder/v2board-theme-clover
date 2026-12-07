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

          <!-- 官方 Telegram 群组入口 -->
          <section v-if="telegramInfo.url" class="profile-panel telegram-panel">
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

            <div class="panel-body">
              <a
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
        </div>
      </div>
    </div>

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
import { ref, reactive, computed, onMounted } from 'vue'
import { useMessage } from '@/composables/useToast'
import type { FormInst, FormRules } from 'naive-ui'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'
import { apiClient, type SubscribeInfo } from '@/api/client'
import { getGlobalConfig, getContactConfig, type AppConfig } from '@/utils/configLoader'
import { normalizeTelegramLink, formatTelegramDisplay } from '@/utils/telegram'
import AppButton from '@/components/ui/AppButton.vue'
import DesktopModal from '@/components/DesktopModal.vue'
import { useGlobalI18n } from '@/i18n'

const { tString } = useGlobalI18n()

const message = useMessage()
const authStore = useAuthStore()
const router = useRouter()

// 页面状态
const initialLoading = ref(!authStore.user)
const changingPassword = ref(false)
const resetting = ref(false)
const showResetConfirm = ref(false)
const savingExpireNotification = ref(false)
const savingTrafficNotification = ref(false)
const subscribeInfo = ref<SubscribeInfo | null>(null)
const appConfig = ref<AppConfig | null>(
  typeof window !== 'undefined' ? (window as any).V2BOARD_CONFIG || null : null
)
const backendTelegramLink = ref('')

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

onMounted(() => {
  initNotificationSettings()
  loadProfileData()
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

/* 官方 Telegram 群组入口卡片 */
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
