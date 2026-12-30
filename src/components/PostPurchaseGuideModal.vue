<template>
  <Teleport to="body">
    <Transition name="ppg-fade">
      <div
        v-if="show"
        class="ppg-overlay"
        role="dialog"
        aria-modal="true"
        :aria-label="copy.modalTitle"
        @click.self="handleClose(true)"
      >
        <div class="ppg-modal" :class="{ 'is-mobile': isMobile }" @click.stop>
          <!-- 头部成功横幅 -->
          <div class="ppg-header">
            <div class="ppg-header-left">
              <div class="ppg-hero-icon" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              </div>
              <div class="ppg-title-wrap">
                <div class="ppg-title-row">
                  <h3 class="ppg-title">{{ copy.modalTitle }}</h3>
                  <span v-if="planName" class="ppg-plan-chip">{{ planName }}</span>
                </div>
                <p class="ppg-subtitle">{{ isMobile ? copy.mobileSubtitle : copy.desktopSubtitle }}</p>
              </div>
            </div>
            <button
              type="button"
              class="ppg-close-btn"
              :aria-label="copy.closeAria"
              @click="handleClose(true)"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          <div class="ppg-body">
            <!-- 桌面端仪表盘右侧位置迷你示意图 -->
            <div v-if="!isMobile" class="ppg-minimap">
              <div class="ppg-minimap-head">
                <span class="ppg-minimap-title">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  <span>{{ copy.minimapTitle }}</span>
                </span>
                <span class="ppg-minimap-tag">{{ copy.chooseOneTag }}</span>
              </div>
              <div class="ppg-minimap-grid">
                <div class="ppg-minimap-left">
                  <span class="ppg-map-muted-title">{{ copy.mapLeftTitle }}</span>
                  <span class="ppg-map-muted-desc">{{ copy.mapLeftDesc }}</span>
                </div>
                <div class="ppg-minimap-right">
                  <div class="ppg-map-box is-primary">
                    <span class="ppg-map-box-text">{{ copy.mapRightTop }}</span>
                    <span class="ppg-map-pill is-primary">{{ copy.simplest }}</span>
                  </div>
                  <div class="ppg-map-box is-secondary">
                    <span class="ppg-map-box-text">{{ copy.mapRightMid }}</span>
                    <span class="ppg-map-pill is-secondary">{{ copy.thirdParty }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- 二选一清晰对比 -->
            <div class="ppg-methods-grid">
              <div class="ppg-method-card is-recommended">
                <div class="ppg-method-head">
                  <span class="ppg-method-badge is-primary">{{ copy.method1Badge }}</span>
                  <span class="ppg-method-name">{{ copy.method1Title }}</span>
                </div>
                <p class="ppg-method-desc">{{ copy.method1Desc }}</p>
              </div>

              <div class="ppg-method-card">
                <div class="ppg-method-head">
                  <span class="ppg-method-badge">{{ copy.method2Badge }}</span>
                  <span class="ppg-method-name">{{ copy.method2Title }}</span>
                </div>
                <p class="ppg-method-desc">{{ copy.method2Desc }}</p>
              </div>
            </div>

            <!-- 醒目使用文档提醒条（不使用官方客户端可直接点使用文档） -->
            <div class="ppg-docs-banner">
              <div class="ppg-docs-left">
                <span class="ppg-docs-icon" aria-hidden="true">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                  </svg>
                </span>
                <span class="ppg-docs-text">{{ copy.docsReminder }}</span>
              </div>
              <button type="button" class="ppg-docs-btn" @click="handleOpenDocs">
                <span>{{ copy.openDocs }}</span>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>
          </div>

          <!-- 底部一键快捷操作 -->
          <div class="ppg-footer">
            <div class="ppg-footer-quick">
              <button
                v-if="hasOfficialClient"
                type="button"
                class="ppg-btn-primary"
                @click="emit('download-official')"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                <span>{{ downloadBtnLabel }}</span>
              </button>

              <button
                v-if="hasSubscribeUrl"
                type="button"
                class="ppg-btn-secondary"
                :disabled="copyingSubscribe"
                @click="emit('copy-subscribe')"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                <span>{{ copyingSubscribe ? copy.copying : copy.copySubBtn }}</span>
              </button>
            </div>

            <button type="button" class="ppg-btn-locate" @click="handleClose(true)">
              <span>{{ isMobile ? copy.locateBtnMobile : copy.locateBtnDesktop }}</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, onUnmounted, watch } from 'vue'
