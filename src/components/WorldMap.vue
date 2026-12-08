<template>
  <div class="world-map-container">
    <!-- 顶栏：标题 + 状态图例 -->
    <div class="map-header">
      <div class="map-title-group">
        <span class="map-title-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10" />
            <path d="M2 12h20" />
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
          </svg>
        </span>
        <h3 class="map-title">{{ tString('app.servers.mapTitle') }}</h3>
      </div>
      <div class="map-legend">
        <span class="legend-item">
          <span class="legend-dot is-online"></span>
          <span>{{ tString('app.servers.online') }}</span>
        </span>
        <span class="legend-item">
          <span class="legend-dot is-partial"></span>
          <span>{{ tString('app.servers.mapPartialOnline') }}</span>
        </span>
        <span class="legend-item">
          <span class="legend-dot is-offline"></span>
          <span>{{ tString('app.servers.offline') }}</span>
        </span>
      </div>
    </div>

    <!-- 主体：宽屏黄金比例双栏（左居中饱满地图 + 右地区统计与快速聚焦面板） -->
    <div class="map-workspace" :class="{ 'has-sidebar': regionSummaryList.length > 0 }">
      <!-- 交互地图画布 -->
      <div
        ref="mapStageRef"
        class="world-map map-stage"
        @mouseleave="handleStageMouseLeave"
      >
        <svg
          ref="svgElement"
          :viewBox="`0 0 ${stageWidth} ${stageHeight}`"
          preserveAspectRatio="xMidYMid meet"
          class="map-svg"
          :class="{ 'is-dragging': isDragging }"
          @wheel.prevent="handleWheel"
          @mousedown="handleMouseDown"
          @mousemove="handleMouseMove"
          @mouseup="handleMouseUp"
          @mouseleave="handleMouseUp"
          @touchstart="handleTouchStart"
          @touchmove="handleTouchMove"
          @touchend="handleTouchEnd"
          @click="handleMapClick"
        >
          <!-- 纯声明式渲染全部国家路径（响应式实时高亮，彻底杜绝 DOM 失步与漏色） -->
          <g ref="zoomGroup" :transform="transformString">
            <path
              v-for="item in mapPaths"
              :key="item.uid"
              :d="item.d"
              :data-country="item.chineseName"
              :class="getCountryClass(item.chineseName)"
              @mouseenter="handlePathHover($event, item.chineseName)"
              @mousemove="handlePathMove($event, item.chineseName)"
              @mouseleave="handlePathLeave(item.chineseName)"
              @click.stop="handlePathClick($event, item.chineseName)"
            />
          </g>

          <!-- 微小面积活跃地区标记点（如香港、新加坡等，缩放时自动反向补偿保持清晰） -->
          <g
            v-if="!mapLoading && microMarkers.length > 0"
            :transform="transformString"
            class="micro-markers-layer"
          >
            <g
              v-for="marker in microMarkers"
              :key="marker.country"
              class="micro-marker"
              :class="[marker.statusClass, { 'is-focused': focusedCountry === marker.country }]"
              @mouseenter="handlePathHover($event, marker.country)"
              @mousemove="handlePathMove($event, marker.country)"
              @mouseleave="handlePathLeave(marker.country)"
              @click.stop="focusCountry(marker.country)"
            >
              <circle
                :cx="marker.cx"
                :cy="marker.cy"
                :r="markerHaloRadius"
                class="micro-marker-halo"
              />
              <circle
                :cx="marker.cx"
                :cy="marker.cy"
                :r="markerDotRadius"
                class="micro-marker-dot"
              />
            </g>
          </g>

          <!-- 加载中提示 -->
          <text
            v-if="mapLoading"
            :x="stageWidth / 2"
            :y="stageHeight / 2"
            text-anchor="middle"
            dominant-baseline="middle"
            class="map-loading-text"
          >
            {{ tString('app.servers.mapLoading') }}
          </text>
        </svg>

        <!-- 右下角极简缩放控制栏 -->
        <div class="map-controls" @click.stop @mousedown.stop @touchstart.stop>
          <button
            type="button"
            class="map-control-btn"
            :title="tString('app.servers.mapZoomIn')"
            :aria-label="tString('app.servers.mapZoomIn')"
            @click="zoomByStep(1.35)"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
          <button
            type="button"
            class="map-control-btn"
            :title="tString('app.servers.mapZoomOut')"
            :aria-label="tString('app.servers.mapZoomOut')"
            @click="zoomByStep(1 / 1.35)"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <path d="M5 12h14" />
            </svg>
          </button>
          <span class="map-control-divider" aria-hidden="true"></span>
          <button
            type="button"
            class="map-control-btn"
            :title="tString('app.servers.mapResetView')"
            :aria-label="tString('app.servers.mapResetView')"
            @click="resetZoom"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
            </svg>
          </button>
        </div>

        <!-- 跟随指针的国家详情浮卡 -->
        <div
          v-if="tooltip.show"
          class="country-tooltip"
          :class="{ 'is-mobile-pinned': isMobile }"
          :style="tooltipStyle"
        >
          <div class="tooltip-header">
            <img
              :src="getCountryFlagPath(tooltip.countryName)"
              :alt="tooltip.countryName"
              class="tooltip-flag-img"
              @error="handleFlagImageError"
            />
            <span class="country-name">{{ tooltip.countryName }}</span>
          </div>

          <div class="tooltip-content" v-if="tooltip.nodeCount > 0">
            <div class="tooltip-row">
              <span class="tooltip-label">{{ tString('app.servers.mapNodeCount') }}</span>
              <span class="tooltip-value">{{ tooltip.nodeCount }}</span>
            </div>
            <div class="tooltip-row">
              <span class="tooltip-label">{{ tString('app.servers.mapOnlineStatus') }}</span>
              <span
                class="tooltip-value"
                :class="tooltip.onlineCount === tooltip.nodeCount ? 'status-online' : tooltip.onlineCount === 0 ? 'status-offline' : 'status-partial'"
              >
                {{ tooltip.onlineCount }}/{{ tooltip.nodeCount }}
              </span>
            </div>
            <div class="tooltip-row" v-if="tooltip.onlineCount > 0">
              <span class="tooltip-label">{{ tString('app.servers.mapAvailability') }}</span>
              <span class="tooltip-value status-online">{{ Math.round((tooltip.onlineCount / tooltip.nodeCount) * 100) }}%</span>
            </div>
          </div>

          <div class="tooltip-content" v-else>
            <div class="tooltip-row">
              <span class="tooltip-label">{{ tString('app.servers.mapStatus') }}</span>
              <span class="tooltip-value status-none">{{ tString('app.servers.mapNoNodes') }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 宽屏右侧：节点分布汇总 + 地区快速聚焦卡片 -->
      <aside v-if="regionSummaryList.length > 0" class="regions-panel">
        <!-- 顶部三格迷你指标 -->
        <div class="regions-summary-bar">
          <div class="summary-metric">
            <span class="summary-metric-value">{{ regionSummaryList.length }}</span>
            <span class="summary-metric-label">{{ tString('app.servers.mapRegions') }}</span>
          </div>
          <div class="summary-metric">
            <span class="summary-metric-value is-online">{{ totalOnlineServers }}</span>
            <span class="summary-metric-label">{{ tString('app.servers.online') }}</span>
          </div>
          <div class="summary-metric">
            <span class="summary-metric-value">{{ totalServersCount }}</span>
            <span class="summary-metric-label">{{ tString('app.common.all') }}</span>
          </div>
        </div>

        <!-- 地区列表（超宽屏自动双列紧凑展示，点击聚焦对应国家） -->
        <div class="regions-list">
          <button
            v-for="region in regionSummaryList"
            :key="region.country"
            type="button"
            class="region-item"
            :class="{ 'is-active': focusedCountry === region.country }"
            @click="focusCountry(region.country)"
          >
            <div class="region-item-top">
              <div class="region-identity">
                <img
                  :src="getCountryFlagPath(region.country)"
                  :alt="region.country"
                  class="region-flag"
                  @error="handleFlagImageError"
                />
                <span class="region-name">{{ region.country }}</span>
              </div>
              <span class="region-stat" :class="region.statusClass">
                {{ region.online }}/{{ region.total }}
              </span>
            </div>
            <div class="region-bar-track">
              <div
                class="region-bar-fill"
                :class="region.statusClass"
                :style="{ width: `${Math.max(12, Math.round((region.total / maxRegionNodes) * 100))}%` }"
              ></div>
            </div>
          </button>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useGlobalI18n } from '@/i18n'

