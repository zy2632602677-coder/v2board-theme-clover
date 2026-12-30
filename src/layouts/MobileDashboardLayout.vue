<template>
  <div class="mobile-dashboard" :class="{ 'has-perm-banner': showPermanentBanner }">
    <!-- 顶部动态悬浮胶囊导航栏（顶部全宽，下滑平滑变形为悬浮磨砂胶囊） -->
    <header class="mobile-header" :class="{ 'is-compact': isHeaderCompact }">
      <div class="header-content">
        <!-- 左侧：全站统一品牌 Logo -->
        <button
          type="button"
          class="brand-logo-btn"
          :aria-label="logoInfo.text"
          @click="handleLogoClick"
        >
          <img
            v-if="logoInfo.isImage && !logoImgBroken"
            :src="logoInfo.imageUrl"
            :alt="logoInfo.text"
            class="brand-logo-img"
            @error="logoImgBroken = true"
          />
          <template v-else>
            <img
              src="/brand/planet7-mark.png?v=6"
              :alt="logoInfo.text"
              class="brand-logo-mark"
              aria-hidden="true"
            />
            <span class="brand-logo-text">{{ logoInfo.text }}</span>
          </template>
        </button>

        <!-- 右侧：一体化玻璃工具胶囊组（公告 / 签到 / 语言 / 主题 / 退出登录） -->
        <div class="header-actions">
          <button
            type="button"
            class="mobile-notice-btn"
            :class="{ 'is-open': showNoticeListModal }"
            :aria-label="tString('app.dashboard.importantNotices')"
            :title="tString('app.dashboard.importantNotices')"
            @click="openNoticeListModal"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M15 17H20L18.595 15.595A1.8 1.8 0 0 1 18 14.32V11A6 6 0 0 0 6 11V14.32C6 14.8 5.81 15.26 5.47 15.6L4 17H9"/>
              <path d="M9 17V18A3 3 0 0 0 15 18V17"/>
            </svg>
            <span v-if="notices.length > 0" class="mobile-notice-dot" aria-hidden="true"></span>
          </button>
          <div v-if="authStore.hasValidPlan" class="mobile-checkin-wrapper">
            <CheckinButton />
          </div>
          <LanguageToggle theme="mint" size="icon" type="dropdown" />
          <ThemeToggle />
          <button
            type="button"
            class="mobile-logout-header-btn"
            :aria-label="tString('navigation.logout')"
            :title="tString('navigation.logout')"
            @click="openLogoutConfirm"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </button>
        </div>
      </div>
    </header>

    <!-- 顶部固定永久防失联滚动导航条 -->
    <div
      v-if="showPermanentBanner"
      class="mobile-perm-banner-wrap"
      :class="{ 'is-compact': isHeaderCompact }"
    >
      <PermanentDomainBanner @dismiss="handlePermanentBannerDismiss" />
    </div>

    <!-- 主内容通透滚动区域（监听滚动驱动顶栏胶囊形变） -->
    <main ref="contentRef" class="mobile-content" @scroll.passive="handleContentScroll">
      <router-view />
      <div class="mobile-content-spacer" aria-hidden="true"></div>
    </main>

    <!-- 左下角默认收起式悬浮菜单（Teleport 至 body 避免被内容滚动层叠上下文影响） -->
    <Teleport to="body">
      <!-- 点击页面任意处自动收起的透明拦截遮罩 -->
      <Transition name="menu-backdrop-fade">
        <div
          v-if="isMenuOpen"
          class="mobile-menu-backdrop"
          aria-hidden="true"
          @click="closeMenu"
        ></div>
      </Transition>

      <!-- 向上弹出的磨砂网格菜单面板 -->
      <Transition name="menu-popover-pop">
        <nav
          v-if="isMenuOpen"
          id="mobile-corner-menu-popover"
          class="mobile-menu-popover"
          :aria-label="tString('navigation.home')"
          @click.stop
        >
          <div class="mobile-menu-grid">
            <button
              v-for="item in allNavItems"
              :key="item.key"
              type="button"
              class="mobile-menu-grid-item"
              :class="{ 'is-active': isNavActive(item.key) }"
              :data-nav-key="item.key"
              @click="handleNavClick(item.key)"
            >
              <span class="mobile-menu-item-icon">
                <n-icon :component="item.icon" :size="20" />
              </span>
              <span class="mobile-menu-item-label">{{ item.label }}</span>
            </button>
          </div>

          <div class="mobile-menu-footer">
            <button
              type="button"
              class="mobile-menu-user"
              @click="handleNavClick('Profile')"
            >
              <span class="mobile-menu-user-avatar" aria-hidden="true">{{ userAvatarLetter }}</span>
              <span class="mobile-menu-user-email">{{ authStore.user?.email || tString('app.dashboard.userFallback') }}</span>
            </button>
            <button
              type="button"
              class="mobile-menu-logout-btn"
              @click="openLogoutConfirm"
            >
              <n-icon :component="LogOutOutline" :size="15" />
              <span>{{ tString('navigation.logout') }}</span>
            </button>
          </div>
        </nav>
      </Transition>

      <!-- 左下角 46px 圆形菜单触发按钮（与右下角客服球视觉对称） -->
      <button
        type="button"
        class="mobile-menu-fab"
        :class="{ 'is-open': isMenuOpen }"
        :aria-label="tString('navigation.home')"
        :aria-expanded="isMenuOpen"
        aria-controls="mobile-corner-menu-popover"
        @click.stop="toggleMenu"
      >
        <svg
          v-if="!isMenuOpen"
          width="21"
          height="21"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.1"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
          <rect x="13.5" y="3.5" width="7" height="7" rx="2" />
          <rect x="3.5" y="13.5" width="7" height="7" rx="2" />
          <rect x="13.5" y="13.5" width="7" height="7" rx="2" />
        </svg>
        <svg
          v-else
          width="21"
          height="21"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    </Teleport>

    <!-- 移动端公告列表弹窗（由顶栏工具胶囊铃铛图标触发） -->
    <Teleport to="body">
      <Transition name="sheet-fade">
        <div
          v-if="showNoticeListModal"
          class="mobile-notice-overlay"
          role="dialog"
          aria-modal="true"
          :aria-label="tString('app.dashboard.importantNotices')"
          @click.self="showNoticeListModal = false"
        >
          <div class="mobile-notice-modal">
            <div class="mobile-notice-modal-header">
              <div class="mobile-notice-modal-title">
                <span class="mobile-notice-title-icon" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M15 17H20L18.595 15.595A1.8 1.8 0 0 1 18 14.32V11A6 6 0 0 0 6 11V14.32C6 14.8 5.81 15.26 5.47 15.6L4 17H9"/>
                    <path d="M9 17V18A3 3 0 0 0 15 18V17"/>
                  </svg>
                </span>
                <span>{{ tString('app.dashboard.importantNotices') }}</span>
                <span v-if="!noticesLoading && notices.length > 0" class="mobile-notice-count">
                  {{ tString('app.common.itemsCount', { count: notices.length }) }}
                </span>
              </div>
              <button
                type="button"
                class="mobile-notice-close-btn"
                :aria-label="tString('app.common.close')"
                @click="showNoticeListModal = false"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div class="mobile-notice-modal-body">
              <div v-if="noticesLoading" class="mobile-notice-state">
                <span class="mobile-notice-spinner" aria-hidden="true"></span>
                <span>{{ tString('app.common.loading') }}</span>
              </div>

              <div v-else-if="notices.length === 0" class="mobile-notice-state">
                <span>{{ tString('app.dashboard.noNotices') }}</span>
              </div>

              <div v-else class="mobile-notice-list">
                <template v-for="notice in notices" :key="notice.id">
                  <PromoNoticeCard
                    v-if="isPromoCardNotice(notice)"
                    :notice="notice"
                    compact
                    @close="showNoticeListModal = false"
                  />
                  <article v-else class="mobile-notice-item">
                    <div class="mobile-notice-item-head">
                      <span class="mobile-notice-item-title">{{ notice.title }}</span>
                      <span class="mobile-notice-item-time">{{ formatNoticeTime(notice.created_at) }}</span>
                    </div>
                    <div v-if="notice.tags && notice.tags.length > 0" class="mobile-notice-item-tags">
                      <span v-for="tag in notice.tags" :key="tag" class="mobile-notice-item-tag">{{ tag }}</span>
                    </div>
                    <div v-if="notice.img_url" class="mobile-notice-item-cover">
                      <img :src="notice.img_url" :alt="notice.title" @error="(e) => ((e.target as HTMLImageElement).style.display = 'none')" />
                    </div>
                    <div
                      v-if="notice.content"
                      class="mobile-notice-item-content"
                      v-html="formatNoticeHtml(notice.content)"
                    ></div>
                  </article>
                </template>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- 移动端退出登录确认弹窗 -->
    <Teleport to="body">
      <Transition name="sheet-fade">
        <div
          v-if="showLogoutConfirm"
          class="mobile-logout-overlay"
          role="dialog"
          aria-modal="true"
          :aria-label="tString('navigation.logout')"
          @click.self="showLogoutConfirm = false"
        >
          <div class="mobile-logout-modal" @click.stop>
            <div class="mobile-logout-icon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </div>
            <h3 class="mobile-logout-title">{{ logoutCopy.title }}</h3>
            <p class="mobile-logout-desc">{{ logoutCopy.desc }}</p>
            <div v-if="authStore.user?.email" class="mobile-logout-email">{{ authStore.user.email }}</div>
            <div class="mobile-logout-actions">
              <button type="button" class="mobile-logout-cancel" @click="showLogoutConfirm = false">
                {{ tString('app.common.cancel') }}
              </button>
              <button type="button" class="mobile-logout-confirm" @click="confirmLogout">
                {{ logoutCopy.confirm }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- 移动端定制在线客服悬浮球（位于底部胶囊栏上方安全区） -->
    <SupportLauncher is-mobile />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  HomeOutline,
  StorefrontOutline,
  ServerOutline,
  ReceiptOutline,
  PersonAddOutline,
  ChatbubbleEllipsesOutline,
  StatsChartOutline,
  PersonOutline,
  DocumentTextOutline,
  LogOutOutline
} from '@vicons/ionicons5'
import { useAuthStore } from '@/stores/auth'
import { useMessage } from '@/composables/useToast'
import { apiClient, type Notice } from '@/api/client'
import { getLogoConfig, getPermanentEntryConfig } from '@/utils/configLoader'
import {
  normalizeNoticeData,
  isPromoCardNotice,
  shouldShowNoticeToUser
} from '@/utils/noticePopup'
import { parseMarkdown } from '@/utils/markdown'
import CheckinButton from '@/components/CheckinButton.vue'
import PromoNoticeCard from '@/components/PromoNoticeCard.vue'
import LanguageToggle from '@/components/ui/LanguageToggle.vue'
import ThemeToggle from '@/components/ui/ThemeToggle.vue'
import SupportLauncher from '@/components/SupportLauncher.vue'
import PermanentDomainBanner from '@/components/PermanentDomainBanner.vue'
import { activeNoticeLayer, claimNoticeLayer, releaseNoticeLayer } from '@/composables/useNoticeModalSync'
import { useGlobalI18n } from '@/i18n'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const message = useMessage()
const { tString, currentLocale } = useGlobalI18n()

