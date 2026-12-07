/**
 * 轻量级 GFM Markdown 转 HTML 工具（兼容 marked.parse 调用签名）
 * 完整支持 GFM 表格（| col | col |）、标题、多行合并引用块、列表、分隔线及行内样式。
 */
export interface MarkdownParseOptions {
  breaks?: boolean
  gfm?: boolean
}

const escapeHtmlAttr = (value: string): string =>
  value.replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const renderInline = (text: string): string => {
  let result = text
  // 行内代码
  result = result.replace(/`([^`]+)`/g, '<code>$1</code>')
  // 图片 ![alt](url) —— 必须在链接语法之前处理，避免被误认为普通链接
  result = result.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g, (_m, alt, url, title) => {
    const safeUrl = escapeHtmlAttr(url)
    const safeAlt = escapeHtmlAttr(alt || '')
    const titleAttr = title ? ` title="${escapeHtmlAttr(title)}"` : ''
    return `<img src="${safeUrl}" alt="${safeAlt}"${titleAttr} referrerpolicy="no-referrer" loading="lazy" />`
  })
  // 链接 [text](url)
  result = result.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]+)\)/g, (_m, label, url) => {
    return `<a href="${escapeHtmlAttr(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`
  })
  // 粗体 **text** 或 __text__
  result = result.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  result = result.replace(/__([^_]+)__/g, '<strong>$1</strong>')
  // 删除线 ~~text~~
  result = result.replace(/~~([^~]+)~~/g, '<del>$1</del>')
  // 斜体 *text*
  result = result.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1<em>$2</em>')
  return result
}

// 拆分 GFM 表格行单元格（支持 \| 转义竖线）
const splitTableCells = (line: string): string[] => {
  let trimmed = line.trim()
  if (trimmed.startsWith('|')) trimmed = trimmed.slice(1)
  if (trimmed.endsWith('|') && !trimmed.endsWith('\\|')) trimmed = trimmed.slice(0, -1)
  return trimmed
    .split(/(?<!\\)\|/)
    .map(cell => cell.replace(/\\\|/g, '|').trim())
}

// 检测是否为 GFM 表格对齐分隔行（如 |:---|:---|、| --- | ---: |）
const parseTableAlignments = (line: string): Array<'left' | 'center' | 'right' | null> | null => {
  const trimmed = line.trim()
  if (!trimmed.includes('|') && !trimmed.includes('-')) return null
  const cells = splitTableCells(trimmed)
  if (cells.length === 0) return null
  const isSeparator = cells.every(c => /^:?-{2,}:?$/.test(c))
  if (!isSeparator) return null

  return cells.map(c => {
    const left = c.startsWith(':')
    const right = c.endsWith(':')
    if (left && right) return 'center'
    if (right) return 'right'
    if (left) return 'left'
    return null
  })
}

const isPotentialTableRow = (line: string): boolean => {
  const trimmed = line.trim()
  return trimmed.includes('|') && !/^<\/?(table|thead|tbody|tr|td|th)\b/i.test(trimmed)
}

