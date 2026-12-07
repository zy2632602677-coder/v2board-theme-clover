<template>
  <div class="servers-page">
    <!-- 整体加载状态（内容区水平垂直居中） -->
    <div v-if="loading && servers.length === 0" class="loading-container">
      <n-spin size="large">
        <template #description>{{ tString('app.servers.loading') }}</template>
      </n-spin>
    </div>

    <!-- 错误状态 -->
    <div v-else-if="error && servers.length === 0" class="error-container">
      <n-result status="error" :title="tString('app.common.loadFailed')" :description="error">
        <template #footer>
          <AppButton variant="primary" size="md" @click="fetchServers">{{ tString('app.common.retry') }}</AppButton>
        </template>
      </n-result>
    </div>

    <!-- 空状态 -->
    <div v-else-if="servers.length === 0" class="empty-container">
      <n-empty :description="tString('app.servers.empty')">
        <template #extra>
          <AppButton variant="secondary" size="sm" @click="fetchServers">{{ tString('app.common.refresh') }}</AppButton>
        </template>
      </n-empty>
    </div>

    <!-- 加载完成后：地图卡片 + 节点列表卡片同帧整体展示 -->
    <div v-else class="servers-container">
      <!-- 全球节点分布地图卡片 -->
      <WorldMap :servers="servers" @refresh="fetchServers" />

      <!-- 节点健康摘要 KPI 四联卡 -->
      <div class="servers-summary-grid">
        <div class="summary-kpi-card">
          <div class="summary-kpi-head">
            <span class="summary-kpi-label">{{ summaryLabels.total }}</span>
            <span class="summary-kpi-dot is-blue" aria-hidden="true"></span>
          </div>
          <div class="summary-kpi-val">{{ servers.length }}</div>
          <div class="summary-kpi-sub">{{ summaryLabels.online }} {{ onlineCount }} / {{ summaryLabels.offline }} {{ offlineCount }}</div>
        </div>

        <div class="summary-kpi-card">
          <div class="summary-kpi-head">
            <span class="summary-kpi-label">{{ summaryLabels.uptime }}</span>
            <span class="summary-kpi-dot is-emerald" aria-hidden="true"></span>
          </div>
          <div class="summary-kpi-val is-emerald">{{ onlinePercent }}%</div>
          <div class="summary-kpi-sub">{{ summaryLabels.liveStatus }}</div>
        </div>

        <div class="summary-kpi-card">
          <div class="summary-kpi-head">
            <span class="summary-kpi-label">{{ summaryLabels.regions }}</span>
            <span class="summary-kpi-dot is-teal" aria-hidden="true"></span>
          </div>
          <div class="summary-kpi-val">{{ regionOptions.length }}</div>
          <div class="summary-kpi-sub">{{ summaryLabels.globalCoverage }}</div>
        </div>

        <div class="summary-kpi-card">
          <div class="summary-kpi-head">
            <span class="summary-kpi-label">{{ summaryLabels.standardRate }}</span>
            <span class="summary-kpi-dot is-amber" aria-hidden="true"></span>
          </div>
          <div class="summary-kpi-val">{{ standardRateCount }}</div>
          <div class="summary-kpi-sub">{{ summaryLabels.protocols }}: {{ protocolOptions.length }}</div>
        </div>
      </div>

      <!-- 节点列表主卡片 -->
      <div class="servers-table-container">
        <!-- 顶部多维筛选与刷新工具栏 -->
        <div class="servers-toolbar">
          <div class="toolbar-left">
            <div class="server-filter-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                :aria-selected="statusFilter === 'all'"
                class="server-filter-btn"
                :class="{ 'is-active': statusFilter === 'all' }"
                @click="statusFilter = 'all'"
              >
                <span>{{ tString('app.common.all') }}</span>
                <span class="server-filter-count">{{ servers.length }}</span>
              </button>
              <button
                type="button"
                role="tab"
                :aria-selected="statusFilter === 'online'"
                class="server-filter-btn"
                :class="{ 'is-active': statusFilter === 'online' }"
                @click="statusFilter = 'online'"
              >
                <span>{{ tString('app.servers.online') }}</span>
                <span class="server-filter-count">{{ onlineCount }}</span>
              </button>
              <button
                type="button"
                role="tab"
                :aria-selected="statusFilter === 'offline'"
                class="server-filter-btn"
                :class="{ 'is-active': statusFilter === 'offline' }"
                @click="statusFilter = 'offline'"
              >
                <span>{{ tString('app.servers.offline') }}</span>
                <span class="server-filter-count">{{ offlineCount }}</span>
              </button>
            </div>

            <!-- 关键词搜索框 -->
            <div class="server-search-box">
              <svg class="search-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                v-model.trim="searchKeyword"
                type="text"
                class="server-search-input"
                :placeholder="summaryLabels.searchPlaceholder"
              />
              <button
                v-if="searchKeyword"
                type="button"
                class="search-clear-btn"
                @click="searchKeyword = ''"
                aria-label="Clear search"
              >
                ×
              </button>
            </div>
          </div>

          <div class="toolbar-right">
            <!-- 协议快速下拉筛选 -->
            <select v-if="protocolOptions.length > 1" v-model="protocolFilter" class="protocol-select" :aria-label="tString('app.servers.protocolType')">
              <option value="">{{ summaryLabels.allProtocols }}</option>
              <option v-for="proto in protocolOptions" :key="proto" :value="proto">
                {{ getServerTypeLabel(proto) }}
              </option>
            </select>

            <AppButton
              variant="secondary"
              size="sm"
              :loading="loading"
              @click="fetchServers"
            >
              <template #icon>
                <svg class="toolbar-refresh-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                  <path d="M3 3v5h5" />
                  <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
                  <path d="M16 16h5v5" />
                </svg>
              </template>
              {{ tString('app.common.refresh') }}
            </AppButton>
          </div>
        </div>

        <!-- 地区快速筛选胶囊条 -->
        <div v-if="regionOptions.length > 1" class="region-filter-bar">
          <button
            type="button"
            class="region-chip"
            :class="{ 'is-active': regionFilter === '' }"
            @click="regionFilter = ''"
          >
            <span>{{ tString('app.common.all') }}</span>
            <span class="region-chip-count">{{ servers.length }}</span>
          </button>
          <button
            v-for="reg in regionOptions"
            :key="reg.code"
            type="button"
            class="region-chip"
            :class="{ 'is-active': regionFilter === reg.code }"
            @click="regionFilter = regionFilter === reg.code ? '' : reg.code"
          >
            <img :src="`/flags/${reg.code.toLowerCase()}.svg`" :alt="reg.name" class="region-chip-flag" @error="(e: Event) => { const t = e.target as HTMLImageElement; if (t) t.src = '/flags/un.svg' }" />
            <span>{{ reg.name }}</span>
            <span class="region-chip-count">{{ reg.count }}</span>
          </button>
        </div>

        <!-- 筛选为空时的轻提示 -->
        <div v-if="filteredServers.length === 0" class="filtered-empty">
          <n-empty :description="tString('app.servers.empty')" />
        </div>

        <template v-else>
          <!-- 移动端节点卡片列表 -->
          <div class="mobile-server-list">
            <div
              v-for="server in filteredServers"
              :key="`mobile-${server.type}-${server.id}`"
              class="mobile-server-item"
            >
              <!-- 头部：国旗 + 名称 + 状态胶囊 -->
              <div class="mobile-server-header">
                <img
                  :src="`/flags/${getCountryInfo(server.name).code.toLowerCase()}.svg`"
                  :alt="getCountryInfo(server.name).name"
                  class="mobile-server-flag"
                  @error="(e: Event) => { const target = e.target as HTMLImageElement; if (target) target.src = '/flags/un.svg' }"
                  @contextmenu.prevent
                  draggable="false"
                />
                <div class="mobile-server-name">{{ server.name }}</div>
                <span
                  class="status-pill"
                  :class="isServerOnline(server) ? 'is-online' : 'is-offline'"
                >
                  <span class="status-pill-dot"></span>
                  <span>{{ isServerOnline(server) ? tString('app.servers.online') : tString('app.servers.offline') }}</span>
                </span>
              </div>

              <!-- 规格参数条 -->
              <div class="mobile-server-specs">
                <div class="mobile-spec-cell">
                  <span class="mobile-spec-label">{{ tString('app.servers.protocolType') }}</span>
                  <span class="protocol-pill" :style="getProtocolTagStyle(server.type)">
                    {{ getServerTypeLabel(server.type) }}
                  </span>
                </div>
                <div class="mobile-spec-cell">
                  <span class="mobile-spec-label">{{ tString('app.servers.trafficRate') }}</span>
                  <span
                    class="rate-pill"
                    :class="getNumericRate(server.rate) > 1 ? 'is-high' : 'is-normal'"
                  >
                    {{ formatServerRate(server.rate) }}
                  </span>
                </div>
              </div>

              <!-- 服务器地址 -->
              <div
                v-if="!$isXboard && config.FEATURES?.SERVERS_SHOW_ADDRESS_COLUMN !== false"
                class="mobile-server-address"
              >
                <span class="mobile-spec-label">{{ tString('app.servers.serverAddress') }}</span>
                <code class="server-address-code">{{ server.host }}:{{ server.port }}</code>
              </div>

              <!-- 解锁信息区域 -->
              <div v-if="separateTags(server.tags).unlockTags.length > 0" class="mobile-server-unlock">
                <div class="mobile-spec-label">{{ tString('app.servers.mediaUnlock') }}</div>
                <div class="mobile-unlock-icons">
                  <div
                    v-for="tag in separateTags(server.tags).unlockTags"
                    :key="tag"
                    class="mobile-streaming-icon"
                  >
                    <template v-if="getStreamingIconConfig(parseUnlockTag(tag).service).url">
                      <img
                        :src="getStreamingIconConfig(parseUnlockTag(tag).service).url"
                        :alt="parseUnlockTag(tag).service"
                        :title="formatUnlockTooltip(parseUnlockTag(tag))"
                        :style="{
                          height: '20px',
                          width: 'auto',
                          maxWidth: '64px',
                          borderRadius: '4px',
                          objectFit: 'contain',
                          border: isUnlockRestricted(parseUnlockTag(tag)) ? '1.5px solid #d97706' : 'none',
                          transition: 'transform 0.2s ease',
                          cursor: 'pointer',
                          userSelect: 'none'
                        }"
                        draggable="false"
                        @error="handleMobileIconError"
                        @mouseenter="handleMobileIconHover"
                        @mouseleave="handleMobileIconLeave"
                        @contextmenu.prevent
                      />
                      <div
                        v-if="isUnlockRestricted(parseUnlockTag(tag))"
                        class="unlock-warn-badge"
                      >!</div>
                    </template>
                    <span
                      v-else
                      class="unlock-text-pill"
                      :class="{ 'is-warning': isUnlockRestricted(parseUnlockTag(tag)) }"
                      :title="formatUnlockTooltip(parseUnlockTag(tag))"
                    >
                      {{ parseUnlockTag(tag).displayLabel }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- 操作按钮 -->
              <div v-if="!$isXboard" class="mobile-server-footer">
                <AppButton variant="soft" size="sm" block @click="showQRCode(server)">
                  <template #icon>
                    <svg class="qr-btn-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <rect x="3" y="3" width="7" height="7" rx="1" />
                      <rect x="14" y="3" width="7" height="7" rx="1" />
                      <rect x="3" y="14" width="7" height="7" rx="1" />
                      <path d="M14 14h3v3h-3zM17 17h4M17 21h4M14 21h1" />
                    </svg>
                  </template>
                  {{ tString('app.servers.viewQr') }}
                </AppButton>
              </div>
            </div>
          </div>

          <!-- 桌面端表格（移动端隐藏） -->
          <n-data-table
            :columns="columns"
            :data="filteredServers"
            :loading="loading"
            :pagination="pagination"
            :row-key="(row: Server) => `${row.type}-${row.id}`"
            :bordered="false"
            size="medium"
            :scroll-x="860"
            class="servers-data-table desktop-table"
          />
        </template>
      </div>
    </div>

    <!-- 二维码模态框 -->
    <DesktopModal
      :show="showQRModal"
      @update:show="showQRModal = $event"
      :title="tString('app.servers.nodeQrTitle')"
      :show-close-button="true"
      width="420px"
      max-width="calc(100vw - 32px)"
    >
      <div class="qr-modal-content">
        <div v-if="selectedServer" class="qr-server-meta">
          <img
            :src="`/flags/${getCountryInfo(selectedServer.name).code.toLowerCase()}.svg`"
            :alt="getCountryInfo(selectedServer.name).name"
            class="qr-server-flag"
            @error="(e: Event) => { const target = e.target as HTMLImageElement; if (target) target.src = '/flags/un.svg' }"
          />
          <span class="qr-server-name">{{ selectedServer.name }}</span>
        </div>
        <div class="qr-code-container">
          <div ref="qrCodeRef" class="qr-code"></div>
        </div>
      </div>

      <template #footer>
        <div class="qr-actions">
          <AppButton variant="secondary" size="md" @click="showQRModal = false">
            {{ tString('app.common.close') }}
          </AppButton>
          <AppButton variant="primary" size="md" @click="copySubscriptionLink">
            {{ tString('app.common.copyLink') }}
          </AppButton>
        </div>
      </template>
    </DesktopModal>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, h, nextTick, computed } from 'vue'