// 公告弹窗、退出确认弹窗、顶栏滚动胶囊态与左下角收起式菜单状态
const showNoticeListModal = ref(false)
const showLogoutConfirm = ref(false)
const notices = ref<Notice[]>([])
const noticesLoading = ref(false)
const noticesLoaded = ref(false)
const logoImgBroken = ref(false)
const isHeaderCompact = ref(false)
const contentRef = ref<HTMLElement | null>(null)
const isMenuOpen = ref(false)
const permanentBannerDismissed = ref(
  typeof sessionStorage !== 'undefined' && sessionStorage.getItem('clover_perm_banner_dismissed') === '1'
)
let scrollTicking = false

const permanentEntry = computed(() => getPermanentEntryConfig((window as any).V2BOARD_CONFIG))
const showPermanentBanner = computed(
  () => permanentEntry.value.bannerEnabled && !permanentBannerDismissed.value
)

const handlePermanentBannerDismiss = () => {
  permanentBannerDismissed.value = true
}

const toggleMenu = () => {
  isMenuOpen.value = !isMenuOpen.value
}

const closeMenu = () => {
  isMenuOpen.value = false
}

// 全站统一 Logo 配置（与桌面端侧栏/顶栏保持一致）
const logoInfo = computed(() => getLogoConfig((window as any).V2BOARD_CONFIG))
const logoConfig = computed(() => (window as any).V2BOARD_CONFIG?.LOGO || {})

