import axios, { type AxiosInstance, type AxiosResponse } from 'axios'
import { normalizeApiError } from '@/utils/apiError'
import { getBackendType, type BackendType } from '@/utils/configLoader'
import { resolveCaptchaConfig } from '@/utils/captchaConfig'
import { resolvePurposeFromUrl, attachCaptchaHeaders } from '@/utils/imageCaptchaChallenge'
import { hasValidReleaseDownload } from '@/utils/clientPlatform'

// API响应类型
export interface ApiResponse<T = any> {
  data?: T
  message?: string
  errors?: Record<string, string[]>
}

// 登录请求类型
export interface LoginRequest {
  email: string
  password: string
}

// 注册请求类型
export interface RegisterRequest {
  email: string
  password: string
  invite_code?: string
}

// 修改密码请求类型
export interface ChangePasswordRequest {
  old_password: string
  new_password: string
}

// 更新用户设置请求类型
export interface UpdateUserSettingsRequest {
  remind_traffic?: number  // 流量邮件提醒 0:关闭 1:开启
  remind_expire?: number   // 到期邮件提醒 0:关闭 1:开启
  auto_renewal?: number    // 自动续费 0:关闭 1:开启
}

// 签到相关类型定义
export interface CheckinStatus {
  today_checked: boolean           // 今日是否已签到
  consecutive_days: number         // 连续签到天数
  total_days: number              // 总签到天数
  total_traffic: number           // 总获得流量
  total_traffic_formatted?: string // 格式化的总流量
  config?: CheckinConfig          // 签到配置
}

export interface CheckinConfig {
  id: number
  plan_id?: number
  plan_name?: string
  reward_mode: 'fixed' | 'random' // 奖励模式
  daily_traffic: number           // 每日签到流量奖励(字节)
  min_traffic?: number            // 随机模式最小流量
  max_traffic?: number            // 随机模式最大流量
  consecutive_days: number        // 连续签到天数要求
  consecutive_bonus: number       // 连续签到额外奖励(字节)
  description?: string            // 配置描述
  daily_traffic_formatted?: string    // 格式化的每日流量
  consecutive_bonus_formatted?: string // 格式化的连续奖励
}

export interface CheckinResult {
  success: boolean
  message: string
  consecutive_days?: number
  reward_traffic?: number
  reward_desc?: string
}

// 登录相关类型定义
export interface LoginRequest {
  email: string
  password: string
  captcha?: string
  remember?: boolean
}

export interface LoginResponse {
  token: string
  auth_data: string
  is_admin?: boolean | number
  user?: any
}

// 文档类型
export interface DocumentInfo {
  id: number
  title: string
  content: string
  category: string
  sort: number
  created_at: number
  updated_at: number
}



// 礼品卡兑换响应类型 (V2Board)
export interface V2BoardGiftcardResponse {
  data?: boolean | any
  type: number  // 1=余额 2=有效期 3=流量 4=重置流量 5=激活套餐
  value: number
}

// 礼品卡奖励类型 (Xboard)
export interface XboardGiftcardRewards {
  balance?: number              // 余额(分)
  transfer_enable?: number      // 流量(字节)
  device_limit?: number         // 设备数量
  reset_package?: boolean       // 重置流量
  plan_id?: number              // 套餐ID
  plan_validity_days?: number   // 套餐有效期(天)
  expire_days?: number          // 延长有效期(天)
  invite_reward_rate?: number   // 邀请人奖励比例
}

// 礼品卡兑换响应类型 (Xboard)
export interface XboardGiftcardResponse {
  message: string
  rewards: XboardGiftcardRewards
  invite_rewards?: XboardGiftcardRewards
  template_name?: string
}

// 礼品卡预览响应类型 (Xboard)
export interface XboardGiftcardCheckResponse {
  code_info: {
    code: string
    template: {
      name: string
      description?: string
      type?: number
      type_name?: string
    }
    status?: number
    status_name?: string
    expires_at?: string
    usage_count?: number
    max_usage?: number
    plan_info?: any
  }
  reward_preview: XboardGiftcardRewards
  can_redeem: boolean
  reason?: string
}

// 礼品卡历史记录响应 (Xboard)
export interface XboardGiftcardHistoryResponse {
  data: any[]
  pagination?: {
    current_page: number
    last_page: number
    per_page: number
    total: number
  }
}

// 用户信息类型
export interface UserInfo {
  id: number
  email: string
  transfer_enable: number
  device_limit: number
  last_login_at: number
  created_at: number
  banned: boolean
  expired_at: number | null
  balance: number
  commission_balance: number
  plan_id: number | null
  uuid: string
  u: number
  d: number
  plan?: Plan
  remind_traffic?: number  // 流量邮件提醒 0:关闭 1:开启
  remind_expire?: number   // 到期邮件提醒 0:关闭 1:开启
  auto_renewal?: number    // 自动续费 0:关闭 1:开启
  is_admin?: boolean | number  // 是否为管理员 0/1 或 false/true
}

// 套餐类型
export interface Plan {
  id: number
  group_id: number
  transfer_enable: number
  name: string
  content: string | null
  month_price: number | null
  quarter_price: number | null
  half_year_price: number | null
  year_price: number | null
  two_year_price: number | null
  three_year_price: number | null
  onetime_price: number | null
  reset_price: number | null
  device_limit: number | null
  speed_limit: number | null
  capacity_limit: number | null
  show: number
  sort: number | null
  renew: number
  created_at: number
  updated_at: number
}

// 官方客户端专享权益摘要
export interface AppPerkInfo {
  active: boolean
  title: string
  cycle_id: number
  grant_policy?: 'follow_reset' | 'single_reset_cycle' | 'campaign_once' | string
  bonus_mode: 'fixed_gb' | 'plan_percent' | string
  bonus_gb: number
  bonus_percent: number
  bonus_enable: number
  bonus_used: number
  bonus_remaining: number
  device_mode: 'none' | 'add' | 'override' | 'unlimited' | string
  device_value: number
  base_device_limit: number
  app_device_limit: number
  device_boosted: boolean
  campaign_end_at: number | null
  web_banner_enabled?: boolean
  web_banner_text?: string
}

