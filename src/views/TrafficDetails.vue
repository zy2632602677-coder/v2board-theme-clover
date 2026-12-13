<template>
  <div class="traffic-details-page">
    <!-- 统一整页居中加载态（无骨架与多转圈混搭） -->
    <div v-if="initialLoading" class="page-loading-state">
      <n-spin size="large">
        <template #description>{{ tString('app.traffic.loadingData') }}</template>
      </n-spin>
    </div>

    <!-- 加载完成后整页同帧呈现 -->
    <div v-else class="traffic-content">
      <!-- 顶部 4 项 KPI 概览卡片 -->
      <div class="traffic-kpi-grid">
        <div class="kpi-card">
          <div class="kpi-header">
            <span class="kpi-label">{{ tString('app.traffic.todayTraffic') }}</span>
            <span class="kpi-icon is-emerald" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
              </svg>
            </span>
          </div>
          <div class="kpi-value-row">
            <span class="kpi-value is-emerald">{{ formatGbValue(todayTraffic) }}</span>
            <span class="kpi-unit">GB</span>
          </div>
        </div>

        <div class="kpi-card">
          <div class="kpi-header">
            <span class="kpi-label">{{ tString('app.traffic.monthTraffic') }}</span>
            <span class="kpi-icon is-blue" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <path d="M16 2v4M8 2v4M3 10h18" />
              </svg>
            </span>
          </div>
          <div class="kpi-value-row">
            <span class="kpi-value">{{ formatGbValue(monthTraffic) }}</span>
            <span class="kpi-unit">GB</span>
          </div>
        </div>

        <div class="kpi-card">
          <div class="kpi-header">
            <span class="kpi-label">{{ tString('app.traffic.remainingTraffic') }}</span>
            <span class="kpi-icon is-amber" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 6v6l4 2" />
              </svg>
            </span>
          </div>
          <div class="kpi-value-row">
            <span class="kpi-value">{{ formatGbValue(remainingTraffic) }}</span>
            <span class="kpi-unit">GB</span>
          </div>
          <div v-if="totalTraffic > 0" class="kpi-progress-track">
            <div class="kpi-progress-fill" :style="{ width: `${remainingPercent}%` }"></div>
          </div>
        </div>

        <div class="kpi-card">
          <div class="kpi-header">
            <span class="kpi-label">{{ tString('app.traffic.totalTraffic') }}</span>
            <span class="kpi-icon is-slate" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <ellipse cx="12" cy="5" rx="9" ry="3" />
                <path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5" />
                <path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3" />
              </svg>
            </span>
          </div>
          <div class="kpi-value-row">
            <span class="kpi-value">{{ formatGbValue(totalTraffic) }}</span>
            <span class="kpi-unit">GB</span>
          </div>
        </div>
      </div>

      <!-- 周期消耗洞察横条（日均消耗 / 峰值日 / 上下行占比） -->
      <div class="traffic-insights-strip">
        <div class="insight-item">
          <span class="insight-label">{{ insightLabels.dailyAvg }}</span>
          <strong class="insight-val">{{ insightStats.dailyAvgGb }} GB / {{ insightLabels.day }}</strong>
        </div>

        <div class="insight-divider" aria-hidden="true"></div>

        <div class="insight-item">
          <span class="insight-label">{{ insightLabels.peakDay }}</span>
          <strong class="insight-val is-blue">{{ insightStats.peakGb }} GB <small v-if="insightStats.peakDate">({{ insightStats.peakDate }})</small></strong>
        </div>

        <div class="insight-divider" aria-hidden="true"></div>

        <div class="insight-item is-ratio">
          <div class="ratio-head">
            <span class="insight-label">{{ insightLabels.upDownRatio }}</span>
            <span class="ratio-numbers">
              <span class="ratio-down">{{ insightStats.downloadPct }}% ↓</span>
              <span class="ratio-up">{{ insightStats.uploadPct }}% ↑</span>
            </span>
          </div>
          <div class="ratio-bar-track">
            <div class="ratio-bar-down" :style="{ width: `${insightStats.downloadPct}%` }"></div>
            <div class="ratio-bar-up" :style="{ width: `${insightStats.uploadPct}%` }"></div>
          </div>
        </div>
      </div>

      <!-- 流量使用趋势主卡片 -->
      <section class="traffic-card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="card-title-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 3v18h18" />
                <path d="m19 9-5 5-4-4-3 3" />
              </svg>
            </span>
            <div class="card-title-meta">
              <h3 class="card-title">{{ tString('app.traffic.trendTitle') }}</h3>
              <span class="card-subtitle">{{ chartSubtitle }}</span>
            </div>
          </div>

          <div class="trend-controls">
            <div class="chart-range-tabs" role="tablist">
              <button
                v-for="days in [7, 14, 30]"
                :key="days"
                type="button"
                role="tab"
                class="range-tab-btn"
                :class="{ 'is-active': chartDays === days }"
                @click="setChartDays(days as 7 | 14 | 30)"
              >
                {{ days }}{{ insightLabels.dayUnit }}
              </button>
            </div>

            <div class="trend-legend">
              <span class="legend-item">
                <span class="legend-dot is-download"></span>
                <span>{{ tString('app.traffic.downloadTraffic') }}</span>
              </span>
              <span class="legend-item">
                <span class="legend-dot is-upload"></span>
                <span>{{ tString('app.traffic.uploadTraffic') }}</span>
              </span>
            </div>
          </div>
        </div>

        <!-- 桌面端 ECharts 面积折线图 -->
        <div class="desktop-chart">
          <div ref="chartRef" class="echarts-canvas"></div>
        </div>

        <!-- 移动端近 7 天紧凑柱状图 -->
        <div class="mobile-chart">
          <div class="mobile-chart-head">
            <span class="mobile-chart-sub">{{ tString('app.traffic.recent7Days') }}</span>
            <span class="mobile-chart-total">
              {{ tString('app.traffic.totalPrefix') }}{{ formatTraffic(recentTotalBytes) }}
            </span>
          </div>
          <div v-if="recentDailyData.length > 0" class="chart-bars">
            <div
              v-for="(item, index) in recentDailyData"
              :key="index"
              class="bar-item"
            >
              <div class="bar-container">
                <div class="bar is-upload" :style="{ height: `${getBarHeight(item.upload)}%` }"></div>
                <div class="bar is-download" :style="{ height: `${getBarHeight(item.download)}%` }"></div>
              </div>
              <div class="bar-label">{{ item.date }}</div>
              <div class="bar-value">{{ formatBytes(item.total) }}</div>
            </div>
          </div>
          <div v-else class="mobile-chart-empty">
            {{ tString('app.traffic.emptyRecords') }}
          </div>
        </div>
      </section>

      <!-- 流量明细记录主卡片 -->
      <section class="traffic-card records-card">
        <div class="card-header records-header">
          <div class="card-title-group">
            <span class="card-title-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" />
              </svg>
            </span>
            <div class="card-title-inline">
              <h3 class="card-title">{{ tString('app.traffic.recordsTitle') }}</h3>
              <span class="records-count-pill">{{ trafficData.length }}</span>
              <span v-if="trafficData.length > 0 && isAllDailyRecords" class="records-granularity-pill">
                {{ timeLabels.dailyBadge }}
              </span>
              <span v-if="trafficData.length > 0" class="records-billed-pill">
                {{ insightLabels.billedSum }} {{ formatBytes(filteredBilledTotalBytes) }}
              </span>
            </div>
          </div>

          <div class="records-toolbar">
            <n-date-picker
              v-model:value="dateRange"
              type="daterange"
              size="small"
              clearable
              class="traffic-date-picker"
              @update:value="handleDateChange"
            />
            <AppButton
              variant="secondary"
              size="sm"
              :loading="refreshing"
              @click="refreshData"
            >
              <template #icon>
                <svg class="toolbar-refresh-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                  <path d="M3 3v5h5" />
                  <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
                  <path d="M16 16h5v5" />
                </svg>
              </template>
              {{ tString('app.traffic.refreshData') }}
            </AppButton>
          </div>
        </div>

        <!-- 桌面端数据表格 -->
        <div class="desktop-table">
          <div v-if="trafficData.length === 0" class="records-empty">
            <n-empty :description="tString('app.traffic.emptyRecords')" />
          </div>
          <n-data-table
            v-else
            :columns="columns"
            :data="trafficData"
            :pagination="pagination"
            :bordered="false"
            :row-key="(row: any) => `${row.record_at}-${row.server_rate}-${row.u}-${row.d}`"
            class="traffic-data-table"
          />
        </div>

        <!-- 移动端卡片列表 -->
        <div class="mobile-records">
          <div v-if="trafficData.length === 0" class="records-empty">
            <n-empty :description="tString('app.traffic.emptyRecords')" />
          </div>
          <div v-else class="records-list">
            <div
              v-for="(record, index) in paginatedMobileData"
              :key="`${record.record_at}-${index}`"
              class="record-card"
            >
              <div class="record-header">
                <div class="record-time-wrap">
                  <span class="record-time">{{ formatMobileRecordTime(record.record_at) }}</span>
                  <span v-if="isMidnightDailyRecord(record.record_at)" class="record-daily-tag">
                    {{ timeLabels.dailyShort }}
                  </span>
                </div>
                <span
                  class="rate-pill"
                  :class="getNumericRate(record.server_rate) > 1 ? 'is-high' : 'is-normal'"
                >
                  {{ formatRate(record.server_rate) }}
                </span>
              </div>
              <div class="record-metrics">
                <div class="record-metric-cell">
                  <span class="metric-label">{{ tString('app.traffic.upload') }}</span>
                  <span class="metric-value">{{ formatBytes(record.u) }}</span>
                </div>
                <div class="record-metric-cell">
                  <span class="metric-label">{{ tString('app.traffic.download') }}</span>
                  <span class="metric-value">{{ formatBytes(record.d) }}</span>
                </div>
                <div class="record-metric-cell">
                  <span class="metric-label">{{ tString('app.traffic.colBilledTraffic') }}</span>
                  <span class="metric-value is-billed">
                    {{ formatBytes((record.u + record.d) * getNumericRate(record.server_rate)) }}
                  </span>
                </div>
              </div>
            </div>

            <!-- 移动端分页 -->
            <div v-if="trafficData.length > mobilePageSize" class="mobile-pagination">
              <n-pagination
                v-model:page="mobilePage"
                :page-count="Math.ceil(trafficData.length / mobilePageSize)"
                :page-size="mobilePageSize"
                size="small"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, h, onMounted, onBeforeUnmount, nextTick, computed, watch } from 'vue'
