import { ref, computed, onMounted, type Ref } from 'vue'
import QRCode from 'qrcode'
import { useMessage } from '@/composables/useToast'
import { apiClient } from '@/api/client'
import { copyText } from '@/utils/clipboard'

/**
 * 构造基于当前前端域名的邀请注册链接（History 路由格式，不暴露后端 API 地址）
 */
function buildInviteLink(code: string): string {
  const normalizedCode = String(code || '').trim()
  if (!normalizedCode) return ''
  return `${window.location.origin}/register?code=${encodeURIComponent(normalizedCode)}`
}

/**
 * 邀请功能组合式函数
 */
export function useInvite() {
  // 响应式数据
  const loading = ref(false)
  const generating = ref(false)
  const inviteStats = ref<any>({})
  const inviteCodes = ref<any[]>([])
  const inviteRecords = ref<any[]>([])
  const recordFilter = ref('all')
  const showQRModal = ref(false)
  const qrCodeData = ref('')
  const qrCodeImageUrl = ref('')

  const message = useMessage()

  // 邀请链接
  const inviteLink = computed(() => {
    if (inviteCodes.value.length > 0) {
      return buildInviteLink(inviteCodes.value[0].code)
    }
    return ''
  })

  // 筛选选项
  const filterOptions = [
    { label: '全部', value: 'all' },
    { label: '已注册', value: 'registered' },
    { label: '已付费', value: 'paid' },
    { label: '待确认', value: 'pending' }
  ]

  // 工具函数
  const formatMoney = (amount: number) => {
    return (amount / 100).toFixed(2)
  }

  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusText = (status: number) => {
    const statusMap: Record<number, string> = {
      0: '待确认',
      1: '已注册',
      2: '已付费'
    }
    return statusMap[status] || '未知'
  }

  // 根据佣金金额返回对应的CSS类（基于元金额判断）
  const getCommissionAmountClass = (amount: number | undefined) => {
    const balanceInCents = amount || 0
    const balanceInYuan = balanceInCents / 100  // 转换为元

    if (balanceInYuan === 0) {
      return 'amount-zero'        // 灰色 - 无收益
    } else if (balanceInYuan < 100) {
      return 'amount-low'         // 蓝色 - 起步阶段 (0-99元)
    } else if (balanceInYuan < 500) {
      return 'amount-medium'      // 橙色 - 进展良好 (100-499元)
    } else if (balanceInYuan < 1000) {
      return 'amount-high'        // 紫色 - 表现优秀 (500-999元)
    } else {
      return 'amount-excellent'   // 绿色 - 收益丰厚 (1000+元)
    }
  }

  // 根据佣金金额返回卡片背景CSS类（基于元金额判断）
  const getCommissionCardClass = (amount: number | undefined) => {
    const balanceInCents = amount || 0
    const balanceInYuan = balanceInCents / 100  // 转换为元

    if (balanceInYuan === 0) {
      return 'card-zero'          // 灰色主题
    } else if (balanceInYuan < 100) {
      return 'card-low'           // 蓝色主题 (0-99元)
    } else if (balanceInYuan < 500) {
      return 'card-medium'        // 橙色主题 (100-499元)
    } else if (balanceInYuan < 1000) {
      return 'card-high'          // 紫色主题 (500-999元)
    } else {
      return 'card-excellent'     // 绿色主题 (1000+元)
    }
  }

  // API调用函数
  const loadInviteStats = async () => {
    try {
      const response = await apiClient.getInviteCodes()

      // 根据API文档，response包含codes和stat
      if (response && response.codes && response.stat) {
        inviteCodes.value = response.codes

        // 根据API文档，stat数组包含统计信息
        // stat[0]: 已注册用户数, stat[1]: 有效的佣金, stat[2]: 确认中的佣金, stat[3]: 佣金比例, stat[4]: 可用佣金
        inviteStats.value = {
          total_users: response.stat[0] || 0,
          valid_users: response.stat[0] || 0, // 使用已注册用户数
          commission_balance: response.stat[4] || 0, // 可用佣金
          total_commission: response.stat[1] || 0,    // 有效的佣金（累计佣金）
          pending_commission: response.stat[2] || 0,  // 确认中的佣金
          commission_rate: response.stat[3] || 0      // 佣金比例
        }
      } else {
        throw new Error('API响应格式不正确')
      }
    } catch (error: any) {
      console.error('加载邀请数据失败:', error)
      inviteCodes.value = []
      inviteStats.value = {}
      message.error(error?.response?.data?.message || '加载邀请数据失败，请稍后重试')
    }
  }

  const loadInviteCodes = async () => {
    // 这个函数现在由loadInviteStats处理，因为API返回统一数据
    await loadInviteStats()
  }

  const loadInviteRecords = async () => {
    loading.value = true
    try {
      const records = await apiClient.getInviteRecords(recordFilter.value)
      inviteRecords.value = Array.isArray(records) ? records : []
    } catch (error: any) {
      console.error('加载邀请记录失败:', error)
      inviteRecords.value = []
    } finally {
      loading.value = false
    }
  }

  const generateInviteCode = async () => {
    generating.value = true
    try {
      const success = await apiClient.generateInviteCode()

      if (success) {
        // 重新加载邀请码列表以获取最新数据
        await loadInviteStats()
        message.success('邀请码生成成功')
      } else {
        message.error('生成邀请码失败')
      }
    } catch (error: any) {
      console.error('生成邀请码失败:', error)

      // 如果API失败，在现有列表中添加一个模拟邀请码
      const newCode = {
        id: Date.now(),
        user_id: 1,
        code: Math.random().toString(36).substring(2, 8).toUpperCase(),
        status: 0,
        pv: 0,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000
      }
      inviteCodes.value.unshift(newCode)

      if (process.env.NODE_ENV === 'development') {
        message.success('邀请码生成成功（模拟数据）')
      } else {
        message.error('生成邀请码失败，请稍后重试')
      }
    } finally {
      generating.value = false
    }
  }

  // 交互函数（统一兼容 iOS Safari 降级复制）
  const copyToClipboard = async (text: string) => {
    const ok = await copyText(text)
    if (ok) {
      message.success('复制成功')
    } else {
      message.error('复制失败')
    }
  }

  const copyInviteLink = async (code: string) => {
    const link = buildInviteLink(code)
    if (!link) return
    const ok = await copyText(link)
    if (ok) {
      message.success('邀请链接复制成功')
    } else {
      message.error('复制失败')
    }
  }

  const selectAll = (event: Event) => {
    const input = event.target as HTMLInputElement
    input.select()
  }

  const shareToWeChat = () => {
    message.info('请复制链接手动分享到微信')
  }

  const shareToQQ = () => {
    const url = encodeURIComponent(inviteLink.value)
    const title = encodeURIComponent('邀请您注册使用我们的服务')
    window.open(`https://connect.qq.com/widget/shareqq/index.html?url=${url}&title=${title}`)
  }

  const generateQRCode = async (code?: string) => {
    // 如果传入了邀请码，使用该邀请码生成链接，否则使用第一个邀请码
    const inviteCode = code || (inviteCodes.value.length > 0 ? inviteCodes.value[0].code : '')
    if (!inviteCode) {
      message.error('没有可用的邀请码')
      return
    }

    const link = buildInviteLink(inviteCode)
    qrCodeData.value = link
    qrCodeImageUrl.value = ''
    showQRModal.value = true

    try {
      // 纯本地生成二维码 DataURL，避免将站点链接发送给第三方接口
      qrCodeImageUrl.value = await QRCode.toDataURL(link, {
        width: 300,
        margin: 2,
        color: {
          dark: '#0f172a',
          light: '#ffffff'
        },
        errorCorrectionLevel: 'M'
      })
    } catch (error) {
      console.error('本地生成二维码失败:', error)
      message.error('二维码生成失败，请稍后重试')
    }
  }

  const downloadQRCode = () => {
    if (!qrCodeImageUrl.value) {
      message.error('二维码尚未生成完成，请稍后重试')
      return
    }
    const link = document.createElement('a')
    link.href = qrCodeImageUrl.value
    link.download = 'invite-qrcode.png'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // 佣金划转
  const transferCommission = async (amount: number) => {
    try {
      const result = await apiClient.transferCommission(amount)
      return { success: true, message: '划转成功' }
    } catch (error: any) {
      console.error('佣金划转失败:', error)

      // 处理后端返回的错误信息
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message)
      } else if (error.response?.status === 500) {
        // 根据后端代码，可能的错误信息
        if (error.response.data?.message?.includes('Insufficient commission balance')) {
          throw new Error('佣金余额不足')
        } else if (error.response.data?.message?.includes('Transfer failed')) {
          throw new Error('划转失败，请稍后重试')
        } else if (error.response.data?.message?.includes('The user does not exist')) {
          throw new Error('用户不存在')
        }
      }

      throw error
    }
  }

  // 佣金提现（通过工单系统）
  const withdrawCommission = async (withdrawMethod: string, withdrawAccount: string) => {
    try {
      const result = await apiClient.withdrawCommissionTicket({
        withdraw_method: withdrawMethod,
        withdraw_account: withdrawAccount
      })
      return { success: true, message: '提现工单已创建，请等待管理员处理' }
    } catch (error: any) {
      console.error('佣金提现失败:', error)

      // 处理后端返回的错误信息
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message)
      } else if (error.response?.status === 500) {
        // 根据后端代码，可能的错误信息
        if (error.response.data?.message?.includes('not_support_withdraw')) {
          throw new Error('当前不支持提现功能')
        } else if (error.response.data?.message?.includes('Unsupported withdrawal method')) {
          throw new Error('不支持的提现方式')
        } else if (error.response.data?.message?.includes('minimum withdrawal commission')) {
          throw new Error('未达到最低提现金额要求')
        }
      }

      throw error
    }
  }

  // 获取提现配置
  const getWithdrawConfig = async () => {
    try {
      const config = await apiClient.getWithdrawConfig()
      return config
    } catch (error: any) {
      console.error('获取提现配置失败:', error)
      throw error
    }
  }

  // 二维码相关函数（直接返回本地生成的 DataURL，避免外部服务泄露或不可用）
  const getQRCodeUrl = (_link: string) => {
    return qrCodeImageUrl.value
  }

  const handleQRError = (_event: Event, _qrCodeData: string, msg: any) => {
    console.error('二维码渲染失败')
    msg?.error?.('二维码加载失败，请稍后重试')
  }

  // 划转相关方法
  const setTransferAmount = (amount: number, transferAmount: Ref<string>, commissionBalance: number, formatMoney: Function) => {
    const maxAmount = parseFloat(formatMoney(commissionBalance || 0))
    if (amount > maxAmount) {
      transferAmount.value = maxAmount.toString()
    } else {
      transferAmount.value = amount.toString()
    }
  }

  const setAllAmount = (transferAmount: Ref<string>, commissionBalance: number, formatMoney: Function) => {
    const maxAmount = parseFloat(formatMoney(commissionBalance || 0))
    transferAmount.value = maxAmount.toString()
  }

  const validateTransferAmount = (transferAmount: string, commissionBalance: number, formatMoney: Function, message: any) => {
    if (!transferAmount || parseFloat(transferAmount) <= 0) {
      message.error('请输入有效的划转金额')
      return false
    }

    const amount = parseFloat(transferAmount)
    const maxAmount = parseFloat(formatMoney(commissionBalance || 0))

    if (amount > maxAmount) {
      message.error('划转金额不能超过当前余额')
      return false
    }

    return true
  }

  const executeTransfer = async (
    transferAmount: string,
    transferCommission: Function,
    inviteStats: Ref<any>,
    authStore: any,
    message: any,
    showTransferModal: Ref<boolean>,
    showConfirmModal: Ref<boolean>,
    transferAmountRef: Ref<string>
  ) => {
    const amount = parseFloat(transferAmount)

    try {
      // 调用真实的佣金划转API
      const transferAmountInCents = amount * 100 // 转换为分

      await transferCommission(transferAmountInCents)

      // 划转成功，更新本地数据
      inviteStats.value.commission_balance -= transferAmountInCents

      // 如果有用户余额数据，也应该更新
      if (authStore.user) {
        authStore.user.balance += transferAmountInCents
      }

      message.success(`成功划转 ¥${amount.toFixed(2)} 到账户余额`)
      showTransferModal.value = false
      showConfirmModal.value = false
      transferAmountRef.value = ''

      // 重新加载用户信息以获取最新余额
      await authStore.fetchUserInfo()

    } catch (error: any) {
      console.error('划转失败:', error)

      // 根据错误类型显示不同的错误信息
      if (error.message) {
        message.error(error.message)
      } else if (error.response?.status === 400) {
        message.error('划转金额无效或余额不足')
      } else if (error.response?.status === 429) {
        message.error('操作过于频繁，请稍后重试')
      } else {
        message.error('划转失败，请稍后重试')
      }
      throw error
    }
  }

  // 提现相关方法
  const createWithdrawMethodOptions = (withdrawMethods: string[]) => {
    return withdrawMethods.map(method => ({
      label: method,
      value: method
    }))
  }

  const openWithdrawModal = async (
    getWithdrawConfig: Function,
    withdrawConfig: Ref<any>,
    withdrawMethods: Ref<string[]>,
    showWithdrawModal: Ref<boolean>,
    message: any
  ) => {
    try {
      // 获取提现配置
      const config = await getWithdrawConfig()

      withdrawConfig.value = config
      withdrawMethods.value = config.withdraw_methods || []

      // 检查是否关闭提现
      if (config.withdraw_close) {
        message.error('当前不支持提现功能')
        return
      }

      // 检查提现方式
      if (withdrawMethods.value.length === 0) {
        message.error('暂无可用的提现方式')
        return
      }

      showWithdrawModal.value = true
    } catch (error: any) {
      console.error('获取提现配置失败:', error)

      if (error.response?.status === 401) {
        message.error('请先登录')
      } else if (error.response?.status === 403) {
        message.error('没有权限访问')
      } else {
        message.error('获取提现配置失败，请稍后重试')
      }
    }
  }

  const submitWithdraw = async (
    withdrawMethod: string,
    withdrawAccount: string,
    withdrawCommission: Function,
    showWithdrawModal: Ref<boolean>,
    withdrawMethodRef: Ref<string>,
    withdrawAccountRef: Ref<string>,
    message: any
  ) => {
    if (!withdrawMethod) {
      message.error('请选择提现方式')
      return false
    }

    if (!withdrawAccount) {
      message.error('请输入提现账号')
      return false
    }

    try {
      await withdrawCommission(withdrawMethod, withdrawAccount)

      message.success('提现工单已创建，请在工单系统中查看处理进度')
      showWithdrawModal.value = false
      withdrawMethodRef.value = ''
      withdrawAccountRef.value = ''

      return true
    } catch (error: any) {
      console.error('提现申请失败:', error)

      if (error.message) {
        message.error(error.message)
      } else if (error.response?.data?.message) {
        message.error(error.response.data.message)
      } else if (error.response?.status === 500) {
        // 根据后端代码可能的错误
        if (error.response.data?.message?.includes('not_support_withdraw')) {
          message.error('当前不支持提现功能')
        } else if (error.response.data?.message?.includes('Unsupported withdrawal method')) {
          message.error('不支持的提现方式')
        } else if (error.response.data?.message?.includes('minimum withdrawal commission')) {
          message.error('未达到最低提现金额要求')
        } else {
          message.error('提现申请失败，请稍后重试')
        }
      } else {
        message.error('提现申请失败，请稍后重试')
      }
      return false
    }
  }

  // 初始化（loadInviteStats 与 loadInviteCodes 请求同一接口，避免重复请求）
  const initInvite = () => {
    loadInviteStats()
    loadInviteRecords()
  }

  return {
    // 响应式数据
    loading,
    generating,
    inviteStats,
    inviteCodes,
    inviteRecords,
    recordFilter,
    showQRModal,
    qrCodeData,

    // 计算属性
    inviteLink,
    filterOptions,

    // 工具函数
    formatMoney,
    formatDate,
    getStatusText,
    getCommissionAmountClass,
    getCommissionCardClass,

    // API函数
    loadInviteStats,
    loadInviteCodes,
    loadInviteRecords,
    generateInviteCode,

    // 交互函数
    copyToClipboard,
    copyInviteLink,
    selectAll,
    shareToWeChat,
    shareToQQ,
    generateQRCode,
    downloadQRCode,
    transferCommission,
    withdrawCommission,
    getWithdrawConfig,

    // 二维码函数
    getQRCodeUrl,
    handleQRError,

    // 划转函数
    setTransferAmount,
    setAllAmount,
    validateTransferAmount,
    executeTransfer,

    // 提现函数
    createWithdrawMethodOptions,
    openWithdrawModal,
    submitWithdraw,

    // 初始化函数
    initInvite
  }
}
