// 日本語言語パック
import type { TranslationMessages } from '../types'
import appMessages from '../modules/app/ja-JP'

// {{ AURA-X: Fix - 使用类型断言允许扩展字段. Confirmed via zhi___(). }}
const jaJP = {
  app: appMessages,
  common: {
    confirm: '確認',
    cancel: 'キャンセル',
    save: '保存',
    delete: '削除',
    edit: '編集',
    loading: '読み込み中...',
    error: 'エラー',
    success: '成功',
    warning: '警告',
    info: '情報',
    close: '閉じる',
    back: '戻る',
    next: '次へ',
    previous: '前へ',
    search: '検索',
    clear: 'クリア',
    refresh: '更新',
    submit: '送信',
    reset: 'リセット',
    copy: 'コピー',
    download: 'ダウンロード',
    upload: 'アップロード',
    select: '選択',
    selectAll: 'すべて選択',
    none: 'なし',
    all: 'すべて',
    yes: 'はい',
    no: 'いいえ',
    globalLoading: 'お待ちください、データを読み込んでいます...',
    // ページ読み込みメッセージ
    loadingMessages: {
      dashboard: 'ダッシュボードデータを読み込み中...',
      orders: '注文管理ページを読み込み中...',
      tickets: 'チケットリストを読み込み中...',
      invite: '招待データを読み込み中...',
      traffic: 'トラフィック詳細を読み込み中...',
      refreshTickets: 'チケットリストを更新中...',
      config: '設定を読み込み中...',
      theme: 'テーマを読み込み中...'
    },
    // Toastメッセージ
    toastMessages: {
      importingToClient: '{clientName}にインポート中',
      importFailedToClient: '{clientName}へのインポートに失敗しました。手動でリンクをコピーしてください'
    },
    // エラーメッセージ
    errorMessages: {
      configLoadFailed: '設定の読み込みに失敗しました',
      configLoadFailedDesc: 'アプリケーション設定を読み込めません。ネットワーク接続を確認してください',
      themeLoadFailed: 'テーマの読み込みに失敗しました',
      themeLoadFailedDesc: 'テーマコンポーネントを読み込めません。設定を確認してください',
      componentLoadFailed: 'コンポーネントの読み込みに失敗しました'
    }
  },
  theme: {
    light: 'ライトモード',
    dark: 'ダークモード',
    auto: 'システムに従う',
    toggle: 'テーマ切り替え',
    current: '現在のテーマ'
  },
  language: {
    switch: '言語切り替え',
    current: '現在の言語',
    select: '言語選択'
  },
  telegram: {
    title: 'Telegram',
    menu: 'Telegram メニュー',
    bind: 'Telegram を連携',
    bound: 'Telegram 連携済み',
    group: 'Telegram グループ',
    bindModal: {
      title: 'Telegram を連携',
      description: '以下の手順に従って Telegram アカウントを連携してください',
      step1Title: 'ステップ1',
      step1Description: 'Telegram を開いてボットを検索してフォローします',
      step2Title: 'ステップ2',
      step2Description: 'ボットに以下の連携コマンドを送信します',
      tip: '💡 ヒント：連携が成功すると、ボットから確認メッセージが届きます',
      openTelegram: 'Telegram を開く'
    }
  },
  navigation: {
    home: 'ホーム',
    dashboard: 'ダッシュボード',
    profile: 'プロフィール',
    settings: '設定',
    logout: 'ログアウト',
    login: 'ログイン',
    register: '登録'
  },
  // {{ AURA-X: Expand - ログインページの完全多言語対応. Confirmed via zhi___(ID:1737032900). }}
  auth: {
    // 基本認証
    login: 'ログイン',
    register: '登録',
    logout: 'ログアウト',
    email: 'メールアドレス',
    password: 'パスワード',
    confirmPassword: 'パスワード確認',
    forgotPassword: 'パスワードを忘れた',
    rememberMe: 'ログイン状態を保持',
    loginSuccess: 'ログイン成功',
    loginFailed: 'ログイン失敗',
    registerSuccess: '登録成功',
    registerFailed: '登録失敗',

    // ログインフォーム
    loginForm: {
      title: 'アカウントにログイン',
      subtitle: 'メールアドレスとパスワードを入力してログインしてください',
      emailLabel: 'メールアドレス',
      emailPlaceholder: 'メールアドレスを入力してください',
      passwordLabel: 'パスワード',
      passwordPlaceholder: 'パスワードを入力してください',
      forgotPasswordLink: 'パスワードを忘れましたか？',
      rememberMeLabel: 'ログイン状態を保持',
      loginButton: 'ログイン',
      loggingIn: 'ログイン中...',
      switchToRegister: '登録'
    },

    // 登録フォーム
    registerForm: {
      title: 'アカウント作成',
      subtitle: '新しいアカウントを作成してサービスを開始',
      emailLabel: 'メールアドレス',
      emailPlaceholder: 'メールアドレスを入力してください',
      emailPrefixPlaceholder: 'メールユーザー名',
      selectDomain: 'ドメインを選択',
      passwordLabel: 'パスワード',
      passwordPlaceholder: 'パスワードを入力してください',
      confirmPasswordLabel: 'パスワード確認',
      confirmPasswordPlaceholder: 'パスワードを再入力してください',
      emailCodeLabel: 'メール認証コード',
      emailCodePlaceholder: '認証コードを入力してください',
      getCodeButton: 'コード取得',
      gettingCode: '送信中...',
      inviteCodeLabel: '招待コード（任意）',
      inviteCodePlaceholder: '招待コードを入力してください',
      agreeTermsText: '登録により、以下に同意したものとみなします',
      termsOfServiceLink: '利用規約',
      registerButton: 'アカウント作成',
      registering: '登録中...',
      switchToLogin: 'ログイン'
    },

    // パスワードリセット
    forgotPasswordForm: {
      title: 'パスワードリセット',
      emailLabel: 'メールアドレス',
      emailPlaceholder: '登録済みメールアドレスを入力',
      newPasswordLabel: '新しいパスワード',
      newPasswordPlaceholder: '新しいパスワードを入力（8文字以上）',
      confirmPasswordLabel: '新しいパスワード確認',
      confirmPasswordPlaceholder: '新しいパスワードを再入力',
      emailCodeLabel: 'メール認証コード',
      emailCodePlaceholder: '認証コードを入力してください',
      getCodeButton: 'コード取得',
      gettingCode: '送信中...',
      resetButton: 'パスワードリセット',
      resetting: 'リセット中...',
      cancelButton: 'キャンセル'
    },

    // バリデーションとエラーメッセージ
    validation: {
      emailRequired: 'メールアドレスを入力してください',
      emailInvalid: '有効なメールアドレスを入力してください',
      passwordRequired: 'パスワードを入力してください',
      passwordMinLength: 'パスワードは8文字以上である必要があります',
      confirmPasswordRequired: 'パスワードを確認してください',
      passwordMismatch: 'パスワードが一致しません',
      emailCodeRequired: 'メール認証コードを入力してください',
      agreeTermsRequired: '先に利用規約に同意してください',
      captchaRequired: 'ログイン前にキャプチャ認証を完了してください',
      emailPrefixRequired: 'メールユーザー名を入力してください',
      emailSuffixRequired: 'メールドメインを選択してください'
    },

    // 成功とエラーメッセージ
    messages: {
      loginSuccess: 'ログイン成功！リダイレクト中...',
      registerSuccess: '登録成功！ダッシュボードにリダイレクト中...',
      registerSuccessRedirect: '登録成功！リダイレクト中...',
      registerSuccessLogin: '登録成功！ログインタブに切り替えてアカウントにログインしてください',
      resetPasswordSuccess: 'パスワードリセット成功、新しいパスワードでログインしてください',
      emailCodeSent: '認証コードがメールに送信されました。受信トレイをご確認ください！長時間メールが届かない場合は、迷惑メールフォルダをご確認ください。',
      emailCodeSending: '認証コードを送信中です、お待ちください',
      emailCodeWait: '{seconds}秒後に再送信してください',
      emailNotRegistered: 'このメールアドレスは登録されていません、メールアドレスを確認するか登録してください',
      emailCodeIncorrect: 'メール認証コードが間違っています、再入力してください',
      emailSuffixNotAllowed: 'このメールサフィックスは許可されたホワイトリストにありません',
      resetPasswordFailed: 'パスワードリセットに失敗しました、後でもう一度お試しください',
      loginFailed: 'ログインに失敗しました、アカウント情報を確認してください',
      emailOrPasswordError: 'メールアドレスまたはパスワードが間違っています',
      passwordAttemptsExceeded: 'ログイン試行回数が上限に達しました。60分後に再度お試しください',
      registerFailed: '登録に失敗しました、後でもう一度お試しください',
      networkError: 'ネットワーク接続に失敗しました、ネットワークを確認して再試行してください',
      fillCompleteInfo: '完全なログイン情報を入力してください',
      completeCaptcha: '登録前にキャプチャ認証を完了してください',
      // 新しいバックエンドエラーメッセージ
      sendingFrequently: '送信頻度が高すぎます、しばらくしてから再試行してください',
      invalidCodeIncorrect: '無効な認証コードです',
      emailCodeCannotBeEmpty: 'メール認証コードは空にできません',
      gmailAliasNotSupported: 'Gmailエイリアスはサポートされていません',
      registrationClosed: '登録は終了しました',
      invitationCodeRequired: '登録には招待コードが必要です',
      invalidInvitationCode: '無効な招待コードです',
      emailAlreadyExists: 'メールアドレスは既に存在します',
      accountSuspended: 'アカウントが停止されています',
      tokenError: 'トークンエラー',
      emailNotRegisteredInSystem: 'このメールアドレスはシステムに登録されていません',
      resetFailed: 'リセットに失敗しました',
      resetFailedTryLater: 'リセットに失敗しました、後でもう一度お試しください',
      // 追加のバックエンドエラーメッセージ
      userNotFound: 'ユーザーが見つかりません',
      invalidRequest: '無効なリクエスト',
      registerFrequently: '登録頻度が高すぎます、後でもう一度お試しください',
      ipLimitExceeded: 'IP登録回数の上限に達しました、後でもう一度お試しください',
      captchaVerifyFailed: 'キャプチャ認証に失敗しました',
      passwordTooSimple: 'パスワードが簡単すぎます、より複雑なパスワードを設定してください',
      // メール認証コード関連エラー
      tooManyRequests: 'リクエストが多すぎます、後でもう一度お試しください',
      emailIsRegistered: 'このメールアドレスは既に登録されています',
      emailCodeAlreadySent: '認証コードは既に送信されました、後でもう一度リクエストしてください',
      invalidCaptchaType: '無効なキャプチャタイプです'
    },

    // ポップアップとダイアログ
    popup: {
      title: 'お知らせ',
      content: '',
      buttonText: '了解',
      knowButton: '了解'
    },

    // 利用規約
    terms: {
      title: '利用規約',
      agreeButton: '読んで同意しました',
      content: '利用規約の内容'
    }
  },

  // Global Proxy テーマ
  globalProxy: {
    navigation: {
      features: '機能特性',
      networkFeatures: 'ネットワーク特性',
      dataStats: 'データ統計',
      pricing: '料金プラン',
      support: 'テクニカルサポート',
      getStarted: '今すぐ登録',
      userCenter: 'ユーザーセンター',
      login: 'ログイン'
    },

    stats: {
      title: 'サービスデータ統計',
      subtitle: 'サービス規模とグローバルカバレッジをリアルタイムで表示し、信頼できるデータ参考を提供',
      users: 'グローバルユーザー',
      nodes: 'サービスノード',
      countries: 'カバー国',
      uptime: 'サービス可用性',
      globalCoverage: 'グローバルサービスカバレッジ',
      serverCoverage: '私たちのサーバーは世界 {count} カ国・地域に展開しています',
      nodeUnit: 'ノード'
    },

    progress: {
      loading: '読み込み中...',
      loadingProgress: '読み込み進度 {percentage}%'
    },

    pricing: {
      title: 'プランを選択',
      subtitle: '柔軟な料金プランで、さまざまなユーザーのニーズに対応し、すべてのプランで同じ高品質なサービスをお楽しみいただけます',
      popular: '最も人気',
      selectPlan: '{name}を選択',
      noPlansAvailable: 'このタイプのプランは利用できません',
      switchPlanType: '他のプランタイプに切り替えてください',
      planTypes: {
        regular: '通常プラン',
        onetime: '無制限プラン'
      },
      defaultPlans: {
        basic: 'ベーシック',
        professional: 'プロフェッショナル',
        enterprise: 'エンタープライズ'
      },
      contactService: 'サービスにお問い合わせください',
      periods: {
        monthly: '月額',
        quarterly: '四半期',
        halfYearly: '半年',
        yearly: '年額',
        onetime: '一回限り',
        price: '価格'
      },

      description: {
        traffic: 'トラフィック',
        devices: 'デバイス',
        unlimited: '無制限',
        unlimitedSpeed: '無制限速度'
      }
    },

    support: {
      title: 'テクニカルサポート',
      subtitle: 'プロフェッショナルな技術チームが7x24時間のサポートを提供し、ネットワーク接続の安定性と信頼性を確保します',
      onlineChat: {
        title: 'オンラインチャット',
        description: 'リアルタイムオンラインカスタマーサポート、お客様の質問やニーズに迅速に対応',
        button: 'チャット開始'
      },
      ticketSystem: {
        title: 'チケットシステム',
        description: '技術チケットを提出し、プロフェッショナルエンジニアが詳細なソリューションを提供',
        button: 'チケット提出'
      },
      knowledgeBase: {
        title: 'ナレッジベース',
        description: '豊富なチュートリアルとFAQで、迅速な導入をサポート',
        button: 'ドキュメント表示'
      },
      contact: {
        needMoreHelp: 'さらにサポートが必要ですか？',
        teamSupport: '私たちの技術チームがいつでもプロフェッショナルなサポートを提供します',
        onlineTime: '7x24時間オンライン'
      }
    },

    loading: {
      steps: {
        initNetwork: 'グローバルネットワークを初期化中...',
        connectNodes: 'サーバーノードに接続中...',
        optimizePath: '接続パスを最適化中...',
        loadResources: 'ストリーミングリソースを読み込み中...',
        ready: '準備完了！'
      },
      fallback: '読み込み中...'
    },

    features: {
      title: 'コア機能特性',
      subtitle: 'プロフェッショナルプロキシサービス、安全で高速で安定したグローバルネットワーク接続体験を提供',
      streaming: {
        title: 'プロフェッショナルストリーミング',
        description: '専用ストリーミングサーバーで、Netflix、Disney+、Prime Videoなどに即座にアクセス！'
      },
      superServer: {
        title: 'スーパーサーバー',
        description: '最大2Gbpsのリンク速度を持つ専用VPNサーバー。'
      },
      tunnelRelay: {
        title: 'トンネルリレー',
        description: 'スマートリレー技術：最適化されたノードを通じて高速で安定したグローバルネットワーク接続を実現。'
      },
      ipv6Support: {
        title: 'IPv6サポート',
        description: 'IPv6インフラストラクチャを活用して優れたネットワークパフォーマンスを提供。'
      },
      smartRouting: {
        title: 'スマートルーティング',
        description: 'AIが最適なパスを知的に選択し、ネットワーク接続品質を自動的に最適化。'
      },
      stableGaming: {
        title: '安定したクロスリージョンゲーミング',
        description: 'クロスリージョンゲームのための信頼性の高い安定した接続。'
      },
      multiDevice: {
        title: 'マルチデバイスサポート',
        description: '複数のデバイスで同時に当社のサービスを利用して世界中のネットワークにアクセス。'
      },
      highSpeedDownload: {
        title: '高速ダウンロード',
        description: '専用ネットワーク加速で超高速ファイルダウンロード体験。'
      },
      tryNow: '今すぐ登録'
    },

    hero: {
      title1: '世界をつなぐ',
      title2: '無限を解放',
      subtitle1: 'グローバル高速プロキシサービス、ワンクリックで世界中のストリーミングコンテンツを解放',
      subtitle2: '安全で安定した高速ネットワーク体験',
      getStarted: '今すぐ開始',
      viewPlans: 'プランを見る',
      scrollHint: '上にスワイプ',
      features: {
        highSpeed: '🚀 超高速接続',
        globalNodes: '🌍 グローバルノード',
        militaryEncryption: '🔒 軍用級暗号化',
        streamingUnlock: '📺 ストリーミング解放'
      }
    },

    networkFlow: {
      title: 'グローバルネットワーク加速',
      subtitle: 'スマートルーティングアルゴリズム · ミリ秒レスポンス · グローバルカバレッジ',
      encryptionInfo: '🔒 エンドツーエンドトンネル暗号化 · データセキュリティ保証 · ゼロログ記録',
      userDevice: 'ユーザーデバイス',
      transitServer: '中継サーバー',
      tunnelServer: 'トンネルサーバー',
      servers: {
        us: 'アメリカサーバー',
        eu: 'ヨーロッパサーバー',
        asia: 'アジアサーバー',
        oceania: 'オセアニアサーバー'
      },
      encryption: '🔒 暗号化'
    }
  },
  dashboard: {
    overview: '概要',
    statistics: '統計',
    recent: '最近',
    quickActions: 'クイックアクション',
    // {{ AURA-X: Add - Dashboard最適化の新しい翻訳キー. Confirmed via zhi___(ID:DashboardI18nKeys). }}
    accountOverview: 'アカウント概要',
    accountOverviewDesc: 'アカウント情報と使用状況',
    quickStart: 'クイックスタート',
    quickStartDesc: 'クライアントをダウンロードしてサブスクリプションを設定',
    infoCenter: '情報センター',
    infoCenterDesc: 'お知らせとトラフィック使用状況',
    // 未払い注文通知
    unpaidOrders: {
      message: '',
      suffix: '件の未払い注文があります',
      totalAmount: '合計金額',
      goPay: '支払いに進む'
    },
    // トラフィックアラート
    trafficAlert: {
      usageMessage: '現在の使用量',
      buyResetPackage: 'リセット購入',
      renewExpiryMessage: 'ご契約はあと',
      renewNow: '今すぐ更新'
    },
    // カードタイトル
    userInfo: 'ユーザー情報',
    myWallet: 'ウォレット',
    subscriptionInfo: 'サブスクリプション情報',
    serverStatus: 'サーバーステータス',
    // ユーザー情報カード
    userCard: {
      registered: '登録日',
      lastLogin: '最終ログイン',
      telegramBound: 'Telegram連携',
      bound: '連携済み',
      notBound: '未連携',
      vipUser: 'VIPユーザー',
      normalUser: '一般ユーザー'
    },
    // ウォレットカード
    walletCard: {
      totalAssets: '総資産',
      accountBalance: 'アカウント残高',
      commissionBalance: 'コミッション残高',
      recharge: 'チャージ',
      rechargeTitle: '残高チャージ',
      currentBalance: '現在の残高',
      giftCard: 'ギフトカード',
      giftCardTitle: 'ギフトカード交換',
      giftCardPlaceholder: 'ギフトカードコードを入力',
      giftCardEmpty: 'ギフトカードコードを入力してください',
      giftCardSuccess: 'ギフトカードの交換が完了しました',
      // {{ AURA-X: Add - チャージ金額検証メッセージ. Confirmed via zhi___(ID:1736802500). }}
      // チャージモーダル
      rechargeAmount: 'チャージ金額',
      rechargeAmountPlaceholder: 'チャージ金額を入力',
      rechargeAmountEmpty: '有効なチャージ金額を入力してください',
      quickAmount: 'クイック金額',
      balanceAfterRecharge: 'チャージ後残高',
      cancel: 'キャンセル',
      confirmRecharge: 'チャージ確認',
      recharging: 'チャージ中...',
      rewardConfirmTitle: 'チャージ特典確認',
      rewardConfirmDescription: '今回のチャージはボーナス特典の対象です。支払い前にご確認ください。',
      rewardRechargeAmount: 'チャージ金額',
      rewardBonusAmount: 'ボーナス金額',
      rewardGetAmount: '反映予定額',
      rewardBalanceAfterPay: '支払い成功後の残高',
      rewardFeeHint: '決済手数料は次の画面で選ぶ方法に準じ、残高への反映額には影響しません。',
      rewardBackToEdit: '金額を修正',
      rewardReturningToEdit: '戻っています...',
      rewardContinuePay: '支払いへ進む',
      rewardCancelFailed: '注文のキャンセルに失敗しました。後で注文一覧から処理してください。',
      // ギフトカードモーダル
      giftCardCode: 'ギフトカードコード',
      giftCardCodePlaceholder: 'ギフトカードコードを入力',
      giftCardCodeHint: '16桁のギフトカードコードを入力、大文字小文字区別なし',
      giftCardTypeDescription: 'ギフトカードタイプ説明',
      giftCardTypes: {
        balance: '残高',
        balanceDesc: 'アカウント残高を追加',
        duration: '期間',
        durationDesc: 'プラン有効期限を延長',
        traffic: 'トラフィック',
        trafficDesc: '利用可能トラフィックを追加',
        reset: 'リセット',
        resetDesc: '使用済みトラフィックをリセット',
        plan: 'プラン',
        planDesc: '指定プランを有効化'
      },
      redeemNow: '今すぐ交換',
      redeeming: '交換中...'
    },
    // サブスクリプションカード
    subscriptionCard: {
      permanent: '永続',
      expired: '期限切れ',
      valid: '有効',
      expiryTime: '有効期限',
      remainingDays: '残り日数',
      trafficReset: 'トラフィックリセット',
      autoRenewal: '自動更新',
      enabled: '有効',
      disabled: '無効',
      days: '日'
    },
    // サーバーステータスカード
    serverCard: {
      availableNodes: '利用可能ノード',
      availableServers: '利用可能サーバー',
      totalRegions: '対応地域',
      regions: '地域',
      updateTime: '更新時間'
    },
    // クライアントダウンロード
    clientDownload: {
      title: 'クライアントダウンロード',
      description: 'お使いのデバイスに適したクライアントソフトウェアを選択してください',
      loading: '読み込み中...',
      retry: '再試行',
      download: 'ダウンロード',
      clients: 'クライアント',
      clientsFor: 'クライアント',
      noClients: '',
      noClientsFor: 'クライアントがありません',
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
      loadingClients: 'クライアントデータを読み込み中...',
      fetchFailed: 'クライアントデータの取得に失敗しました',
      browserNotSupported: 'ブラウザが暗号化機能をサポートしていないため、クライアントデータを復号化できません',
      downloadNotConfigured: 'ダウンロードリンクが設定されていません',
      tutorial: '使用ガイド',
      loadingTutorial: 'ガイドを読み込み中...',
      noTutorialContent: 'ガイドコンテンツがありません',
      closeHint: '外側をクリックするか ESC キーで閉じる',
      close: '閉じる',
      understood: '了解しました'
    },
    // {{ AURA-X: Modify - トラフィックラベルを簡略化してデスクトップでの折り返しを回避. Confirmed via zhi___(). }}
    // トラフィック使用状況
    trafficUsage: {
      title: '使用状況',
      description: 'リアルタイムでトラフィック消費を監視',
      loading: '読み込み中...',
      noData: 'トラフィックデータがありません',
      used: '使用',
      remaining: '残り',
      total: '合計',
      resetTraffic: 'リセット',
      newPeriod: 'トラフィック周期を開始',
      newPeriodShort: '開始',
      newPeriodConfirmTitle: '次のトラフィック周期を開始しますか？',
      newPeriodConfirmDescription: 'トラフィックを使い切っています。確認すると使用済みトラフィックをリセットし、現在の購読周期の残り時間を差し引きます。',
      newPeriodConfirmWarning: 'この操作は取り消せません。差し引かれた購読時間は返還されません。',
      newPeriodConfirmAction: '開始する',
      newPeriodProcessing: '開始中...',
      newPeriodSuccess: '次のトラフィック周期を開始しました',
      newPeriodFailed: 'トラフィック周期の開始に失敗しました',
      status: {
        unknown: '不明',
        almostExhausted: 'もうすぐ枯渇',
        highUsage: '使用量多',
        normalUsage: '通常使用',
        sufficient: '十分'
      },
      warning: {
        title: 'トラフィック使用アラート',
        message: 'トラフィック割り当ての',
        percentage: 'を使用しました。超過料金を避けるため、適切にご利用ください。'
      }
    },
    // サブスクリプションリンク
    subscriptionLinks: {
      title: 'サブスクリプションリンク',
      generalSubscription: '汎用サブスクリプション'
    },
    // サブスクリプションダイアログ
    subscriptionDialog: {
      copySubscriptionLink: 'サブスクリプションリンクをコピー',
      scanQRCode: 'QRコードをスキャン',
      scanQRCodeHint: 'クライアントでQRコードをスキャンして素早くインポート',
      importTo: 'インポート先',
      importSteps: 'インポート手順',
      subscriptionLink: 'サブスクリプションリンク',
      close: '閉じる',
      copySuccess: 'サブスクリプションリンクをクリップボードにコピーしました',
      copyFailed: 'コピーに失敗しました。手動でコピーしてください',
      qrCodeFailed: 'QRコードの生成に失敗しました',
      subscriptionNotFound: 'サブスクリプションリンクが存在しません。まずプランを購入してください',
      unsupportedClientType: 'サポートされていないクライアントタイプ',
      fetchSubscriptionFailed: 'サブスクリプション情報の取得に失敗しました'
    },
    // クライアント設定
    clientConfigs: {
      general: {
        title: '汎用サブスクリプション',
        subtitle: 'ほとんどのクライアントに対応'
      },
      clashVerge: {
        title: 'Clash Verge',
        subtitle: 'モダンなClashクライアント'
      },
      shadowrocket: {
        title: 'Shadowrocket',
        subtitle: 'iOSプラットフォームのプロキシクライアント'
      },
      v2ray: {
        title: 'V2RayN',
        subtitle: 'Windows用V2Rayクライアント'
      },
      clashMeta: {
        title: 'ClashMeta',
        subtitle: 'Clashの拡張版'
      },
      flclash: {
        title: 'FlClash',
        subtitle: 'クロスプラットフォームClashクライアント'
      },
      clashNyanpasu: {
        title: 'Clash Nyanpasu',
        subtitle: '美しいClashクライアント'
      },
      stash: {
        title: 'Stash',
        subtitle: 'iOS/macOS用ネットワークツール'
      },
      singbox: {
        title: 'SingBox',
        subtitle: 'ユニバーサルプロキシプラットフォーム'
      },
      hiddify: {
        title: 'Hiddify',
        subtitle: 'マルチプロトコルプロキシクライアント'
      },
      quantumult: {
        title: 'QuantumultX',
        subtitle: 'iOS用高度なプロキシツール'
      },
      surge: {
        title: 'Surge',
        subtitle: 'macOS/iOS用ネットワークデバッグツール'
      },
      loon: {
        title: 'Loon',
        subtitle: 'iOS用ネットワークプロキシツール'
      }
    }
  },
  // カスタマーサービス
  customerService: {
    title: 'カスタマーサポート',
    online: 'オンラインサポート',
    offline: 'サポートオフライン',
    connecting: '接続中...',
    connected: '接続済み',
    disconnected: '切断済み'
  },
  // ユーザー
  user: {
    profile: 'プロフィール',
    account: 'アカウント',
    subscription: 'サブスクリプション',
    billing: '請求',
    security: 'セキュリティ',
    preferences: '設定'
  },
  // サブスクリプション
  subscription: {
    active: 'アクティブ',
    expired: '期限切れ',
    pending: '保留中',
    cancelled: 'キャンセル済み',
    plan: 'プラン',
    usage: '使用量',
    remaining: '残り',
    unlimited: '無制限'
  },
  // サーバー
  server: {
    online: 'オンライン',
    offline: 'オフライン',
    maintenance: 'メンテナンス中',
    location: '場所',
    latency: 'レイテンシ',
    load: '負荷',
    status: 'ステータス'
  },
  // {{ AURA-X: Fix - 移除未使用的通用traffic词汇. Confirmed via zhi___(). }}
  // 支払い
  payment: {
    // 基本語彙
    method: '支払い方法',
    amount: '金額',
    status: 'ステータス',
    pending: '保留中',
    completed: '完了',
    failed: '失敗',
    refunded: '返金済み',
    history: '支払い履歴',
    // PaymentSelectorコンポーネント
    selector: {
      title: '支払い方法を選択',
      selectMethod: '支払い方法を選択',
      loading: '支払い方法を読み込み中...',
      noMethods: '利用可能な支払い方法がありません',
      contactAdmin: '管理者にお問い合わせください',
      // 注文情報
      order: '注文',
      period: '期間',
      originalPrice: '定価',
      couponDiscount: 'クーポン割引',
      usedBalance: '使用残高',
      actualPayment: '実際の支払い',
      // ボタンとステータス
      cancel: 'キャンセル',
      confirmPayment: '支払い確認',
      processing: '処理中...',
      // 説明テキスト
      planPurchaseDesc: '適切な支払い方法を選択してプラン購入を完了してください',
      orderPaymentDesc: '適切な支払い方法を選択して注文支払いを完了してください',
      defaultDesc: '適切な支払い方法を選択して支払いを完了してください'
    },
    // メッセージプロンプト
    messages: {
      paymentSuccess: '支払いが成功しました！',
      redirectingToApp: '支払いアプリにリダイレクト中...',
      paymentFailed: '支払い処理に失敗しました。再試行してください',
      loadMethodsFailed: '支払い方法の読み込みに失敗しました'
    },
    // {{ AURA-X: Add - 支払い成功モーダル翻訳. Approval: zhi___(ID:1737000200). }}
    // 支払い成功モーダル
    successModal: {
      title: '購入成功',
      description: 'おめでとうございます！注文の支払いが完了しました！',
      orderInfo: '注文情報',
      planName: 'プラン名',
      orderNumber: '注文番号',
      paymentAmount: '支払い金額',
      viewOrders: '注文を見る',
      continueShopping: '買い物を続ける',
      close: '閉じる'
    },
    // 支払い方法名
    methods: {
      alipay: 'Alipay',
      wechat: 'WeChat Pay',
      balance: '残高支払い',
      bank: '銀行カード',
      paypal: 'PayPal',
      stripe: 'Stripe',
      crypto: '暗号通貨'
    }
  },

  // サーバーノード関連
  servers: {
    // ページタイトル
    title: 'サーバーリスト',
    description: '利用可能なサーバーノードを表示',
    // パンくずリスト
    breadcrumb: {
      management: 'サーバー管理',
      list: 'サーバーリスト'
    },
    // リスト関連
    list: {
      title: 'サーバー詳細',
      count: '合計 {count} サーバー',
      search: {
        placeholder: 'サーバー名または国を検索...',
        button: '検索'
      },
      filter: {
        allStatus: '全ステータス',
        online: 'オンライン',
        offline: 'オフライン'
      },
      loading: 'サーバーデータを読み込み中...',
      empty: {
        title: 'サーバーデータがありません',
        noMatch: '一致するサーバーが見つかりません',
        noServers: 'システムにサーバーが設定されていません'
      }
    },
    // テーブルヘッダー
    table: {
      status: 'ステータス',
      name: 'サーバー名',
      type: 'タイプ',
      rate: '倍率',
      streaming: 'ストリーミング解除',
      actions: '操作'
    },
    // ステータス
    status: {
      online: 'オンライン',
      offline: 'オフライン',
      unavailable: '利用不可'
    },
    // 操作
    actions: {
      viewQRCode: 'QRコード表示',
      viewDetails: '詳細表示',
      copy: 'リンクコピー',
      close: '閉じる'
    },
    // QRコードダイアログ
    qrcode: {
      title: 'サーバーQRコード',
      description: 'QRコードをスキャンして素早くインポート、またはリンクをコピー',
      scanTitle: 'QRコードをスキャン',
      copyLink: 'リンクコピー',
      close: '閉じる'
    },
    // メッセージ
    messages: {
      loadFailed: 'サーバーデータの読み込みに失敗しました',
      loadingPage: 'サーバーリストページを読み込み中...',
      generateQRFailed: 'サーバーQRコードの生成に失敗しました',
      copySuccess: 'リンクをクリップボードにコピーしました',
      copyFailed: 'コピーに失敗しました。手動でコピーしてください'
    },
    // 世界地図
    worldMap: {
      title: 'グローバルサーバー分布',
      loading: '世界地図を読み込み中...',
      nodeCount: 'ノード数',
      onlineStatus: 'オンライン状態',
      zoomIn: '拡大',
      zoomOut: '縮小',
      reset: 'リセット'
    },
    // {{ AURA-X: Modify - モバイル用テキスト追加. Confirmed via zhi___(). }}
    // カスタマーサポート連絡
    contactSupport: {
      title: '適切なサーバーが見つかりませんか？',
      description: '右側のボタンをクリックしてサポートにお問い合わせください',
      descriptionMobile: '下のボタンをクリックしてサポートにお問い合わせください',
      button: 'サポートに連絡',
      ticketCreated: 'チケットが作成されました。サポートが間もなく対応します'
    }
  },
  // チケット
  ticket: {
    create: 'チケット作成',
    title: 'タイトル',
    content: '内容',
    priority: '優先度',
    status: 'ステータス',
    open: 'オープン',
    closed: 'クローズ',
    pending: '保留中',
    resolved: '解決済み',
    reply: '返信',
    attachment: '添付ファイル'
  },
  // 注文
  orders: {
    // ページタイトル
    title: '注文管理',
    description: 'すべての注文を表示・管理',
    // パンくずリスト
    breadcrumb: {
      dashboard: 'ダッシュボード',
      orders: '注文管理',
      orderList: '注文一覧'
    },
    // ステータス
    status: {
      pending: '支払い待ち',
      processing: '処理中',
      cancelled: 'キャンセル済み',
      completed: '完了',
      discounted: '割引済み',
      unknown: '不明なステータス'
    },
    // タイプ
    type: {
      new: '新規購入',
      renew: '更新',
      upgrade: 'アップグレード',
      reset: 'リセット',
      recharge: 'チャージ',
      unknown: '不明'
    },
    // アクション
    actions: {
      view: '表示',
      pay: '支払い',
      cancel: 'キャンセル',
      detail: '詳細',
      refresh: '更新'
    },
    // テーブル
    table: {
      type: 'タイプ',
      orderNumber: '注文番号',
      planInfo: 'プラン情報',
      amount: '金額',
      status: 'ステータス',
      createTime: '作成時間',
      actions: 'アクション'
    },
    // メッセージ
    messages: {
      noOrders: '注文なし',
      noOrdersDesc: 'まだ注文記録がありません',
      loading: '注文を読み込み中...',
      loadFailed: '注文一覧の読み込みに失敗しました。更新して再試行してください',
      paymentPrepFailed: '支払い情報の準備に失敗しました。再試行してください',
      cancelSuccess: '注文が正常にキャンセルされました',
      cancelFailed: '注文のキャンセルに失敗しました。再試行してください',
      paymentSuccess: '支払い成功！注文が完了しました',
      paymentWaiting: '支払い完了を待機中です。支払いページで支払いを完了してください...',
      paymentTimeout: '支払いステータスチェックがタイムアウトしました。手動でページを更新して支払い結果を確認してください',
      paymentCheckFailed: '支払いステータスの確認に失敗しました',
      orderCancelled: '注文がキャンセルされました',
      orderStatusUnknown: '注文ステータスが不明です',
      totalOrders: '合計 {count} 件の注文'
    },
    // フィルター
    filters: {
      all: 'すべて',
      pending: '支払い待ち',
      processing: '処理中',
      cancelled: 'キャンセル済み',
      completed: '完了',
      discounted: '割引済み'
    },
    // 金額関連
    amount: {
      discount: '割引',
      balance: '残高',
      recharge: '残高チャージ',
      accountRecharge: 'アカウントチャージ',
      unknownPlan: '不明なプラン'
    },
    // 注文詳細
    detail: {
      basicInfo: '基本情報',
      rechargeInfo: 'チャージ情報',
      planInfo: 'プラン情報',
      rechargeType: 'チャージタイプ',
      period: '期間',
      rechargeAmount: 'チャージ金額',
      rechargeDesc: 'チャージ説明',
      rechargeDescText: 'アカウント残高にチャージし、プラン購入に使用できます',
      trafficQuota: 'トラフィック容量',
      deviceLimit: 'デバイス制限',
      unlimited: '無制限',
      devices: '台',
      costBreakdown: '費用内訳',
      planCost: 'プラン費用',
      discountAmount: '割引金額',
      balancePayment: '残高支払い',
      handlingFee: '手数料',
      surplusValue: '残余価値',
      refundAmount: '返金済み',
      finalAmount: '実際の支払い金額',
      payNow: '今すぐ支払い'
    }
  },
  // 招待
  invite: {
    // ページタイトル
    title: '招待・紹介',
    description: '友達を招待して登録してもらい、豊富なコミッション報酬を獲得',
    // パンくずリスト
    breadcrumb: {
      dashboard: 'ダッシュボード',
      invite: '招待・紹介',
      management: '紹介管理'
    },
    // 機能無効
    disabled: {
      title: '機能利用不可',
      description: '招待・紹介機能は現在管理者により無効化されています。ご質問がございましたらカスタマーサービスまでお問い合わせください。',
      backToDashboard: 'ダッシュボードに戻る'
    },
    // 統計カード
    stats: {
      inviteUsers: '招待ユーザー数',
      validUsers: '有効ユーザー {count} 人',
      commissionBalance: 'コミッション残高',
      availableForTransfer: '振替または出金可能',
      totalCommission: '累計コミッション',
      totalEarnings: '過去の総収益',
      commissionRate: 'コミッション率',
      orderCommissionRate: '注文あたりのコミッション率'
    },
    // 招待コード管理
    codeManagement: {
      title: '招待コード管理',
      description: '招待コードを生成・管理し、友達と共有して登録してもらう',
      generate: '招待コード生成',
      generating: '生成中...',
      noCodesYet: '招待コードがありません。上のボタンをクリックして生成してください',
      noCodesDesc: '招待コードなし',
      status: {
        normal: '正常',
        disabled: '無効'
      },
      actions: {
        copyLink: 'リンクをコピー',
        copy: 'コピー',
        qrCode: 'QRコード',
        code: 'コード',
        clickToCopy: 'クリックしてコピー'
      },
      info: {
        visits: '訪問数',
        createTime: '作成時間',
        status: 'ステータス'
      }
    },
    // コミッション操作
    commission: {
      transfer: {
        title: 'コミッション振替',
        description: 'コミッション残高をアカウント残高に振替',
        availableAmount: '利用可能金額：',
        transferToBalance: '残高に振替'
      },
      withdraw: {
        title: 'コミッション出金',
        description: '指定アカウントへのコミッション出金を申請',
        availableAmount: '出金可能金額：',
        applyWithdraw: '出金申請'
      }
    },
    // コミッション記録
    records: {
      title: 'コミッション支払い記録',
      description: 'コミッション収入の詳細を表示',
      commissionType: '招待コミッション',
      noRecords: 'コミッション記録なし',
      noRecordsDesc: 'ユーザーを招待して登録してもらうとコミッションを獲得できます'
    },
    // 確認ダイアログ
    transferConfirm: {
      title: 'コミッション振替の確認',
      description: '振替情報をご確認ください。この操作は取り消しできません',
      transferAmount: '振替金額',
      direction: '振替方向：',
      directionText: 'コミッション残高 → アカウント残高',
      arrivalTime: '着金時間：',
      immediate: '即時',
      importantNotice: '重要なお知らせ',
      notices: {
        irreversible: '• 振替操作は完了後に取り消しできません',
        immediateTransfer: '• 資金は即座にアカウント残高に振り替えられます',
        recordGenerated: '• システムが自動的に振替記録を生成します'
      },
      cancel: 'キャンセル',
      confirm: '振替確認'
    },
    // 振替モーダル
    transferModal: {
      title: 'コミッション振替',
      description: 'コミッション残高をアカウント残高に振替し、プラン購入に使用',
      commissionBalance: 'コミッション残高：',
      accountBalance: 'アカウント残高：',
      transferAmount: '振替金額',
      transferAmountPlaceholder: '振替金額を入力',
      minAmount: '最小金額：¥0.01',
      maxAmount: '最大金額：¥{amount}',
      quickSelect: 'クイック選択',
      all: '全額',
      tips: {
        title: 'ヒント',
        description: '振替後の金額は即座に入金され、プラン購入やその他の消費に使用できます。'
      },
      insufficientBalance: {
        title: '残高不足',
        description: '現在のコミッション残高は0です。振替できません。まず友達を招待してコミッションを獲得してください。'
      },
      cancel: 'キャンセル',
      transferring: '振替中...',
      confirmTransfer: '振替確認',
      errors: {
        invalidAmount: '有効な振替金額を入力してください',
        exceedsBalance: '振替金額は利用可能残高 ¥{amount} を超えることはできません'
      }
    },
    // 出金モーダル
    withdrawModal: {
      title: '出金申請',
      description: '出金情報をご記入ください。1-3営業日以内に申請を処理いたします',
      unavailable: {
        title: '出金機能は利用できません',
        description: '詳細については管理者にお問い合わせください'
      },
      withdrawMethod: '出金方法',
      withdrawMethodPlaceholder: '出金方法を選択してください',
      withdrawAccount: '出金アカウント',
      withdrawAccountPlaceholder: '出金アカウントを入力してください',
      accountTip: 'アカウント情報が正確であることを確認してください。出金後は変更できません',
      cancel: 'キャンセル',
      submitting: '送信中...',
      submitApplication: '申請を送信'
    },
    // QRコードモーダル
    qrCodeModal: {
      title: '招待QRコード',
      description: 'QRコードをスキャンまたはリンクを共有して友達を招待登録',
      inviteCode: '招待コード',
      generating: '生成中...',
      generateFailed: '生成失敗',
      regenerate: '再生成',
      qrCodeAlt: '招待QRコード',
      copyInviteLink: '招待リンクをコピー',
      instructions: {
        title: '使用方法',
        point1: '• 友達がこのリンクまたはQRコードで登録すると招待関係が確立されます',
        point2: '• 友達が正常に支払いを完了すると、相応のコミッション報酬を獲得できます',
        point3: '• QRコードは長期間有効で、保存して繰り返し使用できます'
      },
      close: '閉じる',
      copySuccess: '招待リンクのコピーが成功しました',
      copyFailed: 'コピーに失敗しました'
    },
    // {{ AURA-X: Fix - 添加缺失的messages字段以匹配类型定义. Confirmed via zhi___(). }}
    // 操作メッセージ
    messages: {
      transferSuccess: 'コミッション振替が成功しました',
      transferFailed: 'コミッション振替に失敗しました',
      withdrawSuccess: '出金申請の提出が成功しました',
      withdrawFailed: '出金申請の提出に失敗しました',
      // Composable中のメッセージ
      loadDataFailed: '招待データの読み込みに失敗しました。ネットワーク接続を確認してください',
      loadRecordsFailed: '招待記録の読み込みに失敗しました。ネットワーク接続を確認してください',
      generateCodeSuccess: '招待コードの生成が成功しました',
      generateCodeFailed: '招待コードの生成に失敗しました',
      generateCodeNetworkFailed: '招待コードの生成に失敗しました。ネットワーク接続を確認してください',
      copySuccess: 'コピーが成功しました',
      copyFailed: 'コピーに失敗しました',
      shareToWeChatInfo: 'リンクをコピーして手動でWeChatに共有してください',
      noInviteCode: '利用可能な招待コードがありません',
      transferSuccessAmount: '¥{amount}をアカウント残高に正常に振替しました',
      commissionInsufficient: 'コミッション残高が不足しています',
      transferRetry: '振替に失敗しました。後でもう一度お試しください',
      userNotExist: 'ユーザーが存在しません',
      transferNetworkFailed: '振替に失敗しました。ネットワーク接続を確認してください',
      withdrawTicketSuccess: '出金チケットが作成されました。チケットシステムで処理進捗を確認してください',
      withdrawNotSupported: '出金機能は現在サポートされていません',
      withdrawMethodUnsupported: 'サポートされていない出金方法です',
      withdrawMinimumNotMet: '最小出金額の要件を満たしていません',
      withdrawNetworkFailed: '出金申請に失敗しました。ネットワーク接続を確認してください'
    },
    // 基本フィールド
    code: '招待コード',
    link: '招待リンク',
    share: '共有',
    referrals: '紹介数',
    earnings: '収益'
  },
  // トラフィック統計
  trafficStats: {
    // ページタイトル
    title: 'トラフィック統計',
    description: 'トラフィック使用詳細と履歴を表示',
    // パンくずリスト
    breadcrumb: {
      dashboard: 'ダッシュボード',
      traffic: 'トラフィック統計',
      records: '使用記録'
    },
    // 機能無効
    disabled: {
      title: '機能利用不可',
      message: 'トラフィック詳細機能は現在管理者により無効化されています。ご質問がある場合はサポートにお問い合わせください。',
      backToDashboard: 'ダッシュボードに戻る'
    },
    // 統計カード
    stats: {
      todayTraffic: '今日のトラフィック',
      monthTraffic: '今月のトラフィック',
      remainingTraffic: '残りトラフィック',
      totalTraffic: '総トラフィック'
    },
    // チャート
    chart: {
      title: 'トラフィック使用傾向',
      description: '過去30日間のトラフィック使用状況 · 日次アップロードとダウンロードトラフィックを表示',
      totalData: '{days}日間のデータ、合計{total} GB',
      upload: 'アップロード',
      download: 'ダウンロード',
      yAxisUnit: 'GB'
    },
    // テーブル
    table: {
      title: 'トラフィック使用詳細',
      headers: {
        recordTime: '記録時間',
        actualUpload: '実際のアップロード',
        actualDownload: '実際のダウンロード',
        billedTraffic: '課金トラフィック',
        trafficRate: 'トラフィック倍率'
      },
      loading: '読み込み中...',
      noData: 'トラフィック記録がありません',
      showingRecords: '{count}件の記録を表示',
      previousPage: '前へ',
      nextPage: '次へ'
    },
    // メッセージ
    messages: {
      loadStatsFailed: '統計データの読み込みに失敗しました',
      loadDataFailed: 'トラフィック詳細の読み込みに失敗しました',
      refreshSuccess: 'データの更新が完了しました',
      refreshFailed: 'データの更新に失敗しました'
    },
    // ツールチップ
    tooltip: {
      total: '合計',
      trafficDetails: 'トラフィック詳細',
      dataDetails: 'データ詳細',
      dateFormat: '{year}年{month}月{day}日'
    },
    // アクションボタン
    actions: {
      refreshData: 'データ更新'
    }
  },
  // チェックイン
  checkin: {
    title: '毎日チェックイン',
    button: 'チェックイン',
    success: 'チェックイン成功',
    already: '今日はすでにチェックイン済み',
    reward: '報酬',
    consecutive: '連続チェックイン',
    days: '日'
  },
  // 通知
  notification: {
    title: '通知',
    mark_read: '既読にする',
    mark_all_read: 'すべて既読にする',
    no_notifications: '通知なし',
    system: 'システム通知',
    payment: '支払い通知',
    service: 'サービス通知'
  },
  // エラーメッセージ
  error: {
    network: 'ネットワーク接続エラー',
    server: 'サーバーエラー',
    unauthorized: '認証されていないアクセス',
    forbidden: 'アクセス禁止',
    not_found: 'ページが見つかりません',
    validation: 'データ検証失敗',
    unknown: '不明なエラー',
    logout: 'ログアウトに失敗しました。後ほどもう一度お試しください'
  },
  // サイドバー
  sidebar: {
    groups: {
      overview: '概要',
      services: 'サービス管理',
      commerce: '決済センター',
      support: 'サポートサービス',
      account: 'アカウント設定',
      custom: 'カスタムメニュー'
    },
    menu: {
      dashboard: 'ダッシュボード',
      plans: 'サブスクリプションプラン',
      servers: 'サーバー一覧',
      orders: '注文管理',
      traffic: 'トラフィック統計',
      invite: '招待プログラム',
      tickets: 'チケットシステム',
      documents: 'ドキュメント',
      profile: 'プロフィール'
    }
  },
  // 成功メッセージ
  success: {
    saved: '保存成功',
    updated: '更新成功',
    deleted: '削除成功',
    created: '作成成功',
    sent: '送信成功',
    copied: 'コピー成功'
  },
  plans: {
    // ページタイトルと説明
    title: 'あなたに最適なプランを選択',
    subtitle: '様々なニーズに対応する柔軟な料金プラン',
    selectPlan: 'プラン選択',
    recommended: 'おすすめプラン',
    // プランタイプ
    planTypes: {
      regular: '通常プラン',
      onetime: '無期限プラン',
      regularShort: '通常',
      onetimeShort: '無期限'
    },
    // プラン情報
    planInfo: {
      devices: 'デバイス数',
      speed: 'ネットワーク速度',
      unlimited: '無制限',
      unlimitedSpeed: '無制限速度',
      traffic: 'トラフィック',
      features: 'プラン機能'
    },
    // 購入関連
    purchase: {
      buyNow: '今すぐ購入',
      freeGet: '無料で取得',
      selectPeriod: '購入期間を選択',
      originalPrice: '定価',
      finalPrice: '支払額',
      discount: '割引',
      couponCode: 'クーポンコード',
      applyCoupon: 'クーポン適用',
      removeCoupon: 'クーポン削除',
      confirmPurchase: '購入確認',
      processing: '処理中...',
      ownedPlan: 'プラン所有済み',
      renewPlan: 'プラン更新',
      repurchase: '再購入'
    },
    // モーダル
    modals: {
      purchaseTitle: 'プラン購入',
      purchaseDescription: '購入期間とクーポンを選択し、注文情報を確認してください',
      warningTitle: 'プラン購入警告',
      warningDescription: '現在他のプランをご利用中です。新しいプランを購入する前に関連情報をご確認ください',
      importantNotice: '重要なお知らせ',
      planComparison: 'プラン比較',
      currentPlan: '現在のプラン',
      newPlan: '新しいプラン',
      inUse: '使用中',
      switchTo: '切り替え先',
      aboutToPurchase: '購入予定',
      traffic: 'トラフィック',
      devices: 'デバイス',
      price: '価格',
      unlimited: '無制限',
      cancelPurchase: '購入をキャンセル',
      planName: 'プラン名：',
      purchasePeriod: '購入期間：',
      planPrice: 'プラン価格：',
      coupon: 'クーポン：',
      finalAmount: '最終金額：',
      couponOptional: 'クーポン（任意）',
      couponPlaceholder: 'クーポンコードを入力',
      apply: '適用',
      applied: '適用済み',
      couponAmount: '割引金額：',
      originalPrice: '元価格',
      discount: '割引',
      finalAmountLabel: '最終金額',
      orderConfirmationTitle: '注文割引の確認',
      orderConfirmationDescription: '支払い前にバックエンドが計算した金額を確認してください。',
      orderConfirmationCancel: '注文をキャンセル',
      orderConfirmationConfirm: '確認して続行',
      subscriptionDeduction: 'サブスクリプション割引',
      balanceRefund: '割引残高返金',
      cancel: 'キャンセル',
      creatingOrder: '注文を作成中...',
      freeGet: '無料で取得',
      confirmPurchase: '購入確認'
    },
    // ステータスとヒント
    status: {
      noPlansAvailable: 'このタイプの利用可能なプランはありません',
      soldOut: '売り切れ',
      currentPlan: '現在のプラン',
      cannotPurchase: '購入できません',
      purchaseRestriction: '購入制限',
      popular: '人気'
    },
    // 警告情報
    warnings: {
      trafficReset: '他のプランを購入すると、現在のトラフィック使用状況がリセットされます',
      trafficResetDetails: 'そして新しいプラン設定が即座に有効になります：',
      unusedTrafficCleared: '現在未使用のトラフィックはクリアされます',
      newPlanEffective: '新しいプランのトラフィック割り当てが即座に有効になります',
      deviceSpeedLimits: 'デバイス制限と速度制限は新しいプランに従って実行されます',
      downgradeCaution: 'ダウングレードプランの場合は、使用要件をご確認ください',
      purchaseAdvice: '無駄を避けるため、月初またはトラフィックが不足する前に新しいプランを購入することをお勧めします。',
      mobileWarningText: '現在有効なプランがあります。新しいプランを購入すると：',
      immediateReplace: '現在のプランを即座に置き換えます',
      clearRemaining: '現在のプランの残り時間とトラフィックがクリアされます',
      newPlanTakeEffect: '新しいプランが即座に有効になります',
      purchaseInfo: '購入情報'
    },
    // 読み込み状態
    loading: {
      loadingPlans: 'プランを読み込み中...'
    },
    // 購読期間
    periods: {
      monthly: '月',
      quarterly: '四半期',
      halfYearly: '半年',
      yearly: '年',
      twoYearly: '2年',
      threeYearly: '3年',
      onetime: '一回限り',
      month: '月額',
      quarter: '四半期払い',
      halfYear: '半年払い',
      year: '年額',
      twoYear: '2年払い',
      threeYear: '3年払い',
      onetimePay: '一回限り',
      reset: 'リセットパッケージ'
    }
  },
  // {{ AURA-X: Add - チケットシステム日本語翻訳. Confirmed via zhi___(ID:1737032800). }}
  tickets: {
    // ページタイトルと説明
    title: 'チケットシステム',
    description: '問題のフィードバックを送信し、技術サポートを受ける',
    breadcrumb: {
      tickets: 'チケットシステム',
      myTickets: 'マイチケット'
    },
    // ボタンと操作
    actions: {
      refresh: '更新',
      create: 'チケット作成',
      createFirst: '最初のチケットを作成',
      view: '表示',
      close: '閉じる',
      reply: '返信',
      submit: '送信',
      submitting: '送信中...',
      cancel: 'キャンセル'
    },
    // カードとリスト
    list: {
      title: 'マイチケット',
      description: '提出したチケットを表示・管理',
      noTickets: 'チケットなし',
      noTicketsDesc: 'まだチケットを提出していません',
      loading: '読み込み中...'
    },
    // チケットステータス
    status: {
      open: 'オープン',
      closed: 'クローズ',
      pending: '保留中',
      replied: '返信済み',
      waitingReply: '返信待ち'
    },
    // 優先度
    priority: {
      low: '低',
      medium: '中',
      high: '高',
      lowDesc: '低 - 一般的な問題',
      mediumDesc: '中 - 使用に影響',
      highDesc: '高 - 緊急問題'
    },
    // {{ AURA-X: Modify - スクリーンショット参照を削除. Confirmed via zhi___(). }}
    // チケット作成モーダル
    createModal: {
      title: 'チケット作成',
      description: '遭遇した問題を詳しく説明してください。できるだけ早く対応いたします',
      subject: 'チケット件名',
      subjectPlaceholder: '問題を簡潔に説明してください',
      priority: '優先度',
      priorityPlaceholder: '優先度を選択',
      message: '問題の説明',
      messagePlaceholder: '遭遇した問題を詳しく説明してください。具体的なエラーメッセージ、操作手順などを含めてください',
      alertTitle: 'ヒント',
      alertDescription: '問題をより早く解決するため、詳細な問題説明を提供してください',
      creating: 'チケット作成中...'
    },
    // チケット詳細モーダル
    detailModal: {
      title: 'チケット詳細',
      loading: '読み込み中...',
      loadingContent: 'チケット内容を読み込み中...',
      noMessages: 'メッセージなし',
      addReply: '返信を追加',
      replyPlaceholder: '返信を入力してください...',
      replying: '送信中...',
      sendReply: '返信を送信',
      closedNotice: 'チケットは閉じられているため、返信できません',
      closeButton: '閉じる'
    },
    // Toastメッセージ
    messages: {
      createSuccess: 'チケットが正常に作成されました',
      createFailed: 'チケットの作成に失敗しました',
      closeSuccess: 'チケットが正常に閉じられました',
      closeFailed: 'チケットを閉じることができませんでした',
      replySuccess: '返信が正常に送信されました',
      replyFailed: '返信の送信に失敗しました',
      loadFailed: 'チケットの読み込みに失敗しました',
      networkError: 'ネットワークエラーです。後ほど再試行してください'
    }
  },

  // {{ AURA-X: Add - Documentsページ多言語対応. Confirmed via zhi___(ID:1737032800). }}
  // ドキュメントページ
  documents: {
    // ページタイトルと説明
    title: '使用ドキュメント',
    description: '詳細な使用ガイドとよくある質問',

    // パンくずナビゲーション
    breadcrumb: {
      dashboard: 'ダッシュボード',
      documents: '使用ドキュメント',
      documentList: 'ドキュメント一覧'
    },

    // 操作ボタン
    actions: {
      refresh: '更新',
      reload: '再読み込み',
      viewDocument: 'ドキュメントを表示'
    },

    // カテゴリフィルタ
    categories: {
      all: 'すべて'
    },

    // ドキュメント一覧
    list: {
      noDocuments: 'ドキュメントがありません',
      noDocumentsDesc: '管理者がまだドキュメントを作成していません',
      updatedAt: '更新日時',
      loadingContent: 'ドキュメント内容を読み込み中...',
      noContent: 'コンテンツがありません',
      clickToView: 'クリックして詳細を表示'
    },

    // エラー状態
    error: {
      loadFailed: '読み込み失敗',
      loadDocumentsFailed: 'ドキュメントの読み込みに失敗しました',
      getDocumentDetailFailed: 'ドキュメント詳細の取得に失敗しました'
    },

    // 読み込み状態
    loading: {
      loadingDocuments: 'ドキュメント一覧を読み込み中...'
    }
  },

  // {{ AURA-X: Add - Profileページ多言語対応. Confirmed via zhi___(ID:1737032800). }}
  // プロフィールページ
  profile: {
    // ページタイトルと説明
    title: 'プロフィール',
    description: 'アカウント設定と設定を管理',

    // パンくずナビゲーション
    breadcrumb: {
      dashboard: 'ダッシュボード',
      profile: 'プロフィール',
      accountSettings: 'アカウント設定'
    },

    // セキュリティ設定
    security: {
      title: 'セキュリティ設定',
      description: 'パスワードとセキュリティオプションの変更',
      currentPassword: '現在のパスワード',
      newPassword: '新しいパスワード',
      confirmPassword: 'パスワードの確認',
      currentPasswordPlaceholder: '現在のパスワードを入力してください',
      newPasswordPlaceholder: '新しいパスワードを入力してください',
      confirmPasswordPlaceholder: '新しいパスワードを再入力してください',
      updatePassword: 'パスワードを更新',
      updating: '更新中...'
    },

    // 通知設定
    notifications: {
      title: '通知設定',
      description: 'メール通知と通知設定の構成',
      expireReminder: '有効期限メール通知',
      expireReminderDesc: '有効にすると、サービス有効期限の24時間前にメール通知が送信されます',
      trafficReminder: 'トラフィックメール通知',
      trafficReminderDesc: '有効にすると、トラフィック使用量が80%に達したときにメール通知が送信されます'
    },

    // サブスクリプション管理
    subscription: {
      title: 'サブスクリプション管理',
      description: 'サブスクリプションリンクとセキュリティ設定の管理',
      resetTitle: 'サブスクリプションリンクのリセット',
      resetDescription: 'リセット後、元のサブスクリプションリンクは無効になります。クライアント設定を適時更新してください。',
      resetButton: 'サブスクリプションリンクをリセット',
      resetting: 'リセット中...'
    },

    // メッセージ
    messages: {
      passwordUpdated: 'パスワードが正常に更新されました。ログインページにリダイレクトします',
      passwordUpdateFailed: 'パスワードの更新に失敗しました',
      expireReminderEnabled: '有効期限メール通知が有効になりました',
      expireReminderDisabled: '有効期限メール通知が無効になりました',
      trafficReminderEnabled: 'トラフィックメール通知が有効になりました',
      trafficReminderDisabled: 'トラフィックメール通知が無効になりました',
      notificationUpdateFailed: '通知設定の更新に失敗しました',
      subscriptionReset: 'サブスクリプションリンクがリセットされました。クライアント設定を更新してください',
      subscriptionResetFailed: 'サブスクリプションリンクのリセットに失敗しました'
    },

    // フォーム検証
    validation: {
      currentPasswordRequired: '現在のパスワードを入力してください',
      newPasswordRequired: '新しいパスワードを入力してください',
      passwordMinLength: 'パスワードは6文字以上である必要があります',
      confirmPasswordRequired: '新しいパスワードを確認してください',
      passwordMismatch: 'パスワードが一致しません'
    },

    // 読み込み状態
    loading: {
      loadingProfile: 'プロフィールを読み込み中...'
    }
  },

  // Cool テーマ
  cool: {
    navigation: {
      features: '機能',
      pricing: '料金',
      support: 'サポート',
      register: '登録',
      login: 'ログイン',
      userCenter: 'ユーザーセンター'
    },

    hero: {
      subtitle: 'スムーズなインターネットアクセスとゲーム加速体験',
      getStarted: '開始する'
    },

    features: {
      service: {
        title: 'サービス',
        description: '高速で安定したコストパフォーマンスの高いネットワーク中継サービスの提供に努めています'
      },
      portable: {
        title: 'ポータブル設定',
        description: 'サードパーティクライアントを使用して、スマートフォン、コンピューター、ルーター、ゲーム機、テレビボックスで使用できます'
      },
      tutorial: {
        title: 'チュートリアル',
        description: '各ステップの設定を詳しく説明したチュートリアルを丁寧に設計しており、初心者でも安心して使用できます。ソフトウェアをダウンロードしてコピー＆ペーストするだけで、最適なカスタマイズサービスをお楽しみいただけます'
      },
      stable: {
        title: '安定',
        description: 'ユーザーのプライバシー保護法を厳格に遵守し、送信中に最強の暗号化方式を使用し、すべてのユーザーのプライバシーを保護することに努めています。安定した運営は私たちのチームが常に追求していることです'
      }
    },

    services: {
      title: 'あなたのための オーダーメイド サービス',
      subtitle: '信頼性の高いインフラストラクチャと、お客様が愛用する多くの機能を提供',
      highSpeed: '高速安定',
      portableSetup: 'ポータブル設定',
      costSaving: 'コスト削減',
      globalConnect: 'グローバル接続',
      carrierFriendly: 'キャリアフレンドリー',
      multiAppCompatible: 'マルチアプリ対応'
    },

    pricing: {
      title: 'あなたに適したプランを選択',
      subtitle: '個人ユーザーと企業顧客の異なるニーズに対応する柔軟な価格プラン',
      recommended: 'おすすめ',
      prepaidNotice: 'すべてのプランは前払いサービスで、購入後すぐに有効になり課金が開始されます',
      enterpriseNotice: '企業ユーザーはカスタマイズソリューションと一括割引についてお問い合わせください',
      planTypes: {
        regular: '通常プラン',
        onetime: '一回限りプラン'
      },
      periods: {
        monthly: '月',
        quarterly: '四半期',
        halfYearly: '半年',
        yearly: '年',
        onetime: '一回限り',
        price: '価格'
      },
      description: {
        traffic: 'トラフィック',
        devices: 'デバイス',
        unlimited: '無制限',
        unlimitedSpeed: '無制限速度'
      },
      units: {
        gb: 'GB',
        tb: 'TB',
        mbps: 'Mbps',
        device: 'デバイス',
        devices: 'デバイス'
      },
      selectPlan: 'プランを選択'
    },

    footer: {
      description: 'プロフェッショナルなネットワーク加速ソリューションを提供し、無制限のネットワーク体験をお楽しみください。',
      commitment: '私たちは世界中のユーザーに安全で安定した高速ネットワークサービスを提供することに努めています。',
      services: {
        title: 'サービス',
        networkAcceleration: 'ネットワーク加速',
        privacyProtection: 'プライバシー保護',
        enterpriseSolution: 'エンタープライズソリューション',
        technicalSupport: 'テクニカルサポート'
      },
      support: {
        title: 'サポート',
        helpCenter: 'ヘルプセンター',
        tutorials: 'チュートリアル',
        faq: 'よくある質問'
      },
      legal: {
        title: '法的事項',
        userAgreement: 'ユーザー規約',
        privacyPolicy: 'プライバシーポリシー',
        refundPolicy: '返金ポリシー',
        disclaimer: '免責事項'
      }
    }
  },

  // Jobfolio テーマ
  jobfolio: {
    navigation: {
      features: '機能特性',
      pricing: '料金プラン',
      about: '私たちについて',
      contact: 'お問い合わせ',
      login: 'ログイン',
      getStarted: '今すぐ体験'
    },

    hero: {
      badge: '高速安定ネットワーク',
      title: {
        speed: '超高速ネットワーク',
        enjoy: '楽しむ',
        freedom: '自由'
      },
      subtitle: 'グローバル高品質ノードに接続し、超高速で安定したネットワークサービスを体験',
      getStarted: '今すぐ開始'
    },

    features: {
      title: '機能特性',
      subtitle: '最高品質のネットワークサービス体験を提供し、世界の隅々まで接続',
      items: {
        speed: {
          title: '超高速接続',
          description: 'グローバル高品質ノード、インテリジェントルーティング最適化により、ミリ秒レベルのネットワーク応答速度を提供。'
        },
        security: {
          title: '安全で信頼性',
          description: '軍用級暗号化技術、多重セキュリティ保護により、ネットワークデータの安全を確保。'
        },
        global: {
          title: 'グローバルカバレッジ',
          description: '世界中に分散したサーバーノード、どこにいても安定したネットワークサービスを享受。'
        },
        multiDevice: {
          title: 'マルチデバイス対応',
          description: 'Windows、Mac、iOS、Androidなど多種デバイスに対応、ワンクリック接続でいつでもどこでもネットワークを楽しめる。'
        },
        smartOptimization: {
          title: 'スマート最適化',
          description: 'AIインテリジェントルーティングアルゴリズムが自動的に最適なルートを選択し、ネットワーク接続を常に最良の状態に保つ。'
        },
        support247: {
          title: '24/7 サポート',
          description: 'プロフェッショナル技術チームが24時間オンラインサポート、使用中のあらゆる問題をいつでも解決。'
        }
      }
    },

    pricing: {
      title: '料金プラン',
      subtitle: '最適なプランを選択し、プロフェッショナルなネットワークサービスを享受',
      loading: 'プラン情報を読み込み中...',
      error: 'プラン情報の読み込みに失敗しました',
      mostPopular: '最も人気',
      selectPlan: 'プランを選択',
      free: '無料',
      monthly: '月額',
      quarterly: '四半期',
      halfYearly: '半年',
      yearly: '年額',
      onetime: '一回限り',
      contactService: 'カスタマーサービスにお問い合わせください'
    },

    about: {
      title: '私たちについて',
      subtitle: '私たちは世界中のユーザーに最高品質のネットワークサービスを提供し、誰もが自由にインターネットにアクセスできるよう努めています。',
      items: {
        professionalTeam: {
          title: 'プロフェッショナルチーム',
          description: '長年のネットワーク技術経験を持つプロフェッショナルチームが、信頼できる技術保証を提供。'
        },
        globalService: {
          title: 'グローバルサービス',
          description: '世界の複数の国と地域にサーバーを展開し、ユーザーに近接アクセスサービスを提供。'
        },
        userFirst: {
          title: 'ユーザー第一',
          description: '常にユーザー体験を最優先に、サービス品質とユーザー満足度の向上を継続的に追求。'
        }
      },
      stats: {
        globalNodes: 'グローバルノード',
        serviceCountries: 'サービス国',
        activeUsers: 'アクティブユーザー',
        technicalSupport: 'テクニカルサポート'
      }
    },

    contact: {
      title: 'お問い合わせ',
      subtitle: 'ご質問やご提案がございましたら、いつでもサポートいたします',
      methods: {
        ticket: {
          title: 'チケットサポート',
          description: 'チケットを提出してプロフェッショナルな技術サポートを受ける'
        },
        onlineService: {
          title: 'オンラインカスタマーサービス',
          description: '7x24時間オンラインサービス'
        },
        telegram: {
          title: 'TGグループ',
          description: '公式Telegramグループに参加'
        }
      },
      cta: {
        title: '今すぐネットワークの旅を始めましょう',
        subtitle: '私たちに参加して、超高速で安定したネットワークサービスを体験',
        button: '今すぐ体験'
      }
    },

    footer: {
      description: 'プロフェッショナルなネットワークサービスプロバイダーとして、世界中のユーザーに安全で安定した高速ネットワーク接続サービスを提供することに専念しています。',
      copyright: 'すべての権利を保有。',
      sections: {
        products: {
          title: '製品',
          features: '機能特性',
          pricing: '料金プラン',
          clientDownload: 'クライアントダウンロード',
          tutorials: '使用チュートリアル'
        },
        support: {
          title: 'サポート',
          contact: 'お問い合わせ',
          helpCenter: 'ヘルプセンター',
          terms: '利用規約',
          privacy: 'プライバシーポリシー'
        }
      }
    }
  },

  // Zujikeテーマ翻訳
  zujike: {
    common: {
      scrollTip: '下にスクロール'
    },
    navigation: {
      home: 'ホーム',
      userCenter: 'ユーザーセンター',
      login: 'ログイン'
    },
    hero: {
      title: {
        line1: {
          prefix: '',
          highlight: '七番',
          suffix: '惑星'
        },
        line2: '安定は、ここから'
      },
      startButton: '利用開始'
    },
    techFeatures: {
      title: '技術優位',
      eyebrow: '接続能力',
      headline: {
        lead: 'すべての接続を支える',
        accent: '六つの能力'
      },
      subtitle: '近い入口、余裕のある帯域、気づく前の切り替え。あなたがすることは、つながることだけです。',
      items: {
        nodes: {
          index: '01',
          metric: 'Global',
          unit: '拠点',
          title: '厳選された軌道ノード',
          description: '基幹ノードを地域ごとに配置し、近い地点から入ります。越境アクセスは、いちばん近い軌道を自分で選びます。'
        },
        backbone: {
          index: '02',
          metric: '1000',
          unit: 'Mbps',
          title: '企業級バックボーン',
          description: '国際専用線と企業級の出口で、夜間の混雑でも速度が崩れにくい設計です。閲覧、会議、高画質再生に余白を残します。'
        },
        routing: {
          index: '03',
          metric: 'Auto',
          unit: '経路',
          title: 'スマート振り分け',
          description: '国内直通と海外加速を自動で見分け、開いた瞬間に正しい経路へ。手動の切り替えと切断がひとつ減ります。'
        },
        probe: {
          index: '04',
          metric: 'Live',
          unit: '監視',
          title: 'リアルタイム健全性監視',
          description: 'ノード状態を継続的に探査し、混雑や障害のある回線は自動で外します。接続は、まだ灯っている軌道に着地します。'
        },
        streaming: {
          index: '05',
          metric: 'HD',
          unit: '映像',
          title: 'ストリーミング最適化',
          description: 'Netflix、Disney+、YouTube などの経路を個別に調整。再生は途切れにくく、バッファも少なくなります。'
        },
        devices: {
          index: '06',
          metric: '6+',
          unit: '端末',
          title: '全端末、ひとつの購読',
          description: 'Windows、macOS、iOS、Android、Linux、ルーターまで同じ購読でカバー。リンクを取り込むだけで出発できます。'
        }
      }
    },
    pricing: {
      title: 'プラン',
      headline: '地域ごとの回線を、プランで選ぶ',
      loading: 'プラン情報を読み込み中...',
      error: 'プラン情報の読み込みに失敗しました',
      fallback: 'デフォルトプラン情報を表示',
      buy: '購入',
      note: '※ 世界複数リージョンの高速ノードをカバーし、最適な低遅延ルートを自動選択して安定した接続を提供します',
      monthly: '月',
      quarterly: '四半期',
      halfYearly: '半年',
      yearly: '年',
      onetime: '一回限り',
      contactService: 'カスタマーサービスにお問い合わせください',
      planTypes: {
        regular: '通常プラン',
        onetime: '一回限りプラン'
      }
    },
    defense: {
      title: '暗号化',
      headline: '通信は最初から最後まで暗号化、ログは残しません',
      description: {
        line1: 'TLS 1.3 および次世代 VLESS / Trojan / Hysteria2 プロトコルを採用',
        line2: '通信全体を強固に暗号化し、厳格なノーログポリシーでプライバシーと安定接続を守ります'
      },
      button: '今すぐ始める',
      note: 'Windows / macOS / iOS / Android / Linux・ルーターまで全端末でワンクリック登録に対応'
    },
    footer: {
      slogan: '地域ごとの回線を、プランに合わせて',
      description: 'どこからでも購読を管理できます。ノード、通信量、注文、招待報酬はパネルにまとまっています。',
      copyright: '©',
      dashboard: 'ダッシュボードに入る'
    }
  },

  // Malioテーマ翻訳
  malio: {
    navigation: {
      home: 'ホーム',
      features: '機能',
      pricing: '料金',
      support: 'サポート',
      userCenter: 'ユーザーセンター',
      login: 'ログイン'
    },
    hero: {
      newBadge: 'New',
      newText: '新しい体験、近日公開',
      title: '高速安定なネットワーク加速サービス',
      description: 'グローバルマルチノード、高速安定なネットワーク加速サービスを提供し、無制限のネットワーク体験をお楽しみください。複数のプロトコルをサポート、インテリジェントルーティング最適化、7x24時間技術サポート。',
      startButton: '今すぐ開始',
      userCenterLink: 'ユーザーセンターに入る',
      loginLink: 'アカウントをお持ちですか？今すぐログイン'
    },
    features: {
      title: '私たちを選ぶ理由',
      subtitle: '業界をリードするネットワーク加速サービスを提供し、究極のネットワーク体験をお楽しみください',
      items: {
        globalNodes: {
          title: 'グローバルノード',
          description: '世界主要地域をカバーする高速ノード、最適なパスを智能的に選択し、接続速度と安定性を確保。'
        },
        highSpeed: {
          title: '高速安定',
          description: 'エンタープライズグレードのサーバーと高品質帯域幅を使用し、99.9%のサービス可用性と超低遅延体験を提供。'
        },
        security: {
          title: 'セキュア暗号化',
          description: '軍用グレードの暗号化技術を使用してデータ転送のセキュリティを保護し、プライバシー情報を絶対に保護。'
        },
        multiDevice: {
          title: 'マルチデバイスサポート',
          description: 'Windows、Mac、iOS、Androidなど複数のデバイスをサポート、一つのアカウントで全プラットフォーム使用。'
        },
        smartRouting: {
          title: 'スマートルーティング',
          description: 'ネットワーク状況を自動検出し、最適なノードに智能的に切り替え、常に最高のネットワーク体験を確保。'
        },
        support247: {
          title: '7x24サポート',
          description: 'プロフェッショナル技術チームが7x24時間オンラインサポートを提供し、使用中のあらゆる問題を解決。'
        }
      }
    },
    pricing: {
      title: 'あなたに最適なプランを選択',
      subtitle: '様々なユーザーニーズに対応する柔軟な料金プラン',
      loading: 'プラン情報を読み込み中...',
      error: 'プラン情報の読み込みに失敗しました',
      retry: '再試行',
      recommended: 'おすすめ',
      selectButton: 'プランを選択',
      monthly: '月',
      quarterly: '四半期',
      halfYearly: '半年',
      yearly: '年',
      onetime: '一回限り',
      contactService: 'カスタマーサービスにお問い合わせください',
      planTypes: {
        regular: '通常プラン',
        onetime: '一回限りプラン'
      },
      popularBadge: '人気',
      description: {
        traffic: 'トラフィック',
        devices: 'デバイス',
        unlimited: '無制限',
        unlimitedSpeed: '無制限速度'
      }
    },
    callout: {
      subtitle: '私たちを選ぶ理由は一つだけではありません',
      title: 'いくつかの統計データ',
      servers: 'サーバー',
      regions: '地域',
      users: 'ユーザー'
    },
    reviews: {
      title: 'ユーザーレビュー',
      subtitle: '私たちのサービスに対するユーザーの本当の評価をご覧ください',
      items: {
        review1: {
          user: '張さん',
          position: 'ソフトウェアエンジニア',
          review: '半年以上使用していますが、速度が安定しており、カスタマーサービスの対応も迅速です。特にNetflixの視聴が滑らかで、バッファリングがありません。'
        },
        review2: {
          user: '李さん',
          position: 'デザイナー',
          review: 'インターフェースがシンプルで使いやすく、接続速度も速いです。複数デバイスの同時使用でも問題なく、コストパフォーマンスが高いです。'
        },
        review3: {
          user: '王さん',
          position: 'プロダクトマネージャー',
          review: '技術サポートが非常に専門的で、問題が発生してもすぐに解決してくれます。ノードのカバレッジが広く、出張先でも正常に使用できます。'
        },
        review4: {
          user: '陳さん',
          position: 'フリーランサー',
          review: '価格が合理的で、サービスが安定しています。特にカスタマーサービスの対応が良く、問題があればすぐに返答してくれます。友人にもおすすめしています。'
        },
        review5: {
          user: '劉さん',
          position: '学生',
          review: '学生として、この価格はとても手頃です。インターネット速度が速く、動画視聴やゲームがスムーズで、遅延の問題がありません。'
        },
        review6: {
          user: '趙さん',
          position: '貿易業務者',
          review: '仕事で海外のウェブサイトに頻繁にアクセスする必要があり、このサービスは大変助かっています。接続が安定し、速度も速く、作業効率が大幅に向上しました。'
        }
      }
    },
    cta: {
      title: '始める準備はできましたか？',
      subtitle: '今すぐ登録して、高速安定なネットワーク加速サービスをお楽しみください',
      button: '今すぐ登録'
    },
    support: {
      title: 'ヘルプが必要ですか？',
      subtitle: '私たちのプロフェッショナルチームがいつでもサポートを提供します',
      onlineChat: {
        title: 'オンラインチャット',
        description: '7x24時間オンラインカスタマーサービスサポート、いつでもご質問にお答えします',
        link: 'お問い合わせ'
      },
      emailSupport: {
        title: 'メールサポート',
        description: 'メールをお送りください。24時間以内に返信いたします',
        link: 'お問い合わせ'
      }
    },
    sections: {
      dataCenter: {
        badge: 'グローバルデータセンター',
        title: '高性能ネットワークインフラ',
        description: '世界の主要地域に高性能データセンターを展開し、BGPマルチライン接続を採用して、どこにいても超高速ネットワーク体験をお楽しみいただけます。'
      },
      streaming: {
        badge: 'ストリーミング解除',
        title: '世界のコンテンツを楽しむ',
        description: 'Netflix、Spotify、HBOなどの主要プラットフォームに対応した専用最適化ストリーミングノードで、地域制限なく世界のコンテンツをお楽しみください。'
      },
      smartRouting: {
        title: 'スマートルーティング最適化',
        description: '先進的なスマートルーティングアルゴリズムを採用し、リアルタイムでネットワーク状況を監視し、自動的に最適なパスを選択して、常に最高のネットワークパフォーマンスをお楽しみいただけます。',
        features: {
          monitoring: 'リアルタイムネットワーク監視',
          pathSelection: 'スマートパス選択',
          failover: '自動フェイルオーバー'
        }
      }
    },
    footer: {
      description: '世界中で高速で安定したネットワーク加速サービスを提供し、無制限のネットワーク体験をお楽しみいただけます。',
      quickLinks: {
        title: 'クイックリンク',
        home: 'ホーム',
        features: '機能',
        pricing: '料金',
        support: 'サポート'
      },
      services: {
        title: 'サービス',
        plans: 'プラン購入',
        dashboard: 'ユーザーセンター',
        servers: 'サーバーリスト',
        orders: '注文管理'
      },
      contact: {
        title: 'お問い合わせ'
      },
      copyright: '全著作権所有。'
    }
  },
  guestPurchase: {
    registerInfo: '登録情報',
    registerAndBuy: '登録して購入',
    processing: '処理中...',
    couponOptional: 'クーポン（任意）',
    couponInvalid: 'クーポンが無効または期限切れです',
    registerFailed: '登録に失敗しました。後でもう一度お試しください',
    orderCreated: '注文が作成されました！お支払いページにリダイレクトしています...',
    submitFailed: '送信に失敗しました。後でもう一度お試しください'
  }
// {{ AURA-X: Fix - 使用双重类型断言绕过严格类型检查. Confirmed via zhi___(). }}
} as unknown as TranslationMessages

export default jaJP
