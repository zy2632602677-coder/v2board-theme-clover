<template>
  <div v-if="!$isXboard" class="checkin-container" @mouseenter="openTooltip" @mouseleave="scheduleCloseTooltip">
    <button
      type="button"
      class="header-btn checkin-btn"
      :class="{ 'checked': checkinStatus?.today_checked }"
      :aria-label="buttonText"
      @click="handleCheckin"
      :disabled="loading || checkinLoading || checkinStatus?.today_checked"
    >
      <div class="checkin-btn-content">
        <!-- 加载状态 -->
        <n-spin v-if="loading || checkinLoading" size="small" />

        <!-- 签到图标 -->
        <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="checkin-icon">
          <path d="M9 12l2 2 4-4"/>
          <circle cx="12" cy="12" r="10"/>
        </svg>
      </div>
    </button>

    <!-- 三叶草极简签到悬停卡片 -->
    <Transition name="checkin-tip-fade">
      <div
        v-if="showTooltip"
        class="checkin-tooltip"
        @mouseenter="cancelCloseTooltip"
        @mouseleave="scheduleCloseTooltip"
      >
        <!-- 加载中 -->
        <div v-if="loading" class="tip-loading">
          <span class="tip-spinner" aria-hidden="true"></span>
          <span class="tip-loading-text">{{ tString('app.checkin.loading') }}</span>
        </div>

        <!-- 今日已签到 -->
        <div v-else-if="checkinStatus?.today_checked" class="tip-checked">
          <div class="tip-header">
            <span class="tip-badge-icon is-checked" aria-hidden="true">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </span>
            <span class="tip-title">{{ tString('app.checkin.checkedInToday') }}</span>
          </div>

          <div class="tip-stats-grid">
            <div class="tip-stat-cell">
              <span class="tip-stat-label">{{ stripColon(tString('app.checkin.consecutiveDays')) }}</span>
              <span class="tip-stat-value">
                <strong>{{ checkinStatus.consecutive_days }}</strong>
                <small>{{ tString('app.common.daysUnit') }}</small>
              </span>
            </div>
            <div class="tip-stat-cell">
              <span class="tip-stat-label">{{ stripColon(tString('app.checkin.totalCheckins')) }}</span>
              <span class="tip-stat-value">
                <strong>{{ checkinStatus.total_days }}</strong>
                <small>{{ tString('app.common.daysUnit') }}</small>
              </span>
            </div>
          </div>

          <div class="tip-earned-bar">
            <span class="tip-earned-label">{{ stripColon(tString('app.checkin.totalEarned')) }}</span>
            <span class="tip-earned-value">{{ formatTraffic(checkinStatus.total_traffic || 0) }}</span>
          </div>
        </div>

        <!-- 未签到：展示今日签到奖励与快捷签到入口 -->
        <div v-else class="tip-reward">
          <div class="tip-header">
            <span class="tip-badge-icon is-reward" aria-hidden="true">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 12 20 22 4 22 4 12" />
                <rect x="2" y="7" width="20" height="5" rx="1" />
                <line x1="12" y1="22" x2="12" y2="7" />
                <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
                <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
              </svg>
            </span>
            <span class="tip-title">{{ tString('app.checkin.dailyRewardTitle') }}</span>
          </div>

          <div class="tip-reward-list">
            <div class="tip-reward-row">
              <span class="tip-reward-label">{{ stripColon(tString('app.checkin.rewardMode')) }}</span>
              <span class="tip-reward-val">
                {{ checkinConfig?.reward_mode === 'random' ? tString('app.checkin.randomReward') : tString('app.checkin.fixedReward') }}
              </span>
            </div>

            <div class="tip-reward-row">
              <span class="tip-reward-label">{{ stripColon(tString('app.checkin.trafficReward')) }}</span>
              <span v-if="checkinConfig?.reward_mode === 'random'" class="tip-reward-pill">
                {{ formatTraffic(checkinConfig.min_traffic || 0) }} ~ {{ formatTraffic(checkinConfig.max_traffic || 0) }}
              </span>
              <span v-else class="tip-reward-pill">
                {{ formatTraffic(checkinConfig?.daily_traffic || 0) }}
              </span>
            </div>

            <div
              v-if="checkinConfig?.consecutive_bonus && checkinConfig?.reward_mode !== 'random'"
              class="tip-reward-row"
            >
              <span class="tip-reward-label">{{ stripColon(tString('app.checkin.streakReward')) }}</span>
              <span class="tip-reward-val">
                {{ tString('app.checkin.streakExtra', { days: checkinConfig.consecutive_days, amount: formatTraffic(checkinConfig.consecutive_bonus) }) }}
              </span>
            </div>
          </div>

          <button
            type="button"
            class="tip-checkin-cta"
            :disabled="checkinLoading"
            @click.stop="handleCheckin"
          >
            {{ checkinLoading ? tString('app.common.processing') : tString('app.checkin.checkinBtn') }}
          </button>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { NSpin } from 'naive-ui'
