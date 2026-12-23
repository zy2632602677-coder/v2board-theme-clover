<template>
  <div class="docs-page">
    <!-- 整页居中加载状态 -->
    <div v-if="loading" class="loading-container">
      <n-spin size="large">
        <template #description>{{ tString('app.docs.loading') }}</template>
      </n-spin>
    </div>

    <!-- 错误状态 -->
    <div v-else-if="error && documents.length === 0" class="error-container">
      <div class="error-icon" aria-hidden="true">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"/>
          <line x1="12" y1="8" x2="12" y2="12"/>
          <line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
      </div>
      <h3>{{ tString('app.common.loadFailed') }}</h3>
      <p>{{ error }}</p>
      <AppButton variant="primary" size="md" @click="loadDocuments">
        {{ tString('app.common.reload') }}
      </AppButton>
    </div>

    <!-- 空状态 -->
    <div v-else-if="documents.length === 0" class="empty-container">
      <div class="empty-icon" aria-hidden="true">
        <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14,2 14,8 20,8"/>
        </svg>
      </div>
      <h3>{{ tString('app.docs.empty') }}</h3>
      <p>{{ tString('app.docs.emptyDesc') }}</p>
    </div>

    <!-- 双栏现代知识库工作台（桌面端左右直读，移动端平滑切换） -->
    <div v-else class="docs-workspace" :class="{ 'is-mobile-reading': mobileReading }">
      <!-- 左侧目录导览面板 -->
      <aside class="docs-sidebar-panel">
        <div class="sidebar-top">
          <div class="sidebar-heading">
            <span class="heading-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
              </svg>
            </span>
            <div>
              <h2 class="heading-title">{{ tString('app.docs.title') }}</h2>
              <span class="heading-count">{{ filteredDocuments.length }} {{ docsCopy.articlesUnit }}</span>
            </div>
          </div>

          <!-- 搜索框 -->
          <div class="docs-search-wrap">
            <svg class="docs-search-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8"/>
              <line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              v-model.trim="searchQuery"
              type="text"
              class="docs-search-input"
              :placeholder="docsCopy.searchPlaceholder"
            />
            <button v-if="searchQuery" type="button" class="docs-search-clear" @click="searchQuery = ''">×</button>
          </div>

          <!-- 分类胶囊 -->
          <div v-if="categories.length > 1" class="category-chips">
            <button
              v-for="category in categories"
              :key="category || '__all__'"
              type="button"
              class="category-chip"
              :class="{ 'is-active': selectedCategory === category }"
              @click="selectedCategory = category"
            >
              {{ category || tString('app.common.all') }}
            </button>
          </div>
        </div>

        <!-- 文档目录列表 -->
        <div class="docs-nav-list">
          <div v-if="filteredDocuments.length === 0" class="nav-empty">
            {{ docsCopy.noMatched }}
          </div>
          <button
            v-for="doc in filteredDocuments"
            :key="doc.id"
            type="button"
            class="doc-nav-item"
            :class="{ 'is-active': activeDoc?.id === doc.id }"
            @click="selectDocument(doc)"
          >
            <div class="doc-nav-top">
              <span v-if="doc.category" class="doc-nav-cat">{{ doc.category }}</span>
              <span class="doc-nav-date">{{ formatDate(doc.updated_at) }}</span>
            </div>
            <div class="doc-nav-title">{{ doc.title }}</div>
          </button>
        </div>
      </aside>

      <!-- 右侧沉浸式正文阅读面板 -->
      <main class="docs-reader-panel">
        <!-- 移动端返回目录吸顶条 -->
        <div class="mobile-reader-bar">
          <button type="button" class="mobile-back-btn" @click="mobileReading = false">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            <span>{{ docsCopy.backToList }}</span>
          </button>
        </div>

        <div v-if="articleLoading" class="reader-loading">
          <n-spin size="medium">
            <template #description>{{ tString('app.docs.loadingContent') }}</template>
          </n-spin>
        </div>

        <div v-else-if="activeDoc" ref="readerScrollRef" class="reader-scroll-area">
          <article class="reader-article">
            <header class="article-header">
              <div class="article-meta-row">
                <span v-if="activeDoc.category" class="article-badge">{{ activeDoc.category }}</span>
                <span class="article-meta-item">{{ tString('app.docs.updatedPrefix') }}{{ formatDate(activeDoc.updated_at) }}</span>
                <span class="article-meta-sep">·</span>
                <span class="article-meta-item">{{ estimatedReadTime }}</span>
              </div>
              <h1 class="article-title">{{ activeDoc.title }}</h1>
            </header>

            <div
              v-if="renderedDocHtml"
              ref="articleBodyRef"
              class="article-body"
              v-html="renderedDocHtml"
            ></div>
            <div v-else class="article-empty">
              {{ tString('app.docs.emptyContent') }}
            </div>

            <!-- 底部上一篇/下一篇导航 + 客服求助 -->
            <footer class="article-footer">
              <div class="article-pager">
                <button
                  v-if="prevDoc"
                  type="button"
                  class="pager-btn is-prev"
                  @click="selectDocument(prevDoc)"
                >
                  <span class="pager-dir">← {{ docsCopy.prev }}</span>
                  <span class="pager-title">{{ prevDoc.title }}</span>
                </button>
                <div v-else></div>

                <button
                  v-if="nextDoc"
                  type="button"
                  class="pager-btn is-next"
                  @click="selectDocument(nextDoc)"
                >
                  <span class="pager-dir">{{ docsCopy.next }} →</span>
                  <span class="pager-title">{{ nextDoc.title }}</span>
                </button>
              </div>

              <div v-if="supportAvailable" class="support-callout">
                <div class="callout-copy">
                  <strong>{{ docsCopy.needHelpTitle }}</strong>
                  <span>{{ docsCopy.needHelpDesc }}</span>
                </div>
                <AppButton variant="soft" size="sm" @click="openSupportChat">
                  {{ docsCopy.contactSupport }}
                </AppButton>
              </div>
            </footer>
          </article>
        </div>

        <div v-else class="reader-placeholder">
          <div class="placeholder-card">
            <div class="placeholder-icon" aria-hidden="true">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
              </svg>
            </div>
            <h3>{{ tString('app.docs.title') }}</h3>
            <p>{{ tString('app.docs.clickToView') }}</p>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick, watch } from 'vue'
