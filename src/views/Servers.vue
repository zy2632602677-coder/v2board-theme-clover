<template>
  <div class="servers-page">
    <!-- 整体加载状态（内容区水平垂直居中） -->
    <div v-if="loading && servers.length === 0" class="loading-container">
      <n-spin size="large">
        <template #description>{{ tString('app.servers.loading') }}</template>
      </n-spin>
    </div>

    <!-- 错误状态 -->
    <div v-else-if="error && servers.length === 0" class="error-container">
      <n-result status="error" :title="tString('app.common.loadFailed')" :description="error">
        <template #footer>
          <AppButton variant="primary" size="md" @click="fetchServers">{{ tString('app.common.retry') }}</AppButton>
        </template>
      </n-result>
    </div>

    <!-- 空状态 -->
    <div v-else-if="servers.length === 0" class="empty-container">
      <n-empty :description="tString('app.servers.empty')">
        <template #extra>
          <AppButton variant="secondary" size="sm" @click="fetchServers">{{ tString('app.common.refresh') }}</AppButton>
        </template>
      </n-empty>
    </div>

    <!-- 加载完成后：地图卡片 + 节点列表卡片同帧整体展示 -->
    <div v-else class="servers-container">
      <!-- 全球节点分布地图卡片 -->
      <WorldMap :servers="servers" @refresh="fetchServers" />

      <!-- 节点健康摘要 KPI 四联卡 -->
      <div class="servers-summary-grid">
        <div class="summary-kpi-card">
          <div class="summary-kpi-head">
            <span class="summary-kpi-label">{{ summaryLabels.total }}</span>
            <span class="summary-kpi-dot is-blue" aria-hidden="true"></span>
          </div>
          <div class="summary-kpi-val">{{ servers.length }}</div>
          <div class="summary-kpi-sub">{{ summaryLabels.online }} {{ onlineCount }} / {{ summaryLabels.offline }} {{ offlineCount }}</div>
        </div>

        <div class="summary-kpi-card">
          <div class="summary-kpi-head">
            <span class="summary-kpi-label">{{ summaryLabels.uptime }}</span>
            <span class="summary-kpi-dot is-emerald" aria-hidden="true"></span>
          </div>
          <div class="summary-kpi-val is-emerald">{{ onlinePercent }}%</div>
          <div class="summary-kpi-sub">{{ summaryLabels.liveStatus }}</div>
        </div>

        <div class="summary-kpi-card">
          <div class="summary-kpi-head">
            <span class="summary-kpi-label">{{ summaryLabels.regions }}</span>
            <span class="summary-kpi-dot is-teal" aria-hidden="true"></span>
          </div>
          <div class="summary-kpi-val">{{ regionOptions.length }}</div>
          <div class="summary-kpi-sub">{{ summaryLabels.globalCoverage }}</div>
        </div>

        <div class="summary-kpi-card">
          <div class="summary-kpi-head">
            <span class="summary-kpi-label">{{ summaryLabels.standardRate }}</span>
            <span class="summary-kpi-dot is-amber" aria-hidden="true"></span>
          </div>
          <div class="summary-kpi-val">{{ standardRateCount }}</div>
          <div class="summary-kpi-sub">{{ summaryLabels.protocols }}: {{ protocolOptions.length }}</div>
        </div>
      </div>

      <!-- 节点列表主卡片 -->
      <div class="servers-table-container">
        <!-- 顶部多维筛选与刷新工具栏 -->
        <div class="servers-toolbar">
          <div class="toolbar-left">
            <div class="server-filter-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                :aria-selected="statusFilter === 'all'"
                class="server-filter-btn"
                :class="{ 'is-active': statusFilter === 'all' }"
                @click="statusFilter = 'all'"
              >
                <span>{{ tString('app.common.all') }}</span>
                <span class="server-filter-count">{{ servers.length }}</span>
              </button>
              <button
                type="button"
                role="tab"
                :aria-selected="statusFilter === 'online'"
                class="server-filter-btn"
                :class="{ 'is-active': statusFilter === 'online' }"
                @click="statusFilter = 'online'"
              >
                <span>{{ tString('app.servers.online') }}</span>
                <span class="server-filter-count">{{ onlineCount }}</span>
              </button>
              <button
                type="button"
                role="tab"
                :aria-selected="statusFilter === 'offline'"
                class="server-filter-btn"
                :class="{ 'is-active': statusFilter === 'offline' }"
                @click="statusFilter = 'offline'"
              >
                <span>{{ tString('app.servers.offline') }}</span>
                <span class="server-filter-count">{{ offlineCount }}</span>
              </button>
              <button
                v-if="nodeTestEnabled && optimizedCount > 0"
                type="button"
                role="tab"
                :aria-selected="optimizedOnly"
                class="server-filter-btn is-optimized-tab"
                :class="{ 'is-active': optimizedOnly }"
                @click="optimizedOnly = !optimizedOnly"
              >
                <span>{{ nodeTestLabels.optimizedTab }}</span>
                <span class="server-filter-count">{{ optimizedCount }}</span>
              </button>
            </div>

            <!-- 关键词搜索框 -->
            <div class="server-search-box">
              <svg class="search-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                v-model.trim="searchKeyword"
                type="text"
                class="server-search-input"
                :placeholder="summaryLabels.searchPlaceholder"
              />
              <button
                v-if="searchKeyword"
                type="button"
                class="search-clear-btn"
                @click="searchKeyword = ''"
                aria-label="Clear search"
              >
                ×
              </button>
            </div>
          </div>

          <div class="toolbar-right">
            <!-- 协议快速下拉筛选 -->
            <select v-if="protocolOptions.length > 1" v-model="protocolFilter" class="protocol-select" :aria-label="tString('app.servers.protocolType')">
              <option value="">{{ summaryLabels.allProtocols }}</option>
              <option v-for="proto in protocolOptions" :key="proto" :value="proto">
                {{ getServerTypeLabel(proto) }}
              </option>
            </select>

            <AppButton
              variant="secondary"
              size="sm"
              :loading="loading"
              @click="fetchServers"
            >
              <template #icon>
                <svg class="toolbar-refresh-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                  <path d="M3 3v5h5" />
                  <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
                  <path d="M16 16h5v5" />
                </svg>
              </template>
              {{ tString('app.common.refresh') }}
            </AppButton>
          </div>
        </div>

        <!-- 地区快速筛选胶囊条 -->
        <div v-if="regionOptions.length > 1" class="region-filter-bar">
          <button
            type="button"
            class="region-chip"
            :class="{ 'is-active': regionFilter === '' }"
            @click="regionFilter = ''"
          >
            <span>{{ tString('app.common.all') }}</span>
            <span class="region-chip-count">{{ servers.length }}</span>
          </button>
          <button
            v-for="reg in regionOptions"
            :key="reg.code"
            type="button"
            class="region-chip"
            :class="{ 'is-active': regionFilter === reg.code }"
            @click="regionFilter = regionFilter === reg.code ? '' : reg.code"
          >
            <img :src="`/flags/${reg.code.toLowerCase()}.svg`" :alt="reg.name" class="region-chip-flag" @error="(e: Event) => { const t = e.target as HTMLImageElement; if (t) t.src = '/flags/un.svg' }" />
            <span>{{ reg.name }}</span>
            <span class="region-chip-count">{{ reg.count }}</span>
          </button>
        </div>

        <!-- 筛选为空时的轻提示 -->
        <div v-if="filteredServers.length === 0" class="filtered-empty">
          <n-empty :description="tString('app.servers.empty')" />
        </div>

        <template v-else>
          <!-- 移动端节点卡片列表 -->
          <div class="mobile-server-list">
            <div
              v-for="server in filteredServers"
              :key="`mobile-${server.type}-${server.id}`"
              class="mobile-server-item"
            >
              <!-- 头部：国旗 + 名称 + 状态胶囊 -->
              <div class="mobile-server-header">
                <img
                  :src="`/flags/${getCountryInfo(server.name).code.toLowerCase()}.svg`"
                  :alt="getCountryInfo(server.name).name"
                  class="mobile-server-flag"
                  @error="(e: Event) => { const target = e.target as HTMLImageElement; if (target) target.src = '/flags/un.svg' }"
                  @contextmenu.prevent
                  draggable="false"
                />
                <div class="mobile-server-name-wrap">
                  <div class="mobile-server-name">{{ server.name }}</div>
                  <span v-if="nodeTestEnabled && isNodeOptimized(server)" class="optimized-badge">
                    {{ nodeTestLabels.optimizedBadge }}
                  </span>
                </div>
                <span
                  class="status-pill"
                  :class="isServerOnline(server) ? 'is-online' : 'is-offline'"
                >
                  <span class="status-pill-dot"></span>
                  <span>{{ isServerOnline(server) ? tString('app.servers.online') : tString('app.servers.offline') }}</span>
                </span>
              </div>

              <!-- 规格参数条 -->
              <div class="mobile-server-specs" :class="{ 'has-latency': nodeTestEnabled }">
                <div class="mobile-spec-cell">
                  <span class="mobile-spec-label">{{ tString('app.servers.protocolType') }}</span>
                  <span class="protocol-pill" :style="getProtocolTagStyle(server.type)">
                    {{ getServerTypeLabel(server.type) }}
                  </span>
                </div>
                <div class="mobile-spec-cell">
                  <span class="mobile-spec-label">{{ tString('app.servers.trafficRate') }}</span>
                  <span
                    class="rate-pill"
                    :class="getNumericRate(server.rate) > 1 ? 'is-high' : 'is-normal'"
                  >
                    {{ formatServerRate(server.rate) }}
                  </span>
                </div>
                <div v-if="nodeTestEnabled" class="mobile-spec-cell">
                  <span class="mobile-spec-label">{{ nodeTestLabels.colLatency }}</span>
                  <button
                    v-if="isNodeOptimized(server)"
                    type="button"
                    class="latency-pill"
                    :class="getLatencyClass(server)"
                    :disabled="isTestingNode(server)"
                    @click="handleNodeTestClick(server)"
                  >
                    <span class="latency-dot" aria-hidden="true"></span>
                    <span>{{ getLatencyDisplayText(server) }}</span>
                  </button>
                  <span v-else class="latency-muted">—</span>
                </div>
              </div>

              <!-- 服务器地址 -->
              <div
                v-if="!$isXboard && config.FEATURES?.SERVERS_SHOW_ADDRESS_COLUMN !== false"
                class="mobile-server-address"
              >
                <span class="mobile-spec-label">{{ tString('app.servers.serverAddress') }}</span>
                <code class="server-address-code">{{ server.host }}:{{ server.port }}</code>
              </div>

              <!-- 解锁信息区域（最多显示 4 个图标，超出折叠为 +N） -->
              <div v-if="separateTags(server.tags).unlockTags.length > 0" class="mobile-server-unlock">
                <div class="mobile-spec-label">{{ tString('app.servers.mediaUnlock') }}</div>
                <div class="mobile-unlock-icons">
                  <div
                    v-for="tag in separateTags(server.tags).unlockTags.slice(0, 4)"
                    :key="tag"
                    class="mobile-streaming-icon"
                  >
                    <template v-if="getStreamingIconConfig(parseUnlockTag(tag).service).url">
                      <img
                        :src="getStreamingIconConfig(parseUnlockTag(tag).service).url"
                        :alt="parseUnlockTag(tag).service"
                        :title="formatUnlockTooltip(parseUnlockTag(tag))"
                        :style="{
                          height: '20px',
                          width: 'auto',
                          maxWidth: '64px',
                          borderRadius: '4px',
                          objectFit: 'contain',
                          border: isUnlockRestricted(parseUnlockTag(tag)) ? '1.5px solid #d97706' : 'none',
                          transition: 'transform 0.2s ease',
                          cursor: 'pointer',
                          userSelect: 'none'
                        }"
                        draggable="false"
                        @error="handleMobileIconError"
                        @mouseenter="handleMobileIconHover"
                        @mouseleave="handleMobileIconLeave"
                        @contextmenu.prevent
                      />
                      <div
                        v-if="isUnlockRestricted(parseUnlockTag(tag))"
                        class="unlock-warn-badge"
                      >!</div>
                    </template>
                    <span
                      v-else
                      class="unlock-text-pill"
                      :class="{ 'is-warning': isUnlockRestricted(parseUnlockTag(tag)) }"
                      :title="formatUnlockTooltip(parseUnlockTag(tag))"
                    >
                      {{ parseUnlockTag(tag).displayLabel }}
                    </span>
                  </div>
                  <button
                    v-if="separateTags(server.tags).unlockTags.length > 4 && isNodeOptimized(server) && nodeTestEnabled"
                    type="button"
                    class="unlock-more-pill"
                    @click="handleNodeTestClick(server)"
                  >
                    +{{ separateTags(server.tags).unlockTags.length - 4 }}
                  </button>
                  <span
                    v-else-if="separateTags(server.tags).unlockTags.length > 4"
                    class="unlock-more-pill is-static"
                  >
                    +{{ separateTags(server.tags).unlockTags.length - 4 }}
                  </span>
                </div>
              </div>

              <!-- 操作按钮 -->
              <div v-if="!$isXboard || (nodeTestEnabled && isNodeOptimized(server))" class="mobile-server-footer">
                <AppButton
                  v-if="nodeTestEnabled && isNodeOptimized(server)"
                  variant="primary"
                  size="sm"
                  block
                  :loading="isTestingNode(server)"
                  :disabled="cooldownRemaining > 0 && !getCachedNodeResult(server)"
                  @click="handleNodeTestClick(server)"
                >
                  {{ getTestButtonLabel(server) }}
                </AppButton>
                <AppButton v-if="!$isXboard" variant="soft" size="sm" block @click="showQRCode(server)">
                  <template #icon>
                    <svg class="qr-btn-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <rect x="3" y="3" width="7" height="7" rx="1" />
                      <rect x="14" y="3" width="7" height="7" rx="1" />
                      <rect x="3" y="14" width="7" height="7" rx="1" />
                      <path d="M14 14h3v3h-3zM17 17h4M17 21h4M14 21h1" />
                    </svg>
                  </template>
                  {{ tString('app.servers.viewQr') }}
                </AppButton>
              </div>
            </div>
          </div>

          <!-- 桌面端表格（移动端隐藏） -->
          <n-data-table
            :columns="columns"
            :data="filteredServers"
            :loading="loading"
            :pagination="pagination"
            :row-key="(row: Server) => `${row.type}-${row.id}`"
            :bordered="false"
            size="medium"
            :scroll-x="860"
            class="servers-data-table desktop-table"
          />
        </template>
      </div>
    </div>

    <!-- 二维码模态框 -->
    <DesktopModal
      :show="showQRModal"
      @update:show="showQRModal = $event"
      :title="tString('app.servers.nodeQrTitle')"
      :show-close-button="true"
      width="420px"
      max-width="calc(100vw - 32px)"
    >
      <div class="qr-modal-content">
        <div v-if="selectedServer" class="qr-server-meta">
          <img
            :src="`/flags/${getCountryInfo(selectedServer.name).code.toLowerCase()}.svg`"
            :alt="getCountryInfo(selectedServer.name).name"
            class="qr-server-flag"
            @error="(e: Event) => { const target = e.target as HTMLImageElement; if (target) target.src = '/flags/un.svg' }"
          />
          <span class="qr-server-name">{{ selectedServer.name }}</span>
        </div>
        <div class="qr-code-container">
          <div ref="qrCodeRef" class="qr-code"></div>
        </div>
      </div>

      <template #footer>
        <div class="qr-actions">
          <AppButton variant="secondary" size="md" @click="showQRModal = false">
            {{ tString('app.common.close') }}
          </AppButton>
          <AppButton variant="primary" size="md" @click="copySubscriptionLink">
            {{ tString('app.common.copyLink') }}
          </AppButton>
        </div>
      </template>
    </DesktopModal>

    <!-- 分节点实时延迟与流媒体解锁测试详情弹窗（桌面端） -->
    <DesktopModal
      v-if="!isMobileViewport"
      :show="showTestModal"
      :title="nodeTestLabels.modalTitle"
      :show-close-button="true"
      width="580px"
      max-width="calc(100vw - 32px)"
      @update:show="showTestModal = $event"
      @close="showTestModal = false"
    >
      <div v-if="activeTestServer" class="node-test-body">
        <div class="node-test-head">
          <div class="node-test-identity">
            <img
              :src="`/flags/${getCountryInfo(activeTestServer.name).code.toLowerCase()}.svg`"
              :alt="getCountryInfo(activeTestServer.name).name"
              class="node-test-flag"
              @error="(e: Event) => { const target = e.target as HTMLImageElement; if (target) target.src = '/flags/un.svg' }"
            />
            <div class="node-test-title-col">
              <div class="node-test-name-row">
                <span class="node-test-name">{{ activeTestServer.name }}</span>
                <span class="optimized-badge">{{ nodeTestLabels.optimizedBadge }}</span>
              </div>
              <div class="node-test-meta-row">
                <span class="protocol-pill" :style="getProtocolTagStyle(activeTestServer.type)">
                  {{ getServerTypeLabel(activeTestServer.type) }}
                </span>
                <span class="rate-pill" :class="getNumericRate(activeTestServer.rate) > 1 ? 'is-high' : 'is-normal'">
                  {{ formatServerRate(activeTestServer.rate) }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- 实时延迟结果条 -->
        <div class="node-latency-panel">
          <div class="node-latency-main">
            <span class="node-latency-label">{{ nodeTestLabels.latencyHeading }}</span>
            <div v-if="activeTestLoading" class="node-latency-loading">
              <n-spin size="small" />
              <span>{{ nodeTestLabels.testingNow }}</span>
            </div>
            <div v-else-if="activeTestError" class="node-latency-error">
              {{ activeTestError }}
            </div>
            <div v-else-if="activeTestResult" class="node-latency-value-row">
              <span class="latency-pill is-large" :class="getLatencyClassFromResult(activeTestResult)">
                <span class="latency-dot" aria-hidden="true"></span>
                <span>{{ formatResultLatency(activeTestResult) }}</span>
              </span>
              <span v-if="activeTestResult.cached" class="test-cache-tag">
                {{ nodeTestLabels.cachedTag }}
              </span>
              <span class="test-time-text">
                {{ formatCheckedAt(activeTestResult.checkedAt) }}
              </span>
            </div>
          </div>
          <p class="node-latency-note">
            {{ activeTestResult?.probeStatus === 'unconfigured' ? nodeTestLabels.unconfiguredHint : nodeTestLabels.latencyNote }}
          </p>
        </div>

        <!-- 主流流媒体解锁矩阵 -->
        <div v-if="activeTestResult" class="node-streaming-section">
          <div class="node-streaming-header">
            <span class="node-streaming-title">{{ nodeTestLabels.streamingMatrixTitle }}</span>
            <span class="node-streaming-source">
              {{ activeTestResult.source === 'probe' ? nodeTestLabels.sourceProbe : nodeTestLabels.sourceTags }}
            </span>
          </div>
          <div class="node-streaming-grid">
            <div
              v-for="item in activeTestResult.streaming"
              :key="item.service"
              class="streaming-matrix-card"
              :class="`is-${item.status}`"
            >
              <div class="streaming-card-left">
                <img
                  v-if="getStreamingIconUrl(item.service)"
                  :src="getStreamingIconUrl(item.service)"
                  :alt="item.service"
                  class="streaming-card-icon"
                  draggable="false"
                />
                <span class="streaming-card-name">{{ item.service }}</span>
              </div>
              <div class="streaming-card-right">
                <span v-if="item.region" class="streaming-region-chip">{{ item.region }}</span>
                <span class="streaming-status-pill" :class="`is-${item.status}`">
                  {{ getStreamingStatusText(item.status) }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="node-test-footer">
          <AppButton variant="secondary" size="md" @click="showTestModal = false">
            {{ tString('app.common.close') }}
          </AppButton>
          <AppButton
            v-if="activeTestServer"
            variant="primary"
            size="md"
            :loading="activeTestLoading"
            :disabled="cooldownRemaining > 0"
            @click="runNodeTest(activeTestServer, true)"
          >
            {{ cooldownRemaining > 0 ? `${nodeTestLabels.retestBtn} (${cooldownRemaining}s)` : nodeTestLabels.retestBtn }}
          </AppButton>
        </div>
      </template>
    </DesktopModal>

    <!-- 分节点实时延迟与流媒体解锁测试详情抽屉（移动端） -->
    <MobileSheet
      v-else
      :show="showTestModal"
      :title="nodeTestLabels.modalTitle"
      @update:show="showTestModal = $event"
      @close="showTestModal = false"
    >
      <div v-if="activeTestServer" class="node-test-body is-mobile">
        <div class="node-test-head">
          <div class="node-test-identity">
            <img
              :src="`/flags/${getCountryInfo(activeTestServer.name).code.toLowerCase()}.svg`"
              :alt="getCountryInfo(activeTestServer.name).name"
              class="node-test-flag"
              @error="(e: Event) => { const target = e.target as HTMLImageElement; if (target) target.src = '/flags/un.svg' }"
            />
            <div class="node-test-title-col">
              <div class="node-test-name-row">
                <span class="node-test-name">{{ activeTestServer.name }}</span>
                <span class="optimized-badge">{{ nodeTestLabels.optimizedBadge }}</span>
              </div>
              <div class="node-test-meta-row">
                <span class="protocol-pill" :style="getProtocolTagStyle(activeTestServer.type)">
                  {{ getServerTypeLabel(activeTestServer.type) }}
                </span>
                <span class="rate-pill" :class="getNumericRate(activeTestServer.rate) > 1 ? 'is-high' : 'is-normal'">
                  {{ formatServerRate(activeTestServer.rate) }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div class="node-latency-panel">
          <div class="node-latency-main">
            <span class="node-latency-label">{{ nodeTestLabels.latencyHeading }}</span>
            <div v-if="activeTestLoading" class="node-latency-loading">
              <n-spin size="small" />
              <span>{{ nodeTestLabels.testingNow }}</span>
            </div>
            <div v-else-if="activeTestError" class="node-latency-error">
              {{ activeTestError }}
            </div>
            <div v-else-if="activeTestResult" class="node-latency-value-row">
              <span class="latency-pill is-large" :class="getLatencyClassFromResult(activeTestResult)">
                <span class="latency-dot" aria-hidden="true"></span>
                <span>{{ formatResultLatency(activeTestResult) }}</span>
              </span>
              <span v-if="activeTestResult.cached" class="test-cache-tag">
                {{ nodeTestLabels.cachedTag }}
              </span>
            </div>
          </div>
          <p class="node-latency-note">
            {{ activeTestResult?.probeStatus === 'unconfigured' ? nodeTestLabels.unconfiguredHint : nodeTestLabels.latencyNote }}
          </p>
        </div>

        <div v-if="activeTestResult" class="node-streaming-section">
          <div class="node-streaming-header">
            <span class="node-streaming-title">{{ nodeTestLabels.streamingMatrixTitle }}</span>
            <span class="node-streaming-source">
              {{ activeTestResult.source === 'probe' ? nodeTestLabels.sourceProbe : nodeTestLabels.sourceTags }}
            </span>
          </div>
          <div class="node-streaming-grid is-mobile">
            <div
              v-for="item in activeTestResult.streaming"
              :key="item.service"
              class="streaming-matrix-card"
              :class="`is-${item.status}`"
            >
              <div class="streaming-card-left">
                <img
                  v-if="getStreamingIconUrl(item.service)"
                  :src="getStreamingIconUrl(item.service)"
                  :alt="item.service"
                  class="streaming-card-icon"
                  draggable="false"
                />
                <span class="streaming-card-name">{{ item.service }}</span>
              </div>
              <div class="streaming-card-right">
                <span v-if="item.region" class="streaming-region-chip">{{ item.region }}</span>
                <span class="streaming-status-pill" :class="`is-${item.status}`">
                  {{ getStreamingStatusText(item.status) }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="node-test-footer is-mobile">
          <AppButton variant="secondary" size="md" block @click="showTestModal = false">
            {{ tString('app.common.close') }}
          </AppButton>
          <AppButton
            v-if="activeTestServer"
            variant="primary"
            size="md"
            block
            :loading="activeTestLoading"
            :disabled="cooldownRemaining > 0"
            @click="runNodeTest(activeTestServer, true)"
          >
            {{ cooldownRemaining > 0 ? `${nodeTestLabels.retestBtn} (${cooldownRemaining}s)` : nodeTestLabels.retestBtn }}
          </AppButton>
        </div>
      </template>
    </MobileSheet>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, h, nextTick, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import {
  NSpin,
  NResult,
  NEmpty,
  NDataTable
} from 'naive-ui'
import { useMessage } from '@/composables/useToast'
import type { DataTableColumns } from 'naive-ui'
import { apiClient, type Server, type NodeTestResult } from '../api/client'
import { isXboardBackend } from '@/utils/configLoader'
import { copyText } from '@/utils/clipboard'
import {
  getCountryInfo,
  isServerOnline,
  getServerTypeLabel,
  isOptimizedServer,
  getStreamingIconUrl
} from '@/utils/serverRegion'
import QRCode from 'qrcode'
import DesktopModal from '../components/DesktopModal.vue'
import MobileSheet from '../components/MobileSheet.vue'
import WorldMap from '../components/WorldMap.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { useGlobalI18n } from '@/i18n'

const { tString, currentLocale } = useGlobalI18n()
const route = useRoute()

// 获取配置
const config = (window as any).V2BOARD_CONFIG || {}
const isXboard = isXboardBackend(config)

// 响应式数据
const servers = ref<Server[]>([])
const loading = ref(true)
const error = ref('')
const statusFilter = ref<'all' | 'online' | 'offline'>('all')
const optimizedOnly = ref(false)
const searchKeyword = ref('')
const regionFilter = ref('')
const protocolFilter = ref('')
const message = useMessage()

const isMobileViewport = ref(typeof window !== 'undefined' ? window.innerWidth <= 768 : false)
const handleWindowResize = () => {
  isMobileViewport.value = window.innerWidth <= 768
}

// 分节点延迟与流媒体解锁测试状态（带冷却保护）
const nodeTestEnabled = computed(() => config?.NODE_TEST?.ENABLED !== false)
const nodeTestResults = ref<Record<string, NodeTestResult>>({})
const testingNodeKey = ref('')
const cooldownRemaining = ref(0)
let cooldownTimer: ReturnType<typeof setInterval> | null = null

const showTestModal = ref(false)
const activeTestServer = ref<Server | null>(null)
const activeTestLoading = ref(false)
const activeTestError = ref('')

const nodeTestLabels = computed(() => {
  const isEn = currentLocale.value === 'en-US'
  return isEn
    ? {
        optimizedTab: 'Optimized',
        optimizedBadge: 'Optimized',
        colLatency: 'Latency',
        pendingTest: 'Untested',
        testAction: 'Test',
        viewReport: 'Report',
        retestBtn: 'Retest',
        timeout: 'Timeout',
        unconfigured: 'N/A',
        unconfiguredHint: 'Probe target not configured on backend; showing streaming unlock status only.',
        modalTitle: 'Node Latency & Streaming Check',
        latencyHeading: 'Real-time Latency',
        testingNow: 'Probing node...',
        cachedTag: '60s Shared Cache',
        latencyNote: 'Server-to-node TCP handshake latency (for reference; rate-limited to protect network resources).',
        streamingMatrixTitle: 'Mainstream Streaming Unlock Status',
        sourceProbe: 'Live Probe',
        sourceTags: 'Parsed from Node Tags',
        statusUnlocked: 'Unlocked',
        statusRestricted: 'Originals / Restricted',
        statusLocked: 'Not Unlocked',
        statusUnknown: 'Untested'
      }
    : {
        optimizedTab: '优化节点',
        optimizedBadge: '优化',
        colLatency: '实时延迟',
        pendingTest: '待测',
        testAction: '测试',
        viewReport: '详情',
        retestBtn: '重新测试',
        timeout: '超时',
        unconfigured: '未配置',
        unconfiguredHint: '当前后端未下发节点地址且未配置探测映射，仅展示流媒体解锁状态。',
        modalTitle: '节点延迟与流媒体解锁检测',
        latencyHeading: '实时连通延迟',
        testingNow: '正在安全探测节点...',
        cachedTag: '60s 缓存复用',
        latencyNote: '服务器到节点入口的 TCP 连通延迟（内置频次与并发保护，避免过度占用网络资源）。',
        streamingMatrixTitle: '主流流媒体解锁状态',
        sourceProbe: '实时探针检测',
        sourceTags: '节点标签解析',
        statusUnlocked: '已解锁',
        statusRestricted: '仅自制/受限',
        statusLocked: '未解锁',
        statusUnknown: '未标注'
      }
})

const getNodeCacheKey = (server: Pick<Server, 'id' | 'type'>) => `${server.type || 'unknown'}-${server.id}`
const isNodeOptimized = (server: Server) => isOptimizedServer(server, config)
const getCachedNodeResult = (server: Server): NodeTestResult | null => {
  return nodeTestResults.value[getNodeCacheKey(server)] || null
}
const isTestingNode = (server: Server) => testingNodeKey.value === getNodeCacheKey(server)

const startCooldown = (seconds: number) => {
  const target = Math.max(1, Math.ceil(seconds))
  cooldownRemaining.value = target
  if (cooldownTimer) clearInterval(cooldownTimer)
  cooldownTimer = setInterval(() => {
    if (cooldownRemaining.value <= 1) {
      cooldownRemaining.value = 0
      if (cooldownTimer) {
        clearInterval(cooldownTimer)
        cooldownTimer = null
      }
    } else {
      cooldownRemaining.value -= 1
    }
  }, 1000)
}

const getLatencyClassFromResult = (res: NodeTestResult | null): string => {
  if (!res || res.probeStatus === 'unconfigured') return 'is-pending'
  if (!res.online || res.latencyMs === null) return 'is-bad'
  if (res.latencyMs < 80) return 'is-good'
  if (res.latencyMs <= 180) return 'is-mid'
  return 'is-bad'
}

const getLatencyClass = (server: Server): string => {
  return getLatencyClassFromResult(getCachedNodeResult(server))
}

const formatResultLatency = (res: NodeTestResult | null): string => {
  if (!res) return nodeTestLabels.value.pendingTest
  if (res.probeStatus === 'unconfigured') return nodeTestLabels.value.unconfigured
  if (!res.online || res.latencyMs === null) return nodeTestLabels.value.timeout
  return `${res.latencyMs} ms`
}

const getLatencyDisplayText = (server: Server): string => {
  if (isTestingNode(server)) return '...'
  return formatResultLatency(getCachedNodeResult(server))
}

const getTestButtonLabel = (server: Server): string => {
  if (isTestingNode(server)) return nodeTestLabels.value.testingNow
  if (getCachedNodeResult(server)) return nodeTestLabels.value.viewReport
  if (cooldownRemaining.value > 0) return `${nodeTestLabels.value.testAction} (${cooldownRemaining.value}s)`
  return nodeTestLabels.value.testAction
}

const getStreamingStatusText = (status: string): string => {
  if (status === 'unlocked') return nodeTestLabels.value.statusUnlocked
  if (status === 'restricted') return nodeTestLabels.value.statusRestricted
  if (status === 'locked') return nodeTestLabels.value.statusLocked
  return nodeTestLabels.value.statusUnknown
}

const formatCheckedAt = (ts: number): string => {
  if (!ts) return ''
  return new Date(ts * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

const activeTestResult = computed<NodeTestResult | null>(() => {
  if (!activeTestServer.value) return null
  return getCachedNodeResult(activeTestServer.value)
})

const runNodeTest = async (server: Server, forceRetest = false) => {
  if (!nodeTestEnabled.value || !isNodeOptimized(server)) return
  const key = getNodeCacheKey(server)
  const existing = nodeTestResults.value[key]
  if (existing && !forceRetest) {
    activeTestError.value = ''
    return
  }
  if (cooldownRemaining.value > 0) {
    message.warning(`请 ${cooldownRemaining.value} 秒后再发起新测试`)
    return
  }

  testingNodeKey.value = key
  activeTestLoading.value = true
  activeTestError.value = ''
  try {
    const result = await apiClient.testOptimizedNode(server.id, server.type)
    nodeTestResults.value = {
      ...nodeTestResults.value,
      [key]: result
    }
    if (result.probeStatus !== 'unconfigured') {
      const cdSec = Number(config?.NODE_TEST?.USER_COOLDOWN_SECONDS ?? 10)
      if (!result.cached) {
        startCooldown(cdSec)
      } else {
        startCooldown(Math.min(3, cdSec))
      }
    }
  } catch (err: any) {
    const retryAfter = err?.response?.data?.retryAfter
    if (err?.response?.status === 429 && retryAfter) {
      startCooldown(Number(retryAfter))
    }
    const msg = err?.response?.data?.message || err?.message || '节点测试失败，请稍后重试'
    activeTestError.value = msg
    message.error(msg)
  } finally {
    testingNodeKey.value = ''
    activeTestLoading.value = false
  }
}

const handleNodeTestClick = (server: Server) => {
  if (!nodeTestEnabled.value || !isNodeOptimized(server)) return
  activeTestServer.value = server
  activeTestError.value = ''
  showTestModal.value = true
  runNodeTest(server, false)
}

const summaryLabels = computed(() => {
  const isEn = currentLocale.value === 'en-US'
  return isEn
    ? {
        total: 'Total Nodes',
        online: 'Online',
        offline: 'Offline',
        uptime: 'Availability',
        liveStatus: 'Live Health Check',
        regions: 'Regions',
        globalCoverage: 'Global Locations',
        standardRate: '1x Rate Nodes',
        protocols: 'Protocols',
        searchPlaceholder: 'Search node or tag...',
        allProtocols: 'All Protocols'
      }
    : {
        total: '可用节点总数',
        online: '在线',
        offline: '离线',
        uptime: '实时在线率',
        liveStatus: '星轨节点实时巡检',
        regions: '覆盖国家/地区',
        globalCoverage: '多地区低延迟专线',
        standardRate: '1x 标准倍率节点',
        protocols: '支持协议数',
        searchPlaceholder: '搜索节点名称、地区或解锁...',
        allProtocols: '全部协议'
      }
})

// 节点统计与多维筛选
const onlineCount = computed(() => servers.value.filter(isServerOnline).length)
const offlineCount = computed(() => servers.value.length - onlineCount.value)
const optimizedCount = computed(() => servers.value.filter(isNodeOptimized).length)
const onlinePercent = computed(() => {
  if (servers.value.length === 0) return 0
  return Math.round((onlineCount.value / servers.value.length) * 100)
})
const standardRateCount = computed(() =>
  servers.value.filter(s => getNumericRate(s.rate) <= 1).length
)

const protocolOptions = computed(() => {
  const set = new Set<string>()
  servers.value.forEach(s => {
    if (s.type) set.add(s.type)
  })
  return Array.from(set)
})

const regionOptions = computed(() => {
  const map = new Map<string, { code: string; name: string; count: number }>()
  servers.value.forEach(s => {
    const info = getCountryInfo(s.name)
    const prev = map.get(info.code)
    if (prev) {
      prev.count++
    } else {
      map.set(info.code, { code: info.code, name: info.name, count: 1 })
    }
  })
  return Array.from(map.values()).sort((a, b) => b.count - a.count)
})

const filteredServers = computed(() => {
  return servers.value.filter(server => {
    if (statusFilter.value === 'online' && !isServerOnline(server)) return false
    if (statusFilter.value === 'offline' && isServerOnline(server)) return false
    if (optimizedOnly.value && !isNodeOptimized(server)) return false
    if (protocolFilter.value && server.type !== protocolFilter.value) return false
    if (regionFilter.value && getCountryInfo(server.name).code !== regionFilter.value) return false
    if (searchKeyword.value) {
      const q = searchKeyword.value.toLowerCase()
      const nameMatch = server.name.toLowerCase().includes(q)
      const tagMatch = Array.isArray(server.tags) && server.tags.some(t => String(t).toLowerCase().includes(q))
      const countryMatch = getCountryInfo(server.name).name.toLowerCase().includes(q)
      if (!nameMatch && !tagMatch && !countryMatch) return false
    }
    return true
  })
})

// 节点倍率解析与格式化（兼容后端字符串如 "0.50" / "1.00" 及 0 倍率）
const getNumericRate = (rate: number | string | null | undefined): number => {
  if (rate === null || rate === undefined || rate === '') return 1
  const parsed = Number(rate)
  return Number.isFinite(parsed) ? parsed : 1
}

const formatServerRate = (rate: number | string | null | undefined): string => {
  const num = getNumericRate(rate)
  // 去掉无意义的尾随零：0.50 -> 0.5x，1.00 -> 1x，1.50 -> 1.5x
  const formatted = Number.isInteger(num) ? String(num) : String(parseFloat(num.toFixed(2)))
  return `${formatted}x`
}

// 低饱和度协议标签样式
const getProtocolTagStyle = (type: string) => {
  const palette: Record<string, { bg: string; color: string; border: string }> = {
    shadowsocks: { bg: 'rgba(37, 99, 235, 0.08)', color: '#2563eb', border: 'rgba(37, 99, 235, 0.18)' },
    vmess: { bg: 'rgba(41, 135, 115, 0.1)', color: '#1f6b5b', border: 'rgba(41, 135, 115, 0.22)' },
    trojan: { bg: 'rgba(124, 58, 237, 0.08)', color: '#6d28d9', border: 'rgba(124, 58, 237, 0.18)' },
    hysteria: { bg: 'rgba(219, 39, 119, 0.08)', color: '#be185d', border: 'rgba(219, 39, 119, 0.18)' },
    vless: { bg: 'rgba(217, 119, 6, 0.09)', color: '#b45309', border: 'rgba(217, 119, 6, 0.2)' },
    anytls: { bg: 'rgba(14, 116, 144, 0.09)', color: '#0e7490', border: 'rgba(14, 116, 144, 0.2)' }
  }
  const token = palette[type?.toLowerCase()] || {
    bg: 'rgba(100, 116, 139, 0.09)',
    color: '#475569',
    border: 'rgba(100, 116, 139, 0.18)'
  }
  return {
    backgroundColor: token.bg,
    color: token.color,
    borderColor: token.border
  }
}

// 二维码相关
const showQRModal = ref(false)
const selectedServer = ref<Server | null>(null)
const qrCodeRef = ref<HTMLElement | null>(null)



// 分页配置
const pagination = {
  pageSize: 100,
  showSizePicker: true,
  pageSizes: [20, 50, 100, 200, 500],
  showQuickJumper: true
}

// 基础表格列定义（不包含地址列，响应式支持语言切换）
const baseColumns = computed<DataTableColumns<Server>>(() => [
  {
    title: tString('app.servers.colStatus'),
    key: 'status',
    width: 96,
    align: 'center',
    render: (row) => {
      const isOnline = isServerOnline(row)
      return h('span', {
        class: `status-pill ${isOnline ? 'is-online' : 'is-offline'}`
      }, [
        h('span', { class: 'status-pill-dot' }),
        h('span', isOnline ? tString('app.servers.online') : tString('app.servers.offline'))
      ])
    }
  },
  {
    title: tString('app.servers.colName'),
    key: 'name',
    minWidth: 190,
    ellipsis: {
      tooltip: true
    },
    render: (row) => {
      const countryInfo = getCountryInfo(row.name)
      const optimized = nodeTestEnabled.value && isNodeOptimized(row)
      return h('div', { class: 'server-name-cell' }, [
        h('img', {
          src: `/flags/${countryInfo.code.toLowerCase()}.svg`,
          alt: countryInfo.name,
          draggable: false,
          class: 'server-flag-img',
          onError: (e: Event) => {
            const target = e.target as HTMLImageElement
            target.src = '/flags/un.svg'
          },
          onContextmenu: (e: Event) => {
            e.preventDefault()
          }
        }),
        h('span', { class: 'server-name-text' }, row.name),
        optimized ? h('span', { class: 'optimized-badge' }, nodeTestLabels.value.optimizedBadge) : null
      ])
    }
  },
  {
    title: tString('app.servers.colType'),
    key: 'type',
    width: 112,
    align: 'center',
    render: (row) => {
      return h('span', {
        class: 'protocol-pill',
        style: getProtocolTagStyle(row.type)
      }, getServerTypeLabel(row.type))
    }
  }
])

// 地址列定义
const addressColumn = computed(() => ({
  title: tString('app.servers.colAddress'),
  key: 'address',
  minWidth: 170,
  ellipsis: {
    tooltip: true
  },
  render: (row: Server) => h('code', {
    class: 'server-address-code'
  }, `${row.host}:${row.port}`)
}))

// 其他列定义（倍率、解锁、操作）
const otherColumns = computed<DataTableColumns<Server>>(() => [
  {
    title: tString('app.servers.colRate'),
    key: 'rate',
    width: 96,
    align: 'center',
    render: (row) => h('span', {
      class: `rate-pill ${getNumericRate(row.rate) > 1 ? 'is-high' : 'is-normal'}`
    }, formatServerRate(row.rate))
  },
  {
    title: nodeTestLabels.value.colLatency,
    key: 'latency',
    width: 112,
    align: 'center',
    render: (row) => {
      if (!nodeTestEnabled.value || !isNodeOptimized(row)) {
        return h('span', { class: 'latency-muted' }, '—')
      }
      return h('button', {
        type: 'button',
        class: `latency-pill ${getLatencyClass(row)}`,
        disabled: isTestingNode(row),
        onClick: () => handleNodeTestClick(row)
      }, [
        h('span', { class: 'latency-dot', 'aria-hidden': 'true' }),
        h('span', getLatencyDisplayText(row))
      ])
    }
  },
  {
    title: tString('app.servers.mediaUnlock'),
    key: 'unlock',
    minWidth: 200,
    align: 'center',
    titleAlign: 'center',
    render: (row) => {
      // 从真实的tags数据中提取解锁标签，列表最多展示 4 个核心图标，超出折叠为 +N
      const { unlockTags } = separateTags(row.tags)

      if (unlockTags.length === 0) {
        return h('span', { class: 'unlock-empty-text' }, tString('app.servers.none'))
      }

      const visibleTags = unlockTags.slice(0, 4)
      const hiddenCount = unlockTags.length - visibleTags.length

      const children = visibleTags.map((tag: string) => {
        const parsed = parseUnlockTag(tag)
        const restricted = isUnlockRestricted(parsed)
        const iconConfig = getStreamingIconConfig(parsed.service)

        if (!iconConfig.url) {
          return h('span', {
            class: `unlock-text-pill ${restricted ? 'is-warning' : ''}`,
            title: formatUnlockTooltip(parsed)
          }, parsed.displayLabel)
        }

        return h('div', {
          class: 'streaming-icon-wrapper',
          style: {
            position: 'relative',
            display: 'inline-flex',
            justifyContent: 'center',
            alignItems: 'center',
            cursor: 'pointer'
          },
          title: formatUnlockTooltip(parsed)
        }, [
          h('img', {
            src: iconConfig.url,
            alt: parsed.service,
            draggable: false,
            style: {
              height: '22px',
              width: 'auto',
              maxWidth: '68px',
              borderRadius: '4px',
              objectFit: 'contain',
              filter: 'none',
              border: restricted ? '1.5px solid #d97706' : 'none',
              transition: 'transform 0.2s ease',
              cursor: 'pointer',
              userSelect: 'none'
            },
            onMouseenter: (e: Event) => {
              const target = e.target as HTMLImageElement
              target.style.transform = 'scale(1.08)'
            },
            onMouseleave: (e: Event) => {
              const target = e.target as HTMLImageElement
              target.style.transform = 'scale(1)'
            },
            onContextmenu: (e: Event) => {
              e.preventDefault()
            },
            onError: (e: Event) => {
              const target = e.target as HTMLImageElement
              target.style.display = 'none'
              const parent = target.parentElement
              if (parent && !parent.querySelector('.unlock-text-pill')) {
                const pill = document.createElement('span')
                pill.className = 'unlock-text-pill'
                pill.textContent = parsed.displayLabel
                parent.appendChild(pill)
              }
            }
          }),
          restricted ? h('div', {
            class: 'unlock-warn-badge'
          }, '!') : null
        ])
      })

      if (hiddenCount > 0) {
        const optimized = nodeTestEnabled.value && isNodeOptimized(row)
        children.push(
          optimized
            ? h('button', {
                type: 'button',
                class: 'unlock-more-pill',
                onClick: () => handleNodeTestClick(row)
              }, `+${hiddenCount}`)
            : h('span', { class: 'unlock-more-pill is-static' }, `+${hiddenCount}`)
        )
      }

      return h('div', {
        style: {
          display: 'flex',
          gap: '8px',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '2px 0'
        }
      }, children)
    }
  },
  {
    title: tString('app.servers.colActions'),
    key: 'qrcode',
    width: 126,
    align: 'center',
    titleAlign: 'center',
    render: (row) => {
      const optimized = nodeTestEnabled.value && isNodeOptimized(row)
      const actionNodes: any[] = []
      if (optimized) {
        actionNodes.push(
          h('button', {
            type: 'button',
            class: 'table-test-btn',
            disabled: isTestingNode(row) || (cooldownRemaining.value > 0 && !getCachedNodeResult(row)),
            onClick: () => handleNodeTestClick(row)
          }, getTestButtonLabel(row))
        )
      }
      if (!isXboard) {
        actionNodes.push(
          h('button', {
            type: 'button',
            class: 'table-qr-btn',
            title: tString('app.servers.viewQr'),
            'aria-label': tString('app.servers.viewQr'),
            onClick: () => showQRCode(row)
          }, [
            h('svg', {
              width: '15',
              height: '15',
              viewBox: '0 0 24 24',
              fill: 'none',
              stroke: 'currentColor',
              'stroke-width': '1.8',
              'stroke-linecap': 'round',
              'stroke-linejoin': 'round'
            }, [
              h('rect', { x: '3', y: '3', width: '7', height: '7', rx: '1' }),
              h('rect', { x: '14', y: '3', width: '7', height: '7', rx: '1' }),
              h('rect', { x: '3', y: '14', width: '7', height: '7', rx: '1' }),
              h('path', { d: 'M14 14h3v3h-3zM17 17h4M17 21h4M14 21h1' })
            ])
          ])
        )
      }
      if (actionNodes.length === 0) {
        return h('span', { class: 'latency-muted' }, '—')
      }
      return h('div', {
        style: {
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '6px',
          width: '100%'
        }
      }, actionNodes)
    }
  }
])

// 动态表格列定义 - 根据配置与后端类型决定是否显示地址列/操作列
const columns = computed<DataTableColumns<Server>>(() => {
  const showAddressColumn = !isXboard && config.FEATURES?.SERVERS_SHOW_ADDRESS_COLUMN !== false
  const tailColumns = isXboard && !nodeTestEnabled.value
    ? otherColumns.value.filter(col => (col as any).key !== 'qrcode')
    : otherColumns.value

  if (showAddressColumn) {
    // 插入地址列到类型列之后
    return [
      ...baseColumns.value,
      addressColumn.value,
      ...tailColumns
    ]
  } else {
    // 不显示地址列
    return [
      ...baseColumns.value,
      ...tailColumns
    ]
  }
})

// 行样式函数
const getRowClassName = (row: Server) => {
  return isServerOnline(row) ? 'server-row-online' : 'server-row-offline'
}

// 获取服务器列表
const fetchServers = async () => {
  loading.value = true
  error.value = ''

  try {
    servers.value = await apiClient.getServers()
  } catch (err: any) {
    error.value = err.response?.data?.message || '获取节点列表失败'
  } finally {
    loading.value = false
  }
}

// 获取协议类型颜色
const getTypeColor = (type: string): string => {
  const typeColors: Record<string, string> = {
    'shadowsocks': '#1890ff',
    'vmess': '#52c41a',
    'trojan': '#722ed1',
    'hysteria': '#eb2f96',
    'vless': '#fa8c16',
    'tuic': '#13c2c2',
    'anytls': '#f759ab'
  }
  return typeColors[type] || '#1890ff'
}

// 标准化后端 tags 字段（兼容数组、JSON 字符串、逗号分隔字符串）
const normalizeServerTags = (tags: unknown): string[] => {
  if (!tags) return []
  if (Array.isArray(tags)) {
    return tags.map(item => String(item || '').trim()).filter(Boolean)
  }
  if (typeof tags === 'string') {
    const trimmed = tags.trim()
    if (!trimmed) return []
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed)
        if (Array.isArray(parsed)) {
          return parsed.map(item => String(item || '').trim()).filter(Boolean)
        }
      } catch {
        // 非法 JSON 时按分隔符拆分
      }
    }
    return trimmed.split(/[,，|]/).map(item => item.trim()).filter(Boolean)
  }
  return []
}

// 流媒体解锁关键词（兼容 v2board-theme-NexGen / NexGen-metronic 及常见后台标签格式）
const unlockKeywordPatterns = [
  /解锁/i,
  /流媒体/i,
  /netflix/i,
  /\bnf\b/i,
  /disney/i,
  /youtube/i,
  /\bytb\b/i,
  /openai/i,
  /chatgpt/i,
  /\bgpt\b/i,
  /claude/i,
  /gemini/i,
  /bahamut/i,
  /巴哈/i,
  /discovery/i,
  /paramount/i,
  /tiktok/i,
  /spotify/i,
  /hbo/i,
  /hulu/i,
  /abema/i,
  /dazn/i,
  /tvb/i,
  /bili/i
]

// 分离标签：将 tags 分为普通标签和流媒体解锁标签
const separateTags = (tags: unknown): { normalTags: string[], unlockTags: string[] } => {
  const list = normalizeServerTags(tags)
  if (list.length === 0) {
    return { normalTags: [], unlockTags: [] }
  }

  const normalTags: string[] = []
  const unlockTags: string[] = []

  list.forEach(tag => {
    const isUnlockTag = unlockKeywordPatterns.some(pattern => pattern.test(tag))
    if (isUnlockTag) {
      unlockTags.push(tag)
    } else {
      normalTags.push(tag)
    }
  })

  return { normalTags, unlockTags }
}

// 获取流媒体图标配置（对应 public/icons/streaming 下的现有资源）
const getStreamingIconConfig = (service: string) => {
  const serviceConfigs: Record<string, { url: string }> = {
    'Netflix': { url: '/icons/streaming/netflix.png' },
    'Disney+': { url: '/icons/streaming/Disney.svg' },
    'Disney': { url: '/icons/streaming/Disney.svg' },
    'YouTube': { url: '/icons/streaming/youtube.png' },
    'OpenAI': { url: '/icons/streaming/OpenAI.png' },
    'Gemini': { url: '/icons/streaming/Gemini.svg' },
    'TikTok': { url: '/icons/streaming/TikTok.svg' },
    'Bahamut': { url: '/icons/streaming/Bahamut.png' },
    'Discovery+': { url: '/icons/streaming/Discovery.svg' },
    'Discovery': { url: '/icons/streaming/Discovery.svg' },
    'Paramount+': { url: '/icons/streaming/Paramount.png' },
    'Paramount': { url: '/icons/streaming/Paramount.png' }
  }

  return serviceConfigs[service] || { url: '' }
}

interface ParsedUnlockTag {
  service: string
  status: string
  region: string | null
  displayLabel: string
}

// 解析解锁标签（同时兼容 "Netflix:Yes(HK)"、"Netflix解锁(US)"、"Gemini (USA)"、"TikTok (US)" 等多种格式）
const parseUnlockTag = (rawTag: string): ParsedUnlockTag => {
  const tag = rawTag.trim()
  const lower = tag.toLowerCase()

  let service = ''
  if (lower.includes('netflix') || /\bnf\b/.test(lower)) {
    service = 'Netflix'
  } else if (lower.includes('disney')) {
    service = 'Disney+'
  } else if (lower.includes('youtube') || /\bytb\b/.test(lower)) {
    service = 'YouTube'
  } else if (lower.includes('openai') || lower.includes('chatgpt') || /\bgpt\b/.test(lower)) {
    service = 'OpenAI'
  } else if (lower.includes('gemini')) {
    service = 'Gemini'
  } else if (lower.includes('tiktok')) {
    service = 'TikTok'
  } else if (lower.includes('bahamut') || tag.includes('巴哈')) {
    service = 'Bahamut'
  } else if (lower.includes('discovery')) {
    service = 'Discovery+'
  } else if (lower.includes('paramount')) {
    service = 'Paramount+'
  } else {
    const colonPrefix = tag.includes(':') ? tag.split(':')[0] : tag
    service = colonPrefix.replace(/解锁.*$/, '').replace(/\s*\([^)]*\)\s*$/, '').trim() || tag
  }

  const regionMatch = tag.match(/\(([^)]+)\)/)
  const region = regionMatch ? regionMatch[1] : null

  let status = 'Yes'
  const colonMatch = tag.match(/^[^:]+:(.+)$/)
  if (colonMatch) {
    const rawStatus = colonMatch[1].replace(/\([^)]+\)$/, '').trim()
    status = rawStatus || 'Yes'
  } else if (tag.includes('不可用') || /\bno\b/i.test(tag)) {
    status = 'No'
  }

  const displayLabel = region ? `${service} (${region})` : (tag.includes(':') ? service : tag)
  return { service, status, region, displayLabel }
}

