<template>
  <div class="subscription-container">
    <!-- 顶部导航 -->
    <n-layout-header class="header" bordered>
      <div class="header-content">
        <n-space align="center">
          <n-button quaternary circle @click="$router.push('/dashboard')">
            <template #icon>
              <n-icon :component="ArrowBackOutline" />
            </template>
          </n-button>
          <h1 class="page-title">{{ tString('app.profile.subscriptionTitle') }}</h1>
        </n-space>
        <n-button quaternary circle @click="authStore.logout">
          <template #icon>
            <n-icon :component="LogOutOutline" />
          </template>
        </n-button>
      </div>
    </n-layout-header>

    <!-- 主要内容 -->
    <n-layout-content class="content">
      <div class="content-wrapper">
        <!-- 首屏内容区居中加载状态 -->
        <div v-if="loading && !subscribeInfo" class="page-loading-state">
          <n-spin size="large">
            <template #description>{{ tString('app.subscription.loadingInfo') }}</template>
          </n-spin>
        </div>

        <template v-else>
        <!-- 多订阅槽位栏（悬停虚化显示点击操作，单订阅操作统一进入弹窗，外部仅保留全局操作） -->
        <n-card v-if="allSubscriptions.length > 0" class="subscription-card multi-sub-switcher-card">
          <div class="multi-sub-header">
            <div class="multi-sub-title-row">
              <strong>我的多订阅槽位</strong>
              <n-tag :type="activeSubscriptions.length >= maxSubscriptions ? 'warning' : 'success'" size="small">
                有效订阅 {{ activeSubscriptions.length }} / {{ maxSubscriptions }}
              </n-tag>
            </div>
            <n-space size="small">
              <n-button
                size="small"
                :loading="resetting"
                @click="resetSubscribeUrl"
              >
                重置订阅链接
              </n-button>
              <n-button
                v-if="activeSubscriptions.length < maxSubscriptions"
                size="small"
                type="primary"
                secondary
                @click="$router.push('/plans')"
              >
                + 新增订阅
              </n-button>
            </n-space>
          </div>
          <div v-if="activeSubscriptions.length > 0" class="multi-sub-tabs">
            <button
              v-for="(sub, idx) in activeSubscriptions"
              :key="sub.id"
              type="button"
              class="multi-sub-tab"
              :class="{ 'is-primary': sub.is_primary }"
              @click="openDetailModal(sub, `订阅 ${idx + 1}`)"
            >
              <div class="sub-card-inner">
                <div class="multi-sub-tab-top">
                  <span class="multi-sub-tab-name">订阅 {{ idx + 1 }} · {{ sub.plan?.name || sub.plan_name || ('套餐 #' + sub.plan_id) }}</span>
                  <span v-if="sub.is_primary" class="multi-sub-tag primary">生效中</span>
                  <span class="multi-sub-tag">{{ sub.billing_type === 'onetime' ? '一次性' : '周期' }}</span>
                </div>
                <div class="multi-sub-tab-meta">
                  剩余 {{ formatTraffic(Math.max(0, (sub.transfer_enable || 0) - ((sub.u || 0) + (sub.d || 0)))) }}
                  · {{ sub.billing_type === 'onetime' ? '长期有效' : formatExpireDate(sub.expired_at) }}
                </div>
              </div>
              <div class="sub-card-hover-mask" aria-hidden="true">
                <span class="sub-card-hover-pill">点击操作</span>
              </div>
            </button>
          </div>
          <div v-if="historicalSubscriptions.length > 0" class="multi-sub-history">
            <button type="button" class="history-toggle-btn" @click="showHistory = !showHistory">
              {{ showHistory ? '收起历史订阅' : `查看历史已过期/已耗尽订阅 (${historicalSubscriptions.length})` }}
            </button>
            <div v-if="showHistory" class="history-list">
              <button
                v-for="sub in historicalSubscriptions"
                :key="sub.id"
                type="button"
                class="history-item"
                @click="openDetailModal(sub, '历史订阅')"
              >
                <div class="sub-card-inner is-history-inner">
                  <span>{{ sub.plan?.name || sub.plan_name || ('套餐 #' + sub.plan_id) }}</span>
                  <n-tag size="small" :type="sub.status === 'exhausted' ? 'error' : 'warning'">
                    {{ sub.status === 'exhausted' ? '已耗尽' : '已过期' }}
                  </n-tag>
                </div>
                <div class="sub-card-hover-mask is-compact" aria-hidden="true">
                  <span class="sub-card-hover-pill is-compact">点击操作</span>
                </div>
              </button>
            </div>
          </div>
        </n-card>

        <!-- 当前生效主订阅信息 -->
        <n-card :title="tString('app.subscription.currentSubscription')" class="subscription-card">
          <template #header-extra>
            <n-space>
              <n-button @click="$router.push('/plans')" size="small">
                {{ tString('app.subscription.selectPlan') }}
              </n-button>
              <n-button @click="refreshSubscription" :loading="loading" size="small">
                {{ tString('app.common.refresh') }}
              </n-button>
            </n-space>
          </template>

          <div v-if="subscribeInfo">
            <!-- 套餐信息 -->
            <div v-if="activePlan" class="plan-info">
              <n-descriptions :column="2" bordered>
                <n-descriptions-item :label="tString('app.purchase.planName')">
                  <n-text strong>{{ activePlan.name }}</n-text>
                  <n-tag v-if="primarySub" type="success" size="small" style="margin-left: 8px;">当前下发中</n-tag>
                </n-descriptions-item>
                <n-descriptions-item :label="tString('app.purchase.trafficQuota')">
                  {{ formatTraffic(activeTransferEnable) }}
                </n-descriptions-item>
                <n-descriptions-item :label="tString('app.purchase.deviceLimit')">
                  {{ activeDeviceLimit || tString('app.common.unlimited') }}
                </n-descriptions-item>
                <n-descriptions-item :label="tString('app.purchase.speedLimit')">
                  {{ activeSpeedLimit ? formatSpeed(activeSpeedLimit) : tString('app.common.noSpeedLimit') }}
                </n-descriptions-item>
                <n-descriptions-item :label="tString('app.subscription.resetDate')">
                  {{ activeResetTimeText }}
                </n-descriptions-item>
                <n-descriptions-item :label="tString('app.subscription.planStatus')">
                  <n-tag :type="isActiveSubValid ? 'success' : 'error'">
                    {{ isActiveSubValid ? tString('app.invite.statusActive') : (primarySub?.status === 'exhausted' ? '已耗尽' : tString('app.dashboard.expired')) }}
                  </n-tag>
                </n-descriptions-item>
              </n-descriptions>

              <!-- 套餐描述 -->
              <div v-if="activePlan.content" class="plan-content">
                <n-divider title-placement="left">{{ tString('app.purchase.planIntro') }}</n-divider>
                <PlanContentRenderer :content="activePlan.content" :plan="activePlan" />
              </div>
            </div>

            <!-- 无套餐 -->
            <div v-else class="no-plan">
              <n-empty :description="tString('app.subscription.noPlanDesc')">
                <template #extra>
                  <n-button type="primary" @click="$router.push('/plans')">
                    {{ tString('app.subscription.selectPlan') }}
                  </n-button>
                </template>
              </n-empty>
            </div>
          </div>

          <!-- 加载状态 -->
          <div v-else-if="loading" class="loading-state">
            <n-spin size="large">
              <template #description>{{ tString('app.subscription.loadingInfo') }}</template>
            </n-spin>
          </div>
        </n-card>

        <!-- 订阅链接（全账号统一单链接） -->
        <n-card :title="tString('app.subscription.subscribeUrl')" class="subscription-url-card" v-if="activeSubscribeUrl">
          <template #header-extra>
            <n-space align="center">
              <n-tag v-if="primarySub" type="success" size="small">
                当前下发：{{ primarySubName }}
              </n-tag>
              <n-button @click="copySubscribeUrl" size="small" type="primary">
                {{ tString('app.common.copyLink') }}
              </n-button>
              <n-button @click="resetSubscribeUrl" :loading="resetting" size="small">
                {{ tString('app.subscription.resetLink') }}
              </n-button>
            </n-space>
          </template>

          <n-alert
            v-if="primarySub"
            type="info"
            :bordered="false"
            style="margin-bottom: 12px;"
          >
            全账号统一仅需导入此一条订阅链接；点击上方订阅卡片在弹窗内切换订阅后，客户端点一次「更新订阅」即自动下发新订阅节点，无需重新复制。
          </n-alert>

          <n-input
            :value="activeSubscribeUrl"
            readonly
            type="textarea"
            :autosize="{ minRows: 2, maxRows: 4 }"
            :placeholder="tString('app.subscription.subscribeUrl')"
          />

          <n-alert
            type="success"
            :bordered="false"
            style="margin-top: 12px;"
          >
            {{ currentLocale === 'en-US'
              ? 'On campus or restricted networks, please download the official client — it automatically detects your network environment and adapts compatibility to prevent connection issues.'
              : '在校园网/受限网络下使用请下载官方客户端，内部会检测网络环境后自动兼容，防止网络不可用的情况。' }}
          </n-alert>

          <n-divider title-placement="left">{{ tString('app.subscription.clientConfig') }}</n-divider>
          
          <n-grid :cols="2" :x-gap="12" :y-gap="12" responsive="screen">
            <n-grid-item>
              <n-card size="small" :title="tString('app.dashboard.universalSubscribe')">
                <n-space vertical>
                  <n-button block @click="openSubscribeUrl('meta')">
                    Nextin (iOS 推荐)
                  </n-button>
                  <n-button block @click="openSubscribeUrl('clash')">
                    Clash / ClashMeta
                  </n-button>
                  <n-button block @click="openSubscribeUrl('v2ray')">
                    V2rayN / V2rayNG
                  </n-button>
                  <n-button block @click="openSubscribeUrl('shadowrocket')">
                    Shadowrocket
                  </n-button>
                </n-space>
              </n-card>
            </n-grid-item>
            
            <n-grid-item>
              <n-card size="small" :title="tString('app.subscription.advancedConfig')">
                <n-space vertical>
                  <n-button block @click="openSubscribeUrl('quantumult')">
                    QuantumultX
                  </n-button>
                  <n-button block @click="openSubscribeUrl('surge')">
                    Surge
                  </n-button>
                  <n-button block @click="openSubscribeUrl('singbox')">
                    Sing-box
                  </n-button>
                </n-space>
              </n-card>
            </n-grid-item>
          </n-grid>
        </n-card>

        <!-- 流量使用情况 -->
        <n-card :title="tString('app.dashboard.trafficUsage')" class="traffic-card" v-if="authStore.user">
          <div class="traffic-info">
            <n-progress
              type="line"
              :percentage="trafficPercentage"
              :color="trafficColor"
              :show-indicator="false"
              :height="24"
            />
            <div class="traffic-details">
              <span>{{ tString('app.subscription.usedPrefix') }}{{ formatTraffic(activeUpload + activeDownload) }}</span>
              <span>{{ tString('app.traffic.totalPrefix') }}{{ formatTraffic(activeTransferEnable) }}</span>
            </div>
          </div>

          <n-grid :cols="3" :x-gap="12" class="traffic-stats">
            <n-grid-item>
              <n-statistic :label="tString('app.traffic.uploadTraffic')" :value="formatTraffic(activeUpload)" />
            </n-grid-item>
            <n-grid-item>
              <n-statistic :label="tString('app.traffic.downloadTraffic')" :value="formatTraffic(activeDownload)" />
            </n-grid-item>
            <n-grid-item>
              <n-statistic :label="tString('app.traffic.remainingTraffic')" :value="formatTraffic(remainingTraffic)" />
            </n-grid-item>
          </n-grid>
        </n-card>
        </template>
      </div>
    </n-layout-content>

    <SubscriptionDetailModal
      v-model:show="showDetailModal"
      :subscription="detailSub"
      :slot-label="detailSubLabel"
      :is-xboard="isXboard"
      :setting-primary="settingPrimary"
      :resetting-traffic="resettingTraffic"
      @switch-primary="handleSwitchPrimaryFromModal"
      @renew="handleRenewFromModal"
      @reset-traffic="handleResetTrafficFromModal"
      @delete="openDeleteModal"
    />

    <DeleteSubscriptionModal
      v-model:show="showDeleteModal"
      :subscription="deletingTargetSub"
      :loading="deletingSub"
      @confirm="handleConfirmDeleteSub"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useMessage } from '@/composables/useToast'
