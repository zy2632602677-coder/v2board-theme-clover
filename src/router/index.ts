import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useAdminAuthStore } from '@/stores/adminAuth'
import { getAdminPath, getLogoConfig, isXboardBackend } from '@/utils/configLoader'
import { toast } from '@/composables/useToast'

// 路由配置
const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/Landing.vue'),
    meta: {
      requiresAuth: false,
      title: '首页'
    }
  },
  {
    path: '/malio',
    name: 'MalioTheme',
    component: () => import('@/views/themes/MalioTheme.vue'),
    meta: {
      requiresAuth: false,
      title: 'Malio主题'
    }
  },
  {
    path: '/button-test',
    name: 'ButtonTest',
    component: () => import('@/views/ButtonTest.vue'),
    meta: {
      requiresAuth: false,
      title: 'Button组件测试'
    }
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: {
      requiresAuth: false,
      title: '登录'
    }
  },
  {
    path: '/auth/login',
    redirect: '/login'
  },
  {
    path: '/user/shop',
    redirect: '/plans'
  },
  {
    path: '/shop',
    redirect: '/plans'
  },
  // 动态管理员登录路径将在运行时添加
  // 管理员后台路由
  {
    path: '/admin',
    component: () => import('@/layouts/AdminLayout.vue'),
    children: [
      {
        path: '',
        redirect: '/admin/dashboard'
      },
      {
        path: 'dashboard',
        name: 'AdminDashboard',
        component: () => import('@/views/admin/Dashboard.vue'),
        meta: {
          requiresAuth: false,
          title: '管理员仪表盘',
          isAdmin: true
        }
      },
      {
        path: 'checkin',
        name: 'AdminCheckin',
        component: () => import('@/views/admin/CheckinConfig.vue'),
        meta: {
          requiresAuth: false,
          title: '签到配置管理',
          isAdmin: true
        }
      },
      {
        path: 'lottery',
        name: 'AdminLottery',
        component: () => import('@/views/admin/LotteryConfig.vue'),
        meta: {
          requiresAuth: false,
          title: '抽奖配置管理',
          isAdmin: true
        }
      },
      {
        path: 'traffic-rate',
        name: 'AdminTrafficRate',
        component: () => import('@/views/admin/TrafficRateConfig.vue'),
        meta: {
          requiresAuth: false,
          title: '流量倍率配置',
          isAdmin: true
        }
      },
      {
        path: 'auto-speedlimit',
        name: 'AdminAutoSpeedlimit',
        component: () => import('@/views/admin/AutoSpeedlimitConfig.vue'),
        meta: {
          requiresAuth: false,
          title: '自动限速管理',
          isAdmin: true
        }
      },
      {
        path: 'plans',
        name: 'AdminPlanConfig',
        component: () => import('@/views/admin/PlanConfig.vue'),
        meta: {
          requiresAuth: false,
          title: '套餐管理',
          isAdmin: true
        }
      },
      {
        path: 'nodes',
        name: 'AdminNodes',
        component: () => import('@/views/admin/NodeManagementTable.vue'),
        meta: {
          requiresAuth: false,
          title: '节点管理',
          isAdmin: true
        }
      },
      {
        path: 'server-groups',
        name: 'AdminServerGroups',
        component: () => import('@/views/admin/ServerGroupManagement.vue'),
        meta: {
          requiresAuth: false,
          title: '权限组管理',
          isAdmin: true
        }
      },
      {
        path: 'coupons',
        name: 'AdminCoupons',
        component: () => import('@/views/admin/CouponManagement.vue'),
        meta: {
          requiresAuth: false,
          title: '优惠券管理',
          isAdmin: true
        }
      },
      {
        path: 'giftcards',
        name: 'AdminGiftCards',
        component: () => import('@/views/admin/GiftCardManagement.vue'),
        meta: {
          requiresAuth: false,
          title: '礼品卡管理',
          isAdmin: true
        }
      },
      {
        path: 'users',
        name: 'AdminUsers',
        component: () => import('@/views/admin/UserManagement.vue'),
        meta: {
          requiresAuth: false,
          title: '用户管理',
          isAdmin: true
        }
      },
      {
        path: 'notices',
        name: 'AdminNotices',
        component: () => import('@/views/admin/NoticeManagement.vue'),
        meta: {
          requiresAuth: false,
          title: '公告管理',
          isAdmin: true
        }
      },
      {
        path: 'tickets',
        name: 'AdminTickets',
        component: () => import('@/views/admin/TicketManagement.vue'),
        meta: {
          requiresAuth: false,
          title: '工单管理',
          isAdmin: true
        }
      }
    ]
  },
  {
    // 将独立注册路由重定向到合并后的登录页注册 Tab，并完整透传邀请码等查询参数
    path: '/register',
    redirect: (to) => ({
      path: '/login',
      query: { ...to.query, tab: 'register' }
    })
  },
  {
    path: '/',
    component: () => import('@/layouts/ResponsiveLayout.vue'),
    meta: {
      requiresAuth: true
    },
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/Dashboard.vue'),
        meta: {
          title: '仪表板',
          icon: 'dashboard'
        }
      },
      {
        path: 'plans',
        name: 'Plans',
        component: () => import('@/views/Plans.vue'),
        meta: {
          title: '套餐',
          icon: 'plans'
        }
      },
      {
        path: 'shop',
        redirect: '/plans'
      },
      {
        path: 'plans/purchase/:planId',
        name: 'PurchasePlan',
        component: () => import('@/views/PurchasePlan.vue'),
        meta: {
          title: '购买套餐',
          icon: 'plans'
        }
      },
      {
        path: 'servers',
        name: 'Servers',
        component: () => import('@/views/Servers.vue'),
        meta: {
          title: '服务器',
          icon: 'servers'
        }
      },
      {
        path: 'orders',
        name: 'Orders',
        component: () => import('@/views/Orders.vue'),
        meta: {
          title: '订单',
          icon: 'orders'
        }
      },
      {
        path: 'tickets',
        name: 'Tickets',
        component: () => import('@/views/Tickets.vue'),
        meta: {
          title: '工单',
          icon: 'tickets'
        }
      },
      {
        path: 'traffic-details',
        name: 'TrafficDetails',
        component: () => import('@/views/TrafficDetails.vue'),
        meta: {
          title: '流量明细',
          icon: 'traffic'
        }
      },
      {
        path: 'invite',
        name: 'Invite',
        component: () => import('@/views/Invite.vue'),
        meta: {
          title: '邀请',
          icon: 'invite'
        }
      },
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('@/views/Profile.vue'),
        meta: {
          title: '个人资料',
          icon: 'profile'
        }
      },
      {
        path: 'docs',
        name: 'Docs',
        component: () => import('@/views/Docs.vue'),
        meta: {
          title: '使用文档',
          icon: 'docs'
        }
      }
    ]
  }
]

