<template>
  <!-- 使用Teleport将模态框传送到body，确保以整个屏幕为准 -->
  <Teleport to="body">
    <Transition name="notice-modal-fade" :duration="{ enter: 180, leave: 150 }">
      <div
        v-if="show"
        class="notice-modal-overlay"
        @click="handleOverlayClick"
      >
        <div
          class="notice-detail-modal"
          role="dialog"
          aria-modal="true"
          :aria-label="notice?.title || tString('app.notice.detailTitle')"
          @click.stop
        >
          <!-- 简洁克制的顶栏（去彩色方块堆砌） -->
          <div class="notice-modal-header">
            <div class="notice-modal-heading-bar">
              <Megaphone class="notice-header-icon" :size="16" :stroke-width="1.9" aria-hidden="true" />
              <h3>{{ tString('app.notice.detailTitle') }}</h3>
            </div>

            <AppButton
              variant="ghost"
              size="icon"
              :aria-label="tString('app.notice.closeAria')"
              @click="handleClose"
            >
              <X :size="17" :stroke-width="1.9" />
            </AppButton>
          </div>

          <!-- 模态框内容 -->
          <div v-if="resolvedNotice" class="notice-modal-body">
            <!-- Xboard / BagDrawer 营销活动卡片公告 -->
            <PromoNoticeCard
              v-if="isPromoNotice"
              :notice="resolvedNotice"
              @close="handleClose"
            />

            <!-- 常规富文本 / Markdown 公告 -->
            <template v-else>
              <!-- 通知封面图 -->
              <div v-if="resolvedNotice.img_url" class="notice-detail-image">
                <img
                  :src="resolvedNotice.img_url"
                  :alt="resolvedNotice.title"
                  class="notice-detail-img"
                  @error="handleImageError"
                  @load="handleImageLoad"
                />
              </div>

              <!-- 通知主标题与元信息 -->
              <div class="notice-detail-hero">
                <h2 class="notice-detail-heading">{{ resolvedNotice.title }}</h2>

                <div class="notice-meta-row">
                  <span v-if="resolvedNotice.created_at" class="notice-detail-time">
                    <Calendar class="notice-meta-icon" :size="13.5" :stroke-width="1.85" aria-hidden="true" />
                    {{ formatNoticeTime(resolvedNotice.created_at) }}
                  </span>

                  <div v-if="resolvedNotice.tags && resolvedNotice.tags.length > 0" class="notice-detail-tags">
                    <span v-for="tag in resolvedNotice.tags" :key="tag" class="notice-detail-tag">
                      {{ tag }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- 通知正文 -->
              <div v-if="resolvedNotice.content" class="notice-detail-content">
                <div class="notice-content-text" v-html="formatNoticeContent(resolvedNotice.content)"></div>
              </div>
            </template>
          </div>

          <!-- 底部操作栏（接入公共按钮组件） -->
          <div class="notice-modal-footer" :class="{ 'has-dismiss-option': allowDismissAutoPopup }">
            <label v-if="allowDismissAutoPopup" class="notice-dismiss-option">
              <input
                v-model="dontAutoPopupAgain"
                type="checkbox"
                class="notice-dismiss-checkbox"
              />
              <span class="notice-dismiss-label">{{ tString('app.notice.dontAutoPopupAgain') }}</span>
            </label>

            <AppButton
              variant="primary"
              size="md"
              class="notice-confirm-action"
              @click="handleClose"
            >
              {{ tString('app.notice.understood') }}
            </AppButton>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch, onUnmounted } from 'vue'
import { Megaphone, Calendar, X } from 'lucide-vue-next'
import { type Notice } from '@/api/client'
import { parseMarkdown } from '@/utils/markdown'
import { normalizeNoticeData, isPromoCardNotice } from '@/utils/noticePopup'
import AppButton from '@/components/ui/AppButton.vue'
import PromoNoticeCard from '@/components/PromoNoticeCard.vue'
import { useGlobalI18n } from '@/i18n'

const { tString } = useGlobalI18n()

// Props
interface Props {
  show: boolean
  notice: Notice | null
  allowDismissAutoPopup?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  show: false,
  notice: null,
  allowDismissAutoPopup: false
})

// 兜底规范化公告对象（即便是未预处理的原始 JSON 公告也能正确渲染）
const resolvedNotice = computed(() => (props.notice ? normalizeNoticeData(props.notice) : null))
const isPromoNotice = computed(() => isPromoCardNotice(resolvedNotice.value))

// Events
const emit = defineEmits<{
  'update:show': [value: boolean]
  'close': []
  'dismiss-auto-popup': [noticeId: number]
}>()

// 是否勾选“不再自动弹出此公告”
const dontAutoPopupAgain = ref(false)

