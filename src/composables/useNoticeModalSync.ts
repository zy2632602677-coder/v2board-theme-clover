import { ref } from 'vue'

/**
 * 公告与权益变动弹窗全局互斥状态：
 * - 'grant': 最高优先级——流量与套餐发放一次性变动提示弹窗（TrafficGrantNoticeModal）
 * - 'session': 定向会话公告弹窗（SessionNotice）
 * - 'auto': 首页自动弹出的普通公告详情弹窗（NoticeDetailModal）
 * - 'list': 移动端顶栏铃铛触发的公告列表弹窗（MobileDashboardLayout）
 * 确保任意时刻最多只展示一个弹层，并严格按照 grant -> session -> auto 顺序错峰展示。
 */
export type ActiveNoticeLayer = 'grant' | 'session' | 'auto' | 'list' | null

export const activeNoticeLayer = ref<ActiveNoticeLayer>(null)
export const grantNoticeGateBusy = ref(false)

let grantGateWaiters: Array<() => void> = []

export function claimNoticeLayer(layer: Exclude<ActiveNoticeLayer, null>): void {
  activeNoticeLayer.value = layer
}

export function releaseNoticeLayer(layer: Exclude<ActiveNoticeLayer, null>): void {
  if (activeNoticeLayer.value === layer) {
    activeNoticeLayer.value = null
  }
}

export function beginGrantNoticeGate(): void {
  grantNoticeGateBusy.value = true
}

export function finishGrantNoticeGate(): void {
  grantNoticeGateBusy.value = false
  const waiters = grantGateWaiters
  grantGateWaiters = []
  waiters.forEach((resolve) => resolve())
}

/**
 * 等待 Dashboard 的流量变动弹窗检查与全部确认流程结束后再放行低优先级弹窗
 */
export function waitForGrantNoticeGate(): Promise<void> {
  if (!grantNoticeGateBusy.value && activeNoticeLayer.value !== 'grant') {
    return Promise.resolve()
  }
  return new Promise((resolve) => {
    grantGateWaiters.push(resolve)
  })
}