import { useMessage } from '@/composables/useToast'
import { apiClient, type CheckinStatus, type CheckinConfig } from '@/api/client'
import { useGlobalI18n } from '@/i18n'
import { isXboardBackend } from '@/utils/configLoader'

// 响应式数据
const loading = ref(false)
const checkinLoading = ref(false)
const checkinStatus = ref<CheckinStatus | null>(null)
const checkinConfig = ref<CheckinConfig | null>(null)
const showTooltip = ref(false)
let hideTimer: ReturnType<typeof setTimeout> | null = null

const message = useMessage()
const { tString } = useGlobalI18n()

// 去除多语言标签末尾的中英文冒号，适配极简卡片排版
const stripColon = (label: string) => label.replace(/[:：]\s*$/, '').trim()

const cancelCloseTooltip = () => {
  if (hideTimer) {
    clearTimeout(hideTimer)
    hideTimer = null
  }
}

const openTooltip = () => {
  cancelCloseTooltip()
  showTooltip.value = true
}

const scheduleCloseTooltip = () => {
  cancelCloseTooltip()
  hideTimer = setTimeout(() => {
    showTooltip.value = false
  }, 150)
}

onUnmounted(() => {
  cancelCloseTooltip()
})

// 计算属性
const buttonText = computed(() => {
  if (checkinLoading.value) return tString('app.common.processing')
  if (loading.value) return tString('app.checkin.loading')
  if (checkinStatus.value?.today_checked) return tString('app.checkin.checkedInToday')
  return tString('app.checkin.checkinBtn')
})

// 格式化流量显示
const formatTraffic = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// 加载签到状态
const loadCheckinStatus = async () => {
  try {
    loading.value = true
    checkinStatus.value = await apiClient.getCheckinStatus()
  } catch (error: any) {
    console.error('加载签到状态失败:', error)
    // 如果API不可用，设置默认状态
    if (error.response?.status === 404 || error.response?.status === 500) {
      checkinStatus.value = {
        today_checked: false,
        consecutive_days: 0,
        total_days: 0,
        total_traffic: 0
      }
    }
  } finally {
    loading.value = false
  }
}

// 加载签到配置
const loadCheckinConfig = async () => {
  try {
    checkinConfig.value = await apiClient.getCheckinConfig()
    console.log('获取到的签到配置:', checkinConfig.value)
  } catch (error: any) {
    console.error('加载签到配置失败:', error)
    // 如果API不可用，设置默认配置
    if (error.response?.status === 404 || error.response?.status === 500) {
      checkinConfig.value = {
        id: 1,
        reward_mode: 'fixed',
        daily_traffic: 1024 * 1024 * 100, // 100MB
        consecutive_days: 7,
        consecutive_bonus: 1024 * 1024 * 500, // 500MB
        description: '每日签到可获得流量奖励，连续签到有额外奖励'
      }
    }
  }
}

// 执行签到
const handleCheckin = async () => {
  if (checkinStatus.value?.today_checked) {
    message.info('今日已签到')
    return
  }
  
  checkinLoading.value = true
  try {
    const result = await apiClient.checkin()
    if (result.success) {
      message.success(result.message)
      // 重新加载状态
      await loadCheckinStatus()
    } else {
      message.error(result.message)
    }
  } catch (error: any) {
    console.error('签到失败:', error)
    message.error(error.response?.data?.message || '签到失败')
  } finally {
    checkinLoading.value = false
  }
}

// 初始化数据
const initData = async () => {
  loading.value = true
  try {
    await Promise.all([
      loadCheckinStatus(),
      loadCheckinConfig()
    ])
  } catch (err: any) {
    console.error('初始化签到数据失败:', err)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  // Xboard 无签到接口（流量发放由后台 TrafficGrant 负责），不再请求
  if (isXboardBackend()) return
  initData()
})
</script>

