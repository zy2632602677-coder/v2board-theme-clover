<template>
  <section
    v-if="loading || platforms.length > 0"
    class="official-client-card"
    :class="{ 'is-ios-visitor': isIosVisitor, 'is-compact': compact }"
    aria-label="七号星球官方客户端下载"
  >
    <!-- 骨架屏加载态 -->
    <div v-if="loading && !release" class="occ-skeleton" aria-hidden="true">
      <div class="occ-skel-row">
        <span class="occ-skel-icon"></span>
        <div class="occ-skel-lines">
          <span class="occ-skel-line is-title"></span>
          <span class="occ-skel-line is-sub"></span>
        </div>
      </div>
      <div class="occ-skel-box"></div>
      <div class="occ-skel-pills">
        <span></span><span></span><span></span><span></span><span></span>
      </div>
    </div>

    <!-- 正常展示态 -->
    <template v-else-if="activePlatform">
      <!-- 卡片顶栏：品牌徽标 + 标题 + 版本与更新日志入口 -->
      <div class="occ-header">
        <div class="occ-title-group">
          <span class="occ-brand-badge" aria-hidden="true">
            <img src="/brand/planet7-app-icon.png?v=6" alt="" class="occ-brand-img" />
          </span>
          <div class="occ-title-copy">
            <div class="occ-title-line">
              <span v-if="stepBadge" class="occ-step-badge">{{ stepBadge }}</span>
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

      <!-- iOS App Store Nextin 非国区 ID 与正版提示条 -->
      <div v-if="activePlatform.key === 'ios'" class="occ-ios-notice" role="note">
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
          <span class="occ-os-icon-box" :class="{ 'is-app-icon': activePlatform.key === 'ios' }" aria-hidden="true">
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
            <!-- iOS Nextin 官方图标 -->
            <img
              v-else-if="activePlatform.key === 'ios'"
              :src="activePlatform.iconUrl || '/icons/clients/nextin.jpg'"
              alt="Nextin"
              class="occ-app-store-icon"
            />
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
          @click="handleDownloadClick($event, activePlatform)"
        >
          <svg v-if="activePlatform.isAppStore" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            <polyline points="15 3 21 3 21 9" />
            <line x1="10" y1="14" x2="21" y2="3" />
          </svg>
          <svg v-else width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          <span>{{ downloadButtonLabel }}</span>
          <span v-if="activePlatform.versionTag" class="occ-cta-ver">{{ activePlatform.versionTag }}</span>
        </a>
      </div>

      <!-- 校园网/受限网络环境自动兼容提示（桌面端与安卓官方客户端显示） -->
      <div v-if="activePlatform.key !== 'ios'" class="occ-campus-notice" role="note">
        <svg class="occ-campus-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
        <span>{{ copy.campusNetNotice }}</span>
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
            <svg v-else-if="item.key === 'ios'" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="6" y="2" width="12" height="20" rx="2.5" />
              <line x1="11" y1="18" x2="13" y2="18" />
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
                    @click="handleDownloadClick($event, item)"
                  >
                    {{ item.isAppStore ? copy.openAppStoreShort : copy.directDownload }}
                  </a>
                </div>
              </div>
              <p class="occ-sha-guide">{{ item.guide }}</p>
              <code v-if="item.sha256" class="occ-sha-code">SHA256: {{ item.sha256 }}</code>
              <code v-else-if="item.appStoreId" class="occ-sha-code">App Store ID: {{ item.appStoreId }} · Developer: {{ item.developer }}</code>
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
                    v-else-if="item.isAppStore"
                    class="occ-sha-down-link"
                    :href="item.downloadUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    @click="handleDownloadClick($event, item)"
                  >
                    {{ copy.openAppStoreShort }}
                  </a>
                </div>
              </div>
              <p class="occ-sha-guide">{{ item.guide }}</p>
              <code v-if="item.sha256" class="occ-sha-code">SHA256: {{ item.sha256 }}</code>
              <code v-else-if="item.appStoreId" class="occ-sha-code">App Store ID: {{ item.appStoreId }} · Developer: {{ item.developer }}</code>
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

    <!-- iOS App Store Nextin 非国区 Apple ID 与正版防伪跳转确认弹窗（桌面端） -->
    <DesktopModal
      v-if="!isMobileViewport"
      :show="showAppStoreConfirmModal"
      :title="copy.appStoreModalTitle"
      :width="480"
      @update:show="showAppStoreConfirmModal = $event"
      @close="closeAppStoreConfirmModal"
    >
      <div v-if="pendingAppStoreItem" class="occ-appstore-body">
        <div class="occ-appstore-identity">
          <img
            :src="pendingAppStoreItem.iconUrl || '/icons/clients/nextin.jpg'"
            alt="Nextin"
            class="occ-appstore-logo"
          />
          <div class="occ-appstore-id-copy">
            <div class="occ-appstore-name-row">
              <strong class="occ-appstore-name">Nextin</strong>
              <span class="occ-appstore-verified-pill">{{ copy.appStoreVerifiedBadge }}</span>
            </div>
            <div class="occ-appstore-dev">
              {{ copy.appStoreDeveloperLabel }}：{{ pendingAppStoreItem.developer }} · ID: {{ pendingAppStoreItem.appStoreId }}
            </div>
          </div>
        </div>

        <div class="occ-appleid-alert" role="alert">
          <div class="occ-appleid-alert-title">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
            <span>{{ copy.nonCnAlertTitle }}</span>
          </div>
          <p class="occ-appleid-alert-line">{{ copy.nonCnAlertLine1 }}</p>
          <p class="occ-appleid-alert-line">{{ copy.nonCnAlertLine2 }}</p>
        </div>

        <div class="occ-verify-box">
          <div class="occ-verify-head">{{ copy.antiPiracyTitle }}</div>
          <div class="occ-verify-row">
            <span class="occ-verify-label">{{ copy.verifyAppNameLabel }}</span>
            <strong class="occ-verify-val">Nextin</strong>
          </div>
          <div class="occ-verify-row">
            <span class="occ-verify-label">{{ copy.appStoreDeveloperLabel }}</span>
            <strong class="occ-verify-val">{{ pendingAppStoreItem.developer }}</strong>
          </div>
          <div class="occ-verify-row">
            <span class="occ-verify-label">{{ copy.verifyIdPriceLabel }}</span>
            <strong class="occ-verify-val">id{{ pendingAppStoreItem.appStoreId }} · {{ copy.verifyFreePrice }}</strong>
          </div>
          <p class="occ-verify-tip">{{ copy.antiPiracyTip }}</p>
        </div>
      </div>

      <template #footer>
        <div class="occ-appstore-footer">
          <AppButton variant="secondary" size="md" @click="closeAppStoreConfirmModal">
            {{ copy.cancelJump }}
          </AppButton>
          <a
            v-if="pendingAppStoreItem"
            class="occ-appstore-go-btn"
            :href="pendingAppStoreItem.downloadUrl"
            target="_blank"
            rel="noopener noreferrer"
            @click="confirmAppStoreJump"
          >
            <span>{{ copy.confirmJumpAppStore }}</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
              <polyline points="15 3 21 3 21 9" />
              <line x1="10" y1="14" x2="21" y2="3" />
            </svg>
          </a>
        </div>
      </template>
    </DesktopModal>

    <!-- iOS App Store Nextin 非国区 Apple ID 与正版防伪跳转确认抽屉（移动端） -->
    <MobileSheet
      v-else
      :show="showAppStoreConfirmModal"
      :title="copy.appStoreModalTitle"
      @update:show="showAppStoreConfirmModal = $event"
      @close="closeAppStoreConfirmModal"
    >
      <div v-if="pendingAppStoreItem" class="occ-appstore-body is-mobile">
        <div class="occ-appstore-identity">
          <img
            :src="pendingAppStoreItem.iconUrl || '/icons/clients/nextin.jpg'"
            alt="Nextin"
            class="occ-appstore-logo"
          />
          <div class="occ-appstore-id-copy">
            <div class="occ-appstore-name-row">
              <strong class="occ-appstore-name">Nextin</strong>
              <span class="occ-appstore-verified-pill">{{ copy.appStoreVerifiedBadge }}</span>
            </div>
            <div class="occ-appstore-dev">
              {{ copy.appStoreDeveloperLabel }}：{{ pendingAppStoreItem.developer }} · ID: {{ pendingAppStoreItem.appStoreId }}
            </div>
          </div>
        </div>

        <div class="occ-appleid-alert" role="alert">
          <div class="occ-appleid-alert-title">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
            <span>{{ copy.nonCnAlertTitle }}</span>
          </div>
          <p class="occ-appleid-alert-line">{{ copy.nonCnAlertLine1 }}</p>
          <p class="occ-appleid-alert-line">{{ copy.nonCnAlertLine2 }}</p>
        </div>

        <div class="occ-verify-box">
          <div class="occ-verify-head">{{ copy.antiPiracyTitle }}</div>
          <div class="occ-verify-row">
            <span class="occ-verify-label">{{ copy.verifyAppNameLabel }}</span>
            <strong class="occ-verify-val">Nextin</strong>
          </div>
          <div class="occ-verify-row">
            <span class="occ-verify-label">{{ copy.appStoreDeveloperLabel }}</span>
            <strong class="occ-verify-val">{{ pendingAppStoreItem.developer }}</strong>
          </div>
          <div class="occ-verify-row">
            <span class="occ-verify-label">{{ copy.verifyIdPriceLabel }}</span>
            <strong class="occ-verify-val">id{{ pendingAppStoreItem.appStoreId }} · {{ copy.verifyFreePrice }}</strong>
          </div>
          <p class="occ-verify-tip">{{ copy.antiPiracyTip }}</p>
        </div>
      </div>

      <template #footer>
        <div class="occ-appstore-footer is-mobile">
          <a
            v-if="pendingAppStoreItem"
            class="occ-appstore-go-btn is-full"
            :href="pendingAppStoreItem.downloadUrl"
            target="_blank"
            rel="noopener noreferrer"
            @click="confirmAppStoreJump"
          >
            <span>{{ copy.confirmJumpAppStore }}</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
              <polyline points="15 3 21 3 21 9" />
              <line x1="10" y1="14" x2="21" y2="3" />
            </svg>
          </a>
          <AppButton variant="secondary" size="md" block @click="closeAppStoreConfirmModal">
            {{ copy.cancelJump }}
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
  stepBadge?: string
  compact?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  detectedPlatform: 'win64',
  appPerk: null,
  stepBadge: '',
  compact: false
})

