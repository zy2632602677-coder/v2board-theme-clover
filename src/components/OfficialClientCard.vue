<template>
  <section
    v-if="loading || platforms.length > 0"
    class="official-client-card"
    :class="{ 'is-ios-visitor': isIosVisitor }"
    aria-label="七号星球官方客户端下载"
  >
    <!-- 骨架屏加载态 -->
    <div v-if="loading && platforms.length === 0" class="occ-skeleton" aria-hidden="true">
      <div class="occ-skel-row">
        <span class="occ-skel-icon"></span>
        <div class="occ-skel-lines">
          <span class="occ-skel-line is-title"></span>
          <span class="occ-skel-line is-sub"></span>
        </div>
      </div>
      <div class="occ-skel-box"></div>
      <div class="occ-skel-pills">
        <span></span><span></span><span></span><span></span>
      </div>
    </div>

    <!-- 正常展示态 -->
    <template v-else-if="activePlatform">
      <!-- 卡片顶栏：品牌徽标 + 标题 + 版本与更新日志入口 -->
      <div class="occ-header">
        <div class="occ-title-group">
          <span class="occ-brand-badge" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="5.2" />
              <ellipse cx="12" cy="12" rx="10.2" ry="3.7" transform="rotate(-22 12 12)" />
            </svg>
          </span>
          <div class="occ-title-copy">
            <div class="occ-title-line">
              <h3 class="occ-title">{{ copy.cardTitle }}</h3>
              <span class="occ-feature-pill">{{ copy.loginReadyBadge }}</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          class="occ-meta-btn"
          @click="openDetailsModal"
        >
          <span v-if="headerVersionTag" class="occ-version-mono">{{ headerVersionTag }}</span>
          <span v-if="headerVersionTag" class="occ-meta-sep" aria-hidden="true">|</span>
          <span>{{ copy.changelogBtn }}</span>
          <span v-if="release?.force_update" class="occ-update-dot" aria-hidden="true"></span>
        </button>
      </div>

      <!-- 官方客户端专享权益提示条（仅后台开启且当前套餐符合资格时显示） -->
      <div v-if="showPerkBanner && appPerk" class="occ-perk-banner" role="status">
        <div class="occ-perk-head">
          <span class="occ-perk-title-wrap">
            <svg class="occ-perk-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
            </svg>
            <span class="occ-perk-title">{{ perkTitle }}</span>
          </span>
          <div class="occ-perk-chips">
            <span v-if="perkTrafficChip" class="occ-perk-chip">{{ perkTrafficChip }}</span>
            <span v-if="perkDeviceChip" class="occ-perk-chip is-device">{{ perkDeviceChip }}</span>
            <span v-if="perkPolicyChip" class="occ-perk-chip is-policy">{{ perkPolicyChip }}</span>
          </div>
        </div>
        <div class="occ-perk-desc">{{ perkDescription }}</div>
      </div>

      <!-- iOS 访客温和引导条 -->
      <div v-if="isIosVisitor" class="occ-ios-notice" role="note">
        <svg class="occ-ios-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
        <span>{{ copy.iosNotice }}</span>
      </div>

      <!-- 智能识别主推下载区 -->
      <div class="occ-spotlight">
        <div class="occ-spotlight-info">
          <span class="occ-os-icon-box" aria-hidden="true">
            <!-- Windows 64位 -->
            <svg v-if="activePlatform.key === 'win64'" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M3 5.55 10.35 4.5v7.1H3V5.55zm0 12.9L10.35 19.5v-7.05H3v6zm8.3 1.2L21 21v-8.55h-9.7v7.2zm0-15.3v7.25H21V3l-9.7 1.35z" />
            </svg>
            <!-- Win7 / 32位兼容 -->
            <svg v-else-if="activePlatform.key === 'win7'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="4" width="18" height="12" rx="2" />
              <path d="M8 20h8M12 16v4" />
            </svg>
            <!-- macOS -->
            <svg v-else-if="activePlatform.key === 'macos'" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.33c.67-.81 1.12-1.94 1-3.08-.96.04-2.13.64-2.82 1.45-.61.71-1.15 1.86-1 2.97 1.07.08 2.16-.54 2.82-1.34z" />
            </svg>
            <!-- Android -->
            <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.6 9.48l1.84-3.18a.5.5 0 0 0-.18-.68.5.5 0 0 0-.68.18l-1.87 3.23A11.43 11.43 0 0 0 12 8c-1.71 0-3.32.37-4.71 1.03L5.42 5.8a.5.5 0 0 0-.68-.18.5.5 0 0 0-.18.68L6.4 9.48A10.7 10.7 0 0 0 2 18h20a10.7 10.7 0 0 0-4.4-8.52zM8.5 14.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2zm7 0a1 1 0 1 1 0-2 1 1 0 0 1 0 2z" />
            </svg>
          </span>

          <div class="occ-spotlight-copy">
            <div class="occ-platform-title-row">
              <span class="occ-platform-title">{{ activePlatform.title }}</span>
              <span
                class="occ-match-tag"
                :class="{ 'is-matched': isActivePlatformMatched }"
              >
                {{ isActivePlatformMatched ? copy.detectedMatchTag : activePlatform.badge }}
              </span>
            </div>
            <div class="occ-platform-req">{{ activePlatform.requirement }}</div>
          </div>
        </div>

        <a
          class="occ-download-cta"
          :href="activePlatform.downloadUrl"
          target="_blank"
          rel="noopener noreferrer"
          @click="handleDownloadClick(activePlatform)"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          <span>{{ downloadButtonLabel }}</span>
          <span v-if="activePlatform.versionTag" class="occ-cta-ver">{{ activePlatform.versionTag }}</span>
        </a>
      </div>

      <!-- 紧凑多端胶囊切换轨道 -->
      <div
        v-if="platforms.length > 1"
        class="occ-platform-track"
        role="tablist"
        :aria-label="copy.switchPlatformAria"
        :style="{ '--plat-count': platforms.length }"
      >
        <button
          v-for="item in platforms"
          :key="item.key"
          type="button"
          role="tab"
          :aria-selected="activePlatform.key === item.key"
          class="occ-platform-tab"
          :class="{ 'is-active': activePlatform.key === item.key }"
          @click="selectPlatform(item.key)"
        >
          <span class="occ-tab-icon" aria-hidden="true">
            <svg v-if="item.key === 'win64'" width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
              <path d="M3 5.55 10.35 4.5v7.1H3V5.55zm0 12.9L10.35 19.5v-7.05H3v6zm8.3 1.2L21 21v-8.55h-9.7v7.2zm0-15.3v7.25H21V3l-9.7 1.35z" />
            </svg>
            <svg v-else-if="item.key === 'win7'" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="4" width="18" height="12" rx="2" />
              <path d="M8 20h8M12 16v4" />
            </svg>
            <svg v-else-if="item.key === 'macos'" width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.33c.67-.81 1.12-1.94 1-3.08-.96.04-2.13.64-2.82 1.45-.61.71-1.15 1.86-1 2.97 1.07.08 2.16-.54 2.82-1.34z" />
            </svg>
            <svg v-else width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.6 9.48l1.84-3.18a.5.5 0 0 0-.18-.68.5.5 0 0 0-.68.18l-1.87 3.23A11.43 11.43 0 0 0 12 8c-1.71 0-3.32.37-4.71 1.03L5.42 5.8a.5.5 0 0 0-.68-.18.5.5 0 0 0-.18.68L6.4 9.48A10.7 10.7 0 0 0 2 18h20a10.7 10.7 0 0 0-4.4-8.52zM8.5 14.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2zm7 0a1 1 0 1 1 0-2 1 1 0 0 1 0 2z" />
            </svg>
          </span>
          <span class="occ-tab-text-desktop">{{ item.shortLabel }}</span>
          <span class="occ-tab-text-mobile">{{ item.mobileLabel }}</span>
        </button>
      </div>
    </template>

    <!-- 更新日志与 SHA-256 校验弹窗（桌面端） -->
    <DesktopModal
      v-if="!isMobileViewport"
      :show="showDetailsModal"
      :title="copy.modalTitle"
      :width="540"
      @update:show="showDetailsModal = $event"
      @close="showDetailsModal = false"
    >
      <div class="occ-modal-body">
        <div v-if="release?.force_update" class="occ-force-banner">
          <span class="occ-force-badge">{{ copy.forceUpdateBadge }}</span>
          <span>{{ copy.forceUpdateDesc }}</span>
        </div>

        <div class="occ-modal-section">
          <div class="occ-modal-section-head">
            <span>{{ copy.releaseNotesHeading }}</span>
            <span v-if="headerVersionTag" class="occ-version-mono">{{ headerVersionTag }}</span>
          </div>
          <div v-if="releaseNoteLines.length > 0" class="occ-notes-box">
            <p v-for="(line, idx) in releaseNoteLines" :key="idx" class="occ-note-line">{{ line }}</p>
          </div>
          <div v-else class="occ-notes-empty">{{ copy.noReleaseNotes }}</div>
        </div>

        <div class="occ-modal-section">
          <div class="occ-modal-section-head">
            <span>{{ copy.guideAndShaHeading }}</span>
          </div>
          <div class="occ-sha-list">
            <div v-for="item in platforms" :key="item.key" class="occ-sha-card">
              <div class="occ-sha-top">
                <div class="occ-sha-title-wrap">
                  <span class="occ-sha-title">{{ item.title }}</span>
                  <span v-if="item.versionTag" class="occ-version-mono">{{ item.versionTag }}</span>
                </div>
                <div class="occ-sha-actions">
                  <button
                    v-if="item.sha256"
                    type="button"
                    class="occ-sha-copy-btn"
                    @click="copySha256(item)"
                  >
                    {{ copiedShaKey === item.key ? copy.copied : copy.copySha }}
                  </button>
                  <a
                    class="occ-sha-down-link"
                    :href="item.downloadUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {{ copy.directDownload }}
                  </a>
                </div>
              </div>
              <p class="occ-sha-guide">{{ item.guide }}</p>
              <code v-if="item.sha256" class="occ-sha-code">SHA256: {{ item.sha256 }}</code>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="occ-modal-footer">
          <AppButton variant="primary" size="md" @click="showDetailsModal = false">
            {{ copy.gotIt }}
          </AppButton>
        </div>
      </template>
    </DesktopModal>

    <!-- 更新日志与 SHA-256 校验抽屉（移动端） -->
    <MobileSheet
      v-else
      :show="showDetailsModal"
      :title="copy.modalTitle"
      @update:show="showDetailsModal = $event"
      @close="showDetailsModal = false"
    >
      <div class="occ-modal-body is-mobile">
        <div v-if="release?.force_update" class="occ-force-banner">
          <span class="occ-force-badge">{{ copy.forceUpdateBadge }}</span>
          <span>{{ copy.forceUpdateDesc }}</span>
        </div>

        <div class="occ-modal-section">
          <div class="occ-modal-section-head">
            <span>{{ copy.releaseNotesHeading }}</span>
            <span v-if="headerVersionTag" class="occ-version-mono">{{ headerVersionTag }}</span>
          </div>
          <div v-if="releaseNoteLines.length > 0" class="occ-notes-box">
            <p v-for="(line, idx) in releaseNoteLines" :key="idx" class="occ-note-line">{{ line }}</p>
          </div>
          <div v-else class="occ-notes-empty">{{ copy.noReleaseNotes }}</div>
        </div>

        <div class="occ-modal-section">
          <div class="occ-modal-section-head">
            <span>{{ copy.guideAndShaHeading }}</span>
          </div>
          <div class="occ-sha-list">
            <div v-for="item in platforms" :key="item.key" class="occ-sha-card">
              <div class="occ-sha-top">
                <div class="occ-sha-title-wrap">
                  <span class="occ-sha-title">{{ item.title }}</span>
                  <span v-if="item.versionTag" class="occ-version-mono">{{ item.versionTag }}</span>
                </div>
                <button
                  v-if="item.sha256"
                  type="button"
                  class="occ-sha-copy-btn"
                  @click="copySha256(item)"
                >
                  {{ copiedShaKey === item.key ? copy.copied : copy.copySha }}
                </button>
              </div>
              <p class="occ-sha-guide">{{ item.guide }}</p>
              <code v-if="item.sha256" class="occ-sha-code">SHA256: {{ item.sha256 }}</code>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="occ-modal-footer is-mobile">
          <AppButton variant="primary" size="md" block @click="showDetailsModal = false">
            {{ copy.gotIt }}
          </AppButton>
        </div>
      </template>
    </MobileSheet>
  </section>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import type { AppReleaseInfo, AppPerkInfo } from '@/api/client'
