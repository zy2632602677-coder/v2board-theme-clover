<template>
  <Teleport to="body">
    <div v-if="show" class="v2b-subscription-overlay" @click="handleOverlayClick">
      <div class="v2b-subscription-modal" @click.stop>
      <!-- 对话框头部 -->
      <div class="dialog-header">
        <div class="dialog-icon">
          <img v-if="clientIcon" :src="clientIcon" :alt="title" class="client-icon" />
          <svg v-else width="32" height="32" viewBox="0 0 1000 1000" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M951.4799 920.1581l0.1989-19.8945c0-472.4627-383.0224-855.469-855.5049-855.469l-19.8953 0.1989v139.06271547890532c406.5584 0 736.1318 329.5656 736.1318 736.1009H951.479858809797zM632.9544 920.1581l0.3967-19.8945c0-296.6659-240.498-537.1548-537.1774-537.1548l-19.8953 0.3967v138.86484963194954c230.7492 0 417.8053 187.0472 417.8053 417.7877H632.9544409755396zM76.2795 800.7881c0 65.9293 53.443 119.3701 119.3721 119.3701 65.9321 0 119.3721-53.4408 119.3721-119.3701 0-65.9203-53.44-119.3641-119.3721-119.3641C129.7225 681.423 76.2795 734.8678 76.2795 800.7881z" fill="#88C152"/>
          </svg>
        </div>
        <h3 class="dialog-title">{{ title }}</h3>
        <p class="dialog-subtitle">{{ subtitle }}</p>
      </div>

      <!-- 对话框内容 -->
      <div class="dialog-content">
        <!-- Xboard SubscribeExpire 未导入倒计时 & 导入后更新策略提示 -->
        <div v-if="expireMeta" class="expire-notice">
          <div class="expire-notice-row">
            <span class="expire-badge">{{ expireMeta.single_use ? '仅限导入一次' : '导入后可自动更新' }}</span>
            <span class="expire-countdown">{{ expireStatusText }}</span>
            <button type="button" class="expire-refresh-btn" :disabled="refreshing" @click="emit('refresh')">
              {{ refreshing ? '刷新中…' : '换新链接' }}
            </button>
          </div>
          <p class="expire-desc">
            {{ expireDescText }}
          </p>
        </div>

        <!-- 普通模式内容 -->
        <div v-if="mode === 'normal'">
          <!-- 复制订阅链接按钮 -->
          <div class="subscription-copy-section">
            <AppButton
              variant="primary"
              size="lg"
              :loading="refreshing"
              :disabled="refreshing || !subscriptionUrl"
              @click="copySubscriptionUrl"
            >
              <template #icon>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19,21H8V7H19M19,5H8A2,2 0 0,0 6,7V21A2,2 0 0,0 8,23H19A2,2 0 0,0 21,21V7A2,2 0 0,0 19,5M16,1H4A2,2 0 0,0 2,3V17H4V3H16V1Z"/>
                </svg>
              </template>
              {{ refreshing ? '刷新链接中…' : tString('app.subscription.copyUrl') }}
            </AppButton>
          </div>

          <!-- 校园网/受限网络环境自动兼容提示 -->
          <div class="dialog-campus-notice" role="note">
            <svg class="dialog-campus-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
            <span>{{ campusNetNoticeText }}</span>
          </div>

          <!-- 二维码区域 -->
          <div class="qrcode-section">
            <div class="qrcode-label">{{ tString('app.subscription.scanQr') }}</div>
            <div class="qrcode-container">
              <canvas ref="qrcodeCanvas" class="qrcode-canvas"></canvas>
            </div>
            <div class="qrcode-tip">{{ tString('app.subscription.scanQrDesc') }}</div>
          </div>

          <!-- 一键导入区域 -->
          <div class="import-section" v-if="supportedClients.length > 0">
            <div class="import-header">
              <div class="import-label">{{ tString('app.subscription.oneClickImport') }}</div>
              <div class="import-tip">{{ tString('app.subscription.oneClickDesc') }}</div>
            </div>
            <div class="import-buttons">
              <AppButton
                v-for="client in supportedClients"
                :key="client.name"
                variant="secondary"
                size="md"
                :disabled="refreshing || !subscriptionUrl"
                :title="tString('app.subscription.importToClient', { client: client.name })"
                @click="importToClient(client)"
              >
                <img :src="client.img" :alt="client.name" class="import-icon" />
                <span>{{ tString('app.subscription.importBtn', { client: client.name }) }}</span>
              </AppButton>
            </div>
          </div>
        </div>

        <!-- 手动导入模式内容 -->
        <div v-else-if="mode === 'manual'" class="manual-import-content">
          <!-- 导入说明 -->
          <div class="manual-instructions">
            <div class="instructions-label">{{ tString('app.subscription.importSteps') }}</div>
            <div class="instructions-text">{{ manualInstructions }}</div>
          </div>

          <!-- 复制订阅链接按钮 -->
          <div class="subscription-copy-section">
            <AppButton
              variant="primary"
              size="lg"
              :loading="refreshing"
              :disabled="refreshing || !subscriptionUrl"
              @click="copySubscriptionUrl"
            >
              <template #icon>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19,21H8V7H19M19,5H8A2,2 0 0,0 6,7V21A2,2 0 0,0 8,23H19A2,2 0 0,0 21,21V7A2,2 0 0,0 19,5M16,1H4A2,2 0 0,0 2,3V17H4V3H16V1Z"/>
                </svg>
              </template>
              {{ refreshing ? '刷新链接中…' : tString('app.subscription.copyUrl') }}
            </AppButton>
          </div>

          <!-- 校园网/受限网络环境自动兼容提示 -->
          <div class="dialog-campus-notice" role="note">
            <svg class="dialog-campus-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
            <span>{{ campusNetNoticeText }}</span>
          </div>

          <!-- 订阅链接显示 -->
          <div class="subscription-url-display">
            <div class="url-label">{{ tString('app.subscription.subscribeUrl') }}</div>
            <div class="url-text">{{ subscriptionUrl }}</div>
          </div>
        </div>
      </div>

      <!-- 对话框按钮 -->
      <div class="dialog-actions">
        <AppButton variant="secondary" size="md" @click="handleClose">
          {{ tString('app.common.close') }}
        </AppButton>
      </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch, nextTick, onMounted, onUnmounted, computed, Teleport } from 'vue'
