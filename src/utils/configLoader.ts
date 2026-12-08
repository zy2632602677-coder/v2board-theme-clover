/**
 * 配置加载工具
 * 从API服务器获取配置信息，替代直接加载config.js文件
 */

import { decrypt, isCryptoSupported } from './crypto'
import { normalizeTelegramLink, formatTelegramDisplay } from './telegram'

interface ConfigResponse {
  success: boolean;
  data: any;
  message?: string;
  encrypted?: boolean;
  algorithm?: string;
}

interface ClientsResponse {
  success: boolean;
  data: any;
  message?: string;
  encrypted?: boolean;
  algorithm?: string;
}

// 配置API基础URL（开发环境下通过 Vite /api 代理同源访问，避免 localhost/127.0.0.1 跨域失败降级）
const API_BASE_URL = import.meta.env.DEV
  ? ''
  : window.location.origin;

/**
 * 从API获取配置
 */
export async function loadConfig(): Promise<any> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/config`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      mode: 'same-origin',
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result: ConfigResponse = await response.json();

    if (!result.success) {
      throw new Error(result.message || '获取配置失败');
    }

    // 检查是否是加密数据
    if (result.encrypted && typeof result.data === 'string') {
      try {
        let configData;

        if (result.algorithm === 'aes-256-cbc') {
          // AES解密
          if (!isCryptoSupported()) {
            throw new Error('浏览器不支持Web Crypto API');
          }
          const decryptedString = await decrypt(result.data);
          configData = JSON.parse(decryptedString);
        } else {
          // 向后兼容：Base64解码
          const decodedString = atob(result.data);
          configData = JSON.parse(decodedString);
        }

        return configData;
      } catch (decryptError) {
        console.error('配置数据解密失败:', decryptError);
        throw new Error('配置数据格式错误');
      }
    }

    return result.data;
  } catch (error) {
    console.error('加载配置失败:', error);
    
    // 返回默认配置作为降级方案
    return getDefaultConfig();
  }
}

/**
 * 从API获取客户端配置
 */
export async function loadClients(): Promise<any> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/clients`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      mode: 'same-origin',
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result: ClientsResponse = await response.json();

    if (!result.success) {
      throw new Error(result.message || '获取客户端配置失败');
    }

    // 检查是否是加密数据
    if (result.encrypted && typeof result.data === 'string') {
      try {
        let clientsData;

        if (result.algorithm === 'aes-256-cbc') {
          // AES解密
          if (!isCryptoSupported()) {
            throw new Error('浏览器不支持Web Crypto API');
          }
          const decryptedString = await decrypt(result.data);
          clientsData = JSON.parse(decryptedString);
        } else {
          // 向后兼容：Base64解码
          const decodedString = atob(result.data);
          clientsData = JSON.parse(decodedString);
        }

        return clientsData;
      } catch (decryptError) {
        console.error('客户端配置数据解密失败:', decryptError);
        throw new Error('客户端配置数据格式错误');
      }
    }

    return result.data;
  } catch (error) {
    console.error('加载客户端配置失败:', error);
    
    // 返回默认客户端配置作为降级方案
    return getDefaultClients();
  }
}

/**
 * 初始化配置
 * 将配置加载到全局变量中，保持与原有代码的兼容性
 */
export async function initializeConfig(): Promise<void> {
  try {
    const hasUserToken =
      typeof window !== 'undefined' &&
      Boolean(localStorage.getItem('v2board_token') || sessionStorage.getItem('v2board_token'))

    const clientsPromise = loadClients().catch(() => getDefaultClients())

    // 未登录访客（落地页/登录页）无需等待客户端下载列表返回即可立即渲染首屏
    const config = await loadConfig()
    ;(window as any).V2BOARD_CLIENTS = getDefaultClients()

    if (hasUserToken) {
      ;(window as any).V2BOARD_CLIENTS = await clientsPromise
    } else {
      clientsPromise.then((clients) => {
        ;(window as any).V2BOARD_CLIENTS = clients
      })
    }

    // 设置全局配置变量
    ;(window as any).V2BOARD_CONFIG = {
      ...config,
      // 添加CLIENTS getter以保持兼容性
      get CLIENTS() {
        return (window as any).V2BOARD_CLIENTS || {}
      }
    }

    // 应用配置到页面标题（只在首次加载时设置）
    const siteTitle = getLogoConfig(config).text
    if (siteTitle && !document.title.includes(siteTitle)) {
      document.title = siteTitle
    }
  } catch (error) {
    console.error('❌ 配置初始化失败:', error);
    
    // 设置默认配置确保应用能正常运行
    (window as any).V2BOARD_CONFIG = getDefaultConfig();
    (window as any).V2BOARD_CLIENTS = getDefaultClients();
  }
}

