<template>
  <div
    class="dashboard-app"
    :class="{ 'layout-top': isTopNavMode }"
    :style="{
      '--sidebar-width': isTopNavMode ? '0px' : (collapsed ? '80px' : '280px'),
      '--header-height': isTopNavMode ? '72px' : '76px'
    }"
  >
    <!-- 侧边栏（仅左侧导航栏模式显示） -->
    <div v-if="!isTopNavMode" class="sidebar" :class="{ 'collapsed': collapsed }">
      <!-- 侧边栏头部 - 极简设计 -->
      <div class="sidebar-header">
        <div class="sidebar-header-content">
          <div class="logo-section" @click="handleLogoClick">
            <!-- 收缩状态：显示与官方 APP 统一的白底星环超椭圆图标 -->
            <div v-if="collapsed" class="collapsed-logo">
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
                    fontWeight: 700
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
          v-for="group in menuGroups"
          :key="group.title"
          class="menu-section"
        >
          <!-- 分组标题 -->
          <div v-if="!collapsed" class="menu-section-title">{{ group.title }}</div>

          <!-- 分组内的菜单项 -->
          <div
            v-for="item in group.items"
            :key="item.key"
            v-show="(item.key !== 'Invite' || isInviteEnabled) && (item.key !== 'Tickets' || isTicketEnabled) && (item.key !== 'TrafficDetails' || isTrafficDetailsEnabled)"
            class="menu-item"
            :class="{ 'active': activeKey === item.key, 'has-children': item.children }"
            @click="handleMenuClick(item)"
          >
            <div class="menu-item-content">
              <div class="menu-icon">
                <component :is="item.icon" />
              </div>
              <span v-if="!collapsed" class="menu-label">{{ item.label }}</span>
            </div>
            <!-- 侧边栏收起态悬停文字气泡 -->
            <span v-if="collapsed" class="collapsed-menu-tooltip" role="tooltip">
              {{ item.label }}
            </span>
            <div v-if="item.children && !collapsed" class="menu-children">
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
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" :class="{ 'rotated': collapsed }">
            <path d="M15 18L9 12L15 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <div class="collapse-tooltip" :class="{ 'show': !collapsed }">
          {{ collapsed ? '→' : '←' }}
        </div>
      </div>
    </div>

    <!-- 主要内容区域 -->
    <div class="main-area">
      <!-- 顶部导航栏 -->
      <div class="top-header" :class="{ 'is-top-nav-header': isTopNavMode }">
        <div class="header-content" :class="{ 'is-top-nav': isTopNavMode }">
          <!-- 顶部导航栏模式：左侧品牌 Logo + 中间水平菜单 -->
          <template v-if="isTopNavMode">
            <div class="top-nav-brand" @click="handleLogoClick">
              <img
                v-if="logoInfo.isImage"
                :src="logoInfo.imageUrl"
                :alt="appTitle"
                :style="{
                  height: Math.min(logoInfo.size, 36) + 'px',
                  width: 'auto',
                  maxWidth: '180px'
                }"
                @error="handleImageError"
                @load="handleImageLoad"
                class="logo-img top-brand-img"
              />
              <div v-else class="text-logo top-nav-text-logo">
                <img src="/brand/planet7-mark.png?v=6" alt="" class="text-logo-mark is-compact" />
                <div
                  class="text-logo-content"
                  :style="{
                    fontSize: Math.min(logoInfo.size, 18) + 'px',
                    fontWeight: 700
                  }"
                >{{ logoInfo.text }}</div>
              </div>
            </div>

            <nav class="top-nav-menu" :aria-label="tString('navigation.home')">
              <div class="top-nav-track">
                <button
                  v-for="item in topNavItems"
                  :key="item.key"
                  type="button"
                  class="top-nav-item"
                  :class="{ 'is-active': isNavItemActive(item.key) }"
                  @click="handleMenuClick(item)"
                >
                  <span class="top-nav-icon">
                    <component :is="item.icon" />
                  </span>
                  <span class="top-nav-label">{{ item.label }}</span>
                </button>
              </div>
            </nav>
          </template>

          <!-- 左侧导航栏模式：顶栏左侧页面标题与胶囊面包屑 -->
          <div v-else class="header-left">
            <div class="ios-page-header">
              <div class="page-title-container">
                <div class="page-title-row">
                  <h1 class="page-title">{{ currentPageTitle }}</h1>
                  <nav class="page-breadcrumb" :aria-label="tString('navigation.home')">
                    <button
                      type="button"
                      class="breadcrumb-home"
                      :class="{ 'is-current': route.name === 'Dashboard' }"
                      @click="router.push({ name: 'Dashboard' })"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M3 10.5L12 3l9 7.5" />
                        <path d="M5 9.5V20a1 1 0 0 0 1 1h4.5v-6h3v6H18a1 1 0 0 0 1-1V9.5" />
                      </svg>
                      <span>{{ tString('navigation.home') }}</span>
                    </button>
                    <span class="breadcrumb-sep" aria-hidden="true">/</span>
                    <span :class="route.name === 'Dashboard' ? 'breadcrumb-current' : 'breadcrumb-group'">
                      {{ currentPageGroup }}
                    </span>
                    <template v-if="route.name !== 'Dashboard'">
                      <span class="breadcrumb-sep" aria-hidden="true">/</span>
                      <span class="breadcrumb-current">{{ currentPageTitle }}</span>
                    </template>
                  </nav>
                </div>
                <p v-if="currentPageSubtitle" class="page-subtitle">{{ currentPageSubtitle }}</p>
              </div>
            </div>
          </div>

          <div class="header-right">
            <div class="header-actions">
              <!-- 签到按钮 - 仅在用户有有效套餐时显示 -->
              <CheckinButton v-if="authStore.hasValidPlan" />

              <!-- 礼品卡兑换按钮（纯图标 + 主题磨砂玻璃悬停气泡） -->
              <div
                v-if="isGiftcardEnabled"
                class="giftcard-tooltip-wrap"
                @mouseenter="showGiftcardTooltip = true"
                @mouseleave="showGiftcardTooltip = false"
              >
                <button
                  class="header-btn giftcard-btn"
                  :aria-label="tString('dashboard.walletCard.giftCardTitle')"
                  @click="showGiftcardModal = true"
                >
                  <div class="giftcard-btn-content">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="giftcard-icon">
                      <rect x="3" y="8" width="18" height="4" rx="1"/>
                      <path d="M12 8v13"/>
                      <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/>
                      <path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>
                    </svg>
                  </div>
                </button>
                <Transition name="giftcard-tip-fade">
                  <div v-if="showGiftcardTooltip" class="giftcard-hover-tip" role="tooltip">
                    {{ tString('dashboard.walletCard.giftCardTitle') }}
                  </div>
                </Transition>
              </div>

              <!-- 语言与深浅色主题切换 -->
              <div class="header-utility-toggles">
                <LanguageToggle theme="mint" size="icon" type="dropdown" />
                <ThemeToggle />
              </div>

              <!-- 用户菜单（纯图标方圆按钮，与左侧 4 个按钮视觉完全统一） -->
              <div
                class="giftcard-tooltip-wrap"
                @mouseenter="showUserTooltip = true"
                @mouseleave="showUserTooltip = false"
              >
                <button
                  type="button"
                  class="header-btn user-icon-btn"
                  :class="{ 'is-active': route.name === 'Profile' }"
                  :aria-label="authStore.user?.email || tString('navigation.profile')"
                  @click="showUserDropdown = !showUserDropdown; showUserTooltip = false"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="user-btn-icon">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                  </svg>
                </button>
                <Transition name="giftcard-tip-fade">
                  <div v-if="showUserTooltip && !showUserDropdown" class="giftcard-hover-tip user-hover-tip" role="tooltip">
                    {{ authStore.user?.email || tString('navigation.profile') }}
                  </div>
                </Transition>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 页面内容 -->
      <div class="page-content">
        <div
          class="ios-content-container"
          :class="{ 'is-dashboard-single-screen': route.path === '/dashboard' }"
        >
          <div class="content-wrapper">
            <router-view />
          </div>
        </div>
      </div>
    </div>





    <!-- iOS风格用户菜单 -->
    <div v-if="showUserDropdown" class="ios-user-menu-backdrop" @click="showUserDropdown = false">
      <div class="ios-user-menu-card" @click.stop>
        <!-- 用户信息卡片 -->
        <div class="ios-user-profile-section">
          <div class="ios-user-avatar-container ios-user-avatar-badge">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
          </div>
          <div class="ios-user-info">
            <div class="ios-user-name">{{ authStore.user?.email || tString('common.loading') }}</div>
            <div class="ios-user-balance">{{ tString('dashboard.walletCard.accountBalance') }} ¥{{ authStore.user ? formatMoney(authStore.user.balance) : '0.00' }}</div>
          </div>
        </div>

        <!-- 菜单操作区域 -->
        <div class="ios-menu-section">
          <div class="ios-menu-item" @click="handleUserMenuSelect('profile')">
            <div class="ios-menu-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <circle cx="12" cy="7" r="4" stroke="currentColor" stroke-width="2"/>
              </svg>
            </div>
            <div class="ios-menu-content">
              <div class="ios-menu-title">{{ tString('navigation.profile') }}</div>
              <div class="ios-menu-subtitle">{{ tString('profile.description') }}</div>
            </div>
            <div class="ios-menu-arrow">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M9 18L15 12L9 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
          </div>

          <div class="ios-menu-separator"></div>

          <div class="ios-menu-item ios-menu-item-danger" @click="handleUserMenuSelect('logout')">
            <div class="ios-menu-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M9 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <polyline points="16,17 21,12 16,7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <line x1="21" y1="12" x2="9" y2="12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
            <div class="ios-menu-content">
              <div class="ios-menu-title">{{ tString('navigation.logout') }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- 礼品卡兑换模态框 -->
  <GiftcardRedeemModal
    v-if="isGiftcardEnabled"
    v-model:show="showGiftcardModal"
    @success="handleGiftcardSuccess"
  />

  <!-- 七号星球定制主题在线客服悬浮按钮（仅登录后面板展示） -->
  <SupportLauncher />
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import GiftcardRedeemModal from '@/components/GiftcardRedeemModal.vue'
import CheckinButton from '@/components/CheckinButton.vue'
import SupportLauncher from '@/components/SupportLauncher.vue'
import LanguageToggle from '@/components/ui/LanguageToggle.vue'
import ThemeToggle from '@/components/ui/ThemeToggle.vue'
import { useGlobalI18n } from '@/i18n'
import {
  HomeOutline,
  StorefrontOutline,
  ServerOutline,
  ReceiptOutline,
  ChatbubbleEllipsesOutline,
  PersonOutline,
  StatsChartOutline,
  PeopleOutline,
  DocumentTextOutline
} from '@vicons/ionicons5'
import { useAuthStore } from '@/stores/auth'
import { generateAvatar } from '@/utils/avatarGenerator'
import { getLogoConfig, getLayoutMode, getGlobalConfig, type LayoutMode } from '@/utils/configLoader'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const { tString } = useGlobalI18n()

// 桌面端导航布局模式（由配置文件 LAYOUT.MODE 控制：sidebar | top）
const layoutMode = ref<LayoutMode>(getLayoutMode())
const isTopNavMode = computed(() => layoutMode.value === 'top')

// 侧边栏折叠状态：默认收起以突显业务画布，会话内记住用户手动切换偏好
const SIDEBAR_STORAGE_KEY = 'planet7_sidebar_collapsed'
const readInitialCollapsed = (): boolean => {
  if (typeof sessionStorage === 'undefined') return true
  const saved = sessionStorage.getItem(SIDEBAR_STORAGE_KEY)
  return saved === null ? true : saved === 'true'
}
const collapsed = ref(readInitialCollapsed())
const showUserDropdown = ref(false)
const showGiftcardModal = ref(false)
const showGiftcardTooltip = ref(false)
const showUserTooltip = ref(false)

// 全站统一 Logo 解析
const logoInfo = computed(() => getLogoConfig((window as any).V2BOARD_CONFIG))

// 兼容保留旧引用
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

  // 字体映射表 - 提供多种优秀字体选择
  const fontMap = {
    'Inter': '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    'SF Pro': '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", sans-serif',
    'Poppins': '"Poppins", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    'Nunito': '"Nunito", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    'Montserrat': '"Montserrat", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    'Roboto': '"Roboto", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    'Open Sans': '"Open Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    'Lato': '"Lato", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    'Source Sans Pro': '"Source Sans Pro", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    'Fira Sans': '"Fira Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  }

  return fontMap[fontFamily] || fontMap['Inter']
}

// 响应式字体大小
const getResponsiveFontSize = () => {
  const baseFontSize = logoConfig.value.FONT_SIZE || 13
  // 检测是否为移动端
  const isMobile = window.innerWidth <= 768
  return isMobile ? Math.max(baseFontSize - 1, 10) : baseFontSize
}

// 字体类生成函数
const getFontClass = () => {
  const fontFamily = logoConfig.value.FONT_FAMILY || 'Inter'

  // 字体名称到CSS类的映射
  const fontClassMap = {
    'Inter': 'font-inter',
    'SF Pro': 'font-sf-pro',
    'Poppins': 'font-poppins',
    'Nunito': 'font-nunito',
    'Montserrat': 'font-montserrat',
    'Roboto': 'font-roboto',
    'Open Sans': 'font-open-sans',
    'Lato': 'font-lato',
    'Source Sans Pro': 'font-source-sans-pro',
    'Fira Sans': 'font-fira-sans'
  }

  return fontClassMap[fontFamily] || 'font-inter'
}

// Logo图片错误处理
const showFallback = ref(false)
const fallbackImg = ref<HTMLImageElement>()

const handleImageError = () => {
  showFallback.value = true
  if (fallbackImg.value) {
    fallbackImg.value.style.display = 'block'
  }
}

const handleImageLoad = () => {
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
    return
  }
  if (route.name !== 'Dashboard') {
    router.push({ name: 'Dashboard' })
  }
}

