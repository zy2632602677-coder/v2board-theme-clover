import { ref } from 'vue'

/**
 * 公告弹窗互斥状态：
 * - 'auto': 首页自动弹出的公告详情弹窗（NoticeDetailModal）
 * - 'list': 移动端顶栏铃铛触发的公告列表弹窗（MobileDashboardLayout）
 * 确保两端任意时刻最多只展示一个公告弹层，避免 Safari 上双层遮罩叠加拦截点击。
 */
export type ActiveNoticeLayer = 'auto' | 'list' | null

export const activeNoticeLayer = ref<ActiveNoticeLayer>(null)

export function claimNoticeLayer(layer: Exclude<ActiveNoticeLayer, null>): void {
  activeNoticeLayer.value = layer
}

export function releaseNoticeLayer(layer: Exclude<ActiveNoticeLayer, null>): void {
  if (activeNoticeLayer.value === layer) {
    activeNoticeLayer.value = null
  }
}