const isUnlockRestricted = (parsed: ParsedUnlockTag): boolean => {
  const isNo = parsed.status.toLowerCase().includes('no') || parsed.status.includes('不可用')
  return ((parsed.region === 'CN') || (isNo && Boolean(parsed.region))) && parsed.service !== 'YouTube'
}

const formatUnlockTooltip = (parsed: ParsedUnlockTag): string => {
  const regionPart = parsed.region ? ` (${parsed.region})` : ''
  return `${parsed.service}: ${parsed.status}${regionPart}`
}

// 移动端图标加载失败处理
const handleMobileIconError = (event: Event) => {
  const target = event.target as HTMLImageElement
  target.style.display = 'none'
  const parent = target.parentElement
  if (parent && !parent.querySelector('.unlock-text-pill')) {
    const pill = document.createElement('span')
    pill.className = 'unlock-text-pill'
    pill.textContent = target.alt || ''
    parent.appendChild(pill)
  }
}

// 处理移动端图标悬停效果
const handleMobileIconHover = (event: Event) => {
  const img = event.target as HTMLImageElement
  img.style.transform = 'scale(1.1)'
  img.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)'
}

const handleMobileIconLeave = (event: Event) => {
  const img = event.target as HTMLImageElement
  img.style.transform = 'scale(1)'
  img.style.boxShadow = 'none'
}