import { NSpin } from 'naive-ui'
import { apiClient, type DocumentInfo } from '@/api/client'
import AppButton from '@/components/ui/AppButton.vue'
import { useGlobalI18n } from '@/i18n'
import { isSupportEnabled, openSupportChat } from '@/utils/support'
import { useMessage } from '@/composables/useToast'
import { parseMarkdown } from '@/utils/markdown'

const { tString, currentLocale } = useGlobalI18n()
const message = useMessage()

const loading = ref(true)
const error = ref('')
const documents = ref<DocumentInfo[]>([])
const selectedCategory = ref('')
const searchQuery = ref('')
const activeDoc = ref<DocumentInfo | null>(null)
const articleLoading = ref(false)
const mobileReading = ref(false)
const readerScrollRef = ref<HTMLElement | null>(null)
const articleBodyRef = ref<HTMLElement | null>(null)
const supportAvailable = isSupportEnabled()

const docsCopy = computed(() => {
  const isEn = currentLocale.value === 'en-US'
  return isEn
    ? {
        articlesUnit: 'articles',
        searchPlaceholder: 'Search guides...',
        noMatched: 'No matching articles found',
        backToList: 'All Guides',
        prev: 'Previous',
        next: 'Next',
        minRead: 'min read',
        needHelpTitle: 'Still have questions?',
        needHelpDesc: 'Our online support team is ready to assist with client setup.',
        contactSupport: 'Live Support',
        copied: 'Copied to clipboard'
      }
    : {
        articlesUnit: '篇教程',
        searchPlaceholder: '搜索客户端或使用教程...',
        noMatched: '未找到匹配的教程文档',
        backToList: '返回文档目录',
        prev: '上一篇',
        next: '下一篇',
        minRead: '分钟阅读',
        needHelpTitle: '配置过程中遇到疑问？',
        needHelpDesc: '在线客服可为您提供各平台客户端导入与连接排查支持。',
        contactSupport: '联系在线客服',
        copied: '已复制到剪贴板'
      }
})