<style scoped>
/* 签到按钮特殊样式（统一 40x40 薄荷绿纯图标方圆按钮，悬停展示气泡） */
.checkin-btn {
  position: relative;
  overflow: hidden;
  width: 40px;
  height: 40px;
  min-width: 40px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  background: linear-gradient(135deg,
    rgba(102, 201, 179, 0.16) 0%,
    rgba(102, 201, 179, 0.08) 50%,
    rgba(240, 253, 250, 0.92) 100%);
  border: 1px solid rgba(102, 201, 179, 0.34);
  border-radius: 12px;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.checkin-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.checkin-btn:not(:disabled)::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg,
    transparent,
    rgba(52, 211, 153, 0.15),
    transparent);
  transition: left 0.6s ease;
  z-index: 1;
}

.checkin-btn:not(:disabled):hover::before {
  left: 100%;
}

.checkin-btn-content {
  display: flex;
  align-items: center;
  gap: 6px;
  position: relative;
  z-index: 2;
}

.checkin-icon {
  color: #34d399;
  transition: all 0.3s ease;
  flex-shrink: 0;
}

.checkin-text {
  font-size: 13px;
  font-weight: 600;
  color: #374151;
  transition: all 0.3s ease;
  white-space: nowrap;
}

.checkin-btn:not(:disabled):hover {
  background: linear-gradient(135deg,
    rgba(52, 211, 153, 0.25) 0%,
    rgba(52, 211, 153, 0.18) 50%,
    rgba(240, 253, 250, 0.95) 100%);
  border-color: rgba(52, 211, 153, 0.5);
  transform: translateY(-2px);
  box-shadow:
    0 8px 24px rgba(52, 211, 153, 0.2),
    0 4px 12px rgba(52, 211, 153, 0.15),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
}

.checkin-btn:not(:disabled):hover .checkin-icon {
  color: #10b981;
  transform: scale(1.1);
}

.checkin-btn:not(:disabled):hover .checkin-text {
  color: #16a34a;
}

.checkin-btn:active {
  transform: translateY(0);
  box-shadow:
    0 2px 8px rgba(52, 211, 153, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.8);
}

/* 已签到状态样式 */
.checkin-btn:disabled.checked {
  background: linear-gradient(135deg,
    rgba(34, 197, 94, 0.15) 0%,
    rgba(34, 197, 94, 0.08) 50%,
    rgba(240, 253, 244, 0.9) 100%);
  border-color: rgba(34, 197, 94, 0.3);
}

.checkin-btn:disabled.checked .checkin-icon {
  color: #22c55e;
}

.checkin-btn:disabled.checked .checkin-text {
  color: #16a34a;
}

/* 容器样式 */
.checkin-container {
  position: relative;
  display: inline-block;
}

/* ==================== 三叶草极简签到悬停弹窗 ==================== */
.checkin-tooltip {
  position: absolute;
  top: calc(100% + 10px);
  left: 50%;
  transform: translateX(-50%);
  width: 248px;
  padding: 14px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.97);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border: 1px solid rgba(15, 23, 42, 0.08);
  box-shadow:
    0 14px 36px rgba(15, 23, 42, 0.12),
    0 2px 6px rgba(15, 23, 42, 0.05);
  box-sizing: border-box;
  z-index: 1000;
}

/* 顶部隐形悬停桥接区，避免鼠标跨越间距时卡片闪断 */
.checkin-tooltip::before {
  content: '';
  position: absolute;
  top: -12px;
  left: 0;
  right: 0;
  height: 12px;
}

.checkin-tip-fade-enter-active,
.checkin-tip-fade-leave-active {
  transition: opacity 0.18s ease, transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.checkin-tip-fade-enter-from,
.checkin-tip-fade-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(-4px) scale(0.98);
}

/* 头部 */
.tip-header {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 12px;
}