// 复制服务器信息 (已删除)
// const copyServerInfo = (server: Server) => {
//   const info = `节点: ${server.name}\n类型: ${getServerTypeLabel(server.type)}\n地址: ${server.host}:${server.port}\n倍率: ${server.rate || 1}x`
//   navigator.clipboard.writeText(info).then(() => {
//     message.success('节点信息已复制到剪贴板')
//   }).catch(() => {
//     message.error('复制失败')
//   })
// }

// 连接到服务器 (已删除)
// const connectToServer = (server: Server) => {
//   if (!isServerOnline(server)) {
//     message.warning('该节点当前离线，无法连接')
//     return
//   }

//   // 这里可以添加实际的连接逻辑
//   // 比如生成订阅链接、打开客户端等
//   message.info(`正在连接到 ${server.name}...`)

//   // 示例：复制连接信息
//   const connectionInfo = `${server.type}://${server.host}:${server.port}`
//   navigator.clipboard.writeText(connectionInfo).then(() => {
//     message.success('连接信息已复制到剪贴板')
//   }).catch(() => {
//     message.error('复制失败')
//   })
// }

// 显示二维码
const showQRCode = async (server: Server) => {
  selectedServer.value = server
  showQRModal.value = true

  // 等待模态框渲染完成后生成二维码
  await nextTick()
  generateQRCode(server)
}