import {
  buildReleasePlatformList,
  type VisitorPlatform,
  type ReleasePlatformKey,
  type ReleasePlatformItem
} from '@/utils/clientPlatform'
import { copyText } from '@/utils/clipboard'
import { useMessage } from '@/composables/useToast'
import { useGlobalI18n } from '@/i18n'
import DesktopModal from '@/components/DesktopModal.vue'
import MobileSheet from '@/components/MobileSheet.vue'
import AppButton from '@/components/ui/AppButton.vue'

interface Props {
  release: AppReleaseInfo | null
  loading?: boolean
  detectedPlatform?: VisitorPlatform
  appPerk?: AppPerkInfo | null
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  detectedPlatform: 'win64',
  appPerk: null
})

const message = useMessage()
const { currentLocale } = useGlobalI18n()

const selectedKey = ref<ReleasePlatformKey | null>(null)
const userManuallySelected = ref(false)
const showDetailsModal = ref(false)
const copiedShaKey = ref<string>('')
const isMobileViewport = ref(typeof window !== 'undefined' ? window.innerWidth <= 768 : false)

const handleResize = () => {
  isMobileViewport.value = window.innerWidth <= 768
}

onMounted(() => {
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})

const isEn = computed(() => currentLocale.value === 'en-US')

const copy = computed(() =>
  isEn.value
    ? {
        cardTitle: 'Seven Planet Official Client',
        loginReadyBadge: 'Sign in & Connect',
        changelogBtn: 'Notes & Checksum',
        iosNotice: 'iOS official client is in preparation. Use the Subscription Links card to import into Shadowrocket or Stash, or download desktop/Android builds below.',
        detectedMatchTag: 'Recommended for You',
        downloadNow: 'Download',
        mobileDownloadPrefix: 'Download',
        switchPlatformAria: 'Switch official client platform',
        modalTitle: 'Release Notes & SHA-256 Verification',
        forceUpdateBadge: 'Recommended Update',
        forceUpdateDesc: 'This release includes important improvements. Please upgrade soon.',
        releaseNotesHeading: 'Release Notes',
        noReleaseNotes: 'No release notes published for this version yet.',
        guideAndShaHeading: 'Platform Selection & SHA-256 Integrity',
        copySha: 'Copy SHA-256',
        copied: 'Copied',
        directDownload: 'Download',
        gotIt: 'Got It',
        shaCopiedToast: 'SHA-256 checksum copied',
        copyFailedToast: 'Copy failed, please copy manually'
      }
    : {
        cardTitle: '七号星球官方客户端',
        loginReadyBadge: '免导订阅 · 登录即用',
        changelogBtn: '日志与校验',
        iosNotice: 'iOS 官方端筹备中：手机端请优先使用「订阅链接」卡片一键导入 Shadowrocket / Stash；下方可为电脑或安卓设备下载官方客户端。',
        detectedMatchTag: '当前设备推荐',
        downloadNow: '立即下载',
        mobileDownloadPrefix: '一键下载',
        switchPlatformAria: '切换官方客户端平台',
        modalTitle: '更新日志与安装包校验',
        forceUpdateBadge: '重要更新',
        forceUpdateDesc: '本次版本包含重要体验与兼容性更新，建议及时升级。',
        releaseNotesHeading: '版本更新说明',
        noReleaseNotes: '当前版本暂未填写更新日志。',
        guideAndShaHeading: '选包指南与 SHA-256 校验',
        copySha: '复制 SHA-256',
        copied: '已复制',
        directDownload: '下载',
        gotIt: '我知道了',
        shaCopiedToast: '已复制 SHA-256 校验值',
        copyFailedToast: '复制失败，请手动复制'
      }
)