import { useMessage } from '@/composables/useToast'
import { NDataTable, NDatePicker, type DataTableColumns } from 'naive-ui'
import echarts, { type ECharts } from '@/lib/echarts'
import { apiClient, type TrafficLog } from '@/api/client'
import AppButton from '@/components/ui/AppButton.vue'
import { useGlobalI18n } from '@/i18n'

const { tString, currentLocale } = useGlobalI18n()
const message = useMessage()

// 周期洞察与图表时间维度
const chartDays = ref<7 | 14 | 30>(30)

const insightLabels = computed(() => {
  const isEn = currentLocale.value === 'en-US'
  return isEn
    ? {
        dailyAvg: 'Daily Average',
        day: 'day',
        dayUnit: 'D',
        peakDay: 'Peak Usage Day',
        upDownRatio: 'Download / Upload Mix',
        billedSum: 'Billed Total'
      }
    : {
        dailyAvg: '周期日均消耗',
        day: '天',
        dayUnit: '天',
        peakDay: '单日最高峰值',
        upDownRatio: '下行 / 上行流量比',
        billedSum: '合计计费'
      }
})

const chartSubtitle = computed(() => {
  if (chartDays.value === 30) return tString('app.traffic.chartTitle30Days')
  return currentLocale.value === 'en-US'
    ? `Last ${chartDays.value} days traffic trend`
    : `最近 ${chartDays.value} 天流量变化趋势`
})

