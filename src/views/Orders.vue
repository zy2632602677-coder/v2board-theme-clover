<template>
  <div class="orders-page">
    <!-- 首屏统一居中加载状态 -->
    <div v-if="initialLoading" class="page-loading-state">
      <n-spin size="large">
        <template #description>{{ tString('app.orders.loading') }}</template>
      </n-spin>
    </div>

    <div v-else class="orders-content">
      <!-- 顶部 4 格精炼 KPI 概览卡片（对齐全站极简翡翠风格） -->
      <div class="orders-kpi-grid">
        <button
          type="button"
          class="kpi-card is-clickable"
          :class="{ 'is-selected': statusFilter === undefined }"
          @click="setStatusFilter(undefined)"
        >
          <div class="kpi-top">
            <span class="kpi-label">{{ tString('app.orders.totalOrders') }}</span>
            <span class="kpi-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
                <rect x="9" y="3" width="6" height="4" rx="1" />
                <path d="M9 12h6M9 16h4" />
              </svg>
            </span>
          </div>
          <div class="kpi-value">{{ allOrders.length }}</div>
        </button>

        <button
          type="button"
          class="kpi-card is-clickable"
          :class="{ 'is-selected': statusFilter === 0, 'has-alert': pendingOrdersCount > 0 }"
          @click="setStatusFilter(0)"
        >
          <div class="kpi-top">
            <span class="kpi-label">{{ tString('app.orders.statusPending') }}</span>
            <span class="kpi-icon is-amber">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
            </span>
          </div>
          <div class="kpi-value" :class="{ 'is-amber': pendingOrdersCount > 0 }">{{ pendingOrdersCount }}</div>
        </button>

        <button
          type="button"
          class="kpi-card is-clickable"
          :class="{ 'is-selected': statusFilter === 3 }"
          @click="setStatusFilter(3)"
        >
          <div class="kpi-top">
            <span class="kpi-label">{{ tString('app.orders.statusCompleted') }}</span>
            <span class="kpi-icon is-emerald">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </span>
          </div>
          <div class="kpi-value is-emerald">{{ completedOrdersCount }}</div>
        </button>

        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">{{ tString('app.orders.totalSpent') }}</span>
            <span class="kpi-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <rect x="2" y="5" width="20" height="14" rx="2" />
                <path d="M2 10h20" />
              </svg>
            </span>
          </div>
          <div class="kpi-value">¥{{ formatPrice(totalSpentAmount) }}</div>
        </div>
      </div>

      <!-- 一体化满宽订单主卡片 -->
      <div class="orders-table-container">
        <!-- 卡片顶部工具栏：分段状态筛选 + 刷新按钮 -->
        <div class="orders-toolbar">
          <div class="order-filter-tabs" role="tablist">
            <button
              v-for="filter in statusFilters"
              :key="String(filter.value)"
              type="button"
              role="tab"
              :aria-selected="statusFilter === filter.value"
              class="order-filter-btn"
              :class="{ 'is-active': statusFilter === filter.value }"
              @click="setStatusFilter(filter.value)"
            >
              <span>{{ filter.label }}</span>
              <span class="filter-count">{{ filter.count }}</span>
            </button>
          </div>

          <button
            type="button"
            class="orders-refresh-btn"
            :disabled="loading"
            @click="loadOrders"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              :class="{ 'is-spinning': loading }"
            >
              <path d="M21 12a9 9 0 1 1-2.64-6.36" />
              <polyline points="21 3 21 9 15 9" />
            </svg>
            <span>{{ tString('app.common.refresh') }}</span>
          </button>
        </div>

        <!-- 列表刷新中 -->
        <div v-if="loading" class="loading-state">
          <n-spin size="large">
            <template #description>{{ tString('app.orders.loading') }}</template>
          </n-spin>
        </div>

        <!-- 空状态 -->
        <div v-else-if="orders.length === 0" class="empty-state">
          <div class="empty-icon-wrap" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
              <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
              <rect x="9" y="3" width="6" height="4" rx="1" />
              <path d="M9 14h6" />
            </svg>
          </div>
          <h3>{{ tString('app.orders.empty') }}</h3>
          <p>{{ tString('app.orders.emptyDesc') }}</p>
        </div>

        <!-- 订单列表 -->
        <template v-else>
          <!-- 桌面端标准语义表格 -->
          <div class="desktop-table-wrap">
            <table class="orders-table">
              <thead>
                <tr>
                  <th class="col-type">{{ tString('app.orders.colType') }}</th>
                  <th class="col-order-no">{{ tString('app.orders.colInfo') }}</th>
                  <th class="col-detail">{{ tString('app.orders.colDetail') }}</th>
                  <th class="col-amount">{{ tString('app.orders.colAmount') }}</th>
                  <th class="col-status">{{ tString('app.orders.colStatus') }}</th>
                  <th class="col-time">{{ tString('app.orders.colTime') }}</th>
                  <th class="col-actions">{{ tString('app.orders.colActions') }}</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="order in paginatedOrders"
                  :key="order.trade_no"
                  class="order-row"
                  @click="viewOrderDetail(order)"
                >
                  <!-- 类型（严格不换行） -->
                  <td class="col-type">
                    <span :class="['order-type-pill', getOrderTypeClass(order.type)]">
                      {{ getOrderTypeText(order.type) }}
                    </span>
                  </td>

                  <!-- 订单号 + 一键复制 -->
                  <td class="col-order-no">
                    <div class="order-no-cell">
                      <span class="order-number" :title="order.trade_no">{{ order.trade_no }}</span>
                      <button
                        type="button"
                        class="copy-trade-btn"
                        :title="tString('app.orders.copyOrderNo')"
                        :aria-label="tString('app.orders.copyOrderNo')"
                        @click.stop="copyOrderNumber(order.trade_no)"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                          <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                        </svg>
                      </button>
                    </div>
                  </td>

                  <!-- 套餐详情（克制层级：主标题 + 低饱和元数据） -->
                  <td class="col-detail">
                    <div class="plan-name">{{ getOrderTitle(order) }}</div>
                    <div class="plan-meta">
                      <template v-if="isDepositOrder(order)">
                        <span>{{ tString('app.orders.depositTitle') }}</span>
                        <span class="meta-sep">·</span>
                        <span>¥{{ formatPrice(order.total_amount) }}</span>
                      </template>
                      <template v-else>
                        <span>{{ formatBytes(getOrderTransferEnable(order)) }}</span>
                        <span class="meta-sep">·</span>
                        <span>{{ getPeriodText(order.period) }}</span>
                      </template>
                    </div>
                  </td>

                  <!-- 实付金额 + 柔和抵扣标注 -->
                  <td class="col-amount">
                    <div class="amount-main">¥{{ formatPrice(getFinalAmount(order)) }}</div>
                    <div v-if="(order.discount_amount && order.discount_amount > 0) || (order.balance_amount && order.balance_amount > 0)" class="amount-sub-list">
                      <span v-if="order.discount_amount && order.discount_amount > 0" class="amount-sub-tag">
                        {{ tString('app.orders.discountTag') }}¥{{ formatPrice(order.discount_amount) }}
                      </span>
                      <span v-if="order.balance_amount && order.balance_amount > 0" class="amount-sub-tag">
                        {{ tString('app.orders.balanceTag') }}¥{{ formatPrice(order.balance_amount) }}
                      </span>
                    </div>
                  </td>

                  <!-- 状态（带圆点的低饱和胶囊） -->
                  <td class="col-status">
                    <span :class="['status-pill', `is-${getStatusClass(order.status)}`]">
                      <span class="status-dot" aria-hidden="true"></span>
                      <span>{{ getStatusText(order.status) }}</span>
                    </span>
                  </td>

                  <!-- 创建时间 -->
                  <td class="col-time">
                    <div class="time-date">{{ formatDate(order.created_at) }}</div>
                    <div class="time-clock">{{ formatTime(order.created_at) }}</div>
                  </td>

                  <!-- 操作 -->
                  <td class="col-actions" @click.stop>
                    <div class="row-actions">
                      <AppButton
                        variant="secondary"
                        size="sm"
                        @click.stop="viewOrderDetail(order)"
                      >
                        {{ tString('app.orders.detailBtn') }}
                      </AppButton>
                      <AppButton
                        v-if="order.status === 0"
                        variant="primary"
                        size="sm"
                        @click.stop="payOrder(order)"
                      >
                        {{ tString('app.orders.payBtn') }}
                      </AppButton>
                      <AppButton
                        v-if="order.status === 0"
                        variant="danger"
                        size="sm"
                        @click.stop="cancelOrder(order)"
                      >
                        {{ tString('app.orders.cancelBtn') }}
                      </AppButton>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- 移动端卡片列表 -->
          <div class="mobile-orders-list">
            <div
              v-for="order in paginatedOrders"
              :key="`m-${order.trade_no}`"
              class="mobile-order-card"
              @click="viewOrderDetail(order)"
            >
              <div class="mobile-card-top">
                <span :class="['order-type-pill', getOrderTypeClass(order.type)]">
                  {{ getOrderTypeText(order.type) }}
                </span>
                <span :class="['status-pill', `is-${getStatusClass(order.status)}`]">
                  <span class="status-dot" aria-hidden="true"></span>
                  <span>{{ getStatusText(order.status) }}</span>
                </span>
              </div>

              <div class="mobile-card-main">
                <div class="mobile-card-title-block">
                  <div class="plan-name">{{ getOrderTitle(order) }}</div>
                  <div class="plan-meta">
                    <template v-if="isDepositOrder(order)">
                      <span>{{ tString('app.orders.depositTitle') }}</span>
                    </template>
                    <template v-else>
                      <span>{{ formatBytes(getOrderTransferEnable(order)) }}</span>
                      <span class="meta-sep">·</span>
                      <span>{{ getPeriodText(order.period) }}</span>
                    </template>
                  </div>
                </div>
                <div class="mobile-card-amount">
                  <div class="amount-main">¥{{ formatPrice(getFinalAmount(order)) }}</div>
                  <div v-if="order.balance_amount && order.balance_amount > 0" class="amount-sub-tag">
                    {{ tString('app.orders.balanceTag') }}¥{{ formatPrice(order.balance_amount) }}
                  </div>
                </div>
              </div>

              <div class="mobile-card-meta">
                <span class="order-number" @click.stop="copyOrderNumber(order.trade_no)">{{ order.trade_no }}</span>
                <span class="mobile-card-time">{{ formatDate(order.created_at) }} {{ formatTime(order.created_at) }}</span>
              </div>

              <div class="mobile-card-actions" @click.stop>
                <AppButton variant="secondary" size="sm" @click.stop="viewOrderDetail(order)">
                  {{ tString('app.orders.detailBtn') }}
                </AppButton>
                <AppButton v-if="order.status === 0" variant="primary" size="sm" @click.stop="payOrder(order)">
                  {{ tString('app.orders.payBtn') }}
                </AppButton>
                <AppButton v-if="order.status === 0" variant="danger" size="sm" @click.stop="cancelOrder(order)">
                  {{ tString('app.orders.cancelBtn') }}
                </AppButton>
              </div>
            </div>
          </div>

          <!-- 规范底部分页栏（消除长列表与双滚动条） -->
          <div v-if="orders.length > pageSize" class="orders-pagination">
            <span class="pagination-summary">
              {{ tString('app.common.itemsCount', { count: orders.length }) }}
            </span>
            <n-pagination
              v-model:page="currentPage"
              :page-size="pageSize"
              :item-count="orders.length"
              :page-slot="5"
              size="small"
            />
          </div>
        </template>
      </div>
    </div>
  </div>

  <!-- 订单详情模态框 -->
  <Teleport to="body">
    <div v-if="showDetailModal" class="modal-overlay" @click="showDetailModal = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>{{ tString('app.orders.detailTitle') }}</h3>
          <button type="button" class="modal-close-btn" @click="showDetailModal = false">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </div>

        <div class="modal-body">
          <div v-if="selectedOrder">
            <!-- 基本信息 -->
            <div class="detail-section">
              <h4>{{ tString('app.orders.basicInfo') }}</h4>
              <div class="detail-grid">
                <div class="detail-item detail-item--row">
                  <span class="label">{{ tString('app.orders.orderNo') }}</span>
                  <span class="value mono">{{ selectedOrder.trade_no }}</span>
                </div>
                <div class="detail-item">
                  <span class="label">{{ tString('app.orders.colStatus') }}</span>
                  <span :class="['status-pill', `is-${getStatusClass(selectedOrder.status)}`]">
                    <span class="status-dot" aria-hidden="true"></span>
                    <span>{{ getStatusText(selectedOrder.status) }}</span>
                  </span>
                </div>
                <div class="detail-item">
                  <span class="label">{{ isDepositOrder(selectedOrder) ? tString('app.orders.depositType') : tString('app.orders.periodLabel') }}</span>
                  <span class="value">{{ isDepositOrder(selectedOrder) ? tString('app.orders.depositTitle') : getPeriodText(selectedOrder.period) }}</span>
                </div>
                <div class="detail-item detail-item--row">
                  <span class="label">{{ tString('app.orders.colTime') }}</span>
                  <span class="value mono">{{ formatDateTime(selectedOrder.created_at) }}</span>
                </div>
              </div>
            </div>

            <!-- 套餐信息 / 充值信息 -->
            <div class="detail-section">
              <h4>{{ isDepositOrder(selectedOrder) ? tString('app.orders.depositInfo') : tString('app.orders.planInfo') }}</h4>

              <div v-if="isDepositOrder(selectedOrder)" class="plan-detail-card">
                <div class="plan-title">{{ tString('app.orders.depositTitle') }}</div>
                <div class="plan-specs">
                  <div class="spec-item">
                    <span class="spec-label">{{ tString('app.orders.depositAmount') }}</span>
                    <span class="spec-value">¥{{ formatPrice(getOriginalAmount(selectedOrder)) }}</span>
                  </div>
                  <div class="spec-item">
                    <span class="spec-label">{{ tString('app.orders.depositDescLabel') }}</span>
                    <span class="spec-value">{{ tString('app.orders.depositDescValue') }}</span>
                  </div>
                </div>
              </div>

              <div v-else class="plan-detail-card">
                <div class="plan-title">{{ getOrderTitle(selectedOrder) }}</div>
                <div class="plan-specs">
                  <div class="spec-item">
                    <span class="spec-label">{{ tString('app.purchase.trafficQuota') }}</span>
                    <span class="spec-value">{{ formatBytes(getOrderTransferEnable(selectedOrder)) }}</span>
                  </div>
                  <div class="spec-item">
                    <span class="spec-label">{{ tString('app.purchase.deviceLimit') }}</span>
                    <span class="spec-value">{{ getOrderDeviceLimit(selectedOrder) ? `${getOrderDeviceLimit(selectedOrder)} ${tString('app.common.devicesUnit')}` : tString('app.common.unlimited') }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- 费用明细 -->
            <div class="detail-section">
              <h4>{{ tString('app.orders.costBreakdown') }}</h4>
              <div class="cost-breakdown">
                <div class="cost-item">
                  <span class="cost-label">{{ isDepositOrder(selectedOrder) ? tString('app.orders.depositAmount') : tString('app.orders.planCost') }}</span>
                  <span class="cost-value">¥{{ formatPrice(getOriginalAmount(selectedOrder)) }}</span>
                </div>
                <div v-if="selectedOrder.discount_amount && selectedOrder.discount_amount > 0" class="cost-item">
                  <span class="cost-label">{{ tString('app.orders.discountAmount') }}</span>
                  <span class="cost-value discount-amount">-¥{{ formatPrice(selectedOrder.discount_amount) }}</span>
                </div>
                <div v-if="selectedOrder.balance_amount && selectedOrder.balance_amount > 0" class="cost-item">
                  <span class="cost-label">{{ tString('app.orders.balancePay') }}</span>
                  <span class="cost-value balance">-¥{{ formatPrice(selectedOrder.balance_amount) }}</span>
                </div>
                <div v-if="selectedOrder.handling_amount && selectedOrder.handling_amount > 0" class="cost-item">
                  <span class="cost-label">{{ tString('app.orders.handlingFee') }}</span>
                  <span class="cost-value">¥{{ formatPrice(selectedOrder.handling_amount) }}</span>
                </div>
                <div v-if="selectedOrder.surplus_amount && selectedOrder.surplus_amount > 0" class="cost-item">
                  <span class="cost-label">{{ tString('app.orders.surplusAmount') }}</span>
                  <span class="cost-value surplus">-¥{{ formatPrice(selectedOrder.surplus_amount) }}</span>
                </div>
                <div v-if="selectedOrder.refund_amount && selectedOrder.refund_amount > 0" class="cost-item">
                  <span class="cost-label">{{ tString('app.orders.refundAmount') }}</span>
                  <span class="cost-value refund">-¥{{ formatPrice(selectedOrder.refund_amount) }}</span>
                </div>
                <div class="cost-item total">
                  <span class="cost-label">{{ tString('app.orders.finalAmount') }}</span>
                  <span class="cost-value final-amount">¥{{ formatPrice(getFinalAmount(selectedOrder)) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="modal-footer detail-modal-footer">
          <AppButton variant="secondary" size="md" @click="showDetailModal = false">
            {{ tString('app.common.close') }}
          </AppButton>
          <AppButton
            v-if="selectedOrder?.status === 0"
            variant="primary"
            size="md"
            @click="payOrder(selectedOrder)"
          >
            {{ tString('app.orders.payNow') }}
          </AppButton>
        </div>
      </div>
    </div>
  </Teleport>

  <!-- 取消订单确认模态框 -->
  <Teleport to="body">
    <div v-if="showCancelModal" class="modal-overlay" @click="showCancelModal = false">
      <div class="modal-content cancel-modal-small" @click.stop>
        <div class="modal-header">
          <div class="cancel-header-left">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" class="cancel-warning-icon">
              <path d="M12 9V13M12 17H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="#d99a2b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            <h3>{{ tString('app.orders.cancelModalTitle') }}</h3>
          </div>
          <button type="button" class="modal-close-btn" @click="showCancelModal = false">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </div>

        <div class="modal-body">
          <div v-if="cancelOrderInfo" class="cancel-order-summary">
            <div class="order-info-section">
              <div class="order-main-info">
                <div class="order-title">{{ getOrderTitle(cancelOrderInfo) }}</div>
                <div class="order-number-full">{{ cancelOrderInfo.trade_no }}</div>
              </div>

              <div class="order-details-row">
                <div class="detail-pair">
                  <span class="detail-label">{{ tString('app.orders.colType') }}</span>
                  <span :class="['order-type-pill', getOrderTypeClass(cancelOrderInfo.type)]">
                    {{ getOrderTypeText(cancelOrderInfo.type) }}
                  </span>
                </div>
                <div class="detail-pair">
                  <span class="detail-label">{{ tString('app.orders.colAmount') }}</span>
                  <span class="detail-value">¥{{ formatPrice(getFinalAmount(cancelOrderInfo)) }}</span>
                </div>
              </div>

              <div v-if="(cancelOrderInfo.discount_amount && cancelOrderInfo.discount_amount > 0) || (cancelOrderInfo.balance_amount && cancelOrderInfo.balance_amount > 0)" class="payment-breakdown">
                <div v-if="cancelOrderInfo.discount_amount && cancelOrderInfo.discount_amount > 0" class="breakdown-item">
                  <span class="breakdown-label">{{ tString('app.orders.discountAmount') }}</span>
                  <span class="breakdown-value">-¥{{ formatPrice(cancelOrderInfo.discount_amount) }}</span>
                </div>
                <div v-if="cancelOrderInfo.balance_amount && cancelOrderInfo.balance_amount > 0" class="breakdown-item">
                  <span class="breakdown-label">{{ tString('app.orders.balancePay') }}</span>
                  <span class="breakdown-value">-¥{{ formatPrice(cancelOrderInfo.balance_amount) }}</span>
                </div>
              </div>
            </div>

            <div class="cancel-notice">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" class="notice-icon">
                <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2" />
                <path d="M12 16v-4M12 8h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
              </svg>
              <span>{{ tString('app.orders.cancelRefundNotice') }}</span>
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <AppButton variant="secondary" size="md" @click="showCancelModal = false">
            {{ tString('app.orders.keepOrder') }}
          </AppButton>
          <AppButton variant="danger" size="md" @click="confirmCancelOrder">
            {{ tString('app.orders.confirmCancel') }}
          </AppButton>
        </div>
      </div>
    </div>
  </Teleport>

  <!-- 支付方式选择模态框 -->
  <Teleport to="body">
    <div v-if="showPaymentModal" class="modal-overlay" @click="showPaymentModal = false">
      <div class="modal-content payment-modal" @click.stop>
        <div class="modal-header">
          <h3>{{ tString('app.payment.selectMethod') }}</h3>
          <button type="button" class="modal-close-btn" @click="showPaymentModal = false">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </div>

        <div class="modal-body">
          <div v-if="paymentOrderInfo" class="payment-order-info">
            <div class="order-summary">
              <div class="summary-row">
                <span class="summary-label">{{ tString('app.payment.orderNo') }}</span>
                <span class="summary-value mono">{{ paymentOrderInfo.trade_no }}</span>
              </div>
              <div class="summary-row">
                <span class="summary-label">{{ tString('app.orders.orderType') }}</span>
                <span :class="['order-type-pill', getOrderTypeClass(paymentOrderInfo.type)]">
                  {{ getOrderTypeText(paymentOrderInfo.type) }}
                </span>
              </div>
              <div class="summary-row">
                <span class="summary-label">{{ tString('app.payment.payAmount') }}</span>
                <span class="payment-amount">¥{{ formatPrice(getFinalAmount(paymentOrderInfo)) }}</span>
              </div>
            </div>
          </div>

          <div class="payment-methods-section">
            <h4>{{ tString('app.payment.chooseMethodTitle') }}</h4>
            <div class="payment-methods-grid">
              <button
                v-for="method in paymentMethods"
                :key="method.id"
                type="button"
                :class="['payment-method-item', { selected: selectedPaymentMethod?.id === method.id }]"
                :disabled="paymentLoading"
                @click="handlePaymentMethodSelect(method)"
              >
                <div class="payment-method-icon">
                  <img v-if="method.icon" :src="method.icon" :alt="method.name" />
                  <div v-else class="payment-method-placeholder">
                    {{ method.name.charAt(0) }}
                  </div>
                </div>
                <div class="payment-method-info">
                  <div class="payment-method-name">{{ method.name }}</div>
                  <div v-if="method.handling_fee_fixed || method.handling_fee_percent" class="payment-method-fee">
                    <span v-if="method.handling_fee_fixed">{{ tString('app.payment.feeFixed', { amount: formatPrice(method.handling_fee_fixed) }) }}</span>
                    <span v-if="method.handling_fee_percent">{{ tString('app.payment.feePercent', { percent: method.handling_fee_percent }) }}</span>
                  </div>
                </div>
                <div v-if="selectedPaymentMethod?.id === method.id" class="payment-method-check">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path d="M20 6L9 17L4 12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </div>
              </button>
            </div>
          </div>
        </div>

        <div class="modal-footer payment-modal-footer">
          <AppButton variant="secondary" size="md" :disabled="paymentLoading" @click="showPaymentModal = false">
            {{ tString('app.payment.cancelPay') }}
          </AppButton>
          <AppButton
            variant="primary"
            size="md"
            :loading="paymentLoading"
            :disabled="!selectedPaymentMethod"
            @click="confirmPayment"
          >
            {{ paymentLoading ? tString('app.common.processing') : tString('app.payment.confirmPay') }}
          </AppButton>
        </div>
      </div>
    </div>
  </Teleport>

  <!-- 支付二维码模态框 - 桌面端（显式指定 width，避免 DesktopModal 按最小内容收缩） -->
  <DesktopModal
    v-if="showQRCodeModal && !shouldUseMobileLayout()"
    :show="true"
    :title="tString('app.payment.scanPayTitle')"
    :show-close-button="true"
    width="420px"
    @update:show="showQRCodeModal = false"
    @close="showQRCodeModal = false"
  >
    <div class="payment-info">
      <div class="payment-amount-row">
        <span class="amount-label">{{ tString('app.payment.payAmount') }}</span>
        <span class="amount-value">¥{{ formatPrice(paymentOrderInfo ? getFinalAmount(paymentOrderInfo) : 0) }}</span>
      </div>
      <div class="payment-order-row">
        <span class="order-label">{{ tString('app.payment.orderNo') }}</span>
        <span class="order-value">{{ paymentOrderInfo?.trade_no || '' }}</span>
      </div>
    </div>
    <div class="qrcode-container">
      <div class="qrcode-wrapper">
        <img
          v-if="qrCodeDataUrl"
          :src="qrCodeDataUrl"
          :alt="tString('app.payment.qrAlt')"
          class="qrcode-image"
          @error="handleQrCodeError"
        />
        <div v-if="!qrCodeDataUrl && !qrCodeError && !paymentQrCode" class="qrcode-error">
          {{ tString('app.payment.qrEmpty') }}
        </div>
        <div v-if="qrCodeError" class="qrcode-error">
          <span>{{ tString('app.payment.qrFailed') }}</span>
          <AppButton variant="warning" size="sm" @click="retryQrCode">{{ tString('app.common.retry') }}</AppButton>
        </div>
        <div v-if="paymentQrCode && !qrCodeDataUrl && !qrCodeError" class="qrcode-loading">
          {{ tString('app.payment.qrGenerating') }}
        </div>
      </div>
      <p class="qrcode-tip">{{ tString('app.payment.qrScanTip') }}</p>
      <div class="qrcode-fallback">
        <p class="fallback-text">{{ tString('app.payment.qrFallbackTip') }}</p>
        <AppButton variant="soft" size="sm" @click="openPaymentUrl">
          {{ tString('app.payment.openPayLink') }}
        </AppButton>
      </div>
    </div>

    <template #footer>
      <div class="qrcode-modal-actions">
        <AppButton variant="secondary" size="md" @click="showQRCodeModal = false">
          {{ tString('app.payment.closePay') }}
        </AppButton>
        <AppButton variant="primary" size="md" @click="refreshPaymentStatus">
          {{ tString('app.payment.checkStatus') }}
        </AppButton>
      </div>
    </template>
  </DesktopModal>

  <!-- 支付二维码模态框 - 移动端 -->
  <MobileSheet
    v-if="showQRCodeModal && shouldUseMobileLayout()"
    :show="true"
    :title="tString('app.payment.scanPayTitle')"
    @update:show="showQRCodeModal = false"
    @close="showQRCodeModal = false"
  >
    <div class="mobile-qrcode-content">
      <div class="payment-info">
        <div class="payment-amount-row">
          <span class="amount-label">{{ tString('app.payment.payAmount') }}</span>
          <span class="amount-value">¥{{ formatPrice(paymentOrderInfo ? getFinalAmount(paymentOrderInfo) : 0) }}</span>
        </div>
        <div class="payment-order-row">
          <span class="order-label">{{ tString('app.payment.orderNo') }}</span>
          <span class="order-value">{{ paymentOrderInfo?.trade_no || '' }}</span>
        </div>
      </div>
      <div class="qrcode-container">
        <div class="qrcode-wrapper">
          <img
            v-if="qrCodeDataUrl"
            :src="qrCodeDataUrl"
            :alt="tString('app.payment.qrAlt')"
            class="qrcode-image"
            @error="handleQrCodeError"
          />
          <div v-if="!qrCodeDataUrl && !qrCodeError && !paymentQrCode" class="qrcode-error">
            {{ tString('app.payment.qrEmpty') }}
          </div>
          <div v-if="qrCodeError" class="qrcode-error">
            <span>{{ tString('app.payment.qrFailed') }}</span>
            <AppButton variant="warning" size="sm" @click="retryQrCode">{{ tString('app.common.retry') }}</AppButton>
          </div>
          <div v-if="paymentQrCode && !qrCodeDataUrl && !qrCodeError" class="qrcode-loading">
            {{ tString('app.payment.qrGenerating') }}
          </div>
        </div>
        <p class="qrcode-tip">{{ tString('app.payment.qrScanTip') }}</p>
        <div class="qrcode-fallback">
          <AppButton variant="soft" size="md" block @click="openPaymentUrl">
            {{ tString('app.payment.openAlipayApp') }}
          </AppButton>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="mobile-qrcode-actions">
        <AppButton variant="secondary" size="md" block @click="showQRCodeModal = false">
          {{ tString('app.payment.closePay') }}
        </AppButton>
        <AppButton variant="primary" size="md" block @click="refreshPaymentStatus">
          {{ tString('app.payment.checkStatus') }}
        </AppButton>
      </div>
    </template>
  </MobileSheet>

  <!-- 跳转支付兜底与状态核验弹窗 -->
  <PaymentRedirectModal
    v-model:show="showPaymentRedirectModal"
    :pay-url="paymentRedirectUrl"
    :trade-no="paymentOrderInfo?.trade_no || ''"
    :amount="paymentOrderInfo ? getFinalAmount(paymentOrderInfo) : 0"
    :is-mobile="shouldUseMobileLayout()"
    :blocked="paymentRedirectBlocked"
    :checking="checkingPaymentStatus"
    @check-status="refreshPaymentStatus"
    @go-orders="showPaymentRedirectModal = false"
  />
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useMessage } from '@/composables/useToast'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { apiClient, type Order, type Plan, type PaymentMethod } from '@/api/client'
import { shouldUseMobileLayout, isMobileOrTabletBrowser } from '@/utils/deviceDetection'
import { copyText } from '@/utils/clipboard'
import {
  preparePaymentWindow,
  executePaymentRedirect,
  closePreopenedWindow
} from '@/utils/paymentRedirect'
import { markPendingNewSubPurchase } from '@/utils/postPurchaseGuide'
import DesktopModal from '@/components/DesktopModal.vue'
import MobileSheet from '@/components/MobileSheet.vue'
import PaymentRedirectModal from '@/components/PaymentRedirectModal.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { useGlobalI18n } from '@/i18n'
import QRCode from 'qrcode'

const { tString } = useGlobalI18n()
const message = useMessage()
const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

// 页面与数据状态
const initialLoading = ref(true)
const loading = ref(true)
const allOrders = ref<Order[]>([])
const orders = ref<Order[]>([])
const plans = ref<Plan[]>([])
const statusFilter = ref<number | undefined>(undefined)

// 前端分页状态
const currentPage = ref(1)
const pageSize = 15

// 弹窗状态
const showDetailModal = ref(false)
const selectedOrder = ref<Order | null>(null)
const showCancelModal = ref(false)
const cancelOrderInfo = ref<Order | null>(null)
const showPaymentModal = ref(false)
const paymentOrderInfo = ref<Order | null>(null)
const paymentMethods = ref<PaymentMethod[]>([])
const paymentLoading = ref(false)
const selectedPaymentMethod = ref<PaymentMethod | null>(null)
const showQRCodeModal = ref(false)
const showPaymentRedirectModal = ref(false)
const paymentRedirectUrl = ref('')
const paymentRedirectBlocked = ref(false)
const checkingPaymentStatus = ref(false)
const qrCodeDataUrl = ref('')
const qrCodeError = ref(false)
const paymentQrCode = ref('')

// 判断是否为余额充值订单
const isDepositOrder = (order: Order) => order.type === 9 || order.period === 'deposit'

// 顶部 KPI 统计
const pendingOrdersCount = computed(() => allOrders.value.filter(o => o.status === 0).length)
const completedOrdersCount = computed(() => allOrders.value.filter(o => o.status === 3).length)
const totalSpentAmount = computed(() =>
  allOrders.value
    .filter(o => o.status === 3)
    .reduce((sum, order) => sum + getFinalAmount(order), 0)
)

// 状态筛选选项（响应式随语言与订单变化自动更新）
const statusFilters = computed(() => [
  { label: tString('app.common.all'), value: undefined, count: allOrders.value.length },
  { label: tString('app.orders.statusPending'), value: 0, count: allOrders.value.filter(o => o.status === 0).length },
  { label: tString('app.orders.statusProcessing'), value: 1, count: allOrders.value.filter(o => o.status === 1).length },
  { label: tString('app.orders.statusCancelled'), value: 2, count: allOrders.value.filter(o => o.status === 2).length },
  { label: tString('app.orders.statusCompleted'), value: 3, count: allOrders.value.filter(o => o.status === 3).length },
  { label: tString('app.orders.statusDiscounted'), value: 4, count: allOrders.value.filter(o => o.status === 4).length }
])

// 当前页订单切片
const paginatedOrders = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return orders.value.slice(start, start + pageSize)
})

