import type { RouteLocationNormalized, Router } from 'vue-router'

/**
 * Crisp 在线客服（工单禁用后的客服入口）
 * 在 config.json 配置 CRISP.WEBSITE_ID 后自动加载；留空则不加载。
 * 在登录页及前置落地页等无需登录的页面隐藏右下角 Crisp 图标。
 */

function shouldShowCrisp(route: RouteLocationNormalized): boolean {
  const requiresAuth = route.matched.some((record) => record.meta?.requiresAuth === true)
  const isAdmin = route.matched.some((record) => record.meta?.isAdmin === true || record.meta?.isAdminPath === true)
  return requiresAuth && !isAdmin
}

function loadCrispScript(websiteId: string): void {
  if ((window as any).$crisp) return
  ;(window as any).$crisp = []
  ;(window as any).CRISP_WEBSITE_ID = websiteId
  const s = document.createElement('script')
  s.src = 'https://client.crisp.chat/l.js'
  s.async = true
  document.head.appendChild(s)
}

function syncCrispVisibility(route: RouteLocationNormalized, websiteId: string): void {
  if (shouldShowCrisp(route)) {
    loadCrispScript(websiteId)
    ;(window as any).$crisp?.push(['do', 'chat:show'])
  } else if ((window as any).$crisp) {
    ;(window as any).$crisp.push(['do', 'chat:hide'])
  }
}

export function initCrisp(router?: Router): void {
  const id = String((window as any).V2BOARD_CONFIG?.CRISP?.WEBSITE_ID || '').trim()
  if (!id || !/^[0-9a-f-]{20,}$/i.test(id)) return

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