// 生成二维码
const generateQRCode = async (server: Server) => {
  if (!qrCodeRef.value) return

  // 清空之前的二维码
  qrCodeRef.value.innerHTML = ''

  try {
    // 生成订阅链接
    const subscriptionLink = generateSubscriptionLink(server)
    console.log('生成的订阅链接:', subscriptionLink)

    // 使用 QRCode 库生成二维码图片
    // 使用 QRCode 库生成二维码图片
    const qrCodeDataUrl = await QRCode.toDataURL(subscriptionLink, {
      width: 200,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      },
      errorCorrectionLevel: 'M'
    })

    // 创建图片元素显示二维码
    const img = document.createElement('img')
    img.src = qrCodeDataUrl
    img.alt = '节点二维码'
    img.style.cssText = `
      width: 200px;
      height: 200px;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    `
    qrCodeRef.value.appendChild(img)
  } catch (error) {
    // 如果生成失败，显示错误信息
    const errorDiv = document.createElement('div')
    errorDiv.style.cssText = `
      width: 200px;
      height: 200px;
      background: #f5f5f5;
      border: 2px dashed #ddd;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      color: #999;
      border-radius: 8px;
    `
    errorDiv.textContent = '二维码生成失败'
    qrCodeRef.value.appendChild(errorDiv)
  }
}