/**
 * 默认配置（降级方案）
 */
function getDefaultConfig() {
  return {
    DEFAULT_API_URL: '',
    BACKEND_TYPE: 'v2board',
    LOGO: {
      CONTENT: 'V2Board',
      SIZE: 32
    },
    LANDING_PAGE: {
      ENABLED: false,
      THEME: ''
    },
    LAYOUT: {
      MODE: 'sidebar'
    },
    NOTICE_POPUP: {
      ENABLED: true,
      INTERVAL_MINUTES: 1440
    },
    FEATURES: {
      INVITE_ENABLED: true,
      TICKET_ENABLED: true,
      GIFTCARD_ENABLED: true,
      RECHARGE_ENABLED: true,
      TRAFFIC_DETAILS_ENABLED: true,
      SERVERS_SHOW_ADDRESS_COLUMN: true
    },
    get CLIENTS() {
      return (window as any).V2BOARD_CLIENTS || {};
    }
  };
}

/**
 * 默认客户端配置（降级方案）
 */
function getDefaultClients() {
  return {
    windows: {},
    android: {},
    ios: {}
  };
}

/**
 * 从V2Board后端获取管理员路径
 */
export async function fetchAdminPathFromV2Board(): Promise<string | null> {
  try {
    // 走同源代理尝试获取后端 secure_path，避免前端直连暴露真实后端域名或跨域失败
    const response = await fetch('/api/v1/guest/comm/config')
    if (response.ok) {
      const data = await response.json()
      if (data?.data?.secure_path) {
        return data.data.secure_path
      }
    }
  } catch (_error) {
    // 静默降级
  }
  return null
}

/**
 * 获取管理员路径（优先后端/缓存，默认回退 'admin'，无需手动配置）
 */
export async function getAdminPath(): Promise<string> {
  const apiPath = await fetchAdminPathFromV2Board()
  if (apiPath) {
    localStorage.setItem('v2board_admin_path', apiPath)
    return apiPath
  }

  const cached = localStorage.getItem('v2board_admin_path')
  if (cached) {
    return cached
  }

  return 'admin'
}

/**
 * 检查API服务器健康状态
 */
export async function checkApiHealth(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5秒超时

    const response = await fetch(`${API_BASE_URL}/api/health`, {
      method: 'GET',
      signal: controller.signal
    });

    clearTimeout(timeoutId);
    return response.ok;
  } catch (error) {
    console.warn('API服务器健康检查失败:', error);
    return false;
  }
}

export type BackendType = 'v2board' | 'xboard'
export type LayoutMode = 'sidebar' | 'top'

