import type { RouteLocationNormalized, Router } from 'vue-router'
import { apiClient } from '@/api/client'
import {
  isCrispEnabled,
  openCrispChat,
  onCrispUnreadChange,
  initCrisp
} from './crisp'

/**
 * 统一在线客服管理模块
 * - 当 config.json 配置了 CHATWOOT (BASE_URL + WEBSITE_TOKEN) 时启用自部署 Chatwoot；
 * - 否则自动回退到 Crisp，保证配置级秒回滚能力。
 * - 仅在已登录用户面板页面展示，并自动同步 XBoard HMAC 防伪身份与账号画像。
 */

interface ChatwootConfig {
  baseUrl: string
  websiteToken: string
}

interface ChatwootIdentityPayload {
  enabled?: boolean
  identifier?: string
  identifier_hash?: string
  email?: string
  name?: string
  custom_attributes?: Record<string, any>
}

let chatwootLoaded = false
let chatwootListenersBound = false
let chatwootIdentitySynced = false
let chatwootRouteAllowed = false
let chatwootPendingOpen = false
let cachedIdentity: ChatwootIdentityPayload | null = null
let identityFetchPromise: Promise<ChatwootIdentityPayload | null> | null = null
let identitySyncTimer: number | null = null
let customAttrsRefreshTimer: number | null = null
let unreadCountCallback: ((count: number) => void) | null = null
let unreadCount = 0

function hasUserAuthToken(): boolean {
  try {
    return Boolean(localStorage.getItem('v2board_token') || sessionStorage.getItem('v2board_token'))
  } catch {
    return false
  }
}

export function getChatwootConfig(): ChatwootConfig | null {
  const cfg = (window as any).V2BOARD_CONFIG?.CHATWOOT
  const baseUrl = String(cfg?.BASE_URL || '').trim().replace(/\/+$/, '')
  const websiteToken = String(cfg?.WEBSITE_TOKEN || '').trim()
  if (!baseUrl || !websiteToken) return null
  return { baseUrl, websiteToken }
}

function useChatwoot(): boolean {
  return Boolean(getChatwootConfig())
}

export function isSupportEnabled(): boolean {
  return useChatwoot() || isCrispEnabled()
}

function shouldAllowSupport(route: RouteLocationNormalized): boolean {
  const requiresAuth = route.matched.some((record) => record.meta?.requiresAuth === true)
  const isAdmin = route.matched.some((record) => record.meta?.isAdmin === true || record.meta?.isAdminPath === true)
  return requiresAuth && !isAdmin
}

function mapChatwootLocale(): string {
  try {
    const lang = String(localStorage.getItem('v2board_language') || navigator.language || 'zh-CN')
    if (lang.startsWith('zh-TW') || lang.startsWith('zh-HK')) return 'zh_TW'
    if (lang.startsWith('zh')) return 'zh_CN'
    if (lang.startsWith('ja')) return 'ja'
    if (lang.startsWith('ko')) return 'ko'
    if (lang.startsWith('en')) return 'en'
  } catch {
    // ignore storage errors
  }
  return 'zh_CN'
}

function syncDarkModeToChatwoot(): void {
  const cw = (window as any).$chatwoot
  if (!cw || !cw.hasLoaded || typeof cw.setColorScheme !== 'function') return
  const dark = document.documentElement.classList.contains('dark')
  try {
    cw.setColorScheme(dark ? 'dark' : 'light')
  } catch {
    // ignore if unsupported
  }
}

async function fetchChatwootIdentity(forceRefresh = false): Promise<ChatwootIdentityPayload | null> {
  if (!hasUserAuthToken()) return null
  if (!forceRefresh && cachedIdentity?.identifier) return cachedIdentity
  if (identityFetchPromise) return identityFetchPromise

  identityFetchPromise = (async () => {
    try {
      const data = await apiClient.getChatwootIdentity()
      if (data && data.enabled !== false && data.identifier) {
        cachedIdentity = data
        return data
      }
      return null
    } catch (error) {
      console.warn('[Support] 获取 Chatwoot 账号身份失败:', error)
      return null
    } finally {
      identityFetchPromise = null
    }
  })()

  return identityFetchPromise
}

function applyCustomAttributes(cw: any, data: ChatwootIdentityPayload): void {
  if (!cw?.hasLoaded || !data.custom_attributes || typeof cw.setCustomAttributes !== 'function') return
  try {
    cw.setCustomAttributes(data.custom_attributes)
  } catch (error) {
    console.warn('[Support] 同步 Chatwoot 自定义属性失败:', error)
  }
}

function stopIdentitySyncTimer(): void {
  if (identitySyncTimer !== null) {
    window.clearInterval(identitySyncTimer)
    identitySyncTimer = null
  }
}

function applyIdentityIfReady(): boolean {
  if (!chatwootRouteAllowed) return false
  const cw = (window as any).$chatwoot
  // 必须等待 iframe 完成加载（hasLoaded === true），否则 sdk.js 会提前写入 cw_user cookie 但丢失 postMessage
  if (!cw || !cw.hasLoaded || typeof cw.setUser !== 'function') return false
  if (!cachedIdentity || !cachedIdentity.identifier) return false

  try {
    if (!chatwootIdentitySynced) {
      cw.setUser(cachedIdentity.identifier, {
        email: cachedIdentity.email || undefined,
        name: cachedIdentity.name || undefined,
        identifier_hash: cachedIdentity.identifier_hash || undefined
      })
      chatwootIdentitySynced = true
      stopIdentitySyncTimer()
    }

    // set_user 在服务端可能切换/合并联系人，先发一次并在 1.5s 后再补写一次 custom_attributes 确保落到已验证联系人上
    const snapshot = cachedIdentity
    applyCustomAttributes(cw, snapshot)
    if (customAttrsRefreshTimer !== null) {
      window.clearTimeout(customAttrsRefreshTimer)
    }
    customAttrsRefreshTimer = window.setTimeout(() => {
      const latestCw = (window as any).$chatwoot
      if (latestCw?.hasLoaded && cachedIdentity) {
        applyCustomAttributes(latestCw, cachedIdentity)
      }
    }, 1500)
    return true
  } catch (error) {
    console.warn('[Support] 应用 Chatwoot 账号身份失败:', error)
    return false
  }
}