// UTF-8 安全的 Base64 编码函数
const utf8ToBase64 = (str: string): string => {
  try {
    // 使用 TextEncoder 将 UTF-8 字符串转换为字节数组
    const encoder = new TextEncoder()
    const bytes = encoder.encode(str)

    // 将字节数组转换为二进制字符串
    let binary = ''
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i])
    }

    // 使用 btoa 进行 Base64 编码
    return btoa(binary)
  } catch (error) {
    console.error('Base64 编码失败:', error)
    // 降级方案：移除非 ASCII 字符后编码
    const asciiStr = str.replace(/[^\x00-\x7F]/g, '')
    return btoa(asciiStr)
  }
}

// 生成订阅链接
const generateSubscriptionLink = (server: Server): string => {
  // 根据服务器类型生成不同格式的订阅链接
  // 这里是示例格式，实际需要根据后端API和具体协议调整

  const baseInfo = `${server.host}:${server.port}`

  switch (server.type) {
    case 'shadowsocks':
      // shadowsocks://method:password@server:port#name
      return `ss://${baseInfo}#${encodeURIComponent(server.name)}`

    case 'vmess':
      // vmess://base64(json)
      const vmessConfig = {
        v: '2',
        ps: server.name,
        add: server.host,
        port: server.port,
        id: 'uuid-placeholder',
        aid: '0',
        net: 'tcp',
        type: 'none',
        host: '',
        path: '',
        tls: ''
      }
      // 使用 UTF-8 安全的 Base64 编码
      return `vmess://${utf8ToBase64(JSON.stringify(vmessConfig))}`

    case 'trojan':
      // trojan://password@server:port#name
      return `trojan://password-placeholder@${baseInfo}#${encodeURIComponent(server.name)}`

    case 'hysteria':
      // hysteria://server:port?auth=password&upmbps=100&downmbps=100#name
      return `hysteria://${baseInfo}?auth=password-placeholder&upmbps=100&downmbps=100#${encodeURIComponent(server.name)}`

    case 'vless':
      // vless://uuid@server:port?type=tcp&security=none#name
      return `vless://uuid-placeholder@${baseInfo}?type=tcp&security=none#${encodeURIComponent(server.name)}`

    default:
      // 通用格式
      return `${server.type}://${baseInfo}#${encodeURIComponent(server.name)}`
  }
}

