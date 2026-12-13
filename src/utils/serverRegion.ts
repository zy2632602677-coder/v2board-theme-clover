import type { Server } from '@/api/client'

export interface CountryInfo {
  name: string
  enName: string
  code: string
}

export interface RegionStat {
  code: string
  name: string
  enName: string
  count: number
  onlineCount: number
}

export interface AggregatedServerStats {
  total: number
  online: number
  offline: number
  onlineRate: number
  minRate: string | null
  regions: RegionStat[]
  protocols: string[]
}

const ENGLISH_COUNTRY_NAMES: Record<string, string> = {
  HK: 'Hong Kong',
  MO: 'Macau',
  TW: 'Taiwan',
  JP: 'Japan',
  SG: 'Singapore',
  US: 'USA',
  KR: 'South Korea',
  GB: 'UK',
  DE: 'Germany',
  FR: 'France',
  NL: 'Netherlands',
  CA: 'Canada',
  AU: 'Australia',
  CH: 'Switzerland',
  PH: 'Philippines',
  TH: 'Thailand',
  MY: 'Malaysia',
  VN: 'Vietnam',
  ID: 'Indonesia',
  IN: 'India',
  RU: 'Russia',
  TR: 'Turkey',
  IT: 'Italy',
  ES: 'Spain',
  SE: 'Sweden',
  NO: 'Norway',
  DK: 'Denmark',
  FI: 'Finland',
  PL: 'Poland',
  IE: 'Ireland',
  AT: 'Austria',
  BE: 'Belgium',
  PT: 'Portugal',
  GR: 'Greece',
  CZ: 'Czechia',
  HU: 'Hungary',
  RO: 'Romania',
  BG: 'Bulgaria',
  UA: 'Ukraine',
  AE: 'UAE',
  SA: 'Saudi Arabia',
  IL: 'Israel',
  BR: 'Brazil',
  AR: 'Argentina',
  MX: 'Mexico',
  ZA: 'South Africa',
  EG: 'Egypt',
  NZ: 'New Zealand',
  CL: 'Chile',
  PE: 'Peru',
  CO: 'Colombia',
  IS: 'Iceland',
  LU: 'Luxembourg',
  UN: 'Other'
}