const message = useMessage()
const { currentLocale } = useGlobalI18n()

const selectedKey = ref<ReleasePlatformKey | null>(null)
const userManuallySelected = ref(false)
const showDetailsModal = ref(false)
const showAppStoreConfirmModal = ref(false)
const pendingAppStoreItem = ref<ReleasePlatformItem | null>(null)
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
        iosNotice: 'Official Nextin on the App Store (Free · Developer: NEXTIN INC): requires a non-Mainland-China Apple ID (US/HK/TW/JP) to download. After installing, import your subscription link below.',
        campusNetNotice: 'On campus or restricted networks, please download the official client — it automatically detects your network environment and adapts compatibility to prevent connection issues.',
        detectedMatchTag: 'Recommended for You',
        downloadNow: 'Download',
        mobileDownloadPrefix: 'Download',
        openAppStoreCta: 'Get on App Store',
        openAppStoreMobileCta: 'Get Nextin (App Store)',
        openAppStoreShort: 'App Store',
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
        copyFailedToast: 'Copy failed, please copy manually',
        appStoreModalTitle: 'Download Official Nextin (App Store)',
        appStoreVerifiedBadge: 'Official · Free',
        appStoreDeveloperLabel: 'Developer',
        nonCnAlertTitle: 'Non-Mainland-China Apple ID Required',
        nonCnAlertLine1: 'Nextin is not available in the Mainland China App Store. Please sign in to the App Store with a non-CN Apple ID (e.g., US, Hong Kong, Taiwan, or Japan) before downloading.',
        nonCnAlertLine2: 'If you see "App Not Available", open App Store → tap your avatar at top-right → sign out of your CN Apple ID → sign in with an overseas Apple ID and tap the link again.',
        antiPiracyTitle: 'Official Verification (Avoid Fake / Paid Clones)',
        verifyAppNameLabel: 'App Name',
        verifyIdPriceLabel: 'App ID / Price',
        verifyFreePrice: 'Free (any paid copy is fake)',
        antiPiracyTip: 'Always use the verified link below and check the developer name "NEXTIN INC" in the App Store to avoid pirated or look-alike apps.',
        cancelJump: 'Cancel',
        confirmJumpAppStore: 'Non-CN ID Ready · Open App Store',
        appStoreJumpToast: 'Opening official Nextin in App Store (Developer: NEXTIN INC)'
      }
    : {
        cardTitle: '七号星球官方客户端',
        loginReadyBadge: '免导订阅 · 登录即用',
        changelogBtn: '日志与校验',
        iosNotice: 'iOS 推荐下载 App Store 正版 Nextin（免费 · 开发者 NEXTIN INC）：需使用非国区 Apple ID（美区/港区/台区/日区等）登录商店下载，安装后导入下方「订阅链接」即可使用。',
        campusNetNotice: '在校园网/受限网络下使用请下载官方客户端，内部会检测网络环境后自动兼容，防止网络不可用的情况。',
        detectedMatchTag: '当前设备推荐',
        downloadNow: '立即下载',
        mobileDownloadPrefix: '一键下载',
        openAppStoreCta: '前往 App Store',
        openAppStoreMobileCta: '前往 App Store 下载 Nextin',
        openAppStoreShort: '前往商店',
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
        copyFailedToast: '复制失败，请手动复制',
        appStoreModalTitle: '前往 App Store 下载正版 Nextin',
        appStoreVerifiedBadge: 'App Store 正版 · 免费',
        appStoreDeveloperLabel: '开发者',
        nonCnAlertTitle: '下载前提示：需要非国区 Apple ID',
        nonCnAlertLine1: 'Nextin 未在中国大陆区 App Store 上架，下载前请先切换为非国区 Apple ID（如美区、港区、台区、日区等）。',
        nonCnAlertLine2: '若跳转后提示「App 不可用 / 无法连接」，请打开 App Store → 点击右上角头像 → 滑到底部退出国区账号 → 登录外区 Apple ID 后再次点击前往。',
        antiPiracyTitle: '正版防伪核对（谨防仿冒/盗版应用）',
        verifyAppNameLabel: '应用名称',
        verifyIdPriceLabel: '官方 ID / 价格',
        verifyFreePrice: '免费下载（凡收费或同名仿冒均为盗版）',
        antiPiracyTip: '请仅通过下方官方直链跳转，并在商店详情页核对开发者为「NEXTIN INC」，切勿随意搜索下载盗版应用。',
        cancelJump: '暂不跳转',
        confirmJumpAppStore: '我已切换非国区 ID，前往 App Store',
        appStoreJumpToast: '正在前往 App Store 正版 Nextin（请认准开发者 NEXTIN INC）'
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
  const matched = list.find((item) => item.key === props.detectedPlatform)
  if (matched) return matched.key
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
  if (!activePlatform.value) return false
  return activePlatform.value.key === props.detectedPlatform
})