// 加载订单列表
const loadOrders = async () => {
  loading.value = true
  try {
    const [ordersData, plansData] = await Promise.all([
      apiClient.getOrders(),
      apiClient.getPlans()
    ])

    allOrders.value = ordersData || []
    plans.value = plansData || []

    applyStatusFilter()
  } catch (error) {
    console.error('加载订单列表失败:', error)
    message.error('加载订单列表失败，请刷新重试')
  } finally {
    loading.value = false
    initialLoading.value = false
  }
}

// 设置状态筛选
const setStatusFilter = (status: number | undefined) => {
  statusFilter.value = status
  currentPage.value = 1
  applyStatusFilter()
}

// 应用状态筛选
const applyStatusFilter = () => {
  if (statusFilter.value === undefined) {
    orders.value = allOrders.value
  } else {
    orders.value = allOrders.value.filter(order => order.status === statusFilter.value)
  }
  const maxPage = Math.max(1, Math.ceil(orders.value.length / pageSize))
  if (currentPage.value > maxPage) {
    currentPage.value = maxPage
  }
}

// 一键复制订单号（兼容 iOS Safari）
const copyOrderNumber = async (tradeNo: string) => {
  const ok = await copyText(tradeNo)
  if (ok) {
    message.success(tString('app.orders.copiedOrderNo'))
  } else {
    message.warning('复制失败，请手动选中订单号复制')
  }
}