const COUNTRY_NAME_MAP: Record<string, { name: string; code: string }> = {
  '香港': { name: '香港', code: 'HK' },
  '新加坡': { name: '新加坡', code: 'SG' },
  '美国': { name: '美国', code: 'US' },
  '日本': { name: '日本', code: 'JP' },
  '韩国': { name: '韩国', code: 'KR' },
  '台湾': { name: '台湾', code: 'TW' },
  '泰国': { name: '泰国', code: 'TH' },
  '德国': { name: '德国', code: 'DE' },
  '英国': { name: '英国', code: 'GB' },
  '法国': { name: '法国', code: 'FR' },
  '加拿大': { name: '加拿大', code: 'CA' },
  '澳大利亚': { name: '澳大利亚', code: 'AU' },
  '土耳其': { name: '土耳其', code: 'TR' },
  '波兰': { name: '波兰', code: 'PL' },
  '荷兰': { name: '荷兰', code: 'NL' },
  '芬兰': { name: '芬兰', code: 'FI' },
  '俄罗斯': { name: '俄罗斯', code: 'RU' },
  '印度': { name: '印度', code: 'IN' },
  '巴西': { name: '巴西', code: 'BR' },
  '阿根廷': { name: '阿根廷', code: 'AR' },
  '墨西哥': { name: '墨西哥', code: 'MX' },
  '南非': { name: '南非', code: 'ZA' },
  '埃及': { name: '埃及', code: 'EG' },
  '以色列': { name: '以色列', code: 'IL' },
  '阿联酋': { name: '阿联酋', code: 'AE' },
  '沙特': { name: '沙特', code: 'SA' },
  '马来西亚': { name: '马来西亚', code: 'MY' },
  '印尼': { name: '印尼', code: 'ID' },
  '菲律宾': { name: '菲律宾', code: 'PH' },
  '越南': { name: '越南', code: 'VN' },
  '意大利': { name: '意大利', code: 'IT' },
  '西班牙': { name: '西班牙', code: 'ES' },
  '瑞士': { name: '瑞士', code: 'CH' },
  '瑞典': { name: '瑞典', code: 'SE' },
  '挪威': { name: '挪威', code: 'NO' },
  '丹麦': { name: '丹麦', code: 'DK' },
  '奥地利': { name: '奥地利', code: 'AT' },
  '比利时': { name: '比利时', code: 'BE' },
  '爱尔兰': { name: '爱尔兰', code: 'IE' },
  '葡萄牙': { name: '葡萄牙', code: 'PT' },
  '希腊': { name: '希腊', code: 'GR' },
  '捷克': { name: '捷克', code: 'CZ' },
  '匈牙利': { name: '匈牙利', code: 'HU' },
  '罗马尼亚': { name: '罗马尼亚', code: 'RO' },
  '保加利亚': { name: '保加利亚', code: 'BG' },
  '克罗地亚': { name: '克罗地亚', code: 'HR' },
  '斯洛文尼亚': { name: '斯洛文尼亚', code: 'SI' },
  '斯洛伐克': { name: '斯洛伐克', code: 'SK' },
  '立陶宛': { name: '立陶宛', code: 'LT' },
  '拉脱维亚': { name: '拉脱维亚', code: 'LV' },
  '爱沙尼亚': { name: '爱沙尼亚', code: 'EE' },
  '乌克兰': { name: '乌克兰', code: 'UA' },
  '白俄罗斯': { name: '白俄罗斯', code: 'BY' },
  '摩尔多瓦': { name: '摩尔多瓦', code: 'MD' },
  '塞尔维亚': { name: '塞尔维亚', code: 'RS' },
  '波黑': { name: '波黑', code: 'BA' },
  '北马其顿': { name: '北马其顿', code: 'MK' },
  '阿尔巴尼亚': { name: '阿尔巴尼亚', code: 'AL' },
  '黑山': { name: '黑山', code: 'ME' },
  '冰岛': { name: '冰岛', code: 'IS' },
  '卢森堡': { name: '卢森堡', code: 'LU' },
  '马耳他': { name: '马耳他', code: 'MT' },
  '塞浦路斯': { name: '塞浦路斯', code: 'CY' },
  '新西兰': { name: '新西兰', code: 'NZ' },
  '智利': { name: '智利', code: 'CL' },
  '秘鲁': { name: '秘鲁', code: 'PE' },
  '哥伦比亚': { name: '哥伦比亚', code: 'CO' },
  '委内瑞拉': { name: '委内瑞拉', code: 'VE' },
  '厄瓜多尔': { name: '厄瓜多尔', code: 'EC' },
  '乌拉圭': { name: '乌拉圭', code: 'UY' },
  '巴拉圭': { name: '巴拉圭', code: 'PY' },
  '玻利维亚': { name: '玻利维亚', code: 'BO' },
  '哥斯达黎加': { name: '哥斯达黎加', code: 'CR' },
  '巴拿马': { name: '巴拿马', code: 'PA' },
  '尼加拉瓜': { name: '尼加拉瓜', code: 'NI' },
  '洪都拉斯': { name: '洪都拉斯', code: 'HN' },
  '萨尔瓦多': { name: '萨尔瓦多', code: 'SV' },
  '危地马拉': { name: '危地马拉', code: 'GT' },
  '伯利兹': { name: '伯利兹', code: 'BZ' },
  '牙买加': { name: '牙买加', code: 'JM' },
  '古巴': { name: '古巴', code: 'CU' },
  '多米尼加': { name: '多米尼加', code: 'DO' },
  '海地': { name: '海地', code: 'HT' },
  '巴哈马': { name: '巴哈马', code: 'BS' },
  '巴巴多斯': { name: '巴巴多斯', code: 'BB' },
  '特立尼达': { name: '特立尼达', code: 'TT' },
  Uzbekistan: { name: '乌兹别克斯坦', code: 'UZ' },
  '乌兹别克斯坦': { name: '乌兹别克斯坦', code: 'UZ' },
  Turkmenistan: { name: '土库曼斯坦', code: 'TM' },
  '土库曼斯坦': { name: '土库曼斯坦', code: 'TM' },
  Tajikistan: { name: '塔吉克斯坦', code: 'TJ' },
  '塔吉克斯坦': { name: '塔吉克斯坦', code: 'TJ' },
  Bhutan: { name: '不丹', code: 'BT' },
  '不丹': { name: '不丹', code: 'BT' }
}

