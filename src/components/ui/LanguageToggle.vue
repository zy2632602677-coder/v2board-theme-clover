<script setup lang="ts">
// {{ AURA-X: Fix - 删除未使用的导入. Confirmed via zhi___(). }}
import { computed, ref } from 'vue'
import { Button } from '@/components/ui/button'
import { Languages } from 'lucide-vue-next'
import { useGlobalI18n } from '@/i18n'
import FlagImage from '@/components/ui/FlagImage.vue'
import { onClickOutside } from '@vueuse/core'
import { useDevice } from '@/composables/useDevice'
import { useGlobalDarkMode } from '@/composables/useDarkMode'

// {{ AURA-X: Add - 多语言切换组件. Confirmed via zhi___(ID:LanguageToggle). }}

// 使用全局多语言状态
const { currentLocale, currentLanguageConfig, supportedLanguages, switchLanguage, t } = useGlobalI18n()

// {{ AURA-X: Add - 获取深色模式状态. Confirmed via zhi___(). }}
const { isDark } = useGlobalDarkMode()

// 下拉菜单状态
const isOpen = ref(false)
const dropdownRef = ref(null)
const buttonRef = ref(null)
const dropdownPosition = ref({ top: 0, left: 0 })

// 组件属性
type LanguageToggleTheme = 'auto' | 'mint' | 'jobfolio' | 'cool' | 'nebula' | 'malio' | 'wukong' | 'zujike'

interface Props {
  variant?: 'default' | 'outline' | 'ghost'
  size?: 'default' | 'sm' | 'lg' | 'icon'
  type?: 'button' | 'dropdown'
  showText?: boolean
  theme?: LanguageToggleTheme
}

// {{ AURA-X: Modify - 移动端使用ghost变体，桌面端使用outline. Confirmed via zhi___(ID:MobileGhostVariant). }}
const props = withDefaults(defineProps<Props>(), {
  size: 'icon',
  type: 'dropdown',
  showText: false,
  theme: 'auto'
})

interface ThemePalette {
  triggerBg?: string
  triggerHoverBg?: string
  triggerBorder?: string
  triggerHoverBorder?: string
  triggerColor?: string
  triggerHoverColor?: string
  triggerRadius?: string
  panelBg: string
  panelBorder: string
  panelShadow: string
  panelRadius: string
  itemText: string
  itemHoverBg: string
  itemActiveBg: string
  itemActiveText: string
  checkColor: string
  flagBorder: string
}