import {
  NSpin,
  NResult,
  NEmpty,
  NDataTable
} from 'naive-ui'
import { useMessage } from '@/composables/useToast'
import type { DataTableColumns } from 'naive-ui'
import { apiClient, type Server } from '../api/client'
import { isXboardBackend } from '@/utils/configLoader'
import QRCode from 'qrcode'
import DesktopModal from '../components/DesktopModal.vue'
import WorldMap from '../components/WorldMap.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { useGlobalI18n } from '@/i18n'

const { tString, currentLocale } = useGlobalI18n()

// 获取配置
const config = (window as any).V2BOARD_CONFIG || {}
const isXboard = isXboardBackend(config)

// 响应式数据
const servers = ref<Server[]>([])
const loading = ref(true)
const error = ref('')
const statusFilter = ref<'all' | 'online' | 'offline'>('all')
const searchKeyword = ref('')
const regionFilter = ref('')
const protocolFilter = ref('')
const message = useMessage()

const summaryLabels = computed(() => {
  const isEn = currentLocale.value === 'en-US'
  return isEn
    ? {
        total: 'Total Nodes',
        online: 'Online',
        offline: 'Offline',
        uptime: 'Availability',
        liveStatus: 'Live Health Check',
        regions: 'Regions',
        globalCoverage: 'Global Locations',
        standardRate: '1x Rate Nodes',
        protocols: 'Protocols',
        searchPlaceholder: 'Search node or tag...',
        allProtocols: 'All Protocols'
      }
    : {
        total: '可用节点总数',
        online: '在线',
        offline: '离线',
        uptime: '实时在线率',
        liveStatus: '星轨节点实时巡检',
        regions: '覆盖国家/地区',
        globalCoverage: '多地区低延迟专线',
        standardRate: '1x 标准倍率节点',
        protocols: '支持协议数',
        searchPlaceholder: '搜索节点名称、地区或解锁...',
        allProtocols: '全部协议'
      }
})