// 点击品牌 Logo：配置了跳转链接优先跳转，否则返回首页或平滑回到顶部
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
  } else if (contentRef.value) {
    contentRef.value.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

// 加载最新公告列表（统一支持普通 Markdown 公告与 Xboard 活动 JSON 公告）
const loadMobileNotices = async () => {
  if (noticesLoading.value) return
  noticesLoading.value = true
  try {
    const response = await apiClient.getNotices(1, 10)
    const hasPlan = Boolean(authStore.hasValidPlan)
    notices.value = (response?.data || [])
      .map(normalizeNoticeData)
      .filter((item) => shouldShowNoticeToUser(item, hasPlan))
    noticesLoaded.value = true
  } catch {
    notices.value = []
  } finally {
    noticesLoading.value = false
  }
}

const openNoticeListModal = () => {
  closeMenu()
  claimNoticeLayer('list')
  showNoticeListModal.value = true
  if (!noticesLoaded.value && !noticesLoading.value) {
    loadMobileNotices()
  }
}

watch(showNoticeListModal, (visible) => {
  if (visible) {
    claimNoticeLayer('list')
  } else {
    releaseNoticeLayer('list')
  }
})

watch(activeNoticeLayer, (layer) => {
  if (layer === 'auto' && showNoticeListModal.value) {
    showNoticeListModal.value = false
  }
})

const formatNoticeTime = (timestamp: number) => {
  const now = Date.now() / 1000
  const diff = now - timestamp
  if (diff < 60 && diff >= 0) return tString('app.common.justNow')
  if (diff < 3600 && diff >= 0) return tString('app.common.minutesAgo', { n: Math.floor(diff / 60) })
  if (diff < 86400 && diff >= 0) return tString('app.common.hoursAgo', { n: Math.floor(diff / 3600) })
  if (diff < 2592000 && diff >= 0) return tString('app.common.daysAgo', { n: Math.floor(diff / 86400) })
  return new Date(timestamp * 1000).toLocaleDateString()
}

// 完整渲染公告内容（支持 Markdown、换行与 HTML，不再截断）
const formatNoticeHtml = (content: string) => {
  if (!content) return ''
  const trimmed = content.trim()
  if (/<\/?(p|div|ul|ol|li|h[1-6]|table|blockquote)\b/i.test(trimmed)) {
    return trimmed.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
  }
  return parseMarkdown(trimmed, { breaks: true, gfm: true })
}

// 监听内容区滚动，下滑超过 28px 时顶栏丝滑变为悬浮胶囊
const handleContentScroll = () => {
  if (scrollTicking) return
  scrollTicking = true
  window.requestAnimationFrame(() => {
    const top = contentRef.value?.scrollTop ?? 0
    isHeaderCompact.value = top > 28
    scrollTicking = false
  })
}

const userAvatarLetter = computed(() => {
  const email = authStore.user?.email?.trim()
  return email ? email[0].toUpperCase() : 'U'
})

const logoutCopy = computed(() =>
  currentLocale.value === 'en-US'
    ? {
        title: 'Sign Out',
        desc: 'Are you sure you want to sign out of your current account?',
        confirm: 'Sign Out'
      }
    : {
        title: '确认退出登录',
        desc: '退出后将返回登录页，您可以重新登录或切换其他账号。',
        confirm: '确认退出'
      }
)

const openLogoutConfirm = () => {
  closeMenu()
  showNoticeListModal.value = false
  showLogoutConfirm.value = true
}

const confirmLogout = () => {
  showLogoutConfirm.value = false
  closeMenu()
  authStore.logout()
  message.success(tString('common.success.logout'))
  router.replace('/login')
}

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    if (showLogoutConfirm.value) {
      showLogoutConfirm.value = false
    } else if (isMenuOpen.value) {
      closeMenu()
    } else if (showNoticeListModal.value) {
      showNoticeListModal.value = false
    }
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
  if (authStore.isAuthenticated) {
    loadMobileNotices()
  }
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
  releaseNoticeLayer('list')
})

// 切换路由时重置滚动位置、顶栏状态，并自动收起左下角菜单
watch(
  () => route.fullPath,
  () => {
    closeMenu()
    isHeaderCompact.value = false
    if (contentRef.value) {
      contentRef.value.scrollTop = 0
    }
  }
)

// 当前激活路由（兼容购买详情页归属套餐菜单）
const activeKey = computed(() => {
  const name = route.name as string
  return name === 'PurchasePlan' ? 'Plans' : name
})

const isNavActive = (key: string) => activeKey.value === key

