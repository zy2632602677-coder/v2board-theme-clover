<template>
  <div class="invite-page">
    <!-- 全局居中加载状态 -->
    <div v-if="loading" class="loading-state">
      <n-spin size="large">
        <template #description>{{ tString('app.invite.loading') }}</template>
      </n-spin>
    </div>

    <!-- 页面主体 -->
    <div v-else class="invite-content">
      <!-- 顶部佣金余额横幅卡（紧凑横向布局，去高饱和渐变与多余标题） -->
      <section class="commission-banner">
        <div class="commission-banner-left">
          <div class="commission-banner-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <rect x="2" y="5" width="20" height="14" rx="2" />
              <path d="M2 10h20" />
              <path d="M16 14h2" />
            </svg>
          </div>
          <div class="commission-banner-info">
            <span class="commission-label">{{ tString('app.invite.currentCommission') }}</span>
            <div class="commission-amount">
              <span class="amount-symbol">¥</span>
              <span class="amount">{{ formatMoney(inviteStats.commission_balance || 0) }}</span>
              <span class="currency">CNY</span>
            </div>
          </div>
        </div>

        <div class="commission-actions">
          <AppButton variant="primary" size="md" @click="showTransferModal = true">
            {{ tString('app.invite.transferToBalance') }}
          </AppButton>
          <AppButton variant="secondary" size="md" @click="openWithdrawModalWrapper">
            {{ tString('app.invite.withdrawCommission') }}
          </AppButton>
        </div>
      </section>

      <!-- 4 格精炼统计 KPI 卡片（对齐全站低饱和极简风格） -->
      <section class="stats-grid">
        <div class="stat-card">
          <div class="stat-top">
            <span class="stat-label">{{ tString('app.invite.registeredUsers') }}</span>
            <span class="stat-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </span>
          </div>
          <div class="stat-value">{{ inviteStats.total_users || 0 }}</div>
        </div>

        <div class="stat-card">
          <div class="stat-top">
            <span class="stat-label">{{ tString('app.invite.commissionRate') }}</span>
            <span class="stat-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <line x1="19" y1="5" x2="5" y2="19" />
                <circle cx="6.5" cy="6.5" r="2.5" />
                <circle cx="17.5" cy="17.5" r="2.5" />
              </svg>
            </span>
          </div>
          <div class="stat-value is-emerald">{{ inviteStats.commission_rate || 0 }}%</div>
        </div>

        <div class="stat-card">
          <div class="stat-top">
            <span class="stat-label stat-label-inline">
              <span>{{ tString('app.invite.pendingCommission') }}</span>
              <n-tooltip trigger="hover" placement="top">
                <template #trigger>
                  <button type="button" class="info-tooltip-trigger" aria-label="info">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 16v-4M12 8h.01" />
                    </svg>
                  </button>
                </template>
                {{ tString('app.invite.pendingTooltip') }}
              </n-tooltip>
            </span>
            <span class="stat-icon is-amber" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
            </span>
          </div>
          <div class="stat-value">¥{{ formatMoney(inviteStats.pending_commission || 0) }}</div>
        </div>

        <div class="stat-card">
          <div class="stat-top">
            <span class="stat-label">{{ tString('app.invite.totalCommission') }}</span>
            <span class="stat-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 2L3.09 8.26L12 14L20.91 8.26L12 2Z" />
                <path d="M3.09 15.74L12 22L20.91 15.74" />
                <path d="M3.09 12L12 18.26L20.91 12" />
              </svg>
            </span>
          </div>
          <div class="stat-value is-emerald">¥{{ formatMoney(inviteStats.total_commission || 0) }}</div>
        </div>
      </section>

      <!-- 一体化邀请码管理主卡片 -->
      <section class="invite-section-card">
        <div class="section-card-header">
          <div class="section-title-group">
            <span class="section-title-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
              </svg>
            </span>
            <h3>{{ tString('app.invite.codesTitle') }}</h3>
            <span v-if="inviteCodes.length > 0" class="section-count-badge">{{ inviteCodes.length }}</span>
          </div>

          <AppButton
            variant="primary"
            size="md"
            :loading="generating"
            @click="generateInviteCode"
          >
            <template #icon>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </template>
            {{ tString('app.invite.generateCode') }}
          </AppButton>
        </div>

        <div class="section-card-body">
          <div v-if="inviteCodes.length > 0" class="codes-grid">
            <div
              v-for="code in inviteCodes"
              :key="code.id"
              class="code-card"
            >
              <div class="code-card-top">
                <button
                  type="button"
                  class="code-text-btn"
                  :title="tString('app.common.copyLink')"
                  @click="copyInviteLink(code.code)"
                >
                  <span class="code-text">{{ code.code }}</span>
                  <svg class="code-copy-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </svg>
                </button>

                <!-- V2Board: 0=有效/1=禁用；Xboard: false=有效/true=禁用 -->
                <span
                  v-if="code.status === 0 || code.status === false"
                  class="code-status-pill is-active"
                >
                  <span class="status-dot" aria-hidden="true"></span>
                  <span>{{ tString('app.invite.statusActive') }}</span>
                </span>
                <span v-else class="code-status-pill is-inactive">
                  <span class="status-dot" aria-hidden="true"></span>
                  <span>{{ tString('app.invite.statusInactive') }}</span>
                </span>
              </div>

              <div class="code-meta">
                <span class="code-meta-item">
                  {{ tString('app.invite.viewsPrefix') }}<strong>{{ code.pv || 0 }}</strong>
                </span>
                <span class="code-meta-time">{{ formatDate(code.created_at) }}</span>
              </div>

              <div class="code-actions">
                <AppButton
                  size="sm"
                  variant="primary"
                  class="code-action-btn"
                  @click="copyInviteLink(code.code)"
                >
                  {{ tString('app.common.copyLink') }}
                </AppButton>
                <AppButton
                  size="sm"
                  variant="secondary"
                  class="code-action-btn"
                  @click="generateQRCode(code.code)"
                >
                  {{ tString('app.invite.qrBtn') }}
                </AppButton>
              </div>
            </div>
          </div>

          <div v-else class="empty-block">
            <div class="empty-icon-wrap" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
              </svg>
            </div>
            <p class="empty-title">{{ tString('app.invite.emptyCodes') }}</p>
            <p class="empty-tip">{{ tString('app.invite.emptyCodesTip') }}</p>
          </div>
        </div>
      </section>

      <!-- 一体化佣金发放记录主卡片 -->
      <section class="invite-section-card">
        <div class="section-card-header">
          <div class="section-title-group">
            <span class="section-title-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
            </span>
            <h3>{{ tString('app.invite.recordsTitle') }}</h3>
            <span v-if="inviteRecords.length > 0" class="section-count-badge">{{ inviteRecords.length }}</span>
          </div>
        </div>

        <div class="section-card-body">
          <div v-if="inviteRecords.length > 0" class="records-list">
            <div
              v-for="record in inviteRecords"
              :key="record.id"
              class="record-row"
            >
              <div class="record-row-left">
                <span class="record-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                </span>
                <div class="record-info">
                  <span class="record-source">{{ tString('app.invite.recordSource') }}</span>
                  <span class="record-time">{{ formatDate(record.created_at) }}</span>
                </div>
              </div>
              <div class="record-amount">+¥{{ formatMoney(record.get_amount || record.commission_amount) }}</div>
            </div>
          </div>

          <div v-else class="empty-block">
            <div class="empty-icon-wrap" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                <rect x="2" y="5" width="20" height="14" rx="2" />
                <path d="M2 10h20" />
              </svg>
            </div>
            <p class="empty-title">{{ tString('app.invite.emptyRecords') }}</p>
            <p class="empty-tip">{{ tString('app.invite.emptyRecordsTip') }}</p>
          </div>
        </div>
      </section>

      <!-- 二维码模态框 - 桌面端 -->
      <DesktopModal
        v-if="!isMobileLayout"
        :show="showQRModal"
        :title="tString('app.invite.qrModalTitle')"
        :show-close-button="true"
        width="440px"
        @update:show="showQRModal = $event"
      >
        <div class="qr-content">
          <div class="qr-header">
            <p class="qr-header-subtitle">{{ tString('app.invite.qrSubtitle') }}</p>
          </div>

          <div v-if="qrCodeData && getQRCodeUrl(qrCodeData)" class="qr-image">
            <div class="qr-image-container">
              <img :src="getQRCodeUrl(qrCodeData)" :alt="tString('app.invite.qrAlt')" @error="handleQRErrorWrapper" />
            </div>
          </div>

          <div class="qr-info">
            <p class="qr-description">{{ tString('app.invite.qrDescDesktop') }}</p>
          </div>
        </div>

        <template #footer>
          <div class="qr-footer">
            <AppButton variant="secondary" size="md" @click="copyToClipboard(qrCodeData)">
              {{ tString('app.common.copyLink') }}
            </AppButton>
            <AppButton variant="primary" size="md" @click="downloadQRCode">
              {{ tString('app.invite.downloadQr') }}
            </AppButton>
          </div>
        </template>
      </DesktopModal>

      <!-- 二维码模态框 - 移动端 -->
      <MobileSheet
        v-if="isMobileLayout"
        :show="showQRModal"
        :title="tString('app.invite.qrModalTitle')"
        @update:show="showQRModal = $event"
      >
        <div class="qr-content mobile">
          <div class="qr-header">
            <p class="qr-header-subtitle">{{ tString('app.invite.qrSubtitle') }}</p>
          </div>

          <div v-if="qrCodeData && getQRCodeUrl(qrCodeData)" class="qr-image">
            <div class="qr-image-container">
              <img :src="getQRCodeUrl(qrCodeData)" :alt="tString('app.invite.qrAlt')" @error="handleQRErrorWrapper" />
            </div>
          </div>

          <div class="qr-info">
            <p class="qr-description">{{ tString('app.invite.qrDescMobile') }}</p>
          </div>
        </div>

        <template #footer>
          <div class="qr-footer mobile">
            <AppButton variant="secondary" size="md" block @click="copyToClipboard(qrCodeData)">
              {{ tString('app.common.copyLink') }}
            </AppButton>
            <AppButton variant="primary" size="md" block @click="downloadQRCode">
              {{ tString('app.invite.saveQr') }}
            </AppButton>
          </div>
        </template>
      </MobileSheet>

      <!-- 划转模态框 - 桌面端 -->
      <DesktopModal
        v-if="!isMobileLayout"
        :show="showTransferModal"
        :title="tString('app.invite.transferTitle')"
        :show-close-button="true"
        width="460px"
        @update:show="showTransferModal = $event"
      >
        <div class="transfer-content">
          <div class="transfer-info">
            <div class="balance-display">
              <span class="balance-label">{{ tString('app.invite.currentCommissionBalance') }}</span>
              <span class="balance-amount">¥{{ formatMoney(inviteStats.commission_balance || 0) }}</span>
            </div>
          </div>

          <div class="transfer-form">
            <div class="form-item">
              <label class="form-label">{{ tString('app.invite.transferAmount') }}</label>
              <div class="amount-input-group">
                <span class="currency-symbol">¥</span>
                <n-input
                  v-model:value="transferAmount"
                  :placeholder="tString('app.invite.enterTransferAmount')"
                  type="number"
                  class="amount-input"
                  :min="0"
                  :max="parseFloat(formatMoney(inviteStats.commission_balance || 0))"
                />
              </div>
              <div class="quick-amounts">
                <AppButton size="sm" variant="secondary" :active="transferAmount === '25'" class="quick-btn" @click="setTransferAmountWrapper(25)">
                  ¥25
                </AppButton>
                <AppButton size="sm" variant="secondary" :active="transferAmount === '50'" class="quick-btn" @click="setTransferAmountWrapper(50)">
                  ¥50
                </AppButton>
                <AppButton size="sm" variant="secondary" :active="transferAmount === '100'" class="quick-btn" @click="setTransferAmountWrapper(100)">
                  ¥100
                </AppButton>
                <AppButton size="sm" variant="soft" class="quick-btn" @click="setAllAmountWrapper">
                  {{ tString('app.common.all') }}
                </AppButton>
              </div>
            </div>

            <div class="form-item">
              <label class="form-label">{{ tString('app.invite.transferNoteTitle') }}</label>
              <div class="transfer-note">
                <p>{{ tString('app.invite.transferNote1') }}</p>
                <p>{{ tString('app.invite.transferNote2') }}</p>
                <p>{{ tString('app.invite.transferNote3') }}</p>
              </div>
            </div>
          </div>
        </div>

        <template #footer>
          <div class="transfer-footer">
            <AppButton variant="secondary" size="md" :disabled="transferring" @click="showTransferModal = false">
              {{ tString('app.common.cancel') }}
            </AppButton>
            <AppButton
              variant="primary"
              size="md"
              :disabled="!transferAmount || parseFloat(transferAmount) <= 0"
              :loading="transferring"
              @click="confirmTransfer"
            >
              {{ tString('app.invite.confirmTransfer') }}
            </AppButton>
          </div>
        </template>
      </DesktopModal>

      <!-- 划转模态框 - 移动端 -->
      <MobileSheet
        v-if="isMobileLayout"
        :show="showTransferModal"
        :title="tString('app.invite.transferTitle')"
        @update:show="showTransferModal = $event"
      >
        <div class="transfer-content mobile">
          <div class="transfer-info">
            <div class="balance-display">
              <span class="balance-label">{{ tString('app.invite.currentCommissionBalance') }}</span>
              <span class="balance-amount">¥{{ formatMoney(inviteStats.commission_balance || 0) }}</span>
            </div>
          </div>

          <div class="transfer-form">
            <div class="form-item">
              <label class="form-label">{{ tString('app.invite.transferAmount') }}</label>
              <div class="amount-input-group">
                <span class="currency-symbol">¥</span>
                <n-input
                  v-model:value="transferAmount"
                  :placeholder="tString('app.invite.enterTransferAmount')"
                  type="number"
                  class="amount-input"
                  :min="0"
                  :max="parseFloat(formatMoney(inviteStats.commission_balance || 0))"
                />
              </div>
              <div class="quick-amounts">
                <AppButton size="sm" variant="secondary" :active="transferAmount === '25'" class="quick-btn" block @click="setTransferAmountWrapper(25)">
                  ¥25
                </AppButton>
                <AppButton size="sm" variant="secondary" :active="transferAmount === '50'" class="quick-btn" block @click="setTransferAmountWrapper(50)">
                  ¥50
                </AppButton>
                <AppButton size="sm" variant="secondary" :active="transferAmount === '100'" class="quick-btn" block @click="setTransferAmountWrapper(100)">
                  ¥100
                </AppButton>
                <AppButton size="sm" variant="soft" class="quick-btn" block @click="setAllAmountWrapper">
                  {{ tString('app.common.all') }}
                </AppButton>
              </div>
            </div>

            <div class="form-item">
              <label class="form-label">{{ tString('app.invite.transferNoteTitle') }}</label>
              <div class="transfer-note">
                <p>{{ tString('app.invite.transferNote1') }}</p>
                <p>{{ tString('app.invite.transferNote2') }}</p>
                <p>{{ tString('app.invite.transferNote3') }}</p>
              </div>
            </div>
          </div>
        </div>

        <template #footer>
          <div class="transfer-footer mobile">
            <AppButton variant="secondary" size="md" block :disabled="transferring" @click="showTransferModal = false">
              {{ tString('app.common.cancel') }}
            </AppButton>
            <AppButton
              variant="primary"
              size="md"
              :disabled="!transferAmount || parseFloat(transferAmount) <= 0"
              :loading="transferring"
              block
              @click="confirmTransfer"
            >
              {{ tString('app.invite.confirmTransfer') }}
            </AppButton>
          </div>
        </template>
      </MobileSheet>

      <!-- 划转确认模态框 - 桌面端 -->
      <DesktopModal
        v-if="!isMobileLayout"
        :show="showConfirmModal"
        :title="tString('app.invite.confirmTransfer')"
        :show-close-button="true"
        width="420px"
        @update:show="showConfirmModal = $event"
      >
        <div class="confirm-content">
          <div class="confirm-info">
            <h3 class="confirm-title">{{ tString('app.invite.confirmTransferTitle') }}</h3>
            <p class="transfer-summary">
              {{ tString('app.invite.confirmTransferSummaryPrefix') }}
              <span class="amount-highlight">¥{{ transferAmount }}</span>
              {{ tString('app.invite.confirmTransferSummarySuffix') }}
            </p>
            <div class="warning-notice">
              <div class="warning-item">
                <span>• {{ tString('app.invite.confirmWarn1') }}</span>
              </div>
              <div class="warning-item">
                <span>• {{ tString('app.invite.confirmWarn2') }}</span>
              </div>
              <div class="warning-item">
                <span>• {{ tString('app.invite.confirmWarn3') }}</span>
              </div>
            </div>
          </div>
        </div>

        <template #footer>
          <div class="confirm-footer">
            <AppButton variant="secondary" size="md" :disabled="transferring" @click="showConfirmModal = false">
              {{ tString('app.common.cancel') }}
            </AppButton>
            <AppButton variant="warning" size="md" :loading="transferring" @click="executeTransferWrapper">
              {{ tString('app.invite.confirmTransfer') }}
            </AppButton>
          </div>
        </template>
      </DesktopModal>

      <!-- 划转确认模态框 - 移动端 -->
      <MobileSheet
        v-if="isMobileLayout"
        :show="showConfirmModal"
        :title="tString('app.invite.confirmTransfer')"
        @update:show="showConfirmModal = $event"
      >
        <div class="confirm-content mobile">
          <div class="confirm-info">
            <h3 class="confirm-title">{{ tString('app.invite.confirmTransferTitle') }}</h3>
            <p class="transfer-summary">
              {{ tString('app.invite.confirmTransferSummaryPrefix') }}
              <span class="amount-highlight">¥{{ transferAmount }}</span>
              {{ tString('app.invite.confirmTransferSummarySuffix') }}
            </p>
            <div class="warning-notice">
              <div class="warning-item"><span>• {{ tString('app.invite.confirmWarn1') }}</span></div>
              <div class="warning-item"><span>• {{ tString('app.invite.confirmWarn2') }}</span></div>
              <div class="warning-item"><span>• {{ tString('app.invite.confirmWarn3') }}</span></div>
            </div>
          </div>
        </div>

        <template #footer>
          <div class="confirm-footer mobile">
            <AppButton variant="secondary" size="md" block :disabled="transferring" @click="showConfirmModal = false">
              {{ tString('app.common.cancel') }}
            </AppButton>
            <AppButton variant="warning" size="md" :loading="transferring" block @click="executeTransferWrapper">
              {{ tString('app.invite.confirmTransfer') }}
            </AppButton>
          </div>
        </template>
      </MobileSheet>

      <!-- 佣金提现模态框 - 桌面端 -->
      <DesktopModal
        v-if="!isMobileLayout"
        :show="showWithdrawModal"
        :title="tString('app.invite.withdrawTitle')"
        :show-close-button="true"
        width="480px"
        @update:show="showWithdrawModal = $event"
      >
        <div class="withdraw-content">
          <div class="withdraw-banner">
            <span class="withdraw-banner-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <rect x="2" y="5" width="20" height="14" rx="2" />
                <path d="M2 10h20" />
              </svg>
            </span>
            <p>{{ tString('app.invite.withdrawDesc') }}</p>
          </div>

          <div class="withdraw-form">
            <div class="form-item">
              <label class="form-label">{{ tString('app.invite.withdrawMethod') }}</label>
              <n-select
                v-model:value="withdrawMethod"
                :placeholder="tString('app.invite.selectWithdrawMethod')"
                :options="withdrawMethodOptions"
                size="large"
              />
            </div>

            <div class="form-item">
              <label class="form-label">{{ tString('app.invite.withdrawAccount') }}</label>
              <n-input
                v-model:value="withdrawAccount"
                :placeholder="tString('app.invite.enterWithdrawAccount')"
                size="large"
              />
              <p class="form-hint">{{ tString('app.invite.withdrawHint') }}</p>
            </div>
          </div>
        </div>

        <template #footer>
          <div class="withdraw-footer">
            <AppButton variant="secondary" size="md" :disabled="withdrawing" @click="showWithdrawModal = false">
              {{ tString('app.common.cancel') }}
            </AppButton>
            <AppButton
              variant="primary"
              size="md"
              :disabled="!withdrawMethod || !withdrawAccount"
              :loading="withdrawing"
              @click="submitWithdrawWrapper"
            >
              {{ tString('app.invite.submitWithdraw') }}
            </AppButton>
          </div>
        </template>
      </DesktopModal>

      <!-- 佣金提现模态框 - 移动端 -->
      <MobileSheet
        v-if="isMobileLayout"
        :show="showWithdrawModal"
        :title="tString('app.invite.withdrawTitle')"
        @update:show="showWithdrawModal = $event"
      >
        <div class="withdraw-content mobile">
          <div class="withdraw-banner">
            <span class="withdraw-banner-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <rect x="2" y="5" width="20" height="14" rx="2" />
                <path d="M2 10h20" />
              </svg>
            </span>
            <p>{{ tString('app.invite.withdrawDesc') }}</p>
          </div>

          <div class="withdraw-form">
            <div class="form-item">
              <label class="form-label">{{ tString('app.invite.withdrawMethod') }}</label>
              <n-select
                v-model:value="withdrawMethod"
                :placeholder="tString('app.invite.selectWithdrawMethod')"
                :options="withdrawMethodOptions"
                size="large"
              />
            </div>

            <div class="form-item">
              <label class="form-label">{{ tString('app.invite.withdrawAccount') }}</label>
              <n-input
                v-model:value="withdrawAccount"
                :placeholder="tString('app.invite.enterWithdrawAccount')"
                size="large"
              />
              <p class="form-hint">{{ tString('app.invite.withdrawHint') }}</p>
            </div>
          </div>
        </div>

        <template #footer>
          <div class="withdraw-footer mobile">
            <AppButton variant="secondary" size="md" block :disabled="withdrawing" @click="showWithdrawModal = false">
              {{ tString('app.common.cancel') }}
            </AppButton>
            <AppButton
              variant="primary"
              size="md"
              :disabled="!withdrawMethod || !withdrawAccount"
              :loading="withdrawing"
              block
              @click="submitWithdrawWrapper"
            >
              {{ tString('app.invite.submitWithdraw') }}
            </AppButton>
          </div>
        </template>
      </MobileSheet>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, computed, ref } from 'vue'