// 处理关闭
const handleClose = () => {
  if (props.allowDismissAutoPopup && dontAutoPopupAgain.value && props.notice?.id) {
    emit('dismiss-auto-popup', props.notice.id)
  }
  dontAutoPopupAgain.value = false
  emit('update:show', false)
  emit('close')
}

// 处理遮罩点击
const handleOverlayClick = () => {
  handleClose()
}

// 支持 Esc 快捷关闭
const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && props.show) {
    handleClose()
  }
}

// 禁用/启用背景滚动（仅锁定 overflow，避免 position:fixed 破坏 .mobile-content 滚动位置）
let isNoticeBodyLocked = false
let origNoticeBodyOverflow = ''
let origNoticeHtmlOverflow = ''

const disableBodyScroll = () => {
  if (isNoticeBodyLocked) return
  isNoticeBodyLocked = true
  origNoticeBodyOverflow = document.body.style.overflow
  origNoticeHtmlOverflow = document.documentElement.style.overflow
  document.documentElement.style.overflow = 'hidden'
  document.body.style.overflow = 'hidden'
}

const enableBodyScroll = () => {
  if (!isNoticeBodyLocked) return
  isNoticeBodyLocked = false
  document.documentElement.style.overflow = origNoticeHtmlOverflow
  document.body.style.overflow = origNoticeBodyOverflow
}

// 监听模态框显示状态
watch(() => props.show, (newShow) => {
  if (newShow) {
    dontAutoPopupAgain.value = false
    disableBodyScroll()
    window.addEventListener('keydown', handleKeydown)
  } else {
    enableBodyScroll()
    window.removeEventListener('keydown', handleKeydown)
  }
})

// 组件卸载时确保恢复滚动与移除监听
onUnmounted(() => {
  enableBodyScroll()
  window.removeEventListener('keydown', handleKeydown)
})

// 处理图片加载错误
const handleImageError = (event: Event) => {
  const img = event.target as HTMLImageElement
  img.style.display = 'none'
  console.log('通知图片加载失败:', img.src)
}

// 处理图片加载成功
const handleImageLoad = (event: Event) => {
  const img = event.target as HTMLImageElement
  img.style.opacity = '1'
}

// 格式化通知时间
const formatNoticeTime = (timestamp: number) => {
  if (!timestamp) return ''
  const now = Date.now() / 1000
  const diff = now - timestamp

  if (diff < 60 && diff >= 0) {
    return tString('app.common.justNow')
  } else if (diff < 3600 && diff >= 0) {
    return tString('app.common.minutesAgo', { n: Math.floor(diff / 60) })
  } else if (diff < 86400 && diff >= 0) {
    return tString('app.common.hoursAgo', { n: Math.floor(diff / 3600) })
  } else if (diff < 2592000 && diff >= 0) {
    return tString('app.common.daysAgo', { n: Math.floor(diff / 86400) })
  } else {
    const date = new Date(timestamp * 1000)
    const y = date.getFullYear()
    const m = String(date.getMonth() + 1).padStart(2, '0')
    const d = String(date.getDate()).padStart(2, '0')
    return `${y}/${m}/${d}`
  }
}

// 格式化通知内容（支持 Markdown、纯文本换行与原生 HTML）
const formatNoticeContent = (content: string) => {
  if (!content) return ''
  const trimmed = content.trim()
  if (/<\/?(p|div|ul|ol|li|h[1-6]|table|blockquote)\b/i.test(trimmed)) {
    return trimmed.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
  }
  return parseMarkdown(trimmed, { breaks: true, gfm: true })
}
</script>

<style scoped>
/* ============================================================
 * Clover 通知详情弹窗（干净、克制、原生产品质感）
 * ============================================================ */
.notice-modal-overlay {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(15, 23, 42, 0.42);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  z-index: 1200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  box-sizing: border-box;
}

.notice-detail-modal {
  width: 100%;
  max-width: 560px;
  max-height: 86vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
  border-radius: 16px;
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.09);
  box-shadow:
    0 24px 56px -12px rgba(15, 23, 42, 0.18),
    0 6px 16px -4px rgba(15, 23, 42, 0.08);
  color: #1e293b;
}

/* 进出场过渡 */
.notice-modal-fade-enter-active {
  transition: opacity 0.18s ease;
}

.notice-modal-fade-leave-active {
  transition: opacity 0.15s ease;
  pointer-events: none;
}

.notice-modal-fade-enter-active .notice-detail-modal {
  transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1);
  will-change: transform;
}

.notice-modal-fade-leave-active .notice-detail-modal {
  transition: transform 0.14s ease;
  will-change: transform;
}

.notice-modal-fade-enter-from,
.notice-modal-fade-leave-to {
  opacity: 0;
}