const isIosVisitor = computed(() => props.detectedPlatform === 'ios')

const formatPerkBytes = (bytes: number): string => {
  const n = Number(bytes || 0)
  if (!Number.isFinite(n) || n <= 0) return '0 GB'
  const gb = n / 1073741824
  if (gb >= 1024) return `${(gb / 1024).toFixed(2)} TB`
  if (gb >= 1) return `${Number.isInteger(gb) ? gb : gb.toFixed(gb >= 10 ? 1 : 2)} GB`
  return `${Math.max(1, Math.round(n / 1048576))} MB`
}

const showPerkBanner = computed(() => {
  const perk = props.appPerk
  if (!perk || !perk.active) return false
  if (perk.web_banner_enabled === false) return false
  return Number(perk.bonus_enable || 0) > 0 || Boolean(perk.device_boosted)
})

const perkTitle = computed(() => {
  const raw = String(props.appPerk?.title || '').trim()
  if (raw) return raw
  return isEn.value ? 'Official Client Exclusive Perks' : '官方客户端专享权益'
})

const perkTrafficChip = computed(() => {
  const perk = props.appPerk
  if (!perk || Number(perk.bonus_enable || 0) <= 0) return ''
  const enable = Number(perk.bonus_enable)
  const used = Math.max(0, Number(perk.bonus_used || 0))
  const remaining = Math.max(0, Number(perk.bonus_remaining ?? enable - used))
  if (used > 0) {
    return isEn.value
      ? `Bonus left ${formatPerkBytes(remaining)} / ${formatPerkBytes(enable)}`
      : `专享剩余 ${formatPerkBytes(remaining)} / ${formatPerkBytes(enable)}`
  }
  return isEn.value
    ? `+${formatPerkBytes(enable)} App-Only Data`
    : `+${formatPerkBytes(enable)} 客户端专享流量`
})

