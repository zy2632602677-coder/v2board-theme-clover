<template>
  <Teleport to="body">
    <div v-if="show" class="ios-dialog-overlay" @click="handleOverlayClick">
    <div class="ios-dialog" @click.stop>
      <!-- 对话框头部 -->
      <div class="dialog-header">
        <div class="dialog-icon" :class="iconClass">
          <component :is="iconComponent" />
        </div>
        <h3 class="dialog-title">{{ title }}</h3>
        <p v-if="subtitle" class="dialog-subtitle">{{ subtitle }}</p>
      </div>

      <!-- 对话框内容 -->
      <div class="dialog-content">
        <!-- 插槽内容 -->
        <slot name="content">
          <div v-if="content" class="dialog-text" v-html="content"></div>
        </slot>
      </div>

      <!-- 对话框按钮 -->
      <div class="dialog-actions">
        <button
          v-if="negativeText"
          class="btn-base btn-large btn-danger dialog-btn-spacing"
          @click="handleNegative"
        >
          {{ negativeText }}
        </button>
        <button
          v-if="positiveText"
          class="btn-base btn-large btn-primary dialog-btn-spacing"
          :class="{ 'loading': loading }"
          @click="handlePositive"
        >
          {{ loading ? loadingText : positiveText }}
        </button>
      </div>
    </div>
  </div>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, h } from 'vue'

// 图标组件定义
const CheckIcon = () => h('svg', {
  width: '32',
  height: '32',
  viewBox: '0 0 24 24',
  fill: 'none'
}, [
  h('path', {
    d: 'M9 12L11 14L15 10',
    stroke: 'currentColor',
    'stroke-width': '3',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round'
  }),
  h('circle', {
    cx: '12',
    cy: '12',
    r: '9',
    stroke: 'currentColor',
    'stroke-width': '2'
  })
])

const WarningIcon = () => h('svg', {
  width: '32',
  height: '32',
  viewBox: '0 0 24 24',
  fill: 'none'
}, [
  h('path', {
    d: 'M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z',
    stroke: 'currentColor',
    'stroke-width': '2',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round'
  }),
  h('path', {
    d: 'M12 9V13',
    stroke: 'currentColor',
    'stroke-width': '2',
    'stroke-linecap': 'round'
  }),
  h('path', {
    d: 'M12 17H12.01',
    stroke: 'currentColor',
    'stroke-width': '2',
    'stroke-linecap': 'round'
  })
])

const InfoIcon = () => h('svg', {
  width: '32',
  height: '32',
  viewBox: '0 0 24 24',
  fill: 'none'
}, [
  h('circle', {
    cx: '12',
    cy: '12',
    r: '9',
    stroke: 'currentColor',
    'stroke-width': '2'
  }),
  h('path', {
    d: 'M12 16V12',
    stroke: 'currentColor',
    'stroke-width': '2',
    'stroke-linecap': 'round'
  }),
  h('path', {
    d: 'M12 8H12.01',
    stroke: 'currentColor',
    'stroke-width': '2',
    'stroke-linecap': 'round'
  })
])

const PackageIcon = () => h('svg', {
  width: '32',
  height: '32',
  viewBox: '0 0 24 24',
  fill: 'none'
}, [
  // 购物车图标
  h('circle', {
    cx: '9',
    cy: '21',
    r: '1',
    stroke: 'currentColor',
    'stroke-width': '2',
    fill: 'currentColor'
  }),
  h('circle', {
    cx: '20',
    cy: '21',
    r: '1',
    stroke: 'currentColor',
    'stroke-width': '2',
    fill: 'currentColor'
  }),
  h('path', {
    d: 'M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6',
    stroke: 'currentColor',
    'stroke-width': '2',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round'
  })
])

// Props定义
interface Props {
  show: boolean
  type?: 'success' | 'warning' | 'info' | 'purchase'
  title: string
  subtitle?: string
  content?: string
  positiveText?: string
  negativeText?: string
  loading?: boolean
  loadingText?: string
  maskClosable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  type: 'info',
  loadingText: '处理中...',
  maskClosable: true
})

// Emits定义
const emit = defineEmits<{
  'update:show': [value: boolean]
  'positive': []
  'negative': []
}>()

// 计算属性
const iconComponent = computed(() => {
  switch (props.type) {
    case 'success':
      return CheckIcon
    case 'warning':
      return WarningIcon
    case 'purchase':
      return PackageIcon
    default:
      return InfoIcon
  }
})