import QRCode from 'qrcode'
import AppButton from '@/components/ui/AppButton.vue'
import { useGlobalI18n } from '@/i18n'
import type { SubscribeInfo } from '@/api/client'

const { tString, currentLocale } = useGlobalI18n()

const campusNetNoticeText = computed(() =>
  currentLocale.value === 'en-US'
    ? 'On campus or restricted networks, please download the official client — it automatically detects your network environment and adapts compatibility to prevent connection issues.'
    : '在校园网/受限网络下使用请下载官方客户端，内部会检测网络环境后自动兼容，防止网络不可用的情况。'
)

// Props定义
interface Props {
  show: boolean
  title: string
  subtitle?: string
  subscriptionUrl: string
  supportedClients?: any[]
  maskClosable?: boolean
  mode?: 'normal' | 'manual'
  manualInstructions?: string
  clientIcon?: string
  subscribeExpire?: SubscribeInfo['subscribe_expire']
  refreshing?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  subtitle: '',
  supportedClients: () => [],
  maskClosable: true,
  mode: 'normal',
  manualInstructions: '',
  clientIcon: '',
  refreshing: false
})

// Emits定义
const emit = defineEmits<{
  'update:show': [value: boolean]
  'copy': [url: string]
  'import': [client: any, url: string]
  'refresh': []
}>()

// SubscribeExpire 倒计时状态
const nowSec = ref(Math.floor(Date.now() / 1000))
let expireTimer: ReturnType<typeof setInterval> | null = null
const lastAutoRefreshedExp = ref<number>(0)

const expireMeta = computed(() => {
  const m = props.subscribeExpire
  return m && m.expires_at ? m : null
})

const unusedMinutes = computed(() => {
  const m = expireMeta.value
  return Number(m?.unused_minutes || m?.minutes || 5)
})

const idleHours = computed(() => {
  const m = expireMeta.value
  return m?.idle_hours != null ? Number(m.idle_hours) : 24
})

const expireStatusText = computed(() => {
  if (!expireMeta.value?.expires_at) return ''
  const rem = Math.max(0, Number(expireMeta.value.expires_at) - nowSec.value)
  if (rem <= 0) return '链接已过期，正在刷新…'
  if (rem >= 3600) {
    const h = Math.floor(rem / 3600)
    const m = Math.floor((rem % 3600) / 60)
    return `未导入剩余 ${h}小时${m > 0 ? m + '分' : ''}`
  }
  const mm = String(Math.floor(rem / 60)).padStart(2, '0')
  const ss = String(rem % 60).padStart(2, '0')
  return `未导入剩余 ${mm}:${ss}`
})