const perkDeviceChip = computed(() => {
  const perk = props.appPerk
  if (!perk || !perk.device_boosted) return ''
  const limit = Number(perk.app_device_limit || 0)
  const base = Number(perk.base_device_limit || 0)
  if (limit <= 0) {
    return isEn.value ? 'Unlimited Devices' : '专享不限设备'
  }
  if (base > 0 && limit > base) {
    return isEn.value
      ? `${limit} Devices (+${limit - base})`
      : `专享 ${limit} 台 (+${limit - base})`
  }
  return isEn.value ? `${limit} Devices` : `专享 ${limit} 台设备`
})

const perkPolicyChip = computed(() => {
  const perk = props.appPerk
  if (!perk || !perk.active) return ''
  const policy = String(perk.grant_policy || 'follow_reset')
  if (policy === 'single_reset_cycle') {
    return isEn.value ? 'Current Cycle Only' : '仅本重置周期有效'
  }
  if (policy === 'campaign_once') {
    return isEn.value ? 'Once Per Campaign' : '活动期一次发放'
  }
  return isEn.value ? 'Resets Monthly' : '随套餐每月重置'
})

const formatPerkEndDate = (ts?: number | null): string => {
  const n = Number(ts || 0)
  if (!Number.isFinite(n) || n <= 0) return ''
  const d = new Date(n * 1000)
  const pad = (v: number) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const perkDescription = computed(() => {
  const custom = String(props.appPerk?.web_banner_text || '').trim()
  const endDate = formatPerkEndDate(props.appPerk?.campaign_end_at)
  const endSuffix = endDate
    ? isEn.value
      ? ` · Ends ${endDate}`
      : ` · 活动截止 ${endDate}`
    : ''
  if (custom) return `${custom}${endSuffix}`
  const policy = String(props.appPerk?.grant_policy || 'follow_reset')
  const policyDesc =
    policy === 'single_reset_cycle'
      ? isEn.value
        ? 'Valid for the current monthly reset cycle; paid reset packs do not affect this perk.'
        : '仅在当前月度重置周期有效，付费重置包不影响专享额度。'
      : policy === 'campaign_once'
        ? isEn.value
          ? 'Granted once for this campaign and shared across resets until used up.'
          : '本期活动固定发放一次，不随月度重置刷新。'
        : isEn.value
          ? 'Automatically refreshes on each scheduled monthly plan reset (excludes paid reset packs).'
          : '随套餐每月定时重置自动刷新，付费流量重置包不计入。'
  return isEn.value
    ? `Sign in with the Seven Planet official client to unlock exclusive bonus data & device limit. ${policyDesc}${endSuffix}`
    : `下载登录七号星球官方客户端自动激活专享额度，按剩余比例与主套餐同步抵扣（通用订阅链接不可用）。${policyDesc}${endSuffix}`
})

const platforms = computed<ReleasePlatformItem[]>(() =>
  buildReleasePlatformList(props.release, currentLocale.value)
)

const resolveDefaultPlatformKey = (): ReleasePlatformKey | null => {
  const list = platforms.value
  if (list.length === 0) return null
  if (props.detectedPlatform !== 'ios') {
    const matched = list.find((item) => item.key === props.detectedPlatform)
    if (matched) return matched.key
  }
  return list[0].key
}

watch(
  [() => props.detectedPlatform, platforms],
  () => {
    const list = platforms.value
    if (list.length === 0) {
      selectedKey.value = null
      return
    }
    const currentStillValid = selectedKey.value && list.some((i) => i.key === selectedKey.value)
    if (!userManuallySelected.value || !currentStillValid) {
      selectedKey.value = resolveDefaultPlatformKey()
    }
  },
  { immediate: true }
)

const activePlatform = computed<ReleasePlatformItem | null>(() => {
  const list = platforms.value
  if (list.length === 0) return null
  return list.find((item) => item.key === selectedKey.value) || list[0]
})

const isActivePlatformMatched = computed(() => {
  if (!activePlatform.value || props.detectedPlatform === 'ios') return false
  return activePlatform.value.key === props.detectedPlatform
})

const headerVersionTag = computed(() => {
  return activePlatform.value?.versionTag || platforms.value[0]?.versionTag || ''
})

const downloadButtonLabel = computed(() => {
  if (!activePlatform.value) return copy.value.downloadNow
  if (isMobileViewport.value) {
    return `${copy.value.mobileDownloadPrefix} ${activePlatform.value.mobileLabel}`
  }
  return copy.value.downloadNow
})

const releaseNoteLines = computed(() => {
  const raw = String(props.release?.release_notes || '').trim()
  if (!raw) return []
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
})

const selectPlatform = (key: ReleasePlatformKey) => {
  userManuallySelected.value = true
  selectedKey.value = key
}

const openDetailsModal = () => {
  showDetailsModal.value = true
}

const handleDownloadClick = (item: ReleasePlatformItem) => {
  message.info(
    isEn.value
      ? `Starting download: ${item.title} ${item.versionTag}`
      : `开始下载 ${item.title} ${item.versionTag}`
  )
}

const copySha256 = async (item: ReleasePlatformItem) => {
  if (!item.sha256) return
  const ok = await copyText(item.sha256)
  if (ok) {
    copiedShaKey.value = item.key
    message.success(copy.value.shaCopiedToast)
    setTimeout(() => {
      if (copiedShaKey.value === item.key) {
        copiedShaKey.value = ''
      }
    }, 2000)
  } else {
    message.error(copy.value.copyFailedToast)
  }
}
</script>

<style scoped>
.official-client-card {
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.06);
  border-radius: 22px;
  padding: 18px 20px;
  box-shadow:
    0 2px 12px rgba(15, 23, 42, 0.04),
    0 1px 3px rgba(15, 23, 42, 0.03);
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  box-sizing: border-box;
}

