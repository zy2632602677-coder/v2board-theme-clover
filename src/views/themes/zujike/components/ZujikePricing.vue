<!-- Zujike主题 - 订阅套餐区域组件（多格式自适应 + 现代订阅卡片排版） -->
<template>
  <article class="zujike-pricing step-3">
    <div class="pricing-container">
      <!-- 顶部区块标题 -->
      <div class="section-header">
        <span class="section-eyebrow">SUBSCRIPTION PLANS</span>
        <h3 class="ui-h ui-h-2">{{ tString('zujike.pricing.headline') }}</h3>
        <p class="section-subtitle">{{ tString('zujike.pricing.note') }}</p>
      </div>

      <!-- 套餐类型滑动筛选栏 -->
      <div v-if="apiPlans.length > 0" class="plan-type-tabs">
        <div ref="tabGroupRef" class="tabs-container">
          <div class="tab-indicator" :style="indicatorStyle"></div>

          <button
            v-for="(tab, index) in planTypeTabs"
            :key="tab.value"
            :ref="el => { if (el) tabRefs[index] = el as HTMLElement }"
            type="button"
            :class="['tab-button', { 'tab-active': planType === tab.value }]"
            @click="handleSetPlanType(tab.value)"
          >
            <span>{{ tab.label }}</span>
            <span v-if="tab.count > 0" class="tab-count">{{ tab.count }}</span>
          </button>
        </div>
      </div>

      <!-- 加载状态 -->
      <div v-if="isLoadingPlans" class="loading-state">
        <span class="loading-spinner" aria-hidden="true"></span>
        <p>{{ tString('zujike.pricing.loading') }}</p>
      </div>

      <!-- 空状态 -->
      <div v-else-if="apiPlans.length > 0 && displayPlans.length === 0" class="empty-state">
        <div class="empty-icon" aria-hidden="true">
          <svg width="48" height="48" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
          </svg>
        </div>
        <h4 class="empty-title">{{ tString('zujike.pricing.noPlansAvailable') }}</h4>
        <p class="empty-description">{{ tString('zujike.pricing.switchPlanType') }}</p>
      </div>

      <!-- 现代等高订阅卡片网格 -->
      <div
        v-else-if="displayPlans.length > 0"
        class="pricing-grid"
        :class="`cols-${Math.min(displayPlans.length, 3)}`"
      >
        <div
          v-for="(plan, index) in displayPlans"
          :key="plan.id || index"
          class="plan-card"
          :class="{
            'is-featured': isFeaturedPlan(index, displayPlans.length),
            'is-mobile-expanded': isPlanExpanded(plan.id ?? index)
          }"
        >
          <!-- 推荐角标 -->
          <div v-if="isFeaturedPlan(index, displayPlans.length)" class="featured-ribbon">
            {{ recommendedLabel }}
          </div>

          <!-- 卡片头部：套餐名 + 流量胶囊（手机端点击可展开/收起详情） -->
          <div
            class="card-header"
            @click="togglePlanExpand(plan.id ?? index)"
          >
            <div class="title-row">
              <h4 class="plan-name">{{ plan.name }}</h4>
              <span class="traffic-pill">{{ formatTraffic(plan.transfer_enable || 0) }}</span>
            </div>

            <!-- 精细字阶价格排版 + 手机端展开提示 -->
            <div class="price-summary-bar">
              <div class="price-row">
                <template v-if="plan.hasNumericPrice">
                  <span class="price-currency">¥</span>
                  <span class="price-integer">{{ plan.priceInteger }}</span>
                  <span v-if="plan.priceDecimal" class="price-decimal">.{{ plan.priceDecimal }}</span>
                  <span class="price-period">/ {{ plan.mainPeriod }}</span>
                </template>
                <span v-else class="price-custom">{{ plan.mainPrice }}</span>
              </div>

              <button
                type="button"
                class="mobile-expand-btn"
                :aria-expanded="isPlanExpanded(plan.id ?? index)"
                @click.stop="togglePlanExpand(plan.id ?? index)"
              >
                <span>{{ isPlanExpanded(plan.id ?? index) ? collapseLabels.collapse : collapseLabels.expand }}</span>
                <svg
                  class="mobile-expand-chevron"
                  :class="{ 'is-rotated': isPlanExpanded(plan.id ?? index) }"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
            </div>

            <!-- 手机端折叠态关键配额速览 -->
            <div class="mobile-key-summary">
              <span class="mobile-key-chip">{{ formatDevices(plan.device_limit) }}</span>
              <span class="mobile-key-dot">·</span>
              <span class="mobile-key-chip">{{ formatSpeed(plan.speed_limit) }}</span>
              <template v-if="plan.cycleTags.length > 0">
                <span class="mobile-key-dot">·</span>
                <span class="mobile-key-chip">{{ plan.cycleTags.slice(0, 3).join(' / ') }}</span>
              </template>
            </div>

            <!-- 可选计费周期标签（桌面端常驻，手机端展开后显示） -->
            <div v-if="plan.cycleTags.length > 0" class="cycle-tags desktop-cycle-tags">
              <span v-for="cycle in plan.cycleTags" :key="cycle" class="cycle-chip">
                {{ cycle }}
              </span>
            </div>
          </div>

          <!-- 可折叠详情区（桌面端始终展示，手机端点击卡片展开） -->
          <div class="plan-collapsible-detail">
            <!-- 双栏规格参数条（当描述内已自带参数表格时自动隐藏，避免重复展示） -->
            <div v-if="!hasCustomSpecTable(plan.rawContent)" class="specs-strip">
              <div class="spec-cell">
                <span class="spec-meta">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <rect x="2" y="3" width="20" height="14" rx="2" />
                    <path d="M8 21h8M12 17v4" />
                  </svg>
                  {{ specLabels.devices }}
                </span>
                <strong class="spec-value" :class="{ 'is-highlight': !plan.device_limit }">
                  {{ formatDevices(plan.device_limit) }}
                </strong>
              </div>

              <div class="spec-cell">
                <span class="spec-meta">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                  </svg>
                  {{ specLabels.speed }}
                </span>
                <strong class="spec-value" :class="{ 'is-highlight': !plan.speed_limit }">
                  {{ formatSpeed(plan.speed_limit) }}
                </strong>
              </div>
            </div>

            <!-- 套餐内容区：统一复用增强版 PlanContentRenderer（完美支持 JSON / 纯文本清单 / Markdown / 自定义 HTML 卡片） -->
            <div class="card-body">
              <PlanContentRenderer
                v-if="plan.rawContent"
                :content="plan.rawContent"
                :plan="plan"
                class="zujike-plan-renderer"
              />
            </div>

            <!-- 底部操作按钮 -->
            <div class="card-footer">
              <button
                type="button"
                class="buy-button"
                :class="{ 'buy-button-featured': isFeaturedPlan(index, displayPlans.length) }"
                @click="goToPlans"
              >
                <span>{{ tString('zujike.pricing.buy') }}</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M5 12h14" />
                  <path d="M13 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useGlobalI18n } from '@/i18n'