const LANDING_THEME_PALETTES: Record<Exclude<LanguageToggleTheme, 'auto' | 'mint'>, ThemePalette> = {
  // 黑金琥珀光纤暗夜风
  jobfolio: {
    triggerBg: 'rgba(255, 255, 255, 0.08)',
    triggerHoverBg: 'rgba(249, 115, 22, 0.16)',
    triggerBorder: 'rgba(255, 255, 255, 0.18)',
    triggerHoverBorder: 'rgba(251, 146, 60, 0.55)',
    triggerColor: '#f4f4f5',
    triggerHoverColor: '#fb923c',
    triggerRadius: '9999px',
    panelBg: '#121216',
    panelBorder: 'rgba(251, 146, 60, 0.24)',
    panelShadow: '0 16px 40px rgba(0, 0, 0, 0.72), 0 0 0 1px rgba(255, 255, 255, 0.04) inset',
    panelRadius: '14px',
    itemText: '#e4e4e7',
    itemHoverBg: 'rgba(255, 255, 255, 0.07)',
    itemActiveBg: 'rgba(249, 115, 22, 0.15)',
    itemActiveText: '#fed7aa',
    checkColor: '#fb923c',
    flagBorder: 'rgba(255, 255, 255, 0.16)'
  },
  // 清新科技蓝白风
  cool: {
    triggerBg: 'rgba(255, 255, 255, 0.92)',
    triggerHoverBg: '#ffffff',
    triggerBorder: 'rgba(14, 49, 76, 0.14)',
    triggerHoverBorder: 'rgba(9, 132, 227, 0.45)',
    triggerColor: '#0e314c',
    triggerHoverColor: '#0984e3',
    triggerRadius: '10px',
    panelBg: '#ffffff',
    panelBorder: 'rgba(9, 132, 227, 0.18)',
    panelShadow: '0 14px 32px rgba(14, 49, 76, 0.14)',
    panelRadius: '12px',
    itemText: '#0e314c',
    itemHoverBg: '#f0f7ff',
    itemActiveBg: 'rgba(9, 132, 227, 0.1)',
    itemActiveText: '#0984e3',
    checkColor: '#0984e3',
    flagBorder: 'rgba(14, 49, 76, 0.12)'
  },
  // 深空蓝紫霓虹风（Global-Proxy / Nebula）
  nebula: {
    triggerBg: 'rgba(255, 255, 255, 0.08)',
    triggerHoverBg: 'rgba(59, 130, 246, 0.18)',
    triggerBorder: 'rgba(148, 163, 184, 0.28)',
    triggerHoverBorder: 'rgba(96, 165, 250, 0.6)',
    triggerColor: '#e2e8f0',
    triggerHoverColor: '#93c5fd',
    triggerRadius: '10px',
    panelBg: '#0f172a',
    panelBorder: 'rgba(96, 165, 250, 0.28)',
    panelShadow: '0 16px 40px rgba(2, 6, 23, 0.75)',
    panelRadius: '14px',
    itemText: '#e2e8f0',
    itemHoverBg: 'rgba(148, 163, 184, 0.12)',
    itemActiveBg: 'rgba(59, 130, 246, 0.2)',
    itemActiveText: '#bfdbfe',
    checkColor: '#60a5fa',
    flagBorder: 'rgba(148, 163, 184, 0.25)'
  },
  // 蓝紫靛青现代风（Malio）
  malio: {
    triggerBg: 'rgba(255, 255, 255, 0.14)',
    triggerHoverBg: 'rgba(255, 255, 255, 0.24)',
    triggerBorder: 'rgba(255, 255, 255, 0.32)',
    triggerHoverBorder: 'rgba(255, 255, 255, 0.55)',
    triggerColor: '#ffffff',
    triggerHoverColor: '#ffffff',
    triggerRadius: '10px',
    panelBg: '#ffffff',
    panelBorder: 'rgba(103, 119, 239, 0.22)',
    panelShadow: '0 14px 32px rgba(103, 119, 239, 0.18)',
    panelRadius: '12px',
    itemText: '#1e293b',
    itemHoverBg: '#f5f6ff',
    itemActiveBg: 'rgba(103, 119, 239, 0.12)',
    itemActiveText: '#6777ef',
    checkColor: '#6777ef',
    flagBorder: 'rgba(103, 119, 239, 0.16)'
  },
  // 珊瑚红橙渐变风（Wukong）
  wukong: {
    triggerBg: 'rgba(255, 255, 255, 0.16)',
    triggerHoverBg: 'rgba(255, 255, 255, 0.28)',
    triggerBorder: 'rgba(255, 255, 255, 0.42)',
    triggerHoverBorder: 'rgba(255, 255, 255, 0.78)',
    triggerColor: '#ffffff',
    triggerHoverColor: '#ffffff',
    triggerRadius: '10px',
    panelBg: 'linear-gradient(180deg, #fffbfa 0%, #fff3ef 100%)',
    panelBorder: 'rgba(255, 110, 108, 0.28)',
    panelShadow: '0 16px 36px rgba(195, 58, 65, 0.22), 0 2px 8px rgba(255, 95, 109, 0.1)',
    panelRadius: '12px',
    itemText: '#4a3537',
    itemHoverBg: 'rgba(255, 95, 109, 0.1)',
    itemActiveBg: 'linear-gradient(135deg, #ff5f6d 0%, #ff9966 100%)',
    itemActiveText: '#ffffff',
    checkColor: '#ffffff',
    flagBorder: 'rgba(255, 95, 109, 0.2)'
  },
  // 七号星球：暖灰底上的苹果式描边按钮
  zujike: {
    triggerBg: 'rgba(255, 255, 255, 0.72)',
    triggerHoverBg: '#1c1b19',
    triggerBorder: 'rgba(28, 27, 25, 0.14)',
    triggerHoverBorder: '#1c1b19',
    triggerColor: '#1c1b19',
    triggerHoverColor: '#ffffff',
    triggerRadius: '980px',
    panelBg: '#ffffff',
    panelBorder: 'rgba(0, 0, 0, 0.08)',
    panelShadow: '0 16px 36px rgba(0, 0, 0, 0.12)',
    panelRadius: '14px',
    itemText: '#1c1b19',
    itemHoverBg: 'rgba(28, 27, 25, 0.04)',
    itemActiveBg: 'rgba(141, 115, 85, 0.12)',
    itemActiveText: '#8d7355',
    checkColor: '#8d7355',
    flagBorder: 'rgba(0, 0, 0, 0.08)'
  }
}

const isTriggerHovered = ref(false)

