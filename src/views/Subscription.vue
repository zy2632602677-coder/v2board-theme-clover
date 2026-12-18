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
        <!-- 多订阅切换栏 -->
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
                v-if="selectedSub && selectedSub.is_active && !selectedSub.is_primary"
                size="small"
                type="primary"
                :loading="settingPrimary"
                @click="handleSetPrimary(selectedSub.id)"
              >
                切换为此订阅
              </n-button>
              <n-button
                v-if="selectedSub"
                size="small"
                type="error"
                secondary
                @click="openDeleteModal(selectedSub)"
              >
                删除订阅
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
          <div class="multi-sub-tabs">
            <button
              v-for="(sub, idx) in activeSubscriptions"
              :key="sub.id"
              type="button"
              class="multi-sub-tab"
              :class="{ 'is-selected': selectedSub?.id === sub.id }"
              @click="selectSub(sub)"
            >
              <div class="multi-sub-tab-top">
                <span class="multi-sub-tab-name">订阅 {{ idx + 1 }} · {{ sub.plan?.name || sub.plan_name || ('套餐 #' + sub.plan_id) }}</span>
                <span v-if="sub.is_primary" class="multi-sub-tag primary">生效中</span>
                <span class="multi-sub-tag">{{ sub.billing_type === 'onetime' ? '一次性' : '周期' }}</span>
              </div>
              <div class="multi-sub-tab-meta">
                剩余 {{ formatTraffic(Math.max(0, (sub.transfer_enable || 0) - ((sub.u || 0) + (sub.d || 0)))) }}
                · {{ sub.billing_type === 'onetime' ? '长期有效' : formatExpireDate(sub.expired_at) }}
              </div>
            </button>
          </div>
          <div v-if="historicalSubscriptions.length > 0" class="multi-sub-history">
            <button type="button" class="history-toggle-btn" @click="showHistory = !showHistory">
              {{ showHistory ? '收起历史订阅' : `查看历史已过期/已耗尽订阅 (${historicalSubscriptions.length})` }}
            </button>
            <div v-if="showHistory" class="history-list">
              <div
                v-for="sub in historicalSubscriptions"
                :key="sub.id"
                class="history-item"
                :class="{ 'is-selected': selectedSub?.id === sub.id }"
                @click="selectSub(sub)"
              >
                <span>{{ sub.plan?.name || sub.plan_name || ('套餐 #' + sub.plan_id) }}</span>
                <n-tag size="small" :type="sub.status === 'exhausted' ? 'error' : 'warning'">
                  {{ sub.status === 'exhausted' ? '已耗尽' : '已过期' }}
                </n-tag>
              </div>
            </div>
          </div>
        </n-card>

        <!-- 当前套餐信息 -->
        <n-card :title="tString('app.subscription.currentSubscription')" class="subscription-card">
          <template #header-extra>
            <n-space>
              <n-button
                v-if="activePlan"
                @click="$router.push(`/plans?auto_buy=${activePlan.id}`)"
                size="small"
                type="primary"
              >
                续费当前订阅
              </n-button>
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
                  <n-tag v-if="selectedSub?.is_primary" type="success" size="small" style="margin-left: 8px;">当前下发中</n-tag>
                  <n-tag v-else-if="selectedSub?.is_active" type="warning" size="small" style="margin-left: 8px;">预览中（未下发）</n-tag>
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
                  {{ activeResetDay ? tString('app.subscription.monthlyDay', { day: activeResetDay }) : tString('app.dashboard.noReset') }}
                </n-descriptions-item>
                <n-descriptions-item :label="tString('app.subscription.planStatus')">
                  <n-tag :type="isActiveSubValid ? 'success' : 'error'">
                    {{ isActiveSubValid ? tString('app.invite.statusActive') : (selectedSub?.status === 'exhausted' ? '已耗尽' : tString('app.dashboard.expired')) }}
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
            v-if="selectedSub && primarySub && selectedSub.id !== primarySub.id && selectedSub.is_active"
            type="warning"
            :bordered="false"
            style="margin-bottom: 12px;"
          >
            您正在预览「{{ selectedSubName }}」，当前统一订阅链接实际下发的是「{{ primarySubName }}」。如需切换下发，请点击上方「切换为此订阅」，再在客户端点一次刷新即可（无需重新复制链接）。
          </n-alert>
          <n-alert
            v-else-if="primarySub"
            type="info"
            :bordered="false"
            style="margin-bottom: 12px;"
          >
            全账号统一仅需导入此一条订阅链接；在控制台切换订阅后，客户端点一次「更新订阅」即自动下发新订阅节点，无需重新复制。
          </n-alert>

          <n-input
            :value="activeSubscribeUrl"
            readonly
            type="textarea"
            :autosize="{ minRows: 2, maxRows: 4 }"
            :placeholder="tString('app.subscription.subscribeUrl')"
          />

          <n-divider title-placement="left">{{ tString('app.subscription.clientConfig') }}</n-divider>
          
          <n-grid :cols="2" :x-gap="12" :y-gap="12" responsive="screen">
            <n-grid-item>
              <n-card size="small" :title="tString('app.dashboard.universalSubscribe')">
                <n-space vertical>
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
import { copyText } from '@/utils/clipboard'
import { useGlobalI18n } from '@/i18n'

