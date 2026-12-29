import type { AppReleaseInfo } from '@/api/client'

export type VisitorPlatform = 'win64' | 'win7' | 'macos' | 'android' | 'ios'
export type ReleasePlatformKey = 'win64' | 'win7' | 'macos' | 'android' | 'ios'

/**
 * App Store 官方正版 Nextin（星拓）核验常量
 * 已通过 Apple iTunes Lookup API 与官网双重核验，严防跳转盗版/仿冒应用：
 * - App ID: 6754002454
 * - 开发者: NEXTIN INC
 * - Bundle ID: com.Tommy.Nextin
 * - 价格: 免费下载（未上架中国大陆区，需非国区 Apple ID）
 */
export const IOS_NEXTIN_APP_STORE_ID = '6754002454'
export const IOS_NEXTIN_APP_STORE_URL = 'https://apps.apple.com/app/id6754002454'
export const IOS_NEXTIN_DEVELOPER = 'NEXTIN INC'
export const IOS_NEXTIN_ICON_URL = '/icons/clients/nextin.jpg'

export interface ReleasePlatformItem {
  key: ReleasePlatformKey
  shortLabel: string
  mobileLabel: string
  title: string
  badge: string
  version: string
  versionTag: string
  requirement: string
  guide: string
  downloadUrl: string
  sha256: string
  isAppStore?: boolean
  requiresNonCnAppleId?: boolean
  developer?: string
  appStoreId?: string
  iconUrl?: string
}

export function sanitizeHttpUrl(rawUrl?: string | null): string {
  const val = String(rawUrl || '').trim()
  if (!val) return ''
  // 允许安全的同域根相对路径（如 /downloads/SevenPlanet-Setup.exe），拒绝协议相对 // 与空白/注入字符
  if (val.startsWith('/')) {
    if (!val.startsWith('//') && !/[\s"'<>\\]/.test(val)) {
      return val
    }
    return ''
  }
  try {
    const parsed = new URL(val)
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString()
    }
  } catch {
    // ignore invalid URL
  }
  return ''
}

export function hasValidReleaseDownload(release: AppReleaseInfo | null | undefined): boolean {
  if (!release) return false
  return Boolean(
    sanitizeHttpUrl(release.windows_download_url) ||
      sanitizeHttpUrl(release.windows_win7_download_url) ||
      sanitizeHttpUrl(release.macos_download_url) ||
      sanitizeHttpUrl(release.android_download_url)
  )
}

const HEX_TOKEN_RE = /^[a-f0-9]{32}$/i