// 节点统计与多维筛选
const onlineCount = computed(() => servers.value.filter(isServerOnline).length)
const offlineCount = computed(() => servers.value.length - onlineCount.value)
const onlinePercent = computed(() => {
  if (servers.value.length === 0) return 0
  return Math.round((onlineCount.value / servers.value.length) * 100)
})
const standardRateCount = computed(() =>
  servers.value.filter(s => getNumericRate(s.rate) <= 1).length
)

const protocolOptions = computed(() => {
  const set = new Set<string>()
  servers.value.forEach(s => {
    if (s.type) set.add(s.type)
  })
  return Array.from(set)
})

const regionOptions = computed(() => {
  const map = new Map<string, { code: string; name: string; count: number }>()
  servers.value.forEach(s => {
    const info = getCountryInfo(s.name)
    const prev = map.get(info.code)
    if (prev) {
      prev.count++
    } else {
      map.set(info.code, { code: info.code, name: info.name, count: 1 })
    }
  })
  return Array.from(map.values()).sort((a, b) => b.count - a.count)
})

const filteredServers = computed(() => {
  return servers.value.filter(server => {
    if (statusFilter.value === 'online' && !isServerOnline(server)) return false
    if (statusFilter.value === 'offline' && isServerOnline(server)) return false
    if (protocolFilter.value && server.type !== protocolFilter.value) return false
    if (regionFilter.value && getCountryInfo(server.name).code !== regionFilter.value) return false
    if (searchKeyword.value) {
      const q = searchKeyword.value.toLowerCase()
      const nameMatch = server.name.toLowerCase().includes(q)
      const tagMatch = Array.isArray(server.tags) && server.tags.some(t => String(t).toLowerCase().includes(q))
      const countryMatch = getCountryInfo(server.name).name.toLowerCase().includes(q)
      if (!nameMatch && !tagMatch && !countryMatch) return false
    }
    return true
  })
})

// 节点倍率解析与格式化（兼容后端字符串如 "0.50" / "1.00" 及 0 倍率）
const getNumericRate = (rate: number | string | null | undefined): number => {
  if (rate === null || rate === undefined || rate === '') return 1
  const parsed = Number(rate)
  return Number.isFinite(parsed) ? parsed : 1
}

const formatServerRate = (rate: number | string | null | undefined): string => {
  const num = getNumericRate(rate)
  // 去掉无意义的尾随零：0.50 -> 0.5x，1.00 -> 1x，1.50 -> 1.5x
  const formatted = Number.isInteger(num) ? String(num) : String(parseFloat(num.toFixed(2)))
  return `${formatted}x`
}

// 低饱和度协议标签样式
const getProtocolTagStyle = (type: string) => {
  const palette: Record<string, { bg: string; color: string; border: string }> = {
    shadowsocks: { bg: 'rgba(37, 99, 235, 0.08)', color: '#2563eb', border: 'rgba(37, 99, 235, 0.18)' },
    vmess: { bg: 'rgba(41, 135, 115, 0.1)', color: '#1f6b5b', border: 'rgba(41, 135, 115, 0.22)' },
    trojan: { bg: 'rgba(124, 58, 237, 0.08)', color: '#6d28d9', border: 'rgba(124, 58, 237, 0.18)' },
    hysteria: { bg: 'rgba(219, 39, 119, 0.08)', color: '#be185d', border: 'rgba(219, 39, 119, 0.18)' },
    vless: { bg: 'rgba(217, 119, 6, 0.09)', color: '#b45309', border: 'rgba(217, 119, 6, 0.2)' },
    anytls: { bg: 'rgba(14, 116, 144, 0.09)', color: '#0e7490', border: 'rgba(14, 116, 144, 0.2)' }
  }
  const token = palette[type?.toLowerCase()] || {
    bg: 'rgba(100, 116, 139, 0.09)',
    color: '#475569',
    border: 'rgba(100, 116, 139, 0.18)'
  }
  return {
    backgroundColor: token.bg,
    color: token.color,
    borderColor: token.border
  }
}

// 二维码相关
const showQRModal = ref(false)
const selectedServer = ref<Server | null>(null)
const qrCodeRef = ref<HTMLElement | null>(null)



// 分页配置
const pagination = {
  pageSize: 100,
  showSizePicker: true,
  pageSizes: [20, 50, 100, 200, 500],
  showQuickJumper: true
}

// 基础表格列定义（不包含地址列，响应式支持语言切换）
const baseColumns = computed<DataTableColumns<Server>>(() => [
  {
    title: tString('app.servers.colStatus'),
    key: 'status',
    width: 96,
    align: 'center',
    render: (row) => {
      const isOnline = isServerOnline(row)
      return h('span', {
        class: `status-pill ${isOnline ? 'is-online' : 'is-offline'}`
      }, [
        h('span', { class: 'status-pill-dot' }),
        h('span', isOnline ? tString('app.servers.online') : tString('app.servers.offline'))
      ])
    }
  },
  {
    title: tString('app.servers.colName'),
    key: 'name',
    minWidth: 190,
    ellipsis: {
      tooltip: true
    },
    render: (row) => {
      const countryInfo = getCountryInfo(row.name)
      return h('div', { class: 'server-name-cell' }, [
        h('img', {
          src: `/flags/${countryInfo.code.toLowerCase()}.svg`,
          alt: countryInfo.name,
          draggable: false,
          class: 'server-flag-img',
          onError: (e: Event) => {
            const target = e.target as HTMLImageElement
            target.src = '/flags/un.svg'
          },
          onContextmenu: (e: Event) => {
            e.preventDefault()
          }
        }),
        h('span', { class: 'server-name-text' }, row.name)
      ])
    }
  },
  {
    title: tString('app.servers.colType'),
    key: 'type',
    width: 112,
    align: 'center',
    render: (row) => {
      return h('span', {
        class: 'protocol-pill',
        style: getProtocolTagStyle(row.type)
      }, getServerTypeLabel(row.type))
    }
  }
])