const headerVersionTag = computed(() => {
  return activePlatform.value?.versionTag || platforms.value.find((p) => p.versionTag)?.versionTag || ''
})

const downloadButtonLabel = computed(() => {
  if (!activePlatform.value) return copy.value.downloadNow
  if (activePlatform.value.isAppStore) {
    return isMobileViewport.value ? copy.value.openAppStoreMobileCta : copy.value.openAppStoreCta
  }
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

const closeAppStoreConfirmModal = () => {
  showAppStoreConfirmModal.value = false
}

const confirmAppStoreJump = () => {
  showAppStoreConfirmModal.value = false
  message.info(copy.value.appStoreJumpToast)
}

const handleDownloadClick = (event: MouseEvent, item: ReleasePlatformItem) => {
  if (item.requiresNonCnAppleId) {
    event.preventDefault()
    pendingAppStoreItem.value = item
    showDetailsModal.value = false
    showAppStoreConfirmModal.value = true
    return
  }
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

// 供父组件（如新购引导弹窗）直接触发当前推荐平台下载，自动复用 iOS App Store 防伪确认弹窗
const triggerActiveDownload = () => {
  const item = activePlatform.value
  if (!item) return
  if (item.requiresNonCnAppleId) {
    pendingAppStoreItem.value = item
    showDetailsModal.value = false
    showAppStoreConfirmModal.value = true
    return
  }
  if (item.downloadUrl) {
    window.open(item.downloadUrl, '_blank', 'noopener,noreferrer')
    message.info(
      isEn.value
        ? `Starting download: ${item.title} ${item.versionTag}`
        : `开始下载 ${item.title} ${item.versionTag}`
    )
  }
}

const activePlatformLabel = computed(() => activePlatform.value?.mobileLabel || activePlatform.value?.title || '')
const hasDownloadablePlatform = computed(() => Boolean(activePlatform.value?.downloadUrl))

defineExpose({
  triggerActiveDownload,
  activePlatformLabel,
  hasDownloadablePlatform
})
</script>

<style scoped>
.official-client-card {
  background: #ffffff;
  border: 1.5px solid rgba(13, 148, 136, 0.28);
  border-top: 3px solid #0d9488;
  border-radius: 20px;
  padding: 18px 20px;
  box-shadow:
    0 14px 32px -10px rgba(13, 148, 136, 0.2),
    0 6px 14px -6px rgba(15, 23, 42, 0.11),
    0 1px 3px rgba(15, 23, 42, 0.06);
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  box-sizing: border-box;
  transition: box-shadow 0.22s ease, border-color 0.22s ease;
}

.official-client-card:hover {
  border-color: rgba(13, 148, 136, 0.42);
  border-top-color: #0d9488;
  box-shadow:
    0 18px 38px -10px rgba(13, 148, 136, 0.24),
    0 8px 18px -6px rgba(15, 23, 42, 0.13),
    0 1px 3px rgba(15, 23, 42, 0.07);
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
  width: 36px;
  height: 36px;
  border-radius: 10px;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  overflow: hidden;
}

.occ-brand-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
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
  overflow: hidden;
}

.occ-os-icon-box.is-app-icon {
  padding: 0;
  border-color: rgba(14, 165, 233, 0.24);
}

.occ-app-store-icon {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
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

.occ-campus-notice {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 8px 11px;
  border-radius: 10px;
  background: rgba(13, 148, 136, 0.07);
  border: 1px solid rgba(13, 148, 136, 0.18);
  color: #0f766e;
  font-size: 11.5px;
  line-height: 1.5;
}

.occ-campus-icon {
  flex-shrink: 0;
  margin-top: 2px;
  color: #0d9488;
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
  grid-template-columns: repeat(5, 1fr);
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

/* iOS App Store Nextin 非国区 ID 跳转确认弹窗 */
.occ-appstore-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 2px 0;
}

.occ-appstore-identity {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 14px;
  background: #f5f8f9;
  border: 1px solid rgba(15, 23, 42, 0.07);
}

.occ-appstore-logo {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  object-fit: cover;
  flex-shrink: 0;
  box-shadow: 0 4px 12px rgba(14, 165, 233, 0.18);
}

.occ-appstore-id-copy {
  min-width: 0;
  flex: 1;
}

.occ-appstore-name-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.occ-appstore-name {
  font-size: 16px;
  font-weight: 700;
  color: #0f172a;
}

.occ-appstore-verified-pill {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(16, 185, 129, 0.14);
  color: #047857;
  font-size: 11px;
  font-weight: 700;
}

.occ-appstore-dev {
  margin-top: 4px;
  font-size: 12px;
  color: #64748b;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}

.occ-appleid-alert {
  padding: 12px 14px;
  border-radius: 13px;
  background: rgba(245, 158, 11, 0.11);
  border: 1px solid rgba(245, 158, 11, 0.34);
  color: #92400e;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.occ-appleid-alert-title {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 13px;
  font-weight: 700;
  color: #b45309;
}

.occ-appleid-alert-line {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.55;
}

.occ-verify-box {
  padding: 12px 14px;
  border-radius: 13px;
  background: #f8fafc;
  border: 1px solid rgba(15, 23, 42, 0.08);
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.occ-verify-head {
  font-size: 12.5px;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 2px;
}

.occ-verify-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: 12px;
  padding: 4px 0;
  border-bottom: 1px dashed rgba(15, 23, 42, 0.07);
}

.occ-verify-label {
  color: #64748b;
  flex-shrink: 0;
}

.occ-verify-val {
  color: #0f172a;
  font-weight: 600;
  text-align: right;
  word-break: break-word;
}

.occ-verify-tip {
  margin: 2px 0 0;
  font-size: 11.5px;
  line-height: 1.5;
  color: #64748b;
}

.occ-appstore-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  width: 100%;
}

.occ-appstore-footer.is-mobile {
  flex-direction: column;
  gap: 8px;
}

.occ-appstore-go-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 38px;
  padding: 0 16px;
  border-radius: 11px;
  background: linear-gradient(135deg, #0d9488 0%, #10b981 100%);
  color: #ffffff;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  box-shadow: 0 6px 16px -4px rgba(13, 148, 136, 0.36);
  transition: transform 0.14s ease, filter 0.16s ease;
  box-sizing: border-box;
}

.occ-appstore-go-btn.is-full {
  width: 100%;
  height: 42px;
}

.occ-appstore-go-btn:hover {
  filter: brightness(1.04);
  color: #ffffff;
}

.occ-appstore-go-btn:active {
  transform: scale(0.98);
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
    padding: 5px 2px;
    gap: 3px;
    font-size: 11px;
  }

  .occ-tab-text-desktop {
    display: none;
  }

  .occ-tab-text-mobile {
    display: inline;
  }
}

.occ-step-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 7px;
  font-size: 11px;
  font-weight: 700;
  background: linear-gradient(135deg, #0d9488 0%, #10b981 100%);
  color: #ffffff;
  white-space: nowrap;
  flex-shrink: 0;
  box-shadow: 0 3px 10px -2px rgba(13, 148, 136, 0.35);
}

.official-client-card.is-compact {
  border-radius: 18px;
  padding: 13px 16px;
  gap: 8px;
  border-width: 1.5px;
  border-color: rgba(13, 148, 136, 0.24);
}

.official-client-card.is-compact .occ-brand-badge {
  width: 30px;
  height: 30px;
  border-radius: 9px;
}

.official-client-card.is-compact .occ-title {
  font-size: 14px;
}

.official-client-card.is-compact .occ-meta-btn {
  padding: 3px 8px;
  font-size: 11px;
}

.official-client-card.is-compact .occ-perk-banner {
  padding: 6px 10px;
  gap: 3px;
}

.official-client-card.is-compact .occ-perk-desc {
  font-size: 11px;
  line-height: 1.35;
}

.official-client-card.is-compact .occ-spotlight {
  padding: 9px 12px;
  border-radius: 12px;
  gap: 10px;
}

.official-client-card.is-compact .occ-os-icon-box {
  width: 34px;
  height: 34px;
  border-radius: 10px;
}

.official-client-card.is-compact .occ-platform-title {
  font-size: 13px;
}

.official-client-card.is-compact .occ-platform-req {
  margin-top: 1px;
  font-size: 11px;
}

.official-client-card.is-compact .occ-download-cta {
  height: 34px;
  padding: 0 14px;
  font-size: 12px;
}

.official-client-card.is-compact .occ-campus-notice {
  padding: 6px 10px;
  font-size: 11px;
  line-height: 1.4;
}

.official-client-card.is-compact .occ-platform-track {
  padding: 3px;
}

.official-client-card.is-compact .occ-platform-tab {
  min-height: 30px;
  height: 30px;
  font-size: 11.5px;
}

</style>

<style>
/* 深色模式适配（独立非 scoped 块，避免 Tailwind v4 / LightningCSS 剥离 :global(html.dark) 规则） */
html.dark .official-client-card {
  background: #131d29;
  border-color: rgba(45, 212, 191, 0.28);
  border-top: 3px solid #14b8a6;
  box-shadow:
    0 14px 32px -10px rgba(0, 0, 0, 0.56),
    0 4px 12px -4px rgba(20, 184, 166, 0.16);
}

html.dark .official-client-card:hover {
  border-color: rgba(45, 212, 191, 0.42);
  border-top-color: #14b8a6;
}

html.dark .official-client-card.is-compact {
  background: #131d29;
  border-color: rgba(45, 212, 191, 0.34);
  border-top: 3px solid #14b8a6;
  box-shadow:
    0 16px 34px -10px rgba(0, 0, 0, 0.56),
    0 4px 12px -4px rgba(20, 184, 166, 0.16);
}

html.dark .official-client-card .occ-brand-badge {
  background: transparent;
}

html.dark .official-client-card .occ-title,
html.dark .official-client-card .occ-platform-title,
html.dark .occ-modal-body .occ-modal-section-head,
html.dark .occ-modal-body .occ-sha-title {
  color: #f1f5f9;
}

html.dark .official-client-card .occ-feature-pill {
  background: rgba(20, 184, 166, 0.18);
  color: #5eead4;
}

html.dark .official-client-card .occ-meta-btn {
  background: rgba(30, 41, 59, 0.78);
  border-color: rgba(148, 163, 184, 0.22);
  color: #cbd5e1;
}

html.dark .official-client-card .occ-meta-btn:hover {
  background: rgba(30, 41, 59, 0.94);
  border-color: rgba(45, 212, 191, 0.38);
  color: #5eead4;
}

html.dark .official-client-card .occ-version-mono,
html.dark .occ-modal-body .occ-version-mono {
  color: #5eead4;
}

html.dark .official-client-card .occ-perk-banner {
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.16) 0%, rgba(20, 184, 166, 0.09) 100%);
  border-color: rgba(52, 211, 153, 0.3);
}