const setChartDays = (days: 7 | 14 | 30) => {
  if (chartDays.value === days) return
  chartDays.value = days
  renderChart()
}

// 页面状态
const initialLoading = ref(true)
const refreshing = ref(false)
const chartRef = ref<HTMLElement>()
const dateRange = ref<[number, number] | null>(null)

// 统计数据（单位 GB）
const todayTraffic = ref(0)
const monthTraffic = ref(0)
const remainingTraffic = ref(0)
const totalTraffic = ref(0)

// 原始日志与展示数据
const allLogs = ref<TrafficLog[]>([])
const mobilePage = ref(1)
const mobilePageSize = 10

let chartInstance: ECharts | null = null
let themeObserver: MutationObserver | null = null

const remainingPercent = computed(() => {
  if (totalTraffic.value <= 0) return 0
  return Math.min(100, Math.max(0, (remainingTraffic.value / totalTraffic.value) * 100))
})

// 按日期范围客户端即时过滤明细记录
const trafficData = computed(() => {
  let list = allLogs.value
  if (dateRange.value) {
    const [startTime, endTime] = dateRange.value
    // 结束日期包含当日 23:59:59
    const inclusiveEnd = endTime + 24 * 60 * 60 * 1000 - 1
    list = list.filter(log => {
      const logTime = log.record_at * 1000
      return logTime >= startTime && logTime <= inclusiveEnd
    })
  }
  return [...list].sort((a, b) => b.record_at - a.record_at)
})

const paginatedMobileData = computed(() => {
  const start = (mobilePage.value - 1) * mobilePageSize
  return trafficData.value.slice(start, start + mobilePageSize)
})

const filteredBilledTotalBytes = computed(() =>
  trafficData.value.reduce((sum, row) => sum + (row.u + row.d) * getNumericRate(row.server_rate), 0)
)

const insightStats = computed(() => {
  const daysWindow = chartDays.value
  const cutoff = Date.now() / 1000 - daysWindow * 86400
  const recentLogs = allLogs.value.filter(l => l.record_at >= cutoff)
  let totalUpload = 0
  let totalDownload = 0
  const dailyMap: Record<string, number> = {}

  recentLogs.forEach(log => {
    totalUpload += log.u || 0
    totalDownload += log.d || 0
    const d = new Date(log.record_at * 1000)
    const key = `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`
    const billed = (log.u + log.d) * getNumericRate(log.server_rate)
    dailyMap[key] = (dailyMap[key] || 0) + billed
  })

  let peakDate = ''
  let peakBytes = 0
  Object.entries(dailyMap).forEach(([dateKey, bytes]) => {
    if (bytes > peakBytes) {
      peakBytes = bytes
      peakDate = dateKey
    }
  })

  const totalBilledBytes = Object.values(dailyMap).reduce((a, b) => a + b, 0)
  const activeDays = Math.max(1, Object.keys(dailyMap).length)
  const totalBytes = totalUpload + totalDownload
  const downloadPct = totalBytes > 0 ? Math.round((totalDownload / totalBytes) * 100) : 85
  const uploadPct = totalBytes > 0 ? Math.max(0, 100 - downloadPct) : 15

  return {
    dailyAvgGb: formatGbValue(totalBilledBytes / activeDays / 1024 / 1024 / 1024),
    peakGb: formatGbValue(peakBytes / 1024 / 1024 / 1024),
    peakDate,
    downloadPct,
    uploadPct
  }
})

// 分页配置
const pagination = ref({
  page: 1,
  pageSize: 15,
  showSizePicker: true,
  pageSizes: [10, 15, 30, 50],
  onChange: (page: number) => {
    pagination.value.page = page
  },
  onUpdatePageSize: (pageSize: number) => {
    pagination.value.pageSize = pageSize
    pagination.value.page = 1
  }
})