export function parseMarkdown(source: string, options: MarkdownParseOptions = {}): string {
  if (!source || typeof source !== 'string') return ''
  const breaks = options.breaks !== false
  const lines = source.replace(/\r\n/g, '\n').split('\n')
  const htmlParts: string[] = []
  let inUl = false
  let inOl = false
  let inCodeBlock = false
  let codeBlockLines: string[] = []
  let paragraphLines: string[] = []
  let quoteLines: string[] = []

  const flushParagraph = () => {
    if (paragraphLines.length === 0) return
    const joined = paragraphLines.map(renderInline).join(breaks ? '<br>' : ' ')
    htmlParts.push(`<p>${joined}</p>`)
    paragraphLines = []
  }

  const closeLists = () => {
    if (inUl) {
      htmlParts.push('</ul>')
      inUl = false
    }
    if (inOl) {
      htmlParts.push('</ol>')
      inOl = false
    }
  }

  const flushQuote = () => {
    if (quoteLines.length === 0) return
    const innerHtml = parseMarkdown(quoteLines.join('\n'), options)
    htmlParts.push(`<blockquote>${innerHtml}</blockquote>`)
    quoteLines = []
  }

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i]
    const trimmed = rawLine.trim()

    // 围栏代码块 ```lang ... ```
    if (trimmed.startsWith('```')) {
      flushParagraph()
      closeLists()
      flushQuote()
      if (!inCodeBlock) {
        inCodeBlock = true
        codeBlockLines = []
      } else {
        const escapedCode = codeBlockLines
          .join('\n')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
        htmlParts.push(`<pre><code>${escapedCode}</code></pre>`)
        inCodeBlock = false
        codeBlockLines = []
      }
      continue
    }

    if (inCodeBlock) {
      codeBlockLines.push(rawLine)
      continue
    }

    if (!trimmed) {
      flushParagraph()
      closeLists()
      flushQuote()
      continue
    }

    // 引用块（连续 > 行自动合并为同一个 blockquote）
    const quoteMatch = trimmed.match(/^>\s?(.*)$/)
    if (quoteMatch) {
      flushParagraph()
      closeLists()
      quoteLines.push(quoteMatch[1])
      continue
    } else {
      flushQuote()
    }

    // 块级原生 HTML 行直接透传
    if (/^<\/?(div|p|ul|ol|li|h[1-6]|table|thead|tbody|tr|td|th|hr|blockquote|section|article|style|br)\b/i.test(trimmed)) {
      flushParagraph()
      closeLists()
      htmlParts.push(trimmed)
      continue
    }

    // GFM 表格块解析：当前行为表头，下一行为 |:---|:---| 分隔行
    if (i + 1 < lines.length && isPotentialTableRow(trimmed)) {
      const alignments = parseTableAlignments(lines[i + 1])
      if (alignments) {
        flushParagraph()
        closeLists()

        const headerCells = splitTableCells(trimmed)
        const colCount = Math.max(headerCells.length, alignments.length)

        const thHtml = Array.from({ length: colCount }, (_, colIdx) => {
          const cellText = headerCells[colIdx] ?? ''
          const align = alignments[colIdx]
          const alignStyle =
            align === 'center' || align === 'right' ? ` style="text-align:${align};"` : ''
          const alignAttr = align ? ` align="${align}"${alignStyle}` : ''
          return `<th${alignAttr}>${renderInline(cellText)}</th>`
        }).join('')

        const bodyRowsHtml: string[] = []
        i += 2 // 跳过表头和对齐行
        while (i < lines.length) {
          const rowTrimmed = lines[i].trim()
          if (!rowTrimmed || !isPotentialTableRow(rowTrimmed)) {
            i-- // 回退一行交由外层循环继续处理
            break
          }
          const rowCells = splitTableCells(rowTrimmed)
          const tdHtml = Array.from({ length: colCount }, (_, colIdx) => {
            const cellText = rowCells[colIdx] ?? ''
            const align = alignments[colIdx]
            const alignStyle =
              align === 'center' || align === 'right' ? ` style="text-align:${align};"` : ''
            const alignAttr = align ? ` align="${align}"${alignStyle}` : ''
            return `<td${alignAttr}>${renderInline(cellText)}</td>`
          }).join('')
          bodyRowsHtml.push(`<tr>${tdHtml}</tr>`)
          i++
        }

        htmlParts.push(
          `<table><thead><tr>${thHtml}</tr></thead><tbody>${bodyRowsHtml.join('')}</tbody></table>`
        )
        continue
      }
    }

    // 分隔线
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      flushParagraph()
      closeLists()
      htmlParts.push('<hr>')
      continue
    }

    // 标题 # ~ ######
    const headingMatch = trimmed.match(/^(#{1,6})\s+(.+)$/)
    if (headingMatch) {
      flushParagraph()
      closeLists()
      const level = headingMatch[1].length
      htmlParts.push(`<h${level}>${renderInline(headingMatch[2])}</h${level}>`)
      continue
    }

    // 无序列表
    const ulMatch = trimmed.match(/^[-*+]\s+(.+)$/)
    if (ulMatch) {
      flushParagraph()
      if (inOl) {
        htmlParts.push('</ol>')
        inOl = false
      }
      if (!inUl) {
        htmlParts.push('<ul>')
        inUl = true
      }
      htmlParts.push(`<li>${renderInline(ulMatch[1])}</li>`)
      continue
    }

    // 有序列表
    const olMatch = trimmed.match(/^\d+\.\s+(.+)$/)
    if (olMatch) {
      flushParagraph()
      if (inUl) {
        htmlParts.push('</ul>')
        inUl = false
      }
      if (!inOl) {
        htmlParts.push('<ol>')
        inOl = true
      }
      htmlParts.push(`<li>${renderInline(olMatch[1])}</li>`)
      continue
    }

    closeLists()
    paragraphLines.push(trimmed)
  }

  if (inCodeBlock && codeBlockLines.length > 0) {
    const escapedCode = codeBlockLines
      .join('\n')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
    htmlParts.push(`<pre><code>${escapedCode}</code></pre>`)
  }
  flushParagraph()
  closeLists()
  flushQuote()

  return htmlParts.join('\n')
}

export const marked = {
  parse: parseMarkdown
}
