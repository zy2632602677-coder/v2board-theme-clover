<template>
  <div
    v-if="decodedContent"
    class="plan-content-renderer"
    :class="{
      'is-framed': framed && !isStyledHtmlCard,
      'is-styled-card': isStyledHtmlCard,
      'is-compact': compact
    }"
  >
    <!-- JSON 格式特性列表渲染 -->
    <div v-if="jsonFeatures" class="json-feature-list">
      <div
        v-for="(item, index) in jsonFeatures"
        :key="index"
        class="json-feature-item"
        :class="{ 'is-unsupported': !item.support }"
      >
        <span class="json-feature-icon" :class="item.support ? 'is-supported' : 'is-unsupported'">
          <svg v-if="item.support" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M5 13l4 4L19 7" />
          </svg>
          <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </span>
        <span class="json-feature-text">{{ item.feature }}</span>
      </div>
    </div>

    <!-- HTML / Markdown 内容使用 Shadow DOM 隔离渲染 -->
    <div
      v-else-if="useShadowDOM"
      ref="shadowHostRef"
      class="shadow-content-host"
    ></div>

    <!-- 普通纯文本逐行特性清单渲染 -->
    <div v-else class="plain-feature-list">
      <div
        v-for="(line, index) in plainLines"
        :key="index"
        class="plain-feature-item"
        :class="{ 'is-unsupported': !line.available }"
      >
        <span class="json-feature-icon" :class="line.available ? 'is-supported' : 'is-unsupported'">
          <svg v-if="line.available" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M5 13l4 4L19 7" />
          </svg>
          <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </span>
        <span class="plain-feature-text">{{ line.text }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { parseMarkdown } from '@/utils/markdown'

export interface PlanFeatureItem {
  feature: string
  support: boolean
}

export interface PlanTemplateMeta {
  name?: string | null
  transfer_enable?: number | null
  speed_limit?: number | null
  device_limit?: number | null
}

const props = withDefaults(defineProps<{
  content?: string | null
  framed?: boolean
  compact?: boolean
  plan?: PlanTemplateMeta | null
}>(), {
  content: '',
  framed: false,
  compact: false,
  plan: null
})

const shadowHostRef = ref<HTMLElement | null>(null)

const blockedHtmlTags = new Set(['BASE', 'EMBED', 'FOREIGNOBJECT', 'FORM', 'IFRAME', 'LINK', 'META', 'OBJECT', 'SCRIPT', 'USE'])
const allowedHtmlTags = new Set([
  'A', 'B', 'BLOCKQUOTE', 'BR', 'CIRCLE', 'CODE', 'DEL', 'DIV', 'ELLIPSE', 'EM', 'G',
  'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'HR', 'I', 'IMG', 'INS', 'KBD', 'LI', 'LINE',
  'OL', 'P', 'PATH', 'POLYGON', 'POLYLINE', 'PRE', 'RECT', 'S', 'SECTION', 'SMALL',
  'SPAN', 'STRONG', 'STYLE', 'SUB', 'SUP', 'SVG', 'TABLE', 'TBODY', 'TD', 'TFOOT',
  'TH', 'THEAD', 'TR', 'U', 'UL', 'WBR'
])
const svgTags = new Set(['SVG', 'G', 'PATH', 'CIRCLE', 'ELLIPSE', 'LINE', 'POLYLINE', 'POLYGON', 'RECT'])
const svgAllowedAttrs = new Set([
  'viewbox', 'xmlns', 'width', 'height', 'fill', 'stroke', 'stroke-width',
  'stroke-linecap', 'stroke-linejoin', 'opacity', 'fill-opacity', 'stroke-opacity',
  'd', 'cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'x1', 'y1', 'x2', 'y2', 'points'
])
const unsafeStylePattern = /(?:javascript\s*:|vbscript\s*:|data\s*:\s*text\/html|expression\s*\(|-moz-binding|behavior\s*:)/i

const isSafeHtmlUrl = (value: string, allowDataImage = false) => {
  const url = value.trim()
  if (!url || /^(?:javascript|vbscript|data\s*:\s*text\/html):/i.test(url)) return false
  if (allowDataImage && /^data:image\/(?:png|gif|jpe?g|webp|avif);/i.test(url)) return true
  if (/^(?:https?:|mailto:|tel:|\/\/|\/|\.\.?\/|#)/i.test(url)) return true
  return !/^[a-z][a-z\d+.-]*:/i.test(url)
}

  const isAllowedHtmlAttribute = (tagName: string, attributeName: string) => {
    if (['class', 'id', 'style', 'title'].includes(attributeName)) return true
    if (attributeName.startsWith('aria-') || attributeName.startsWith('data-')) return true
    if (svgTags.has(tagName) && svgAllowedAttrs.has(attributeName)) return true
    if (tagName === 'A') return ['href', 'rel', 'target'].includes(attributeName)
    if (tagName === 'IMG') return ['alt', 'height', 'loading', 'src', 'width'].includes(attributeName)
    if (['TD', 'TH'].includes(tagName)) return ['align', 'colspan', 'rowspan'].includes(attributeName)
    return false
  }

// 清洗 HTML，过滤不安全标签与事件属性
const sanitizePlanHtml = (html: string): string => {
  if (typeof document === 'undefined') return html

  const template = document.createElement('template')
  template.innerHTML = html

  const sanitizeNode = (node: Node) => {
    if (node.nodeType === Node.ELEMENT_NODE) {
      const element = node as HTMLElement
      const tagName = element.tagName.toUpperCase()

      if (blockedHtmlTags.has(tagName)) {
        element.remove()
        return
      }

      if (!allowedHtmlTags.has(tagName)) {
        Array.from(element.childNodes).forEach(sanitizeNode)
        element.replaceWith(...Array.from(element.childNodes))
        return
      }

      Array.from(element.attributes).forEach(attribute => {
        const attributeName = attribute.name.toLowerCase()

        if (
          attributeName.startsWith('on') ||
          attributeName === 'srcdoc' ||
          !isAllowedHtmlAttribute(tagName, attributeName)
        ) {
          element.removeAttribute(attribute.name)
          return
        }

        if (attributeName === 'href' && !isSafeHtmlUrl(attribute.value)) {
          element.removeAttribute(attribute.name)
          return
        }

        if (attributeName === 'src' && !isSafeHtmlUrl(attribute.value, true)) {
          element.removeAttribute(attribute.name)
          return
        }

        if (attributeName === 'style' && unsafeStylePattern.test(attribute.value)) {
          element.removeAttribute(attribute.name)
        }
      })

      if (tagName === 'A' && element.getAttribute('href')) {
        element.setAttribute('target', '_blank')
        element.setAttribute('rel', 'noopener noreferrer')
      }
    }

    Array.from(node.childNodes).forEach(sanitizeNode)
  }

  Array.from(template.content.childNodes).forEach(sanitizeNode)
  return template.innerHTML
}

// 解码可能被转义的 HTML 实体内容并自动替换 Xboard 套餐动态模板变量（{{transfer}} / {{speed}} / {{devices}}）
const interpolatePlanVariables = (raw: string, plan?: PlanTemplateMeta | null): string => {
  let text = raw

  if (plan) {
    // 1. 流量额度（统一换算为 GB 数值）
    const rawTransfer = Number(plan.transfer_enable || 0)
    const transferGb =
      rawTransfer > 1_000_000_000
        ? Math.round((rawTransfer / (1024 * 1024 * 1024)) * 10) / 10
        : rawTransfer
    if (transferGb > 0) {
      text = text.replace(/\{\{\s*(?:transfer|transfer_enable)\s*\}\}/gi, String(transferGb))
    }

    // 2. 速率限制（不限速时自动吞掉紧随其后的冗余 Mbps 单位）
    const rawSpeed = Number(plan.speed_limit || 0)
    if (rawSpeed > 0) {
      text = text.replace(/\{\{\s*(?:speed|speed_limit)\s*\}\}/gi, String(rawSpeed))
    } else {
      text = text.replace(/\{\{\s*(?:speed|speed_limit)\s*\}\}\s*(?:Mbps|MB\/s)?/gi, '不限速率')
    }

    // 3. 设备数量（不限设备时自动吞掉紧随其后的冗余 台/个 单位）
    const rawDevices = Number(plan.device_limit || 0)
    if (rawDevices > 0) {
      text = text.replace(/\{\{\s*(?:devices|device_limit)\s*\}\}/gi, String(rawDevices))
    } else {
      text = text.replace(/\{\{\s*(?:devices|device_limit)\s*\}\}\s*(?:台|个)?/gi, '不限终端')
    }

    // 4. 套餐名称
    if (plan.name) {
      text = text.replace(/\{\{\s*name\s*\}\}/gi, plan.name)
    }
  }

  // 兼容后端已提前将空值替换为“不限制”后遗留的“不限制 Mbps / 不限制 台”
  text = text
    .replace(/(?:不限制|无限制|不限速)\s*Mbps/gi, '不限速率')
    .replace(/(?:不限制|无限制)\s*(?:台|个)/g, '不限终端')

  return text
}

const decodeHtmlContent = (content?: string | null, plan?: PlanTemplateMeta | null): string => {
  if (!content) return ''
  let decoded = content
  if (typeof document !== 'undefined') {
    const textarea = document.createElement('textarea')
    textarea.innerHTML = content
    decoded = textarea.value
  }
  return interpolatePlanVariables(decoded.trim(), plan)
}

// 尝试解析 JSON 特性数组
const parseFeatureJSON = (content: string): PlanFeatureItem[] | null => {
  if (!content.startsWith('[')) return null
  try {
    const parsed = JSON.parse(content)
    if (
      Array.isArray(parsed) &&
      parsed.length > 0 &&
      parsed.every(item => typeof item === 'object' && item !== null && 'feature' in item && 'support' in item)
    ) {
      return parsed as PlanFeatureItem[]
    }
  } catch {
    // 非 JSON 格式
  }
  return null
}

// 检测是否需要 Shadow DOM 渲染（HTML 或富语法 Markdown；纯文本单行/多行走结构化勾选项列表）
const needsShadowDOM = (content: string): boolean => {
  if (parseFeatureJSON(content)) return false
  return (
    content.includes('<') ||
    content.includes('**') ||
    content.includes('__') ||
    content.includes('`') ||
    /\[[^\]]+\]\([^)]+\)/.test(content) ||
    /^#{1,6}\s/m.test(content) ||
    /^\s*[-*+]\s+/m.test(content) ||
    /^\s*>\s+/m.test(content) ||
    /^\s*\|\s*.+\|/m.test(content) ||
    /(?:^|\n)\s*---\s*(?:\n|$)/.test(content) ||
    /^\s*\d+\.\s+/m.test(content)
  )
}

const decodedContent = computed(() => decodeHtmlContent(props.content, props.plan))
const jsonFeatures = computed(() => (decodedContent.value ? parseFeatureJSON(decodedContent.value) : null))
const useShadowDOM = computed(() => (decodedContent.value ? needsShadowDOM(decodedContent.value) : false))

// 检测是否为自带卡片视觉样式的 HTML（如带背景色/渐变/自定义 style 的富文本卡片）
const isStyledHtmlCard = computed(() => {
  const content = decodedContent.value
  if (!content || jsonFeatures.value) return false
  const hasHtmlContainer = /<(div|section|article|table|style)\b/i.test(content)
  if (!hasHtmlContainer) return false
  return /<style\b|style\s*=\s*["'][^"']*(?:background|gradient|border-radius|box-shadow)/i.test(content)
})

const plainLines = computed(() => {
  if (!decodedContent.value || jsonFeatures.value || useShadowDOM.value) return []
  return decodedContent.value
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean)
    .map(raw => {
      const available = !/(?:❌|✗|✘|^×\s*|^\[x\]\s*)/i.test(raw)
      const cleaned = raw.replace(/^(?:✅|✔|✓|√|❌|✗|✘|×|\[x\]|\[\s\])\s*/i, '').trim()
      return {
        text: cleaned || raw,
        available
      }
    })
})

// 将内容转换为安全 HTML（原生 HTML 保留结构，其余按 Markdown 解析）
const processContent = (content: string): string => {
  const isHtmlContent = /<(div|p|span|table|ul|ol|li|h[1-6]|a|img|section|article|style)\b/i.test(content)
  if (isHtmlContent) {
    return content
  }
  return parseMarkdown(content, {
    breaks: true,
    gfm: true
  })
}

const shadowContentStyles = `
  :host {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: auto;
    min-height: 0;
    max-width: 100%;
    color: inherit;
    font-family: inherit;
    font-size: 13.5px;
    line-height: 1.55;
    text-align: left;
    word-break: break-word;
    overflow-wrap: anywhere;
  }

  .plan-content-root {
    width: 100%;
    flex: 1;
    display: flex;
    flex-direction: column;
  }

  .plan-content-root.is-styled-card {
    font-size: 14px;
    line-height: 1.75;
  }

  .plan-content-root,
  .plan-content-root *,
  .plan-content-root *::before,
  .plan-content-root *::after {
    box-sizing: border-box;
    max-width: 100%;
  }

  .plan-content-root > :first-child {
    margin-top: 0;
  }

  .plan-content-root > :last-child {
    margin-bottom: 0;
  }

  .plan-content-root p {
    margin: 0 0 0.55em;
    line-height: 1.55;
  }

  .plan-content-root h1,
  .plan-content-root h2,
  .plan-content-root h3,
  .plan-content-root h4,
  .plan-content-root h5,
  .plan-content-root h6 {
    margin: 0.85em 0 0.45em;
    line-height: 1.38;
    font-weight: 650;
    letter-spacing: -0.01em;
    color: var(--pcr-heading, #0f172a);
  }

  .plan-content-root > h1:first-child,
  .plan-content-root > h2:first-child,
  .plan-content-root > h3:first-child,
  .plan-content-root > h4:first-child {
    margin-top: 0;
  }

  .plan-content-root h1 { font-size: 1.12em; }
  .plan-content-root h2 { font-size: 1.04em; }
  .plan-content-root h3 { font-size: 1em; }
  .plan-content-root h4,
  .plan-content-root h5,
  .plan-content-root h6 { font-size: 0.96em; }

  .plan-content-root strong,
  .plan-content-root b {
    font-weight: 600;
    color: var(--pcr-strong, inherit);
  }

  .plan-content-root ul,
  .plan-content-root ol {
    margin: 0.35em 0 0.65em;
    padding-left: 1.25em;
    list-style-position: outside;
  }

  .plan-content-root ul li::marker {
    color: var(--pcr-accent, #298773);
  }

  .plan-content-root li {
    margin: 0.32em 0;
    line-height: 1.55;
  }

  .plan-content-root hr {
    margin: 0.75em 0;
    border: none;
    border-top: 1px solid rgba(128, 128, 128, 0.22);
  }

  .plan-content-root blockquote {
    margin: 0.65em 0 0;
    padding: 10px 12px;
    background: rgba(148, 163, 184, 0.09);
    border-left: 3px solid var(--pcr-accent, #298773);
    border-radius: 0 10px 10px 0;
    font-size: 12.5px;
    line-height: 1.6;
    opacity: 0.95;
  }

  .plan-content-root blockquote p {
    margin: 0 0 0.3em;
  }

  .plan-content-root blockquote p:last-child,
  .plan-content-root blockquote ul:last-child {
    margin-bottom: 0;
  }

  .plan-content-root code {
    background: rgba(128, 128, 128, 0.12);
    padding: 0.1em 0.35em;
    border-radius: 4px;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.9em;
  }

  .plan-content-root pre {
    margin: 0.5em 0;
    padding: 0.6em 0.75em;
    background: rgba(128, 128, 128, 0.1);
    border-radius: 6px;
    overflow-x: auto;
  }

  .plan-content-root pre code {
    background: none;
    padding: 0;
  }

  .plan-content-root a {
    color: #298773;
    text-decoration: none;
  }

  .plan-content-root a:hover {
    text-decoration: underline;
  }

  .plan-content-root img {
    display: block;
    height: auto;
    margin: 0.5em 0;
    border-radius: 8px;
  }

  .plan-content-root table {
    width: 100%;
    border-collapse: separate;
    border-spacing: 0;
    margin: 0.45em 0 0.75em;
    border-radius: 12px;
    border: 1px solid rgba(148, 163, 184, 0.24);
    overflow: hidden;
    font-size: 13px;
  }

  .plan-content-root thead th {
    padding: 9px 12px;
    background: rgba(148, 163, 184, 0.11);
    font-weight: 600;
    font-size: 12.5px;
    border-bottom: 1px solid rgba(148, 163, 184, 0.20);
    text-align: left;
  }

  .plan-content-root tbody td {
    padding: 8.5px 12px;
    border-bottom: 1px solid rgba(148, 163, 184, 0.14);
    overflow-wrap: anywhere;
  }

  .plan-content-root tbody tr:last-child td {
    border-bottom: none;
  }

  .plan-content-root th:last-child,
  .plan-content-root td:last-child {
    text-align: right;
    font-weight: 500;
  }

  @media (max-width: 480px) {
    :host {
      font-size: 12.5px;
    }

    .plan-content-root.is-styled-card {
      font-size: 12.5px;
      line-height: 1.6;
    }

    .plan-content-root table {
      font-size: 12px;
    }

    .plan-content-root thead th,
    .plan-content-root tbody td {
      padding: 6.5px 8px;
    }
  }
`

const renderShadowContent = () => {
  nextTick(() => {
    const container = shadowHostRef.value
    if (!container || !useShadowDOM.value || !decodedContent.value) return

    const shadowRoot = container.shadowRoot || container.attachShadow({ mode: 'open' })
    const safeHtml = sanitizePlanHtml(processContent(decodedContent.value))
    const rootClass = isStyledHtmlCard.value ? 'plan-content-root is-styled-card' : 'plan-content-root'
    shadowRoot.innerHTML = `<style>${shadowContentStyles}</style><div class="${rootClass}">${safeHtml}</div>`

    // 自带样式的 HTML 单卡片在桌面端等高布局下自然纵向舒展，移动端与紧凑弹窗内保持自然内容高度
    const isNarrowOrCompact = props.compact || (typeof window !== 'undefined' && window.innerWidth <= 768)
    if (isStyledHtmlCard.value && !isNarrowOrCompact) {
      const rootEl = shadowRoot.querySelector('.plan-content-root') as HTMLElement | null
      let current: HTMLElement | null = rootEl
      // 最多向下适配两层单一块级卡片壳（如外框 + 半透明内框），不干扰 grid/table 布局
      for (let depth = 0; depth < 2 && current; depth++) {
        const elementChildren = Array.from(current.children).filter(
          el => el.tagName !== 'STYLE'
        ) as HTMLElement[]
        if (elementChildren.length !== 1) break
        const onlyChild = elementChildren[0]
        if (!['DIV', 'SECTION', 'ARTICLE'].includes(onlyChild.tagName)) break
        const computedDisplay = typeof window !== 'undefined' ? window.getComputedStyle(onlyChild).display : 'block'
        if (computedDisplay === 'block') {
          onlyChild.style.flex = '1'
          onlyChild.style.display = 'flex'
          onlyChild.style.flexDirection = 'column'
          onlyChild.style.justifyContent = 'center'
          current = onlyChild
        } else {
          break
        }
      }
    }
  })
}

onMounted(renderShadowContent)
watch([decodedContent, useShadowDOM, isStyledHtmlCard], renderShadowContent)
</script>

<style scoped>
.plan-content-renderer {
  width: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
  color: inherit;
  text-align: left;
}

.plan-content-renderer.is-framed {
  padding: 14px 16px;
  background: #f8faf9;
  border-radius: 14px;
  border: 1px solid rgba(15, 23, 42, 0.05);
}

.plan-content-renderer.is-styled-card {
  min-height: 210px;
}

.plan-content-renderer.is-styled-card.is-compact {
  min-height: 0;
}

@media (max-width: 768px) {
  .plan-content-renderer.is-styled-card {
    min-height: 0;
  }
}

.shadow-content-host {
  width: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.json-feature-list,
.plain-feature-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.json-feature-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 13.5px;
  line-height: 1.45;
}

.json-feature-item.is-unsupported,
.plain-feature-item.is-unsupported {
  opacity: 0.55;
}

.json-feature-icon {
  flex-shrink: 0;
  width: 16px;
  height: 16px;
  margin-top: 2px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.json-feature-icon.is-supported {
  color: var(--pcr-accent, #298773);
}

.json-feature-icon.is-unsupported {
  color: #94a3b8;
}

.json-feature-icon svg {
  width: 100%;
  height: 100%;
}

.json-feature-text,
.plain-feature-text {
  flex: 1;
  word-break: break-word;
}

.plain-feature-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 13.5px;
  line-height: 1.48;
}
</style>