html.dark .official-client-card .occ-perk-title-wrap,
html.dark .official-client-card .occ-perk-icon {
  color: #6ee7b7;
}

html.dark .official-client-card .occ-perk-chip {
  background: rgba(52, 211, 153, 0.2);
  color: #6ee7b7;
}

html.dark .official-client-card .occ-perk-chip.is-device {
  background: rgba(45, 212, 191, 0.2);
  color: #5eead4;
}

html.dark .official-client-card .occ-perk-chip.is-policy {
  background: rgba(148, 163, 184, 0.18);
  color: #e2e8f0;
}

html.dark .official-client-card .occ-perk-desc {
  color: #cbd5e1;
}

html.dark .official-client-card .occ-ios-notice,
html.dark .occ-modal-body .occ-force-banner {
  background: rgba(245, 158, 11, 0.14);
  border-color: rgba(251, 191, 36, 0.28);
  color: #fcd34d;
}

html.dark .official-client-card .occ-spotlight {
  background: linear-gradient(135deg, rgba(20, 184, 166, 0.15) 0%, rgba(52, 211, 153, 0.08) 100%);
  border-color: rgba(45, 212, 191, 0.26);
}

html.dark .official-client-card .occ-os-icon-box {
  background: rgba(15, 23, 35, 0.9);
  border-color: rgba(148, 163, 184, 0.2);
  color: #5eead4;
}