const categories = computed(() => {
  const cats = ['']
  documents.value.forEach(doc => {
    if (doc.category && !cats.includes(doc.category)) {
      cats.push(doc.category)
    }
  })
  return cats
})

const filteredDocuments = computed(() => {
  return documents.value.filter(doc => {
    if (selectedCategory.value && doc.category !== selectedCategory.value) return false
    if (searchQuery.value) {
      const q = searchQuery.value.toLowerCase()
      const hitTitle = doc.title?.toLowerCase().includes(q)
      const hitCat = doc.category?.toLowerCase().includes(q)
      if (!hitTitle && !hitCat) return false
    }
    return true
  })
})

const currentIndex = computed(() => {
  if (!activeDoc.value) return -1
  return filteredDocuments.value.findIndex(d => d.id === activeDoc.value?.id)
})

const prevDoc = computed(() =>
  currentIndex.value > 0 ? filteredDocuments.value[currentIndex.value - 1] : null
)

const nextDoc = computed(() =>
  currentIndex.value >= 0 && currentIndex.value < filteredDocuments.value.length - 1
    ? filteredDocuments.value[currentIndex.value + 1]
    : null
)

const estimatedReadTime = computed(() => {
  const text = (activeDoc.value?.content || '').replace(/<[^>]+>/g, '')
  const minutes = Math.max(1, Math.ceil(text.length / 450))
  return `${minutes} ${docsCopy.value.minRead}`
})

// 解析并规范化文档内容（兼容 Markdown、HTML 及混合格式，自动修复相对路径图片与防盗链）
const renderedDocHtml = computed(() => {
  const raw = activeDoc.value?.content
  if (!raw || typeof raw !== 'string') return ''

  let content = raw.trim()
  // 如果被转义为 HTML 实体，先还原
  if (typeof document !== 'undefined' && /^&lt;[a-z!/]/i.test(content)) {
    const ta = document.createElement('textarea')
    ta.innerHTML = content
    content = ta.value.trim()
  }

  // 判断是否为完整 HTML 文档/块，若是纯 Markdown 或含 Markdown 语法则转 HTML
  const looksLikePureHtml = /^<(div|p|h[1-6]|ul|ol|table|section|article|blockquote)\b/i.test(content)
  let html = looksLikePureHtml
    ? content
    : parseMarkdown(content, { breaks: true, gfm: true })

  // 规范化图片地址（若为 /storage/ 等相对路径，拼接配置的后端域名）并添加 no-referrer 防止图床防盗链裂图
  if (typeof document !== 'undefined') {
    const backendBase = String((window as any).V2BOARD_CONFIG?.DEFAULT_API_URL || '').replace(/\/+$/, '')
    const tpl = document.createElement('template')
    tpl.innerHTML = html
    tpl.content.querySelectorAll('img').forEach(img => {
      const src = (img.getAttribute('src') || '').trim()
      if (src.startsWith('/') && !src.startsWith('//') && backendBase) {
        img.setAttribute('src', `${backendBase}${src}`)
      }
      if (!img.getAttribute('referrerpolicy')) {
        img.setAttribute('referrerpolicy', 'no-referrer')
      }
      if (!img.getAttribute('loading')) {
        img.setAttribute('loading', 'lazy')
      }
    })
    tpl.content.querySelectorAll('a[href]').forEach(a => {
      a.setAttribute('target', '_blank')
      a.setAttribute('rel', 'noopener noreferrer')
    })
    html = tpl.innerHTML
  }

  return html
})

