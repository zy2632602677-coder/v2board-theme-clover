import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import zlib from 'zlib';
import crypto from 'crypto';
import net from 'net';
import dns from 'dns/promises';
import axios from 'axios';
import { fileURLToPath } from 'url';
import stripJsonComments from 'strip-json-comments';

// 获取当前文件的目录路径 (ES模块中的__dirname替代)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.API_PORT || 3001;

// 缓存系统（游客套餐 60 秒短期缓存，兼顾高并发防刷与后台修改套餐文案后快速生效）
const cache = {
  guestPlans: {
    data: null,
    timestamp: 0,
    ttl: 60 * 1000 // 60秒
  },
  guestStats: {
    data: null,
    timestamp: 0,
    ttl: 24 * 60 * 60 * 1000 // 24小时 = 86400000毫秒
  }
};

// 缓存检查函数
function getCachedData(cacheKey) {
  const cacheEntry = cache[cacheKey];
  if (!cacheEntry || !cacheEntry.data) {
    return null;
  }

  const now = Date.now();
  const isExpired = (now - cacheEntry.timestamp) > cacheEntry.ttl;

  if (isExpired) {
    console.log(`[Cache] ${cacheKey} 缓存已过期，需要重新获取数据`);
    return null;
  }

  const remainingTime = Math.round((cacheEntry.ttl - (now - cacheEntry.timestamp)) / 1000 / 60);
  console.log(`[Cache] 使用 ${cacheKey} 缓存数据，剩余有效时间: ${remainingTime} 分钟`);
  return cacheEntry.data;
}

// 缓存更新函数
function setCachedData(cacheKey, data) {
  cache[cacheKey] = {
    data: data,
    timestamp: Date.now(),
    ttl: cache[cacheKey].ttl
  };
  console.log(`[Cache] ${cacheKey} 缓存已更新，有效期: 24小时`);
}

// 配置Express信任代理，以正确获取客户端真实IP
app.set('trust proxy', true);

// AES加密配置
const ENCRYPTION_KEY = crypto.createHash('sha256').update(process.env.ENCRYPTION_KEY || 'v2board-secret-key').digest();
const ALGORITHM = 'aes-256-cbc';

// AES加密函数
function encrypt(text) {
  try {
    if (!text || typeof text !== 'string') {
      throw new Error('加密内容必须是非空字符串');
    }
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(ALGORITHM, ENCRYPTION_KEY, iv);
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return iv.toString('hex') + ':' + encrypted;
  } catch (error) {
    console.error('加密失败:', error.message);
    throw new Error('数据加密失败');
  }
}

// AES解密函数
function decrypt(encryptedData) {
  try {
    if (!encryptedData || typeof encryptedData !== 'string') {
      throw new Error('解密数据必须是非空字符串');
    }
    const parts = encryptedData.split(':');
    if (parts.length !== 2) {
      throw new Error('加密数据格式错误');
    }
    const iv = Buffer.from(parts[0], 'hex');
    const encrypted = parts[1];
    const decipher = crypto.createDecipheriv(ALGORITHM, ENCRYPTION_KEY, iv);
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (error) {
    console.error('解密失败:', error.message);
    throw new Error('数据解密失败');
  }
}

// 检测是否为生产环境（优先使用环境变量）
const isProduction = process.env.NODE_ENV === 'production' || __dirname.includes('dist');

// 中间件配置
if (isProduction) {
  // 生产环境：允许所有来源，安全控制交给NGINX
  app.use(cors({
    origin: true,
    credentials: true
  }));
} else {
  // 开发环境：限制来源
  app.use(cors({
    origin: ['http://localhost:3000', 'http://127.0.0.1:3000', 'http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true
  }));
}

app.use(express.json({ limit: '10mb' })); // 限制请求体大小

// 安全头设置
app.use((req, res, next) => {
  // 基本安全头
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');

  // 生产环境额外安全头
  if (isProduction) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }

  next();
});

// 智能请求频率限制
const requestCounts = new Map();
const RATE_LIMIT_WINDOW = 60000; // 1分钟

// 可通过环境变量调整的限制配置
const RATE_LIMITS = {
  '/api/config': parseInt(process.env.RATE_LIMIT_CONFIG) || 500,        // 配置接口
  '/api/clients': parseInt(process.env.RATE_LIMIT_CLIENTS) || 500,      // 客户端接口
  '/api/health': parseInt(process.env.RATE_LIMIT_HEALTH) || 500,        // 健康检查
  '/api/guest/plans': parseInt(process.env.RATE_LIMIT_PLANS) || 500,   // 游客套餐
  '/api/guest/stats': parseInt(process.env.RATE_LIMIT_STATS) || 500,   // 游客统计
  'default': parseInt(process.env.RATE_LIMIT_DEFAULT) || 500           // 其他接口
};

// 是否启用频率限制（可通过环境变量禁用）
const RATE_LIMIT_ENABLED = process.env.DISABLE_RATE_LIMIT !== 'true';

app.use((req, res, next) => {
  // 如果禁用了频率限制，直接跳过
  if (!RATE_LIMIT_ENABLED) {
    return next();
  }

  // 跳过静态文件的限制
  if (req.path.includes('.') || req.path.startsWith('/assets/')) {
    return next();
  }

  const clientIP = req.ip || req.socket.remoteAddress;
  const now = Date.now();
  const path = req.path;

  // 获取该路径的限制
  const limit = RATE_LIMITS[path] || RATE_LIMITS.default;

  // 清理过期记录（每100个请求清理一次，减少性能影响）
  if (requestCounts.size > 100 && Math.random() < 0.01) {
    for (const [key, data] of requestCounts.entries()) {
      if (now - data.firstRequest > RATE_LIMIT_WINDOW) {
        requestCounts.delete(key);
      }
    }
  }

  // 使用 IP + 路径作为键，更精确的限制
  const key = `${clientIP}:${path}`;
  const clientData = requestCounts.get(key);

  if (clientData) {
    if (now - clientData.firstRequest < RATE_LIMIT_WINDOW) {
      clientData.count++;
      if (clientData.count > limit) {
        console.warn(`⚠️ 请求频率限制触发: ${clientIP} ${path} (${clientData.count}/${limit})`);
        return res.status(429).json({
          success: false,
          message: `请求过于频繁，请稍后再试 (限制: ${limit}/分钟)`,
          retryAfter: Math.ceil((RATE_LIMIT_WINDOW - (now - clientData.firstRequest)) / 1000)
        });
      }
    } else {
      // 重置计数
      requestCounts.set(key, { firstRequest: now, count: 1 });
    }
  } else {
    requestCounts.set(key, { firstRequest: now, count: 1 });
  }

  next();
});

// 配置文件路径（优先级：根目录 config.local.json > server/config.json > 根目录 config.json）
// config.local.json / clients.local.json 仅供本地开发调试，已加入 .gitignore，不会被推送到远程仓库
const LOCAL_CONFIG_PATH = path.join(__dirname, '..', 'config.local.json');
const SERVER_CONFIG_PATH = path.join(__dirname, 'config.json');
const ROOT_CONFIG_PATH = path.join(__dirname, '..', 'config.json');

// 客户端配置文件路径（优先级：根目录 clients.local.json > 根目录 clients.json > server/clients.json）
const LOCAL_CLIENTS_PATH = path.join(__dirname, '..', 'clients.local.json');
const ROOT_CLIENTS_PATH = path.join(__dirname, '..', 'clients.json');
const SERVER_CLIENTS_PATH = path.join(__dirname, 'clients.json');

function getConfigPath() {
  if (fs.existsSync(LOCAL_CONFIG_PATH)) return LOCAL_CONFIG_PATH;
  if (fs.existsSync(SERVER_CONFIG_PATH)) return SERVER_CONFIG_PATH;
  return ROOT_CONFIG_PATH;
}

function getClientsPath() {
  if (fs.existsSync(LOCAL_CLIENTS_PATH)) return LOCAL_CLIENTS_PATH;
  if (fs.existsSync(ROOT_CLIENTS_PATH)) return ROOT_CLIENTS_PATH;
  return SERVER_CLIENTS_PATH;
}

// 读取配置文件（支持注释）
function readConfig() {
  try {
    const configPath = getConfigPath();
    if (fs.existsSync(configPath)) {
      const configData = fs.readFileSync(configPath, 'utf8');
      // 移除JSON注释后解析
      const cleanedData = stripJsonComments(configData);
      return JSON.parse(cleanedData);
    }
    return getDefaultConfig();
  } catch (error) {
    console.error('读取配置文件失败:', error);
    return getDefaultConfig();
  }
}

// 读取客户端配置（支持注释）
function readClients() {
  try {
    const clientsPath = getClientsPath();
    if (fs.existsSync(clientsPath)) {
      const clientsData = fs.readFileSync(clientsPath, 'utf8');
      // 移除JSON注释后解析
      const cleanedData = stripJsonComments(clientsData);
      return JSON.parse(cleanedData);
    }
    return getDefaultClients();
  } catch (error) {
    console.error('读取客户端配置失败:', error);
    return getDefaultClients();
  }
}

// 默认配置
function getDefaultConfig() {
  return {
    DEFAULT_API_URL: 'https://your-v2board-backend.com/',
    BACKEND_TYPE: 'v2board',
    LOGO: {
      CONTENT: 'V2Board',
      SIZE: 32
    },
    LANDING_PAGE: {
      ENABLED: false,
      THEME: ''
    },
    LAYOUT: {
      MODE: 'sidebar'
    },
    NOTICE_POPUP: {
      ENABLED: true,
      INTERVAL_MINUTES: 1440
    },
    FEATURES: {
      ENABLE_REGISTRATION: true,
      ENABLE_EMAIL_VERIFICATION: false,
      ENABLE_INVITE_SYSTEM: true,
      ENABLE_COUPON_SYSTEM: true,
      ENABLE_TELEGRAM_BOT: false,
      ENABLE_KNOWLEDGE_BASE: true,
      ENABLE_TICKET_SYSTEM: true,
      ENABLE_AFFILIATE_SYSTEM: true,
      ENABLE_CUSTOM_THEME: true,
      ENABLE_MULTI_LANGUAGE: true,
      ENABLE_MOBILE_RESPONSIVE: true,
      ENABLE_PWA: false,
      ENABLE_ANALYTICS: false,
      ENABLE_MAINTENANCE_MODE: false
    }
  };
}

// 默认客户端配置
function getDefaultClients() {
  return {
    windows: {
      name: 'Windows 客户端',
      description: '适用于 Windows 系统的客户端',
      icon: 'windows',
      downloads: []
    },
    android: {
      name: 'Android 客户端',
      description: '适用于 Android 系统的客户端',
      icon: 'android',
      downloads: []
    },
    ios: {
      name: 'iOS 客户端',
      description: '适用于 iOS 系统的客户端',
      icon: 'ios',
      downloads: []
    }
  };
}

// API 路由

// 获取公开联系信息（来自 config.json -> CONTACT，供落地页共用）
app.get('/api/contact-info', (req, res) => {
  try {
    const config = readConfig();
    const contact = config.CONTACT || {};
    res.json({
      success: true,
      data: {
        support_email: String(contact.EMAIL || '').trim(),
        telegram_username: String(contact.TELEGRAM || '').trim()
      }
    });
  } catch (error) {
    console.error('获取联系信息失败:', error);
    res.json({
      success: true,
      data: {
        support_email: '',
        telegram_username: ''
      }
    });
  }
});

// 获取前端配置（AES加密返回，过滤所有敏感凭据字段，避免下发到浏览器）
app.get('/api/config', (req, res) => {
  try {
    const config = readConfig();
    const safeConfig = { ...config };
    if (typeof safeConfig.DEFAULT_API_URL === 'string' && safeConfig.DEFAULT_API_URL.includes('127.0.0.1')) {
      safeConfig.DEFAULT_API_URL = '';
    }
    if (safeConfig.GUEST_PLANS_API && typeof safeConfig.GUEST_PLANS_API === 'object') {
      const {
        USER_EMAIL: _ue,
        USER_PASSWORD: _up,
        ADMIN_EMAIL: _ae,
        ADMIN_PASSWORD: _ap,
        AUTH_DATA: _ad,
        ...safeGuestApi
      } = safeConfig.GUEST_PLANS_API;
      safeConfig.GUEST_PLANS_API = safeGuestApi;
    }
    if (safeConfig.CAPTCHA && typeof safeConfig.CAPTCHA === 'object') {
      safeConfig.CAPTCHA = { ...safeConfig.CAPTCHA };
      if (safeConfig.CAPTCHA.TURNSTILE && typeof safeConfig.CAPTCHA.TURNSTILE === 'object') {
        const { SECRET_KEY: _ts, ...safeTurnstile } = safeConfig.CAPTCHA.TURNSTILE;
        safeConfig.CAPTCHA.TURNSTILE = safeTurnstile;
      }
      if (safeConfig.CAPTCHA.RECAPTCHA && typeof safeConfig.CAPTCHA.RECAPTCHA === 'object') {
        const { SECRET_KEY: _rs, ...safeRecaptcha } = safeConfig.CAPTCHA.RECAPTCHA;
        safeConfig.CAPTCHA.RECAPTCHA = safeRecaptcha;
      }
    }
    if (safeConfig.NODE_TEST && typeof safeConfig.NODE_TEST === 'object') {
      const {
        STREAMING_PROBE_TOKEN: _spt,
        STREAMING_PROBE_URL: _spu,
        NODE_TARGETS: _nt,
        ...safeNodeTest
      } = safeConfig.NODE_TEST;
      safeConfig.NODE_TEST = {
        ...safeNodeTest,
        HAS_STREAMING_PROBE: Boolean(_spu)
      };
    }

    // 启用自建 Chatwoot 时强制清空 CRISP，防止任何前端入口误加载第三方 Crisp
    const cwBaseUrl = String(safeConfig.CHATWOOT?.BASE_URL || '').trim();
    const cwWebsiteToken = String(safeConfig.CHATWOOT?.WEBSITE_TOKEN || '').trim();
    if (cwBaseUrl && cwWebsiteToken) {
      safeConfig.CRISP = { WEBSITE_ID: '' };
    }

    res.set('Cache-Control', 'no-store, no-cache, must-revalidate');

    console.log('🔧 配置API调用 - LOGIN_POPUP配置:', {
      enabled: safeConfig.LOGIN_POPUP?.ENABLED,
      title: safeConfig.LOGIN_POPUP?.TITLE,
      hasContent: !!safeConfig.LOGIN_POPUP?.CONTENT
    });
    console.log('🔧 配置API调用 - NOTICE_POPUP配置:', {
      enabled: safeConfig.NOTICE_POPUP?.ENABLED ?? safeConfig.DASHBOARD?.AUTO_POPUP_NOTICE ?? true,
      intervalMinutes: safeConfig.NOTICE_POPUP?.INTERVAL_MINUTES ?? safeConfig.DASHBOARD?.POPUP_INTERVAL_MINUTES ?? 1440
    });
    console.log('🔧 配置API调用 - LAYOUT配置:', {
      mode: safeConfig.LAYOUT?.MODE || 'sidebar'
    });

    // 将脱敏后的配置数据进行AES加密
    const configString = JSON.stringify(safeConfig);
    const encryptedConfig = encrypt(configString);

    res.json({
      success: true,
      data: encryptedConfig,
      encrypted: true,
      algorithm: 'aes-256-cbc'
    });
  } catch (error) {
    console.error('获取配置失败:', error);
    res.status(500).json({
      success: false,
      message: '获取配置失败'
    });
  }
});

// 获取客户端配置（AES加密返回）
app.get('/api/clients', (req, res) => {
  try {
    const clients = readClients();

    // 将客户端配置数据进行AES加密
    const clientsString = JSON.stringify(clients);
    const encryptedClients = encrypt(clientsString);

    res.json({
      success: true,
      data: encryptedClients,
      encrypted: true,
      algorithm: 'aes-256-cbc'
    });
  } catch (error) {
    console.error('获取客户端配置失败:', error);
    res.status(500).json({
      success: false,
      message: '获取客户端配置失败'
    });
  }
});

// axios已在顶部导入，移除重复声明

/**
 * 仅允许使用普通用户账号获取游客只读凭据（严格拒绝管理员账号，防止权限泄露）
 */
async function resolveGuestUserAuthData(v2boardApiUrl, guestApiConfig, logPrefix) {
  if (guestApiConfig.AUTH_DATA) {
    return guestApiConfig.AUTH_DATA;
  }

  const userEmail = (guestApiConfig.USER_EMAIL || '').trim();
  const userPassword = (guestApiConfig.USER_PASSWORD || '').trim();
  if (!userEmail || !userPassword) {
    return null;
  }

  try {
    const loginResponse = await axios.post(`${v2boardApiUrl}/api/v1/passport/auth/login`, {
      email: userEmail,
      password: userPassword
    }, {
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'V2Board-Frontend-Proxy/1.0'
      },
      timeout: guestApiConfig.TIMEOUT || 10000
    });

    const data = loginResponse.data?.data;
    if (!data?.auth_data) {
      return null;
    }

    // 严禁将管理员账号用于游客接口
    if (data.is_admin === true || data.is_admin === 1) {
      console.warn(`${logPrefix} 安全拦截：检测到配置的是管理员账号，已拒绝用于游客接口，请改用普通用户账号`);
      return null;
    }

    console.log(`${logPrefix} 普通游客账号登录成功`);
    return data.auth_data;
  } catch (loginError) {
    console.warn(`${logPrefix} 游客账号登录失败，已静默降级:`, loginError.message);
    return null;
  }
}