import { useMessage } from '@/composables/useToast'
import { useInvite } from '@/composables/Invite'
import { shouldUseMobileLayout } from '@/utils/deviceDetection'
import { useAuthStore } from '@/stores/auth'
import DesktopModal from '@/components/DesktopModal.vue'
import MobileSheet from '@/components/MobileSheet.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { useGlobalI18n } from '@/i18n'

const { tString } = useGlobalI18n()

// 设备类型检测
const isMobileLayout = computed(() => shouldUseMobileLayout())
const message = useMessage()
const authStore = useAuthStore()

// 划转相关状态
const showTransferModal = ref(false)
const showConfirmModal = ref(false)
const transferAmount = ref('')
const transferring = ref(false)

// 提现相关状态
const showWithdrawModal = ref(false)
const withdrawMethod = ref('')
const withdrawAccount = ref('')
const withdrawing = ref(false)
const withdrawMethods = ref<string[]>([])
const withdrawConfig = ref<any>({})

// 邀请业务组合式函数
const {
  loading,
  generating,
  inviteStats,
  inviteCodes,
  inviteRecords,
  showQRModal,
  qrCodeData,
  formatMoney,
  formatDate,
  generateInviteCode,
  copyToClipboard,
  copyInviteLink,
  generateQRCode,
  downloadQRCode,
  transferCommission,
  withdrawCommission,
  getWithdrawConfig,
  getQRCodeUrl,
  handleQRError,
  setTransferAmount,
  setAllAmount,
  validateTransferAmount,
  executeTransfer,
  createWithdrawMethodOptions,
  openWithdrawModal,
  submitWithdraw,
  initInvite
} = useInvite()