// 单条多订阅项
export interface UserSubscriptionItem {
  id: number
  node_uid?: number
  plan_id: number
  plan_name?: string
  plan: Plan | null
  group_id?: number | null
  billing_type: 'periodic' | 'onetime' | string
  status: 'active' | 'expired' | 'exhausted' | 'archived' | string
  is_primary: boolean
  is_active: boolean
  u: number
  d: number
  transfer_enable: number
  remaining_traffic?: number
  expired_at: number | null
  next_reset_at?: number | null
  last_reset_at?: number | null
  reset_count?: number
  reset_day: number | null
  speed_limit?: number | null
  device_limit?: number | null
  token?: string
  uuid?: string
  subscribe_url: string
  subscribe_expire?: SubscribeInfo['subscribe_expire']
  app_perk?: AppPerkInfo | null
  created_at?: number | null
  updated_at?: number | null
}

export interface UserSubscriptionsResponse {
  active_subscription_count: number
  max_subscriptions: number
  subscriptions: UserSubscriptionItem[]
  primary_subscription_id?: number | null
  subscribe_url?: string
}

export interface DeleteSubscriptionResponse extends UserSubscriptionsResponse {
  deleted: {
    id: number
    plan_id: number
    plan_name: string
    billing_type: string
    was_active: boolean
    was_primary: boolean
    remaining_traffic: number
    expired_at: number | null
  }
  promoted_primary_id: number | null
  promoted_primary_name: string | null
  has_active_remaining: boolean
}

// 订阅信息类型
export interface SubscribeInfo {
  subscribe_expire?: {
    mode?: 'first_use' | 'reusable' | string
    minutes?: number
    unused_minutes?: number
    idle_hours?: number
    expires_at?: number
    single_use?: boolean
    updates_after_import?: boolean
    [key: string]: any
  }
  plan_id?: number | null
  plan: Plan | null
  token?: string
  subscribe_url: string
  subscribe_urls?: string[]
  reset_day: number | null
  next_reset_at?: number | null
  u?: number
  d?: number
  transfer_enable?: number
  expired_at?: number | null
  device_limit?: number | null
  speed_limit?: number | null
  allow_new_period?: number | boolean | string
  app_perk?: AppPerkInfo | null
  primary_subscription_id?: number | null
  active_subscription_id?: number | null
  active_subscription_count?: number
  max_subscriptions?: number
  subscriptions?: UserSubscriptionItem[]
}

// 创建订单请求类型
export interface CreateOrderRequest {
  plan_id: number
  period: string
  coupon_code?: string
  subscription_id?: number
  purchase_mode?: 'auto' | 'renew' | 'new'
  deposit_amount?: number // 充值金额（分）
}

// 支付方式类型
export interface PaymentMethod {
  id: number
  name: string
  payment: string
  icon: string | null
  handling_fee_fixed: number | null
  handling_fee_percent: number | null
}

// 优惠券验证响应类型
export interface CouponCheckResponse {
  id: number
  code: string
  name: string
  type: number  // 1: 金额折扣, 2: 百分比折扣
  value: number // 折扣值（分为单位）
  started_at: number // 开始时间戳
  ended_at: number // 结束时间戳
  limit_use?: number // 总使用限制
  limit_use_with_user?: number // 用户使用限制
  limit_plan_ids?: number[] // 限制套餐ID
  limit_period?: string[] // 限制周期
  show: number // 是否显示
}

// 订单类型
export interface Order {
  trade_no: string
  plan_id: number
  plan?: Plan
  plan_name?: string
  coupon_id?: number
  payment_id?: number
  type: number // 1新购2续费3升级4重置
  period: string
  total_amount: number
  handling_amount?: number
  discount_amount?: number
  surplus_amount?: number
  refund_amount?: number
  balance_amount?: number
  status: number // 0待支付1已完成2已取消3已过期
  commission_status?: number
  commission_balance?: number
  created_at: number
  updated_at: number
}

// 订单响应类型 - 根据API文档，返回的是订单号字符串
export interface OrderResponse {
  data: string // 订单号
}

// 通知类型
export interface NoticeCountdown {
  startTime: number
  effectiveTime: number
}

// 流量与套餐发放变动一次性弹窗提示
export interface TrafficGrantNoticeChanges {
  kind?: 'plan_assign' | 'reward'
  plan_name?: string | null
  plan_gb?: number | null
  assign_mode?: 'stack' | 'reset' | null
  add_gb?: string | number | null
  copies?: number | null
  days?: number | null
  reset_shifted_to?: string | null
  after_total_gb?: string | null
  after_expired_at?: string | null
  summary_text?: string | null
}

export interface TrafficGrantNotice {
  id: number
  campaign_id: number
  title: string
  reason: string
  changes: TrafficGrantNoticeChanges
  created_at: number
  created_at_text?: string
}

export interface Notice {
  id: number
  title: string
  content: string
  img_url?: string
  tags?: string[]
  show: number
  created_at: number
  updated_at: number
  // 兼容 Xboard / BagDrawer 营销活动 JSON 公告扩展字段
  toUser?: string
  cardComponent?: string
  theme?: string
  code?: string
  btnText?: string
  btnRoute?: string
  planName?: string
  planId?: number
  period?: string
  countdown?: NoticeCountdown
  popup?: boolean
}

// 服务器类型
export interface Server {
  id: number
  name: string
  type: string
  host: string
  port: number | string
  rate?: number
  tags?: string[]
  last_check_at?: number
  is_online?: number
  show: number
  sort: number
  created_at: number
  updated_at: number
  cache_key?: string
  group_id?: number[]
  parent_id?: number
}