// 功能开关
const isInviteEnabled = computed(() => window.V2BOARD_CONFIG?.FEATURES?.INVITE_ENABLED !== false)
const isTicketEnabled = computed(() => window.V2BOARD_CONFIG?.FEATURES?.TICKET_ENABLED !== false)
const isTrafficDetailsEnabled = computed(() => window.V2BOARD_CONFIG?.FEATURES?.TRAFFIC_DETAILS_ENABLED !== false)

// 底部横向滑动胶囊全量导航项
const allNavItems = computed(() => [
  { key: 'Dashboard', label: tString('sidebar.menu.dashboard'), icon: HomeOutline },
  { key: 'Plans', label: tString('sidebar.menu.plans'), icon: StorefrontOutline },
  ...(authStore.hasValidPlan ? [{ key: 'Servers', label: tString('sidebar.menu.servers'), icon: ServerOutline }] : []),
  { key: 'Orders', label: tString('sidebar.menu.orders'), icon: ReceiptOutline },
  ...(isInviteEnabled.value ? [{ key: 'Invite', label: tString('sidebar.menu.invite'), icon: PersonAddOutline }] : []),
  ...(isTicketEnabled.value ? [{ key: 'Tickets', label: tString('sidebar.menu.tickets'), icon: ChatbubbleEllipsesOutline }] : []),
  ...(isTrafficDetailsEnabled.value ? [{ key: 'TrafficDetails', label: tString('sidebar.menu.traffic'), icon: StatsChartOutline }] : []),
  { key: 'Docs', label: tString('sidebar.menu.documents'), icon: DocumentTextOutline },
  { key: 'Profile', label: tString('sidebar.menu.profile'), icon: PersonOutline }
])

const handleNavClick = (key: string) => {
  closeMenu()
  if (route.name !== key) {
    router.push({ name: key })
  }
}
</script>

<style scoped>
/* ==================== 移动端主框架（三叶草极简翡翠风） ==================== */
.mobile-dashboard {
  --mobile-header-offset: calc(env(safe-area-inset-top, 0px) + 60px);
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 100vw;
  height: 100vh;
  height: 100dvh;
  background: linear-gradient(180deg, #e4ebf3 0%, #eaf0f6 55%, #eef2f7 100%);
  position: relative;
  overflow: hidden;
  color: #0f172a;
}

.mobile-dashboard.has-perm-banner {
  --mobile-header-offset: calc(env(safe-area-inset-top, 0px) + 90px);
}

/* 顶部固定永久防失联滚动条 */
.mobile-perm-banner-wrap {
  position: fixed;
  top: calc(env(safe-area-inset-top, 0px) + 58px);
  left: 0;
  right: 0;
  z-index: 40;
  transition:
    top 0.28s cubic-bezier(0.22, 1, 0.36, 1),
    left 0.28s cubic-bezier(0.22, 1, 0.36, 1),
    right 0.28s cubic-bezier(0.22, 1, 0.36, 1),
    border-radius 0.28s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}

.mobile-perm-banner-wrap.is-compact {
  top: calc(env(safe-area-inset-top, 0px) + 64px);
  left: 16px;
  right: 16px;
  border-radius: 999px;
  overflow: hidden;
  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.08);
}

/* ==================== 顶部动态胶囊导航栏 ==================== */
.mobile-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 45;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border-bottom: 1px solid rgba(15, 23, 42, 0.06);
  padding: calc(env(safe-area-inset-top, 0px) + 9px) 14px 9px;
  border-radius: 0;
  box-shadow: 0 1px 4px rgba(15, 23, 42, 0.02);
  transition:
    top 0.28s cubic-bezier(0.22, 1, 0.36, 1),
    left 0.28s cubic-bezier(0.22, 1, 0.36, 1),
    right 0.28s cubic-bezier(0.22, 1, 0.36, 1),
    padding 0.28s cubic-bezier(0.22, 1, 0.36, 1),
    border-radius 0.28s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.28s cubic-bezier(0.22, 1, 0.36, 1),
    background-color 0.28s ease;
}

/* 下滑后的悬浮磨砂玻璃胶囊形态 */
.mobile-header.is-compact {
  top: calc(env(safe-area-inset-top, 0px) + 8px);
  left: 12px;
  right: 12px;
  max-width: 460px;
  margin: 0 auto;
  padding: 6px 10px 6px 8px;
  border-radius: 999px;
  border: 1px solid rgba(41, 135, 115, 0.16);
  background: rgba(255, 255, 255, 0.86);
  box-shadow:
    0 10px 28px rgba(15, 23, 42, 0.11),
    0 1px 0 rgba(255, 255, 255, 0.85) inset;
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 40px;
  transition: min-height 0.26s ease;
}

.mobile-header.is-compact .header-content {
  min-height: 36px;
}

/* 左侧品牌 Logo */
.brand-logo-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  max-width: calc(100% - 172px);
  padding: 2px 6px 2px 2px;
  border: none;
  background: transparent;
  border-radius: 10px;
  cursor: pointer;
  text-align: left;
  transition: opacity 0.18s ease, transform 0.16s ease;
  -webkit-tap-highlight-color: transparent;
}

.brand-logo-btn:active {
  opacity: 0.78;
  transform: scale(0.98);
}

.brand-logo-img {
  height: 28px;
  width: auto;
  max-width: 148px;
  object-fit: contain;
  display: block;
  transition: height 0.26s ease;
}

.mobile-header.is-compact .brand-logo-img {
  height: 24px;
}

.brand-logo-mark {
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  display: block;
  object-fit: contain;
  transition: width 0.26s ease, height 0.26s ease, filter 0.2s ease;
}

.mobile-header.is-compact .brand-logo-mark {
  width: 28px;
  height: 28px;
}

.brand-logo-text {
  font-size: 15.5px;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: #0f172a;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: font-size 0.24s ease;
}

.mobile-header.is-compact .brand-logo-text {
  font-size: 14.5px;
}

