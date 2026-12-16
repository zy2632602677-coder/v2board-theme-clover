/**
 * Xboard 定向会话公告（SessionNotice）
 * 登录态进入 dashboard 等页面时拉取 /api/v1/session-notice/current 并依次弹出，关闭时回执 /ack
 */
import type { Router } from 'vue-router'
import { apiClient } from '@/api/client'
import { claimNoticeLayer, releaseNoticeLayer, waitForGrantNoticeGate } from '@/composables/useNoticeModalSync'
import { isXboardBackend } from '@/utils/configLoader'
import { openExternalLinkSafely } from '@/utils/paymentRedirect'

const STYLE_ID = 'clover-session-notice-style'
const CSS = `
.csn-mask{position:fixed;inset:0;z-index:99990;background:rgba(15,23,42,.5);display:flex;align-items:center;justify-content:center;padding:max(16px,env(safe-area-inset-top,16px)) 16px max(16px,env(safe-area-inset-bottom,16px));overscroll-behavior:contain}
.csn-card{width:420px;max-width:100%;max-height:86dvh;display:flex;flex-direction:column;border-radius:20px;padding:22px;background:#fff;color:#1d1d1f;box-shadow:0 24px 60px rgba(15,23,42,.25);background-size:cover;background-position:center}
html.dark .csn-card{background-color:#161e27;color:#f1f5f9}
.csn-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-shrink:0}
.csn-title{font-size:17px;font-weight:700;margin:0}
.csn-x{border:none;background:transparent;font-size:22px;min-width:36px;min-height:36px;cursor:pointer;color:inherit;opacity:.6;touch-action:manipulation}
.csn-body{white-space:pre-wrap;font-size:14px;line-height:1.7;max-height:50dvh;overflow:auto;overscroll-behavior:contain}
.csn-foot{margin-top:18px;text-align:right;flex-shrink:0}
.csn-btn{border:none;border-radius:12px;padding:0 22px;min-height:44px;font-weight:600;color:#fff;background:linear-gradient(135deg,#43b39c,#66c9b3);cursor:pointer;touch-action:manipulation}
`

const THEME_BG: Record<string, string> = {
  orbit: 'linear-gradient(135deg,#e0f2fe,#ede9fe)',
  night: 'linear-gradient(135deg,#0f172a,#1e293b)',
  paper: 'linear-gradient(135deg,#fffbeb,#fef3c7)',
  tide: 'linear-gradient(135deg,#ccfbf1,#cffafe)',
  amber: 'linear-gradient(135deg,#ffedd5,#fed7aa)'
}

function sessionId(): string {
  const k = 'clover-notice-session'
  let v = ''
  try { v = sessionStorage.getItem(k) || '' } catch { /* ignore */ }
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(v)) {
    v = (Date.now().toString(36) + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)).replace(/[^A-Za-z0-9_-]/g, '')
    while (v.length < 16) v += '0'
    v = v.slice(0, 32)
    try { sessionStorage.setItem(k, v) } catch { /* ignore */ }
  }
  return v
}

function openNotice(item: any): Promise<void> {
  return new Promise((resolve) => {
    if (!document.getElementById(STYLE_ID)) {
      const s = document.createElement('style')
      s.id = STYLE_ID
      s.textContent = CSS
      document.head.appendChild(s)
    }
    const mask = document.createElement('div')
    mask.className = 'csn-mask'
    const card = document.createElement('div')
    card.className = 'csn-card'
    if (THEME_BG[item.theme]) card.style.backgroundImage = THEME_BG[item.theme]
    if (item.theme === 'night') card.style.color = '#f1f5f9'
    if (item.bg_color) card.style.background = String(item.bg_color)
    if (item.bg_image_url) {
      const u = String(item.bg_image_url).replace(/["'()\\]/g, '')
      card.style.backgroundImage = `linear-gradient(180deg,rgba(15,23,42,.35),rgba(15,23,42,.62)),url("${u}")`
      if (!item.text_color) card.style.color = '#fff'
    }
    if (item.text_color) card.style.color = String(item.text_color)

    const head = document.createElement('div')
    head.className = 'csn-head'
    const h = document.createElement('h3')
    h.className = 'csn-title'
    h.textContent = item.title || '公告'
    const x = document.createElement('button')
    x.className = 'csn-x'
    x.textContent = '×'
    head.append(h, x)
    const body = document.createElement('div')
    body.className = 'csn-body'
    body.textContent = item.content || ''
    const foot = document.createElement('div')
    foot.className = 'csn-foot'
    const btn = document.createElement('button')
    btn.className = 'csn-btn'
    btn.textContent = item.button_text || '知道了'
    foot.append(btn)
    card.append(head, body, foot)
    mask.append(card)
    document.body.append(mask)

    const close = (follow: boolean) => {
      mask.remove()
      apiClient.ackSessionNotice(Number(item.id), sessionId())
      if (follow && item.button_url) {
        if (/^https?:\/\//i.test(item.button_url)) {
          if (!openExternalLinkSafely(item.button_url)) {
            location.href = item.button_url
          }
        } else {
          location.href = item.button_url
        }
      }
      resolve()
    }
    x.addEventListener('click', () => close(false))
    btn.addEventListener('click', () => close(true))
    mask.addEventListener('click', (e) => { if (e.target === mask && item.mask_close !== false) close(false) })
  })
}

export function initSessionNotice(router: Router): void {
  if (!isXboardBackend()) return
  let running = false
  let shown = new Set<number>()
  let lastToken = ''

  router.afterEach(async (to) => {
    const token = localStorage.getItem('v2board_token') || sessionStorage.getItem('v2board_token') || ''
    if (!token || to.meta?.requiresAuth === false || running) return
    if (token !== lastToken) { lastToken = token; shown = new Set() }
    const page = String(to.name || '').toLowerCase() === 'dashboard' ? 'dashboard' : 'other'
    running = true
    try {
      // 仪表盘场景先让行最高优先级的「流量与套餐变动」一次性弹窗，避免双层遮罩重叠
      if (page === 'dashboard') {
        await new Promise((r) => setTimeout(r, 80))
        await waitForGrantNoticeGate()
      }
      const list = await apiClient.getSessionNotices(sessionId())
      for (const item of list) {
        if (!item || shown.has(item.id)) continue
        if (item.pages === 'dashboard' && page !== 'dashboard') continue
        if (page === 'dashboard') {
          await waitForGrantNoticeGate()
        }
        shown.add(item.id)
        claimNoticeLayer('session')
        try {
          await openNotice(item)
        } finally {
          releaseNoticeLayer('session')
        }
      }
    } catch {
      /* 公告失败不影响主流程 */
    } finally {
      running = false
    }
  })
}