const { tString } = useGlobalI18n()

interface Props {
  servers: Array<{
    name: string
    is_online?: number
    last_check_at?: number
  }>
}

interface CountryStats {
  online: number
  total: number
}

interface BBox {
  x: number
  y: number
  width: number
  height: number
}

interface MapPathItem {
  uid: string
  id: string
  title: string
  chineseName: string
  d: string
}

interface MicroMarker {
  country: string
  cx: number
  cy: number
  statusClass: string
}

const props = defineProps<Props>()

// DOM 引用
const mapStageRef = ref<HTMLElement>()
const svgElement = ref<SVGSVGElement>()
const zoomGroup = ref<SVGGElement>()

// 声明式路径数据
const mapPaths = ref<MapPathItem[]>([])
const mapLoading = ref(true)

// 画布动态像素尺寸（1:1 映射 viewBox）
const stageWidth = ref(960)
const stageHeight = ref(420)
const isMobile = ref(false)

// world-two.svg 精确几何包围盒（实测 0.35..1009.46, 0.25..665.49）
const WORLD_BOUNDS: BBox = { x: 0.35, y: 0.25, width: 1009.11, height: 665.24 }
// 聚焦北半球/主要机房区域的视觉有效纵向范围（略去底部大块南极留白，让主大陆更舒展居中）
const VISUAL_VERTICAL_CROP_BOTTOM = 605

let baseFitScale = 0.62

// 缩放与平移状态
const scale = ref(0.62)
const translateX = ref(0)
const translateY = ref(0)
const isDragging = ref(false)
const focusedCountry = ref('')

// 交互临时变量
let lastPointerX = 0
let lastPointerY = 0
let dragStartTime = 0
let dragDistance = 0
let hasUserInteracted = false
let animationFrameId: number | null = null
let resizeObserver: ResizeObserver | null = null

// 双指触摸缩放状态
let initialPinchDistance = 0
let initialPinchScale = 1
let lastPinchCenterX = 0
let lastPinchCenterY = 0
let mapTouchStartTime = 0
let mapTouchMode: 'undecided' | 'scroll' | 'drag' = 'undecided'
let mapTouchOriginX = 0
let mapTouchOriginY = 0

const isNarrowMap = () => window.innerWidth <= 768

// 微小面积地区坐标缓存（香港、新加坡等）
const microMarkers = ref<MicroMarker[]>([])

// 悬浮提示状态
const tooltip = ref({
  show: false,
  x: 0,
  y: 0,
  countryName: '',
  nodeCount: 0,
  onlineCount: 0
})

// 判断服务器是否在线（与 Servers.vue 保持一致）
const isServerOnline = (server: any): boolean => {
  if (server.is_online !== undefined) {
    return server.is_online === 1
  }
  if (!server.last_check_at) return false
  const diffSeconds = (Date.now() - server.last_check_at * 1000) / 1000
  return diffSeconds <= 300
}

// 中文国家/地区名 -> public/flags/{code}.svg
const countryFlagCodeMap: Record<string, string> = {
  '美国': 'us', '日本': 'jp', '香港': 'hk', '新加坡': 'sg', '台湾': 'tw',
  '韩国': 'kr', '英国': 'gb', '德国': 'de', '法国': 'fr', '荷兰': 'nl',
  '加拿大': 'ca', '澳大利亚': 'au', '土耳其': 'tr', '波兰': 'pl', '芬兰': 'fi',
  '俄罗斯': 'ru', '印度': 'in', '巴西': 'br', '阿根廷': 'ar', '墨西哥': 'mx',
  '意大利': 'it', '西班牙': 'es', '瑞士': 'ch', '瑞典': 'se', '挪威': 'no',
  '丹麦': 'dk', '新西兰': 'nz', '冰岛': 'is', '朝鲜': 'kp', '老挝': 'la',
  '泰国': 'th'
}

const getCountryFlagPath = (countryName: string): string => {
  const code = countryFlagCodeMap[countryName]
  return code ? `/flags/${code}.svg` : '/flags/un.svg'
}

const handleFlagImageError = (event: Event) => {
  const img = event.target as HTMLImageElement
  if (!img.src.endsWith('/flags/un.svg')) {
    img.src = '/flags/un.svg'
  }
}

// 已知节点地区名称列表
const knownCountryNames = [
  '香港', '新加坡', '美国', '日本', '韩国', '台湾', '泰国', '德国', '英国', '法国',
  '加拿大', '澳大利亚', '土耳其', '波兰', '荷兰', '芬兰', '俄罗斯', '印度', '巴西',
  '阿根廷', '墨西哥', '意大利', '西班牙', '瑞士', '瑞典', '挪威', '丹麦', '新西兰',
  '冰岛', '朝鲜', '老挝', '越南', '印度尼西亚', '马来西亚', '菲律宾', '南非', '埃及',
  '伊朗', '沙特阿拉伯', '阿联酋', '比利时', '奥地利', '捷克', '匈牙利', '罗马尼亚',
  '保加利亚', '希腊', '葡萄牙', '爱尔兰', '乌克兰', '以色列', '智利', '哥伦比亚',
  '秘鲁', '巴基斯坦', '孟加拉国', '哈萨克斯坦', '乌兹别克斯坦', '土库曼斯坦',
  '塔吉克斯坦', '不丹', '中国', '澳门'
]

