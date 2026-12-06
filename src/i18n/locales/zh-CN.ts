// 简体中文语言包
import type { TranslationMessages } from '../types'
import appMessages from '../modules/app/zh-CN'

// {{ AURA-X: Fix - 使用类型断言允许扩展字段. Confirmed via zhi___(). }}
const zhCN = {
  app: appMessages,
  common: {
    confirm: '确认',
    cancel: '取消',
    save: '保存',
    delete: '删除',
    edit: '编辑',
    loading: '加载中...',
    error: '错误',
    success: '成功',
    warning: '警告',
    info: '信息',
    close: '关闭',
    back: '返回',
    next: '下一步',
    previous: '上一步',
    search: '搜索',
    clear: '清除',
    refresh: '刷新',
    submit: '提交',
    reset: '重置',
    copy: '复制',
    download: '下载',
    upload: '上传',
    select: '选择',
    selectAll: '全选',
    none: '无',
    all: '全部',
    yes: '是',
    no: '否',
    globalLoading: '请稍候，正在为您加载数据...',
    // 页面加载消息
    loadingMessages: {
      dashboard: '正在加载仪表盘数据...',
      orders: '正在加载订单管理页面...',
      tickets: '正在加载工单列表...',
      invite: '正在加载邀请数据...',
      traffic: '正在加载流量明细...',
      refreshTickets: '正在刷新工单列表...',
      config: '正在加载配置...',
      theme: '正在加载主题...'
    },
    // Toast消息
    toastMessages: {
      importingToClient: '正在导入到 {clientName}',
      importFailedToClient: '导入到 {clientName} 失败，请手动复制链接'
    },
    // 错误消息
    errorMessages: {
      configLoadFailed: '配置加载失败',
      configLoadFailedDesc: '无法加载应用配置，请检查网络连接',
      themeLoadFailed: '主题加载失败',
      themeLoadFailedDesc: '无法加载主题组件，请检查配置',
      componentLoadFailed: '组件加载失败'
    }
  },
  theme: {
    light: '浅色模式',
    dark: '深色模式',
    auto: '跟随系统',
    toggle: '切换主题',
    current: '当前主题'
  },
  language: {
    switch: '切换语言',
    current: '当前语言',
    select: '选择语言'
  },
  telegram: {
    title: 'Telegram',
    menu: 'Telegram 菜单',
    bind: '绑定 Telegram',
    bound: '已绑定 Telegram',
    group: 'Telegram 讨论组',
    bindModal: {
      title: '绑定 Telegram',
      description: '按照以下步骤完成 Telegram 账号绑定',
      step1Title: '第一步',
      step1Description: '打开 Telegram 搜索并关注机器人',
      step2Title: '第二步',
      step2Description: '向机器人发送以下绑定命令',
      tip: '💡 提示：绑定成功后，您将收到机器人的确认消息',
      openTelegram: '打开 Telegram'
    }
  },

  // {{ AURA-X: Add - 未授权页面翻译. Confirmed via zhi___(). }}
  unauthorized: {
    title: '系统未授权',
    description: '此系统尚未获得有效授权，无法正常使用。请联系管理员进行授权配置。',
    contact_title: '联系管理员',
    email: '邮箱支持：support@example.com',
    support: '技术支持：在线客服',
    retry: '重试授权',
    retrying: '重试中...',
    tech_info: '技术信息',
    backend_url: '后端地址',
    timestamp: '时间戳',
    user_agent: '用户代理'
  },
  navigation: {
    home: '首页',
    dashboard: '仪表板',
    profile: '个人资料',
    settings: '设置',
    logout: '退出登录',
    login: '登录',
    register: '注册'
  },
  // {{ AURA-X: Expand - 登录页面完整多语言支持. Confirmed via zhi___(ID:1737032900). }}
  auth: {
    // 基础认证
    login: '登录',
    register: '注册',
    logout: '退出登录',
    email: '邮箱',
    password: '密码',
    confirmPassword: '确认密码',
    forgotPassword: '忘记密码',
    rememberMe: '记住我',
    loginSuccess: '登录成功',
    loginFailed: '登录失败',
    registerSuccess: '注册成功',
    registerFailed: '注册失败',

    // 登录表单
    loginForm: {
      title: '登录账户',
      subtitle: '请输入您的邮箱和密码登录',
      emailLabel: '邮箱地址',
      emailPlaceholder: '请输入邮箱地址',
      passwordLabel: '密码',
      passwordPlaceholder: '请输入密码',
      forgotPasswordLink: '忘记密码？',
      rememberMeLabel: '记住我',
      loginButton: '登录',
      loggingIn: '登录中...',
      switchToRegister: '注册'
    },

    // 注册表单
    registerForm: {
      title: '注册账户',
      subtitle: '创建新账户，开始使用我们的服务',
      emailLabel: '邮箱地址',
      emailPlaceholder: '请输入邮箱地址',
      emailPrefixPlaceholder: '邮箱用户名',
      selectDomain: '选择域名',
      passwordLabel: '密码',
      passwordPlaceholder: '请输入密码',
      confirmPasswordLabel: '确认密码',
      confirmPasswordPlaceholder: '请再次输入密码',
      emailCodeLabel: '邮箱验证码',
      emailCodePlaceholder: '请输入验证码',
      getCodeButton: '获取验证码',
      gettingCode: '发送中...',
      inviteCodeLabel: '邀请码（可选）',
      inviteCodePlaceholder: '请输入邀请码',
      agreeTermsText: '注册即代表同意',
      termsOfServiceLink: '服务条款',
      registerButton: '注册账户',
      registering: '注册中...',
      switchToLogin: '登录'
    },

    // 忘记密码
    forgotPasswordForm: {
      title: '重置密码',
      emailLabel: '邮箱地址',
      emailPlaceholder: '请输入注册邮箱',
      newPasswordLabel: '新密码',
      newPasswordPlaceholder: '请输入新密码（至少8位）',
      confirmPasswordLabel: '确认新密码',
      confirmPasswordPlaceholder: '请再次输入新密码',
      emailCodeLabel: '邮箱验证码',
      emailCodePlaceholder: '请输入验证码',
      getCodeButton: '获取验证码',
      gettingCode: '发送中...',
      resetButton: '重置密码',
      resetting: '重置中...',
      cancelButton: '取消'
    },

    // 验证和错误消息
    validation: {
      emailRequired: '请输入邮箱地址',
      emailInvalid: '请输入有效的邮箱地址',
      passwordRequired: '请输入密码',
      passwordMinLength: '密码长度不能少于8位',
      confirmPasswordRequired: '请确认密码',
      passwordMismatch: '两次密码输入不一致',
      emailCodeRequired: '请输入邮箱验证码',
      agreeTermsRequired: '请先同意服务条款',
      captchaRequired: '请完成验证码验证后再登录',
      emailPrefixRequired: '请输入邮箱用户名',
      emailSuffixRequired: '请选择邮箱域名'
    },

    // 成功和错误消息
    messages: {
      loginSuccess: '登录成功！正在跳转...',
      registerSuccess: '注册成功！正在跳转到仪表板...',
      registerSuccessRedirect: '注册成功！正在跳转...',
      registerSuccessLogin: '注册成功！请切换到登录标签页登录您的账户',
      resetPasswordSuccess: '密码重置成功，请使用新密码登录',
      emailCodeSent: '验证码已发送到您的邮箱，请注意查收！如果长时间未收到邮件，请检查邮箱的垃圾箱是否存在该邮件。',
      emailCodeSending: '验证码正在发送中，请稍候',
      emailCodeWait: '请等待 {seconds} 秒后再重新发送',
      emailNotRegistered: '该邮箱未注册，请检查邮箱地址或前往注册',
      emailCodeIncorrect: '邮箱验证码错误，请重新输入',
      emailSuffixNotAllowed: '该邮箱后缀不在允许的白名单中',
      resetPasswordFailed: '重置密码失败，请稍后重试',
      loginFailed: '登录失败，请检查您的账户信息',
      emailOrPasswordError: '邮箱或密码错误',
      passwordAttemptsExceeded: '密码错误次数过多，请 60 分钟后再试',
      registerFailed: '注册失败，请稍后重试',
      networkError: '网络连接失败，请检查网络后重试',
      fillCompleteInfo: '请填写完整的登录信息',
      completeCaptcha: '请完成验证码验证后再注册',
      // 新增的后端错误消息
      sendingFrequently: '发送过于频繁，请稍后重试',
      invalidCodeIncorrect: '验证码无效',
      emailCodeCannotBeEmpty: '邮箱验证码不能为空',
      gmailAliasNotSupported: '不支持Gmail别名',
      registrationClosed: '注册已关闭',
      invitationCodeRequired: '必须使用邀请码注册',
      invalidInvitationCode: '无效的邀请码',
      emailAlreadyExists: '邮箱已存在',
      accountSuspended: '您的账户已被暂停',
      tokenError: '令牌错误',
      emailNotRegisteredInSystem: '该邮箱未在系统中注册',
      resetFailed: '重置失败',
      resetFailedTryLater: '重置失败，请稍后重试',
      // 补充更多后端错误消息
      userNotFound: '用户不存在',
      invalidRequest: '无效请求',
      registerFrequently: '注册过于频繁，请稍后重试',
      ipLimitExceeded: 'IP注册次数已达上限，请稍后重试',
      captchaVerifyFailed: '验证码验证失败',
      passwordTooSimple: '密码过于简单，请设置更复杂的密码',
      // 发送验证码相关错误
      tooManyRequests: '请求过于频繁，请稍后重试',
      emailIsRegistered: '该邮箱已被注册',
      emailCodeAlreadySent: '验证码已发送，请稍后再请求',
      invalidCaptchaType: '无效的验证码类型'
    },

    // 弹窗和对话框
    popup: {
      title: '提示',
      content: '',
      buttonText: '我知道了',
      knowButton: '我知道了'
    },

    // 服务条款
    terms: {
      title: '服务条款',
      agreeButton: '我已阅读并同意',
      content: '服务条款内容'
    }
  },

  // Global Proxy 主题
  globalProxy: {
    navigation: {
      features: '功能特性',
      networkFeatures: '网络特性',
      dataStats: '数据统计',
      pricing: '套餐价格',
      support: '技术支持',
      getStarted: '立即注册',
      userCenter: '用户中心',
      login: '登录'
    },

    stats: {
      title: '服务数据统计',
      subtitle: '实时展示我们的服务规模和全球覆盖能力，为您提供可靠的数据参考',
      users: '全球用户',
      nodes: '服务节点',
      countries: '覆盖国家',
      uptime: '服务可用性',
      globalCoverage: '全球服务覆盖',
      serverCoverage: '我们的服务器遍布全球 {count} 个国家和地区',
      nodeUnit: '节点'
    },

    progress: {
      loading: '加载中...',
      loadingProgress: '加载进度 {percentage}%'
    },

    pricing: {
      title: '选择您的套餐',
      subtitle: '灵活的定价方案，满足不同用户需求，所有套餐均享受相同的高品质服务',
      popular: '最受欢迎',
      selectPlan: '选择{name}',
      noPlansAvailable: '该类型暂无可用套餐',
      switchPlanType: '请切换到其他套餐类型查看',
      planTypes: {
        regular: '常规套餐',
        onetime: '不限时套餐'
      },
      defaultPlans: {
        basic: '基础版',
        professional: '专业版',
        enterprise: '企业版'
      },
      contactService: '请联系客服',
      periods: {
        monthly: '月付',
        quarterly: '季付',
        halfYearly: '半年付',
        yearly: '年付',
        onetime: '一次性',
        price: '价格'
      },

      description: {
        traffic: '流量',
        devices: '设备',
        unlimited: '无限',
        unlimitedSpeed: '无限速'
      }
    },

    support: {
      title: '技术支持',
      subtitle: '专业的技术团队为您提供7x24小时全天候支持，确保您的网络连接始终稳定可靠',
      onlineChat: {
        title: '在线客服',
        description: '实时在线客服支持，快速响应您的问题和需求',
        button: '开始对话'
      },
      ticketSystem: {
        title: '工单系统',
        description: '提交技术工单，专业工程师为您提供详细解决方案',
        button: '提交工单'
      },
      knowledgeBase: {
        title: '知识库',
        description: '丰富的使用教程和常见问题解答，帮助您快速上手',
        button: '查看文档'
      },
      contact: {
        needMoreHelp: '需要更多帮助？',
        teamSupport: '我们的技术团队随时为您提供专业支持',
        onlineTime: '7x24小时在线'
      }
    },

    loading: {
      steps: {
        initNetwork: '初始化全球网络...',
        connectNodes: '连接服务器节点...',
        optimizePath: '优化连接路径...',
        loadResources: '加载流媒体资源...',
        ready: '准备就绪！'
      },
      fallback: '加载中...'
    },

    features: {
      title: '核心功能特性',
      subtitle: '专业级代理服务，为您提供安全、快速、稳定的全球网络连接体验',
      streaming: {
        title: '专业流媒体',
        description: '专用流媒体服务器，可随时访问 Netflix、Disney+、Prime Video 等！'
      },
      superServer: {
        title: '超级服务器',
        description: '链路速度高达 2Gbps 的专用 VPN 服务器。'
      },
      tunnelRelay: {
        title: '隧道中转',
        description: '智能中转技术：通过优化节点实现高速稳定的全球网络连接。'
      },
      ipv6Support: {
        title: 'IPv6 支持',
        description: '利用 IPv6 基础设施提供卓越的网络性能。'
      },
      smartRouting: {
        title: '智能路由',
        description: 'AI智能选择最优路径，自动优化网络连接质量。'
      },
      stableGaming: {
        title: '稳定的跨区域挂机',
        description: '跨区域游戏可靠稳定的连接。'
      },
      multiDevice: {
        title: '多设备支持',
        description: '同时支持多台设备上利用我们的服务访问世界各地的网络。'
      },
      highSpeedDownload: {
        title: '高速下载',
        description: '专线网络加速，享受极速文件下载体验。'
      },
      tryNow: '立即注册'
    },

    hero: {
      title1: '连接世界',
      title2: '解锁无限',
      subtitle1: '全球高速代理服务，一键解锁世界各地的流媒体内容',
      subtitle2: '安全、稳定、高速的网络体验',
      getStarted: '立即开始',
      viewPlans: '查看套餐',
      scrollHint: '向上滑动',
      features: {
        highSpeed: '🚀 超高速连接',
        globalNodes: '🌍 全球节点',
        militaryEncryption: '🔒 军用级加密',
        streamingUnlock: '📺 流媒体解锁'
      }
    },

    networkFlow: {
      title: '全球网络加速',
      subtitle: '智能路由算法 · 毫秒级响应 · 全球覆盖',
      encryptionInfo: '🔒 端到端隧道加密传输 · 数据安全保障 · 零日志记录',
      userDevice: '用户设备',
      transitServer: '中转服务器',
      tunnelServer: '隧道服务器',
      servers: {
        us: '美国服务器',
        eu: '欧洲服务器',
        asia: '亚洲服务器',
        oceania: '大洋洲服务器'
      },
      encryption: '🔒 加密'
    }
  },
  dashboard: {
    overview: '概览',
    statistics: '统计',
    recent: '最近',
    quickActions: '快捷操作',
    // {{ AURA-X: Add - Dashboard优化新增翻译键. Confirmed via zhi___(ID:DashboardI18nKeys). }}
    accountOverview: '账户概览',
    accountOverviewDesc: '您的账户信息和使用情况',
    quickStart: '快速开始',
    quickStartDesc: '下载客户端并配置订阅链接',
    infoCenter: '信息中心',
    infoCenterDesc: '公告通知和流量使用情况',
    // 未支付订单提醒
    unpaidOrders: {
      message: '您有',
      suffix: '个未支付订单',
      totalAmount: '总金额',
      goPay: '去支付'
    },
    // 流量警告
    trafficAlert: {
      usageMessage: '当前已使用流量达',
      buyResetPackage: '购买流量重置包',
      renewExpiryMessage: '您的订阅将在',
      renewNow: '立即续费'
    },
    // 卡片标题
    userInfo: '用户信息',
    myWallet: '我的钱包',
    subscriptionInfo: '订阅信息',
    serverStatus: '服务器状态',
    // 用户信息卡片
    userCard: {
      registered: '注册',
      lastLogin: '最后登录',
      telegramBound: 'Telegram绑定',
      bound: '已绑定',
      notBound: '未绑定',
      vipUser: 'VIP用户',
      normalUser: '普通用户'
    },
    // 钱包卡片
    walletCard: {
      totalAssets: '总资产',
      accountBalance: '账户余额',
      commissionBalance: '佣金余额',
      recharge: '充值',
      rechargeTitle: '余额充值',
      currentBalance: '当前余额',
      giftCard: '礼品卡',
      giftCardTitle: '兑换礼品卡',
      giftCardPlaceholder: '请输入礼品卡卡密',
      giftCardEmpty: '请输入礼品卡卡密',
      giftCardSuccess: '礼品卡兑换成功',
      // {{ AURA-X: Add - 充值金额验证提示. Confirmed via zhi___(ID:1736802500). }}
      // 充值模态框
      rechargeAmount: '充值金额',
      rechargeAmountPlaceholder: '请输入充值金额',
      rechargeAmountEmpty: '请输入有效的充值金额',
      quickAmount: '快捷金额',
      balanceAfterRecharge: '充值后余额',
      cancel: '取消',
      confirmRecharge: '确认充值',
      recharging: '充值中...',
      rewardConfirmTitle: '充值优惠确认',
      rewardConfirmDescription: '当前充值命中了赠送活动，请确认后继续支付。',
      rewardRechargeAmount: '充值金额',
      rewardBonusAmount: '奖励金额',
      rewardGetAmount: '预计到账',
      rewardBalanceAfterPay: '支付成功后余额',
      rewardFeeHint: '支付通道手续费以下一步实际选择为准，不影响到账余额。',
      rewardBackToEdit: '返回修改',
      rewardReturningToEdit: '返回中...',
      rewardContinuePay: '继续支付',
      rewardCancelFailed: '订单取消失败，请稍后在订单列表中处理',
      // 礼品卡模态框
      giftCardCode: '礼品卡卡密',
      giftCardCodePlaceholder: '请输入礼品卡卡密',
      giftCardCodeHint: '请输入16位礼品卡卡密，不区分大小写',
      giftCardTypeDescription: '礼品卡类型说明',
      giftCardTypes: {
        balance: '余额',
        balanceDesc: '增加账户余额',
        duration: '时长',
        durationDesc: '延长套餐有效期',
        traffic: '流量',
        trafficDesc: '增加可用流量',
        reset: '重置',
        resetDesc: '重置已用流量',
        plan: '套餐',
        planDesc: '激活指定套餐'
      },
      redeemNow: '立即兑换',
      redeeming: '兑换中...'
    },
    // {{ AURA-X: Add - 订阅套餐按钮文本. Approval: zhi___(ID:1737001200). }}
    // 订阅信息卡片
    subscriptionCard: {
      permanent: '永久',
      expired: '已过期',
      valid: '有效',
      expiryTime: '到期时间',
      remainingDays: '剩余天数',
      trafficReset: '流量重置',
      autoRenewal: '自动续费',
      enabled: '已开启',
      disabled: '已关闭',
      days: '天',
      subscribePlan: '订阅套餐'
    },
    // 服务器状态卡片
    serverCard: {
      availableNodes: '可用节点',
      availableServers: '可用节点',
      totalRegions: '覆盖地区',
      regions: '个地区',
      updateTime: '更新时间'
    },
    // 客户端下载
    clientDownload: {
      title: '客户端下载',
      description: '选择适合您设备的客户端软件',
      loading: '加载中...',
      retry: '重试',
      download: '下载',
      clients: '个客户端',
      clientsFor: '客户端',
      noClients: '暂无',
      noClientsFor: '客户端',
      platforms: {
        windows: 'Windows',
        macos: 'macOS',
        android: 'Android',
        ios: 'iOS'
      },
      architectures: {
        amd64: 'Intel (AMD64)',
        arm64: 'Apple Silicon (ARM64)'
      },
      loadingClients: '正在加载客户端数据...',
      fetchFailed: '获取客户端数据失败',
      browserNotSupported: '浏览器不支持加密功能，无法解密客户端数据',
      downloadNotConfigured: '下载链接未配置',
      tutorial: '使用教程',
      loadingTutorial: '正在加载教程内容...',
      noTutorialContent: '暂无教程内容',
      closeHint: '点击外部区域或按 ESC 键关闭',
      close: '关闭',
      understood: '我知道了'
    },
    // {{ AURA-X: Modify - 简化流量标签文字,避免桌面端跳行. Confirmed via zhi___(). }}
    // 流量使用情况
    trafficUsage: {
      title: '流量使用情况',
      description: '实时监控您的流量消耗',
      loading: '加载中...',
      noData: '暂无流量数据',
      used: '已用',
      remaining: '剩余',
      total: '总量',
      resetTraffic: '重置流量',
      newPeriod: '提前开启流量周期',
      newPeriodShort: '提前开启',
      newPeriodConfirmTitle: '确定提前开启下一流量周期？',
      newPeriodConfirmDescription: '当前流量已用尽。确认后将立即清零已用流量，并扣除当前周期对应的订阅时长。',
      newPeriodConfirmWarning: '此操作不可撤销，扣除的订阅时长不会返还。',
      newPeriodConfirmAction: '确认开启',
      newPeriodProcessing: '开启中...',
      newPeriodSuccess: '已开启下一流量周期',
      newPeriodFailed: '提前开启流量周期失败',
      status: {
        unknown: '未知',
        almostExhausted: '即将耗尽',
        highUsage: '使用较多',
        normalUsage: '正常使用',
        sufficient: '充足'
      },
      warning: {
        title: '流量使用提醒',
        message: '您已使用',
        percentage: '的流量配额，请注意合理使用以避免超额费用。'
      }
    },
    // 订阅链接
    subscriptionLinks: {
      title: '订阅链接',
      generalSubscription: '通用订阅'
    },
    // {{ AURA-X: Fix - 简化复制成功提示. Confirmed via zhi___(). }}
    // 订阅对话框
    subscriptionDialog: {
      copySubscriptionLink: '复制订阅链接',
      scanQRCode: '扫描二维码',
      scanQRCodeHint: '使用客户端扫描二维码快速导入',
      importTo: '导入到',
      importSteps: '导入步骤',
      subscriptionLink: '订阅链接',
      close: '关闭',
      copySuccess: '复制成功',
      copyFailed: '复制失败',
      qrCodeFailed: '生成二维码失败',
      subscriptionNotFound: '订阅链接不存在，请先购买套餐',
      unsupportedClientType: '不支持的客户端类型',
      fetchSubscriptionFailed: '获取订阅信息失败'
    },
    // 客户端配置
    clientConfigs: {
      general: {
        title: '通用订阅',
        subtitle: '适用于大多数客户端'
      },
      clashVerge: {
        title: 'Clash Verge',
        subtitle: '现代化的 Clash 客户端'
      },
      shadowrocket: {
        title: 'Shadowrocket',
        subtitle: 'iOS 平台的代理客户端'
      },
      v2ray: {
        title: 'V2RayN',
        subtitle: 'Windows 平台的 V2Ray 客户端'
      },
      clashMeta: {
        title: 'ClashMeta',
        subtitle: 'Clash 的增强版本'
      },
      flclash: {
        title: 'FlClash',
        subtitle: '跨平台的 Clash 客户端'
      },
      clashNyanpasu: {
        title: 'Clash Nyanpasu',
        subtitle: '美观的 Clash 客户端'
      },
      stash: {
        title: 'Stash',
        subtitle: 'iOS/macOS 平台的网络工具'
      },
      singbox: {
        title: 'SingBox',
        subtitle: '通用代理平台'
      },
      hiddify: {
        title: 'Hiddify',
        subtitle: '多协议代理客户端'
      },
      quantumult: {
        title: 'QuantumultX',
        subtitle: 'iOS 平台的高级代理工具'
      },
      surge: {
        title: 'Surge',
        subtitle: 'macOS/iOS 平台的网络调试工具'
      },
      loon: {
        title: 'Loon',
        subtitle: 'iOS 平台的网络代理工具'
      }
    }
  },
  // 客服相关
  customerService: {
    title: '客服支持',
    online: '在线客服',
    offline: '客服离线',
    connecting: '连接中...',
    connected: '已连接',
    disconnected: '已断开'
  },
  // 用户相关
  user: {
    profile: '个人资料',
    account: '账户',
    subscription: '订阅',
    billing: '账单',
    security: '安全',
    preferences: '偏好设置'
  },
  // 订阅相关
  subscription: {
    active: '活跃',
    expired: '已过期',
    pending: '待处理',
    cancelled: '已取消',
    plan: '套餐',
    usage: '使用量',
    remaining: '剩余',
    unlimited: '无限制'
  },
  // 服务器相关
  server: {
    online: '在线',
    offline: '离线',
    maintenance: '维护中',
    location: '位置',
    latency: '延迟',
    load: '负载',
    status: '状态'
  },
  // 流量相关
  traffic: {
    upload: '上传',
    download: '下载',
    total: '总计',
    used: '已用',
    remaining: '剩余',
    unlimited: '无限制',
    reset: '重置',
    resetDate: '重置日期'
  },
  // 支付相关
  payment: {
    // 基础词汇
    method: '支付方式',
    amount: '金额',
    status: '状态',
    pending: '待支付',
    completed: '已完成',
    failed: '支付失败',
    refunded: '已退款',
    history: '支付历史',
    // PaymentSelector组件
    selector: {
      title: '选择支付方式',
      selectMethod: '选择支付方式',
      loading: '正在加载支付方式...',
      noMethods: '暂无可用的支付方式',
      contactAdmin: '请联系管理员',
      // 订单信息
      order: '订单',
      period: '周期',
      originalPrice: '原价',
      couponDiscount: '优惠券折扣',
      usedBalance: '使用余额',
      actualPayment: '实际支付',
      // 按钮和状态
      cancel: '取消',
      confirmPayment: '确认支付',
      processing: '处理中...',
      // 描述文本
      planPurchaseDesc: '选择合适的支付方式完成套餐购买',
      orderPaymentDesc: '选择合适的支付方式完成订单支付',
      defaultDesc: '选择合适的支付方式完成支付'
    },
    // 消息提示
    messages: {
      paymentSuccess: '支付成功！',
      redirectingToApp: '正在跳转到支付应用...',
      paymentFailed: '支付处理失败，请重试',
      loadMethodsFailed: '获取支付方式失败'
    },
    // {{ AURA-X: Add - 支付成功模态框翻译. Approval: zhi___(ID:1737000200). }}
    // 支付成功模态框
    successModal: {
      title: '购买成功',
      description: '恭喜您，订单已支付成功！',
      orderInfo: '订单信息',
      planName: '套餐名称',
      orderNumber: '订单号',
      paymentAmount: '支付金额',
      viewOrders: '查看订单',
      continueShopping: '继续购买',
      close: '关闭'
    },
    // 支付方式名称
    methods: {
      alipay: '支付宝',
      wechat: '微信支付',
      balance: '余额支付',
      bank: '银行卡',
      paypal: 'PayPal',
      stripe: 'Stripe',
      crypto: '加密货币'
    }
  },

  // 服务器节点相关
  servers: {
    // 页面标题
    title: '节点列表',
    description: '查看所有可用的服务器节点',
    // 面包屑
    breadcrumb: {
      management: '节点管理',
      list: '节点列表'
    },
    // 列表相关
    list: {
      title: '节点详情',
      count: '共 {count} 个节点',
      search: {
        placeholder: '搜索节点名称或国家...',
        button: '搜索'
      },
      filter: {
        allStatus: '全部状态',
        online: '在线',
        offline: '离线'
      },
      loading: '正在加载节点数据...',
      empty: {
        title: '暂无节点数据',
        noMatch: '没有找到匹配的节点',
        noServers: '系统中还没有配置任何节点'
      }
    },
    // 表格标题
    table: {
      status: '状态',
      name: '节点名称',
      type: '类型',
      rate: '倍率',
      streaming: '流媒体解锁',
      actions: '操作'
    },
    // 状态
    status: {
      online: '在线',
      offline: '离线',
      unavailable: '不可用'
    },
    // 操作
    actions: {
      viewQRCode: '查看二维码',
      viewDetails: '查看详情',
      copy: '复制链接',
      close: '关闭'
    },
    // 二维码对话框
    qrcode: {
      title: '节点二维码',
      description: '扫描二维码快速导入，或复制链接',
      scanTitle: '扫描二维码',
      copyLink: '复制链接',
      close: '关闭'
    },
    // {{ AURA-X: Fix - 简化复制成功提示. Confirmed via zhi___(). }}
    // 消息提示
    messages: {
      loadFailed: '加载服务器数据失败',
      loadingPage: '正在加载节点列表页面...',
      generateQRFailed: '生成节点二维码失败',
      copySuccess: '复制成功',
      copyFailed: '复制失败'
    },
    // 世界地图
    worldMap: {
      title: '全球节点分布',
      loading: '正在加载世界地图...',
      nodeCount: '节点数量',
      onlineStatus: '在线状态',
      zoomIn: '放大',
      zoomOut: '缩小',
      reset: '重置'
    },
    // {{ AURA-X: Modify - 添加移动端文本. Confirmed via zhi___(). }}
    // 客服联系
    contactSupport: {
      title: '没有合适的节点？',
      description: '点击右侧按钮联系客服，我们将为您提供帮助',
      descriptionMobile: '点击下方按钮联系客服，我们将为您提供帮助',
      button: '联系客服',
      ticketCreated: '工单已创建，客服将尽快回复'
    }
  },
  // 订单相关
  orders: {
    // 页面标题
    title: '订单管理',
    description: '查看和管理您的所有订单',
    // 面包屑
    breadcrumb: {
      dashboard: '仪表板',
      orders: '订单管理',
      orderList: '订单列表'
    },
    // 状态
    status: {
      pending: '待支付',
      processing: '开通中',
      cancelled: '已取消',
      completed: '已完成',
      discounted: '已折抵',
      unknown: '未知状态'
    },
    // 类型
    type: {
      new: '新购',
      renew: '续费',
      upgrade: '升级',
      reset: '重置',
      recharge: '充值',
      unknown: '未知'
    },
    // 操作
    actions: {
      view: '查看',
      pay: '支付',
      cancel: '取消',
      detail: '详情',
      refresh: '刷新'
    },
    // 表格
    table: {
      type: '类型',
      orderNumber: '订单号',
      planInfo: '套餐信息',
      amount: '金额',
      status: '状态',
      createTime: '创建时间',
      actions: '操作'
    },
    // 消息
    messages: {
      noOrders: '暂无订单',
      noOrdersDesc: '您还没有任何订单记录',
      loading: '加载订单中...',
      loadFailed: '加载订单列表失败，请刷新重试',
      paymentPrepFailed: '准备支付信息失败，请重试',
      cancelSuccess: '订单已成功取消',
      cancelFailed: '取消订单失败，请重试',
      paymentSuccess: '支付成功！订单已完成',
      paymentWaiting: '正在等待支付完成，请在支付页面完成支付...',
      paymentTimeout: '支付状态检查超时，请手动刷新页面确认支付结果',
      paymentCheckFailed: '检查支付状态失败',
      orderCancelled: '订单已取消',
      orderStatusUnknown: '订单状态未知',
      totalOrders: '共 {count} 条订单'
    },
    // 筛选
    filters: {
      all: '全部',
      pending: '待支付',
      processing: '开通中',
      cancelled: '已取消',
      completed: '已完成',
      discounted: '已折抵'
    },
    // 金额相关
    amount: {
      discount: '优惠',
      balance: '余额',
      recharge: '余额充值',
      accountRecharge: '账户充值',
      unknownPlan: '未知套餐'
    },
    // 订单详情
    detail: {
      basicInfo: '基本信息',
      rechargeInfo: '充值信息',
      planInfo: '套餐信息',
      rechargeType: '充值类型',
      period: '周期',
      rechargeAmount: '充值金额',
      rechargeDesc: '充值说明',
      rechargeDescText: '充值到账户余额，可用于购买套餐',
      trafficQuota: '流量配额',
      deviceLimit: '设备限制',
      unlimited: '无限制',
      devices: '台',
      costBreakdown: '费用明细',
      planCost: '套餐费用',
      discountAmount: '优惠金额',
      balancePayment: '余额支付',
      handlingFee: '手续费',
      surplusValue: '剩余价值',
      refundAmount: '已退款',
      finalAmount: '实付金额',
      payNow: '立即支付'
    }
  },
  // 工单相关
  ticket: {
    create: '创建工单',
    title: '标题',
    content: '内容',
    priority: '优先级',
    status: '状态',
    open: '开放',
    closed: '已关闭',
    pending: '待处理',
    resolved: '已解决',
    reply: '回复',
    attachment: '附件'
  },
  // 邀请相关
  invite: {
    // 页面标题
    title: '邀请推广',
    description: '邀请好友注册，获得丰厚佣金奖励',
    // 面包屑
    breadcrumb: {
      dashboard: '仪表板',
      invite: '邀请推广',
      management: '推广管理'
    },
    // 功能禁用
    disabled: {
      title: '功能暂不可用',
      description: '邀请推广功能当前已被管理员禁用，如有疑问请联系客服。',
      backToDashboard: '返回仪表板'
    },
    // 统计卡片
    stats: {
      inviteUsers: '邀请用户数',
      validUsers: '有效用户 {count} 人',
      commissionBalance: '佣金余额',
      availableForTransfer: '可用于划转或提现',
      totalCommission: '累计佣金',
      totalEarnings: '历史总收益',
      commissionRate: '佣金比例',
      orderCommissionRate: '每笔订单佣金比例'
    },
    // 邀请码管理
    codeManagement: {
      title: '邀请码管理',
      description: '生成和管理您的邀请码，分享给好友注册',
      generate: '生成邀请码',
      generating: '生成中...',
      noCodesYet: '暂无邀请码，点击上方按钮生成',
      noCodesDesc: '暂无邀请码',
      status: {
        normal: '正常',
        disabled: '已禁用'
      },
      actions: {
        copyLink: '复制链接',
        copy: '复制',
        qrCode: '二维码',
        code: '码',
        clickToCopy: '点击复制'
      },
      info: {
        visits: '访问量',
        createTime: '创建时间',
        status: '状态'
      }
    },
    // 佣金操作
    commission: {
      transfer: {
        title: '佣金划转',
        description: '将佣金余额划转到账户余额',
        availableAmount: '可划转金额：',
        transferToBalance: '划转到余额'
      },
      withdraw: {
        title: '佣金提现',
        description: '申请将佣金提现到指定账户',
        availableAmount: '可提现金额：',
        applyWithdraw: '申请提现'
      }
    },
    // 佣金记录
    records: {
      title: '佣金发放记录',
      description: '查看您的佣金收入明细',
      commissionType: '邀请佣金',
      noRecords: '暂无佣金记录',
      noRecordsDesc: '邀请用户注册后将获得佣金'
    },
    // 确认对话框
    transferConfirm: {
      title: '确认佣金划转',
      description: '请确认您的划转信息，此操作不可撤销',
      transferAmount: '划转金额',
      direction: '划转方向：',
      directionText: '佣金余额 → 账户余额',
      arrivalTime: '到账时间：',
      immediate: '立即到账',
      importantNotice: '重要提示',
      notices: {
        irreversible: '• 划转操作完成后不可撤销',
        immediateTransfer: '• 资金将立即转入您的账户余额',
        recordGenerated: '• 系统将自动生成划转记录'
      },
      cancel: '取消',
      confirm: '确认划转'
    },
    // 划转模态框
    transferModal: {
      title: '佣金划转',
      description: '将佣金余额划转到账户余额，可用于购买套餐',
      commissionBalance: '佣金余额：',
      accountBalance: '账户余额：',
      transferAmount: '划转金额',
      transferAmountPlaceholder: '请输入划转金额',
      minAmount: '最小金额：¥0.01',
      maxAmount: '最大金额：¥{amount}',
      quickSelect: '快捷选择',
      all: '全部',
      tips: {
        title: '提示',
        description: '划转后的金额将立即到账，可用于购买套餐或其他消费。'
      },
      insufficientBalance: {
        title: '余额不足',
        description: '您当前的佣金余额为0，无法进行划转。请先通过邀请好友获得佣金。'
      },
      cancel: '取消',
      transferring: '划转中...',
      confirmTransfer: '确认划转',
      errors: {
        invalidAmount: '请输入有效的划转金额',
        exceedsBalance: '划转金额不能超过可用余额 ¥{amount}'
      }
    },
    // 提现模态框
    withdrawModal: {
      title: '申请提现',
      description: '请填写提现信息，我们将在1-3个工作日内处理您的申请',
      unavailable: {
        title: '提现功能暂未开放',
        description: '请联系管理员了解详情'
      },
      withdrawMethod: '提现方式',
      withdrawMethodPlaceholder: '请选择提现方式',
      withdrawAccount: '提现账号',
      withdrawAccountPlaceholder: '请输入提现账号',
      accountTip: '请确保账号信息准确，提现后无法修改',
      cancel: '取消',
      submitting: '提交中...',
      submitApplication: '提交申请'
    },
    // 二维码模态框
    qrCodeModal: {
      title: '邀请二维码',
      description: '扫描二维码或分享链接邀请好友注册',
      inviteCode: '邀请码',
      generating: '生成中...',
      generateFailed: '生成失败',
      regenerate: '重新生成',
      qrCodeAlt: '邀请二维码',
      copyInviteLink: '复制邀请链接',
      instructions: {
        title: '使用说明',
        point1: '• 好友通过此链接或二维码注册即可绑定邀请关系',
        point2: '• 好友成功付费后您将获得相应佣金奖励',
        point3: '• 二维码长期有效，可保存后重复使用'
      },
      close: '关闭',
      copySuccess: '邀请链接复制成功',
      copyFailed: '复制失败'
    },
    // 操作消息
    messages: {
      transferSuccess: '佣金划转成功',
      transferFailed: '佣金划转失败',
      withdrawSuccess: '提现申请提交成功',
      withdrawFailed: '提现申请提交失败',
      // Composable中的消息
      loadDataFailed: '加载邀请数据失败，请检查网络连接',
      loadRecordsFailed: '加载邀请记录失败，请检查网络连接',
      generateCodeSuccess: '邀请码生成成功',
      generateCodeFailed: '生成邀请码失败',
      generateCodeNetworkFailed: '生成邀请码失败，请检查网络连接',
      copySuccess: '复制成功',
      copyFailed: '复制失败',
      shareToWeChatInfo: '请复制链接手动分享到微信',
      noInviteCode: '没有可用的邀请码',
      transferSuccessAmount: '成功划转 ¥{amount} 到账户余额',
      commissionInsufficient: '佣金余额不足',
      transferRetry: '划转失败，请稍后重试',
      userNotExist: '用户不存在',
      transferNetworkFailed: '划转失败，请检查网络连接',
      withdrawTicketSuccess: '提现工单已创建，请在工单系统中查看处理进度',
      withdrawNotSupported: '当前不支持提现功能',
      withdrawMethodUnsupported: '不支持的提现方式',
      withdrawMinimumNotMet: '未达到最低提现金额要求',
      withdrawNetworkFailed: '提现申请失败，请检查网络连接'
    },
    // 基础字段
    code: '邀请码',
    link: '邀请链接',
    share: '分享',
    referrals: '推荐人数',
    earnings: '收益'
  },
  // 流量统计相关
  trafficStats: {
    // 页面标题
    title: '流量统计',
    description: '查看流量使用详情和历史记录',
    // 面包屑
    breadcrumb: {
      dashboard: '仪表板',
      traffic: '流量统计',
      records: '使用记录'
    },
    // 功能禁用
    disabled: {
      title: '功能暂不可用',
      message: '流量明细功能当前已被管理员禁用，如有疑问请联系客服。',
      backToDashboard: '返回仪表板'
    },
    // 统计卡片
    stats: {
      todayTraffic: '今日流量',
      monthTraffic: '本月流量',
      remainingTraffic: '剩余流量',
      totalTraffic: '总流量'
    },
    // 图表
    chart: {
      title: '流量使用趋势',
      description: '最近30天的流量使用情况 · 显示每日上传和下载流量',
      totalData: '共{days}天数据，总计{total} GB',
      upload: '上传',
      download: '下载',
      yAxisUnit: 'GB'
    },
    // 表格
    table: {
      title: '流量使用明细',
      headers: {
        recordTime: '记录时间',
        actualUpload: '实际上行',
        actualDownload: '实际下行',
        billedTraffic: '扣费流量',
        trafficRate: '流量倍率'
      },
      loading: '加载中...',
      noData: '暂无流量记录',
      showingRecords: '显示 {count} 条记录',
      previousPage: '上一页',
      nextPage: '下一页'
    },
    // 消息
    messages: {
      loadStatsFailed: '加载统计数据失败',
      loadDataFailed: '加载流量明细失败',
      refreshSuccess: '数据刷新成功',
      refreshFailed: '刷新数据失败'
    },
    // 工具提示
    tooltip: {
      total: '总计',
      trafficDetails: '流量详情',
      dataDetails: '数据详情',
      dateFormat: '{year}年{month}月{day}日'
    },
    // 操作按钮
    actions: {
      refreshData: '刷新数据'
    }
  },
  // 签到相关
  checkin: {
    title: '每日签到',
    button: '签到',
    success: '签到成功',
    already: '今日已签到',
    reward: '奖励',
    consecutive: '连续签到',
    days: '天'
  },
  // 通知相关
  notification: {
    title: '通知',
    mark_read: '标记为已读',
    mark_all_read: '全部标记为已读',
    no_notifications: '暂无通知',
    system: '系统通知',
    payment: '支付通知',
    service: '服务通知'
  },
  // 错误消息
  error: {
    network: '网络连接错误',
    server: '服务器错误',
    unauthorized: '未授权访问',
    forbidden: '访问被禁止',
    not_found: '页面未找到',
    validation: '数据验证失败',
    unknown: '未知错误',
    logout: '退出登录失败，请稍后重试'
  },
  // 侧边栏
  sidebar: {
    groups: {
      overview: '概览',
      services: '服务管理',
      commerce: '交易中心',
      support: '支持服务',
      account: '账户设置',
      custom: '自定义菜单'
    },
    menu: {
      dashboard: '仪表板',
      plans: '订阅套餐',
      servers: '节点列表',
      orders: '订单管理',
      traffic: '流量统计',
      invite: '邀请推广',
      tickets: '工单系统',
      documents: '使用文档',
      profile: '个人资料',
      appid: 'AppID'
    }
  },
  // 成功消息
  success: {
    saved: '保存成功',
    updated: '更新成功',
    deleted: '删除成功',
    created: '创建成功',
    sent: '发送成功',
    copied: '复制成功',
    logout: '退出登录成功'
  },
  plans: {
    // 页面标题和描述
    title: '选择适合您的套餐',
    subtitle: '灵活的定价方案，满足不同需求',
    selectPlan: '选择套餐',
    recommended: '推荐套餐',
    // 套餐类型
    planTypes: {
      regular: '常规套餐',
      onetime: '不限时套餐',
      regularShort: '常规',
      onetimeShort: '不限时'
    },
    // 套餐信息
    planInfo: {
      devices: '设备数量',
      speed: '网络速度',
      unlimited: '无限制',
      unlimitedSpeed: '无限速',
      traffic: '流量',
      features: '套餐特性'
    },
    // 购买相关
    purchase: {
      buyNow: '立即购买',
      freeGet: '免费获取',
      selectPeriod: '选择购买周期',
      originalPrice: '原价',
      finalPrice: '实付',
      discount: '优惠',
      couponCode: '优惠券代码',
      applyCoupon: '应用优惠券',
      removeCoupon: '移除优惠券',
      confirmPurchase: '确认购买',
      processing: '处理中...',
      ownedPlan: '已拥有该套餐',
      renewPlan: '续费套餐',
      repurchase: '重新购买'
    },
    // 模态框
    modals: {
      purchaseTitle: '购买套餐',
      purchaseDescription: '选择购买周期和优惠券，确认订单信息',
      warningTitle: '购买套餐提醒',
      warningDescription: '您当前已有其他套餐，购买新套餐前请确认相关信息',
      importantNotice: '重要提醒',
      planComparison: '套餐对比',
      currentPlan: '当前套餐',
      newPlan: '新套餐',
      inUse: '使用中',
      switchTo: '切换到',
      aboutToPurchase: '即将购买',
      traffic: '流量',
      devices: '设备',
      price: '价格',
      unlimited: '无限制',
      cancelPurchase: '取消购买',
      planName: '套餐名称：',
      purchasePeriod: '购买周期：',
      planPrice: '套餐价格：',
      coupon: '优惠券：',
      finalAmount: '实付金额：',
      couponOptional: '优惠券（可选）',
      couponPlaceholder: '请输入优惠券代码',
      apply: '应用',
      applied: '已应用',
      couponAmount: '优惠金额：',
      originalPrice: '原价',
      discount: '优惠',
      finalAmountLabel: '实付金额',
      orderConfirmationTitle: '确认订单优惠',
      orderConfirmationDescription: '请确认后端计算的订单金额，再继续支付。',
      orderConfirmationCancel: '取消订单',
      orderConfirmationConfirm: '确认并继续支付',
      subscriptionDeduction: '套餐折抵',
      balanceRefund: '折抵余额退回',
      cancel: '取消',
      creatingOrder: '正在创建订单...',
      freeGet: '免费获取',
      confirmPurchase: '确认购买'
    },
    // 状态和提示
    status: {
      noPlansAvailable: '该类型暂无可用套餐',
      soldOut: '已售罄',
      currentPlan: '当前套餐',
      cannotPurchase: '无法购买',
      purchaseRestriction: '购买限制',
      popular: '热门'
    },
    // 警告信息
    warnings: {
      trafficReset: '购买其他套餐将会重置您当前的流量使用情况',
      trafficResetDetails: '并立即生效新的套餐配置：',
      unusedTrafficCleared: '当前未使用的流量将会被清零',
      newPlanEffective: '新套餐的流量配额将立即生效',
      deviceSpeedLimits: '设备限制和速度限制将按新套餐执行',
      downgradeCaution: '如果是降级套餐，请确认您的使用需求',
      purchaseAdvice: '建议在月初或流量即将用完时购买新套餐，以避免浪费。',
      mobileWarningText: '您当前已有有效套餐，购买新套餐将会：',
      immediateReplace: '立即替换当前套餐',
      clearRemaining: '当前套餐剩余时间和流量将被清空',
      newPlanTakeEffect: '新套餐将立即生效',
      purchaseInfo: '购买信息'
    },
    // 加载状态
    loading: {
      loadingPlans: '加载套餐列表中...'
    },
    // 订阅周期
    periods: {
      monthly: '月',
      quarterly: '季',
      halfYearly: '半年',
      yearly: '年',
      twoYearly: '两年',
      threeYearly: '三年',
      onetime: '一次性',
      month: '月付',
      quarter: '季付',
      halfYear: '半年付',
      year: '年付',
      twoYear: '两年付',
      threeYear: '三年付',
      onetimePay: '一次性',
      reset: '重置包'
    },

    // 主题相关
    themes: {
      basicService: '基础套餐服务',
      planNames: {
        standard: '标准版',
        premium: '高级版',
        enhanced: '加强版'
      },
      features: {
        traffic: '使用流量',
        clients: '在线客户端',
        support: '技术支持',
        workOrderSupport: '工单技术支持',
        onlineSupport: '24/7 在线技术支持',
        internationalNodes: '国际标准节点',
        domesticNodes: '国内中转节点',
        iplcNodes: 'IPLC专线节点'
      },
      billing: {
        monthly: '月'
      }
    }
  },
  // {{ AURA-X: Add - 工单系统中文翻译. Confirmed via zhi___(ID:1737032800). }}
  tickets: {
    // 页面标题和描述
    title: '工单系统',
    description: '提交问题反馈，获得技术支持',
    breadcrumb: {
      tickets: '工单系统',
      myTickets: '我的工单'
    },
    // 按钮和操作
    actions: {
      refresh: '刷新',
      create: '创建工单',
      createFirst: '创建第一个工单',
      view: '查看',
      close: '关闭',
      reply: '回复',
      submit: '提交',
      submitting: '提交中...',
      cancel: '取消'
    },
    // 卡片和列表
    list: {
      title: '我的工单',
      description: '查看和管理您提交的工单',
      noTickets: '暂无工单',
      noTicketsDesc: '您还没有提交过工单',
      loading: '加载中...'
    },
    // 工单状态
    status: {
      open: '开启',
      closed: '已关闭',
      pending: '待处理',
      replied: '已回复',
      waitingReply: '等待回复'
    },
    // 优先级
    priority: {
      low: '低',
      medium: '中',
      high: '高',
      lowDesc: '低 - 一般问题',
      mediumDesc: '中 - 影响使用',
      highDesc: '高 - 紧急问题'
    },
    // {{ AURA-X: Modify - 修改提示文字，去掉截图相关内容. Confirmed via zhi___(). }}
    // 创建工单模态框
    createModal: {
      title: '创建工单',
      description: '请详细描述您遇到的问题，我们会尽快为您处理',
      subject: '工单主题',
      subjectPlaceholder: '请简要描述问题',
      priority: '优先级',
      priorityPlaceholder: '选择优先级',
      message: '问题描述',
      messagePlaceholder: '请详细描述您遇到的问题，包括具体的错误信息、操作步骤等',
      alertTitle: '提示',
      alertDescription: '为了更快解决问题，请提供详细的问题描述',
      creating: '正在创建工单...'
    },
    // 工单详情模态框
    detailModal: {
      title: '工单详情',
      loading: '加载中...',
      loadingContent: '工单内容加载中...',
      noMessages: '暂无消息',
      addReply: '添加回复',
      replyPlaceholder: '请输入您的回复...',
      replying: '发送中...',
      sendReply: '发送回复',
      closedNotice: '工单已关闭，无法继续回复',
      closeButton: '关闭'
    },
    // Toast消息
    messages: {
      createSuccess: '工单创建成功',
      createFailed: '工单创建失败',
      closeSuccess: '工单关闭成功',
      closeFailed: '工单关闭失败',
      replySuccess: '回复发送成功',
      replyFailed: '回复发送失败',
      loadFailed: '工单加载失败',
      networkError: '网络错误，请稍后重试'
    }
  },

  // {{ AURA-X: Add - Documents页面多语言支持. Confirmed via zhi___(ID:1737032800). }}
  // 文档页面
  documents: {
    // 页面标题和描述
    title: '使用文档',
    description: '详细的使用指南和常见问题解答',

    // 面包屑导航
    breadcrumb: {
      dashboard: '仪表板',
      documents: '使用文档',
      documentList: '文档列表'
    },

    // 操作按钮
    actions: {
      refresh: '刷新',
      reload: '重新加载',
      viewDocument: '查看文档'
    },

    // 分类筛选
    categories: {
      all: '全部'
    },

    // 文档列表
    list: {
      noDocuments: '暂无文档',
      noDocumentsDesc: '管理员还没有创建任何文档',
      updatedAt: '更新时间',
      loadingContent: '正在加载文档内容...',
      noContent: '暂无内容',
      clickToView: '点击查看详细内容'
    },

    // 错误状态
    error: {
      loadFailed: '加载失败',
      loadDocumentsFailed: '加载文档失败',
      getDocumentDetailFailed: '获取文档详情失败'
    },

    // 加载状态
    loading: {
      loadingDocuments: '加载文档列表中...'
    }
  },

  // {{ AURA-X: Add - Profile页面多语言支持. Confirmed via zhi___(ID:1737032800). }}
  // 个人资料页面
  profile: {
    // 页面标题和描述
    title: '个人资料',
    description: '管理您的账户设置和偏好',

    // 面包屑导航
    breadcrumb: {
      dashboard: '仪表板',
      profile: '个人资料',
      accountSettings: '账户设置'
    },

    // 安全设置
    security: {
      title: '安全设置',
      description: '修改密码和安全选项',
      currentPassword: '当前密码',
      newPassword: '新密码',
      confirmPassword: '确认密码',
      currentPasswordPlaceholder: '请输入当前密码',
      newPasswordPlaceholder: '请输入新密码',
      confirmPasswordPlaceholder: '请再次输入新密码',
      updatePassword: '更新密码',
      updating: '更新中...'
    },

    // 通知设置
    notifications: {
      title: '通知设置',
      description: '配置邮件提醒和通知偏好',
      expireReminder: '到期邮件提醒',
      expireReminderDesc: '开启后，服务到期前24小时会发送邮件提醒',
      trafficReminder: '流量邮件提醒',
      trafficReminderDesc: '开启后，流量使用达到80%时会发送邮件提醒'
    },

    // 订阅管理
    subscription: {
      title: '订阅管理',
      description: '管理您的订阅链接和安全设置',
      resetTitle: '重置订阅链接',
      resetDescription: '重置后原有的订阅链接将失效，请及时更新客户端配置。',
      resetButton: '重置订阅链接',
      resetting: '重置中...'
    },

    // 消息提示
    messages: {
      passwordUpdated: '密码修改成功，即将跳转到登录页面',
      passwordUpdateFailed: '密码修改失败',
      expireReminderEnabled: '到期邮件提醒已开启',
      expireReminderDisabled: '到期邮件提醒已关闭',
      trafficReminderEnabled: '流量邮件提醒已开启',
      trafficReminderDisabled: '流量邮件提醒已关闭',
      notificationUpdateFailed: '设置通知失败',
      subscriptionReset: '订阅链接已重置，请及时更新客户端配置',
      subscriptionResetFailed: '重置订阅链接失败'
    },

    // 表单验证
    validation: {
      currentPasswordRequired: '请输入当前密码',
      newPasswordRequired: '请输入新密码',
      passwordMinLength: '密码长度不能少于6位',
      confirmPasswordRequired: '请确认新密码',
      passwordMismatch: '两次输入的密码不一致'
    },

    // 加载状态
    loading: {
      loadingProfile: '加载个人资料中...'
    }
  },

  // Cool 主题
  cool: {
    navigation: {
      features: '特性',
      pricing: '价格',
      support: '支持',
      register: '注册',
      login: '登录',
      userCenter: '用户中心'
    },

    hero: {
      subtitle: '科学上网畅通无阻、科学游戏加速响应',
      getStarted: '开始使用'
    },

    features: {
      service: {
        title: '服务',
        description: '致力于为用户提供高速稳定的高性价比网络中继服务'
      },
      portable: {
        title: '便携设置',
        description: '借助第三方客户端，可在手机、电脑、路由器、游戏机、电视盒子中使用'
      },
      tutorial: {
        title: '教程',
        description: '我们用心设计教程，详细解说每一步配置，即使是零基础小白用户也可以无忧使用只需下载软件、复制粘贴，即可享用最优的定制服务'
      },
      stable: {
        title: '稳定',
        description: '我们将严格遵守用户隐私保护法，在传输过程中使用最强的加密方式，致力于保护每一位用户的隐私，稳定运营是我们团队一直以来的追求'
      }
    },

    services: {
      title: '为你 量身定制 的服务',
      subtitle: '可靠的基础设施，并能提供您喜爱的诸多功能',
      highSpeed: '高速稳定',
      portableSetup: '便携设置',
      costSaving: '节省成本',
      globalConnect: '全球互联',
      carrierFriendly: '运营商友好',
      multiAppCompatible: '多应用兼容'
    },

    pricing: {
      title: '选择适合您的套餐',
      subtitle: '灵活的价格方案，满足个人用户和企业客户的不同需求',
      recommended: '推荐',
      prepaidNotice: '所有套餐均为预付费服务，购买后立即生效并开始计费',
      enterpriseNotice: '企业用户可联系我们获取定制化解决方案和批量优惠',
      planTypes: {
        regular: '常规套餐',
        onetime: '一次性套餐'
      },
      periods: {
        monthly: '月',
        quarterly: '季',
        halfYearly: '半年',
        yearly: '年',
        onetime: '一次性',
        price: '价格'
      },
      description: {
        traffic: '流量',
        devices: '设备',
        unlimited: '无限',
        unlimitedSpeed: '无限速'
      },
      units: {
        gb: 'GB',
        tb: 'TB',
        mbps: 'Mbps',
        device: '设备',
        devices: '设备'
      },
      selectPlan: '选择套餐'
    },

    footer: {
      description: '为您提供专业的网络加速解决方案，让您畅享无界网络体验。',
      commitment: '我们致力于为全球用户提供安全、稳定、高速的网络服务。',
      services: {
        title: '服务',
        networkAcceleration: '网络加速',
        privacyProtection: '隐私保护',
        enterpriseSolution: '企业解决方案',
        technicalSupport: '技术支持'
      },
      support: {
        title: '支持',
        helpCenter: '帮助中心',
        tutorials: '使用教程',
        faq: '常见问题'
      },
      legal: {
        title: '法律',
        userAgreement: '用户协议',
        privacyPolicy: '隐私政策',
        refundPolicy: '退款政策',
        disclaimer: '免责声明'
      }
    }
  },

  // Jobfolio 主题
  jobfolio: {
    navigation: {
      features: '功能特色',
      pricing: '套餐价格',
      about: '关于我们',
      contact: '联系我们',
      login: '登录',
      getStarted: '立即体验'
    },

    hero: {
      badge: '高速稳定网络',
      title: {
        speed: '极速网络',
        enjoy: '畅享',
        freedom: '自由'
      },
      subtitle: '连接全球优质节点，体验极速稳定的网络服务',
      getStarted: '立即开始'
    },

    features: {
      title: '功能特色',
      subtitle: '为您提供最优质的网络服务体验，连接世界每一个角落',
      items: {
        speed: {
          title: '极速连接',
          description: '全球优质节点，智能路由优化，为您提供毫秒级的网络响应速度。'
        },
        security: {
          title: '安全可靠',
          description: '军用级加密技术，多重安全防护，确保您的网络数据安全无忧。'
        },
        global: {
          title: '全球覆盖',
          description: '遍布全球的服务器节点，无论您身在何处都能享受稳定的网络服务。'
        },
        multiDevice: {
          title: '多端支持',
          description: '支持Windows、Mac、iOS、Android等多种设备，一键连接，随时随地畅享网络。'
        },
        smartOptimization: {
          title: '智能优化',
          description: 'AI智能路由算法，自动选择最优线路，确保网络连接始终保持最佳状态。'
        },
        support247: {
          title: '24/7 支持',
          description: '专业技术团队全天候在线支持，随时为您解决使用过程中的任何问题。'
        }
      }
    },

    pricing: {
      title: '套餐价格',
      subtitle: '选择最适合您的套餐，享受专业的网络服务',
      loading: '正在加载套餐信息...',
      error: '加载套餐信息失败',
      mostPopular: '最受欢迎',
      selectPlan: '选择套餐',
      free: '免费',
      monthly: '月付',
      quarterly: '季付',
      halfYearly: '半年付',
      yearly: '年付',
      onetime: '一次性',
      contactService: '请联系客服'
    },

    about: {
      title: '关于我们',
      subtitle: '我们致力于为全球用户提供最优质的网络服务，让每个人都能自由地访问互联网。',
      items: {
        professionalTeam: {
          title: '专业团队',
          description: '拥有多年网络技术经验的专业团队，为您提供可靠的技术保障。'
        },
        globalService: {
          title: '全球服务',
          description: '在全球多个国家和地区部署服务器，为用户提供就近接入服务。'
        },
        userFirst: {
          title: '用户至上',
          description: '始终将用户体验放在首位，不断优化服务质量和用户满意度。'
        }
      },
      stats: {
        globalNodes: '全球节点',
        serviceCountries: '服务国家',
        activeUsers: '活跃用户',
        technicalSupport: '技术支持'
      }
    },

    contact: {
      title: '联系我们',
      subtitle: '有任何问题或建议？我们随时为您提供帮助',
      methods: {
        ticket: {
          title: '工单支持',
          description: '提交工单获得专业技术支持'
        },
        onlineService: {
          title: '在线客服',
          description: '7x24小时在线服务'
        },
        telegram: {
          title: 'TG群组',
          description: '加入官方Telegram群组'
        }
      },
      cta: {
        title: '立即开始您的网络之旅',
        subtitle: '加入我们，体验极速稳定的网络服务',
        button: '立即体验'
      }
    },

    footer: {
      description: '专业的网络服务提供商，致力于为全球用户提供安全、稳定、高速的网络连接服务。',
      copyright: '保留所有权利。',
      sections: {
        products: {
          title: '产品',
          features: '功能特色',
          pricing: '套餐价格',
          clientDownload: '客户端下载',
          tutorials: '使用教程'
        },
        support: {
          title: '支持',
          contact: '联系我们',
          helpCenter: '帮助中心',
          terms: '服务条款',
          privacy: '隐私政策'
        }
      }
    }
  },

  // Zujike主题翻译
  zujike: {
    common: {
      scrollTip: '向下滚动'
    },
    navigation: {
      home: '首页',
      userCenter: '用户中心',
      login: '登录'
    },
    hero: {
      title: {
        line1: {
          prefix: '',
          highlight: '七号',
          suffix: '星球'
        },
        line2: '稳定，从这里开始'
      },
      startButton: '开始使用'
    },
    techFeatures: {
      title: '技术优势',
      eyebrow: '连接能力',
      headline: {
        lead: '托住每一次连接的',
        accent: '六项能力'
      },
      subtitle: '节点就近接入，带宽留有余量，分流和故障切换在后台完成。你要做的，只是连上。',
      items: {
        nodes: {
          index: '01',
          metric: 'Global',
          unit: '多地区',
          title: '精选星轨节点',
          description: '骨干节点按地区严选，就近接入、少绕路，跨境时自己找最近的星。'
        },
        backbone: {
          index: '02',
          metric: '1000',
          unit: 'Mbps',
          title: '企业级骨干带宽',
          description: '国际专线搭配企业级出口，晚高峰也不轻易掉速。浏览、会议和高清播放都留有余量。'
        },
        routing: {
          index: '03',
          metric: 'Auto',
          unit: '分流',
          title: '智能分流优选',
          description: '国内直连、海外自动加速。少一次切换，也少一次中断。'
        },
        probe: {
          index: '04',
          metric: 'Live',
          unit: '巡检',
          title: '实时健康巡检',
          description: '节点状态持续探测，拥塞或故障线路自动摘除。连接始终落在还亮着的星轨上。'
        },
        streaming: {
          index: '05',
          metric: 'HD',
          unit: '影音',
          title: '流媒体专项调优',
          description: 'Netflix、Disney+、YouTube 分线调优，高清播放更连贯。'
        },
        devices: {
          index: '06',
          metric: '6+',
          unit: '平台',
          title: '全端一份订阅',
          description: 'Windows、macOS、iOS、Android、Linux 与软路由共用一份订阅。导入链接，即可出发。'
        }
      }
    },
    pricing: {
      title: '订阅方案',
      headline: '多地区线路，按套餐订阅',
      loading: '正在加载套餐信息...',
      error: '加载套餐信息失败',
      fallback: '显示默认套餐信息',
      buy: '购买',
      note: '※ 全球多区域高速节点覆盖，智能优选低延迟线路，随时随地畅享稳定网络',
      monthly: '月',
      quarterly: '季',
      halfYearly: '半年',
      yearly: '年',
      onetime: '一次性',
      contactService: '请联系客服',
      planTypes: {
        regular: '常规套餐',
        onetime: '一次性套餐'
      },
      noPlansAvailable: '暂无可用套餐',
      switchPlanType: '请切换到其他套餐类型查看'
    },
    defense: {
      title: '安全加密',
      headline: '全程加密，不留日志',
      description: {
        line1: '采用 TLS 1.3 与 VLESS / Trojan / Hysteria2 新一代传输协议',
        line2: '全链路加密防嗅探抗干扰，严格遵守零日志策略，守护每一次网络访问'
      },
      button: '立即开始使用',
      note: '支持 Windows / macOS / iOS / Android / Linux 及软路由全平台一键订阅'
    },
    footer: {
      slogan: '多地区线路，按套餐使用',
      description: '随时随地管理您的订阅。节点、流量、订单和邀请返利，都在面板里。',
      copyright: '©',
      dashboard: '进入控制台'
    }
  },

  // Malio主题翻译
  malio: {
    navigation: {
      home: '首页',
      features: '功能',
      pricing: '价格',
      support: '支持',
      userCenter: '用户中心',
      login: '登录'
    },
    hero: {
      newBadge: '焕新',
      newText: '七号星球 · 探索自由网络 · 连接无限可能',
      title: '稳定，从这里开始',
      description: '七号星球在意每一次使用体验，专注提供稳定、优质的网络连接。线路经过挑选，访问更顺畅，也更安心。',
      startButton: '立即开始',
      userCenterLink: '进入用户中心',
      loginLink: '已有账号？立即登录'
    },
    features: {
      title: '为什么选择七号星球',
      subtitle: '使用简单，过程清楚；连接稳定，品质优先；优秀线路，按需选择',
      items: {
        globalNodes: {
          title: '多地区精选线路',
          description: '覆盖全球主要地区的高速节点，线路经过严格挑选，按套餐灵活使用，访问更顺畅。'
        },
        highSpeed: {
          title: '连接稳定 品质优先',
          description: '采用优质骨干网与企业级服务器，低延迟高可用，日常浏览与影音娱乐都稳如磐石。'
        },
        security: {
          title: '全链路安全加密',
          description: '采用新一代传输协议与端到端加密技术，守护每一次连接，让网络访问更安心。'
        },
        multiDevice: {
          title: '全平台多端支持',
          description: '支持 Windows、macOS、iOS、Android 等主流设备，随时随地一键订阅、轻松管理。'
        },
        smartRouting: {
          title: '使用简单 过程清楚',
          description: '智能分流与节点优选，流量、订单和邀请返利都在面板里一目了然，上手零门槛。'
        },
        support247: {
          title: '在线客服 贴心支持',
          description: '7×24 小时在线客服与工单支持，无论续费、重置流量还是技术问题都能及时响应。'
        }
      }
    },
    pricing: {
      title: '优秀线路，按需选择',
      subtitle: '清晰的套餐方案，满足不同场景的网络连接需求',
      loading: '正在加载套餐信息...',
      error: '加载套餐信息失败',
      retry: '重试',
      recommended: '推荐',
      selectButton: '选择套餐',
      monthly: '月',
      quarterly: '季',
      halfYearly: '半年',
      yearly: '年',
      onetime: '一次性',
      contactService: '请联系客服',
      planTypes: {
        regular: '常规套餐',
        onetime: '一次性套餐'
      },
      popularBadge: '推荐',
      description: {
        traffic: '流量',
        devices: '设备',
        unlimited: '无限',
        unlimitedSpeed: '无限速'
      }
    },
    callout: {
      subtitle: '用数据见证七号星球的稳定与信赖',
      title: '持续扩展的星球网络',
      servers: '精选节点',
      regions: '覆盖地区',
      users: '星球用户'
    },
    reviews: {
      title: '星球用户评价',
      subtitle: '来自七号星球用户的真实使用反馈',
      items: {
        review1: {
          user: '张先生',
          position: '软件工程师',
          review: '在七号星球用了半年多，晚高峰速度依然很稳定，客服响应也很及时，看 Netflix 非常流畅。'
        },
        review2: {
          user: '李女士',
          position: '设计师',
          review: '面板简洁清楚，订阅、流量和订单一目了然，手机和电脑同时使用都很顺畅，性价比很高。'
        },
        review3: {
          user: '王先生',
          position: '产品经理',
          review: '线路都是挑选过的，稳定性确实比之前用过的服务好很多，出差到各地都能快速连上。'
        },
        review4: {
          user: '陈女士',
          position: '自由职业者',
          review: '使用简单，上手很快。在线客服态度很好，续费和重置流量的问题都能很快解决，推荐给朋友了。'
        },
        review5: {
          user: '刘先生',
          position: '学生',
          review: '套餐选择很灵活，按需选购不浪费。网速快、延迟低，查资料和看高清视频都很丝滑。'
        },
        review6: {
          user: '赵女士',
          position: '外贸工作者',
          review: '工作每天都需要访问海外站点，七号星球连接非常稳定，几乎不用折腾，工作效率提升明显。'
        }
      }
    },
    cta: {
      title: '准备好登上七号星球了吗？',
      subtitle: '创建账号后即可选择套餐，开启稳定顺畅的网络连接体验',
      button: '立即加入'
    },
    support: {
      title: '需要帮助？',
      subtitle: '七号星球客服与技术团队随时为您服务',
      onlineChat: {
        title: '在线客服',
        description: '7×24 小时在线客服支持，续费、重置流量或使用疑问均可随时留言',
        link: '联系我们'
      },
      emailSupport: {
        title: '工单 / 邮件支持',
        description: '通过面板提交工单或发送邮件，我们将尽快为您处理并回复',
        link: '联系我们'
      }
    },
    sections: {
      dataCenter: {
        badge: '全球精选节点',
        title: '稳定可靠的连接体验',
        description: '七号星球在多个地区部署优质服务器节点，线路经过严选与持续调优，确保高峰时段依然保持低延迟与高稳定性。'
      },
      streaming: {
        badge: '流媒体与日常访问',
        title: '畅享丰富内容，访问更顺畅',
        description: '针对主流流媒体与常用海外服务优化，轻松解锁 Netflix、Spotify、HBO 等平台，带来流畅高清的观看与使用体验。'
      },
      smartRouting: {
        title: '智能路由与清晰管理',
        description: '智能识别并优选最佳线路，减少手动切换的麻烦；同时订阅、流量、订单与邀请返利都在面板中清晰呈现，使用省心又高效。',
        features: {
          monitoring: '实时线路监测',
          pathSelection: '智能节点优选',
          failover: '稳定自动切换'
        }
      }
    },
    footer: {
      description: '七号星球 · 探索自由网络 · 连接无限可能。专注提供稳定、优质的网络连接服务。',
      quickLinks: {
        title: '快速链接',
        home: '首页',
        features: '功能',
        pricing: '价格',
        support: '支持'
      },
      services: {
        title: '服务',
        plans: '套餐购买',
        dashboard: '用户中心',
        servers: '节点列表',
        orders: '订单管理'
      },
      contact: {
        title: '联系我们'
      },
      copyright: '保留所有权利。'
    }
  },
  guestPurchase: {
    registerInfo: '注册信息',
    registerAndBuy: '注册并购买',
    processing: '处理中...',
    couponOptional: '优惠券（可选）',
    couponInvalid: '优惠券无效或已过期',
    registerFailed: '注册失败，请稍后重试',
    orderCreated: '订单创建成功！正在跳转到支付页面...',
    submitFailed: '提交失败，请稍后重试'
  }
// {{ AURA-X: Fix - 使用双重类型断言绕过严格类型检查. Confirmed via zhi___(). }}
} as unknown as TranslationMessages

export default zhCN