function ensureIdentitySyncLoop(): void {
  if (chatwootIdentitySynced || identitySyncTimer !== null || typeof window === 'undefined') return
  let attempts = 0
  identitySyncTimer = window.setInterval(() => {
    attempts += 1
    if (applyIdentityIfReady() || attempts >= 40) {
      stopIdentitySyncTimer()
    }
  }, 400)
}

async function syncChatwootIdentity(forceRefresh = false): Promise<void> {
  if (!chatwootRouteAllowed) return
  if (forceRefresh) {
    cachedIdentity = null
  }
  const data = await fetchChatwootIdentity(forceRefresh)
  if (!data) return
  if (!applyIdentityIfReady()) {
    ensureIdentitySyncLoop()
  }
}

function bindChatwootListeners(): void {
  if (chatwootListenersBound || typeof window === 'undefined') return
  chatwootListenersBound = true

  window.addEventListener('chatwoot:ready', () => {
    syncDarkModeToChatwoot()
    syncChatwootIdentity()
    if (chatwootPendingOpen) {
      chatwootPendingOpen = false
      try {
        ;(window as any).$chatwoot?.toggle('open')
      } catch {
        // ignore
      }
    }
  })

  window.addEventListener('chatwoot:on-message', () => {
    unreadCount += 1
    unreadCountCallback?.(unreadCount)
  })

  window.addEventListener('chatwoot:opened', () => {
    unreadCount = 0
    unreadCountCallback?.(0)
    syncDarkModeToChatwoot()
    // 每次打开窗口时刷新一次最新套餐/流量数据并同步 custom_attributes
    syncChatwootIdentity(true)
  })
}

function loadChatwootScript(cfg: ChatwootConfig): void {
  if (chatwootLoaded || typeof document === 'undefined') return
  chatwootLoaded = true
  bindChatwootListeners()

  const isDark = document.documentElement.classList.contains('dark')
  ;(window as any).chatwootSettings = {
    hideMessageBubble: true,
    position: 'right',
    locale: mapChatwootLocale(),
    type: 'standard',
    darkMode: isDark ? 'dark' : 'light'
  }

  const s = document.createElement('script')
  s.src = `${cfg.baseUrl}/packs/js/sdk.js`
  s.defer = true
  s.async = true
  s.onload = () => {
    try {
      ;(window as any).chatwootSDK?.run({
        websiteToken: cfg.websiteToken,
        baseUrl: cfg.baseUrl
      })
      ensureIdentitySyncLoop()
    } catch (error) {
      console.error('[Support] Chatwoot SDK 初始化失败:', error)
    }
  }
  document.head.appendChild(s)
}

function syncChatwootVisibility(route: RouteLocationNormalized, cfg: ChatwootConfig): void {
  chatwootRouteAllowed = shouldAllowSupport(route)
  if (chatwootRouteAllowed) {
    loadChatwootScript(cfg)
    syncChatwootIdentity()
  } else if ((window as any).$chatwoot) {
    try {
      ;(window as any).$chatwoot.toggle('close')
    } catch {
      // ignore
    }
  }
}

export function openSupportChat(): void {
  const cfg = getChatwootConfig()
  if (!cfg) {
    openCrispChat()
    return
  }
  // SupportLauncher 仅挂载于已登录用户面板，确保点击时允许身份同步
  chatwootRouteAllowed = true
  loadChatwootScript(cfg)
  unreadCount = 0
  unreadCountCallback?.(0)
  syncDarkModeToChatwoot()
  syncChatwootIdentity()
  const cw = (window as any).$chatwoot
  if (cw && typeof cw.toggle === 'function') {
    try {
      cw.toggle('open')
    } catch (error) {
      console.warn('[Support] 打开 Chatwoot 窗口失败:', error)
    }
  } else {
    chatwootPendingOpen = true
  }
}

export function onSupportUnreadChange(cb: (count: number) => void): () => void {
  if (!useChatwoot()) {
    return onCrispUnreadChange(cb)
  }
  unreadCountCallback = cb
  if (unreadCount > 0) cb(unreadCount)
  return () => {
    if (unreadCountCallback === cb) {
      unreadCountCallback = null
    }
  }
}

export function resetSupportSession(): void {
  chatwootIdentitySynced = false
  chatwootPendingOpen = false
  cachedIdentity = null
  identityFetchPromise = null
  stopIdentitySyncTimer()
  if (customAttrsRefreshTimer !== null) {
    window.clearTimeout(customAttrsRefreshTimer)
    customAttrsRefreshTimer = null
  }
  unreadCount = 0
  unreadCountCallback?.(0)
  try {
    ;(window as any).$chatwoot?.toggle?.('close')
    ;(window as any).$chatwoot?.reset?.()
  } catch {
    // ignore
  }
}

export function initSupport(router?: Router): void {
  const cfg = getChatwootConfig()
  if (!cfg) {
    initCrisp(router)
    return
  }

  if (!router) {
    chatwootRouteAllowed = true
    loadChatwootScript(cfg)
    syncChatwootIdentity()
    return
  }

  router.isReady().then(() => {
    syncChatwootVisibility(router.currentRoute.value, cfg)
  })

  router.afterEach((to) => {
    syncChatwootVisibility(to, cfg)
  })
}