import { ArrowBackOutline, LogOutOutline } from '@vicons/ionicons5'
import { useAuthStore } from '@/stores/auth'
import { apiClient, type SubscribeInfo, type UserSubscriptionItem } from '@/api/client'
import PlanContentRenderer from '@/components/PlanContentRenderer.vue'
import DeleteSubscriptionModal from '@/components/DeleteSubscriptionModal.vue'
import SubscriptionDetailModal from '@/components/SubscriptionDetailModal.vue'
import { isXboardBackend } from '@/utils/configLoader'
import { copyText } from '@/utils/clipboard'
import { useGlobalI18n } from '@/i18n'

const { tString, currentLocale } = useGlobalI18n()

const router = useRouter()
const message = useMessage()
const authStore = useAuthStore()

// 状态
const loading = ref(true)
const resetting = ref(false)
const resettingTraffic = ref(false)
const settingPrimary = ref(false)
const deletingSub = ref(false)
const showDetailModal = ref(false)
const detailSubId = ref<number | null>(null)
const detailSubLabel = ref('')
const showDeleteModal = ref(false)
const deletingTargetSub = ref<UserSubscriptionItem | null>(null)
const showHistory = ref(false)
const subscribeInfo = ref<SubscribeInfo | null>(null)

const isXboard = computed(() => isXboardBackend((window as any).V2BOARD_CONFIG))

