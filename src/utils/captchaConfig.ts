import { ref } from 'vue'

export type CaptchaService = 'none' | 'image' | 'turnstile' | 'recaptcha' | 'recaptcha-v3'
export type CaptchaSource = 'theme' | 'xboard' | 'v2board' | 'none'

export interface ResolvedCaptchaConfig {
  SERVICE: CaptchaService
  PAGES: {
    LOGIN: boolean
    REGISTER: boolean
  }
  TURNSTILE: {
    SITE_KEY: string
    THEME: string
    SIZE: string
  }
  RECAPTCHA: {
    SITE_KEY: string
    THEME: string
    SIZE: string
  }
  SOURCE: CaptchaSource
}

// 响应式版本号：后端配置异步拉回后自动触发依赖组件重新计算
const captchaConfigVersion = ref(0)
let cachedBackendConfig: Record<string, any> | null = null

const isTruthy = (value: unknown): boolean => {
  return value === true || value === 1 || value === '1' || value === 'true'
}

const normalizeService = (value: unknown): CaptchaService => {
  const service = String(value || '').trim().toLowerCase()
  if (service === 'turnstile' || service === 'recaptcha' || service === 'recaptcha-v3' || service === 'image') {
    return service
  }
  return 'none'
}

const hasLocalThemeCaptcha = (config: any): boolean => {
  const service = normalizeService(config?.CAPTCHA?.SERVICE)
  if (service === 'none') return false
  if (service === 'turnstile') return Boolean(String(config?.CAPTCHA?.TURNSTILE?.SITE_KEY || '').trim())
  if (service === 'recaptcha' || service === 'recaptcha-v3') {
    return Boolean(String(config?.CAPTCHA?.RECAPTCHA?.SITE_KEY || '').trim())
  }
  return false
}

const emptyCaptchaConfig = (): ResolvedCaptchaConfig => ({
  SERVICE: 'none',
  PAGES: {
    LOGIN: false,
    REGISTER: false
  },
  TURNSTILE: {
    SITE_KEY: '',
    THEME: 'auto',
    SIZE: 'flexible'
  },
  RECAPTCHA: {
    SITE_KEY: '',
    THEME: 'light',
    SIZE: 'normal'
  },
  SOURCE: 'none'
})

/**
 * 解析最终生效的验证码配置：
 * 1. 本地 config.json -> CAPTCHA.SERVICE 已配置（非 'none'）且有 SITE_KEY：优先使用本地配置
 * 2. 本地未配置或 SERVICE === 'none'：自动读取 V2Board / Xboard 后端 /api/v1/guest/comm/config 下发的验证码配置
 */