import { useGlobalI18n } from '@/i18n'

interface Props {
  show: boolean
  planName?: string
  isMobile?: boolean
  isManualOpen?: boolean
  hasOfficialClient?: boolean
  officialPlatformLabel?: string
  hasSubscribeUrl?: boolean
  copyingSubscribe?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  planName: '',
  isMobile: false,
  isManualOpen: false,
  hasOfficialClient: true,
  officialPlatformLabel: '',
  hasSubscribeUrl: true,
  copyingSubscribe: false
})

const emit = defineEmits<{
  (e: 'update:show', val: boolean): void
  (e: 'locate'): void
  (e: 'download-official'): void
  (e: 'copy-subscribe'): void
  (e: 'open-docs'): void
}>()

const { currentLocale } = useGlobalI18n()
const isEn = computed(() => currentLocale.value === 'en-US')

const copy = computed(() =>
  isEn.value
    ? {
        modalTitle: props.isManualOpen ? 'Quick Start Guide' : 'Subscription Activated! Start in 2 Steps',
        desktopSubtitle: 'Download the official client or copy your subscription link on the RIGHT side of the dashboard',
        mobileSubtitle: 'Download the official client or copy your subscription link at the TOP of the dashboard',
        closeAria: 'Close guide',
        minimapTitle: 'Where to click on the dashboard',
        chooseOneTag: 'Pick either method',
        mapLeftTitle: 'Left: Account & Traffic',
        mapLeftDesc: 'Quota, expiry & notices',
        mapRightTop: '1. Right Top · Download Official Client',
        mapRightMid: '2. Right Middle · Copy Subscription Link',
        simplest: 'Easiest',
        thirdParty: '3rd-Party',
        method1Badge: 'Method 1 · Recommended',
        method1Title: 'Official Client',
        method1Desc: 'Install and sign in directly — no manual link import needed. Auto-adapts to campus and restricted networks.',
        method2Badge: 'Method 2 · 3rd-Party Apps',
        method2Title: 'Copy Link + Docs',
        method2Desc: 'If you prefer Clash / Shadowrocket / V2rayN instead of the official client, copy the link and follow our User Docs.',
        docsReminder: 'Not using the official client? Open User Docs for step-by-step setup guides for all third-party apps.',
        openDocs: 'Open User Docs',
        downloadOfficial: 'Download Official Client',
        copySubBtn: 'Copy Subscription Link',
        copying: 'Refreshing…',
        locateBtnDesktop: 'Got it, highlight right side',
        locateBtnMobile: 'Got it, go to panel'
      }
    : {
        modalTitle: props.isManualOpen ? '新手连接指引 · 2 步快速上手' : '订阅购买成功！2 步快速开始使用',
        desktopSubtitle: '在仪表盘【右侧】即可直接下载官方客户端或复制订阅链接',
        mobileSubtitle: '在仪表盘【上方核心区】即可直接下载官方客户端或复制订阅链接',
        closeAria: '关闭指引',
        minimapTitle: '仪表盘核心入口位置示意',
        chooseOneTag: '以下两种方式二选一即可',
        mapLeftTitle: '左侧：账户与流量',
        mapLeftDesc: '查看剩余流量、到期与公告',
        mapRightTop: '① 右侧上方 · 下载官方客户端',
        mapRightMid: '② 右侧中部 · 复制订阅链接',
        simplest: '最简单',
        thirdParty: '第三方用',
        method1Badge: '方式一 · 推荐小白',
        method1Title: '下载官方客户端',
        method1Desc: '安装后用本账号直接登录即可连接，无需手动导入订阅；在校园网/受限网络下会自动检测环境并兼容。',
        method2Badge: '方式二 · 第三方软件',
        method2Title: '复制订阅 + 看文档',
        method2Desc: '若不使用官方客户端（如使用 Clash / Shadowrocket / V2rayN 等软件），请复制右侧订阅链接并点击下方使用文档查看导入步骤。',
        docsReminder: '不使用官方客户端？点击右侧按钮直达《使用文档》，按图文教程 30 秒完成导入。',
        openDocs: '打开使用文档',
        downloadOfficial: '下载官方客户端',
        copySubBtn: '一键复制订阅',
        copying: '刷新中…',
        locateBtnDesktop: '知道了，高亮右侧位置',
        locateBtnMobile: '知道了，去查看位置'
      }
)