// 查看订单详情
const viewOrderDetail = (order: Order) => {
  selectedOrder.value = order
  showDetailModal.value = true
}

// 支付订单
const payOrder = async (order: Order) => {
  try {
    paymentLoading.value = true

    const methods = await apiClient.getPaymentMethods()
    if (!methods || methods.length === 0) {
      message.error('没有可用的支付方式，请联系管理员')
      return
    }

    showDetailModal.value = false
    selectedOrder.value = null

    paymentOrderInfo.value = order
    paymentMethods.value = methods
    selectedPaymentMethod.value = methods.length === 1 ? methods[0] : null
    showPaymentModal.value = true
  } catch (error: any) {
    console.error('获取支付方式失败:', error)
    message.error(translateError(error, '获取支付方式失败，请重试'))
  } finally {
    paymentLoading.value = false
  }
}

// 选择支付方式
const handlePaymentMethodSelect = (method: PaymentMethod) => {
  selectedPaymentMethod.value = method
}

// 确认支付（同步预开窗口 + Safari / 移动端兜底跳转）
const confirmPayment = async () => {
  if (!paymentOrderInfo.value || !selectedPaymentMethod.value || paymentLoading.value) return

  const preopenedWindow = selectedPaymentMethod.value.id === 0 ? null : preparePaymentWindow()
  const isNewSubOrder = paymentOrderInfo.value.type === 1
  if (isNewSubOrder) {
    markPendingNewSubPurchase(authStore.user?.id ?? authStore.user?.email, {
      tradeNo: paymentOrderInfo.value.trade_no,
      planName: getOrderTitle(paymentOrderInfo.value)
    })
  }

  try {
    paymentLoading.value = true
    message.loading('正在处理支付...')

    const paymentResult = await apiClient.checkoutOrder(paymentOrderInfo.value.trade_no, selectedPaymentMethod.value.id)
    message.destroyAll()

    const isMobileDevice = isMobileOrTabletBrowser()

    if (paymentResult.type === 1) {
      if (!paymentResult.data) {
        closePreopenedWindow(preopenedWindow)
        throw new Error('支付链接为空，请重试')
      }
      paymentRedirectUrl.value = paymentResult.data
      const outcome = executePaymentRedirect(paymentResult.data, preopenedWindow)
      paymentRedirectBlocked.value = !outcome.opened
      showPaymentRedirectModal.value = true
      if (!outcome.opened) {
        message.warning('浏览器已拦截自动跳转，请点击弹窗中的按钮前往支付')
      } else if (outcome.mode === 'same-tab') {
        message.info('正在跳转到支付页面，请完成支付')
      } else {
        message.info('已打开支付页面，请完成支付')
      }
    } else if (paymentResult.type === 0) {
      if (!paymentResult.data) {
        closePreopenedWindow(preopenedWindow)
        throw new Error('支付链接为空，请重试')
      }

      if (isMobileDevice) {
        paymentRedirectUrl.value = paymentResult.data
        paymentRedirectBlocked.value = false
        showPaymentRedirectModal.value = true
        executePaymentRedirect(paymentResult.data, preopenedWindow)
        message.info('正在跳转到支付应用，请完成支付')
      } else {
        closePreopenedWindow(preopenedWindow)
        await generatePaymentQRCode(paymentResult.data)
      }
    } else if (paymentResult.type === -1) {
      closePreopenedWindow(preopenedWindow)
      // 免费 / 余额全额抵扣，后端已直接开通，立即刷新用户订阅与节点权限
      message.success('订单已完成')
      updateLocalOrderStatus(paymentOrderInfo.value.trade_no, 3)
      await Promise.all([authStore.fetchUserInfo(), loadOrders()])
      if (isNewSubOrder) {
        showPaymentModal.value = false
        router.push('/dashboard')
        return
      }
    } else {
      closePreopenedWindow(preopenedWindow)
      message.error('未知的支付类型，请重试')
    }

    showPaymentModal.value = false
  } catch (error: any) {
    closePreopenedWindow(preopenedWindow)
    console.error('支付处理失败:', error)
    message.destroyAll()
    message.error(translateError(error, '支付处理失败，请重试'))
  } finally {
    paymentLoading.value = false
  }
}

