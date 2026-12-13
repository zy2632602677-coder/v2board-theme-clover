<template>
  <Teleport to="body">
    <Transition name="desktop-modal-fade" :duration="{ enter: 180, leave: 150 }">
      <div v-if="show" class="desktop-modal-overlay" @click="handleOverlayClick">
        <div
          class="desktop-modal"
          :class="modalClass"
          :style="modalStyle"
          role="dialog"
          aria-modal="true"
          :aria-label="title || 'Dialog'"
          @click.stop
        >
          <!-- 标题区域 -->
          <div v-if="title || showCloseButton" class="modal-header">
            <h3 v-if="title" class="modal-title">{{ title }}</h3>
            <AppButton
              v-if="showCloseButton"
              variant="ghost"
              size="icon"
              aria-label="Close"
              @click="handleClose"
            >
              <X :size="17" :stroke-width="1.9" />
            </AppButton>
          </div>

          <!-- 内容区域 -->
          <div class="modal-content" :class="contentClass">
            <slot></slot>
          </div>

          <!-- 底部按钮区域 -->
          <div v-if="$slots.footer" class="modal-footer">
            <slot name="footer"></slot>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, watch, onUnmounted, type CSSProperties } from 'vue'
import { X } from 'lucide-vue-next'
import { useIOSDialog } from '@/composables/useIOSDialog'
import AppButton from '@/components/ui/AppButton.vue'

// Props
interface Props {
  show: boolean
  title?: string
  showCloseButton?: boolean
  maskClosable?: boolean
  width?: string | number
  maxWidth?: string | number
  height?: string | number
  maxHeight?: string | number
  contentClass?: string
}

const props = withDefaults(defineProps<Props>(), {
  showCloseButton: false,
  maskClosable: true,
  maxWidth: 'calc(100vw - 32px)',
  maxHeight: '90dvh'
})

// Emits
const emit = defineEmits<{
  'update:show': [value: boolean]
  'close': []
}>()

// 获取IOSDialog实例
const iosDialog = useIOSDialog()

// 规范化尺寸值（支持数字自动补 px）
const normalizeSize = (val?: string | number, fallback = 'auto') => {
  if (val === undefined || val === null || val === '') return fallback
  return typeof val === 'number' ? `${val}px` : val
}

// 使用内联样式直接绑定尺寸，避免 <Teleport> 根节点导致 CSS v-bind() 变量失效
const modalStyle = computed<CSSProperties>(() => {
  const style: CSSProperties = {
    maxWidth: normalizeSize(props.maxWidth, 'calc(100vw - 32px)'),
    maxHeight: normalizeSize(props.maxHeight, '90vh')
  }
  if (props.width !== undefined && props.width !== null && props.width !== '') {
    const normalizedWidth = normalizeSize(props.width)
    style.width = normalizedWidth
    // 若调用方只传了 width 未传 maxWidth，确保小屏下仍不溢出视口
    if (props.maxWidth === 'calc(100vw - 32px)') {
      style.maxWidth = 'calc(100vw - 32px)'
    }
  }
  if (props.height !== undefined && props.height !== null && props.height !== '') {
    style.height = normalizeSize(props.height)
  }
  return style
})

// 支持 Esc 关闭
const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && props.show && props.maskClosable) {
    handleClose()
  }
}

watch(() => props.show, (newShow) => {
  if (newShow) {
    iosDialog.closeAll()
    window.addEventListener('keydown', handleKeydown)
  } else {
    window.removeEventListener('keydown', handleKeydown)
  }
}, { immediate: true })

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})

const modalClass = computed(() => ({}))

const handleOverlayClick = () => {
  if (props.maskClosable && props.show) {
    handleClose()
  }
}

const handleClose = () => {
  if (!props.show) return
  emit('update:show', false)
  emit('close')
}
</script>