// 地址列定义
const addressColumn = computed(() => ({
  title: tString('app.servers.colAddress'),
  key: 'address',
  minWidth: 170,
  ellipsis: {
    tooltip: true
  },
  render: (row: Server) => h('code', {
    class: 'server-address-code'
  }, `${row.host}:${row.port}`)
}))

// 其他列定义（倍率、解锁、操作）
const otherColumns = computed<DataTableColumns<Server>>(() => [
  {
    title: tString('app.servers.colRate'),
    key: 'rate',
    width: 96,
    align: 'center',
    render: (row) => h('span', {
      class: `rate-pill ${getNumericRate(row.rate) > 1 ? 'is-high' : 'is-normal'}`
    }, formatServerRate(row.rate))
  },
  {
    title: tString('app.servers.mediaUnlock'),
    key: 'unlock',
    minWidth: 200,
    align: 'center',
    titleAlign: 'center',
    render: (row) => {
      // 从真实的tags数据中提取解锁标签
      const { unlockTags } = separateTags(row.tags)

      if (unlockTags.length === 0) {
        return h('span', { class: 'unlock-empty-text' }, tString('app.servers.none'))
      }

      return h('div', {
        style: {
          display: 'flex',
          gap: '8px',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '2px 0'
        }
      },
        unlockTags.map((tag: string) => {
          const parsed = parseUnlockTag(tag)
          const restricted = isUnlockRestricted(parsed)
          const iconConfig = getStreamingIconConfig(parsed.service)

          // 无内置图标的自定义解锁标签（如 TikTok / ChatGPT / 流媒体解锁）渲染为清爽胶囊
          if (!iconConfig.url) {
            return h('span', {
              class: `unlock-text-pill ${restricted ? 'is-warning' : ''}`,
              title: formatUnlockTooltip(parsed)
            }, parsed.displayLabel)
          }

          return h('div', {
            class: 'streaming-icon-wrapper',
            style: {
              position: 'relative',
              display: 'inline-flex',
              justifyContent: 'center',
              alignItems: 'center',
              cursor: 'pointer'
            },
            title: formatUnlockTooltip(parsed)
          }, [
            h('img', {
              src: iconConfig.url,
              alt: parsed.service,
              draggable: false,
              style: {
                height: '22px',
                width: 'auto',
                maxWidth: '68px',
                borderRadius: '4px',
                objectFit: 'contain',
                filter: 'none',
                border: restricted ? '1.5px solid #d97706' : 'none',
                transition: 'transform 0.2s ease',
                cursor: 'pointer',
                userSelect: 'none'
              },
              onMouseenter: (e: Event) => {
                const target = e.target as HTMLImageElement
                target.style.transform = 'scale(1.08)'
              },
              onMouseleave: (e: Event) => {
                const target = e.target as HTMLImageElement
                target.style.transform = 'scale(1)'
              },
              onContextmenu: (e: Event) => {
                e.preventDefault()
              },
              onError: (e: Event) => {
                const target = e.target as HTMLImageElement
                target.style.display = 'none'
                const parent = target.parentElement
                if (parent && !parent.querySelector('.unlock-text-pill')) {
                  const pill = document.createElement('span')
                  pill.className = 'unlock-text-pill'
                  pill.textContent = parsed.displayLabel
                  parent.appendChild(pill)
                }
              }
            }),
            restricted ? h('div', {
              class: 'unlock-warn-badge'
            }, '!') : null
          ])
        })
      )
    }
  },
  {
    title: tString('app.servers.colActions'),
    key: 'qrcode',
    width: 80,
    align: 'center',
    titleAlign: 'center',
    render: (row) => h('div', {
      style: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%'
      }
    }, [
      h('button', {
        type: 'button',
        class: 'table-qr-btn',
        title: tString('app.servers.viewQr'),
        'aria-label': tString('app.servers.viewQr'),
        onClick: () => showQRCode(row)
      }, [
        h('svg', {
          width: '15',
          height: '15',
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': '1.8',
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round'
        }, [
          h('rect', { x: '3', y: '3', width: '7', height: '7', rx: '1' }),
          h('rect', { x: '14', y: '3', width: '7', height: '7', rx: '1' }),
          h('rect', { x: '3', y: '14', width: '7', height: '7', rx: '1' }),
          h('path', { d: 'M14 14h3v3h-3zM17 17h4M17 21h4M14 21h1' })
        ])
      ])
    ])
  }
])

// 动态表格列定义 - 根据配置与后端类型决定是否显示地址列/二维码列
const columns = computed<DataTableColumns<Server>>(() => {
  const showAddressColumn = !isXboard && config.FEATURES?.SERVERS_SHOW_ADDRESS_COLUMN !== false
  const tailColumns = isXboard
    ? otherColumns.value.filter(col => (col as any).key !== 'qrcode')
    : otherColumns.value

  if (showAddressColumn) {
    // 插入地址列到类型列之后
    return [
      ...baseColumns.value,
      addressColumn.value,
      ...tailColumns
    ]
  } else {
    // 不显示地址列
    return [
      ...baseColumns.value,
      ...tailColumns
    ]
  }
})

// 行样式函数
const getRowClassName = (row: Server) => {
  return isServerOnline(row) ? 'server-row-online' : 'server-row-offline'
}

// 获取服务器列表
const fetchServers = async () => {
  loading.value = true
  error.value = ''

  try {
    servers.value = await apiClient.getServers()
  } catch (err: any) {
    error.value = err.response?.data?.message || '获取节点列表失败'
  } finally {
    loading.value = false
  }
}

// 判断服务器是否在线
const isServerOnline = (server: Server): boolean => {
  // 优先使用后端计算的 is_online 字段
  if (server.is_online !== undefined) {
    return server.is_online === 1
  }

  // 备用逻辑：如果没有 is_online 字段，使用 last_check_at 判断
  if (!server.last_check_at) return false
  const lastCheck = new Date(server.last_check_at * 1000) // 后端返回的是时间戳（秒）
  const now = new Date()
  const diffSeconds = (now.getTime() - lastCheck.getTime()) / 1000
  return diffSeconds <= 300 // 5分钟内检查过的认为在线，与后端逻辑一致
}