/* 右侧一体化玻璃工具胶囊组（公告 / 签到 / 语言 / 主题，严格统一尺寸与图标比例） */
.header-actions {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.045);
  border: 1px solid rgba(15, 23, 42, 0.06);
  flex-shrink: 0;
  transition: padding 0.24s ease, background-color 0.24s ease, border-color 0.24s ease;
}

.mobile-header.is-compact .header-actions {
  padding: 2px;
  background: rgba(15, 23, 42, 0.04);
  border-color: rgba(15, 23, 42, 0.05);
}

.header-actions :deep(.theme-toggle-root),
.header-actions :deep(.checkin-container),
.mobile-checkin-wrapper {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}

.mobile-notice-btn,
.mobile-logout-header-btn,
.header-actions :deep(.theme-toggle-trigger),
.header-actions :deep(.language-trigger),
.header-actions :deep(.checkin-btn) {
  position: relative;
  width: 30px !important;
  height: 30px !important;
  min-width: 30px !important;
  max-width: 30px !important;
  min-height: 30px !important;
  padding: 0 !important;
  margin: 0 !important;
  border-radius: 999px !important;
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
  color: #475569 !important;
  transform: none !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  box-sizing: border-box !important;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: width 0.24s ease, height 0.24s ease, background-color 0.18s ease, color 0.18s ease !important;
}

.mobile-notice-btn:active,
.mobile-logout-header-btn:active,
.header-actions :deep(.theme-toggle-trigger:active),
.header-actions :deep(.language-trigger:active),
.header-actions :deep(.checkin-btn:active) {
  background: rgba(255, 255, 255, 0.9) !important;
  color: #1f6b5b !important;
  transform: scale(0.94) !important;
}

.mobile-logout-header-btn:active {
  color: #dc2626 !important;
}

.mobile-notice-btn.is-open,
.header-actions :deep(.theme-toggle-trigger.is-open),
.header-actions :deep(.language-trigger[aria-expanded='true']) {
  background: rgba(255, 255, 255, 0.92) !important;
  color: #1f6b5b !important;
}

.mobile-header.is-compact .mobile-notice-btn,
.mobile-header.is-compact .mobile-logout-header-btn,
.mobile-header.is-compact .header-actions :deep(.theme-toggle-trigger),
.mobile-header.is-compact .header-actions :deep(.language-trigger),
.mobile-header.is-compact .header-actions :deep(.checkin-btn) {
  width: 28px !important;
  height: 28px !important;
  min-width: 28px !important;
  max-width: 28px !important;
  min-height: 28px !important;
}

/* 统一五个按钮内部 SVG 图标大小与居中对齐 */
.mobile-notice-btn svg,
.mobile-logout-header-btn svg,
.header-actions :deep(.theme-toggle-trigger svg),
.header-actions :deep(.language-trigger svg),
.header-actions :deep(.checkin-btn svg) {
  width: 16px !important;
  height: 16px !important;
  min-width: 16px !important;
  min-height: 16px !important;
  flex-shrink: 0 !important;
  display: block !important;
}

.mobile-notice-dot {
  position: absolute;
  top: 5px;
  right: 5px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #0369a1;
  box-shadow: 0 0 0 1.5px rgba(255, 255, 255, 0.95);
}

/* 签到按钮内容容器与已签到翡翠态 */
.mobile-checkin-wrapper :deep(.checkin-container) {
  position: relative;
}

.mobile-checkin-wrapper :deep(.checkin-btn::before) {
  display: none !important;
}

.mobile-checkin-wrapper :deep(.checkin-btn-content) {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 0 !important;
  line-height: 1 !important;
}

.mobile-checkin-wrapper :deep(.checkin-icon) {
  color: currentColor !important;
}

.mobile-checkin-wrapper :deep(.checkin-btn.checked) {
  background: rgba(3, 105, 161, 0.12) !important;
  color: #0369a1 !important;
  opacity: 1 !important;
}

.mobile-checkin-wrapper :deep(.checkin-btn.checked .checkin-icon) {
  color: #0369a1 !important;
}

.mobile-checkin-wrapper :deep(.checkin-tooltip) {
  position: absolute !important;
  top: calc(100% + 10px) !important;
  left: auto !important;
  right: -64px !important;
  transform: none !important;
  width: 260px !important;
  max-width: calc(100vw - 24px) !important;
  z-index: 1000 !important;
}

/* ==================== 主内容通透滚动区域（固定预留顶栏占位，胶囊变形零跳动） ==================== */
.mobile-content {
  flex: 1;
  min-height: 0;
  width: 100%;
  max-width: 100vw;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  overflow-x: hidden;
  padding: calc(var(--mobile-header-offset) + 12px) 14px 0;
  -webkit-overflow-scrolling: touch;
  background: transparent;
}

.mobile-content :deep(.orders-page),
.mobile-content :deep(.plans-page),
.mobile-content :deep(.plans-container),
.mobile-content :deep(.dashboard-page),
.mobile-content :deep(.profile-page),
.mobile-content :deep(.tickets-page),
.mobile-content :deep(.servers-page),
.mobile-content :deep(.invite-page),
.mobile-content :deep(.traffic-details-page),
.mobile-content :deep(.docs-page),
.mobile-content :deep(.purchase-plan-page) {
  margin: 0 !important;
  padding: 0 !important;
  min-width: 0 !important;
  max-width: 100% !important;
  flex: 0 0 auto !important;
  height: auto !important;
  width: 100%;
  box-sizing: border-box;
}

.mobile-content-spacer {
  flex: 0 0 calc(76px + env(safe-area-inset-bottom, 0px));
  height: calc(76px + env(safe-area-inset-bottom, 0px));
  width: 100%;
  pointer-events: none;
}

/* 淡入动画 */
.sheet-fade-enter-active,
.sheet-fade-leave-active {
  transition: opacity 0.2s ease;
}

.sheet-fade-enter-from,
.sheet-fade-leave-to {
  opacity: 0;
}

