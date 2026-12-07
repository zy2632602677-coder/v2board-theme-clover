<template>
  <div v-if="show" class="mobile-sheet-overlay" @click="handleOverlayClick" @touchmove="handleOverlayTouchMove">
    <div class="mobile-sheet" :class="sheetClass" @click.stop @touchmove.stop>
      <!-- 顶部拖拽指示器 -->
      <div v-if="showHandle" class="sheet-handle"></div>
      
      <!-- 标题区域 -->
      <div v-if="title || showCloseButton" class="sheet-header">
        <h3 v-if="title" class="sheet-title">{{ title }}</h3>
        <button v-if="showCloseButton" class="sheet-close-btn" @click="handleClose">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </div>

      <!-- 内容区域 -->
      <div class="sheet-content" :class="contentClass">
        <slot></slot>
      </div>

      <!-- 底部安全区域 -->
      <div class="sheet-safe-area"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, watch, onMounted, onUnmounted } from 'vue'

// Props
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

// Emits
const emit = defineEmits<{
  'update:show': [value: boolean]
  'close': []
}>()

// 计算Sheet的CSS类
const sheetClass = computed(() => {
  return {
    'sheet-half': props.height === 'half',
    'sheet-full': props.height === 'full'
  }
})

// 处理遮罩点击
const handleOverlayClick = () => {
  if (props.maskClosable) {
    handleClose()
  }
}

// 处理关闭
const handleClose = () => {
  emit('update:show', false)
  emit('close')
}

// 处理遮罩层触摸移动
const handleOverlayTouchMove = (e: TouchEvent) => {
  const target = e.target as HTMLElement

  // 如果触摸来自内容区域，允许滚动
  if (target.closest('.sheet-content')) {
    return
  }

  // 如果触摸来自模态框内部，允许交互
  if (target.closest('.mobile-sheet')) {
    return
  }

  // 否则阻止遮罩层的滚动
  e.preventDefault()
}

// 滚动锁定功能
let originalBodyOverflow = ''
let originalBodyPosition = ''
let originalHtmlOverflow = ''
let scrollTop = 0

const lockBodyScroll = () => {
  // 保存当前滚动位置
  scrollTop = window.pageYOffset || document.documentElement.scrollTop

  // 保存原始样式
  originalBodyOverflow = document.body.style.overflow
  originalBodyPosition = document.body.style.position
  originalHtmlOverflow = document.documentElement.style.overflow

  // 设置CSS变量
  document.documentElement.style.setProperty('--scroll-top', `-${scrollTop}px`)

  // 强制设置样式（主要方案）
  document.documentElement.style.setProperty('overflow', 'hidden', 'important')
  document.body.style.setProperty('overflow', 'hidden', 'important')
  document.body.style.setProperty('position', 'fixed', 'important')
  document.body.style.setProperty('top', `-${scrollTop}px`, 'important')
  document.body.style.setProperty('left', '0px', 'important')
  document.body.style.setProperty('right', '0px', 'important')
  document.body.style.setProperty('width', '100%', 'important')
  document.body.style.setProperty('height', '100%', 'important')
  document.body.style.setProperty('-webkit-overflow-scrolling', 'auto', 'important')
  document.body.style.setProperty('overscroll-behavior', 'none', 'important')
  document.body.style.setProperty('margin', '0', 'important')
  document.body.style.setProperty('padding', '0', 'important')
  document.body.style.setProperty('touch-action', 'none', 'important')
  document.documentElement.style.setProperty('touch-action', 'none', 'important')

  // 添加CSS类（辅助方案）
  document.documentElement.classList.add('modal-open')
  document.body.classList.add('modal-open')

  // 强制重绘
  document.body.offsetHeight

  // 阻止默认的触摸行为
  document.body.style.touchAction = 'none'
  document.documentElement.style.touchAction = 'none'


}

const unlockBodyScroll = () => {
  // 移除CSS类
  document.documentElement.classList.remove('modal-open')
  document.body.classList.remove('modal-open')

  // 移除CSS变量
  document.documentElement.style.removeProperty('--scroll-top')

  // 恢复原始样式
  document.documentElement.style.overflow = originalHtmlOverflow
  document.body.style.overflow = originalBodyOverflow
  document.body.style.position = originalBodyPosition
  document.body.style.top = ''
  document.body.style.left = ''
  document.body.style.right = ''
  document.body.style.width = ''
  document.body.style.webkitOverflowScrolling = ''
  document.body.style.overscrollBehavior = ''
  document.body.style.removeProperty('touch-action')
  document.documentElement.style.removeProperty('touch-action')

  // 移除CSS变量
  document.documentElement.style.removeProperty('--scroll-top')

  // 恢复滚动位置
  window.scrollTo(0, scrollTop)
}

// 阻止滚动的事件处理器
const preventScroll = (e: Event) => {
  const target = e.target as HTMLElement

  // 如果事件来自模态框内容区域，允许滚动
  if (target.closest('.sheet-content')) {
    return
  }

  // 如果事件来自模态框内部（但不是内容区域），允许交互但阻止滚动
  if (target.closest('.mobile-sheet')) {
    if (e.type === 'touchmove' || e.type === 'wheel' || e.type === 'scroll') {
      e.preventDefault()
      return false
    }
    return
  }

  // 对于模态框外部，阻止所有滚动相关事件
  if (e.type === 'touchmove' || e.type === 'wheel' || e.type === 'scroll') {
    e.preventDefault()
    e.stopPropagation()
    return false
  }
}