// 当前激活的菜单项（兼容子路由高亮，例如购买套餐详情归属套餐列表）
const activeKey = computed(() => {
  const name = route.name as string
  return name === 'PurchasePlan' ? 'Plans' : name
})

const isNavItemActive = (key: string) => activeKey.value === key

// 礼品卡功能是否启用
const isGiftcardEnabled = computed(() => {
  return window.V2BOARD_CONFIG?.FEATURES?.GIFTCARD_ENABLED !== false
})

// 邀请功能是否启用
const isInviteEnabled = computed(() => {
  return window.V2BOARD_CONFIG?.FEATURES?.INVITE_ENABLED !== false
})

// 工单功能是否启用
const isTicketEnabled = computed(() => {
  return window.V2BOARD_CONFIG?.FEATURES?.TICKET_ENABLED !== false
})

// 流量明细功能是否启用
const isTrafficDetailsEnabled = computed(() => {
  return window.V2BOARD_CONFIG?.FEATURES?.TRAFFIC_DETAILS_ENABLED !== false
})

// 切换侧边栏
const toggleSidebar = () => {
  collapsed.value = !collapsed.value
  if (typeof sessionStorage !== 'undefined') {
    sessionStorage.setItem(SIDEBAR_STORAGE_KEY, String(collapsed.value))
  }
}

// 用户头像（使用简洁的首字母头像）
const userAvatar = computed(() => {
  const email = authStore.user?.email || ''
  return generateAvatar(email, 32)
})

// 大头像（用于下拉菜单）
const userAvatarLarge = computed(() => {
  const email = authStore.user?.email || ''
  return generateAvatar(email, 64)
})

// 用户角色显示
const userRole = computed(() => {
  // 只检查当前登录用户的数据，不依赖localStorage中的token
  const user = authStore.user

  // 调试信息：查看用户数据
  if (user) {
    console.log('用户数据:', user)
    console.log('is_admin字段:', user.is_admin)
    console.log('is_admin类型:', typeof user.is_admin)
  }

  // 检查用户数据中的is_admin字段
  if (user && (user.is_admin === 1 || user.is_admin === true)) {
    return '管理员'
  }

  // 默认为普通用户
  return '用户'
})

