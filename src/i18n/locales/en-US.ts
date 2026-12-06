// English language pack
import type { TranslationMessages } from '../types'
import appMessages from '../modules/app/en-US'

// {{ AURA-X: Fix - 使用类型断言允许扩展字段. Confirmed via zhi___(). }}
const enUS = {
  app: appMessages,
  common: {
    confirm: 'Confirm',
    cancel: 'Cancel',
    save: 'Save',
    delete: 'Delete',
    edit: 'Edit',
    loading: 'Loading...',
    error: 'Error',
    success: 'Success',
    warning: 'Warning',
    info: 'Info',
    close: 'Close',
    back: 'Back',
    next: 'Next',
    previous: 'Previous',
    search: 'Search',
    clear: 'Clear',
    refresh: 'Refresh',
    submit: 'Submit',
    reset: 'Reset',
    copy: 'Copy',
    download: 'Download',
    upload: 'Upload',
    select: 'Select',
    selectAll: 'Select All',
    none: 'None',
    all: 'All',
    yes: 'Yes',
    no: 'No',
    globalLoading: 'Please wait, loading data for you...',
    // Page loading messages
    loadingMessages: {
      dashboard: 'Loading dashboard data...',
      orders: 'Loading order management page...',
      tickets: 'Loading ticket list...',
      invite: 'Loading invitation data...',
      traffic: 'Loading traffic details...',
      refreshTickets: 'Refreshing ticket list...',
      config: 'Loading configuration...',
      theme: 'Loading theme...'
    },
    // Toast messages
    toastMessages: {
      importingToClient: 'Importing to {clientName}',
      importFailedToClient: 'Failed to import to {clientName}, please copy link manually'
    },
    // Error messages
    errorMessages: {
      configLoadFailed: 'Configuration Load Failed',
      configLoadFailedDesc: 'Unable to load application configuration, please check network connection',
      themeLoadFailed: 'Theme Load Failed',
      themeLoadFailedDesc: 'Unable to load theme component, please check configuration',
      componentLoadFailed: 'Component Load Failed'
    }
  },
  theme: {
    light: 'Light Mode',
    dark: 'Dark Mode',
    auto: 'Follow System',
    toggle: 'Toggle Theme',
    current: 'Current Theme'
  },
  language: {
    switch: 'Switch Language',
    current: 'Current Language',
    select: 'Select Language'
  },
  telegram: {
    title: 'Telegram',
    menu: 'Telegram Menu',
    bind: 'Bind Telegram',
    bound: 'Telegram Bound',
    group: 'Telegram Group',
    bindModal: {
      title: 'Bind Telegram',
      description: 'Follow these steps to bind your Telegram account',
      step1Title: 'Step 1',
      step1Description: 'Open Telegram and search for the bot',
      step2Title: 'Step 2',
      step2Description: 'Send the following bind command to the bot',
      tip: '💡 Tip: You will receive a confirmation message from the bot after successful binding',
      openTelegram: 'Open Telegram'
    }
  },

  // {{ AURA-X: Add - Unauthorized page translations. Confirmed via zhi___(). }}
  unauthorized: {
    title: 'System Unauthorized',
    description: 'This system has not obtained valid authorization and cannot be used normally. Please contact the administrator for authorization configuration.',
    contact_title: 'Contact Administrator',
    email: 'Email Support: support@example.com',
    support: 'Technical Support: Online Customer Service',
    retry: 'Retry Authorization',
    retrying: 'Retrying...',
    tech_info: 'Technical Information',
    backend_url: 'Backend URL',
    timestamp: 'Timestamp',
    user_agent: 'User Agent'
  },
  navigation: {
    home: 'Home',
    dashboard: 'Dashboard',
    profile: 'Profile',
    settings: 'Settings',
    logout: 'Logout',
    login: 'Login',
    register: 'Register'
  },
  // {{ AURA-X: Expand - Complete multilingual support for login page. Confirmed via zhi___(ID:1737032900). }}
  auth: {
    // Basic authentication
    login: 'Login',
    register: 'Register',
    logout: 'Logout',
    email: 'Email',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    forgotPassword: 'Forgot Password',
    rememberMe: 'Remember Me',
    loginSuccess: 'Login Successful',
    loginFailed: 'Login Failed',
    registerSuccess: 'Registration Successful',
    registerFailed: 'Registration Failed',

    // Login form
    loginForm: {
      title: 'Login to Account',
      subtitle: 'Please enter your email and password to login',
      emailLabel: 'Email Address',
      emailPlaceholder: 'Please enter email address',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Please enter password',
      forgotPasswordLink: 'Forgot Password?',
      rememberMeLabel: 'Remember Me',
      loginButton: 'Login',
      loggingIn: 'Logging in...',
      switchToRegister: 'Register'
    },

    // Register form
    registerForm: {
      title: 'Create Account',
      subtitle: 'Create a new account to start using our services',
      emailLabel: 'Email Address',
      emailPlaceholder: 'Please enter email address',
      emailPrefixPlaceholder: 'Email username',
      selectDomain: 'Select domain',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Please enter password',
      confirmPasswordLabel: 'Confirm Password',
      confirmPasswordPlaceholder: 'Please enter password again',
      emailCodeLabel: 'Email Verification Code',
      emailCodePlaceholder: 'Please enter verification code',
      getCodeButton: 'Get Code',
      gettingCode: 'Sending...',
      inviteCodeLabel: 'Invite Code (Optional)',
      inviteCodePlaceholder: 'Please enter invite code',
      agreeTermsText: 'By registering, you agree to the',
      termsOfServiceLink: 'Terms of Service',
      registerButton: 'Create Account',
      registering: 'Registering...',
      switchToLogin: 'Login'
    },

    // Forgot password
    forgotPasswordForm: {
      title: 'Reset Password',
      emailLabel: 'Email Address',
      emailPlaceholder: 'Please enter registered email',
      newPasswordLabel: 'New Password',
      newPasswordPlaceholder: 'Please enter new password (at least 8 characters)',
      confirmPasswordLabel: 'Confirm New Password',
      confirmPasswordPlaceholder: 'Please enter new password again',
      emailCodeLabel: 'Email Verification Code',
      emailCodePlaceholder: 'Please enter verification code',
      getCodeButton: 'Get Code',
      gettingCode: 'Sending...',
      resetButton: 'Reset Password',
      resetting: 'Resetting...',
      cancelButton: 'Cancel'
    },

    // Validation and error messages
    validation: {
      emailRequired: 'Please enter email address',
      emailInvalid: 'Please enter a valid email address',
      passwordRequired: 'Please enter password',
      passwordMinLength: 'Password must be at least 8 characters',
      confirmPasswordRequired: 'Please confirm password',
      passwordMismatch: 'Passwords do not match',
      emailCodeRequired: 'Please enter email verification code',
      agreeTermsRequired: 'Please agree to the terms of service first',
      captchaRequired: 'Please complete captcha verification before login',
      emailPrefixRequired: 'Please enter email username',
      emailSuffixRequired: 'Please select email domain'
    },

    // Success and error messages
    messages: {
      loginSuccess: 'Login successful! Redirecting...',
      registerSuccess: 'Registration successful! Redirecting to dashboard...',
      registerSuccessRedirect: 'Registration successful! Redirecting...',
      registerSuccessLogin: 'Registration successful! Please switch to login tab to login your account',
      resetPasswordSuccess: 'Password reset successful, please login with new password',
      emailCodeSent: 'Verification code has been sent to your email. Please check your inbox! If you do not receive the email for a long time, please check your spam/junk folder.',
      emailCodeSending: 'Verification code is being sent, please wait',
      emailCodeWait: 'Please wait {seconds} seconds before resending',
      emailNotRegistered: 'This email is not registered, please check email address or register',
      emailCodeIncorrect: 'Email verification code is incorrect, please re-enter',
      emailSuffixNotAllowed: 'This email suffix is not in the allowed whitelist',
      resetPasswordFailed: 'Password reset failed, please try again later',
      loginFailed: 'Login failed, please check your account information',
      emailOrPasswordError: 'Email or password is incorrect',
      passwordAttemptsExceeded: 'Too many failed login attempts, please try again in 60 minutes',
      registerFailed: 'Registration failed, please try again later',
      networkError: 'Network connection failed, please check network and try again',
      fillCompleteInfo: 'Please fill in complete login information',
      completeCaptcha: 'Please complete captcha verification before registration',
      // New backend error messages
      sendingFrequently: 'Sending too frequently, please try again later',
      invalidCodeIncorrect: 'Invalid verification code',
      emailCodeCannotBeEmpty: 'Email verification code cannot be empty',
      gmailAliasNotSupported: 'Gmail alias is not supported',
      registrationClosed: 'Registration has closed',
      invitationCodeRequired: 'You must use the invitation code to register',
      invalidInvitationCode: 'Invalid invitation code',
      emailAlreadyExists: 'Email already exists',
      accountSuspended: 'Your account has been suspended',
      tokenError: 'Token error',
      emailNotRegisteredInSystem: 'This email is not registered in the system',
      resetFailed: 'Reset failed',
      resetFailedTryLater: 'Reset failed, please try again later',
      // Additional backend error messages
      userNotFound: 'User not found',
      invalidRequest: 'Invalid request',
      registerFrequently: 'Registering too frequently, please try again later',
      ipLimitExceeded: 'IP registration limit exceeded, please try again later',
      captchaVerifyFailed: 'Captcha verification failed',
      passwordTooSimple: 'Password is too simple, please set a more complex password',
      // Email code related errors
      tooManyRequests: 'Too many requests, please try again later',
      emailIsRegistered: 'This email is already registered',
      emailCodeAlreadySent: 'Email verification code has been sent, please request again later',
      invalidCaptchaType: 'Invalid captcha type'
    },

    // Popup and dialogs
    popup: {
      title: 'Notice',
      content: '',
      buttonText: 'I Know',
      knowButton: 'I Know'
    },

    // Terms of service
    terms: {
      title: 'Terms of Service',
      agreeButton: 'I have read and agree',
      content: 'Terms of service content'
    }
  },

  // Global Proxy Theme
  globalProxy: {
    navigation: {
      features: 'Features',
      networkFeatures: 'Network Features',
      dataStats: 'Data Statistics',
      pricing: 'Pricing',
      support: 'Support',
      getStarted: 'Register Now',
      userCenter: 'User Center',
      login: 'Login'
    },

    stats: {
      title: 'Service Data Statistics',
      subtitle: 'Real-time display of our service scale and global coverage, providing reliable data reference for you',
      users: 'Global Users',
      nodes: 'Service Nodes',
      countries: 'Countries Covered',
      uptime: 'Service Availability',
      globalCoverage: 'Global Service Coverage',
      serverCoverage: 'Our servers span across {count} countries and regions worldwide',
      nodeUnit: 'nodes'
    },

    progress: {
      loading: 'Loading...',
      loadingProgress: 'Loading Progress {percentage}%'
    },

    pricing: {
      title: 'Choose Your Plan',
      subtitle: 'Flexible pricing plans to meet different user needs, all plans enjoy the same high-quality service',
      popular: 'Most Popular',
      selectPlan: 'Choose {name}',
      noPlansAvailable: 'No plans available for this type',
      switchPlanType: 'Please switch to other plan types',
      planTypes: {
        regular: 'Regular Plans',
        onetime: 'One-time Plans'
      },
      defaultPlans: {
        basic: 'Basic',
        professional: 'Professional',
        enterprise: 'Enterprise'
      },
      contactService: 'Contact Service',
      periods: {
        monthly: 'Monthly',
        quarterly: 'Quarterly',
        halfYearly: 'Half-yearly',
        yearly: 'Yearly',
        onetime: 'One-time',
        price: 'Price'
      },

      description: {
        traffic: 'Traffic',
        devices: 'Devices',
        unlimited: 'Unlimited',
        unlimitedSpeed: 'Unlimited Speed'
      }
    },

    support: {
      title: 'Technical Support',
      subtitle: 'Professional technical team provides 7x24 hours support to ensure your network connection is always stable and reliable',
      onlineChat: {
        title: 'Online Chat',
        description: 'Real-time online customer support, quick response to your questions and needs',
        button: 'Start Chat'
      },
      ticketSystem: {
        title: 'Ticket System',
        description: 'Submit technical tickets, professional engineers provide detailed solutions',
        button: 'Submit Ticket'
      },
      knowledgeBase: {
        title: 'Knowledge Base',
        description: 'Rich tutorials and FAQs to help you get started quickly',
        button: 'View Docs'
      },
      contact: {
        needMoreHelp: 'Need More Help?',
        teamSupport: 'Our technical team is always ready to provide professional support',
        onlineTime: '7x24 Hours Online'
      }
    },

    loading: {
      steps: {
        initNetwork: 'Initializing global network...',
        connectNodes: 'Connecting server nodes...',
        optimizePath: 'Optimizing connection paths...',
        loadResources: 'Loading streaming resources...',
        ready: 'Ready!'
      },
      fallback: 'Loading...'
    },

    features: {
      title: 'Core Features',
      subtitle: 'Professional proxy service providing secure, fast, and stable global network connection experience',
      streaming: {
        title: 'Professional Streaming',
        description: 'Dedicated streaming servers for instant access to Netflix, Disney+, Prime Video and more!'
      },
      superServer: {
        title: 'Super Servers',
        description: 'Dedicated VPN servers with link speeds up to 2Gbps.'
      },
      tunnelRelay: {
        title: 'Tunnel Relay',
        description: 'Smart relay technology: achieving high-speed stable global network connections through optimized nodes.'
      },
      ipv6Support: {
        title: 'IPv6 Support',
        description: 'Leverage IPv6 infrastructure for superior network performance.'
      },
      smartRouting: {
        title: 'Smart Routing',
        description: 'AI intelligently selects optimal paths, automatically optimizing network connection quality.'
      },
      stableGaming: {
        title: 'Stable Cross-Region Gaming',
        description: 'Reliable and stable connections for cross-region gaming.'
      },
      multiDevice: {
        title: 'Multi-Device Support',
        description: 'Simultaneously support multiple devices to access networks worldwide using our service.'
      },
      highSpeedDownload: {
        title: 'High-Speed Download',
        description: 'Dedicated network acceleration for ultra-fast file download experience.'
      },
      tryNow: 'Register Now'
    },

    hero: {
      title1: 'Connect the World',
      title2: 'Unlock Unlimited',
      subtitle1: 'Global high-speed proxy service, unlock streaming content worldwide with one click',
      subtitle2: 'Secure, stable, and high-speed network experience',
      getStarted: 'Get Started',
      viewPlans: 'View Plans',
      scrollHint: 'Swipe up',
      features: {
        highSpeed: '🚀 Ultra-fast Connection',
        globalNodes: '🌍 Global Nodes',
        militaryEncryption: '🔒 Military-grade Encryption',
        streamingUnlock: '📺 Streaming Unlock'
      }
    },

    networkFlow: {
      title: 'Global Network Acceleration',
      subtitle: 'Smart Routing Algorithm · Millisecond Response · Global Coverage',
      encryptionInfo: '🔒 End-to-End Tunnel Encryption · Data Security Guarantee · Zero Logging',
      userDevice: 'User Device',
      transitServer: 'Transit Server',
      tunnelServer: 'Tunnel Server',
      servers: {
        us: 'US Server',
        eu: 'EU Server',
        asia: 'Asia Server',
        oceania: 'Oceania Server'
      },
      encryption: '🔒 Encrypted'
    }
  },
  dashboard: {
    overview: 'Overview',
    statistics: 'Statistics',
    recent: 'Recent',
    quickActions: 'Quick Actions',
    // {{ AURA-X: Add - Dashboard optimization new translation keys. Confirmed via zhi___(ID:DashboardI18nKeys). }}
    accountOverview: 'Account Overview',
    accountOverviewDesc: 'Your account information and usage',
    quickStart: 'Quick Start',
    quickStartDesc: 'Download client and configure subscription',
    infoCenter: 'Info Center',
    infoCenterDesc: 'Announcements and traffic usage',
    // Unpaid orders alert
    unpaidOrders: {
      message: 'You have',
      suffix: 'unpaid order(s)',
      totalAmount: 'Total',
      goPay: 'Pay Now'
    },
    // Traffic alert
    trafficAlert: {
      usageMessage: 'Current traffic usage',
      buyResetPackage: 'Buy Traffic Reset Package',
      renewExpiryMessage: 'Your subscription will expire in',
      renewNow: 'Renew now'
    },
    // Card titles
    userInfo: 'User Information',
    myWallet: 'Wallet',
    subscriptionInfo: 'Subscription Info',
    serverStatus: 'Server Status',
    // User info card
    userCard: {
      registered: 'Registered',
      lastLogin: 'Last Login',
      telegramBound: 'Telegram Bound',
      bound: 'Bound',
      notBound: 'Not Bound',
      vipUser: 'VIP User',
      normalUser: 'Normal User'
    },
    // Wallet card
    walletCard: {
      totalAssets: 'Total Assets',
      accountBalance: 'Account Balance',
      commissionBalance: 'Commission Balance',
      recharge: 'Recharge',
      rechargeTitle: 'Balance Recharge',
      currentBalance: 'Current Balance',
      giftCard: 'Gift Card',
      giftCardTitle: 'Redeem Gift Card',
      giftCardPlaceholder: 'Enter gift card code',
      giftCardEmpty: 'Please enter gift card code',
      giftCardSuccess: 'Gift card redeemed successfully',
      // {{ AURA-X: Add - 充值金额验证提示. Confirmed via zhi___(ID:1736802500). }}
      // Recharge modal
      rechargeAmount: 'Recharge Amount',
      rechargeAmountPlaceholder: 'Enter recharge amount',
      rechargeAmountEmpty: 'Please enter a valid recharge amount',
      quickAmount: 'Quick Amount',
      balanceAfterRecharge: 'Balance After Recharge',
      cancel: 'Cancel',
      confirmRecharge: 'Confirm Recharge',
      recharging: 'Recharging...',
      rewardConfirmTitle: 'Recharge Bonus Confirmation',
      rewardConfirmDescription: 'This recharge matches a bonus promotion. Please confirm before proceeding to payment.',
      rewardRechargeAmount: 'Recharge Amount',
      rewardBonusAmount: 'Bonus Amount',
      rewardGetAmount: 'Expected Credit',
      rewardBalanceAfterPay: 'Balance After Payment',
      rewardFeeHint: 'Payment channel fees depend on the next selected method and will not affect the credited balance.',
      rewardBackToEdit: 'Edit Amount',
      rewardReturningToEdit: 'Returning...',
      rewardContinuePay: 'Continue to Pay',
      rewardCancelFailed: 'Failed to cancel the order. Please handle it later in the order list.',
      // Gift card modal
      giftCardCode: 'Gift Card Code',
      giftCardCodePlaceholder: 'Enter gift card code',
      giftCardCodeHint: 'Enter 16-digit gift card code, case insensitive',
      giftCardTypeDescription: 'Gift Card Type Description',
      giftCardTypes: {
        balance: 'Balance',
        balanceDesc: 'Add account balance',
        duration: 'Duration',
        durationDesc: 'Extend plan validity',
        traffic: 'Traffic',
        trafficDesc: 'Add available traffic',
        reset: 'Reset',
        resetDesc: 'Reset used traffic',
        plan: 'Plan',
        planDesc: 'Activate specified plan'
      },
      redeemNow: 'Redeem Now',
      redeeming: 'Redeeming...'
    },
    // {{ AURA-X: Add - Subscribe plan button text. Approval: zhi___(ID:1737001200). }}
    // Subscription card
    subscriptionCard: {
      permanent: 'Permanent',
      expired: 'Expired',
      valid: 'Valid',
      expiryTime: 'Expiry Time',
      remainingDays: 'Remaining Days',
      trafficReset: 'Traffic Reset',
      autoRenewal: 'Auto Renewal',
      enabled: 'Enabled',
      disabled: 'Disabled',
      days: 'days',
      subscribePlan: 'Subscribe Plan'
    },
    // Server status card
    serverCard: {
      availableNodes: 'Available Nodes',
      availableServers: 'Available Servers',
      totalRegions: 'Total Regions',
      regions: 'regions',
      updateTime: 'Update Time'
    },
    // Client download
    clientDownload: {
      title: 'Client Download',
      description: 'Choose the client software suitable for your device',
      loading: 'Loading...',
      retry: 'Retry',
      download: 'Download',
      clients: 'clients',
      clientsFor: 'clients',
      noClients: 'No',
      noClientsFor: 'clients available',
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
      loadingClients: 'Loading client data...',
      fetchFailed: 'Failed to fetch client data',
      browserNotSupported: 'Browser does not support encryption, unable to decrypt client data',
      downloadNotConfigured: 'Download link not configured',
      tutorial: 'Tutorial',
      loadingTutorial: 'Loading tutorial...',
      noTutorialContent: 'No tutorial content available',
      closeHint: 'Click outside or press ESC to close',
      close: 'Close',
      understood: 'Got it'
    },
    // {{ AURA-X: Modify - Simplify traffic labels to avoid text wrapping on desktop. Confirmed via zhi___(). }}
    // Traffic usage
    trafficUsage: {
      title: 'Traffic Usage',
      description: 'Real-time monitoring of your traffic consumption',
      loading: 'Loading...',
      noData: 'No traffic data available',
      used: 'Used',
      remaining: 'Left',
      total: 'Total',
      resetTraffic: 'Reset Traffic',
      newPeriod: 'Start Traffic Cycle',
      newPeriodShort: 'Start Cycle',
      newPeriodConfirmTitle: 'Start the next traffic cycle?',
      newPeriodConfirmDescription: 'Your traffic is exhausted. Confirming will clear your used traffic and deduct the remaining time of the current subscription cycle.',
      newPeriodConfirmWarning: 'This action cannot be undone. Deducted subscription time will not be refunded.',
      newPeriodConfirmAction: 'Start Cycle',
      newPeriodProcessing: 'Starting...',
      newPeriodSuccess: 'Next traffic cycle started',
      newPeriodFailed: 'Failed to start the traffic cycle',
      status: {
        unknown: 'Unknown',
        almostExhausted: 'Almost Exhausted',
        highUsage: 'High Usage',
        normalUsage: 'Normal Usage',
        sufficient: 'Sufficient'
      },
      warning: {
        title: 'Traffic Usage Alert',
        message: 'You have used',
        percentage: 'of your traffic quota. Please use wisely to avoid overage charges.'
      }
    },
    // Subscription links
    subscriptionLinks: {
      title: 'Subscription Links',
      generalSubscription: 'General Subscription'
    },
    // Subscription dialog
    subscriptionDialog: {
      copySubscriptionLink: 'Copy Subscription Link',
      scanQRCode: 'Scan QR Code',
      scanQRCodeHint: 'Use client to scan QR code for quick import',
      importTo: 'Import to',
      importSteps: 'Import Steps',
      subscriptionLink: 'Subscription Link',
      close: 'Close',
      copySuccess: 'Subscription link copied to clipboard',
      copyFailed: 'Copy failed, please copy manually',
      qrCodeFailed: 'Failed to generate QR code',
      subscriptionNotFound: 'Subscription link does not exist, please purchase a plan first',
      unsupportedClientType: 'Unsupported client type',
      fetchSubscriptionFailed: 'Failed to fetch subscription information'
    },
    // Client configurations
    clientConfigs: {
      general: {
        title: 'General Subscription',
        subtitle: 'Compatible with most clients'
      },
      clashVerge: {
        title: 'Clash Verge',
        subtitle: 'Modern Clash client'
      },
      shadowrocket: {
        title: 'Shadowrocket',
        subtitle: 'iOS proxy client'
      },
      v2ray: {
        title: 'V2RayN',
        subtitle: 'V2Ray client for Windows'
      },
      clashMeta: {
        title: 'ClashMeta',
        subtitle: 'Enhanced version of Clash'
      },
      flclash: {
        title: 'FlClash',
        subtitle: 'Cross-platform Clash client'
      },
      clashNyanpasu: {
        title: 'Clash Nyanpasu',
        subtitle: 'Beautiful Clash client'
      },
      stash: {
        title: 'Stash',
        subtitle: 'Network tool for iOS/macOS'
      },
      singbox: {
        title: 'SingBox',
        subtitle: 'Universal proxy platform'
      },
      hiddify: {
        title: 'Hiddify',
        subtitle: 'Multi-protocol proxy client'
      },
      quantumult: {
        title: 'QuantumultX',
        subtitle: 'Advanced proxy tool for iOS'
      },
      surge: {
        title: 'Surge',
        subtitle: 'Network debugging tool for macOS/iOS'
      },
      loon: {
        title: 'Loon',
        subtitle: 'Network proxy tool for iOS'
      }
    }
  },
  // Customer Service
  customerService: {
    title: 'Customer Support',
    online: 'Online Support',
    offline: 'Support Offline',
    connecting: 'Connecting...',
    connected: 'Connected',
    disconnected: 'Disconnected'
  },
  // User
  user: {
    profile: 'Profile',
    account: 'Account',
    subscription: 'Subscription',
    billing: 'Billing',
    security: 'Security',
    preferences: 'Preferences'
  },
  // Subscription
  subscription: {
    active: 'Active',
    expired: 'Expired',
    pending: 'Pending',
    cancelled: 'Cancelled',
    plan: 'Plan',
    usage: 'Usage',
    remaining: 'Remaining',
    unlimited: 'Unlimited'
  },
  // Server
  server: {
    online: 'Online',
    offline: 'Offline',
    maintenance: 'Maintenance',
    location: 'Location',
    latency: 'Latency',
    load: 'Load',
    status: 'Status'
  },
  // Traffic
  traffic: {
    upload: 'Upload',
    download: 'Download',
    total: 'Total',
    used: 'Used',
    remaining: 'Remaining',
    unlimited: 'Unlimited',
    reset: 'Reset',
    resetDate: 'Reset Date'
  },
  // Payment
  payment: {
    // Basic vocabulary
    method: 'Payment Method',
    amount: 'Amount',
    status: 'Status',
    pending: 'Pending',
    completed: 'Completed',
    failed: 'Failed',
    refunded: 'Refunded',
    history: 'Payment History',
    // PaymentSelector component
    selector: {
      title: 'Select Payment Method',
      selectMethod: 'Select Payment Method',
      loading: 'Loading payment methods...',
      noMethods: 'No payment methods available',
      contactAdmin: 'Please contact administrator',
      // Order information
      order: 'Order',
      period: 'Period',
      originalPrice: 'Original Price',
      couponDiscount: 'Coupon Discount',
      usedBalance: 'Used Balance',
      actualPayment: 'Actual Payment',
      // Buttons and status
      cancel: 'Cancel',
      confirmPayment: 'Confirm Payment',
      processing: 'Processing...',
      // Description text
      planPurchaseDesc: 'Select a suitable payment method to complete plan purchase',
      orderPaymentDesc: 'Select a suitable payment method to complete order payment',
      defaultDesc: 'Select a suitable payment method to complete payment'
    },
    // Message prompts
    messages: {
      paymentSuccess: 'Payment successful!',
      redirectingToApp: 'Redirecting to payment app...',
      paymentFailed: 'Payment processing failed, please try again',
      loadMethodsFailed: 'Failed to load payment methods'
    },
    // {{ AURA-X: Add - Payment success modal translation. Approval: zhi___(ID:1737000200). }}
    // Payment success modal
    successModal: {
      title: 'Purchase Successful',
      description: 'Congratulations! Your order has been paid successfully!',
      orderInfo: 'Order Information',
      planName: 'Plan Name',
      orderNumber: 'Order Number',
      paymentAmount: 'Payment Amount',
      viewOrders: 'View Orders',
      continueShopping: 'Continue Shopping',
      close: 'Close'
    },
    // Payment method names
    methods: {
      alipay: 'Alipay',
      wechat: 'WeChat Pay',
      balance: 'Balance Payment',
      bank: 'Bank Card',
      paypal: 'PayPal',
      stripe: 'Stripe',
      crypto: 'Cryptocurrency'
    }
  },

  // Server nodes related
  servers: {
    // Page title
    title: 'Server List',
    description: 'View all available server nodes',
    // Breadcrumb
    breadcrumb: {
      management: 'Server Management',
      list: 'Server List'
    },
    // List related
    list: {
      title: 'Server Details',
      count: 'Total {count} servers',
      search: {
        placeholder: 'Search server name or country...',
        button: 'Search'
      },
      filter: {
        allStatus: 'All Status',
        online: 'Online',
        offline: 'Offline'
      },
      loading: 'Loading server data...',
      empty: {
        title: 'No server data',
        noMatch: 'No matching servers found',
        noServers: 'No servers configured in the system yet'
      }
    },
    // Table headers
    table: {
      status: 'Status',
      name: 'Server Name',
      type: 'Type',
      rate: 'Rate',
      streaming: 'Streaming Unlock',
      actions: 'Actions'
    },
    // Status
    status: {
      online: 'Online',
      offline: 'Offline',
      unavailable: 'Unavailable'
    },
    // Actions
    actions: {
      viewQRCode: 'View QR Code',
      viewDetails: 'View Details',
      copy: 'Copy Link',
      close: 'Close'
    },
    // QR code dialog
    qrcode: {
      title: 'Server QR Code',
      description: 'Scan QR code for quick import, or copy link',
      scanTitle: 'Scan QR Code',
      copyLink: 'Copy Link',
      close: 'Close'
    },
    // Messages
    messages: {
      loadFailed: 'Failed to load server data',
      loadingPage: 'Loading server list page...',
      generateQRFailed: 'Failed to generate server QR code',
      copySuccess: 'Link copied to clipboard',
      copyFailed: 'Copy failed, please copy manually'
    },
    // World map
    worldMap: {
      title: 'Global Server Distribution',
      loading: 'Loading world map...',
      nodeCount: 'Node Count',
      onlineStatus: 'Online Status',
      zoomIn: 'Zoom In',
      zoomOut: 'Zoom Out',
      reset: 'Reset'
    },
    // {{ AURA-X: Modify - Add mobile text. Confirmed via zhi___(). }}
    // Contact support
    contactSupport: {
      title: 'No suitable servers?',
      description: 'Click the button on the right to contact support for assistance',
      descriptionMobile: 'Click the button below to contact support for assistance',
      button: 'Contact Support',
      ticketCreated: 'Ticket created, support will respond soon'
    }
  },
  // Ticket
  ticket: {
    create: 'Create Ticket',
    title: 'Title',
    content: 'Content',
    priority: 'Priority',
    status: 'Status',
    open: 'Open',
    closed: 'Closed',
    pending: 'Pending',
    resolved: 'Resolved',
    reply: 'Reply',
    attachment: 'Attachment'
  },
  // Orders
  orders: {
    // Page title
    title: 'Order Management',
    description: 'View and manage all your orders',
    // Breadcrumb
    breadcrumb: {
      dashboard: 'Dashboard',
      orders: 'Order Management',
      orderList: 'Order List'
    },
    // Status
    status: {
      pending: 'Pending Payment',
      processing: 'Processing',
      cancelled: 'Cancelled',
      completed: 'Completed',
      discounted: 'Discounted',
      unknown: 'Unknown Status'
    },
    // Type
    type: {
      new: 'New Purchase',
      renew: 'Renewal',
      upgrade: 'Upgrade',
      reset: 'Reset',
      recharge: 'Recharge',
      unknown: 'Unknown'
    },
    // Actions
    actions: {
      view: 'View',
      pay: 'Pay',
      cancel: 'Cancel',
      detail: 'Details',
      refresh: 'Refresh'
    },
    // Table
    table: {
      type: 'Type',
      orderNumber: 'Order Number',
      planInfo: 'Plan Info',
      amount: 'Amount',
      status: 'Status',
      createTime: 'Create Time',
      actions: 'Actions'
    },
    // Messages
    messages: {
      noOrders: 'No Orders',
      noOrdersDesc: 'You have no order records yet',
      loading: 'Loading orders...',
      loadFailed: 'Failed to load order list, please refresh and try again',
      paymentPrepFailed: 'Failed to prepare payment information, please try again',
      cancelSuccess: 'Order cancelled successfully',
      cancelFailed: 'Failed to cancel order, please try again',
      paymentSuccess: 'Payment successful! Order completed',
      paymentWaiting: 'Waiting for payment completion, please complete payment on the payment page...',
      paymentTimeout: 'Payment status check timeout, please manually refresh the page to confirm payment result',
      paymentCheckFailed: 'Failed to check payment status',
      orderCancelled: 'Order cancelled',
      orderStatusUnknown: 'Order status unknown',
      totalOrders: 'Total {count} orders'
    },
    // Filters
    filters: {
      all: 'All',
      pending: 'Pending Payment',
      processing: 'Processing',
      cancelled: 'Cancelled',
      completed: 'Completed',
      discounted: 'Discounted'
    },
    // Amount related
    amount: {
      discount: 'Discount',
      balance: 'Balance',
      recharge: 'Balance Recharge',
      accountRecharge: 'Account Recharge',
      unknownPlan: 'Unknown Plan'
    },
    // 订单详情
    detail: {
      basicInfo: 'Basic Information',
      rechargeInfo: 'Recharge Information',
      planInfo: 'Plan Information',
      rechargeType: 'Recharge Type',
      period: 'Period',
      rechargeAmount: 'Recharge Amount',
      rechargeDesc: 'Recharge Description',
      rechargeDescText: 'Recharge to account balance, can be used to purchase plans',
      trafficQuota: 'Traffic Quota',
      deviceLimit: 'Device Limit',
      unlimited: 'Unlimited',
      devices: ' devices',
      costBreakdown: 'Cost Breakdown',
      planCost: 'Plan Cost',
      discountAmount: 'Discount Amount',
      balancePayment: 'Balance Payment',
      handlingFee: 'Handling Fee',
      surplusValue: 'Surplus Value',
      refundAmount: 'Refund Amount',
      finalAmount: 'Final Amount',
      payNow: 'Pay Now'
    }
  },
  // Invite
  invite: {
    // 页面标题
    title: 'Invite & Referral',
    description: 'Invite friends to register and earn generous commission rewards',
    // 面包屑
    breadcrumb: {
      dashboard: 'Dashboard',
      invite: 'Invite & Referral',
      management: 'Referral Management'
    },
    // 功能禁用
    disabled: {
      title: 'Feature Unavailable',
      description: 'The invite and referral feature is currently disabled by the administrator. Please contact customer service if you have any questions.',
      backToDashboard: 'Back to Dashboard'
    },
    // 统计卡片
    stats: {
      inviteUsers: 'Invited Users',
      validUsers: 'Valid users {count}',
      commissionBalance: 'Commission Balance',
      availableForTransfer: 'Available for transfer or withdrawal',
      totalCommission: 'Total Commission',
      totalEarnings: 'Total Historical Earnings',
      commissionRate: 'Commission Rate',
      orderCommissionRate: 'Commission rate per order'
    },
    // 邀请码管理
    codeManagement: {
      title: 'Invite Code Management',
      description: 'Generate and manage your invite codes, share with friends to register',
      generate: 'Generate Invite Code',
      generating: 'Generating...',
      noCodesYet: 'No invite codes yet, click the button above to generate',
      noCodesDesc: 'No invite codes',
      status: {
        normal: 'Normal',
        disabled: 'Disabled'
      },
      actions: {
        copyLink: 'Copy Link',
        copy: 'Copy',
        qrCode: 'QR Code',
        code: 'Code',
        clickToCopy: 'Click to Copy'
      },
      info: {
        visits: 'Visits',
        createTime: 'Create Time',
        status: 'Status'
      }
    },
    // 佣金操作
    commission: {
      transfer: {
        title: 'Commission Transfer',
        description: 'Transfer commission balance to account balance',
        availableAmount: 'Available amount:',
        transferToBalance: 'Transfer to Balance'
      },
      withdraw: {
        title: 'Commission Withdrawal',
        description: 'Apply to withdraw commission to specified account',
        availableAmount: 'Available amount:',
        applyWithdraw: 'Apply for Withdrawal'
      }
    },
    // 佣金记录
    records: {
      title: 'Commission Records',
      description: 'View your commission income details',
      commissionType: 'Invite Commission',
      noRecords: 'No commission records',
      noRecordsDesc: 'You will earn commission after inviting users to register'
    },
    // 确认对话框
    transferConfirm: {
      title: 'Confirm Commission Transfer',
      description: 'Please confirm your transfer information, this operation cannot be undone',
      transferAmount: 'Transfer Amount',
      direction: 'Transfer Direction:',
      directionText: 'Commission Balance → Account Balance',
      arrivalTime: 'Arrival Time:',
      immediate: 'Immediate',
      importantNotice: 'Important Notice',
      notices: {
        irreversible: '• Transfer operation cannot be undone after completion',
        immediateTransfer: '• Funds will be immediately transferred to your account balance',
        recordGenerated: '• System will automatically generate transfer record'
      },
      cancel: 'Cancel',
      confirm: 'Confirm Transfer'
    },
    // 划转模态框
    transferModal: {
      title: 'Commission Transfer',
      description: 'Transfer commission balance to account balance for purchasing plans',
      commissionBalance: 'Commission Balance:',
      accountBalance: 'Account Balance:',
      transferAmount: 'Transfer Amount',
      transferAmountPlaceholder: 'Enter transfer amount',
      minAmount: 'Min Amount: ¥0.01',
      maxAmount: 'Max Amount: ¥{amount}',
      quickSelect: 'Quick Select',
      all: 'All',
      tips: {
        title: 'Tips',
        description: 'The transferred amount will be credited immediately and can be used for purchasing plans or other consumption.'
      },
      insufficientBalance: {
        title: 'Insufficient Balance',
        description: 'Your current commission balance is 0, unable to transfer. Please earn commission by inviting friends first.'
      },
      cancel: 'Cancel',
      transferring: 'Transferring...',
      confirmTransfer: 'Confirm Transfer',
      errors: {
        invalidAmount: 'Please enter a valid transfer amount',
        exceedsBalance: 'Transfer amount cannot exceed available balance ¥{amount}'
      }
    },
    // 提现模态框
    withdrawModal: {
      title: 'Apply for Withdrawal',
      description: 'Please fill in withdrawal information, we will process your application within 1-3 business days',
      unavailable: {
        title: 'Withdrawal function is not available',
        description: 'Please contact administrator for details'
      },
      withdrawMethod: 'Withdrawal Method',
      withdrawMethodPlaceholder: 'Please select withdrawal method',
      withdrawAccount: 'Withdrawal Account',
      withdrawAccountPlaceholder: 'Please enter withdrawal account',
      accountTip: 'Please ensure account information is accurate, cannot be modified after withdrawal',
      cancel: 'Cancel',
      submitting: 'Submitting...',
      submitApplication: 'Submit Application'
    },
    // 二维码模态框
    qrCodeModal: {
      title: 'Invite QR Code',
      description: 'Scan QR code or share link to invite friends to register',
      inviteCode: 'Invite Code',
      generating: 'Generating...',
      generateFailed: 'Generation Failed',
      regenerate: 'Regenerate',
      qrCodeAlt: 'Invite QR Code',
      copyInviteLink: 'Copy Invite Link',
      instructions: {
        title: 'Instructions',
        point1: '• Friends can register through this link or QR code to establish invitation relationship',
        point2: '• You will receive commission rewards after friends successfully make payments',
        point3: '• QR code is valid long-term and can be saved for repeated use'
      },
      close: 'Close',
      copySuccess: 'Invite link copied successfully',
      copyFailed: 'Copy failed'
    },
    // 操作消息
    messages: {
      transferSuccess: 'Commission transfer successful',
      transferFailed: 'Commission transfer failed',
      withdrawSuccess: 'Withdrawal application submitted successfully',
      withdrawFailed: 'Withdrawal application submission failed',
      // Composable中的消息
      loadDataFailed: 'Failed to load invitation data, please check network connection',
      loadRecordsFailed: 'Failed to load invitation records, please check network connection',
      generateCodeSuccess: 'Invitation code generated successfully',
      generateCodeFailed: 'Failed to generate invitation code',
      generateCodeNetworkFailed: 'Failed to generate invitation code, please check network connection',
      copySuccess: 'Copied successfully',
      copyFailed: 'Copy failed',
      shareToWeChatInfo: 'Please copy the link and share manually to WeChat',
      noInviteCode: 'No available invitation code',
      transferSuccessAmount: 'Successfully transferred ¥{amount} to account balance',
      commissionInsufficient: 'Insufficient commission balance',
      transferRetry: 'Transfer failed, please try again later',
      userNotExist: 'User does not exist',
      transferNetworkFailed: 'Transfer failed, please check network connection',
      withdrawTicketSuccess: 'Withdrawal ticket created, please check processing progress in ticket system',
      withdrawNotSupported: 'Withdrawal function is currently not supported',
      withdrawMethodUnsupported: 'Unsupported withdrawal method',
      withdrawMinimumNotMet: 'Minimum withdrawal amount requirement not met',
      withdrawNetworkFailed: 'Withdrawal application failed, please check network connection'
    },
    // 基础字段
    code: 'Invite Code',
    link: 'Invite Link',
    share: 'Share',
    referrals: 'Referrals',
    earnings: 'Earnings'
  },
  // Traffic statistics
  trafficStats: {
    // Page title
    title: 'Traffic Statistics',
    description: 'View traffic usage details and history',
    // Breadcrumb
    breadcrumb: {
      dashboard: 'Dashboard',
      traffic: 'Traffic Statistics',
      records: 'Usage Records'
    },
    // Feature disabled
    disabled: {
      title: 'Feature Unavailable',
      message: 'Traffic details feature is currently disabled by administrator. Please contact support if you have questions.',
      backToDashboard: 'Back to Dashboard'
    },
    // Statistics cards
    stats: {
      todayTraffic: 'Today\'s Traffic',
      monthTraffic: 'Monthly Traffic',
      remainingTraffic: 'Remaining Traffic',
      totalTraffic: 'Total Traffic'
    },
    // Chart
    chart: {
      title: 'Traffic Usage Trend',
      description: 'Traffic usage in the last 30 days · Shows daily upload and download traffic',
      totalData: '{days} days of data, total {total} GB',
      upload: 'Upload',
      download: 'Download',
      yAxisUnit: 'GB'
    },
    // Table
    table: {
      title: 'Traffic Usage Details',
      headers: {
        recordTime: 'Record Time',
        actualUpload: 'Actual Upload',
        actualDownload: 'Actual Download',
        billedTraffic: 'Billed Traffic',
        trafficRate: 'Traffic Rate'
      },
      loading: 'Loading...',
      noData: 'No traffic records',
      showingRecords: 'Showing {count} records',
      previousPage: 'Previous',
      nextPage: 'Next'
    },
    // Messages
    messages: {
      loadStatsFailed: 'Failed to load statistics',
      loadDataFailed: 'Failed to load traffic details',
      refreshSuccess: 'Data refreshed successfully',
      refreshFailed: 'Failed to refresh data'
    },
    // Tooltip
    tooltip: {
      total: 'Total',
      trafficDetails: 'Traffic Details',
      dataDetails: 'Data Details',
      dateFormat: '{month}/{day}/{year}'
    },
    // Action buttons
    actions: {
      refreshData: 'Refresh Data'
    }
  },
  // Check-in
  checkin: {
    title: 'Daily Check-in',
    button: 'Check In',
    success: 'Check-in Successful',
    already: 'Already Checked In Today',
    reward: 'Reward',
    consecutive: 'Consecutive Check-ins',
    days: 'Days'
  },
  // Notification
  notification: {
    title: 'Notifications',
    mark_read: 'Mark as Read',
    mark_all_read: 'Mark All as Read',
    no_notifications: 'No Notifications',
    system: 'System Notification',
    payment: 'Payment Notification',
    service: 'Service Notification'
  },
  // Error Messages
  error: {
    network: 'Network Connection Error',
    server: 'Server Error',
    unauthorized: 'Unauthorized Access',
    forbidden: 'Access Forbidden',
    not_found: 'Page Not Found',
    validation: 'Data Validation Failed',
    unknown: 'Unknown Error',
    logout: 'Logout failed, please try again later'
  },
  // Sidebar
  sidebar: {
    groups: {
      overview: 'Overview',
      services: 'Service Management',
      commerce: 'Commerce',
      support: 'Support Services',
      account: 'Account Settings',
      custom: 'Custom Menu'
    },
    menu: {
      dashboard: 'Dashboard',
      plans: 'Subscription Plans',
      servers: 'Server List',
      orders: 'Orders',
      traffic: 'Traffic Analytics',
      invite: 'Referral Program',
      tickets: 'Ticket System',
      documents: 'Documentation',
      profile: 'Profile',
      appid: 'AppID'
    }
  },
  // Success Messages
  success: {
    saved: 'Saved Successfully',
    updated: 'Updated Successfully',
    deleted: 'Deleted Successfully',
    created: 'Created Successfully',
    sent: 'Sent Successfully',
    copied: 'Copied Successfully',
    logout: 'Logged out successfully'
  },
  plans: {
    // Page titles and descriptions
    title: 'Choose the Right Plan for You',
    subtitle: 'Flexible pricing plans to meet different needs',
    selectPlan: 'Select Plan',
    recommended: 'Recommended Plan',
    // Plan types
    planTypes: {
      regular: 'Regular Plans',
      onetime: 'One-time Plans',
      regularShort: 'Regular',
      onetimeShort: 'One-time'
    },
    // Plan information
    planInfo: {
      devices: 'Device Limit',
      speed: 'Network Speed',
      unlimited: 'Unlimited',
      unlimitedSpeed: 'Unlimited Speed',
      traffic: 'Traffic',
      features: 'Plan Features'
    },
    // Purchase related
    purchase: {
      buyNow: 'Buy Now',
      freeGet: 'Get Free',
      selectPeriod: 'Select Purchase Period',
      originalPrice: 'Original Price',
      finalPrice: 'Final Price',
      discount: 'Discount',
      couponCode: 'Coupon Code',
      applyCoupon: 'Apply Coupon',
      removeCoupon: 'Remove Coupon',
      confirmPurchase: 'Confirm Purchase',
      processing: 'Processing...',
      ownedPlan: 'Plan Owned',
      renewPlan: 'Renew Plan',
      repurchase: 'Repurchase'
    },
    // Modals
    modals: {
      purchaseTitle: 'Purchase Plan',
      purchaseDescription: 'Select purchase period and coupon, confirm order information',
      warningTitle: 'Purchase Plan Warning',
      warningDescription: 'You currently have another plan, please confirm related information before purchasing a new plan',
      importantNotice: 'Important Notice',
      planComparison: 'Plan Comparison',
      currentPlan: 'Current Plan',
      newPlan: 'New Plan',
      inUse: 'In Use',
      switchTo: 'Switch to',
      aboutToPurchase: 'About to Purchase',
      traffic: 'Traffic',
      devices: 'Devices',
      price: 'Price',
      unlimited: 'Unlimited',
      cancelPurchase: 'Cancel Purchase',
      planName: 'Plan Name:',
      purchasePeriod: 'Purchase Period:',
      planPrice: 'Plan Price:',
      coupon: 'Coupon:',
      finalAmount: 'Final Amount:',
      couponOptional: 'Coupon (Optional)',
      couponPlaceholder: 'Enter coupon code',
      apply: 'Apply',
      applied: 'Applied',
      couponAmount: 'Discount Amount:',
      originalPrice: 'Original Price',
      discount: 'Discount',
      finalAmountLabel: 'Final Amount',
      orderConfirmationTitle: 'Confirm Order Discounts',
      orderConfirmationDescription: 'Confirm the backend-calculated order amount before payment.',
      orderConfirmationCancel: 'Cancel order',
      orderConfirmationConfirm: 'Confirm and continue',
      subscriptionDeduction: 'Subscription deduction',
      balanceRefund: 'Credit returned',
      cancel: 'Cancel',
      creatingOrder: 'Creating order...',
      freeGet: 'Get Free',
      confirmPurchase: 'Confirm Purchase'
    },
    // Status and tips
    status: {
      noPlansAvailable: 'No plans available for this type',
      soldOut: 'Sold Out',
      currentPlan: 'Current Plan',
      cannotPurchase: 'Cannot Purchase',
      purchaseRestriction: 'Purchase Restriction',
      popular: 'Popular'
    },
    // Warning information
    warnings: {
      trafficReset: 'Purchasing another plan will reset your current traffic usage',
      trafficResetDetails: 'and immediately apply the new plan configuration:',
      unusedTrafficCleared: 'Current unused traffic will be cleared',
      newPlanEffective: 'New plan traffic quota will take effect immediately',
      deviceSpeedLimits: 'Device and speed limits will follow the new plan',
      downgradeCaution: 'If downgrading, please confirm your usage requirements',
      purchaseAdvice: 'It is recommended to purchase a new plan at the beginning of the month or when traffic is about to run out to avoid waste.',
      mobileWarningText: 'You currently have an active plan. Purchasing a new plan will:',
      immediateReplace: 'Immediately replace the current plan',
      clearRemaining: 'Clear remaining time and traffic of current plan',
      newPlanTakeEffect: 'New plan will take effect immediately',
      purchaseInfo: 'Purchase Information'
    },
    // Loading states
    loading: {
      loadingPlans: 'Loading plans...'
    },
    // Subscription periods
    periods: {
      monthly: 'Month',
      quarterly: 'Quarter',
      halfYearly: 'Half Year',
      yearly: 'Year',
      twoYearly: 'Two Years',
      threeYearly: 'Three Years',
      onetime: 'One-time',
      month: 'Monthly',
      quarter: 'Quarterly',
      halfYear: 'Half-yearly',
      year: 'Yearly',
      twoYear: 'Two-yearly',
      threeYear: 'Three-yearly',
      onetimePay: 'One-time',
      reset: 'Reset Package'
    },

    // Theme related
    themes: {
      basicService: 'Basic Plan Service',
      planNames: {
        standard: 'Standard',
        premium: 'Premium',
        enhanced: 'Enhanced'
      },
      features: {
        traffic: 'Traffic',
        clients: 'Online Clients',
        support: 'Technical Support',
        workOrderSupport: 'Ticket Support',
        onlineSupport: '24/7 Online Support',
        internationalNodes: 'International Nodes',
        domesticNodes: 'Domestic Relay Nodes',
        iplcNodes: 'IPLC Dedicated Nodes'
      },
      billing: {
        monthly: 'Month'
      }
    }
  },
  // {{ AURA-X: Add - 工单系统英文翻译. Confirmed via zhi___(ID:1737032800). }}
  tickets: {
    // 页面标题和描述
    title: 'Ticket System',
    description: 'Submit feedback and get technical support',
    breadcrumb: {
      tickets: 'Ticket System',
      myTickets: 'My Tickets'
    },
    // 按钮和操作
    actions: {
      refresh: 'Refresh',
      create: 'Create Ticket',
      createFirst: 'Create First Ticket',
      view: 'View',
      close: 'Close',
      reply: 'Reply',
      submit: 'Submit',
      submitting: 'Submitting...',
      cancel: 'Cancel'
    },
    // 卡片和列表
    list: {
      title: 'My Tickets',
      description: 'View and manage your submitted tickets',
      noTickets: 'No Tickets',
      noTicketsDesc: 'You haven\'t submitted any tickets yet',
      loading: 'Loading...'
    },
    // 工单状态
    status: {
      open: 'Open',
      closed: 'Closed',
      pending: 'Pending',
      replied: 'Replied',
      waitingReply: 'Waiting Reply'
    },
    // 优先级
    priority: {
      low: 'Low',
      medium: 'Medium',
      high: 'High',
      lowDesc: 'Low - General Issue',
      mediumDesc: 'Medium - Affects Usage',
      highDesc: 'High - Urgent Issue'
    },
    // {{ AURA-X: Modify - Remove screenshot reference from alert description. Confirmed via zhi___(). }}
    // 创建工单模态框
    createModal: {
      title: 'Create Ticket',
      description: 'Please describe your issue in detail, we will handle it as soon as possible',
      subject: 'Ticket Subject',
      subjectPlaceholder: 'Please briefly describe the issue',
      priority: 'Priority',
      priorityPlaceholder: 'Select priority',
      message: 'Issue Description',
      messagePlaceholder: 'Please describe your issue in detail, including specific error messages, operation steps, etc.',
      alertTitle: 'Tips',
      alertDescription: 'To resolve issues faster, please provide detailed descriptions',
      creating: 'Creating ticket...'
    },
    // 工单详情模态框
    detailModal: {
      title: 'Ticket Details',
      loading: 'Loading...',
      loadingContent: 'Loading ticket content...',
      noMessages: 'No messages',
      addReply: 'Add Reply',
      replyPlaceholder: 'Please enter your reply...',
      replying: 'Sending...',
      sendReply: 'Send Reply',
      closedNotice: 'Ticket is closed, cannot reply anymore',
      closeButton: 'Close'
    },
    // Toast消息
    messages: {
      createSuccess: 'Ticket created successfully',
      createFailed: 'Failed to create ticket',
      closeSuccess: 'Ticket closed successfully',
      closeFailed: 'Failed to close ticket',
      replySuccess: 'Reply sent successfully',
      replyFailed: 'Failed to send reply',
      loadFailed: 'Failed to load tickets',
      networkError: 'Network error, please try again later'
    }
  },

  // {{ AURA-X: Add - Documents页面多语言支持. Confirmed via zhi___(ID:1737032800). }}
  // 文档页面
  documents: {
    // 页面标题和描述
    title: 'Documentation',
    description: 'Detailed user guides and frequently asked questions',

    // 面包屑导航
    breadcrumb: {
      dashboard: 'Dashboard',
      documents: 'Documentation',
      documentList: 'Document List'
    },

    // 操作按钮
    actions: {
      refresh: 'Refresh',
      reload: 'Reload',
      viewDocument: 'View Document'
    },

    // 分类筛选
    categories: {
      all: 'All'
    },

    // 文档列表
    list: {
      noDocuments: 'No documents available',
      noDocumentsDesc: 'Administrator has not created any documents yet',
      updatedAt: 'Updated',
      loadingContent: 'Loading document content...',
      noContent: 'No content available',
      clickToView: 'Click to view details'
    },

    // 错误状态
    error: {
      loadFailed: 'Load Failed',
      loadDocumentsFailed: 'Failed to load documents',
      getDocumentDetailFailed: 'Failed to get document details'
    },

    // 加载状态
    loading: {
      loadingDocuments: 'Loading documents...'
    }
  },

  // {{ AURA-X: Add - Profile页面多语言支持. Confirmed via zhi___(ID:1737032800). }}
  // 个人资料页面
  profile: {
    // 页面标题和描述
    title: 'Profile',
    description: 'Manage your account settings and preferences',

    // 面包屑导航
    breadcrumb: {
      dashboard: 'Dashboard',
      profile: 'Profile',
      accountSettings: 'Account Settings'
    },

    // 安全设置
    security: {
      title: 'Security Settings',
      description: 'Change password and security options',
      currentPassword: 'Current Password',
      newPassword: 'New Password',
      confirmPassword: 'Confirm Password',
      currentPasswordPlaceholder: 'Enter current password',
      newPasswordPlaceholder: 'Enter new password',
      confirmPasswordPlaceholder: 'Re-enter new password',
      updatePassword: 'Update Password',
      updating: 'Updating...'
    },

    // 通知设置
    notifications: {
      title: 'Notification Settings',
      description: 'Configure email alerts and notification preferences',
      expireReminder: 'Expiration Email Reminder',
      expireReminderDesc: 'When enabled, an email reminder will be sent 24 hours before service expiration',
      trafficReminder: 'Traffic Email Reminder',
      trafficReminderDesc: 'When enabled, an email reminder will be sent when traffic usage reaches 80%'
    },

    // 订阅管理
    subscription: {
      title: 'Subscription Management',
      description: 'Manage your subscription links and security settings',
      resetTitle: 'Reset Subscription Link',
      resetDescription: 'After reset, the original subscription link will become invalid. Please update your client configuration in time.',
      resetButton: 'Reset Subscription Link',
      resetting: 'Resetting...'
    },

    // 消息提示
    messages: {
      passwordUpdated: 'Password updated successfully, redirecting to login page',
      passwordUpdateFailed: 'Failed to update password',
      expireReminderEnabled: 'Expiration email reminder enabled',
      expireReminderDisabled: 'Expiration email reminder disabled',
      trafficReminderEnabled: 'Traffic email reminder enabled',
      trafficReminderDisabled: 'Traffic email reminder disabled',
      notificationUpdateFailed: 'Failed to update notification settings',
      subscriptionReset: 'Subscription link has been reset, please update your client configuration',
      subscriptionResetFailed: 'Failed to reset subscription link'
    },

    // 表单验证
    validation: {
      currentPasswordRequired: 'Please enter current password',
      newPasswordRequired: 'Please enter new password',
      passwordMinLength: 'Password must be at least 6 characters',
      confirmPasswordRequired: 'Please confirm new password',
      passwordMismatch: 'Passwords do not match'
    },

    // 加载状态
    loading: {
      loadingProfile: 'Loading profile...'
    }
  },

  // Cool Theme
  cool: {
    navigation: {
      features: 'Features',
      pricing: 'Pricing',
      support: 'Support',
      register: 'Register',
      login: 'Login',
      userCenter: 'User Center'
    },

    hero: {
      subtitle: 'Seamless internet access and accelerated gaming experience',
      getStarted: 'Get Started'
    },

    features: {
      service: {
        title: 'Service',
        description: 'Committed to providing users with high-speed, stable, and cost-effective network relay services'
      },
      portable: {
        title: 'Portable Setup',
        description: 'With third-party clients, it can be used on mobile phones, computers, routers, game consoles, and TV boxes'
      },
      tutorial: {
        title: 'Tutorial',
        description: 'We carefully design tutorials with detailed step-by-step configuration instructions. Even zero-experience users can use it worry-free - just download software, copy and paste, and enjoy the best customized service'
      },
      stable: {
        title: 'Stable',
        description: 'We strictly comply with user privacy protection laws, use the strongest encryption during transmission, and are committed to protecting every user\'s privacy. Stable operation is our team\'s constant pursuit'
      }
    },

    services: {
      title: 'Tailored Services for You',
      subtitle: 'Reliable infrastructure with many features you love',
      highSpeed: 'High Speed & Stable',
      portableSetup: 'Portable Setup',
      costSaving: 'Cost Saving',
      globalConnect: 'Global Connection',
      carrierFriendly: 'Carrier Friendly',
      multiAppCompatible: 'Multi-App Compatible'
    },

    pricing: {
      title: 'Choose Your Plan',
      subtitle: 'Flexible pricing plans to meet the different needs of individual users and enterprise customers',
      recommended: 'Recommended',
      prepaidNotice: 'All plans are prepaid services, effective immediately after purchase and billing begins',
      enterpriseNotice: 'Enterprise users can contact us for customized solutions and bulk discounts',
      planTypes: {
        regular: 'Regular Plans',
        onetime: 'One-time Plans'
      },
      periods: {
        monthly: 'Monthly',
        quarterly: 'Quarterly',
        halfYearly: 'Half-Yearly',
        yearly: 'Yearly',
        onetime: 'One-time',
        price: 'Price'
      },
      description: {
        traffic: 'Traffic',
        devices: 'Devices',
        unlimited: 'Unlimited',
        unlimitedSpeed: 'Unlimited Speed'
      },
      units: {
        gb: 'GB',
        tb: 'TB',
        mbps: 'Mbps',
        device: 'Device',
        devices: 'Devices'
      },
      selectPlan: 'Select Plan'
    },

    footer: {
      description: 'Providing professional network acceleration solutions for you to enjoy unlimited network experience.',
      commitment: 'We are committed to providing secure, stable, and high-speed network services for global users.',
      services: {
        title: 'Services',
        networkAcceleration: 'Network Acceleration',
        privacyProtection: 'Privacy Protection',
        enterpriseSolution: 'Enterprise Solution',
        technicalSupport: 'Technical Support'
      },
      support: {
        title: 'Support',
        helpCenter: 'Help Center',
        tutorials: 'Tutorials',
        faq: 'FAQ'
      },
      legal: {
        title: 'Legal',
        userAgreement: 'User Agreement',
        privacyPolicy: 'Privacy Policy',
        refundPolicy: 'Refund Policy',
        disclaimer: 'Disclaimer'
      }
    }
  },

  // Jobfolio Theme
  jobfolio: {
    navigation: {
      features: 'Features',
      pricing: 'Pricing',
      about: 'About',
      contact: 'Contact',
      login: 'Login',
      getStarted: 'Get Started'
    },

    hero: {
      badge: 'High-Speed Stable Network',
      title: {
        speed: 'Lightning Network',
        enjoy: 'Enjoy',
        freedom: 'Freedom'
      },
      subtitle: 'Connect to premium global nodes and experience ultra-fast, stable network services',
      getStarted: 'Get Started'
    },

    features: {
      title: 'Features',
      subtitle: 'Providing you with the highest quality network service experience, connecting every corner of the world',
      items: {
        speed: {
          title: 'Lightning Connection',
          description: 'Premium global nodes with intelligent routing optimization, providing millisecond-level network response speed.'
        },
        security: {
          title: 'Secure & Reliable',
          description: 'Military-grade encryption technology with multi-layer security protection, ensuring your network data is completely secure.'
        },
        global: {
          title: 'Global Coverage',
          description: 'Server nodes distributed worldwide, ensuring stable network services no matter where you are.'
        },
        multiDevice: {
          title: 'Multi-Device Support',
          description: 'Support for Windows, Mac, iOS, Android and other devices, one-click connection, enjoy network anywhere, anytime.'
        },
        smartOptimization: {
          title: 'Smart Optimization',
          description: 'AI-powered intelligent routing algorithm automatically selects optimal routes, ensuring network connections remain in optimal state.'
        },
        support247: {
          title: '24/7 Support',
          description: 'Professional technical team provides round-the-clock online support, ready to solve any issues during usage.'
        }
      }
    },

    pricing: {
      title: 'Pricing Plans',
      subtitle: 'Choose the plan that suits you best and enjoy professional network services',
      loading: 'Loading pricing information...',
      error: 'Failed to load pricing information',
      mostPopular: 'Most Popular',
      selectPlan: 'Select Plan',
      free: 'Free',
      monthly: 'Monthly',
      quarterly: 'Quarterly',
      halfYearly: 'Semi-Annual',
      yearly: 'Annual',
      onetime: 'One-time',
      contactService: 'Contact Service'
    },

    about: {
      title: 'About Us',
      subtitle: 'We are committed to providing the highest quality network services to global users, enabling everyone to freely access the internet.',
      items: {
        professionalTeam: {
          title: 'Professional Team',
          description: 'Professional team with years of network technology experience, providing reliable technical support.'
        },
        globalService: {
          title: 'Global Service',
          description: 'Servers deployed in multiple countries and regions worldwide, providing nearby access services for users.'
        },
        userFirst: {
          title: 'User First',
          description: 'Always putting user experience first, continuously optimizing service quality and user satisfaction.'
        }
      },
      stats: {
        globalNodes: 'Global Nodes',
        serviceCountries: 'Service Countries',
        activeUsers: 'Active Users',
        technicalSupport: 'Technical Support'
      }
    },

    contact: {
      title: 'Contact Us',
      subtitle: 'Have any questions or suggestions? We are always here to help',
      methods: {
        ticket: {
          title: 'Ticket Support',
          description: 'Submit tickets for professional technical support'
        },
        onlineService: {
          title: 'Online Service',
          description: '7x24 hours online service'
        },
        telegram: {
          title: 'TG Group',
          description: 'Join our official Telegram group'
        }
      },
      cta: {
        title: 'Start Your Network Journey Now',
        subtitle: 'Join us and experience ultra-fast, stable network services',
        button: 'Get Started'
      }
    },

    footer: {
      description: 'Professional network service provider, committed to providing secure, stable, and high-speed network connection services to global users.',
      copyright: 'All rights reserved.',
      sections: {
        products: {
          title: 'Products',
          features: 'Features',
          pricing: 'Pricing',
          clientDownload: 'Client Download',
          tutorials: 'Tutorials'
        },
        support: {
          title: 'Support',
          contact: 'Contact Us',
          helpCenter: 'Help Center',
          terms: 'Terms of Service',
          privacy: 'Privacy Policy'
        }
      }
    }
  },

  // Zujike Theme Translations
  zujike: {
    common: {
      scrollTip: 'Scroll Down'
    },
    navigation: {
      home: 'Home',
      userCenter: 'User Center',
      login: 'Login'
    },
    hero: {
      title: {
        line1: {
          prefix: '',
          highlight: 'Planet',
          suffix: ' Seven'
        },
        line2: 'Steady, from here'
      },
      startButton: 'Get Started'
    },
    techFeatures: {
      title: 'Advantages',
      eyebrow: 'Connectivity',
      headline: {
        lead: 'Six capabilities that keep',
        accent: 'every connection steady'
      },
      subtitle: 'Nearby entry, spare bandwidth, and failover that happens before you notice. All you have to do is connect.',
      items: {
        nodes: {
          index: '01',
          metric: 'Global',
          unit: 'Regions',
          title: 'Curated orbital nodes',
          description: 'Backbone relays are placed by region so traffic enters nearby. Cross-border sessions find the closest star on their own.'
        },
        backbone: {
          index: '02',
          metric: '1000',
          unit: 'Mbps',
          title: 'Enterprise backbone',
          description: 'International transit with enterprise egress keeps evening peaks from collapsing. Browsing, calls, and HD playback keep their headroom.'
        },
        routing: {
          index: '03',
          metric: 'Auto',
          unit: 'Route',
          title: 'Smart split routing',
          description: 'Local sites stay direct and overseas traffic takes the accelerated path automatically. One less manual switch, one less drop.'
        },
        probe: {
          index: '04',
          metric: 'Live',
          unit: 'Health',
          title: 'Live health checks',
          description: 'Node health is probed continuously. Congested or failed routes leave the orbit, so you stay on a line that is still lit.'
        },
        streaming: {
          index: '05',
          metric: 'HD',
          unit: 'Media',
          title: 'Streaming-tuned paths',
          description: 'Routes for Netflix, Disney+, and YouTube are tuned on their own. Playback stays continuous, and buffering shows up less.'
        },
        devices: {
          index: '06',
          metric: '6+',
          unit: 'Platforms',
          title: 'One subscription, every device',
          description: 'Windows, macOS, iOS, Android, Linux, and routers share one subscription. Import the link and you are underway.'
        }
      }
    },
    pricing: {
      title: 'Plans',
      headline: 'Regional routes, subscribed by plan',
      loading: 'Loading plan information...',
      error: 'Failed to load plan information',
      fallback: 'Showing default plan information',
      buy: 'Purchase',
      note: '※ Global multi-region high-speed nodes with intelligent low-latency routing for reliable connectivity anywhere',
      monthly: 'Month',
      quarterly: 'Quarter',
      halfYearly: 'Half Year',
      yearly: 'Year',
      onetime: 'One-time',
      contactService: 'Please contact customer service',
      planTypes: {
        regular: 'Regular Plans',
        onetime: 'One-time Plans'
      },
      noPlansAvailable: 'No Plans Available',
      switchPlanType: 'Please switch to another plan type'
    },
    defense: {
      title: 'Encryption',
      headline: 'Encrypted the whole way, with no logs kept',
      description: {
        line1: 'Powered by TLS 1.3 and next-gen VLESS / Trojan / Hysteria2 protocols',
        line2: 'Full-tunnel encryption with strict zero-log policy to keep every connection fast and private'
      },
      button: 'Get Started Now',
      note: 'One-click subscription across Windows, macOS, iOS, Android, Linux and routers'
    },
    footer: {
      slogan: 'Routes by region, used by plan',
      description: 'Manage your subscription from anywhere. Nodes, traffic, orders, and referral rewards all live in the panel.',
      copyright: '©',
      dashboard: 'Enter Dashboard'
    }
  },

  // Malio主题翻译
  malio: {
    navigation: {
      home: 'Home',
      features: 'Features',
      pricing: 'Pricing',
      support: 'Support',
      userCenter: 'User Center',
      login: 'Login'
    },
    hero: {
      newBadge: 'New',
      newText: 'New experience, coming soon',
      title: 'High-Speed Stable Network Acceleration Service',
      description: 'Providing global multi-node, high-speed stable network acceleration services for unlimited network experience. Supporting multiple protocols, intelligent routing optimization, and 7x24 technical support.',
      startButton: 'Get Started',
      userCenterLink: 'Enter User Center',
      loginLink: 'Already have an account? Login now'
    },
    features: {
      title: 'Why Choose Us',
      subtitle: 'We provide industry-leading network acceleration services for the ultimate network experience',
      items: {
        globalNodes: {
          title: 'Global Nodes',
          description: 'High-speed nodes covering major global regions, intelligently selecting optimal paths to ensure connection speed and stability.'
        },
        highSpeed: {
          title: 'High Speed & Stable',
          description: 'Using enterprise-grade servers and premium bandwidth, providing 99.9% service availability and ultra-low latency experience.'
        },
        security: {
          title: 'Secure Encryption',
          description: 'Using military-grade encryption technology to protect your data transmission security, with absolute privacy protection.'
        },
        multiDevice: {
          title: 'Multi-Device Support',
          description: 'Supporting Windows, Mac, iOS, Android and other devices, one account for all platforms.'
        },
        smartRouting: {
          title: 'Smart Routing',
          description: 'Automatically detecting network conditions, intelligently switching to optimal nodes to ensure you always enjoy the best network experience.'
        },
        support247: {
          title: '7x24 Support',
          description: 'Professional technical team providing 7x24 online support, ready to solve any problems during usage.'
        }
      }
    },
    pricing: {
      title: 'Choose Your Perfect Plan',
      subtitle: 'Flexible pricing plans to meet different user needs',
      loading: 'Loading plan information...',
      error: 'Failed to load plan information',
      retry: 'Retry',
      recommended: 'Recommended',
      selectButton: 'Select Plan',
      monthly: 'Month',
      quarterly: 'Quarter',
      halfYearly: 'Half Year',
      yearly: 'Year',
      onetime: 'One-time',
      contactService: 'Please contact customer service',
      planTypes: {
        regular: 'Regular Plans',
        onetime: 'One-time Plans'
      },
      popularBadge: 'Popular',
      description: {
        traffic: 'Traffic',
        devices: 'Devices',
        unlimited: 'Unlimited',
        unlimitedSpeed: 'Unlimited Speed'
      }
    },
    callout: {
      subtitle: 'Not just one reason to choose us',
      title: 'Just some statistics',
      servers: 'Servers',
      regions: 'Regions',
      users: 'Users'
    },
    reviews: {
      title: 'User Reviews',
      subtitle: 'See what users really think about our service',
      items: {
        review1: {
          user: 'Mr. Zhang',
          position: 'Software Engineer',
          review: 'Been using it for over half a year, very stable speed and timely customer service response. Especially smooth for Netflix streaming without any buffering.'
        },
        review2: {
          user: 'Ms. Li',
          position: 'Designer',
          review: 'Clean and easy-to-use interface with fast connection speed. No issues with multiple devices simultaneously, great value for money.'
        },
        review3: {
          user: 'Mr. Wang',
          position: 'Product Manager',
          review: 'Very professional technical support, quick problem resolution. Wide node coverage, works perfectly no matter where I travel for business.'
        },
        review4: {
          user: 'Ms. Chen',
          position: 'Freelancer',
          review: 'Reasonable pricing and stable service. The customer service is particularly good, always responding promptly to questions. Highly recommend to friends.'
        },
        review5: {
          user: 'Mr. Liu',
          position: 'Student',
          review: 'As a student, the price is very affordable. Fast internet speed, smooth video streaming and gaming without any lag issues.'
        },
        review6: {
          user: 'Ms. Zhao',
          position: 'Foreign Trade Worker',
          review: 'Need to access overseas websites frequently for work, this service has been a great help. Stable connection and fast speed, greatly improved work efficiency.'
        }
      }
    },
    cta: {
      title: 'Ready to Get Started?',
      subtitle: 'Register now and enjoy high-speed stable network acceleration service',
      button: 'Register Now'
    },
    support: {
      title: 'Need Help?',
      subtitle: 'Our professional team is always ready to provide support',
      onlineChat: {
        title: 'Online Chat',
        description: '7x24 online customer service support, ready to answer your questions anytime',
        link: 'Contact Us'
      },
      emailSupport: {
        title: 'Email Support',
        description: 'Send us an email and we will reply within 24 hours',
        link: 'Contact Us'
      }
    },
    sections: {
      dataCenter: {
        badge: 'Global Data Centers',
        title: 'High-Performance Network Infrastructure',
        description: 'We deploy high-performance data centers in major regions worldwide, using BGP multi-line access to ensure you enjoy ultra-fast network experience wherever you are.'
      },
      streaming: {
        badge: 'Streaming Unlock',
        title: 'Enjoy Global Content',
        description: 'Specially optimized streaming nodes support mainstream platforms like Netflix, Spotify, HBO, allowing you to enjoy global content without geographical restrictions.'
      },
      smartRouting: {
        title: 'Smart Routing Optimization',
        description: 'Using advanced smart routing algorithms, real-time network monitoring, automatic optimal path selection to ensure you always enjoy the best network performance.',
        features: {
          monitoring: 'Real-time Network Monitoring',
          pathSelection: 'Smart Path Selection',
          failover: 'Automatic Failover'
        }
      }
    },
    footer: {
      description: 'Providing global high-speed and stable network acceleration services, allowing you to enjoy unlimited network experience.',
      quickLinks: {
        title: 'Quick Links',
        home: 'Home',
        features: 'Features',
        pricing: 'Pricing',
        support: 'Support'
      },
      services: {
        title: 'Services',
        plans: 'Plans',
        dashboard: 'Dashboard',
        servers: 'Servers',
        orders: 'Orders'
      },
      contact: {
        title: 'Contact Us'
      },
      copyright: 'All rights reserved.'
    }
  },
  guestPurchase: {
    registerInfo: 'Registration Info',
    registerAndBuy: 'Register & Purchase',
    processing: 'Processing...',
    couponOptional: 'Coupon (Optional)',
    couponInvalid: 'Coupon is invalid or expired',
    registerFailed: 'Registration failed, please try again',
    orderCreated: 'Order created! Redirecting to payment...',
    submitFailed: 'Submission failed, please try again'
  }
// {{ AURA-X: Fix - 使用双重类型断言绕过严格类型检查. Confirmed via zhi___(). }}
} as unknown as TranslationMessages

export default enUS
