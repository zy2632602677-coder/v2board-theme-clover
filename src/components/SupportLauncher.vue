<!-- 七号星球定制主题在线客服悬浮按钮（仅挂载于已登录用户面板） -->
<template>
  <Teleport to="body">
    <div
      v-if="visible"
      class="planet7-support-launcher"
      :class="{ 'is-mobile': isMobile }"
      @mouseenter="showTooltip = true"
      @mouseleave="showTooltip = false"
    >
      <Transition name="support-tip-fade">
        <div v-if="showTooltip && !isMobile" class="support-tooltip" role="tooltip">
          <span class="tooltip-status-dot"></span>
          <span>{{ supportLabel }}</span>
        </div>
      </Transition>

      <button
        type="button"
        class="support-fab"
        :aria-label="supportLabel"
        @click="handleOpenSupport"
      >
        <span class="fab-ring" aria-hidden="true"></span>
        <svg
          class="fab-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.85"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M4 13v-1a8 8 0 0 1 16 0v1" />
          <path d="M4 15a2 2 0 0 1 2-2h1a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H6a2 2 0 0 1-2-2v-2z" />
          <path d="M20 15a2 2 0 0 0-2-2h-1a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h1a2 2 0 0 0 2-2v-2z" />
          <path d="M18 19v1a2 2 0 0 1-2 2h-3" />
        </svg>

        <!-- 在线翠绿脉冲小圆点 / 未读角标 -->
        <span v-if="unreadCount > 0" class="fab-unread-badge">{{ unreadCount }}</span>
        <span v-else class="fab-online-dot" aria-hidden="true"></span>
      </button>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { isSupportEnabled, openSupportChat, onSupportUnreadChange } from '@/utils/support'
import { useGlobalI18n } from '@/i18n'

withDefaults(defineProps<{
  isMobile?: boolean
}>(), {
  isMobile: false
})

const { currentLocale } = useGlobalI18n()

const visible = ref(false)
const showTooltip = ref(false)
const unreadCount = ref(0)
let stopUnreadListener: (() => void) | null = null

const supportLabel = computed(() => {
  const map: Record<string, string> = {
    'zh-CN': '在线客服',
    'zh-TW': '線上客服',
    'en-US': 'Live Support',
    'ja-JP': 'オンラインサポート',
    'ko-KR': '온라인 고객센터'
  }
  return map[currentLocale.value] || map['zh-CN']
})

const handleOpenSupport = () => {
  showTooltip.value = false
  unreadCount.value = 0
  openSupportChat()
}

onMounted(() => {
  visible.value = isSupportEnabled()
  if (visible.value) {
    stopUnreadListener = onSupportUnreadChange((count) => {
      unreadCount.value = count
    })
  }
})

onUnmounted(() => {
  stopUnreadListener?.()
})
</script>

<style scoped>
.planet7-support-launcher {
  position: fixed;
  right: 26px;
  bottom: 26px;
  z-index: 85;
  display: flex;
  align-items: center;
  gap: 12px;
  pointer-events: none;
}

.planet7-support-launcher.is-mobile {
  right: 16px;
  bottom: calc(env(safe-area-inset-bottom, 0px) + 16px);
}

.support-tooltip {
  pointer-events: none;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 14px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.90);
  color: #f8fafc;
  font-size: 12.5px;
  font-weight: 500;
  letter-spacing: 0.02em;
  box-shadow: 0 12px 28px -10px rgba(15, 23, 42, 0.36);
  backdrop-filter: blur(12px);
  white-space: nowrap;
}

.tooltip-status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #10b981;
  box-shadow: 0 0 8px rgba(16, 185, 129, 0.65);
}

.support-fab {
  pointer-events: auto;
  position: relative;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.18);
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 52%, #0369a1 100%);
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow:
    0 14px 30px -10px rgba(3, 105, 161, 0.42),
    0 4px 12px rgba(15, 23, 42, 0.18);
  transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.24s ease, filter 0.24s ease;
}

.planet7-support-launcher.is-mobile .support-fab {
  width: 46px;
  height: 46px;
}

.support-fab:hover {
  transform: translateY(-3px) scale(1.03);
  box-shadow:
    0 18px 36px -10px rgba(3, 105, 161, 0.52),
    0 6px 16px rgba(15, 23, 42, 0.22);
  filter: brightness(1.08);
}

.support-fab:active {
  transform: translateY(-1px) scale(0.97);
}

.fab-ring {
  position: absolute;
  inset: -4px;
  border-radius: 50%;
  border: 1px solid rgba(2, 132, 199, 0.22);
  pointer-events: none;
  transition: transform 0.3s ease, opacity 0.3s ease;
}

.support-fab:hover .fab-ring {
  transform: scale(1.08);
  border-color: rgba(14, 165, 233, 0.40);
}

.fab-icon {
  width: 22px;
  height: 22px;
  display: block;
}

.fab-online-dot {
  position: absolute;
  top: 2px;
  right: 2px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #10b981;
  border: 2px solid #f3f5f9;
  box-shadow: 0 0 8px rgba(16, 185, 129, 0.65);
}

.fab-unread-badge {
  position: absolute;
  top: -3px;
  right: -3px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background: #ef4444;
  color: #ffffff;
  font-size: 10.5px;
  font-weight: 700;
  line-height: 18px;
  text-align: center;
  border: 2px solid #f3f5f9;
}

:global(html.dark) .support-fab {
  border-color: rgba(56, 189, 248, 0.32);
  background: linear-gradient(135deg, #0f172a 0%, #075985 55%, #0284c7 100%);
  box-shadow: 0 14px 32px -8px rgba(2, 132, 199, 0.45);
}

:global(html.dark) .fab-online-dot,
:global(html.dark) .fab-unread-badge {
  border-color: #0b111a;
}

:global(html.dark) .support-tooltip {
  background: rgba(22, 34, 51, 0.94);
  border: 1px solid rgba(148, 163, 184, 0.18);
}

.support-tip-fade-enter-active,
.support-tip-fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.support-tip-fade-enter-from,
.support-tip-fade-leave-to {
  opacity: 0;
  transform: translateX(8px);
}
</style>