// 页面标题、副标题与所属分组（响应多语言切换）
const pageConfig = computed(() => {
  const configMap: Record<string, { title: string; subtitle: string; group: string }> = {
    'Dashboard': {
      title: tString('sidebar.menu.dashboard'),
      subtitle: tString('dashboard.accountOverviewDesc'),
      group: tString('sidebar.groups.overview')
    },
    'Plans': {
      title: tString('sidebar.menu.plans'),
      subtitle: tString('plans.subtitle'),
      group: tString('sidebar.groups.services')
    },
    'PurchasePlan': {
      title: tString('sidebar.menu.plans'),
      subtitle: tString('plans.subtitle'),
      group: tString('sidebar.groups.services')
    },
    'Servers': {
      title: tString('sidebar.menu.servers'),
      subtitle: tString('servers.description'),
      group: tString('sidebar.groups.services')
    },
    'Orders': {
      title: tString('sidebar.menu.orders'),
      subtitle: tString('orders.description'),
      group: tString('sidebar.groups.commerce')
    },
    'Tickets': {
      title: tString('sidebar.menu.tickets'),
      subtitle: tString('tickets.description'),
      group: tString('sidebar.groups.support')
    },
    'TrafficDetails': {
      title: tString('sidebar.menu.traffic'),
      subtitle: tString('trafficStats.description'),
      group: tString('sidebar.groups.services')
    },
    'Invite': {
      title: tString('sidebar.menu.invite'),
      subtitle: tString('invite.description'),
      group: tString('sidebar.groups.commerce')
    },
    'Profile': {
      title: tString('sidebar.menu.profile'),
      subtitle: tString('profile.description'),
      group: tString('sidebar.groups.account')
    },
    'Docs': {
      title: tString('sidebar.menu.documents'),
      subtitle: tString('documents.description'),
      group: tString('sidebar.groups.support')
    }
  }

  return configMap[route.name as string] || {
    title: tString('sidebar.menu.dashboard'),
    subtitle: '',
    group: tString('sidebar.groups.overview')
  }
})

const currentPageTitle = computed(() => pageConfig.value.title)
const currentPageSubtitle = computed(() => pageConfig.value.subtitle)
const currentPageGroup = computed(() => pageConfig.value.group)

// 切换语言或路由时同步更新浏览器标签页标题
watch([currentPageTitle, appTitle], ([title, site]) => {
  if (title && site) {
    document.title = `${title} - ${site}`
  }
}, { immediate: true })

// 分组菜单选项 - 响应多语言与套餐状态动态生成
const menuGroups = computed(() => [
  {
    title: tString('sidebar.groups.overview'),
    items: [
      {
        label: tString('sidebar.menu.dashboard'),
        key: 'Dashboard',
        icon: HomeOutline
      }
    ]
  },
  {
    title: tString('sidebar.groups.services'),
    items: [
      {
        label: tString('sidebar.menu.plans'),
        key: 'Plans',
        icon: StorefrontOutline
      },
      // 只有在用户有有效套餐时才显示节点列表
      ...(authStore.hasValidPlan ? [{
        label: tString('sidebar.menu.servers'),
        key: 'Servers',
        icon: ServerOutline
      }] : []),
      {
        label: tString('sidebar.menu.traffic'),
        key: 'TrafficDetails',
        icon: StatsChartOutline
      }
    ]
  },
  {
    title: tString('sidebar.groups.commerce'),
    items: [
      {
        label: tString('sidebar.menu.orders'),
        key: 'Orders',
        icon: ReceiptOutline
      },
      {
        label: tString('sidebar.menu.invite'),
        key: 'Invite',
        icon: PeopleOutline
      }
    ]
  },
  {
    title: tString('sidebar.groups.support'),
    items: [
      {
        label: tString('sidebar.menu.tickets'),
        key: 'Tickets',
        icon: ChatbubbleEllipsesOutline
      },
      {
        label: tString('sidebar.menu.documents'),
        key: 'Docs',
        icon: DocumentTextOutline
      }
    ]
  },
  {
    title: tString('sidebar.groups.account'),
    items: [
      {
        label: tString('sidebar.menu.profile'),
        key: 'Profile',
        icon: PersonOutline
      }
    ]
  }
])

// 顶部导航栏模式下的水平导航项（复用功能开关与套餐权限，个人资料已收纳至右上角用户菜单）
const topNavItems = computed(() => {
  return menuGroups.value
    .flatMap(group => group.items)
    .filter(item => {
      if (item.key === 'Profile') return false
      if (item.key === 'Invite' && !isInviteEnabled.value) return false
      if (item.key === 'Tickets' && !isTicketEnabled.value) return false
      if (item.key === 'TrafficDetails' && !isTrafficDetailsEnabled.value) return false
      return true
    })
})

onMounted(async () => {
  try {
    const cfg = await getGlobalConfig()
    layoutMode.value = getLayoutMode(cfg)
  } catch {
    layoutMode.value = getLayoutMode()
  }
})

// 扁平菜单选项已移除，不再需要

// 用户菜单选项已移除，使用内联定义

// 处理菜单点击
const handleMenuClick = (item: any) => {
  if (item.children) {
    // 有子菜单的项目，不做跳转
    return
  }
  handleMenuSelect(item.key)
}

// 处理菜单选择
const handleMenuSelect = (key: string) => {
  if (key && key !== 'subscription-group') {
    router.push({ name: key })
  }
}

// 收缩状态显示完整APP标题

// 处理用户菜单选择
const handleUserMenuSelect = (key: string) => {
  showUserDropdown.value = false
  switch (key) {
    case 'profile':
      router.push({ name: 'Profile' })
      break
    case 'logout':
      authStore.logout()
      router.push('/login')
      break
  }
}

// 处理礼品卡兑换成功
const handleGiftcardSuccess = async () => {
  // 刷新用户信息以更新余额等数据
  try {
    await authStore.fetchUserInfo()
  } catch (error) {
    console.error('刷新用户信息失败:', error)
  }
}

// 本地头像生成，无需错误处理

// 格式化金额
const formatMoney = (amount?: number) => {
  if (!amount) return '0.00'
  return (amount / 100).toFixed(2)
}

// 获取页面图标函数已移除，不再需要

// 组件挂载
onMounted(() => {
  // 无需特殊初始化
})
</script>