import { getAllPlansTabLabel, sortPlansRegularFirst } from '@/utils/planFilterLabel'
import { getGlobalConfig, getLogoConfig, type AppConfig } from '@/utils/configLoader'
import { fetchGuestStats, type GuestStatsData } from '@/utils/guestStats'
import PlanContentRenderer from '@/components/PlanContentRenderer.vue'

interface ApiPlan {
  id: number
  name: string
  content?: string
  month_price?: number | null
  quarter_price?: number | null
  half_year_price?: number | null
  year_price?: number | null
  two_year_price?: number | null
  three_year_price?: number | null
  onetime_price?: number | null
  transfer_enable: number
  device_limit?: number | null
  speed_limit?: number | null
  sort?: number
  show?: number
}

interface DisplayPlan {
  id?: number
  name: string
  mainPrice: string
  mainPeriod: string
  hasNumericPrice: boolean
  priceInteger: string
  priceDecimal: string
  cycleTags: string[]
  rawContent: string
  transfer_enable?: number
  device_limit?: number | null
  speed_limit?: number | null
}

const router = useRouter()
const { tString, currentLocale } = useGlobalI18n()

const isLoadingPlans = ref(false)
const apiPlans = ref<ApiPlan[]>([])
const appConfig = ref<AppConfig | null>(null)
const guestStats = ref<GuestStatsData | null>(null)
const appName = computed(() => getLogoConfig(appConfig.value).text)

type PlanFilterType = 'all' | 'regular' | 'onetime'
const planType = ref<PlanFilterType>('all')

const tabGroupRef = ref<HTMLElement>()
const tabRefs = ref<HTMLElement[]>([])
const indicatorTick = ref(0)

const indicatorStyle = computed(() => {
  void indicatorTick.value
  const activeIndex = planTypeTabs.value.findIndex(tab => tab.value === planType.value)
  const activeTab = tabRefs.value[activeIndex]
  if (!activeTab) {
    return { width: '0px', transform: 'translateX(0px)' }
  }
  return {
    width: `${activeTab.offsetWidth}px`,
    transform: `translateX(${activeTab.offsetLeft}px)`
  }
})

const expandedPlans = ref<Record<string | number, boolean>>({})

const isPlanExpanded = (key: string | number) => Boolean(expandedPlans.value[key])

const togglePlanExpand = (key: string | number) => {
  if (typeof window !== 'undefined' && window.innerWidth > 768) return
  expandedPlans.value = {
    ...expandedPlans.value,
    [key]: !expandedPlans.value[key]
  }
}