const activePalette = computed<ThemePalette>(() => {
  if (props.theme === 'mint') {
    if (isDark.value) {
      return {
        triggerBg: 'linear-gradient(135deg, rgba(67, 179, 156, 0.2) 0%, rgba(30, 58, 56, 0.45) 55%, rgba(19, 32, 42, 0.9) 100%)',
        triggerHoverBg: 'linear-gradient(135deg, rgba(67, 179, 156, 0.3) 0%, rgba(35, 72, 68, 0.58) 55%, rgba(24, 41, 52, 0.95) 100%)',
        triggerBorder: 'rgba(102, 201, 179, 0.3)',
        triggerHoverBorder: 'rgba(102, 201, 179, 0.58)',
        triggerColor: '#66c9b3',
        triggerHoverColor: '#7ae0ca',
        triggerRadius: '12px',
        panelBg: 'rgba(19, 28, 38, 0.96)',
        panelBorder: 'rgba(148, 163, 184, 0.2)',
        panelShadow: '0 18px 40px rgba(0, 0, 0, 0.48)',
        panelRadius: '14px',
        itemText: '#cbd5e1',
        itemHoverBg: 'rgba(51, 65, 85, 0.55)',
        itemActiveBg: 'rgba(102, 201, 179, 0.18)',
        itemActiveText: '#66c9b3',
        checkColor: '#66c9b3',
        flagBorder: 'rgba(148, 163, 184, 0.25)'
      }
    }
    return {
      triggerBg: 'linear-gradient(135deg, rgba(102, 201, 179, 0.16) 0%, rgba(102, 201, 179, 0.08) 50%, rgba(240, 253, 250, 0.92) 100%)',
      triggerHoverBg: 'linear-gradient(135deg, rgba(102, 201, 179, 0.26) 0%, rgba(102, 201, 179, 0.16) 50%, rgba(240, 253, 250, 0.96) 100%)',
      triggerBorder: 'rgba(102, 201, 179, 0.34)',
      triggerHoverBorder: 'rgba(102, 201, 179, 0.55)',
      triggerColor: '#3fb99e',
      triggerHoverColor: '#2ea58c',
      triggerRadius: '12px',
      panelBg: 'rgba(255, 255, 255, 0.97)',
      panelBorder: 'rgba(226, 232, 240, 0.95)',
      panelShadow: '0 16px 36px rgba(15, 23, 42, 0.12), 0 4px 12px rgba(102, 201, 179, 0.08)',
      panelRadius: '14px',
      itemText: '#334155',
      itemHoverBg: 'rgba(241, 245, 249, 0.95)',
      itemActiveBg: 'rgba(102, 201, 179, 0.14)',
      itemActiveText: '#2f9c85',
      checkColor: '#43b39c',
      flagBorder: 'rgba(203, 213, 225, 0.8)'
    }
  }
  if (props.theme !== 'auto' && LANDING_THEME_PALETTES[props.theme]) {
    return LANDING_THEME_PALETTES[props.theme]
  }
  if (isDark.value) {
    return {
      panelBg: 'rgba(19, 28, 38, 0.96)',
      panelBorder: 'rgba(148, 163, 184, 0.2)',
      panelShadow: '0 18px 40px rgba(0, 0, 0, 0.48)',
      panelRadius: '14px',
      itemText: '#cbd5e1',
      itemHoverBg: 'rgba(51, 65, 85, 0.55)',
      itemActiveBg: 'rgba(102, 201, 179, 0.18)',
      itemActiveText: '#66c9b3',
      checkColor: '#66c9b3',
      flagBorder: 'rgba(148, 163, 184, 0.25)'
    }
  }
  return {
    panelBg: 'rgba(255, 255, 255, 0.97)',
    panelBorder: 'rgba(226, 232, 240, 0.95)',
    panelShadow: '0 16px 36px rgba(15, 23, 42, 0.12)',
    panelRadius: '14px',
    itemText: '#334155',
    itemHoverBg: 'rgba(241, 245, 249, 0.95)',
    itemActiveBg: 'rgba(102, 201, 179, 0.14)',
    itemActiveText: '#2f9c85',
    checkColor: '#43b39c',
    flagBorder: 'rgba(203, 213, 225, 0.8)'
  }
})