// 常见机房城市、机场码、英文别名与国旗 Emoji 映射
const cityAliasToCountry: Array<{ country: string; keywords: string[]; codes?: string[] }> = [
  {
    country: '美国',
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
  { country: '日本', keywords: ['东京', '大阪', '京都', '名古屋', '福冈', '札幌', 'tokyo', 'osaka', 'japan', '🇯🇵'], codes: ['JP', 'NRT', 'TYO', 'KIX'] },
  { country: '香港', keywords: ['hong kong', 'hongkong', '🇭🇰'], codes: ['HK', 'HKG'] },
  { country: '新加坡', keywords: ['狮城', 'singapore', '🇸🇬'], codes: ['SG', 'SIN'] },
  { country: '台湾', keywords: ['台北', '新北', '台中', '高雄', '彰化', 'taipei', 'taiwan', '🇹🇼'], codes: ['TW', 'TPE'] },
  { country: '韩国', keywords: ['首尔', '釜山', '春川', 'seoul', 'korea', '🇰🇷'], codes: ['KR', 'ICN'] },
  { country: '英国', keywords: ['伦敦', '曼彻斯特', '爱丁堡', 'london', 'united kingdom', '🇬🇧'], codes: ['UK', 'GB', 'LHR'] },
  { country: '德国', keywords: ['法兰克福', '柏林', '慕尼黑', '纽伦堡', 'frankfurt', 'berlin', 'germany', '🇩🇪'], codes: ['DE', 'FRA'] },
  { country: '法国', keywords: ['巴黎', '马赛', 'paris', 'france', '🇫🇷'], codes: ['FR', 'CDG'] },
  { country: '荷兰', keywords: ['阿姆斯特丹', '鹿特丹', 'amsterdam', 'netherlands', '🇳🇱'], codes: ['NL', 'AMS'] },
  { country: '加拿大', keywords: ['多伦多', '温哥华', '蒙特利尔', 'toronto', 'vancouver', 'canada', '🇨🇦'], codes: ['CA'] },
  { country: '澳大利亚', keywords: ['澳洲', '悉尼', '墨尔本', '布里斯班', '珀斯', 'sydney', 'melbourne', 'australia', '🇦🇺'], codes: ['AU', 'SYD'] },
  { country: '瑞士', keywords: ['苏黎世', '日内瓦', 'zurich', 'switzerland', '🇨🇭'], codes: ['CH'] },
  { country: '俄罗斯', keywords: ['莫斯科', '圣彼得堡', '伯力', '海参崴', 'moscow', 'russia', '🇷🇺'], codes: ['RU'] },
  { country: '印度', keywords: ['孟买', '班加罗尔', '新德里', 'mumbai', 'india', '🇮🇳'], codes: ['IN'] },
  { country: '阿联酋', keywords: ['迪拜', '阿布扎比', 'dubai', 'uae', '🇦🇪'], codes: ['AE'] },
  { country: '巴西', keywords: ['圣保罗', '里约', 'sao paulo', 'brazil', '🇧🇷'], codes: ['BR'] },
  { country: '泰国', keywords: ['曼谷', 'bangkok', 'thailand', '🇹🇭'], codes: ['TH'] },
  { country: '马来西亚', keywords: ['马来', '吉隆坡', 'kuala lumpur', 'malaysia', '🇲🇾'], codes: ['MY'] },
  { country: '越南', keywords: ['胡志明', '河内', 'vietnam', '🇻🇳'], codes: ['VN'] },
  { country: '菲律宾', keywords: ['马尼拉', 'manila', 'philippines', '🇵🇭'], codes: ['PH'] },
  { country: '印度尼西亚', keywords: ['印尼', '雅加达', 'jakarta', 'indonesia', '🇮🇩'], codes: ['ID'] },
  { country: '土耳其', keywords: ['伊斯坦布尔', '安卡拉', 'istanbul', 'turkey', '🇹🇷'], codes: ['TR'] },
  { country: '意大利', keywords: ['米兰', '罗马', 'milan', 'italy', '🇮🇹'], codes: ['IT'] },
  { country: '西班牙', keywords: ['马德里', '巴塞罗那', 'madrid', 'spain', '🇪🇸'], codes: ['ES'] },
  { country: '瑞典', keywords: ['斯德哥尔摩', 'stockholm', 'sweden', '🇸🇪'], codes: ['SE'] },
  { country: '芬兰', keywords: ['赫尔辛基', 'helsinki', 'finland', '🇫🇮'], codes: ['FI'] },
  { country: '波兰', keywords: ['华沙', 'warsaw', 'poland', '🇵🇱'], codes: ['PL'] },
  { country: '爱尔兰', keywords: ['都柏林', 'dublin', 'ireland', '🇮🇪'], codes: ['IE'] },
  { country: '沙特阿拉伯', keywords: ['沙特', '利雅得', 'saudi', '🇸🇦'], codes: ['SA'] }
]

const resolveServerCountryName = (serverName: string): string | null => {
  if (!serverName) return null

  for (const countryName of knownCountryNames) {
    if (serverName.includes(countryName)) {
      return countryName
    }
  }

  const lower = serverName.toLowerCase()
  for (const item of cityAliasToCountry) {
    if (item.keywords.some(keyword => lower.includes(keyword.toLowerCase()))) {
      return item.country
    }
  }

  const tokens = serverName.toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean)
  for (const item of cityAliasToCountry) {
    if (!item.codes) continue
    const matched = item.codes.some(code =>
      tokens.some(token =>
        token === code ||
        (token.startsWith(code) && /^\d+$/.test(token.slice(code.length))) ||
        (token.endsWith(code) && /^\d+$/.test(token.slice(0, -code.length)))
      )
    )
    if (matched) {
      return item.country
    }
  }

  return null
}

// 活跃国家节点统计
const activeCountries = computed(() => {
  const countryMap = new Map<string, CountryStats>()
  props.servers.forEach(server => {
    const chineseCountryName = resolveServerCountryName(server.name)
    if (chineseCountryName) {
      const current = countryMap.get(chineseCountryName) || { online: 0, total: 0 }
      current.total++
      if (isServerOnline(server)) {
        current.online++
      }
      countryMap.set(chineseCountryName, current)
    }
  })
  return countryMap
})

const totalServersCount = computed(() => props.servers.length)
const totalOnlineServers = computed(() => props.servers.filter(isServerOnline).length)

const getStatusClass = (stats?: CountryStats): string => {
  if (!stats || stats.total === 0) return ''
  if (stats.online === stats.total) return 'online'
  if (stats.online === 0) return 'offline'
  return 'partial'
}

// 声明式计算每个国家路径的类名（随节点数据、聚焦状态响应式自动更新）
const getCountryClass = (chineseName: string): string[] => {
  const classes = ['country']
  const stats = activeCountries.value.get(chineseName)
  if (stats && stats.total > 0) {
    classes.push('has-nodes')
    const statusCls = getStatusClass(stats)
    if (statusCls) classes.push(statusCls)
  }
  if (focusedCountry.value === chineseName) {
    classes.push('is-focused')
  }
  return classes
}

// 右侧地区分布列表（按节点总数降序、在线数降序）
const regionSummaryList = computed(() => {
  return Array.from(activeCountries.value.entries())
    .map(([country, stats]) => ({
      country,
      online: stats.online,
      total: stats.total,
      statusClass: getStatusClass(stats)
    }))
    .sort((a, b) => b.total - a.total || b.online - a.online || a.country.localeCompare(b.country, 'zh-CN'))
})

const maxRegionNodes = computed(() => {
  if (regionSummaryList.value.length === 0) return 1
  return Math.max(...regionSummaryList.value.map(item => item.total), 1)
})

// 变换字符串与微小标记点反向补偿半径
const transformString = computed(() =>
  `translate(${translateX.value.toFixed(2)}, ${translateY.value.toFixed(2)}) scale(${scale.value.toFixed(4)})`
)

const markerDotRadius = computed(() => Math.max(1.2, 4.2 / Math.max(scale.value, 0.25)))
const markerHaloRadius = computed(() => Math.max(2.4, 8.2 / Math.max(scale.value, 0.25)))

const tooltipStyle = computed(() => {
  if (isMobile.value) return {}
  return {
    left: `${tooltip.value.x}px`,
    top: `${tooltip.value.y}px`
  }
})