// 常见机房城市/地区别名映射到所属国家（同时支持大小写不敏感英文名与词边界代码）
const cityAndAliasCountryMap: Array<{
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

// 获取国家信息
const getCountryInfo = (serverName: string) => {
  const countryMap: Record<string, { name: string; code: string }> = {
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
    // 新增缺失的国家
    'Uzbekistan': { name: '乌兹别克斯坦', code: 'UZ' },
    '乌兹别克斯坦': { name: '乌兹别克斯坦', code: 'UZ' },
    'Turkmenistan': { name: '土库曼斯坦', code: 'TM' },
    '土库曼斯坦': { name: '土库曼斯坦', code: 'TM' },
    'Tajikistan': { name: '塔吉克斯坦', code: 'TJ' },
    '塔吉克斯坦': { name: '塔吉克斯坦', code: 'TJ' },
    'Bhutan': { name: '不丹', code: 'BT' },
    '不丹': { name: '不丹', code: 'BT' }
  }

  for (const [key, value] of Object.entries(countryMap)) {
    if (serverName.includes(key)) {
      return value
    }
  }

  // 匹配常见机房城市名、英文名与旗帜 Emoji
  const lowerName = serverName.toLowerCase()
  for (const entry of cityAndAliasCountryMap) {
    if (entry.keywords.some(keyword => lowerName.includes(keyword.toLowerCase()))) {
      return entry.info
    }
  }

  // 匹配独立词边界的地区/机场缩写（如 US、US01、SJC、LAX，避免误匹配协议词内字母）
  const tokens = serverName.toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean)
  for (const entry of cityAndAliasCountryMap) {
    if (!entry.codes) continue
    const matched = entry.codes.some(code =>
      tokens.some(token =>
        token === code ||
        (token.startsWith(code) && /^\d+$/.test(token.slice(code.length))) ||
        (token.endsWith(code) && /^\d+$/.test(token.slice(0, -code.length)))
      )
    )
    if (matched) {
      return entry.info
    }
  }

  return { name: '未知', code: 'UN' }
}



// 获取服务器类型标签
const getServerTypeLabel = (type: string): string => {
  const typeMap: Record<string, string> = {
    'shadowsocks': 'SS',
    'vmess': 'VMess',
    'trojan': 'Trojan',
    'hysteria': 'Hysteria',
    'vless': 'VLESS',
    'tuic': 'TUIC',
    'anytls': 'AnyTLS'
  }
  return typeMap[type] || type.toUpperCase()
}

// 获取协议类型颜色
const getTypeColor = (type: string): string => {
  const typeColors: Record<string, string> = {
    'shadowsocks': '#1890ff',
    'vmess': '#52c41a',
    'trojan': '#722ed1',
    'hysteria': '#eb2f96',
    'vless': '#fa8c16',
    'tuic': '#13c2c2',
    'anytls': '#f759ab'
  }
  return typeColors[type] || '#1890ff'
}

// 标准化后端 tags 字段（兼容数组、JSON 字符串、逗号分隔字符串）
const normalizeServerTags = (tags: unknown): string[] => {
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
        // 非法 JSON 时按分隔符拆分
      }
    }
    return trimmed.split(/[,，|]/).map(item => item.trim()).filter(Boolean)
  }
  return []
}

// 流媒体解锁关键词（兼容 v2board-theme-NexGen / NexGen-metronic 及常见后台标签格式）
const unlockKeywordPatterns = [
  /解锁/i,
  /流媒体/i,
  /netflix/i,
  /\bnf\b/i,
  /disney/i,
  /youtube/i,
  /\bytb\b/i,
  /openai/i,
  /chatgpt/i,
  /\bgpt\b/i,
  /claude/i,
  /gemini/i,
  /bahamut/i,
  /巴哈/i,
  /discovery/i,
  /paramount/i,
  /tiktok/i,
  /spotify/i,
  /hbo/i,
  /hulu/i,
  /abema/i,
  /dazn/i,
  /tvb/i,
  /bili/i
]

// 分离标签：将 tags 分为普通标签和流媒体解锁标签
const separateTags = (tags: unknown): { normalTags: string[], unlockTags: string[] } => {
  const list = normalizeServerTags(tags)
  if (list.length === 0) {
    return { normalTags: [], unlockTags: [] }
  }

  const normalTags: string[] = []
  const unlockTags: string[] = []

  list.forEach(tag => {
    const isUnlockTag = unlockKeywordPatterns.some(pattern => pattern.test(tag))
    if (isUnlockTag) {
      unlockTags.push(tag)
    } else {
      normalTags.push(tag)
    }
  })

  return { normalTags, unlockTags }
}

// 获取流媒体图标配置（对应 public/icons/streaming 下的现有资源）
const getStreamingIconConfig = (service: string) => {
  const serviceConfigs: Record<string, { url: string }> = {
    'Netflix': { url: '/icons/streaming/netflix.png' },
    'Disney+': { url: '/icons/streaming/Disney.svg' },
    'Disney': { url: '/icons/streaming/Disney.svg' },
    'YouTube': { url: '/icons/streaming/youtube.png' },
    'OpenAI': { url: '/icons/streaming/OpenAI.png' },
    'Gemini': { url: '/icons/streaming/Gemini.svg' },
    'TikTok': { url: '/icons/streaming/TikTok.svg' },
    'Bahamut': { url: '/icons/streaming/Bahamut.png' },
    'Discovery+': { url: '/icons/streaming/Discovery.svg' },
    'Discovery': { url: '/icons/streaming/Discovery.svg' },
    'Paramount+': { url: '/icons/streaming/Paramount.png' },
    'Paramount': { url: '/icons/streaming/Paramount.png' }
  }

  return serviceConfigs[service] || { url: '' }
}

interface ParsedUnlockTag {
  service: string
  status: string
  region: string | null
  displayLabel: string
}

// 解析解锁标签（同时兼容 "Netflix:Yes(HK)"、"Netflix解锁(US)"、"Gemini (USA)"、"TikTok (US)" 等多种格式）
const parseUnlockTag = (rawTag: string): ParsedUnlockTag => {
  const tag = rawTag.trim()
  const lower = tag.toLowerCase()

  let service = ''
  if (lower.includes('netflix') || /\bnf\b/.test(lower)) {
    service = 'Netflix'
  } else if (lower.includes('disney')) {
    service = 'Disney+'
  } else if (lower.includes('youtube') || /\bytb\b/.test(lower)) {
    service = 'YouTube'
  } else if (lower.includes('openai') || lower.includes('chatgpt') || /\bgpt\b/.test(lower)) {
    service = 'OpenAI'
  } else if (lower.includes('gemini')) {
    service = 'Gemini'
  } else if (lower.includes('tiktok')) {
    service = 'TikTok'
  } else if (lower.includes('bahamut') || tag.includes('巴哈')) {
    service = 'Bahamut'
  } else if (lower.includes('discovery')) {
    service = 'Discovery+'
  } else if (lower.includes('paramount')) {
    service = 'Paramount+'
  } else {
    const colonPrefix = tag.includes(':') ? tag.split(':')[0] : tag
    service = colonPrefix.replace(/解锁.*$/, '').replace(/\s*\([^)]*\)\s*$/, '').trim() || tag
  }

  const regionMatch = tag.match(/\(([^)]+)\)/)
  const region = regionMatch ? regionMatch[1] : null

  let status = 'Yes'
  const colonMatch = tag.match(/^[^:]+:(.+)$/)
  if (colonMatch) {
    const rawStatus = colonMatch[1].replace(/\([^)]+\)$/, '').trim()
    status = rawStatus || 'Yes'
  } else if (tag.includes('不可用') || /\bno\b/i.test(tag)) {
    status = 'No'
  }

  const displayLabel = region ? `${service} (${region})` : (tag.includes(':') ? service : tag)
  return { service, status, region, displayLabel }
}