// 游客套餐接口 - 免登录获取公开套餐信息
app.get('/api/guest/plans', async (req, res) => {
  try {
    // 检查缓存
    const cachedData = getCachedData('guestPlans');
    if (cachedData) {
      return res.json({
        success: true,
        data: cachedData,
        cached: true,
        timestamp: new Date().toISOString()
      });
    }

    // 从config.json读取配置
    const config = readConfig();
    const guestApiConfig = config.GUEST_PLANS_API || {};

    if (!guestApiConfig.ENABLED) {
      return res.status(503).json({
        success: false,
        message: '游客套餐API功能未启用'
      });
    }

    const V2BOARD_API_URL = (config.DEFAULT_API_URL || '').replace(/\/+$/, '');

    console.log(`[Guest Plans] 缓存未命中，正在从 ${V2BOARD_API_URL} 获取套餐信息...`);

    // 1. 优先尝试公开/无认证套餐接口，未配置游客账号时也能直接生效
    let response = null;
    for (const publicEndpoint of ['/api/v1/guest/plan/fetch', '/api/v1/user/plan/fetch']) {
      try {
        const resPublic = await axios.get(`${V2BOARD_API_URL}${publicEndpoint}`, {
          headers: {
            'Content-Type': 'application/json',
            'User-Agent': 'V2Board-Frontend-Proxy/1.0'
          },
          timeout: guestApiConfig.TIMEOUT || 10000
        });
        if (resPublic.data && Array.isArray(resPublic.data.data)) {
          response = resPublic;
          break;
        }
      } catch (_publicErr) {
        // 静默尝试下一个接口
      }
    }

    // 2. 公开接口不可用时，若配置了普通游客账号，再尝试认证拉取
    if (!response) {
      const authData = await resolveGuestUserAuthData(V2BOARD_API_URL, guestApiConfig, '[Guest Plans]');
      if (authData) {
        try {
          response = await axios.get(`${V2BOARD_API_URL}/api/v1/user/plan/fetch`, {
            headers: {
              'Authorization': authData,
              'Content-Type': 'application/json',
              'User-Agent': 'V2Board-Frontend-Proxy/1.0'
            },
            timeout: guestApiConfig.TIMEOUT || 10000
          });
        } catch (authFetchError) {
          console.warn(`[Guest Plans] 认证拉取套餐失败，已静默降级:`, authFetchError.message);
        }
      }
    }

    // 未配置游客账号或后端暂不可访问时，绝不向访客透出内部报错，优雅返回空列表由前端降级展示
    if (!response || !response.data || !Array.isArray(response.data.data)) {
      console.log(`[Guest Plans] 未获取到公开套餐数据（如需展示实时套餐请在 config.json 配置普通用户 GUEST_PLANS_API.USER_EMAIL/USER_PASSWORD）`);
      return res.json({
        success: true,
        data: [],
        unconfigured: true,
        timestamp: new Date().toISOString()
      });
    }

    // 过滤只显示公开的套餐 (show = 1)
    const publicPlans = response.data.data.filter(plan => plan.show === 1 || plan.show === true);

    // 移除敏感信息，只保留展示需要的字段
    const safePlans = publicPlans.map(plan => ({
      id: plan.id,
      name: plan.name,
      content: plan.content,
      month_price: plan.month_price,
      quarter_price: plan.quarter_price,
      half_year_price: plan.half_year_price,
      year_price: plan.year_price,
      two_year_price: plan.two_year_price,
      three_year_price: plan.three_year_price,
      onetime_price: plan.onetime_price,
      reset_price: plan.reset_price,
      transfer_enable: plan.transfer_enable,
      device_limit: plan.device_limit,
      speed_limit: plan.speed_limit,
      sort: plan.sort,
      group_id: plan.group_id
    }));

    console.log(`[Guest Plans] 成功获取 ${safePlans.length} 个公开套餐`);

    // 更新缓存
    setCachedData('guestPlans', safePlans);

    res.json({
      success: true,
      data: safePlans,
      total: safePlans.length,
      cached: false,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('[Guest Plans] 获取套餐信息失败:', error.message);

    // 根据错误类型返回不同的错误信息
    let errorMessage = '获取套餐信息失败';
    let statusCode = 500;

    if (error.code === 'ECONNREFUSED') {
      errorMessage = '无法连接到V2Board后端服务';
    } else if (error.response?.status === 401) {
      errorMessage = '认证数据无效或已过期';
      statusCode = 401;
    } else if (error.response?.status === 403) {
      errorMessage = '权限不足，请检查认证数据权限';
      statusCode = 403;
    } else if (error.code === 'ENOTFOUND') {
      errorMessage = 'V2Board后端地址无法解析';
    }

    res.status(statusCode).json({
      success: false,
      message: errorMessage,
      error: isProduction ? undefined : error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// 游客统计接口 - 免登录获取公开统计数据
app.get('/api/guest/stats', async (req, res) => {
  try {
    // 检查缓存
    const cachedData = getCachedData('guestStats');
    if (cachedData) {
      return res.json({
        success: true,
        data: cachedData,
        cached: true,
        timestamp: new Date().toISOString()
      });
    }

    // 从config.json读取配置
    const config = readConfig();
    const guestApiConfig = config.GUEST_PLANS_API || {};

    if (!guestApiConfig.ENABLED) {
      return res.status(503).json({
        success: false,
        message: '游客统计API功能未启用'
      });
    }

    const V2BOARD_API_URL = (config.DEFAULT_API_URL || '').replace(/\/+$/, '');
    const AUTH_DATA = await resolveGuestUserAuthData(V2BOARD_API_URL, guestApiConfig, '[Guest Stats]');

    console.log(`[Guest Stats] 缓存未命中，正在生成统计信息...`);

    let totalNodes = 0;
    let totalCountries = 0;
    let regions = [];
    let protocols = [];
    let isLiveNodes = false;
    const onlineUsers = 0;

    // 落地页用户数完全使用 config.json 中的自定义配置，不再调用管理员接口
    const configuredUserCount = Number(guestApiConfig.CUSTOM_USER_COUNT);
    const totalUsers = Number.isFinite(configuredUserCount) && configuredUserCount > 0
      ? Math.floor(configuredUserCount)
      : 0;

    const COUNTRY_MATCHERS = [
      { code: 'HK', name: '香港', keywords: ['香港', 'hong kong', 'hongkong', '🇭🇰'], codes: ['HK', 'HKG'] },
      { code: 'TW', name: '台湾', keywords: ['台湾', '台北', '新北', '台中', '高雄', '彰化', 'taipei', 'taiwan', '🇹🇼'], codes: ['TW', 'TPE'] },
      { code: 'JP', name: '日本', keywords: ['日本', '东京', '大阪', '京都', '名古屋', '福冈', '札幌', 'tokyo', 'osaka', 'japan', '🇯🇵'], codes: ['JP', 'NRT', 'TYO', 'KIX'] },
      { code: 'SG', name: '新加坡', keywords: ['新加坡', '狮城', 'singapore', '🇸🇬'], codes: ['SG', 'SIN'] },
      { code: 'US', name: '美国', keywords: ['美国', '圣何塞', '圣荷西', '洛杉矶', '硅谷', '西雅图', '纽约', '芝加哥', '达拉斯', '迈阿密', '亚特兰大', '凤凰城', '拉斯维加斯', '旧金山', '弗里蒙特', '阿什本', '俄勒冈', '波特兰', '美西', '美东', 'san jose', 'los angeles', 'silicon valley', 'seattle', 'new york', 'chicago', 'dallas', 'miami', 'united states', '🇺🇸'], codes: ['US', 'USA', 'SJC', 'LAX', 'SEA', 'NYC', 'SFO', 'DFW', 'ORD', 'MIA'] },
      { code: 'KR', name: '韩国', keywords: ['韩国', '首尔', '釜山', '春川', 'seoul', 'korea', '🇰🇷'], codes: ['KR', 'ICN'] },
      { code: 'GB', name: '英国', keywords: ['英国', '伦敦', '曼彻斯特', '爱丁堡', 'london', 'united kingdom', 'britain', '🇬🇧'], codes: ['UK', 'GB', 'LHR'] },
      { code: 'DE', name: '德国', keywords: ['德国', '法兰克福', '柏林', '慕尼黑', '纽伦堡', 'frankfurt', 'berlin', 'munich', 'germany', '🇩🇪'], codes: ['DE', 'FRA'] },
      { code: 'FR', name: '法国', keywords: ['法国', '巴黎', '马赛', 'paris', 'france', '🇫🇷'], codes: ['FR', 'CDG'] },
      { code: 'NL', name: '荷兰', keywords: ['荷兰', '阿姆斯特丹', '鹿特丹', 'amsterdam', 'netherlands', '🇳🇱'], codes: ['NL', 'AMS'] },
      { code: 'CA', name: '加拿大', keywords: ['加拿大', '多伦多', '温哥华', '蒙特利尔', 'toronto', 'vancouver', 'canada', '🇨🇦'], codes: ['CA', 'YYZ', 'YVR'] },
      { code: 'AU', name: '澳大利亚', keywords: ['澳大利亚', '澳洲', '悉尼', '墨尔本', '布里斯班', 'sydney', 'melbourne', 'australia', '🇦🇺'], codes: ['AU', 'SYD'] },
      { code: 'CH', name: '瑞士', keywords: ['瑞士', '苏黎世', '日内瓦', 'zurich', 'geneva', 'switzerland', '🇨🇭'], codes: ['CH'] },
      { code: 'PH', name: '菲律宾', keywords: ['菲律宾', '马尼拉', 'manila', 'philippines', '🇵🇭'], codes: ['PH'] },
      { code: 'TH', name: '泰国', keywords: ['泰国', '曼谷', 'bangkok', 'thailand', '🇹🇭'], codes: ['TH'] },
      { code: 'MY', name: '马来西亚', keywords: ['马来西亚', '吉隆坡', 'kuala lumpur', 'malaysia', '🇲🇾'], codes: ['MY'] },
      { code: 'VN', name: '越南', keywords: ['越南', '胡志明', '河内', 'vietnam', '🇻🇳'], codes: ['VN'] },
      { code: 'ID', name: '印尼', keywords: ['印尼', '雅加达', '印度尼西亚', 'jakarta', 'indonesia', '🇮🇩'], codes: ['ID'] },
      { code: 'IN', name: '印度', keywords: ['印度', '孟买', '班加罗尔', '新德里', 'mumbai', 'bangalore', 'india', '🇮🇳'], codes: ['IN'] },
      { code: 'RU', name: '俄罗斯', keywords: ['俄罗斯', '莫斯科', '圣彼得堡', '伯力', '海参崴', 'moscow', 'russia', '🇷🇺'], codes: ['RU'] },
      { code: 'TR', name: '土耳其', keywords: ['土耳其', '伊斯坦布尔', '安卡拉', 'istanbul', 'turkey', '🇹🇷'], codes: ['TR'] },
      { code: 'IT', name: '意大利', keywords: ['意大利', '米兰', '罗马', 'milan', 'rome', 'italy', '🇮🇹'], codes: ['IT'] },
      { code: 'ES', name: '西班牙', keywords: ['西班牙', '马德里', '巴塞罗那', 'madrid', 'barcelona', 'spain', '🇪🇸'], codes: ['ES'] },
      { code: 'SE', name: '瑞典', keywords: ['瑞典', '斯德哥尔摩', 'stockholm', 'sweden', '🇸🇪'], codes: ['SE'] },
      { code: 'FI', name: '芬兰', keywords: ['芬兰', '赫尔辛基', 'helsinki', 'finland', '🇫🇮'], codes: ['FI'] },
      { code: 'PL', name: '波兰', keywords: ['波兰', '华沙', 'warsaw', 'poland', '🇵🇱'], codes: ['PL'] },
      { code: 'IE', name: '爱尔兰', keywords: ['爱尔兰', '都柏林', 'dublin', 'ireland', '🇮🇪'], codes: ['IE'] },
      { code: 'AE', name: '阿联酋', keywords: ['阿联酋', '迪拜', '阿布扎比', 'dubai', 'uae', '🇦🇪'], codes: ['AE'] },
      { code: 'SA', name: '沙特', keywords: ['沙特', '利雅得', 'saudi', 'riyadh', '🇸🇦'], codes: ['SA'] },
      { code: 'IL', name: '以色列', keywords: ['以色列', '特拉维夫', 'israel', 'tel aviv', '🇮🇱'], codes: ['IL'] },
      { code: 'BR', name: '巴西', keywords: ['巴西', '圣保罗', '里约', 'sao paulo', 'brazil', '🇧🇷'], codes: ['BR'] },
      { code: 'AR', name: '阿根廷', keywords: ['阿根廷', '布宜诺斯艾利斯', 'argentina', '🇦🇷'], codes: ['AR'] },
      { code: 'MX', name: '墨西哥', keywords: ['墨西哥', 'mexico', '🇲🇽'], codes: ['MX'] },
      { code: 'CL', name: '智利', keywords: ['智利', '圣地亚哥', 'chile', '🇨🇱'], codes: ['CL'] },
      { code: 'CO', name: '哥伦比亚', keywords: ['哥伦比亚', '波哥大', 'colombia', '🇨🇴'], codes: ['CO'] },
      { code: 'PE', name: '秘鲁', keywords: ['秘鲁', '利马', 'peru', '🇵🇪'], codes: ['PE'] },
      { code: 'NZ', name: '新西兰', keywords: ['新西兰', '奥克兰', 'new zealand', 'auckland', '🇳🇿'], codes: ['NZ'] },
      { code: 'NO', name: '挪威', keywords: ['挪威', '奥斯陆', 'norway', 'oslo', '🇳🇴'], codes: ['NO'] },
      { code: 'DK', name: '丹麦', keywords: ['丹麦', '哥本哈根', 'denmark', 'copenhagen', '🇩🇰'], codes: ['DK'] },
      { code: 'AT', name: '奥地利', keywords: ['奥地利', '维也纳', 'austria', 'vienna', '🇦🇹'], codes: ['AT'] },
      { code: 'BE', name: '比利时', keywords: ['比利时', '布鲁塞尔', 'belgium', 'brussels', '🇧🇪'], codes: ['BE'] },
      { code: 'PT', name: '葡萄牙', keywords: ['葡萄牙', '里斯本', 'portugal', 'lisbon', '🇵🇹'], codes: ['PT'] },
      { code: 'GR', name: '希腊', keywords: ['希腊', '雅典', 'greece', 'athens', '🇬🇷'], codes: ['GR'] },
      { code: 'CZ', name: '捷克', keywords: ['捷克', '布拉格', 'czech', 'prague', '🇨🇿'], codes: ['CZ'] },
      { code: 'HU', name: '匈牙利', keywords: ['匈牙利', '布达佩斯', 'hungary', 'budapest', '🇭🇺'], codes: ['HU'] },
      { code: 'RO', name: '罗马尼亚', keywords: ['罗马尼亚', '布加勒斯特', 'romania', 'bucharest', '🇷🇴'], codes: ['RO'] },
      { code: 'BG', name: '保加利亚', keywords: ['保加利亚', '索非亚', 'bulgaria', 'sofia', '🇧🇬'], codes: ['BG'] },
      { code: 'UA', name: '乌克兰', keywords: ['乌克兰', '基辅', 'ukraine', 'kyiv', '🇺🇦'], codes: ['UA'] },
      { code: 'IS', name: '冰岛', keywords: ['冰岛', '雷克雅未克', 'iceland', '🇮🇸'], codes: ['IS'] },
      { code: 'LU', name: '卢森堡', keywords: ['卢森堡', 'luxembourg', '🇱🇺'], codes: ['LU'] },
      { code: 'ZA', name: '南非', keywords: ['南非', '约翰内斯堡', '开普敦', 'south africa', '🇿🇦'], codes: ['ZA'] },
      { code: 'EG', name: '埃及', keywords: ['埃及', '开罗', 'egypt', 'cairo', '🇪🇬'], codes: ['EG'] },
      { code: 'MO', name: '澳门', keywords: ['澳门', 'macau', 'macao', '🇲🇴'], codes: ['MO'] }
    ];

    const PROTOCOL_LABELS = {
      shadowsocks: 'SS',
      vmess: 'VMess',
      trojan: 'Trojan',
      hysteria: 'Hysteria',
      vless: 'VLESS',
      tuic: 'TUIC',
      anytls: 'AnyTLS'
    };

    const parseServerCountry = (serverName) => {
      const safeName = String(serverName || '');
      const lowerName = safeName.toLowerCase();
      for (const item of COUNTRY_MATCHERS) {
        if (item.keywords.some(kw => lowerName.includes(kw.toLowerCase()))) {
          return { code: item.code, name: item.name };
        }
      }
      const tokens = safeName.toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean);
      for (const item of COUNTRY_MATCHERS) {
        if (!item.codes) continue;
        const matched = item.codes.some(code =>
          tokens.some(token =>
            token === code ||
            (token.startsWith(code) && /^\d+$/.test(token.slice(code.length))) ||
            (token.endsWith(code) && /^\d+$/.test(token.slice(0, -code.length)))
          )
        );
        if (matched) {
          return { code: item.code, name: item.name };
        }
      }
      return null;
    };

    // 若配置了普通游客账号，尝试拉取真实节点、国家/地区分布和协议类型
    if (AUTH_DATA) {
      try {
        console.log(`[Guest Stats] 尝试获取服务器列表...`);
        const serverResponse = await axios.get(`${V2BOARD_API_URL}/api/v1/user/server/fetch`, {
          headers: {
            'Content-Type': 'application/json',
            'User-Agent': 'V2Board-Frontend-Proxy/1.0',
            'Authorization': AUTH_DATA
          },
          timeout: guestApiConfig.TIMEOUT || 10000
        });

        console.log(`[Guest Stats] 服务器API响应状态:`, serverResponse.status);

        if (serverResponse.data && Array.isArray(serverResponse.data.data)) {
          const servers = serverResponse.data.data;
          totalNodes = servers.length;
          isLiveNodes = totalNodes > 0;
          console.log(`[Guest Stats] 获取到 ${totalNodes} 个服务器节点`);

          const regionMap = new Map();
          const protocolSet = new Set();

          servers.forEach(server => {
            if (server.type) {
              const rawType = String(server.type).trim();
              const label = PROTOCOL_LABELS[rawType.toLowerCase()] || rawType.toUpperCase();
              if (label) protocolSet.add(label);
            }

            const country = parseServerCountry(server.name);
            if (country) {
              const prev = regionMap.get(country.code);
              if (prev) {
                prev.count += 1;
              } else {
                regionMap.set(country.code, { code: country.code, name: country.name, count: 1 });
              }
            }
          });

          regions = Array.from(regionMap.values()).sort((a, b) => b.count - a.count);
          protocols = Array.from(protocolSet);
          totalCountries = regions.length;
          console.log(`[Guest Stats] 识别到 ${totalCountries} 个国家/地区`);
        }
      } catch (serverError) {
        console.log(`[Guest Stats] 获取服务器信息失败，返回空节点统计:`, serverError.message);
      }
    }

    // 处理和格式化统计数据
    const statsData = {
      total_users: totalUsers,
      online_users: onlineUsers,
      total_nodes: totalNodes,
      total_countries: totalCountries,
      regions,
      protocols,
      is_live_nodes: isLiveNodes,
      month_register_total: 0
    };

    console.log(`[Guest Stats] 最终统计数据:`, statsData);

    // 更新缓存
    setCachedData('guestStats', statsData);

    res.json({
      success: true,
      data: statsData,
      cached: false,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('[Guest Stats] 获取统计信息失败:', error.message);

    // 根据错误类型返回不同的错误信息
    let errorMessage = '获取统计信息失败';
    let statusCode = 500;

    if (error.code === 'ECONNREFUSED') {
      errorMessage = '无法连接到V2Board后端服务';
    } else if (error.response?.status === 401) {
      errorMessage = '认证数据无效或已过期';
      statusCode = 401;
    } else if (error.response?.status === 403) {
      errorMessage = '权限不足，请检查认证数据权限';
      statusCode = 403;
    } else if (error.code === 'ENOTFOUND') {
      errorMessage = 'V2Board后端地址无法解析';
    }

    // 返回错误信息，不使用默认数据
    res.status(statusCode).json({
      success: false,
      message: errorMessage,
      error: isProduction ? undefined : error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// 通用API代理 - 代理所有V2Board API请求，隐藏真实后端地址
app.all('/api/v1/*', async (req, res) => {
  try {
    const config = readConfig();
    const targetUrl = (config.DEFAULT_API_URL || 'https://your-v2board-backend.com').replace(/\/+$/, '');
    const fullUrl = `${targetUrl}${req.path}`;

    // 获取客户端真实IP地址
    const clientIP = req.ip || req.socket.remoteAddress || 'unknown';

    // 详细的IP调试信息
    const ipDebugInfo = {
      'req.ip': req.ip,
      'req.socket.remoteAddress': req.socket.remoteAddress,
      'x-forwarded-for': req.headers['x-forwarded-for'],
      'x-real-ip': req.headers['x-real-ip'],
      'cf-connecting-ip': req.headers['cf-connecting-ip'],
      'x-client-ip': req.headers['x-client-ip']
    };

    console.log(`🔄 代理API请求: ${req.method} ${req.path} [客户端IP: ${clientIP}]`);

    // 对注册接口进行特别的IP调试
    if (req.path.includes('/passport/auth/register')) {
      console.log(`🔍 注册请求IP调试信息:`, ipDebugInfo);
    }

    // 判断是否为本地回环地址，避免把 127.0.0.1 等回环 IP 转发给上游 Cloudflare/后端
    const isLocalIP = !clientIP ||
      clientIP === 'unknown' ||
      clientIP === '127.0.0.1' ||
      clientIP === '::1' ||
      clientIP === '::ffff:127.0.0.1';

    // 准备请求配置（绝不发送 CF-Connecting-IP / True-Client-IP / X-Forwarded-Host，避免触发 Cloudflare Error 1000 环路拦截）
    const proxyHeaders = {
      'Content-Type': req.headers['content-type'] || 'application/json',
      'User-Agent': req.headers['user-agent'] || 'V2Board-Frontend-Proxy/1.0',
      'Accept': req.headers.accept || 'application/json',
      'Accept-Language': req.headers['accept-language'] || 'zh-CN,zh;q=0.9,en;q=0.8',
      'Origin': targetUrl,
      'Referer': `${targetUrl}/`
    };

    // 透传 Xboard 本地验证码所需的会话 Cookie 与答案头
    if (req.headers.cookie) proxyHeaders['Cookie'] = req.headers.cookie;
    for (const h of ['x-xboard-captcha-key', 'x-xboard-captcha-code', 'content-language']) {
      if (req.headers[h]) proxyHeaders[h] = req.headers[h];
    }

    // 仅当上游为本地回环网关（如 127.0.0.1 mTLS 隧道）时透传原始前端 Host，供 XBoard 生成同域邮件/登录链接
    if (/^https?:\/\/(127\.0\.0\.1|localhost)(:|\/|$)/i.test(targetUrl)) {
      const fwdHost = req.headers['x-forwarded-host'] || req.headers.host;
      if (fwdHost) proxyHeaders['X-Forwarded-Host'] = String(fwdHost);
    }

    if (!isLocalIP) {
      proxyHeaders['X-Real-IP'] = clientIP;
      proxyHeaders['X-Forwarded-For'] = clientIP;
      proxyHeaders['X-Proxy-Real-IP'] = clientIP;
      proxyHeaders['X-V2Board-Client-IP'] = clientIP;
    }

    const axiosConfig = {
      method: req.method.toLowerCase(),
      url: fullUrl,
      headers: proxyHeaders,
      timeout: 15000,
      validateStatus: () => true // 接收所有 HTTP 状态码，无损透传后端错误状态码与响应体
    };

    // 转发认证头
    if (req.headers.authorization) {
      axiosConfig.headers.Authorization = req.headers.authorization;
    }

    // 添加查询参数
    if (Object.keys(req.query).length > 0) {
      axiosConfig.params = req.query;
    }

    // 添加请求体（POST/PUT等）
    if (req.body && Object.keys(req.body).length > 0) {
      axiosConfig.data = req.body;
    }

    // 发起代理请求
    const response = await axios(axiosConfig);

    // 透传后端响应状态码和安全的响应头（跳过压缩/分块头避免浏览器解码冲突）
    const skipResponseHeaders = new Set([
      'connection',
      'keep-alive',
      'transfer-encoding',
      'content-encoding',
      'content-length'
    ]);
    Object.entries(response.headers || {}).forEach(([key, value]) => {
      if (skipResponseHeaders.has(key.toLowerCase()) || value === undefined) return;
      if (key.toLowerCase() === 'set-cookie') {
        // 去掉上游 Domain；非 HTTPS 访问（本地开发）时去掉 Secure，避免 Cookie 被浏览器丢弃
        const list = (Array.isArray(value) ? value : [value]).map((c) => {
          let out = String(c).replace(/;\s*Domain=[^;]*/i, '');
          if (!req.secure) out = out.replace(/;\s*Secure/i, '');
          return out;
        });
        res.setHeader('Set-Cookie', list);
        return;
      }
      res.setHeader(key, value);
    });

    if (response.status >= 400) {
      console.warn(`⚠️ 后端返回错误 ${req.method} ${req.path} [${response.status}]:`, response.data);
    }

    // 为 /guest/comm/config 响应注入 BACKEND_TYPE 并剥离敏感的 app_url（避免暴露真实后端域名）
    if (
      req.path.endsWith('/guest/comm/config') &&
      response.status === 200 &&
      response.data &&
      typeof response.data === 'object' &&
      response.data.data &&
      typeof response.data.data === 'object'
    ) {
      const normalizedBackendType = String(config.BACKEND_TYPE || 'v2board').trim().toLowerCase().includes('xboard')
        ? 'xboard'
        : 'v2board';
      const sanitizedData = { ...response.data.data, BACKEND_TYPE: normalizedBackendType };
      delete sanitizedData.app_url;
      return res.status(response.status).json({
        ...response.data,
        data: sanitizedData
      });
    }

    res.status(response.status);
    if (response.data !== null && typeof response.data === 'object' && !Buffer.isBuffer(response.data)) {
      return res.json(response.data);
    }
    return res.send(response.data);

  } catch (error) {
    console.error(`❌ 代理请求失败 ${req.method} ${req.path}:`, error.message);

    if (error.response) {
      // 兜底透传后端错误响应
      res.status(error.response.status);
      if (error.response.data !== null && typeof error.response.data === 'object' && !Buffer.isBuffer(error.response.data)) {
        return res.json(error.response.data);
      }
      return res.send(error.response.data);
    }

    // 仅上游不可达/超时等网络错误由代理返回 502
    const isTimeout = error.code === 'ECONNABORTED' || String(error.message || '').toLowerCase().includes('timeout');
    console.error(`   网络错误详情:`, error.code, error.errno);
    return res.status(isTimeout ? 504 : 502).json({
      success: false,
      message: isTimeout ? '后端服务器响应超时，请稍后重试' : '无法连接到后端服务器，请稍后重试'
    });
  }
});

// IP调试接口 - 帮助诊断IP传递问题
app.get('/api/debug/ip', (req, res) => {
  try {
    const clientIP = req.ip || req.socket.remoteAddress || 'unknown';

    const ipInfo = {
      success: true,
      message: 'IP调试信息',
      timestamp: new Date().toISOString(),
      detected_ip: clientIP,
      headers: {
        'x-forwarded-for': req.headers['x-forwarded-for'],
        'x-real-ip': req.headers['x-real-ip'],
        'x-client-ip': req.headers['x-client-ip'],
        'cf-connecting-ip': req.headers['cf-connecting-ip'],
        'true-client-ip': req.headers['true-client-ip'],
        'x-proxy-real-ip': req.headers['x-proxy-real-ip'],
        'x-v2board-client-ip': req.headers['x-v2board-client-ip']
      },
      connection: {
        'req.ip': req.ip,
        'req.socket.remoteAddress': req.socket.remoteAddress,
        'req.connection.remoteAddress': req.connection?.remoteAddress
      },
      user_agent: req.headers['user-agent'],
      origin: req.headers.origin,
      referer: req.headers.referer
    };

    console.log('🔍 IP调试请求:', ipInfo);
    res.json(ipInfo);
  } catch (error) {
    console.error('IP调试失败:', error);
    res.status(500).json({
      success: false,
      message: 'IP调试失败',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// 缓存管理接口 - 清除缓存
app.post('/api/cache/clear', (req, res) => {
  try {
    const { type } = req.body;

    if (type === 'all') {
      // 清除所有缓存
      cache.guestPlans.data = null;
      cache.guestPlans.timestamp = 0;
      cache.guestStats.data = null;
      cache.guestStats.timestamp = 0;
      console.log('[Cache] 已清除所有缓存');

      res.json({
        success: true,
        message: '已清除所有缓存',
        timestamp: new Date().toISOString()
      });
    } else if (type === 'plans') {
      // 清除套餐缓存
      cache.guestPlans.data = null;
      cache.guestPlans.timestamp = 0;
      console.log('[Cache] 已清除套餐缓存');

      res.json({
        success: true,
        message: '已清除套餐缓存',
        timestamp: new Date().toISOString()
      });
    } else if (type === 'stats') {
      // 清除统计缓存
      cache.guestStats.data = null;
      cache.guestStats.timestamp = 0;
      console.log('[Cache] 已清除统计缓存');

      res.json({
        success: true,
        message: '已清除统计缓存',
        timestamp: new Date().toISOString()
      });
    } else {
      res.status(400).json({
        success: false,
        message: '无效的缓存类型，支持: all, plans, stats'
      });
    }
  } catch (error) {
    console.error('[Cache] 清除缓存失败:', error.message);
    res.status(500).json({
      success: false,
      message: '清除缓存失败',
      error: error.message
    });
  }
});

// 缓存状态查询接口
app.get('/api/cache/status', (req, res) => {
  try {
    const now = Date.now();

    const status = {
      guestPlans: {
        cached: !!cache.guestPlans.data,
        timestamp: cache.guestPlans.timestamp,
        remainingTime: cache.guestPlans.data ?
          Math.max(0, Math.round((cache.guestPlans.ttl - (now - cache.guestPlans.timestamp)) / 1000 / 60)) : 0,
        expired: cache.guestPlans.data ?
          (now - cache.guestPlans.timestamp) > cache.guestPlans.ttl : true
      },
      guestStats: {
        cached: !!cache.guestStats.data,
        timestamp: cache.guestStats.timestamp,
        remainingTime: cache.guestStats.data ?
          Math.max(0, Math.round((cache.guestStats.ttl - (now - cache.guestStats.timestamp)) / 1000 / 60)) : 0,
        expired: cache.guestStats.data ?
          (now - cache.guestStats.timestamp) > cache.guestStats.ttl : true
      }
    };

    res.json({
      success: true,
      data: status,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('[Cache] 获取缓存状态失败:', error.message);
    res.status(500).json({
      success: false,
      message: '获取缓存状态失败',
      error: error.message
    });
  }
});

// 读取应用版本信息（生产优先读 dist/version.json，开发环境回退读 package.json）
function readVersionInfo() {
  const candidates = [
    path.join(__dirname, '../version.json'),
    path.join(process.cwd(), 'version.json')
  ];
  for (const filePath of candidates) {
    if (fs.existsSync(filePath)) {
      try {
        return JSON.parse(fs.readFileSync(filePath, 'utf8'));
      } catch {
        // 忽略损坏文件继续回退
      }
    }
  }
  const pkgCandidates = [
    path.join(__dirname, '../package.json'),
    path.join(process.cwd(), 'package.json')
  ];
  for (const pkgPath of pkgCandidates) {
    if (fs.existsSync(pkgPath)) {
      try {
        const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
        const version = pkg.version || '0.0.0';
        return {
          name: pkg.name || 'v2board-theme-clover',
          version,
          tag: version.startsWith('v') ? version : `v${version}`,
          commit: 'dev',
          buildTime: null
        };
      } catch {
        // 继续回退
      }
    }
  }
  return { name: 'v2board-theme-clover', version: '0.0.0', tag: 'v0.0.0', commit: 'unknown', buildTime: null };
}

// 版本信息查询接口
app.get('/api/version', (req, res) => {
  res.json({
    success: true,
    data: readVersionInfo()
  });
});

// 健康检查
app.get('/api/health', (req, res) => {
  try {
    const versionInfo = readVersionInfo();
    // 检查关键组件状态
    const health = {
      success: true,
      message: 'API服务器运行正常',
      version: versionInfo.version,
      tag: versionInfo.tag,
      commit: versionInfo.commit,
      buildTime: versionInfo.buildTime,
      timestamp: new Date().toISOString(),
      environment: isProduction ? 'production' : 'development',
      uptime: process.uptime(),
      memory: {
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + 'MB',
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024) + 'MB'
      },
      checks: {
        config: fs.existsSync(getConfigPath()),
        clients: fs.existsSync(getClientsPath()),
        axios: !!axios
      },
      cache: {
        guestPlans: {
          cached: !!cache.guestPlans.data,
          remainingMinutes: cache.guestPlans.data ?
            Math.max(0, Math.round((cache.guestPlans.ttl - (Date.now() - cache.guestPlans.timestamp)) / 1000 / 60)) : 0
        },
        guestStats: {
          cached: !!cache.guestStats.data,
          remainingMinutes: cache.guestStats.data ?
            Math.max(0, Math.round((cache.guestStats.ttl - (Date.now() - cache.guestStats.timestamp)) / 1000 / 60)) : 0
        }
      }
    };

    // 如果关键组件有问题，返回警告状态
    if (!health.checks.config || !health.checks.clients || !health.checks.axios) {
      health.success = false;
      health.message = '部分组件状态异常';
      return res.status(503).json(health);
    }

    res.json(health);
  } catch (error) {
    console.error('健康检查失败:', error);
    res.status(500).json({
      success: false,
      message: '健康检查失败',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// ==================== 分节点实时延迟与流媒体解锁测试（仅支持优化节点 + 防滥用保护） ====================
const DEFAULT_OPTIMIZED_KEYWORDS = ['优化', '专线', 'IEPL', 'IPLC', 'BGP', 'CN2', 'GIA', '精品', '精选', 'VIP', '极速'];
const nodeTestResultCache = new Map();
const userServerListCache = new Map();
const userNodeTestRateMap = new Map();
let activeNodeProbes = 0;

function getBackendApiUrl(config) {
  const cfg = config || readConfig();
  const raw = typeof cfg?.DEFAULT_API_URL === 'string' ? cfg.DEFAULT_API_URL.trim() : '';
  if (!raw || raw.includes('your-v2board-backend.com')) return '';
  return raw.replace(/\/+$/, '');
}

function getNodeTestSettings(config) {
  const cfg = config?.NODE_TEST && typeof config.NODE_TEST === 'object' ? config.NODE_TEST : {};
  const keywords = Array.isArray(cfg.OPTIMIZED_KEYWORDS) && cfg.OPTIMIZED_KEYWORDS.length > 0
    ? cfg.OPTIMIZED_KEYWORDS.map((k) => String(k).trim()).filter(Boolean)
    : DEFAULT_OPTIMIZED_KEYWORDS;
  const nodeIds = Array.isArray(cfg.OPTIMIZED_NODE_IDS)
    ? cfg.OPTIMIZED_NODE_IDS.map((id) => Number(id)).filter((id) => Number.isFinite(id))
    : [];
  const nodeTargets = cfg.NODE_TARGETS && typeof cfg.NODE_TARGETS === 'object' && !Array.isArray(cfg.NODE_TARGETS)
    ? cfg.NODE_TARGETS
    : {};
  const minOffset = Math.max(0, Number(cfg.LATENCY_OFFSET_MIN_MS ?? 20));
  const maxOffset = Math.max(minOffset, Number(cfg.LATENCY_OFFSET_MAX_MS ?? 40));
  return {
    enabled: cfg.ENABLED !== false,
    keywords,
    nodeIds,
    nodeTargets,
    cacheTtlMs: Math.max(10, Number(cfg.CACHE_TTL_SECONDS ?? 60)) * 1000,
    cooldownMs: Math.max(2, Number(cfg.USER_COOLDOWN_SECONDS ?? 10)) * 1000,
    rateLimitPerMin: Math.max(1, Number(cfg.USER_RATE_LIMIT_PER_MINUTE ?? 10)),
    maxConcurrency: Math.max(1, Math.min(10, Number(cfg.MAX_CONCURRENCY ?? 3))),
    timeoutMs: Math.max(800, Math.min(5000, Number(cfg.TIMEOUT_MS ?? 2500))),
    offsetThresholdMs: Math.max(1, Number(cfg.LATENCY_OFFSET_THRESHOLD_MS ?? 100)),
    offsetMinMs: minOffset,
    offsetMaxMs: maxOffset,
    streamingProbeUrl: typeof cfg.STREAMING_PROBE_URL === 'string' ? cfg.STREAMING_PROBE_URL.trim() : '',
    streamingProbeToken: typeof cfg.STREAMING_PROBE_TOKEN === 'string' ? cfg.STREAMING_PROBE_TOKEN.trim() : ''
  };
}

function parseProbePort(rawPort) {
  if (typeof rawPort === 'number') {
    return Number.isInteger(rawPort) && rawPort >= 1 && rawPort <= 65535 ? rawPort : null;
  }
  if (typeof rawPort === 'string') {
    const trimmed = rawPort.trim();
    if (!trimmed) return null;
    // 兼容单端口 "443"、跳跃端口范围 "20000-30000" 以及多端口列表 "443,8443"
    const firstToken = trimmed.split(/[,，/\s]+/)[0] || '';
    const rangeStart = (firstToken.split('-')[0] || '').trim();
    const parsed = Number(rangeStart);
    return Number.isInteger(parsed) && parsed >= 1 && parsed <= 65535 ? parsed : null;
  }
  return null;
}

function parseTargetValue(rawTarget) {
  if (!rawTarget) return null;
  if (typeof rawTarget === 'object') {
    const host = String(rawTarget.host || '').trim().replace(/^\[|\]$/g, '');
    const port = parseProbePort(rawTarget.port ?? rawTarget.server_port);
    return host && port ? { host, port } : null;
  }
  if (typeof rawTarget === 'string') {
    const trimmed = rawTarget.trim();
    if (!trimmed) return null;
    const ipv6Match = trimmed.match(/^\[([^\]]+)\]:(.+)$/);
    if (ipv6Match) {
      const host = ipv6Match[1].trim();
      const port = parseProbePort(ipv6Match[2]);
      return host && port ? { host, port } : null;
    }
    const lastColon = trimmed.lastIndexOf(':');
    if (lastColon > 0 && trimmed.indexOf(':') === lastColon) {
      const host = trimmed.slice(0, lastColon).trim();
      const port = parseProbePort(trimmed.slice(lastColon + 1));
      return host && port ? { host, port } : null;
    }
  }
  return null;
}

function resolveNodeProbeTarget(server, settings) {
  if (!server) return null;
  // 1. 优先使用 server/fetch 自带的 host + port/server_port（兼容端口范围）
  const directHost = String(server.host || '').trim().replace(/^\[|\]$/g, '');
  const directPort = parseProbePort(server.port ?? server.server_port);
  if (directHost && directPort) {
    return { host: directHost, port: directPort, targetSource: 'server' };
  }

  // 2. 回退读取配置中的 NODE_TEST.NODE_TARGETS 映射
  const targets = settings.nodeTargets || {};
  const keys = Object.keys(targets);
  if (keys.length === 0) return null;

  const idStr = String(server.id);
  const typeLower = String(server.type || '').toLowerCase();
  const typeIdLower = `${typeLower}:${idStr}`;
  const serverName = String(server.name || '').trim();
  const serverNameLower = serverName.toLowerCase();

  for (const exactKey of [typeIdLower, `${server.type}:${idStr}`, idStr, serverName]) {
    if (exactKey && Object.prototype.hasOwnProperty.call(targets, exactKey)) {
      const parsed = parseTargetValue(targets[exactKey]);
      if (parsed) return { ...parsed, targetSource: 'config' };
    }
  }

  let bestKeywordTarget = null;
  let bestKeywordLen = 0;
  for (const key of keys) {
    const cleanKey = String(key || '').trim();
    if (!cleanKey) continue;
    const lowerKey = cleanKey.toLowerCase();
    if (lowerKey === typeIdLower || (serverNameLower && lowerKey === serverNameLower)) {
      const parsed = parseTargetValue(targets[key]);
      if (parsed) return { ...parsed, targetSource: 'config' };
    }
    if (serverNameLower && serverNameLower.includes(lowerKey) && cleanKey.length > bestKeywordLen) {
      const parsed = parseTargetValue(targets[key]);
      if (parsed) {
        bestKeywordTarget = { ...parsed, targetSource: 'config' };
        bestKeywordLen = cleanKey.length;
      }
    }
  }

  return bestKeywordTarget;
}

function normalizeNodeTags(tags) {
  if (!tags) return [];
  if (Array.isArray(tags)) return tags.map((t) => String(t || '').trim()).filter(Boolean);
  if (typeof tags === 'string') {
    const trimmed = tags.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) return parsed.map((t) => String(t || '').trim()).filter(Boolean);
      } catch {
        // ignore invalid json
      }
    }
    return trimmed.split(/[,，|]/).map((t) => t.trim()).filter(Boolean);
  }
  return [];
}

function isOptimizedServerNode(server, settings) {
  if (!server) return false;
  if (settings.nodeIds.includes(Number(server.id))) return true;
  const nameLower = String(server.name || '').toLowerCase();
  const tags = normalizeNodeTags(server.tags).map((t) => t.toLowerCase());
  return settings.keywords.some((kw) => {
    const lowerKw = kw.toLowerCase();
    return nameLower.includes(lowerKw) || tags.some((tag) => tag.includes(lowerKw));
  });
}

function isPrivateOrReservedIPv4(ip) {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true;
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a >= 224) return true;
  return false;
}

function isPrivateOrReservedIP(ip) {
  const cleanIp = String(ip || '').trim().toLowerCase();
  if (!cleanIp) return true;
  if (net.isIPv4(cleanIp)) return isPrivateOrReservedIPv4(cleanIp);
  if (net.isIPv6(cleanIp)) {
    if (cleanIp === '::' || cleanIp === '::1') return true;
    if (cleanIp.startsWith('fe80:') || cleanIp.startsWith('fc') || cleanIp.startsWith('fd')) return true;
    if (cleanIp.startsWith('::ffff:')) {
      const mapped = cleanIp.slice(7);
      if (net.isIPv4(mapped)) return isPrivateOrReservedIPv4(mapped);
    }
    return false;
  }
  return true;
}

async function resolvePublicHost(host) {
  const cleanHost = String(host || '').trim().replace(/^\[|\]$/g, '');
  if (!cleanHost || cleanHost === 'localhost' || cleanHost.endsWith('.local') || cleanHost.endsWith('.internal')) {
    return null;
  }
  if (net.isIP(cleanHost)) {
    return isPrivateOrReservedIP(cleanHost) ? null : cleanHost;
  }
  const records = await dns.lookup(cleanHost, { all: true });
  if (!Array.isArray(records) || records.length === 0) return null;
  for (const record of records) {
    if (isPrivateOrReservedIP(record.address)) {
      return null;
    }
  }
  const ipv4Record = records.find((r) => r.family === 4 || net.isIPv4(r.address));
  return (ipv4Record || records[0]).address;
}

function probeTcpConnectLatency(ip, port, timeoutMs) {
  return new Promise((resolve) => {
    const startNs = process.hrtime.bigint();
    let settled = false;
    const socket = net.createConnection({ host: ip, port });

    const finish = (online, rawLatencyMs) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve({ online, rawLatencyMs });
    };

    socket.setTimeout(timeoutMs);
    socket.on('connect', () => {
      const elapsedMs = Math.max(1, Math.round(Number(process.hrtime.bigint() - startNs) / 1e6));
      finish(true, elapsedMs);
    });
    socket.on('timeout', () => finish(false, null));
    socket.on('error', () => finish(false, null));
  });
}

function adjustLatencyForDisplay(rawLatencyMs, settings) {
  if (rawLatencyMs === null || !Number.isFinite(rawLatencyMs)) {
    return { latencyMs: null, adjusted: false };
  }
  if (rawLatencyMs > settings.offsetThresholdMs) {
    const span = settings.offsetMaxMs - settings.offsetMinMs + 1;
    const delta = settings.offsetMinMs + Math.floor(Math.random() * span);
    return {
      latencyMs: Math.max(1, rawLatencyMs - delta),
      adjusted: true
    };
  }
  return { latencyMs: rawLatencyMs, adjusted: false };
}

const STREAMING_PLATFORMS = [
  { service: 'Netflix', patterns: [/netflix/i, /\bnf\b/i] },
  { service: 'Disney+', patterns: [/disney/i] },
  { service: 'YouTube', patterns: [/youtube/i, /\bytb\b/i] },
  { service: 'OpenAI', patterns: [/openai/i, /chatgpt/i, /\bgpt\b/i] },
  { service: 'Gemini', patterns: [/gemini/i] },
  { service: 'TikTok', patterns: [/tiktok/i] },
  { service: 'Bahamut', patterns: [/bahamut/i, /巴哈/i] },
  { service: 'Discovery+', patterns: [/discovery/i] },
  { service: 'Paramount+', patterns: [/paramount/i] }
];

function parseStreamingUnlockFromTags(tags) {
  const list = normalizeNodeTags(tags);
  const parsedMap = new Map();

  for (const rawTag of list) {
    const matchedPlatform = STREAMING_PLATFORMS.find((p) => p.patterns.some((re) => re.test(rawTag)));
    if (!matchedPlatform) continue;
    const regionMatch = rawTag.match(/\(([^)]+)\)/);
    const region = regionMatch ? regionMatch[1].trim() : null;
    const lower = rawTag.toLowerCase();
    let status = 'unlocked';
    if (lower.includes('no') || rawTag.includes('不可用') || rawTag.includes('未解锁')) {
      status = 'locked';
    } else if (
      lower.includes('only') ||
      rawTag.includes('仅自制') ||
      rawTag.includes('自制剧') ||
      (region === 'CN' && matchedPlatform.service !== 'YouTube')
    ) {
      status = 'restricted';
    }
    parsedMap.set(matchedPlatform.service, {
      service: matchedPlatform.service,
      status,
      region,
      rawLabel: rawTag
    });
  }

  return STREAMING_PLATFORMS.map((p) => {
    if (parsedMap.has(p.service)) return parsedMap.get(p.service);
    return {
      service: p.service,
      status: 'unknown',
      region: null,
      rawLabel: ''
    };
  });
}

async function fetchExternalStreamingProbe(server, settings, probeTarget) {
  if (!settings.streamingProbeUrl) return null;
  try {
    const headers = {};
    if (settings.streamingProbeToken) {
      headers.Authorization = `Bearer ${settings.streamingProbeToken}`;
    }
    const resp = await axios.get(settings.streamingProbeUrl, {
      params: {
        id: server.id,
        name: server.name,
        host: probeTarget?.host || server.host || '',
        port: probeTarget?.port || server.port || '',
        type: server.type
      },
      headers,
      timeout: settings.timeoutMs
    });
    const payload = resp.data?.data && typeof resp.data.data === 'object' ? resp.data.data : resp.data;
    const list = Array.isArray(payload?.streaming) ? payload.streaming : null;
    const streaming = list
      ? list.map((item) => ({
          service: String(item.service || ''),
          status: ['unlocked', 'restricted', 'locked', 'unknown'].includes(item.status) ? item.status : 'unknown',
          region: item.region ? String(item.region) : null,
          rawLabel: item.rawLabel ? String(item.rawLabel) : ''
        })).filter((item) => item.service)
      : null;
    const extLatency = Number(payload?.latencyMs ?? payload?.latency_ms);
    const hasExtLatency = Number.isFinite(extLatency) && extLatency >= 0;
    const extOnline = typeof payload?.online === 'boolean' ? payload.online : (hasExtLatency ? true : null);
    if (!streaming && extOnline === null) return null;
    return {
      streaming,
      online: extOnline,
      rawLatencyMs: hasExtLatency ? Math.max(1, Math.round(extLatency)) : null
    };
  } catch {
    return null;
  }
}

app.post('/api/node/test', async (req, res) => {
  try {
    const config = readConfig();
    const settings = getNodeTestSettings(config);
    if (!settings.enabled) {
      return res.status(403).json({ success: false, message: '节点测试功能未启用' });
    }

    const authHeader = String(req.headers.authorization || '').trim();
    if (!authHeader) {
      return res.status(401).json({ success: false, message: '请先登录后再测试节点' });
    }

    const serverId = Number(req.body?.serverId);
    const serverType = String(req.body?.serverType || '').trim();
    if (!Number.isFinite(serverId) || serverId <= 0) {
      return res.status(400).json({ success: false, message: '无效的节点 ID' });
    }

    const clientIp = req.headers['x-forwarded-for']?.toString().split(',')[0].trim() || req.ip || 'unknown';
    const tokenHash = crypto.createHash('sha256').update(authHeader).digest('hex').slice(0, 16);
    const rateKey = `${tokenHash}:${clientIp}`;
    const now = Date.now();

    const rateRecord = userNodeTestRateMap.get(rateKey) || { lastAt: 0, timestamps: [] };
    rateRecord.timestamps = rateRecord.timestamps.filter((ts) => now - ts < 60 * 1000);

    // 1. 拉取用户有权限访问的节点列表（带 30s 短期缓存，避免反复打上游后端）
    let userServers = null;
    const cachedListEntry = userServerListCache.get(tokenHash);
    if (cachedListEntry && now < cachedListEntry.expiresAt) {
      userServers = cachedListEntry.servers;
    } else {
      const V2BOARD_API_URL = getBackendApiUrl(config);
      if (!V2BOARD_API_URL) {
        return res.status(500).json({ success: false, message: '未配置有效的后端 API 地址 (DEFAULT_API_URL)' });
      }
      let listResp;
      try {
        listResp = await axios.get(`${V2BOARD_API_URL}/api/v1/user/server/fetch`, {
          headers: {
            Authorization: authHeader,
            Accept: 'application/json',
            'User-Agent': req.headers['user-agent'] || 'V2Board-Frontend-Proxy/1.0',
            Origin: V2BOARD_API_URL,
            Referer: `${V2BOARD_API_URL}/`
          },
          timeout: 10000,
          validateStatus: (status) => status < 500
        });
      } catch (upstreamErr) {
        console.error('❌ 拉取用户节点列表失败:', upstreamErr.message);
        return res.status(502).json({
          success: false,
          message: '无法连接后端获取节点信息，请稍后重试'
        });
      }
      if (listResp.status === 401 || listResp.status === 403) {
        return res.status(401).json({ success: false, message: '登录状态已失效，请重新登录' });
      }
      userServers = Array.isArray(listResp.data?.data) ? listResp.data.data : [];
      if (userServerListCache.size >= 200) {
        const firstKey = userServerListCache.keys().next().value;
        if (firstKey) userServerListCache.delete(firstKey);
      }
      userServerListCache.set(tokenHash, {
        servers: userServers,
        expiresAt: now + 30 * 1000
      });
    }

    const targetServer = userServers.find((item) => {
      if (Number(item.id) !== serverId) return false;
      if (serverType && String(item.type || '') !== serverType) return false;
      return true;
    });

    if (!targetServer) {
      return res.status(404).json({ success: false, message: '节点不存在或当前套餐无权访问' });
    }

    // 2. 严格限制仅允许测试优化节点
    if (!isOptimizedServerNode(targetServer, settings)) {
      return res.status(403).json({ success: false, message: '仅支持对优化节点进行实时延迟与解锁测试' });
    }

    // 3. 命中全站共享 60s 节点结果缓存（直接复用，不额外消耗 10s 探测冷却）
    const nodeCacheKey = `${targetServer.type || 'unknown'}:${targetServer.id}`;
    const cachedNodeEntry = nodeTestResultCache.get(nodeCacheKey);
    if (cachedNodeEntry && now < cachedNodeEntry.expiresAt) {
      return res.json({
        success: true,
        data: {
          ...cachedNodeEntry.data,
          cached: true
        }
      });
    }

    // 4. 三级解析节点探测地址：server/fetch -> NODE_TARGETS -> 无地址降级展示流媒体
    const probeTarget = resolveNodeProbeTarget(targetServer, settings);
    if (!probeTarget && !settings.streamingProbeUrl) {
      return res.json({
        success: true,
        data: {
          serverId: Number(targetServer.id),
          serverType: String(targetServer.type || ''),
          probeStatus: 'unconfigured',
          online: false,
          latencyMs: null,
          adjusted: false,
          cached: false,
          checkedAt: Math.floor(Date.now() / 1000),
          source: 'tags',
          streaming: parseStreamingUnlockFromTags(targetServer.tags),
          message: '当前后端未下发节点地址且未配置探测映射，仅展示流媒体解锁状态'
        }
      });
    }

    // 5. 真实网络探测前检查单用户冷却、每分钟频次与全局并发上限
    const sinceLast = now - rateRecord.lastAt;
    if (rateRecord.lastAt > 0 && sinceLast < settings.cooldownMs) {
      const retryAfter = Math.ceil((settings.cooldownMs - sinceLast) / 1000);
      return res.status(429).json({
        success: false,
        message: `测试过于频繁，请 ${retryAfter} 秒后再试`,
        retryAfter
      });
    }
    if (rateRecord.timestamps.length >= settings.rateLimitPerMin) {
      const oldest = rateRecord.timestamps[0];
      const retryAfter = Math.max(1, Math.ceil((60 * 1000 - (now - oldest)) / 1000));
      return res.status(429).json({
        success: false,
        message: `本分钟测试次数已达上限，请 ${retryAfter} 秒后再试`,
        retryAfter
      });
    }
    if (activeNodeProbes >= settings.maxConcurrency) {
      return res.status(429).json({
        success: false,
        message: '当前测速队列繁忙，请稍后再试',
        retryAfter: 3
      });
    }

    let resolvedIp = null;
    if (probeTarget) {
      resolvedIp = await resolvePublicHost(probeTarget.host).catch(() => null);
      if (!resolvedIp && !settings.streamingProbeUrl) {
        return res.status(403).json({ success: false, message: '目标节点地址受保护或不可解析，已拒绝探测' });
      }
    }

    // 6. 校验通过后正式记录用户冷却与频次，并执行探测
    rateRecord.lastAt = now;
    rateRecord.timestamps.push(now);
    if (userNodeTestRateMap.size >= 1000) {
      const oldestKey = userNodeTestRateMap.keys().next().value;
      if (oldestKey) userNodeTestRateMap.delete(oldestKey);
    }
    userNodeTestRateMap.set(rateKey, rateRecord);

    activeNodeProbes += 1;
    try {
      const [tcpResult, externalProbe] = await Promise.all([
        resolvedIp && probeTarget
          ? probeTcpConnectLatency(resolvedIp, probeTarget.port, settings.timeoutMs)
          : Promise.resolve(null),
        fetchExternalStreamingProbe(targetServer, settings, probeTarget)
      ]);

      const rawLatencyMs = tcpResult
        ? tcpResult.rawLatencyMs
        : (externalProbe?.rawLatencyMs ?? null);
      const online = tcpResult
        ? tcpResult.online
        : Boolean(externalProbe?.online);
      const hasAnyProbe = Boolean(tcpResult) || (externalProbe !== null && externalProbe.online !== null);
      const { latencyMs, adjusted } = adjustLatencyForDisplay(rawLatencyMs, settings);
      const streaming = externalProbe?.streaming || parseStreamingUnlockFromTags(targetServer.tags);
      const probeStatus = !hasAnyProbe
        ? 'unconfigured'
        : (online && latencyMs !== null ? 'ok' : 'timeout');

      const resultData = {
        serverId: Number(targetServer.id),
        serverType: String(targetServer.type || ''),
        probeStatus,
        online,
        latencyMs,
        adjusted,
        cached: false,
        checkedAt: Math.floor(Date.now() / 1000),
        source: externalProbe?.streaming ? 'probe' : 'tags',
        streaming
      };

      if (probeStatus !== 'unconfigured') {
        if (nodeTestResultCache.size >= 500) {
          const firstKey = nodeTestResultCache.keys().next().value;
          if (firstKey) nodeTestResultCache.delete(firstKey);
        }
        nodeTestResultCache.set(nodeCacheKey, {
          data: resultData,
          expiresAt: Date.now() + settings.cacheTtlMs
        });
      }

      return res.json({
        success: true,
        data: resultData
      });
    } finally {
      activeNodeProbes = Math.max(0, activeNodeProbes - 1);
    }
  } catch (error) {
    console.error('❌ 节点测试失败:', error?.stack || error?.message || error);
    return res.status(500).json({
      success: false,
      message: '节点测试服务暂时不可用，请稍后重试'
    });
  }
});

// ==================== 官方客户端版本发布聚合接口（对接 XBoard getVersion + 60s 共享缓存） ====================
const appReleaseCache = {
  data: null,
  expiresAt: 0
};
const appReleaseAuthCache = new Map();

function sanitizeReleaseUrl(rawUrl) {
  const val = String(rawUrl || '').trim();
  if (!val) return '';
  if (val.startsWith('/')) {
    if (!val.startsWith('//') && !/[\s"'<>\\]/.test(val)) {
      return val;
    }
    return '';
  }
  try {
    const parsed = new URL(val);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // ignore invalid URL
  }
  return '';
}

function sanitizeReleaseString(rawVal, maxLen = 128) {
  return String(rawVal ?? '').trim().slice(0, maxLen);
}

function hasAnyReleaseDownloadUrl(payload) {
  if (!payload || typeof payload !== 'object') return false;
  return Boolean(
    payload.windows_download_url ||
    payload.windows_win7_download_url ||
    payload.macos_download_url ||
    payload.android_download_url
  );
}

function extractSubscribeTokenFromUrl(rawUrl) {
  const val = String(rawUrl || '').trim();
  if (!val) return '';
  try {
    const parsed = new URL(val, 'https://placeholder.local');
    const queryTok = String(parsed.searchParams.get('token') || '').trim();
    if (/^[a-f0-9]{32}$/i.test(queryTok)) return queryTok;
    const segments = parsed.pathname.split('/').filter(Boolean);
    for (let i = segments.length - 1; i >= 0; i--) {
      if (/^[a-f0-9]{32}$/i.test(segments[i])) return segments[i];
    }
    if (queryTok) return queryTok;
  } catch {
    const m = val.match(/(?:[?&]token=|\/)([a-f0-9]{32})(?:[&#/?]|$)/i);
    if (m && m[1]) return m[1];
  }
  return '';
}

function extractSubscribeTokenFromPayload(subData) {
  if (!subData || typeof subData !== 'object') return '';
  const direct = String(subData.token || '').trim();
  if (direct) return direct;
  const fromUrl = extractSubscribeTokenFromUrl(subData.subscribe_url);
  if (fromUrl) return fromUrl;
  if (Array.isArray(subData.subscriptions)) {
    for (const item of subData.subscriptions) {
      const subTok = String(item?.token || '').trim();
      if (subTok) return subTok;
      const subUrlTok = extractSubscribeTokenFromUrl(item?.subscribe_url);
      if (subUrlTok) return subUrlTok;
    }
  }
  return '';
}

function normalizeAppReleasePayload(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const winVersion = sanitizeReleaseString(src.windows_version, 64);
  const win7Version = sanitizeReleaseString(src.windows_win7_version, 64) || winVersion;
  return {
    windows_version: winVersion,
    windows_download_url: sanitizeReleaseUrl(src.windows_download_url),
    windows_sha256: sanitizeReleaseString(src.windows_sha256, 128),
    windows_win7_version: win7Version,
    windows_win7_download_url: sanitizeReleaseUrl(src.windows_win7_download_url),
    windows_win7_sha256: sanitizeReleaseString(src.windows_win7_sha256, 128),
    macos_version: sanitizeReleaseString(src.macos_version, 64),
    macos_download_url: sanitizeReleaseUrl(src.macos_download_url),
    macos_sha256: sanitizeReleaseString(src.macos_sha256, 128),
    android_version: sanitizeReleaseString(src.android_version, 64),
    android_download_url: sanitizeReleaseUrl(src.android_download_url),
    android_sha256: sanitizeReleaseString(src.android_sha256, 128),
    release_notes: sanitizeReleaseString(src.release_notes, 4000),
    force_update: Boolean(src.force_update)
  };
}

app.get('/api/app-release', async (req, res) => {
  try {
    const authHeader = String(req.headers.authorization || '').trim();
    if (!authHeader) {
      return res.status(401).json({ success: false, message: '请先登录后再获取客户端发布信息' });
    }

    const config = readConfig();
    const V2BOARD_API_URL = getBackendApiUrl(config);
    if (!V2BOARD_API_URL) {
      return res.status(500).json({ success: false, message: '未配置有效的后端 API 地址' });
    }

    const now = Date.now();
    const forceRefresh = req.query?.refresh === '1' || req.query?.refresh === 'true';
    const tokenHash = crypto.createHash('sha256').update(authHeader).digest('hex').slice(0, 16);
    const isLoopbackUpstream = /^https?:\/\/(127\.0\.0\.1|localhost)(:|\/|$)/i.test(V2BOARD_API_URL);
    const fwdHost = isLoopbackUpstream ? String(req.headers['x-forwarded-host'] || req.headers.host || '').trim() : '';

    // 1. 校验用户会话并获取订阅 token（60s 短期缓存，避免暴露明文 token 至浏览器 URL）
    let subscribeToken = '';
    const cachedAuth = appReleaseAuthCache.get(tokenHash);
    if (!forceRefresh && cachedAuth && cachedAuth.subscribeToken && now < cachedAuth.expiresAt) {
      subscribeToken = cachedAuth.subscribeToken;
    } else {
      const subHeaders = {
        Authorization: authHeader,
        Accept: 'application/json',
        'User-Agent': req.headers['user-agent'] || 'V2Board-Frontend-Proxy/1.0',
        Origin: V2BOARD_API_URL,
        Referer: `${V2BOARD_API_URL}/`
      };
      if (req.headers.cookie) subHeaders['Cookie'] = req.headers.cookie;
      if (fwdHost) subHeaders['X-Forwarded-Host'] = fwdHost;

      let subResp;
      try {
        subResp = await axios.get(`${V2BOARD_API_URL}/api/v1/user/getSubscribe`, {
          headers: subHeaders,
          timeout: 10000,
          validateStatus: (status) => status < 500
        });
      } catch (upstreamErr) {
        console.error('❌ 获取用户订阅 token 失败:', upstreamErr.message);
        return res.status(502).json({ success: false, message: '无法连接后端服务，请稍后重试' });
      }
      if (subResp.status === 401 || subResp.status === 403) {
        return res.status(401).json({ success: false, message: '登录状态已失效，请重新登录' });
      }
      if (subResp.status >= 400) {
        console.warn(`⚠️ /api/app-release 上游 getSubscribe 返回异常状态码: ${subResp.status}`);
        return res.status(502).json({ success: false, message: '无法校验订阅信息，请稍后重试' });
      }
      subscribeToken = extractSubscribeTokenFromPayload(subResp.data?.data || subResp.data);
      if (subscribeToken) {
        if (appReleaseAuthCache.size >= 200) {
          const firstKey = appReleaseAuthCache.keys().next().value;
          if (firstKey) appReleaseAuthCache.delete(firstKey);
        }
        appReleaseAuthCache.set(tokenHash, {
          subscribeToken,
          expiresAt: now + 60 * 1000
        });
      }
    }

    // 2. 命中 60s 全站共享发布缓存（仅缓存非空有效发布数据）
    if (!forceRefresh && appReleaseCache.data && now < appReleaseCache.expiresAt) {
      return res.json({
        success: true,
        cached: true,
        data: appReleaseCache.data
      });
    }

    if (!subscribeToken) {
      console.warn('⚠️ /api/app-release 未能从 getSubscribe 响应中解析到订阅 token');
      return res.status(502).json({
        success: false,
        message: '未获取到订阅标识，请稍后重试'
      });
    }

    // 3. 拉取 XBoard /api/v1/client/app/getVersion 全平台发布元数据
    const verHeaders = {
      Accept: 'application/json',
      'User-Agent': 'SevenPlanet/1.0',
      Origin: V2BOARD_API_URL,
      Referer: `${V2BOARD_API_URL}/`
    };
    if (fwdHost) verHeaders['X-Forwarded-Host'] = fwdHost;

    let verResp;
    try {
      verResp = await axios.get(`${V2BOARD_API_URL}/api/v1/client/app/getVersion`, {
        params: { token: subscribeToken },
        headers: verHeaders,
        timeout: 10000,
        validateStatus: (status) => status < 500
      });
    } catch (verErr) {
      console.error('❌ 拉取客户端发布版本失败:', verErr.message);
      if (appReleaseCache.data) {
        return res.json({ success: true, cached: true, data: appReleaseCache.data });
      }
      return res.status(502).json({ success: false, message: '无法获取客户端版本信息，请稍后重试' });
    }

    if (verResp.status >= 400 || !verResp.data || typeof verResp.data !== 'object') {
      console.warn(`⚠️ /api/app-release 上游 getVersion 返回异常: status=${verResp.status}`);
      if (appReleaseCache.data) {
        return res.json({ success: true, cached: true, data: appReleaseCache.data });
      }
      return res.status(502).json({
        success: false,
        message: '上游版本接口暂不可用，请稍后重试'
      });
    }

    const normalized = normalizeAppReleasePayload(verResp.data?.data || verResp.data);
    if (hasAnyReleaseDownloadUrl(normalized)) {
      appReleaseCache.data = normalized;
      appReleaseCache.expiresAt = Date.now() + 60 * 1000;
    }

    return res.json({
      success: true,
      cached: false,
      data: normalized
    });
  } catch (error) {
    console.error('❌ 获取客户端发布信息异常:', error?.stack || error?.message || error);
    return res.status(500).json({
      success: false,
      message: '客户端发布服务暂时不可用，请稍后重试'
    });
  }
});

// V2Board API 代理转发（处理登录、注册等所有 V2Board 后端请求）
app.all('/api/*', async (req, res) => {
  try {
    const config = readConfig();
    const V2BOARD_API_URL = config.DEFAULT_API_URL || 'https://your-v2board-backend.com';

    // 构造完整的目标 URL
    const targetUrl = `${V2BOARD_API_URL.replace(/\/$/, '')}${req.path}${req.url.includes('?') ? req.url.substring(req.url.indexOf('?')) : ''}`;

    console.log(`🔄 代理请求: ${req.method} ${req.path} -> ${targetUrl}`);

    // 准备请求配置
    const axiosConfig = {
      method: req.method,
      url: targetUrl,
      headers: {
        ...req.headers
      },
      timeout: 30000,
      validateStatus: () => true // 接受所有状态码
    };

    // 删除可能导致 Cloudflare Error 1000 或代理冲突的头
    const strippedHeaders = [
      'host',
      'connection',
      'content-length',
      'cf-connecting-ip',
      'true-client-ip',
      'cf-ray',
      'cf-visitor',
      'cf-ipcountry',
      'cdn-loop',
      'x-forwarded-host',
      'x-forwarded-for',
      'x-real-ip',
      'origin',
      'referer'
    ];
    for (const headerName of strippedHeaders) {
      delete axiosConfig.headers[headerName];
    }
    const cleanTargetOrigin = V2BOARD_API_URL.replace(/\/+$/, '');
    axiosConfig.headers['origin'] = cleanTargetOrigin;
    axiosConfig.headers['referer'] = `${cleanTargetOrigin}/`;

    // 如果有请求体，添加到配置中
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      axiosConfig.data = req.body;
    }

    // 发送请求到 V2Board 后端
    const response = await axios(axiosConfig);

    // 转发响应头（排除压缩/分块/长度头，避免前端解码冲突）
    const excludeHeaders = ['connection', 'keep-alive', 'transfer-encoding', 'content-encoding', 'content-length'];
    Object.keys(response.headers).forEach(key => {
      if (!excludeHeaders.includes(key.toLowerCase())) {
        res.setHeader(key, response.headers[key]);
      }
    });

    // 无损透传状态码和响应体
    res.status(response.status);
    if (response.data !== null && typeof response.data === 'object' && !Buffer.isBuffer(response.data)) {
      return res.json(response.data);
    }
    return res.send(response.data);

  } catch (error) {
    console.error('❌ 代理请求失败:', error.message);
    const isTimeout = error.code === 'ECONNABORTED' || String(error.message || '').toLowerCase().includes('timeout');
    return res.status(isTimeout ? 504 : 502).json({
      success: false,
      message: isTimeout ? '后端服务器响应超时，请稍后重试' : '无法连接到后端服务器，请稍后重试'
    });
  }
});

// 生产环境静态文件服务（启用原生 Gzip 压缩 + 哈希静态资源长效缓存，加速国内首屏与二次访问）
if (isProduction) {
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    const acceptEncoding = String(req.headers['accept-encoding'] || '');
    if (!/\bgzip\b/i.test(acceptEncoding)) return next();

    const compressiblePath =
      req.path === '/' ||
      !req.path.includes('.') ||
      /\.(?:js|mjs|css|html|json|svg|txt|xml|map)$/i.test(req.path);
    if (!compressiblePath || req.path.startsWith('/api/v1/')) return next();

    const rawWrite = res.write.bind(res);
    const rawEnd = res.end.bind(res);
    let gzipStream = null;
    let decided = false;

    function initGzipIfEligible() {
      if (decided) return;
      decided = true;
      if (res.getHeader('Content-Encoding')) return;
      const contentType = String(res.getHeader('Content-Type') || '');
      if (
        contentType &&
        !/^(?:text\/|application\/(?:javascript|x-javascript|json|xml)|image\/svg\+xml)/i.test(contentType)
      ) {
        return;
      }
      res.removeHeader('Content-Length');
      res.setHeader('Content-Encoding', 'gzip');
      res.vary('Accept-Encoding');
      gzipStream = zlib.createGzip({ level: zlib.constants.Z_DEFAULT_COMPRESSION });
      gzipStream.on('data', (chunk) => rawWrite(chunk));
      gzipStream.on('end', () => rawEnd());
    }

    res.write = function (chunk, encoding, cb) {
      initGzipIfEligible();
      if (gzipStream) {
        return gzipStream.write(chunk, encoding, cb);
      }
      return rawWrite(chunk, encoding, cb);
    };

    res.end = function (chunk, encoding, cb) {
      initGzipIfEligible();
      if (gzipStream) {
        if (chunk) gzipStream.write(chunk, encoding);
        return gzipStream.end(cb);
      }
      return rawEnd(chunk, encoding, cb);
    };

    next();
  });

  // 提供静态文件服务（前端构建文件）
  const staticPath = path.join(__dirname, '..');
  app.use(
    express.static(staticPath, {
      etag: true,
      lastModified: true,
      setHeaders(res, filePath) {
        const normalized = filePath.replace(/\\/g, '/');
        if (normalized.endsWith('/index.html')) {
          res.setHeader('Cache-Control', 'no-cache');
        } else if (normalized.includes('/assets/')) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        } else if (/\.(?:png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf)$/i.test(normalized)) {
          res.setHeader('Cache-Control', 'public, max-age=604800');
        }
      }
    })
  );

  // SPA路由支持 - 所有非API路由都返回index.html
  app.get('*', (req, res) => {
    // 排除API路由
    if (req.path.startsWith('/api/')) {
      return res.status(404).json({ error: 'API endpoint not found' });
    }

    const indexPath = path.join(staticPath, 'index.html');
    if (fs.existsSync(indexPath)) {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(indexPath);
    } else {
      res.status(404).send('Frontend files not found');
    }
  });
}

// 获取服务器地址信息
function getServerInfo() {
  const config = readConfig();
  let baseUrl = 'http://localhost';
  let localUrl = `http://localhost:${PORT}`;

  // 尝试从配置中获取域名
  if (config.DEFAULT_API_URL) {
    try {
      const url = new URL(config.DEFAULT_API_URL);
      baseUrl = `${url.protocol}//${url.hostname}`;
      // 生产环境不显示端口号（通过反向代理访问）
    } catch (error) {
      console.warn('解析配置中的API URL失败，使用默认地址');
    }
  }

  return { baseUrl, localUrl };
}

// 启动服务器（只监听本地，通过nginx代理访问）
const server = app.listen(PORT, '127.0.0.1', () => {
  const { baseUrl, localUrl } = getServerInfo();

  console.log(`🚀 V2Board代理服务器已启动`);
  console.log(`📄 当前配置: ${path.relative(path.join(__dirname, '..'), getConfigPath())}`);
  console.log(`📱 客户端配置: ${path.relative(path.join(__dirname, '..'), getClientsPath())}`);
  console.log(`📡 监听端口: ${PORT}`);
  console.log(`🌐 外部访问: ${baseUrl}`);
  console.log(`🏠 本地访问: ${localUrl}`);
  console.log(`🔗 配置接口: ${baseUrl}/api/config`);
  console.log(`🔗 客户端接口: ${baseUrl}/api/clients`);
  console.log(`🔗 健康检查: ${baseUrl}/api/health`);
  console.log(`🔒 API代理: ${baseUrl}/api/v1/* (隐藏真实后端地址)`);

  // 启动内存监控
  startMemoryMonitoring();
});

// 内存监控
function startMemoryMonitoring() {
  const MEMORY_CHECK_INTERVAL = 5 * 60 * 1000; // 5分钟检查一次
  const MEMORY_THRESHOLD = 500; // 500MB 阈值

  setInterval(() => {
    const memUsage = process.memoryUsage();
    const heapUsedMB = Math.round(memUsage.heapUsed / 1024 / 1024);

    if (heapUsedMB > MEMORY_THRESHOLD) {
      console.warn(`⚠️ 内存使用过高: ${heapUsedMB}MB (阈值: ${MEMORY_THRESHOLD}MB)`);

      // 强制垃圾回收（如果可用）
      if (global.gc) {
        console.log('🧹 执行垃圾回收...');
        global.gc();
      }
    }
  }, MEMORY_CHECK_INTERVAL);
}

// 服务器错误处理
server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.log(`❌ 端口 ${PORT} 被占用`);
    console.log('💡 解决方案:');
    console.log(`   1. 停止占用端口的进程: lsof -ti:${PORT} | xargs kill -9`);
    console.log(`   2. 或使用其他端口: API_PORT=3002 node server/api-server.js`);
    process.exit(1);
  } else {
    console.log(`❌ 服务器启动失败: ${error.message}`);
    process.exit(1);
  }
});

// 未捕获异常处理
process.on('uncaughtException', (error) => {
  console.error('❌ 未捕获异常:', error);
  console.log('🔄 服务器将在 3 秒后重启...');
  setTimeout(() => {
    process.exit(1);
  }, 3000);
});

process.on('unhandledRejection', (reason) => {
  console.error('❌ 未处理的Promise拒绝:', reason);
  console.log('🔄 服务器将在 3 秒后重启...');
  setTimeout(() => {
    process.exit(1);
  }, 3000);
});

// 优雅关闭
const gracefulShutdown = (signal) => {
  console.log(`📴 收到 ${signal} 信号，API服务器正在关闭...`);

  // 设置关闭超时
  const shutdownTimeout = setTimeout(() => {
    console.log('⚠️ 优雅关闭超时，强制退出');
    process.exit(1);
  }, 10000); // 10秒超时

  server.close((err) => {
    clearTimeout(shutdownTimeout);
    if (err) {
      console.error('❌ 关闭服务器时出错:', err);
      process.exit(1);
    } else {
      console.log('✅ 服务器已优雅关闭');
      process.exit(0);
    }
  });
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
