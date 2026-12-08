<!-- Zujike主题 - 页脚区域组件（清透银灰页脚） -->
<template>
  <footer class="zujike-footer step-5">
    <div class="layout">
      <div class="l">
        <a href="/">{{ tString('zujike.footer.copyright') }} {{ currentYear }} {{ appName }}</a>
      </div>
      <div class="r">
        <a
          v-if="contactInfo.emailHref"
          :href="contactInfo.emailHref"
          class="footer-contact-item"
        >{{ contactInfo.email }}</a>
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
import { useGlobalI18n } from '@/i18n'

const { tString } = useGlobalI18n()

const config = ref<AppConfig | null>(null)
const contactInfo = computed(() => getContactConfig(config.value))

const appName = computed(() => getLogoConfig(config.value).text)
const currentYear = computed(() => new Date().getFullYear())

const loadConfig = async () => {
  try {
    config.value = await getGlobalConfig()
  } catch {
    // 忽略配置异常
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
  background: linear-gradient(180deg, #eef1f7 0%, #e7ebf3 100%);
  padding: 128px 24px 40px;
  color: #0f172a;
  overflow: hidden;
}

.zujike-footer::before {
  content: '';
  position: absolute;
  top: -1px;
  left: 0;
  right: 0;
  height: 110px;
  background: #f6f8fc;
  clip-path: polygon(0 0, 100% 0, 100% 100%);
  pointer-events: none;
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
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  border-top: 1px solid rgba(15, 23, 42, 0.08);
}

.l {
  float: none;
}

.r {
  float: none;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

@media (max-width: 640px) {
  .zujike-footer {
    padding: 84px 16px calc(52px + env(safe-area-inset-bottom, 0px));
  }

  .zujike-footer::before {
    height: 68px;
  }

  .layout {
    flex-direction: column;
    justify-content: center;
    text-align: center;
    padding-top: 18px;
    gap: 8px;
  }

  .r {
    justify-content: center;
    gap: 8px;
  }
}

.footer-contact-item {
  font-weight: 400 !important;
  opacity: 0.85 !important;
}

.layout a {
  display: inline-block;
  color: #334155;
  padding: 0.4em 0.5em;
  opacity: 0.85;
  text-decoration: none;
  transition: color 0.22s ease, opacity 0.22s ease;
}

.layout a:hover {
  color: #4f46e5;
  opacity: 1;
}

.layout .r a {
  font-weight: 600;
  color: #0f172a;
}
</style>