const decorateCodeBlocks = () => {
  nextTick(() => {
    const body = articleBodyRef.value
    if (!body) return
    const pres = body.querySelectorAll('pre')
    pres.forEach(pre => {
      if (pre.querySelector('.doc-copy-code-btn')) return
      pre.style.position = 'relative'
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.className = 'doc-copy-code-btn'
      btn.textContent = 'Copy'
      btn.addEventListener('click', () => {
        const codeText = pre.querySelector('code')?.textContent || pre.textContent || ''
        navigator.clipboard?.writeText(codeText.trim()).then(() => {
          btn.textContent = 'Copied'
          message.success(docsCopy.value.copied)
          setTimeout(() => {
            btn.textContent = 'Copy'
          }, 1600)
        })
      })
      pre.appendChild(btn)
    })
  })
}

const selectDocument = async (doc: DocumentInfo, openMobile = true) => {
  if (openMobile) {
    mobileReading.value = true
  }
  activeDoc.value = doc
  readerScrollRef.value?.scrollTo({ top: 0, behavior: 'smooth' })

  if (!doc.content) {
    try {
      articleLoading.value = true
      const fullDoc = await apiClient.getDocumentById(doc.id)
      activeDoc.value = fullDoc
      const idx = documents.value.findIndex(d => d.id === doc.id)
      if (idx >= 0) {
        documents.value[idx] = { ...documents.value[idx], ...fullDoc }
      }
    } catch (err: any) {
      message.error(err.message || '获取文档详情失败')
    } finally {
      articleLoading.value = false
    }
  }
  decorateCodeBlocks()
}

const loadDocuments = async () => {
  try {
    loading.value = true
    error.value = ''
    documents.value = await apiClient.getDocuments()
    documents.value.sort((a, b) => {
      if (a.sort !== b.sort) return a.sort - b.sort
      return b.updated_at - a.updated_at
    })
    // 进入文档页面默认不主动展开文章，等待用户点击目录选择
  } catch (err: any) {
    error.value = err.message || '加载文档失败'
  } finally {
    loading.value = false
  }
}

const formatDate = (timestamp: number) => {
  if (!timestamp) return ''
  return new Date(timestamp * 1000).toLocaleDateString('zh-CN')
}

watch(() => activeDoc.value?.content, () => {
  decorateCodeBlocks()
})

onMounted(() => {
  loadDocuments()
})
</script>