export interface NodeTestStreamingItem {
  service: string
  status: 'unlocked' | 'restricted' | 'locked' | 'unknown'
  region: string | null
  rawLabel: string
}

export interface NodeTestResult {
  serverId: number
  serverType: string
  probeStatus?: 'ok' | 'timeout' | 'unconfigured'
  online: boolean
  latencyMs: number | null
  adjusted: boolean
  cached: boolean
  checkedAt: number
  source: 'probe' | 'tags'
  streaming: NodeTestStreamingItem[]
  message?: string
}

export interface AppReleaseInfo {
  windows_version: string
  windows_download_url: string
  windows_sha256: string
  windows_win7_version: string
  windows_win7_download_url: string
  windows_win7_sha256: string
  macos_version: string
  macos_download_url: string
  macos_sha256: string
  android_version: string
  android_download_url: string
  android_sha256: string
  release_notes: string
  force_update: boolean
}

export interface TelegramCheckinUserStats {
  checked_in_today: boolean
  today_bytes: number
  current_streak: number
  max_streak: number
  total_checkins: number
  total_reward_bytes: number
  cycle_bonus_bytes: number
  last_checkin_date: string | null
}

export interface TelegramBindStatus {
  enabled: boolean
  bound: boolean
  telegram_id: number | null
  bot_username: string | null
  discuss_link: string
  checkin_enabled: boolean
  stats: TelegramCheckinUserStats
}

export interface TelegramBindTokenResult {
  bound: boolean
  telegram_id: number | null
  bot_username: string | null
  code?: string
  deep_link: string | null
  command: string | null
  expires_in: number
  expires_at?: number
}

// 工单消息类型
export interface TicketMessage {
  id: number
  user_id: number
  ticket_id: number
  message: string
  is_me: boolean
  created_at: number
  updated_at: number
}

// 工单类型
export interface Ticket {
  id: number
  user_id: number
  subject: string
  level: number // 0: 低, 1: 中, 2: 高
  status: number // 0: 已开启, 1: 已关闭
  reply_status: number // 0: 待回复, 1: 已回复
  created_at: number
  updated_at: number
  message?: TicketMessage[] // 工单消息列表（仅在获取详情时包含）
}

// 创建工单请求类型
export interface CreateTicketRequest {
  subject: string
  level: number
  message: string
}

// 回复工单请求类型
export interface ReplyTicketRequest {
  id: number
  message: string
}

// 关闭工单请求类型
export interface CloseTicketRequest {
  id: number
}

// 佣金提现请求类型
export interface WithdrawRequest {
  withdraw_method: string
  withdraw_account: string
}

// 流量日志类型
export interface TrafficLog {
  u: number // 上传流量（字节）
  d: number // 下载流量（字节）
  record_at: number // 记录时间戳
  user_id: number // 用户ID
  server_rate: number // 服务器倍率
}

class ApiClient {
  private instance: AxiosInstance
  private baseURL: string = ''
  private appReleaseCache: { data: AppReleaseInfo; expiresAt: number } | null = null
  private appReleaseEndpointUnsupported: boolean = false

  constructor() {
    this.instance = axios.create({
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    })

    this.setupInterceptors()
  }

  // 设置API基础URL
  setBaseURL(url: string) {
    this.baseURL = url.replace(/\/$/, '') // 移除末尾斜杠

    // 开发环境和生产环境都使用代理，隐藏真实后端地址
    this.instance.defaults.baseURL = ''

    console.log('🔒 API请求将通过代理服务器，真实后端地址已隐藏')
  }

  // 设置用户认证token
  setAuthToken(token: string) {
    // V2Board使用JWT token，不需要Bearer前缀
    this.instance.defaults.headers.common['Authorization'] = token
    // 清除管理员token，避免冲突
    delete this.instance.defaults.headers.common['authorization']
  }

  // 设置管理员认证token
  setAdminAuthToken(token: string) {
    // 管理员使用小写的authorization头
    this.instance.defaults.headers.common['authorization'] = token
    // 清除用户token，避免冲突
    delete this.instance.defaults.headers.common['Authorization']
  }

  // 清除用户认证token
  clearAuthToken() {
    delete this.instance.defaults.headers.common['Authorization']
  }

  // 清除管理员认证token
  clearAdminAuthToken() {
    delete this.instance.defaults.headers.common['authorization']
  }

  // 清除所有认证token
  clearAllAuthTokens() {
    delete this.instance.defaults.headers.common['Authorization']
    delete this.instance.defaults.headers.common['authorization']
  }

  // 处理token过期
  private handleTokenExpired() {
    // 检查是用户token还是管理员token过期（同时兼容 localStorage 与 sessionStorage）
    const hasUserToken = localStorage.getItem('v2board_token') || sessionStorage.getItem('v2board_token')
    const hasAdminToken = localStorage.getItem('admin_authorization')

    if (hasAdminToken) {
      // 管理员token过期
      localStorage.removeItem('admin_authorization')
      this.clearAdminAuthToken()

      window.dispatchEvent(new CustomEvent('admin-token-expired', {
        detail: { message: '管理员登录已过期，请重新登录' }
      }))
    } else if (hasUserToken) {
      // 用户token过期，清理两种存储
      localStorage.removeItem('v2board_token')
      localStorage.removeItem('v2board_user')
      sessionStorage.removeItem('v2board_token')
      sessionStorage.removeItem('v2board_user')
      this.clearAuthToken()

      window.dispatchEvent(new CustomEvent('user-token-expired', {
        detail: { message: '登录已过期，请重新登录' }
      }))
    } else {
      // 通用token过期处理
      this.clearAllAuthTokens()
      localStorage.removeItem('v2board_token')
      localStorage.removeItem('v2board_user')
      sessionStorage.removeItem('v2board_token')
      sessionStorage.removeItem('v2board_user')
      localStorage.removeItem('admin_authorization')

      window.dispatchEvent(new CustomEvent('token-expired', {
        detail: { message: '登录已过期，请重新登录' }
      }))
    }
  }