// 复制订阅链接（兼容 iOS Safari）
const copySubscriptionLink = async () => {
  if (!selectedServer.value) return

  const link = generateSubscriptionLink(selectedServer.value)
  const ok = await copyText(link)
  if (ok) {
    message.success('订阅链接已复制到剪贴板')
  } else {
    message.error('复制失败')
  }
}



// 同步 URL ?region=XX 筛选参数
const syncRegionFromQuery = () => {
  const rawRegion = String(route.query.region || '').trim().toUpperCase()
  if (!rawRegion) return
  if (regionOptions.value.some(r => r.code === rawRegion)) {
    regionFilter.value = rawRegion
  }
}

watch(
  () => [route.query.region, regionOptions.value.length] as const,
  () => {
    syncRegionFromQuery()
  },
  { immediate: true }
)

// 页面挂载时获取数据
onMounted(() => {
  window.addEventListener('resize', handleWindowResize)
  fetchServers()
})

onUnmounted(() => {
  window.removeEventListener('resize', handleWindowResize)
  if (cooldownTimer) {
    clearInterval(cooldownTimer)
    cooldownTimer = null
  }
})
</script>

<style scoped>
.servers-page {
  width: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
  background: transparent;
  padding: 0;
}

.servers-container {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

/* 加载/错误/空态：严格在内容区水平垂直居中 */
.loading-container,
.error-container,
.empty-container {
  flex: 1;
  width: 100%;
  min-height: 280px;
  display: flex;
  justify-content: center;
  align-items: center;
  background: transparent;
}

/* 节点健康摘要 KPI 四联卡 */
.servers-summary-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 18px;
}

.summary-kpi-card {
  background: rgba(255, 255, 255, 0.90);
  border: 1px solid rgba(15, 23, 42, 0.06);
  border-radius: 16px;
  padding: 16px 18px;
  box-shadow: 0 8px 24px -18px rgba(15, 23, 42, 0.12);
}