// 监听show属性变化
watch(() => props.show, (newShow) => {
  if (newShow) {
    lockBodyScroll()
    // 添加全局事件监听器
    document.addEventListener('touchmove', preventScroll, { passive: false })
    document.addEventListener('wheel', preventScroll, { passive: false })
    document.addEventListener('scroll', preventScroll, { passive: false })
    window.addEventListener('scroll', preventScroll, { passive: false })
  } else {
    unlockBodyScroll()
    // 移除全局事件监听器
    document.removeEventListener('touchmove', preventScroll)
    document.removeEventListener('wheel', preventScroll)
    document.removeEventListener('scroll', preventScroll)
    window.removeEventListener('scroll', preventScroll)
  }
})

// 组件卸载时确保解锁
onUnmounted(() => {
  if (props.show) {
    unlockBodyScroll()
    // 移除事件监听器
    document.removeEventListener('touchmove', preventScroll)
    document.removeEventListener('wheel', preventScroll)
    document.removeEventListener('scroll', preventScroll)
    window.removeEventListener('scroll', preventScroll)
  }
})


</script>

<style scoped>
/* 移动端Sheet遮罩 */
.mobile-sheet-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.4);
  z-index: 999999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

/* 移动端Sheet主体 */
.mobile-sheet {
  background: #f8f9fa;
  width: 100%;
  max-width: 400px;
  border-radius: 24px;
  max-height: 82vh;
  max-height: 82dvh;
  overflow: visible;
  animation: modalFadeIn 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.16), 0 4px 16px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
  position: relative;
  margin: 0 auto;
}

/* Sheet高度变体 */
.mobile-sheet.sheet-half {
  max-height: 50vh;
}

.mobile-sheet.sheet-full {
  max-height: 90vh;
  border-radius: 20px;
  margin: 20px;
  width: calc(100% - 40px);
}

/* 淡入缩放动画 */
@keyframes modalFadeIn {
  from {
    opacity: 0;
    transform: scale(0.9) translateY(-20px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

/* 拖拽指示器（居中模态框样式） */
.sheet-handle {
  width: 40px;
  height: 5px;
  background: #c7c7cc;
  border-radius: 3px;
  margin: 16px auto 8px;
  flex-shrink: 0;
  opacity: 0.4;
  transition: opacity 0.2s ease;
}

.sheet-handle:hover {
  opacity: 0.6;
}

/* 标题区域 */
.sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px 16px;
  background: #f8f9fa;
  flex-shrink: 0;
  position: relative;
}

.sheet-header::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 24px;
  right: 24px;
  height: 0.5px;
  background: rgba(60, 60, 67, 0.12);
}

.sheet-title {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: #1d1d1f;
  letter-spacing: -0.4px;
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'PingFang SC', 'Hiragino Sans GB', sans-serif;
}

.sheet-close-btn {
  background: #f1f1f1;
  border: none;
  padding: 8px;
  cursor: pointer;
  color: #666;
  border-radius: 20px;
  transition: all 0.2s ease;
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sheet-close-btn:hover {
  background: #e5e5e5;
  transform: scale(1.05);
}

.sheet-close-btn:active {
  background: #d1d1d1;
  transform: scale(0.95);
}

/* 内容区域 */
.sheet-content {
  flex: 1;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  min-height: 0;
  background: white;
  border-radius: 16px 16px 0 0;
  margin-top: 8px;
  position: relative;
  touch-action: pan-y;
  overscroll-behavior: contain;
}

.sheet-content::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(0, 0, 0, 0.05), transparent);
}

/* 底部区域 */
.sheet-safe-area {
  height: max(18px, env(safe-area-inset-bottom, 0px));
  background: white;
  flex-shrink: 0;
  border-top: 0.5px solid rgba(60, 60, 67, 0.08);
  border-radius: 0 0 24px 24px;
}

/* 响应式优化 */
@media (max-width: 375px) {
  .mobile-sheet-overlay {
    padding: 16px;
  }

  .mobile-sheet {
    max-width: none;
    width: 100%;
  }

  .sheet-header {
    padding: 0 20px 12px;
  }

  .sheet-title {
    font-size: 18px;
  }
}

/* 横屏模式优化 */
@media (orientation: landscape) and (max-height: 500px) {
  .mobile-sheet {
    max-height: 70vh;
  }

  .mobile-sheet-overlay {
    padding: 12px;
  }
}

/* 超小屏幕优化 */
@media (max-height: 600px) {
  .mobile-sheet {
    max-height: 85vh;
  }
}
</style>

<style>
/* 全局滚动锁定样式 - 使用最高优先级 */
html.modal-open,
html.modal-open body {
  overflow: hidden !important;
  -webkit-overflow-scrolling: auto !important;
  overscroll-behavior: none !important;
}

body.modal-open {
  overflow: hidden !important;
  position: fixed !important;
  width: 100% !important;
  height: 100% !important;
  top: var(--scroll-top, 0px) !important;
  left: 0px !important;
  right: 0px !important;
  -webkit-overflow-scrolling: auto !important;
  overscroll-behavior: none !important;
  margin: 0 !important;
  padding: 0 !important;
}

/* 模态框内容区域允许垂直滚动 */
body.modal-open .sheet-content {
  touch-action: pan-y !important;
  -webkit-overflow-scrolling: touch !important;
  overscroll-behavior: contain !important;
}

</style>