const allSubscriptions = computed<UserSubscriptionItem[]>(() => subscribeInfo.value?.subscriptions || [])
const activeSubscriptions = computed(() => allSubscriptions.value.filter(s => s.is_active))
const historicalSubscriptions = computed(() => allSubscriptions.value.filter(s => !s.is_active))
const maxSubscriptions = computed(() => subscribeInfo.value?.max_subscriptions ?? 3)
const primarySub = computed<UserSubscriptionItem | null>(() => {
  return activeSubscriptions.value.find(s => s.is_primary) || activeSubscriptions.value[0] || null
})
const primarySubName = computed(() => {
  const s = primarySub.value
  if (!s) return ''
  return s.plan?.name || s.plan_name || `套餐 #${s.plan_id}`
})

const detailSub = computed<UserSubscriptionItem | null>(() => {
  if (!detailSubId.value) return null
  return allSubscriptions.value.find(s => Number(s.id) === detailSubId.value) || null
})

const activePlan = computed(() => primarySub.value?.plan ?? subscribeInfo.value?.plan ?? null)
const activeUpload = computed(() => primarySub.value ? (primarySub.value.u || 0) : (subscribeInfo.value?.u ?? authStore.user?.u ?? 0))
const activeDownload = computed(() => primarySub.value ? (primarySub.value.d || 0) : (subscribeInfo.value?.d ?? authStore.user?.d ?? 0))
const activeTransferEnable = computed(() => primarySub.value ? (primarySub.value.transfer_enable || 0) : (subscribeInfo.value?.transfer_enable ?? authStore.user?.transfer_enable ?? 0))
const activeDeviceLimit = computed(() => primarySub.value ? (primarySub.value.device_limit ?? primarySub.value.plan?.device_limit ?? null) : (subscribeInfo.value?.plan?.device_limit ?? null))
const activeSpeedLimit = computed(() => primarySub.value ? (primarySub.value.speed_limit ?? primarySub.value.plan?.speed_limit ?? null) : (subscribeInfo.value?.plan?.speed_limit ?? null))
const activeResetDay = computed(() => primarySub.value ? primarySub.value.reset_day : (subscribeInfo.value?.reset_day ?? null))
const activeNextResetAt = computed<number | null>(() => {
  const fromPrimary = primarySub.value?.next_reset_at
  if (fromPrimary && Number(fromPrimary) > 0) return Number(fromPrimary)
  const fromInfo = subscribeInfo.value?.next_reset_at
  if (fromInfo && Number(fromInfo) > 0) return Number(fromInfo)
  return null
})
const activeResetTimeText = computed(() => {
  if (primarySub.value?.billing_type === 'onetime') return tString('app.dashboard.noReset')
  const nextTs = activeNextResetAt.value
  if (nextTs) {
    const d = new Date(nextTs * 1000)
    const pad = (n: number) => String(n).padStart(2, '0')
    const dateStr = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
    const diffMs = nextTs * 1000 - Date.now()
    if (diffMs <= 0) return dateStr
    const days = Math.ceil(diffMs / 86400000)
    return `${dateStr} (${tString('app.subscription.monthlyDay', { day: days })})`
  }
  if (activeResetDay.value === null || activeResetDay.value === undefined) {
    return tString('app.dashboard.noReset')
  }
  return tString('app.subscription.monthlyDay', { day: Math.max(0, Number(activeResetDay.value)) })
})
const activeSubscribeUrl = computed(() => subscribeInfo.value?.subscribe_url || primarySub.value?.subscribe_url || '')
const isActiveSubValid = computed(() => {
  if (primarySub.value) return Boolean(primarySub.value.is_active)
  if (!authStore.user?.expired_at) return Boolean(subscribeInfo.value?.plan)
  return authStore.user.expired_at > Date.now() / 1000
})