const CITY_AND_ALIAS_COUNTRY_MAP: Array<{
  info: { name: string; code: string }
  keywords: string[]
  codes?: string[]
}> = [
  {
    info: { name: '美国', code: 'US' },
    keywords: [
      '圣何塞', '圣荷西', '洛杉矶', '硅谷', '西雅图', '纽约', '芝加哥', '达拉斯',
      '迈阿密', '亚特兰大', '凤凰城', '拉斯维加斯', '旧金山', '弗里蒙特', '阿什本',
      '俄勒冈', '波特兰', '美西', '美东', 'san jose', 'los angeles', 'silicon valley',
      'seattle', 'new york', 'chicago', 'dallas', 'miami', 'atlanta', 'phoenix',
      'las vegas', 'san francisco', 'fremont', 'ashburn', 'oregon', 'portland',
      'united states', '🇺🇸'
    ],
    codes: ['US', 'USA', 'SJC', 'LAX', 'SEA', 'NYC', 'SFO', 'DFW', 'ORD', 'MIA']
  },
  {
    info: { name: '日本', code: 'JP' },
    keywords: ['东京', '大阪', '京都', '名古屋', '福冈', '札幌', 'tokyo', 'osaka', 'japan', '🇯🇵'],
    codes: ['JP', 'NRT', 'TYO', 'KIX']
  },
  {
    info: { name: '香港', code: 'HK' },
    keywords: ['hong kong', 'hongkong', '🇭🇰'],
    codes: ['HK', 'HKG']
  },
  {
    info: { name: '新加坡', code: 'SG' },
    keywords: ['狮城', 'singapore', '🇸🇬'],
    codes: ['SG', 'SIN']
  },
  {
    info: { name: '台湾', code: 'TW' },
    keywords: ['台北', '新北', '台中', '高雄', '彰化', 'taipei', 'taiwan', '🇹🇼'],
    codes: ['TW', 'TPE']
  },
  {
    info: { name: '韩国', code: 'KR' },
    keywords: ['首尔', '釜山', '春川', 'seoul', 'korea', '🇰🇷'],
    codes: ['KR', 'ICN']
  },
  {
    info: { name: '英国', code: 'GB' },
    keywords: ['伦敦', '曼彻斯特', '爱丁堡', 'london', 'united kingdom', 'britain', '🇬🇧'],
    codes: ['UK', 'GB', 'LHR']
  },
  {
    info: { name: '德国', code: 'DE' },
    keywords: ['法兰克福', '柏林', '慕尼黑', '纽伦堡', '杜塞尔多夫', 'frankfurt', 'berlin', 'munich', 'germany', '🇩🇪'],
    codes: ['DE', 'FRA']
  },
  {
    info: { name: '法国', code: 'FR' },
    keywords: ['巴黎', '马赛', '斯特拉斯堡', 'paris', 'france', '🇫🇷'],
    codes: ['FR', 'CDG']
  },
  {
    info: { name: '荷兰', code: 'NL' },
    keywords: ['阿姆斯特丹', '鹿特丹', 'amsterdam', 'netherlands', '🇳🇱'],
    codes: ['NL', 'AMS']
  },
  {
    info: { name: '加拿大', code: 'CA' },
    keywords: ['多伦多', '温哥华', '蒙特利尔', 'toronto', 'vancouver', 'montreal', 'canada', '🇨🇦'],
    codes: ['CA', 'YYZ', 'YVR']
  },
  {
    info: { name: '澳大利亚', code: 'AU' },
    keywords: ['悉尼', '墨尔本', '布里斯班', '珀斯', 'sydney', 'melbourne', 'australia', '🇦🇺'],
    codes: ['AU', 'SYD']
  },
  {
    info: { name: '瑞士', code: 'CH' },
    keywords: ['苏黎世', '日内瓦', 'zurich', 'geneva', 'switzerland', '🇨🇭'],
    codes: ['CH']
  },
  {
    info: { name: '俄罗斯', code: 'RU' },
    keywords: ['莫斯科', '圣彼得堡', '伯力', '海参崴', '新西伯利亚', 'moscow', 'russia', '🇷🇺'],
    codes: ['RU']
  },
  {
    info: { name: '印度', code: 'IN' },
    keywords: ['孟买', '班加罗尔', '新德里', '钦奈', 'mumbai', 'bangalore', 'india', '🇮🇳'],
    codes: ['IN']
  },
  {
    info: { name: '阿联酋', code: 'AE' },
    keywords: ['迪拜', '阿布扎比', 'dubai', 'uae', '🇦🇪'],
    codes: ['AE']
  },
  {
    info: { name: '巴西', code: 'BR' },
    keywords: ['圣保罗', '里约', 'sao paulo', 'brazil', '🇧🇷'],
    codes: ['BR']
  },
  {
    info: { name: '泰国', code: 'TH' },
    keywords: ['曼谷', 'bangkok', 'thailand', '🇹🇭'],
    codes: ['TH']
  },
  {
    info: { name: '马来西亚', code: 'MY' },
    keywords: ['吉隆坡', 'kuala lumpur', 'malaysia', '🇲🇾'],
    codes: ['MY']
  },
  {
    info: { name: '越南', code: 'VN' },
    keywords: ['胡志明', '河内', 'vietnam', '🇻🇳'],
    codes: ['VN']
  },
  {
    info: { name: '菲律宾', code: 'PH' },
    keywords: ['马尼拉', 'manila', 'philippines', '🇵🇭'],
    codes: ['PH']
  },
  {
    info: { name: '印尼', code: 'ID' },
    keywords: ['雅加达', '印度尼西亚', 'jakarta', 'indonesia', '🇮🇩'],
    codes: ['ID']
  },
  {
    info: { name: '土耳其', code: 'TR' },
    keywords: ['伊斯坦布尔', '安卡拉', 'istanbul', 'turkey', '🇹🇷'],
    codes: ['TR']
  },
  {
    info: { name: '意大利', code: 'IT' },
    keywords: ['米兰', '罗马', 'milan', 'rome', 'italy', '🇮🇹'],
    codes: ['IT']
  },
  {
    info: { name: '西班牙', code: 'ES' },
    keywords: ['马德里', '巴塞罗那', 'madrid', 'barcelona', 'spain', '🇪🇸'],
    codes: ['ES']
  },
  {
    info: { name: '瑞典', code: 'SE' },
    keywords: ['斯德哥尔摩', 'stockholm', 'sweden', '🇸🇪'],
    codes: ['SE']
  },
  {
    info: { name: '芬兰', code: 'FI' },
    keywords: ['赫尔辛基', 'helsinki', 'finland', '🇫🇮'],
    codes: ['FI']
  },
  {
    info: { name: '波兰', code: 'PL' },
    keywords: ['华沙', 'warsaw', 'poland', '🇵🇱'],
    codes: ['PL']
  },
  {
    info: { name: '爱尔兰', code: 'IE' },
    keywords: ['都柏林', 'dublin', 'ireland', '🇮🇪'],
    codes: ['IE']
  },
  {
    info: { name: '澳门', code: 'MO' },
    keywords: ['澳门', 'macau', 'macao', '🇲🇴'],
    codes: ['MO']
  }
]