const collapseLabels = computed(() => {
  const map: Record<string, { expand: string; collapse: string }> = {
    'zh-CN': { expand: '查看详情', collapse: '收起详情' },
    'zh-TW': { expand: '查看詳情', collapse: '收起詳情' },
    'en-US': { expand: 'Details', collapse: 'Less' },
    'ja-JP': { expand: '詳細を見る', collapse: '閉じる' },
    'ko-KR': { expand: '상세 보기', collapse: '접기' }
  }
  return map[currentLocale.value] || map['zh-CN']
})

// 多语言辅助标签
const recommendedLabel = computed(() => {
  const map: Record<string, string> = {
    'zh-CN': '热门优选',
    'zh-TW': '熱門優選',
    'en-US': 'MOST POPULAR',
    'ja-JP': '人気プラン',
    'ko-KR': '인기 플랜'
  }
  return map[currentLocale.value] || map['zh-CN']
})

const specLabels = computed(() => {
  const map: Record<string, { devices: string; speed: string; unlimitedDevices: string; unlimitedSpeed: string; unitDevice: string }> = {
    'zh-CN': { devices: '在线终端', speed: '峰值速率', unlimitedDevices: '不限终端', unlimitedSpeed: '不限速率', unitDevice: ' 台' },
    'zh-TW': { devices: '在線終端', speed: '峰值速率', unlimitedDevices: '不限終端', unlimitedSpeed: '不限速率', unitDevice: ' 台' },
    'en-US': { devices: 'Devices', speed: 'Peak Speed', unlimitedDevices: 'Unlimited', unlimitedSpeed: 'Unthrottled', unitDevice: '' },
    'ja-JP': { devices: '同時接続', speed: '最大通信速度', unlimitedDevices: '無制限', unlimitedSpeed: '速度制限なし', unitDevice: ' 台' },
    'ko-KR': { devices: '동시 기기', speed: '최대 속도', unlimitedDevices: '무제한', unlimitedSpeed: '속도 무제한', unitDevice: '대' }
  }
  return map[currentLocale.value] || map['zh-CN']
})