const expireDescText = computed(() => {
  const m = expireMeta.value
  if (!m) return ''
  if (m.single_use) {
    return `请在 ${unusedMinutes.value} 分钟内完成导入，用过一次即失效；如需再次导入请点击「换新链接」。`
  }
  if (idleHours.value > 0) {
    return `请在 ${unusedMinutes.value} 分钟内完成导入，超时未导入自动作废；导入后客户端可自动更新，超过 ${idleHours.value} 小时未更新将失效。`
  }
  return `请在 ${unusedMinutes.value} 分钟内完成导入，超时未导入自动作废；导入后客户端可持续自动更新。`
})

// 响应式数据
const qrcodeCanvas = ref<HTMLCanvasElement>()

// 生成二维码
const generateQRCode = async () => {
  if (!qrcodeCanvas.value || !props.subscriptionUrl) return
  
  try {
    await QRCode.toCanvas(qrcodeCanvas.value, props.subscriptionUrl, {
      width: 200,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    })
  } catch (error) {
    console.error('生成二维码失败:', error)
  }
}

// 监听订阅链接变化
watch(() => props.subscriptionUrl, () => {
  if (props.show) {
    nextTick(() => {
      generateQRCode()
    })
  }
})



// 事件处理
const handleOverlayClick = () => {
  if (props.maskClosable) {
    emit('update:show', false)
  }
}

const handleClose = () => {
  emit('update:show', false)
}

const copySubscriptionUrl = () => {
  if (props.refreshing || !props.subscriptionUrl) return
  emit('copy', props.subscriptionUrl)
}

const importToClient = (client: any) => {
  if (props.refreshing || !props.subscriptionUrl) return
  emit('import', client, props.subscriptionUrl)
}

// 监听显示状态变化
watch(() => props.show, (newShow) => {
  if (expireTimer) { clearInterval(expireTimer); expireTimer = null }
  if (newShow) {
    nowSec.value = Math.floor(Date.now() / 1000)
    expireTimer = setInterval(() => {
      nowSec.value = Math.floor(Date.now() / 1000)
      const exp = Number(expireMeta.value?.expires_at || 0)
      if (exp > 0 && nowSec.value >= exp && !props.refreshing && lastAutoRefreshedExp.value !== exp) {
        lastAutoRefreshedExp.value = exp
        emit('refresh')
      }
    }, 1000)
    nextTick(() => {
      generateQRCode()
    })
  }
}, { immediate: true })

onUnmounted(() => {
  if (expireTimer) clearInterval(expireTimer)
})

// 组件挂载时生成二维码
onMounted(() => {
  if (props.show) {
    nextTick(() => {
      generateQRCode()
    })
  }
})
</script>

<style scoped>
@import '@/styles/components/buttons.scss';

/* V2B订阅对话框样式 - 使用Teleport到body，确保正确定位 */
.v2b-subscription-overlay {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  width: 100% !important;
  height: 100vh !important;
  height: 100dvh !important;
  background: rgba(0, 0, 0, 0.4) !important;
  z-index: 99999 !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  padding: max(16px, env(safe-area-inset-top, 16px)) 20px max(16px, env(safe-area-inset-bottom, 16px)) !important;
  overscroll-behavior: contain !important;
  /* 强制覆盖任何可能的父级定位影响 */
  transform: none !important;
  margin: 0 !important;
  inset: 0 !important;
  box-sizing: border-box !important;
  /* 确保相对于视口定位，不受任何父级影响 */
  contain: layout style paint !important;
  /* Teleport到body后，确保定位基准正确 */
  isolation: isolate !important;
}

.v2b-subscription-modal {
  background: rgba(255, 255, 255, 0.97) !important;
  border-radius: 20px !important;
  border: 1px solid rgba(255, 255, 255, 0.2) !important;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3) !important;
  max-width: 480px !important;
  width: 100% !important;
  max-height: 86vh !important;
  max-height: 86dvh !important;
  display: flex !important;
  flex-direction: column !important;
  overflow: hidden !important;
  position: relative !important;
  transform-origin: center center !important;
  transform: none !important;
}

