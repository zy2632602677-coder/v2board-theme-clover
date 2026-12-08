export interface GuestRegionStat {
  code: string
  name: string
  count: number
}

export interface GuestStatsData {
  total_users: number
  total_nodes: number
  total_countries: number
  regions: GuestRegionStat[]
  protocols: string[]
  is_live_nodes: boolean
}

let cachedGuestStats: GuestStatsData | null = null
let pendingGuestStatsPromise: Promise<GuestStatsData | null> | null = null

/**
 * 获取游客统计数据（带单飞并发去重与会话内缓存）
 * 若服务未启用或请求失败，安全降级返回 null
 */
export async function fetchGuestStats(): Promise<GuestStatsData | null> {
  if (cachedGuestStats) {
    return cachedGuestStats
  }

  if (!pendingGuestStatsPromise) {
    pendingGuestStatsPromise = (async () => {
      try {
        const response = await fetch('/api/guest/stats', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
          mode: 'same-origin'
        })
        if (!response.ok) return null

        const result = await response.json()
        if (!result?.success || !result?.data) return null

        const data = result.data
        const normalized: GuestStatsData = {
          total_users: Number(data.total_users) || 0,
          total_nodes: Number(data.total_nodes) || 0,
          total_countries: Number(data.total_countries) || 0,
          regions: Array.isArray(data.regions) ? data.regions : [],
          protocols: Array.isArray(data.protocols) ? data.protocols : [],
          is_live_nodes: Boolean(data.is_live_nodes)
        }
        cachedGuestStats = normalized
        return normalized
      } catch {
        return null
      } finally {
        pendingGuestStatsPromise = null
      }
    })()
  }

  return pendingGuestStatsPromise
}