function enrichCountryInfo(base: { name: string; code: string }): CountryInfo {
  return {
    name: base.name,
    enName: ENGLISH_COUNTRY_NAMES[base.code] || base.name,
    code: base.code
  }
}

/**
 * 从节点名称解析国家/地区信息（统一复用，避免多处正则漂移）
 */
export function getCountryInfo(serverName: string): CountryInfo {
  const safeName = String(serverName || '')
  if (!safeName) {
    return { name: '未知', enName: 'Other', code: 'UN' }
  }

  for (const [key, value] of Object.entries(COUNTRY_NAME_MAP)) {
    if (safeName.includes(key)) {
      return enrichCountryInfo(value)
    }
  }

  const lowerName = safeName.toLowerCase()
  for (const entry of CITY_AND_ALIAS_COUNTRY_MAP) {
    if (entry.keywords.some(keyword => lowerName.includes(keyword.toLowerCase()))) {
      return enrichCountryInfo(entry.info)
    }
  }

  const tokens = safeName.toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean)
  for (const entry of CITY_AND_ALIAS_COUNTRY_MAP) {
    if (!entry.codes) continue
    const matched = entry.codes.some(code =>
      tokens.some(token =>
        token === code ||
        (token.startsWith(code) && /^\d+$/.test(token.slice(code.length))) ||
        (token.endsWith(code) && /^\d+$/.test(token.slice(0, -code.length)))
      )
    )
    if (matched) {
      return enrichCountryInfo(entry.info)
    }
  }

  return { name: '未知', enName: 'Other', code: 'UN' }
}

