<template>
  <div class="admin-layout" :style="{ '--sidebar-width': sidebarCollapsed ? '80px' : '280px', '--header-height': '72px' }">
    <!-- 侧边栏 -->
    <div class="admin-sidebar" :class="{ 'collapsed': sidebarCollapsed }">
      <!-- 侧边栏头部 -->
      <div class="sidebar-header">
        <div class="sidebar-header-content">
          <div class="logo-section" @click="handleLogoClick">
            <!-- 收缩状态：显示与官方 APP 统一的白底星环超椭圆图标 -->
            <div v-if="sidebarCollapsed" class="collapsed-logo">
              <img src="/brand/planet7-app-icon.png?v=6" :alt="appTitle" class="collapsed-mark" />
            </div>

            <!-- 展开状态：全站统一Logo（图片URL自动显示图片，文字/字母显示文字Logo，SIZE控制大小） -->
            <template v-else>
              <img
                v-if="logoInfo.isImage"
                :src="logoInfo.imageUrl"
                :alt="appTitle"
                :style="{
                  height: logoInfo.size + 'px',
                  width: 'auto',
                  maxWidth: '100%'
                }"
                @error="handleImageError"
                @load="handleImageLoad"
                class="logo-img"
              />
              <div v-else class="text-logo">
                <img src="/brand/planet7-mark.png?v=6" alt="" class="text-logo-mark" />
                <div
                  class="text-logo-content"
                  :style="{
                    fontSize: Math.min(logoInfo.size, 22) + 'px',
                    fontWeight: 700,
                    color: '#1d1d1f'
                  }"
                >{{ logoInfo.text }}</div>
              </div>
            </template>
          </div>
        </div>
      </div>

      <!-- 导航菜单 -->
      <div class="sidebar-menu">
        <!-- 分组菜单显示 -->
        <div
          v-for="group in adminMenuGroups"
          :key="group.title"
          class="menu-section"
        >
          <!-- 分组标题 -->
          <div v-if="!sidebarCollapsed" class="menu-section-title">{{ group.title }}</div>

          <!-- 分组内的菜单项 -->
          <div
            v-for="item in group.items"
            :key="item.key"
            class="menu-item"
            :class="{ 'active': activeKey === item.key, 'has-children': item.children }"
            @click="handleMenuClick(item)"
          >
            <div class="menu-item-content">
              <div class="menu-icon">
                <component :is="getIconComponent(item.icon)" />
              </div>
              <span v-if="!sidebarCollapsed" class="menu-label">{{ item.label }}</span>
            </div>
            <div v-if="item.children && !sidebarCollapsed" class="menu-children">
              <div
                v-for="child in item.children"
                :key="child.key"
                class="menu-child-item"
                :class="{ 'active': activeKey === child.key }"
                @click.stop="handleMenuSelect(child.key)"
              >
                {{ child.label }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 浮动收缩按钮 -->
      <div class="floating-collapse-btn" @click="toggleSidebar">
        <div class="collapse-btn-inner">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" :class="{ 'rotated': sidebarCollapsed }">
            <path d="M15 18L9 12L15 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <div class="collapse-tooltip">
          {{ sidebarCollapsed ? '展开' : '收起' }}
        </div>
      </div>
    </div>

    <!-- 主要内容区域 -->
    <div class="main-area">
      <!-- 顶部导航栏 -->
      <div class="admin-top-header">
        <div class="admin-header-content">
          <div class="header-left">
            <div class="ios-page-header">
              <div class="page-title-container">
                <h1 class="page-title">{{ currentPageTitle }}</h1>
                <div class="page-subtitle">{{ currentPageSubtitle }}</div>
                <div class="page-breadcrumb">
                  <span class="breadcrumb-home" @click="router.push({ name: 'AdminDashboard' })">
                    首页
                  </span>
                  <span class="breadcrumb-chevron">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                      <path d="M9 18L15 12L9 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                  </span>
                  <span class="breadcrumb-current">{{ currentPageTitle }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="header-right">
            <div class="header-actions">
              <!-- 管理员用户菜单 -->
              <div class="admin-user-menu" @click="showUserDropdown = !showUserDropdown">
                <div class="user-avatar">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                  </svg>
                </div>
                <div class="user-info">
                  <div class="user-name">管理员</div>
                  <div class="user-role">Administrator</div>
                </div>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="6,9 12,15 18,9"/>
                </svg>
              </div>

              <!-- 用户下拉菜单 -->
              <div v-if="showUserDropdown" class="user-dropdown">
                <div class="dropdown-item" @click.stop="logout">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                    <polyline points="16,17 21,12 16,7"/>
                    <line x1="21" y1="12" x2="9" y2="12"/>
                  </svg>
                  退出登录
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 主内容区域 -->
      <div class="admin-content">
        <router-view />
      </div>
    </div>
  </div>
</template>


<script setup lang="ts">
import { ref, computed, h, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { getLogoConfig } from '@/utils/configLoader'

const router = useRouter()

// 响应式数据
const sidebarCollapsed = ref(false)
const showUserDropdown = ref(false)

// 全站统一 Logo 解析
const logoInfo = computed(() => getLogoConfig((window as any).V2BOARD_CONFIG))
const logoConfig = computed(() => (window as any).V2BOARD_CONFIG?.LOGO || {})

// 品牌文字
const brandText = computed(() => {
  return logoConfig.value.TEXT || ''
})

// 站点标题（统一来自 LOGO 配置）
const appTitle = computed(() => logoInfo.value.text)

// 字体处理函数
const getFontFamily = () => {
  const fontFamily = logoConfig.value.FONT_FAMILY || 'Inter'

  // 字体映射表
  const fontMap: Record<string, string> = {
    'Inter': '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    'SF Pro': '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", sans-serif',
    'Helvetica': '"Helvetica Neue", Helvetica, Arial, sans-serif',
    'Arial': 'Arial, sans-serif',
    'Georgia': 'Georgia, serif',
    'Times': '"Times New Roman", Times, serif',
    'Courier': '"Courier New", Courier, monospace',
    'Verdana': 'Verdana, sans-serif'
  }

  return fontMap[fontFamily] || fontMap['Inter']
}

// 字体类生成函数
const getFontClass = () => {
  const fontFamily = logoConfig.value.FONT_FAMILY || 'Inter'

  // 字体名称到CSS类的映射
  const fontClassMap: Record<string, string> = {
    'Inter': 'font-inter',
    'SF Pro': 'font-sf-pro',
    'Helvetica': 'font-helvetica',
    'Arial': 'font-arial',
    'Georgia': 'font-georgia',
    'Times': 'font-times',
    'Courier': 'font-courier',
    'Verdana': 'font-verdana'
  }

  return fontClassMap[fontFamily] || 'font-inter'
}

// Logo图片错误处理
const showFallback = ref(false)
const fallbackImg = ref<HTMLImageElement>()

const handleImageError = () => {
  showFallback.value = true
}

const handleImageLoad = () => {
  // 图片加载成功，确保不显示备用图片
  showFallback.value = false
}

const handleFallbackError = () => {
  // 如果备用图片也加载失败，隐藏图片容器，显示默认SVG
  showFallback.value = false
}

// Logo点击处理
const handleLogoClick = () => {
  if (logoConfig.value.CLICK_URL) {
    if (logoConfig.value.OPEN_IN_NEW_TAB) {
      window.open(logoConfig.value.CLICK_URL, '_blank')
    } else {
      window.location.href = logoConfig.value.CLICK_URL
    }
  }
}

// 切换侧边栏
const toggleSidebar = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value
}

// 管理员菜单配置
const adminMenuGroups = computed(() => [
  {
    title: '系统概览',
    items: [
      {
        key: 'Dashboard',
        label: '仪表盘',
        icon: 'DashboardIcon',
        route: '/admin/dashboard'
      }
    ]
  },
  {
    title: '用户管理',
    items: [
      {
        key: 'Users',
        label: '用户管理',
        icon: 'UsersIcon',
        route: '/admin/users'
      },
      {
        key: 'Tickets',
        label: '工单管理',
        icon: 'TicketIcon',
        route: '/admin/tickets'
      }
    ]
  },
  {
    title: '服务管理',
    items: [
      {
        key: 'Plans',
        label: '套餐配置',
        icon: 'PlansIcon',
        route: '/admin/plans'
      },
      {
        key: 'Nodes',
        label: '节点管理',
        icon: 'NodesIcon',
        route: '/admin/nodes'
      },
      {
        key: 'ServerGroups',
        label: '权限组管理',
        icon: 'ServerGroupsIcon',
        route: '/admin/server-groups'
      }
    ]
  },
  {
    title: '营销管理',
    items: [
      {
        key: 'Coupons',
        label: '优惠券管理',
        icon: 'CouponsIcon',
        route: '/admin/coupons'
      },
      {
        key: 'GiftCards',
        label: '礼品卡管理',
        icon: 'GiftCardsIcon',
        route: '/admin/giftcards'
      },
      {
        key: 'Notices',
        label: '公告管理',
        icon: 'NoticeIcon',
        route: '/admin/notices'
      }
    ]
  },
  {
    title: '用户功能',
    items: [
      {
        key: 'Checkin',
        label: '签到配置',
        icon: 'CheckinIcon',
        route: '/admin/checkin'
      },
      {
        key: 'Lottery',
        label: '抽奖配置',
        icon: 'LotteryIcon',
        route: '/admin/lottery'
      },
      {
        key: 'TrafficRate',
        label: '流量倍率',
        icon: 'TrafficIcon',
        route: '/admin/traffic-rate'
      },
      {
        key: 'AutoSpeedlimit',
        label: '自动限速',
        icon: 'SpeedIcon',
        route: '/admin/auto-speedlimit'
      }
    ]
  }
])

// 当前激活的菜单项
const activeKey = computed(() => {
  const path = router.currentRoute.value.path
  if (path === '/admin' || path === '/admin/dashboard') return 'Dashboard'
  if (path === '/admin/plans') return 'Plans'
  if (path === '/admin/nodes') return 'Nodes'
  if (path === '/admin/server-groups') return 'ServerGroups'
  if (path === '/admin/users') return 'Users'
  if (path === '/admin/coupons') return 'Coupons'
  if (path === '/admin/giftcards') return 'GiftCards'
  if (path === '/admin/notices') return 'Notices'
  if (path === '/admin/tickets') return 'Tickets'
  if (path === '/admin/checkin') return 'Checkin'
  if (path === '/admin/lottery') return 'Lottery'
  if (path === '/admin/traffic-rate') return 'TrafficRate'
  if (path === '/admin/auto-speedlimit') return 'AutoSpeedlimit'
  return 'Dashboard'
})

// 当前页面标题
const currentPageTitle = computed(() => {
  const key = activeKey.value
  for (const group of adminMenuGroups.value) {
    for (const item of group.items) {
      if (item.key === key) {
        return item.label
      }
    }
  }
  return '仪表盘'
})

// 当前页面副标题
const currentPageSubtitle = computed(() => {
  const key = activeKey.value
  const subtitles = {
    'Dashboard': '系统概览与数据统计',
    'Plans': '管理套餐配置与定价',
    'Nodes': '管理服务器节点配置',
    'ServerGroups': '管理用户权限组',
    'Users': '管理用户账户与权限',
    'Coupons': '管理优惠券与促销活动',
    'GiftCards': '管理礼品卡与兑换码',
    'Notices': '管理系统公告与通知',
    'Tickets': '处理用户工单与客服',
    'Checkin': '配置用户签到奖励',
    'Lottery': '设置抽奖活动规则',
    'TrafficRate': '管理节点流量倍率',
    'AutoSpeedlimit': '配置自动限速规则'
  }
  return subtitles[key] || '管理后台'
})

// 菜单点击处理
const handleMenuClick = (item: any) => {
  if (item.route) {
    router.push(item.route)
  }
}

// 菜单选择处理
const handleMenuSelect = (key: string) => {
  // 处理子菜单选择
}

// 菜单图标组件
const DashboardIcon = () => h('svg', {
  width: '18',
  height: '18',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': '2'
}, [
  h('rect', { x: '3', y: '3', width: '7', height: '7' }),
  h('rect', { x: '14', y: '3', width: '7', height: '7' }),
  h('rect', { x: '14', y: '14', width: '7', height: '7' }),
  h('rect', { x: '3', y: '14', width: '7', height: '7' })
])

const PlansIcon = () => h('svg', {
  width: '18',
  height: '18',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': '2'
}, [
  h('rect', { x: '3', y: '4', width: '18', height: '18', rx: '2', ry: '2' }),
  h('line', { x1: '16', y1: '2', x2: '16', y2: '6' }),
  h('line', { x1: '8', y1: '2', x2: '8', y2: '6' }),
  h('line', { x1: '3', y1: '10', x2: '21', y2: '10' })
])

const NodesIcon = () => h('svg', {
  width: '18',
  height: '18',
  viewBox: '0 0 1150 1024',
  fill: 'currentColor'
}, [
  h('path', { d: 'M489.462666 116.997071a159.339566 159.339566 0 0 0-307.221163 0H0v84.755769h182.241503a159.339566 159.339566 0 0 0 307.221163 0h660.9572v-84.755769zM335.852085 233.960753a74.584797 74.584797 0 1 1 74.584797-74.584797 74.584797 74.584797 0 0 1-74.584797 74.584797zM814.567781 352.617429A159.628565 159.628565 0 0 0 660.957199 469.580111H0v84.754769h660.957199a159.339566 159.339566 0 0 0 307.221163 0h182.241504V469.580111H968.177362A159.628565 159.628565 0 0 0 814.567781 352.617429z m0 233.925363a74.584797 74.584797 0 1 1 74.584796-74.584797 74.584797 74.584797 0 0 1-74.584796 74.584797zM335.852085 705.284468a159.628565 159.628565 0 0 0-153.610582 116.962682H0v84.755769h182.241503a159.339566 159.339566 0 0 0 307.221163 0h660.9572v-84.755769H489.462666a159.628565 159.628565 0 0 0-153.610581-116.962682z m0 233.925363a74.584797 74.584797 0 1 1 74.584797-74.584797 74.584797 74.584797 0 0 1-74.584797 74.584797z' })
])

const ServerGroupsIcon = () => h('svg', {
  width: '18',
  height: '18',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': '2'
}, [
  h('rect', { x: '3', y: '4', width: '18', height: '16', rx: '2' }),
  h('path', { d: 'M7 8h10' }),
  h('path', { d: 'M7 12h10' }),
  h('path', { d: 'M7 16h6' }),
  h('circle', { cx: '17', cy: '16', r: '2' }),
  h('path', { d: 'M15 18l2 2 4-4' })
])

const CouponsIcon = () => h('svg', {
  width: '18',
  height: '18',
  viewBox: '0 0 1024 1024',
  fill: 'currentColor'
}, [
  h('path', { d: 'M65.07 388.01c0-17.458 2.91-29.897 8.71-37.353 5.82-7.4 18.733-11.13 38.773-11.13H236.65v484.72H183.35c-14.22 0-28.26-0.148-42.19-0.472-13.894-0.293-23.423-0.475-28.606-0.475-17.422 0.657-29.716-2.254-36.826-8.73-7.11-6.436-10.656-18.73-10.656-36.843V638.135c0-7.092 1.109-12.474 3.382-16.003 2.273-3.563 6.965-6.001 14.094-7.273 2.564 0 6.091-0.947 10.638-2.874 4.51-1.965 9.056-5.057 13.567-9.24 4.545-4.18 8.42-9.71 11.656-16.474 3.201-6.766 4.837-15.06 4.837-24.735 0-14.875-4.055-26.477-12.148-34.878-8.075-8.438-16.603-13.276-25.66-14.549-7.11-1.29-12.293-3.382-15.53-6.328-3.237-2.91-4.838-7.892-4.838-15.003V388.01z m80.453-92.091V270.697c0-12.912 5.02-24.878 15.04-35.863 10.02-10.984 20.858-16.494 32.48-16.494h133.772v77.58H145.523zM935.65 506.272c-5.164 1.29-8.873 4.055-11.13 8.274-2.29 4.146-3.382 8.838-3.382 14.04 0 5.163 1.092 10.148 3.383 14.985 2.256 4.91 5.965 8.293 11.13 10.22 5.165 1.927 9.238 5.82 12.148 11.638 2.91 5.783 4.51 11.93 4.838 18.404 0.29 6.473-0.473 12.62-2.438 18.402-1.927 5.858-4.836 10.04-8.691 12.623-12.985 7.745-19.423 16.475-19.423 26.186 0 9.71 6.438 19.386 19.423 29.06 2.544 1.964 4.982 5.529 7.237 10.693 2.255 5.166 3.42 10.329 3.42 15.495 0 5.164-1.311 9.71-3.893 13.602-2.62 3.856-7.093 5.784-13.603 5.784h-52.302c-3.929 0-6-0.328-6.328-0.946-0.329-0.657 0.18-1.783 1.455-3.383 1.272-1.674 2.873-3.42 4.873-5.348 1.929-1.926 3.53-4.218 4.838-6.8 3.238-9.057 3.238-16.804 0-23.243-3.237-6.472-8.766-11.964-16.512-16.51-5.166-2.583-8.875-6.622-11.13-12.113-2.254-5.492-3.237-11.166-2.91-16.985 0.29-5.783 1.455-10.984 3.383-15.494 1.964-4.548 4.837-7.748 8.728-9.712 5.165-1.928 9.057-5.455 11.603-10.656 2.619-5.166 3.929-10.657 3.929-16.44 0-5.857-0.983-11.2-2.91-16.039-1.929-4.838-4.875-8.22-8.766-10.147-5.164-2.62-9.2-6.476-12.075-11.676-2.91-5.129-4.365-10.984-4.365-17.422 0-6.474 1.273-12.767 3.856-18.913 2.58-6.147 6.801-11.147 12.584-15.022 3.892-2.6 7.13-6.147 9.747-10.638 2.546-4.547 4.002-9.384 4.328-14.567 0.328-5.183-0.655-10.165-2.873-15.003-2.291-4.893-6.33-8.911-12.149-12.15-6.436-3.236-11.13-7.89-14.04-14.038-2.909-6.147-4.365-12.438-4.365-18.931 0-6.438 1.456-12.584 4.365-18.386 2.91-5.856 6.912-10.366 12.113-13.603 10.982-5.8 16.95-13.748 17.93-23.75 0.981-10.02 0.146-19.222-2.401-27.605-1.964-6.475-5.82-12.294-11.675-17.477-5.82-5.164-13.24-7.748-22.259-7.748H385.973v-76.597h545.823c4.51 0 8.4 1.637 11.639 4.874 3.2 3.2 5.31 7.075 6.29 11.62 0.983 4.51 0.62 9.202-0.98 14.04-1.638 4.837-4.693 8.91-9.239 12.147-3.856 3.2-7.238 7.401-10.147 12.584-2.91 5.183-4.51 10.493-4.838 16.022-0.327 5.475 0.473 10.984 2.402 16.458 1.963 5.51 5.492 9.53 10.656 12.13 7.13 3.875 12.439 9.203 16.04 15.985 3.528 6.784 5.31 13.567 5.31 20.368 0 6.783-1.782 13.076-5.31 18.896-3.601 5.8-8.584 10.02-15.057 12.62-7.13 2.565-12.259 6.292-15.495 11.13-3.238 4.855-5.02 10.166-5.348 15.985-0.327 5.838 0.982 11.475 3.892 16.986 2.91 5.474 7.603 10.165 14.04 14.038 6.474 3.91 11.166 9.057 14.075 15.531 2.911 6.439 4.22 12.93 3.893 19.367-0.364 6.476-1.964 12.476-4.874 17.95-2.875 5.513-7.238 8.568-13.095 9.205M809.625 491.74c-7.746 1.946-13.711 5.655-17.93 11.13-4.184 5.527-6.475 11.165-6.766 16.985-0.326 5.82 1.274 11.639 4.839 17.42 3.528 5.858 8.874 10.04 15.967 12.658 6.474 2.547 11.348 6.44 14.586 11.602 3.198 5.166 4.982 10.657 5.309 16.514 0.29 5.783-0.8 11.275-3.384 16.44-2.618 5.201-6.473 9.055-11.674 11.675-16.113 7.746-24.515 17.094-25.204 28.078-0.62 10.983 5.526 19.75 18.439 26.187 5.82 2.582 10.51 6.62 14.075 12.147 3.53 5.455 5.492 11.276 5.82 17.421 0.29 6.147-0.836 11.602-3.382 16.477-2.62 4.875-6.84 8.257-12.622 10.184-7.747 1.927-13.748 5.492-17.93 10.657-4.22 5.166-6.474 10.692-6.801 16.475-0.327 5.82 1.272 11.641 4.874 17.46 3.527 5.82 9.201 10.692 16.949 14.55 5.165 2.582 8.875 6.618 11.13 12.112 2.255 5.49 3.09 10.838 2.437 16.001-0.655 5.166-2.438 9.857-5.347 14.04-2.91 4.22-6.911 6.293-12.112 6.293H293.863v-484.72h512.852c5.165 0 9.201 2.13 12.148 6.293 2.91 4.2 4.51 8.911 4.839 14.076 0.29 5.182-0.837 10.31-3.383 15.494-2.62 5.183-6.84 8.747-12.622 10.693-5.82 1.928-10.511 5.147-14.075 9.676-3.565 4.51-5.639 9.547-6.293 15.02-0.655 5.51 0.655 10.839 3.893 16.004 3.236 5.183 8.728 9.056 16.476 11.62 5.783 2.618 10.475 6.493 14.076 11.657 3.528 5.147 5.455 10.51 5.783 15.985 0.363 5.51-0.946 10.657-3.855 15.531-2.912 4.836-7.604 8.237-14.077 10.165m-233.65 64.96c-3.237 0-6.62-0.326-10.147-0.983-3.602-0.618-4.365-2.544-2.436-5.783 0.653-1.309 3.673-5.82 9.2-13.603 5.493-7.746 11.64-16.003 18.405-24.695 6.8-8.766 13.093-16.985 18.912-24.733 5.82-7.784 9.383-12.621 10.657-14.566 3.236-5.147 1.309-11.275-5.82-18.403-1.273-1.292-3.856-3.238-7.748-5.802-3.856-2.6-7.456-4.546-10.657-5.856-5.164-1.928-8.874-2.237-11.165-0.963-2.218 1.309-4.983 4.22-8.22 8.747-1.309 1.946-4.509 6.602-9.674 14.04-5.2 7.455-10.693 15.349-16.513 23.767-5.82 8.384-11.129 15.986-15.966 22.75-4.875 6.838-7.603 10.84-8.293 12.148-1.236 2.582-3.674 3.529-7.238 2.91-3.565-0.619-5.965-2.292-7.274-4.838-0.636-1.31-3.546-5.019-8.71-11.184-5.184-6.11-10.693-13.075-16.496-20.823-5.82-7.747-11.475-15.04-16.949-21.823-5.51-6.782-9.237-11.475-11.183-14.038-5.801-10.985-11.948-14.567-18.386-10.694-4.547 2.619-8.566 5.365-12.149 8.274-3.546 2.91-6.929 5.329-10.166 7.257-6.492 4.51-7.42 10.366-2.91 17.44 10.985 12.965 20.678 24.878 29.098 35.899 7.111 9.002 13.875 17.767 20.368 26.132 6.438 8.44 10.31 13.276 11.62 14.587 1.292 2.544 0 3.854-3.873 3.854h-11.656c-3.2 0-7.893 0.147-14.04 0.51-6.147 0.327-11.821 0.147-16.985-0.51-5.183 0-9.348 1.309-12.584 3.892-3.255 2.546-4.22 5.82-2.91 9.676 0.636 2.618 0.963 6.473 0.963 11.674v11.603c0 3.237 0.964 5.018 2.91 5.31 1.928 0.362 4.2 0.51 6.783 0.51h56.23c7.747 0 11.62 1.636 11.62 4.837v18.44c0 3.237-0.637 4.837-1.946 4.837h-64.942c-3.873-0.653-6.456 0.327-7.747 2.911-1.31 2.583-2.273 5.491-2.91 8.728-0.636 3.2-0.636 6.291 0 9.202 0.637 2.91 0.964 5.347 0.964 7.274 0 8.402 4.22 12.585 12.602 12.585h58.176c3.238 0 5.165 0.472 5.801 1.49 0.673 0.946 0.963 3.055 0.963 6.293 0.673 3.2 0.819 9.056 0.49 17.42-0.307 8.439-0.49 13.895-0.49 16.515 0 7.128 4.218 10.657 12.64 10.657H537.2c5.202 0 7.748-1.602 7.748-4.839V675.961c0-6.472 2.91-9.745 8.728-9.745h8.73c4.51 0 9.565-0.147 15.022-0.474 5.527-0.29 10.837-0.472 16.002-0.472h12.62c9.021 0 13.532-3.201 13.532-9.676v-21.348c0-5.82-3.201-8.729-9.675-8.729h-56.23c-6.438 1.308-9.675 0-9.675-3.855 0-1.93-0.146-4.366-0.51-7.275a73.788 73.788 0 0 1-0.472-8.22c0-2.62 1.128-4.546 3.384-5.856 2.29-1.274 4.692-1.927 7.273-1.927h57.212c6.474 0 9.675-2.255 9.675-6.803v-23.276c0-2.546-1.128-5.13-3.384-7.747-2.29-2.546-4.982-3.856-8.255-3.856h-32.95z' })
])

const GiftCardsIcon = () => h('svg', {
  width: '18',
  height: '18',
  viewBox: '0 0 1024 1024',
  fill: 'currentColor'
}, [
  h('path', { d: 'M897.185244 249.924119l-48.207955 0c1.00284-2.118244 1.964748-4.308119 2.876514-6.579859 4.972245-12.412704 10.652618-31.661094 9.42465-52.863998-1.534959-26.329668-13.232372-49.435922-33.840736-66.821895-22.574135-19.033495-47.420009-28.284183-75.939553-28.284183-5.658883 0-11.542894 0.378623-17.488303 1.125637-47.471175 5.935176-90.296539 23.116487-130.932028 52.516074-28.458145 20.578688-56.466036 47.092551-91.074252 86.500073-34.618449-39.407522-62.626339-65.921385-91.074252-86.500073-40.645722-29.399587-83.471087-46.580898-130.921795-52.516074-5.955642-0.747014-11.849886-1.125637-17.508769-1.125637-28.519544 0-53.355185 9.250688-75.939553 28.294416-20.599154 17.375739-32.305777 40.481993-33.830503 66.811662-1.238201 21.202904 4.441149 40.451294 9.414417 52.863998 0.910743 2.27174 1.87265 4.461615 2.87549 6.579859l-48.197722 0c-33.912367 0-61.398372 27.486004-61.398372 61.398372l0 139.343605c0 33.902134 27.486004 61.398372 61.398372 61.398372l26.503631 0c-0.521886 3.202948-0.787946 6.497994-0.787946 9.854439l0 333.945745c0 33.912367 27.486004 61.398372 61.398372 61.398372l596.127026 0c33.912367 0 61.398372-27.486004 61.398372-61.398372l0-333.945745c0-3.356444-0.267083-6.65149-0.788969-9.854439l26.513864 0c33.902134 0 61.398372-27.496238 61.398372-61.398372l0-139.343605C958.583616 277.410124 931.087379 249.924119 897.185244 249.924119zM741.642702 157.417239c3.438309-0.429789 6.743588-0.644683 9.854439-0.644683 13.804401 0 25.009603 4.256954 36.348859 13.824867 5.003967 4.216022 20.199041 17.038048 7.018857 49.886177-6.211469 15.492856-14.172791 24.886807-72.306816 24.886807l-136.314619 0C635.597481 194.48139 680.775426 165.04087 741.642702 157.417239zM236.149906 170.597423c11.338233-9.567913 22.553669-13.824867 36.347836-13.824867 3.110851 0 6.426363 0.214894 9.864672 0.644683 60.866253 7.623631 106.034988 37.064151 155.399279 87.953168l-136.324852 0c-58.134025 0-66.095347-9.393951-72.306816-24.886807C215.960075 187.625238 231.156172 174.813444 236.149906 170.597423zM126.819872 450.666096l0-139.343605 353.74672 0 0 139.343605L126.819872 450.666096zM213.933929 521.918907l266.632663 0 0 333.945745-266.632663 0L213.933929 521.918907zM810.060955 855.864652l-268.095991 0 0-333.945745 268.095991 0L810.060955 855.864652zM897.185244 450.666096l-355.220281 0 0-139.343605 355.220281 0L897.185244 450.666096z' })
])

const UsersIcon = () => h('svg', {
  width: '18',
  height: '18',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': '2'
}, [
  h('path', { d: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2' }),
  h('circle', { cx: '9', cy: '7', r: '4' }),
  h('path', { d: 'M23 21v-2a4 4 0 0 0-3-3.87' }),
  h('path', { d: 'M16 3.13a4 4 0 0 1 0 7.75' })
])

const NoticeIcon = () => h('svg', {
  width: '18',
  height: '18',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': '2'
}, [
  h('path', { d: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' }),
  h('path', { d: 'M13 8H7' }),
  h('path', { d: 'M17 12H7' })
])

const TicketIcon = () => h('svg', {
  width: '18',
  height: '18',
  viewBox: '0 0 1024 1024',
  fill: 'currentColor'
}, [
  h('path', {
    d: 'M680.96 159.232v-64h-337.92v64h-201.728v770.048h741.888V159.232H680.96z m-290.816-17.408h244.224v75.264h-244.224v-75.264z m445.952 740.352h-647.68v-675.84h155.136v57.856h337.92v-57.856h155.136v675.84z m-535.552-498.688h422.4v47.104h-422.4v-47.104z m0 141.312h422.4v47.104h-422.4v-47.104z m315.904 141.824h107.008v47.104h-107.008v-47.104z'
  })
])

const CheckinIcon = () => h('svg', {
  width: '18',
  height: '18',
  viewBox: '0 0 1024 1024',
  fill: 'currentColor'
}, [
  h('path', {
    d: 'M802.5 180h-83v-62.3c0-11.4-9.3-20.8-20.8-20.8s-20.8 9.3-20.8 20.8V180H346v-62.3c0-11.4-9.3-20.8-20.8-20.8s-20.8 9.3-20.8 20.8V180h-83C153 180 97 236 97 304.5v498C97 871 153 927 221.5 927h581C871 927 927 871 927 802.5v-498C927 236 871 180 802.5 180z m83 622.5c0 45.8-37.2 83-83 83h-581c-45.8 0-83-37.2-83-83V429h747v373.5z m0-415h-747v-83c0-45.8 37.2-83 83-83h83v62.3c0 11.4 9.3 20.8 20.8 20.8s20.8-9.3 20.8-20.8v-62.3h332v62.3c0 11.4 9.3 20.8 20.8 20.8s20.8-9.3 20.8-20.8v-62.3h83c45.8 0 83 37.2 83 83v83z'
  }),
  h('path', {
    d: 'M438.6 782.5c8.1 8.1 21.3 8.1 29.3 0l205.4-205.4c8.1-8.1 8.1-21.3 0-29.3-8.1-8.1-21.3-8.1-29.3 0L453.3 738.5l-73.4-73.4c-8.1-8.1-21.3-8.1-29.3 0-8.1 8.1-8.1 21.3 0 29.3l88 88.1z'
  })
])

const LotteryIcon = () => h('svg', {
  width: '18',
  height: '18',
  viewBox: '0 0 1024 1024',
  fill: 'currentColor'
}, [
  h('path', {
    d: 'M1013.4 615.4c0-0.2 0.1-0.5 0.1-0.7 11-53.7 13.6-109.7 6.4-166.2-0.1-0.8-0.2-1.5-0.3-2.3-0.3-2.4-0.7-4.9-1-7.3-0.4-2.5-0.7-5-1.1-7.5-0.2-1.3-0.4-2.5-0.6-3.8-0.6-3.8-1.3-7.5-2-11.3-0.1-0.3-0.1-0.7-0.2-1-21-109.4-76.8-206.5-155.6-279.2-0.7-0.8-1.3-1.7-2.2-2.4-39.3-35.8-84-65.2-132.2-87.3-1.1-0.5-2.3-1-3.4-1.6-2.4-1.1-4.8-2.1-7.1-3.1-1.8-0.8-3.6-1.6-5.4-2.3-2-0.8-4-1.7-6-2.5-2.2-0.9-4.4-1.8-6.6-2.6l-5.4-2.1c-2.4-0.9-4.9-1.8-7.4-2.7l-5.1-1.8c-2.5-0.9-5-1.7-7.6-2.5-1.2-0.4-2.5-0.8-3.7-1.2-0.1 0-0.2 0-0.3-0.1C617.9 8.5 565.9 0.1 512 0.1 453.5 0.1 397.2 10 344.8 28.2l-3.3 1.2c-2.7 1-5.4 1.9-8.1 2.9-2.5 0.9-5 1.9-7.4 2.8-1 0.4-1.9 0.8-2.9 1.1C264.2 59.5 211.5 93 166.6 134c-0.9 0.8-1.6 1.7-2.4 2.7C89.2 206.2 35 297.9 12.1 401.2c-0.1 0.3-0.2 0.5-0.2 0.8-0.5 2.2-0.9 4.4-1.4 6.6 0 0.2-0.1 0.5-0.1 0.7C-0.6 462.9-3.1 518.9 4 575.4c0.1 0.8 0.2 1.5 0.3 2.3 0.3 2.4 0.7 4.9 1 7.3 0.4 2.5 0.7 5 1.1 7.5 0.2 1.3 0.4 2.5 0.6 3.8 0.6 3.8 1.3 7.5 2 11.3 0.1 0.3 0.1 0.7 0.2 1C30.2 718 86 815.1 164.8 887.8c0.7 0.8 1.3 1.7 2.2 2.4 39.3 35.8 84 65.2 132.2 87.3 1.1 0.5 2.3 1 3.4 1.6 2.4 1.1 4.8 2.1 7.1 3.1 1.8 0.8 3.6 1.6 5.5 2.3 2 0.8 4 1.7 6 2.5 2.2 0.9 4.4 1.8 6.7 2.6 1.8 0.7 3.6 1.4 5.4 2 2.4 0.9 4.9 1.8 7.4 2.7l5.1 1.8c2.5 0.9 5 1.7 7.6 2.5 1.2 0.4 2.5 0.8 3.7 1.2 0.1 0 0.2 0 0.3 0.1 48.8 15.5 100.8 23.9 154.7 23.9 58.5 0 114.8-9.9 167.2-28.1l3.3-1.2c2.7-1 5.4-1.9 8-2.9 2.5-0.9 5-1.9 7.4-2.8 1-0.4 1.9-0.8 2.9-1.1 59-23.3 111.7-56.8 156.5-97.8 0.9-0.8 1.6-1.7 2.4-2.7 75-69.5 129.2-161.2 152.1-264.5 0.1-0.3 0.2-0.5 0.2-0.8 0.4-2 0.9-4.2 1.3-6.5z m-301.2-111L973 434.6c0.1 0.7 0.2 1.3 0.3 2 0.7 4.5 1.4 9.1 2 13.6 0.5 3.9 1 7.7 1.4 11.6 0.1 1.3 0.3 2.5 0.4 3.8 1.5 15.3 2.3 30.8 2.3 46.5 0 24.1-1.8 47.8-5.4 70.9v0.2c-0.3 2.1-0.7 4.2-1 6.3l-260.8-69.9c0.2-5.1 0.2-10.1 0-15.2zM676.5 74.5c11.6 4.4 23.1 9.2 34.3 14.6l0.6 0.3c5.5 2.6 11 5.4 16.5 8.2 0.6 0.3 1.2 0.6 1.7 0.9 5.2 2.7 10.3 5.5 15.3 8.4 1 0.6 2.1 1.2 3.1 1.8 3.4 2 6.8 4.1 10.2 6.2 4.5 2.8 9 5.7 13.4 8.7 0.6 0.4 1.1 0.7 1.7 1.1 12.5 8.4 24.5 17.5 36.1 27L618.6 342.5c-4.3-2.7-8.6-5.2-13.1-7.5l69.9-260.8c0.4 0 0.7 0.2 1.1 0.3zM418.4 334.9c-4.5 2.4-8.8 4.9-13.1 7.6L214.6 151.7c36.5-30.2 77.6-54.9 122.1-72.9 2.7-1.1 5.5-2.2 8.2-3.3 1.2-0.5 2.4-0.9 3.6-1.4l69.9 260.8zM311.8 519.6L51 589.4c-0.1-0.7-0.2-1.3-0.3-2-0.7-4.5-1.4-9.1-2-13.6-0.5-3.9-1-7.7-1.4-11.6-0.1-1.2-0.3-2.5-0.4-3.7-1.5-15.3-2.3-30.8-2.3-46.5 0-24.1 1.8-47.8 5.4-71v-0.2c0.3-2.1 0.7-4.2 1-6.3l260.8 69.9c-0.2 5.1-0.2 10.1 0 15.2z m35.7 429.9c-11.6-4.4-23.1-9.2-34.3-14.5l-0.6-0.3c-5.5-2.6-11-5.4-16.4-8.2-0.6-0.3-1.1-0.6-1.7-0.9-5.2-2.7-10.3-5.5-15.3-8.4l-3-1.8c-3.5-2-6.9-4.1-10.3-6.2-4.5-2.8-9-5.7-13.5-8.7-0.5-0.4-1.1-0.7-1.6-1.1-12.5-8.4-24.5-17.5-36.1-27l190.8-190.8c4.3 2.7 8.6 5.2 13.1 7.5l-69.9 260.8c-0.5-0.1-0.8-0.3-1.2-0.4z m461.9-77.2c-36.5 30.2-77.6 54.9-122.1 72.9-2.8 1.1-5.5 2.2-8.3 3.3-1.2 0.5-2.4 0.9-3.6 1.4l-69.9-260.8c4.5-2.4 8.8-4.9 13.1-7.6l190.8 190.8z m33-29.9L636.9 636.9c-4.3-4.3-9.9-6.4-15.6-6.4-4.9 0-9.9 1.6-14.1 4.9-10.9 8.4-22.9 15.5-36.1 20.8-10.5 4.3-16.3 15.5-13.4 26.5L633 963.5c-38.6 10.4-79.2 15.9-121 15.9s-82.4-5.6-121-15.9l75.3-280.9c2.9-11-2.9-22.2-13.4-26.5-12.9-5.3-25.1-12.3-36.1-20.8-4.2-3.2-9.1-4.8-14-4.8-5.7 0-11.3 2.1-15.6 6.4L181.6 842.4C124.5 785.2 82 713.3 60.5 633l280.9-75.3c10.9-2.9 17.8-13.6 16.2-24.8-1.9-14.1-1.9-28.1 0-41.7 1.5-11.3-5.2-22-16.2-24.9L60.5 391c21.5-80.3 64-152.2 121.1-209.4l205.5 205.5c4.3 4.3 9.9 6.4 15.6 6.4 4.9 0 9.9-1.6 14.1-4.9 10.9-8.4 22.9-15.5 36.1-20.8 10.5-4.3 16.3-15.5 13.4-26.5L391 60.5c38.6-10.4 79.2-15.9 121-15.9s82.4 5.6 121 15.9l-75.3 280.9c-2.9 11 2.9 22.2 13.4 26.5 12.9 5.3 25.1 12.3 36.1 20.8 4.2 3.2 9.1 4.8 14 4.8 5.7 0 11.3-2.1 15.6-6.4l205.5-205.5c57.2 57.2 99.6 129 121.1 209.4l-280.9 75.3c-10.9 2.9-17.8 13.6-16.2 24.8 1.9 14.1 1.9 28.1 0 41.7-1.5 11.3 5.2 22 16.2 24.9l281 75.3c-21.5 80.3-64 152.2-121.1 209.4z'
  }),
  h('path', {
    d: 'M552.5 408.5l-9.7-64.3c-2.3-15.3-15.3-26.5-30.8-26.5s-28.5 11.1-30.8 26.5l-9.7 64.3c-42.3 16.4-70.7 57-70.7 103.5 0 61.4 49.9 111.3 111.3 111.3S623.3 573.4 623.3 512c0-46.5-28.5-87-70.8-103.5zM512 578.8c-36.8 0-66.8-30-66.8-66.8 0-31 21.1-57.7 51.3-64.9 10.7-2.5 20.2-2.5 30.9 0 30.2 7.2 51.3 33.9 51.3 64.9 0.1 36.8-29.9 66.8-66.7 66.8z'
  })
])

const TrafficIcon = () => h('svg', {
  width: '18',
  height: '18',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': '2'
}, [
  h('path', { d: 'M13 2L3 14h9l-1 8 10-12h-9l1-8z' })
])

const SpeedIcon = () => h('svg', {
  width: '18',
  height: '18',
  viewBox: '0 0 1024 1024',
  fill: '#8F9EB2'
}, [
  h('path', {
    d: 'M512 198.784c-247.424 0-448 200.576-448 448 0 63.36 13.184 123.712 36.992 178.368L170.24 825.152l683.456 0 52.672 0 16.576 0C946.752 770.496 960 710.208 960 646.784 960 399.36 759.36 198.784 512 198.784zM141.44 752.576c-9.6-33.536-14.912-68.992-14.912-105.728 0-212.928 172.544-385.472 385.472-385.472 212.8 0 385.408 172.544 385.408 385.472 0 36.736-5.248 72.192-14.848 105.728L141.44 752.576z'
  }),
  h('path', {
    d: 'M473.984 305.536l52.48 0 0 88.768-52.48 0 0-88.768Z'
  }),
  h('path', {
    d: 'M171.456 611.712l88.768 0 0 52.416-88.768 0 0-52.416Z'
  }),
  h('path', {
    d: 'M760.832 611.712l88.704 0 0 52.416-88.704 0 0-52.416Z'
  }),
  h('path', {
    d: 'M314.703635 361.87639l45.442432-26.250496 44.369741 76.808794-45.442432 26.250496-44.369741-76.808794Z'
  }),
  h('path', {
    d: 'M643.423795 438.649754l-45.37129-26.249933 44.455014-76.837581 45.37129 26.249933-44.455014 76.837581Z'
  }),
  h('path', {
    d: 'M215.77856 491.228768l26.250496-45.442432 76.808794 44.369741-26.250496 45.442432-76.808794-44.369741Z'
  }),
  h('path', {
    d: 'M724.345094 535.616205l-26.250496-45.442432 76.753376-44.337728 26.250496 45.442432-76.753376 44.337728Z'
  }),
  h('path', {
    d: 'M520.896 694.784 437.76 621.12l83.136-65.92c-5.568-1.216-11.328-1.792-17.28-1.792-45.632 0-82.624 36.992-82.624 82.624 0 45.568 36.992 82.56 82.624 82.56 45.568 0 82.496-36.992 82.496-82.56 0-6.784-0.896-13.312-2.368-19.648L520.896 694.784z'
  }),
  h('path', {
    d: 'M477.376 611.712 731.2 405.056 520.96 660.672 475.904 614.208Z'
  })
])

// 退出登录
const logout = () => {
  console.log('退出登录被点击')

  // 清除管理员token（只清除管理员相关的token，保留用户token）
  localStorage.removeItem('admin_authorization')

  // 关闭下拉菜单
  showUserDropdown.value = false

  // 跳转到管理员登录页面
  router.push('/5321b32c')
}

// 点击外部关闭下拉菜单
const handleClickOutside = (event: Event) => {
  const target = event.target as HTMLElement
  if (!target.closest('.admin-user-menu')) {
    showUserDropdown.value = false
  }
}

onMounted(() => {
  // 检查管理员登录状态
  const adminToken = localStorage.getItem('admin_authorization')
  if (!adminToken) {
    // 如果没有管理员token，跳转到管理员登录页
    router.push('/5321b32c')
    return
  }

  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})

// 图标组件映射
const iconComponents = {
  DashboardIcon,
  PlansIcon,
  NodesIcon,
  ServerGroupsIcon,
  CouponsIcon,
  GiftCardsIcon,
  UsersIcon,
  NoticeIcon,
  TicketIcon,
  CheckinIcon,
  LotteryIcon,
  TrafficIcon,
  SpeedIcon
}

// 获取图标组件
const getIconComponent = (iconName: string) => {
  return iconComponents[iconName as keyof typeof iconComponents] || DashboardIcon
}
</script>

<style scoped>
/* 管理员布局样式 - 与用户界面完全一致 */
.admin-layout {
  display: flex;
  height: 100vh;
  background: linear-gradient(135deg,
    rgba(248, 250, 252, 0.9) 0%,      /* 淡蓝灰色开始 */
    rgba(241, 245, 249, 0.85) 25%,    /* 过渡到更淡的蓝色 */
    rgba(249, 250, 251, 0.9) 100%);   /* 暖色调结束 */
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

/* 确保文字可以被选择和复制 */
.admin-layout * {
  -webkit-user-select: text !important;
  -moz-user-select: text !important;
  -ms-user-select: text !important;
  user-select: text !important;
}

/* 现代化侧边栏 - 淡雅背景色，柔和边框 */
.admin-sidebar {
  width: 280px;
  background: linear-gradient(180deg,
    rgba(250, 251, 252, 0.98) 0%,     /* 极淡的蓝灰色 */
    rgba(248, 250, 252, 0.95) 30%,    /* 淡蓝灰色 */
    rgba(245, 248, 251, 0.92) 70%,    /* 更淡的蓝色调 */
    rgba(243, 246, 250, 0.90) 100%);  /* 最淡的蓝灰色结束 */
  backdrop-filter: blur(30px) saturate(120%);
  border-right: 1px solid rgba(203, 213, 225, 0.4);  /* 极淡的边框 */
  box-shadow:
    2px 0 20px rgba(148, 163, 184, 0.08),    /* 主阴影 */
    1px 0 8px rgba(148, 163, 184, 0.05);     /* 细节阴影 */
  transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  position: fixed;
  left: 0;
  top: 0;
  height: 100vh;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.admin-sidebar.collapsed {
  width: 80px;
}

/* 侧边栏头部 - 极简设计 */
.sidebar-header {
  padding: 32px 24px 24px;
  background: rgba(255, 255, 255, 0.6);
  border-bottom: 1px solid rgba(203, 213, 225, 0.3);
  backdrop-filter: blur(20px);
}

.sidebar-header-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

/* Logo区域样式 */
.logo-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  padding: 16px;
  border-radius: 16px;
  position: relative;
  overflow: hidden;
}

.logo-section:hover {
  background: rgba(255, 255, 255, 0.8);
  transform: translateY(-2px);
  box-shadow: 0 8px 32px rgba(148, 163, 184, 0.15);
}

.logo-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.05));
  opacity: 0;
  transition: opacity 0.3s ease;
  border-radius: 16px;
}

.logo-section:hover::before {
  opacity: 1;
}

/* 收缩状态Logo */
.collapsed-logo {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.collapsed-mark {
  width: 40px;
  height: 40px;
  object-fit: contain;
  display: block;
  border-radius: 10px;
}

.app-title-full {
  font-size: 14px;
  font-weight: 700;
  color: #1f2937;
  text-align: center;
  line-height: 1.2;
  letter-spacing: -0.3px;
  background: linear-gradient(135deg, #1f2937, #374151);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* 主要内容区域 */
.main-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  margin-left: 280px;
  transition: margin-left 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.admin-sidebar.collapsed + .main-area {
  margin-left: 80px;
}

/* iOS风格顶部导航栏 - 淡雅背景 */
.admin-top-header {
  background: linear-gradient(180deg,
    rgba(250, 251, 252, 0.95) 0%,     /* 与侧边栏一致的淡雅色 */
    rgba(248, 250, 252, 0.92) 50%,
    rgba(245, 248, 251, 0.90) 100%);  /* 渐变到更淡的蓝灰色 */
  backdrop-filter: blur(30px) saturate(120%);
  border-bottom: 1px solid rgba(203, 213, 225, 0.3);
  box-shadow:
    0 1px 20px rgba(148, 163, 184, 0.08),
    0 1px 4px rgba(148, 163, 184, 0.05);
  position: sticky;
  top: 0;
  z-index: 999;
  transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.admin-header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 40px;
  min-height: 80px;
}

.header-left {
  flex: 1;
  display: flex;
  align-items: center;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

/* iOS页面头部 */
.ios-page-header {
  display: flex;
  align-items: center;
  gap: 20px;
}

.page-title-container {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px 0;
}

.page-title {
  font-size: 32px;
  font-weight: 700;
  color: #1d1d1f;
  margin: 0;
  line-height: 1.125;
  letter-spacing: -0.6px;
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Helvetica Neue', sans-serif;
  background: linear-gradient(135deg, #1d1d1f 0%, #2c2c2e 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.page-subtitle {
  font-size: 13px;
  color: #8e8e93;
  font-weight: 400;
  letter-spacing: -0.08px;
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Helvetica Neue', sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  opacity: 0.9;
}

.page-breadcrumb {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 400;
  color: #8e8e93;
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Helvetica Neue', sans-serif;
  margin-top: 2px;
  opacity: 0.7;
}

.breadcrumb-home {
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  padding: 2px 6px;
  border-radius: 4px;
  color: #007aff;
  font-weight: 500;
}

.breadcrumb-home:hover {
  background: rgba(0, 122, 255, 0.08);
  color: #0056cc;
  transform: scale(1.02);
}

.breadcrumb-chevron {
  display: flex;
  align-items: center;
  color: #d1d1d6;
  margin: 0 2px;
}

.breadcrumb-chevron svg {
  width: 12px;
  height: 12px;
}

.breadcrumb-current {
  color: #1d1d1f;
  font-weight: 500;
}

/* 内容区域 */
.admin-content {
  flex: 1;
  padding: 32px;
  overflow-y: auto;
  background: transparent;
}

/* 侧边栏菜单 */
.sidebar-menu {
  flex: 1;
  padding: 16px 0;
  overflow-y: auto;
  overflow-x: hidden;
}

.menu-section {
  margin-bottom: 24px;
}

.menu-section-title {
  font-size: 12px;
  font-weight: 600;
  color: #9ca3af;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: 0 24px 8px;
  margin-bottom: 8px;
}

.menu-item {
  position: relative;
  margin: 0 12px 4px;
  border-radius: 12px;
  transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  cursor: pointer;
  overflow: hidden;
}

.menu-item:hover {
  background: rgba(255, 255, 255, 0.8);
  transform: translateX(4px);
  box-shadow: 0 4px 20px rgba(148, 163, 184, 0.15);
}

.menu-item.active {
  background: linear-gradient(135deg,
    rgba(59, 130, 246, 0.15) 0%,
    rgba(99, 102, 241, 0.1) 100%);
  border-left: 3px solid #3b82f6;
}

.menu-item-content {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  position: relative;
}

.menu-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  color: #6b7280;
  transition: color 0.3s ease;
}

.menu-item:hover .menu-icon,
.menu-item.active .menu-icon {
  color: #3b82f6;
}

.menu-label {
  font-size: 14px;
  font-weight: 500;
  color: #374151;
  transition: color 0.3s ease;
  white-space: nowrap;
}

.menu-item:hover .menu-label,
.menu-item.active .menu-label {
  color: #1f2937;
  font-weight: 600;
}

/* 浮动收缩按钮 */
.floating-collapse-btn {
  position: absolute;
  top: 50%;
  right: -12px;
  transform: translateY(-50%);
  width: 24px;
  height: 24px;
  background: linear-gradient(135deg, #ffffff, #f8fafc);
  border: 1px solid rgba(203, 213, 225, 0.5);
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  box-shadow: 0 4px 12px rgba(148, 163, 184, 0.15);
  z-index: 10;
}

.floating-collapse-btn:hover {
  background: linear-gradient(135deg, #f8fafc, #f1f5f9);
  transform: scale(1.1);
  box-shadow: 0 6px 20px rgba(148, 163, 184, 0.25);
}

.collapse-btn-inner {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6b7280;
  transition: all 0.3s ease;
}

.floating-collapse-btn:hover .collapse-btn-inner {
  color: #374151;
}

.collapse-btn-inner svg {
  transition: transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.collapse-btn-inner svg.rotated {
  transform: rotate(180deg);
}

.collapse-tooltip {
  position: absolute;
  right: 32px;
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 12px;
  white-space: nowrap;
  opacity: 0;
  transform: translateX(8px);
  transition: all 0.3s ease;
  pointer-events: none;
}

.floating-collapse-btn:hover .collapse-tooltip {
  opacity: 1;
  transform: translateX(0);
}

/* 用户菜单样式 */
.header-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.admin-user-menu {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 16px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  background: rgba(255, 255, 255, 0.6);
  border: 1px solid rgba(203, 213, 225, 0.3);
  position: relative;
}

.admin-user-menu:hover {
  background: rgba(255, 255, 255, 0.9);
  border-color: rgba(203, 213, 225, 0.5);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(148, 163, 184, 0.15);
}

.user-avatar {
  width: 32px;
  height: 32px;
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.user-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.user-name {
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
  line-height: 1;
}

.user-role {
  font-size: 12px;
  color: #6b7280;
  line-height: 1;
}

.user-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 8px;
  background: white;
  border: 1px solid rgba(203, 213, 225, 0.3);
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
  min-width: 180px;
  z-index: 1000;
  overflow: hidden;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  cursor: pointer;
  transition: all 0.2s ease;
  color: #374151;
  font-size: 14px;
}

.dropdown-item:hover {
  background: #f8fafc;
  color: #1f2937;
}

.dropdown-item svg {
  color: #6b7280;
}

/* Logo相关样式保持与DashboardLayout一致 */
.logo-img {
  object-fit: contain;
  border-radius: 6px;
  transition: all 0.3s ease;
  filter: drop-shadow(0 1px 4px rgba(0, 0, 0, 0.1));
}

.logo-section:hover .logo-img {
  transform: scale(1.02);
  filter: drop-shadow(0 2px 8px rgba(0, 0, 0, 0.15));
}

.text-logo {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  transition: all 0.3s ease;
}

.text-logo-mark {
  width: 36px;
  height: 36px;
  object-fit: contain;
  flex: 0 0 auto;
  transition: filter 0.2s ease;
}

:global(html.dark) .text-logo-mark {
  filter: brightness(1.65) saturate(1.1);
}

.text-logo-content {
  transition: all 0.3s ease;
  letter-spacing: -0.5px;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
}

.logo-section:hover .text-logo-content {
  transform: scale(1.02) translateY(-1px);
}

.brand-text {
  display: flex;
  align-items: center;
  transition: all 0.3s ease;
}

.brand-text-content {
  color: #374151;
  font-weight: 500;
  transition: all 0.3s ease;
  letter-spacing: -0.3px;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
}

.logo-section:hover .brand-text-content {
  color: #1f2937;
  transform: translateY(-1px);
}

/* 字体类定义 */
.font-inter { font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
.font-sf-pro { font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", sans-serif; }
.font-helvetica { font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; }
.font-arial { font-family: Arial, sans-serif; }
.font-georgia { font-family: Georgia, serif; }
.font-times { font-family: "Times New Roman", Times, serif; }
.font-courier { font-family: "Courier New", Courier, monospace; }
.font-verdana { font-family: Verdana, sans-serif; }

/* 响应式设计 */
@media (max-width: 768px) {
  .admin-sidebar {
    transform: translateX(-100%);
  }

  .admin-sidebar.collapsed {
    transform: translateX(-100%);
  }

  .main-area {
    margin-left: 0;
  }

  .page-title {
    font-size: 24px;
  }

  .admin-header-content {
    padding: 10px 16px;
    min-height: 80px;
  }
}
</style>