// 生成支付二维码
const generatePaymentQRCode = async (paymentUrl: string) => {
  try {
    paymentQrCode.value = paymentUrl
    qrCodeError.value = false

    const qrCodeData = await QRCode.toDataURL(paymentUrl, {
      width: 220,
      margin: 2,
      color: {
        dark: '#0f172a',
        light: '#FFFFFF'
      },
      errorCorrectionLevel: 'M'
    })

    qrCodeDataUrl.value = qrCodeData
    showQRCodeModal.value = true
    message.info('请扫描二维码完成支付')
  } catch (error) {
    console.error('生成二维码失败:', error)
    qrCodeError.value = true
    paymentQrCode.value = paymentUrl
    showQRCodeModal.value = true
    message.warning('二维码生成失败，请点击下方按钮直接打开支付链接')
  }
}

// 更新本地某笔订单状态
const updateLocalOrderStatus = (tradeNo: string, nextStatus: number) => {
  const target = allOrders.value.find(order => order.trade_no === tradeNo)
  if (target) {
    target.status = nextStatus
    applyStatusFilter()
  }
}

// 刷新支付状态（先缓存 tradeNo，支付成功后同步刷新用户信息与节点列表权限）
const refreshPaymentStatus = async () => {
  if (!paymentOrderInfo.value || checkingPaymentStatus.value) return
  const currentTradeNo = paymentOrderInfo.value.trade_no
  const isNewSubOrder = paymentOrderInfo.value.type === 1
  const currentPlanName = getOrderTitle(paymentOrderInfo.value)

  checkingPaymentStatus.value = true
  try {
    message.loading('正在检查支付状态...')
    const orderStatus = await apiClient.checkOrderStatus(currentTradeNo)
    message.destroyAll()

    if (orderStatus === 3) {
      message.success('支付成功！订单已完成')
      showQRCodeModal.value = false
      showPaymentRedirectModal.value = false
      paymentOrderInfo.value = null
      updateLocalOrderStatus(currentTradeNo, 3)
      await authStore.fetchUserInfo()
      if (isNewSubOrder) {
        markPendingNewSubPurchase(authStore.user?.id ?? authStore.user?.email, {
          tradeNo: currentTradeNo,
          planName: currentPlanName
        })
        router.push('/dashboard')
      }
    } else if (orderStatus === 2) {
      message.warning('订单已被取消')
      showQRCodeModal.value = false
      showPaymentRedirectModal.value = false
      paymentOrderInfo.value = null
      updateLocalOrderStatus(currentTradeNo, 2)
    } else if (orderStatus === 0) {
      message.info('订单仍在等待支付，请完成支付后再次核验')
    } else if (orderStatus === 1) {
      message.info('订单正在开通中，请稍候')
      showQRCodeModal.value = false
      showPaymentRedirectModal.value = false
      updateLocalOrderStatus(currentTradeNo, 1)
      await authStore.fetchUserInfo()
      if (isNewSubOrder) {
        markPendingNewSubPurchase(authStore.user?.id ?? authStore.user?.email, {
          tradeNo: currentTradeNo,
          planName: currentPlanName
        })
        router.push('/dashboard')
      }
    } else {
      message.info(`订单状态已更新: ${getStatusText(orderStatus)}`)
    }
  } catch (error: any) {
    console.error('刷新支付状态失败:', error)
    message.destroyAll()
    message.error(translateError(error, '刷新支付状态失败，请重试'))
  } finally {
    checkingPaymentStatus.value = false
  }
}