const downloadBtnLabel = computed(() => {
  if (props.officialPlatformLabel) {
    return isEn.value ? `Download (${props.officialPlatformLabel})` : `下载 ${props.officialPlatformLabel}`
  }
  return copy.value.downloadOfficial
})

const handleClose = (triggerLocate: boolean) => {
  emit('update:show', false)
  if (triggerLocate) {
    emit('locate')
  }
}

const handleOpenDocs = () => {
  emit('update:show', false)
  emit('open-docs')
}

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && props.show) {
    handleClose(true)
  }
}

watch(
  () => props.show,
  (visible) => {
    if (typeof window === 'undefined') return
    if (visible) {
      window.addEventListener('keydown', handleKeydown)
    } else {
      window.removeEventListener('keydown', handleKeydown)
    }
  },
  { immediate: true }
)

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', handleKeydown)
  }
})
</script>

<style scoped>
.ppg-overlay {
  position: fixed;
  inset: 0;
  z-index: 1090;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: max(16px, env(safe-area-inset-top, 16px)) 16px max(16px, env(safe-area-inset-bottom, 16px));
  background: rgba(15, 23, 42, 0.56);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  box-sizing: border-box;
}

.ppg-modal {
  width: 560px;
  max-width: 100%;
  max-height: calc(100dvh - 32px);
  display: flex;
  flex-direction: column;
  border-radius: 22px;
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.08);
  box-shadow: 0 28px 64px rgba(15, 23, 42, 0.28);
  overflow: hidden;
  box-sizing: border-box;
}

.ppg-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 18px 20px 16px;
  background: linear-gradient(135deg, rgba(13, 148, 136, 0.12) 0%, rgba(16, 185, 129, 0.05) 100%);
  border-bottom: 1px solid rgba(15, 23, 42, 0.07);
  flex-shrink: 0;
}

.ppg-header-left {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  min-width: 0;
  flex: 1;
}