export interface AppConfig {
  DEFAULT_API_URL?: string
  BACKEND_TYPE?: BackendType | string
  APP_TITLE?: string
  APP_NAME?: string
  APP_DESCRIPTION?: string
  LOGO?: {
    CONTENT?: string
    SIZE?: number
    [key: string]: any
  }
  LAYOUT?: {
    MODE?: LayoutMode | string
    [key: string]: any
  }
  LOGIN_PAGE?: {
    BACKGROUND_TYPE?: string
    BACKGROUND_IMAGE?: string
    HYPERSPEED_PRESET?: string
    BACKGROUND_URL?: string
  }
  TERMS_OF_SERVICE?: {
    ENABLED?: boolean
    TITLE?: string
    CONTENT?: string
  }
  LANDING_PAGE?: {
    ENABLED?: boolean
    THEME?: string
    BADGE_CODE?: string
    BADGE_LABEL?: string
    EMBLEM_URL?: string
    ORBIT_CODE?: string
    HERO_TITLE?: string
    HERO_SUBTITLE?: string
    HERO_DESCRIPTION?: string
    HERO_METRICS?: Array<{ value: string; label: string }>
    [key: string]: any
  }
  PLANS?: {
    HOT_KEYWORDS?: string[]
    HIGHLIGHTS?: Array<{ title: string; desc: string }>
    ASSURANCES?: Array<{ title: string; desc: string }>
    [key: string]: any
  }
  GUEST_PLANS_API?: {
    ENABLED?: boolean
    CUSTOM_USER_COUNT?: number
    [key: string]: any
  }
  CONTACT?: {
    EMAIL?: string
    TELEGRAM?: string
  }
  NOTICE_POPUP?: {
    ENABLED?: boolean
    INTERVAL_MINUTES?: number
    [key: string]: any
  }
  DASHBOARD?: {
    AUTO_POPUP_NOTICE?: boolean
    POPUP_INTERVAL_MINUTES?: number
    [key: string]: any
  }
  FEATURES?: Record<string, any>
  PERMANENT_ENTRY?: {
    ENABLED?: boolean
    DOMAIN?: string
    URL?: string
    BANNER_ENABLED?: boolean
    BANNER_TEXT?: string
    BACKUP_DOMAINS?: string[]
  }
  [key: string]: any
}

export interface NormalizedPermanentEntry {
  enabled: boolean
  domain: string
  url: string
  bannerEnabled: boolean
  bannerText: string
  backupDomains: string[]
}

export function getPermanentEntryConfig(config?: AppConfig): NormalizedPermanentEntry {
  const cfg = config || (typeof window !== 'undefined' ? (window as any).V2BOARD_CONFIG : null) || {}
  const raw = cfg?.PERMANENT_ENTRY || {}
  const domain = String(raw.DOMAIN || '').trim()
  const url = String(raw.URL || (domain ? `https://${domain}` : '')).trim()
  const hasEntry = Boolean(domain || url)
  const enabled = raw.ENABLED === true ? hasEntry : raw.ENABLED !== false && hasEntry
  const bannerEnabled = enabled && raw.BANNER_ENABLED !== false
  const bannerText = String(
    raw.BANNER_TEXT || (domain ? `永久防失联导航页：${domain}（建议按 Ctrl + D 收藏，自动测速分配最快可用线路）` : '')
  ).trim()
  const backupDomains = Array.isArray(raw.BACKUP_DOMAINS)
    ? raw.BACKUP_DOMAINS.map((d: unknown) => String(d || '').trim()).filter(Boolean)
    : []

  return { enabled, domain, url, bannerEnabled, bannerText, backupDomains }
}

export interface NormalizedFeatureFlags {
  inviteEnabled: boolean
  ticketEnabled: boolean
  giftcardEnabled: boolean
  rechargeEnabled: boolean
  trafficDetailsEnabled: boolean
  serversShowAddressColumn: boolean
}

export function getFeatureFlags(config?: AppConfig | null): NormalizedFeatureFlags {
  const source = config || (typeof window !== 'undefined' ? (window as any).V2BOARD_CONFIG : null)
  const f = source?.FEATURES || {}
  return {
    inviteEnabled: f.INVITE_ENABLED !== false,
    ticketEnabled: f.TICKET_ENABLED !== false,
    giftcardEnabled: f.GIFTCARD_ENABLED !== false,
    rechargeEnabled: f.RECHARGE_ENABLED !== false,
    trafficDetailsEnabled: f.TRAFFIC_DETAILS_ENABLED !== false,
    serversShowAddressColumn: f.SERVERS_SHOW_ADDRESS_COLUMN !== false
  }
}

export interface NormalizedLandingBranding {
  badgeCode: string
  badgeLabel: string
  emblemUrl: string
  orbitCode: string
  heroTitle: string
  heroSubtitle: string
  heroDescription: string
  heroMetrics: Array<{ value: string; label: string }>
}

