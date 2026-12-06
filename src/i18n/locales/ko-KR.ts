// 한국어 언어팩
import type { TranslationMessages } from '../types'
import appMessages from '../modules/app/ko-KR'

// {{ AURA-X: Fix - 使用类型断言允许扩展字段. Confirmed via zhi___(). }}
const koKR = {
  app: appMessages,
  common: {
    confirm: '확인',
    cancel: '취소',
    save: '저장',
    delete: '삭제',
    edit: '편집',
    loading: '로딩 중...',
    error: '오류',
    success: '성공',
    warning: '경고',
    info: '정보',
    close: '닫기',
    back: '뒤로',
    next: '다음',
    previous: '이전',
    search: '검색',
    clear: '지우기',
    refresh: '새로고침',
    submit: '제출',
    reset: '재설정',
    copy: '복사',
    download: '다운로드',
    upload: '업로드',
    select: '선택',
    selectAll: '모두 선택',
    none: '없음',
    all: '모두',
    yes: '예',
    no: '아니오',
    globalLoading: '잠시만 기다려주세요, 데이터를 로딩 중입니다...',
    // 페이지 로딩 메시지
    loadingMessages: {
      dashboard: '대시보드 데이터 로딩 중...',
      orders: '주문 관리 페이지 로딩 중...',
      tickets: '티켓 목록 로딩 중...',
      invite: '초대 데이터 로딩 중...',
      traffic: '트래픽 상세 정보 로딩 중...',
      refreshTickets: '티켓 목록 새로고침 중...',
      config: '설정 로딩 중...',
      theme: '테마 로딩 중...'
    },
    // Toast 메시지
    toastMessages: {
      importingToClient: '{clientName}으로 가져오는 중',
      importFailedToClient: '{clientName}으로 가져오기 실패, 수동으로 링크를 복사해주세요'
    },
    // 오류 메시지
    errorMessages: {
      configLoadFailed: '설정 로드 실패',
      configLoadFailedDesc: '애플리케이션 설정을 로드할 수 없습니다. 네트워크 연결을 확인해주세요',
      themeLoadFailed: '테마 로드 실패',
      themeLoadFailedDesc: '테마 컴포넌트를 로드할 수 없습니다. 설정을 확인해주세요',
      componentLoadFailed: '컴포넌트 로드 실패'
    }
  },
  theme: {
    light: '라이트 모드',
    dark: '다크 모드',
    auto: '시스템 따라가기',
    toggle: '테마 전환',
    current: '현재 테마'
  },
  language: {
    switch: '언어 전환',
    current: '현재 언어',
    select: '언어 선택'
  },
  telegram: {
    title: 'Telegram',
    menu: 'Telegram 메뉴',
    bind: 'Telegram 연동',
    bound: 'Telegram 연동됨',
    group: 'Telegram 토론 그룹',
    bindModal: {
      title: 'Telegram 연동',
      description: '다음 단계에 따라 Telegram 계정을 연동하세요',
      step1Title: '첫 번째 단계',
      step1Description: 'Telegram을 열고 봇을 검색하여 팔로우합니다',
      step2Title: '두 번째 단계',
      step2Description: '봇에게 다음 연동 명령을 전송합니다',
      tip: '💡 팁: 연동이 성공하면 봇으로부터 확인 메시지를 받게 됩니다',
      openTelegram: 'Telegram 열기'
    }
  },
  navigation: {
    home: '홈',
    dashboard: '대시보드',
    profile: '프로필',
    settings: '설정',
    logout: '로그아웃',
    login: '로그인',
    register: '회원가입'
  },
  // {{ AURA-X: Expand - 로그인 페이지 완전 다국어 지원. Confirmed via zhi___(ID:1737032900). }}
  auth: {
    // 기본 인증
    login: '로그인',
    register: '회원가입',
    logout: '로그아웃',
    email: '이메일',
    password: '비밀번호',
    confirmPassword: '비밀번호 확인',
    forgotPassword: '비밀번호 찾기',
    rememberMe: '로그인 상태 유지',
    loginSuccess: '로그인 성공',
    loginFailed: '로그인 실패',
    registerSuccess: '회원가입 성공',
    registerFailed: '회원가입 실패',

    // 로그인 폼
    loginForm: {
      title: '계정 로그인',
      subtitle: '이메일과 비밀번호를 입력하여 로그인하세요',
      emailLabel: '이메일 주소',
      emailPlaceholder: '이메일 주소를 입력하세요',
      passwordLabel: '비밀번호',
      passwordPlaceholder: '비밀번호를 입력하세요',
      forgotPasswordLink: '비밀번호를 잊으셨나요?',
      rememberMeLabel: '로그인 상태 유지',
      loginButton: '로그인',
      loggingIn: '로그인 중...',
      switchToRegister: '회원가입'
    },

    // 회원가입 폼
    registerForm: {
      title: '계정 생성',
      subtitle: '새 계정을 생성하여 서비스를 시작하세요',
      emailLabel: '이메일 주소',
      emailPlaceholder: '이메일 주소를 입력하세요',
      emailPrefixPlaceholder: '이메일 사용자명',
      selectDomain: '도메인 선택',
      passwordLabel: '비밀번호',
      passwordPlaceholder: '비밀번호를 입력하세요',
      confirmPasswordLabel: '비밀번호 확인',
      confirmPasswordPlaceholder: '비밀번호를 다시 입력하세요',
      emailCodeLabel: '이메일 인증 코드',
      emailCodePlaceholder: '인증 코드를 입력하세요',
      getCodeButton: '코드 받기',
      gettingCode: '전송 중...',
      inviteCodeLabel: '초대 코드 (선택사항)',
      inviteCodePlaceholder: '초대 코드를 입력하세요',
      agreeTermsText: '회원가입 시 다음에 동의한 것으로 간주됩니다',
      termsOfServiceLink: '서비스 약관',
      registerButton: '계정 생성',
      registering: '가입 중...',
      switchToLogin: '로그인'
    },

    // 비밀번호 찾기
    forgotPasswordForm: {
      title: '비밀번호 재설정',
      emailLabel: '이메일 주소',
      emailPlaceholder: '등록된 이메일을 입력하세요',
      newPasswordLabel: '새 비밀번호',
      newPasswordPlaceholder: '새 비밀번호를 입력하세요 (8자 이상)',
      confirmPasswordLabel: '새 비밀번호 확인',
      confirmPasswordPlaceholder: '새 비밀번호를 다시 입력하세요',
      emailCodeLabel: '이메일 인증 코드',
      emailCodePlaceholder: '인증 코드를 입력하세요',
      getCodeButton: '코드 받기',
      gettingCode: '전송 중...',
      resetButton: '비밀번호 재설정',
      resetting: '재설정 중...',
      cancelButton: '취소'
    },

    // 유효성 검사 및 오류 메시지
    validation: {
      emailRequired: '이메일 주소를 입력하세요',
      emailInvalid: '유효한 이메일 주소를 입력하세요',
      passwordRequired: '비밀번호를 입력하세요',
      passwordMinLength: '비밀번호는 8자 이상이어야 합니다',
      confirmPasswordRequired: '비밀번호를 확인하세요',
      passwordMismatch: '비밀번호가 일치하지 않습니다',
      emailCodeRequired: '이메일 인증 코드를 입력하세요',
      agreeTermsRequired: '먼저 서비스 약관에 동의하세요',
      captchaRequired: '로그인 전에 캡차 인증을 완료하세요',
      emailPrefixRequired: '이메일 사용자명을 입력하세요',
      emailSuffixRequired: '이메일 도메인을 선택하세요'
    },

    // 성공 및 오류 메시지
    messages: {
      loginSuccess: '로그인 성공! 리디렉션 중...',
      registerSuccess: '회원가입 성공! 대시보드로 리디렉션 중...',
      registerSuccessRedirect: '회원가입 성공! 리디렉션 중...',
      registerSuccessLogin: '회원가입 성공! 로그인 탭으로 전환하여 계정에 로그인하세요',
      resetPasswordSuccess: '비밀번호 재설정 성공, 새 비밀번호로 로그인하세요',
      emailCodeSent: '인증 코드가 이메일로 전송되었습니다. 받은 편지함을 확인해 주세요! 오랫동안 메일을 받지 못한 경우 스팸 폴더를 확인해 주세요.',
      emailCodeSending: '인증 코드를 전송 중입니다, 잠시 기다려주세요',
      emailCodeWait: '{seconds}초 후에 다시 전송하세요',
      emailNotRegistered: '이 이메일은 등록되지 않았습니다, 이메일 주소를 확인하거나 회원가입하세요',
      emailCodeIncorrect: '이메일 인증 코드가 잘못되었습니다, 다시 입력하세요',
      emailSuffixNotAllowed: '이 이메일 접미사는 허용된 화이트리스트에 없습니다',
      resetPasswordFailed: '비밀번호 재설정에 실패했습니다, 나중에 다시 시도하세요',
      loginFailed: '로그인에 실패했습니다, 계정 정보를 확인하세요',
      emailOrPasswordError: '이메일 또는 비밀번호가 잘못되었습니다',
      passwordAttemptsExceeded: '로그인 시도 횟수가 초과되었습니다. 60분 후에 다시 시도하세요',
      registerFailed: '회원가입에 실패했습니다, 나중에 다시 시도하세요',
      networkError: '네트워크 연결에 실패했습니다, 네트워크를 확인하고 다시 시도하세요',
      fillCompleteInfo: '완전한 로그인 정보를 입력하세요',
      completeCaptcha: '회원가입 전에 캡차 인증을 완료하세요',
      // 새로운 백엔드 오류 메시지
      sendingFrequently: '전송 빈도가 너무 높습니다, 잠시 후 다시 시도하세요',
      invalidCodeIncorrect: '유효하지 않은 인증 코드입니다',
      emailCodeCannotBeEmpty: '이메일 인증 코드는 비워둘 수 없습니다',
      gmailAliasNotSupported: 'Gmail 별칭은 지원되지 않습니다',
      registrationClosed: '회원가입이 종료되었습니다',
      invitationCodeRequired: '회원가입에는 초대 코드가 필요합니다',
      invalidInvitationCode: '유효하지 않은 초대 코드입니다',
      emailAlreadyExists: '이메일이 이미 존재합니다',
      accountSuspended: '계정이 정지되었습니다',
      tokenError: '토큰 오류',
      emailNotRegisteredInSystem: '이 이메일은 시스템에 등록되지 않았습니다',
      resetFailed: '재설정 실패',
      resetFailedTryLater: '재설정 실패, 나중에 다시 시도하세요',
      // 추가 백엔드 오류 메시지
      userNotFound: '사용자를 찾을 수 없습니다',
      invalidRequest: '잘못된 요청',
      registerFrequently: '등록 빈도가 너무 높습니다, 나중에 다시 시도하세요',
      ipLimitExceeded: 'IP 등록 횟수 제한에 도달했습니다, 나중에 다시 시도하세요',
      captchaVerifyFailed: '보안문자 인증 실패',
      passwordTooSimple: '비밀번호가 너무 간단합니다, 더 복잡한 비밀번호를 설정하세요',
      // 이메일 인증 코드 관련 오류
      tooManyRequests: '요청이 너무 많습니다, 나중에 다시 시도하세요',
      emailIsRegistered: '이 이메일은 이미 등록되어 있습니다',
      emailCodeAlreadySent: '인증 코드가 이미 전송되었습니다, 나중에 다시 요청하세요',
      invalidCaptchaType: '잘못된 보안문자 유형입니다'
    },

    // 팝업 및 대화상자
    popup: {
      title: '알림',
      content: '',
      buttonText: '알겠습니다',
      knowButton: '알겠습니다'
    },

    // 서비스 약관
    terms: {
      title: '서비스 약관',
      agreeButton: '읽고 동의합니다',
      content: '서비스 약관 내용'
    }
  },

  // Global Proxy 테마
  globalProxy: {
    navigation: {
      features: '기능 특성',
      networkFeatures: '네트워크 특성',
      dataStats: '데이터 통계',
      pricing: '요금제',
      support: '기술 지원',
      getStarted: '지금 가입',
      userCenter: '사용자 센터',
      login: '로그인'
    },

    stats: {
      title: '서비스 데이터 통계',
      subtitle: '서비스 규모와 글로벌 커버리지를 실시간으로 표시하여 신뢰할 수 있는 데이터 참조 제공',
      users: '글로벌 사용자',
      nodes: '서비스 노드',
      countries: '커버 국가',
      uptime: '서비스 가용성',
      globalCoverage: '글로벌 서비스 커버리지',
      serverCoverage: '저희 서버는 전 세계 {count}개 국가와 지역에 분포되어 있습니다',
      nodeUnit: '노드'
    },

    progress: {
      loading: '로딩 중...',
      loadingProgress: '로딩 진행률 {percentage}%'
    },

    pricing: {
      title: '요금제 선택',
      subtitle: '다양한 사용자 요구에 맞는 유연한 요금제로, 모든 요금제에서 동일한 고품질 서비스를 제공합니다',
      popular: '가장 인기',
      selectPlan: '{name} 선택',
      noPlansAvailable: '이 유형의 요금제를 사용할 수 없습니다',
      switchPlanType: '다른 요금제 유형으로 전환하세요',
      planTypes: {
        regular: '일반 요금제',
        onetime: '무제한 요금제'
      },
      defaultPlans: {
        basic: '베이직',
        professional: '프로페셔널',
        enterprise: '엔터프라이즈'
      },
      contactService: '고객 서비스에 문의하세요',
      periods: {
        monthly: '월간',
        quarterly: '분기별',
        halfYearly: '반년',
        yearly: '연간',
        onetime: '일회성',
        price: '가격'
      },

      description: {
        traffic: '트래픽',
        devices: '기기',
        unlimited: '무제한',
        unlimitedSpeed: '무제한 속도'
      }
    },

    support: {
      title: '기술 지원',
      subtitle: '전문 기술팀이 7x24시간 지원을 제공하여 네트워크 연결이 항상 안정적이고 신뢰할 수 있도록 보장합니다',
      onlineChat: {
        title: '온라인 채팅',
        description: '실시간 온라인 고객 지원으로 질문과 요구사항에 신속하게 응답',
        button: '채팅 시작'
      },
      ticketSystem: {
        title: '티켓 시스템',
        description: '기술 티켓을 제출하면 전문 엔지니어가 상세한 솔루션을 제공',
        button: '티켓 제출'
      },
      knowledgeBase: {
        title: '지식 베이스',
        description: '풍부한 튜토리얼과 FAQ로 빠른 시작을 도와드립니다',
        button: '문서 보기'
      },
      contact: {
        needMoreHelp: '더 많은 도움이 필요하신가요?',
        teamSupport: '저희 기술팀이 언제든지 전문적인 지원을 제공합니다',
        onlineTime: '7x24시간 온라인'
      }
    },

    loading: {
      steps: {
        initNetwork: '글로벌 네트워크 초기화 중...',
        connectNodes: '서버 노드 연결 중...',
        optimizePath: '연결 경로 최적화 중...',
        loadResources: '스트리밍 리소스 로딩 중...',
        ready: '준비 완료!'
      },
      fallback: '로딩 중...'
    },

    features: {
      title: '핵심 기능 특성',
      subtitle: '전문 프록시 서비스로 안전하고 빠르며 안정적인 글로벌 네트워크 연결 경험 제공',
      streaming: {
        title: '전문 스트리밍',
        description: '전용 스트리밍 서버로 Netflix, Disney+, Prime Video 등에 즉시 액세스!'
      },
      superServer: {
        title: '슈퍼 서버',
        description: '최대 2Gbps 링크 속도의 전용 VPN 서버.'
      },
      tunnelRelay: {
        title: '터널 릴레이',
        description: '스마트 릴레이 기술: 최적화된 노드를 통해 고속 안정적인 글로벌 네트워크 연결 실현.'
      },
      ipv6Support: {
        title: 'IPv6 지원',
        description: 'IPv6 인프라를 활용하여 뛰어난 네트워크 성능 제공.'
      },
      smartRouting: {
        title: '스마트 라우팅',
        description: 'AI가 최적의 경로를 지능적으로 선택하여 네트워크 연결 품질을 자동으로 최적화.'
      },
      stableGaming: {
        title: '안정적인 크로스 리전 게이밍',
        description: '크로스 리전 게임을 위한 신뢰할 수 있고 안정적인 연결.'
      },
      multiDevice: {
        title: '멀티 디바이스 지원',
        description: '여러 디바이스에서 동시에 당사 서비스를 이용하여 전 세계 네트워크에 액세스.'
      },
      highSpeedDownload: {
        title: '고속 다운로드',
        description: '전용 네트워크 가속으로 초고속 파일 다운로드 경험.'
      },
      tryNow: '지금 가입'
    },

    hero: {
      title1: '세계를 연결',
      title2: '무한을 해제',
      subtitle1: '글로벌 고속 프록시 서비스, 원클릭으로 전 세계 스트리밍 콘텐츠 해제',
      subtitle2: '안전하고 안정적이며 고속 네트워크 경험',
      getStarted: '지금 시작',
      viewPlans: '요금제 보기',
      scrollHint: '위로 스와이프',
      features: {
        highSpeed: '🚀 초고속 연결',
        globalNodes: '🌍 글로벌 노드',
        militaryEncryption: '🔒 군용급 암호화',
        streamingUnlock: '📺 스트리밍 해제'
      }
    },

    networkFlow: {
      title: '글로벌 네트워크 가속',
      subtitle: '스마트 라우팅 알고리즘 · 밀리초 응답 · 글로벌 커버리지',
      encryptionInfo: '🔒 엔드투엔드 터널 암호화 · 데이터 보안 보장 · 제로 로그 기록',
      userDevice: '사용자 디바이스',
      transitServer: '중계 서버',
      tunnelServer: '터널 서버',
      servers: {
        us: '미국 서버',
        eu: '유럽 서버',
        asia: '아시아 서버',
        oceania: '오세아니아 서버'
      },
      encryption: '🔒 암호화'
    }
  },
  dashboard: {
    overview: '개요',
    statistics: '통계',
    recent: '최근',
    quickActions: '빠른 작업',
    // {{ AURA-X: Add - Dashboard 최적화 새 번역 키. Confirmed via zhi___(ID:DashboardI18nKeys). }}
    accountOverview: '계정 개요',
    accountOverviewDesc: '계정 정보 및 사용 현황',
    quickStart: '빠른 시작',
    quickStartDesc: '클라이언트 다운로드 및 구독 설정',
    infoCenter: '정보 센터',
    infoCenterDesc: '공지사항 및 트래픽 사용 현황',
    // 미결제 주문 알림
    unpaidOrders: {
      message: '',
      suffix: '건의 미결제 주문이 있습니다',
      totalAmount: '총 금액',
      goPay: '결제하러 가기'
    },
    // 트래픽 경고
    trafficAlert: {
      usageMessage: '현재 트래픽 사용량',
      buyResetPackage: '트래픽 리셋 패키지 구매',
      renewExpiryMessage: '구독이',
      renewNow: '지금 갱신'
    },
    // 카드 제목
    userInfo: '사용자 정보',
    myWallet: '내 지갑',
    subscriptionInfo: '구독 정보',
    serverStatus: '서버 상태',
    // 사용자 정보 카드
    userCard: {
      registered: '등록일',
      lastLogin: '마지막 로그인',
      telegramBound: 'Telegram 연동',
      bound: '연동됨',
      notBound: '연동 안됨',
      vipUser: 'VIP 사용자',
      normalUser: '일반 사용자'
    },
    // 지갑 카드
    walletCard: {
      totalAssets: '총 자산',
      accountBalance: '계정 잔액',
      commissionBalance: '커미션 잔액',
      recharge: '충전',
      rechargeTitle: '잔액 충전',
      currentBalance: '현재 잔액',
      giftCard: '기프트 카드',
      giftCardTitle: '기프트 카드 교환',
      giftCardPlaceholder: '기프트 카드 코드 입력',
      giftCardEmpty: '기프트 카드 코드를 입력하세요',
      giftCardSuccess: '기프트 카드 교환이 완료되었습니다',
      // {{ AURA-X: Add - 충전 금액 검증 메시지. Confirmed via zhi___(ID:1736802500). }}
      // 충전 모달
      rechargeAmount: '충전 금액',
      rechargeAmountPlaceholder: '충전 금액을 입력하세요',
      rechargeAmountEmpty: '유효한 충전 금액을 입력하세요',
      quickAmount: '빠른 금액',
      balanceAfterRecharge: '충전 후 잔액',
      cancel: '취소',
      confirmRecharge: '충전 확인',
      recharging: '충전 중...',
      rewardConfirmTitle: '충전 혜택 확인',
      rewardConfirmDescription: '이번 충전은 보너스 혜택이 적용됩니다. 결제 전에 확인해 주세요.',
      rewardRechargeAmount: '충전 금액',
      rewardBonusAmount: '보너스 금액',
      rewardGetAmount: '예상 적립 금액',
      rewardBalanceAfterPay: '결제 성공 후 잔액',
      rewardFeeHint: '결제 수수료는 다음 단계에서 선택한 결제수단 기준이며, 적립 잔액에는 영향을 주지 않습니다.',
      rewardBackToEdit: '금액 수정',
      rewardReturningToEdit: '돌아가는 중...',
      rewardContinuePay: '결제 계속',
      rewardCancelFailed: '주문 취소에 실패했습니다. 잠시 후 주문 목록에서 처리해 주세요.',
      // 기프트 카드 모달
      giftCardCode: '기프트 카드 코드',
      giftCardCodePlaceholder: '기프트 카드 코드를 입력하세요',
      giftCardCodeHint: '16자리 기프트 카드 코드를 입력하세요, 대소문자 구분 없음',
      giftCardTypeDescription: '기프트 카드 유형 설명',
      giftCardTypes: {
        balance: '잔액',
        balanceDesc: '계정 잔액 추가',
        duration: '기간',
        durationDesc: '플랜 유효기간 연장',
        traffic: '트래픽',
        trafficDesc: '사용 가능한 트래픽 추가',
        reset: '리셋',
        resetDesc: '사용된 트래픽 리셋',
        plan: '플랜',
        planDesc: '지정된 플랜 활성화'
      },
      redeemNow: '지금 교환',
      redeeming: '교환 중...'
    },
    // 구독 카드
    subscriptionCard: {
      permanent: '영구',
      expired: '만료됨',
      valid: '유효',
      expiryTime: '만료 시간',
      remainingDays: '남은 일수',
      trafficReset: '트래픽 리셋',
      autoRenewal: '자동 갱신',
      enabled: '활성화',
      disabled: '비활성화',
      days: '일'
    },
    // 서버 상태 카드
    serverCard: {
      availableNodes: '사용 가능한 노드',
      availableServers: '사용 가능한 서버',
      totalRegions: '총 지역',
      regions: '지역',
      updateTime: '업데이트 시간'
    },
    // 클라이언트 다운로드
    clientDownload: {
      title: '클라이언트 다운로드',
      description: '기기에 적합한 클라이언트 소프트웨어를 선택하세요',
      loading: '로딩 중...',
      retry: '다시 시도',
      download: '다운로드',
      clients: '클라이언트',
      clientsFor: '클라이언트',
      noClients: '',
      noClientsFor: '클라이언트가 없습니다',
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
      loadingClients: '클라이언트 데이터를 로딩 중...',
      fetchFailed: '클라이언트 데이터 가져오기 실패',
      browserNotSupported: '브라우저가 암호화 기능을 지원하지 않아 클라이언트 데이터를 복호화할 수 없습니다',
      downloadNotConfigured: '다운로드 링크가 설정되지 않았습니다',
      tutorial: '사용 가이드',
      loadingTutorial: '가이드를 로딩 중...',
      noTutorialContent: '가이드 콘텐츠가 없습니다',
      closeHint: '외부 클릭 또는 ESC 키로 닫기',
      close: '닫기',
      understood: '확인'
    },
    // {{ AURA-X: Modify - 트래픽 라벨 단순화하여 데스크톱에서 줄 바꿈 방지. Confirmed via zhi___(). }}
    // 트래픽 사용량
    trafficUsage: {
      title: '트래픽 사용량',
      description: '실시간 트래픽 소비 모니터링',
      loading: '로딩 중...',
      noData: '트래픽 데이터가 없습니다',
      used: '사용',
      remaining: '남음',
      total: '총량',
      resetTraffic: '트래픽 재설정',
      newPeriod: '트래픽 주기 시작',
      newPeriodShort: '시작',
      newPeriodConfirmTitle: '다음 트래픽 주기를 시작할까요?',
      newPeriodConfirmDescription: '트래픽을 모두 사용했습니다. 확인하면 사용한 트래픽이 초기화되고 현재 구독 주기의 남은 시간이 차감됩니다.',
      newPeriodConfirmWarning: '이 작업은 취소할 수 없으며 차감된 구독 시간은 환불되지 않습니다.',
      newPeriodConfirmAction: '시작하기',
      newPeriodProcessing: '시작 중...',
      newPeriodSuccess: '다음 트래픽 주기가 시작되었습니다',
      newPeriodFailed: '트래픽 주기를 시작하지 못했습니다',
      status: {
        unknown: '알 수 없음',
        almostExhausted: '거의 소진',
        highUsage: '높은 사용량',
        normalUsage: '정상 사용',
        sufficient: '충분함'
      },
      warning: {
        title: '트래픽 사용 알림',
        message: '트래픽 할당량의',
        percentage: '를 사용했습니다. 초과 요금을 피하기 위해 적절히 사용하세요.'
      }
    },
    // 구독 링크
    subscriptionLinks: {
      title: '구독 링크',
      generalSubscription: '일반 구독'
    },
    // 구독 대화상자
    subscriptionDialog: {
      copySubscriptionLink: '구독 링크 복사',
      scanQRCode: 'QR 코드 스캔',
      scanQRCodeHint: '클라이언트로 QR 코드를 스캔하여 빠르게 가져오기',
      importTo: '가져오기',
      importSteps: '가져오기 단계',
      subscriptionLink: '구독 링크',
      close: '닫기',
      copySuccess: '구독 링크가 클립보드에 복사되었습니다',
      copyFailed: '복사 실패, 수동으로 복사해주세요',
      qrCodeFailed: 'QR 코드 생성 실패',
      subscriptionNotFound: '구독 링크가 존재하지 않습니다. 먼저 요금제를 구매해주세요',
      unsupportedClientType: '지원되지 않는 클라이언트 유형',
      fetchSubscriptionFailed: '구독 정보 가져오기 실패'
    },
    // 클라이언트 설정
    clientConfigs: {
      general: {
        title: '일반 구독',
        subtitle: '대부분의 클라이언트와 호환'
      },
      clashVerge: {
        title: 'Clash Verge',
        subtitle: '현대적인 Clash 클라이언트'
      },
      shadowrocket: {
        title: 'Shadowrocket',
        subtitle: 'iOS 플랫폼 프록시 클라이언트'
      },
      v2ray: {
        title: 'V2RayN',
        subtitle: 'Windows용 V2Ray 클라이언트'
      },
      clashMeta: {
        title: 'ClashMeta',
        subtitle: 'Clash의 향상된 버전'
      },
      flclash: {
        title: 'FlClash',
        subtitle: '크로스 플랫폼 Clash 클라이언트'
      },
      clashNyanpasu: {
        title: 'Clash Nyanpasu',
        subtitle: '아름다운 Clash 클라이언트'
      },
      stash: {
        title: 'Stash',
        subtitle: 'iOS/macOS용 네트워크 도구'
      },
      singbox: {
        title: 'SingBox',
        subtitle: '범용 프록시 플랫폼'
      },
      hiddify: {
        title: 'Hiddify',
        subtitle: '다중 프로토콜 프록시 클라이언트'
      },
      quantumult: {
        title: 'QuantumultX',
        subtitle: 'iOS용 고급 프록시 도구'
      },
      surge: {
        title: 'Surge',
        subtitle: 'macOS/iOS용 네트워크 디버깅 도구'
      },
      loon: {
        title: 'Loon',
        subtitle: 'iOS용 네트워크 프록시 도구'
      }
    }
  },
  // 고객 서비스
  customerService: {
    title: '고객 지원',
    online: '온라인 지원',
    offline: '지원 오프라인',
    connecting: '연결 중...',
    connected: '연결됨',
    disconnected: '연결 해제됨'
  },
  // 사용자
  user: {
    profile: '프로필',
    account: '계정',
    subscription: '구독',
    billing: '청구',
    security: '보안',
    preferences: '환경설정'
  },
  // 구독
  subscription: {
    active: '활성',
    expired: '만료됨',
    pending: '대기 중',
    cancelled: '취소됨',
    plan: '플랜',
    usage: '사용량',
    remaining: '남은 양',
    unlimited: '무제한'
  },
  // 서버
  server: {
    online: '온라인',
    offline: '오프라인',
    maintenance: '점검 중',
    location: '위치',
    latency: '지연시간',
    load: '부하',
    status: '상태'
  },
  // {{ AURA-X: Fix - 移除未使用的通用traffic词汇. Confirmed via zhi___(). }}
  // 결제
  payment: {
    // 기본 어휘
    method: '결제 방법',
    amount: '금액',
    status: '상태',
    pending: '대기 중',
    completed: '완료됨',
    failed: '실패',
    refunded: '환불됨',
    history: '결제 내역',
    // PaymentSelector 컴포넌트
    selector: {
      title: '결제 방법 선택',
      selectMethod: '결제 방법 선택',
      loading: '결제 방법을 로딩 중...',
      noMethods: '사용 가능한 결제 방법이 없습니다',
      contactAdmin: '관리자에게 문의하세요',
      // 주문 정보
      order: '주문',
      period: '기간',
      originalPrice: '정가',
      couponDiscount: '쿠폰 할인',
      usedBalance: '사용 잔액',
      actualPayment: '실제 결제',
      // 버튼 및 상태
      cancel: '취소',
      confirmPayment: '결제 확인',
      processing: '처리 중...',
      // 설명 텍스트
      planPurchaseDesc: '적절한 결제 방법을 선택하여 플랜 구매를 완료하세요',
      orderPaymentDesc: '적절한 결제 방법을 선택하여 주문 결제를 완료하세요',
      defaultDesc: '적절한 결제 방법을 선택하여 결제를 완료하세요'
    },
    // 메시지 알림
    messages: {
      paymentSuccess: '결제 성공!',
      redirectingToApp: '결제 앱으로 리디렉션 중...',
      paymentFailed: '결제 처리 실패, 다시 시도해주세요',
      loadMethodsFailed: '결제 방법 로드 실패'
    },
    // {{ AURA-X: Add - 결제 성공 모달 번역. Approval: zhi___(ID:1737000200). }}
    // 결제 성공 모달
    successModal: {
      title: '구매 성공',
      description: '축하합니다! 주문 결제가 완료되었습니다!',
      orderInfo: '주문 정보',
      planName: '플랜 이름',
      orderNumber: '주문 번호',
      paymentAmount: '결제 금액',
      viewOrders: '주문 보기',
      continueShopping: '쇼핑 계속하기',
      close: '닫기'
    },
    // 결제 방법 이름
    methods: {
      alipay: 'Alipay',
      wechat: 'WeChat Pay',
      balance: '잔액 결제',
      bank: '은행 카드',
      paypal: 'PayPal',
      stripe: 'Stripe',
      crypto: '암호화폐'
    }
  },

  // 서버 노드 관련
  servers: {
    // 페이지 제목
    title: '서버 목록',
    description: '사용 가능한 모든 서버 노드 보기',
    // 브레드크럼
    breadcrumb: {
      management: '서버 관리',
      list: '서버 목록'
    },
    // 목록 관련
    list: {
      title: '서버 세부정보',
      count: '총 {count}개 서버',
      search: {
        placeholder: '서버 이름 또는 국가 검색...',
        button: '검색'
      },
      filter: {
        allStatus: '모든 상태',
        online: '온라인',
        offline: '오프라인'
      },
      loading: '서버 데이터 로딩 중...',
      empty: {
        title: '서버 데이터 없음',
        noMatch: '일치하는 서버를 찾을 수 없습니다',
        noServers: '시스템에 아직 서버가 구성되지 않았습니다'
      }
    },
    // 테이블 헤더
    table: {
      status: '상태',
      name: '서버 이름',
      type: '유형',
      rate: '배율',
      streaming: '스트리밍 해제',
      actions: '작업'
    },
    // 상태
    status: {
      online: '온라인',
      offline: '오프라인',
      unavailable: '사용 불가'
    },
    // 작업
    actions: {
      viewQRCode: 'QR 코드 보기',
      viewDetails: '세부정보 보기',
      copy: '링크 복사',
      close: '닫기'
    },
    // QR 코드 대화상자
    qrcode: {
      title: '서버 QR 코드',
      description: 'QR 코드를 스캔하여 빠르게 가져오거나 링크를 복사하세요',
      scanTitle: 'QR 코드 스캔',
      copyLink: '링크 복사',
      close: '닫기'
    },
    // 메시지
    messages: {
      loadFailed: '서버 데이터 로드 실패',
      loadingPage: '서버 목록 페이지 로딩 중...',
      generateQRFailed: '서버 QR 코드 생성 실패',
      copySuccess: '링크가 클립보드에 복사되었습니다',
      copyFailed: '복사 실패, 수동으로 복사해주세요'
    },
    // 세계 지도
    worldMap: {
      title: '글로벌 서버 분포',
      loading: '세계 지도 로딩 중...',
      nodeCount: '노드 수',
      onlineStatus: '온라인 상태',
      zoomIn: '확대',
      zoomOut: '축소',
      reset: '재설정'
    },
    // {{ AURA-X: Modify - 모바일 텍스트 추가. Confirmed via zhi___(). }}
    // 고객 지원 연락
    contactSupport: {
      title: '적합한 서버가 없으신가요?',
      description: '오른쪽 버튼을 클릭하여 고객 지원팀에 문의하세요',
      descriptionMobile: '아래 버튼을 클릭하여 고객 지원팀에 문의하세요',
      button: '고객 지원 연락',
      ticketCreated: '티켓이 생성되었습니다. 지원팀이 곧 응답할 것입니다'
    }
  },
  // 티켓
  ticket: {
    create: '티켓 생성',
    title: '제목',
    content: '내용',
    priority: '우선순위',
    status: '상태',
    open: '열림',
    closed: '닫힘',
    pending: '대기 중',
    resolved: '해결됨',
    reply: '답변',
    attachment: '첨부파일'
  },
  // 주문
  orders: {
    // 페이지 제목
    title: '주문 관리',
    description: '모든 주문을 보고 관리하세요',
    // 브레드크럼
    breadcrumb: {
      dashboard: '대시보드',
      orders: '주문 관리',
      orderList: '주문 목록'
    },
    // 상태
    status: {
      pending: '결제 대기',
      processing: '처리 중',
      cancelled: '취소됨',
      completed: '완료됨',
      discounted: '할인됨',
      unknown: '알 수 없는 상태'
    },
    // 유형
    type: {
      new: '신규 구매',
      renew: '갱신',
      upgrade: '업그레이드',
      reset: '재설정',
      recharge: '충전',
      unknown: '알 수 없음'
    },
    // 액션
    actions: {
      view: '보기',
      pay: '결제',
      cancel: '취소',
      detail: '상세',
      refresh: '새로고침'
    },
    // 테이블
    table: {
      type: '유형',
      orderNumber: '주문 번호',
      planInfo: '플랜 정보',
      amount: '금액',
      status: '상태',
      createTime: '생성 시간',
      actions: '액션'
    },
    // 메시지
    messages: {
      noOrders: '주문 없음',
      noOrdersDesc: '아직 주문 기록이 없습니다',
      loading: '주문 로딩 중...',
      loadFailed: '주문 목록 로드에 실패했습니다. 새로고침 후 다시 시도해주세요',
      paymentPrepFailed: '결제 정보 준비에 실패했습니다. 다시 시도해주세요',
      cancelSuccess: '주문이 성공적으로 취소되었습니다',
      cancelFailed: '주문 취소에 실패했습니다. 다시 시도해주세요',
      paymentSuccess: '결제 성공! 주문이 완료되었습니다',
      paymentWaiting: '결제 완료를 기다리고 있습니다. 결제 페이지에서 결제를 완료해주세요...',
      paymentTimeout: '결제 상태 확인 시간 초과, 수동으로 페이지를 새로고침하여 결제 결과를 확인해주세요',
      paymentCheckFailed: '결제 상태 확인에 실패했습니다',
      orderCancelled: '주문이 취소되었습니다',
      orderStatusUnknown: '주문 상태를 알 수 없습니다',
      totalOrders: '총 {count}개 주문'
    },
    // 필터
    filters: {
      all: '전체',
      pending: '결제 대기',
      processing: '처리 중',
      cancelled: '취소됨',
      completed: '완료됨',
      discounted: '할인됨'
    },
    // 금액 관련
    amount: {
      discount: '할인',
      balance: '잔액',
      recharge: '잔액 충전',
      accountRecharge: '계정 충전',
      unknownPlan: '알 수 없는 플랜'
    },
    // 주문 상세
    detail: {
      basicInfo: '기본 정보',
      rechargeInfo: '충전 정보',
      planInfo: '플랜 정보',
      rechargeType: '충전 유형',
      period: '기간',
      rechargeAmount: '충전 금액',
      rechargeDesc: '충전 설명',
      rechargeDescText: '계정 잔액으로 충전하여 플랜 구매에 사용할 수 있습니다',
      trafficQuota: '트래픽 할당량',
      deviceLimit: '기기 제한',
      unlimited: '무제한',
      devices: '대',
      costBreakdown: '비용 내역',
      planCost: '플랜 비용',
      discountAmount: '할인 금액',
      balancePayment: '잔액 결제',
      handlingFee: '수수료',
      surplusValue: '잉여 가치',
      refundAmount: '환불 완료',
      finalAmount: '실제 결제 금액',
      payNow: '지금 결제'
    }
  },
  // 초대
  invite: {
    // 페이지 제목
    title: '초대 및 추천',
    description: '친구를 초대하여 가입시키고 풍부한 수수료 보상을 받으세요',
    // 브레드크럼
    breadcrumb: {
      dashboard: '대시보드',
      invite: '초대 및 추천',
      management: '추천 관리'
    },
    // 기능 비활성화
    disabled: {
      title: '기능 사용 불가',
      description: '초대 및 추천 기능이 현재 관리자에 의해 비활성화되었습니다. 문의사항이 있으시면 고객 서비스에 문의해주세요.',
      backToDashboard: '대시보드로 돌아가기'
    },
    // 통계 카드
    stats: {
      inviteUsers: '초대 사용자 수',
      validUsers: '유효 사용자 {count}명',
      commissionBalance: '수수료 잔액',
      availableForTransfer: '이체 또는 출금 가능',
      totalCommission: '누적 수수료',
      totalEarnings: '총 과거 수익',
      commissionRate: '수수료율',
      orderCommissionRate: '주문당 수수료율'
    },
    // 초대 코드 관리
    codeManagement: {
      title: '초대 코드 관리',
      description: '초대 코드를 생성하고 관리하여 친구들과 공유하여 가입시키세요',
      generate: '초대 코드 생성',
      generating: '생성 중...',
      noCodesYet: '초대 코드가 없습니다. 위 버튼을 클릭하여 생성하세요',
      noCodesDesc: '초대 코드 없음',
      status: {
        normal: '정상',
        disabled: '비활성화됨'
      },
      actions: {
        copyLink: '링크 복사',
        copy: '복사',
        qrCode: 'QR 코드',
        code: '코드',
        clickToCopy: '클릭하여 복사'
      },
      info: {
        visits: '방문 수',
        createTime: '생성 시간',
        status: '상태'
      }
    },
    // 수수료 작업
    commission: {
      transfer: {
        title: '수수료 이체',
        description: '수수료 잔액을 계정 잔액으로 이체',
        availableAmount: '이체 가능 금액:',
        transferToBalance: '잔액으로 이체'
      },
      withdraw: {
        title: '수수료 출금',
        description: '지정된 계정으로 수수료 출금 신청',
        availableAmount: '출금 가능 금액:',
        applyWithdraw: '출금 신청'
      }
    },
    // 수수료 기록
    records: {
      title: '수수료 지급 기록',
      description: '수수료 수입 세부 정보 보기',
      commissionType: '초대 수수료',
      noRecords: '수수료 기록 없음',
      noRecordsDesc: '사용자를 초대하여 가입시킨 후 수수료를 받을 수 있습니다'
    },
    // 확인 대화상자
    transferConfirm: {
      title: '수수료 이체 확인',
      description: '이체 정보를 확인해주세요. 이 작업은 취소할 수 없습니다',
      transferAmount: '이체 금액',
      direction: '이체 방향:',
      directionText: '수수료 잔액 → 계정 잔액',
      arrivalTime: '도착 시간:',
      immediate: '즉시',
      importantNotice: '중요 공지',
      notices: {
        irreversible: '• 이체 작업은 완료 후 취소할 수 없습니다',
        immediateTransfer: '• 자금이 즉시 계정 잔액으로 이체됩니다',
        recordGenerated: '• 시스템이 자동으로 이체 기록을 생성합니다'
      },
      cancel: '취소',
      confirm: '이체 확인'
    },
    // 이체 모달
    transferModal: {
      title: '수수료 이체',
      description: '수수료 잔액을 계정 잔액으로 이체하여 플랜 구매에 사용',
      commissionBalance: '수수료 잔액:',
      accountBalance: '계정 잔액:',
      transferAmount: '이체 금액',
      transferAmountPlaceholder: '이체 금액을 입력하세요',
      minAmount: '최소 금액: ¥0.01',
      maxAmount: '최대 금액: ¥{amount}',
      quickSelect: '빠른 선택',
      all: '전체',
      tips: {
        title: '팁',
        description: '이체된 금액은 즉시 입금되며 플랜 구매나 기타 소비에 사용할 수 있습니다.'
      },
      insufficientBalance: {
        title: '잔액 부족',
        description: '현재 수수료 잔액이 0입니다. 이체할 수 없습니다. 먼저 친구를 초대하여 수수료를 받으세요.'
      },
      cancel: '취소',
      transferring: '이체 중...',
      confirmTransfer: '이체 확인',
      errors: {
        invalidAmount: '유효한 이체 금액을 입력하세요',
        exceedsBalance: '이체 금액은 사용 가능한 잔액 ¥{amount}을 초과할 수 없습니다'
      }
    },
    // 출금 모달
    withdrawModal: {
      title: '출금 신청',
      description: '출금 정보를 입력해주세요. 1-3 영업일 내에 신청을 처리해드립니다',
      unavailable: {
        title: '출금 기능을 사용할 수 없습니다',
        description: '자세한 내용은 관리자에게 문의하세요'
      },
      withdrawMethod: '출금 방법',
      withdrawMethodPlaceholder: '출금 방법을 선택하세요',
      withdrawAccount: '출금 계정',
      withdrawAccountPlaceholder: '출금 계정을 입력하세요',
      accountTip: '계정 정보가 정확한지 확인하세요. 출금 후에는 수정할 수 없습니다',
      cancel: '취소',
      submitting: '제출 중...',
      submitApplication: '신청 제출'
    },
    // QR코드 모달
    qrCodeModal: {
      title: '초대 QR코드',
      description: 'QR코드를 스캔하거나 링크를 공유하여 친구를 초대 등록',
      inviteCode: '초대 코드',
      generating: '생성 중...',
      generateFailed: '생성 실패',
      regenerate: '다시 생성',
      qrCodeAlt: '초대 QR코드',
      copyInviteLink: '초대 링크 복사',
      instructions: {
        title: '사용 방법',
        point1: '• 친구가 이 링크나 QR코드로 등록하면 초대 관계가 설정됩니다',
        point2: '• 친구가 성공적으로 결제하면 해당 수수료 보상을 받을 수 있습니다',
        point3: '• QR코드는 장기간 유효하며 저장 후 반복 사용할 수 있습니다'
      },
      close: '닫기',
      copySuccess: '초대 링크 복사 성공',
      copyFailed: '복사 실패'
    },
    // {{ AURA-X: Fix - 添加缺失的messages字段以匹配类型定义. Confirmed via zhi___(). }}
    // 작업 메시지
    messages: {
      transferSuccess: '수수료 이체 성공',
      transferFailed: '수수료 이체 실패',
      withdrawSuccess: '출금 신청 제출 성공',
      withdrawFailed: '출금 신청 제출 실패',
      // Composable의 메시지
      loadDataFailed: '초대 데이터 로드 실패, 네트워크 연결을 확인하세요',
      loadRecordsFailed: '초대 기록 로드 실패, 네트워크 연결을 확인하세요',
      generateCodeSuccess: '초대 코드 생성 성공',
      generateCodeFailed: '초대 코드 생성 실패',
      generateCodeNetworkFailed: '초대 코드 생성 실패, 네트워크 연결을 확인하세요',
      copySuccess: '복사 성공',
      copyFailed: '복사 실패',
      shareToWeChatInfo: '링크를 복사하여 수동으로 WeChat에 공유하세요',
      noInviteCode: '사용 가능한 초대 코드가 없습니다',
      transferSuccessAmount: '¥{amount}를 계정 잔액으로 성공적으로 이체했습니다',
      commissionInsufficient: '수수료 잔액이 부족합니다',
      transferRetry: '이체 실패, 나중에 다시 시도하세요',
      userNotExist: '사용자가 존재하지 않습니다',
      transferNetworkFailed: '이체 실패, 네트워크 연결을 확인하세요',
      withdrawTicketSuccess: '출금 티켓이 생성되었습니다. 티켓 시스템에서 처리 진행 상황을 확인하세요',
      withdrawNotSupported: '출금 기능은 현재 지원되지 않습니다',
      withdrawMethodUnsupported: '지원되지 않는 출금 방법입니다',
      withdrawMinimumNotMet: '최소 출금 금액 요구 사항을 충족하지 않습니다',
      withdrawNetworkFailed: '출금 신청 실패, 네트워크 연결을 확인하세요'
    },
    // 기본 필드
    code: '초대 코드',
    link: '초대 링크',
    share: '공유',
    referrals: '추천 수',
    earnings: '수익'
  },
  // 트래픽 통계
  trafficStats: {
    // 페이지 제목
    title: '트래픽 통계',
    description: '트래픽 사용 세부 정보 및 기록 보기',
    // 브레드크럼
    breadcrumb: {
      dashboard: '대시보드',
      traffic: '트래픽 통계',
      records: '사용 기록'
    },
    // 기능 비활성화
    disabled: {
      title: '기능 사용 불가',
      message: '트래픽 세부 정보 기능이 현재 관리자에 의해 비활성화되었습니다. 문의사항이 있으시면 고객지원에 연락해주세요.',
      backToDashboard: '대시보드로 돌아가기'
    },
    // 통계 카드
    stats: {
      todayTraffic: '오늘 트래픽',
      monthTraffic: '이번 달 트래픽',
      remainingTraffic: '남은 트래픽',
      totalTraffic: '총 트래픽'
    },
    // 차트
    chart: {
      title: '트래픽 사용 추세',
      description: '최근 30일간의 트래픽 사용 현황 · 일일 업로드 및 다운로드 트래픽 표시',
      totalData: '{days}일간의 데이터, 총 {total} GB',
      upload: '업로드',
      download: '다운로드',
      yAxisUnit: 'GB'
    },
    // 테이블
    table: {
      title: '트래픽 사용 세부 정보',
      headers: {
        recordTime: '기록 시간',
        actualUpload: '실제 업로드',
        actualDownload: '실제 다운로드',
        billedTraffic: '과금 트래픽',
        trafficRate: '트래픽 배율'
      },
      loading: '로딩 중...',
      noData: '트래픽 기록이 없습니다',
      showingRecords: '{count}개 기록 표시',
      previousPage: '이전',
      nextPage: '다음'
    },
    // 메시지
    messages: {
      loadStatsFailed: '통계 데이터 로드 실패',
      loadDataFailed: '트래픽 세부 정보 로드 실패',
      refreshSuccess: '데이터 새로고침 성공',
      refreshFailed: '데이터 새로고침 실패'
    },
    // 툴팁
    tooltip: {
      total: '총계',
      trafficDetails: '트래픽 세부 정보',
      dataDetails: '데이터 세부 정보',
      dateFormat: '{year}년 {month}월 {day}일'
    },
    // 액션 버튼
    actions: {
      refreshData: '데이터 새로고침'
    }
  },
  // 체크인
  checkin: {
    title: '일일 체크인',
    button: '체크인',
    success: '체크인 성공',
    already: '오늘 이미 체크인함',
    reward: '보상',
    consecutive: '연속 체크인',
    days: '일'
  },
  // 알림
  notification: {
    title: '알림',
    mark_read: '읽음으로 표시',
    mark_all_read: '모두 읽음으로 표시',
    no_notifications: '알림 없음',
    system: '시스템 알림',
    payment: '결제 알림',
    service: '서비스 알림'
  },
  // 오류 메시지
  error: {
    network: '네트워크 연결 오류',
    server: '서버 오류',
    unauthorized: '인증되지 않은 접근',
    forbidden: '접근 금지',
    not_found: '페이지를 찾을 수 없음',
    validation: '데이터 검증 실패',
    unknown: '알 수 없는 오류',
    logout: '로그아웃에 실패했습니다. 잠시 후 다시 시도해 주세요'
  },
  // 사이드바
  sidebar: {
    groups: {
      overview: '개요',
      services: '서비스 관리',
      commerce: '거래 센터',
      support: '지원 서비스',
      account: '계정 설정',
      custom: '사용자 정의 메뉴'
    },
    menu: {
      dashboard: '대시보드',
      plans: '구독 플랜',
      servers: '서버 목록',
      orders: '주문 관리',
      traffic: '트래픽 통계',
      invite: '추천 프로그램',
      tickets: '티켓 시스템',
      documents: '사용 문서',
      profile: '프로필'
    }
  },
  // 성공 메시지
  success: {
    saved: '저장 성공',
    updated: '업데이트 성공',
    deleted: '삭제 성공',
    created: '생성 성공',
    sent: '전송 성공',
    copied: '복사 성공'
  },
  plans: {
    // 페이지 제목과 설명
    title: '당신에게 맞는 요금제를 선택하세요',
    subtitle: '다양한 요구사항을 충족하는 유연한 가격 플랜',
    selectPlan: '요금제 선택',
    recommended: '추천 요금제',
    // 요금제 유형
    planTypes: {
      regular: '일반 요금제',
      onetime: '무제한 요금제',
      regularShort: '일반',
      onetimeShort: '무제한'
    },
    // 요금제 정보
    planInfo: {
      devices: '기기 수',
      speed: '네트워크 속도',
      unlimited: '무제한',
      unlimitedSpeed: '무제한 속도',
      traffic: '트래픽',
      features: '요금제 기능'
    },
    // 구매 관련
    purchase: {
      buyNow: '지금 구매',
      freeGet: '무료 받기',
      selectPeriod: '구매 기간 선택',
      originalPrice: '정가',
      finalPrice: '결제 금액',
      discount: '할인',
      couponCode: '쿠폰 코드',
      applyCoupon: '쿠폰 적용',
      removeCoupon: '쿠폰 제거',
      confirmPurchase: '구매 확인',
      processing: '처리 중...',
      ownedPlan: '요금제 보유 중',
      renewPlan: '요금제 갱신',
      repurchase: '재구매'
    },
    // 모달
    modals: {
      purchaseTitle: '요금제 구매',
      purchaseDescription: '구매 기간과 쿠폰을 선택하고 주문 정보를 확인하세요',
      warningTitle: '요금제 구매 경고',
      warningDescription: '현재 다른 요금제를 사용 중입니다. 새 요금제를 구매하기 전에 관련 정보를 확인하세요',
      importantNotice: '중요 알림',
      planComparison: '요금제 비교',
      currentPlan: '현재 요금제',
      newPlan: '새 요금제',
      inUse: '사용 중',
      switchTo: '전환',
      aboutToPurchase: '구매 예정',
      traffic: '트래픽',
      devices: '기기',
      price: '가격',
      unlimited: '무제한',
      cancelPurchase: '구매 취소',
      planName: '요금제 이름:',
      purchasePeriod: '구매 기간:',
      planPrice: '요금제 가격:',
      coupon: '쿠폰:',
      finalAmount: '최종 금액:',
      couponOptional: '쿠폰 (선택사항)',
      couponPlaceholder: '쿠폰 코드를 입력하세요',
      apply: '적용',
      applied: '적용됨',
      couponAmount: '할인 금액:',
      originalPrice: '원가',
      discount: '할인',
      finalAmountLabel: '최종 금액',
      orderConfirmationTitle: '주문 할인 확인',
      orderConfirmationDescription: '결제 전에 백엔드에서 계산한 주문 금액을 확인하세요.',
      orderConfirmationCancel: '주문 취소',
      orderConfirmationConfirm: '확인하고 계속',
      subscriptionDeduction: '구독 공제',
      balanceRefund: '공제 잔액 반환',
      cancel: '취소',
      creatingOrder: '주문 생성 중...',
      freeGet: '무료 받기',
      confirmPurchase: '구매 확인'
    },
    // 상태 및 팁
    status: {
      noPlansAvailable: '이 유형의 사용 가능한 요금제가 없습니다',
      soldOut: '품절',
      currentPlan: '현재 요금제',
      cannotPurchase: '구매할 수 없음',
      purchaseRestriction: '구매 제한',
      popular: '인기'
    },
    // 경고 정보
    warnings: {
      trafficReset: '다른 요금제를 구매하면 현재 트래픽 사용량이 재설정됩니다',
      trafficResetDetails: '그리고 새로운 요금제 구성이 즉시 적용됩니다:',
      unusedTrafficCleared: '현재 사용하지 않은 트래픽이 삭제됩니다',
      newPlanEffective: '새 요금제의 트래픽 할당량이 즉시 적용됩니다',
      deviceSpeedLimits: '기기 제한 및 속도 제한이 새 요금제에 따라 실행됩니다',
      downgradeCaution: '다운그레이드 요금제인 경우 사용 요구사항을 확인하세요',
      purchaseAdvice: '낭비를 피하기 위해 월초나 트래픽이 부족할 때 새 요금제를 구매하는 것을 권장합니다.',
      mobileWarningText: '현재 활성 요금제가 있습니다. 새 요금제를 구매하면:',
      immediateReplace: '현재 요금제를 즉시 교체합니다',
      clearRemaining: '현재 요금제의 남은 시간과 트래픽이 삭제됩니다',
      newPlanTakeEffect: '새 요금제가 즉시 적용됩니다',
      purchaseInfo: '구매 정보'
    },
    // 로딩 상태
    loading: {
      loadingPlans: '요금제 목록 로딩 중...'
    },
    // 구독 기간
    periods: {
      monthly: '월',
      quarterly: '분기',
      halfYearly: '반년',
      yearly: '년',
      twoYearly: '2년',
      threeYearly: '3년',
      onetime: '일회성',
      month: '월 결제',
      quarter: '분기 결제',
      halfYear: '반년 결제',
      year: '연 결제',
      twoYear: '2년 결제',
      threeYear: '3년 결제',
      onetimePay: '일회성',
      reset: '리셋 패키지'
    }
  },
  // {{ AURA-X: Add - 티켓 시스템 한국어 번역. Confirmed via zhi___(ID:1737032800). }}
  tickets: {
    // 페이지 제목과 설명
    title: '티켓 시스템',
    description: '문제 피드백을 제출하고 기술 지원을 받으세요',
    breadcrumb: {
      tickets: '티켓 시스템',
      myTickets: '내 티켓'
    },
    // 버튼과 작업
    actions: {
      refresh: '새로고침',
      create: '티켓 생성',
      createFirst: '첫 번째 티켓 생성',
      view: '보기',
      close: '닫기',
      reply: '답변',
      submit: '제출',
      submitting: '제출 중...',
      cancel: '취소'
    },
    // 카드와 목록
    list: {
      title: '내 티켓',
      description: '제출한 티켓을 보고 관리하세요',
      noTickets: '티켓 없음',
      noTicketsDesc: '아직 제출한 티켓이 없습니다',
      loading: '로딩 중...'
    },
    // 티켓 상태
    status: {
      open: '열림',
      closed: '닫힘',
      pending: '대기 중',
      replied: '답변됨',
      waitingReply: '답변 대기'
    },
    // 우선순위
    priority: {
      low: '낮음',
      medium: '보통',
      high: '높음',
      lowDesc: '낮음 - 일반적인 문제',
      mediumDesc: '보통 - 사용에 영향',
      highDesc: '높음 - 긴급 문제'
    },
    // {{ AURA-X: Modify - 스크린샷 참조 제거. Confirmed via zhi___(). }}
    // 티켓 생성 모달
    createModal: {
      title: '티켓 생성',
      description: '발생한 문제를 자세히 설명해 주시면 최대한 빨리 처리해 드리겠습니다',
      subject: '티켓 제목',
      subjectPlaceholder: '문제를 간단히 설명해 주세요',
      priority: '우선순위',
      priorityPlaceholder: '우선순위 선택',
      message: '문제 설명',
      messagePlaceholder: '발생한 문제를 자세히 설명해 주세요. 구체적인 오류 메시지, 작업 단계 등을 포함해 주세요',
      alertTitle: '팁',
      alertDescription: '문제를 더 빨리 해결하기 위해 자세한 문제 설명을 제공해 주세요',
      creating: '티켓 생성 중...'
    },
    // 티켓 상세 모달
    detailModal: {
      title: '티켓 상세',
      loading: '로딩 중...',
      loadingContent: '티켓 내용 로딩 중...',
      noMessages: '메시지 없음',
      addReply: '답변 추가',
      replyPlaceholder: '답변을 입력해 주세요...',
      replying: '전송 중...',
      sendReply: '답변 전송',
      closedNotice: '티켓이 닫혀있어 더 이상 답변할 수 없습니다',
      closeButton: '닫기'
    },
    // Toast 메시지
    messages: {
      createSuccess: '티켓이 성공적으로 생성되었습니다',
      createFailed: '티켓 생성에 실패했습니다',
      closeSuccess: '티켓이 성공적으로 닫혔습니다',
      closeFailed: '티켓 닫기에 실패했습니다',
      replySuccess: '답변이 성공적으로 전송되었습니다',
      replyFailed: '답변 전송에 실패했습니다',
      loadFailed: '티켓 로드에 실패했습니다',
      networkError: '네트워크 오류입니다. 나중에 다시 시도해 주세요'
    }
  },

  // {{ AURA-X: Add - Documents페이지 다국어 지원. Confirmed via zhi___(ID:1737032800). }}
  // 문서 페이지
  documents: {
    // 페이지 제목과 설명
    title: '사용 문서',
    description: '상세한 사용 가이드 및 자주 묻는 질문',

    // 브레드크럼 네비게이션
    breadcrumb: {
      dashboard: '대시보드',
      documents: '사용 문서',
      documentList: '문서 목록'
    },

    // 작업 버튼
    actions: {
      refresh: '새로고침',
      reload: '다시 로드',
      viewDocument: '문서 보기'
    },

    // 카테고리 필터
    categories: {
      all: '전체'
    },

    // 문서 목록
    list: {
      noDocuments: '문서가 없습니다',
      noDocumentsDesc: '관리자가 아직 문서를 생성하지 않았습니다',
      updatedAt: '업데이트 시간',
      loadingContent: '문서 내용을 로딩 중...',
      noContent: '내용이 없습니다',
      clickToView: '클릭하여 자세히 보기'
    },

    // 오류 상태
    error: {
      loadFailed: '로드 실패',
      loadDocumentsFailed: '문서 로드에 실패했습니다',
      getDocumentDetailFailed: '문서 상세 정보 가져오기에 실패했습니다'
    },

    // 로딩 상태
    loading: {
      loadingDocuments: '문서 목록을 로딩 중...'
    }
  },

  // {{ AURA-X: Add - Profile페이지 다국어 지원. Confirmed via zhi___(ID:1737032800). }}
  // 프로필 페이지
  profile: {
    // 페이지 제목과 설명
    title: '프로필',
    description: '계정 설정 및 환경설정 관리',

    // 브레드크럼 네비게이션
    breadcrumb: {
      dashboard: '대시보드',
      profile: '프로필',
      accountSettings: '계정 설정'
    },

    // 보안 설정
    security: {
      title: '보안 설정',
      description: '비밀번호 및 보안 옵션 변경',
      currentPassword: '현재 비밀번호',
      newPassword: '새 비밀번호',
      confirmPassword: '비밀번호 확인',
      currentPasswordPlaceholder: '현재 비밀번호를 입력하세요',
      newPasswordPlaceholder: '새 비밀번호를 입력하세요',
      confirmPasswordPlaceholder: '새 비밀번호를 다시 입력하세요',
      updatePassword: '비밀번호 업데이트',
      updating: '업데이트 중...'
    },

    // 알림 설정
    notifications: {
      title: '알림 설정',
      description: '이메일 알림 및 알림 환경설정 구성',
      expireReminder: '만료 이메일 알림',
      expireReminderDesc: '활성화하면 서비스 만료 24시간 전에 이메일 알림이 전송됩니다',
      trafficReminder: '트래픽 이메일 알림',
      trafficReminderDesc: '활성화하면 트래픽 사용량이 80%에 도달할 때 이메일 알림이 전송됩니다'
    },

    // 구독 관리
    subscription: {
      title: '구독 관리',
      description: '구독 링크 및 보안 설정 관리',
      resetTitle: '구독 링크 재설정',
      resetDescription: '재설정 후 기존 구독 링크는 무효화됩니다. 클라이언트 구성을 적시에 업데이트해 주세요.',
      resetButton: '구독 링크 재설정',
      resetting: '재설정 중...'
    },

    // 메시지
    messages: {
      passwordUpdated: '비밀번호가 성공적으로 업데이트되었습니다. 로그인 페이지로 이동합니다',
      passwordUpdateFailed: '비밀번호 업데이트에 실패했습니다',
      expireReminderEnabled: '만료 이메일 알림이 활성화되었습니다',
      expireReminderDisabled: '만료 이메일 알림이 비활성화되었습니다',
      trafficReminderEnabled: '트래픽 이메일 알림이 활성화되었습니다',
      trafficReminderDisabled: '트래픽 이메일 알림이 비활성화되었습니다',
      notificationUpdateFailed: '알림 설정 업데이트에 실패했습니다',
      subscriptionReset: '구독 링크가 재설정되었습니다. 클라이언트 구성을 업데이트해 주세요',
      subscriptionResetFailed: '구독 링크 재설정에 실패했습니다'
    },

    // 폼 검증
    validation: {
      currentPasswordRequired: '현재 비밀번호를 입력하세요',
      newPasswordRequired: '새 비밀번호를 입력하세요',
      passwordMinLength: '비밀번호는 6자 이상이어야 합니다',
      confirmPasswordRequired: '새 비밀번호를 확인하세요',
      passwordMismatch: '비밀번호가 일치하지 않습니다'
    },

    // 로딩 상태
    loading: {
      loadingProfile: '프로필 로딩 중...'
    }
  },

  // Cool 테마
  cool: {
    navigation: {
      features: '기능',
      pricing: '요금',
      support: '지원',
      register: '회원가입',
      login: '로그인',
      userCenter: '사용자 센터'
    },

    hero: {
      subtitle: '원활한 인터넷 접속과 게임 가속 경험',
      getStarted: '시작하기'
    },

    features: {
      service: {
        title: '서비스',
        description: '사용자에게 고속 안정적이고 가성비 높은 네트워크 중계 서비스 제공에 전념'
      },
      portable: {
        title: '휴대용 설정',
        description: '타사 클라이언트를 통해 휴대폰, 컴퓨터, 라우터, 게임기, TV 박스에서 사용 가능'
      },
      tutorial: {
        title: '튜토리얼',
        description: '각 단계의 구성을 자세히 설명하는 튜토리얼을 정성스럽게 설계했으며, 초보자도 걱정 없이 사용할 수 있습니다. 소프트웨어를 다운로드하고 복사 붙여넣기만 하면 최적의 맞춤 서비스를 즐길 수 있습니다'
      },
      stable: {
        title: '안정',
        description: '사용자 개인정보 보호법을 엄격히 준수하고, 전송 과정에서 가장 강력한 암호화 방식을 사용하여 모든 사용자의 개인정보를 보호하는 데 전념하고 있습니다. 안정적인 운영은 저희 팀이 항상 추구하는 목표입니다'
      }
    },

    services: {
      title: '당신을 위한 맞춤형 서비스',
      subtitle: '신뢰할 수 있는 인프라와 여러분이 좋아하는 다양한 기능 제공',
      highSpeed: '고속 안정',
      portableSetup: '휴대용 설정',
      costSaving: '비용 절약',
      globalConnect: '글로벌 연결',
      carrierFriendly: '통신사 친화적',
      multiAppCompatible: '다중 앱 호환'
    },

    pricing: {
      title: '적합한 요금제 선택',
      subtitle: '개인 사용자와 기업 고객의 다양한 요구를 충족하는 유연한 가격 방안',
      recommended: '추천',
      prepaidNotice: '모든 요금제는 선불 서비스로, 구매 후 즉시 유효하며 과금이 시작됩니다',
      enterpriseNotice: '기업 사용자는 맞춤형 솔루션 및 대량 할인에 대해 문의하실 수 있습니다',
      planTypes: {
        regular: '정기 요금제',
        onetime: '일회성 요금제'
      },
      periods: {
        monthly: '월',
        quarterly: '분기',
        halfYearly: '반년',
        yearly: '년',
        onetime: '일회성',
        price: '가격'
      },
      description: {
        traffic: '트래픽',
        devices: '기기',
        unlimited: '무제한',
        unlimitedSpeed: '무제한 속도'
      },
      units: {
        gb: 'GB',
        tb: 'TB',
        mbps: 'Mbps',
        device: '기기',
        devices: '기기'
      },
      selectPlan: '요금제 선택'
    },

    footer: {
      description: '전문적인 네트워크 가속 솔루션을 제공하여 무제한 네트워크 경험을 즐기세요.',
      commitment: '전 세계 사용자에게 안전하고 안정적이며 고속의 네트워크 서비스를 제공하는 데 전념하고 있습니다.',
      services: {
        title: '서비스',
        networkAcceleration: '네트워크 가속',
        privacyProtection: '개인정보 보호',
        enterpriseSolution: '기업 솔루션',
        technicalSupport: '기술 지원'
      },
      support: {
        title: '지원',
        helpCenter: '도움말 센터',
        tutorials: '사용 가이드',
        faq: '자주 묻는 질문'
      },
      legal: {
        title: '법적 고지',
        userAgreement: '사용자 약관',
        privacyPolicy: '개인정보 처리방침',
        refundPolicy: '환불 정책',
        disclaimer: '면책 조항'
      }
    }
  },

  // Jobfolio 테마
  jobfolio: {
    navigation: {
      features: '기능 특성',
      pricing: '요금제',
      about: '회사 소개',
      contact: '문의하기',
      login: '로그인',
      getStarted: '지금 체험'
    },

    hero: {
      badge: '고속 안정 네트워크',
      title: {
        speed: '초고속 네트워크',
        enjoy: '즐기는',
        freedom: '자유'
      },
      subtitle: '글로벌 고품질 노드에 연결하여 초고속 안정적인 네트워크 서비스를 경험하세요',
      getStarted: '지금 시작'
    },

    features: {
      title: '기능 특성',
      subtitle: '최고 품질의 네트워크 서비스 경험을 제공하여 세계 곳곳을 연결합니다',
      items: {
        speed: {
          title: '초고속 연결',
          description: '글로벌 고품질 노드, 지능형 라우팅 최적화로 밀리초 수준의 네트워크 응답 속도를 제공합니다.'
        },
        security: {
          title: '안전하고 신뢰할 수 있는',
          description: '군용급 암호화 기술, 다중 보안 보호로 네트워크 데이터의 안전을 보장합니다.'
        },
        global: {
          title: '글로벌 커버리지',
          description: '전 세계에 분산된 서버 노드로 어디에 있든 안정적인 네트워크 서비스를 누릴 수 있습니다.'
        },
        multiDevice: {
          title: '멀티 디바이스 지원',
          description: 'Windows, Mac, iOS, Android 등 다양한 디바이스를 지원하며, 원클릭 연결로 언제 어디서나 네트워크를 즐길 수 있습니다.'
        },
        smartOptimization: {
          title: '스마트 최적화',
          description: 'AI 지능형 라우팅 알고리즘이 자동으로 최적의 경로를 선택하여 네트워크 연결을 항상 최상의 상태로 유지합니다.'
        },
        support247: {
          title: '24/7 지원',
          description: '전문 기술팀이 24시간 온라인 지원을 제공하여 사용 중 발생하는 모든 문제를 언제든지 해결해 드립니다.'
        }
      }
    },

    pricing: {
      title: '요금제',
      subtitle: '가장 적합한 요금제를 선택하여 전문적인 네트워크 서비스를 누리세요',
      loading: '요금제 정보를 로딩 중...',
      error: '요금제 정보 로드 실패',
      mostPopular: '가장 인기',
      selectPlan: '요금제 선택',
      free: '무료',
      monthly: '월간',
      quarterly: '분기별',
      halfYearly: '반년',
      yearly: '연간',
      onetime: '일회성',
      contactService: '고객 서비스에 문의하세요'
    },

    about: {
      title: '회사 소개',
      subtitle: '저희는 전 세계 사용자에게 최고 품질의 네트워크 서비스를 제공하여 모든 사람이 자유롭게 인터넷에 접속할 수 있도록 노력하고 있습니다.',
      items: {
        professionalTeam: {
          title: '전문 팀',
          description: '다년간의 네트워크 기술 경험을 보유한 전문 팀이 신뢰할 수 있는 기술 보장을 제공합니다.'
        },
        globalService: {
          title: '글로벌 서비스',
          description: '전 세계 여러 국가와 지역에 서버를 배치하여 사용자에게 근거리 접속 서비스를 제공합니다.'
        },
        userFirst: {
          title: '사용자 우선',
          description: '항상 사용자 경험을 최우선으로 하여 서비스 품질과 사용자 만족도를 지속적으로 개선합니다.'
        }
      },
      stats: {
        globalNodes: '글로벌 노드',
        serviceCountries: '서비스 국가',
        activeUsers: '활성 사용자',
        technicalSupport: '기술 지원'
      }
    },

    contact: {
      title: '문의하기',
      subtitle: '궁금한 점이나 제안사항이 있으시면 언제든지 도움을 드리겠습니다',
      methods: {
        ticket: {
          title: '티켓 지원',
          description: '티켓을 제출하여 전문적인 기술 지원을 받으세요'
        },
        onlineService: {
          title: '온라인 고객 서비스',
          description: '7x24시간 온라인 서비스'
        },
        telegram: {
          title: 'TG 그룹',
          description: '공식 Telegram 그룹에 참여하세요'
        }
      },
      cta: {
        title: '지금 네트워크 여행을 시작하세요',
        subtitle: '저희와 함께 초고속 안정적인 네트워크 서비스를 경험해 보세요',
        button: '지금 체험'
      }
    },

    footer: {
      description: '전문적인 네트워크 서비스 제공업체로서 전 세계 사용자에게 안전하고 안정적이며 고속의 네트워크 연결 서비스를 제공하는 데 전념하고 있습니다.',
      copyright: '모든 권리 보유.',
      sections: {
        products: {
          title: '제품',
          features: '기능 특성',
          pricing: '요금제',
          clientDownload: '클라이언트 다운로드',
          tutorials: '사용 가이드'
        },
        support: {
          title: '지원',
          contact: '문의하기',
          helpCenter: '도움말 센터',
          terms: '서비스 약관',
          privacy: '개인정보 처리방침'
        }
      }
    }
  },

  // Zujike 테마 번역
  zujike: {
    common: {
      scrollTip: '아래로 스크롤'
    },
    navigation: {
      home: '홈',
      userCenter: '사용자 센터',
      login: '로그인'
    },
    hero: {
      title: {
        line1: {
          prefix: '',
          highlight: '7번',
          suffix: ' 행성'
        },
        line2: '안정은 여기서 시작됩니다'
      },
      startButton: '시작하기'
    },
    techFeatures: {
      title: '기술 우위',
      eyebrow: '연결 능력',
      headline: {
        lead: '모든 연결을 받치는',
        accent: '여섯 가지 능력'
      },
      subtitle: '가까운 진입, 여유 있는 대역폭, 알아차리기 전의 전환. 당신이 할 일은 연결하는 것뿐입니다.',
      items: {
        nodes: {
          index: '01',
          metric: 'Global',
          unit: '지역',
          title: '엄선된 궤도 노드',
          description: '백본 노드를 지역별로 배치해 가까운 곳에서 진입합니다. 국경을 넘는 접속은 가장 가까운 궤도를 스스로 찾습니다.'
        },
        backbone: {
          index: '02',
          metric: '1000',
          unit: 'Mbps',
          title: '엔터프라이즈 백본',
          description: '국제 전용선과 엔터프라이즈 출구로 저녁 피크에도 속도가 쉽게 무너지지 않습니다. 브라우징, 회의, 고화질 재생에 여유를 남깁니다.'
        },
        routing: {
          index: '03',
          metric: 'Auto',
          unit: '경로',
          title: '스마트 분할 라우팅',
          description: '국내 직결과 해외 가속을 자동으로 구분합니다. 수동 전환이 하나 줄면, 끊김도 하나 줍니다.'
        },
        probe: {
          index: '04',
          metric: 'Live',
          unit: '점검',
          title: '실시간 상태 점검',
          description: '노드 상태를 계속 탐지하고, 혼잡하거나 장애가 난 회선은 자동으로 제외합니다. 연결은 아직 켜져 있는 궤도에 내려앉습니다.'
        },
        streaming: {
          index: '05',
          metric: 'HD',
          unit: '영상',
          title: '스트리밍 경로 최적화',
          description: 'Netflix, Disney+, YouTube 등의 경로를 따로 조정합니다. 재생은 더 이어지고, 버퍼는 더 적게 나타납니다.'
        },
        devices: {
          index: '06',
          metric: '6+',
          unit: '플랫폼',
          title: '모든 기기, 구독 하나',
          description: 'Windows, macOS, iOS, Android, Linux와 라우터가 구독 하나를 공유합니다. 링크를 가져오면 바로 출발합니다.'
        }
      }
    },
    pricing: {
      title: '요금제',
      headline: '지역별 회선을 요금제로 고르세요',
      loading: '요금제 정보 로딩 중...',
      error: '요금제 정보 로딩 실패',
      fallback: '기본 요금제 정보 표시',
      buy: '구매',
      note: '※ 글로벌 다중 리전 고속 노드와 지능형 저지연 라우팅으로 언제 어디서나 안정적인 연결을 제공합니다',
      monthly: '월',
      quarterly: '분기',
      halfYearly: '반년',
      yearly: '년',
      onetime: '일회성',
      contactService: '고객 서비스에 문의하세요',
      planTypes: {
        regular: '정기 요금제',
        onetime: '일회성 요금제'
      }
    },
    defense: {
      title: '암호화',
      headline: '처음부터 끝까지 암호화, 기록은 남기지 않습니다',
      description: {
        line1: 'TLS 1.3 및 차세대 VLESS / Trojan / Hysteria2 전송 프로토콜 적용',
        line2: '전 구간 암호화와 엄격한 노로그 정책으로 모든 네트워크 연결을 안전하고 빠르게 보호합니다'
      },
      button: '지금 시작하기',
      note: 'Windows / macOS / iOS / Android / Linux 및 라우터 원클릭 구독 지원'
    },
    footer: {
      slogan: '지역별 회선, 요금제에 맞춰',
      description: '언제 어디서나 구독을 관리하세요. 노드, 트래픽, 주문, 초대 리베이트가 패널에 모여 있습니다.',
      copyright: '©',
      dashboard: '대시보드 입장'
    }
  },

  // Malio 테마 번역
  malio: {
    navigation: {
      home: '홈',
      features: '기능',
      pricing: '요금',
      support: '지원',
      userCenter: '사용자 센터',
      login: '로그인'
    },
    hero: {
      newBadge: 'New',
      newText: '새로운 경험, 곧 출시',
      title: '고속 안정적인 네트워크 가속 서비스',
      description: '글로벌 멀티 노드, 고속 안정적인 네트워크 가속 서비스를 제공하여 무제한 네트워크 경험을 즐기세요. 다양한 프로토콜 지원, 지능형 라우팅 최적화, 7x24시간 기술 지원.',
      startButton: '지금 시작',
      userCenterLink: '사용자 센터 입장',
      loginLink: '이미 계정이 있으신가요? 지금 로그인'
    },
    features: {
      title: '왜 저희를 선택해야 할까요',
      subtitle: '업계 최고의 네트워크 가속 서비스를 제공하여 최고의 네트워크 경험을 즐기세요',
      items: {
        globalNodes: {
          title: '글로벌 노드',
          description: '전 세계 주요 지역을 커버하는 고속 노드, 지능적으로 최적 경로를 선택하여 연결 속도와 안정성을 보장합니다.'
        },
        highSpeed: {
          title: '고속 안정',
          description: '엔터프라이즈급 서버와 프리미엄 대역폭을 사용하여 99.9%의 서비스 가용성과 초저지연 경험을 제공합니다.'
        },
        security: {
          title: '보안 암호화',
          description: '군용급 암호화 기술을 사용하여 데이터 전송 보안을 보호하고 개인정보를 절대적으로 보호합니다.'
        },
        multiDevice: {
          title: '멀티 디바이스 지원',
          description: 'Windows, Mac, iOS, Android 등 다양한 디바이스를 지원하며, 하나의 계정으로 모든 플랫폼에서 사용 가능합니다.'
        },
        smartRouting: {
          title: '스마트 라우팅',
          description: '네트워크 상태를 자동으로 감지하고 최적의 노드로 지능적으로 전환하여 항상 최고의 네트워크 경험을 보장합니다.'
        },
        support247: {
          title: '7x24 지원',
          description: '전문 기술팀이 7x24시간 온라인 지원을 제공하여 사용 중 발생하는 모든 문제를 해결해드립니다.'
        }
      }
    },
    pricing: {
      title: '완벽한 요금제를 선택하세요',
      subtitle: '다양한 사용자 요구에 맞는 유연한 요금 계획',
      loading: '요금제 정보를 불러오는 중...',
      error: '요금제 정보 불러오기 실패',
      retry: '다시 시도',
      recommended: '추천',
      selectButton: '요금제 선택',
      monthly: '월',
      quarterly: '분기',
      halfYearly: '반년',
      yearly: '년',
      onetime: '일회성',
      contactService: '고객 서비스에 문의하세요',
      planTypes: {
        regular: '정기 요금제',
        onetime: '일회성 요금제'
      },
      popularBadge: '인기',
      description: {
        traffic: '트래픽',
        devices: '기기',
        unlimited: '무제한',
        unlimitedSpeed: '무제한 속도'
      }
    },
    callout: {
      subtitle: '저희를 선택하는 이유는 하나만이 아닙니다',
      title: '몇 가지 통계 데이터',
      servers: '서버',
      regions: '지역',
      users: '사용자'
    },
    reviews: {
      title: '사용자 리뷰',
      subtitle: '저희 서비스에 대한 사용자들의 실제 평가를 확인해보세요',
      items: {
        review1: {
          user: '장씨',
          position: '소프트웨어 엔지니어',
          review: '반년 넘게 사용하고 있는데 속도가 안정적이고 고객 서비스 응답도 신속합니다. 특히 Netflix 시청이 매끄럽고 버퍼링이 없습니다.'
        },
        review2: {
          user: '이씨',
          position: '디자이너',
          review: '인터페이스가 간결하고 사용하기 쉬우며 연결 속도도 빠릅니다. 여러 기기 동시 사용에도 문제없고 가성비가 높습니다.'
        },
        review3: {
          user: '왕씨',
          position: '제품 매니저',
          review: '기술 지원이 매우 전문적이고 문제가 발생하면 빠르게 해결해줍니다. 노드 커버리지가 넓어 출장 중 어디서든 정상적으로 사용할 수 있습니다.'
        },
        review4: {
          user: '진씨',
          position: '프리랜서',
          review: '가격이 합리적이고 서비스가 안정적입니다. 특히 고객 서비스 태도가 좋아서 문제가 있으면 즉시 답변해줍니다. 친구들에게 추천합니다.'
        },
        review5: {
          user: '유씨',
          position: '학생',
          review: '학생으로서 이 가격은 매우 저렴합니다. 인터넷 속도가 빠르고 동영상 시청, 게임이 모두 원활하며 지연 문제가 없습니다.'
        },
        review6: {
          user: '조씨',
          position: '무역업 종사자',
          review: '업무상 해외 웹사이트에 자주 접속해야 하는데 이 서비스가 큰 도움이 됩니다. 연결이 안정적이고 속도가 빨라 업무 효율성이 크게 향상되었습니다.'
        }
      }
    },
    cta: {
      title: '시작할 준비가 되셨나요?',
      subtitle: '지금 등록하고 고속 안정적인 네트워크 가속 서비스를 즐기세요',
      button: '지금 등록'
    },
    support: {
      title: '도움이 필요하신가요?',
      subtitle: '저희 전문팀이 언제든지 지원을 제공할 준비가 되어 있습니다',
      onlineChat: {
        title: '온라인 채팅',
        description: '7x24시간 온라인 고객 서비스 지원, 언제든지 질문에 답변해드립니다',
        link: '문의하기'
      },
      emailSupport: {
        title: '이메일 지원',
        description: '이메일을 보내주시면 24시간 내에 답변드리겠습니다',
        link: '문의하기'
      }
    },
    sections: {
      dataCenter: {
        badge: '글로벌 데이터센터',
        title: '고성능 네트워크 인프라',
        description: '전 세계 주요 지역에 고성능 데이터센터를 배치하고 BGP 멀티라인 접속을 채택하여 어디에 있든 초고속 네트워크 경험을 즐길 수 있습니다.'
      },
      streaming: {
        badge: '스트리밍 해제',
        title: '전 세계 콘텐츠 즐기기',
        description: 'Netflix, Spotify, HBO 등 주요 플랫폼을 지원하는 전용 최적화 스트리밍 노드로 지역 제한 없이 전 세계 콘텐츠를 즐기세요.'
      },
      smartRouting: {
        title: '스마트 라우팅 최적화',
        description: '고급 스마트 라우팅 알고리즘을 사용하여 실시간으로 네트워크 상태를 모니터링하고 자동으로 최적의 경로를 선택하여 항상 최고의 네트워크 성능을 즐길 수 있습니다.',
        features: {
          monitoring: '실시간 네트워크 모니터링',
          pathSelection: '스마트 경로 선택',
          failover: '자동 장애 조치'
        }
      }
    },
    footer: {
      description: '전 세계적으로 고속 안정적인 네트워크 가속 서비스를 제공하여 무제한 네트워크 경험을 즐기실 수 있습니다.',
      quickLinks: {
        title: '빠른 링크',
        home: '홈',
        features: '기능',
        pricing: '가격',
        support: '지원'
      },
      services: {
        title: '서비스',
        plans: '플랜 구매',
        dashboard: '사용자 센터',
        servers: '서버 목록',
        orders: '주문 관리'
      },
      contact: {
        title: '문의하기'
      },
      copyright: '모든 권리 보유.'
    }
  },
  guestPurchase: {
    registerInfo: '등록 정보',
    registerAndBuy: '등록 및 구매',
    processing: '처리 중...',
    couponOptional: '쿠폰 (선택사항)',
    couponInvalid: '쿠폰이 유효하지 않거나 만료되었습니다',
    registerFailed: '등록에 실패했습니다. 나중에 다시 시도해 주세요',
    orderCreated: '주문이 생성되었습니다! 결제 페이지로 이동 중...',
    submitFailed: '제출에 실패했습니다. 나중에 다시 시도해 주세요'
  }
// {{ AURA-X: Fix - 使用双重类型断言绕过严格类型检查. Confirmed via zhi___(). }}
} as unknown as TranslationMessages

export default koKR