/* 顶栏 */
.occ-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.occ-title-group {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  flex: 1 1 auto;
}

.occ-brand-badge {
  width: 34px;
  height: 34px;
  border-radius: 11px;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, rgba(13, 148, 136, 0.14), rgba(16, 185, 129, 0.12));
  border: 1px solid rgba(13, 148, 136, 0.22);
  color: #0f766e;
}

.occ-title-copy {
  min-width: 0;
}

.occ-title-line {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
}

.occ-title {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
  letter-spacing: -0.015em;
  line-height: 1.3;
  white-space: nowrap;
}

.occ-feature-pill {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  background: rgba(13, 148, 136, 0.1);
  color: #0f766e;
  white-space: nowrap;
}

.occ-meta-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: 9px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: #f5f8f9;
  color: #475569;
  font-size: 11.5px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition: background 0.16s ease, border-color 0.16s ease, color 0.16s ease;
}

.occ-meta-btn:hover {
  background: #edf4f4;
  border-color: rgba(13, 148, 136, 0.26);
  color: #0f766e;
}

.occ-version-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  color: #0f766e;
}

.occ-meta-sep {
  opacity: 0.35;
}

.occ-update-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #d97706;
  flex-shrink: 0;
}

/* 官方客户端专享权益提示条 */
.occ-perk-banner {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 10px 12px;
  border-radius: 13px;
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.11) 0%, rgba(13, 148, 136, 0.06) 100%);
  border: 1px solid rgba(16, 185, 129, 0.28);
}