// 计算属性
const trafficPercentage = computed(() => {
  if (!activeTransferEnable.value) return 0
  const used = activeUpload.value + activeDownload.value
  return Math.min((used / activeTransferEnable.value) * 100, 100)
})

const trafficColor = computed(() => {
  const percentage = trafficPercentage.value
  if (percentage < 50) return '#18a058'
  if (percentage < 80) return '#f0a020'
  return '#d03050'
})

const remainingTraffic = computed(() => {
  if (!activeTransferEnable.value) return 0
  const used = activeUpload.value + activeDownload.value
  return Math.max(activeTransferEnable.value - used, 0)
})

const formatExpireDate = (ts?: number | null) => {
  if (!ts) return '长期有效'
  const d = new Date(ts * 1000)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} 到期`
}

const openDetailModal = (sub: UserSubscriptionItem, slotLabel = '') => {
  detailSubId.value = Number(sub.id)
  detailSubLabel.value = slotLabel
  showDetailModal.value = true
}

const handleSetPrimary = async (subId: number) => {
  settingPrimary.value = true
  try {
    await apiClient.setPrimarySubscription(subId)
    showDetailModal.value = false
    message.success('已切换为当前生效订阅！客户端刷新订阅即可自动下发新节点，无需重新复制链接')
    await Promise.all([refreshSubscription(), authStore.fetchUserInfo()])
  } catch (error: any) {
    message.error(error?.response?.data?.message || '切换当前订阅失败')
  } finally {
    settingPrimary.value = false
  }
}

const handleSwitchPrimaryFromModal = async (sub: UserSubscriptionItem) => {
  await handleSetPrimary(Number(sub.id))
}

const handleRenewFromModal = (sub: UserSubscriptionItem) => {
  showDetailModal.value = false
  if (sub?.plan_id) {
    const query: Record<string, string> = {
      auto_buy: String(sub.plan_id),
      subscription_id: String(sub.id),
      mode: 'renew'
    }
    if (sub.billing_type === 'onetime') {
      query.period = 'onetime'
    }
    router.push({ path: '/plans', query })
  } else {
    router.push('/plans')
  }
}

const handleResetTrafficFromModal = async (sub: UserSubscriptionItem) => {
  if (resettingTraffic.value || !sub?.plan_id) return
  const planName = sub.plan?.name || sub.plan_name || `套餐 #${sub.plan_id}`
  const priceText = sub.plan?.reset_price !== null && sub.plan?.reset_price !== undefined
    ? `¥${(Number(sub.plan.reset_price) / 100).toFixed(2)}`
    : '以订单页为准'
  if (!window.confirm(`确认为订阅「${planName}」发起流量重置吗？费用：${priceText}，重置将清空该订阅当前已用流量。`)) {
    return
  }
  resettingTraffic.value = true
  try {
    const tradeNo = await apiClient.createOrder({
      period: 'reset_price',
      plan_id: sub.plan_id,
      subscription_id: sub.id
    })
    showDetailModal.value = false
    if (sub.plan?.reset_price === 0) {
      try {
        await apiClient.checkoutOrder(tradeNo, 0)
        message.success('流量重置成功！')
        await Promise.all([authStore.fetchUserInfo(), refreshSubscription()])
        return
      } catch {
        message.error('自动激活失败，跳转到支付页面')
      }
    }
    router.push(`/orders?trade_no=${tradeNo}`)
  } catch (error: any) {
    message.error(error?.response?.data?.message || '创建重置流量订单失败')
  } finally {
    resettingTraffic.value = false
  }
}