.notice-modal-fade-enter-from .notice-detail-modal {
  transform: translateY(8px) scale(0.985);
}

.notice-modal-fade-leave-to .notice-detail-modal {
  transform: translateY(4px) scale(0.99);
}

/* 顶部栏：干净纯白 + 细线，无彩色方块与斜向渐变 */
.notice-modal-header {
  padding: 15px 18px 15px 22px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-shrink: 0;
  background: #ffffff;
  border-bottom: 1px solid #eef2f1;
}

.notice-modal-heading-bar {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.notice-header-icon {
  color: #298773;
  flex-shrink: 0;
}

.notice-modal-heading-bar h3 {
  margin: 0;
  font-size: 14.5px;
  font-weight: 600;
  color: #334155;
  letter-spacing: -0.01em;
  line-height: 1.3;
}

/* 内容滚动区 */
.notice-modal-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 22px 24px 20px;
  -webkit-overflow-scrolling: touch;
}

.notice-modal-body::-webkit-scrollbar {
  width: 6px;
}

.notice-modal-body::-webkit-scrollbar-track {
  background: transparent;
}

.notice-modal-body::-webkit-scrollbar-thumb {
  background: rgba(15, 23, 42, 0.14);
  border-radius: 999px;
}

.notice-modal-body::-webkit-scrollbar-thumb:hover {
  background: rgba(15, 23, 42, 0.26);
}

/* 封面图 */
.notice-detail-image {
  margin-bottom: 18px;
  border-radius: 10px;
  overflow: hidden;
  background: #f1f5f9;
  border: 1px solid #e5ecea;
}

.notice-detail-img {
  width: 100%;
  height: auto;
  max-height: 280px;
  display: block;
  object-fit: cover;
  opacity: 0;
  transition: opacity 0.3s ease;
}

/* 标题与元信息 */
.notice-detail-hero {
  margin-bottom: 18px;
}

.notice-detail-heading {
  margin: 0 0 10px 0;
  font-size: 21px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.35;
  letter-spacing: -0.02em;
  word-break: break-word;
}

.notice-meta-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 12px;
}

.notice-detail-time {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 13px;
  font-weight: 400;
  color: #64748b;
  line-height: 1;
}

.notice-meta-icon {
  color: #94a3b8;
  flex-shrink: 0;
}