// SVG 英文国家名 / ISO 码 -> 中文名
const englishToChinese: Record<string, string> = {
  'Taiwan': '台湾', 'TW': '台湾',
  'Finland': '芬兰', 'FI': '芬兰',
  'Netherlands': '荷兰', 'NL': '荷兰',
  'Turkey': '土耳其', 'TR': '土耳其',
  'Singapore': '新加坡', 'SG': '新加坡',
  'China': '中国', 'CN': '中国',
  'United States': '美国', 'US': '美国',
  'Japan': '日本', 'JP': '日本',
  'Republic of Korea': '韩国', 'South Korea': '韩国', 'KR': '韩国',
  'Russian Federation': '俄罗斯', 'Russia': '俄罗斯', 'RU': '俄罗斯',
  'Germany': '德国', 'DE': '德国',
  'United Kingdom': '英国', 'UK': '英国', 'GB': '英国',
  'France': '法国', 'FR': '法国',
  'Canada': '加拿大', 'CA': '加拿大',
  'Australia': '澳大利亚', 'AU': '澳大利亚',
  'India': '印度', 'IN': '印度',
  'Thailand': '泰国', 'TH': '泰国',
  'Brazil': '巴西', 'BR': '巴西',
  'Italy': '意大利', 'IT': '意大利',
  'Spain': '西班牙', 'ES': '西班牙',
  'Mexico': '墨西哥', 'MX': '墨西哥',
  'Argentina': '阿根廷', 'AR': '阿根廷',
  'South Africa': '南非', 'ZA': '南非',
  'Egypt': '埃及', 'EG': '埃及',
  'Saudi Arabia': '沙特阿拉伯', 'SA': '沙特阿拉伯',
  'Iran': '伊朗', 'IR': '伊朗',
  'Pakistan': '巴基斯坦', 'PK': '巴基斯坦',
  'Bangladesh': '孟加拉国', 'BD': '孟加拉国',
  'Indonesia': '印度尼西亚', 'ID': '印度尼西亚',
  'Malaysia': '马来西亚', 'MY': '马来西亚',
  'Philippines': '菲律宾', 'PH': '菲律宾',
  'Vietnam': '越南', 'VN': '越南',
  'Myanmar': '缅甸', 'MM': '缅甸',
  'Kazakhstan': '哈萨克斯坦', 'KZ': '哈萨克斯坦',
  'Ukraine': '乌克兰', 'UA': '乌克兰',
  'Poland': '波兰', 'PL': '波兰',
  'Romania': '罗马尼亚', 'RO': '罗马尼亚',
  'Greece': '希腊', 'GR': '希腊',
  'Portugal': '葡萄牙', 'PT': '葡萄牙',
  'Belgium': '比利时', 'BE': '比利时',
  'Switzerland': '瑞士', 'CH': '瑞士',
  'Austria': '奥地利', 'AT': '奥地利',
  'Sweden': '瑞典', 'SE': '瑞典',
  'Norway': '挪威', 'NO': '挪威',
  'Denmark': '丹麦', 'DK': '丹麦',
  'Ireland': '爱尔兰', 'IE': '爱尔兰',
  'New Zealand': '新西兰', 'NZ': '新西兰',
  'Chile': '智利', 'CL': '智利',
  'Peru': '秘鲁', 'PE': '秘鲁',
  'Colombia': '哥伦比亚', 'CO': '哥伦比亚',
  'Venezuela': '委内瑞拉', 'VE': '委内瑞拉',
  'Israel': '以色列', 'IL': '以色列',
  'United Arab Emirates': '阿联酋', 'AE': '阿联酋',
  'Qatar': '卡塔尔', 'QA': '卡塔尔',
  'Kuwait': '科威特', 'KW': '科威特',
  'Jordan': '约旦', 'JO': '约旦',
  'Lebanon': '黎巴嫩', 'LB': '黎巴嫩',
  'Syria': '叙利亚', 'SY': '叙利亚',
  'Iraq': '伊拉克', 'IQ': '伊拉克',
  'Afghanistan': '阿富汗', 'AF': '阿富汗',
  'Nepal': '尼泊尔', 'NP': '尼泊尔',
  'Sri Lanka': '斯里兰卡', 'LK': '斯里兰卡',
  'Mongolia': '蒙古', 'MN': '蒙古',
  'North Korea': '朝鲜', 'KP': '朝鲜', 'Dem. Rep. Korea': '朝鲜',
  'Hong Kong': '香港', 'HK': '香港',
  'Macao': '澳门', 'MO': '澳门', 'Macau': '澳门',
  'Kyrgyzstan': '吉尔吉斯斯坦', 'KG': '吉尔吉斯斯坦',
  'Uzbekistan': '乌兹别克斯坦', 'UZ': '乌兹别克斯坦',
  'Turkmenistan': '土库曼斯坦', 'TM': '土库曼斯坦',
  'Tajikistan': '塔吉克斯坦', 'TJ': '塔吉克斯坦',
  'Bhutan': '不丹', 'BT': '不丹',
  'Cambodia': '柬埔寨', 'KH': '柬埔寨',
  'Laos': '老挝', 'LA': '老挝', 'Lao PDR': '老挝', "Lao People's Democratic Republic": '老挝',
  'Czech Republic': '捷克', 'CZ': '捷克',
  'Hungary': '匈牙利', 'HU': '匈牙利',
  'Iceland': '冰岛', 'IS': '冰岛',
  'Bulgaria': '保加利亚', 'BG': '保加利亚',
  'Croatia': '克罗地亚', 'HR': '克罗地亚',
  'Serbia': '塞尔维亚', 'RS': '塞尔维亚',
  'Slovakia': '斯洛伐克', 'SK': '斯洛伐克',
  'Slovenia': '斯洛文尼亚', 'SI': '斯洛文尼亚',
  'Estonia': '爱沙尼亚', 'EE': '爱沙尼亚',
  'Latvia': '拉脱维亚', 'LV': '拉脱维亚',
  'Lithuania': '立陶宛', 'LT': '立陶宛',
  'Luxembourg': '卢森堡', 'LU': '卢森堡',
  'Belarus': '白俄罗斯', 'BY': '白俄罗斯',
  'Georgia': '格鲁吉亚', 'GE': '格鲁吉亚',
  'Armenia': '亚美尼亚', 'AM': '亚美尼亚',
  'Azerbaijan': '阿塞拜疆', 'AZ': '阿塞拜疆',
  'Cyprus': '塞浦路斯', 'CY': '塞浦路斯',
  'Malta': '马耳他', 'MT': '马耳他',
  'Moldova': '摩尔多瓦', 'MD': '摩尔多瓦',
  'Albania': '阿尔巴尼亚', 'AL': '阿尔巴尼亚',
  'Bosnia and Herzegovina': '波黑', 'BA': '波黑',
  'Montenegro': '黑山', 'ME': '黑山',
  'North Macedonia': '北马其顿', 'Macedonia': '北马其顿', 'MK': '北马其顿',
  'Greenland': '格陵兰', 'GL': '格陵兰',
  'Algeria': '阿尔及利亚', 'DZ': '阿尔及利亚',
  'Morocco': '摩洛哥', 'MA': '摩洛哥',
  'Tunisia': '突尼斯', 'TN': '突尼斯',
  'Libya': '利比亚', 'LY': '利比亚',
  'Nigeria': '尼日利亚', 'NG': '尼日利亚',
  'Kenya': '肯尼亚', 'KE': '肯尼亚',
  'Ethiopia': '埃塞俄比亚', 'ET': '埃塞俄比亚',
  'Ghana': '加纳', 'GH': '加纳',
  'Tanzania': '坦桑尼亚', 'TZ': '坦桑尼亚',
  'Angola': '安哥拉', 'AO': '安哥拉',
  'Sudan': '苏丹', 'SD': '苏丹',
  'Oman': '阿曼', 'OM': '阿曼',
  'Yemen': '也门', 'YE': '也门',
  'Cuba': '古巴', 'CU': '古巴',
  'Panama': '巴拿马', 'PA': '巴拿马',
  'Uruguay': '乌拉圭', 'UY': '乌拉圭',
  'Paraguay': '巴拉圭', 'PY': '巴拉圭',
  'Bolivia': '玻利维亚', 'BO': '玻利维亚',
  'Ecuador': '厄瓜多尔', 'EC': '厄瓜多尔',
  'Guatemala': '危地马拉', 'GT': '危地马拉',
  'Costa Rica': '哥斯达黎加', 'CR': '哥斯达黎加',
  'Papua New Guinea': '巴布亚新几内亚', 'PG': '巴布亚新几内亚',
  'Antarctica': '南极洲', 'AQ': '南极洲'
}

