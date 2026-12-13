/**
 * Safari 与移动端兼容的支付跳转 / 外链打开工具
 *
 * 解决的问题：
 * 1. iOS / iPadOS / macOS Safari 禁止在 await 异步回调之后调用 window.open()，会静默返回 null。
 * 2. 移动端直接走当前页跳转（window.location.assign）可顺利唤起支付宝/微信收银台，
 *    同时配合兜底弹窗确保用户切回浏览器或通过 Safari bfcache 返回后仍可重新点击或查单。
 * 3. 桌面端在点击事件最开始同步预开空白窗口，拿到 URL 后写入 location；若仍被拦截则降级至直链弹窗。
 */

import { isMobileOrTabletBrowser } from '@/utils/deviceDetection'

export type PaymentRedirectMode = 'same-tab' | 'new-tab' | 'fallback-modal'

export interface PaymentRedirectOutcome {
  mode: PaymentRedirectMode
  opened: boolean
  isMobile: boolean
}

const PREOPEN_HTML = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1.0" />
<title>正在前往支付页面…</title>
<style>
  html,body{margin:0;padding:0;height:100%;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Segoe UI",sans-serif;background:#f8fafc;color:#1e293b;display:flex;align-items:center;justify-content:center}
  .box{text-align:center;padding:28px 32px;border-radius:16px;background:#fff;box-shadow:0 12px 32px rgba(15,23,42,.08)}
  .spin{width:32px;height:32px;margin:0 auto 14px;border:3px solid rgba(3,105,161,.16);border-top-color:#0284c7;border-radius:50%;animation:s .8s linear infinite}
  @keyframes s{to{transform:rotate(360deg)}}
  .t{font-size:15px;font-weight:600;margin-bottom:6px}
  .d{font-size:13px;color:#64748b}
</style>
</head>
<body>
  <div class="box">
    <div class="spin"></div>
    <div class="t">正在安全跳转至支付页面…</div>
    <div class="d">请稍候，若长时间未跳转请返回原页面手动点击</div>
  </div>
</body>
</html>`

/**
 * 在用户点击事件的同步上下文（任何 await 之前）调用：
 * - 移动端/平板端返回 null（后续使用当前页跳转，避免 Safari 拦截与孤儿标签页）
 * - 桌面端同步预开空白窗口以保留用户手势权限
 */
export function preparePaymentWindow(): Window | null {
  if (typeof window === 'undefined') return null
  if (isMobileOrTabletBrowser()) return null

  try {
    const win = window.open('about:blank', '_blank')
    if (win) {
      try {
        win.document.open()
        win.document.write(PREOPEN_HTML)
        win.document.close()
      } catch {
        // 某些浏览器不允许写入 about:blank，不影响后续跳转
      }
      return win
    }
  } catch {
    // 浏览器严格拦截弹窗时返回 null，后续自动走降级直链弹窗
  }
  return null
}

/**
 * 当支付失败、返回二维码或免费/余额直接完成时关闭未使用的预开窗口
 */
export function closePreopenedWindow(win: Window | null | undefined): void {
  if (!win) return
  try {
    if (!win.closed) {
      win.close()
    }
  } catch {
    // 忽略跨域或已关闭窗口异常
  }
}

/**
 * 执行兼容 Safari 的支付链接跳转
 * 注意：调用方应先打开 PaymentRedirectModal 兜底弹窗，再调用本函数，
 * 以便移动端切回/bfcache 恢复或桌面端被拦截时用户始终有可点击的直链和查单入口。
 */
export function executePaymentRedirect(
  url: string,
  preopenedWindow?: Window | null
): PaymentRedirectOutcome {
  const isMobile = isMobileOrTabletBrowser()

  if (!url) {
    closePreopenedWindow(preopenedWindow)
    return { mode: 'fallback-modal', opened: false, isMobile }
  }

  // 1. 移动端 / iOS / iPadOS：当前页直接跳转，100% 不受弹窗拦截，并可正常拉起支付宝/微信 App
  if (isMobile) {
    closePreopenedWindow(preopenedWindow)
    // 稍微延后一个宏任务，确保兜底弹窗状态已经渲染并写入页面（返回时立即可见）
    window.setTimeout(() => {
      try {
        window.location.assign(url)
      } catch {
        window.location.href = url
      }
    }, 60)
    return { mode: 'same-tab', opened: true, isMobile: true }
  }

  // 2. 桌面端：优先写入点击瞬间同步预开的窗口（规避 macOS Safari 拦截）
  if (preopenedWindow && !preopenedWindow.closed) {
    try {
      preopenedWindow.opener = null
    } catch {
      // 忽略只读 opener
    }
    try {
      preopenedWindow.location.replace(url)
      preopenedWindow.focus?.()
      return { mode: 'new-tab', opened: true, isMobile: false }
    } catch {
      closePreopenedWindow(preopenedWindow)
    }
  }

  // 3. 桌面端未预开窗口时尝试新开标签；若被拦截则走降级直链弹窗
  try {
    const openedWin = window.open(url, '_blank', 'noopener,noreferrer')
    if (openedWin) {
      return { mode: 'new-tab', opened: true, isMobile: false }
    }
  } catch {
    // 被拦截
  }

  return { mode: 'fallback-modal', opened: false, isMobile: false }
}

/**
 * 安全打开外部链接（如 Telegram 深度链接、活动公告外部链接），兼容 Safari 异步拦截
 */
export function openExternalLinkSafely(
  url: string,
  preopenedWindow?: Window | null
): boolean {
  if (!url) {
    closePreopenedWindow(preopenedWindow)
    return false
  }

  const isMobile = isMobileOrTabletBrowser()
  if (isMobile) {
    closePreopenedWindow(preopenedWindow)
    try {
      window.location.assign(url)
      return true
    } catch {
      window.location.href = url
      return true
    }
  }

  if (preopenedWindow && !preopenedWindow.closed) {
    try {
      preopenedWindow.opener = null
    } catch {
      // ignore
    }
    try {
      preopenedWindow.location.replace(url)
      preopenedWindow.focus?.()
      return true
    } catch {
      closePreopenedWindow(preopenedWindow)
    }
  }

  try {
    const win = window.open(url, '_blank', 'noopener,noreferrer')
    if (win) return true
  } catch {
    // ignore
  }

  return false
}

/**
 * 识别 XBoard / V2Board 创建订单时返回的“已有未支付订单”错误
 */
export function isUnpaidOrderConflictError(errorMessage: string): boolean {
  if (!errorMessage) return false
  return /未付款|未支付|待支付|开通中|unpaid|pending\s+order/i.test(errorMessage)
}
