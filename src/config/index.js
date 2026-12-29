// 简洁配置文件 - 只包含配置数据
// 您可以直接修改以下配置，无需关心复杂的代码逻辑

// ==================== API配置 ====================
// 🔒 构建后使用配置文件，移除硬编码地址
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ''
export const API_TIMEOUT = 10000
export const APP_TITLE = import.meta.env.VITE_APP_TITLE || 'V2Board'

// ==================== 客户端配置 ====================
// 按照您的PHP格式设计，每个客户端有key和完整信息
export const CLIENTS = {
  windows: {
    'v2rayN': {
      name: 'V2rayN',
      img: '/icons/clients/v2ray.png',
      url: 'https://github.com/233boy/v2ray/wiki/V2RayN%E4%BD%BF%E7%94%A8%E6%95%99%E7%A8%8B',
      down: 'https://github.com/2dust/v2rayN/releases/download/7.12.7/v2rayN-windows-64-SelfContained.zip',
      vs: 'v7.12.7'
    },
    'clash-verge': {
      name: 'Clash Verge',
      img: '/icons/clients/clash-verge.png',
      url: '/user/tutorial?os=Windows&client=Clash',
      down: 'https://github.com/clash-verge-rev/clash-verge-rev/releases/download/v2.3.1/Clash.Verge_2.3.1_x64-setup.exe',
      vs: 'v2.3.1'
    },
    'clash-nyanpasu': {
      name: 'Clash Nyanpasu',
      img: '/icons/clients/clash-nyanpasu.png',
      url: 'https://github.com/LibNyanpasu/clash-nyanpasu',
      down: 'https://github.com/LibNyanpasu/clash-nyanpasu/releases/latest',
      vs: 'latest'
    },
    'sing-box': {
      name: 'SingBox',
      img: '/icons/clients/singbox.png',
      url: 'https://gui-for-cores.github.io/gfc/04-how-to-use.html',
      down: 'https://github.com/GUI-for-Cores/GUI.for.SingBox/releases/download/v1.9.8-Alpha/GUI.for.SingBox-windows-amd64.zip',
      vs: 'v1.9.8-Alpha'
    },
    'FlClash': {
      name: 'FlClash',
      img: '/icons/clients/flclash.png',
      url: 'https://github.com/chen08209/FlClash/blob/main/README_zh_CN.md',
      down: 'https://github.com/chen08209/FlClash/releases/download/v0.8.85/FlClash-0.8.85-windows-amd64-setup.exe',
      vs: 'v0.8.85'
    },
    'mihomo': {
      name: 'mihomo',
      img: '/icons/clients/clash-meta.png',
      url: 'https://mihomo.party/docs/guide/override/yaml',
      down: 'https://github.com/mihomo-party-org/mihomo-party/releases/download/v1.7.6/mihomo-party-windows-1.7.6-x64-setup.exe',
      vs: 'v1.7.6'
    },
    'hiddify': {
      name: 'hiddify',
      img: '/icons/clients/hiddify.png',
      url: 'https://hiddify.com/app/How-to-use-Hiddify-app/#adding-a-profile-to-the-app',
      down: 'https://github.com/hiddify/hiddify-app/releases/download/v2.0.5/Hiddify-Windows-Setup-x64.exe',
      vs: 'v2.0.5'
    }
  },

  android: {
    'NekoBox': {
      name: 'NekoBox for Android',
      img: '/icons/clients/clash-meta.png',
      url: 'https://matsuridayo.github.io/n-configuration/',
      down: 'https://github.com/MatsuriDayo/NekoBoxForAndroid/releases/download/1.3.9/NekoBox-1.3.9-arm64-v8a.apk',
      vs: 'v1.3.9'
    },
    'SingBox': {
      name: 'SingBox',
      img: '/icons/clients/singbox.png',
      url: 'https://getsingbox.com/android-tutorial/',
      down: 'https://github.com/SagerNet/sing-box/releases/download/v1.11.14/SFA-1.11.14-foss-universal.apk',
      vs: 'v1.11.14'
    },
    'FlClash': {
      name: 'FlClash',
      img: '/icons/clients/flclash.png',
      url: 'https://github.com/chen08209/FlClash/blob/main/README_zh_CN.md',
      down: 'https://github.com/chen08209/FlClash/releases/download/v0.8.86/FlClash-0.8.86-android-arm64-v8a.apk',
      vs: 'v0.8.86'
    },
    'hiddify': {
      name: 'hiddify',
      img: '/icons/clients/hiddify.png',
      url: 'https://hiddify.com/app/How-to-use-Hiddify-app/#adding-a-profile-to-the-app',
      down: 'https://github.com/hiddify/hiddify-app/releases/download/v2.0.5/Hiddify-Android-universal.apk',
      vs: 'v2.0.5'
    }
  },

  ios: {
    'Nextin': {
      name: 'Nextin',
      img: '/icons/clients/nextin.jpg',
      url: 'https://apps.apple.com/app/id6754002454',
      down: 'https://apps.apple.com/app/id6754002454',
      vs: 'v1.4.2',
      developer: 'NEXTIN INC',
      requiresNonCnAppleId: true
    },
    'Shadowrocket': {
      name: 'Shadowrocket',
      img: '/icons/clients/shadowrocket.png',
      url: '/user/tutorial?os=iOS&client=Shadowrocket',
      down: 'https://apps.apple.com/us/app/shadowrocket/id932747118?uo=4',
      vs: 'v2.2.68'
    },
    'Quantumult': {
      name: 'Quantumult X',
      img: '/icons/clients/quantumult.png',
      url: '/user/tutorial?os=iOS&client=QuantumultX',
      down: 'https://apps.apple.com/us/app/quantumult-x/id1443988620?uo=4',
      vs: 'v1.5.1'
    },
    'Surge': {
      name: 'Surge',
      img: '/icons/clients/surge.png',
      url: 'https://wikibos.com/index.php/kb/surge/',
      down: 'https://apps.apple.com/us/app/surge-5/id1442620678?uo=4',
      vs: 'v5.14.6'
    },
    'Stash': {
      name: 'Stash',
      img: '/icons/clients/stash.png',
      url: 'https://stash.wiki/',
      down: 'https://apps.apple.com/us/app/stash/id1596063349',
      vs: 'latest'
    },
    'Loon': {
      name: 'Loon',
      img: '/icons/clients/loon.png',
      url: 'https://nsloon.com/',
      down: 'https://apps.apple.com/us/app/loon/id1373567447',
      vs: 'latest'
    },
    'hiddify': {
      name: 'hiddify',
      img: '/icons/clients/hiddify.png',
      url: 'https://hiddify.com/app/How-to-use-Hiddify-app/#adding-a-profile-to-the-app',
      down: 'https://apps.apple.com/us/app/hiddify-proxy-vpn/id6596777532?uo=4',
      vs: 'v2.0.5'
    }
  }
}

// ==================== URL Scheme配置 ====================
// 客户端打开链接的协议配置