const getChineseName = (title: string, id: string): string => {
  return englishToChinese[title] || englishToChinese[id] || title || id
}

const cancelTransformAnimation = () => {
  if (animationFrameId !== null) {
    window.cancelAnimationFrame(animationFrameId)
    animationFrameId = null
  }
}

const clampScale = (s: number): number => {
  const minScale = Math.max(0.25, baseFitScale * 0.85)
  const maxScale = Math.max(4.5, baseFitScale * 10)
  return Math.max(minScale, Math.min(maxScale, s))
}

const clampTransform = (tx: number, ty: number, s: number) => {
  const w = stageWidth.value
  const h = stageHeight.value
  const mapW = WORLD_BOUNDS.width * s
  const mapH = WORLD_BOUNDS.height * s
  const marginX = Math.min(w * 0.35, mapW * 0.35)
  const marginY = Math.min(h * 0.35, mapH * 0.35)

  let clampedX = tx
  let clampedY = ty

  if (mapW <= w) {
    const minX = -WORLD_BOUNDS.x * s
    const maxX = w - (WORLD_BOUNDS.x + WORLD_BOUNDS.width) * s
    clampedX = Math.max(minX - marginX * 0.3, Math.min(maxX + marginX * 0.3, tx))
  } else {
    const minX = w - (WORLD_BOUNDS.x + WORLD_BOUNDS.width) * s - marginX
    const maxX = -WORLD_BOUNDS.x * s + marginX
    clampedX = Math.max(minX, Math.min(maxX, tx))
  }

  if (mapH <= h) {
    const minY = -WORLD_BOUNDS.y * s
    const maxY = h - (WORLD_BOUNDS.y + WORLD_BOUNDS.height) * s
    clampedY = Math.max(minY - marginY * 0.3, Math.min(maxY + marginY * 0.3, ty))
  } else {
    const minY = h - (WORLD_BOUNDS.y + WORLD_BOUNDS.height) * s - marginY
    const maxY = -WORLD_BOUNDS.y * s + marginY
    clampedY = Math.max(minY, Math.min(maxY, ty))
  }

  return { x: clampedX, y: clampedY, scale: s }
}

// 计算严格居中的默认全景视野
const computeDefaultTransform = () => {
  const w = Math.max(stageWidth.value, 240)
  const h = Math.max(stageHeight.value, 180)
  const padX = isMobile.value ? 12 : 24
  const padY = isMobile.value ? 10 : 16

  const scaleX = (w - padX * 2) / WORLD_BOUNDS.width
  const fullScaleY = (h - padY * 2) / WORLD_BOUNDS.height
  const visualScaleY = (h - padY * 2) / VISUAL_VERTICAL_CROP_BOTTOM

  baseFitScale = Math.min(scaleX, fullScaleY)

  // 宽屏下按有效主大陆纵高舒展铺满，保证居中饱满又不切主大陆
  const initialScale = Math.min(scaleX, isMobile.value ? fullScaleY * 1.06 : visualScaleY * 1.06)

  const tx = (w - WORLD_BOUNDS.width * initialScale) / 2 - WORLD_BOUNDS.x * initialScale
  const visualCenterY = VISUAL_VERTICAL_CROP_BOTTOM / 2
  const ty = h / 2 - visualCenterY * initialScale

  return { x: tx, y: ty, scale: initialScale }
}

const applyDefaultTransformImmediate = () => {
  const target = computeDefaultTransform()
  scale.value = target.scale
  translateX.value = target.x
  translateY.value = target.y
}

const animateTransformTo = (targetX: number, targetY: number, targetScale: number, duration = 260) => {
  cancelTransformAnimation()
  const startX = translateX.value
  const startY = translateY.value
  const startScale = scale.value
  const clamped = clampTransform(targetX, targetY, clampScale(targetScale))
  const startTime = performance.now()

  const step = (now: number) => {
    const progress = Math.min(1, (now - startTime) / duration)
    const eased = 1 - Math.pow(1 - progress, 3)
    translateX.value = startX + (clamped.x - startX) * eased
    translateY.value = startY + (clamped.y - startY) * eased
    scale.value = startScale + (clamped.scale - startScale) * eased

    if (progress < 1) {
      animationFrameId = window.requestAnimationFrame(step)
    } else {
      animationFrameId = null
    }
  }

  animationFrameId = window.requestAnimationFrame(step)
}

const resetZoom = () => {
  focusedCountry.value = ''
  hasUserInteracted = false
  hideCountryTooltip()
  const target = computeDefaultTransform()
  animateTransformTo(target.x, target.y, target.scale, 260)
}

const zoomByStep = (factor: number) => {
  hasUserInteracted = true
  const centerX = stageWidth.value / 2
  const centerY = stageHeight.value / 2
  const nextScale = clampScale(scale.value * factor)
  const ratio = nextScale / scale.value
  const nextX = centerX - (centerX - translateX.value) * ratio
  const nextY = centerY - (centerY - translateY.value) * ratio
  animateTransformTo(nextX, nextY, nextScale, 200)
}

// 查询某国家所有已渲染 SVG 路径的联合包围盒
const getCountryUnionBBox = (countryName: string): BBox | null => {
  if (!zoomGroup.value) return null
  const escaped = countryName.replace(/\\/g, '\\\\').replace(/"/g, '\\"')
  const paths = zoomGroup.value.querySelectorAll<SVGPathElement>(`path[data-country="${escaped}"]`)
  if (!paths || paths.length === 0) return null

  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity

  paths.forEach((path) => {
    try {
      const box = path.getBBox()
      if (box.width > 0 || box.height > 0) {
        minX = Math.min(minX, box.x)
        minY = Math.min(minY, box.y)
        maxX = Math.max(maxX, box.x + box.width)
        maxY = Math.max(maxY, box.y + box.height)
      }
    } catch {
      // 忽略不可测路径
    }
  })

  if (!Number.isFinite(minX)) return null
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY }
}

// 刷新香港、新加坡等极小面积活跃地区的可视圆点标记
const refreshMicroMarkers = () => {
  if (mapPaths.value.length === 0) {
    microMarkers.value = []
    return
  }
  nextTick(() => {
    const markers: MicroMarker[] = []
    activeCountries.value.forEach((stats, countryName) => {
      if (stats.total <= 0) return
      const box = getCountryUnionBBox(countryName)
      if (!box) return
      if (box.width < 14 && box.height < 14) {
        markers.push({
          country: countryName,
          cx: box.x + box.width / 2,
          cy: box.y + box.height / 2,
          statusClass: getStatusClass(stats)
        })
      }
    })
    microMarkers.value = markers
  })
}