const isUnlockRestricted = (parsed: ParsedUnlockTag): boolean => {
  const isNo = parsed.status.toLowerCase().includes('no') || parsed.status.includes('不可用')
  return ((parsed.region === 'CN') || (isNo && Boolean(parsed.region))) && parsed.service !== 'YouTube'
}

const formatUnlockTooltip = (parsed: ParsedUnlockTag): string => {
  const regionPart = parsed.region ? ` (${parsed.region})` : ''
  return `${parsed.service}: ${parsed.status}${regionPart}`
}

// 移动端图标加载失败处理
const handleMobileIconError = (event: Event) => {
  const target = event.target as HTMLImageElement
  target.style.display = 'none'
  const parent = target.parentElement
  if (parent && !parent.querySelector('.unlock-text-pill')) {
    const pill = document.createElement('span')
    pill.className = 'unlock-text-pill'
    pill.textContent = target.alt || ''
    parent.appendChild(pill)
  }
}

// 处理移动端图标悬停效果
const handleMobileIconHover = (event: Event) => {
  const img = event.target as HTMLImageElement
  img.style.transform = 'scale(1.1)'
  img.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)'
}

const handleMobileIconLeave = (event: Event) => {
  const img = event.target as HTMLImageElement
  img.style.transform = 'scale(1)'
  img.style.boxShadow = 'none'
}

// 复制服务器信息 (已删除)
// const copyServerInfo = (server: Server) => {
//   const info = `节点: ${server.name}\n类型: ${getServerTypeLabel(server.type)}\n地址: ${server.host}:${server.port}\n倍率: ${server.rate || 1}x`
//   navigator.clipboard.writeText(info).then(() => {
//     message.success('节点信息已复制到剪贴板')
//   }).catch(() => {
//     message.error('复制失败')
//   })
// }

// 连接到服务器 (已删除)
// const connectToServer = (server: Server) => {
//   if (!isServerOnline(server)) {
//     message.warning('该节点当前离线，无法连接')
//     return
//   }

//   // 这里可以添加实际的连接逻辑
//   // 比如生成订阅链接、打开客户端等
//   message.info(`正在连接到 ${server.name}...`)

//   // 示例：复制连接信息
//   const connectionInfo = `${server.type}://${server.host}:${server.port}`
//   navigator.clipboard.writeText(connectionInfo).then(() => {
//     message.success('连接信息已复制到剪贴板')
//   }).catch(() => {
//     message.error('复制失败')
//   })
// }

// 显示二维码
const showQRCode = async (server: Server) => {
  selectedServer.value = server
  showQRModal.value = true

  // 等待模态框渲染完成后生成二维码
  await nextTick()
  generateQRCode(server)
}

// 生成二维码
const generateQRCode = async (server: Server) => {
  if (!qrCodeRef.value) return

  // 清空之前的二维码
  qrCodeRef.value.innerHTML = ''

  try {
    // 生成订阅链接
    const subscriptionLink = generateSubscriptionLink(server)
    console.log('生成的订阅链接:', subscriptionLink)

    // 使用 QRCode 库生成二维码图片
    // 使用 QRCode 库生成二维码图片
    const qrCodeDataUrl = await QRCode.toDataURL(subscriptionLink, {
      width: 200,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      },
      errorCorrectionLevel: 'M'
    })

    // 创建图片元素显示二维码
    const img = document.createElement('img')
    img.src = qrCodeDataUrl
    img.alt = '节点二维码'
    img.style.cssText = `
      width: 200px;
      height: 200px;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    `
    qrCodeRef.value.appendChild(img)
  } catch (error) {
    // 如果生成失败，显示错误信息
    const errorDiv = document.createElement('div')
    errorDiv.style.cssText = `
      width: 200px;
      height: 200px;
      background: #f5f5f5;
      border: 2px dashed #ddd;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      color: #999;
      border-radius: 8px;
    `
    errorDiv.textContent = '二维码生成失败'
    qrCodeRef.value.appendChild(errorDiv)
  }
}

// UTF-8 安全的 Base64 编码函数
const utf8ToBase64 = (str: string): string => {
  try {
    // 使用 TextEncoder 将 UTF-8 字符串转换为字节数组
    const encoder = new TextEncoder()
    const bytes = encoder.encode(str)

    // 将字节数组转换为二进制字符串
    let binary = ''
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i])
    }

    // 使用 btoa 进行 Base64 编码
    return btoa(binary)
  } catch (error) {
    console.error('Base64 编码失败:', error)
    // 降级方案：移除非 ASCII 字符后编码
    const asciiStr = str.replace(/[^\x00-\x7F]/g, '')
    return btoa(asciiStr)
  }
}

// 生成订阅链接
const generateSubscriptionLink = (server: Server): string => {
  // 根据服务器类型生成不同格式的订阅链接
  // 这里是示例格式，实际需要根据后端API和具体协议调整

  const baseInfo = `${server.host}:${server.port}`

  switch (server.type) {
    case 'shadowsocks':
      // shadowsocks://method:password@server:port#name
      return `ss://${baseInfo}#${encodeURIComponent(server.name)}`

    case 'vmess':
      // vmess://base64(json)
      const vmessConfig = {
        v: '2',
        ps: server.name,
        add: server.host,
        port: server.port,
        id: 'uuid-placeholder',
        aid: '0',
        net: 'tcp',
        type: 'none',
        host: '',
        path: '',
        tls: ''
      }
      // 使用 UTF-8 安全的 Base64 编码
      return `vmess://${utf8ToBase64(JSON.stringify(vmessConfig))}`

    case 'trojan':
      // trojan://password@server:port#name
      return `trojan://password-placeholder@${baseInfo}#${encodeURIComponent(server.name)}`

    case 'hysteria':
      // hysteria://server:port?auth=password&upmbps=100&downmbps=100#name
      return `hysteria://${baseInfo}?auth=password-placeholder&upmbps=100&downmbps=100#${encodeURIComponent(server.name)}`

    case 'vless':
      // vless://uuid@server:port?type=tcp&security=none#name
      return `vless://uuid-placeholder@${baseInfo}?type=tcp&security=none#${encodeURIComponent(server.name)}`

    default:
      // 通用格式
      return `${server.type}://${baseInfo}#${encodeURIComponent(server.name)}`
  }
}