export const resolveCaptchaConfig = (
  config: any = typeof window !== 'undefined' ? (window as any).V2BOARD_CONFIG : null,
  backendConfig?: Record<string, any> | null
): ResolvedCaptchaConfig => {
  // 读取响应式版本号以建立依赖追踪
  void captchaConfigVersion.value

  const themeCaptcha = config?.CAPTCHA || {}

  // 1. 本地配置优先
  if (hasLocalThemeCaptcha(config)) {
    const service = normalizeService(themeCaptcha.SERVICE)
    return {
      SERVICE: service,
      PAGES: {
        LOGIN: themeCaptcha.PAGES?.LOGIN ?? true,
        REGISTER: themeCaptcha.PAGES?.REGISTER ?? true
      },
      TURNSTILE: {
        SITE_KEY: String(themeCaptcha.TURNSTILE?.SITE_KEY || '').trim(),
        THEME: 'auto',
        SIZE: 'flexible'
      },
      RECAPTCHA: {
        SITE_KEY: String(themeCaptcha.RECAPTCHA?.SITE_KEY || '').trim(),
        THEME: 'light',
        SIZE: 'normal'
      },
      SOURCE: 'theme'
    }
  }

  // 2. 本地为 none / 未配置时，自动从后端配置接管（兼容 Xboard 与 V2Board）
  const backend = backendConfig || cachedBackendConfig
  if (!backend || typeof backend !== 'object') {
    return emptyCaptchaConfig()
  }

  // 页面开关默认跟随后端惯例（注册必校验；若 config.json 里显式开启/关闭 PAGES 也可控制）
  const pagesForBackend = {
    LOGIN: true,
    REGISTER: true
  }

  // 2-0. Xboard 自研本地验证码（滑块/点选/字符）：由 imageCaptchaChallenge 在请求拦截器中处理
  if (backend.image_captcha === true || backend.image_captcha === 1 || String(backend.captcha_type || '').toLowerCase() === 'image') {
    return {
      SERVICE: 'image',
      PAGES: pagesForBackend,
      TURNSTILE: { SITE_KEY: '', THEME: 'auto', SIZE: 'flexible' },
      RECAPTCHA: { SITE_KEY: '', THEME: 'light', SIZE: 'normal' },
      SOURCE: 'xboard'
    }
  }

  // 2a. Xboard 格式：is_captcha + captcha_type + 对应 site_key
  const xboardEnabled = isTruthy(backend.is_captcha)
  const captchaType = String(backend.captcha_type || '').trim().toLowerCase()
  const turnstileKey = String(backend.turnstile_site_key || '').trim()
  const recaptchaKey = String(backend.recaptcha_site_key || '').trim()
  const recaptchaV3Key = String(backend.recaptcha_v3_site_key || '').trim()

  if (xboardEnabled) {
    if (captchaType === 'turnstile' && turnstileKey) {
      return {
        SERVICE: 'turnstile',
        PAGES: pagesForBackend,
        TURNSTILE: { SITE_KEY: turnstileKey, THEME: 'auto', SIZE: 'flexible' },
        RECAPTCHA: { SITE_KEY: '', THEME: 'light', SIZE: 'normal' },
        SOURCE: 'xboard'
      }
    }
    if (captchaType === 'recaptcha-v3' && recaptchaV3Key) {
      return {
        SERVICE: 'recaptcha-v3',
        PAGES: pagesForBackend,
        TURNSTILE: { SITE_KEY: '', THEME: 'auto', SIZE: 'flexible' },
        RECAPTCHA: { SITE_KEY: recaptchaV3Key, THEME: 'light', SIZE: 'normal' },
        SOURCE: 'xboard'
      }
    }
    if ((captchaType === 'recaptcha' || !captchaType) && recaptchaKey) {
      return {
        SERVICE: 'recaptcha',
        PAGES: pagesForBackend,
        TURNSTILE: { SITE_KEY: '', THEME: 'auto', SIZE: 'flexible' },
        RECAPTCHA: { SITE_KEY: recaptchaKey, THEME: 'light', SIZE: 'normal' },
        SOURCE: 'xboard'
      }
    }
  }

  // 2b. V2Board 格式：is_recaptcha + recaptcha_site_key（兼容魔改版 turnstile_site_key）
  if (isTruthy(backend.is_recaptcha)) {
    if (recaptchaKey) {
      return {
        SERVICE: 'recaptcha',
        PAGES: pagesForBackend,
        TURNSTILE: { SITE_KEY: '', THEME: 'auto', SIZE: 'flexible' },
        RECAPTCHA: { SITE_KEY: recaptchaKey, THEME: 'light', SIZE: 'normal' },
        SOURCE: 'v2board'
      }
    }
    if (turnstileKey) {
      return {
        SERVICE: 'turnstile',
        PAGES: pagesForBackend,
        TURNSTILE: { SITE_KEY: turnstileKey, THEME: 'auto', SIZE: 'flexible' },
        RECAPTCHA: { SITE_KEY: '', THEME: 'light', SIZE: 'normal' },
        SOURCE: 'v2board'
      }
    }
  }

  return emptyCaptchaConfig()
}

/**
 * 注入后端 /api/v1/guest/comm/config 返回的配置并通知响应式更新
 */
export const applyBackendCaptchaConfig = (backendConfig: Record<string, any> | null | undefined): ResolvedCaptchaConfig => {
  cachedBackendConfig = backendConfig && typeof backendConfig === 'object' ? backendConfig : null
  captchaConfigVersion.value++
  return resolveCaptchaConfig()
}

/**
 * 根据生效来源与验证码类型返回对应的提交参数字段名
 */
export const getCaptchaRequestField = (
  type: string,
  config: any = typeof window !== 'undefined' ? (window as any).V2BOARD_CONFIG : null
): string => {
  const source = resolveCaptchaConfig(config).SOURCE
  if (source === 'xboard') {
    if (type === 'turnstile') return 'turnstile_token'
    if (type === 'recaptcha') return 'recaptcha_data'
    if (type === 'recaptcha-v3') return 'recaptcha_v3_token'
  }
  if (source === 'v2board') {
    if (type === 'recaptcha') return 'recaptcha_data'
    if (type === 'turnstile') return 'turnstile'
  }
  if (type === 'turnstile') return 'turnstile'
  if (type === 'recaptcha') return 'recaptcha'
  if (type === 'recaptcha-v3') return 'recaptcha_v3_token'
  return 'captcha_token'
}