.notice-detail-tags {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

/* 精简方圆标签（去圆点与重描边） */
.notice-detail-tag {
  display: inline-flex;
  align-items: center;
  padding: 3px 8px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.25;
  color: #1f6b5b;
  background: #edf6f3;
}

/* 正文阅读区：极浅中性纸感底 */
.notice-detail-content {
  background: #f8faf9;
  border: 1px solid #e9efed;
  border-radius: 10px;
  padding: 18px 20px;
}

.notice-content-text {
  font-size: 14.5px;
  line-height: 1.78;
  color: #334155;
  word-wrap: break-word;
  overflow-wrap: anywhere;
}

.notice-content-text :deep(p) {
  margin: 0 0 12px 0;
}

.notice-content-text :deep(p:last-child) {
  margin-bottom: 0;
}

.notice-content-text :deep(h1),
.notice-content-text :deep(h2),
.notice-content-text :deep(h3),
.notice-content-text :deep(h4) {
  margin: 14px 0 8px 0;
  font-weight: 600;
  color: #0f172a;
  line-height: 1.4;
}

.notice-content-text :deep(h1:first-child),
.notice-content-text :deep(h2:first-child),
.notice-content-text :deep(h3:first-child) {
  margin-top: 0;
}

.notice-content-text :deep(a) {
  color: #237664;
  font-weight: 500;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.notice-content-text :deep(a:hover) {
  color: #19594b;
}

.notice-content-text :deep(strong) {
  font-weight: 600;
  color: #0f172a;
}

.notice-content-text :deep(code) {
  padding: 2px 6px;
  border-radius: 5px;
  font-size: 13px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  background: #e9f3f0;
  color: #1d6455;
}

.notice-content-text :deep(ul),
.notice-content-text :deep(ol) {
  margin: 8px 0 12px 0;
  padding-left: 20px;
}

.notice-content-text :deep(li) {
  margin-bottom: 4px;
}

.notice-content-text :deep(hr) {
  border: none;
  border-top: 1px solid #e5ecea;
  margin: 14px 0;
}

.notice-content-text :deep(blockquote) {
  margin: 10px 0;
  padding: 8px 14px;
  border-left: 2.5px solid #298773;
  background: #f0f7f5;
  border-radius: 0 6px 6px 0;
  color: #475569;
}

/* 底部操作栏 */
.notice-modal-footer {
  padding: 13px 24px 16px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  flex-shrink: 0;
  border-top: 1px solid #eef2f1;
  background: #fbfcfc;
}

.notice-modal-footer.has-dismiss-option {
  justify-content: space-between;
}

.notice-dismiss-option {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  user-select: none;
  color: #64748b;
  font-size: 13px;
  line-height: 1.4;
  transition: color 0.16s ease;
}

.notice-dismiss-option:hover {
  color: #334155;
}

.notice-dismiss-checkbox {
  width: 15px;
  height: 15px;
  margin: 0;
  border-radius: 4px;
  accent-color: #298773;
  cursor: pointer;
  flex-shrink: 0;
}

.notice-dismiss-label {
  white-space: nowrap;
}

.notice-confirm-action {
  min-width: 96px;
}

/* ============================================================
 * 深色模式适配
 * ============================================================ */
:global(html.dark) .notice-modal-overlay {
  background: rgba(4, 9, 16, 0.65);
}

:global(html.dark) .notice-detail-modal {
  background: #131c26;
  border-color: rgba(148, 163, 184, 0.16);
  box-shadow:
    0 24px 60px rgba(0, 0, 0, 0.56),
    0 6px 20px rgba(0, 0, 0, 0.32);
  color: #e2e8f0;
}

:global(html.dark) .notice-modal-header {
  background: #131c26;
  border-bottom-color: rgba(148, 163, 184, 0.12);
}

:global(html.dark) .notice-header-icon {
  color: #5bc2ac;
}

:global(html.dark) .notice-modal-heading-bar h3 {
  color: #cbd5e1;
}

:global(html.dark) .notice-detail-heading {
  color: #f8fafc;
}

:global(html.dark) .notice-detail-time {
  color: #94a3b8;
}

:global(html.dark) .notice-meta-icon {
  color: #64748b;
}

:global(html.dark) .notice-detail-tag {
  color: #7fd6c2;
  background: rgba(67, 179, 156, 0.14);
}

:global(html.dark) .notice-detail-image {
  background: #0c1219;
  border-color: rgba(148, 163, 184, 0.14);
}

:global(html.dark) .notice-detail-content {
  background: #0e151e;
  border-color: rgba(148, 163, 184, 0.12);
}

:global(html.dark) .notice-content-text {
  color: #cbd5e1;
}

:global(html.dark) .notice-content-text :deep(h1),
:global(html.dark) .notice-content-text :deep(h2),
:global(html.dark) .notice-content-text :deep(h3),
:global(html.dark) .notice-content-text :deep(h4),
:global(html.dark) .notice-content-text :deep(strong) {
  color: #f8fafc;
}

:global(html.dark) .notice-content-text :deep(a) {
  color: #66c9b3;
}

:global(html.dark) .notice-content-text :deep(a:hover) {
  color: #8ee5d1;
}

:global(html.dark) .notice-content-text :deep(code) {
  background: rgba(67, 179, 156, 0.14);
  color: #7fd6c2;
}

:global(html.dark) .notice-content-text :deep(hr) {
  border-top-color: rgba(148, 163, 184, 0.14);
}

:global(html.dark) .notice-content-text :deep(blockquote) {
  border-left-color: #5bc2ac;
  background: rgba(67, 179, 156, 0.08);
  color: #94a3b8;
}

:global(html.dark) .notice-modal-footer {
  background: #111922;
  border-top-color: rgba(148, 163, 184, 0.12);
}

:global(html.dark) .notice-dismiss-option {
  color: #94a3b8;
}

:global(html.dark) .notice-dismiss-option:hover {
  color: #e2e8f0;
}

:global(html.dark) .notice-dismiss-checkbox {
  accent-color: #43b39c;
}

/* ============================================================
 * 移动端响应式适配
 * ============================================================ */
@media (max-width: 768px) {
  .notice-modal-overlay {
    height: 100vh;
    height: 100dvh;
    padding: max(12px, env(safe-area-inset-top, 12px)) 12px max(12px, env(safe-area-inset-bottom, 12px));
  }

  .notice-detail-modal {
    max-width: 100%;
    max-height: 88vh;
    max-height: 88dvh;
    border-radius: 14px;
  }

  .notice-modal-header {
    padding: 12px 14px 12px 16px;
  }

  .notice-modal-body {
    padding: 18px 16px 16px;
  }

  .notice-detail-heading {
    font-size: 18.5px;
  }

  .notice-detail-content {
    padding: 14px 16px;
  }

  .notice-content-text {
    font-size: 14px;
    line-height: 1.72;
  }

  .notice-modal-footer {
    padding: 12px 16px 14px;
  }

  .notice-modal-footer.has-dismiss-option {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .notice-confirm-action {
    width: 100%;
  }
}
</style>
