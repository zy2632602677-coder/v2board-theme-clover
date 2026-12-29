// 客户端相关工具函数
import { CLIENTS } from '@/config'
import { getLogoConfig } from '@/utils/configLoader'

/**
 * 获取当前站点品牌名称（用于客户端一键导入备注，避免回退为硬编码 V2Board）
 */
function getSiteBrandName() {
  try {
    const logo = getLogoConfig(typeof window !== 'undefined' ? window.V2BOARD_CONFIG : undefined)
    if (logo?.text && logo.text.trim()) {
      return logo.text.trim()
    }
  } catch {
    // ignore
  }
  return (typeof window !== 'undefined' && window.settings?.title) || '七号星球'
}

/**
 * 安全拼接订阅参数（自动兼容已有 ? 参数或无参数订阅链接）
 */
function appendQueryFlag(url, flagValue) {
  if (!url) return ''
  const sep = url.includes('?') ? '&' : '?'
  return `${url}${sep}flag=${encodeURIComponent(flagValue)}`
}

/**
 * UTF-8 安全的 Base64 编码（用于 iOS Shadowrocket 一键订阅导入）
 */
function encodeBase64Utf8(str) {
  try {
    return window.btoa(unescape(encodeURIComponent(str)))
  } catch {
    return window.btoa(str)
  }
}

// URL Schemes配置 - 基于V2Board原版umi.js扩展
const URL_SCHEMES = {
  // Windows客户端（安装版）
  'Clash Verge': 'clash://install-config?url=',
  'mihomo': 'clash://install-config?url=',
  'ClashX': 'clash://install-config?url=',
  'ClashMeta': 'clash://install-config?url=',
  'hiddify': 'hiddify://import/',
  'SingBox': 'sing-box://import-remote-profile?url=',

  // Android客户端
  'NekoBox for Android': 'clash://install-config?url=',
  'ClashMeta For Android': 'clash://install-config?url=',
  'FlClash': 'clash://install-config?url=',
  'V2rayNG': 'v2rayng://install-config?url=',
  'Surfboard': 'surfboard:///install-config?url=',

  // iOS客户端（从App Store安装）
  'Nextin': 'nextin://install-config?url=',
  'Shadowrocket': 'shadowrocket://add-sub?url=',
  'Quantumult X': 'quantumult-x://add-server?server=',
  'Surge': 'surge:///install-config?url=',
  'Stash': 'stash://install-config?url=',
  'Loon': 'https://www.nsloon.com/openloon/import?nodelist='
}

/**
 * 获取指定平台的客户端列表
 * @param {string} platform - 平台名称 (windows, android, ios)
 * @returns {Array} 客户端列表
 */
export function getClientsByPlatform(platform) {
  const platformClients = CLIENTS[platform] || {}
  // 将对象转换为数组，并添加key信息
  return Object.keys(platformClients).map(key => ({
    key,
    ...platformClients[key]
  }))
}

/**
 * 获取客户端的URL Scheme
 * @param {string} clientName - 客户端名称
 * @returns {string|null} URL Scheme 或 null
 */
export function getUrlScheme(clientName) {
  return URL_SCHEMES[clientName] || null
}

/**
 * 生成客户端订阅链接（基于V2Board原版umi.js逻辑）
 * @param {string} clientName - 客户端名称
 * @param {string} subscribeUrl - 订阅链接
 * @returns {string|null} 完整的客户端链接 或 null
 */
export function generateClientUrl(clientName, subscribeUrl) {
  const scheme = getUrlScheme(clientName)
  if (!scheme) return null

  const siteName = getSiteBrandName()

  // 根据客户端类型使用不同的URL格式（兼容 iOS Shadowrocket / Quantumult X / Clash Meta 等官方协议）
  switch (clientName) {
    case 'hiddify':
      // Hiddify: hiddify://import/订阅链接&flag=sing#应用名称
      return `${scheme}${encodeURIComponent(appendQueryFlag(subscribeUrl, 'sing'))}#${encodeURIComponent(siteName)}`

    case 'Shadowrocket': {
      // Shadowrocket 官方订阅导入格式：shadowrocket://add/sub://<base64>?remark=<站点名>
      const encodedSub = encodeBase64Utf8(subscribeUrl)
      return `shadowrocket://add/sub://${encodedSub}?remark=${encodeURIComponent(siteName)}`
    }

    case 'Nextin':
      // Nextin（Clash Meta 核心）：nextin://install-config?url=订阅链接&flag=meta&name=应用名称
      return `${scheme}${encodeURIComponent(appendQueryFlag(subscribeUrl, 'meta'))}&name=${encodeURIComponent(siteName)}`

    case 'ClashMeta':
    case 'NekoBox for Android':
    case 'ClashMeta For Android':
      // ClashMeta系列: clash://install-config?url=订阅链接&flag=meta&name=应用名称
      return `${scheme}${encodeURIComponent(appendQueryFlag(subscribeUrl, 'meta'))}&name=${encodeURIComponent(siteName)}`

    case 'Quantumult X': {
      // Quantumult X 官方 JSON 资源格式
      const resourcePayload = JSON.stringify({
        server_remote: [`${subscribeUrl}, tag=${siteName}`]
      })
      return `quantumult-x:///add-resource?remote-resource=${encodeURIComponent(resourcePayload)}`
    }

    case 'Loon':
      // Loon: https://www.nsloon.com/openloon/import?nodelist=encode(订阅链接)
      return `https://www.nsloon.com/openloon/import?nodelist=${encodeURIComponent(subscribeUrl)}`

    default:
      // 其他客户端使用标准格式：scheme + encodeURIComponent(subscribeUrl) + &name=应用名称
      return `${scheme}${encodeURIComponent(subscribeUrl)}&name=${encodeURIComponent(siteName)}`
  }
}