html.dark .official-client-card .occ-match-tag {
  background: rgba(15, 23, 35, 0.78);
  border-color: rgba(148, 163, 184, 0.2);
  color: #94a3b8;
}

html.dark .official-client-card .occ-match-tag.is-matched {
  background: #0d9488;
  border-color: #14b8a6;
  color: #ffffff;
}

html.dark .official-client-card .occ-platform-req,
html.dark .occ-modal-body .occ-sha-guide,
html.dark .occ-modal-body .occ-notes-empty {
  color: #94a3b8;
}

html.dark .official-client-card .occ-platform-track {
  background: rgba(11, 17, 26, 0.85);
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.35);
}

html.dark .official-client-card .occ-platform-tab {
  color: #94a3b8;
}

html.dark .official-client-card .occ-platform-tab:hover:not(.is-active) {
  color: #e2e8f0;
}

html.dark .official-client-card .occ-platform-tab.is-active {
  background: rgba(30, 41, 59, 0.96);
  color: #5eead4;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.32);
}

html.dark .occ-modal-body .occ-notes-box,
html.dark .occ-modal-body .occ-sha-card {
  background: rgba(30, 41, 59, 0.56);
  border-color: rgba(148, 163, 184, 0.15);
}

html.dark .occ-modal-body .occ-note-line {
  color: #cbd5e1;
}

