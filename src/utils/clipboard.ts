/**
 * 跨浏览器剪贴板复制工具（完整兼容 iOS / macOS Safari 与微信/TG 内置浏览器）
 *
 * Safari 在异步请求之后或受限上下文中调用 navigator.clipboard.writeText 容易抛出 NotAllowedError，
 * 本工具在 Clipboard API 不可用或被拒时自动降级到 iOS 友好的 offscreen textarea + execCommand('copy')。
 */
export async function copyText(text: string): Promise<boolean> {
  if (!text) return false

  // 1. 优先尝试现代 Clipboard API（仅在安全上下文中有效）
  if (
    typeof navigator !== 'undefined' &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === 'function' &&
    (typeof window === 'undefined' || window.isSecureContext !== false)
  ) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // Safari 异步上下文拒绝时平滑进入降级方案
    }
  }

  // 2. 降级方案：兼容 iOS Safari 的只读 textarea 选区复制
  if (typeof document === 'undefined') return false

  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.setAttribute('aria-hidden', 'true')
  // 使用 16px 字号避免 iOS Safari 聚焦瞬间触发视口自动缩放
  textarea.style.position = 'fixed'
  textarea.style.top = '0'
  textarea.style.left = '-9999px'
  textarea.style.width = '2em'
  textarea.style.height = '2em'
  textarea.style.padding = '0'
  textarea.style.border = 'none'
  textarea.style.outline = 'none'
  textarea.style.boxShadow = 'none'
  textarea.style.background = 'transparent'
  textarea.style.fontSize = '16px'
  textarea.style.opacity = '0'

  const activeElement = document.activeElement as HTMLElement | null
  document.body.appendChild(textarea)

  let copied = false
  try {
    const isAppleTouch =
      typeof navigator !== 'undefined' &&
      (/iPad|iPhone|iPod/i.test(navigator.userAgent || '') ||
        (/Macintosh/i.test(navigator.userAgent || '') && navigator.maxTouchPoints > 1))

    if (isAppleTouch) {
      textarea.contentEditable = 'true'
      textarea.readOnly = false
      const range = document.createRange()
      range.selectNodeContents(textarea)
      const selection = window.getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
      textarea.setSelectionRange(0, text.length)
    } else {
      textarea.focus({ preventScroll: true })
      textarea.select()
      textarea.setSelectionRange(0, text.length)
    }

    copied = document.execCommand('copy')
  } catch {
    copied = false
  } finally {
    document.body.removeChild(textarea)
    if (activeElement && typeof activeElement.focus === 'function') {
      try {
        activeElement.focus({ preventScroll: true })
      } catch {
        // 忽略还原焦点异常
      }
    }
  }

  return copied
}