// 默认示例套餐 HTML 模板（未连接后端时的中性展示，地区与品牌自动跟随真实配置）
const buildFallbackPlanHtml = () => {
  const brand = appName.value
  const stats = guestStats.value
  const regionChipsHtml =
    stats?.is_live_nodes && stats.regions.length > 0
      ? stats.regions
          .map(r => `<span class="p7-reg"><b>${r.code}</b>${r.name}</span>`)
          .join('')
      : `<span class="p7-reg">全球多区域覆盖</span>`

  const protocolChipsHtml =
    stats?.is_live_nodes && stats.protocols.length > 0
      ? stats.protocols
          .slice(0, 3)
          .map((p, i) => `<span class="p7-line-chip${i === 1 ? ' c2' : i === 2 ? ' c3' : ''}">${p}</span>`)
          .join('')
      : `<span class="p7-line-chip">TLS 1.3</span><span class="p7-line-chip c2">加密专线</span><span class="p7-line-chip c3">智能分流</span>`

  return `<style>
.p7-bento{display:flex;flex-direction:column;gap:10px;font-size:12.5px;color:#334155;line-height:1.55}
.p7-card{background:linear-gradient(180deg,#ffffff 0%,#f8fafc 100%);border:1px solid rgba(15,23,42,0.07);border-radius:14px;padding:12px 13px;box-shadow:0 4px 14px -10px rgba(15,23,42,0.08)}
.p7-hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:9px}
.p7-hd-l{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:650;color:#0f172a}
.p7-ico{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:6px;background:rgba(3,105,161,0.09);color:#0369a1}
.p7-ico.teal{background:rgba(13,148,136,0.10);color:#0d9488}
.p7-ico.emerald{background:rgba(5,150,105,0.10);color:#059669}
.p7-tag{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10px;font-weight:700;letter-spacing:0.06em;padding:2px 7px;border-radius:999px;background:rgba(15,23,42,0.05);color:#64748b}
.p7-tag.ok{background:rgba(16,185,129,0.11);color:#059669}
.p7-tag.vip{background:rgba(3,105,161,0.10);color:#0369a1}
.p7-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.p7-stat{background:#f1f5f9;border:1px solid rgba(15,23,42,0.04);border-radius:10px;padding:7px 6px;text-align:center}
.p7-stat-k{display:block;font-size:11px;color:#64748b;margin-bottom:2px}
.p7-stat-v{display:block;font-size:12.5px;font-weight:700;color:#0f172a;white-space:nowrap}
.p7-stat-v.teal{color:#0d9488}
.p7-stat-v.blue{color:#0369a1}
.p7-lines{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:7px}
.p7-line-chip{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;font-weight:700;padding:2.5px 8px;border-radius:7px;background:rgba(3,105,161,0.08);color:#0369a1;border:1px solid rgba(3,105,161,0.16)}
.p7-line-chip.c2{background:rgba(13,148,136,0.09);color:#0d9488;border-color:rgba(13,148,136,0.18)}
.p7-line-chip.c3{background:rgba(5,150,105,0.09);color:#059669;border-color:rgba(5,150,105,0.18)}
.p7-desc{font-size:12px;color:#64748b;line-height:1.58}
.p7-regions{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:9px}
.p7-reg{display:inline-flex;align-items:center;gap:4px;padding:2px 7.5px;border-radius:999px;background:#f1f5f9;border:1px solid rgba(15,23,42,0.06);font-size:11.5px;color:#334155;font-weight:500}
.p7-reg b{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10px;font-weight:700;color:#0284c7}
.p7-promise{background:linear-gradient(135deg,rgba(240,249,255,0.92) 0%,rgba(240,253,250,0.92) 100%);border-color:rgba(14,165,233,0.16)}
.p7-seal{margin-top:8px;padding-top:7px;border-top:1px solid rgba(14,165,233,0.14);display:flex;align-items:center;justify-content:space-between;font-size:11px;font-weight:650;color:#0369a1;letter-spacing:0.03em}
</style>
<div class="p7-bento">
  <div class="p7-card">
    <div class="p7-hd">
      <span class="p7-hd-l"><span class="p7-ico"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg></span>套餐配额</span>
      <span class="p7-tag">CORE QUOTA</span>
    </div>
    <div class="p7-stats">
      <div class="p7-stat"><span class="p7-stat-k">流量额度</span><span class="p7-stat-v">{{transfer}} GB</span></div>
      <div class="p7-stat"><span class="p7-stat-k">速率限制</span><span class="p7-stat-v teal">{{speed}} Mbps</span></div>
      <div class="p7-stat"><span class="p7-stat-k">设备数量</span><span class="p7-stat-v blue">{{devices}} 台</span></div>
    </div>
  </div>
  <div class="p7-card">
    <div class="p7-hd">
      <span class="p7-hd-l"><span class="p7-ico teal"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg></span>加密传输架构</span>
      <span class="p7-tag vip">LOW LATENCY</span>
    </div>
    <div class="p7-lines">${protocolChipsHtml}</div>
    <div class="p7-desc">严选高可用中转线路，智能择优路由，保障稳定低延迟的网络连接体验。</div>
  </div>
  <div class="p7-card">
    <div class="p7-hd">
      <span class="p7-hd-l"><span class="p7-ico emerald"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8"/><path d="M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></svg></span>覆盖地区</span>
      <span class="p7-tag ok">MULTI REGION</span>
    </div>
    <div class="p7-regions">${regionChipsHtml}</div>
  </div>
  <div class="p7-card p7-promise">
    <div class="p7-hd" style="margin-bottom:5px">
      <span class="p7-hd-l"><span class="p7-ico"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg></span>${brand} · 服务承诺</span>
    </div>
    <div class="p7-desc">感谢选择 ${brand}！我们致力于以高可用中转节点与加密传输协议，守护您每一次稳定顺畅的网络连接。</div>
    <div class="p7-seal"><span>品质线路</span><span>·</span><span>稳定连接</span><span>·</span><span>用心服务</span></div>
  </div>
</div>`
}

// 未连接后端或未配置公开套餐时的中性展示示例
const defaultPlans = computed<DisplayPlan[]>(() => {
  const html = buildFallbackPlanHtml()
  const brand = appName.value
  return [
    {
      id: 101,
      name: `${brand} · 基础版`,
      mainPrice: '¥9.9',
      mainPeriod: '月',
      hasNumericPrice: true,
      priceInteger: '9',
      priceDecimal: '9',
      cycleTags: ['月'],
      transfer_enable: 100,
      device_limit: 2,
      speed_limit: 0,
      rawContent: html
    },
    {
      id: 102,
      name: `${brand} · 标准版`,
      mainPrice: '¥19.9',
      mainPeriod: '月',
      hasNumericPrice: true,
      priceInteger: '19',
      priceDecimal: '9',
      cycleTags: ['月', '季', '年'],
      transfer_enable: 200,
      device_limit: 4,
      speed_limit: 0,
      rawContent: html
    },
    {
      id: 103,
      name: `${brand} · 旗舰版`,
      mainPrice: '¥39.9',
      mainPeriod: '月',
      hasNumericPrice: true,
      priceInteger: '39',
      priceDecimal: '9',
      cycleTags: ['月', '季', '年'],
      transfer_enable: 500,
      device_limit: 6,
      speed_limit: 0,
      rawContent: html
    }
  ]
})