/**
 * 判断节点是否在线（优先后端 is_online 字段，其次按 5 分钟内活跃）
 */
export function isServerOnline(server: Pick<Server, 'is_online' | 'last_check_at'>): boolean {
  if (server.is_online !== undefined && server.is_online !== null) {
    return Number(server.is_online) === 1
  }
  if (!server.last_check_at) return false
  const diffSeconds = (Date.now() - Number(server.last_check_at) * 1000) / 1000
  return diffSeconds <= 300
}

/**
 * 统一格式化协议名称
 */
export function getServerTypeLabel(type: string): string {
  const safeType = String(type || '').trim()
  if (!safeType) return ''
  const typeMap: Record<string, string> = {
    shadowsocks: 'SS',
    vmess: 'VMess',
    trojan: 'Trojan',
    hysteria: 'Hysteria',
    vless: 'VLESS',
    tuic: 'TUIC',
    anytls: 'AnyTLS'
  }
  return typeMap[safeType.toLowerCase()] || safeType.toUpperCase()
}

/**
 * 聚合真实节点列表统计数据（总数、在线率、最低倍率、地区分布、协议列表）
 */
export function aggregateServerStats(servers: Server[]): AggregatedServerStats {
  const list = Array.isArray(servers) ? servers : []
  const total = list.length
  let online = 0
  const regionMap = new Map<string, RegionStat>()
  const protocolSet = new Set<string>()
  const rates: number[] = []

  for (const server of list) {
    const onlineFlag = isServerOnline(server)
    if (onlineFlag) online++

    const parsedRate = Number(server.rate)
    if (Number.isFinite(parsedRate) && parsedRate >= 0) {
      rates.push(parsedRate)
    }

    if (server.type) {
      const label = getServerTypeLabel(server.type)
      if (label) protocolSet.add(label)
    }

    const info = getCountryInfo(server.name)
    const prev = regionMap.get(info.code)
    if (prev) {
      prev.count++
      if (onlineFlag) prev.onlineCount++
    } else {
      regionMap.set(info.code, {
        code: info.code,
        name: info.name,
        enName: info.enName,
        count: 1,
        onlineCount: onlineFlag ? 1 : 0
      })
    }
  }

  const regions = Array.from(regionMap.values()).sort((a, b) => {
    if (a.code === 'UN' && b.code !== 'UN') return 1
    if (b.code === 'UN' && a.code !== 'UN') return -1
    return b.count - a.count
  })

  const positiveRates = rates.filter(r => r > 0)
  const effectiveRates = positiveRates.length > 0 ? positiveRates : rates
  const minRateNum = effectiveRates.length > 0 ? Math.min(...effectiveRates) : null
  const minRate = minRateNum !== null
    ? (Number.isInteger(minRateNum) ? `${minRateNum}.0` : String(parseFloat(minRateNum.toFixed(2))))
    : null

  return {
    total,
    online,
    offline: total - online,
    onlineRate: total > 0 ? Math.round((online / total) * 100) : 0,
    minRate,
    regions,
    protocols: Array.from(protocolSet)
  }
}