@keyframes v2bDialogSlideIn {
  from {
    opacity: 0;
    transform: scale(0.9);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.dialog-header {
  padding: 32px 24px 24px;
  text-align: center;
  border-bottom: 1px solid rgba(142, 142, 147, 0.2);
  /* 确保头部不会移动 */
  transform: none !important;
  position: relative !important;
}

.dialog-icon {
  width: 64px;
  height: 64px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
  background: white;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  /* 确保图标不会移动 */
  transform: none !important;
  position: relative !important;
}

.client-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  object-fit: cover;
  /* 禁止右键保存和拖拽 */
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
  /* 确保客户端图标不会移动 */
  transform: none !important;
  position: static !important;
}

/* 禁止对话框中的所有图标被右键保存或拖拽 */
.dialog-icon svg,
.dialog-icon img {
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
  /* 确保SVG和图片图标不会移动 */
  transform: none !important;
  position: static !important;
}

.dialog-title {
  margin: 0 0 8px 0;
  font-size: 20px;
  font-weight: 700;
  color: #1d1d1f;
}

.dialog-subtitle {
  margin: 0;
  font-size: 14px;
  color: #8e8e93;
  font-weight: 500;
}

.dialog-content {
  padding: 24px;
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}

.expire-notice {
  margin-bottom: 16px;
  padding: 10px 12px;
  border-radius: 12px;
  background: rgba(102, 201, 179, 0.1);
  border: 1px solid rgba(102, 201, 179, 0.28);
}

.expire-notice-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12.5px;
}

.expire-badge {
  padding: 2px 7px;
  border-radius: 999px;
  background: #43b39c;
  color: #fff;
  font-weight: 600;
  font-size: 11px;
}

.expire-countdown {
  flex: 1;
  color: #1f6b5b;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.expire-refresh-btn {
  border: 1px solid rgba(67, 179, 156, 0.45);
  background: #fff;
  color: #1f8a75;
  border-radius: 8px;
  padding: 3px 9px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
}

.expire-refresh-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.expire-desc {
  margin: 6px 0 0;
  font-size: 12px;
  color: #64748b;
  line-height: 1.4;
}

/* 复制订阅链接区域 */
.subscription-copy-section {
  margin-bottom: 24px;
  display: flex;
  justify-content: center;
}