const fetchGuestPlans = async () => {
  isLoadingPlans.value = true
  try {
    const response = await fetch(`/api/guest/plans?lang=${currentLocale.value}`)
    const result = await response.json()
    if (response.ok && result.success && Array.isArray(result.data)) {
      apiPlans.value = result.data
    } else {
      apiPlans.value = []
    }
  } catch {
    apiPlans.value = []
  } finally {
    isLoadingPlans.value = false
    nextTick(() => {
      indicatorTick.value++
    })
  }
}

const decomposePriceCents = (cents: number) => {
  const yuan = cents / 100
  const fixed = yuan.toFixed(2)
  const [intPart, decPart] = fixed.split('.')
  return {
    full: `¥${decPart === '00' ? intPart : fixed}`,
    intPart,
    decPart: decPart === '00' ? '' : decPart.replace(/0$/, '')
  }
}

const formatTraffic = (transferEnable: number) => {
  if (!transferEnable) return '0 GB'
  if (transferEnable > 1000000000) {
    const gb = transferEnable / (1024 * 1024 * 1024)
    return gb >= 1024 ? `${(gb / 1024).toFixed(1)} TB` : `${gb.toFixed(0)} GB`
  }
  return transferEnable >= 1024
    ? `${(transferEnable / 1024).toFixed(1)} TB`
    : `${transferEnable} GB`
}

const formatDevices = (limit?: number | null) => {
  if (!limit || limit <= 0) return specLabels.value.unlimitedDevices
  return `${limit}${specLabels.value.unitDevice}`
}

const formatSpeed = (limit?: number | null) => {
  if (!limit || limit <= 0) return specLabels.value.unlimitedSpeed
  return limit >= 1000 ? `${(limit / 1000).toFixed(1)} Gbps` : `${limit} Mbps`
}

const extractCycleTags = (plan: ApiPlan): string[] => {
  const tags: string[] = []
  if (plan.month_price !== null && plan.month_price !== undefined) tags.push(tString('zujike.pricing.monthly'))
  if (plan.quarter_price !== null && plan.quarter_price !== undefined) tags.push(tString('zujike.pricing.quarterly'))
  if (plan.half_year_price !== null && plan.half_year_price !== undefined) tags.push(tString('zujike.pricing.halfYearly'))
  if (plan.year_price !== null && plan.year_price !== undefined) tags.push(tString('zujike.pricing.yearly'))
  if (plan.onetime_price !== null && plan.onetime_price !== undefined) tags.push(tString('zujike.pricing.onetime'))
  return tags
}

const convertApiPlanToDisplay = (plan: ApiPlan): DisplayPlan => {
  const priceCandidates: Array<{ cents: number | null | undefined; period: string }> = [
    { cents: plan.month_price, period: tString('zujike.pricing.monthly') },
    { cents: plan.quarter_price, period: tString('zujike.pricing.quarterly') },
    { cents: plan.half_year_price, period: tString('zujike.pricing.halfYearly') },
    { cents: plan.year_price, period: tString('zujike.pricing.yearly') },
    { cents: plan.two_year_price, period: `2${tString('zujike.pricing.yearly')}` },
    { cents: plan.three_year_price, period: `3${tString('zujike.pricing.yearly')}` },
    { cents: plan.onetime_price, period: tString('zujike.pricing.onetime') }
  ]

  const matched = priceCandidates.find(item => item.cents !== null && item.cents !== undefined)

  if (matched && matched.cents !== null && matched.cents !== undefined) {
    const parts = decomposePriceCents(matched.cents)
    return {
      id: plan.id,
      name: plan.name,
      mainPrice: parts.full,
      mainPeriod: matched.period,
      hasNumericPrice: true,
      priceInteger: parts.intPart,
      priceDecimal: parts.decPart,
      cycleTags: extractCycleTags(plan),
      rawContent: plan.content?.trim() || '',
      transfer_enable: plan.transfer_enable,
      device_limit: plan.device_limit,
      speed_limit: plan.speed_limit
    }
  }

  return {
    id: plan.id,
    name: plan.name,
    mainPrice: tString('zujike.pricing.contactService'),
    mainPeriod: '',
    hasNumericPrice: false,
    priceInteger: '',
    priceDecimal: '',
    cycleTags: [],
    rawContent: plan.content?.trim() || '',
    transfer_enable: plan.transfer_enable,
    device_limit: plan.device_limit,
    speed_limit: plan.speed_limit
  }
}

const regularPlans = computed(() =>
  apiPlans.value.filter(plan => {
    if (plan.show !== undefined && plan.show !== 1) return false
    return (
      plan.month_price !== null ||
      plan.quarter_price !== null ||
      plan.half_year_price !== null ||
      plan.year_price !== null ||
      plan.two_year_price !== null ||
      plan.three_year_price !== null
    )
  })
)

const onetimePlans = computed(() =>
  apiPlans.value.filter(plan => {
    if (plan.show !== undefined && plan.show !== 1) return false
    return plan.onetime_price !== null && plan.onetime_price !== undefined
  })
)