const triggerInlineStyle = computed(() => {
  const palette = activePalette.value
  if (props.theme === 'auto') return {}
  const baseStyle: Record<string, string | undefined> = {
    background: isTriggerHovered.value ? palette.triggerHoverBg : palette.triggerBg,
    borderColor: isTriggerHovered.value ? palette.triggerHoverBorder : palette.triggerBorder,
    color: isTriggerHovered.value ? palette.triggerHoverColor : palette.triggerColor,
    borderRadius: palette.triggerRadius,
    borderWidth: '1px',
    borderStyle: 'solid'
  }
  if (props.theme === 'mint') {
    baseStyle.width = '40px'
    baseStyle.height = '40px'
    baseStyle.transition = 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)'
    if (isTriggerHovered.value) {
      baseStyle.transform = 'translateY(-2px)'
      baseStyle.boxShadow = isDark.value
        ? '0 6px 18px rgba(67, 179, 156, 0.24)'
        : '0 8px 20px rgba(102, 201, 179, 0.2), 0 3px 10px rgba(102, 201, 179, 0.14)'
    } else {
      baseStyle.boxShadow = isDark.value
        ? '0 4px 14px rgba(0, 0, 0, 0.28)'
        : '0 2px 8px rgba(102, 201, 179, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.85)'
    }
  }
  return baseStyle
})

// 根据设备类型动态设置variant
const { isMobile } = useDevice()
const effectiveVariant = computed(() => props.variant ?? (isMobile.value ? 'ghost' : 'outline'))

// 当前语言图标和标签
const currentIcon = computed(() => {
  return Languages
})

const currentLabel = computed(() => {
  return currentLanguageConfig.value.nativeName
})

// 简单切换模式（用于按钮类型）
const toggleLanguage = () => {
  const currentIndex = supportedLanguages.findIndex(lang => lang.code === currentLocale.value)
  const nextIndex = (currentIndex + 1) % supportedLanguages.length
  const nextLanguage = supportedLanguages[nextIndex]
  
  switchLanguage(nextLanguage.code)
}

// 切换到指定语言
const switchToLanguage = (languageCode: string) => {
  // console.log('切换语言到:', languageCode)
  switchLanguage(languageCode as any)
  isOpen.value = false
  // console.log('语言切换完成，当前语言:', currentLocale.value)
}

// {{ AURA-X: Add - 悬停状态追踪用于深色模式下的悬停效果. Confirmed via zhi___(). }}
// 悬停状态追踪
const hoveredItem = ref<string | null>(null)

// 获取菜单项背景色
const getItemBgColor = (langCode: string) => {
  const isHovered = hoveredItem.value === langCode
  const isActive = currentLocale.value === langCode
  const palette = activePalette.value

  if (isActive) return palette.itemActiveBg
  if (isHovered) return palette.itemHoverBg
  return 'transparent'
}

const getItemTextColor = (langCode: string) => {
  const palette = activePalette.value
  return currentLocale.value === langCode ? palette.itemActiveText : palette.itemText
}

// {{ AURA-X: Modify - 改为鼠标悬停显示下拉菜单，添加延迟关闭. Confirmed via zhi___(). }}
// 延迟关闭定时器
let hideTimeout: ReturnType<typeof setTimeout> | null = null

const updateDropdownPosition = () => {
  if (buttonRef.value) {
    const element = (buttonRef.value as any).$el || buttonRef.value
    const rect = element.getBoundingClientRect()
    const menuWidth = 168
    const preferredLeft = rect.right - menuWidth
    const safeLeft = Math.max(12, Math.min(preferredLeft, window.innerWidth - menuWidth - 12))
    dropdownPosition.value = {
      top: rect.bottom + 6,
      left: safeLeft
    }
  }
}

// 显示下拉菜单（鼠标进入时）
const showDropdown = () => {
  // 清除关闭定时器
  if (hideTimeout) {
    clearTimeout(hideTimeout)
    hideTimeout = null
  }

  updateDropdownPosition()
  isOpen.value = true
}

// 点击切换下拉菜单（兼容移动端触摸）
const toggleDropdown = () => {
  if (isOpen.value) {
    isOpen.value = false
  } else {
    showDropdown()
  }
}

// 隐藏下拉菜单（鼠标离开时，延迟100ms）
const hideDropdown = () => {
  hideTimeout = setTimeout(() => {
    isOpen.value = false
  }, 100)
}

// 点击外部关闭
onClickOutside(dropdownRef, () => {
  isOpen.value = false
})

</script>

