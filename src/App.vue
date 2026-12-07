<template>
  <n-config-provider
    :theme="naiveTheme"
    :theme-overrides="naiveThemeOverrides"
    :locale="naiveLocale"
    :date-locale="naiveDateLocale"
  >
    <n-loading-bar-provider>
      <n-dialog-provider>
        <n-notification-provider>
          <n-message-provider>
            <router-view />
            <ToastContainer />
          </n-message-provider>
        </n-notification-provider>
      </n-dialog-provider>
    </n-loading-bar-provider>
  </n-config-provider>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import {
  darkTheme,
  zhCN,
  dateZhCN,
  zhTW,
  dateZhTW,
  enUS,
  dateEnUS,
  jaJP,
  dateJaJP,
  koKR,
  dateKoKR,
  type GlobalThemeOverrides
} from 'naive-ui'
import ToastContainer from '@/components/ui/ToastContainer.vue'
import { useGlobalDarkMode } from '@/composables/useDarkMode'
import { useGlobalI18n } from '@/i18n'

const { isDark } = useGlobalDarkMode()
const { currentLocale } = useGlobalI18n()

const naiveTheme = computed(() => (isDark.value ? darkTheme : null))

const naiveThemeOverrides = computed<GlobalThemeOverrides>(() => {
  if (isDark.value) {
    return {
      common: {
        primaryColor: '#38bdf8',
        primaryColorHover: '#7dd3fc',
        primaryColorPressed: '#0284c7',
        primaryColorSuppl: '#0ea5e9',
        bodyColor: '#0b111a',
        cardColor: '#111a27',
        modalColor: '#111a27',
        popoverColor: '#162233',
        tableColor: '#111a27',
        inputColor: '#0f172a',
        borderColor: 'rgba(148, 163, 184, 0.18)',
        textColorBase: '#f1f5f9',
        textColor1: '#f1f5f9',
        textColor2: '#cbd5e1',
        textColor3: '#94a3b8'
      }
    }
  }
  return {
    common: {
      primaryColor: '#0369a1',
      primaryColorHover: '#0284c7',
      primaryColorPressed: '#075985',
      primaryColorSuppl: '#0d9488'
    }
  }
})

const naiveLocale = computed(() => {
  switch (currentLocale.value) {
    case 'zh-TW':
      return zhTW
    case 'en-US':
      return enUS
    case 'ja-JP':
      return jaJP
    case 'ko-KR':
      return koKR
    default:
      return zhCN
  }
})

const naiveDateLocale = computed(() => {
  switch (currentLocale.value) {
    case 'zh-TW':
      return dateZhTW
    case 'en-US':
      return dateEnUS
    case 'ja-JP':
      return dateJaJP
    case 'ko-KR':
      return dateKoKR
    default:
      return dateZhCN
  }
})
</script>

<style>
html {
  max-width: 100vw;
  overflow-x: clip;
}

body {
  margin: 0;
  padding: 0;
  max-width: 100vw;
  overflow-x: clip;
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Roboto, 'PingFang SC', sans-serif;
  transition: background-color 0.25s ease, color 0.25s ease;
}

html.dark body {
  background-color: #0b1117;
  color: #f1f5f9;
}

#app {
  min-height: 100vh;
  min-height: 100dvh;
  max-width: 100vw;
}
</style>