  // 获取当前后端类型（优先读前端全局配置 BACKEND_TYPE，默认 v2board）
  getBackendType(): BackendType {
    return getBackendType()
  }

  // 礼品卡兑换（自动适配 V2Board 与 Xboard 双后端）
  async redeemGiftcard(giftcard: string): Promise<V2BoardGiftcardResponse | XboardGiftcardResponse> {
    if (this.getBackendType() === 'xboard') {
      const response = await this.instance.post<ApiResponse<XboardGiftcardResponse>>(
        '/api/v1/user/gift-card/redeem',
        { code: giftcard }
      )
      return (response.data.data || response.data) as XboardGiftcardResponse
    }

    const response = await this.instance.post('/api/v1/user/redeemgiftcard', {
      giftcard
    })
    return response.data as V2BoardGiftcardResponse
  }

  // 礼品卡预览（仅 Xboard 后端支持）
  async checkGiftcard(code: string): Promise<XboardGiftcardCheckResponse> {
    if (this.getBackendType() !== 'xboard') {
      throw new Error('礼品卡预览功能仅在 Xboard 后端下可用')
    }
    const response = await this.instance.post<ApiResponse<XboardGiftcardCheckResponse>>(
      '/api/v1/user/gift-card/check',
      { code }
    )
    return response.data.data!
  }

  // 礼品卡兑换历史（仅 Xboard 后端支持）
  async getGiftcardHistory(page: number = 1, perPage: number = 15): Promise<XboardGiftcardHistoryResponse> {
    const response = await this.instance.get<XboardGiftcardHistoryResponse>(
      '/api/v1/user/gift-card/history',
      { params: { page, per_page: perPage } }
    )
    return response.data
  }

  private setupInterceptors() {
    // 请求拦截器
    this.instance.interceptors.request.use(
      async (config) => {
        // Xboard 自研本地验证码：登录/注册/找回/发验证码等 Passport POST 自动弹出挑战
        const purpose = resolvePurposeFromUrl(String(config.url || ''), String(config.method || 'get'))
        if (purpose && resolveCaptchaConfig().SERVICE === 'image') {
          const ok = await attachCaptchaHeaders(config, purpose)
          if (!ok) {
            const err: any = new Error('已取消安全验证')
            err.code = 'CAPTCHA_CANCELLED'
            throw err
          }
        }
        return config
      },
      (error) => {
        console.error('请求错误:', error)
        return Promise.reject(error)
      }
    )

    // 响应拦截器
    this.instance.interceptors.response.use(
      (response: AxiosResponse<ApiResponse>) => {
        return response
      },
      (error) => {
        // 先归一化并透传后端真实错误信息（含 Laravel 422 errors 与 4xx/5xx message）
        normalizeApiError(error)
        console.error('响应错误:', error.response?.status, error.response?.data)

        // 处理未授权 - 仅 401 或明确携带认证失效语义的 403 才触发全局登出，避免业务权限/限流 403 误清登录态
        const requestUrl = String(error.config?.url || '')
        const isPassportAuthRequest = requestUrl.includes('/passport/')
        const isOptionalReleaseRequest =
          requestUrl.includes('/api/app-release') ||
          requestUrl.includes('/api/v1/client/app/getVersion')
        const status = error.response?.status
        const errMsg = String(error.response?.data?.message || '').toLowerCase()
        const isAuthExpired403 =
          status === 403 &&
          !requestUrl.includes('/api/node/test') &&
          !isOptionalReleaseRequest &&
          /未登录|登录已过期|请重新登录|unauthenticated|token\s*(invalid|expired)|unauthorized/.test(errMsg)

        if (!isPassportAuthRequest && !isOptionalReleaseRequest && (status === 401 || isAuthExpired403)) {
          console.log('🔒 检测到认证失效，状态码:', status)

          // 清除对应的token
          this.clearAllAuthTokens()

          // 触发全局登出逻辑
          this.handleTokenExpired()
        }

        return Promise.reject(error)
      }
    )
  }



  // 注册
  async register(data: RegisterRequest): Promise<any> {
    const response = await this.instance.post<ApiResponse>('/api/v1/passport/auth/register', data)
    return response.data
  }

  // 发送邮箱验证码
  async sendEmailCode(data: { email: string; recaptcha_data?: string; isforget?: number }): Promise<any> {
    const response = await this.instance.post<ApiResponse>('/api/v1/passport/comm/sendEmailVerify', data)
    return response.data
  }

  // 忘记密码
  async forgetPassword(data: { email: string; password: string; email_code: string }): Promise<any> {
    const response = await this.instance.post<ApiResponse>('/api/v1/passport/auth/forget', data)
    return response.data
  }

  // 获取用户信息
  async getUserInfo(): Promise<UserInfo> {
    try {
      const response = await this.instance.get<ApiResponse<UserInfo>>('/api/v1/user/info')
      return response.data.data!
    } catch (error: any) {
      console.error('获取用户信息失败:', error.response?.status, error.response?.data)
      throw error
    }
  }

  // 获取站点配置
  async getConfig(): Promise<any> {
    const response = await this.instance.get<ApiResponse>('/api/v1/guest/comm/config')
    return response.data.data
  }

  // 获取 Chatwoot HMAC 身份与账号画像
  async getChatwootIdentity(): Promise<any> {
    const response = await this.instance.get<ApiResponse>('/api/v1/user/chatwoot-identity')
    return response.data?.data ?? null
  }