const openDeleteModal = (sub: UserSubscriptionItem) => {
  deletingTargetSub.value = sub
  showDeleteModal.value = true
}

const handleConfirmDeleteSub = async (payload: { subscriptionId: number; confirmText: string }) => {
  if (deletingSub.value) return
  deletingSub.value = true
  try {
    const res = await apiClient.deleteUserSubscription(payload.subscriptionId, payload.confirmText)
    showDeleteModal.value = false
    deletingTargetSub.value = null
    if (detailSubId.value === payload.subscriptionId) {
      showDetailModal.value = false
      detailSubId.value = null
    }
    if (res.deleted?.was_primary && res.promoted_primary_name) {
      message.success(`订阅已永久作废，已自动切换至「${res.promoted_primary_name}」，客户端刷新订阅即可生效`)
    } else {
      message.success('订阅已永久删除并作废')
    }
    await Promise.all([refreshSubscription(), authStore.fetchUserInfo()])
  } catch (error: any) {
    message.error(error?.response?.data?.message || '删除订阅失败')
  } finally {
    deletingSub.value = false
  }
}

// 初始化
onMounted(async () => {
  if (!authStore.isAuthenticated) {
    router.push('/login')
    return
  }
  
  await refreshSubscription()
})

// 格式化流量
const formatTraffic = (bytes: number) => {
  if (!bytes) return '0 B'
  
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let size = bytes
  let unitIndex = 0
  
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024
    unitIndex++
  }
  
  return `${size.toFixed(2)} ${units[unitIndex]}`
}