<style scoped>
/* ============================================================
 * Clover 通用桌面弹窗容器（与 NoticeDetailModal 统一视觉语言）
 * ============================================================ */
.desktop-modal-overlay {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100vh;
  height: 100dvh;
  background: rgba(15, 23, 42, 0.42);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: max(16px, env(safe-area-inset-top, 16px)) 16px max(16px, env(safe-area-inset-bottom, 16px));
  z-index: 1000;
  overscroll-behavior: contain;
  box-sizing: border-box;
}

.desktop-modal {
  background: #ffffff;
  border-radius: 16px;
  border: 1px solid rgba(15, 23, 42, 0.09);
  box-shadow:
    0 24px 56px -12px rgba(15, 23, 42, 0.18),
    0 6px 16px -4px rgba(15, 23, 42, 0.08);
  position: relative;
  margin: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  color: #1e293b;
  box-sizing: border-box;
}

/* 进出场过渡：内层时长严格 <= 外层且不叠加双层 opacity，避免关闭末帧闪烁/重影 */
.desktop-modal-fade-enter-active {
  transition: opacity 0.18s ease;
}

.desktop-modal-fade-leave-active {
  transition: opacity 0.15s ease;
  pointer-events: none;
}

.desktop-modal-fade-enter-active .desktop-modal {
  transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1);
  will-change: transform;
}

.desktop-modal-fade-leave-active .desktop-modal {
  transition: transform 0.14s ease;
  will-change: transform;
}

.desktop-modal-fade-enter-from,
.desktop-modal-fade-leave-to {
  opacity: 0;
}

.desktop-modal-fade-enter-from .desktop-modal {
  transform: translateY(8px) scale(0.985);
}

.desktop-modal-fade-leave-to .desktop-modal {
  transform: translateY(4px) scale(0.99);
}

/* 标题区域 */
.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 18px 16px 24px;
  border-bottom: 1px solid #eef2f1;
  flex-shrink: 0;
  background: #ffffff;
}

.modal-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #0f172a;
  letter-spacing: -0.015em;
  line-height: 1.3;
}

/* 内容区域 */
.modal-content {
  flex: 1;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  min-height: 0;
  padding: 20px 24px;
}

/* 底部区域 */
.modal-footer {
  padding: 14px 24px 16px;
  flex-shrink: 0;
  border-top: 1px solid #eef2f1;
  background: #fbfcfc;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 10px;
}

/* 深色模式适配 */
:global(html.dark) .desktop-modal-overlay {
  background: rgba(4, 9, 16, 0.65);
}

:global(html.dark) .desktop-modal {
  background: #131c26;
  border-color: rgba(148, 163, 184, 0.16);
  box-shadow:
    0 24px 60px rgba(0, 0, 0, 0.56),
    0 6px 20px rgba(0, 0, 0, 0.32);
  color: #e2e8f0;
}

:global(html.dark) .modal-header {
  background: #131c26;
  border-bottom-color: rgba(148, 163, 184, 0.12);
}

:global(html.dark) .modal-title {
  color: #f8fafc;
}

:global(html.dark) .modal-footer {
  background: #111922;
  border-top-color: rgba(148, 163, 184, 0.12);
}

/* 响应式 */
@media (max-width: 768px) {
  .desktop-modal-overlay {
    height: 100vh;
    height: 100dvh;
    padding: max(14px, env(safe-area-inset-top, 14px)) 14px max(14px, env(safe-area-inset-bottom, 14px));
  }

  .desktop-modal {
    max-width: 100% !important;
    max-height: 86vh !important;
    max-height: 86dvh !important;
    width: 100% !important;
    border-radius: 14px;
  }

  .modal-header {
    padding: 14px 14px 14px 18px;
  }

  .modal-title {
    font-size: 15.5px;
  }

  .modal-content {
    padding: 16px 18px;
  }

  .modal-footer {
    padding: 12px 18px 14px;
    flex-wrap: wrap;
  }
}
</style>