html.dark .occ-modal-body .occ-sha-copy-btn {
  background: rgba(20, 184, 166, 0.18);
  border-color: rgba(45, 212, 191, 0.3);
  color: #5eead4;
}

html.dark .occ-modal-body .occ-sha-down-link {
  background: rgba(15, 23, 35, 0.8);
  border-color: rgba(148, 163, 184, 0.2);
  color: #e2e8f0;
}

html.dark .occ-modal-body .occ-sha-code {
  background: rgba(11, 17, 26, 0.85);
  color: #cbd5e1;
}

html.dark .official-client-card .occ-campus-notice {
  background: rgba(20, 184, 166, 0.11);
  border-color: rgba(45, 212, 191, 0.24);
  color: #99f6e4;
}

html.dark .official-client-card .occ-campus-icon {
  color: #2dd4bf;
}

html.dark .occ-appstore-body .occ-appstore-identity,
html.dark .occ-appstore-body .occ-verify-box {
  background: rgba(30, 41, 59, 0.62);
  border-color: rgba(148, 163, 184, 0.16);
}

html.dark .occ-appstore-body .occ-appstore-name,
html.dark .occ-appstore-body .occ-verify-head,
html.dark .occ-appstore-body .occ-verify-val {
  color: #f1f5f9;
}

html.dark .occ-appstore-body .occ-appstore-dev,
html.dark .occ-appstore-body .occ-verify-label,
html.dark .occ-appstore-body .occ-verify-tip {
  color: #94a3b8;
}

html.dark .occ-appstore-body .occ-appstore-verified-pill {
  background: rgba(52, 211, 153, 0.2);
  color: #6ee7b7;
}

html.dark .occ-appstore-body .occ-appleid-alert {
  background: rgba(245, 158, 11, 0.14);
  border-color: rgba(251, 191, 36, 0.3);
  color: #fde68a;
}

html.dark .occ-appstore-body .occ-appleid-alert-title {
  color: #fcd34d;
}

html.dark .occ-appstore-body .occ-verify-row {
  border-bottom-color: rgba(148, 163, 184, 0.14);
}
</style>