// 平滑聚焦到指定国家（再次点击同一地区复位全景）
const focusCountry = (countryName: string) => {
  if (focusedCountry.value === countryName) {
    resetZoom()
    return
  }

  focusedCountry.value = countryName
  hasUserInteracted = true

  const box = getCountryUnionBBox(countryName)
  if (box) {
    const w = stageWidth.value
    const h = stageHeight.value
    const desiredW = Math.max(box.width, 18)
    const desiredH = Math.max(box.height, 14)
    const targetScale = clampScale(
      Math.min(
        Math.max(baseFitScale * 1.9, Math.min((w * 0.44) / desiredW, (h * 0.56) / desiredH)),
        baseFitScale * 5.8
      )
    )
    const centerX = box.x + box.width / 2
    const centerY = box.y + box.height / 2
    const targetX = w / 2 - centerX * targetScale
    const targetY = h / 2 - centerY * targetScale
    animateTransformTo(targetX, targetY, targetScale, 300)
  }

  const stats = activeCountries.value.get(countryName)
  tooltip.value = {
    show: true,
    x: 16,
    y: 16,
    countryName,
    nodeCount: stats?.total || 0,
    onlineCount: stats?.online || 0
  }
}

// 跟随指针的浮卡防溢出定位
const positionTooltip = (clientX: number, clientY: number, countryName: string) => {
  if (!mapStageRef.value) return
  const rect = mapStageRef.value.getBoundingClientRect()
  const stats = activeCountries.value.get(countryName)

  const tooltipW = 204
  const tooltipH = stats && stats.total > 0 ? 124 : 76
  const offset = 14

  let x = clientX - rect.left + offset
  let y = clientY - rect.top + offset

  if (x + tooltipW > rect.width - 10) {
    x = clientX - rect.left - tooltipW - offset
  }
  if (y + tooltipH > rect.height - 10) {
    y = clientY - rect.top - tooltipH - offset
  }

  tooltip.value = {
    show: true,
    x: Math.max(10, Math.round(x)),
    y: Math.max(10, Math.round(y)),
    countryName,
    nodeCount: stats?.total || 0,
    onlineCount: stats?.online || 0
  }
}

const hideCountryTooltip = () => {
  tooltip.value.show = false
}

const handleStageMouseLeave = () => {
  handleMouseUp()
  if (!focusedCountry.value) {
    hideCountryTooltip()
  }
}

const handlePathHover = (event: MouseEvent, chineseName: string) => {
  if (isDragging.value || isMobile.value) return
  positionTooltip(event.clientX, event.clientY, chineseName)
}

const handlePathMove = (event: MouseEvent, chineseName: string) => {
  if (isDragging.value || isMobile.value) return
  positionTooltip(event.clientX, event.clientY, chineseName)
}

const handlePathLeave = (chineseName: string) => {
  if (!isMobile.value && focusedCountry.value !== chineseName) {
    hideCountryTooltip()
  }
}

const handlePathClick = (event: MouseEvent, chineseName: string) => {
  if (dragDistance > 8 || Date.now() - dragStartTime > 320) return
  if (activeCountries.value.has(chineseName)) {
    focusCountry(chineseName)
  } else if (isMobile.value) {
    positionTooltip(event.clientX, event.clientY, chineseName)
  }
}

// 滚轮精准锚点缩放
const handleWheel = (event: WheelEvent) => {
  if (!mapStageRef.value) return
  cancelTransformAnimation()
  hasUserInteracted = true

  const rect = mapStageRef.value.getBoundingClientRect()
  const mouseX = event.clientX - rect.left
  const mouseY = event.clientY - rect.top

  const factor = event.deltaY > 0 ? 0.88 : 1.14
  const nextScale = clampScale(scale.value * factor)
  const ratio = nextScale / scale.value

  const nextX = mouseX - (mouseX - translateX.value) * ratio
  const nextY = mouseY - (mouseY - translateY.value) * ratio
  const clamped = clampTransform(nextX, nextY, nextScale)

  scale.value = clamped.scale
  translateX.value = clamped.x
  translateY.value = clamped.y
}

// 鼠标 1:1 拖拽
const handleMouseDown = (event: MouseEvent) => {
  if (event.button !== 0) return
  cancelTransformAnimation()
  isDragging.value = true
  lastPointerX = event.clientX
  lastPointerY = event.clientY
  dragStartTime = Date.now()
  dragDistance = 0
}

const handleMouseMove = (event: MouseEvent) => {
  if (!isDragging.value) return
  const dx = event.clientX - lastPointerX
  const dy = event.clientY - lastPointerY
  dragDistance += Math.abs(dx) + Math.abs(dy)
  if (dragDistance > 3) {
    hasUserInteracted = true
  }

  const clamped = clampTransform(translateX.value + dx, translateY.value + dy, scale.value)
  translateX.value = clamped.x
  translateY.value = clamped.y

  lastPointerX = event.clientX
  lastPointerY = event.clientY
}

const handleMouseUp = () => {
  isDragging.value = false
}

// 触摸单指拖拽 + 双指中心缩放
const handleTouchStart = (event: TouchEvent) => {
  cancelTransformAnimation()
  mapTouchStartTime = Date.now()
  dragDistance = 0

  if (event.touches.length === 1) {
    isDragging.value = true
    lastPointerX = event.touches[0].clientX
    lastPointerY = event.touches[0].clientY
    mapTouchOriginX = lastPointerX
    mapTouchOriginY = lastPointerY
    mapTouchMode = isNarrowMap() ? 'undecided' : 'drag'
  } else if (event.touches.length === 2) {
    mapTouchMode = 'drag'
    isDragging.value = false
    const t1 = event.touches[0]
    const t2 = event.touches[1]
    initialPinchDistance = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY)
    initialPinchScale = scale.value
    lastPinchCenterX = (t1.clientX + t2.clientX) / 2
    lastPinchCenterY = (t1.clientY + t2.clientY) / 2
    event.preventDefault()
  }
}

const handleTouchMove = (event: TouchEvent) => {
  if (!mapStageRef.value) return

  if (event.touches.length === 1 && isDragging.value) {
    const t = event.touches[0]
    const dx = t.clientX - lastPointerX
    const dy = t.clientY - lastPointerY
    if (mapTouchMode === 'undecided') {
      const totalX = Math.abs(t.clientX - mapTouchOriginX)
      const totalY = Math.abs(t.clientY - mapTouchOriginY)
      if (totalX + totalY < 8) return
      mapTouchMode = totalY > totalX ? 'scroll' : 'drag'
      if (mapTouchMode === 'scroll') {
        isDragging.value = false
        return
      }
    }
    if (mapTouchMode === 'scroll') return
    dragDistance += Math.abs(dx) + Math.abs(dy)
    if (dragDistance > 4) {
      hasUserInteracted = true
    }

    const clamped = clampTransform(translateX.value + dx, translateY.value + dy, scale.value)
    translateX.value = clamped.x
    translateY.value = clamped.y
    lastPointerX = t.clientX
    lastPointerY = t.clientY
    event.preventDefault()
  } else if (event.touches.length === 2 && initialPinchDistance > 0) {
    hasUserInteracted = true
    const t1 = event.touches[0]
    const t2 = event.touches[1]
    const currentDist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY)
    const centerX = (t1.clientX + t2.clientX) / 2
    const centerY = (t1.clientY + t2.clientY) / 2

    const rect = mapStageRef.value.getBoundingClientRect()
    const localCenterX = centerX - rect.left
    const localCenterY = centerY - rect.top

    const nextScale = clampScale(initialPinchScale * (currentDist / initialPinchDistance))
    const ratio = nextScale / scale.value

    const panDx = centerX - lastPinchCenterX
    const panDy = centerY - lastPinchCenterY

    const nextX = localCenterX - (localCenterX - translateX.value) * ratio + panDx
    const nextY = localCenterY - (localCenterY - translateY.value) * ratio + panDy
    const clamped = clampTransform(nextX, nextY, nextScale)

    scale.value = clamped.scale
    translateX.value = clamped.x
    translateY.value = clamped.y
    lastPinchCenterX = centerX
    lastPinchCenterY = centerY
    event.preventDefault()
  }
}