// 格式化速度
const formatSpeed = (mbps: number) => {
  // 后台存储的已经是Mbps单位，直接显示
  return `${mbps >= 10 ? mbps.toFixed(0) : mbps.toFixed(1)} Mbps`
}

// 刷新订阅信息
const refreshSubscription = async () => {
  loading.value = true
  try {
    subscribeInfo.value = await apiClient.getSubscribe()
    message.success('订阅信息已刷新')
  } catch (error) {
    message.error('获取订阅信息失败')
    console.error('获取订阅信息失败:', error)
  } finally {
    loading.value = false
  }
}



// 复制订阅链接（兼容 iOS Safari）
const copySubscribeUrl = async () => {
  if (!activeSubscribeUrl.value) return

  const ok = await copyText(activeSubscribeUrl.value)
  if (ok) {
    message.success('订阅链接已复制到剪贴板')
  } else {
    message.error('复制失败，请手动复制')
  }
}

// 重置统一订阅链接（同时轮换该账号下全部有效订阅 UUID 并作废旧链接）
const resetSubscribeUrl = async () => {
  if (resetting.value) return
  if (!window.confirm('重置订阅链接后，原统一链接及该账号下所有有效订阅已导入的旧节点都将立即失效，需在客户端重新导入新链接。确认重置吗？')) {
    return
  }
  resetting.value = true
  try {
    const newUrl = await apiClient.resetSubscribe()
    if (subscribeInfo.value) {
      subscribeInfo.value.subscribe_url = newUrl
      if (Array.isArray(subscribeInfo.value.subscriptions)) {
        subscribeInfo.value.subscriptions.forEach((s) => {
          s.subscribe_url = newUrl
        })
      }
    }
    message.success('统一订阅链接与全部有效订阅密钥已重置，请重新导入客户端')
    await refreshSubscription()
  } catch (error) {
    message.error('重置订阅链接失败')
    console.error('重置失败:', error)
  } finally {
    resetting.value = false
  }
}

// 打开订阅链接
const openSubscribeUrl = (client: string) => {
  if (!activeSubscribeUrl.value) return
  
  let url = activeSubscribeUrl.value
  
  // 根据客户端类型添加参数
  const params = new URLSearchParams()
  params.set('client', client)
  
  if (url.includes('?')) {
    url += '&' + params.toString()
  } else {
    url += '?' + params.toString()
  }
  
  window.open(url, '_blank')
}
</script>

