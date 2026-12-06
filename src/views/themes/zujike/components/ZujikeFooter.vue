<!-- Zujike主题 - 页脚区域组件 -->
<template>
  <footer class="zujike-footer step-5">
    <div class="htko">
      <p>{{ tString('zujike.footer.slogan') }}</p>
    </div>
    <div class="layout">
      <div class="l">
        <a href="/">{{ tString('zujike.footer.copyright') }} {{ currentYear }} {{ appName }}</a>
      </div>
      <div class="r">
        <a v-if="contactInfo.emailHref" :href="contactInfo.emailHref" class="footer-contact-item">{{ contactInfo.email }}</a>
        <a
          v-if="contactInfo.telegramUrl"
          :href="contactInfo.telegramUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="footer-contact-item"
        >Telegram: {{ contactInfo.telegramDisplay }}</a>
        <a href="/dashboard">{{ tString('zujike.footer.dashboard') }}</a>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { getGlobalConfig, getContactConfig, getLogoConfig, type AppConfig } from '@/utils/configLoader'
// {{ AURA-X: Add - Zujike主题多语言支持. Confirmed via zhi___(ID:1737033400). }}
import { useGlobalI18n } from '@/i18n'

// {{ AURA-X: Add - Zujike主题多语言支持. Confirmed via zhi___(ID:1737033400). }}
// 多语言支持
const { tString } = useGlobalI18n()

// 配置信息 (从全局状态获取)
const config = ref<AppConfig | null>(null)
const contactInfo = computed(() => getContactConfig(config.value))

// 计算属性
const appName = computed(() => getLogoConfig(config.value).text)
const currentYear = computed(() => new Date().getFullYear())

// {{ AURA-X: Modify - 使用全局配置管理器，避免重复请求. Confirmed via zhi___(ID:1737569600). }}
// 加载配置
const loadConfig = async () => {
  try {
    config.value = await getGlobalConfig()
  } catch (error) {
    // console.error('Failed to load config:', error)
  }
}

onMounted(async () => {
  await loadConfig()
})
</script>

<style scoped>
.zujike-footer {
  position: relative;
  z-index: 2;
  background: #e4dcd0;
  padding: 170px 24px 48px;
  color: #1c1b19;
  overflow: hidden;
}

/* 响应式顶部纯白斜切过渡：固定 120px 高度，任意屏宽下绝不向下延伸遮挡文字 */
.zujike-footer::before {
  content: '';
  position: absolute;
  top: -1px;
  left: 0;
  right: 0;
  height: 120px;
  background: #f6f1ea;
  clip-path: polygon(0 0, 100% 0, 100% 100%);
  pointer-events: none;
}

.htko {
  position: relative;
  z-index: 1;
  font-size: 32px;
  line-height: 1.5;
  font-weight: 300;
  letter-spacing: 0.06em;
  text-align: center;
  padding: 24px 0 56px;
}

.htko p {
  margin: 0;
}

.layout {
  position: relative;
  z-index: 1;
  padding: 24px 0 0;
  font-size: 14px;
  max-width: 1120px;
  width: 100%;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid rgba(0, 0, 0, 0.08);
}

.l {
  float: left;
}

.r {
  float: right;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.footer-contact-item {
  font-weight: 400 !important;
  opacity: 0.82 !important;
}

.layout a {
  display: inline-block;
  color: #1c1b19;
  padding: 0.4em 0.5em;
  opacity: 0.78;
  text-decoration: none;
  transition: opacity 0.25s ease;
}

.layout a:hover {
  opacity: 1;
}

.layout .r a {
  font-weight: 600;
  opacity: 0.92;
}
</style>