<style scoped>
/* 整体布局 - 清爽冷灰画布底色，与纯白业务卡片拉开清晰明度层级 */
.dashboard-app {
  display: flex;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background: linear-gradient(180deg, #e4ebf3 0%, #eaf0f6 55%, #eef2f7 100%);
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Roboto, sans-serif;
  box-sizing: border-box;
}

/* 确保文字可以被选择和复制 */
.dashboard-app * {
  -webkit-user-select: text !important;
  -moz-user-select: text !important;
  -ms-user-select: text !important;
  user-select: text !important;
}

/* 全局宽度修复 - 确保所有容器正确计算宽度 */
.dashboard-app *,
.dashboard-app *::before,
.dashboard-app *::after {
  box-sizing: border-box !important;
}

/* 防止flex容器收缩过度 */
.dashboard-app .main-layout,
.dashboard-app .left-column,
.dashboard-app .right-column {
  min-width: 0 !important;
}

/* 侧边栏 - 干净纯白表面与柔和细分隔线 */
.sidebar {
  width: 280px;
  background: #ffffff;
  border-right: 1px solid rgba(15, 23, 42, 0.06);
  display: flex;
  flex-direction: column;
  transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  box-shadow: 2px 0 12px rgba(15, 23, 42, 0.03);
  position: relative;
}

/* 柔和的右边框效果 */
.sidebar::after {
  content: '';
  position: absolute;
  top: 20px;
  bottom: 20px;
  right: 0;
  width: 1px;
  background: linear-gradient(180deg,
    transparent 0%,
    rgba(148, 163, 184, 0.12) 20%,   /* 更淡的边框色 */
    rgba(148, 163, 184, 0.08) 50%,   /* 中间最淡 */
    rgba(148, 163, 184, 0.12) 80%,
    transparent 100%);  /* 柔和的渐变边框 */
  border-radius: 1px;
}

.sidebar.collapsed {
  width: 80px;
}

/* 收缩状态下的菜单项优化 */
.sidebar.collapsed .menu-item {
  margin: 0 8px 6px;
  justify-content: center;
  overflow: visible;
}

.collapsed-menu-tooltip {
  position: absolute;
  left: calc(100% + 12px);
  top: 50%;
  transform: translateY(-50%) translateX(-4px);
  z-index: 1200;
  padding: 6px 12px;
  border-radius: 9px;
  background: rgba(15, 23, 42, 0.92);
  color: #f8fafc;
  font-size: 12.5px;
  font-weight: 500;
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  visibility: hidden;
  box-shadow: 0 8px 20px -6px rgba(15, 23, 42, 0.28);
  transition: opacity 0.16s ease, transform 0.16s ease, visibility 0.16s ease;
}

.collapsed-menu-tooltip::before {
  content: '';
  position: absolute;
  left: -4px;
  top: 50%;
  width: 8px;
  height: 8px;
  background: rgba(15, 23, 42, 0.92);
  transform: translateY(-50%) rotate(45deg);
}

.sidebar.collapsed .menu-item:hover .collapsed-menu-tooltip {
  opacity: 1;
  visibility: visible;
  transform: translateY(-50%) translateX(0);
}

.sidebar.collapsed .menu-item-content {
  padding: 14px 8px;
  justify-content: center;
}

.sidebar.collapsed .menu-label {
  display: none;
}

.sidebar.collapsed .menu-icon {
  width: 24px;
  height: 24px;
}

.sidebar.collapsed .menu-section-title {
  display: none;
}

/* 移除可能导致水平滚动的动画效果 */

/* 收缩状态下的浮动按钮调整 */
.sidebar.collapsed .floating-collapse-btn {
  right: -18px; /* 保持相同位置 */
}

.sidebar.collapsed .collapse-tooltip {
  right: 44px; /* 工具提示位置调整 */
}

/* 侧边栏头部 - 与右侧顶栏严格共享 --header-height，保持 1px 底线像素级贯通 */
.sidebar-header {
  height: var(--header-height);
  min-height: var(--header-height);
  flex-shrink: 0;
  padding: 0 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid rgba(15, 23, 42, 0.06);
  background: #ffffff;
  position: relative;
}

.sidebar.collapsed .sidebar-header {
  padding: 0 10px;
}

.sidebar-header-content {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}

/* 极简Logo区域设计 */
.logo-section {
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.2s ease, transform 0.2s ease;
  padding: 6px 14px;
  max-height: calc(var(--header-height) - 18px);
  border-radius: 12px;
  position: relative;
}

.logo-section:hover {
  transform: translateY(-1px);
  background: rgba(41, 135, 115, 0.07);
}

/* 极简Logo图片样式 */
.logo-img {
  max-height: calc(var(--header-height) - 30px);
  object-fit: contain;
  border-radius: 8px;
  transition: all 0.25s ease;
  filter: drop-shadow(0 2px 6px rgba(15, 23, 42, 0.08));
}

.logo-section:hover .logo-img {
  transform: scale(1.02);
  filter: drop-shadow(0 4px 10px rgba(15, 23, 42, 0.12));
}

/* 收缩状态的完整APP标题 */
.collapsed-logo {
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  width: 100%;
  padding: 0 4px;
}

.app-title-full {
  background: linear-gradient(135deg, #298773 0%, #1f6b5b 100%);
  color: #ffffff;
  padding: 7px 10px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 600;
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Helvetica Neue', sans-serif;
  letter-spacing: -0.01em;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
  transition: all 0.25s ease;
  box-shadow: 0 2px 8px rgba(41, 135, 115, 0.24);
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.logo-section:hover .app-title-full {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(41, 135, 115, 0.32);
}

/* 侧边栏收缩状态下的Logo区域优化 */
.sidebar.collapsed .logo-section {
  padding: 6px;
  border-radius: 10px;
}

/* 文字Logo样式 */
.text-logo {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  transition: all 0.25s ease;
}

.text-logo-mark {
  width: 36px;
  height: 36px;
  object-fit: contain;
  flex: 0 0 auto;
  transition: filter 0.2s ease, transform 0.2s ease;
}

.text-logo-mark.is-compact {
  width: 30px;
  height: 30px;
}

.collapsed-mark {
  width: 42px;
  height: 42px;
  object-fit: contain;
  display: block;
  border-radius: 10px;
}

:global(html.dark) .text-logo-mark {
  filter: brightness(1.65) saturate(1.1);
}

.text-logo-content {
  color: #111827;
  line-height: 1.1;
  transition: color 0.2s ease, transform 0.2s ease;
  letter-spacing: -0.025em;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
}

.logo-section:hover .text-logo-content {
  color: #1f6b5b;
}

/* 极简默认图标设计 */
.logo-icon {
  display: flex;
  align-items: center;
  justify-content: center;
}

.logo-svg {
  transition: all 0.3s ease;
}

.logo-section:hover .logo-svg {
  transform: scale(1.05);
}

/* iOS风格品牌文字设计 */
.brand-text {
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  position: relative;
}

.brand-text-content {
  /* iOS顶级设计师风格 */
  line-height: 1.1;
  text-align: center;
  position: relative;
  overflow: hidden;

  /* iOS风格的渐变文字 */
  background: linear-gradient(
    135deg,
    #007AFF 0%,    /* iOS System Blue */
    #5856D6 20%,   /* iOS System Purple */
    #AF52DE 40%,   /* iOS System Pink */
    #FF2D92 60%,   /* iOS System Pink Vibrant */
    #FF3B30 80%,   /* iOS System Red */
    #FF9500 100%   /* iOS System Orange */
  );
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  background-size: 200% 100%;

  /* iOS风格的精致阴影 */
  filter: drop-shadow(0 1px 2px rgba(0, 122, 255, 0.15));

  /* 平滑的过渡效果 */
  transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);

  /* iOS风格的文字渲染 */
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
}

/* 测试类已删除 */

/* 字体类定义 - 增强差异化特征 */
.brand-text-content.font-inter {
  font-family: "Inter", "Segoe UI", "Helvetica Neue", Arial, sans-serif !important;
  letter-spacing: -0.02em !important; /* 紧凑字间距 */
  font-weight: 500 !important;
}

.brand-text-content.font-sf-pro {
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif !important;
  letter-spacing: -0.01em !important; /* Apple风格字间距 */
  font-weight: 590 !important; /* iOS特有字重 */
}

.brand-text-content.font-poppins {
  font-family: "Poppins", "Comic Sans MS", "Trebuchet MS", Arial, sans-serif !important;
  letter-spacing: 0.02em !important; /* 宽松字间距 */
  font-weight: 600 !important; /* 更粗字重突出圆润感 */
}

.brand-text-content.font-nunito {
  font-family: "Nunito", "Comic Sans MS", "Trebuchet MS", Arial, sans-serif !important;
  letter-spacing: 0.03em !important; /* 最宽字间距 */
  font-weight: 700 !important; /* 粗体突出温暖感 */
}

.brand-text-content.font-montserrat {
  font-family: "Montserrat", "Arial Black", "Impact", Arial, sans-serif !important;
  letter-spacing: 0.05em !important; /* 大字间距突出经典感 */
  font-weight: 800 !important; /* 超粗字重 */
  text-transform: uppercase !important; /* 大写字母增强专业感 */
}

.brand-text-content.font-roboto {
  font-family: "Roboto", "Segoe UI", "Helvetica Neue", Arial, sans-serif !important;
  letter-spacing: 0.01em !important; /* 标准字间距 */
  font-weight: 400 !important; /* 标准字重 */
}

.brand-text-content.font-open-sans {
  font-family: "Open Sans", "Segoe UI", "Helvetica Neue", Arial, sans-serif !important;
  letter-spacing: 0.02em !important; /* 开放字间距 */
  font-weight: 600 !important; /* 中等粗体 */
}

.brand-text-content.font-lato {
  font-family: "Lato", "Georgia", "Times New Roman", serif !important;
  letter-spacing: 0.04em !important; /* 优雅字间距 */
  font-weight: 300 !important; /* 细字重突出优雅感 */
  font-style: italic !important; /* 斜体增强优雅感 */
}

.brand-text-content.font-source-sans-pro {
  font-family: "Source Sans Pro", "Segoe UI", "Helvetica Neue", Arial, sans-serif !important;
}

.brand-text-content.font-fira-sans {
  font-family: "Fira Sans", "Consolas", "Monaco", monospace !important;
}

/* iOS风格的交互效果 */
.sidebar-header-content:hover .brand-text-content {
  transform: scale(1.02) translateY(-1px);
  filter: drop-shadow(0 2px 8px rgba(0, 122, 255, 0.25));
  background-size: 150% 100%;
}

/* iOS风格的点击效果 */
.sidebar-header-content:active .brand-text-content {
  transform: scale(0.98);
  transition: all 0.1s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}



/* 响应式设计 - 移动端优化 */
@media (max-width: 768px) {
  .sidebar-header {
    padding: 0 16px;
    height: var(--header-height);
    min-height: var(--header-height);
  }

  .sidebar-header-content {
    gap: 6px;
  }

  .logo-section {
    padding: 6px;
  }

  .logo-svg {
    width: 32px;
    height: 32px;
  }

  .brand-text-content {
    font-weight: 500;
  }
}

/* 高对比度模式支持 */
@media (prefers-contrast: high) {
  .logo-section {
    border: 1px solid currentColor;
  }
}

/* 减少动画模式支持 */
@media (prefers-reduced-motion: reduce) {
  .logo-section,
  .logo-img,
  .logo-svg,
  .brand-text,
  .brand-text-content {
    transition: none;
    animation: none;
  }

  .logo-section:hover {
    transform: none;
  }

  .logo-section:hover .logo-img,
  .logo-section:hover .logo-svg {
    transform: none;
  }

  .brand-text-content {
    /* 减少动画模式下禁用流光效果 */
  }

  .brand-text-content::after {
    animation: none !important;
  }

  .sidebar-header-content:hover .brand-text-content {
    transform: none;
  }
}

/* 精美的浮动收缩按钮 */
.floating-collapse-btn {
  position: absolute;
  top: 50%;
  right: -18px;
  transform: translateY(-50%);
  z-index: 10;
  cursor: pointer;
}

.collapse-btn-inner {
  width: 36px;
  height: 36px;
  background: linear-gradient(135deg, #ffffff 0%, #f8fafc 50%, #f1f5f9 100%);
  border: 1px solid rgba(148, 163, 184, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #64748b;
  box-shadow:
    0 4px 12px rgba(0, 0, 0, 0.08),
    0 2px 4px rgba(0, 0, 0, 0.04),
    inset 0 1px 0 rgba(255, 255, 255, 0.8);
  transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  position: relative;
  overflow: hidden;
}

/* 内部光泽效果 */
.collapse-btn-inner::before {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  right: 2px;
  height: 50%;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.6) 0%, rgba(255, 255, 255, 0.1) 100%);
  border-radius: 50% 50% 100% 100% / 50% 50% 100% 100%;
  pointer-events: none;
}

.floating-collapse-btn:hover .collapse-btn-inner {
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 50%, #cbd5e1 100%);
  color: #475569;
  transform: scale(1.05);
  box-shadow:
    0 6px 16px rgba(0, 0, 0, 0.12),
    0 3px 8px rgba(0, 0, 0, 0.06),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
  border-color: rgba(148, 163, 184, 0.3);
}

.collapse-btn-inner svg {
  width: 14px;
  height: 14px;
  transition: transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  position: relative;
  z-index: 1;
}

.collapse-btn-inner svg.rotated {
  transform: rotate(180deg);
}



/* 精美的工具提示 */
.collapse-tooltip {
  position: absolute;
  right: 44px;
  top: 50%;
  transform: translateY(-50%);
  background: linear-gradient(135deg, rgba(30, 41, 59, 0.95) 0%, rgba(51, 65, 85, 0.95) 100%);
  backdrop-filter: blur(12px);
  color: white;
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
  opacity: 0;
  visibility: hidden;
  transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  pointer-events: none;
  box-shadow:
    0 8px 24px rgba(0, 0, 0, 0.2),
    0 2px 8px rgba(0, 0, 0, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.collapse-tooltip::after {
  content: '';
  position: absolute;
  left: -4px;
  top: 50%;
  transform: translateY(-50%);
  border: 4px solid transparent;
  border-right-color: rgba(30, 41, 59, 0.95);
}

.floating-collapse-btn:hover .collapse-tooltip {
  opacity: 1;
  visibility: visible;
  transform: translateY(-50%) translateX(-4px);
}

/* 现代化侧边栏菜单 */
.sidebar-menu {
  flex: 1;
  padding: 20px 0; /* 减少顶部padding，为分组标题留出空间 */
  overflow-y: auto;
  /* 自定义滚动条 */
  scrollbar-width: thin;
  scrollbar-color: rgba(148, 163, 184, 0.3) transparent;
}

.sidebar-menu::-webkit-scrollbar {
  width: 6px;
}

.sidebar-menu::-webkit-scrollbar-track {
  background: transparent;
}

.sidebar-menu::-webkit-scrollbar-thumb {
  background: rgba(148, 163, 184, 0.3);
  border-radius: 3px;
}

.sidebar-menu::-webkit-scrollbar-thumb:hover {
  background: rgba(148, 163, 184, 0.5);
}

/* 菜单分组样式优化 */
.menu-section {
  margin-bottom: 24px; /* 分组之间的间距 */
}

.menu-section:last-child {
  margin-bottom: 0; /* 最后一个分组不需要底部间距 */
}

.menu-section-title {
  padding: 0 24px 12px;
  font-size: 11px;
  font-weight: 700;
  color: #6b7280;  /* 稍深的灰色，在淡雅背景下更清晰 */
  text-transform: uppercase;
  letter-spacing: 1px;
  position: relative;
  margin-bottom: 8px;
  text-shadow: 0 1px 2px rgba(255, 255, 255, 0.8);  /* 淡淡的文字阴影增强可读性 */
}

.menu-section-title::after {
  content: '';
  position: absolute;
  bottom: 6px;
  left: 24px;
  right: 24px;
  height: 1px;
  background: linear-gradient(90deg,
    rgba(148, 163, 184, 0.25) 0%,
    rgba(148, 163, 184, 0.15) 50%,
    transparent 100%);  /* 更柔和的分隔线 */
}

/* 现代化菜单项（薄荷绿主题统一风格，移除左侧贴边竖条） */
.menu-item {
  margin: 0 14px 4px;
  border-radius: 13px;
  cursor: pointer;
  border: 1px solid transparent;
  transition: background 0.22s ease, color 0.22s ease, box-shadow 0.22s ease, transform 0.22s ease, border-color 0.22s ease;
  position: relative;
  overflow: hidden;
}

.menu-item:hover {
  background: rgba(3, 105, 161, 0.08);
  transform: translateX(2px);
}

.menu-item.active {
  background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 55%, #0369a1 100%);
  border-color: rgba(255, 255, 255, 0.18);
  box-shadow:
    0 8px 20px rgba(3, 105, 161, 0.24),
    0 2px 6px rgba(15, 23, 42, 0.14),
    inset 0 1px 0 rgba(255, 255, 255, 0.22);
  transform: none;
}

.menu-item.active:hover {
  background: linear-gradient(135deg, #162238 0%, #1e3a5f 55%, #0284c7 100%);
  transform: none;
}

.menu-item-content {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 12px 16px;
  position: relative;
  z-index: 1;
}

.menu-icon {
  width: 20px;
  height: 20px;
  color: #64748b;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.22s ease, transform 0.22s ease;
  flex-shrink: 0;
}

.menu-item:hover .menu-icon {
  color: #0369a1;
}

.menu-item.active .menu-icon {
  color: #ffffff;
}

.menu-label {
  font-size: 14.5px;
  font-weight: 500;
  color: #334155;
  transition: color 0.22s ease;
  line-height: 1.25;
}

.menu-item:hover .menu-label {
  color: #0369a1;
}

.menu-item.active .menu-label {
  color: #ffffff;
  font-weight: 600;
}

.menu-children {
  padding-left: 48px;
  margin-top: 4px;
}

.menu-child-item {
  padding: 8px 16px;
  font-size: 14px;
  color: #8e8e93;
  cursor: pointer;
  border-radius: 8px;
  transition: all 0.2s ease;
}

.menu-child-item:hover {
  background: rgba(102, 201, 179, 0.1);
  color: #2f9c85;
}

.menu-child-item.active {
  background: rgba(102, 201, 179, 0.16);
  color: #2f9c85;
  font-weight: 600;
}

/* 主要内容区域 */
.main-area {
  flex: 1;
  min-width: 0;
  width: calc(100vw - var(--sidebar-width));
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-sizing: border-box;
}

.dashboard-app.layout-top {
  --top-content-max-width: 1440px;
  --top-content-gutter: clamp(20px, 2.4vw, 32px);
  flex-direction: column;
}

.dashboard-app.layout-top .main-area {
  width: 100%;
}

/* 顶部导航栏 - 与左侧 .sidebar-header 严格同高同底线，无缝贯通 */
.top-header {
  height: var(--header-height);
  min-height: var(--header-height);
  flex-shrink: 0;
  background: #ffffff;
  border-bottom: 1px solid rgba(15, 23, 42, 0.06);
  position: relative;
  z-index: 100;
}

.top-header.is-top-nav-header {
  box-shadow: 0 1px 8px rgba(15, 23, 42, 0.03);
}

.header-content {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 0 clamp(20px, 3vw, 36px);
}

.header-content.is-top-nav {
  width: 100%;
  max-width: calc(var(--top-content-max-width) + var(--top-content-gutter) * 2);
  margin: 0 auto;
  gap: 16px;
  padding: 0 var(--top-content-gutter);
}

.top-nav-brand {
  display: inline-flex;
  align-items: center;
  justify-content: flex-start;
  flex-shrink: 0;
  cursor: pointer;
  padding: 6px 10px;
  margin-left: -6px;
  border-radius: 12px;
  transition: background-color 0.2s ease, transform 0.2s ease;
}

.top-nav-brand:hover {
  background: rgba(3, 105, 161, 0.07);
}

.top-nav-brand:hover .text-logo-content {
  color: #0369a1;
}

.top-brand-img {
  max-height: 36px;
  object-fit: contain;
}

.top-nav-menu {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow-x: auto;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.top-nav-menu::-webkit-scrollbar {
  display: none;
}

.top-nav-track {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  border-radius: 14px;
  background: #f4f8f6;
  border: 1px solid #e5eeea;
  max-width: 100%;
}

.top-nav-item {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 14px;
  border-radius: 10px;
  border: 1px solid transparent;
  background: transparent;
  color: #4b5563;
  font-size: 13.5px;
  font-weight: 500;
  line-height: 1.25;
  white-space: nowrap;
  cursor: pointer;
  flex-shrink: 0;
  transition: color 0.18s ease, background-color 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
}

.top-nav-item:hover {
  color: #0369a1;
  background: rgba(255, 255, 255, 0.72);
}

.top-nav-item.is-active {
  background: #ffffff;
  color: #0369a1;
  font-weight: 600;
  border-color: rgba(3, 105, 161, 0.22);
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.06);
}

.top-nav-icon {
  width: 16px;
  height: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #6b7280;
  flex-shrink: 0;
  transition: color 0.18s ease;
}

.top-nav-icon svg {
  width: 16px;
  height: 16px;
}

.top-nav-item:hover .top-nav-icon,
.top-nav-item.is-active .top-nav-icon {
  color: #0369a1;
}

.top-nav-label {
  line-height: 1.25;
}

.dashboard-app.layout-top .ios-content-container {
  padding: clamp(20px, 2vw, 28px) var(--top-content-gutter) 36px;
}

.dashboard-app.layout-top .content-wrapper {
  max-width: var(--top-content-max-width);
  margin: 0 auto;
}

.user-icon-btn.is-active {
  background: linear-gradient(135deg, rgba(3, 105, 161, 0.14) 0%, rgba(14, 165, 233, 0.20) 100%);
  border-color: rgba(3, 105, 161, 0.42);
  color: #0369a1;
  box-shadow: 0 3px 10px rgba(3, 105, 161, 0.16);
}

@media (max-width: 1280px) {
  .top-nav-item {
    padding: 7px 10px;
    font-size: 13px;
    gap: 5px;
  }
}

@media (max-width: 1100px) {
  .top-nav-menu {
    justify-content: flex-start;
  }
}

.header-left {
  min-width: 0;
  flex: 1;
}

.header-right {
  flex-shrink: 0;
}

/* 页面标题与精致胶囊面包屑 */
.ios-page-header {
  display: flex;
  align-items: center;
  min-width: 0;
  animation: pageHeaderSlideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.page-title-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 3px;
  min-width: 0;
}

.page-title-row {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.page-title {
  font-size: 20px;
  font-weight: 700;
  color: #111827;
  margin: 0;
  line-height: 1.25;
  letter-spacing: -0.02em;
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Helvetica Neue', sans-serif;
  white-space: nowrap;
  flex-shrink: 0;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.page-subtitle {
  font-size: 12.5px;
  font-weight: 400;
  color: #6b7280;
  margin: 0;
  line-height: 1.35;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Helvetica Neue', sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.page-breadcrumb {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px 3px 8px;
  border-radius: 999px;
  background: #f4f8f6;
  border: 1px solid #e4eeea;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.35;
  color: #6b7280;
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Helvetica Neue', sans-serif;
  white-space: nowrap;
  overflow: hidden;
  max-width: 100%;
}

.breadcrumb-home {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 0;
  margin: 0;
  border: none;
  background: transparent;
  color: #5c706a;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.35;
  cursor: pointer;
  transition: color 0.18s ease;
  flex-shrink: 0;
}

.breadcrumb-home svg {
  width: 12.5px;
  height: 12.5px;
  flex-shrink: 0;
}

.breadcrumb-home:hover {
  color: #0369a1;
}

.breadcrumb-home.is-current {
  cursor: default;
  color: #5c706a;
}

.breadcrumb-sep {
  color: #c2d1cc;
  font-size: 11px;
  user-select: none;
  flex-shrink: 0;
}

.breadcrumb-group {
  color: #6b7280;
  flex-shrink: 0;
}

.breadcrumb-current {
  color: #0369a1;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
}

@media (max-width: 960px) {
  .page-breadcrumb {
    display: none;
  }
}

/* 页面标题切换动画 */
@keyframes pageHeaderSlideIn {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}



/* 现代化头部操作区域 */
.header-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.header-utility-toggles {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.header-btn {
  position: relative;
  width: 44px;
  height: 44px;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(248, 250, 252, 0.8) 100%);
  border: 1px solid rgba(148, 163, 184, 0.2);
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  color: #64748b;
  box-shadow:
    0 2px 8px rgba(0, 0, 0, 0.04),
    inset 0 1px 0 rgba(255, 255, 255, 0.8);
}

.header-btn:hover {
  background: linear-gradient(135deg, rgba(248, 250, 252, 0.95) 0%, rgba(241, 245, 249, 0.9) 100%);
  border-color: rgba(148, 163, 184, 0.3);
  color: #475569;
  transform: translateY(-1px);
  box-shadow:
    0 4px 12px rgba(0, 0, 0, 0.08),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
}

/* 礼品卡按钮特殊样式（统一 40x40 薄荷绿纯图标方圆按钮，悬停显示气泡） */
.giftcard-btn {
  position: relative;
  overflow: hidden;
  width: 40px;
  height: 40px;
  min-width: 40px;
  padding: 0;
  background: linear-gradient(135deg,
    rgba(14, 165, 233, 0.14) 0%,
    rgba(13, 148, 136, 0.08) 50%,
    rgba(240, 249, 255, 0.94) 100%);
  border: 1px solid rgba(3, 105, 161, 0.26);
  border-radius: 12px;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.giftcard-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg,
    transparent,
    rgba(14, 165, 233, 0.15),
    transparent);
  transition: left 0.6s ease;
  z-index: 1;
}

.giftcard-btn:hover::before {
  left: 100%;
}

.giftcard-btn-content {
  display: flex;
  align-items: center;
  gap: 6px;
  position: relative;
  z-index: 2;
}

.giftcard-icon {
  color: #0284c7;
  transition: all 0.3s ease;
  flex-shrink: 0;
}

.giftcard-text {
  font-size: 13px;
  font-weight: 600;
  color: #374151;
  transition: all 0.3s ease;
  white-space: nowrap;
}

.giftcard-btn:hover {
  background: linear-gradient(135deg,
    rgba(14, 165, 233, 0.22) 0%,
    rgba(13, 148, 136, 0.14) 50%,
    rgba(240, 249, 255, 0.96) 100%);
  border-color: rgba(3, 105, 161, 0.45);
  transform: translateY(-2px);
  box-shadow:
    0 8px 24px rgba(3, 105, 161, 0.16),
    0 4px 12px rgba(14, 165, 233, 0.12),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
}

.giftcard-btn:hover .giftcard-icon {
  color: #0369a1;
  transform: scale(1.1);
}

.giftcard-btn:hover .giftcard-text {
  color: #16a34a;
}

.giftcard-btn:active {
  transform: translateY(0);
  box-shadow:
    0 2px 8px rgba(102, 201, 179, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.8);
}

/* 礼品卡悬停玻璃气泡（浅色/深色与主题一致） */
.giftcard-tooltip-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.giftcard-hover-tip {
  position: absolute;
  top: calc(100% + 10px);
  left: 50%;
  transform: translateX(-50%);
  z-index: 9999;
  padding: 7px 12px;
  border-radius: 10px;
  white-space: nowrap;
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.3;
  color: #1f2937;
  background: rgba(255, 255, 255, 0.97);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(102, 201, 179, 0.28);
  box-shadow:
    0 10px 26px rgba(15, 23, 42, 0.12),
    0 2px 8px rgba(102, 201, 179, 0.08);
  pointer-events: none;
}

.giftcard-hover-tip::before {
  content: '';
  position: absolute;
  top: -5px;
  left: 50%;
  width: 8px;
  height: 8px;
  background: rgba(255, 255, 255, 0.96);
  border-left: 1px solid rgba(102, 201, 179, 0.28);
  border-top: 1px solid rgba(102, 201, 179, 0.28);
  transform: translateX(-50%) rotate(45deg);
}

.giftcard-tip-fade-enter-active,
.giftcard-tip-fade-leave-active {
  transition: opacity 0.16s ease, transform 0.16s ease;
}

.giftcard-tip-fade-enter-from,
.giftcard-tip-fade-leave-to {
  opacity: 0;
  transform: translate(-50%, -4px);
}

/* 顶栏用户纯图标按钮（与签到/礼品卡/语言/主题按钮完全一致） */
.user-icon-btn {
  position: relative;
  overflow: hidden;
  width: 40px;
  height: 40px;
  min-width: 40px;
  padding: 0;
  background: linear-gradient(135deg,
    rgba(14, 165, 233, 0.14) 0%,
    rgba(13, 148, 136, 0.08) 50%,
    rgba(240, 249, 255, 0.94) 100%);
  border: 1px solid rgba(3, 105, 161, 0.26);
  border-radius: 12px;
  color: #0284c7;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.user-icon-btn:hover {
  background: linear-gradient(135deg,
    rgba(14, 165, 233, 0.22) 0%,
    rgba(13, 148, 136, 0.14) 50%,
    rgba(240, 249, 255, 0.96) 100%);
  border-color: rgba(3, 105, 161, 0.45);
  color: #0369a1;
  transform: translateY(-2px);
  box-shadow:
    0 8px 20px rgba(3, 105, 161, 0.16),
    0 3px 10px rgba(14, 165, 233, 0.12),
    inset 0 1px 0 rgba(255, 255, 255, 0.92);
}

.user-hover-tip {
  left: auto;
  right: 0;
  transform: none;
}

.user-hover-tip.giftcard-tip-fade-enter-from,
.user-hover-tip.giftcard-tip-fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

.user-hover-tip::before {
  left: auto;
  right: 15px;
  transform: rotate(45deg);
}

.ios-user-avatar-badge {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #0f172a 0%, #0369a1 100%);
  color: #ffffff;
  box-shadow: 0 6px 16px rgba(3, 105, 161, 0.28);
}



/* 现代化用户菜单 */
.user-menu {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 16px;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(248, 250, 252, 0.9) 100%);
  border: 1px solid rgba(148, 163, 184, 0.2);
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  box-shadow:
    0 2px 8px rgba(0, 0, 0, 0.04),
    inset 0 1px 0 rgba(255, 255, 255, 0.8);
  position: relative;
  overflow: hidden;
}

.user-menu::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(59, 130, 246, 0.3), transparent);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.user-menu:hover {
  background: linear-gradient(135deg, rgba(248, 250, 252, 0.98) 0%, rgba(241, 245, 249, 0.95) 100%);
  border-color: rgba(59, 130, 246, 0.3);
  transform: translateY(-1px);
  box-shadow:
    0 4px 16px rgba(0, 0, 0, 0.08),
    0 2px 8px rgba(59, 130, 246, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
}

.user-menu:hover::before {
  opacity: 1;
}

/* 现代化用户头像 */
.user-avatar img {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  object-fit: cover;
  border: 2px solid rgba(255, 255, 255, 0.8);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.user-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.user-name {
  font-size: 14px;
  font-weight: 600;
  color: #1e293b;
  line-height: 1.2;
}

.user-role {
  font-size: 12px;
  color: #64748b;
  font-weight: 500;
  line-height: 1.2;
}

/* 现代化下拉箭头 */
.dropdown-arrow {
  color: #94a3b8;
  transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  opacity: 0.7;
}

.user-menu:hover .dropdown-arrow {
  color: #64748b;
  opacity: 1;
  transform: translateY(1px);
}

/* iOS风格页面内容区域 - 淡雅背景 */
.page-content {
  flex: 1;
  min-width: 0;
  overflow-y: auto;
  overflow-x: hidden; /* 防止水平滚动 */
  background: transparent;
  position: relative;
  padding: 0;
  width: 100%;
  box-sizing: border-box;
  /* iOS风格的平滑滚动 */
  -webkit-overflow-scrolling: touch;
  scroll-behavior: smooth;
}

/* 内容画布外留白容器 */
.ios-content-container {
  min-height: 100%;
  padding: clamp(16px, 1.6vw, 24px) clamp(16px, 2vw, 28px) 28px;
  display: flex;
  justify-content: center;
  align-items: stretch;
  width: 100%;
  box-sizing: border-box;
  overflow-x: hidden;
  background: transparent;
}

@media (min-width: 1024px) and (min-height: 680px) {
  .ios-content-container.is-dashboard-single-screen {
    min-height: 100%;
    height: auto;
    padding: 12px clamp(16px, 2vw, 24px) 22px;
  }
}

/* 中小高度桌面屏（如 MacBook 13"/14"）自然滚动并为右下角客服悬浮球留出底部余量 */
@media (min-width: 1024px) and (max-height: 920px) {
  .ios-content-container.is-dashboard-single-screen {
    padding-bottom: 72px;
  }
}

/* 内容包装器 - 纯透明布局壳，不再叠加额外白色大框和阴影 */
.content-wrapper {
  width: 100%;
  max-width: 100%;
  display: flex;
  flex-direction: column;
  background: transparent;
  border-radius: 0;
  padding: 0;
  box-shadow: none;
  border: none;
  position: relative;
  box-sizing: border-box;
  overflow: visible;
}

.content-wrapper:hover {
  transform: none;
  box-shadow: none;
}

/* iOS风格滚动条 */
.page-content::-webkit-scrollbar {
  width: 8px;
}

.page-content::-webkit-scrollbar-track {
  background: transparent;
}

.page-content::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.2);
  border-radius: 4px;
  transition: background 0.2s ease;
}

.page-content::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 0, 0, 0.3);
}

/* 移除内容区域动画 */

/* 移除加载动画 */

/* 移除复杂的媒体查询，使用clamp()自适应 */

/* 移动端优化 */
@media (max-width: 768px) {
  .content-wrapper:hover {
    transform: none; /* 移动设备禁用悬停效果 */
  }

  /* 移动端使用单独模板，此处保留基础样式 */
  .header-content {
    padding: 0 20px !important;
    height: 100% !important;
  }
}

/* 用户下拉菜单 */
.user-dropdown-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3);
  z-index: 1000;
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
  padding: 80px 24px 24px;
}

