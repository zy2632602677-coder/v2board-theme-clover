<template>
  <Teleport to="body">
    <Transition name="mobile-sheet-fade" :duration="{ enter: 240, leave: 200 }">
      <div
        v-if="show"
        class="mobile-sheet-overlay"
        :style="overlayViewportStyle"
        @click="handleOverlayClick"
        @touchmove="handleOverlayTouchMove"
      >
        <div
          class="mobile-sheet"
          :class="sheetClass"
          role="dialog"
          aria-modal="true"
          :aria-label="title || 'Dialog'"
          @click.stop
        >
          <!-- 顶部拖拽指示器 -->
          <div v-if="showHandle" class="sheet-handle" aria-hidden="true"></div>

          <!-- 固定标题区域 -->
          <div v-if="title || showCloseButton" class="sheet-header">
            <h3 v-if="title" class="sheet-title">{{ title }}</h3>
            <button
              v-if="showCloseButton"
              type="button"
              class="sheet-close-btn"
              aria-label="Close"
              @click="handleClose"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
          </div>

          <!-- 可滚动内容区域 -->
          <div class="sheet-content" :class="contentClass">
            <slot></slot>
          </div>

          <!-- 固定底部操作栏（带安全区适配） -->
          <div v-if="$slots.footer" class="sheet-footer">
            <slot name="footer"></slot>
          </div>

          <!-- 无 footer 插槽时的底部安全区留白 -->
          <div v-else class="sheet-safe-area" aria-hidden="true"></div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch, onUnmounted } from 'vue'

interface Props {
  show: boolean
  title?: string
  showHandle?: boolean
  showCloseButton?: boolean
  maskClosable?: boolean
  height?: 'auto' | 'half' | 'full'
  contentClass?: string
}

const props = withDefaults(defineProps<Props>(), {
  showHandle: true,
  showCloseButton: true,
  maskClosable: true,
  height: 'auto'
})

const emit = defineEmits<{
  'update:show': [value: boolean]
  'close': []
}>()

const sheetClass = computed(() => ({
  'sheet-half': props.height === 'half',
  'sheet-full': props.height === 'full'
}))

const handleOverlayClick = () => {
  if (props.maskClosable) {
    handleClose()
  }
}

const handleClose = () => {
  emit('update:show', false)
  emit('close')
}

const handleOverlayTouchMove = (e: TouchEvent) => {
  const target = e.target as HTMLElement | null
  if (target?.closest('.sheet-content')) {
    return
  }
  e.preventDefault()
}

// 轻量滚动锁定（避免改写 body position:fixed 破坏 .mobile-content 滚动位置）
let isLockedByMe = false
let originalBodyOverflow = ''
let originalHtmlOverflow = ''

const lockBodyScroll = () => {
  if (isLockedByMe) return
  isLockedByMe = true
  originalBodyOverflow = document.body.style.overflow
  originalHtmlOverflow = document.documentElement.style.overflow
  document.documentElement.style.overflow = 'hidden'
  document.body.style.overflow = 'hidden'
}

const unlockBodyScroll = () => {
  if (!isLockedByMe) return
  isLockedByMe = false
  document.documentElement.style.overflow = originalHtmlOverflow
  document.body.style.overflow = originalBodyOverflow
}

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && props.show && props.maskClosable) {
    handleClose()
  }
}

const visualViewportHeight = ref<number | null>(null)
const visualViewportOffsetTop = ref(0)

const updateVisualViewport = () => {
  if (typeof window === 'undefined') return
  const vv = window.visualViewport
  if (vv && vv.height > 0) {
    visualViewportHeight.value = Math.round(vv.height)
    visualViewportOffsetTop.value = Math.max(0, Math.round(vv.offsetTop))
  } else if (window.innerHeight > 0) {
    visualViewportHeight.value = Math.round(window.innerHeight)
    visualViewportOffsetTop.value = 0
  }
}

const overlayViewportStyle = computed(() => {
  if (!visualViewportHeight.value) return undefined
  return {
    '--sheet-vvh': `${visualViewportHeight.value}px`,
    '--sheet-vvt': `${visualViewportOffsetTop.value}px`
  } as Record<string, string>
})

const bindViewportListeners = () => {
  if (typeof window === 'undefined') return
  updateVisualViewport()
  window.addEventListener('resize', updateVisualViewport)
  window.visualViewport?.addEventListener('resize', updateVisualViewport)
  window.visualViewport?.addEventListener('scroll', updateVisualViewport)
}

const unbindViewportListeners = () => {
  if (typeof window === 'undefined') return
  window.removeEventListener('resize', updateVisualViewport)
  window.visualViewport?.removeEventListener('resize', updateVisualViewport)
  window.visualViewport?.removeEventListener('scroll', updateVisualViewport)
}

watch(
  () => props.show,
  (newShow) => {
    if (newShow) {
      lockBodyScroll()
      bindViewportListeners()
      window.addEventListener('keydown', handleKeydown)
    } else {
      unlockBodyScroll()
      unbindViewportListeners()
      window.removeEventListener('keydown', handleKeydown)
    }
  },
  { immediate: true }
)