// 倍率解析与去尾零格式化
const getNumericRate = (rate: number | string | null | undefined): number => {
  if (rate === null || rate === undefined || rate === '') return 1
  const parsed = Number(rate)
  return Number.isFinite(parsed) ? parsed : 1
}

const formatRate = (rate: number | string | null | undefined): string => {
  const num = getNumericRate(rate)
  const str = Number.isInteger(num) ? String(num) : String(parseFloat(num.toFixed(2)))
  return `${str}x`
}

const formatGbValue = (gb: number): string => {
  if (!Number.isFinite(gb) || gb <= 0) return '0.00'
  return gb >= 100 ? gb.toFixed(1) : gb.toFixed(2)
}

const formatBytes = (bytes: number): string => {
  if (!bytes || bytes <= 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.min(sizes.length - 1, Math.floor(Math.log(bytes) / Math.log(k)))
  const value = parseFloat((bytes / Math.pow(k, i)).toFixed(i >= 2 ? 2 : 0))
  return `${value} ${sizes[i]}`
}

const formatTraffic = (bytes: number): string => formatBytes(bytes)

const isMidnightDailyRecord = (timestamp: number): boolean => {
  const date = new Date(timestamp * 1000)
  return date.getHours() === 0 && date.getMinutes() === 0 && date.getSeconds() === 0
}

const isAllDailyRecords = computed(() => {
  if (trafficData.value.length === 0) return false
  return trafficData.value.every(log => isMidnightDailyRecord(log.record_at))
})

const timeLabels = computed(() => {
  const isEn = currentLocale.value === 'en-US'
  return isEn
    ? {
        today: 'Today',
        yesterday: 'Yesterday',
        dailyBadge: 'Daily Summary',
        dailyShort: 'Daily',
        weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
      }
    : {
        today: '今天',
        yesterday: '昨天',
        dailyBadge: '按日汇总统计',
        dailyShort: '按日',
        weekdays: ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
      }
})

const getRelativeDayLabel = (date: Date): string => {
  const now = new Date()
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const startOfRecord = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
  const diffDays = Math.round((startOfToday - startOfRecord) / 86400000)
  if (diffDays === 0) return timeLabels.value.today
  if (diffDays === 1) return timeLabels.value.yesterday
  return ''
}

const formatRecordDate = (timestamp: number): string => {
  const date = new Date(timestamp * 1000)
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  if (isMidnightDailyRecord(timestamp)) {
    return `${y}-${m}-${d}`
  }
  const hh = String(date.getHours()).padStart(2, '0')
  const mm = String(date.getMinutes()).padStart(2, '0')
  return `${y}-${m}-${d} ${hh}:${mm}`
}

const formatRecordDateSuffix = (timestamp: number): string => {
  const date = new Date(timestamp * 1000)
  const rel = getRelativeDayLabel(date)
  if (rel) return rel
  return timeLabels.value.weekdays[date.getDay()]
}

const formatMobileRecordTime = (timestamp: number): string => {
  const date = new Date(timestamp * 1000)
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  const rel = getRelativeDayLabel(date)
  const weekday = timeLabels.value.weekdays[date.getDay()]

  if (isMidnightDailyRecord(timestamp)) {
    if (rel) return `${rel} · ${m}-${d}`
    return `${y}-${m}-${d} · ${weekday}`
  }

  const hh = String(date.getHours()).padStart(2, '0')
  const mm = String(date.getMinutes()).padStart(2, '0')
  if (rel) return `${rel} ${hh}:${mm}`
  return `${m}-${d} ${hh}:${mm}`
}

// 桌面端表格列定义
const columns = computed<DataTableColumns<TrafficLog>>(() => [
  {
    title: tString('app.traffic.colRecordTime'),
    key: 'record_at',
    minWidth: 165,
    render: (row) => h('div', { class: 'cell-date-wrap' }, [
      h('span', { class: 'cell-date' }, formatRecordDate(row.record_at)),
      h('span', { class: 'cell-weekday-pill' }, formatRecordDateSuffix(row.record_at))
    ])
  },
  {
    title: tString('app.traffic.colActualUpload'),
    key: 'upload',
    minWidth: 120,
    align: 'right',
    render: (row) => h('span', { class: 'cell-num' }, formatBytes(row.u))
  },
  {
    title: tString('app.traffic.colActualDownload'),
    key: 'download',
    minWidth: 120,
    align: 'right',
    render: (row) => h('span', { class: 'cell-num' }, formatBytes(row.d))
  },
  {
    title: tString('app.traffic.colBilledTraffic'),
    key: 'total',
    minWidth: 130,
    align: 'right',
    render: (row) => {
      const billed = (row.u + row.d) * getNumericRate(row.server_rate)
      return h('span', { class: 'cell-num is-billed' }, formatBytes(billed))
    }
  },
  {
    title: tString('app.traffic.colServerRate'),
    key: 'server_rate',
    width: 110,
    align: 'center',
    render: (row) => h('span', {
      class: `rate-pill ${getNumericRate(row.server_rate) > 1 ? 'is-high' : 'is-normal'}`
    }, formatRate(row.server_rate))
  }
])

// 并行加载全部页面数据（仅发起 1 次订阅信息 + 1 次流量日志请求）
const fetchAllTrafficData = async () => {
  const [subscribeInfo, logs] = await Promise.all([
    apiClient.getSubscribeInfo(),
    apiClient.getTrafficLog()
  ])

  const safeLogs = Array.isArray(logs) ? logs : []
  allLogs.value = safeLogs

  const usedTrafficGB = ((subscribeInfo.u || 0) + (subscribeInfo.d || 0)) / 1024 / 1024 / 1024
  const totalTrafficGB = (subscribeInfo.transfer_enable || 0) / 1024 / 1024 / 1024
  const remainingTrafficGB = Math.max(0, totalTrafficGB - usedTrafficGB)

  const now = new Date()
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() / 1000
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime() / 1000

  let todayUsage = 0
  let monthUsage = 0

  safeLogs.forEach(log => {
    const logTraffic = ((log.u + log.d) * getNumericRate(log.server_rate)) / 1024 / 1024 / 1024
    if (log.record_at >= todayStart) {
      todayUsage += logTraffic
    }
    if (log.record_at >= monthStart) {
      monthUsage += logTraffic
    }
  })

  todayTraffic.value = Number.isFinite(todayUsage) ? todayUsage : 0
  monthTraffic.value = Number.isFinite(monthUsage) ? monthUsage : 0
  remainingTraffic.value = Number.isFinite(remainingTrafficGB) ? remainingTrafficGB : 0
  totalTraffic.value = Number.isFinite(totalTrafficGB) ? totalTrafficGB : 0
}

// 处理近 30 天图表数据
const processChartData = (logs: TrafficLog[]) => {
  const dailyStats: Record<string, { upload: number; download: number }> = {}

  logs.forEach(log => {
    const date = new Date(log.record_at * 1000)
    const key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`
    if (!dailyStats[key]) {
      dailyStats[key] = { upload: 0, download: 0 }
    }
    dailyStats[key].upload += log.u / 1024 / 1024 / 1024
    dailyStats[key].download += log.d / 1024 / 1024 / 1024
  })

  const dates: string[] = []
  const uploadData: number[] = []
  const downloadData: number[] = []

  for (let i = chartDays.value - 1; i >= 0; i--) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    const key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    dates.push(`${month}/${day}`)
    uploadData.push(Number((dailyStats[key]?.upload || 0).toFixed(3)))
    downloadData.push(Number((dailyStats[key]?.download || 0).toFixed(3)))
  }

  return { dates, uploadData, downloadData }
}

// 渲染或更新 ECharts 实例（自动适配浅色/深色模式）
const renderChart = () => {
  if (!chartRef.value) return
  const isDark = document.documentElement.classList.contains('dark')
  const axisTextColor = isDark ? '#94a3b8' : '#64748b'
  const splitLineColor = isDark ? 'rgba(148, 163, 184, 0.12)' : 'rgba(15, 23, 42, 0.06)'
  const tooltipBg = isDark ? 'rgba(15, 23, 33, 0.96)' : 'rgba(255, 255, 255, 0.98)'
  const tooltipBorder = isDark ? 'rgba(148, 163, 184, 0.2)' : 'rgba(15, 23, 42, 0.08)'
  const tooltipText = isDark ? '#f1f5f9' : '#0f172a'

  if (!chartInstance || chartInstance.isDisposed()) {
    chartInstance = echarts.init(chartRef.value)
  }

  const processed = processChartData(allLogs.value)

  chartInstance.setOption({
    animationDuration: 450,
    tooltip: {
      trigger: 'axis',
      backgroundColor: tooltipBg,
      borderColor: tooltipBorder,
      borderWidth: 1,
      padding: [10, 14],
      textStyle: {
        color: tooltipText,
        fontSize: 12.5
      },
        axisPointer: {
          type: 'line',
          lineStyle: {
            color: isDark ? 'rgba(56, 189, 248, 0.35)' : 'rgba(2, 132, 199, 0.28)',
            width: 1,
            type: 'dashed'
          }
        },
      formatter: (params: any[]) => {
        if (!Array.isArray(params) || params.length === 0) return ''
        const rows = params.map(item => {
          const val = Number(item.value || 0).toFixed(2)
          return `<div style="display:flex;align-items:center;justify-content:space-between;gap:18px;margin-top:4px;">
            <span style="display:inline-flex;align-items:center;gap:6px;">
              <span style="width:7px;height:7px;border-radius:50%;background:${item.color};display:inline-block;"></span>
              <span>${item.seriesName}</span>
            </span>
            <strong style="font-variant-numeric:tabular-nums;">${val} GB</strong>
          </div>`
        })
        return `<div style="font-weight:600;margin-bottom:4px;">${params[0].name}</div>${rows.join('')}`
      }
    },
    grid: {
      left: 12,
      right: 16,
      top: 18,
      bottom: 8,
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: processed.dates,
      axisLine: { lineStyle: { color: splitLineColor } },
      axisTick: { show: false },
        axisLabel: {
          color: axisTextColor,
          fontSize: 11.5,
          interval: chartDays.value === 7 ? 0 : chartDays.value === 14 ? 1 : 4
        }
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: {
        lineStyle: {
          color: splitLineColor,
          type: 'dashed'
        }
      },
      axisLabel: {
        color: axisTextColor,
        fontSize: 11.5,
        formatter: '{value} GB'
      }
    },
    series: [
      {
        name: tString('app.traffic.downloadTraffic'),
        type: 'line',
        smooth: 0.35,
        showSymbol: false,
        symbolSize: 6,
        lineStyle: {
          width: 2.3,
          color: '#0284c7'
        },
        itemStyle: {
          color: '#0284c7'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: isDark ? 'rgba(56, 189, 248, 0.28)' : 'rgba(2, 132, 199, 0.22)' },
            { offset: 1, color: isDark ? 'rgba(56, 189, 248, 0.01)' : 'rgba(2, 132, 199, 0.01)' }
          ])
        },
        data: processed.downloadData
      },
      {
        name: tString('app.traffic.uploadTraffic'),
        type: 'line',
        smooth: 0.35,
        showSymbol: false,
        symbolSize: 6,
        lineStyle: {
          width: 2,
          color: '#0d9488'
        },
        itemStyle: {
          color: '#0d9488'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: isDark ? 'rgba(20, 184, 166, 0.22)' : 'rgba(13, 148, 136, 0.14)' },
            { offset: 1, color: 'rgba(13, 148, 136, 0.01)' }
          ])
        },
        data: processed.uploadData
      }
    ]
  }, true)

  chartInstance.resize()
}

// 移动端最近 7 天数据
const recentDailyData = computed(() => {
  return trafficData.value.slice(0, 7).reverse().map(item => {
    const date = new Date(item.record_at * 1000)
    const rate = getNumericRate(item.server_rate)
    return {
      date: `${date.getMonth() + 1}/${date.getDate()}`,
      upload: item.u * rate,
      download: item.d * rate,
      total: (item.u + item.d) * rate
    }
  })
})

const recentTotalBytes = computed(() =>
  recentDailyData.value.reduce((sum, item) => sum + item.total, 0)
)

const getBarHeight = (bytes: number) => {
  const maxVal = Math.max(0, ...recentDailyData.value.map(i => Math.max(i.upload, i.download)))
  if (maxVal <= 0) return 2
  return Math.max((bytes / maxVal) * 100, 4)
}

const handleDateChange = () => {
  pagination.value.page = 1
  mobilePage.value = 1
}

const refreshData = async () => {
  if (refreshing.value) return
  refreshing.value = true
  try {
    await fetchAllTrafficData()
    await nextTick()
    renderChart()
  } catch {
    message.error(tString('app.common.loadFailed'))
  } finally {
    refreshing.value = false
  }
}

const handleWindowResize = () => {
  if (chartInstance && !chartInstance.isDisposed()) {
    chartInstance.resize()
  }
}

watch(currentLocale, () => {
  if (!initialLoading.value) {
    renderChart()
  }
})

onMounted(async () => {
  window.addEventListener('resize', handleWindowResize)
  themeObserver = new MutationObserver(() => {
    if (!initialLoading.value) {
      renderChart()
    }
  })
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

  try {
    await fetchAllTrafficData()
  } catch {
    message.error(tString('app.common.loadFailed'))
  } finally {
    initialLoading.value = false
    await nextTick()
    renderChart()
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleWindowResize)
  themeObserver?.disconnect()
  themeObserver = null
  if (chartInstance && !chartInstance.isDisposed()) {
    chartInstance.dispose()
  }
  chartInstance = null
})
</script>

<style scoped>
.traffic-details-page {
  width: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 0;
  background: transparent;
}

/* 统一整页内容区居中加载 */
.page-loading-state {
  flex: 1;
  width: 100%;
  min-height: 280px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.traffic-content {
  width: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

/* 顶部 4 格 KPI 卡片 */
.traffic-kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.kpi-card {
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.06);
  border-radius: 16px;
  padding: 18px 20px;
  box-shadow:
    0 1px 3px rgba(15, 23, 42, 0.04),
    0 6px 18px rgba(15, 23, 42, 0.04);
  display: flex;
  flex-direction: column;
  gap: 12px;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.kpi-card:hover {
  transform: translateY(-2px);
  box-shadow:
    0 4px 12px rgba(15, 23, 42, 0.06),
    0 10px 24px rgba(15, 23, 42, 0.05);
}

.kpi-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.kpi-label {
  font-size: 13px;
  font-weight: 500;
  color: #64748b;
  line-height: 1.2;
}

.kpi-icon {
  width: 32px;
  height: 32px;
  border-radius: 9px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.kpi-icon svg {
  width: 16px;
  height: 16px;
}

.kpi-icon.is-emerald {
  background: rgba(13, 148, 136, 0.10);
  color: #0d9488;
}

.kpi-icon.is-blue {
  background: rgba(2, 132, 199, 0.10);
  color: #0284c7;
}

.kpi-icon.is-amber {
  background: rgba(217, 119, 6, 0.1);
  color: #b45309;
}

.kpi-icon.is-slate {
  background: rgba(100, 116, 139, 0.1);
  color: #475569;
}

.kpi-value-row {
  display: flex;
  align-items: baseline;
  gap: 5px;
}

.kpi-value {
  font-size: 26px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.1;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
}

.kpi-value.is-emerald {
  color: #0d9488;
}

.kpi-unit {
  font-size: 13px;
  font-weight: 500;
  color: #64748b;
}

.kpi-progress-track {
  width: 100%;
  height: 4px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.06);
  overflow: hidden;
  margin-top: -4px;
}

.kpi-progress-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #0284c7 0%, #0d9488 100%);
  transition: width 0.35s ease;
}

/* 周期消耗洞察横条 */
.traffic-insights-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 14px 20px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.90);
  border: 1px solid rgba(15, 23, 42, 0.06);
  box-shadow: 0 8px 22px -16px rgba(15, 23, 42, 0.10);
}

.insight-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.insight-item.is-ratio {
  flex: 1;
  max-width: 340px;
}

.insight-label {
  font-size: 12px;
  color: #64748b;
  font-weight: 500;
}

.insight-val {
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
  font-variant-numeric: tabular-nums;
}

.insight-val.is-blue {
  color: #0369a1;
}

.insight-val small {
  font-size: 12px;
  font-weight: 500;
  color: #64748b;
}

.insight-divider {
  width: 1px;
  height: 28px;
  background: rgba(15, 23, 42, 0.08);
  flex-shrink: 0;
}

.ratio-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.ratio-numbers {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 11.5px;
  font-weight: 650;
  font-variant-numeric: tabular-nums;
}

.ratio-down { color: #0284c7; }
.ratio-up { color: #0d9488; }

.ratio-bar-track {
  display: flex;
  width: 100%;
  height: 6px;
  border-radius: 999px;
  overflow: hidden;
  background: rgba(15, 23, 42, 0.06);
  gap: 2px;
}

.ratio-bar-down {
  height: 100%;
  background: #0284c7;
  border-radius: 999px 0 0 999px;
  transition: width 0.35s ease;
}

.ratio-bar-up {
  height: 100%;
  background: #0d9488;
  border-radius: 0 999px 999px 0;
  transition: width 0.35s ease;
}

.trend-controls {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.chart-range-tabs {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 3px;
  border-radius: 9px;
  background: #eef2f7;
  border: 1px solid rgba(15, 23, 42, 0.05);
}

.range-tab-btn {
  border: none;
  background: transparent;
  color: #64748b;
  font-size: 12px;
  font-weight: 500;
  padding: 4px 10px;
  border-radius: 7px;
  cursor: pointer;
  transition: all 0.18s ease;
}

.range-tab-btn.is-active {
  background: #ffffff;
  color: #0369a1;
  font-weight: 650;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.records-billed-pill {
  padding: 2px 9px;
  border-radius: 999px;
  background: rgba(2, 132, 199, 0.10);
  color: #0369a1;
  font-size: 12px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

@media (max-width: 820px) {
  .traffic-insights-strip {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
    padding: 14px 16px;
  }

  .insight-divider {
    width: 100%;
    height: 1px;
  }

  .insight-item.is-ratio {
    max-width: none;
  }
}

/* 通用主卡片（趋势图 & 明细表） */
.traffic-card {
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.06);
  border-radius: 16px;
  box-shadow:
    0 1px 3px rgba(15, 23, 42, 0.04),
    0 6px 18px rgba(15, 23, 42, 0.04);
  overflow: hidden;
}

/* 明细卡片撑满剩余高度；基准取内容高度，避免 overflow: hidden 下被压缩裁切 */
.records-card {
  flex: 1 0 auto;
  display: flex;
  flex-direction: column;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 20px;
  border-bottom: 1px solid rgba(15, 23, 42, 0.06);
  flex-wrap: wrap;
}

.card-title-group {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.card-title-icon {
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

.card-title-icon svg {
  width: 15px;
  height: 15px;
}

.card-title-meta {
  display: flex;
  align-items: baseline;
  gap: 10px;
  flex-wrap: wrap;
}

.card-title-inline {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.card-title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: #0f172a;
  letter-spacing: -0.01em;
}

.card-subtitle {
  font-size: 12.5px;
  color: #64748b;
}

.records-count-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 22px;
  height: 20px;
  padding: 0 7px;
  border-radius: 999px;
  background: #f0f7f5;
  color: #1f6b5b;
  font-size: 11.5px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

/* 趋势图图例与画布 */
.trend-legend {
  display: inline-flex;
  align-items: center;
  gap: 16px;
}

.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  font-weight: 500;
  color: #64748b;
}

.legend-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.legend-dot.is-download {
  background: #298773;
}

.legend-dot.is-upload {
  background: #3b82f6;
}

.desktop-chart {
  padding: 12px 16px 16px;
}

.echarts-canvas {
  width: 100%;
  height: 320px;
}

/* 明细工具栏 */
.records-toolbar {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.traffic-date-picker {
  width: 240px;
}

.toolbar-refresh-icon {
  width: 14px;
  height: 14px;
}

/* 表格区域填满卡片主体，空状态在其中垂直居中 */
.desktop-table {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.records-empty {
  flex: 1;
  padding: 48px 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 桌面端表格视觉（与节点列表页统一） */
.traffic-data-table :deep(.n-data-table-th) {
  background-color: #f8faf9;
  color: #64748b;
  font-size: 12.5px;
  font-weight: 600;
  padding: 12px 18px;
  border-bottom: 1px solid rgba(15, 23, 42, 0.06);
}

.traffic-data-table :deep(.n-data-table-td) {
  padding: 13px 18px;
  font-size: 13.5px;
  color: #334155;
  border-bottom: 1px solid rgba(15, 23, 42, 0.05);
  background-color: transparent;
}

.traffic-data-table :deep(.n-data-table-tr:last-child .n-data-table-td) {
  border-bottom: none;
}

.traffic-data-table :deep(.n-data-table-tbody .n-data-table-tr:hover .n-data-table-td) {
  background-color: #f7fbfa;
}

.traffic-data-table :deep(.n-data-table__pagination) {
  padding: 14px 20px;
  margin-top: 0;
  border-top: 1px solid rgba(15, 23, 42, 0.05);
}

:deep(.cell-date) {
  font-weight: 500;
  color: #0f172a;
  font-variant-numeric: tabular-nums;
}

:deep(.cell-num) {
  font-variant-numeric: tabular-nums;
  color: #475569;
  font-weight: 500;
}

:deep(.cell-num.is-billed) {
  color: #1f6b5b;
  font-weight: 600;
}

:deep(.rate-pill) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 3px 9px;
  border-radius: 7px;
  font-size: 12px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  line-height: 1.25;
  white-space: nowrap;
}

:deep(.rate-pill.is-normal) {
  background: #f0f7f5;
  color: #1f6b5b;
  border: 1px solid rgba(41, 135, 115, 0.18);
}

:deep(.rate-pill.is-high) {
  background: #fffbeb;
  color: #b45309;
  border: 1px solid rgba(217, 119, 6, 0.22);
}

/* 移动端视图 */
.mobile-chart,
.mobile-records {
  display: none;
}

.mobile-chart-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.mobile-chart-sub {
  font-size: 13px;
  font-weight: 600;
  color: #334155;
}

.mobile-chart-total {
  font-size: 12px;
  font-weight: 600;
  color: #1f6b5b;
  background: #f0f7f5;
  padding: 3px 9px;
  border-radius: 999px;
  font-variant-numeric: tabular-nums;
}

.chart-bars {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  height: 128px;
  gap: 6px;
  padding: 0 4px;
}

.bar-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  min-width: 0;
}

.bar-container {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 3px;
  height: 82px;
  width: 100%;
}

.bar {
  width: 7px;
  border-radius: 3px 3px 0 0;
  min-height: 3px;
  transition: height 0.25s ease;
}

.bar.is-download {
  background: #298773;
}

.bar.is-upload {
  background: #3b82f6;
}

.bar-label {
  font-size: 10.5px;
  color: #64748b;
  white-space: nowrap;
}

.bar-value {
  font-size: 10px;
  color: #94a3b8;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.mobile-chart-empty {
  padding: 28px 0;
  text-align: center;
  color: #94a3b8;
  font-size: 13px;
}

.records-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px;
}

.record-card {
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.07);
  border-radius: 12px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.record-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.record-time {
  font-size: 13.5px;
  font-weight: 600;
  color: #0f172a;
  font-variant-numeric: tabular-nums;
}

.record-metrics {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  background: #f8faf9;
  border: 1px solid rgba(15, 23, 42, 0.05);
  border-radius: 9px;
  padding: 8px 0;
}

.record-metric-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  padding: 0 6px;
}

.record-metric-cell + .record-metric-cell {
  border-left: 1px solid rgba(15, 23, 42, 0.07);
}

.metric-label {
  font-size: 11px;
  color: #64748b;
}

.metric-value {
  font-size: 12.5px;
  font-weight: 600;
  color: #0f172a;
  font-variant-numeric: tabular-nums;
}

.metric-value.is-billed {
  color: #1f6b5b;
}

.mobile-pagination {
  display: flex;
  justify-content: center;
  padding-top: 6px;
}

/* 响应式断点 */
@media (max-width: 1024px) {
  .traffic-kpi-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .traffic-content {
    gap: 14px;
  }

  .traffic-kpi-grid {
    gap: 12px;
  }

  .kpi-card {
    padding: 14px;
    border-radius: 14px;
    gap: 10px;
  }

  .kpi-value {
    font-size: 21px;
  }

  .card-header {
    padding: 14px;
  }

  .card-subtitle {
    display: none;
  }

  .records-toolbar {
    width: 100%;
  }

  .traffic-date-picker {
    flex: 1;
    width: auto;
  }

  .desktop-chart,
  .desktop-table {
    display: none;
  }

  .mobile-chart {
    display: block;
    padding: 14px;
  }

  .mobile-records {
    display: block;
  }
}

.records-granularity-pill {
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 500;
  color: #1f6b5b;
  background: rgba(41, 135, 115, 0.1);
  border: 1px solid rgba(41, 135, 115, 0.18);
  white-space: nowrap;
}

.cell-date-wrap {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.cell-weekday-pill {
  padding: 1px 7px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 500;
  color: #64748b;
  background: rgba(15, 23, 42, 0.05);
}

.record-time-wrap {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.record-daily-tag {
  padding: 1px 6px;
  border-radius: 6px;
  font-size: 10.5px;
  font-weight: 500;
  color: #1f6b5b;
  background: rgba(41, 135, 115, 0.1);
}

:global(html.dark) .records-granularity-pill,
:global(html.dark) .record-daily-tag {
  color: #7cd4c0;
  background: rgba(41, 135, 115, 0.2);
  border-color: rgba(102, 201, 179, 0.26);
}

:global(html.dark) .cell-weekday-pill {
  color: #94a3b8;
  background: rgba(148, 163, 184, 0.14);
}
</style>