.occ-perk-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px 10px;
}

.occ-perk-title-wrap {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #047857;
  font-size: 12.5px;
  font-weight: 700;
  line-height: 1.3;
}

.occ-perk-icon {
  flex-shrink: 0;
  color: #059669;
}

.occ-perk-chips {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.occ-perk-chip {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(5, 150, 105, 0.14);
  color: #047857;
  font-size: 11px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.occ-perk-chip.is-device {
  background: rgba(13, 148, 136, 0.14);
  color: #0f766e;
}

.occ-perk-chip.is-policy {
  background: rgba(15, 23, 42, 0.07);
  color: #334155;
}

.occ-perk-desc {
  font-size: 11.5px;
  line-height: 1.45;
  color: #475569;
}

/* iOS 提示条 */
.occ-ios-notice {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 9px 11px;
  border-radius: 12px;
  background: rgba(245, 158, 11, 0.1);
  border: 1px solid rgba(245, 158, 11, 0.26);
  color: #b45309;
  font-size: 12px;
  line-height: 1.45;
}

.occ-ios-icon {
  flex-shrink: 0;
  margin-top: 2px;
}

/* 智能推荐 Spotlight 区 */
.occ-spotlight {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 13px 14px;
  border-radius: 16px;
  background: linear-gradient(135deg, rgba(13, 148, 136, 0.075) 0%, rgba(16, 185, 129, 0.045) 100%);
  border: 1px solid rgba(13, 148, 136, 0.2);
}

.occ-spotlight-info {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
  flex: 1;
}

.occ-os-icon-box {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.07);
  color: #0f766e;
  box-shadow: 0 3px 10px rgba(13, 148, 136, 0.09);
}

.occ-spotlight-copy {
  min-width: 0;
  flex: 1;
}

.occ-platform-title-row {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.occ-platform-title {
  font-size: 13.5px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.3;
}

.occ-match-tag {
  display: inline-flex;
  align-items: center;
  padding: 1px 6px;
  border-radius: 6px;
  font-size: 10.5px;
  font-weight: 600;
  background: #ffffff;
  color: #64748b;
  border: 1px solid rgba(15, 23, 42, 0.08);
  white-space: nowrap;
}

.occ-match-tag.is-matched {
  background: #0d9488;
  border-color: #0d9488;
  color: #ffffff;
}

.occ-platform-req {
  margin-top: 3px;
  font-size: 11.5px;
  color: #64748b;
  line-height: 1.35;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.occ-download-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 38px;
  padding: 0 15px;
  border-radius: 999px;
  background: linear-gradient(135deg, #0d9488 0%, #10b981 100%);
  color: #ffffff;
  font-size: 12.5px;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
  flex-shrink: 0;
  box-shadow: 0 6px 16px -4px rgba(13, 148, 136, 0.36);
  transition: transform 0.14s ease, filter 0.16s ease;
  -webkit-tap-highlight-color: transparent;
}

.occ-download-cta:hover {
  filter: brightness(1.04);
  color: #ffffff;
}

.occ-download-cta:active {
  transform: scale(0.975);
}

.occ-cta-ver {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11px;
  opacity: 0.92;
}

/* 四端平台凹槽切换轨道 */
.occ-platform-track {
  display: grid;
  grid-template-columns: repeat(var(--plat-count, 4), minmax(0, 1fr));
  gap: 4px;
  padding: 4px;
  border-radius: 13px;
  background: #eef2f5;
  box-shadow: inset 0 1px 2px rgba(15, 23, 42, 0.04);
}

.occ-platform-tab {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  min-height: 34px;
  padding: 5px 6px;
  border: none;
  border-radius: 9px;
  background: transparent;
  color: #64748b;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  min-width: 0;
  transition: background 0.18s ease, color 0.18s ease, box-shadow 0.18s ease;
  -webkit-tap-highlight-color: transparent;
}

.occ-platform-tab:hover:not(.is-active) {
  color: #334155;
}

.occ-platform-tab.is-active {
  background: #ffffff;
  color: #0f766e;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.07);
}

.occ-tab-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.occ-tab-text-desktop,
.occ-tab-text-mobile {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.occ-tab-text-mobile {
  display: none;
}

/* 骨架屏 */
.occ-skeleton {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.occ-skel-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.occ-skel-icon {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: rgba(148, 163, 184, 0.18);
}

.occ-skel-lines {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
}

.occ-skel-line {
  display: block;
  height: 12px;
  border-radius: 6px;
  background: rgba(148, 163, 184, 0.18);
}

.occ-skel-line.is-title {
  width: 46%;
}

.occ-skel-line.is-sub {
  width: 30%;
  height: 10px;
}

.occ-skel-box {
  height: 66px;
  border-radius: 14px;
  background: rgba(148, 163, 184, 0.14);
}

.occ-skel-pills {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
}

.occ-skel-pills span {
  height: 32px;
  border-radius: 9px;
  background: rgba(148, 163, 184, 0.14);
}

/* 更新日志与 SHA-256 弹窗内容 */
.occ-modal-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 2px 0;
}

.occ-force-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  padding: 10px 12px;
  border-radius: 12px;
  background: rgba(245, 158, 11, 0.1);
  border: 1px solid rgba(245, 158, 11, 0.25);
  color: #b45309;
  font-size: 12.5px;
}

.occ-force-badge {
  padding: 2px 8px;
  border-radius: 999px;
  background: #d97706;
  color: #ffffff;
  font-size: 11px;
  font-weight: 600;
}

.occ-modal-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.occ-modal-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  font-weight: 700;
  color: #0f172a;
}

.occ-notes-box {
  padding: 12px 14px;
  border-radius: 12px;
  background: #f5f8f9;
  border: 1px solid rgba(15, 23, 42, 0.07);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.occ-note-line {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.55;
  color: #334155;
  word-break: break-word;
}

.occ-notes-empty {
  padding: 12px 14px;
  border-radius: 12px;
  background: #f5f8f9;
  color: #64748b;
  font-size: 12.5px;
}

.occ-sha-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.occ-sha-card {
  padding: 11px 13px;
  border-radius: 12px;
  background: #f5f8f9;
  border: 1px solid rgba(15, 23, 42, 0.07);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.occ-sha-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.occ-sha-title-wrap {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
}

.occ-sha-title {
  font-size: 13px;
  font-weight: 700;
  color: #0f172a;
}

.occ-sha-actions {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.occ-sha-copy-btn,
.occ-sha-down-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 26px;
  padding: 0 9px;
  border-radius: 7px;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;
  transition: opacity 0.16s ease;
}

.occ-sha-copy-btn {
  border: 1px solid rgba(13, 148, 136, 0.26);
  background: rgba(13, 148, 136, 0.1);
  color: #0f766e;
}

.occ-sha-down-link {
  border: 1px solid rgba(15, 23, 42, 0.1);
  background: #ffffff;
  color: #334155;
}

.occ-sha-guide {
  margin: 0;
  font-size: 12px;
  line-height: 1.45;
  color: #64748b;
}

.occ-sha-code {
  display: block;
  padding: 6px 8px;
  border-radius: 8px;
  background: #eaf0f3;
  color: #334155;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11px;
  word-break: break-all;
}

.occ-modal-footer {
  display: flex;
  justify-content: flex-end;
  width: 100%;
}

/* 移动端响应式优化 */
@media (max-width: 768px) {
  .official-client-card {
    padding: 14px;
    border-radius: 18px;
    gap: 11px;
    border-color: rgba(13, 148, 136, 0.2);
    box-shadow: 0 4px 16px rgba(15, 23, 42, 0.05);
  }

  .occ-header {
    align-items: flex-start;
    gap: 8px;
  }

  .occ-brand-badge {
    width: 32px;
    height: 32px;
    border-radius: 10px;
  }

  .occ-title {
    font-size: 14.5px;
  }

  .occ-meta-btn {
    padding: 4px 9px;
    font-size: 11px;
  }

  .occ-spotlight {
    flex-direction: column;
    align-items: stretch;
    gap: 11px;
    padding: 12px;
  }

  .occ-platform-req {
    white-space: normal;
  }

  .occ-download-cta {
    width: 100%;
    height: 42px;
    font-size: 13px;
  }

  .occ-platform-tab {
    min-height: 36px;
    padding: 5px 4px;
    gap: 4px;
    font-size: 11.5px;
  }

  .occ-tab-text-desktop {
    display: none;
  }

  .occ-tab-text-mobile {
    display: inline;
  }
}

/* 深色模式适配 */
:global(html.dark) .official-client-card {
  background: rgba(18, 25, 36, 0.92);
  border-color: rgba(148, 163, 184, 0.15);
  box-shadow: 0 6px 22px rgba(0, 0, 0, 0.28);
}

:global(html.dark) .occ-brand-badge {
  background: rgba(20, 184, 166, 0.16);
  border-color: rgba(45, 212, 191, 0.26);
  color: #5eead4;
}

:global(html.dark) .occ-title,
:global(html.dark) .occ-platform-title,
:global(html.dark) .occ-modal-section-head,
:global(html.dark) .occ-sha-title {
  color: #f1f5f9;
}

:global(html.dark) .occ-feature-pill {
  background: rgba(20, 184, 166, 0.18);
  color: #5eead4;
}

:global(html.dark) .occ-meta-btn {
  background: rgba(30, 41, 59, 0.72);
  border-color: rgba(148, 163, 184, 0.18);
  color: #cbd5e1;
}

:global(html.dark) .occ-meta-btn:hover {
  border-color: rgba(45, 212, 191, 0.34);
  color: #5eead4;
}

:global(html.dark) .occ-version-mono {
  color: #5eead4;
}

:global(html.dark) .occ-perk-banner {
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.16) 0%, rgba(20, 184, 166, 0.09) 100%);
  border-color: rgba(52, 211, 153, 0.3);
}

:global(html.dark) .occ-perk-title-wrap,
:global(html.dark) .occ-perk-icon {
  color: #6ee7b7;
}

:global(html.dark) .occ-perk-chip {
  background: rgba(52, 211, 153, 0.2);
  color: #6ee7b7;
}

:global(html.dark) .occ-perk-chip.is-device {
  background: rgba(45, 212, 191, 0.2);
  color: #5eead4;
}

:global(html.dark) .occ-perk-chip.is-policy {
  background: rgba(148, 163, 184, 0.18);
  color: #e2e8f0;
}

:global(html.dark) .occ-perk-desc {
  color: #cbd5e1;
}

:global(html.dark) .occ-ios-notice,
:global(html.dark) .occ-force-banner {
  background: rgba(245, 158, 11, 0.14);
  border-color: rgba(251, 191, 36, 0.28);
  color: #fcd34d;
}

:global(html.dark) .occ-spotlight {
  background: linear-gradient(135deg, rgba(20, 184, 166, 0.15) 0%, rgba(52, 211, 153, 0.08) 100%);
  border-color: rgba(45, 212, 191, 0.24);
}

:global(html.dark) .occ-os-icon-box {
  background: rgba(15, 23, 35, 0.9);
  border-color: rgba(148, 163, 184, 0.18);
  color: #5eead4;
}

:global(html.dark) .occ-match-tag {
  background: rgba(15, 23, 35, 0.78);
  border-color: rgba(148, 163, 184, 0.2);
  color: #94a3b8;
}

:global(html.dark) .occ-match-tag.is-matched {
  background: #0d9488;
  border-color: #14b8a6;
  color: #ffffff;
}

:global(html.dark) .occ-platform-req,
:global(html.dark) .occ-sha-guide,
:global(html.dark) .occ-notes-empty {
  color: #94a3b8;
}

:global(html.dark) .occ-platform-track {
  background: rgba(11, 17, 26, 0.85);
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.35);
}

:global(html.dark) .occ-platform-tab {
  color: #94a3b8;
}

:global(html.dark) .occ-platform-tab:hover:not(.is-active) {
  color: #e2e8f0;
}

:global(html.dark) .occ-platform-tab.is-active {
  background: rgba(30, 41, 59, 0.96);
  color: #5eead4;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.32);
}

:global(html.dark) .occ-notes-box,
:global(html.dark) .occ-sha-card {
  background: rgba(30, 41, 59, 0.56);
  border-color: rgba(148, 163, 184, 0.15);
}

:global(html.dark) .occ-note-line {
  color: #cbd5e1;
}

:global(html.dark) .occ-sha-copy-btn {
  background: rgba(20, 184, 166, 0.18);
  border-color: rgba(45, 212, 191, 0.3);
  color: #5eead4;
}

:global(html.dark) .occ-sha-down-link {
  background: rgba(15, 23, 35, 0.8);
  border-color: rgba(148, 163, 184, 0.2);
  color: #e2e8f0;
}

:global(html.dark) .occ-sha-code {
  background: rgba(11, 17, 26, 0.85);
  color: #cbd5e1;
}
</style>
