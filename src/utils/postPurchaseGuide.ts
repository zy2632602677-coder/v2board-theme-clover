const PENDING_KEY_PREFIX = 'planet7_pending_new_sub_guide:'
const SHOWN_KEY_PREFIX = 'planet7_shown_new_sub_guide:'
const PENDING_TTL_MS = 24 * 60 * 60 * 1000
const MAX_SHOWN_HISTORY = 30

export interface PendingNewSubGuideMeta {
  tradeNo?: string
  planName?: string
  prevSubIds?: number[]
  createdAt: number
}

export interface VerifiedNewSubGuideResult {
  shouldShow: boolean
  planName?: string
  tradeNo?: string
}

function normalizeScope(userScope: string | number | null | undefined): string {
  const raw = String(userScope ?? '').trim().toLowerCase()
  return raw || 'anonymous'
}

function getPendingKey(userScope: string | number | null | undefined): string {
  return `${PENDING_KEY_PREFIX}${normalizeScope(userScope)}`
}

function getShownKey(userScope: string | number | null | undefined): string {
  return `${SHOWN_KEY_PREFIX}${normalizeScope(userScope)}`
}

function readShownTradeNos(userScope: string | number | null | undefined): string[] {
  if (typeof localStorage === 'undefined') return []
  try {
    const raw = localStorage.getItem(getShownKey(userScope))
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.map((v) => String(v)) : []
  } catch {
    return []
  }
}

function recordShownTradeNo(userScope: string | number | null | undefined, tradeNo?: string): void {
  if (!tradeNo || typeof localStorage === 'undefined') return
  try {
    const list = readShownTradeNos(userScope).filter((item) => item !== tradeNo)
    list.unshift(tradeNo)
    localStorage.setItem(getShownKey(userScope), JSON.stringify(list.slice(0, MAX_SHOWN_HISTORY)))
  } catch {
    // 忽略隐私模式或配额异常
  }
}

export function readPendingNewSubPurchase(
  userScope: string | number | null | undefined
): PendingNewSubGuideMeta | null {
  if (typeof localStorage === 'undefined') return null
  try {
    const raw = localStorage.getItem(getPendingKey(userScope))
    if (!raw) return null
    const parsed = JSON.parse(raw) as PendingNewSubGuideMeta
    if (!parsed || typeof parsed !== 'object') return null
    const createdAt = Number(parsed.createdAt || 0)
    if (!createdAt || Date.now() - createdAt > PENDING_TTL_MS) {
      localStorage.removeItem(getPendingKey(userScope))
      return null
    }
    return parsed
  } catch {
    return null
  }
}

export function clearPendingNewSubPurchase(userScope: string | number | null | undefined): void {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.removeItem(getPendingKey(userScope))
  } catch {
    // ignore
  }
}

/**
 * 仅在用户发起「新购订阅」时写入待引导标记（续费、重置流量、充值不调用）
 */
export function markPendingNewSubPurchase(
  userScope: string | number | null | undefined,
  meta: {
    tradeNo?: string
    planName?: string
    prevSubIds?: number[]
  }
): void {
  if (typeof localStorage === 'undefined') return
  try {
    const payload: PendingNewSubGuideMeta = {
      tradeNo: meta.tradeNo ? String(meta.tradeNo).trim() : undefined,
      planName: meta.planName ? String(meta.planName).trim() : undefined,
      prevSubIds: Array.isArray(meta.prevSubIds)
        ? meta.prevSubIds.map((id) => Number(id)).filter((id) => Number.isFinite(id) && id > 0)
        : [],
      createdAt: Date.now()
    }
    localStorage.setItem(getPendingKey(userScope), JSON.stringify(payload))
  } catch {
    // ignore
  }
}

/**
 * 在仪表盘加载完成或页面切回可见时核验是否存在已完成的新购订阅，命中即消费标记并返回展示信息
 */
export async function consumeVerifiedNewSubGuide(
  userScope: string | number | null | undefined,
  options: {
    currentActiveSubIds: number[]
    hasActivePlan: boolean
    checkOrderStatus?: (tradeNo: string) => Promise<number>
  }
): Promise<VerifiedNewSubGuideResult> {
  const pending = readPendingNewSubPurchase(userScope)
  if (!pending) {
    return { shouldShow: false }
  }

  const shownList = readShownTradeNos(userScope)
  if (pending.tradeNo && shownList.includes(pending.tradeNo)) {
    clearPendingNewSubPurchase(userScope)
    return { shouldShow: false }
  }

  let verified = false
  let orderCancelled = false

  // 1. 优先核验订单实时状态（1=开通中 / 3=已完成均视为支付成功）
  if (pending.tradeNo && options.checkOrderStatus) {
    try {
      const status = await options.checkOrderStatus(pending.tradeNo)
      if (status === 1 || status === 3) {
        verified = true
      } else if (status === 2) {
        orderCancelled = true
      }
    } catch {
      // 网络波动时继续走订阅列表兜底判断
    }
  }

  if (orderCancelled) {
    clearPendingNewSubPurchase(userScope)
    return { shouldShow: false }
  }

  // 2. 兜底比对有效订阅列表是否新增了订阅槽位（覆盖外跳支付宝/微信返回场景）
  if (!verified) {
    const prevSet = new Set((pending.prevSubIds || []).map((id) => Number(id)))
    const currentIds = (options.currentActiveSubIds || [])
      .map((id) => Number(id))
      .filter((id) => Number.isFinite(id) && id > 0)

    const hasNewSubId = currentIds.some((id) => !prevSet.has(id))
    const hadNoPrevAndNowHasPlan = prevSet.size === 0 && options.hasActivePlan

    if (hasNewSubId || hadNoPrevAndNowHasPlan) {
      verified = true
    }
  }

  if (!verified) {
    return { shouldShow: false }
  }

  clearPendingNewSubPurchase(userScope)
  if (pending.tradeNo) {
    recordShownTradeNo(userScope, pending.tradeNo)
  }

  return {
    shouldShow: true,
    planName: pending.planName,
    tradeNo: pending.tradeNo
  }
}
