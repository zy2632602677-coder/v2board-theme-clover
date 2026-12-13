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
        <!-- 当前套餐信息 -->
        <n-card :title="tString('app.subscription.currentSubscription')" class="subscription-card">
          <template #header-extra>
            <n-space>
              <n-button @click="$router.push('/plans')" size="small" type="primary">
                {{ tString('app.subscription.selectPlan') }}
              </n-button>
              <n-button @click="refreshSubscription" :loading="loading" size="small">
                {{ tString('app.common.refresh') }}
              </n-button>
            </n-space>
          </template>

          <div v-if="subscribeInfo">
            <!-- 套餐信息 -->
            <div v-if="subscribeInfo.plan" class="plan-info">
              <n-descriptions :column="2" bordered>
                <n-descriptions-item :label="tString('app.purchase.planName')">
                  <n-text strong>{{ subscribeInfo.plan.name }}</n-text>
                </n-descriptions-item>
                <n-descriptions-item :label="tString('app.purchase.trafficQuota')">
                  {{ formatTraffic(subscribeInfo.plan.transfer_enable) }}
                </n-descriptions-item>
                <n-descriptions-item :label="tString('app.purchase.deviceLimit')">
                  {{ subscribeInfo.plan.device_limit || tString('app.common.unlimited') }}
                </n-descriptions-item>
                <n-descriptions-item :label="tString('app.purchase.speedLimit')">
                  {{ subscribeInfo.plan.speed_limit ? formatSpeed(subscribeInfo.plan.speed_limit) : tString('app.common.noSpeedLimit') }}
                </n-descriptions-item>
                <n-descriptions-item :label="tString('app.subscription.resetDate')">
                  {{ subscribeInfo.reset_day ? tString('app.subscription.monthlyDay', { day: subscribeInfo.reset_day }) : tString('app.dashboard.noReset') }}
                </n-descriptions-item>
                <n-descriptions-item :label="tString('app.subscription.planStatus')">
                  <n-tag :type="authStore.user?.expired_at && authStore.user.expired_at > Date.now() / 1000 ? 'success' : 'error'">
                    {{ authStore.user?.expired_at && authStore.user.expired_at > Date.now() / 1000 ? tString('app.invite.statusActive') : tString('app.dashboard.expired') }}
                  </n-tag>
                </n-descriptions-item>
              </n-descriptions>

              <!-- 套餐描述 -->
              <div v-if="subscribeInfo.plan.content" class="plan-content">
                <n-divider title-placement="left">{{ tString('app.purchase.planIntro') }}</n-divider>
                <PlanContentRenderer :content="subscribeInfo.plan.content" :plan="subscribeInfo.plan" />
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

        <!-- 订阅链接 -->
        <n-card :title="tString('app.subscription.subscribeUrl')" class="subscription-url-card" v-if="subscribeInfo?.subscribe_url">
          <template #header-extra>
            <n-space>
              <n-button @click="copySubscribeUrl" size="small" type="primary">
                {{ tString('app.common.copyLink') }}
              </n-button>
              <n-button @click="resetSubscribeUrl" :loading="resetting" size="small">
                {{ tString('app.subscription.resetLink') }}
              </n-button>
            </n-space>
          </template>

          <n-input
            :value="subscribeInfo.subscribe_url"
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
              <span>{{ tString('app.subscription.usedPrefix') }}{{ formatTraffic((authStore.user.u || 0) + (authStore.user.d || 0)) }}</span>
              <span>{{ tString('app.traffic.totalPrefix') }}{{ formatTraffic(authStore.user.transfer_enable || 0) }}</span>
            </div>
          </div>

          <n-grid :cols="3" :x-gap="12" class="traffic-stats">
            <n-grid-item>
              <n-statistic :label="tString('app.traffic.uploadTraffic')" :value="formatTraffic(authStore.user.u || 0)" />
            </n-grid-item>
            <n-grid-item>
              <n-statistic :label="tString('app.traffic.downloadTraffic')" :value="formatTraffic(authStore.user.d || 0)" />
            </n-grid-item>
            <n-grid-item>
              <n-statistic :label="tString('app.traffic.remainingTraffic')" :value="formatTraffic(remainingTraffic)" />
            </n-grid-item>
          </n-grid>
        </n-card>
        </template>
      </div>
    </n-layout-content>


  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useMessage } from '@/composables/useToast'
import { ArrowBackOutline, LogOutOutline } from '@vicons/ionicons5'
import { useAuthStore } from '@/stores/auth'
import { apiClient, type SubscribeInfo } from '@/api/client'
import PlanContentRenderer from '@/components/PlanContentRenderer.vue'
import { copyText } from '@/utils/clipboard'
import { useGlobalI18n } from '@/i18n'

const { tString } = useGlobalI18n()

const router = useRouter()
const message = useMessage()
const authStore = useAuthStore()

// 状态
const loading = ref(true)
const resetting = ref(false)
const subscribeInfo = ref<SubscribeInfo | null>(null)

// 计算属性
const trafficPercentage = computed(() => {
  if (!authStore.user?.transfer_enable) return 0
  const used = (authStore.user.u || 0) + (authStore.user.d || 0)
  return Math.min((used / authStore.user.transfer_enable) * 100, 100)
})

const trafficColor = computed(() => {
  const percentage = trafficPercentage.value
  if (percentage < 50) return '#18a058'
  if (percentage < 80) return '#f0a020'
  return '#d03050'
})

const remainingTraffic = computed(() => {
  if (!authStore.user?.transfer_enable) return 0
  const used = (authStore.user.u || 0) + (authStore.user.d || 0)
  return Math.max(authStore.user.transfer_enable - used, 0)
})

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
  if (!subscribeInfo.value?.subscribe_url) return

  const ok = await copyText(subscribeInfo.value.subscribe_url)
  if (ok) {
    message.success('订阅链接已复制到剪贴板')
  } else {
    message.error('复制失败，请手动复制')
  }
}

// 重置订阅链接
const resetSubscribeUrl = async () => {
  resetting.value = true
  try {
    const newUrl = await apiClient.resetSubscribe()
    if (subscribeInfo.value) {
      subscribeInfo.value.subscribe_url = newUrl
    }
    message.success('订阅链接已重置')
  } catch (error) {
    message.error('重置订阅链接失败')
    console.error('重置失败:', error)
  } finally {
    resetting.value = false
  }
}

// 打开订阅链接
const openSubscribeUrl = (client: string) => {
  if (!subscribeInfo.value?.subscribe_url) return
  
  let url = subscribeInfo.value.subscribe_url
  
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