  // 检查用户登录状态（三态返回，区分认证失效与网络抖动/超时，避免网络波动误踢出用户）
  async checkLoginStatus(): Promise<'valid' | 'invalid' | 'network_error'> {
    try {
      const response = await this.instance.get('/api/v1/user/checkLogin')
      const data = response.data?.data
      if (data && typeof data === 'object' && data.is_login === false) {
        return 'invalid'
      }
      return 'valid'
    } catch (error: any) {
      const status = error?.response?.status
      if (status === 401) {
        return 'invalid'
      }
      if (status === 403) {
        const msg = String(error?.response?.data?.message || '').toLowerCase()
        if (/未登录|登录已过期|unauthenticated|token|unauthorized/.test(msg)) {
          return 'invalid'
        }
      }
      return 'network_error'
    }
  }

  // 检查用户登录状态（兼容旧布尔返回）
  async checkLogin(): Promise<boolean> {
    return (await this.checkLoginStatus()) === 'valid'
  }

  // 检查管理员登录状态
  async checkAdminLogin(): Promise<boolean> {
    try {
      // 使用管理员专用的验证接口
      await this.instance.get('/api/v1/admin/user/fetch')
      return true
    } catch {
      return false
    }
  }

  // 获取订阅信息
  async getSubscribe(options?: { refresh?: boolean; subscription_id?: number }): Promise<SubscribeInfo> {
    const params: Record<string, any> = {}
    if (options?.refresh) {
      params.refresh = 1
      params.t = Date.now()
    }
    if (options?.subscription_id) {
      params.subscription_id = options.subscription_id
    }
    const response = await this.instance.get<ApiResponse<SubscribeInfo>>(
      '/api/v1/user/getSubscribe',
      { params: Object.keys(params).length > 0 ? params : undefined }
    )
    return response.data.data!
  }

  // 获取用户全部多订阅列表
  async getUserSubscriptions(): Promise<UserSubscriptionsResponse> {
    const response = await this.instance.get<ApiResponse<UserSubscriptionsResponse>>('/api/v1/user/subscriptions')
    return response.data.data!
  }

  // 切换当前统一下发的主订阅
  async setPrimarySubscription(subscriptionId: number): Promise<UserSubscriptionsResponse> {
    const response = await this.instance.post<ApiResponse<UserSubscriptionsResponse>>(
      '/api/v1/user/subscriptions/setPrimary',
      { subscription_id: subscriptionId }
    )
    return response.data.data!
  }

  // 删除订阅（永久报废，不退回钱包和流量）
  async deleteUserSubscription(subscriptionId: number, confirmText?: string): Promise<DeleteSubscriptionResponse> {
    const response = await this.instance.post<ApiResponse<DeleteSubscriptionResponse>>(
      '/api/v1/user/subscriptions/delete',
      {
        subscription_id: subscriptionId,
        confirm_text: confirmText ?? ''
      }
    )
    return response.data.data!
  }

  // 获取套餐列表
  async getPlans(): Promise<Plan[]> {
    const response = await this.instance.get<ApiResponse<Plan[]>>('/api/v1/user/plan/fetch')
    return response.data.data!
  }

  // 检查套餐购买状态（简化版）
  async checkPlanPurchaseStatus(planId: number): Promise<{
    canPurchase: boolean
    reason: string
    hasActivePlan?: boolean
    expiredAt?: number
  }> {
    try {
      const response = await this.instance.get<ApiResponse<any>>(
        `/api/v1/user/plan/checkPurchaseEligibility?plan_id=${planId}`
      )
      const data = response.data.data
      return {
        canPurchase: data.eligible,
        reason: data.reason,
        hasActivePlan: data.reason === 'limit_exceeded_in_period',
        expiredAt: data.expired_at
      }
    } catch (error) {
      console.error('检查购买状态失败:', error)
      return { canPurchase: true, reason: 'check_failed' }
    }
  }

  // 重置订阅链接（兼容 V2Board 对象返回与 Xboard 字符串返回，支持定向 subscription_id）
  async resetSubscribe(subscriptionId?: number): Promise<string> {
    const params = subscriptionId ? { subscription_id: subscriptionId } : undefined
    const response = await this.instance.get<ApiResponse<{ subscribe_url?: string } | string>>(
      '/api/v1/user/resetSecurity',
      { params }
    )
    const data = response.data.data
    if (typeof data === 'string') {
      return data
    }
    return data?.subscribe_url || ''
  }

  // 创建订单
  async createOrder(data: CreateOrderRequest): Promise<string> {
    const response = await this.instance.post<ApiResponse<string>>('/api/v1/user/order/save', data)
    return response.data.data! // 返回订单号
  }

  // 获取订单详情
  async getOrder(tradeNo: string): Promise<any> {
    const response = await this.instance.get<ApiResponse>(`/api/v1/user/order/detail?trade_no=${tradeNo}`)
    return response.data.data
  }

  // 获取支付方式
  async getPaymentMethods(): Promise<PaymentMethod[]> {
    const response = await this.instance.get<ApiResponse<PaymentMethod[]>>('/api/v1/user/order/getPaymentMethod')
    return response.data.data!
  }

  // 结算订单（支付）
  async checkoutOrder(tradeNo: string, method: number): Promise<any> {
    const response = await this.instance.post<ApiResponse>('/api/v1/user/order/checkout', {
      trade_no: tradeNo,
      method: method
    })
    // 支付接口返回的数据结构是 {type: number, data: string}，直接在 response.data 中
    return response.data
  }

  // 检查订单状态
  async checkOrderStatus(tradeNo: string): Promise<number> {
    const response = await this.instance.get<ApiResponse<number>>(`/api/v1/user/order/check?trade_no=${tradeNo}`)
    return response.data.data!
  }

  // 取消订单
  async cancelOrder(tradeNo: string): Promise<boolean> {
    const response = await this.instance.post<ApiResponse<boolean>>('/api/v1/user/order/cancel', {
      trade_no: tradeNo
    })
    return response.data.data!
  }