const handleQrCodeError = () => {
  qrCodeError.value = true
}

const retryQrCode = async () => {
  if (!paymentQrCode.value) return
  qrCodeError.value = false
  try {
    qrCodeDataUrl.value = await QRCode.toDataURL(paymentQrCode.value, {
      width: 240,
      margin: 2,
      color: {
        dark: '#0f172a',
        light: '#FFFFFF'
      },
      errorCorrectionLevel: 'M'
    })
  } catch {
    qrCodeError.value = true
    message.error('重试生成二维码失败')
  }
}

const openPaymentUrl = () => {
  if (!paymentQrCode.value) {
    message.error('支付链接为空')
    return
  }
  if (isMobileOrTabletBrowser()) {
    window.location.assign(paymentQrCode.value)
    return
  }
  const opened = window.open(paymentQrCode.value, '_blank', 'noopener,noreferrer')
  if (opened) {
    message.info('已在新窗口打开支付链接')
  } else {
    window.location.assign(paymentQrCode.value)
  }
}

// 取消订单
const cancelOrder = (order: Order) => {
  cancelOrderInfo.value = order
  showCancelModal.value = true
}

const confirmCancelOrder = async () => {
  if (!cancelOrderInfo.value) return

  try {
    await apiClient.cancelOrder(cancelOrderInfo.value.trade_no)
    message.success('订单已成功取消')
    showCancelModal.value = false
    cancelOrderInfo.value = null
    await loadOrders()
  } catch (error: any) {
    console.error('取消订单失败:', error)
    message.error(error?.response?.data?.message || error?.message || '取消订单失败，请重试')
  }
}

