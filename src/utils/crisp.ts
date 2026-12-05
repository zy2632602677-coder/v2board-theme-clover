/**
 * Crisp 在线客服（工单禁用后的客服入口）
 * 在 config.json 配置 CRISP.WEBSITE_ID 后自动加载；留空则不加载。
 */
export function initCrisp(): void {
  const id = String((window as any).V2BOARD_CONFIG?.CRISP?.WEBSITE_ID || '').trim()
  if (!id || !/^[0-9a-f-]{20,}$/i.test(id) || (window as any).$crisp) return
  ;(window as any).$crisp = []
  ;(window as any).CRISP_WEBSITE_ID = id
  const s = document.createElement('script')
  s.src = 'https://client.crisp.chat/l.js'
  s.async = true
  document.head.appendChild(s)
}