  // 验证优惠券
  async checkCoupon(code: string, planId?: number, period?: string): Promise<CouponCheckResponse> {
    const data: any = { code }
    if (planId) {
      data.plan_id = planId
    }
    if (period) {
      data.period = period
    }
    const response = await this.instance.post<ApiResponse<CouponCheckResponse>>('/api/v1/user/coupon/check', data)
    return response.data.data!
  }

  // 获取订单列表
  async getOrders(status?: number): Promise<Order[]> {
    const params = new URLSearchParams()
    if (status !== undefined) {
      params.append('status', status.toString())
    }
    const url = params.toString() ? `/api/v1/user/order/fetch?${params}` : '/api/v1/user/order/fetch'
    const response = await this.instance.get<ApiResponse<Order[]>>(url)
    return response.data.data!
  }

  // 获取订单详情
  async getOrderDetail(tradeNo: string): Promise<Order> {
    const response = await this.instance.get<ApiResponse<Order>>(`/api/v1/user/order/detail?trade_no=${tradeNo}`)
    return response.data.data!
  }

  // 获取通知列表
  async getNotices(current: number = 1, pageSize: number = 5): Promise<{data: Notice[], total: number}> {
    const response = await this.instance.get<ApiResponse<Notice[]>>(`/api/v1/user/notice/fetch?current=${current}&pageSize=${pageSize}`)
    return {
      data: response.data.data || [],
      total: Number((response.data as any).total) || 0
    }
  }

  // 获取通知详情（兼容 Xboard 等后端返回数组的情况）
  async getNoticeDetail(id: number): Promise<Notice> {
    const response = await this.instance.get<ApiResponse<Notice | Notice[]>>(`/api/v1/user/notice/fetch?id=${id}`)
    const payload = response.data?.data
    if (Array.isArray(payload)) {
      const matched = payload.find((item) => item && Number(item.id) === Number(id)) || payload[0]
      if (matched) return matched
      throw new Error('通知不存在')
    }
    if (!payload || typeof payload !== 'object') {
      throw new Error('通知数据格式异常')
    }
    return payload
  }

  // 获取服务器列表
  async getServers(subscriptionId?: number): Promise<Server[]> {
    const params = subscriptionId ? { subscription_id: subscriptionId } : undefined
    const response = await this.instance.get<ApiResponse<Server[]>>('/api/v1/user/server/fetch', { params })
    return response.data.data || []
  }

  // 测试优化节点实时延迟与流媒体解锁（服务端带缓存、限流与防滥用保护）
  async testOptimizedNode(serverId: number, serverType: string): Promise<NodeTestResult> {
    const response = await this.instance.post<ApiResponse<NodeTestResult>>('/api/node/test', {
      serverId,
      serverType
    })
    if (!response.data?.data) {
      throw new Error(response.data?.message || '节点测试失败')
    }
    return response.data.data
  }

  // 获取七号星球官方客户端多端发布信息（优先走 Node 聚合缓存接口；若前置 Nginx 返回 SPA HTML 或 404/错误则自动无缝降级直连 XBoard getVersion）
  async getAppRelease(fallbackSubscribeToken?: string, options?: { refresh?: boolean }): Promise<AppReleaseInfo | null> {
    const now = Date.now()
    if (!options?.refresh && this.appReleaseCache && now < this.appReleaseCache.expiresAt) {
      return this.appReleaseCache.data
    }

    const normalize = (raw: any): AppReleaseInfo => {
      const src = raw && typeof raw === 'object' ? raw : {}
      const winVersion = String(src.windows_version || '').trim()
      const win7Version = String(src.windows_win7_version || '').trim() || winVersion
      return {
        windows_version: winVersion,
        windows_download_url: String(src.windows_download_url || '').trim(),
        windows_sha256: String(src.windows_sha256 || '').trim(),
        windows_win7_version: win7Version,
        windows_win7_download_url: String(src.windows_win7_download_url || '').trim(),
        windows_win7_sha256: String(src.windows_win7_sha256 || '').trim(),
        macos_version: String(src.macos_version || '').trim(),
        macos_download_url: String(src.macos_download_url || '').trim(),
        macos_sha256: String(src.macos_sha256 || '').trim(),
        android_version: String(src.android_version || '').trim(),
        android_download_url: String(src.android_download_url || '').trim(),
        android_sha256: String(src.android_sha256 || '').trim(),
        release_notes: String(src.release_notes || '').trim(),
        force_update: Boolean(src.force_update)
      }
    }

    const extractJsonData = (response: AxiosResponse<any>): Record<string, any> | null => {
      const contentType = String(response.headers?.['content-type'] || '').toLowerCase()
      if (contentType.includes('text/html')) {
        return null
      }
      const body = response.data
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return null
      }
      const data = body.data
      if (data && typeof data === 'object' && !Array.isArray(data)) {
        return data
      }
      return null
    }

    let primaryNormalized: AppReleaseInfo | null = null

    // 1. 优先尝试 Node 聚合接口 /api/app-release（若已确认当前网关未反代该路径返回 SPA HTML 或 404/405 则跳过省一次 RTT）
    if (!this.appReleaseEndpointUnsupported || options?.refresh) {
      try {
        const params = options?.refresh ? { refresh: '1' } : undefined
        const response = await this.instance.get<ApiResponse<AppReleaseInfo>>('/api/app-release', {
          params,
          timeout: 8000
        })
        const dataObj = extractJsonData(response)
        if (dataObj) {
          primaryNormalized = normalize(dataObj)
          this.appReleaseEndpointUnsupported = false
          if (hasValidReleaseDownload(primaryNormalized)) {
            this.appReleaseCache = { data: primaryNormalized, expiresAt: Date.now() + 60 * 1000 }
            return primaryNormalized
          }
        } else {
          // 线上前置 Nginx 未显式反代 /api/app-release 时，try_files 会返回 HTTP 200 index.html
          this.appReleaseEndpointUnsupported = true
        }
      } catch (err: any) {
        const status = err?.response?.status
        if (status === 404 || status === 405) {
          this.appReleaseEndpointUnsupported = true
        }
      }
    }