const handleTouchEnd = (event: TouchEvent) => {
  if (event.touches.length === 0) {
    isDragging.value = false
    mapTouchMode = 'undecided'
    initialPinchDistance = 0
    const touchDuration = Date.now() - mapTouchStartTime
    if (touchDuration < 260 && dragDistance < 10) {
      const target = event.target as Element | null
      if (!target || !target.classList.contains('country')) {
        hideCountryTooltip()
        focusedCountry.value = ''
      }
    }
  } else if (event.touches.length === 1) {
    isDragging.value = true
    lastPointerX = event.touches[0].clientX
    lastPointerY = event.touches[0].clientY
    initialPinchDistance = 0
  }
}

const handleMapClick = (event: MouseEvent) => {
  if (dragDistance > 8) return
  const target = event.target as Element | null
  if (!target || !target.classList.contains('country')) {
    hideCountryTooltip()
    focusedCountry.value = ''
  }
}

// 解析 world-two.svg 提取纯路径数据供 Vue 声明式渲染
const loadWorldMap = async () => {
  try {
    const response = await fetch('/world-two.svg')
    const svgText = await response.text()

    const parser = new DOMParser()
    const svgDoc = parser.parseFromString(svgText, 'image/svg+xml')
    const paths = svgDoc.querySelectorAll('path')

    const parsed: MapPathItem[] = []
    paths.forEach((path, index) => {
      const d = path.getAttribute('d')
      if (!d) return
      const title = path.getAttribute('title') || ''
      const id = path.getAttribute('id') || `path-${index}`
      const chineseName = getChineseName(title, id)
      parsed.push({
        uid: `${id}-${index}`,
        id,
        title,
        chineseName,
        d
      })
    })

    mapPaths.value = parsed
    mapLoading.value = false

    await nextTick()
    syncStageSize(true)
    refreshMicroMarkers()
  } catch {
    mapLoading.value = false
  }
}

// 实时同步画布容器像素尺寸并保持居中
const syncStageSize = (forceFit = false) => {
  if (!mapStageRef.value) return
  const rect = mapStageRef.value.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return

  const prevW = stageWidth.value
  const prevH = stageHeight.value
  const nextW = Math.round(rect.width)
  const nextH = Math.round(rect.height)

  stageWidth.value = nextW
  stageHeight.value = nextH
  isMobile.value = window.innerWidth <= 768

  if (forceFit || !hasUserInteracted) {
    applyDefaultTransformImmediate()
  } else if (prevW > 0 && prevH > 0) {
    const dx = (nextW - prevW) / 2
    const dy = (nextH - prevH) / 2
    const clamped = clampTransform(translateX.value + dx, translateY.value + dy, scale.value)
    translateX.value = clamped.x
    translateY.value = clamped.y
  }
}

onMounted(() => {
  isMobile.value = window.innerWidth <= 768
  syncStageSize(true)

  if (typeof ResizeObserver !== 'undefined' && mapStageRef.value) {
    resizeObserver = new ResizeObserver(() => {
      syncStageSize(false)
    })
    resizeObserver.observe(mapStageRef.value)
  }

  // 首帧布局稳定后再校准一次居中，避免父容器刚展开时测量到过渡宽度
  window.requestAnimationFrame(() => {
    syncStageSize(true)
  })

  loadWorldMap()
})

onUnmounted(() => {
  cancelTransformAnimation()
  if (resizeObserver) {
    resizeObserver.disconnect()
    resizeObserver = null
  }
})

watch(
  () => props.servers,
  () => {
    if (focusedCountry.value && !activeCountries.value.has(focusedCountry.value)) {
      focusedCountry.value = ''
    }
    refreshMicroMarkers()
  },
  { deep: true }
)
</script>

<style scoped>
.world-map-container {
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.06);
  border-radius: 16px;
  padding: 18px 20px 20px;
  margin-bottom: 0;
  color: #0f172a;
  position: relative;
  overflow: hidden;
  width: 100%;
  max-width: none;
  box-shadow:
    0 1px 3px rgba(15, 23, 42, 0.04),
    0 6px 18px rgba(15, 23, 42, 0.04);
}

.map-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
  flex-wrap: wrap;
}

.map-title-group {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.map-title-icon {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: #f0f7f5;
  color: #298773;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.map-title-icon svg {
  width: 15px;
  height: 15px;
}

.map-title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: #0f172a;
  letter-spacing: -0.01em;
}

.map-legend {
  display: inline-flex;
  align-items: center;
  gap: 14px;
}

.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 500;
  color: #64748b;
}

.legend-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
}

.legend-dot.is-online {
  background: #298773;
}

.legend-dot.is-partial {
  background: #d99a2b;
}

.legend-dot.is-offline {
  background: #e26868;
}

/* 黄金比例宽屏双栏：合理分配地图画布与右侧地区分布概览宽度，消除空旷感 */
.map-workspace {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  align-items: stretch;
}

.map-workspace.has-sidebar {
  grid-template-columns: minmax(0, 1fr) 360px;
}

@media (min-width: 1520px) {
  .map-workspace.has-sidebar {
    grid-template-columns: minmax(0, 1fr) 420px;
  }
}

/* 全幅海洋画布 + 极细经纬点阵底纹 */
.world-map.map-stage {
  position: relative;
  width: 100%;
  height: 410px;
  border-radius: 12px;
  border: 1px solid rgba(15, 23, 42, 0.06);
  background-color: #f1f7f5;
  background-image: radial-gradient(rgba(41, 135, 115, 0.11) 1px, transparent 1px);
  background-size: 22px 22px;
  overflow: hidden;
  touch-action: none;
}

@media (min-width: 1520px) {
  .world-map.map-stage,
  .regions-panel {
    height: 440px;
  }
}

.map-svg {
  width: 100%;
  height: 100%;
  display: block;
  cursor: grab;
  user-select: none;
  touch-action: none;
}

@media (max-width: 768px) {
  .world-map.map-stage,
  .map-svg {
    touch-action: pan-y;
  }
}

.map-svg.is-dragging {
  cursor: grabbing;
}

.map-loading-text {
  fill: #64748b;
  font-size: 14px;
  font-weight: 500;
}

/* 声明式国家路径样式（组件 scoped 精确命中，零样式丢失） */
.country {
  fill: #ffffff;
  stroke: #cfe0da;
  stroke-width: 0.75;
  vector-effect: non-scaling-stroke;
  transition: fill 0.2s ease, stroke 0.2s ease, filter 0.2s ease;
  cursor: pointer;
}

