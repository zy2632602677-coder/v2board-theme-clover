import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { apiClient, type LoginRequest, type UserInfo } from '@/api/client'
import { resetSupportSession } from '@/utils/support'

const TOKEN_KEY = 'v2board_token'
const USER_KEY = 'v2board_user'
const AUTH_VERIFY_TTL = 5 * 60 * 1000 // 5 分钟内不重复请求 checkLogin

export const useAuthStore = defineStore('auth', () => {
  // 状态
  const token = ref<string>('')
  const user = ref<UserInfo | null>(null)
  const isLoading = ref(false)
  const rememberMe = ref(false)
  const lastVerifiedAt = ref<number>(0)
  let pendingCheckPromise: Promise<boolean> | null = null

  // 根据当前登录模式选择持久化位置：勾选“记住我”用 localStorage，否则用 sessionStorage（关闭浏览器自动失效）
  const getActiveStorage = (): Storage => {
    if (rememberMe.value || localStorage.getItem(TOKEN_KEY)) {
      return localStorage
    }
    return sessionStorage
  }

  const saveToken = (authToken: string, remember: boolean) => {
    rememberMe.value = remember
    const target = remember ? localStorage : sessionStorage
    const other = remember ? sessionStorage : localStorage
    other.removeItem(TOKEN_KEY)
    other.removeItem(USER_KEY)
    target.setItem(TOKEN_KEY, authToken)
  }

  const persistUser = (userInfo: UserInfo | null = user.value) => {
    if (!userInfo) return
    const target = getActiveStorage()
    target.setItem(USER_KEY, JSON.stringify(userInfo))
  }

  // 计算属性
  const isAuthenticated = computed(() => !!token.value && !!user.value)

  // 判断用户是否有有效套餐
  const hasValidPlan = computed(() => {
    if (!user.value) return false
    return user.value.plan_id !== null && user.value.plan_id !== undefined
  })

  // 从 localStorage / sessionStorage 恢复状态
  const initAuth = () => {
    const localToken = localStorage.getItem(TOKEN_KEY)
    const sessionToken = sessionStorage.getItem(TOKEN_KEY)
    const savedToken = localToken || sessionToken
    const storage = localToken ? localStorage : sessionStorage
    rememberMe.value = Boolean(localToken)

    if (savedToken) {
      token.value = savedToken
      apiClient.setAuthToken(savedToken)
    }

    const savedUser = storage.getItem(USER_KEY)
    if (savedUser) {
      try {
        user.value = JSON.parse(savedUser)
      } catch (error) {
        console.error('解析用户信息失败:', error)
        storage.removeItem(USER_KEY)
      }
    }
  }

  // 设置认证数据（用于注册后直接登录）
  const setAuthData = async (authData: any, remember = true) => {
    isLoading.value = true
    try {
      // 优先使用auth_data，如果没有则使用token
      const authToken = authData.auth_data || authData.token

      token.value = authToken

      // 设置API客户端的认证token
      apiClient.setAuthToken(authToken)

      // 写入对应存储
      saveToken(authToken, remember)

      // 获取用户信息
      await fetchUserInfo()
    } catch (error) {
      console.error('设置认证数据失败:', error)
      throw error
    } finally {
      isLoading.value = false
    }
  }

  // 登录
  const login = async (credentials: LoginRequest) => {
    isLoading.value = true
    try {
      const { remember = false, ...apiPayload } = credentials
      const response = await apiClient.login(apiPayload)

      // 优先使用auth_data，如果没有则使用token
      const authToken = response.auth_data || response.token

      token.value = authToken

      // 设置API客户端的认证token
      apiClient.setAuthToken(authToken)

      // 根据是否勾选“记住我”决定写入 localStorage 或 sessionStorage
      saveToken(authToken, Boolean(remember))

      // 获取用户信息
      await fetchUserInfo()

      return response
    } catch (error) {
      console.error('登录失败:', error)
      throw error
    } finally {
      isLoading.value = false
    }
  }

  // 获取用户信息
  const fetchUserInfo = async () => {
    try {
      const userInfo = await apiClient.getUserInfo()
      user.value = userInfo
      persistUser(userInfo)
      lastVerifiedAt.value = Date.now()
    } catch (error: any) {
      console.error('获取用户信息失败:', error)
      const status = error?.response?.status

      // 仅在明确的 401 未认证时执行登出；网络超时、5xx 或业务 403 保留现有登录态避免误踢出
      if (status === 401) {
        logout()
        throw error
      }
      if (status === 403 && !user.value) {
        user.value = {
          id: 0,
          email: 'unknown@example.com',
          transfer_enable: 0,
          device_limit: 0,
          last_login_at: Date.now() / 1000,
          created_at: Date.now() / 1000,
          banned: false,
          expired_at: null,
          balance: 0,
          commission_balance: 0,
          plan_id: null,
          uuid: '',
          u: 0,
          d: 0
        }
        persistUser(user.value)
      }
    }
  }

  // 判断当前是否需要向服务端复验登录态
  const needsVerification = (): boolean => {
    if (!token.value) return false
    if (!user.value) return true
    return Date.now() - lastVerifiedAt.value > AUTH_VERIFY_TTL
  }

  // 检查登录状态（支持 TTL 缓存与并发去重）
  const checkAuth = async (force = false): Promise<boolean> => {
    if (!token.value) return false

    if (!force && user.value && Date.now() - lastVerifiedAt.value <= AUTH_VERIFY_TTL) {
      return true
    }

    if (pendingCheckPromise) {
      return pendingCheckPromise
    }

    pendingCheckPromise = (async () => {
      try {
        const status = await apiClient.checkLoginStatus()
        if (status === 'invalid') {
          console.log('🔒 Token验证失效，执行登出')
          logout()
          return false
        }

        if (status === 'network_error') {
          // 网络抖动或后端暂时不可用时保留现有登录态，不强制踢出用户
          if (!user.value) {
            await fetchUserInfo().catch(() => {})
          }
          return Boolean(token.value)
        }

        // 如果没有用户信息，尝试获取
        if (!user.value) {
          await fetchUserInfo()
        }

        lastVerifiedAt.value = Date.now()
        return true
      } catch (error: any) {
        console.error('检查登录状态失败:', error)

        if (error.response?.status === 401) {
          console.log('🔒 Token已过期或无效，执行登出')
          logout()
          return false
        }

        return Boolean(token.value)
      } finally {
        pendingCheckPromise = null
      }
    })()

    return pendingCheckPromise
  }

  // 登出（同时清理 localStorage 与 sessionStorage）
  const logout = () => {
    token.value = ''
    user.value = null
    rememberMe.value = false
    lastVerifiedAt.value = 0
    pendingCheckPromise = null

    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    sessionStorage.removeItem(TOKEN_KEY)
    sessionStorage.removeItem(USER_KEY)

    // 清除API客户端的认证token
    apiClient.clearAuthToken()
    resetSupportSession()
  }

  return {
    // 状态
    token,
    user,
    isLoading,
    rememberMe,

    // 计算属性
    isAuthenticated,
    hasValidPlan,

    // 方法
    initAuth,
    setAuthData,
    persistUser,
    login,
    logout,
    fetchUserInfo,
    checkAuth,
    needsVerification
  }
})