const allPlans = computed(() =>
  apiPlans.value.filter(plan => plan.show === undefined || plan.show === 1)
)

const currentPlans = computed(() => {
  if (planType.value === 'all') return allPlans.value
  return planType.value === 'regular' ? regularPlans.value : onetimePlans.value
})

const planTypeTabs = computed((): Array<{ value: PlanFilterType; label: string; count: number }> => [
  {
    value: 'all',
    label: getAllPlansTabLabel(currentLocale.value),
    count: allPlans.value.length
  },
  {
    value: 'regular',
    label: tString('zujike.pricing.planTypes.regular'),
    count: regularPlans.value.length
  },
  {
    value: 'onetime',
    label: tString('zujike.pricing.planTypes.onetime'),
    count: onetimePlans.value.length
  }
])

const handleSetPlanType = (type: PlanFilterType) => {
  planType.value = type
  nextTick(() => {
    indicatorTick.value++
  })
}

const displayPlans = computed<DisplayPlan[]>(() => {
  if (apiPlans.value.length > 0) {
    const orderedRawPlans =
      planType.value === 'all'
        ? sortPlansRegularFirst(currentPlans.value, { sortBySortField: true })
        : currentPlans.value.slice().sort((a, b) => (a.sort || 0) - (b.sort || 0))
    return orderedRawPlans.map(convertApiPlanToDisplay)
  }
  return defaultPlans.value
})

const isFeaturedPlan = (index: number, total: number) => {
  if (total >= 2) return index === 1
  return false
}

// 检测后台描述是否已自带参数表（Markdown 表格 / HTML table / 显式流量速率参数项），避免卡片内重复展示参数条
const hasCustomSpecTable = (rawContent?: string) => {
  if (!rawContent) return false
  if (/<table\b/i.test(rawContent)) return true
  if (/^\s*\|.+\|/m.test(rawContent)) return true
  return /(?:流量额度|速率限制|设备数量)/.test(rawContent)
}

const goToPlans = () => {
  router.push('/plans')
}

watch(currentLocale, () => {
  nextTick(() => {
    indicatorTick.value++
  })
})

onMounted(async () => {
  await Promise.all([
    getGlobalConfig().then(cfg => {
      appConfig.value = cfg
    }).catch(() => {}),
    fetchGuestStats().then(stats => {
      guestStats.value = stats
    }),
    fetchGuestPlans()
  ])
})
</script>

<style scoped>
.zujike-pricing {
  position: relative;
  z-index: 2;
  width: 100%;
  overflow-x: hidden;
  overflow-x: clip;
  padding: 108px 28px 96px;
  background:
    radial-gradient(ellipse 65% 45% at 50% 34%, rgba(14, 165, 233, 0.06) 0%, rgba(13, 148, 136, 0.04) 48%, transparent 74%),
    linear-gradient(180deg, #f2f5fa 0%, #eef2f8 100%);
  color: #0f172a;
}

.zujike-pricing,
.zujike-pricing * {
  transform-style: flat;
}

.pricing-container {
  max-width: 1248px;
  margin: 0 auto;
}

/* ==================== 顶部标题区 ==================== */
.section-header {
  text-align: center;
  margin-bottom: 42px;
}

.section-eyebrow {
  display: inline-block;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.14em;
  color: #0369a1;
  background: rgba(14, 165, 233, 0.10);
  border: 1px solid rgba(14, 165, 233, 0.20);
  border-radius: 999px;
  padding: 4px 13px;
  margin-bottom: 14px;
}

.ui-h {
  text-align: center;
  font-size: clamp(34px, 3.8vw, 48px);
  line-height: 1.2;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: #0f172a;
  min-width: 0;
  margin: 0;
}

.section-subtitle {
  max-width: 620px;
  margin: 14px auto 0;
  font-size: 15px;
  line-height: 1.65;
  color: #64748b;
}

/* ==================== 滑动分类胶囊 ==================== */
.plan-type-tabs {
  text-align: center;
  margin: 0 0 46px;
}

.tabs-container {
  position: relative;
  display: inline-flex;
  background: rgba(15, 23, 42, 0.05);
  border-radius: 999px;
  padding: 4px;
  border: 1px solid rgba(15, 23, 42, 0.05);
}

.tab-indicator {
  position: absolute;
  top: 4px;
  bottom: 4px;
  left: 0;
  background: #ffffff;
  border-radius: 999px;
  transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), width 0.3s cubic-bezier(0.22, 1, 0.36, 1);
  z-index: 0;
  box-shadow: 0 4px 12px -4px rgba(15, 23, 42, 0.10);
}