onUnmounted(() => {
  unlockBodyScroll()
  unbindViewportListeners()
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<style scoped>
/* 移动端底部贴边抽屉遮罩 */
.mobile-sheet-overlay {
  position: fixed;
  inset: 0;
  top: var(--sheet-vvt, 0px);
  bottom: auto;
  width: 100%;
  height: var(--sheet-vvh, 100%);
  background: rgba(15, 23, 42, 0.48);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  z-index: 1100;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: max(28px, env(safe-area-inset-top, 16px)) 0 0;
  box-sizing: border-box;
}

/* 移动端 Bottom Sheet 主体 */
.mobile-sheet {
  width: 100%;
  max-width: 520px;
  max-height: min(88%, calc(100% - 12px));
  background: #ffffff;
  border-radius: 22px 22px 0 0;
  border: 1px solid rgba(15, 23, 42, 0.08);
  border-bottom: none;
  box-shadow:
    0 -12px 40px rgba(15, 23, 42, 0.18),
    0 -2px 10px rgba(15, 23, 42, 0.06);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
  margin: 0 auto;
  color: #0f172a;
  box-sizing: border-box;
}

.mobile-sheet.sheet-half {
  max-height: 55%;
}

.mobile-sheet.sheet-full {
  max-height: 92%;
}

/* 进出场过渡：底部滑入/滑出 */
.mobile-sheet-fade-enter-active {
  transition: opacity 0.22s ease;
}

.mobile-sheet-fade-leave-active {
  transition: opacity 0.18s ease;
  pointer-events: none;
}

.mobile-sheet-fade-enter-active .mobile-sheet {
  transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
  will-change: transform;
}

.mobile-sheet-fade-leave-active .mobile-sheet {
  transition: transform 0.18s ease;
  will-change: transform;
}

.mobile-sheet-fade-enter-from,
.mobile-sheet-fade-leave-to {
  opacity: 0;
}

.mobile-sheet-fade-enter-from .mobile-sheet,
.mobile-sheet-fade-leave-to .mobile-sheet {
  transform: translateY(100%);
}

/* 顶部拖拽指示条 */
.sheet-handle {
  width: 38px;
  height: 4px;
  background: rgba(148, 163, 184, 0.45);
  border-radius: 999px;
  margin: 10px auto 6px;
  flex-shrink: 0;
}

/* 标题区域 */
.sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 6px 18px 13px 20px;
  background: #ffffff;
  border-bottom: 1px solid rgba(15, 23, 42, 0.07);
  flex-shrink: 0;
}

.sheet-title {
  margin: 0;
  font-size: 16.5px;
  font-weight: 700;
  color: #0f172a;
  letter-spacing: -0.015em;
  line-height: 1.3;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sheet-close-btn {
  width: 32px;
  height: 32px;
  min-width: 32px;
  min-height: 32px;
  padding: 0;
  border-radius: 50%;
  border: none;
  background: rgba(15, 23, 42, 0.06);
  color: #475569;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 0.16s ease, color 0.16s ease, transform 0.14s ease;
  -webkit-tap-highlight-color: transparent;
}

.sheet-close-btn:active {
  transform: scale(0.92);
  background: rgba(15, 23, 42, 0.12);
}

.sheet-close-btn svg {
  width: 17px;
  height: 17px;
  display: block;
}

/* 可滚动正文区域 */
.sheet-content {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  -webkit-overflow-scrolling: touch;
  touch-action: pan-y;
  overscroll-behavior: contain;
  background: #ffffff;
}

/* 固定底部操作栏 */
.sheet-footer {
  flex-shrink: 0;
  padding: 12px 18px calc(12px + env(safe-area-inset-bottom, 0px));
  border-top: 1px solid rgba(15, 23, 42, 0.07);
  background: #fbfcfc;
  box-sizing: border-box;
}

/* 无 footer 时的底部安全区 */
.sheet-safe-area {
  height: max(14px, env(safe-area-inset-bottom, 0px));
  background: #ffffff;
  flex-shrink: 0;
}

/* ==================== 深色模式适配 ==================== */
:global(html.dark) .mobile-sheet-overlay {
  background: rgba(2, 6, 23, 0.68);
}

:global(html.dark) .mobile-sheet {
  background: #131c26;
  border-color: rgba(148, 163, 184, 0.16);
  box-shadow: 0 -16px 48px rgba(0, 0, 0, 0.56);
  color: #e2e8f0;
}

:global(html.dark) .sheet-handle {
  background: rgba(148, 163, 184, 0.35);
}

:global(html.dark) .sheet-header {
  background: #131c26;
  border-bottom-color: rgba(148, 163, 184, 0.12);
}

:global(html.dark) .sheet-title {
  color: #f8fafc;
}

:global(html.dark) .sheet-close-btn {
  background: rgba(148, 163, 184, 0.14);
  color: #cbd5e1;
}

:global(html.dark) .sheet-close-btn:active {
  background: rgba(148, 163, 184, 0.24);
}

:global(html.dark) .sheet-content,
:global(html.dark) .sheet-safe-area {
  background: #131c26;
}

:global(html.dark) .sheet-footer {
  background: #101822;
  border-top-color: rgba(148, 163, 184, 0.12);
}

/* 横屏模式矮视口优化 */
@media (orientation: landscape) and (max-height: 500px) {
  .mobile-sheet {
    max-height: 90vh;
    max-height: 90dvh;
  }
}
</style>