.tip-badge-icon {
  width: 28px;
  height: 28px;
  border-radius: 9px;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.tip-badge-icon.is-checked {
  background: rgba(41, 135, 115, 0.13);
  color: #1f6b5b;
}

.tip-badge-icon.is-reward {
  background: rgba(245, 158, 11, 0.14);
  color: #d97706;
}

.tip-title {
  font-size: 13.5px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.25;
}

/* 加载中 */
.tip-loading {
  padding: 12px 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.tip-spinner {
  width: 15px;
  height: 15px;
  border-radius: 50%;
  border: 2px solid rgba(41, 135, 115, 0.2);
  border-top-color: #298773;
  animation: checkin-tip-spin 0.75s linear infinite;
}

@keyframes checkin-tip-spin {
  to {
    transform: rotate(360deg);
  }
}

.tip-loading-text {
  font-size: 12.5px;
  color: #64748b;
}

/* 已签到：2 列数据卡 + 底部总获得高亮条 */
.tip-stats-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin-bottom: 8px;
}

.tip-stat-cell {
  padding: 10px 11px;
  border-radius: 12px;
  background: #f6f9f8;
  border: 1px solid rgba(15, 23, 42, 0.05);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.tip-stat-label {
  font-size: 11px;
  font-weight: 500;
  color: #64748b;
  line-height: 1.2;
}

.tip-stat-value {
  display: inline-flex;
  align-items: baseline;
  gap: 3px;
  color: #0f172a;
  font-variant-numeric: tabular-nums;
}

.tip-stat-value strong {
  font-size: 18px;
  font-weight: 700;
  line-height: 1.15;
}

.tip-stat-value small {
  font-size: 11px;
  font-weight: 500;
  color: #64748b;
}

.tip-earned-bar {
  padding: 9px 12px;
  border-radius: 11px;
  background: rgba(41, 135, 115, 0.08);
  border: 1px solid rgba(41, 135, 115, 0.16);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.tip-earned-label {
  font-size: 12px;
  font-weight: 500;
  color: #475569;
}

.tip-earned-value {
  font-size: 13.5px;
  font-weight: 700;
  color: #1f6b5b;
  font-variant-numeric: tabular-nums;
}

/* 未签到：奖励明细 + 快捷签到按钮 */
.tip-reward-list {
  padding: 10px 11px;
  border-radius: 12px;
  background: #f6f9f8;
  border: 1px solid rgba(15, 23, 42, 0.05);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.tip-reward-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.tip-reward-label {
  font-size: 11.5px;
  font-weight: 500;
  color: #64748b;
  flex-shrink: 0;
}

.tip-reward-val {
  font-size: 12px;
  font-weight: 600;
  color: #1e293b;
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.tip-reward-pill {
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(41, 135, 115, 0.12);
  color: #1f6b5b;
  font-size: 11.5px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.tip-checkin-cta {
  margin-top: 10px;
  width: 100%;
  height: 34px;
  padding: 0 12px;
  border: none;
  border-radius: 10px;
  background: linear-gradient(135deg, #298773 0%, #37a38c 100%);
  color: #ffffff;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(41, 135, 115, 0.24);
  transition: opacity 0.16s ease, transform 0.14s ease;
}

.tip-checkin-cta:hover:not(:disabled) {
  opacity: 0.94;
}

.tip-checkin-cta:active:not(:disabled) {
  transform: scale(0.98);
}

.tip-checkin-cta:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* ==================== 深色模式适配 ==================== */
:global(html.dark) .checkin-tooltip {
  background: rgba(18, 26, 35, 0.96);
  border-color: rgba(148, 163, 184, 0.16);
  box-shadow:
    0 16px 40px rgba(0, 0, 0, 0.48),
    0 1px 0 rgba(255, 255, 255, 0.05) inset;
}

:global(html.dark) .tip-title,
:global(html.dark) .tip-stat-value,
:global(html.dark) .tip-reward-val {
  color: #f1f5f9;
}

:global(html.dark) .tip-stat-label,
:global(html.dark) .tip-stat-value small,
:global(html.dark) .tip-reward-label,
:global(html.dark) .tip-loading-text {
  color: #94a3b8;
}

:global(html.dark) .tip-badge-icon.is-checked {
  background: rgba(67, 179, 156, 0.18);
  color: #5eead4;
}

:global(html.dark) .tip-badge-icon.is-reward {
  background: rgba(245, 158, 11, 0.18);
  color: #fbbf24;
}

:global(html.dark) .tip-stat-cell,
:global(html.dark) .tip-reward-list {
  background: rgba(30, 41, 59, 0.62);
  border-color: rgba(148, 163, 184, 0.12);
}

:global(html.dark) .tip-earned-bar {
  background: rgba(41, 135, 115, 0.16);
  border-color: rgba(94, 234, 212, 0.24);
}

:global(html.dark) .tip-earned-label {
  color: #cbd5e1;
}

:global(html.dark) .tip-earned-value,
:global(html.dark) .tip-reward-pill {
  color: #5eead4;
}

:global(html.dark) .tip-reward-pill {
  background: rgba(67, 179, 156, 0.18);
}
</style>