.tab-button {
  position: relative;
  z-index: 1;
  padding: 10px 22px;
  border: none;
  background: transparent;
  color: #64748b;
  font-size: 14px;
  font-weight: 500;
  border-radius: 999px;
  cursor: pointer;
  transition: color 0.25s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-width: 112px;
}

.tab-button:hover,
.tab-button.tab-active {
  color: #0f172a;
}

.tab-count {
  background: rgba(15, 23, 42, 0.06);
  color: #475569;
  padding: 1px 8px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
}

.tab-active .tab-count {
  background: rgba(14, 165, 233, 0.12);
  color: #0369a1;
}

/* ==================== 加载与空状态 ==================== */
.loading-state,
.empty-state {
  text-align: center;
  padding: 56px 24px;
  color: #64748b;
}

.loading-spinner {
  display: inline-block;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 2.5px solid rgba(15, 23, 42, 0.10);
  border-top-color: #0284c7;
  animation: spin 0.8s linear infinite;
  margin-bottom: 12px;
}

.loading-state p {
  font-size: 14.5px;
  margin: 0;
}

.empty-state {
  background: rgba(255, 255, 255, 0.75);
  border: 1px solid rgba(15, 23, 42, 0.06);
  border-radius: 22px;
  margin: 16px auto;
  max-width: 460px;
  backdrop-filter: blur(12px);
}

.empty-icon {
  color: #94a3b8;
  margin-bottom: 12px;
}

.empty-icon svg {
  display: inline-block;
}

.empty-title {
  font-size: 18px;
  font-weight: 650;
  color: #0f172a;
  margin: 0 0 6px;
}

.empty-description {
  font-size: 14px;
  margin: 0;
}

/* ==================== 订阅套餐卡片网格 ==================== */
.pricing-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(312px, 388px));
  justify-content: center;
  align-items: stretch;
  gap: 24px;
}

.plan-card {
  position: relative;
  display: flex;
  flex-direction: column;
  background: rgba(255, 255, 255, 0.88);
  border: 1px solid rgba(15, 23, 42, 0.07);
  border-radius: 24px;
  padding: 28px 26px 26px;
  backdrop-filter: blur(14px);
  box-shadow: 0 16px 38px -24px rgba(15, 23, 42, 0.12);
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.28s ease, border-color 0.28s ease;
  text-align: left;
}

.plan-card:hover {
  transform: translateY(-6px);
  border-color: rgba(3, 105, 161, 0.24);
  box-shadow: 0 24px 48px -22px rgba(15, 23, 42, 0.18);
}

/* 推荐主推卡片：顶部深海青蓝微光饰条 + 立体抬升 */
.plan-card.is-featured {
  background: #ffffff;
  border-color: rgba(2, 132, 199, 0.28);
  box-shadow:
    0 22px 50px -22px rgba(3, 105, 161, 0.20),
    0 0 0 1px rgba(2, 132, 199, 0.08);
}