const handleQRErrorWrapper = (event: Event) => {
  handleQRError(event, qrCodeData.value, message)
}

const setTransferAmountWrapper = (amount: number) => {
  setTransferAmount(amount, transferAmount, inviteStats.value.commission_balance, formatMoney)
}

const setAllAmountWrapper = () => {
  setAllAmount(transferAmount, inviteStats.value.commission_balance, formatMoney)
}

const confirmTransfer = () => {
  if (validateTransferAmount(transferAmount.value, inviteStats.value.commission_balance, formatMoney, message)) {
    showConfirmModal.value = true
  }
}

const executeTransferWrapper = async () => {
  transferring.value = true
  try {
    await executeTransfer(
      transferAmount.value,
      transferCommission,
      inviteStats,
      authStore,
      message,
      showTransferModal,
      showConfirmModal,
      transferAmount
    )
  } catch {
    // 错误已在 executeTransfer 中提示
  } finally {
    transferring.value = false
  }
}

const withdrawMethodOptions = computed(() => createWithdrawMethodOptions(withdrawMethods.value))

const openWithdrawModalWrapper = async () => {
  await openWithdrawModal(
    getWithdrawConfig,
    withdrawConfig,
    withdrawMethods,
    showWithdrawModal,
    message
  )
}

const submitWithdrawWrapper = async () => {
  withdrawing.value = true
  try {
    await submitWithdraw(
      withdrawMethod.value,
      withdrawAccount.value,
      withdrawCommission,
      showWithdrawModal,
      withdrawMethod,
      withdrawAccount,
      message
    )
  } catch {
    // 错误已在 submitWithdraw 中提示
  } finally {
    withdrawing.value = false
  }
}

onMounted(async () => {
  try {
    await Promise.all([
      authStore.fetchUserInfo(),
      initInvite()
    ])
  } catch (error) {
    console.error('邀请页面初始化失败:', error)
    message.error('页面加载失败，请刷新重试')
  }
})
</script>

<style scoped>
@import '@/styles/invite.css';
</style>