/* ==================== 深色模式适配 ==================== */
:global(html.dark) .mobile-dashboard {
  background: #0b1117;
  color: #f1f5f9;
}

:global(html.dark) .mobile-header {
  background: rgba(15, 23, 33, 0.9);
  border-bottom-color: rgba(148, 163, 184, 0.14);
}

:global(html.dark) .mobile-header.is-compact {
  background: rgba(17, 26, 37, 0.88);
  border-color: rgba(102, 201, 179, 0.24);
  box-shadow:
    0 12px 32px rgba(0, 0, 0, 0.45),
    0 1px 0 rgba(255, 255, 255, 0.06) inset;
}

:global(html.dark) .brand-logo-text {
  color: #f1f5f9;
}

:global(html.dark) .brand-logo-mark {
  filter: brightness(1.65) saturate(1.1);
}

:global(html.dark) .header-actions {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(148, 163, 184, 0.14);
}

:global(html.dark) .mobile-notice-btn,
:global(html.dark) .mobile-logout-header-btn,
:global(html.dark) .header-actions :deep(.theme-toggle-trigger),
:global(html.dark) .header-actions :deep(.language-trigger),
:global(html.dark) .header-actions :deep(.checkin-btn) {
  color: #cbd5e1 !important;
}

:global(html.dark) .mobile-logout-header-btn:active {
  background: rgba(239, 68, 68, 0.18) !important;
  color: #f87171 !important;
}

:global(html.dark) .mobile-notice-btn:active,
:global(html.dark) .mobile-notice-btn.is-open,
:global(html.dark) .header-actions :deep(.theme-toggle-trigger:active),
:global(html.dark) .header-actions :deep(.language-trigger:active),
:global(html.dark) .header-actions :deep(.checkin-btn:active),
:global(html.dark) .header-actions :deep(.theme-toggle-trigger.is-open) {
  background: rgba(255, 255, 255, 0.12) !important;
  color: #7cd4c0 !important;
}

:global(html.dark) .mobile-notice-dot {
  background: #5eead4;
  box-shadow: 0 0 0 1.5px rgba(17, 26, 37, 0.95);
}

:global(html.dark) .mobile-checkin-wrapper :deep(.checkin-btn.checked) {
  background: rgba(67, 179, 156, 0.2) !important;
  color: #7cd4c0 !important;
}

:global(html.dark) .mobile-checkin-wrapper :deep(.checkin-btn.checked .checkin-icon) {
  color: #7cd4c0 !important;
}
</style>

<style>
/* ==================== 左下角收起式悬浮菜单（Teleport 至 body） ==================== */
.mobile-menu-backdrop {
  position: fixed;
  inset: 0;
  z-index: 150;
  background: rgba(15, 23, 42, 0.08);
  -webkit-tap-highlight-color: transparent;
}

.mobile-menu-fab {
  position: fixed;
  left: 16px;
  bottom: calc(env(safe-area-inset-bottom, 0px) + 16px);
  z-index: 90;
  width: 46px;
  height: 46px;
  padding: 0;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.22);
  background: linear-gradient(135deg, #1f6b5b 0%, #298773 58%, #349b85 100%);
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow:
    0 12px 26px -8px rgba(31, 107, 91, 0.48),
    0 4px 12px rgba(15, 23, 42, 0.16);
  transition:
    transform 0.22s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.22s ease,
    background 0.22s ease;
  -webkit-tap-highlight-color: transparent;
}

.mobile-menu-fab.is-open {
  z-index: 165;
  background: #0f172a;
  box-shadow:
    0 14px 28px -8px rgba(15, 23, 42, 0.45),
    0 4px 12px rgba(15, 23, 42, 0.2);
}

.mobile-menu-fab:active {
  transform: scale(0.92);
}

.mobile-menu-popover {
  position: fixed;
  left: 16px;
  bottom: calc(env(safe-area-inset-bottom, 0px) + 72px);
  z-index: 160;
  width: 296px;
  max-width: calc(100vw - 32px);
  max-height: calc(100dvh - 140px);
  overflow-y: auto;
  padding: 10px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(22px);
  -webkit-backdrop-filter: blur(22px);
  border: 1px solid rgba(15, 23, 42, 0.08);
  box-shadow:
    0 20px 48px -12px rgba(15, 23, 42, 0.22),
    0 6px 18px rgba(15, 23, 42, 0.08),
    0 1px 0 rgba(255, 255, 255, 0.9) inset;
  box-sizing: border-box;
  transform-origin: left bottom;
}

.mobile-menu-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
}

.mobile-menu-grid-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px 6px;
  border: 1px solid transparent;
  border-radius: 14px;
  background: transparent;
  color: #475569;
  cursor: pointer;
  min-width: 0;
  transition: background-color 0.16s ease, color 0.16s ease, border-color 0.16s ease, transform 0.12s ease;
  -webkit-tap-highlight-color: transparent;
}

.mobile-menu-grid-item:active {
  transform: scale(0.95);
  background: rgba(15, 23, 42, 0.05);
}

.mobile-menu-grid-item.is-active {
  background: rgba(41, 135, 115, 0.11);
  border-color: rgba(41, 135, 115, 0.2);
  color: #1f6b5b;
}

.mobile-menu-item-icon {
  width: 34px;
  height: 34px;
  border-radius: 11px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(15, 23, 42, 0.045);
  color: inherit;
  transition: background-color 0.16s ease;
}

.mobile-menu-grid-item.is-active .mobile-menu-item-icon {
  background: #298773;
  color: #ffffff;
}

.mobile-menu-item-label {
  font-size: 11.5px;
  font-weight: 500;
  line-height: 1.25;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.mobile-menu-grid-item.is-active .mobile-menu-item-label {
  font-weight: 600;
}

/* 菜单弹出与遮罩动画 */
.menu-backdrop-fade-enter-active,
.menu-backdrop-fade-leave-active {
  transition: opacity 0.18s ease;
}

.menu-backdrop-fade-enter-from,
.menu-backdrop-fade-leave-to {
  opacity: 0;
}

.menu-popover-pop-enter-active {
  transition: opacity 0.2s ease, transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
}

.menu-popover-pop-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}

