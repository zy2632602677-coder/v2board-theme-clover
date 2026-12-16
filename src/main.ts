import { createApp } from 'vue'
import { createPinia } from 'pinia'
import {
  create,
  NAlert,
  NButton,
  NButtonGroup,
  NCard,
  NCheckbox,
  NCheckboxGroup,
  NConfigProvider,
  NDescriptions,
  NDescriptionsItem,
  NDialogProvider,
  NDivider,
  NDropdown,
  NEmpty,
  NForm,
  NFormItem,
  NGrid,
  NGridItem,
  NIcon,
  NInput,
  NInputGroup,
  NInputNumber,
  NLayoutContent,
  NLayoutHeader,
  NLoadingBarProvider,
  NMessageProvider,
  NModal,
  NNotificationProvider,
  NPagination,
  NProgress,
  NRadio,
  NRadioButton,
  NRadioGroup,
  NResult,
  NSelect,
  NSpace,
  NSpin,
  NStatistic,
  NSwitch,
  NTabPane,
  NTabs,
  NTag,
  NText,
  NTooltip
} from 'naive-ui'
import App from './App.vue'
import router, { initializeAdminRoute } from './router'
import { useAuthStore } from './stores/auth'
import { apiClient } from './api/client'
import { initializeConfig, getLogoConfig, isXboardBackend } from './utils/configLoader'
import { initSupport } from './utils/support'
import { initSessionNotice } from './utils/sessionNotice'
import { exposeAppVersion } from './utils/appVersion'
import { useGlobalI18n } from './i18n'

const naive = create({
  components: [
    NAlert,
    NButton,
    NButtonGroup,
    NCard,
    NCheckbox,
    NCheckboxGroup,
    NConfigProvider,
    NDescriptions,
    NDescriptionsItem,
    NDialogProvider,
    NDivider,
    NDropdown,
    NEmpty,
    NForm,
    NFormItem,
    NGrid,
    NGridItem,
    NIcon,
    NInput,
    NInputGroup,
    NInputNumber,
    NLayoutContent,
    NLayoutHeader,
    NLoadingBarProvider,
    NMessageProvider,
    NModal,
    NNotificationProvider,
    NPagination,
    NProgress,
    NRadio,
    NRadioButton,
    NRadioGroup,
    NResult,
    NSelect,
    NSpace,
    NSpin,
    NStatistic,
    NSwitch,
    NTabPane,
    NTabs,
    NTag,
    NText,
    NTooltip
  ]
})

exposeAppVersion()

// 引入全局样式
import './styles/tailwind.css'  // Tailwind CSS v4 - 优先加载
import './styles/mobile.css'
import './styles/design-system.css'
import './styles/mobile-components.css'
import './styles/components/index.scss'
import './styles/dark-theme.css'

// 异步初始化应用
async function initApp() {
  // 并行初始化多语言系统与配置，避免首屏显示原始翻译键
  const { initializeI18n } = useGlobalI18n()
  await Promise.all([
    initializeI18n(),
    initializeConfig()
  ])

  // 初始化管理员路由（Xboard 使用原生后台，不初始化）
  if (!isXboardBackend()) {
    await initializeAdminRoute()
  }

  // 初始化API客户端baseURL
  // 不使用配置中的真实API URL，始终通过代理访问
  apiClient.setBaseURL('')
  console.log('🔒 API客户端已配置为使用代理，真实后端地址已隐藏')

  // 更新页面标题
  const config = (window as any).V2BOARD_CONFIG
  document.title = getLogoConfig(config).text

  const app = createApp(App)
  const pinia = createPinia()

  app.use(pinia)

  // 在挂载路由前先行恢复本地认证状态，确保首次路由守卫即可识别已登录用户
  const authStore = useAuthStore()
  authStore.initAuth()

  app.use(router)
  app.use(naive)
  app.config.globalProperties.$isXboard = isXboardBackend()
  initSupport(router)
  initSessionNotice(router)

  // 仅非 Xboard 后端按需初始化管理员认证状态，减少首屏阻塞
  if (!isXboardBackend()) {
    import('./stores/adminAuth').then(({ useAdminAuthStore }) => {
      const adminAuthStore = useAdminAuthStore()
      adminAuthStore.initAdminAuth()
    })
  }

  // 设置全局token过期事件监听
  setupTokenExpirationHandling(authStore)

  app.mount('#app')
}

