/**
 * Xboard 自研本地验证码（slider / click / char）前端挑战器
 * 协议见后端 ImageCaptchaController / ImageChallenge：
 *  GET  /api/v1/passport/captcha?purpose=xxx  -> 404 表示该场景无需验证
 *  提交业务请求时附带头 X-XBoard-Captcha-Key / X-XBoard-Captcha-Code（Cookie 由浏览器自动携带）
 */

export type CaptchaPurpose =
  | 'login'
  | 'register'
  | 'forget'
  | 'sendEmailVerify'
  | 'loginWithMailLink'
  | 'sendLoginEmailCode'
  | 'loginWithEmailCode'

export interface CaptchaAnswer {
  key: string
  answer: string
}

const ROUTE_RE =
  /\/api\/v[12]\/passport\/(?:auth\/(login|register|forget|loginWithMailLink|sendLoginEmailCode|loginWithEmailCode)|comm\/(sendEmailVerify))$/

export function resolvePurposeFromUrl(url: string, method: string): CaptchaPurpose | null {
  if (String(method).toUpperCase() !== 'POST') return null
  try {
    const path = new URL(url, window.location.origin).pathname
    const m = ROUTE_RE.exec(path)
    return m ? ((m[1] || m[2]) as CaptchaPurpose) : null
  } catch {
    return null
  }
}

const STYLE_ID = 'clover-image-captcha-style'
const CSS = `
.cic-mask{position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,.45);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:16px}
.cic-card{background:#fff;border-radius:20px;padding:18px 18px 16px;max-width:100%;box-shadow:0 24px 60px rgba(15,23,42,.22);color:#1d1d1f;font-family:inherit}
html.dark .cic-card{background:#161e27;color:#f1f5f9}
.cic-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
.cic-title{font-size:16px;font-weight:600}
.cic-btn{border:none;background:rgba(102,201,179,.14);color:#1f8a75;width:30px;height:30px;border-radius:10px;cursor:pointer;font-size:16px;margin-left:6px}
.cic-status{font-size:13px;color:#64748b;margin:8px 0;text-align:center;min-height:18px}
.cic-board{position:relative;border-radius:12px;overflow:hidden;user-select:none;touch-action:none}
.cic-board img{display:block}
.cic-piece{position:absolute;left:0}
.cic-track{position:relative;height:44px;margin-top:12px;border-radius:12px;background:#eef3f8;overflow:hidden}
html.dark .cic-track{background:#1e2935}
.cic-fill{position:absolute;left:0;top:0;bottom:0;width:0;background:rgba(102,201,179,.3)}
.cic-tip{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:13px;color:#64748b;pointer-events:none}
.cic-thumb{position:absolute;left:0;top:0;width:44px;height:44px;border-radius:12px;background:linear-gradient(135deg,#43b39c,#66c9b3);color:#fff;display:flex;align-items:center;justify-content:center;cursor:grab;font-size:18px}
.cic-pin{position:absolute;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:#43b39c;color:#fff;font-size:12px;display:flex;align-items:center;justify-content:center;pointer-events:none}
.cic-prompt{font-size:13px;margin-bottom:8px;text-align:center}
.cic-char{display:flex;gap:8px;align-items:center}
.cic-char img{border-radius:8px;cursor:pointer;height:42px}
.cic-input{flex:1;height:42px;border-radius:12px;border:1px solid #cbd5e1;padding:0 12px;font-size:15px;text-transform:uppercase;background:transparent;color:inherit}
.cic-ok{margin-top:12px;width:100%;height:42px;border:none;border-radius:12px;background:linear-gradient(135deg,#43b39c,#66c9b3);color:#fff;font-weight:600;cursor:pointer}
`

function ensureStyle() {
  if (document.getElementById(STYLE_ID)) return
  const s = document.createElement('style')
  s.id = STYLE_ID
  s.textContent = CSS
  document.head.appendChild(s)
}

const esc = (v: unknown) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string))