export function getLandingBrandingConfig(config?: AppConfig | null): NormalizedLandingBranding {
  const source = config || (typeof window !== 'undefined' ? (window as any).V2BOARD_CONFIG : null)
  const lp = source?.LANDING_PAGE || {}
  const metrics = Array.isArray(lp.HERO_METRICS)
    ? lp.HERO_METRICS
        .filter((m: any) => m && typeof m.value === 'string' && typeof m.label === 'string')
        .map((m: any) => ({ value: m.value.trim(), label: m.label.trim() }))
        .filter((m: any) => m.value && m.label)
    : []

  return {
    badgeCode: String(lp.BADGE_CODE || '').trim(),
    badgeLabel: String(lp.BADGE_LABEL || '').trim(),
    emblemUrl: String(lp.EMBLEM_URL || '').trim(),
    orbitCode: String(lp.ORBIT_CODE || '').trim(),
    heroTitle: String(lp.HERO_TITLE || '').trim(),
    heroSubtitle: String(lp.HERO_SUBTITLE || '').trim(),
    heroDescription: String(lp.HERO_DESCRIPTION || '').trim(),
    heroMetrics: metrics
  }
}

export interface NormalizedPlansConfig {
  hotKeywords: string[]
  highlights: Array<{ title: string; desc: string }>
  assurances: Array<{ title: string; desc: string }>
}

export function getPlansDisplayConfig(config?: AppConfig | null): NormalizedPlansConfig {
  const source = config || (typeof window !== 'undefined' ? (window as any).V2BOARD_CONFIG : null)
  const plansCfg = source?.PLANS || {}

  const hotKeywords = Array.isArray(plansCfg.HOT_KEYWORDS)
    ? plansCfg.HOT_KEYWORDS.map((k: unknown) => String(k || '').trim()).filter(Boolean)
    : []

  const normalizeItems = (arr: unknown) =>
    Array.isArray(arr)
      ? arr
          .filter((item: any) => item && typeof item.title === 'string')
          .map((item: any) => ({ title: item.title.trim(), desc: String(item.desc || '').trim() }))
          .filter((item: any) => item.title)
      : []

  return {
    hotKeywords,
    highlights: normalizeItems(plansCfg.HIGHLIGHTS),
    assurances: normalizeItems(plansCfg.ASSURANCES)
  }
}

export interface NormalizedNoticePopupConfig {
  enabled: boolean
  intervalMinutes: number
}

export interface NormalizedContactInfo {
  email: string
  emailHref: string
  telegramRaw: string
  telegramDisplay: string
  telegramUrl: string
  hasAny: boolean
}

/**
 * 获取当前配置的后端类型（v2board 或 xboard，默认 v2board）
 */
export function getBackendType(config?: AppConfig | null): BackendType {
  const source = config || (typeof window !== 'undefined' ? (window as any).V2BOARD_CONFIG : null)
  const raw = String(source?.BACKEND_TYPE || '').trim().toLowerCase()
  return raw.includes('xboard') ? 'xboard' : 'v2board'
}

/**
 * 判断当前是否为 Xboard 后端
 */
export function isXboardBackend(config?: AppConfig | null): boolean {
  return getBackendType(config) === 'xboard'
}

/**
 * 获取桌面端导航栏布局模式（sidebar=左侧导航栏，top=顶部导航栏，默认 sidebar）
 */
export function getLayoutMode(config?: AppConfig | null): LayoutMode {
  const source = config || (typeof window !== 'undefined' ? (window as any).V2BOARD_CONFIG : null)
  const raw = String(source?.LAYOUT?.MODE ?? source?.LAYOUT_MODE ?? '').trim().toLowerCase()
  if (raw === 'top' || raw === 'topbar' || raw === 'horizontal') {
    return 'top'
  }
  return 'sidebar'
}

/**
 * 统一读取仪表盘公告自动弹窗配置
 * 优先读取 NOTICE_POPUP，同时兼容 DASHBOARD.AUTO_POPUP_NOTICE / POPUP_INTERVAL_MINUTES
 */
export function getNoticePopupConfig(config?: AppConfig | null): NormalizedNoticePopupConfig {
  const source = config || (typeof window !== 'undefined' ? (window as any).V2BOARD_CONFIG : null)
  const noticePopup = source?.NOTICE_POPUP
  const dashboard = source?.DASHBOARD

  const rawEnabled =
    typeof noticePopup?.ENABLED === 'boolean'
      ? noticePopup.ENABLED
      : typeof dashboard?.AUTO_POPUP_NOTICE === 'boolean'
        ? dashboard.AUTO_POPUP_NOTICE
        : true

  const rawInterval = noticePopup?.INTERVAL_MINUTES ?? dashboard?.POPUP_INTERVAL_MINUTES
  const parsedInterval = Number(rawInterval)
  const intervalMinutes =
    rawInterval !== undefined && rawInterval !== null && rawInterval !== '' && Number.isFinite(parsedInterval)
      ? Math.trunc(parsedInterval)
      : 1440

  return {
    enabled: rawEnabled,
    intervalMinutes
  }
}