/**
 * 打开客户端应用进行订阅导入
 * @param {Object} client - 客户端对象
 * @param {string} subscribeUrl - 订阅链接
 * @param {Function} onManualImport - 手动导入回调函数
 */
export function openClientApp(client, subscribeUrl, onManualImport) {
  // 检查是否为绿色版软件（通常不支持URL scheme）
  const isPortableApp = client.name === 'V2rayN' || client.name.includes('绿色版')

  if (isPortableApp) {
    // 对于绿色版软件，调用手动导入回调
    if (onManualImport) {
      const config = getManualImportConfig(client.name, subscribeUrl)
      onManualImport(config)
    }
    return
  }

  // 对于安装版软件，尝试使用URL scheme
  const clientUrl = generateClientUrl(client.name, subscribeUrl)
  if (clientUrl) {
    // 尝试打开本地客户端
    window.location.href = clientUrl
  } else {
    // 如果没有配置URL scheme，调用手动导入回调
    if (onManualImport) {
      const config = getManualImportConfig(client.name, subscribeUrl)
      onManualImport(config)
    }
  }
}

/**
 * 显示手动导入对话框（返回配置供组件使用）
 * @param {string} clientName - 客户端名称
 * @param {string} subscribeUrl - 订阅链接
 * @returns {Object} 手动导入配置
 */
export function getManualImportConfig(clientName, subscribeUrl) {
  const instructions = getManualImportInstructions(clientName)

  return {
    title: `${clientName} 手动导入`,
    subtitle: '请按照以下步骤导入订阅链接',
    mode: 'manual',
    manualInstructions: instructions,
    subscriptionUrl: subscribeUrl
  }
}

/**
 * 获取手动导入说明
 * @param {string} clientName - 客户端名称
 * @returns {string} 导入说明
 */
function getManualImportInstructions(clientName) {
  const instructions = {
    'V2rayN': '请按以下步骤导入订阅：\n1. 打开V2rayN软件\n2. 右键点击系统托盘中的V2rayN图标\n3. 选择"订阅分组" → "订阅设置"\n4. 点击"添加"按钮\n5. 将订阅链接粘贴到"地址(url)"框中\n6. 点击"确定"保存\n7. 右键托盘图标选择"更新订阅"',
    'Clash Verge': '请按以下步骤导入订阅：\n1. 打开Clash Verge软件\n2. 点击左侧"配置"选项卡\n3. 点击"新建"按钮\n4. 选择"从链接导入"\n5. 将订阅链接粘贴到输入框中\n6. 点击"导入"按钮',
    'SingBox': '请按以下步骤导入订阅：\n1. 打开SingBox软件\n2. 点击"配置"选项卡\n3. 点击"添加配置"按钮\n4. 选择"从URL导入"\n5. 将订阅链接粘贴到输入框中\n6. 点击"导入"按钮'
  }

  return instructions[clientName] || `请手动将订阅链接导入到 ${clientName} 中：`
}

/**
 * 下载客户端应用
 * @param {Object} client - 客户端对象
 */
export function downloadClientApp(client) {
  const targetUrl = client?.down || client?.url || ''
  if (!targetUrl) return
  if (client?.requiresNonCnAppleId || /apps\.apple\.com\/.*id6754002454/i.test(targetUrl)) {
    const confirmed = window.confirm(
      '提示：App Store 正版 Nextin（开发者 NEXTIN INC，免费）未在中国大陆区上架，下载前请先切换为非国区 Apple ID（如美区/港区/台区/日区等）。确认继续前往 App Store 吗？'
    )
    if (!confirmed) return
  }
  window.open(targetUrl, '_blank', 'noopener,noreferrer')
}