    // 2. 降级直连 XBoard 原生版本接口 GET /api/v1/client/app/getVersion?token=<订阅token>
    const cleanToken = String(fallbackSubscribeToken || '').trim()
    if (cleanToken) {
      try {
        const fallbackResp = await this.instance.get<ApiResponse<AppReleaseInfo>>('/api/v1/client/app/getVersion', {
          params: { token: cleanToken },
          timeout: 8000
        })
        const fallbackData = extractJsonData(fallbackResp)
        if (fallbackData) {
          const normalized = normalize(fallbackData)
          if (hasValidReleaseDownload(normalized)) {
            this.appReleaseCache = { data: normalized, expiresAt: Date.now() + 60 * 1000 }
          }
          return normalized
        }
      } catch {
        // 静默降级
      }
    }

    return primaryNormalized
  }

  // 获取 Telegram 绑定与签到状态
  async getTelegramStatus(): Promise<TelegramBindStatus> {
    const response = await this.instance.get<ApiResponse<TelegramBindStatus>>('/api/v1/user/telegram/status')
    return response.data.data!
  }

  // 生成一次性 Telegram 一键绑定链接
  async createTelegramBindToken(): Promise<TelegramBindTokenResult> {
    const response = await this.instance.post<ApiResponse<TelegramBindTokenResult>>('/api/v1/user/telegram/bind-token')
    return response.data.data!
  }

  // 解除当前账号的 Telegram 绑定
  async unbindTelegram(): Promise<{ unbound: boolean; message?: string }> {
    const response = await this.instance.post<ApiResponse<{ unbound: boolean; message?: string }>>('/api/v1/user/telegram/unbind')
    return response.data.data!
  }

  // 邀请相关接口

  // 获取邀请码管理（包含统计信息）
  async getInviteCodes(): Promise<any> {
    const response = await this.instance.get<ApiResponse<any>>('/api/v1/user/invite/fetch')
    return response.data.data!
  }

  // 生成邀请码
  async generateInviteCode(): Promise<boolean> {
    const response = await this.instance.get<ApiResponse<boolean>>('/api/v1/user/invite/save')
    return response.data.data!
  }

  // 获取邀请明细
  async getInviteRecords(): Promise<any[]> {
    const response = await this.instance.get<ApiResponse<any[]>>('/api/v1/user/invite/details')
    return response.data.data!
  }

  // 佣金划转
  async transferCommission(transferAmount: number): Promise<boolean> {
    const response = await this.instance.post<ApiResponse<boolean>>('/api/v1/user/transfer', {
      transfer_amount: transferAmount // 金额（分）
    })
    return response.data.data!
  }

  // 佣金提现
  async withdrawCommission(withdrawMethod: string, withdrawAccount: string): Promise<boolean> {
    const response = await this.instance.post<ApiResponse<boolean>>('/api/v1/user/ticket/withdraw', {
      withdraw_method: withdrawMethod,
      withdraw_account: withdrawAccount
    })
    return response.data.data!
  }

  // 获取提现配置
  async getWithdrawConfig(): Promise<any> {
    const response = await this.instance.get<ApiResponse<any>>('/api/v1/user/comm/config')
    return response.data.data!
  }

  // 工单相关接口

  // 获取工单列表
  async getTickets(): Promise<Ticket[]> {
    const response = await this.instance.get<ApiResponse<Ticket[]>>('/api/v1/user/ticket/fetch')
    return response.data.data!
  }

  // 获取工单详情（包含消息）
  async getTicketDetail(id: number): Promise<Ticket> {
    const response = await this.instance.get<ApiResponse<Ticket>>(`/api/v1/user/ticket/fetch?id=${id}`)
    return response.data.data!
  }

  // 创建工单
  async createTicket(data: CreateTicketRequest): Promise<boolean> {
    const response = await this.instance.post<ApiResponse<boolean>>('/api/v1/user/ticket/save', data)
    return response.data.data!
  }

  // 回复工单
  async replyTicket(data: ReplyTicketRequest): Promise<boolean> {
    const response = await this.instance.post<ApiResponse<boolean>>('/api/v1/user/ticket/reply', data)
    return response.data.data!
  }

  // 关闭工单
  async closeTicket(data: CloseTicketRequest): Promise<boolean> {
    const response = await this.instance.post<ApiResponse<boolean>>('/api/v1/user/ticket/close', data)
    return response.data.data!
  }

  // 佣金提现（创建提现工单）
  async withdrawCommissionTicket(data: WithdrawRequest): Promise<boolean> {
    const response = await this.instance.post<ApiResponse<boolean>>('/api/v1/user/ticket/withdraw', data)
    return response.data.data!
  }

  // 流量统计相关接口

  // 获取用户流量日志
  async getTrafficLog(): Promise<TrafficLog[]> {
    const response = await this.instance.get<ApiResponse<TrafficLog[]>>('/api/v1/user/stat/getTrafficLog')
    return response.data.data!
  }

  // 获取订阅信息（包含u和d字段）
  async getSubscribeInfo(): Promise<any> {
    const response = await this.instance.get<ApiResponse<any>>('/api/v1/user/getSubscribe')
    return response.data.data!
  }

  // 修改密码
  async changePassword(data: ChangePasswordRequest): Promise<void> {
    await this.instance.post('/api/v1/user/changePassword', data)
  }

  // 更新用户设置
  async updateUserSettings(data: UpdateUserSettingsRequest): Promise<void> {
    await this.instance.post('/api/v1/user/update', data)
  }

  // 文档相关接口

  // 获取文档列表
  async getDocuments(): Promise<DocumentInfo[]> {
    try {
      // 添加language参数，默认使用中文
      const response = await this.instance.get<ApiResponse<any>>('/api/v1/user/knowledge/fetch', {
        params: {
          language: 'zh-CN'
        }
      })

      // v2board返回的数据结构是按分类分组的对象，需要转换为数组
      const knowledges = response.data.data || {}
      const documents: DocumentInfo[] = []

      // 遍历分类，将所有文档合并到一个数组中
      Object.keys(knowledges).forEach(category => {
        const categoryDocs = knowledges[category] || []
        categoryDocs.forEach((doc: any) => {
          documents.push({
            id: doc.id,
            title: doc.title,
            content: '', // 列表接口不返回内容，需要单独获取
            category: category,
            sort: 0, // 列表接口没有sort字段
            created_at: 0, // 列表接口没有created_at字段
            updated_at: doc.updated_at
          })
        })
      })

      return documents
    } catch (error) {
      console.error('获取文档列表失败:', error)
      return []
    }
  }

  // 根据ID获取文档详情
  async getDocumentById(id: number): Promise<DocumentInfo> {
    try {
      const response = await this.instance.get<ApiResponse<any>>('/api/v1/user/knowledge/fetch', {
        params: {
          id: id,
          language: 'zh-CN'
        }
      })

      const doc = response.data.data
      if (!doc) {
        throw new Error('文档不存在或无权限访问')
      }

      return {
        id: doc.id,
        title: doc.title,
        content: doc.body || doc.content || '', // v2board使用body字段存储内容
        category: doc.category,
        sort: doc.sort || 0,
        created_at: doc.created_at || 0,
        updated_at: doc.updated_at
      }
    } catch (error: any) {
      console.error('获取文档详情失败:', error)
      throw error
    }
  }

  // 邮箱验证码登录（Xboard）
  async sendLoginEmailCode(email: string): Promise<any> {
    const response = await this.instance.post('/api/v1/passport/auth/sendLoginEmailCode', { email })
    return response.data
  }

  async loginWithEmailCode(email: string, emailCode: string): Promise<LoginResponse> {
    const response = await this.instance.post<ApiResponse<LoginResponse>>('/api/v1/passport/auth/loginWithEmailCode', {
      email,
      email_code: emailCode
    })
    return response.data.data!
  }

  // 快速登录令牌换登录态（?verify=xxx）
  async token2Login(verify: string): Promise<LoginResponse> {
    const response = await this.instance.get<ApiResponse<LoginResponse>>('/api/v1/passport/auth/token2Login', {
      params: { verify }
    })
    return response.data.data!
  }

  // 邀请码访问统计
  async reportInvitePv(inviteCode: string): Promise<void> {
    await this.instance.post('/api/v1/passport/comm/pv', { invite_code: inviteCode }).catch(() => undefined)
  }

  // 会话公告（Xboard SessionNotice）
  async getSessionNotices(session: string): Promise<any[]> {
    const response = await this.instance.get<ApiResponse<any[]>>('/api/v1/session-notice/current', { params: { session } })
    return Array.isArray(response.data.data) ? response.data.data : []
  }

  async ackSessionNotice(id: number, session: string): Promise<void> {
    await this.instance.post('/api/v1/session-notice/ack', { id, session }).catch(() => undefined)
  }

  // 流量与套餐发放变动一次性提示（Xboard TrafficGrant）
  async getTrafficGrantNotices(): Promise<TrafficGrantNotice[]> {
    const response = await this.instance.get<ApiResponse<TrafficGrantNotice[]>>('/api/v1/user/traffic-grant/notices')
    return Array.isArray(response.data.data) ? response.data.data : []
  }

  async ackTrafficGrantNotice(id: number): Promise<boolean> {
    const response = await this.instance.post<ApiResponse<boolean>>('/api/v1/user/traffic-grant/notices/ack', { id })
    return Boolean(response.data?.data ?? true)
  }

  // 登录相关接口

  // 用户登录
  async login(data: LoginRequest): Promise<LoginResponse> {
    try {
      const response = await this.instance.post<ApiResponse<LoginResponse>>('/api/v1/passport/auth/login', data)
      return response.data.data!
    } catch (error: any) {
      console.error('用户登录失败:', error)
      throw error
    }
  }

  // 管理员登录
  async adminLogin(data: LoginRequest): Promise<LoginResponse> {
    try {
      const response = await this.instance.post<ApiResponse<LoginResponse>>('/api/v1/passport/auth/login', data)
      return response.data.data!
    } catch (error: any) {
      console.error('管理员登录失败:', error)
      throw error
    }
  }

  // 获取验证码
  async getCaptcha(): Promise<string> {
    try {
      const response = await this.instance.get('/api/v1/passport/comm/captcha')
      return response.data.data
    } catch (error: any) {
      console.error('获取验证码失败:', error)
      throw error
    }
  }

  // 签到相关接口

  // 执行签到
  async checkin(): Promise<CheckinResult> {
    try {
      const response = await this.instance.post<ApiResponse<CheckinResult>>('/api/v1/user/checkin/checkin')
      return response.data.data!
    } catch (error: any) {
      console.error('签到失败:', error)
      throw error
    }
  }

  // 获取签到状态
  async getCheckinStatus(): Promise<CheckinStatus> {
    try {
      const response = await this.instance.get<ApiResponse<CheckinStatus>>('/api/v1/user/checkin/status')
      return response.data.data!
    } catch (error: any) {
      console.error('获取签到状态失败:', error)
      throw error
    }
  }

  // 获取签到配置
  async getCheckinConfig(): Promise<CheckinConfig> {
    try {
      const response = await this.instance.get<ApiResponse<CheckinConfig>>('/api/v1/user/checkin/config')
      console.log('API原始响应:', response.data)
      console.log('配置数据详情:', JSON.stringify(response.data.data, null, 2))
      return response.data.data!
    } catch (error: any) {
      console.error('获取签到配置失败:', error)
      throw error
    }
  }
}

// 导出单例实例
export const apiClient = new ApiClient()