// 复制订阅链接
const copySubscriptionLink = () => {
  if (!selectedServer.value) return

  const link = generateSubscriptionLink(selectedServer.value)
  navigator.clipboard.writeText(link).then(() => {
    message.success('订阅链接已复制到剪贴板')
  }).catch(() => {
    message.error('复制失败')
  })
}



// 页面挂载时获取数据
onMounted(() => {
  fetchServers()
})
</script>

<style scoped>
.servers-page {
  width: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
  background: transparent;
  padding: 0;
}

.servers-container {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

/* 加载/错误/空态：严格在内容区水平垂直居中 */
.loading-container,
.error-container,
.empty-container {
  flex: 1;
  width: 100%;
  min-height: 280px;
  display: flex;
  justify-content: center;
  align-items: center;
  background: transparent;
}

/* 节点健康摘要 KPI 四联卡 */
.servers-summary-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 18px;
}

.summary-kpi-card {
  background: rgba(255, 255, 255, 0.90);
  border: 1px solid rgba(15, 23, 42, 0.06);
  border-radius: 16px;
  padding: 16px 18px;
  box-shadow: 0 8px 24px -18px rgba(15, 23, 42, 0.12);
}

.summary-kpi-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.summary-kpi-label {
  font-size: 12.5px;
  font-weight: 500;
  color: #64748b;
}

.summary-kpi-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.summary-kpi-dot.is-blue { background: #0284c7; box-shadow: 0 0 8px rgba(2, 132, 199, 0.45); }
.summary-kpi-dot.is-emerald { background: #10b981; box-shadow: 0 0 8px rgba(16, 185, 129, 0.45); }
.summary-kpi-dot.is-teal { background: #0d9488; box-shadow: 0 0 8px rgba(13, 148, 136, 0.45); }
.summary-kpi-dot.is-amber { background: #f59e0b; box-shadow: 0 0 8px rgba(245, 158, 11, 0.45); }

.summary-kpi-val {
  font-size: 26px;
  font-weight: 750;
  line-height: 1.15;
  color: #0f172a;
  font-variant-numeric: tabular-nums;
  margin-bottom: 4px;
}

.summary-kpi-val.is-emerald {
  color: #059669;
}

.summary-kpi-sub {
  font-size: 12px;
  color: #64748b;
}

/* 节点列表主卡片 */
.servers-table-container {
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.06);
  border-radius: 16px;
  box-shadow:
    0 1px 3px rgba(15, 23, 42, 0.04),
    0 6px 18px rgba(15, 23, 42, 0.04);
  overflow: hidden;
}

/* 顶部筛选与操作工具栏 */
.servers-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 20px;
  border-bottom: 1px solid rgba(15, 23, 42, 0.06);
  background: #ffffff;
  flex-wrap: wrap;
}

.toolbar-left,
.toolbar-right {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.server-search-box {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.search-ico {
  position: absolute;
  left: 11px;
  width: 14px;
  height: 14px;
  color: #94a3b8;
  pointer-events: none;
}

.server-search-input {
  width: 220px;
  height: 34px;
  padding: 0 28px 0 32px;
  border-radius: 10px;
  border: 1px solid rgba(15, 23, 42, 0.10);
  background: #f5f7fb;
  color: #0f172a;
  font-size: 13px;
  outline: none;
  transition: border-color 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease;
}

.server-search-input:focus {
  background: #ffffff;
  border-color: #0284c7;
  box-shadow: 0 0 0 3px rgba(2, 132, 199, 0.14);
}

.search-clear-btn {
  position: absolute;
  right: 8px;
  border: none;
  background: transparent;
  color: #94a3b8;
  font-size: 15px;
  line-height: 1;
  cursor: pointer;
  padding: 2px 4px;
}

.protocol-select {
  height: 34px;
  padding: 0 10px;
  border-radius: 10px;
  border: 1px solid rgba(15, 23, 42, 0.10);
  background: #f5f7fb;
  color: #334155;
  font-size: 12.5px;
  font-weight: 500;
  outline: none;
  cursor: pointer;
}

.region-filter-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: #f8fafc;
  border-bottom: 1px solid rgba(15, 23, 42, 0.05);
  overflow-x: auto;
  scrollbar-width: none;
}

.region-filter-bar::-webkit-scrollbar {
  display: none;
}

.region-chip {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 11px;
  border-radius: 999px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: #ffffff;
  color: #475569;
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.region-chip:hover {
  border-color: rgba(3, 105, 161, 0.30);
  color: #0369a1;
}

.region-chip.is-active {
  background: #0f172a;
  border-color: #0f172a;
  color: #ffffff;
}

.region-chip-flag {
  width: 15px;
  height: 11px;
  border-radius: 2px;
  object-fit: cover;
}

.region-chip-count {
  font-size: 11px;
  opacity: 0.72;
  font-variant-numeric: tabular-nums;
}

.server-filter-tabs {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px;
  background: #eef2f7;
  border: 1px solid rgba(15, 23, 42, 0.06);
  border-radius: 10px;
}

.server-filter-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 6px 13px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: #64748b;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.2;
  cursor: pointer;
  transition: background-color 0.18s ease, color 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
  appearance: none;
  -webkit-appearance: none;
}

.server-filter-btn:hover:not(.is-active) {
  color: #0f172a;
  background: rgba(255, 255, 255, 0.55);
}

.server-filter-btn.is-active {
  color: #0369a1;
  font-weight: 600;
  background: #ffffff;
  border-color: rgba(3, 105, 161, 0.18);
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.07);
}

.server-filter-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 6px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.06);
  color: #64748b;
  font-size: 11px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.server-filter-btn.is-active .server-filter-count {
  background: rgba(14, 165, 233, 0.12);
  color: #0369a1;
}

@media (max-width: 1024px) {
  .servers-summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .servers-summary-grid {
    gap: 10px;
  }

  .server-search-input {
    width: 100%;
  }

  .server-search-box,
  .toolbar-left,
  .toolbar-right {
    width: 100%;
  }

  .toolbar-right {
    justify-content: space-between;
  }

  .region-filter-bar {
    padding: 8px 12px;
    border-radius: 12px;
    margin-bottom: 10px;
    border: 1px solid rgba(15, 23, 42, 0.06);
  }
}

.toolbar-refresh-icon {
  width: 14px;
  height: 14px;
}

.filtered-empty {
  padding: 48px 20px;
  display: flex;
  justify-content: center;
  align-items: center;
}

/* 表格内部单元格精细样式（:deep 穿透 Naive UI 渲染函数节点） */
.servers-data-table :deep(.n-data-table-wrapper) {
  border-radius: 0;
}

.servers-data-table :deep(.n-data-table-th) {
  background-color: #f8faf9;
  color: #64748b;
  font-size: 12.5px;
  font-weight: 600;
  padding: 12px 16px;
  border-bottom: 1px solid rgba(15, 23, 42, 0.06);
}

.servers-data-table :deep(.n-data-table-td) {
  padding: 13px 16px;
  font-size: 13.5px;
  color: #334155;
  border-bottom: 1px solid rgba(15, 23, 42, 0.05);
  background-color: transparent;
}

.servers-data-table :deep(.n-data-table-tr:last-child .n-data-table-td) {
  border-bottom: none;
}

.servers-data-table :deep(.n-data-table-tbody .n-data-table-tr:hover .n-data-table-td) {
  background-color: #f7fbfa;
}

.servers-data-table :deep(.n-data-table__pagination) {
  padding: 14px 20px;
  margin-top: 0;
  border-top: 1px solid rgba(15, 23, 42, 0.05);
}

/* 状态胶囊 */
:deep(.status-pill) {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
}

:deep(.status-pill.is-online) {
  background: #f0f7f5;
  color: #1f6b5b;
  border: 1px solid rgba(41, 135, 115, 0.18);
}

:deep(.status-pill.is-offline) {
  background: #fef2f2;
  color: #b91c1c;
  border: 1px solid rgba(220, 38, 38, 0.16);
}

:deep(.status-pill-dot) {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex-shrink: 0;
}

:deep(.status-pill.is-online .status-pill-dot) {
  background: #10b981;
}

:deep(.status-pill.is-offline .status-pill-dot) {
  background: #ef4444;
}

/* 节点名称与国旗 */
:deep(.server-name-cell) {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

:deep(.server-flag-img) {
  width: 24px;
  height: 17px;
  border-radius: 3.5px;
  border: 1px solid rgba(15, 23, 42, 0.12);
  object-fit: cover;
  flex-shrink: 0;
  user-select: none;
  pointer-events: none;
}

:deep(.server-name-text) {
  font-size: 13.5px;
  font-weight: 600;
  color: #0f172a;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 协议与倍率胶囊 */
:deep(.protocol-pill) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 3px 9px;
  border-radius: 7px;
  border: 1px solid transparent;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.25;
  letter-spacing: 0.01em;
  white-space: nowrap;
}

:deep(.rate-pill) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 3px 9px;
  border-radius: 7px;
  font-size: 12.5px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  line-height: 1.25;
  white-space: nowrap;
  flex-shrink: 0;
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

:deep(.unlock-text-pill) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 11.5px;
  font-weight: 500;
  line-height: 1.3;
  white-space: nowrap;
  background: #f0f7f5;
  color: #1f6b5b;
  border: 1px solid rgba(41, 135, 115, 0.18);
}

:deep(.unlock-text-pill.is-warning) {
  background: #fffbeb;
  color: #b45309;
  border-color: rgba(217, 119, 6, 0.24);
}

/* 服务器地址 */
:deep(.server-address-code) {
  display: inline-block;
  font-size: 12px;
  padding: 3px 8px;
  border-radius: 6px;
  background: #f4f7f6;
  color: #334155;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-variant-numeric: tabular-nums;
}

:deep(.unlock-empty-text) {
  font-size: 12.5px;
  color: #94a3b8;
}

:deep(.unlock-warn-badge) {
  position: absolute;
  top: -4px;
  right: -4px;
  width: 15px;
  height: 15px;
  background: #d97706;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  color: #ffffff;
  font-weight: 700;
  border: 1.5px solid #ffffff;
  line-height: 1;
}

/* 桌面端二维码图标按钮 */
:deep(.table-qr-btn) {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: 1px solid rgba(15, 23, 42, 0.1);
  background: #ffffff;
  color: #475569;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.18s ease, border-color 0.18s ease, color 0.18s ease;
  padding: 0;
}

:deep(.table-qr-btn:hover) {
  background: #f0f7f5;
  border-color: rgba(41, 135, 115, 0.35);
  color: #1f6b5b;
}

/* 移动端节点卡片列表 */
.mobile-server-list {
  display: none;
  padding: 12px;
  flex-direction: column;
  gap: 12px;
}

.mobile-server-item {
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.07);
  border-radius: 14px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
}