.summary-kpi-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.summary-kpi-label {
  font-size: 12.5px;
  font-weight: 500;
  color: #64748b;
}

.summary-kpi-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.summary-kpi-dot.is-blue { background: #0284c7; box-shadow: 0 0 8px rgba(2, 132, 199, 0.45); }
.summary-kpi-dot.is-emerald { background: #10b981; box-shadow: 0 0 8px rgba(16, 185, 129, 0.45); }
.summary-kpi-dot.is-teal { background: #0d9488; box-shadow: 0 0 8px rgba(13, 148, 136, 0.45); }
.summary-kpi-dot.is-amber { background: #f59e0b; box-shadow: 0 0 8px rgba(245, 158, 11, 0.45); }

.summary-kpi-val {
  font-size: 26px;
  font-weight: 750;
  line-height: 1.15;
  color: #0f172a;
  font-variant-numeric: tabular-nums;
  margin-bottom: 4px;
}

.summary-kpi-val.is-emerald {
  color: #059669;
}

.summary-kpi-sub {
  font-size: 12px;
  color: #64748b;
}

/* 节点列表主卡片 */
.servers-table-container {
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.06);
  border-radius: 16px;
  box-shadow:
    0 1px 3px rgba(15, 23, 42, 0.04),
    0 6px 18px rgba(15, 23, 42, 0.04);
  overflow: hidden;
}

/* 顶部筛选与操作工具栏 */
.servers-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 20px;
  border-bottom: 1px solid rgba(15, 23, 42, 0.06);
  background: #ffffff;
  flex-wrap: wrap;
}

.toolbar-left,
.toolbar-right {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.server-search-box {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.search-ico {
  position: absolute;
  left: 11px;
  width: 14px;
  height: 14px;
  color: #94a3b8;
  pointer-events: none;
}

.server-search-input {
  width: 220px;
  height: 34px;
  padding: 0 28px 0 32px;
  border-radius: 10px;
  border: 1px solid rgba(15, 23, 42, 0.10);
  background: #f5f7fb;
  color: #0f172a;
  font-size: 13px;
  outline: none;
  transition: border-color 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease;
}

.server-search-input:focus {
  background: #ffffff;
  border-color: #0284c7;
  box-shadow: 0 0 0 3px rgba(2, 132, 199, 0.14);
}

.search-clear-btn {
  position: absolute;
  right: 8px;
  border: none;
  background: transparent;
  color: #94a3b8;
  font-size: 15px;
  line-height: 1;
  cursor: pointer;
  padding: 2px 4px;
}

.protocol-select {
  height: 34px;
  padding: 0 10px;
  border-radius: 10px;
  border: 1px solid rgba(15, 23, 42, 0.10);
  background: #f5f7fb;
  color: #334155;
  font-size: 12.5px;
  font-weight: 500;
  outline: none;
  cursor: pointer;
}

.region-filter-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: #f8fafc;
  border-bottom: 1px solid rgba(15, 23, 42, 0.05);
  overflow-x: auto;
  scrollbar-width: none;
}

.region-filter-bar::-webkit-scrollbar {
  display: none;
}

.region-chip {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 11px;
  border-radius: 999px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: #ffffff;
  color: #475569;
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.region-chip:hover {
  border-color: rgba(3, 105, 161, 0.30);
  color: #0369a1;
}

.region-chip.is-active {
  background: #0f172a;
  border-color: #0f172a;
  color: #ffffff;
}

.region-chip-flag {
  width: 15px;
  height: 11px;
  border-radius: 2px;
  object-fit: cover;
}

.region-chip-count {
  font-size: 11px;
  opacity: 0.72;
  font-variant-numeric: tabular-nums;
}

.server-filter-tabs {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px;
  background: #eef2f7;
  border: 1px solid rgba(15, 23, 42, 0.06);
  border-radius: 10px;
}

.server-filter-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 6px 13px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: #64748b;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.2;
  cursor: pointer;
  transition: background-color 0.18s ease, color 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
  appearance: none;
  -webkit-appearance: none;
}

.server-filter-btn:hover:not(.is-active) {
  color: #0f172a;
  background: rgba(255, 255, 255, 0.55);
}

.server-filter-btn.is-active {
  color: #0369a1;
  font-weight: 600;
  background: #ffffff;
  border-color: rgba(3, 105, 161, 0.18);
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.07);
}

.server-filter-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 6px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.06);
  color: #64748b;
  font-size: 11px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.server-filter-btn.is-active .server-filter-count {
  background: rgba(14, 165, 233, 0.12);
  color: #0369a1;
}

@media (max-width: 1024px) {
  .servers-summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .servers-summary-grid {
    gap: 10px;
  }

  .server-search-input {
    width: 100%;
  }

  .server-search-box,
  .toolbar-left,
  .toolbar-right {
    width: 100%;
  }

  .toolbar-right {
    justify-content: space-between;
  }

  .region-filter-bar {
    padding: 8px 12px;
    border-radius: 12px;
    margin-bottom: 10px;
    border: 1px solid rgba(15, 23, 42, 0.06);
  }
}

.toolbar-refresh-icon {
  width: 14px;
  height: 14px;
}

.filtered-empty {
  padding: 48px 20px;
  display: flex;
  justify-content: center;
  align-items: center;
}

/* 表格内部单元格精细样式（:deep 穿透 Naive UI 渲染函数节点） */
.servers-data-table :deep(.n-data-table-wrapper) {
  border-radius: 0;
}

.servers-data-table :deep(.n-data-table-th) {
  background-color: #f8faf9;
  color: #64748b;
  font-size: 12.5px;
  font-weight: 600;
  padding: 12px 16px;
  border-bottom: 1px solid rgba(15, 23, 42, 0.06);
}

.servers-data-table :deep(.n-data-table-td) {
  padding: 13px 16px;
  font-size: 13.5px;
  color: #334155;
  border-bottom: 1px solid rgba(15, 23, 42, 0.05);
  background-color: transparent;
}

.servers-data-table :deep(.n-data-table-tr:last-child .n-data-table-td) {
  border-bottom: none;
}

.servers-data-table :deep(.n-data-table-tbody .n-data-table-tr:hover .n-data-table-td) {
  background-color: #f7fbfa;
}

.servers-data-table :deep(.n-data-table__pagination) {
  padding: 14px 20px;
  margin-top: 0;
  border-top: 1px solid rgba(15, 23, 42, 0.05);
}

/* 状态胶囊 */
:deep(.status-pill) {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
}

:deep(.status-pill.is-online) {
  background: #f0f7f5;
  color: #1f6b5b;
  border: 1px solid rgba(41, 135, 115, 0.18);
}

:deep(.status-pill.is-offline) {
  background: #fef2f2;
  color: #b91c1c;
  border: 1px solid rgba(220, 38, 38, 0.16);
}

:deep(.status-pill-dot) {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex-shrink: 0;
}

:deep(.status-pill.is-online .status-pill-dot) {
  background: #10b981;
}

:deep(.status-pill.is-offline .status-pill-dot) {
  background: #ef4444;
}

/* 节点名称与国旗 */
:deep(.server-name-cell) {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

:deep(.server-flag-img) {
  width: 24px;
  height: 17px;
  border-radius: 3.5px;
  border: 1px solid rgba(15, 23, 42, 0.12);
  object-fit: cover;
  flex-shrink: 0;
  user-select: none;
  pointer-events: none;
}

:deep(.server-name-text) {
  font-size: 13.5px;
  font-weight: 600;
  color: #0f172a;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 协议与倍率胶囊 */
:deep(.protocol-pill) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 3px 9px;
  border-radius: 7px;
  border: 1px solid transparent;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.25;
  letter-spacing: 0.01em;
  white-space: nowrap;
}

:deep(.rate-pill) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 3px 9px;
  border-radius: 7px;
  font-size: 12.5px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  line-height: 1.25;
  white-space: nowrap;
  flex-shrink: 0;
}

:deep(.rate-pill.is-normal) {
  background: #f0f7f5;
  color: #1f6b5b;
  border: 1px solid rgba(41, 135, 115, 0.18);
}

:deep(.rate-pill.is-high) {
  background: #fffbeb;
  color: #b45309;
  border: 1px solid rgba(217, 119, 6, 0.22);
}

:deep(.unlock-text-pill) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 11.5px;
  font-weight: 500;
  line-height: 1.3;
  white-space: nowrap;
  background: #f0f7f5;
  color: #1f6b5b;
  border: 1px solid rgba(41, 135, 115, 0.18);
}

:deep(.unlock-text-pill.is-warning) {
  background: #fffbeb;
  color: #b45309;
  border-color: rgba(217, 119, 6, 0.24);
}

/* 服务器地址 */
:deep(.server-address-code) {
  display: inline-block;
  font-size: 12px;
  padding: 3px 8px;
  border-radius: 6px;
  background: #f4f7f6;
  color: #334155;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-variant-numeric: tabular-nums;
}

:deep(.unlock-empty-text) {
  font-size: 12.5px;
  color: #94a3b8;
}

:deep(.unlock-warn-badge) {
  position: absolute;
  top: -4px;
  right: -4px;
  width: 15px;
  height: 15px;
  background: #d97706;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  color: #ffffff;
  font-weight: 700;
  border: 1.5px solid #ffffff;
  line-height: 1;
}

/* 桌面端二维码图标按钮 */
:deep(.table-qr-btn) {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: 1px solid rgba(15, 23, 42, 0.1);
  background: #ffffff;
  color: #475569;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.18s ease, border-color 0.18s ease, color 0.18s ease;
  padding: 0;
}

:deep(.table-qr-btn:hover) {
  background: #f0f7f5;
  border-color: rgba(41, 135, 115, 0.35);
  color: #1f6b5b;
}

/* 移动端节点卡片列表 */
.mobile-server-list {
  display: none;
  padding: 12px;
  flex-direction: column;
  gap: 12px;
}

.mobile-server-item {
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.07);
  border-radius: 14px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
}

.mobile-server-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(15, 23, 42, 0.06);
}

.mobile-server-flag {
  width: 26px;
  height: 18px;
  border-radius: 4px;
  border: 1px solid rgba(15, 23, 42, 0.12);
  object-fit: cover;
  flex-shrink: 0;
  user-select: none;
  pointer-events: none;
}