// 格式化工具
const formatDateTime = (timestamp: number) => {
  const date = new Date(timestamp * 1000)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatDate = (timestamp: number) => {
  const date = new Date(timestamp * 1000)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

const formatTime = (timestamp: number) => {
  const date = new Date(timestamp * 1000)
  return date.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

const getOrderTypeText = (type: number) => {
  const typeMap: Record<number, string> = {
    1: tString('app.orders.typeNew'),
    2: tString('app.orders.typeRenew'),
    3: tString('app.orders.typeUpgrade'),
    4: tString('app.orders.typeReset'),
    9: tString('app.orders.typeDeposit')
  }
  return typeMap[type] || tString('app.orders.unknown')
}

const getOrderTypeClass = (type: number) => {
  const classMap: Record<number, string> = {
    1: 'type-new',
    2: 'type-renew',
    3: 'type-upgrade',
    4: 'type-reset',
    9: 'type-deposit'
  }
  return classMap[type] || 'type-unknown'
}

const formatBytes = (gb: number) => {
  if (gb === 0) return '0 GB'
  if (gb < 1) return `${(gb * 1024).toFixed(0)} MB`
  if (gb >= 1024) return `${(gb / 1024).toFixed(1)} TB`
  return `${gb.toFixed(0)} GB`
}

const formatPrice = (price: number) => (price / 100).toFixed(2)

const getOrderTitle = (order: Order) => {
  if (isDepositOrder(order)) {
    return tString('app.orders.accountRecharge')
  }
  if (order.plan?.name) return order.plan.name
  if (order.plan_name) return order.plan_name
  const plan = plans.value.find(p => p.id === order.plan_id)
  return plan?.name || tString('app.orders.unknownPlan')
}

const getOrderTransferEnable = (order: Order) => {
  if (order.plan?.transfer_enable) return order.plan.transfer_enable
  const plan = plans.value.find(p => p.id === order.plan_id)
  return plan?.transfer_enable || 0
}

const getOrderDeviceLimit = (order: Order) => {
  if (order.plan?.device_limit) return order.plan.device_limit
  const plan = plans.value.find(p => p.id === order.plan_id)
  return plan?.device_limit || 0
}

const getPeriodText = (period: string) => {
  const periodMap: Record<string, string> = {
    month_price: tString('app.period.month_price'),
    quarter_price: tString('app.period.quarter_price'),
    half_year_price: tString('app.period.half_year_price'),
    year_price: tString('app.period.year_price'),
    two_year_price: tString('app.period.two_year_price'),
    three_year_price: tString('app.period.three_year_price'),
    onetime_price: tString('app.period.onetime_price'),
    reset_price: tString('app.period.reset_price'),
    deposit: tString('app.period.deposit')
  }
  return periodMap[period] || period
}

const getStatusText = (status: number) => {
  const statusMap: Record<number, string> = {
    0: tString('app.orders.statusPending'),
    1: tString('app.orders.statusProcessing'),
    2: tString('app.orders.statusCancelled'),
    3: tString('app.orders.statusCompleted'),
    4: tString('app.orders.statusDiscounted')
  }
  return statusMap[status] || tString('app.orders.statusUnknown')
}

const getStatusClass = (status: number) => {
  const classMap: Record<number, string> = {
    0: 'pending',
    1: 'processing',
    2: 'cancelled',
    3: 'completed',
    4: 'discounted'
  }
  return classMap[status] || 'unknown'
}

const getOriginalAmount = (order: Order) => {
  let amount = order.total_amount || 0
  if (order.discount_amount) amount += order.discount_amount
  if (order.balance_amount) amount += order.balance_amount
  if (order.surplus_amount) amount += order.surplus_amount
  if (order.handling_amount) amount -= order.handling_amount
  return Math.max(0, amount)
}

const getFinalAmount = (order: Order) => {
  let amount = getOriginalAmount(order)
  if (order.discount_amount) amount -= order.discount_amount
  if (order.balance_amount) amount -= order.balance_amount
  if (order.surplus_amount) amount -= order.surplus_amount
  if (order.handling_amount) amount += order.handling_amount
  if (order.refund_amount) amount -= order.refund_amount
  return Math.max(0, amount)
}

const translateError = (error: any, defaultMessage: string = '操作失败，请重试') => {
  const errorMessage = error?.response?.data?.message || error?.message || defaultMessage
  if (typeof errorMessage === 'string') {
    if (errorMessage.includes('timeout') && errorMessage.includes('exceeded')) return '网络请求超时，请检查网络连接后重试'
    if (errorMessage.includes('Network Error')) return '网络连接失败，请检查网络后重试'
    if (errorMessage.includes('Request failed')) return '请求失败，请稍后重试'
    if (errorMessage.includes('500')) return '服务器内部错误，请稍后重试'
    if (errorMessage.includes('404')) return '请求的资源不存在，请联系管理员'
    if (errorMessage.includes('403')) return '没有权限访问，请重新登录'
    if (errorMessage.includes('401')) return '登录已过期，请重新登录'
    if (errorMessage.includes('CORS')) return '跨域请求被阻止，请联系管理员'
    if (errorMessage.includes('Connection refused') || errorMessage.includes('ECONNREFUSED')) return '无法连接到服务器，请稍后重试'
  }
  return errorMessage
}

onMounted(async () => {
  const queryStatus = route.query.status
  if (queryStatus !== undefined && queryStatus !== null && String(queryStatus).trim() !== '') {
    const parsedStatus = Number(queryStatus)
    if (Number.isInteger(parsedStatus) && parsedStatus >= 0 && parsedStatus <= 4) {
      statusFilter.value = parsedStatus
    }
  }

  await loadOrders()

  const tradeNo = route.query.trade_no as string
  if (tradeNo) {
    const order = allOrders.value.find(o => o.trade_no === tradeNo)
    if (order && order.status === 0) {
      payOrder(order)
    }
  }
})
</script>

<style scoped>
.orders-page {
  width: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 0;
  background: transparent;
  box-sizing: border-box;
}

.page-loading-state {
  flex: 1;
  width: 100%;
  min-height: 280px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.orders-content {
  width: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

/* 顶部 4 格精炼 KPI 卡片 */
.orders-kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.kpi-card {
  width: 100%;
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.06);
  border-radius: 16px;
  padding: 18px 20px;
  box-shadow:
    0 1px 3px rgba(15, 23, 42, 0.04),
    0 6px 18px rgba(15, 23, 42, 0.04);
  display: flex;
  flex-direction: column;
  gap: 10px;
  text-align: left;
  transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;
}

.kpi-card.is-clickable {
  cursor: pointer;
}

.kpi-card.is-clickable:hover {
  border-color: rgba(41, 135, 115, 0.25);
  transform: translateY(-1px);
}

.kpi-card.is-selected {
  border-color: rgba(41, 135, 115, 0.45);
  box-shadow:
    0 0 0 2px rgba(41, 135, 115, 0.08),
    0 6px 18px rgba(15, 23, 42, 0.05);
}

.kpi-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.kpi-label {
  font-size: 13px;
  font-weight: 500;
  color: #64748b;
}

.kpi-icon {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  background: #f0f7f5;
  color: #298773;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.kpi-icon.is-amber {
  background: #fef7eb;
  color: #c2811a;
}

.kpi-icon.is-emerald {
  background: #edf6f3;
  color: #1f6b5b;
}

.kpi-icon svg {
  width: 15px;
  height: 15px;
}

.kpi-value {
  font-size: 24px;
  font-weight: 700;
  line-height: 1.2;
  color: #0f172a;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
}

.kpi-value.is-emerald {
  color: #1f6b5b;
}

.kpi-value.is-amber {
  color: #c2811a;
}

/* 一体化满宽订单主卡片 */
.orders-table-container {
  flex: 1 0 auto;
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.06);
  border-radius: 16px;
  box-shadow:
    0 1px 3px rgba(15, 23, 42, 0.04),
    0 6px 18px rgba(15, 23, 42, 0.04);
  overflow: hidden;
}

/* 顶部工具栏 */
.orders-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 20px;
  border-bottom: 1px solid rgba(15, 23, 42, 0.06);
  flex-wrap: wrap;
}

.order-filter-tabs {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;
  padding: 4px;
  border-radius: 10px;
  background: #f4f7f6;
  border: 1px solid rgba(15, 23, 42, 0.05);
}

.order-filter-btn {
  border: 1px solid transparent;
  background: transparent;
  color: #64748b;
  padding: 6px 11px;
  border-radius: 7px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: all 0.16s ease;
  white-space: nowrap;
}

.order-filter-btn:hover:not(.is-active) {
  color: #1e293b;
  background: rgba(255, 255, 255, 0.65);
}

.order-filter-btn.is-active {
  background: #ffffff;
  color: #1f6b5b;
  border-color: rgba(41, 135, 115, 0.16);
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.06);
  font-weight: 600;
}

.filter-count {
  font-size: 11.5px;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.06);
  color: #64748b;
  font-variant-numeric: tabular-nums;
}