/**
 * 统一读取所有落地页共用的联系我们配置（config.json -> CONTACT）
 */
export function getContactConfig(config?: AppConfig | null): NormalizedContactInfo {
  const source = config || (typeof window !== 'undefined' ? (window as any).V2BOARD_CONFIG : null)
  const email = String(source?.CONTACT?.EMAIL || '').trim()
  const telegramRaw = String(source?.CONTACT?.TELEGRAM || '').trim()
  const telegramUrl = normalizeTelegramLink(telegramRaw)
  const telegramDisplay = formatTelegramDisplay(telegramRaw)

  return {
    email,
    emailHref: email ? `mailto:${email}` : '',
    telegramRaw,
    telegramDisplay,
    telegramUrl,
    hasAny: Boolean(email || telegramUrl)
  }
}

export interface NormalizedLogoInfo {
  isImage: boolean
  imageUrl: string
  text: string
  size: number
}

const IMAGE_URL_PATTERN = /^(https?:\/\/|\/|\.\/|data:image\/)/i
const IMAGE_EXT_PATTERN = /\.(png|jpe?g|gif|svg|webp|ico|avif)(\?.*)?$/i

/**
 * 全站统一 Logo 解析（config.json -> LOGO）：
 * - CONTENT 为图片 URL/路径时自动识别为图片 Logo
 * - CONTENT 为文字/字母时自动识别为文字 Logo，并同步作为全站标题与品牌名
 * - 支持直接写字符串 "LOGO": "V2Board" 或对象 "LOGO": { "CONTENT": "...", "SIZE": 32 }
 * - SIZE 控制图片高度或文字字号（单位 px）
 */
export function getLogoConfig(config?: AppConfig | null): NormalizedLogoInfo {
  const source = config || (typeof window !== 'undefined' ? (window as any).V2BOARD_CONFIG : null)
  const fallbackTitle = String(source?.APP_TITLE || source?.APP_NAME || 'V2Board').trim() || 'V2Board'
  const logoRaw = source?.LOGO

  let content = ''
  let size = 32

  if (typeof logoRaw === 'string') {
    content = logoRaw.trim()
  } else if (logoRaw && typeof logoRaw === 'object') {
    content = String(
      logoRaw.CONTENT ?? logoRaw.IMAGE_URL ?? logoRaw.TEXT_LOGO ?? logoRaw.TEXT ?? ''
    ).trim()
    const parsedSize = Number(logoRaw.SIZE ?? logoRaw.MAX_HEIGHT ?? logoRaw.TEXT_LOGO_FONT_SIZE)
    if (Number.isFinite(parsedSize) && parsedSize > 0) {
      size = parsedSize
    }
  }

  const isImage = Boolean(content && (IMAGE_URL_PATTERN.test(content) || IMAGE_EXT_PATTERN.test(content)))

  return {
    isImage,
    imageUrl: isImage ? content : '',
    text: isImage ? fallbackTitle : (content || fallbackTitle),
    size
  }
}

let globalConfigCache: AppConfig | null = null
let globalConfigPromise: Promise<AppConfig> | null = null

/**
 * 获取全局配置（带单飞缓存，优先复用 window.V2BOARD_CONFIG）
 */
export async function getGlobalConfig(): Promise<AppConfig> {
  if (typeof window !== 'undefined' && (window as any).V2BOARD_CONFIG) {
    globalConfigCache = (window as any).V2BOARD_CONFIG
    return globalConfigCache as AppConfig
  }
  if (globalConfigCache) {
    return globalConfigCache
  }
  if (!globalConfigPromise) {
    globalConfigPromise = loadConfig().then((cfg) => {
      globalConfigCache = cfg || getDefaultConfig()
      return globalConfigCache as AppConfig
    }).finally(() => {
      globalConfigPromise = null
    })
  }
  return globalConfigPromise
}