.menu-popover-pop-enter-from,
.menu-popover-pop-leave-to {
  opacity: 0;
  transform: scale(0.86) translateY(10px);
}

html.dark .mobile-menu-backdrop {
  background: rgba(2, 6, 23, 0.36);
}

html.dark .mobile-menu-fab {
  border-color: rgba(102, 201, 179, 0.3);
  background: linear-gradient(135deg, #164e43 0%, #237866 60%, #2d957f 100%);
  box-shadow: 0 12px 28px -8px rgba(41, 135, 115, 0.5);
}

html.dark .mobile-menu-fab.is-open {
  background: #1e293b;
  border-color: rgba(148, 163, 184, 0.28);
}

html.dark .mobile-menu-popover {
  background: rgba(17, 26, 37, 0.94);
  border-color: rgba(148, 163, 184, 0.18);
  box-shadow:
    0 24px 56px -12px rgba(0, 0, 0, 0.58),
    0 1px 0 rgba(255, 255, 255, 0.06) inset;
}

html.dark .mobile-menu-grid-item {
  color: #cbd5e1;
}

html.dark .mobile-menu-grid-item:active {
  background: rgba(255, 255, 255, 0.06);
}

html.dark .mobile-menu-item-icon {
  background: rgba(255, 255, 255, 0.06);
}

html.dark .mobile-menu-grid-item.is-active {
  background: rgba(41, 135, 115, 0.2);
  border-color: rgba(102, 201, 179, 0.32);
  color: #7cd4c0;
}

html.dark .mobile-menu-grid-item.is-active .mobile-menu-item-icon {
  background: #298773;
  color: #ffffff;
}

/* ==================== 移动端顶栏公告列表弹窗（Teleport 至 body） ==================== */
.mobile-notice-overlay {
  position: fixed;
  inset: 0;
  z-index: 1050;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: max(16px, env(safe-area-inset-top, 16px)) 14px max(16px, env(safe-area-inset-bottom, 16px));
  background: rgba(15, 23, 42, 0.52);
  overscroll-behavior: contain;
  box-sizing: border-box;
}

.mobile-notice-modal {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 420px;
  max-height: calc(100dvh - 44px);
  display: flex;
  flex-direction: column;
  border-radius: 22px;
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.08);
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.24);
  overflow: hidden;
  box-sizing: border-box;
}

.mobile-notice-modal-header {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid rgba(15, 23, 42, 0.07);
  flex-shrink: 0;
  touch-action: manipulation;
}

.mobile-notice-modal-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
}

.mobile-notice-title-icon {
  width: 28px;
  height: 28px;
  border-radius: 9px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(41, 135, 115, 0.12);
  color: #1f6b5b;
}

.mobile-notice-count {
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  color: #1f6b5b;
  background: rgba(41, 135, 115, 0.12);
}

.mobile-notice-close-btn {
  width: 32px;
  height: 32px;
  min-width: 32px;
  min-height: 32px;
  padding: 0;
  flex-shrink: 0;
  border-radius: 50%;
  border: none;
  background: rgba(15, 23, 42, 0.06);
  color: #475569;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-sizing: border-box;
  transition: background-color 0.16s ease, color 0.16s ease, transform 0.14s ease;
}

.mobile-notice-close-btn:active {
  transform: scale(0.92);
  background: rgba(15, 23, 42, 0.12);
}

.mobile-notice-close-btn svg {
  width: 17px;
  height: 17px;
  flex-shrink: 0;
  display: block;
}

.mobile-notice-modal-body {
  position: relative;
  z-index: 1;
  padding: 12px 14px 14px;
  overflow-y: auto;
  overscroll-behavior: contain;
  touch-action: pan-y;
}

.mobile-notice-state {
  padding: 36px 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  font-size: 13px;
  color: #64748b;
}

.mobile-notice-spinner {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 2.5px solid rgba(41, 135, 115, 0.2);
  border-top-color: #298773;
  animation: mobile-notice-spin 0.75s linear infinite;
}

@keyframes mobile-notice-spin {
  to {
    transform: rotate(360deg);
  }
}

.mobile-notice-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mobile-notice-item {
  width: 100%;
  padding: 13px 14px;
  border-radius: 14px;
  border: 1px solid rgba(15, 23, 42, 0.07);
  background: #f8fbfa;
  display: flex;
  flex-direction: column;
  gap: 8px;
  text-align: left;
  box-sizing: border-box;
}

.mobile-notice-item-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.mobile-notice-item-title {
  flex: 1;
  min-width: 0;
  font-size: 14px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.38;
}

.mobile-notice-item-time {
  flex-shrink: 0;
  font-size: 11px;
  color: #94a3b8;
  line-height: 1.6;
  font-variant-numeric: tabular-nums;
}

.mobile-notice-item-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.mobile-notice-item-tag {
  padding: 2px 7px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 600;
  color: #1f6b5b;
  background: rgba(41, 135, 115, 0.11);
}

.mobile-notice-item-cover {
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid rgba(15, 23, 42, 0.06);
}

.mobile-notice-item-cover img {
  width: 100%;
  max-height: 180px;
  object-fit: cover;
  display: block;
}

.mobile-notice-item-content {
  font-size: 13px;
  line-height: 1.65;
  color: #334155;
  word-break: break-word;
  user-select: text;
  -webkit-user-select: text;
}

.mobile-notice-item-content :where(p, ul, ol, blockquote, pre) {
  margin: 0 0 8px;
}

.mobile-notice-item-content :where(p, ul, ol, blockquote, pre):last-child {
  margin-bottom: 0;
}