export function getRegionDisplayName(region: { code: string; name: string; enName?: string }, locale: string): string {
  if (locale === 'en-US') {
    return region.enName || ENGLISH_COUNTRY_NAMES[region.code] || region.name
  }
  return region.name
}

export const DEFAULT_OPTIMIZED_KEYWORDS = [
  '优化',
  '专线',
  'IEPL',
  'IPLC',
  'BGP',
  'CN2',
  'GIA',
  '精品',
  '精选',
  'VIP',
  '极速'
]

export function normalizeServerTags(tags: unknown): string[] {
  if (!tags) return []
  if (Array.isArray(tags)) {
    return tags.map(item => String(item || '').trim()).filter(Boolean)
  }
  if (typeof tags === 'string') {
    const trimmed = tags.trim()
    if (!trimmed) return []
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed)
        if (Array.isArray(parsed)) {
          return parsed.map(item => String(item || '').trim()).filter(Boolean)
        }
      } catch {
        // ignore invalid JSON
      }
    }
    return trimmed.split(/[,，|]/).map(item => item.trim()).filter(Boolean)
  }
  return []
}

export function isOptimizedServer(
  server: Pick<Server, 'id' | 'name' | 'tags'>,
  appConfig?: any
): boolean {
  if (!server) return false
  const nodeTestCfg = appConfig?.NODE_TEST
  if (nodeTestCfg?.ENABLED === false) return false

  const configuredIds = Array.isArray(nodeTestCfg?.OPTIMIZED_NODE_IDS)
    ? nodeTestCfg.OPTIMIZED_NODE_IDS.map((id: unknown) => Number(id)).filter((id: number) => Number.isFinite(id))
    : []
  if (configuredIds.includes(Number(server.id))) return true

  const keywords: string[] =
    Array.isArray(nodeTestCfg?.OPTIMIZED_KEYWORDS) && nodeTestCfg.OPTIMIZED_KEYWORDS.length > 0
      ? nodeTestCfg.OPTIMIZED_KEYWORDS.map((k: unknown) => String(k).trim()).filter(Boolean)
      : DEFAULT_OPTIMIZED_KEYWORDS

  const nameLower = String(server.name || '').toLowerCase()
  const tagsLower = normalizeServerTags(server.tags).map(t => t.toLowerCase())

  return keywords.some(kw => {
    const lowerKw = kw.toLowerCase()
    return nameLower.includes(lowerKw) || tagsLower.some(tag => tag.includes(lowerKw))
  })
}

export const STREAMING_PLATFORM_ICON_MAP: Record<string, string> = {
  'Netflix': '/icons/streaming/netflix.png',
  'Disney+': '/icons/streaming/Disney.svg',
  'Disney': '/icons/streaming/Disney.svg',
  'YouTube': '/icons/streaming/youtube.png',
  'OpenAI': '/icons/streaming/OpenAI.png',
  'Gemini': '/icons/streaming/Gemini.svg',
  'TikTok': '/icons/streaming/TikTok.svg',
  'Bahamut': '/icons/streaming/Bahamut.png',
  'Discovery+': '/icons/streaming/Discovery.svg',
  'Discovery': '/icons/streaming/Discovery.svg',
  'Paramount+': '/icons/streaming/Paramount.png',
  'Paramount': '/icons/streaming/Paramount.png'
}

export function getStreamingIconUrl(service: string): string {
  return STREAMING_PLATFORM_ICON_MAP[service] || ''
}