const iconClass = computed(() => {
  return {
    'success': props.type === 'success',
    'warning': props.type === 'warning',
    'info': props.type === 'info',
    'purchase': props.type === 'purchase'
  }
})

// 事件处理
const handleOverlayClick = () => {
  if (props.maskClosable) {
    emit('update:show', false)
  }
}

const handlePositive = () => {
  emit('positive')
}

const handleNegative = () => {
  emit('negative')
}
</script>

<style scoped>
@import '@/styles/components/buttons.scss';

/* iOS风格对话框样式 */
.ios-dialog-overlay {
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

.ios-dialog {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  max-width: 400px;
  width: 100%;
  max-height: 85vh;
  max-height: 85dvh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
  animation: dialogSlideIn 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

@keyframes dialogSlideIn {
  from {
    opacity: 0;
    transform: scale(0.9) translateY(20px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.dialog-header {
  padding: 32px 24px 20px;
  text-align: center;
  border-bottom: 1px solid rgba(142, 142, 147, 0.15);
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.8) 0%, rgba(248, 249, 250, 0.8) 100%);
}

.dialog-icon {
  width: 64px;
  height: 64px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  margin: 0 auto 16px;
  transition: all 0.2s ease;
}

.dialog-icon.success {
  background: linear-gradient(135deg, #34C759 0%, #30D158 100%);
  box-shadow: 0 4px 16px rgba(52, 199, 89, 0.3);
}

.dialog-icon.warning {
  background: linear-gradient(135deg, #FF3B30 0%, #FF6B6B 100%);
  box-shadow: 0 4px 20px rgba(255, 59, 48, 0.4);
  animation: warningPulse 2s ease-in-out infinite;
}

@keyframes warningPulse {
  0%, 100% {
    box-shadow: 0 4px 20px rgba(255, 59, 48, 0.4);
  }
  50% {
    box-shadow: 0 6px 25px rgba(255, 59, 48, 0.6);
  }
}

.dialog-icon.info {
  background: linear-gradient(135deg, #007AFF 0%, #5856D6 100%);
  box-shadow: 0 4px 16px rgba(0, 122, 255, 0.3);
}

.dialog-icon.purchase {
  background: linear-gradient(135deg, #66c9b3 0%, #84d2c1 100%);
  box-shadow: 0 4px 16px rgba(102, 201, 179, 0.3);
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
  padding: 20px 24px 24px;
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}

.dialog-text {
  font-size: 15px;
  line-height: 1.6;
  color: #1d1d1f;
  text-align: left;
  white-space: pre-line;
}

/* 优化订单信息显示 */
.dialog-text strong {
  color: #1d1d1f;
  font-weight: 600;
}

.dialog-text br + br {
  display: block;
  margin: 8px 0;
  content: "";
}

/* 订单详情样式 */
.order-detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid rgba(142, 142, 147, 0.1);
}

.order-detail-item:last-child {
  border-bottom: none;
}

.order-detail-label {
  font-size: 14px;
  color: #8e8e93;
  font-weight: 500;
}

.order-detail-value {
  font-size: 15px;
  color: #1d1d1f;
  font-weight: 600;
  text-align: right;
  max-width: 60%;
  word-break: break-all;
}

.dialog-actions {
  padding: 20px 24px 24px;
  display: flex;
  gap: 16px;
  flex-shrink: 0;
  border-top: 1px solid rgba(142, 142, 147, 0.15);
  background: rgba(248, 249, 250, 0.5);
}

/* 对话框按钮间距适配 */
.dialog-btn-spacing {
  flex: 1;
}

.dialog-btn-spacing.loading {
  opacity: 0.7;
  cursor: not-allowed;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .ios-dialog-overlay {
    height: 100vh;
    height: 100dvh;
    padding: max(16px, env(safe-area-inset-top, 16px)) 16px max(16px, env(safe-area-inset-bottom, 16px));
  }

  .ios-dialog {
    max-width: 95vw;
    max-height: 85vh;
    max-height: 85dvh;
    border-radius: 16px;
  }

  .dialog-header {
    padding: 24px 20px 16px;
  }

  .dialog-icon {
    width: 56px;
    height: 56px;
    border-radius: 14px;
  }

  .dialog-title {
    font-size: 18px;
  }

  .dialog-content {
    padding: 16px 20px 20px;
  }

  .dialog-text {
    font-size: 14px;
  }

  .dialog-actions {
    padding: 16px 20px 20px;
    gap: 12px;
  }

  .order-detail-value {
    max-width: 55%;
    font-size: 14px;
  }
}
</style>