.ppg-hero-icon {
  width: 42px;
  height: 42px;
  border-radius: 13px;
  background: linear-gradient(135deg, #0d9488 0%, #10b981 100%);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 8px 18px rgba(13, 148, 136, 0.3);
}

.ppg-title-wrap {
  min-width: 0;
  flex: 1;
}

.ppg-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.ppg-title {
  margin: 0;
  font-size: 16.5px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.3;
}

.ppg-plan-chip {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  background: rgba(13, 148, 136, 0.14);
  color: #0f766e;
}

.ppg-subtitle {
  margin: 4px 0 0;
  font-size: 12.5px;
  color: #475569;
  line-height: 1.45;
}

.ppg-close-btn {
  width: 30px;
  height: 30px;
  border-radius: 9px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: rgba(255, 255, 255, 0.85);
  color: #64748b;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: all 0.16s ease;
}

.ppg-close-btn:hover {
  background: #ffffff;
  color: #0f172a;
}

.ppg-body {
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 13px;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.ppg-minimap {
  padding: 12px 14px;
  border-radius: 14px;
  background: #f8fafc;
  border: 1px solid rgba(15, 23, 42, 0.08);
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.ppg-minimap-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.ppg-minimap-title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  font-weight: 700;
  color: #0f172a;
}

.ppg-minimap-title svg {
  color: #0d9488;
}

.ppg-minimap-tag {
  font-size: 11.5px;
  font-weight: 700;
  color: #0f766e;
}

.ppg-minimap-grid {
  display: grid;
  grid-template-columns: 5fr 7fr;
  gap: 9px;
}

.ppg-minimap-left {
  border-radius: 10px;
  border: 1px dashed rgba(15, 23, 42, 0.16);
  background: rgba(255, 255, 255, 0.72);
  padding: 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 3px;
}

.ppg-map-muted-title {
  font-size: 12px;
  font-weight: 600;
  color: #64748b;
}

.ppg-map-muted-desc {
  font-size: 11px;
  color: #94a3b8;
}

.ppg-minimap-right {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.ppg-map-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 10px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 700;
}

.ppg-map-box.is-primary {
  background: rgba(13, 148, 136, 0.1);
  border: 1.5px solid #0d9488;
  color: #0f766e;
}

.ppg-map-box.is-secondary {
  background: rgba(14, 165, 233, 0.09);
  border: 1.5px solid rgba(2, 132, 199, 0.65);
  color: #0369a1;
}

.ppg-map-pill {
  flex-shrink: 0;
  padding: 2px 7px;
  border-radius: 6px;
  font-size: 10.5px;
  font-weight: 700;
  color: #ffffff;
}

.ppg-map-pill.is-primary {
  background: #0d9488;
}

.ppg-map-pill.is-secondary {
  background: #0284c7;
}

.ppg-methods-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.ppg-method-card {
  padding: 12px 13px;
  border-radius: 13px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: #f8fafc;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.ppg-method-card.is-recommended {
  background: rgba(13, 148, 136, 0.07);
  border-color: rgba(13, 148, 136, 0.25);
}

.ppg-method-head {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.ppg-method-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 7px;
  border-radius: 6px;
  font-size: 10.5px;
  font-weight: 700;
  background: rgba(15, 23, 42, 0.07);
  color: #334155;
}

.ppg-method-badge.is-primary {
  background: linear-gradient(135deg, #0d9488 0%, #10b981 100%);
  color: #ffffff;
}

.ppg-method-name {
  font-size: 13px;
  font-weight: 700;
  color: #0f172a;
}

.ppg-method-desc {
  margin: 0;
  font-size: 12px;
  line-height: 1.55;
  color: #475569;
}

.ppg-docs-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 11px 13px;
  border-radius: 13px;
  background: rgba(14, 165, 233, 0.1);
  border: 1px solid rgba(14, 165, 233, 0.28);
}

.ppg-docs-left {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  min-width: 0;
  flex: 1;
}

.ppg-docs-icon {
  color: #0284c7;
  margin-top: 1px;
  flex-shrink: 0;
}

.ppg-docs-text {
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1.5;
  color: #0369a1;
}

.ppg-docs-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 7px 13px;
  border: none;
  border-radius: 9px;
  background: linear-gradient(135deg, #0284c7 0%, #0ea5e9 100%);
  color: #ffffff;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
  flex-shrink: 0;
  box-shadow: 0 5px 14px rgba(2, 132, 199, 0.25);
  transition: filter 0.16s ease, transform 0.14s ease;
}

.ppg-docs-btn:hover {
  filter: brightness(1.06);
}

.ppg-docs-btn:active {
  transform: scale(0.97);
}

.ppg-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 14px 20px 16px;
  border-top: 1px solid rgba(15, 23, 42, 0.07);
  background: #fafcfd;
  flex-wrap: wrap;
  flex-shrink: 0;
}

.ppg-footer-quick {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.ppg-btn-primary,
.ppg-btn-secondary,
.ppg-btn-locate {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 36px;
  padding: 0 14px;
  border-radius: 10px;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.16s ease;
}

.ppg-btn-primary {
  border: none;
  background: linear-gradient(135deg, #0d9488 0%, #10b981 100%);
  color: #ffffff;
  box-shadow: 0 6px 16px rgba(13, 148, 136, 0.26);
}

.ppg-btn-primary:hover {
  filter: brightness(1.05);
}

.ppg-btn-secondary {
  border: 1px solid rgba(13, 148, 136, 0.28);
  background: rgba(13, 148, 136, 0.08);
  color: #0f766e;
}

.ppg-btn-secondary:hover:not(:disabled) {
  background: rgba(13, 148, 136, 0.14);
}

.ppg-btn-secondary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.ppg-btn-locate {
  border: 1px solid rgba(15, 23, 42, 0.12);
  background: #ffffff;
  color: #0f172a;
}

.ppg-btn-locate:hover {
  border-color: rgba(13, 148, 136, 0.35);
  color: #0f766e;
}

.ppg-fade-enter-active,
.ppg-fade-leave-active {
  transition: opacity 0.2s ease;
}

.ppg-fade-enter-from,
.ppg-fade-leave-to {
  opacity: 0;
}

@media (max-width: 640px) {
  .ppg-modal {
    border-radius: 20px;
  }

  .ppg-header {
    padding: 15px 16px 13px;
  }

  .ppg-body {
    padding: 14px 16px;
    gap: 10px;
  }

  .ppg-methods-grid {
    grid-template-columns: 1fr;
  }

  .ppg-docs-banner {
    flex-direction: column;
    align-items: stretch;
    gap: 9px;
  }

  .ppg-docs-btn {
    justify-content: center;
    height: 36px;
  }

  .ppg-footer {
    padding: 12px 16px 14px;
    flex-direction: column;
    align-items: stretch;
  }

  .ppg-footer-quick {
    display: grid;
    grid-template-columns: 1fr 1fr;
  }

  .ppg-btn-primary,
  .ppg-btn-secondary,
  .ppg-btn-locate {
    width: 100%;
    height: 38px;
  }
}

/* 深色模式适配 */
:global(html.dark) .ppg-modal {
  background: #131c26;
  border-color: rgba(148, 163, 184, 0.16);
}

:global(html.dark) .ppg-header {
  background: linear-gradient(135deg, rgba(20, 184, 166, 0.16) 0%, rgba(16, 185, 129, 0.06) 100%);
  border-bottom-color: rgba(148, 163, 184, 0.14);
}

:global(html.dark) .ppg-title,
:global(html.dark) .ppg-minimap-title,
:global(html.dark) .ppg-method-name {
  color: #f1f5f9;
}

:global(html.dark) .ppg-subtitle,
:global(html.dark) .ppg-method-desc {
  color: #94a3b8;
}

:global(html.dark) .ppg-plan-chip {
  background: rgba(45, 212, 191, 0.16);
  color: #5eead4;
}

:global(html.dark) .ppg-close-btn {
  background: rgba(30, 41, 59, 0.8);
  border-color: rgba(148, 163, 184, 0.18);
  color: #94a3b8;
}

:global(html.dark) .ppg-minimap,
:global(html.dark) .ppg-method-card {
  background: rgba(15, 23, 42, 0.56);
  border-color: rgba(148, 163, 184, 0.14);
}

:global(html.dark) .ppg-minimap-left {
  background: rgba(30, 41, 59, 0.45);
  border-color: rgba(148, 163, 184, 0.22);
}

:global(html.dark) .ppg-minimap-tag {
  color: #5eead4;
}

:global(html.dark) .ppg-map-box.is-primary {
  background: rgba(20, 184, 166, 0.16);
  border-color: #2dd4bf;
  color: #5eead4;
}

:global(html.dark) .ppg-map-box.is-secondary {
  background: rgba(56, 189, 248, 0.14);
  border-color: rgba(56, 189, 248, 0.6);
  color: #7dd3fc;
}

:global(html.dark) .ppg-method-card.is-recommended {
  background: rgba(20, 184, 166, 0.11);
  border-color: rgba(45, 212, 191, 0.26);
}

:global(html.dark) .ppg-method-badge {
  background: rgba(148, 163, 184, 0.15);
  color: #cbd5e1;
}

:global(html.dark) .ppg-docs-banner {
  background: rgba(14, 165, 233, 0.14);
  border-color: rgba(56, 189, 248, 0.3);
}

:global(html.dark) .ppg-docs-icon,
:global(html.dark) .ppg-docs-text {
  color: #7dd3fc;
}

:global(html.dark) .ppg-footer {
  background: rgba(15, 23, 42, 0.62);
  border-top-color: rgba(148, 163, 184, 0.14);
}

:global(html.dark) .ppg-btn-secondary {
  background: rgba(20, 184, 166, 0.14);
  border-color: rgba(45, 212, 191, 0.3);
  color: #5eead4;
}

:global(html.dark) .ppg-btn-locate {
  background: rgba(30, 41, 59, 0.84);
  border-color: rgba(148, 163, 184, 0.22);
  color: #e2e8f0;
}
</style>
