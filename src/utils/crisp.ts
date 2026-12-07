import type { RouteLocationNormalized, Router } from 'vue-router'

/**
 * Crisp 在线客服管理模块
 * - 隐藏 Crisp 原生亮蓝气泡，改由主题定制的 SupportLauncher 悬浮球接管入口。
 * - 严格限制仅在已登录的用户面板页面加载（登录页、落地页与管理端永不展示）。
 */

let crispLoaded = false
let crispListenersBound = false
let unreadCountCallback: ((count: number) => void) | null = null

export function getCrispWebsiteId(): string {
  const id = String((window as any).V2BOARD_CONFIG?.CRISP?.WEBSITE_ID || '').trim()
  return /^[0-9a-f-]{20,}$/i.test(id) ? id : ''
}

export function isCrispEnabled(): boolean {
  return Boolean(getCrispWebsiteId())
}

function shouldAllowCrisp(route: RouteLocationNormalized): boolean {
  const requiresAuth = route.matched.some((record) => record.meta?.requiresAuth === true)
  const isAdmin = route.matched.some((record) => record.meta?.isAdmin === true || record.meta?.isAdminPath === true)
  return requiresAuth && !isAdmin
}

function injectHideDefaultBubbleStyle(): void {
  if (typeof document === 'undefined' || document.getElementById('crisp-custom-launcher-style')) return
  const style = document.createElement('style')
  style.id = 'crisp-custom-launcher-style'
  // 隐藏 Crisp 原生右下角默认气泡按钮，仅保留对话框主体供自定义按钮唤起
  style.textContent = `
    .crisp-client .cc-tlyw .cc-kxkl,
    .crisp-client a[data-visible="true"][role="button"].cc-157aw,
    .crisp-client .cc-tlyw > a[role="button"] {
      display: none !important;
      visibility: hidden !important;
      pointer-events: none !important;
    }
  `
  document.head.appendChild(style)
}

function loadCrispScript(websiteId: string): void {
  if (crispLoaded || typeof document === 'undefined') return
  crispLoaded = true
  injectHideDefaultBubbleStyle()

  ;(window as any).$crisp = (window as any).$crisp || []
  ;(window as any).CRISP_WEBSITE_ID = websiteId

  // 默认隐藏 Crisp 原生入口，等待用户点击主题悬浮球时再打开聊天窗口
  ;(window as any).$crisp.push(['do', 'chat:hide'])

  if (!crispListenersBound) {
    crispListenersBound = true
    ;(window as any).$crisp.push([
      'on',
      'chat:closed',
      () => {
        ;(window as any).$crisp?.push(['do', 'chat:hide'])
      }
    ])
    ;(window as any).$crisp.push([
      'on',
      'message:received',
      () => {
        unreadCountCallback?.(1)
      }
    ])
    ;(window as any).$crisp.push([
      'on',
      'chat:opened',
      () => {
        unreadCountCallback?.(0)
      }
    ])
  }

  const s = document.createElement('script')
  s.src = 'https://client.crisp.chat/l.js'
  s.async = true
  document.head.appendChild(s)
}

function syncCrispVisibility(route: RouteLocationNormalized, websiteId: string): void {
  if (shouldAllowCrisp(route)) {
    loadCrispScript(websiteId)
    // 始终保持 Crisp 原生气泡隐藏，仅由 SupportLauncher 触发 chat:open
    ;(window as any).$crisp?.push(['do', 'chat:hide'])
  } else if ((window as any).$crisp) {
    ;(window as any).$crisp.push(['do', 'chat:close'])
    ;(window as any).$crisp.push(['do', 'chat:hide'])
  }
}

export function openCrispChat(): void {
  const id = getCrispWebsiteId()
  if (!id) return
  loadCrispScript(id)
  unreadCountCallback?.(0)
  ;(window as any).$crisp?.push(['do', 'chat:show'])
  ;(window as any).$crisp?.push(['do', 'chat:open'])
}

export function onCrispUnreadChange(cb: (count: number) => void): () => void {
  unreadCountCallback = cb
  return () => {
    if (unreadCountCallback === cb) {
      unreadCountCallback = null
    }
  }
}

export function initCrisp(router?: Router): void {
  const id = getCrispWebsiteId()
  if (!id) return

  if (!router) {
    loadCrispScript(id)
    return
  }

  router.isReady().then(() => {
    syncCrispVisibility(router.currentRoute.value, id)
  })

  router.afterEach((to) => {
    syncCrispVisibility(to, id)
  })
}