// 创建路由实例
const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(_to, _from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0 }
    }
  }
})

// 路由守卫
router.beforeEach(async (to, _from, next) => {
  // 向后兼容历史已分享的 Hash 邀请链接（如 /#/register?code=xxx）
  if (to.path === '/' && to.hash) {
    const legacyRegisterMatch = to.hash.match(/^#\/(register|login)(?:\?(.*))?$/i)
    if (legacyRegisterMatch) {
      const searchParams = new URLSearchParams(legacyRegisterMatch[2] || '')
      const query: Record<string, string> = legacyRegisterMatch[1].toLowerCase() === 'register' ? { tab: 'register' } : {}
      searchParams.forEach((value, key) => {
        query[key] = value
      })
      next({ path: '/login', query, replace: true })
      return
    }
  }

  const authStore = useAuthStore()
  const adminAuthStore = useAdminAuthStore()

  // Xboard 后端使用原生管理后台，Clover 内置（V2Board 接口）管理端不可用
  if (isXboardBackend() && to.path.startsWith('/admin')) {
    next('/')
    return
  }

  // 设置页面标题
  if (to.meta.title) {
    const appTitle = getLogoConfig((window as any).V2BOARD_CONFIG).text
    document.title = `${to.meta.title} - ${appTitle}`
  }

  const hasUserToken = localStorage.getItem('v2board_token') || sessionStorage.getItem('v2board_token')

  // 已登录用户访问根路径 '/' 时直接进入仪表盘，避免回到落地页或登录页
  if (to.path === '/' && to.name === 'Home') {
    if (authStore.isAuthenticated || hasUserToken) {
      if (!authStore.token && hasUserToken) {
        authStore.initAuth()
      }
      next({ path: '/dashboard', replace: true })
      return
    }

    const landingConfig = (window as any).V2BOARD_CONFIG?.LANDING_PAGE
    // 如果配置已加载且落地页被禁用，直接重定向到登录页
    if (landingConfig && landingConfig.ENABLED === false) {
      console.log('🚫 落地页已禁用，路由守卫拦截并重定向到: /login')
      next({ path: '/login', replace: true })
      return
    }
  }

  // 检查功能是否启用
  const config = (window as any).V2BOARD_CONFIG?.FEATURES
  if (to.name === 'Invite' && config?.INVITE_ENABLED === false) {
    toast.warning('邀请功能已被禁用')
    next('/dashboard')
    return
  }

  if (to.name === 'Tickets' && config?.TICKET_ENABLED === false) {
    toast.warning('工单功能已被禁用')
    next('/dashboard')
    return
  }

  if (to.name === 'TrafficDetails' && config?.TRAFFIC_DETAILS_ENABLED === false) {
    toast.warning('流量明细功能已被禁用')
    next('/dashboard')
    return
  }

  // 检查认证状态（同时兼容勾选“记住我”的 localStorage 与会话级 sessionStorage）
  const hasAdminToken = localStorage.getItem('admin_authorization')
  const isAdminRoute = to.meta.isAdmin === true

  // 对于需要认证的路由：避免每次点击菜单都阻塞等待远程 checkLogin（消除 1-3 秒切换延迟）
  if (to.meta.requiresAuth !== false) {
    if (isAdminRoute && (adminAuthStore.isAdminAuthenticated || hasAdminToken)) {
      if (!adminAuthStore.isAdminAuthenticated && hasAdminToken) {
        adminAuthStore.initAdminAuth()
      }
      // 超过 TTL 时在后台静默校验，不阻塞路由切换
      if (adminAuthStore.needsVerification()) {
        adminAuthStore.checkAdminAuth().then((isValid) => {
          if (!isValid && router.currentRoute.value.meta.isAdmin === true) {
            try {
              const adminPath = getAdminLoginPath()
              router.replace(`/${adminPath}`)
            } catch {
              router.replace('/login')
            }
          }
        })
      }
    } else if (!isAdminRoute && (authStore.isAuthenticated || hasUserToken)) {
      if (!authStore.token && hasUserToken) {
        authStore.initAuth()
      }
      // 仅当本地缺少用户信息时才阻塞等待一次拉取；已就绪则立即放行并在后台按 TTL 静默复验
      if (!authStore.user) {
        try {
          const isValid = await authStore.checkAuth(true)
          if (!isValid) {
            next('/login')
            return
          }
        } catch (error) {
          console.error('路由守卫检查用户认证失败:', error)
          next('/login')
          return
        }
      } else if (authStore.needsVerification()) {
        authStore.checkAuth().then((isValid) => {
          if (!isValid && router.currentRoute.value.meta.requiresAuth !== false) {
            router.replace('/login')
          }
        })
      }
    }
  }

  // 检查是否需要认证但没有token
  if (to.meta.requiresAuth !== false) {
    if (isAdminRoute && !adminAuthStore.isAdminAuthenticated && !hasAdminToken) {
      // 管理员路由但没有管理员token
      const adminPath = getAdminLoginPath()
      next(`/${adminPath}`)
      return
    } else if (!isAdminRoute && !authStore.isAuthenticated && !hasUserToken) {
      // 用户路由但没有用户token
      next('/login')
      return
    }
  }

  // 在用户信息完成拉取后再校验节点列表套餐权限，避免直接刷新 /servers 被误踢回 /plans
  if (to.name === 'Servers' && !authStore.user?.plan_id) {
    toast.warning('您还没有购买套餐，无法访问节点列表')
    next('/plans')
    return
  }

  // 处理登录页面的重定向
  if (to.path === '/login' && (authStore.isAuthenticated || hasUserToken)) {
    next({ path: '/dashboard', replace: true })
  } else if (to.meta.isAdminPath === true) {
    // 管理员登录页面，不做自动跳转，让用户正常登录
    next()
  } else {
    next()
  }
})

// 动态添加管理员路由
let adminRouteAdded = false

export async function initializeAdminRoute() {
  if (adminRouteAdded) return

  try {
    const adminPath = await getAdminPath()
    console.log('初始化管理员路由，路径:', adminPath)

    // 设置全局管理员路径变量
    ;(window as any).V2BOARD_ADMIN_PATH = adminPath

    // 添加动态管理员登录路由
    router.addRoute({
      path: `/${adminPath}`,
      name: 'AdminLogin',
      component: () => import('@/views/admin/AdminLogin.vue'),
      meta: {
        requiresAuth: false,
        title: '管理员登录',
        isAdminPath: true
      }
    })

    adminRouteAdded = true
    console.log('管理员路由添加成功:', `/${adminPath}`)

    // 更新全局变量供其他地方使用
    ;(window as any).V2BOARD_ADMIN_PATH = adminPath

  } catch (error) {
    console.error('初始化管理员路由失败:', error)
    console.error('无法获取管理员路径，管理员功能将不可用')
    // 不添加管理员路由，避免使用错误的路径
    // 用户需要检查配置文件或网络连接
  }
}

// 获取管理员登录路径
export function getAdminLoginPath(): string {
  const adminPath = (window as any).V2BOARD_ADMIN_PATH ||
                    localStorage.getItem('v2board_admin_path')

  if (!adminPath) {
    throw new Error('无法获取管理员路径，请检查配置文件')
  }

  return adminPath
}

export default router
export { routes }