.mobile-notice-item-content ul,
.mobile-notice-item-content ol {
  padding-left: 18px;
}

.mobile-notice-item-content a {
  color: #1f6b5b;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.mobile-notice-item-content img {
  max-width: 100%;
  height: auto;
  border-radius: 8px;
}

html.dark .mobile-notice-overlay {
  background: rgba(2, 6, 23, 0.68);
}

html.dark .mobile-notice-modal {
  background: #121a22;
  border-color: rgba(148, 163, 184, 0.14);
  box-shadow: 0 28px 64px rgba(0, 0, 0, 0.52);
}

html.dark .mobile-notice-modal-header {
  border-bottom-color: rgba(148, 163, 184, 0.12);
}

html.dark .mobile-notice-modal-title,
html.dark .mobile-notice-item-title {
  color: #f1f5f9;
}

html.dark .mobile-notice-title-icon,
html.dark .mobile-notice-count,
html.dark .mobile-notice-item-tag {
  background: rgba(56, 189, 248, 0.16);
  color: #7dd3fc;
}

html.dark .mobile-notice-close-btn {
  background: rgba(148, 163, 184, 0.12);
  color: #cbd5e1;
}

html.dark .mobile-notice-item {
  background: rgba(30, 41, 59, 0.56);
  border-color: rgba(148, 163, 184, 0.12);
}

html.dark .mobile-notice-item-content {
  color: #cbd5e1;
}

html.dark .mobile-notice-item-content a {
  color: #5eead4;
}

html.dark .mobile-notice-state {
  color: #94a3b8;
}

/* ==================== 移动端菜单底部账号与退出栏 ==================== */
.mobile-menu-footer {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid rgba(15, 23, 42, 0.08);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.mobile-menu-user {
  flex: 1;
  min-width: 0;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 5px 6px;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: #334155;
  cursor: pointer;
  text-align: left;
  -webkit-tap-highlight-color: transparent;
}

.mobile-menu-user:active {
  background: rgba(15, 23, 42, 0.05);
}

.mobile-menu-user-avatar {
  width: 24px;
  height: 24px;
  border-radius: 8px;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #1f6b5b 0%, #298773 100%);
  color: #ffffff;
  font-size: 11px;
  font-weight: 700;
}

.mobile-menu-user-email {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  font-weight: 500;
}

.mobile-menu-logout-btn {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px 10px;
  border-radius: 10px;
  border: 1px solid rgba(220, 38, 38, 0.22);
  background: rgba(239, 68, 68, 0.08);
  color: #dc2626;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.16s ease, transform 0.12s ease;
  -webkit-tap-highlight-color: transparent;
}

.mobile-menu-logout-btn:active {
  transform: scale(0.95);
  background: rgba(239, 68, 68, 0.16);
}

html.dark .mobile-menu-footer {
  border-top-color: rgba(148, 163, 184, 0.14);
}

html.dark .mobile-menu-user {
  color: #cbd5e1;
}

html.dark .mobile-menu-user:active {
  background: rgba(255, 255, 255, 0.06);
}

html.dark .mobile-menu-logout-btn {
  border-color: rgba(248, 113, 113, 0.3);
  background: rgba(239, 68, 68, 0.16);
  color: #fca5a5;
}

/* ==================== 移动端退出登录确认弹窗 ==================== */
.mobile-logout-overlay {
  position: fixed;
  inset: 0;
  z-index: 1080;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(15, 23, 42, 0.52);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
}

.mobile-logout-modal {
  width: 100%;
  max-width: 340px;
  padding: 22px 20px 18px;
  border-radius: 20px;
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.08);
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.24);
  text-align: center;
  box-sizing: border-box;
}

.mobile-logout-icon {
  width: 46px;
  height: 46px;
  margin: 0 auto 12px;
  border-radius: 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(239, 68, 68, 0.1);
  color: #dc2626;
}

.mobile-logout-title {
  margin: 0 0 6px;
  font-size: 16px;
  font-weight: 700;
  color: #0f172a;
}

.mobile-logout-desc {
  margin: 0;
  font-size: 13px;
  line-height: 1.5;
  color: #64748b;
}

.mobile-logout-email {
  margin-top: 10px;
  padding: 6px 10px;
  border-radius: 10px;
  background: #f8fafc;
  border: 1px solid rgba(15, 23, 42, 0.07);
  font-size: 12px;
  font-weight: 600;
  color: #334155;
  word-break: break-all;
}

.mobile-logout-actions {
  margin-top: 16px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.mobile-logout-cancel,
.mobile-logout-confirm {
  height: 40px;
  border-radius: 12px;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  border: none;
  transition: transform 0.12s ease, filter 0.16s ease;
  -webkit-tap-highlight-color: transparent;
}

.mobile-logout-cancel {
  background: #f1f5f9;
  color: #475569;
}

.mobile-logout-confirm {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  color: #ffffff;
  box-shadow: 0 6px 16px -4px rgba(220, 38, 38, 0.4);
}

.mobile-logout-cancel:active,
.mobile-logout-confirm:active {
  transform: scale(0.97);
}

html.dark .mobile-logout-overlay {
  background: rgba(2, 6, 23, 0.68);
}

html.dark .mobile-logout-modal {
  background: #121a22;
  border-color: rgba(148, 163, 184, 0.16);
}

html.dark .mobile-logout-icon {
  background: rgba(239, 68, 68, 0.18);
  color: #f87171;
}

html.dark .mobile-logout-title {
  color: #f1f5f9;
}

html.dark .mobile-logout-desc {
  color: #94a3b8;
}

html.dark .mobile-logout-email {
  background: rgba(30, 41, 59, 0.65);
  border-color: rgba(148, 163, 184, 0.16);
  color: #e2e8f0;
}

html.dark .mobile-logout-cancel {
  background: rgba(148, 163, 184, 0.14);
  color: #cbd5e1;
}
</style>