// Token过期处理设置
function setupTokenExpirationHandling(authStore: any) {
  // 用户token过期事件监听
  window.addEventListener('user-token-expired', (_event: any) => {
    console.log('🔒 用户Token已过期，自动登出')

    // 清除用户认证状态
    authStore.logout()

    // 跳转到用户登录页
    router.push('/login')
  })

  // 管理员token过期事件监听
  window.addEventListener('admin-token-expired', (_event: any) => {
    console.log('🔒 管理员Token已过期，自动登出')

    // 清除管理员认证状态
    localStorage.removeItem('admin_authorization')

    // 获取管理员登录路径（从配置）
    try {
      const adminPath = (window as any).V2BOARD_ADMIN_PATH ||
                        localStorage.getItem('v2board_admin_path')

      if (adminPath) {
        console.log('跳转到管理员登录页:', `/${adminPath}`)
        router.push(`/${adminPath}`)
      } else {
        console.error('无法获取管理员路径，跳转到首页')
        router.push('/')
      }
    } catch (error) {
      console.error('管理员登录跳转失败:', error)
      router.push('/')
    }
  })

  // 通用token过期事件监听（兼容性）
  window.addEventListener('token-expired', (_event: any) => {
    console.log('🔒 Token已过期，自动登出')

    // 清除认证状态
    authStore.logout()

    // 跳转到登录页（避免在管理员页面时跳转错误）
    const currentPath = router.currentRoute.value.path
    const adminPath = (window as any).V2BOARD_ADMIN_PATH ||
                      localStorage.getItem('v2board_admin_path')

    if (currentPath.includes('/admin/') || (adminPath && currentPath.includes(`/${adminPath}`))) {
      // 管理员页面，跳转到管理员登录
      if (adminPath) {
        router.push(`/${adminPath}`)
      } else {
        console.error('无法获取管理员路径，跳转到首页')
        router.push('/')
      }
    } else {
      // 普通用户页面，跳转到用户登录
      router.push('/login')
    }
  })

  // 定时检查token有效性（每5分钟检查一次）
  setInterval(async () => {
    // 检查用户token
    if (authStore.isAuthenticated) {
      try {
        const isValid = await authStore.checkAuth()
        if (!isValid) {
          console.log('⏰ 定时检查发现用户token已过期')
        }
      } catch (error) {
        console.error('❌ 定时检查用户token失败:', error)
      }
    }

    // 检查管理员token
    const hasAdminToken = localStorage.getItem('admin_authorization')
    if (hasAdminToken) {
      try {
        // 简单检查管理员token是否存在，具体验证由路由守卫处理
        console.log('⏰ 定时检查管理员token存在')
      } catch (error) {
        console.error('❌ 定时检查管理员token失败:', error)
      }
    }
  }, 5 * 60 * 1000) // 5分钟

  // 页面可见性变化时检查token（用户切换回页面时）
  document.addEventListener('visibilitychange', async () => {
    if (!document.hidden) {
      // 检查用户token
      if (authStore.isAuthenticated) {
        try {
          const isValid = await authStore.checkAuth()
          if (!isValid) {
            console.log('👁️ 页面重新可见时发现用户token已过期')
          }
        } catch (error) {
          console.error('❌ 页面可见性检查用户token失败:', error)
        }
      }

      // 检查管理员token
      const hasAdminToken = localStorage.getItem('admin_authorization')
      if (hasAdminToken) {
        try {
          // 简单检查管理员token是否存在，具体验证由路由守卫处理
          console.log('👁️ 页面重新可见时检查管理员token存在')
        } catch (error) {
          console.error('❌ 页面可见性检查管理员token失败:', error)
        }
      }
    }
  })
}

// 启动应用
initApp().catch(error => {
  console.error('❌ 应用初始化失败:', error)

  // 即使配置加载失败，也要启动应用（使用默认配置）
  const app = createApp(App)
  const pinia = createPinia()

  app.use(pinia)
  app.use(router)
  app.use(naive)

  app.mount('#app')
})