<style scoped>
.docs-page {
  width: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.loading-container,
.error-container,
.empty-container {
  flex: 1;
  min-height: 360px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 40px 24px;
  color: #64748b;
}

.error-icon { color: #ef4444; margin-bottom: 14px; }
.empty-icon { color: #94a3b8; margin-bottom: 14px; }
.error-container h3,
.empty-container h3 {
  margin: 0 0 8px;
  font-size: 18px;
  font-weight: 650;
  color: #0f172a;
}
.error-container p,
.empty-container p {
  margin: 0 0 18px;
  font-size: 14px;
}

/* ==================== 现代双栏知识库工作台 ==================== */
.docs-workspace {
  display: grid;
  grid-template-columns: 310px minmax(0, 1fr);
  gap: 20px;
  height: calc(100vh - var(--header-height, 76px) - 56px);
  min-height: 520px;
}

/* 左侧目录面板 */
.docs-sidebar-panel {
  display: flex;
  flex-direction: column;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid rgba(15, 23, 42, 0.06);
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 10px 28px -18px rgba(15, 23, 42, 0.12);
}

.sidebar-top {
  padding: 18px 16px 14px;
  border-bottom: 1px solid rgba(15, 23, 42, 0.06);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.sidebar-heading {
  display: flex;
  align-items: center;
  gap: 10px;
}

.heading-icon {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: rgba(2, 132, 199, 0.10);
  color: #0369a1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.heading-title {
  margin: 0;
  font-size: 15.5px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.25;
}

.heading-count {
  font-size: 11.5px;
  color: #64748b;
}

.docs-search-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.docs-search-ico {
  position: absolute;
  left: 11px;
  width: 14px;
  height: 14px;
  color: #94a3b8;
  pointer-events: none;
}

.docs-search-input {
  width: 100%;
  height: 36px;
  padding: 0 28px 0 32px;
  border-radius: 10px;
  border: 1px solid rgba(15, 23, 42, 0.09);
  background: #f5f7fb;
  color: #0f172a;
  font-size: 13px;
  outline: none;
  transition: all 0.2s ease;
}

.docs-search-input:focus {
  background: #ffffff;
  border-color: #0284c7;
  box-shadow: 0 0 0 3px rgba(2, 132, 199, 0.14);
}

.docs-search-clear {
  position: absolute;
  right: 8px;
  border: none;
  background: transparent;
  color: #94a3b8;
  font-size: 16px;
  cursor: pointer;
}

.category-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.category-chip {
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: #f8fafc;
  color: #475569;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.18s ease;
}

.category-chip:hover {
  border-color: rgba(3, 105, 161, 0.28);
  color: #0369a1;
}

.category-chip.is-active {
  background: #0f172a;
  border-color: #0f172a;
  color: #ffffff;
}

.docs-nav-list {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.nav-empty {
  padding: 32px 16px;
  text-align: center;
  font-size: 13px;
  color: #94a3b8;
}

.doc-nav-item {
  width: 100%;
  text-align: left;
  padding: 11px 12px;
  border-radius: 12px;
  border: 1px solid transparent;
  background: transparent;
  cursor: pointer;
  transition: all 0.18s ease;
}

.doc-nav-item:hover {
  background: #f4f7fb;
}

.doc-nav-item.is-active {
  background: rgba(14, 165, 233, 0.08);
  border-color: rgba(2, 132, 199, 0.20);
}

.doc-nav-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 4px;
}

.doc-nav-cat {
  font-size: 10.5px;
  font-weight: 650;
  color: #0369a1;
  background: rgba(14, 165, 233, 0.10);
  padding: 1px 7px;
  border-radius: 999px;
}

.doc-nav-date {
  font-size: 11px;
  color: #94a3b8;
}

.doc-nav-title {
  font-size: 13.5px;
  font-weight: 600;
  color: #1e293b;
  line-height: 1.4;
}

.doc-nav-item.is-active .doc-nav-title {
  color: #0369a1;
}

/* 右侧阅读面板 */
.docs-reader-panel {
  display: flex;
  flex-direction: column;
  min-width: 0;
  background: rgba(255, 255, 255, 0.94);
  border: 1px solid rgba(15, 23, 42, 0.06);
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 10px 28px -18px rgba(15, 23, 42, 0.12);
}

.mobile-reader-bar {
  display: none;
}

.reader-loading,
.reader-placeholder {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #64748b;
  padding: 40px;
}

.placeholder-card {
  text-align: center;
  max-width: 340px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.placeholder-icon {
  width: 64px;
  height: 64px;
  border-radius: 20px;
  background: rgba(2, 132, 199, 0.08);
  color: #0369a1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 4px;
}

.placeholder-card h3 {
  margin: 0;
  font-size: 17px;
  font-weight: 650;
  color: #0f172a;
}

.placeholder-card p {
  margin: 0;
  font-size: 13.5px;
  color: #64748b;
}

.reader-scroll-area {
  flex: 1;
  overflow-y: auto;
  padding: 32px 40px 44px;
}

.reader-article {
  max-width: 820px;
  margin: 0 auto;
}

.article-header {
  padding-bottom: 20px;
  margin-bottom: 24px;
  border-bottom: 1px solid rgba(15, 23, 42, 0.07);
}

.article-meta-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 10px;
}

.article-badge {
  padding: 3px 10px;
  border-radius: 999px;
  background: rgba(14, 165, 233, 0.10);
  color: #0369a1;
  font-size: 11.5px;
  font-weight: 650;
}

.article-meta-item,
.article-meta-sep {
  font-size: 12.5px;
  color: #64748b;
}

.article-title {
  margin: 0;
  font-size: 26px;
  line-height: 1.3;
  font-weight: 750;
  letter-spacing: -0.02em;
  color: #0f172a;
}

/* 正文排版 */
.article-body {
  font-size: 15px;
  line-height: 1.78;
  color: #334155;
  word-break: break-word;
}

.article-body :deep(h1),
.article-body :deep(h2),
.article-body :deep(h3),
.article-body :deep(h4) {
  color: #0f172a;
  font-weight: 700;
  margin: 1.4em 0 0.6em;
  line-height: 1.35;
}

.article-body :deep(h2) {
  font-size: 19px;
  padding-bottom: 6px;
  border-bottom: 1px solid rgba(15, 23, 42, 0.06);
}

.article-body :deep(h3) {
  font-size: 16.5px;
}

.article-body :deep(p) {
  margin: 0 0 1em;
}

.article-body :deep(ul),
.article-body :deep(ol) {
  margin: 0.5em 0 1em;
  padding-left: 1.5em;
}

.article-body :deep(li) {
  margin: 0.35em 0;
}

.article-body :deep(a) {
  color: #0284c7;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.article-body :deep(img) {
  max-width: 100%;
  height: auto;
  border-radius: 12px;
  margin: 12px 0;
  border: 1px solid rgba(15, 23, 42, 0.08);
}

.article-body :deep(blockquote) {
  margin: 1em 0;
  padding: 12px 16px;
  border-left: 3px solid #0284c7;
  background: rgba(14, 165, 233, 0.06);
  border-radius: 0 12px 12px 0;
  color: #334155;
}

.article-body :deep(pre) {
  position: relative;
  margin: 1em 0;
  padding: 14px 16px;
  border-radius: 12px;
  background: #0f172a;
  color: #e2e8f0;
  overflow-x: auto;
  font-size: 13px;
  line-height: 1.6;
}

.article-body :deep(.doc-copy-code-btn) {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 3px 9px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(255, 255, 255, 0.10);
  color: #e2e8f0;
  font-size: 11px;
  cursor: pointer;
}

.article-body :deep(.doc-copy-code-btn:hover) {
  background: rgba(255, 255, 255, 0.20);
}

.article-body :deep(code) {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.9em;
  padding: 2px 6px;
  border-radius: 5px;
  background: rgba(15, 23, 42, 0.06);
  color: #0369a1;
}

.article-body :deep(pre code) {
  padding: 0;
  background: transparent;
  color: inherit;
}

.article-body :deep(table) {
  width: 100%;
  border-collapse: collapse;
  margin: 1em 0;
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid rgba(15, 23, 42, 0.08);
}

.article-body :deep(th),
.article-body :deep(td) {
  padding: 9px 12px;
  border-bottom: 1px solid rgba(15, 23, 42, 0.06);
  text-align: left;
  font-size: 13.5px;
}

.article-body :deep(th) {
  background: #f8fafc;
  font-weight: 650;
}

/* 底部翻页与客服入口 */
.article-footer {
  margin-top: 36px;
  padding-top: 24px;
  border-top: 1px solid rgba(15, 23, 42, 0.07);
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.article-pager {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.pager-btn {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 14px;
  border-radius: 14px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: #f8fafc;
  cursor: pointer;
  text-align: left;
  transition: all 0.2s ease;
}

.pager-btn.is-next {
  text-align: right;
}

.pager-btn:hover {
  background: #ffffff;
  border-color: rgba(3, 105, 161, 0.28);
}

.pager-dir {
  font-size: 11.5px;
  font-weight: 600;
  color: #0369a1;
}

.pager-title {
  font-size: 13.5px;
  font-weight: 600;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.support-callout {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 18px;
  border-radius: 14px;
  background: linear-gradient(135deg, rgba(240, 249, 255, 0.9) 0%, rgba(240, 253, 250, 0.9) 100%);
  border: 1px solid rgba(14, 165, 233, 0.18);
}

.callout-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.callout-copy strong {
  font-size: 13.5px;
  color: #0f172a;
}

.callout-copy span {
  font-size: 12px;
  color: #64748b;
}

/* ==================== 平板与移动端单栏平滑切换 ==================== */
@media (max-width: 960px) {
  .docs-workspace {
    grid-template-columns: minmax(0, 1fr);
    height: auto;
    min-height: 0;
  }

  .docs-sidebar-panel,
  .docs-reader-panel {
    min-width: 0;
    max-width: 100%;
  }

  .article-body :deep(pre),
  .article-body :deep(table) {
    max-width: 100%;
    overflow-x: auto;
  }

  .docs-reader-panel {
    display: none;
  }

  .docs-workspace.is-mobile-reading .docs-sidebar-panel {
    display: none;
  }

  .docs-workspace.is-mobile-reading .docs-reader-panel {
    display: flex;
  }

  .mobile-reader-bar {
    display: flex;
    align-items: center;
    padding: 10px 14px;
    border-bottom: 1px solid rgba(15, 23, 42, 0.06);
    background: #f8fafc;
  }

  .mobile-back-btn {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    border: none;
    background: transparent;
    color: #0369a1;
    font-size: 13.5px;
    font-weight: 600;
    cursor: pointer;
    padding: 4px 6px;
  }

  .reader-scroll-area {
    padding: 20px 18px 28px;
  }

  .article-title {
    font-size: 21px;
  }

  .article-pager {
    grid-template-columns: 1fr;
  }

  .support-callout {
    flex-direction: column;
    align-items: flex-start;
  }
}

/* ==================== 深色模式适配 ==================== */
:global(html.dark) .docs-sidebar-panel,
:global(html.dark) .docs-reader-panel {
  background: rgba(17, 26, 39, 0.92);
  border-color: rgba(148, 163, 184, 0.14);
}

:global(html.dark) .sidebar-top,
:global(html.dark) .article-header,
:global(html.dark) .article-footer,
:global(html.dark) .mobile-reader-bar {
  border-color: rgba(148, 163, 184, 0.12);
}

:global(html.dark) .mobile-reader-bar {
  background: #0f172a;
}

:global(html.dark) .heading-title,
:global(html.dark) .article-title,
:global(html.dark) .doc-nav-title,
:global(html.dark) .pager-title,
:global(html.dark) .callout-copy strong,
:global(html.dark) .article-body :deep(h1),
:global(html.dark) .article-body :deep(h2),
:global(html.dark) .article-body :deep(h3),
:global(html.dark) .article-body :deep(h4) {
  color: #f1f5f9;
}

:global(html.dark) .docs-search-input,
:global(html.dark) .category-chip,
:global(html.dark) .pager-btn {
  background: #0f172a;
  border-color: rgba(148, 163, 184, 0.16);
  color: #cbd5e1;
}

:global(html.dark) .category-chip.is-active {
  background: #0284c7;
  border-color: #0284c7;
  color: #ffffff;
}

:global(html.dark) .doc-nav-item:hover {
  background: rgba(148, 163, 184, 0.08);
}

:global(html.dark) .doc-nav-item.is-active {
  background: rgba(56, 189, 248, 0.12);
  border-color: rgba(56, 189, 248, 0.25);
}

:global(html.dark) .doc-nav-item.is-active .doc-nav-title,
:global(html.dark) .pager-dir,
:global(html.dark) .mobile-back-btn {
  color: #38bdf8;
}

:global(html.dark) .article-body {
  color: #cbd5e1;
}

:global(html.dark) .article-body :deep(code) {
  background: rgba(148, 163, 184, 0.14);
  color: #7dd3fc;
}

:global(html.dark) .support-callout {
  background: linear-gradient(135deg, rgba(14, 165, 233, 0.12) 0%, rgba(13, 148, 136, 0.10) 100%);
  border-color: rgba(56, 189, 248, 0.20);
}
</style>
