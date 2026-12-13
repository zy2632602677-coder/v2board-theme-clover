<template>
  <!-- 桌面端支付跳转与状态核验弹窗 -->
  <DesktopModal
    v-if="!isMobile"
    :show="show"
    :title="modalTitle"
    :show-close-button="true"
    width="460px"
    max-width="calc(100vw - 32px)"
    @update:show="handleVisibleChange"
    @close="handleClose"
  >
    <div class="pay-redirect-body">
      <div class="pay-redirect-hero" :class="blocked ? 'is-warning' : 'is-info'">
        <div class="hero-icon-wrap" aria-hidden="true">
          <svg v-if="blocked" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <svg v-else width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="2" y="5" width="20" height="14" rx="2" />
            <line x1="2" y1="10" x2="22" y2="10" />
          </svg>
        </div>
        <div class="hero-copy">
          <div class="hero-title">{{ heroHeadline }}</div>
          <div class="hero-desc">{{ heroDescription }}</div>
        </div>
      </div>

      <div class="pay-order-summary">
        <div v-if="amount > 0" class="summary-row">
          <span class="summary-label">实付金额</span>
          <span class="summary-amount">¥{{ formattedAmount }}</span>
        </div>
        <div v-if="tradeNo" class="summary-row">
          <span class="summary-label">订单编号</span>
          <button
            type="button"
            class="trade-no-copy-btn"
            title="点击复制订单号"
            @click="handleCopyTradeNo"
          >
            <span class="trade-no-text">{{ tradeNo }}</span>
            <span class="copy-chip">复制</span>
          </button>
        </div>
      </div>

      <!-- 原生 a 标签直链：完全基于用户手势触发，Safari 永不拦截 -->
      <a
        v-if="payUrl"
        :href="payUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="pay-direct-link-btn"
      >
        <span>{{ blocked ? '立即前往支付页面' : '未自动打开？点此前往支付' }}</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
          <polyline points="15 3 21 3 21 9" />
          <line x1="10" y1="14" x2="21" y2="3" />
        </svg>
      </a>
    </div>

    <template #footer>
      <div class="pay-redirect-footer">
        <AppButton variant="secondary" size="md" @click="handleGoOrders">
          查看订单
        </AppButton>
        <AppButton
          variant="primary"
          size="md"
          :loading="checking"
          @click="emit('check-status')"
        >
          我已完成支付
        </AppButton>
      </div>
    </template>
  </DesktopModal>

  <!-- 移动端底部抽屉支付兜底与查单面板 -->
  <MobileSheet
    v-else
    :show="show"
    :title="modalTitle"
    @update:show="handleVisibleChange"
    @close="handleClose"
  >
    <div class="pay-redirect-body is-mobile">
      <div class="pay-redirect-hero" :class="blocked ? 'is-warning' : 'is-info'">
        <div class="hero-icon-wrap" aria-hidden="true">
          <svg v-if="blocked" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <svg v-else width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="2" y="5" width="20" height="14" rx="2" />
            <line x1="2" y1="10" x2="22" y2="10" />
          </svg>
        </div>
        <div class="hero-copy">
          <div class="hero-title">{{ heroHeadline }}</div>
          <div class="hero-desc">{{ heroDescription }}</div>
        </div>
      </div>

      <div class="pay-order-summary">
        <div v-if="amount > 0" class="summary-row">
          <span class="summary-label">实付金额</span>
          <span class="summary-amount">¥{{ formattedAmount }}</span>
        </div>
        <div v-if="tradeNo" class="summary-row">
          <span class="summary-label">订单编号</span>
          <button
            type="button"
            class="trade-no-copy-btn"
            @click="handleCopyTradeNo"
          >
            <span class="trade-no-text">{{ tradeNo }}</span>
            <span class="copy-chip">复制</span>
          </button>
        </div>
      </div>

      <!-- 移动端使用当前页直链 _self，兼容 iOS Safari 与微信/支付宝拉起 -->
      <a
        v-if="payUrl"
        :href="payUrl"
        target="_self"
        rel="noopener noreferrer"
        class="pay-direct-link-btn is-mobile"
      >
        <span>立即前往支付</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <line x1="5" y1="12" x2="19" y2="12" />
          <polyline points="12 5 19 12 12 19" />
        </svg>
      </a>
    </div>

    <template #footer>
      <div class="pay-redirect-mobile-footer">
        <AppButton variant="secondary" size="md" block @click="handleGoOrders">
          查看订单
        </AppButton>
        <AppButton
          variant="primary"
          size="md"
          block
          :loading="checking"
          @click="emit('check-status')"
        >
          我已完成支付
        </AppButton>
      </div>
    </template>
  </MobileSheet>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'
import DesktopModal from '@/components/DesktopModal.vue'
import MobileSheet from '@/components/MobileSheet.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { copyText } from '@/utils/clipboard'
import { useMessage } from '@/composables/useToast'

interface Props {
  show: boolean
  payUrl: string
  tradeNo: string
  amount?: number
  isMobile?: boolean
  blocked?: boolean
  checking?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  amount: 0,
  isMobile: false,
  blocked: false,
  checking: false
})

const emit = defineEmits<{
  'update:show': [value: boolean]
  'close': []
  'check-status': []
  'go-orders': []
}>()

const message = useMessage()

const formattedAmount = computed(() => {
  const val = Number(props.amount || 0)
  return (val / 100).toFixed(2)
})

const modalTitle = computed(() => (props.blocked ? '请手动前往支付' : '支付进行中'))

const heroHeadline = computed(() => {
  if (props.blocked) return '浏览器已拦截自动打开支付页'
  if (props.isMobile) return '正在为您跳转至支付页面'
  return '已为您打开支付页面'
})