/* 现代化用户下拉菜单 */
.user-dropdown {
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(248, 250, 252, 0.96) 100%);
  border-radius: 20px;
  border: 1px solid rgba(148, 163, 184, 0.2);
  box-shadow:
    0 12px 40px rgba(0, 0, 0, 0.15),
    0 4px 16px rgba(0, 0, 0, 0.08),
    inset 0 1px 0 rgba(255, 255, 255, 0.8);
  min-width: 320px;
  overflow: hidden;
  animation: dropdownSlideIn 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

@keyframes dropdownSlideIn {
  from {
    opacity: 0;
    transform: translateY(-10px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* 现代化下拉菜单头部 */
.dropdown-header {
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 16px;
  background: linear-gradient(135deg, rgba(248, 250, 252, 0.8) 0%, rgba(241, 245, 249, 0.6) 100%);
  border-bottom: 1px solid rgba(148, 163, 184, 0.1);
}

.user-avatar-large img {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  object-fit: cover;
  border: 3px solid rgba(255, 255, 255, 0.8);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.user-details {
  flex: 1;
}

.user-email {
  font-size: 16px;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 4px;
  line-height: 1.2;
}

.user-balance {
  font-size: 13px;
  color: #64748b;
  font-weight: 500;
  line-height: 1.2;
}

/* 现代化分隔线 */
.dropdown-divider {
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(148, 163, 184, 0.2), transparent);
  margin: 8px 24px;
}

/* 用户下拉菜单浮层（轻盈贴合右上角，与语言/主题下拉风格统一） */
.ios-user-menu-backdrop {
  position: fixed;
  inset: 0;
  background: transparent;
  z-index: 9999;
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
  padding: 76px 24px 24px 24px;
}

.ios-user-menu-card {
  background: rgba(255, 255, 255, 0.97);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-radius: 18px;
  box-shadow:
    0 18px 44px rgba(15, 23, 42, 0.14),
    0 4px 14px rgba(102, 201, 179, 0.08),
    inset 0 1px 0 rgba(255, 255, 255, 0.95);
  border: 1px solid rgba(226, 232, 240, 0.92);
  width: 288px;
  overflow: hidden;
  animation: iosCardSlideIn 0.22s cubic-bezier(0.22, 1, 0.36, 1);
  transform-origin: top right;
}

.ios-user-profile-section {
  padding: 18px 18px 16px;
  background: linear-gradient(135deg,
    rgba(240, 253, 250, 0.72) 0%,
    rgba(248, 250, 252, 0.85) 100%);
  display: flex;
  align-items: center;
  gap: 13px;
  border-bottom: 1px solid rgba(226, 232, 240, 0.75);
}

.ios-user-avatar-container {
  position: relative;
  flex-shrink: 0;
}

.ios-user-avatar {
  width: 48px;
  height: 48px;
  border-radius: 14px;
}

.ios-user-info {
  flex: 1;
  min-width: 0;
}

.ios-user-name {
  font-size: 14.5px;
  font-weight: 600;
  color: #1d1d1f;
  margin-bottom: 5px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 1.3;
}

.ios-user-balance {
  display: inline-flex;
  align-items: center;
  padding: 2px 9px;
  border-radius: 9999px;
  font-size: 12px;
  font-weight: 600;
  color: #2f9c85;
  background: rgba(102, 201, 179, 0.14);
  border: 1px solid rgba(102, 201, 179, 0.25);
  line-height: 1.4;
}

.ios-menu-section {
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.ios-menu-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 12px;
  cursor: pointer;
  transition: background-color 0.18s ease, transform 0.18s ease;
  position: relative;
}

.ios-menu-item:hover {
  background: rgba(102, 201, 179, 0.1);
}

.ios-menu-item:active {
  background: rgba(102, 201, 179, 0.16);
  transform: scale(0.99);
}

.ios-menu-item-danger:hover {
  background: rgba(239, 68, 68, 0.08);
}

.ios-menu-item-danger:active {
  background: rgba(239, 68, 68, 0.14);
}

.ios-menu-icon {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: rgba(102, 201, 179, 0.14);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #36a18b;
  flex-shrink: 0;
}

.ios-menu-item-danger .ios-menu-icon {
  background: rgba(239, 68, 68, 0.12);
  color: #ef4444;
}

.ios-menu-content {
  flex: 1;
  min-width: 0;
}

.ios-menu-title {
  font-size: 14px;
  font-weight: 600;
  color: #1d1d1f;
  margin-bottom: 1px;
  line-height: 1.35;
}

.ios-menu-item-danger .ios-menu-title {
  color: #ef4444;
}

.ios-menu-subtitle {
  font-size: 12px;
  color: #86868b;
  line-height: 1.3;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ios-menu-arrow {
  color: #94a3b8;
  flex-shrink: 0;
  transition: transform 0.18s ease, color 0.18s ease;
}

.ios-menu-item:hover .ios-menu-arrow {
  color: #43b39c;
  transform: translateX(2px);
}

.ios-menu-item:hover .ios-menu-arrow {
  color: #007AFF;
  transform: translateX(2px);
}

.ios-menu-separator {
  height: 1px;
  background: linear-gradient(90deg,
    transparent 0%,
    rgba(0, 0, 0, 0.1) 20%,
    rgba(0, 0, 0, 0.1) 80%,
    transparent 100%);
  margin: 0 24px;
}

/* iOS动画效果 */
@keyframes iosBackdropFadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes iosCardSlideIn {
  from {
    opacity: 0;
    transform: scale(0.8) translateY(-20px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

/* 现代化下拉菜单 */
.dropdown-menu {
  padding: 16px 0;
}

.dropdown-item {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 16px 24px;
  background: none;
  border: none;
  color: #1e293b;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  position: relative;
  text-align: center;
  line-height: 1.2;
}

/* 确保图标垂直居中 */
.dropdown-item svg {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  display: block;
}

.dropdown-item::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  background: transparent;
  transition: background 0.2s ease;
}

.dropdown-item:hover {
  background: linear-gradient(90deg, rgba(59, 130, 246, 0.08) 0%, rgba(59, 130, 246, 0.04) 100%);
  color: #1e40af;
  transform: translateX(2px);
}

.dropdown-item:hover::before {
  background: #3b82f6;
}

.dropdown-item.danger {
  color: #dc2626;
}

.dropdown-item.danger:hover {
  background: linear-gradient(90deg, rgba(239, 68, 68, 0.08) 0%, rgba(239, 68, 68, 0.04) 100%);
  color: #b91c1c;
}

.dropdown-item.danger:hover::before {
  background: #ef4444;
}

/* 全局强制覆盖礼品卡tooltip样式 - 最高优先级 */
:deep(.custom-giftcard-tooltip) .n-tooltip__content,
:deep(.n-tooltip.custom-giftcard-tooltip) .n-tooltip__content,
.custom-giftcard-tooltip .n-tooltip__content {
  background: rgba(255, 255, 255, 0.98) !important;
  background-image: linear-gradient(135deg,
    rgba(255, 255, 255, 0.98) 0%,
    rgba(248, 250, 252, 0.98) 50%,
    rgba(241, 245, 249, 0.98) 100%) !important;
  border-radius: 12px !important;
  padding: 16px 20px !important;
  box-shadow:
    0 8px 32px rgba(0, 0, 0, 0.15) !important,
    0 2px 8px rgba(0, 0, 0, 0.1) !important,
    inset 0 1px 0 rgba(255, 255, 255, 0.9) !important;
  border: 1px solid rgba(0, 0, 0, 0.1) !important;
  max-width: 280px !important;
  color: #1f2937 !important;
}

:deep(.custom-giftcard-tooltip) .n-tooltip__arrow,
:deep(.n-tooltip.custom-giftcard-tooltip) .n-tooltip__arrow,
.custom-giftcard-tooltip .n-tooltip__arrow {
  background: rgba(255, 255, 255, 0.98) !important;
  border: 1px solid rgba(0, 0, 0, 0.1) !important;
}

</style>

<style scoped="false">
/* 全局样式 - 不受Vue作用域限制 */
.n-tooltip.custom-giftcard-tooltip .n-tooltip__content {
  background: rgba(255, 255, 255, 0.98) !important;
  background-image: linear-gradient(135deg,
    rgba(255, 255, 255, 0.98) 0%,
    rgba(248, 250, 252, 0.98) 50%,
    rgba(241, 245, 249, 0.98) 100%) !important;
  border-radius: 12px !important;
  padding: 16px 20px !important;
  box-shadow:
    0 8px 32px rgba(0, 0, 0, 0.15) !important,
    0 2px 8px rgba(0, 0, 0, 0.1) !important,
    inset 0 1px 0 rgba(255, 255, 255, 0.9) !important;
  border: 1px solid rgba(0, 0, 0, 0.1) !important;
  max-width: 280px !important;
  color: #1f2937 !important;
}

.n-tooltip.custom-giftcard-tooltip .n-tooltip__arrow {
  background: rgba(255, 255, 255, 0.98) !important;
  border: 1px solid rgba(0, 0, 0, 0.1) !important;
}
</style>