.plan-card.is-featured::before {
  content: '';
  position: absolute;
  top: 0;
  left: 24px;
  right: 24px;
  height: 3px;
  border-radius: 0 0 999px 999px;
  background: linear-gradient(90deg, #0284c7 0%, #0d9488 60%, #10b981 100%);
}

.featured-ribbon {
  position: absolute;
  top: -12px;
  right: 24px;
  padding: 3px 12px;
  border-radius: 999px;
  background: linear-gradient(135deg, #0f172a 0%, #0369a1 100%);
  color: #ffffff;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  box-shadow: 0 6px 16px -6px rgba(3, 105, 161, 0.45);
}

/* 卡片头部 */
.card-header {
  padding-bottom: 18px;
}

.title-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.plan-name {
  margin: 0;
  font-size: 19px;
  line-height: 1.35;
  font-weight: 650;
  color: #0f172a;
}

.traffic-pill {
  flex-shrink: 0;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.02em;
  color: #0369a1;
  background: rgba(14, 165, 233, 0.10);
  border: 1px solid rgba(14, 165, 233, 0.20);
  padding: 3px 10px;
  border-radius: 999px;
}

.price-summary-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.mobile-expand-btn,
.mobile-key-summary {
  display: none;
}

.plan-collapsible-detail {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.price-row {
  display: flex;
  align-items: baseline;
  gap: 2px;
  font-variant-numeric: tabular-nums;
}

.price-currency {
  font-size: 20px;
  font-weight: 650;
  color: #0f172a;
  margin-right: 2px;
}

.price-integer {
  font-size: 44px;
  line-height: 1;
  font-weight: 750;
  letter-spacing: -0.035em;
  background: linear-gradient(135deg, #0f172a 0%, #0369a1 72%, #0d9488 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.price-decimal {
  font-size: 20px;
  font-weight: 700;
  color: #0369a1;
}

.price-period {
  margin-left: 6px;
  font-size: 14px;
  font-weight: 500;
  color: #64748b;
}

.price-custom {
  font-size: 26px;
  line-height: 1.3;
  font-weight: 700;
  color: #0f172a;
}

.cycle-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 12px;
}

.cycle-chip {
  font-size: 11.5px;
  font-weight: 500;
  color: #64748b;
  background: rgba(15, 23, 42, 0.045);
  padding: 2px 9px;
  border-radius: 6px;
}

/* 双栏核心参数格 */
.specs-strip {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  padding: 12px 14px;
  border-radius: 14px;
  background: #f5f7fb;
  border: 1px solid rgba(15, 23, 42, 0.05);
  margin-bottom: 18px;
}

.spec-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.spec-cell + .spec-cell {
  padding-left: 12px;
  border-left: 1px solid rgba(15, 23, 42, 0.07);
}

.spec-meta {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: #64748b;
}

.spec-meta svg {
  width: 13.5px;
  height: 13.5px;
  color: #0284c7;
}

.spec-value {
  font-size: 14px;
  font-weight: 650;
  color: #0f172a;
}

.spec-value.is-highlight {
  color: #0d9488;
}

/* 套餐特性详情区（主题色注入 PlanContentRenderer） */
.card-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 4px 2px 22px;
  color: #334155;
  --pcr-accent: #0d9488;
  --pcr-strong: #0369a1;
}

.zujike-plan-renderer {
  flex: 1;
}

/* 底部购买按钮 */
.card-footer {
  margin-top: auto;
}

.buy-button {
  appearance: none;
  width: 100%;
  height: 48px;
  border-radius: 999px;
  border: 1px solid rgba(15, 23, 42, 0.12);
  background: rgba(15, 23, 42, 0.04);
  color: #0f172a;
  font-size: 14.5px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  transition: all 0.24s cubic-bezier(0.22, 1, 0.36, 1);
}

.buy-button:hover {
  background: #0f172a;
  border-color: #0f172a;
  color: #ffffff;
  transform: translateY(-2px);
  box-shadow: 0 14px 28px -12px rgba(15, 23, 42, 0.32);
}

.buy-button-featured {
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 65%, #0f304d 100%);
  border-color: transparent;
  color: #ffffff;
  box-shadow: 0 14px 28px -12px rgba(15, 23, 42, 0.32);
}

.buy-button-featured:hover {
  filter: brightness(1.08);
  box-shadow: 0 18px 34px -12px rgba(15, 23, 42, 0.42);
}

.buy-button svg {
  transition: transform 0.22s ease;
}

.buy-button:hover svg {
  transform: translateX(3px);
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 768px) {
  .zujike-pricing {
    padding: 64px 16px 64px;
  }

  .section-header {
    margin-bottom: 28px;
  }

  .plan-type-tabs {
    margin-bottom: 28px;
  }

  .tabs-container {
    display: flex;
    width: 100%;
    max-width: 440px;
    margin: 0 auto;
  }

  .tab-button {
    flex: 1;
    min-width: 0;
    padding: 9px 10px;
    font-size: 13px;
    gap: 5px;
    white-space: nowrap;
  }

  .pricing-grid {
    grid-template-columns: minmax(0, 1fr);
    max-width: 440px;
    width: 100%;
    margin: 0 auto;
    gap: 14px;
  }

  .plan-card {
    padding: 18px 18px;
    border-radius: 20px;
  }

  .plan-card:hover {
    transform: none;
  }

  .card-header {
    padding-bottom: 0;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }

  .title-row {
    margin-bottom: 10px;
  }

  .plan-name {
    font-size: 17px;
  }

  .price-integer {
    font-size: 32px;
  }

  .price-currency,
  .price-decimal {
    font-size: 17px;
  }

  .desktop-cycle-tags {
    display: none;
  }

  .mobile-expand-btn {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;
    padding: 5px 11px;
    border-radius: 999px;
    border: 1px solid rgba(3, 105, 161, 0.18);
    background: rgba(14, 165, 233, 0.08);
    color: #0369a1;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .mobile-expand-chevron {
    transition: transform 0.24s ease;
  }

  .mobile-expand-chevron.is-rotated {
    transform: rotate(180deg);
  }

  .mobile-key-summary {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    margin-top: 10px;
    padding-top: 10px;
    border-top: 1px dashed rgba(15, 23, 42, 0.08);
    font-size: 12px;
    color: #64748b;
  }

  .mobile-key-chip {
    font-weight: 500;
    color: #475569;
  }

  .mobile-key-dot {
    color: #cbd5e1;
  }

  .plan-collapsible-detail {
    display: none;
  }

  .plan-card.is-mobile-expanded .plan-collapsible-detail {
    display: flex;
    margin-top: 14px;
    padding-top: 14px;
    border-top: 1px solid rgba(15, 23, 42, 0.07);
  }

  .plan-card.is-mobile-expanded .mobile-key-summary {
    display: none;
  }
}
</style>