export function extractTokenFromSubscribeUrl(rawUrl?: string | null): string {
  const val = String(rawUrl || '').trim()
  if (!val) return ''
  try {
    const parsed = new URL(val, 'https://placeholder.local')
    const queryToken = String(parsed.searchParams.get('token') || '').trim()
    if (queryToken && HEX_TOKEN_RE.test(queryToken)) {
      return queryToken
    }
    const segments = parsed.pathname.split('/').filter(Boolean)
    for (let i = segments.length - 1; i >= 0; i--) {
      if (HEX_TOKEN_RE.test(segments[i])) {
        return segments[i]
      }
    }
    if (queryToken) {
      return queryToken
    }
  } catch {
    const m = val.match(/(?:[?&]token=|\/)([a-f0-9]{32})(?:[&#/?]|$)/i)
    if (m && m[1]) return m[1]
  }
  return ''
}

export function extractSubscribeToken(
  subscribeInfo?: {
    token?: string | null
    subscribe_url?: string | null
    subscriptions?: Array<{ token?: string | null; subscribe_url?: string | null }> | null
  } | null
): string {
  if (!subscribeInfo) return ''
  const direct = String(subscribeInfo.token || '').trim()
  if (direct) return direct

  const fromUrl = extractTokenFromSubscribeUrl(subscribeInfo.subscribe_url)
  if (fromUrl) return fromUrl

  if (Array.isArray(subscribeInfo.subscriptions)) {
    for (const sub of subscribeInfo.subscriptions) {
      const subTok = String(sub?.token || '').trim()
      if (subTok) return subTok
      const subUrlTok = extractTokenFromSubscribeUrl(sub?.subscribe_url)
      if (subUrlTok) return subUrlTok
    }
  }
  return ''
}

export function normalizeVersionTag(rawVersion?: string | null): string {
  const clean = String(rawVersion || '').trim()
  if (!clean) return ''
  return /^v/i.test(clean) ? clean : `v${clean}`
}

/**
 * 同步初判访客操作系统（用于首帧无闪烁渲染）
 */
export function detectVisitorPlatformSync(): VisitorPlatform {
  if (typeof navigator === 'undefined') return 'win64'
  const ua = navigator.userAgent || ''
  const platform = (navigator.platform || '').toLowerCase()

  // iPhone / iPad / iPod（兼容 iPadOS 桌面模式伪装 Macintosh + 多点触控）
  if (
    /iphone|ipad|ipod/i.test(ua) ||
    (platform === 'macintel' && typeof navigator.maxTouchPoints === 'number' && navigator.maxTouchPoints > 1)
  ) {
    return 'ios'
  }

  if (/android/i.test(ua)) {
    return 'android'
  }

  if (/macintosh|mac os x/i.test(ua) || platform.includes('mac')) {
    return 'macos'
  }

  if (/windows/i.test(ua) || platform.includes('win')) {
    // Windows 7 (NT 6.1) / Windows 8 (NT 6.2) / Windows 8.1 (NT 6.3) / Vista (NT 6.0)
    if (/windows nt 6\.[0-3]/i.test(ua)) {
      return 'win7'
    }
    // 明确非 64 位 Windows
    if (/windows nt/i.test(ua) && !/(win64|wow64|x64|amd64|arm64)/i.test(ua)) {
      return 'win7'
    }
    return 'win64'
  }

  return 'win64'
}

/**
 * 异步精细判别操作系统（利用 Chrome / Edge UA-CH 区分 Win10/11 64位与 Win7/8/32位）
 */
export async function detectVisitorPlatform(): Promise<VisitorPlatform> {
  const fallback = detectVisitorPlatformSync()
  if (typeof navigator === 'undefined') return fallback

  const uaData = (navigator as any).userAgentData
  if (!uaData || typeof uaData.getHighEntropyValues !== 'function') {
    return fallback
  }

  try {
    const hints = await uaData.getHighEntropyValues(['platform', 'platformVersion', 'bitness'])
    const plat = String(hints?.platform || uaData.platform || '').toLowerCase()
    const bitness = String(hints?.bitness || '')
    const platVer = String(hints?.platformVersion || '')

    if (plat === 'ios') return 'ios'
    if (plat === 'android') return 'android'
    if (plat === 'macos') return 'macos'
    if (plat === 'windows') {
      const major = parseInt(platVer.split('.')[0] || '', 10)
      // Chromium UA-CH 规范：Windows 10 为 1.0–10.0，Windows 11 为 >=13.0，Windows 7/8/8.1 为 0.1–0.3
      if ((Number.isFinite(major) && major < 1) || bitness === '32') {
        return 'win7'
      }
      return 'win64'
    }
  } catch {
    // ignore permission or browser unsupported errors
  }

  return fallback
}

/**
 * 将 XBoard getVersion 数据构造成有序多端下载列表（自动剔除未配置有效直链的平台，并附带 App Store 正版 Nextin iOS 端）
 */
export function buildReleasePlatformList(
  release: AppReleaseInfo | null | undefined,
  locale: string = 'zh-CN'
): ReleasePlatformItem[] {
  const isEn = locale === 'en-US'

  const iosNextinItem: ReleasePlatformItem = {
    key: 'ios',
    shortLabel: isEn ? 'iOS · Nextin' : 'iOS · Nextin',
    mobileLabel: 'iOS',
    title: isEn ? 'iOS · Nextin (Official App Store)' : 'iOS · Nextin（App Store 正版）',
    badge: isEn ? 'App Store Free' : 'App Store 正版免费',
    version: '',
    versionTag: '',
    requirement: isEn
      ? `iOS 15.0+ · Developer: ${IOS_NEXTIN_DEVELOPER} · Non-CN Apple ID required`
      : `iOS 15.0+ · 开发者 ${IOS_NEXTIN_DEVELOPER} · 需非国区 Apple ID 下载`,
    guide: isEn
      ? `Official Nextin on Apple App Store (ID: ${IOS_NEXTIN_APP_STORE_ID}, Developer: ${IOS_NEXTIN_DEVELOPER}, Free). Please switch to a non-Mainland-China Apple ID (US/HK/TW/JP) before downloading, then import your subscription link.`
      : `App Store 官方正版 Nextin（App ID: ${IOS_NEXTIN_APP_STORE_ID}，开发者 ${IOS_NEXTIN_DEVELOPER}，免费下载）。请先切换非中国大陆地区 Apple ID（如美区/港区/台区/日区等）再跳转下载，安装后导入下方订阅链接即可使用。`,
    downloadUrl: IOS_NEXTIN_APP_STORE_URL,
    sha256: '',
    isAppStore: true,
    requiresNonCnAppleId: true,
    developer: IOS_NEXTIN_DEVELOPER,
    appStoreId: IOS_NEXTIN_APP_STORE_ID,
    iconUrl: IOS_NEXTIN_ICON_URL
  }

  if (!release) return [iosNextinItem]

  const candidates: Array<Omit<ReleasePlatformItem, 'downloadUrl' | 'versionTag'> & { rawUrl: string }> = [
    {
      key: 'win64',
      shortLabel: isEn ? 'Win 64-bit' : 'Win 64位',
      mobileLabel: 'Win64',
      title: isEn ? 'Windows 10 / 11 (64-bit)' : 'Windows 10 / 11（64位）',
      badge: isEn ? 'Primary' : '主力推荐',
      version: release.windows_version || '',
      requirement: isEn
        ? 'Win 10 1809+ / Win 11 x64 · Built-in OS check wizard'
        : 'Win10 / Win11 64位 · 内置系统检测向导',
      guide: isEn
        ? 'Best choice for modern 64-bit Windows PCs with smallest size and best performance.'
        : '绝大多数现代 Windows 电脑首选，体积更小、性能最优。',
      rawUrl: release.windows_download_url,
      sha256: release.windows_sha256 || ''
    },
    {
      key: 'win7',
      shortLabel: isEn ? 'Win7 / 32-bit' : 'Win7/32位',
      mobileLabel: 'Win7',
      title: isEn ? 'Windows 7 / 8 / 32-bit Compat' : 'Windows 7 / 8 / 32位兼容版',
      badge: isEn ? 'Legacy Compat' : '老系统专用',
      version: release.windows_win7_version || release.windows_version || '',
      requirement: isEn
        ? 'Win7 SP1 / Win8 / 32-bit & 64-bit · Zero runtime dependencies'
        : 'Win7 SP1 / Win8 / 32位通吃 · 零运行库依赖',
      guide: isEn
        ? 'Dedicated build for Windows 7/8/8.1 or 32-bit Windows PCs. Win10/11 64-bit users should pick Win 64-bit.'
        : '老电脑、Win7/8/8.1 或 32 位系统专用；Win10/11 64 位请优先使用主力版。',
      rawUrl: release.windows_win7_download_url,
      sha256: release.windows_win7_sha256 || ''
    },
    {
      key: 'macos',
      shortLabel: 'macOS',
      mobileLabel: 'macOS',
      title: isEn ? 'macOS Universal (M-Series & Intel)' : 'macOS M系列 + Intel 通用版',
      badge: 'Universal',
      version: release.macos_version || '',
      requirement: isEn
        ? 'macOS 11 Big Sur+ · Apple Silicon M1–M4 & Intel'
        : 'macOS 11+ · 兼容 M1–M4 与 Intel 全系芯片',
      guide: isEn
        ? 'Single universal package for all Macs with pre-install architecture & macOS version verification.'
        : '所有 Mac 统一使用此通用包，安装前自动检测系统版本与芯片架构。',
      rawUrl: release.macos_download_url,
      sha256: release.macos_sha256 || ''
    },
    {
      key: 'android',
      shortLabel: 'Android',
      mobileLabel: 'Android',
      title: isEn ? 'Android Phone / Tablet (64-bit)' : 'Android 手机 / 平板客户端',
      badge: isEn ? '64-bit APK' : '64位 APK',
      version: release.android_version || '',
      requirement: isEn
        ? 'Android 7.0+ (arm64-v8a) · Sign in to connect'
        : 'Android 7.0+ (arm64-v8a) · 登录即用免导订阅',
      guide: isEn
        ? 'Download and install the APK, then sign in with your account to sync nodes automatically.'
        : '下载 APK 安装后，直接登录七号星球账号即可自动同步节点并一键连接。',
      rawUrl: release.android_download_url,
      sha256: release.android_sha256 || ''
    }
  ]

  const desktopAndAndroid = candidates
    .map((item) => {
      const downloadUrl = sanitizeHttpUrl(item.rawUrl)
      if (!downloadUrl) return null
      return {
        key: item.key,
        shortLabel: item.shortLabel,
        mobileLabel: item.mobileLabel,
        title: item.title,
        badge: item.badge,
        version: item.version,
        versionTag: normalizeVersionTag(item.version),
        requirement: item.requirement,
        guide: item.guide,
        downloadUrl,
        sha256: item.sha256
      }
    })
    .filter((item): item is ReleasePlatformItem => item !== null)

  return [...desktopAndAndroid, iosNextinItem]
}