<style scoped>
.subscription-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #f5f5f5;
}

.header {
  background: white;
  padding: 0 24px;
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 64px;
}

.multi-sub-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 12px;
}

.multi-sub-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.multi-sub-tabs {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 10px;
}

.multi-sub-tab {
  position: relative;
  overflow: hidden;
  text-align: left;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
  background: #fafafa;
  cursor: pointer;
  transition: border-color 0.18s ease, background 0.18s ease, box-shadow 0.18s ease;
}

.multi-sub-tab:hover {
  border-color: rgba(24, 160, 88, 0.55);
  box-shadow: 0 6px 16px rgba(24, 160, 88, 0.12);
}

.multi-sub-tab.is-primary {
  border-color: #18a058;
  background: rgba(24, 160, 88, 0.08);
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
  background: rgba(255, 255, 255, 0.36);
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
  background: rgba(255, 255, 255, 0.94);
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
  .history-item:hover .sub-card-inner {
    filter: blur(2.6px);
    transform: scale(0.985);
    opacity: 0.72;
  }

  .multi-sub-tab:hover .sub-card-hover-mask,
  .history-item:hover .sub-card-hover-mask {
    opacity: 1;
  }

  .multi-sub-tab:hover .sub-card-hover-pill,
  .history-item:hover .sub-card-hover-pill {
    transform: translateY(0);
  }
}

.multi-sub-tab-top {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.multi-sub-tab-name {
  font-weight: 600;
  font-size: 13px;
}

.multi-sub-tag {
  font-size: 11px;
  padding: 1px 6px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.06);
}

.multi-sub-tag.primary {
  background: rgba(24, 160, 88, 0.15);
  color: #18a058;
}

.multi-sub-tab-meta {
  font-size: 12px;
  color: #666;
  margin-top: 4px;
}

.multi-sub-history {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px dashed #e5e7eb;
}

.history-toggle-btn {
  background: none;
  border: none;
  color: #666;
  font-size: 12px;
  cursor: pointer;
  padding: 0;
}

.history-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}

.history-item {
  position: relative;
  overflow: hidden;
  display: inline-flex;
  align-items: center;
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  font-size: 12px;
  cursor: pointer;
  transition: border-color 0.18s ease;
}

.history-item:hover {
  border-color: rgba(24, 160, 88, 0.5);
}

:global(html.dark) .sub-card-hover-mask {
  background: rgba(15, 23, 42, 0.38);
}

:global(html.dark) .sub-card-hover-pill {
  background: rgba(15, 23, 42, 0.92);
  border-color: rgba(45, 212, 191, 0.45);
  color: #5eead4;
}

@media (max-width: 768px) {
  .content {
    padding: 12px !important;
  }

  .multi-sub-tabs {
    grid-template-columns: 1fr;
  }

  .history-item {
    width: 100%;
    box-sizing: border-box;
    justify-content: space-between;
  }
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
}

.content {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 24px;
}

.content :deep(.n-layout-scroll-container) {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.content-wrapper {
  width: 100%;
  max-width: 1200px;
  flex: 1;
  display: flex;
  flex-direction: column;
  margin: 0 auto;
}

.page-loading-state {
  flex: 1;
  width: 100%;
  min-height: 280px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.subscription-card,
.subscription-url-card,
.traffic-card {
  margin-bottom: 24px;
}

.plan-info {
  margin-bottom: 16px;
}

.plan-content {
  margin-top: 16px;
}

.no-plan {
  text-align: center;
  padding: 40px 0;
}

.loading-state {
  text-align: center;
  padding: 40px 0;
}

.traffic-info {
  margin-bottom: 24px;
}

.traffic-details {
  display: flex;
  justify-content: space-between;
  margin-top: 8px;
  font-size: 14px;
  color: #666;
}

.traffic-stats {
  margin-top: 16px;
}

.plan-description {
  margin-top: 16px;
}

.plan-content-html {
  font-size: 14px;
  line-height: 1.6;
  color: #666;
}

.plan-content-html ul,
.plan-content-html ol {
  margin: 8px 0;
  padding-left: 20px;
}

.plan-content-html li {
  margin: 4px 0;
}
</style>