// 串行化：同一时刻只弹一个挑战
let pending: Promise<unknown> = Promise.resolve()

/**
 * 请求并展示验证码；返回 null=用户取消，{bypass:true}=后端未启用该场景
 */
export function requestImageCaptcha(purpose: CaptchaPurpose): Promise<CaptchaAnswer | { bypass: true } | null> {
  const run = () => show(purpose)
  const p = pending.then(run, run)
  pending = p.catch(() => null)
  return p
}

function show(purpose: CaptchaPurpose): Promise<CaptchaAnswer | { bypass: true } | null> {
  ensureStyle()
  return new Promise((resolve) => {
    const mask = document.createElement('div')
    mask.className = 'cic-mask'
    mask.innerHTML = `<div class="cic-card" role="dialog" aria-modal="true">
      <div class="cic-head"><span class="cic-title">安全验证</span>
        <span><button type="button" class="cic-btn" data-r title="换一个">↻</button><button type="button" class="cic-btn" data-x title="取消">×</button></span></div>
      <div data-stage></div><div class="cic-status" data-status></div></div>`
    document.body.appendChild(mask)

    const stage = mask.querySelector('[data-stage]') as HTMLElement
    const status = mask.querySelector('[data-status]') as HTMLElement
    let key = ''
    let done = false
    const cleanups: Array<() => void> = []

    const finish = (r: CaptchaAnswer | { bypass: true } | null) => {
      if (done) return
      done = true
      cleanups.forEach((fn) => fn())
      mask.remove()
      resolve(r)
    }

    const renderSlider = (d: any) => {
      const w = d.width || 300
      const h = d.height || 140
      const ps = d.piece_size || 50
      const max = w - ps
      const t0 = performance.now()
      stage.innerHTML = `<div class="cic-board" style="width:${w}px;height:${h}px">
        <img src="${esc(d.bg)}" width="${w}" height="${h}" alt=""><img class="cic-piece" src="${esc(d.piece)}" width="${ps}" height="${ps}" style="top:${Number(d.y) || 0}px" alt=""></div>
        <div class="cic-track" style="width:${w}px"><div class="cic-fill"></div><div class="cic-tip">向右拖动滑块完成拼图</div><div class="cic-thumb">⇄</div></div>`
      const piece = stage.querySelector('.cic-piece') as HTMLElement
      const fill = stage.querySelector('.cic-fill') as HTMLElement
      const thumb = stage.querySelector('.cic-thumb') as HTMLElement
      const tip = stage.querySelector('.cic-tip') as HTMLElement
      let dragging = false
      let off = 0
      let cur = 0
      const upd = (x: number) => {
        cur = Math.max(0, Math.min(max, x))
        piece.style.left = cur + 'px'
        thumb.style.left = cur + 'px'
        fill.style.width = cur + 22 + 'px'
      }
      const down = (cx: number) => { dragging = true; off = cx - cur; tip.style.opacity = '0' }
      const move = (cx: number) => { if (dragging) upd(cx - off) }
      const up = () => {
        if (!dragging) return
        dragging = false
        const duration_ms = Math.max(1, Math.round(performance.now() - t0))
        finish({ key, answer: btoa(JSON.stringify({ x: Math.round(cur), duration_ms })) })
      }
      const onMouseMove = (e: MouseEvent) => move(e.clientX)
      const onTouchMove = (e: TouchEvent) => { if (dragging && e.touches[0]) { e.preventDefault(); move(e.touches[0].clientX) } }
      thumb.addEventListener('mousedown', (e) => { e.preventDefault(); down(e.clientX) })
      thumb.addEventListener('touchstart', (e) => { if (e.touches[0]) down(e.touches[0].clientX) }, { passive: true })
      window.addEventListener('mousemove', onMouseMove)
      window.addEventListener('mouseup', up)
      window.addEventListener('touchmove', onTouchMove, { passive: false })
      window.addEventListener('touchend', up)
      const off2 = () => {
        window.removeEventListener('mousemove', onMouseMove)
        window.removeEventListener('mouseup', up)
        window.removeEventListener('touchmove', onTouchMove)
        window.removeEventListener('touchend', up)
      }
      cleanups.push(off2)
      // 刷新时需要清理本次事件
      stage.dataset.off = '1'
      ;(stage as any).__off = off2
    }

    const renderClick = (d: any) => {
      const w = d.width || 300
      const h = d.height || 140
      const prompts: string[] = d.prompts || []
      const points: Array<{ x: number; y: number }> = []
      stage.innerHTML = `<div class="cic-prompt">请依次点击：<b>${prompts.map(esc).join(' → ')}</b></div>
        <div class="cic-board" style="width:${w}px;height:${h}px;cursor:pointer"><img src="${esc(d.image)}" width="${w}" height="${h}" alt=""></div>`
      const board = stage.querySelector('.cic-board') as HTMLElement
      board.addEventListener('click', (e) => {
        const r = board.getBoundingClientRect()
        points.push({ x: Math.round(((e.clientX - r.left) / r.width) * w), y: Math.round(((e.clientY - r.top) / r.height) * h) })
        const pin = document.createElement('span')
        pin.className = 'cic-pin'
        pin.textContent = String(points.length)
        pin.style.left = e.clientX - r.left + 'px'
        pin.style.top = e.clientY - r.top + 'px'
        board.appendChild(pin)
        if (points.length >= prompts.length) {
          const answer = btoa(JSON.stringify({ points }))
          setTimeout(() => finish({ key, answer }), 160)
        }
      })
    }

    const renderChar = (d: any) => {
      stage.innerHTML = `<div class="cic-char"><img src="${esc(d.image)}" width="132" height="42" alt="验证码" data-pic title="换一张">
        <input class="cic-input" maxlength="5" autocomplete="off" spellcheck="false" placeholder="5 位验证码"></div><button type="button" class="cic-ok">确定</button>`
      const input = stage.querySelector('input') as HTMLInputElement
      const submit = () => {
        const v = input.value.trim()
        if (v.length !== 5) { status.textContent = '请输入 5 位验证码'; return }
        finish({ key, answer: v })
      }
      stage.querySelector('[data-pic]')!.addEventListener('click', load)
      stage.querySelector('.cic-ok')!.addEventListener('click', submit)
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit() })
      input.focus()
    }

    async function load() {
      ;(stage as any).__off?.()
      ;(stage as any).__off = null
      status.textContent = '加载中…'
      stage.innerHTML = ''
      try {
        const res = await fetch('/api/v1/passport/captcha?purpose=' + encodeURIComponent(purpose), {
          cache: 'no-store',
          credentials: 'same-origin'
        })
        if (res.status === 404) return finish({ bypass: true })
        const body = await res.json()
        if (!res.ok || !body?.data?.key) throw new Error(body?.message || '验证码暂时不可用')
        key = body.data.key
        status.textContent = ''
        const mode = body.data.mode || 'char'
        if (mode === 'slider') renderSlider(body.data)
        else if (mode === 'click') renderClick(body.data)
        else renderChar(body.data)
      } catch (e: any) {
        status.textContent = (e?.message || '验证码获取失败') + '，点击右上角 ↻ 重试'
      }
    }

    mask.querySelector('[data-r]')!.addEventListener('click', load)
    mask.querySelector('[data-x]')!.addEventListener('click', () => finish(null))
    mask.addEventListener('mousedown', (e) => { if (e.target === mask) finish(null) })
    load()
  })
}

/** 给 axios 请求配置注入验证头；返回 false 表示用户取消 */
export async function attachCaptchaHeaders(config: any, purpose: CaptchaPurpose): Promise<boolean> {
  const r = await requestImageCaptcha(purpose)
  if (!r) return false
  if ('bypass' in r) return true
  config.headers = config.headers || {}
  config.headers['X-XBoard-Captcha-Key'] = r.key
  config.headers['X-XBoard-Captcha-Code'] = r.answer
  return true
}