.order-filter-btn.is-active .filter-count {
  background: #edf6f3;
  color: #1f6b5b;
}

.orders-refresh-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 13px;
  border-radius: 9px;
  border: 1px solid rgba(15, 23, 42, 0.09);
  background: #ffffff;
  color: #334155;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.16s ease;
  white-space: nowrap;
}

.orders-refresh-btn:hover:not(:disabled) {
  border-color: rgba(41, 135, 115, 0.35);
  color: #1f6b5b;
  background: #f5fbf9;
}

.orders-refresh-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.orders-refresh-btn svg {
  width: 14px;
  height: 14px;
}

.orders-refresh-btn svg.is-spinning {
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* 加载与空状态 */
.loading-state,
.empty-state {
  flex: 1;
  width: 100%;
  min-height: 280px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  text-align: center;
  color: #64748b;
}

.empty-icon-wrap {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  background: #f1f6f4;
  color: #94a3b8;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 14px;
}

.empty-icon-wrap svg {
  width: 24px;
  height: 24px;
}

.empty-state h3 {
  margin: 0 0 6px;
  font-size: 15px;
  font-weight: 600;
  color: #1e293b;
}

.empty-state p {
  margin: 0;
  font-size: 13px;
  color: #64748b;
}

/* 桌面端标准语义表格 */
.desktop-table-wrap {
  width: 100%;
  overflow-x: auto;
}

.orders-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: auto;
}

.orders-table thead th {
  padding: 12px 18px;
  font-size: 12px;
  font-weight: 600;
  color: #64748b;
  text-align: left;
  background: #f8faf9;
  border-bottom: 1px solid rgba(15, 23, 42, 0.06);
  white-space: nowrap;
}

.orders-table thead th.col-actions {
  text-align: right;
}

.orders-table tbody tr.order-row {
  border-bottom: 1px solid rgba(15, 23, 42, 0.05);
  transition: background-color 0.15s ease;
  cursor: pointer;
}

.orders-table tbody tr.order-row:last-child {
  border-bottom: none;
}

.orders-table tbody tr.order-row:hover {
  background: #f8fbfa;
}

.orders-table tbody td {
  padding: 14px 18px;
  vertical-align: middle;
  font-size: 13.5px;
  color: #1e293b;
}

.col-type {
  width: 112px;
  white-space: nowrap;
}

.col-status {
  width: 116px;
  white-space: nowrap;
}

.col-amount {
  width: 144px;
  white-space: nowrap;
}

.col-time {
  width: 148px;
  white-space: nowrap;
}

.col-actions {
  width: 1%;
  white-space: nowrap;
  text-align: right;
}

/* 订单类型胶囊：严格单行、柔和低饱和配色 */
.order-type-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 4px 10px;
  border-radius: 7px;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
}

.order-type-pill.type-new {
  background: #edf6f3;
  color: #1f6b5b;
}

.order-type-pill.type-renew {
  background: #eef4fb;
  color: #2b5f9e;
}

.order-type-pill.type-upgrade {
  background: #fef6e8;
  color: #a86b12;
}

.order-type-pill.type-reset {
  background: #f3f1fb;
  color: #5b46a8;
}

.order-type-pill.type-deposit {
  background: #edf7f1;
  color: #1f7450;
}

.order-type-pill.type-unknown {
  background: #f1f5f9;
  color: #64748b;
}

/* 订单号 + 轻复制按钮 */
.order-no-cell {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 100%;
}

.order-number {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12.5px;
  color: #475569;
  letter-spacing: -0.01em;
  white-space: nowrap;
}

.copy-trade-btn {
  width: 24px;
  height: 24px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: #94a3b8;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  opacity: 0.72;
  transition: background-color 0.15s ease, color 0.15s ease, opacity 0.15s ease;
  flex-shrink: 0;
}

.copy-trade-btn:hover {
  opacity: 1;
  background: #edf6f3;
  color: #1f6b5b;
}

.copy-trade-btn svg {
  width: 13.5px;
  height: 13.5px;
}

/* 套餐详情 */
.plan-name {
  font-size: 13.5px;
  font-weight: 600;
  color: #0f172a;
  line-height: 1.35;
}

.plan-meta {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-top: 3px;
  font-size: 12px;
  color: #64748b;
  white-space: nowrap;
}

.meta-sep {
  color: #cbd5e1;
}

/* 金额列：稳重深色主数字 + 克制翠绿抵扣备注 */
.amount-main {
  font-size: 14.5px;
  font-weight: 700;
  color: #0f172a;
  font-variant-numeric: tabular-nums;
  line-height: 1.3;
}

.amount-sub-list {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 8px;
  margin-top: 3px;
}

.amount-sub-tag {
  font-size: 11.5px;
  font-weight: 500;
  color: #1f6b5b;
  font-variant-numeric: tabular-nums;
}

/* 状态胶囊 */
.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.2;
  white-space: nowrap;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex-shrink: 0;
}

.status-pill.is-pending {
  background: #fef6e8;
  color: #b47314;
}

.status-pill.is-pending .status-dot {
  background: #d99a2b;
}

.status-pill.is-processing {
  background: #eef4fb;
  color: #2b5f9e;
}

.status-pill.is-processing .status-dot {
  background: #3b82f6;
}

.status-pill.is-completed {
  background: #edf6f3;
  color: #1f6b5b;
}

.status-pill.is-completed .status-dot {
  background: #298773;
}

.status-pill.is-cancelled {
  background: #f3f4f6;
  color: #64748b;
}

.status-pill.is-cancelled .status-dot {
  background: #94a3b8;
}

.status-pill.is-discounted {
  background: #edf7f6;
  color: #1f7468;
}

.status-pill.is-discounted .status-dot {
  background: #2f9e88;
}

.status-pill.is-unknown {
  background: #f1f5f9;
  color: #64748b;
}

.status-pill.is-unknown .status-dot {
  background: #94a3b8;
}

/* 创建时间 */
.time-date {
  font-size: 13px;
  font-weight: 500;
  color: #334155;
  font-variant-numeric: tabular-nums;
  line-height: 1.3;
}

.time-clock {
  font-size: 12px;
  color: #94a3b8;
  font-variant-numeric: tabular-nums;
  margin-top: 2px;
}

/* 操作区 */
.row-actions {
  display: inline-flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
}

/* 底部分页栏 */
.orders-pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 13px 20px;
  border-top: 1px solid rgba(15, 23, 42, 0.06);
  background: #fbfcfc;
  flex-wrap: wrap;
}

.pagination-summary {
  font-size: 12.5px;
  color: #64748b;
  font-variant-numeric: tabular-nums;
}

/* 移动端订单卡片列表（桌面隐藏） */
.mobile-orders-list {
  display: none;
  padding: 12px;
  flex-direction: column;
  gap: 10px;
}

.mobile-order-card {
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.07);
  border-radius: 12px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.mobile-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.mobile-card-main {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.mobile-card-title-block {
  min-width: 0;
}

.mobile-card-amount {
  text-align: right;
  flex-shrink: 0;
}

.mobile-card-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-top: 8px;
  border-top: 1px dashed rgba(15, 23, 42, 0.08);
  font-size: 12px;
  color: #64748b;
  flex-wrap: wrap;
}

.mobile-card-time {
  font-variant-numeric: tabular-nums;
  color: #94a3b8;
}

.mobile-card-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
}

/* ============================================================
 * 弹窗统一样式（三叶草极简风格）
 * ============================================================ */