.mobile-server-name {
  flex: 1;
  min-width: 0;
  font-size: 14.5px;
  font-weight: 600;
  color: #0f172a;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mobile-server-specs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  background: #f8faf9;
  border: 1px solid rgba(15, 23, 42, 0.05);
  border-radius: 10px;
  padding: 10px 0;
}

.mobile-spec-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  padding: 0 10px;
}

.mobile-spec-cell + .mobile-spec-cell {
  border-left: 1px solid rgba(15, 23, 42, 0.07);
}

.mobile-spec-label {
  font-size: 11.5px;
  font-weight: 500;
  color: #64748b;
}

.mobile-server-address {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.mobile-server-unlock {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.mobile-unlock-icons {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  align-items: center;
}

.mobile-streaming-icon {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.mobile-server-footer {
  padding-top: 10px;
  border-top: 1px solid rgba(15, 23, 42, 0.06);
}

.qr-btn-svg {
  width: 15px;
  height: 15px;
}

/* 二维码弹窗样式 */
.qr-modal-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 4px 0 8px;
}

.qr-server-meta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 999px;
  background: #f8faf9;
  border: 1px solid rgba(15, 23, 42, 0.06);
}

.qr-server-flag {
  width: 20px;
  height: 14px;
  border-radius: 3px;
  border: 1px solid rgba(15, 23, 42, 0.12);
  object-fit: cover;
}

.qr-server-name {
  font-size: 13.5px;
  font-weight: 600;
  color: #0f172a;
}

.qr-code-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 16px;
  background: #f8faf9;
  border: 1px solid rgba(15, 23, 42, 0.06);
  border-radius: 14px;
}

.qr-code {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 8px;
  background: #ffffff;
  border-radius: 10px;
}

.qr-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  width: 100%;
}

/* 响应式切换 */
@media (max-width: 768px) {
  .servers-container {
    gap: 14px;
  }

  .servers-table-container {
    background: transparent;
    border: none;
    box-shadow: none;
    overflow: visible;
  }

  .servers-toolbar {
    background: #ffffff;
    border: 1px solid rgba(15, 23, 42, 0.06);
    border-radius: 14px;
    padding: 10px 12px;
    margin-bottom: 12px;
  }

  .server-filter-tabs {
    flex: 1;
    display: flex;
  }

  .server-filter-btn {
    flex: 1;
    padding: 6px 8px;
    font-size: 12.5px;
  }

  .mobile-server-list {
    display: flex;
    padding: 0;
  }

  .desktop-table {
    display: none !important;
  }
}

@media (min-width: 769px) {
  .mobile-server-list {
    display: none !important;
  }

  .desktop-table {
    display: block;
  }
}

/* ==================== 优化节点徽标、实时延迟胶囊与流媒体矩阵弹窗 ==================== */
.mobile-server-name-wrap {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 6px;
}

.mobile-server-name-wrap .mobile-server-name {
  flex: initial;
  min-width: 0;
}

.optimized-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 7px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.25;
  color: #1f6b5b;
  background: rgba(41, 135, 115, 0.12);
  border: 1px solid rgba(41, 135, 115, 0.22);
  flex-shrink: 0;
  white-space: nowrap;
}

.latency-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 3px 9px;
  border-radius: 999px;
  border: 1px solid rgba(15, 23, 42, 0.1);
  background: #f8fafc;
  color: #475569;
  font-size: 12px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  white-space: nowrap;
  transition: transform 0.14s ease, border-color 0.16s ease, background-color 0.16s ease;
}

.latency-pill:hover:not(:disabled) {
  border-color: rgba(41, 135, 115, 0.35);
}

.latency-pill:disabled {
  opacity: 0.7;
  cursor: wait;
}

.latency-pill.is-large {
  padding: 5px 12px;
  font-size: 13.5px;
}

.latency-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #94a3b8;
  flex-shrink: 0;
}

.latency-pill.is-good {
  background: rgba(16, 185, 129, 0.11);
  border-color: rgba(16, 185, 129, 0.26);
  color: #047857;
}

.latency-pill.is-good .latency-dot {
  background: #10b981;
}

.latency-pill.is-mid {
  background: rgba(245, 158, 11, 0.12);
  border-color: rgba(245, 158, 11, 0.28);
  color: #b45309;
}

.latency-pill.is-mid .latency-dot {
  background: #f59e0b;
}

.latency-pill.is-bad {
  background: rgba(239, 68, 68, 0.11);
  border-color: rgba(239, 68, 68, 0.26);
  color: #b91c1c;
}

.latency-pill.is-bad .latency-dot {
  background: #ef4444;
}

.latency-muted {
  color: #94a3b8;
  font-size: 12.5px;
}

.unlock-more-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 2px 7px;
  border-radius: 999px;
  border: 1px solid rgba(41, 135, 115, 0.24);
  background: rgba(41, 135, 115, 0.1);
  color: #1f6b5b;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
}

.unlock-more-pill.is-static {
  cursor: default;
  border-color: rgba(148, 163, 184, 0.28);
  background: rgba(148, 163, 184, 0.12);
  color: #64748b;
}

.table-test-btn {
  padding: 4px 10px;
  border-radius: 8px;
  border: 1px solid rgba(41, 135, 115, 0.28);
  background: rgba(41, 135, 115, 0.1);
  color: #1f6b5b;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.16s ease, border-color 0.16s ease;
}

.table-test-btn:hover:not(:disabled) {
  background: rgba(41, 135, 115, 0.18);
  border-color: rgba(41, 135, 115, 0.45);
}

.table-test-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.mobile-server-specs.has-latency {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.mobile-server-footer {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(0, 1fr));
  gap: 8px;
}

/* 节点测试详情弹窗 */
.node-test-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.node-test-body.is-mobile {
  padding: 14px 18px 18px;
}

.node-test-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.node-test-identity {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.node-test-flag {
  width: 34px;
  height: 24px;
  border-radius: 5px;
  object-fit: cover;
  border: 1px solid rgba(15, 23, 42, 0.08);
  flex-shrink: 0;
}

.node-test-title-col {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.node-test-name-row {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.node-test-name {
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.node-test-meta-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.node-latency-panel {
  padding: 12px 14px;
  border-radius: 12px;
  background: #f8faf9;
  border: 1px solid rgba(15, 23, 42, 0.07);
}

.node-latency-main {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.node-latency-label {
  font-size: 13px;
  font-weight: 600;
  color: #334155;
}

.node-latency-loading,
.node-latency-value-row {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #475569;
}

.node-latency-error {
  font-size: 12.5px;
  color: #dc2626;
  font-weight: 500;
}

.test-cache-tag {
  padding: 2px 7px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 500;
  color: #0369a1;
  background: rgba(14, 165, 233, 0.12);
}

.test-time-text {
  font-size: 11.5px;
  color: #94a3b8;
  font-variant-numeric: tabular-nums;
}

.node-latency-note {
  margin: 8px 0 0;
  font-size: 11.5px;
  color: #64748b;
  line-height: 1.45;
}

.node-streaming-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.node-streaming-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.node-streaming-title {
  font-size: 13.5px;
  font-weight: 600;
  color: #334155;
}

.node-streaming-source {
  font-size: 11.5px;
  color: #64748b;
}

.node-streaming-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.node-streaming-grid.is-mobile {
  grid-template-columns: 1fr;
}

.streaming-matrix-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 11px;
  border-radius: 10px;
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.08);
}

.streaming-card-left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.streaming-card-icon {
  width: 20px;
  height: 20px;
  object-fit: contain;
  border-radius: 4px;
  flex-shrink: 0;
}

.streaming-card-name {
  font-size: 13px;
  font-weight: 600;
  color: #1e293b;
  white-space: nowrap;
}

.streaming-card-right {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.streaming-region-chip {
  padding: 1px 6px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 600;
  background: rgba(15, 23, 42, 0.06);
  color: #475569;
}

.streaming-status-pill {
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
}

.streaming-status-pill.is-unlocked {
  background: rgba(16, 185, 129, 0.12);
  color: #047857;
}

.streaming-status-pill.is-restricted {
  background: rgba(245, 158, 11, 0.14);
  color: #b45309;
}

.streaming-status-pill.is-locked {
  background: rgba(239, 68, 68, 0.12);
  color: #b91c1c;
}

.streaming-status-pill.is-unknown {
  background: rgba(148, 163, 184, 0.16);
  color: #64748b;
}

.node-test-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  width: 100%;
}

.node-test-footer.is-mobile {
  display: grid;
  grid-template-columns: 1fr 1.3fr;
  gap: 10px;
}

/* 深色模式适配 */
:global(html.dark) .optimized-badge {
  background: rgba(41, 135, 115, 0.22);
  border-color: rgba(102, 201, 179, 0.32);
  color: #7cd4c0;
}

:global(html.dark) .latency-pill {
  background: rgba(30, 41, 59, 0.8);
  border-color: rgba(148, 163, 184, 0.18);
  color: #cbd5e1;
}

:global(html.dark) .latency-pill.is-good {
  background: rgba(16, 185, 129, 0.18);
  border-color: rgba(52, 211, 153, 0.3);
  color: #6ee7b7;
}

:global(html.dark) .latency-pill.is-mid {
  background: rgba(245, 158, 11, 0.18);
  border-color: rgba(251, 191, 36, 0.3);
  color: #fcd34d;
}

:global(html.dark) .latency-pill.is-bad {
  background: rgba(239, 68, 68, 0.18);
  border-color: rgba(248, 113, 113, 0.3);
  color: #fca5a5;
}

:global(html.dark) .table-test-btn,
:global(html.dark) .unlock-more-pill {
  background: rgba(41, 135, 115, 0.22);
  border-color: rgba(102, 201, 179, 0.32);
  color: #7cd4c0;
}

:global(html.dark) .node-latency-panel,
:global(html.dark) .streaming-matrix-card {
  background: rgba(30, 41, 59, 0.56);
  border-color: rgba(148, 163, 184, 0.14);
}

:global(html.dark) .node-test-name,
:global(html.dark) .streaming-card-name {
  color: #f1f5f9;
}

:global(html.dark) .node-latency-label,
:global(html.dark) .node-streaming-title {
  color: #cbd5e1;
}

:global(html.dark) .streaming-region-chip {
  background: rgba(148, 163, 184, 0.16);
  color: #cbd5e1;
}
</style>