.country:hover {
  fill: #e8f3ef;
  stroke: #a9c7be;
}

.country.online {
  fill: #298773;
  stroke: #1d6455;
  stroke-width: 0.9;
}

.country.online:hover {
  fill: #217160;
}

.country.offline {
  fill: #e26868;
  stroke: #c04949;
  stroke-width: 0.9;
}

.country.offline:hover {
  fill: #d45555;
}

.country.partial {
  fill: #d99a2b;
  stroke: #b17917;
  stroke-width: 0.9;
}

.country.partial:hover {
  fill: #c78b20;
}

.country.is-focused {
  stroke: #0f3f35;
  stroke-width: 1.5;
  filter: drop-shadow(0 2px 6px rgba(15, 23, 42, 0.22));
}

/* 微小面积活跃地区标记点 */
.micro-marker {
  cursor: pointer;
}

.micro-marker-halo {
  fill: rgba(41, 135, 115, 0.24);
  transition: fill 0.2s ease;
}

.micro-marker-dot {
  fill: #298773;
  stroke: #ffffff;
  stroke-width: 1.4;
  vector-effect: non-scaling-stroke;
}

.micro-marker.offline .micro-marker-halo {
  fill: rgba(226, 104, 104, 0.26);
}

.micro-marker.offline .micro-marker-dot {
  fill: #e26868;
}

.micro-marker.partial .micro-marker-halo {
  fill: rgba(217, 154, 43, 0.26);
}

.micro-marker.partial .micro-marker-dot {
  fill: #d99a2b;
}

.micro-marker.is-focused .micro-marker-halo {
  fill: rgba(41, 135, 115, 0.38);
}

/* 右下角极简浮动缩放控件 */
.map-controls {
  position: absolute;
  right: 12px;
  bottom: 12px;
  z-index: 20;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 4px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid rgba(15, 23, 42, 0.08);
  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.08);
  backdrop-filter: blur(8px);
}

.map-control-btn {
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 7px;
  background: transparent;
  color: #334155;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.16s ease, color 0.16s ease;
}

.map-control-btn:hover {
  background: #edf6f3;
  color: #1f6b5b;
}

.map-control-btn svg {
  width: 14px;
  height: 14px;
}

.map-control-divider {
  width: 1px;
  height: 16px;
  margin: 0 2px;
  background: rgba(15, 23, 42, 0.1);
}

/* 右侧汇总 + 覆盖地区概览面板 */
.regions-panel {
  height: 410px;
  display: flex;
  flex-direction: column;
  border-radius: 12px;
  border: 1px solid rgba(15, 23, 42, 0.06);
  background: #f8faf9;
  overflow: hidden;
}

.regions-summary-bar {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  padding: 12px;
  border-bottom: 1px solid rgba(15, 23, 42, 0.06);
  flex-shrink: 0;
}

.summary-metric {
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.05);
  border-radius: 9px;
  padding: 8px 6px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
}

.summary-metric-value {
  font-size: 17px;
  font-weight: 700;
  line-height: 1.2;
  color: #0f172a;
  font-variant-numeric: tabular-nums;
}

.summary-metric-value.is-online {
  color: #1f6b5b;
}

.summary-metric-label {
  font-size: 11px;
  font-weight: 500;
  color: #64748b;
  white-space: nowrap;
}

.regions-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 10px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-content: start;
  gap: 8px;
}

.regions-list::-webkit-scrollbar {
  width: 4px;
}

.regions-list::-webkit-scrollbar-thumb {
  background: rgba(15, 23, 42, 0.14);
  border-radius: 999px;
}

.region-item {
  width: 100%;
  border: 1px solid rgba(15, 23, 42, 0.05);
  border-radius: 9px;
  background: #ffffff;
  padding: 9px 10px;
  text-align: left;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 7px;
  transition: border-color 0.16s ease, background-color 0.16s ease, box-shadow 0.16s ease;
}

.region-item:hover {
  border-color: rgba(41, 135, 115, 0.28);
  background: #fcfefe;
}

.region-item.is-active {
  border-color: #298773;
  background: #edf6f3;
  box-shadow: 0 2px 8px rgba(41, 135, 115, 0.1);
}

.region-item-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.region-identity {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.region-flag {
  width: 18px;
  height: 12px;
  border-radius: 2px;
  object-fit: cover;
  border: 1px solid rgba(15, 23, 42, 0.08);
  flex-shrink: 0;
}

.region-name {
  font-size: 12.5px;
  font-weight: 500;
  color: #1e293b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.region-stat {
  font-size: 11.5px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
}

.region-stat.online {
  color: #1f6b5b;
}

.region-stat.partial {
  color: #b47c18;
}

.region-stat.offline {
  color: #c54949;
}

.region-bar-track {
  width: 100%;
  height: 3.5px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.06);
  overflow: hidden;
}

.region-bar-fill {
  height: 100%;
  border-radius: 999px;
  transition: width 0.25s ease;
}

.region-bar-fill.online {
  background: #298773;
}

.region-bar-fill.partial {
  background: #d99a2b;
}

.region-bar-fill.offline {
  background: #e26868;
}

/* 跟随指针的玻璃态国家详情浮卡 */
.country-tooltip {
  position: absolute;
  z-index: 30;
  pointer-events: none;
  min-width: 176px;
  max-width: 224px;
  padding: 11px 13px;
  border-radius: 11px;
  background: rgba(255, 255, 255, 0.95);
  border: 1px solid rgba(15, 23, 42, 0.09);
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.12);
  backdrop-filter: blur(10px);
  color: #0f172a;
}

.country-tooltip.is-mobile-pinned {
  left: 50% !important;
  top: 10px !important;
  transform: translateX(-50%);
}

.tooltip-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  padding-bottom: 7px;
  border-bottom: 1px solid rgba(15, 23, 42, 0.07);
}

.tooltip-flag-img {
  width: 20px;
  height: 14px;
  border-radius: 2px;
  object-fit: cover;
  border: 1px solid rgba(15, 23, 42, 0.1);
  flex-shrink: 0;
}

.country-name {
  font-size: 13.5px;
  font-weight: 600;
  color: #0f172a;
}

.tooltip-content {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.tooltip-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 12.5px;
}

.tooltip-label {
  color: #64748b;
  font-weight: 500;
}

.tooltip-value {
  color: #0f172a;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.status-online {
  color: #1f6b5b;
}

.status-offline {
  color: #c54949;
}

.status-partial {
  color: #b47c18;
}

.status-none {
  color: #94a3b8;
}

/* 中等屏幕收敛为单栏纯地图 */
@media (max-width: 1120px) {
  .map-workspace.has-sidebar {
    grid-template-columns: minmax(0, 1fr);
  }

  .regions-panel {
    display: none;
  }

  .world-map.map-stage {
    height: 360px;
  }
}

/* 移动端紧凑适配 */
@media (max-width: 768px) {
  .world-map-container {
    padding: 14px;
    border-radius: 14px;
  }

  .map-header {
    margin-bottom: 10px;
  }

  .map-title {
    font-size: 14.5px;
  }

  .map-legend {
    gap: 10px;
  }

  .world-map.map-stage {
    height: 230px;
    max-height: 36vh;
  }

  .map-controls {
    right: 8px;
    bottom: 8px;
    padding: 3px;
  }

  .map-control-btn {
    width: 26px;
    height: 26px;
  }

  .country-tooltip {
    min-width: 156px;
    padding: 9px 11px;
  }
}
</style>