.modal-overlay {
  position: fixed;
  inset: 0;
  height: 100vh;
  height: 100dvh;
  background: rgba(15, 23, 42, 0.45);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1200;
  padding: max(16px, env(safe-area-inset-top, 16px)) 16px max(16px, env(safe-area-inset-bottom, 16px));
  box-sizing: border-box;
}

.modal-content {
  background: #ffffff;
  border-radius: 16px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  max-width: 560px;
  width: 100%;
  max-height: 86vh;
  max-height: 86dvh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 24px 56px -12px rgba(15, 23, 42, 0.2);
}

.cancel-modal-small {
  max-width: 440px;
}

.payment-modal {
  max-width: 480px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #eef2f1;
  flex-shrink: 0;
}

.modal-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #0f172a;
}

.cancel-header-left {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.modal-close-btn {
  width: 30px;
  height: 30px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: #64748b;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.16s ease, color 0.16s ease;
}

.modal-close-btn:hover {
  background: #f1f5f9;
  color: #0f172a;
}

.modal-body {
  padding: 20px;
  overflow-y: auto;
  flex: 1;
}

.modal-footer {
  padding: 14px 20px;
  border-top: 1px solid #eef2f1;
  background: #fbfcfc;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  flex-shrink: 0;
}

.detail-section {
  margin-bottom: 14px;
}

.detail-section:last-child {
  margin-bottom: 0;
}

.detail-section h4 {
  margin: 0 0 8px;
  font-size: 12.5px;
  font-weight: 600;
  color: #64748b;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.detail-item {
  background: #f8faf9;
  border: 1px solid #edf2f0;
  border-radius: 10px;
  padding: 9px 12px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  min-width: 0;
}

.detail-item--row {
  grid-column: 1 / -1;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.detail-item--row .label {
  flex-shrink: 0;
}

.detail-item--row .value {
  text-align: right;
  font-size: 12.5px;
}

.detail-item .label {
  font-size: 12px;
  color: #64748b;
}

.detail-item .value {
  font-size: 13px;
  font-weight: 600;
  color: #0f172a;
  word-break: break-all;
}

.mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}

.plan-detail-card {
  background: #f8faf9;
  border: 1px solid #edf2f0;
  border-radius: 10px;
  padding: 11px 13px;
}

.plan-title {
  font-size: 14.5px;
  font-weight: 600;
  color: #0f172a;
  margin-bottom: 8px;
}

.plan-specs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px 12px;
}

.spec-item {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.spec-label {
  font-size: 12px;
  color: #64748b;
}

.spec-value {
  font-size: 13.5px;
  font-weight: 600;
  color: #1e293b;
}

.cost-breakdown {
  background: #f8faf9;
  border: 1px solid #edf2f0;
  border-radius: 10px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.cost-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
}

.cost-label {
  color: #64748b;
}

.cost-value {
  font-weight: 600;
  color: #1e293b;
  font-variant-numeric: tabular-nums;
}

.cost-value.discount-amount,
.cost-value.balance,
.cost-value.surplus,
.cost-value.refund {
  color: #1f6b5b;
}

.cost-item.total {
  padding-top: 10px;
  margin-top: 2px;
  border-top: 1px solid #e5ecea;
  font-size: 14.5px;
}

.cost-value.final-amount {
  font-size: 17px;
  font-weight: 700;
  color: #1f6b5b;
}

/* 取消弹窗信息区 */
.cancel-order-summary {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.order-info-section {
  background: #f8faf9;
  border: 1px solid #edf2f0;
  border-radius: 10px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.order-title {
  font-size: 14.5px;
  font-weight: 600;
  color: #0f172a;
}

.order-number-full {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12px;
  color: #64748b;
  margin-top: 3px;
  word-break: break-all;
}

.order-details-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding-top: 8px;
  border-top: 1px solid #e9efed;
}

.detail-pair {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.detail-label {
  color: #64748b;
}

.detail-value {
  font-weight: 700;
  color: #0f172a;
  font-variant-numeric: tabular-nums;
}

.payment-breakdown {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding-top: 8px;
  border-top: 1px dashed #e2eae7;
}

.breakdown-item {
  display: flex;
  justify-content: space-between;
  font-size: 12.5px;
}

.breakdown-label {
  color: #64748b;
}

.breakdown-value {
  color: #1f6b5b;
  font-weight: 600;
}

.cancel-notice {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 9px;
  background: #fef8ec;
  border: 1px solid rgba(217, 154, 43, 0.22);
  color: #9a6412;
  font-size: 12.5px;
  line-height: 1.5;
}

.notice-icon {
  flex-shrink: 0;
  margin-top: 2px;
}

/* 支付方式选择弹窗 */
.payment-order-info {
  background: #f8faf9;
  border: 1px solid #edf2f0;
  border-radius: 10px;
  padding: 14px;
  margin-bottom: 16px;
}

.order-summary {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  font-size: 13px;
}

.summary-label {
  color: #64748b;
}

.summary-value {
  font-weight: 600;
  color: #0f172a;
}

.payment-amount {
  font-size: 18px;
  font-weight: 700;
  color: #1f6b5b;
  font-variant-numeric: tabular-nums;
}

.payment-methods-section h4 {
  margin: 0 0 10px;
  font-size: 13px;
  font-weight: 600;
  color: #475569;
}

.payment-methods-grid {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.payment-method-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border: 1.5px solid #e5ecea;
  border-radius: 11px;
  background: #ffffff;
  cursor: pointer;
  text-align: left;
  transition: border-color 0.16s ease, background-color 0.16s ease;
}

.payment-method-item:hover:not(:disabled) {
  border-color: rgba(41, 135, 115, 0.45);
  background: #f8fbfa;
}

.payment-method-item.selected {
  border-color: #298773;
  background: #edf6f3;
}

.payment-method-icon {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f1f5f9;
  flex-shrink: 0;
}

.payment-method-icon img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.payment-method-placeholder {
  font-size: 14px;
  font-weight: 700;
  color: #1f6b5b;
}

.payment-method-info {
  flex: 1;
  min-width: 0;
}

.payment-method-name {
  font-size: 14px;
  font-weight: 600;
  color: #0f172a;
}

.payment-method-fee {
  font-size: 12px;
  color: #64748b;
  margin-top: 2px;
}

.payment-method-check {
  color: #298773;
  display: inline-flex;
  align-items: center;
}

/* 二维码弹窗内容 */
.payment-info {
  background: #f8faf9;
  border: 1px solid #edf2f0;
  border-radius: 10px;
  padding: 12px 14px;
  margin-bottom: 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.payment-amount-row,
.payment-order-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.amount-label,
.order-label {
  color: #64748b;
}

.amount-value {
  font-size: 18px;
  font-weight: 700;
  color: #1f6b5b;
  font-variant-numeric: tabular-nums;
}

.order-value {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12px;
  color: #334155;
}

.qrcode-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.qrcode-wrapper {
  width: 220px;
  height: 220px;
  padding: 12px;
  border-radius: 12px;
  background: #ffffff;
  border: 1px solid #e5ecea;
  display: flex;
  align-items: center;
  justify-content: center;
}

.qrcode-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.qrcode-error,
.qrcode-loading {
  font-size: 13px;
  color: #64748b;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.qrcode-tip {
  margin: 12px 0 8px;
  font-size: 13px;
  color: #475569;
}

.qrcode-fallback {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.fallback-text {
  margin: 0;
  font-size: 12px;
  color: #94a3b8;
}

.qrcode-modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.mobile-qrcode-content {
  padding: 16px 18px 20px;
}

.mobile-qrcode-actions {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  gap: 10px;
}

/* 响应式断点 */
@media (max-width: 1024px) {
  .orders-kpi-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 900px) {
  .desktop-table-wrap {
    display: none;
  }

  .mobile-orders-list {
    display: flex;
  }

  .orders-toolbar {
    padding: 12px 14px;
  }

  .orders-pagination {
    justify-content: center;
    padding: 12px 14px;
  }
}

@media (max-width: 640px) {
  .orders-kpi-grid {
    gap: 10px;
  }

  .kpi-card {
    padding: 14px;
    border-radius: 14px;
  }

  .kpi-value {
    font-size: 20px;
  }

  .modal-header {
    padding: 13px 16px;
  }

  .modal-body {
    padding: 14px 16px;
  }

  .modal-footer {
    padding: 12px 16px;
  }

  /* 订单详情在移动端保持 2 列紧凑并排，不强制拍成单列长条 */
  .detail-grid,
  .plan-specs {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .detail-item {
    padding: 8px 10px;
  }

  .detail-item--row .value {
    font-size: 12px;
  }

  .cost-breakdown {
    padding: 10px 12px;
    gap: 6px;
  }
}
</style>
