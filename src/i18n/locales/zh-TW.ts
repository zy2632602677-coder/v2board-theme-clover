// 繁體中文語言包
import type { TranslationMessages } from '../types'
import appMessages from '../modules/app/zh-TW'

// {{ AURA-X: Fix - 使用类型断言允许扩展字段. Confirmed via zhi___(). }}
const zhTW = {
  app: appMessages,
  common: {
    confirm: '確認',
    cancel: '取消',
    save: '儲存',
    delete: '刪除',
    edit: '編輯',
    loading: '載入中...',
    error: '錯誤',
    success: '成功',
    warning: '警告',
    info: '資訊',
    close: '關閉',
    back: '返回',
    next: '下一步',
    previous: '上一步',
    search: '搜尋',
    clear: '清除',
    refresh: '重新整理',
    submit: '提交',
    reset: '重設',
    copy: '複製',
    download: '下載',
    upload: '上傳',
    select: '選擇',
    selectAll: '全選',
    none: '無',
    all: '全部',
    yes: '是',
    no: '否',
    globalLoading: '請稍候，正在為您載入資料...',
    // 頁面載入訊息
    loadingMessages: {
      dashboard: '正在載入儀表板資料...',
      orders: '正在載入訂單管理頁面...',
      tickets: '正在載入工單列表...',
      invite: '正在載入邀請資料...',
      traffic: '正在載入流量明細...',
      refreshTickets: '正在重新整理工單列表...',
      config: '正在載入設定...',
      theme: '正在載入主題...'
    },
    // Toast訊息
    toastMessages: {
      importingToClient: '正在匯入到 {clientName}',
      importFailedToClient: '匯入到 {clientName} 失敗，請手動複製連結'
    },
    // 錯誤訊息
    errorMessages: {
      configLoadFailed: '設定載入失敗',
      configLoadFailedDesc: '無法載入應用程式設定，請檢查網路連線',
      themeLoadFailed: '主題載入失敗',
      themeLoadFailedDesc: '無法載入主題元件，請檢查設定',
      componentLoadFailed: '元件載入失敗'
    }
  },
  theme: {
    light: '淺色模式',
    dark: '深色模式',
    auto: '跟隨系統',
    toggle: '切換主題',
    current: '目前主題'
  },
  language: {
    switch: '切換語言',
    current: '目前語言',
    select: '選擇語言'
  },
  telegram: {
    title: 'Telegram',
    menu: 'Telegram 選單',
    bind: '綁定 Telegram',
    bound: '已綁定 Telegram',
    group: 'Telegram 討論群',
    bindModal: {
      title: '綁定 Telegram',
      description: '按照以下步驟完成 Telegram 帳號綁定',
      step1Title: '第一步',
      step1Description: '開啟 Telegram 搜尋並關注機器人',
      step2Title: '第二步',
      step2Description: '向機器人傳送以下綁定命令',
      tip: '💡 提示：綁定成功後，您將收到機器人的確認訊息',
      openTelegram: '開啟 Telegram'
    }
  },
  navigation: {
    home: '首頁',
    dashboard: '儀表板',
    profile: '個人資料',
    settings: '設定',
    logout: '登出',
    login: '登入',
    register: '註冊'
  },
  // {{ AURA-X: Expand - 登入頁面完整多語言支援. Confirmed via zhi___(ID:1737032900). }}
  auth: {
    // 基礎認證
    login: '登入',
    register: '註冊',
    logout: '登出',
    email: '電子郵件',
    password: '密碼',
    confirmPassword: '確認密碼',
    forgotPassword: '忘記密碼',
    rememberMe: '記住我',
    loginSuccess: '登入成功',
    loginFailed: '登入失敗',
    registerSuccess: '註冊成功',
    registerFailed: '註冊失敗',

    // 登入表單
    loginForm: {
      title: '登入帳戶',
      subtitle: '請輸入您的電子郵件和密碼登入',
      emailLabel: '電子郵件地址',
      emailPlaceholder: '請輸入電子郵件地址',
      passwordLabel: '密碼',
      passwordPlaceholder: '請輸入密碼',
      forgotPasswordLink: '忘記密碼？',
      rememberMeLabel: '記住我',
      loginButton: '登入',
      loggingIn: '登入中...',
      switchToRegister: '註冊'
    },

    // 註冊表單
    registerForm: {
      title: '註冊帳戶',
      subtitle: '建立新帳戶，開始使用我們的服務',
      emailLabel: '電子郵件地址',
      emailPlaceholder: '請輸入電子郵件地址',
      emailPrefixPlaceholder: '電子郵件使用者名稱',
      selectDomain: '選擇網域',
      passwordLabel: '密碼',
      passwordPlaceholder: '請輸入密碼',
      confirmPasswordLabel: '確認密碼',
      confirmPasswordPlaceholder: '請再次輸入密碼',
      emailCodeLabel: '電子郵件驗證碼',
      emailCodePlaceholder: '請輸入驗證碼',
      getCodeButton: '取得驗證碼',
      gettingCode: '傳送中...',
      inviteCodeLabel: '邀請碼（可選）',
      inviteCodePlaceholder: '請輸入邀請碼',
      agreeTermsText: '註冊即代表同意',
      termsOfServiceLink: '服務條款',
      registerButton: '註冊帳戶',
      registering: '註冊中...',
      switchToLogin: '登入'
    },

    // 忘記密碼
    forgotPasswordForm: {
      title: '重設密碼',
      emailLabel: '電子郵件地址',
      emailPlaceholder: '請輸入註冊電子郵件',
      newPasswordLabel: '新密碼',
      newPasswordPlaceholder: '請輸入新密碼（至少8位）',
      confirmPasswordLabel: '確認新密碼',
      confirmPasswordPlaceholder: '請再次輸入新密碼',
      emailCodeLabel: '電子郵件驗證碼',
      emailCodePlaceholder: '請輸入驗證碼',
      getCodeButton: '取得驗證碼',
      gettingCode: '傳送中...',
      resetButton: '重設密碼',
      resetting: '重設中...',
      cancelButton: '取消'
    },

    // 驗證和錯誤訊息
    validation: {
      emailRequired: '請輸入電子郵件地址',
      emailInvalid: '請輸入有效的電子郵件地址',
      passwordRequired: '請輸入密碼',
      passwordMinLength: '密碼長度不能少於8位',
      confirmPasswordRequired: '請確認密碼',
      passwordMismatch: '兩次密碼輸入不一致',
      emailCodeRequired: '請輸入電子郵件驗證碼',
      agreeTermsRequired: '請先同意服務條款',
      captchaRequired: '請完成驗證碼驗證後再登入',
      emailPrefixRequired: '請輸入電子郵件使用者名稱',
      emailSuffixRequired: '請選擇電子郵件網域'
    },

    // 成功和錯誤訊息
    messages: {
      loginSuccess: '登入成功！正在跳轉...',
      registerSuccess: '註冊成功！正在跳轉到儀表板...',
      registerSuccessRedirect: '註冊成功！正在跳轉...',
      registerSuccessLogin: '註冊成功！請切換到登入標籤頁登入您的帳戶',
      resetPasswordSuccess: '密碼重設成功，請使用新密碼登入',
      emailCodeSent: '驗證碼已傳送到您的電子郵件，請注意查收！如果長時間未收到郵件，請檢查郵箱的垃圾箱是否存在該郵件。',
      emailCodeSending: '驗證碼正在傳送中，請稍候',
      emailCodeWait: '請等待 {seconds} 秒後再重新傳送',
      emailNotRegistered: '該電子郵件未註冊，請檢查電子郵件地址或前往註冊',
      emailCodeIncorrect: '電子郵件驗證碼錯誤，請重新輸入',
      emailSuffixNotAllowed: '該電子郵件後綴不在允許的白名單中',
      resetPasswordFailed: '重設密碼失敗，請稍後重試',
      loginFailed: '登入失敗，請檢查您的帳戶資訊',
      emailOrPasswordError: '電子郵件或密碼錯誤',
      passwordAttemptsExceeded: '密碼錯誤次數過多，請 60 分鐘後再試',
      registerFailed: '註冊失敗，請稍後重試',
      networkError: '網路連線失敗，請檢查網路後重試',
      fillCompleteInfo: '請填寫完整的登入資訊',
      completeCaptcha: '請完成驗證碼驗證後再註冊',
      // 新增的後端錯誤訊息
      sendingFrequently: '發送過於頻繁，請稍後重試',
      invalidCodeIncorrect: '驗證碼無效',
      emailCodeCannotBeEmpty: '電子郵件驗證碼不能為空',
      gmailAliasNotSupported: '不支援Gmail別名',
      registrationClosed: '註冊已關閉',
      invitationCodeRequired: '必須使用邀請碼註冊',
      invalidInvitationCode: '無效的邀請碼',
      emailAlreadyExists: '電子郵件已存在',
      accountSuspended: '您的帳戶已被暫停',
      tokenError: '令牌錯誤',
      emailNotRegisteredInSystem: '該電子郵件未在系統中註冊',
      resetFailed: '重設失敗',
      resetFailedTryLater: '重設失敗，請稍後重試',
      // 補充更多後端錯誤消息
      userNotFound: '用戶不存在',
      invalidRequest: '無效請求',
      registerFrequently: '註冊過於頻繁，請稍後重試',
      ipLimitExceeded: 'IP註冊次數已達上限，請稍後重試',
      captchaVerifyFailed: '驗證碼驗證失敗',
      passwordTooSimple: '密碼過於簡單，請設置更複雜的密碼',
      // 發送驗證碼相關錯誤
      tooManyRequests: '請求過於頻繁，請稍後重試',
      emailIsRegistered: '該電子郵件已被註冊',
      emailCodeAlreadySent: '驗證碼已發送，請稍後再請求',
      invalidCaptchaType: '無效的驗證碼類型'
    },

    // 彈窗和對話框
    popup: {
      title: '提示',
      content: '',
      buttonText: '我知道了',
      knowButton: '我知道了'
    },

    // 服務條款
    terms: {
      title: '服務條款',
      agreeButton: '我已閱讀並同意',
      content: '服務條款內容'
    }
  },

  // Global Proxy 主題
  globalProxy: {
    navigation: {
      features: '功能特性',
      networkFeatures: '網路特性',
      dataStats: '資料統計',
      pricing: '套餐價格',
      support: '技術支援',
      getStarted: '立即註冊',
      userCenter: '使用者中心',
      login: '登入'
    },

    stats: {
      title: '服務資料統計',
      subtitle: '即時展示我們的服務規模和全球覆蓋能力，為您提供可靠的資料參考',
      users: '全球使用者',
      nodes: '服務節點',
      countries: '覆蓋國家',
      uptime: '服務可用性',
      globalCoverage: '全球服務覆蓋',
      serverCoverage: '我們的伺服器遍布全球 {count} 個國家和地區',
      nodeUnit: '節點'
    },

    progress: {
      loading: '載入中...',
      loadingProgress: '載入進度 {percentage}%'
    },

    pricing: {
      title: '選擇您的套餐',
      subtitle: '靈活的定價方案，滿足不同用戶需求，所有套餐均享受相同的高品質服務',
      popular: '最受歡迎',
      selectPlan: '選擇{name}',
      noPlansAvailable: '該類型暫無可用套餐',
      switchPlanType: '請切換到其他套餐類型查看',
      planTypes: {
        regular: '常規套餐',
        onetime: '不限時套餐'
      },
      defaultPlans: {
        basic: '基礎版',
        professional: '專業版',
        enterprise: '企業版'
      },
      contactService: '請聯繫客服',
      periods: {
        monthly: '月付',
        quarterly: '季付',
        halfYearly: '半年付',
        yearly: '年付',
        onetime: '一次性',
        price: '價格'
      },

      description: {
        traffic: '流量',
        devices: '設備',
        unlimited: '無限',
        unlimitedSpeed: '無限速'
      }
    },

    support: {
      title: '技術支援',
      subtitle: '專業的技術團隊為您提供7x24小時全天候支援，確保您的網路連接始終穩定可靠',
      onlineChat: {
        title: '線上客服',
        description: '即時線上客服支援，快速回應您的問題和需求',
        button: '開始對話'
      },
      ticketSystem: {
        title: '工單系統',
        description: '提交技術工單，專業工程師為您提供詳細解決方案',
        button: '提交工單'
      },
      knowledgeBase: {
        title: '知識庫',
        description: '豐富的使用教程和常見問題解答，幫助您快速上手',
        button: '查看文檔'
      },
      contact: {
        needMoreHelp: '需要更多幫助？',
        teamSupport: '我們的技術團隊隨時為您提供專業支援',
        onlineTime: '7x24小時線上'
      }
    },

    loading: {
      steps: {
        initNetwork: '初始化全球網路...',
        connectNodes: '連接伺服器節點...',
        optimizePath: '優化連接路徑...',
        loadResources: '載入串流資源...',
        ready: '準備就緒！'
      },
      fallback: '載入中...'
    },

    features: {
      title: '核心功能特性',
      subtitle: '專業級代理服務，為您提供安全、快速、穩定的全球網路連接體驗',
      streaming: {
        title: '專業串流',
        description: '專用串流伺服器，可隨時存取 Netflix、Disney+、Prime Video 等！'
      },
      superServer: {
        title: '超級伺服器',
        description: '連結速度高達 2Gbps 的專用 VPN 伺服器。'
      },
      tunnelRelay: {
        title: '隧道中繼',
        description: '智慧中繼技術：透過最佳化節點實現高速穩定的全球網路連接。'
      },
      ipv6Support: {
        title: 'IPv6 支援',
        description: '利用 IPv6 基礎設施提供卓越的網路效能。'
      },
      smartRouting: {
        title: '智慧路由',
        description: 'AI智慧選擇最佳路徑，自動最佳化網路連接品質。'
      },
      stableGaming: {
        title: '穩定的跨區域掛機',
        description: '跨區域遊戲可靠穩定的連接。'
      },
      multiDevice: {
        title: '多裝置支援',
        description: '同時支援多台裝置上利用我們的服務存取世界各地的網路。'
      },
      highSpeedDownload: {
        title: '高速下載',
        description: '專線網路加速，享受極速檔案下載體驗。'
      },
      tryNow: '立即註冊'
    },

    hero: {
      title1: '連接世界',
      title2: '解鎖無限',
      subtitle1: '全球高速代理服務，一鍵解鎖世界各地的串流內容',
      subtitle2: '安全、穩定、高速的網路體驗',
      getStarted: '立即開始',
      viewPlans: '查看套餐',
      scrollHint: '向上滑動',
      features: {
        highSpeed: '🚀 超高速連接',
        globalNodes: '🌍 全球節點',
        militaryEncryption: '🔒 軍用級加密',
        streamingUnlock: '📺 串流解鎖'
      }
    },

    networkFlow: {
      title: '全球網路加速',
      subtitle: '智慧路由演算法 · 毫秒級回應 · 全球覆蓋',
      encryptionInfo: '🔒 端到端隧道加密傳輸 · 資料安全保障 · 零日誌記錄',
      userDevice: '使用者裝置',
      transitServer: '中繼伺服器',
      tunnelServer: '隧道伺服器',
      servers: {
        us: '美國伺服器',
        eu: '歐洲伺服器',
        asia: '亞洲伺服器',
        oceania: '大洋洲伺服器'
      },
      encryption: '🔒 加密'
    }
  },
  dashboard: {
    overview: '概覽',
    statistics: '統計',
    recent: '最近',
    quickActions: '快速操作',
    // {{ AURA-X: Add - Dashboard優化新增翻譯鍵. Confirmed via zhi___(ID:DashboardI18nKeys). }}
    accountOverview: '帳戶概覽',
    accountOverviewDesc: '您的帳戶資訊和使用情況',
    quickStart: '快速開始',
    quickStartDesc: '下載客戶端並配置訂閱連結',
    infoCenter: '資訊中心',
    infoCenterDesc: '公告通知和流量使用情況',
    // 未支付訂單提醒
    unpaidOrders: {
      message: '您有',
      suffix: '個未支付訂單',
      totalAmount: '總金額',
      goPay: '去支付'
    },
    // 流量警告
    trafficAlert: {
      usageMessage: '目前已使用流量達',
      buyResetPackage: '購買流量重置包',
      renewExpiryMessage: '您的訂閱將在',
      renewNow: '立即續費'
    },
    // 卡片標題
    userInfo: '用戶資訊',
    myWallet: '我的錢包',
    subscriptionInfo: '訂閱資訊',
    serverStatus: '伺服器狀態',
    // 用戶資訊卡片
    userCard: {
      registered: '註冊',
      lastLogin: '最後登入',
      telegramBound: 'Telegram綁定',
      bound: '已綁定',
      notBound: '未綁定',
      vipUser: 'VIP用戶',
      normalUser: '普通用戶'
    },
    // 錢包卡片
    walletCard: {
      totalAssets: '總資產',
      accountBalance: '帳戶餘額',
      commissionBalance: '佣金餘額',
      recharge: '充值',
      rechargeTitle: '餘額充值',
      currentBalance: '當前餘額',
      giftCard: '禮品卡',
      giftCardTitle: '兌換禮品卡',
      giftCardPlaceholder: '請輸入禮品卡卡密',
      giftCardEmpty: '請輸入禮品卡卡密',
      giftCardSuccess: '禮品卡兌換成功',
      // {{ AURA-X: Add - 充值金額驗證提示. Confirmed via zhi___(ID:1736802500). }}
      // 充值模態框
      rechargeAmount: '充值金額',
      rechargeAmountPlaceholder: '請輸入充值金額',
      rechargeAmountEmpty: '請輸入有效的充值金額',
      quickAmount: '快捷金額',
      balanceAfterRecharge: '充值後餘額',
      cancel: '取消',
      confirmRecharge: '確認充值',
      recharging: '充值中...',
      rewardConfirmTitle: '充值優惠確認',
      rewardConfirmDescription: '本次充值命中了贈送活動，請確認後再繼續支付。',
      rewardRechargeAmount: '充值金額',
      rewardBonusAmount: '獎勵金額',
      rewardGetAmount: '預計到帳',
      rewardBalanceAfterPay: '支付成功後餘額',
      rewardFeeHint: '支付通道手續費以下一步實際選擇為準，不影響到帳餘額。',
      rewardBackToEdit: '返回修改',
      rewardReturningToEdit: '返回中...',
      rewardContinuePay: '繼續支付',
      rewardCancelFailed: '訂單取消失敗，請稍後到訂單列表中處理',
      // 禮品卡模態框
      giftCardCode: '禮品卡卡密',
      giftCardCodePlaceholder: '請輸入禮品卡卡密',
      giftCardCodeHint: '請輸入16位禮品卡卡密，不區分大小寫',
      giftCardTypeDescription: '禮品卡類型說明',
      giftCardTypes: {
        balance: '餘額',
        balanceDesc: '增加帳戶餘額',
        duration: '時長',
        durationDesc: '延長套餐有效期',
        traffic: '流量',
        trafficDesc: '增加可用流量',
        reset: '重置',
        resetDesc: '重置已用流量',
        plan: '套餐',
        planDesc: '激活指定套餐'
      },
      redeemNow: '立即兌換',
      redeeming: '兌換中...'
    },
    // 訂閱資訊卡片
    subscriptionCard: {
      permanent: '永久',
      expired: '已過期',
      valid: '有效',
      expiryTime: '到期時間',
      remainingDays: '剩餘天數',
      trafficReset: '流量重置',
      autoRenewal: '自動續費',
      enabled: '已開啟',
      disabled: '已關閉',
      days: '天'
    },
    // 伺服器狀態卡片
    serverCard: {
      availableNodes: '可用節點',
      availableServers: '可用節點',
      totalRegions: '覆蓋地區',
      regions: '個地區',
      updateTime: '更新時間'
    },
    // 客戶端下載
    clientDownload: {
      title: '客戶端下載',
      description: '選擇適合您設備的客戶端軟體',
      loading: '載入中...',
      retry: '重試',
      download: '下載',
      clients: '個客戶端',
      clientsFor: '客戶端',
      noClients: '暫無',
      noClientsFor: '客戶端',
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
      loadingClients: '正在載入客戶端資料...',
      fetchFailed: '獲取客戶端資料失敗',
      browserNotSupported: '瀏覽器不支援加密功能，無法解密客戶端資料',
      downloadNotConfigured: '下載連結未配置',
      tutorial: '使用教程',
      loadingTutorial: '正在載入教程內容...',
      noTutorialContent: '暫無教程內容',
      closeHint: '點擊外部區域或按 ESC 鍵關閉',
      close: '關閉',
      understood: '我知道了'
    },
    // {{ AURA-X: Modify - 簡化流量標籤文字,避免桌面端跳行. Confirmed via zhi___(). }}
    // 流量使用情況
    trafficUsage: {
      title: '流量使用情況',
      description: '即時監控您的流量消耗',
      loading: '載入中...',
      noData: '暫無流量資料',
      used: '已用',
      remaining: '剩餘',
      total: '總量',
      resetTraffic: '重置流量',
      newPeriod: '提前開啟流量週期',
      newPeriodShort: '提前開啟',
      newPeriodConfirmTitle: '確定提前開啟下一個流量週期？',
      newPeriodConfirmDescription: '目前流量已用盡。確認後將立即清除已使用流量，並扣除目前週期對應的訂閱時長。',
      newPeriodConfirmWarning: '此操作無法復原，扣除的訂閱時長不會退還。',
      newPeriodConfirmAction: '確認開啟',
      newPeriodProcessing: '開啟中...',
      newPeriodSuccess: '已開啟下一個流量週期',
      newPeriodFailed: '提前開啟流量週期失敗',
      status: {
        unknown: '未知',
        almostExhausted: '即將耗盡',
        highUsage: '使用較多',
        normalUsage: '正常使用',
        sufficient: '充足'
      },
      warning: {
        title: '流量使用提醒',
        message: '您已使用',
        percentage: '的流量配額，請注意合理使用以避免超額費用。'
      }
    },
    // 訂閱連結
    subscriptionLinks: {
      title: '訂閱連結',
      generalSubscription: '通用訂閱'
    },
    // 訂閱對話框
    subscriptionDialog: {
      copySubscriptionLink: '複製訂閱連結',
      scanQRCode: '掃描二維碼',
      scanQRCodeHint: '使用客戶端掃描二維碼快速匯入',
      importTo: '匯入到',
      importSteps: '匯入步驟',
      subscriptionLink: '訂閱連結',
      close: '關閉',
      copySuccess: '訂閱連結已複製到剪貼簿',
      copyFailed: '複製失敗，請手動複製',
      qrCodeFailed: '生成二維碼失敗',
      subscriptionNotFound: '訂閱連結不存在，請先購買套餐',
      unsupportedClientType: '不支援的客戶端類型',
      fetchSubscriptionFailed: '獲取訂閱資訊失敗'
    },
    // 客戶端設定
    clientConfigs: {
      general: {
        title: '通用訂閱',
        subtitle: '適用於大多數客戶端'
      },
      clashVerge: {
        title: 'Clash Verge',
        subtitle: '現代化的 Clash 客戶端'
      },
      shadowrocket: {
        title: 'Shadowrocket',
        subtitle: 'iOS 平台的代理客戶端'
      },
      v2ray: {
        title: 'V2RayN',
        subtitle: 'Windows 平台的 V2Ray 客戶端'
      },
      clashMeta: {
        title: 'ClashMeta',
        subtitle: 'Clash 的增強版本'
      },
      flclash: {
        title: 'FlClash',
        subtitle: '跨平台的 Clash 客戶端'
      },
      clashNyanpasu: {
        title: 'Clash Nyanpasu',
        subtitle: '美觀的 Clash 客戶端'
      },
      stash: {
        title: 'Stash',
        subtitle: 'iOS/macOS 平台的網路工具'
      },
      singbox: {
        title: 'SingBox',
        subtitle: '通用代理平台'
      },
      hiddify: {
        title: 'Hiddify',
        subtitle: '多協議代理客戶端'
      },
      quantumult: {
        title: 'QuantumultX',
        subtitle: 'iOS 平台的高級代理工具'
      },
      surge: {
        title: 'Surge',
        subtitle: 'macOS/iOS 平台的網路調試工具'
      },
      loon: {
        title: 'Loon',
        subtitle: 'iOS 平台的網路代理工具'
      }
    }
  },
  // 客服相關
  customerService: {
    title: '客服支援',
    online: '線上客服',
    offline: '客服離線',
    connecting: '連接中...',
    connected: '已連接',
    disconnected: '已斷開'
  },
  // 使用者相關
  user: {
    profile: '個人資料',
    account: '帳戶',
    subscription: '訂閱',
    billing: '帳單',
    security: '安全',
    preferences: '偏好設定'
  },
  // 訂閱相關
  subscription: {
    active: '活躍',
    expired: '已過期',
    pending: '待處理',
    cancelled: '已取消',
    plan: '方案',
    usage: '使用量',
    remaining: '剩餘',
    unlimited: '無限制'
  },
  // 伺服器相關
  server: {
    online: '線上',
    offline: '離線',
    maintenance: '維護中',
    location: '位置',
    latency: '延遲',
    load: '負載',
    status: '狀態'
  },
  // {{ AURA-X: Fix - 移除未使用的通用traffic词汇. Confirmed via zhi___(). }}
  // 支付相關
  payment: {
    // 基礎詞彙
    method: '支付方式',
    amount: '金額',
    status: '狀態',
    pending: '待支付',
    completed: '已完成',
    failed: '支付失敗',
    refunded: '已退款',
    history: '支付歷史',
    // PaymentSelector組件
    selector: {
      title: '選擇支付方式',
      selectMethod: '選擇支付方式',
      loading: '正在載入支付方式...',
      noMethods: '暫無可用的支付方式',
      contactAdmin: '請聯絡管理員',
      // 訂單資訊
      order: '訂單',
      period: '週期',
      originalPrice: '原價',
      couponDiscount: '優惠券折扣',
      usedBalance: '使用餘額',
      actualPayment: '實際支付',
      // 按鈕和狀態
      cancel: '取消',
      confirmPayment: '確認支付',
      processing: '處理中...',
      // 描述文字
      planPurchaseDesc: '選擇合適的支付方式完成套餐購買',
      orderPaymentDesc: '選擇合適的支付方式完成訂單支付',
      defaultDesc: '選擇合適的支付方式完成支付'
    },
    // 訊息提示
    messages: {
      paymentSuccess: '支付成功！',
      redirectingToApp: '正在跳轉到支付應用...',
      paymentFailed: '支付處理失敗，請重試',
      loadMethodsFailed: '獲取支付方式失敗'
    },
    // {{ AURA-X: Add - 支付成功模態框翻譯. Approval: zhi___(ID:1737000200). }}
    // 支付成功模態框
    successModal: {
      title: '購買成功',
      description: '恭喜您，訂單已支付成功！',
      orderInfo: '訂單資訊',
      planName: '套餐名稱',
      orderNumber: '訂單號',
      paymentAmount: '支付金額',
      viewOrders: '查看訂單',
      continueShopping: '繼續購買',
      close: '關閉'
    },
    // 支付方式名稱
    methods: {
      alipay: '支付寶',
      wechat: '微信支付',
      balance: '餘額支付',
      bank: '銀行卡',
      paypal: 'PayPal',
      stripe: 'Stripe',
      crypto: '加密貨幣'
    }
  },

  // 伺服器節點相關
  servers: {
    // 頁面標題
    title: '節點列表',
    description: '查看所有可用的伺服器節點',
    // 麵包屑
    breadcrumb: {
      management: '節點管理',
      list: '節點列表'
    },
    // 列表相關
    list: {
      title: '節點詳情',
      count: '共 {count} 個節點',
      search: {
        placeholder: '搜尋節點名稱或國家...',
        button: '搜尋'
      },
      filter: {
        allStatus: '全部狀態',
        online: '線上',
        offline: '離線'
      },
      loading: '正在載入節點資料...',
      empty: {
        title: '暫無節點資料',
        noMatch: '沒有找到匹配的節點',
        noServers: '系統中還沒有配置任何節點'
      }
    },
    // 表格標題
    table: {
      status: '狀態',
      name: '節點名稱',
      type: '類型',
      rate: '倍率',
      streaming: '串流解鎖',
      actions: '操作'
    },
    // 狀態
    status: {
      online: '線上',
      offline: '離線',
      unavailable: '不可用'
    },
    // 操作
    actions: {
      viewQRCode: '查看二維碼',
      viewDetails: '查看詳情',
      copy: '複製連結',
      close: '關閉'
    },
    // 二維碼對話框
    qrcode: {
      title: '節點二維碼',
      description: '掃描二維碼快速匯入，或複製連結',
      scanTitle: '掃描二維碼',
      copyLink: '複製連結',
      close: '關閉'
    },
    // 訊息提示
    messages: {
      loadFailed: '載入伺服器資料失敗',
      loadingPage: '正在載入節點列表頁面...',
      generateQRFailed: '生成節點二維碼失敗',
      copySuccess: '連結已複製到剪貼簿',
      copyFailed: '複製失敗，請手動複製'
    },
    // 世界地圖
    worldMap: {
      title: '全球節點分佈',
      loading: '正在載入世界地圖...',
      nodeCount: '節點數量',
      onlineStatus: '線上狀態',
      zoomIn: '放大',
      zoomOut: '縮小',
      reset: '重置'
    },
    // {{ AURA-X: Modify - 添加移動端文字. Confirmed via zhi___(). }}
    // 客服聯絡
    contactSupport: {
      title: '沒有合適的節點？',
      description: '點擊右側按鈕聯絡客服，我們將為您提供協助',
      descriptionMobile: '點擊下方按鈕聯絡客服，我們將為您提供協助',
      button: '聯絡客服',
      ticketCreated: '工單已建立，客服將盡快回覆'
    }
  },
  // 工單相關
  ticket: {
    create: '建立工單',
    title: '標題',
    content: '內容',
    priority: '優先級',
    status: '狀態',
    open: '開放',
    closed: '已關閉',
    pending: '待處理',
    resolved: '已解決',
    reply: '回覆',
    attachment: '附件'
  },
  // 訂單相關
  orders: {
    // 頁面標題
    title: '訂單管理',
    description: '查看和管理您的所有訂單',
    // 面包屑
    breadcrumb: {
      dashboard: '儀表板',
      orders: '訂單管理',
      orderList: '訂單列表'
    },
    // 狀態
    status: {
      pending: '待付款',
      processing: '開通中',
      cancelled: '已取消',
      completed: '已完成',
      discounted: '已折抵',
      unknown: '未知狀態'
    },
    // 類型
    type: {
      new: '新購',
      renew: '續費',
      upgrade: '升級',
      reset: '重置',
      recharge: '儲值',
      unknown: '未知'
    },
    // 操作
    actions: {
      view: '查看',
      pay: '付款',
      cancel: '取消',
      detail: '詳情',
      refresh: '重新整理'
    },
    // 表格
    table: {
      type: '類型',
      orderNumber: '訂單號',
      planInfo: '套餐資訊',
      amount: '金額',
      status: '狀態',
      createTime: '建立時間',
      actions: '操作'
    },
    // 訊息
    messages: {
      noOrders: '暫無訂單',
      noOrdersDesc: '您還沒有任何訂單記錄',
      loading: '載入訂單中...',
      loadFailed: '載入訂單列表失敗，請重新整理重試',
      paymentPrepFailed: '準備付款資訊失敗，請重試',
      cancelSuccess: '訂單已成功取消',
      cancelFailed: '取消訂單失敗，請重試',
      paymentSuccess: '付款成功！訂單已完成',
      paymentWaiting: '正在等待付款完成，請在付款頁面完成付款...',
      paymentTimeout: '付款狀態檢查逾時，請手動重新整理頁面確認付款結果',
      paymentCheckFailed: '檢查付款狀態失敗',
      orderCancelled: '訂單已取消',
      orderStatusUnknown: '訂單狀態未知',
      totalOrders: '共 {count} 筆訂單'
    },
    // 篩選
    filters: {
      all: '全部',
      pending: '待付款',
      processing: '開通中',
      cancelled: '已取消',
      completed: '已完成',
      discounted: '已折抵'
    },
    // 金額相關
    amount: {
      discount: '優惠',
      balance: '餘額',
      recharge: '餘額儲值',
      accountRecharge: '帳戶儲值',
      unknownPlan: '未知套餐'
    },
    // 訂單詳情
    detail: {
      basicInfo: '基本資訊',
      rechargeInfo: '儲值資訊',
      planInfo: '套餐資訊',
      rechargeType: '儲值類型',
      period: '週期',
      rechargeAmount: '儲值金額',
      rechargeDesc: '儲值說明',
      rechargeDescText: '儲值到帳戶餘額，可用於購買套餐',
      trafficQuota: '流量配額',
      deviceLimit: '設備限制',
      unlimited: '無限制',
      devices: '台',
      costBreakdown: '費用明細',
      planCost: '套餐費用',
      discountAmount: '優惠金額',
      balancePayment: '餘額支付',
      handlingFee: '手續費',
      surplusValue: '剩餘價值',
      refundAmount: '已退款',
      finalAmount: '實付金額',
      payNow: '立即付款'
    }
  },
  // 邀請相關
  invite: {
    // 頁面標題
    title: '邀請推廣',
    description: '邀請好友註冊，獲得豐厚佣金獎勵',
    // 麵包屑
    breadcrumb: {
      dashboard: '儀表板',
      invite: '邀請推廣',
      management: '推廣管理'
    },
    // 功能禁用
    disabled: {
      title: '功能暫不可用',
      description: '邀請推廣功能目前已被管理員禁用，如有疑問請聯絡客服。',
      backToDashboard: '返回儀表板'
    },
    // 統計卡片
    stats: {
      inviteUsers: '邀請用戶數',
      validUsers: '有效用戶 {count} 人',
      commissionBalance: '佣金餘額',
      availableForTransfer: '可用於劃轉或提現',
      totalCommission: '累計佣金',
      totalEarnings: '歷史總收益',
      commissionRate: '佣金比例',
      orderCommissionRate: '每筆訂單佣金比例'
    },
    // 邀請碼管理
    codeManagement: {
      title: '邀請碼管理',
      description: '產生和管理您的邀請碼，分享給好友註冊',
      generate: '產生邀請碼',
      generating: '產生中...',
      noCodesYet: '暫無邀請碼，點擊上方按鈕產生',
      noCodesDesc: '暫無邀請碼',
      status: {
        normal: '正常',
        disabled: '已禁用'
      },
      actions: {
        copyLink: '複製連結',
        copy: '複製',
        qrCode: '二維碼',
        code: '碼',
        clickToCopy: '點擊複製'
      },
      info: {
        visits: '訪問量',
        createTime: '建立時間',
        status: '狀態'
      }
    },
    // 佣金操作
    commission: {
      transfer: {
        title: '佣金劃轉',
        description: '將佣金餘額劃轉到帳戶餘額',
        availableAmount: '可劃轉金額：',
        transferToBalance: '劃轉到餘額'
      },
      withdraw: {
        title: '佣金提現',
        description: '申請將佣金提現到指定帳戶',
        availableAmount: '可提現金額：',
        applyWithdraw: '申請提現'
      }
    },
    // 佣金記錄
    records: {
      title: '佣金發放記錄',
      description: '查看您的佣金收入明細',
      commissionType: '邀請佣金',
      noRecords: '暫無佣金記錄',
      noRecordsDesc: '邀請用戶註冊後將獲得佣金'
    },
    // 確認對話框
    transferConfirm: {
      title: '確認佣金劃轉',
      description: '請確認您的劃轉資訊，此操作不可撤銷',
      transferAmount: '劃轉金額',
      direction: '劃轉方向：',
      directionText: '佣金餘額 → 帳戶餘額',
      arrivalTime: '到帳時間：',
      immediate: '立即到帳',
      importantNotice: '重要提示',
      notices: {
        irreversible: '• 劃轉操作完成後不可撤銷',
        immediateTransfer: '• 資金將立即轉入您的帳戶餘額',
        recordGenerated: '• 系統將自動產生劃轉記錄'
      },
      cancel: '取消',
      confirm: '確認劃轉'
    },
    // 劃轉模態框
    transferModal: {
      title: '佣金劃轉',
      description: '將佣金餘額劃轉到帳戶餘額，可用於購買套餐',
      commissionBalance: '佣金餘額：',
      accountBalance: '帳戶餘額：',
      transferAmount: '劃轉金額',
      transferAmountPlaceholder: '請輸入劃轉金額',
      minAmount: '最小金額：¥0.01',
      maxAmount: '最大金額：¥{amount}',
      quickSelect: '快捷選擇',
      all: '全部',
      tips: {
        title: '提示',
        description: '劃轉後的金額將立即到帳，可用於購買套餐或其他消費。'
      },
      insufficientBalance: {
        title: '餘額不足',
        description: '您目前的佣金餘額為0，無法進行劃轉。請先透過邀請好友獲得佣金。'
      },
      cancel: '取消',
      transferring: '劃轉中...',
      confirmTransfer: '確認劃轉',
      errors: {
        invalidAmount: '請輸入有效的劃轉金額',
        exceedsBalance: '劃轉金額不能超過可用餘額 ¥{amount}'
      }
    },
    // 提現模態框
    withdrawModal: {
      title: '申請提現',
      description: '請填寫提現資訊，我們將在1-3個工作日內處理您的申請',
      unavailable: {
        title: '提現功能暫未開放',
        description: '請聯絡管理員了解詳情'
      },
      withdrawMethod: '提現方式',
      withdrawMethodPlaceholder: '請選擇提現方式',
      withdrawAccount: '提現帳號',
      withdrawAccountPlaceholder: '請輸入提現帳號',
      accountTip: '請確保帳號資訊準確，提現後無法修改',
      cancel: '取消',
      submitting: '提交中...',
      submitApplication: '提交申請'
    },
    // 二維碼模態框
    qrCodeModal: {
      title: '邀請二維碼',
      description: '掃描二維碼或分享連結邀請好友註冊',
      inviteCode: '邀請碼',
      generating: '產生中...',
      generateFailed: '產生失敗',
      regenerate: '重新產生',
      qrCodeAlt: '邀請二維碼',
      copyInviteLink: '複製邀請連結',
      instructions: {
        title: '使用說明',
        point1: '• 好友透過此連結或二維碼註冊即可綁定邀請關係',
        point2: '• 好友成功付費後您將獲得相應佣金獎勵',
        point3: '• 二維碼長期有效，可儲存後重複使用'
      },
      close: '關閉',
      copySuccess: '邀請連結複製成功',
      copyFailed: '複製失敗'
    },
    // {{ AURA-X: Fix - 添加缺失的messages字段以匹配类型定义. Confirmed via zhi___(). }}
    // 操作消息
    messages: {
      transferSuccess: '佣金劃轉成功',
      transferFailed: '佣金劃轉失敗',
      withdrawSuccess: '提現申請提交成功',
      withdrawFailed: '提現申請提交失敗',
      // Composable中的消息
      loadDataFailed: '載入邀請數據失敗，請檢查網絡連接',
      loadRecordsFailed: '載入邀請記錄失敗，請檢查網絡連接',
      generateCodeSuccess: '邀請碼生成成功',
      generateCodeFailed: '邀請碼生成失敗',
      generateCodeNetworkFailed: '邀請碼生成失敗，請檢查網絡連接',
      copySuccess: '複製成功',
      copyFailed: '複製失敗',
      shareToWeChatInfo: '請複製連結手動分享到微信',
      noInviteCode: '沒有可用的邀請碼',
      transferSuccessAmount: '成功劃轉 ¥{amount} 到賬戶餘額',
      commissionInsufficient: '佣金餘額不足',
      transferRetry: '劃轉失敗，請稍後重試',
      userNotExist: '用戶不存在',
      transferNetworkFailed: '劃轉失敗，請檢查網絡連接',
      withdrawTicketSuccess: '提現工單已創建，請在工單系統中查看處理進度',
      withdrawNotSupported: '提現功能暫不支持',
      withdrawMethodUnsupported: '不支持的提現方式',
      withdrawMinimumNotMet: '未達到最低提現金額要求',
      withdrawNetworkFailed: '提現申請失敗，請檢查網絡連接'
    },
    // 基礎字段
    code: '邀請碼',
    link: '邀請連結',
    share: '分享',
    referrals: '推薦人數',
    earnings: '收益'
  },
  // 流量統計相關
  trafficStats: {
    // 頁面標題
    title: '流量統計',
    description: '查看流量使用詳情和歷史記錄',
    // 麵包屑
    breadcrumb: {
      dashboard: '儀表板',
      traffic: '流量統計',
      records: '使用記錄'
    },
    // 功能禁用
    disabled: {
      title: '功能暫不可用',
      message: '流量明細功能目前已被管理員禁用，如有疑問請聯絡客服。',
      backToDashboard: '返回儀表板'
    },
    // 統計卡片
    stats: {
      todayTraffic: '今日流量',
      monthTraffic: '本月流量',
      remainingTraffic: '剩餘流量',
      totalTraffic: '總流量'
    },
    // 圖表
    chart: {
      title: '流量使用趨勢',
      description: '最近30天的流量使用情況 · 顯示每日上傳和下載流量',
      totalData: '共{days}天資料，總計{total} GB',
      upload: '上傳',
      download: '下載',
      yAxisUnit: 'GB'
    },
    // 表格
    table: {
      title: '流量使用明細',
      headers: {
        recordTime: '記錄時間',
        actualUpload: '實際上行',
        actualDownload: '實際下行',
        billedTraffic: '扣費流量',
        trafficRate: '流量倍率'
      },
      loading: '載入中...',
      noData: '暫無流量記錄',
      showingRecords: '顯示 {count} 條記錄',
      previousPage: '上一頁',
      nextPage: '下一頁'
    },
    // 訊息
    messages: {
      loadStatsFailed: '載入統計資料失敗',
      loadDataFailed: '載入流量明細失敗',
      refreshSuccess: '資料重新整理成功',
      refreshFailed: '重新整理資料失敗'
    },
    // 工具提示
    tooltip: {
      total: '總計',
      trafficDetails: '流量詳情',
      dataDetails: '資料詳情',
      dateFormat: '{year}年{month}月{day}日'
    },
    // 操作按鈕
    actions: {
      refreshData: '重新整理資料'
    }
  },
  // 簽到相關
  checkin: {
    title: '每日簽到',
    button: '簽到',
    success: '簽到成功',
    already: '今日已簽到',
    reward: '獎勵',
    consecutive: '連續簽到',
    days: '天'
  },
  // 通知相關
  notification: {
    title: '通知',
    mark_read: '標記為已讀',
    mark_all_read: '全部標記為已讀',
    no_notifications: '暫無通知',
    system: '系統通知',
    payment: '支付通知',
    service: '服務通知'
  },
  // 錯誤訊息
  error: {
    network: '網路連接錯誤',
    server: '伺服器錯誤',
    unauthorized: '未授權存取',
    forbidden: '存取被禁止',
    not_found: '頁面未找到',
    validation: '資料驗證失敗',
    unknown: '未知錯誤',
    logout: '登出失敗，請稍後重試'
  },
  // 側邊欄
  sidebar: {
    groups: {
      overview: '概覽',
      services: '服務管理',
      commerce: '交易中心',
      support: '支援服務',
      account: '帳號設定',
      custom: '自訂選單'
    },
    menu: {
      dashboard: '儀表板',
      plans: '訂閱方案',
      servers: '節點列表',
      orders: '訂單管理',
      traffic: '流量統計',
      invite: '邀請推廣',
      tickets: '工單系統',
      documents: '使用文件',
      profile: '個人資料'
    }
  },
  // 成功訊息
  success: {
    saved: '儲存成功',
    updated: '更新成功',
    deleted: '刪除成功',
    created: '建立成功',
    sent: '發送成功',
    copied: '複製成功',
    logout: '登出成功'
  },
  plans: {
    // 頁面標題和描述
    title: '選擇適合您的套餐',
    subtitle: '靈活的定價方案，滿足不同需求',
    selectPlan: '選擇套餐',
    recommended: '推薦套餐',
    // 套餐類型
    planTypes: {
      regular: '常規套餐',
      onetime: '不限時套餐',
      regularShort: '常規',
      onetimeShort: '不限時'
    },
    // 套餐資訊
    planInfo: {
      devices: '裝置數量',
      speed: '網路速度',
      unlimited: '無限制',
      unlimitedSpeed: '無限速',
      traffic: '流量',
      features: '套餐特性'
    },
    // 購買相關
    purchase: {
      buyNow: '立即購買',
      freeGet: '免費獲取',
      selectPeriod: '選擇購買週期',
      originalPrice: '原價',
      finalPrice: '實付',
      discount: '優惠',
      couponCode: '優惠券代碼',
      applyCoupon: '套用優惠券',
      removeCoupon: '移除優惠券',
      confirmPurchase: '確認購買',
      processing: '處理中...',
      ownedPlan: '已擁有該套餐',
      renewPlan: '續費套餐',
      repurchase: '重新購買'
    },
    // 模態框
    modals: {
      purchaseTitle: '購買套餐',
      purchaseDescription: '選擇購買週期和優惠券，確認訂單資訊',
      warningTitle: '購買套餐提醒',
      warningDescription: '您目前已有其他套餐，購買新套餐前請確認相關資訊',
      importantNotice: '重要提醒',
      planComparison: '套餐對比',
      currentPlan: '目前套餐',
      newPlan: '新套餐',
      inUse: '使用中',
      switchTo: '切換到',
      aboutToPurchase: '即將購買',
      traffic: '流量',
      devices: '裝置',
      price: '價格',
      unlimited: '無限制',
      cancelPurchase: '取消購買',
      planName: '套餐名稱：',
      purchasePeriod: '購買週期：',
      planPrice: '套餐價格：',
      coupon: '優惠券：',
      finalAmount: '實付金額：',
      couponOptional: '優惠券（可選）',
      couponPlaceholder: '請輸入優惠券代碼',
      apply: '應用',
      applied: '已應用',
      couponAmount: '優惠金額：',
      originalPrice: '原價',
      discount: '優惠',
      finalAmountLabel: '實付金額',
      orderConfirmationTitle: '確認訂單優惠',
      orderConfirmationDescription: '請確認後端計算的訂單金額，再繼續支付。',
      orderConfirmationCancel: '取消訂單',
      orderConfirmationConfirm: '確認並繼續支付',
      subscriptionDeduction: '套餐折抵',
      balanceRefund: '折抵餘額退回',
      cancel: '取消',
      creatingOrder: '正在建立訂單...',
      freeGet: '免費獲取',
      confirmPurchase: '確認購買'
    },
    // 狀態和提示
    status: {
      noPlansAvailable: '該類型暫無可用套餐',
      soldOut: '已售罄',
      currentPlan: '目前套餐',
      cannotPurchase: '無法購買',
      purchaseRestriction: '購買限制',
      popular: '熱門'
    },
    // 警告資訊
    warnings: {
      trafficReset: '購買其他套餐將會重置您目前的流量使用情況',
      trafficResetDetails: '並立即生效新的套餐配置：',
      unusedTrafficCleared: '目前未使用的流量將會被清零',
      newPlanEffective: '新套餐的流量配額將立即生效',
      deviceSpeedLimits: '裝置限制和速度限制將按新套餐執行',
      downgradeCaution: '如果是降級套餐，請確認您的使用需求',
      purchaseAdvice: '建議在月初或流量即將用完時購買新套餐，以避免浪費。',
      mobileWarningText: '您目前已有有效套餐，購買新套餐將會：',
      immediateReplace: '立即替換目前套餐',
      clearRemaining: '目前套餐剩餘時間和流量將被清空',
      newPlanTakeEffect: '新套餐將立即生效',
      purchaseInfo: '購買資訊'
    },
    // 載入狀態
    loading: {
      loadingPlans: '載入套餐清單中...'
    },
    // 訂閱週期
    periods: {
      monthly: '月',
      quarterly: '季',
      halfYearly: '半年',
      yearly: '年',
      twoYearly: '兩年',
      threeYearly: '三年',
      onetime: '一次性',
      month: '月付',
      quarter: '季付',
      halfYear: '半年付',
      year: '年付',
      twoYear: '兩年付',
      threeYear: '三年付',
      onetimePay: '一次性',
      reset: '重置包'
    }
  },
  // {{ AURA-X: Add - 工單系統繁體中文翻譯. Confirmed via zhi___(ID:1737032800). }}
  tickets: {
    // 頁面標題和描述
    title: '工單系統',
    description: '提交問題回饋，獲得技術支援',
    breadcrumb: {
      tickets: '工單系統',
      myTickets: '我的工單'
    },
    // 按鈕和操作
    actions: {
      refresh: '重新整理',
      create: '建立工單',
      createFirst: '建立第一個工單',
      view: '查看',
      close: '關閉',
      reply: '回覆',
      submit: '提交',
      submitting: '提交中...',
      cancel: '取消'
    },
    // 卡片和列表
    list: {
      title: '我的工單',
      description: '查看和管理您提交的工單',
      noTickets: '暫無工單',
      noTicketsDesc: '您還沒有提交過工單',
      loading: '載入中...'
    },
    // 工單狀態
    status: {
      open: '開啟',
      closed: '已關閉',
      pending: '待處理',
      replied: '已回覆',
      waitingReply: '等待回覆'
    },
    // 優先級
    priority: {
      low: '低',
      medium: '中',
      high: '高',
      lowDesc: '低 - 一般問題',
      mediumDesc: '中 - 影響使用',
      highDesc: '高 - 緊急問題'
    },
    // {{ AURA-X: Modify - 修改提示文字，去掉截圖相關內容. Confirmed via zhi___(). }}
    // 建立工單模態框
    createModal: {
      title: '建立工單',
      description: '請詳細描述您遇到的問題，我們會盡快為您處理',
      subject: '工單主題',
      subjectPlaceholder: '請簡要描述問題',
      priority: '優先級',
      priorityPlaceholder: '選擇優先級',
      message: '問題描述',
      messagePlaceholder: '請詳細描述您遇到的問題，包括具體的錯誤資訊、操作步驟等',
      alertTitle: '提示',
      alertDescription: '為了更快解決問題，請提供詳細的問題描述',
      creating: '正在建立工單...'
    },
    // 工單詳情模態框
    detailModal: {
      title: '工單詳情',
      loading: '載入中...',
      loadingContent: '工單內容載入中...',
      noMessages: '暫無訊息',
      addReply: '新增回覆',
      replyPlaceholder: '請輸入您的回覆...',
      replying: '發送中...',
      sendReply: '發送回覆',
      closedNotice: '工單已關閉，無法繼續回覆',
      closeButton: '關閉'
    },
    // Toast訊息
    messages: {
      createSuccess: '工單建立成功',
      createFailed: '工單建立失敗',
      closeSuccess: '工單關閉成功',
      closeFailed: '工單關閉失敗',
      replySuccess: '回覆發送成功',
      replyFailed: '回覆發送失敗',
      loadFailed: '工單載入失敗',
      networkError: '網路錯誤，請稍後重試'
    }
  },

  // {{ AURA-X: Add - Documents頁面多語言支援. Confirmed via zhi___(ID:1737032800). }}
  // 文件頁面
  documents: {
    // 頁面標題和描述
    title: '使用文件',
    description: '詳細的使用指南和常見問題解答',

    // 麵包屑導航
    breadcrumb: {
      dashboard: '儀表板',
      documents: '使用文件',
      documentList: '文件清單'
    },

    // 操作按鈕
    actions: {
      refresh: '重新整理',
      reload: '重新載入',
      viewDocument: '檢視文件'
    },

    // 分類篩選
    categories: {
      all: '全部'
    },

    // 文件清單
    list: {
      noDocuments: '暫無文件',
      noDocumentsDesc: '管理員尚未建立任何文件',
      updatedAt: '更新時間',
      loadingContent: '正在載入文件內容...',
      noContent: '暫無內容',
      clickToView: '點擊檢視詳細內容'
    },

    // 錯誤狀態
    error: {
      loadFailed: '載入失敗',
      loadDocumentsFailed: '載入文件失敗',
      getDocumentDetailFailed: '取得文件詳情失敗'
    },

    // 載入狀態
    loading: {
      loadingDocuments: '載入文件清單中...'
    }
  },

  // {{ AURA-X: Add - Profile頁面多語言支援. Confirmed via zhi___(ID:1737032800). }}
  // 個人資料頁面
  profile: {
    // 頁面標題和描述
    title: '個人資料',
    description: '管理您的帳戶設定和偏好',

    // 麵包屑導航
    breadcrumb: {
      dashboard: '儀表板',
      profile: '個人資料',
      accountSettings: '帳戶設定'
    },

    // 安全設定
    security: {
      title: '安全設定',
      description: '修改密碼和安全選項',
      currentPassword: '目前密碼',
      newPassword: '新密碼',
      confirmPassword: '確認密碼',
      currentPasswordPlaceholder: '請輸入目前密碼',
      newPasswordPlaceholder: '請輸入新密碼',
      confirmPasswordPlaceholder: '請再次輸入新密碼',
      updatePassword: '更新密碼',
      updating: '更新中...'
    },

    // 通知設定
    notifications: {
      title: '通知設定',
      description: '設定郵件提醒和通知偏好',
      expireReminder: '到期郵件提醒',
      expireReminderDesc: '開啟後，服務到期前24小時會發送郵件提醒',
      trafficReminder: '流量郵件提醒',
      trafficReminderDesc: '開啟後，流量使用達到80%時會發送郵件提醒'
    },

    // 訂閱管理
    subscription: {
      title: '訂閱管理',
      description: '管理您的訂閱連結和安全設定',
      resetTitle: '重設訂閱連結',
      resetDescription: '重設後原有的訂閱連結將失效，請及時更新客戶端設定。',
      resetButton: '重設訂閱連結',
      resetting: '重設中...'
    },

    // 訊息提示
    messages: {
      passwordUpdated: '密碼修改成功，即將跳轉到登入頁面',
      passwordUpdateFailed: '密碼修改失敗',
      expireReminderEnabled: '到期郵件提醒已開啟',
      expireReminderDisabled: '到期郵件提醒已關閉',
      trafficReminderEnabled: '流量郵件提醒已開啟',
      trafficReminderDisabled: '流量郵件提醒已關閉',
      notificationUpdateFailed: '設定通知失敗',
      subscriptionReset: '訂閱連結已重設，請及時更新客戶端設定',
      subscriptionResetFailed: '重設訂閱連結失敗'
    },

    // 表單驗證
    validation: {
      currentPasswordRequired: '請輸入目前密碼',
      newPasswordRequired: '請輸入新密碼',
      passwordMinLength: '密碼長度不能少於6位',
      confirmPasswordRequired: '請確認新密碼',
      passwordMismatch: '兩次輸入的密碼不一致'
    },

    // 載入狀態
    loading: {
      loadingProfile: '載入個人資料中...'
    }
  },

  // Cool 主題
  cool: {
    navigation: {
      features: '特性',
      pricing: '價格',
      support: '支援',
      register: '註冊',
      login: '登入',
      userCenter: '用戶中心'
    },

    hero: {
      subtitle: '科學上網暢通無阻、科學遊戲加速響應',
      getStarted: '開始使用'
    },

    features: {
      service: {
        title: '服務',
        description: '致力於為用戶提供高速穩定的高性價比網路中繼服務'
      },
      portable: {
        title: '便攜設置',
        description: '借助第三方客戶端，可在手機、電腦、路由器、遊戲機、電視盒子中使用'
      },
      tutorial: {
        title: '教程',
        description: '我們用心設計教程，詳細解說每一步配置，即使是零基礎小白用戶也可以無憂使用只需下載軟體、複製貼上，即可享用最優的定制服務'
      },
      stable: {
        title: '穩定',
        description: '我們將嚴格遵守用戶隱私保護法，在傳輸過程中使用最強的加密方式，致力於保護每一位用戶的隱私，穩定運營是我們團隊一直以來的追求'
      }
    },

    services: {
      title: '為你 量身定制 的服務',
      subtitle: '可靠的基礎設施，並能提供您喜愛的諸多功能',
      highSpeed: '高速穩定',
      portableSetup: '便攜設置',
      costSaving: '節省成本',
      globalConnect: '全球互聯',
      carrierFriendly: '運營商友好',
      multiAppCompatible: '多應用兼容'
    },

    pricing: {
      title: '選擇適合您的套餐',
      subtitle: '靈活的價格方案，滿足個人用戶和企業客戶的不同需求',
      recommended: '推薦',
      prepaidNotice: '所有套餐均為預付費服務，購買後立即生效並開始計費',
      enterpriseNotice: '企業用戶可聯繫我們獲取定制化解決方案和批量優惠',
      planTypes: {
        regular: '常規套餐',
        onetime: '一次性套餐'
      },
      periods: {
        monthly: '月',
        quarterly: '季',
        halfYearly: '半年',
        yearly: '年',
        onetime: '一次性',
        price: '價格'
      },
      description: {
        traffic: '流量',
        devices: '設備',
        unlimited: '無限',
        unlimitedSpeed: '無限速'
      },
      units: {
        gb: 'GB',
        tb: 'TB',
        mbps: 'Mbps',
        device: '設備',
        devices: '設備'
      },
      selectPlan: '選擇套餐'
    },

    footer: {
      description: '為您提供專業的網路加速解決方案，讓您暢享無界網路體驗。',
      commitment: '我們致力於為全球用戶提供安全、穩定、高速的網路服務。',
      services: {
        title: '服務',
        networkAcceleration: '網路加速',
        privacyProtection: '隱私保護',
        enterpriseSolution: '企業解決方案',
        technicalSupport: '技術支援'
      },
      support: {
        title: '支援',
        helpCenter: '幫助中心',
        tutorials: '使用教程',
        faq: '常見問題'
      },
      legal: {
        title: '法律',
        userAgreement: '用戶協議',
        privacyPolicy: '隱私政策',
        refundPolicy: '退款政策',
        disclaimer: '免責聲明'
      }
    }
  },

  // Jobfolio 主題
  jobfolio: {
    navigation: {
      features: '功能特色',
      pricing: '套餐價格',
      about: '關於我們',
      contact: '聯絡我們',
      login: '登入',
      getStarted: '立即體驗'
    },

    hero: {
      badge: '高速穩定網路',
      title: {
        speed: '極速網路',
        enjoy: '暢享',
        freedom: '自由'
      },
      subtitle: '連接全球優質節點，體驗極速穩定的網路服務',
      getStarted: '立即開始'
    },

    features: {
      title: '功能特色',
      subtitle: '為您提供最優質的網路服務體驗，連接世界每一個角落',
      items: {
        speed: {
          title: '極速連接',
          description: '全球優質節點，智慧路由優化，為您提供毫秒級的網路響應速度。'
        },
        security: {
          title: '安全可靠',
          description: '軍用級加密技術，多重安全防護，確保您的網路資料安全無憂。'
        },
        global: {
          title: '全球覆蓋',
          description: '遍布全球的伺服器節點，無論您身在何處都能享受穩定的網路服務。'
        },
        multiDevice: {
          title: '多端支援',
          description: '支援Windows、Mac、iOS、Android等多種裝置，一鍵連接，隨時隨地暢享網路。'
        },
        smartOptimization: {
          title: '智慧優化',
          description: 'AI智慧路由演算法，自動選擇最優線路，確保網路連接始終保持最佳狀態。'
        },
        support247: {
          title: '24/7 支援',
          description: '專業技術團隊全天候線上支援，隨時為您解決使用過程中的任何問題。'
        }
      }
    },

    pricing: {
      title: '套餐價格',
      subtitle: '選擇最適合您的套餐，享受專業的網路服務',
      loading: '正在載入套餐資訊...',
      error: '載入套餐資訊失敗',
      mostPopular: '最受歡迎',
      selectPlan: '選擇套餐',
      free: '免費',
      monthly: '月付',
      quarterly: '季付',
      halfYearly: '半年付',
      yearly: '年付',
      onetime: '一次性',
      contactService: '請聯絡客服'
    },

    about: {
      title: '關於我們',
      subtitle: '我們致力於為全球用戶提供最優質的網路服務，讓每個人都能自由地存取網際網路。',
      items: {
        professionalTeam: {
          title: '專業團隊',
          description: '擁有多年網路技術經驗的專業團隊，為您提供可靠的技術保障。'
        },
        globalService: {
          title: '全球服務',
          description: '在全球多個國家和地區部署伺服器，為用戶提供就近接入服務。'
        },
        userFirst: {
          title: '用戶至上',
          description: '始終將用戶體驗放在首位，不斷優化服務品質和用戶滿意度。'
        }
      },
      stats: {
        globalNodes: '全球節點',
        serviceCountries: '服務國家',
        activeUsers: '活躍用戶',
        technicalSupport: '技術支援'
      }
    },

    contact: {
      title: '聯絡我們',
      subtitle: '有任何問題或建議？我們隨時為您提供協助',
      methods: {
        ticket: {
          title: '工單支援',
          description: '提交工單獲得專業技術支援'
        },
        onlineService: {
          title: '線上客服',
          description: '7x24小時線上服務'
        },
        telegram: {
          title: 'TG群組',
          description: '加入官方Telegram群組'
        }
      },
      cta: {
        title: '立即開始您的網路之旅',
        subtitle: '加入我們，體驗極速穩定的網路服務',
        button: '立即體驗'
      }
    },

    footer: {
      description: '專業的網路服務提供商，致力於為全球用戶提供安全、穩定、高速的網路連接服務。',
      copyright: '保留所有權利。',
      sections: {
        products: {
          title: '產品',
          features: '功能特色',
          pricing: '套餐價格',
          clientDownload: '客戶端下載',
          tutorials: '使用教程'
        },
        support: {
          title: '支援',
          contact: '聯絡我們',
          helpCenter: '幫助中心',
          terms: '服務條款',
          privacy: '隱私政策'
        }
      }
    }
  },

  // Zujike主題翻譯
  zujike: {
    common: {
      scrollTip: '向下滾動'
    },
    navigation: {
      home: '首頁',
      userCenter: '用戶中心',
      login: '登入'
    },
    hero: {
      title: {
        line1: {
          prefix: '',
          highlight: '七號',
          suffix: '星球'
        },
        line2: '穩定，從這裡開始'
      },
      startButton: '開始使用'
    },
    techFeatures: {
      title: '技術優勢',
      eyebrow: '連線能力',
      headline: {
        lead: '托住每一次連線的',
        accent: '六項能力'
      },
      subtitle: '節點就近接入，頻寬留有餘量，分流和故障切換在背景完成。你要做的，只是連上。',
      items: {
        nodes: {
          index: '01',
          metric: 'Global',
          unit: '多地區',
          title: '精選星軌節點',
          description: '骨幹節點按地區嚴選，就近接入、少繞路，跨境時自己找最近的星。'
        },
        backbone: {
          index: '02',
          metric: '1000',
          unit: 'Mbps',
          title: '企業級骨幹頻寬',
          description: '國際專線搭配企業級出口，晚高峰也不輕易掉速。瀏覽、會議和高畫質播放都留有餘量。'
        },
        routing: {
          index: '03',
          metric: 'Auto',
          unit: '分流',
          title: '智慧分流優選',
          description: '國內直連、海外自動加速。少一次切換，也少一次中斷。'
        },
        probe: {
          index: '04',
          metric: 'Live',
          unit: '巡檢',
          title: '即時健康巡檢',
          description: '節點狀態持續探測，擁塞或故障線路自動摘除。連線始終落在還亮著的星軌上。'
        },
        streaming: {
          index: '05',
          metric: 'HD',
          unit: '影音',
          title: '串流媒體專項調校',
          description: 'Netflix、Disney+、YouTube 分線調校，高畫質播放更連貫。'
        },
        devices: {
          index: '06',
          metric: '6+',
          unit: '平台',
          title: '全端一份訂閱',
          description: 'Windows、macOS、iOS、Android、Linux 與軟路由共用一份訂閱。匯入連結，即可出發。'
        }
      }
    },
    pricing: {
      title: '訂閱方案',
      headline: '多地區線路，按套餐訂閱',
      loading: '正在載入套餐資訊...',
      error: '載入套餐資訊失敗',
      fallback: '顯示預設套餐資訊',
      buy: '購買',
      note: '※ 全球多區域高速節點覆蓋，智慧優選低延遲線路，隨時隨地暢享穩定網路',
      monthly: '月',
      quarterly: '季',
      halfYearly: '半年',
      yearly: '年',
      onetime: '一次性',
      contactService: '請聯絡客服',
      planTypes: {
        regular: '常規套餐',
        onetime: '一次性套餐'
      }
    },
    defense: {
      title: '安全加密',
      headline: '全程加密，不留日誌',
      description: {
        line1: '採用 TLS 1.3 與 VLESS / Trojan / Hysteria2 新一代傳輸協定',
        line2: '全鏈路加密防嗅探抗干擾，嚴格遵守零日誌策略，守護每一次網路存取'
      },
      button: '立即開始使用',
      note: '支援 Windows / macOS / iOS / Android / Linux 及軟路由全平台一鍵訂閱'
    },
    footer: {
      slogan: '多地區線路，按套餐使用',
      description: '隨時隨地管理您的訂閱。節點、流量、訂單和邀請返利，都在面板裡。',
      copyright: '©',
      dashboard: '進入控制台'
    }
  },

  // Malio主題翻譯
  malio: {
    navigation: {
      home: '首頁',
      features: '功能',
      pricing: '價格',
      support: '支援',
      userCenter: '用戶中心',
      login: '登入'
    },
    hero: {
      newBadge: 'New',
      newText: '全新體驗，即將上線',
      title: '高速穩定的網路加速服務',
      description: '提供全球多節點、高速穩定的網路加速服務，讓您暢享無界網路體驗。支援多種協定，智慧路由優化，7x24小時技術支援。',
      startButton: '立即開始',
      userCenterLink: '進入用戶中心',
      loginLink: '已有帳號？立即登入'
    },
    features: {
      title: '為什麼選擇我們',
      subtitle: '我們提供業界領先的網路加速服務，讓您享受極致的網路體驗',
      items: {
        globalNodes: {
          title: '全球節點',
          description: '覆蓋全球主要地區的高速節點，智慧選擇最優路徑，確保連接速度和穩定性。'
        },
        highSpeed: {
          title: '高速穩定',
          description: '採用企業級伺服器和優質頻寬，提供99.9%的服務可用性和極低的延遲體驗。'
        },
        security: {
          title: '安全加密',
          description: '使用軍用級加密技術，保護您的資料傳輸安全，隱私資訊絕對保密。'
        },
        multiDevice: {
          title: '多設備支援',
          description: '支援Windows、Mac、iOS、Android等多種設備，一個帳戶全平台使用。'
        },
        smartRouting: {
          title: '智慧路由',
          description: '自動檢測網路狀況，智慧切換最優節點，確保您始終享受最佳的網路體驗。'
        },
        support247: {
          title: '7x24支援',
          description: '專業技術團隊7x24小時線上支援，隨時為您解決使用過程中的任何問題。'
        }
      }
    },
    pricing: {
      title: '選擇適合您的套餐',
      subtitle: '靈活的價格方案，滿足不同用戶的需求',
      loading: '正在載入套餐資訊...',
      error: '載入套餐資訊失敗',
      retry: '重試',
      recommended: '推薦',
      selectButton: '選擇套餐',
      monthly: '月',
      quarterly: '季',
      halfYearly: '半年',
      yearly: '年',
      onetime: '一次性',
      contactService: '請聯絡客服',
      planTypes: {
        regular: '常規套餐',
        onetime: '一次性套餐'
      },
      popularBadge: '推薦',
      description: {
        traffic: '流量',
        devices: '設備',
        unlimited: '無限',
        unlimitedSpeed: '無限速'
      }
    },
    callout: {
      subtitle: '不只是一個理由選擇我們',
      title: '只是一些統計數據',
      servers: '節點',
      regions: '地區',
      users: '用戶'
    },
    reviews: {
      title: '用戶評價',
      subtitle: '看看用戶對我們服務的真實評價',
      items: {
        review1: {
          user: '張先生',
          position: '軟體工程師',
          review: '使用了半年多，速度很穩定，客服回應也很及時。特別是看Netflix很流暢，沒有卡頓現象。'
        },
        review2: {
          user: '李女士',
          position: '設計師',
          review: '介面簡潔易用，連接速度很快。多設備同時使用也沒有問題，性價比很高。'
        },
        review3: {
          user: '王先生',
          position: '產品經理',
          review: '技術支援很專業，遇到問題都能快速解決。節點覆蓋面廣，無論出差到哪裡都能正常使用。'
        },
        review4: {
          user: '陳女士',
          position: '自由職業者',
          review: '價格合理，服務穩定。特別是客服態度很好，有問題都能及時回覆。推薦給朋友們使用。'
        },
        review5: {
          user: '劉先生',
          position: '學生',
          review: '作為學生黨，這個價格很實惠。網速很快，看影片、玩遊戲都很流暢，沒有延遲問題。'
        },
        review6: {
          user: '趙女士',
          position: '外貿工作者',
          review: '工作需要經常訪問海外網站，這個服務幫了大忙。連接穩定，速度快，工作效率提升了很多。'
        }
      }
    },
    cta: {
      title: '準備開始了嗎？',
      subtitle: '立即註冊，享受高速穩定的網路加速服務',
      button: '立即註冊'
    },
    support: {
      title: '需要幫助？',
      subtitle: '我們的專業團隊隨時為您提供支援',
      onlineChat: {
        title: '線上客服',
        description: '7x24小時線上客服支援，隨時為您解答疑問',
        link: '聯絡我們'
      },
      emailSupport: {
        title: '郵件支援',
        description: '發送郵件給我們，我們會在24小時內回覆',
        link: '聯絡我們'
      }
    },
    sections: {
      dataCenter: {
        badge: '全球數據中心',
        title: '高性能網絡基礎設施',
        description: '我們在全球主要地區部署了高性能數據中心，採用BGP多線接入，確保您無論身在何處都能享受到極速的網絡體驗。'
      },
      streaming: {
        badge: '串流解鎖',
        title: '暢享全球精彩內容',
        description: '專門優化的串流節點，支援Netflix、Spotify、HBO等主流平台，讓您無地域限制地享受全球精彩內容。'
      },
      smartRouting: {
        title: '智能路由優化',
        description: '採用先進的智能路由算法，實時監測網絡狀況，自動選擇最優路徑，確保您始終享受最佳的網絡性能。',
        features: {
          monitoring: '實時網絡監測',
          pathSelection: '智能路徑選擇',
          failover: '自動故障切換'
        }
      }
    },
    footer: {
      description: '提供全球高速穩定的網絡加速服務，讓您暢享無界網絡體驗。',
      quickLinks: {
        title: '快速連結',
        home: '首頁',
        features: '功能',
        pricing: '價格',
        support: '支援'
      },
      services: {
        title: '服務',
        plans: '套餐購買',
        dashboard: '用戶中心',
        servers: '節點列表',
        orders: '訂單管理'
      },
      contact: {
        title: '聯絡我們'
      },
      copyright: '保留所有權利。'
    }
  },
  guestPurchase: {
    registerInfo: '註冊資訊',
    registerAndBuy: '註冊並購買',
    processing: '處理中...',
    couponOptional: '優惠券（可選）',
    couponInvalid: '優惠券無效或已過期',
    registerFailed: '註冊失敗，請稍後重試',
    orderCreated: '訂單創建成功！正在跳轉到支付頁面...',
    submitFailed: '提交失敗，請稍後重試'
  }
// {{ AURA-X: Fix - 使用双重类型断言绕过严格类型检查. Confirmed via zhi___(). }}
} as unknown as TranslationMessages

export default zhTW