.mobile-server-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(15, 23, 42, 0.06);
}

.mobile-server-flag {
  width: 26px;
  height: 18px;
  border-radius: 4px;
  border: 1px solid rgba(15, 23, 42, 0.12);
  object-fit: cover;
  flex-shrink: 0;
  user-select: none;
  pointer-events: none;
}

.mobile-server-name {
  flex: 1;
  min-width: 0;
  font-size: 14.5px;
  font-weight: 600;
  color: #0f172a;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mobile-server-specs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  background: #f8faf9;
  border: 1px solid rgba(15, 23, 42, 0.05);
  border-radius: 10px;
  padding: 10px 0;
}

.mobile-spec-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  padding: 0 10px;
}

.mobile-spec-cell + .mobile-spec-cell {
  border-left: 1px solid rgba(15, 23, 42, 0.07);
}

.mobile-spec-label {
  font-size: 11.5px;
  font-weight: 500;
  color: #64748b;
}

.mobile-server-address {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.mobile-server-unlock {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.mobile-unlock-icons {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  align-items: center;
}

.mobile-streaming-icon {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.mobile-server-footer {
  padding-top: 10px;
  border-top: 1px solid rgba(15, 23, 42, 0.06);
}

.qr-btn-svg {
  width: 15px;
  height: 15px;
}

/* 二维码弹窗样式 */
.qr-modal-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 4px 0 8px;
}

.qr-server-meta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 999px;
  background: #f8faf9;
  border: 1px solid rgba(15, 23, 42, 0.06);
}

.qr-server-flag {
  width: 20px;
  height: 14px;
  border-radius: 3px;
  border: 1px solid rgba(15, 23, 42, 0.12);
  object-fit: cover;
}

.qr-server-name {
  font-size: 13.5px;
  font-weight: 600;
  color: #0f172a;
}

.qr-code-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 16px;
  background: #f8faf9;
  border: 1px solid rgba(15, 23, 42, 0.06);
  border-radius: 14px;
}

.qr-code {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 8px;
  background: #ffffff;
  border-radius: 10px;
}

.qr-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  width: 100%;
}

/* 响应式切换 */
@media (max-width: 768px) {
  .servers-container {
    gap: 14px;
  }

  .servers-table-container {
    background: transparent;
    border: none;
    box-shadow: none;
    overflow: visible;
  }

  .servers-toolbar {
    background: #ffffff;
    border: 1px solid rgba(15, 23, 42, 0.06);
    border-radius: 14px;
    padding: 10px 12px;
    margin-bottom: 12px;
  }

  .server-filter-tabs {
    flex: 1;
    display: flex;
  }

  .server-filter-btn {
    flex: 1;
    padding: 6px 8px;
    font-size: 12.5px;
  }

  .mobile-server-list {
    display: flex;
    padding: 0;
  }

  .desktop-table {
    display: none !important;
  }
}

@media (min-width: 769px) {
  .mobile-server-list {
    display: none !important;
  }

  .desktop-table {
    display: block;
  }
}
</style>