<template>
  <!-- 下拉菜单类型 - 推荐 -->
  <div
    v-if="type === 'dropdown'"
    class="relative"
    ref="dropdownRef"
    @mouseenter="showDropdown"
    @mouseleave="hideDropdown"
  >
    <Button
      ref="buttonRef"
      :variant="effectiveVariant"
      :size="size"
      :aria-label="`${t('language.current').value}: ${currentLabel}`"
      :style="triggerInlineStyle"
      class="language-trigger flex-shrink-0 transition-all duration-200"
      @mouseenter="isTriggerHovered = true"
      @mouseleave="isTriggerHovered = false"
      @click.stop="toggleDropdown"
    >
      <Languages class="language-trigger-icon" />
      <span v-if="showText" class="ml-2 hidden sm:inline">{{ currentLabel }}</span>
      <span class="sr-only">{{ t('language.switch') }}</span>
    </Button>

    <!-- {{ AURA-X: Modify - 鼠标悬停显示下拉菜单，支持落地页主题与深色模式适配. Confirmed via zhi___(). }} -->
    <!-- 使用 Teleport 传送到 body，完全脱离 3D 上下文 -->
    <Teleport to="body">
      <div
        v-if="isOpen"
        class="language-dropdown border"
        :style="{
          position: 'fixed',
          top: dropdownPosition.top + 'px',
          left: dropdownPosition.left + 'px',
          minWidth: '168px',
          padding: '6px',
          background: activePalette.panelBg,
          color: activePalette.itemText,
          borderColor: activePalette.panelBorder,
          borderRadius: activePalette.panelRadius,
          boxShadow: activePalette.panelShadow,
          opacity: '1',
          zIndex: 99999,
          transformStyle: 'flat'
        }"
        @mouseenter="showDropdown"
        @mouseleave="hideDropdown"
      >
      <div
        v-for="language in supportedLanguages"
        :key="language.code"
        @click.stop="switchToLanguage(language.code)"
        @mouseenter="hoveredItem = language.code"
        @mouseleave="hoveredItem = null"
        class="language-item flex items-center cursor-pointer transition-colors"
        :class="{ 'is-active': language.code === currentLocale }"
        :style="{
          gap: '10px',
          padding: '8px 12px',
          borderRadius: '8px',
          background: getItemBgColor(language.code)
        }"
      >
        <FlagImage
          :country-code="language.flag"
          :alt="`${language.nativeName}国旗`"
          class="rounded-[3px] border object-cover flex-shrink-0"
          :style="{ width: '20px', height: '14px', borderColor: activePalette.flagBorder }"
          preferred-source="flagcdn"
        />
        <span class="language-item-label font-medium flex-1 truncate" :style="{ fontSize: '14px', lineHeight: '20px', color: getItemTextColor(language.code) }">{{ language.nativeName }}</span>
        <span v-if="language.code === currentLocale" class="language-item-check font-bold flex-shrink-0" :style="{ fontSize: '13px', color: activePalette.checkColor }">✓</span>
      </div>
      </div>
    </Teleport>
  </div>

  <!-- 简单按钮类型 -->
  <Button
    v-else
    :variant="effectiveVariant"
    :size="size"
    @click="toggleLanguage"
    :title="`${t('language.current').value}: ${currentLabel}`"
    class="language-toggle"
  >
    <component :is="currentIcon" class="size-4" />
    <span v-if="showText" class="ml-2 hidden sm:inline">{{ currentLabel }}</span>
    <span class="sr-only">{{ t('language.switch') }}</span>
  </Button>
</template>

<style scoped>
.language-toggle {
  transition: all 0.2s ease-in-out;
  cursor: pointer;
}

.language-toggle:hover {
  transform: scale(1.05);
}

/* 语言切换按钮样式（使用 px 尺寸，避免 Bootstrap 3 主题 html{font-size:10px} 导致缩放变形） */
.language-trigger {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  padding: 0;
  line-height: 1;
  cursor: pointer;
}

.language-trigger-icon {
  display: block;
  flex-shrink: 0;
  width: 18px;
  height: 18px;
}

/* 下拉菜单入场动画（色彩由 activePalette 统一控制，避免覆盖暗黑/落地页主题） */
.language-dropdown {
  transform-origin: top right;
  animation: slideDown 0.15s ease-out;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-6px) scale(0.96);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* 确保下拉菜单项对齐 */
:deep(.dropdown-menu-item) {
  display: flex;
  align-items: center;
  transition: background-color 0.1s ease;
}

:deep(.dropdown-menu-item:hover) {
  background-color: hsl(var(--accent));
}

/* 防止下拉菜单内容溢出和滚动条 */
:deep([data-radix-dropdown-menu-content]) {
  max-height: 280px;
  overflow-y: auto;
  overflow-x: hidden;
  scrollbar-width: thin;
}

/* 自定义滚动条样式 */
:deep([data-radix-dropdown-menu-content]::-webkit-scrollbar) {
  width: 4px;
}

:deep([data-radix-dropdown-menu-content]::-webkit-scrollbar-track) {
  background: transparent;
}

:deep([data-radix-dropdown-menu-content]::-webkit-scrollbar-thumb) {
  background: hsl(var(--border));
  border-radius: 2px;
}
</style>