const { tString } = useGlobalI18n()

const router = useRouter()
const message = useMessage()
const authStore = useAuthStore()

// 状态
const loading = ref(true)
const resetting = ref(false)
const settingPrimary = ref(false)
const deletingSub = ref(false)
const showDeleteModal = ref(false)
const deletingTargetSub = ref<UserSubscriptionItem | null>(null)
const showHistory = ref(false)
const subscribeInfo = ref<SubscribeInfo | null>(null)
const selectedSubId = ref<number | null>(null)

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

const selectedSub = computed<UserSubscriptionItem | null>(() => {
  if (!allSubscriptions.value.length) return null
  if (selectedSubId.value) {
    const found = allSubscriptions.value.find(s => s.id === selectedSubId.value)
    if (found) return found
  }
  return activeSubscriptions.value.find(s => s.is_primary)
    || activeSubscriptions.value[0]
    || allSubscriptions.value[0]
})
const selectedSubName = computed(() => {
  const s = selectedSub.value
  if (!s) return ''
  return s.plan?.name || s.plan_name || `套餐 #${s.plan_id}`
})

const activePlan = computed(() => selectedSub.value?.plan ?? subscribeInfo.value?.plan ?? null)
const activeUpload = computed(() => selectedSub.value ? (selectedSub.value.u || 0) : (subscribeInfo.value?.u ?? authStore.user?.u ?? 0))
const activeDownload = computed(() => selectedSub.value ? (selectedSub.value.d || 0) : (subscribeInfo.value?.d ?? authStore.user?.d ?? 0))
const activeTransferEnable = computed(() => selectedSub.value ? (selectedSub.value.transfer_enable || 0) : (subscribeInfo.value?.transfer_enable ?? authStore.user?.transfer_enable ?? 0))
const activeDeviceLimit = computed(() => selectedSub.value ? (selectedSub.value.device_limit ?? selectedSub.value.plan?.device_limit ?? null) : (subscribeInfo.value?.plan?.device_limit ?? null))
const activeSpeedLimit = computed(() => selectedSub.value ? (selectedSub.value.speed_limit ?? selectedSub.value.plan?.speed_limit ?? null) : (subscribeInfo.value?.plan?.speed_limit ?? null))
const activeResetDay = computed(() => selectedSub.value ? selectedSub.value.reset_day : (subscribeInfo.value?.reset_day ?? null))
const activeSubscribeUrl = computed(() => subscribeInfo.value?.subscribe_url || primarySub.value?.subscribe_url || selectedSub.value?.subscribe_url || '')
const isActiveSubValid = computed(() => {
  if (selectedSub.value) return Boolean(selectedSub.value.is_active)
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

const selectSub = (sub: UserSubscriptionItem) => {
  selectedSubId.value = sub.id
}

const handleSetPrimary = async (subId: number) => {
  settingPrimary.value = true
  try {
    await apiClient.setPrimarySubscription(subId)
    message.success('已切换为当前生效订阅！客户端刷新订阅即可自动下发新节点，无需重新复制链接')
    await Promise.all([refreshSubscription(), authStore.fetchUserInfo()])
  } catch (error: any) {
    message.error(error?.response?.data?.message || '切换当前订阅失败')
  } finally {
    settingPrimary.value = false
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
    selectedSubId.value = res.promoted_primary_id ?? null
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
  text-align: left;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
  background: #fafafa;
  cursor: pointer;
  transition: border-color 0.15s ease, background 0.15s ease;
}

.multi-sub-tab.is-selected {
  border-color: #18a058;
  background: rgba(24, 160, 88, 0.08);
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
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  font-size: 12px;
  cursor: pointer;
}

.history-item.is-selected {
  border-color: #f0a020;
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