.copy-subscription-button {
  padding: 14px 24px;
  background: linear-gradient(135deg, #007AFF 0%, #5856D6 100%);
  border: none;
  border-radius: 12px;
  color: white;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(0, 122, 255, 0.3);
}

.copy-subscription-button:hover {
  background: linear-gradient(135deg, #0056CC 0%, #4C44D6 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 122, 255, 0.4);
}

.copy-subscription-button:active {
  transform: translateY(0);
  box-shadow: 0 2px 8px rgba(0, 122, 255, 0.3);
}

/* 二维码区域 */
.qrcode-section {
  margin-bottom: 24px;
  text-align: center;
}

.qrcode-label {
  font-size: 14px;
  font-weight: 600;
  color: #1d1d1f;
  margin-bottom: 12px;
}

.qrcode-container {
  display: flex;
  justify-content: center;
  margin-bottom: 8px;
  /* 确保二维码容器不会移动 */
  transform: none !important;
  position: relative !important;
}

.qrcode-canvas {
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  /* 确保二维码画布不会移动 */
  transform: none !important;
  position: static !important;
}

.qrcode-tip {
  font-size: 12px;
  color: #8e8e93;
}

/* 一键导入区域 */
.import-section {
  margin-bottom: 8px;
}

.import-header {
  text-align: center;
  margin-bottom: 16px;
}

.import-label {
  font-size: 14px;
  font-weight: 600;
  color: #1d1d1f;
  margin-bottom: 6px;
}

.import-tip {
  font-size: 12px;
  color: #8e8e93;
  line-height: 1.4;
}

.import-buttons {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: center;
}

.import-button {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  background: rgba(142, 142, 147, 0.1);
  border: 1px solid rgba(142, 142, 147, 0.2);
  border-radius: 8px;
  font-size: 12px;
  color: #1d1d1f;
  cursor: pointer;
  transition: all 0.2s ease;
}

.import-button:hover {
  background: rgba(142, 142, 147, 0.15);
  border-color: rgba(142, 142, 147, 0.3);
}

.import-icon {
  width: 16px;
  height: 16px;
  border-radius: 4px;
  object-fit: cover;
  /* 禁止右键保存和拖拽 */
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

.dialog-actions {
  padding: 24px;
  display: flex;
  justify-content: center;
  border-top: 1px solid rgba(142, 142, 147, 0.2);
}

.dialog-btn {
  padding: 14px 32px;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid;
}

.dialog-btn.secondary {
  background: rgba(142, 142, 147, 0.1);
  border-color: rgba(142, 142, 147, 0.2);
  color: #8e8e93;
}

.dialog-btn.secondary:hover {
  background: rgba(142, 142, 147, 0.15);
  border-color: rgba(142, 142, 147, 0.3);
}

/* 手动导入模式样式 */
.manual-import-content {
  padding: 8px 0;
}

.manual-instructions {
  margin-bottom: 24px;
}

.instructions-label {
  font-size: 14px;
  font-weight: 600;
  color: #1d1d1f;
  margin-bottom: 12px;
}

.instructions-text {
  font-size: 14px;
  color: #1d1d1f;
  line-height: 1.6;
  white-space: pre-line;
  background: rgba(142, 142, 147, 0.05);
  padding: 16px;
  border-radius: 12px;
  border: 1px solid rgba(142, 142, 147, 0.2);
}

.subscription-url-display {
  margin-top: 24px;
}

.url-label {
  font-size: 14px;
  font-weight: 600;
  color: #1d1d1f;
  margin-bottom: 8px;
}

.url-text {
  font-size: 12px;
  color: #8e8e93;
  background: rgba(142, 142, 147, 0.05);
  padding: 12px;
  border-radius: 8px;
  border: 1px solid rgba(142, 142, 147, 0.2);
  word-break: break-all;
  line-height: 1.4;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .v2b-subscription-overlay {
    padding: max(14px, env(safe-area-inset-top, 14px)) 12px max(14px, env(safe-area-inset-bottom, 14px)) !important;
    align-items: center !important;
    justify-content: center !important;
    position: fixed !important;
    inset: 0 !important;
    width: 100% !important;
    height: 100vh !important;
    height: 100dvh !important;
    z-index: 99999 !important;
    display: flex !important;
    transform: none !important;
    margin: 0 !important;
    overscroll-behavior: contain !important;
    contain: layout style paint !important;
    isolation: isolate !important;
  }

  .v2b-subscription-modal {
    max-width: 94vw !important;
    max-height: 86vh !important;
    max-height: 86dvh !important;
    margin: 0 !important;
    position: relative !important;
    transform: none !important;
    transform-origin: center center !important;
  }

  .dialog-header {
    padding: 20px 18px 16px;
    flex-shrink: 0;
  }

  .dialog-content {
    padding: 18px;
  }

  .url-input-group {
    flex-direction: column;
  }

  .import-buttons {
    justify-content: center;
  }

  .dialog-actions {
    padding: 14px 18px;
    flex-shrink: 0;
  }
}

/* 深色模式适配 */
:global(html.dark) .v2b-subscription-modal {
  background: #131c26 !important;
  border-color: rgba(148, 163, 184, 0.16) !important;
  color: #e2e8f0;
}

:global(html.dark) .dialog-header,
:global(html.dark) .dialog-actions {
  border-color: rgba(148, 163, 184, 0.14);
}

:global(html.dark) .dialog-title,
:global(html.dark) .qrcode-label,
:global(html.dark) .import-label,
:global(html.dark) .instructions-label,
:global(html.dark) .url-label {
  color: #f8fafc;
}

:global(html.dark) .dialog-subtitle,
:global(html.dark) .qrcode-tip,
:global(html.dark) .import-tip,
:global(html.dark) .expire-desc {
  color: #94a3b8;
}

:global(html.dark) .instructions-text,
:global(html.dark) .url-text {
  background: rgba(15, 23, 42, 0.6);
  border-color: rgba(148, 163, 184, 0.18);
  color: #cbd5e1;
}

.dialog-campus-notice {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin: 0 0 14px;
  padding: 8px 11px;
  border-radius: 10px;
  background: rgba(13, 148, 136, 0.07);
  border: 1px solid rgba(13, 148, 136, 0.18);
  color: #0f766e;
  font-size: 11.5px;
  line-height: 1.5;
  text-align: left;
}

.dialog-campus-icon {
  flex-shrink: 0;
  margin-top: 2px;
  color: #0d9488;
}

:global(html.dark) .dialog-campus-notice {
  background: rgba(20, 184, 166, 0.11);
  border-color: rgba(45, 212, 191, 0.24);
  color: #99f6e4;
}

:global(html.dark) .dialog-campus-icon {
  color: #2dd4bf;
}
</style>