const heroDescription = computed(() => {
  if (props.blocked) {
    return '请点击下方「立即前往支付页面」按钮继续完成付款，支付成功后返回此页点击核验。'
  }
  if (props.isMobile) {
    return '若手机未自动跳转或从支付应用切回，可点击下方按钮重新前往支付，付款后点击「我已完成支付」。'
  }
  return '请在新窗口中完成付款；若未看到支付页面，可点击下方直链按钮重新打开。'
})

const handleVisibleChange = (val: boolean) => {
  emit('update:show', val)
}

const handleClose = () => {
  emit('update:show', false)
  emit('close')
}

const handleGoOrders = () => {
  emit('update:show', false)
  emit('go-orders')
}

const handleCopyTradeNo = async () => {
  if (!props.tradeNo) return
  const ok = await copyText(props.tradeNo)
  if (ok) {
    message.success('订单号已复制')
  } else {
    message.warning('复制失败，请长按订单号复制')
  }
}

// 当用户通过 Safari bfcache 从支付页退回时，若弹窗仍处于展示状态，自动清理残留 loading toast
const handlePageShow = (event: PageTransitionEvent) => {
  if (event.persisted && props.show) {
    message.destroyAll()
  }
}

onMounted(() => {
  window.addEventListener('pageshow', handlePageShow)
})

onUnmounted(() => {
  window.removeEventListener('pageshow', handlePageShow)
})
</script>

<style scoped>
.pay-redirect-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.pay-redirect-body.is-mobile {
  padding: 14px 18px 18px;
}

.pay-redirect-hero {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px;
  border-radius: 12px;
  border: 1px solid rgba(3, 105, 161, 0.16);
  background: #f0f8ff;
}

.pay-redirect-hero.is-warning {
  border-color: rgba(217, 119, 6, 0.24);
  background: #fffbeb;
}

.hero-icon-wrap {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background: rgba(3, 105, 161, 0.12);
  color: #0369a1;
}

.pay-redirect-hero.is-warning .hero-icon-wrap {
  background: rgba(217, 119, 6, 0.14);
  color: #b45309;
}

.hero-copy {
  min-width: 0;
  flex: 1;
}

.hero-title {
  font-size: 14.5px;
  font-weight: 600;
  color: #0f172a;
  line-height: 1.35;
  margin-bottom: 4px;
}

.hero-desc {
  font-size: 13px;
  line-height: 1.55;
  color: #475569;
}

.pay-order-summary {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px 16px;
  border-radius: 12px;
  background: #f8fafc;
  border: 1px solid rgba(15, 23, 42, 0.08);
}

.summary-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 13.5px;
}

.summary-label {
  color: #64748b;
  flex-shrink: 0;
}

.summary-amount {
  font-size: 19px;
  font-weight: 700;
  color: #0369a1;
  font-variant-numeric: tabular-nums;
}

.trade-no-copy-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  max-width: 72%;
  padding: 4px 8px;
  border: 1px solid rgba(15, 23, 42, 0.1);
  border-radius: 7px;
  background: #ffffff;
  color: #334155;
  font-size: 12.5px;
  cursor: pointer;
  touch-action: manipulation;
}

.trade-no-text {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.copy-chip {
  flex-shrink: 0;
  color: #0369a1;
  font-weight: 600;
}

.pay-direct-link-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  min-height: 44px;
  padding: 10px 16px;
  border-radius: 10px;
  background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 55%, #0369a1 100%);
  color: #ffffff;
  font-size: 14.5px;
  font-weight: 600;
  text-decoration: none;
  box-sizing: border-box;
  box-shadow: 0 4px 12px rgba(3, 105, 161, 0.24);
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}

.pay-direct-link-btn:active {
  opacity: 0.9;
  transform: scale(0.99);
}

.pay-direct-link-btn.is-mobile {
  min-height: 48px;
  font-size: 15px;
}

.pay-redirect-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  width: 100%;
}

.pay-redirect-mobile-footer {
  display: grid;
  grid-template-columns: 1fr 1.35fr;
  gap: 10px;
  width: 100%;
}

:global(html.dark) .pay-redirect-hero {
  background: rgba(14, 165, 233, 0.12);
  border-color: rgba(56, 189, 248, 0.24);
}

:global(html.dark) .pay-redirect-hero.is-warning {
  background: rgba(245, 158, 11, 0.12);
  border-color: rgba(251, 191, 36, 0.28);
}

:global(html.dark) .hero-icon-wrap {
  background: rgba(56, 189, 248, 0.18);
  color: #7dd3fc;
}

:global(html.dark) .pay-redirect-hero.is-warning .hero-icon-wrap {
  background: rgba(251, 191, 36, 0.18);
  color: #fcd34d;
}

:global(html.dark) .hero-title {
  color: #f8fafc;
}

:global(html.dark) .hero-desc,
:global(html.dark) .summary-label {
  color: #94a3b8;
}

:global(html.dark) .pay-order-summary {
  background: rgba(15, 23, 42, 0.56);
  border-color: rgba(148, 163, 184, 0.16);
}

:global(html.dark) .summary-amount {
  color: #38bdf8;
}

:global(html.dark) .trade-no-copy-btn {
  background: #162233;
  border-color: rgba(148, 163, 184, 0.2);
  color: #e2e8f0;
}

:global(html.dark) .copy-chip {
  color: #7dd3fc;
}

:global(html.dark) .pay-direct-link-btn {
  background: linear-gradient(135deg, #0369a1 0%, #0284c7 100%);
  box-shadow: 0 4px 14px rgba(2, 132, 199, 0.32);
}
</style>
