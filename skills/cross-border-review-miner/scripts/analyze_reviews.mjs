import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const FIELD_ALIASES = {
  reviewId: ['review_id', 'reviewid', 'id', '评论id', '评论编号'],
  rating: ['rating', 'stars', 'star', 'score', '评分', '星级'],
  date: ['date', 'review_date', '评论日期', '日期'],
  variant: ['variant', 'style', 'color', 'size', '型号', '规格', '款式'],
  helpfulVotes: ['helpful_votes', 'helpful', 'votes', '点赞数', '有用数'],
  title: ['title', 'review_title', 'summary', '标题', '评论标题'],
  body: ['body', 'content', 'review_text', 'comment', '评论内容', '正文'],
}

const STOP_WORDS = new Set([
  'a', 'about', 'after', 'all', 'also', 'am', 'an', 'and', 'any', 'are', 'as', 'at',
  'be', 'because', 'been', 'before', 'being', 'between', 'both', 'but', 'by',
  'can', 'cannot', 'could', 'did', 'do', 'does', 'doing', 'done', 'down', 'during',
  'each', 'even', 'every', 'few', 'for', 'from', 'further', 'get', 'gets', 'getting',
  'got', 'had', 'has', 'have', 'having', 'he', 'her', 'here', 'hers', 'herself',
  'him', 'himself', 'his', 'how', 'i', 'if', 'in', 'into', 'is', 'it', 'its', 'itself',
  'just', 'keep', 'keeps', 'kept', 'like', 'made', 'make', 'makes', 'many', 'me',
  'more', 'most', 'much', 'must', 'my', 'myself', 'need', 'needs', 'no', 'nor', 'not',
  'now', 'of', 'off', 'on', 'once', 'one', 'only', 'or', 'other', 'our', 'ours',
  'ourselves', 'out', 'over', 'own', 'really', 'same', 'she', 'should', 'so', 'some',
  'still', 'such', 'than', 'that', 'the', 'their', 'theirs', 'them', 'themselves',
  'then', 'there', 'these', 'they', 'this', 'those', 'through', 'to', 'too', 'try',
  'tried', 'trying', 'under', 'until', 'up', 'use', 'used', 'using', 'very', 'was',
  'we', 'were', 'what', 'when', 'where', 'which', 'while', 'who', 'whom', 'why',
  'will', 'with', 'without', 'would', 'you', 'your', 'yours', 'yourself', 'yourselves',
  'product', 'item', 'thing', 'bought', 'buy', 'ordered', 'order', 'star', 'stars',
  'week', 'weeks', 'day', 'days', 'month', 'months', 'time', 'times', 'two', 'three',
  'first', 'second', 'way', 'well', 'work', 'works', 'working', 'worked',
])

/**
 * RFC-4180 兼容 CSV 状态机解析器（零外部依赖）
 * - 自动剥离 UTF-8 BOM (\uFEFF)
 * - 支持引号内逗号、换行、双引号转义 ""
 * - 支持 \r\n 与 \n 换行，跳过全空行
 * @param {string} text
 * @returns {Array<Record<string, string>>}
 */
export function parseCsv(text) {
  if (typeof text !== 'string') {
    throw new TypeError('parseCsv expects a string input')
  }

  const cleanText = text.replace(/^\uFEFF/, '')
  if (!cleanText.trim()) {
    return []
  }

  const rows = []
  let currentRow = []
  let currentField = ''
  let inQuotes = false

  for (let i = 0; i < cleanText.length; i += 1) {
    const ch = cleanText[i]

    if (inQuotes) {
      if (ch === '"') {
        const nextCh = cleanText[i + 1]
        if (nextCh === '"') {
          currentField += '"'
          i += 1
        } else {
          inQuotes = false
        }
      } else {
        currentField += ch
      }
      continue
    }

    if (ch === '"') {
      inQuotes = true
    } else if (ch === ',') {
      currentRow.push(currentField)
      currentField = ''
    } else if (ch === '\r') {
      if (cleanText[i + 1] === '\n') {
        i += 1
      }
      currentRow.push(currentField)
      rows.push(currentRow)
      currentRow = []
      currentField = ''
    } else if (ch === '\n') {
      currentRow.push(currentField)
      rows.push(currentRow)
      currentRow = []
      currentField = ''
    } else {
      currentField += ch
    }
  }

  // 处理文件末尾无换行符的最后一行
  if (inQuotes || currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField)
    rows.push(currentRow)
  }

  const nonEmptyRows = rows.filter((row) => row.some((cell) => cell.trim() !== ''))
  if (nonEmptyRows.length === 0) {
    return []
  }

  const headers = nonEmptyRows[0].map((header) => header.trim())
  const records = []

  for (let r = 1; r < nonEmptyRows.length; r += 1) {
    const row = nonEmptyRows[r]
    const record = {}
    for (let c = 0; c < headers.length; c += 1) {
      const key = headers[c]
      if (!key) continue
      record[key] = (row[c] ?? '').trim()
    }
    records.push(record)
  }

  return records
}

function buildHeaderResolver(rows) {
  const availableHeaders = new Set()
  for (const row of rows) {
    for (const key of Object.keys(row)) {
      availableHeaders.add(key)
    }
  }

  const lowerToOriginal = new Map()
  for (const header of availableHeaders) {
    const normalized = header.trim().toLowerCase()
    if (!lowerToOriginal.has(normalized)) {
      lowerToOriginal.set(normalized, header)
    }
  }

  const resolved = {}
  for (const [canonical, aliases] of Object.entries(FIELD_ALIASES)) {
    resolved[canonical] = null
    for (const alias of aliases) {
      const match = lowerToOriginal.get(alias.toLowerCase())
      if (match) {
        resolved[canonical] = match
        break
      }
    }
  }

  return resolved
}

function parseRatingValue(raw) {
  if (raw === undefined || raw === null) return null
  const text = String(raw).trim()
  if (!text) return null
  const match = text.match(/(\d+(?:\.\d+)?)/)
  if (!match) return null
  const num = Number(match[1])
  if (!Number.isFinite(num) || num < 1 || num > 5) return null
  return Math.round(num)
}

function parseVotes(raw) {
  if (raw === undefined || raw === null) return 0
  const text = String(raw).trim()
  if (!text) return 0
  const match = text.match(/(\d+)/)
  if (!match) return 0
  const num = Number.parseInt(match[1], 10)
  return Number.isFinite(num) && num >= 0 ? num : 0
}

function extractTerms(text) {
  const matches = text.toLowerCase().match(/[a-z0-9]+(?:-[a-z0-9]+)*/g)
  if (!matches) return []
  return matches.filter((token) => {
    if (token.length < 2) return false
    if (/^\d+$/.test(token)) return false
    return !STOP_WORDS.has(token)
  })
}

/**
 * 汇总差评结构化统计信息
 * @param {Array<Record<string, string>>} rows
 */
export function summarizeReviews(rows) {
  if (!Array.isArray(rows)) {
    throw new TypeError('summarizeReviews expects an array of row objects')
  }

  const resolver = buildHeaderResolver(rows)
  const hasRatingField = Boolean(resolver.rating)

  const ratingDistribution = {
    1: 0,
    2: 0,
    3: 0,
    other: 0,
  }

  const variantMap = new Map()
  const keywordMap = new Map()
  const reviews = []

  rows.forEach((row, index) => {
    const rawRating = resolver.rating ? row[resolver.rating] : ''
    const parsedRating = hasRatingField ? parseRatingValue(rawRating) : null

    if (parsedRating === 1 || parsedRating === 2 || parsedRating === 3) {
      ratingDistribution[String(parsedRating)] += 1
    } else {
      ratingDistribution.other += 1
    }

    const isNegative = !hasRatingField || (parsedRating !== null && parsedRating <= 3)
    if (!isNegative) {
      return
    }

    const reviewId = (resolver.reviewId ? row[resolver.reviewId] : '') || `REV-${String(index + 1).padStart(3, '0')}`
    const date = resolver.date ? row[resolver.date] ?? '' : ''
    const variant = (resolver.variant ? row[resolver.variant] : '') || 'Unspecified'
    const helpfulVotes = parseVotes(resolver.helpfulVotes ? row[resolver.helpfulVotes] : '0')
    const title = resolver.title ? row[resolver.title] ?? '' : ''
    const body = resolver.body ? row[resolver.body] ?? '' : ''

    reviews.push({
      reviewId,
      rating: parsedRating,
      date,
      variant,
      helpfulVotes,
      title,
      body,
    })

    variantMap.set(variant, (variantMap.get(variant) ?? 0) + 1)

    const terms = new Set(extractTerms(`${title} ${body}`))
    for (const term of terms) {
      keywordMap.set(term, (keywordMap.get(term) ?? 0) + 1)
    }
  })

  const variantCounts = Array.from(variantMap.entries())
    .map(([variant, count]) => ({ variant, count }))
    .sort((a, b) => b.count - a.count || a.variant.localeCompare(b.variant))

  const topKeywords = Array.from(keywordMap.entries())
    .map(([term, count]) => ({ term, count }))
    .sort((a, b) => b.count - a.count || a.term.localeCompare(b.term))
    .slice(0, 20)

  return {
    totalRows: rows.length,
    filteredCount: reviews.length,
    ratingDistribution,
    variantCounts,
    topKeywords,
    reviews,
  }
}

function formatReadableSummary(summary, filePath) {
  const pct = (count) =>
    summary.filteredCount > 0 ? `${((count / summary.filteredCount) * 100).toFixed(1)}%` : '0.0%'

  const lines = [
    `=== 竞品差评统计摘要（确定性脚本输出） ===`,
    `数据源: ${filePath}`,
    `总输入行数: ${summary.totalRows}`,
    `有效差评数 (<=3星或无星级字段): ${summary.filteredCount}`,
    `星级分布: 1星=${summary.ratingDistribution['1']} (${pct(summary.ratingDistribution['1'])}) | 2星=${summary.ratingDistribution['2']} (${pct(summary.ratingDistribution['2'])}) | 3星=${summary.ratingDistribution['3']} (${pct(summary.ratingDistribution['3'])}) | 其他=${summary.ratingDistribution.other}`,
    '',
    '变体分布:',
    ...summary.variantCounts.map((item) => `  - ${item.variant}: ${item.count} 条`),
    '',
    '高频问题词根 Top 20 (按包含该词的评论条数):',
    ...summary.topKeywords.map((item, idx) => `  ${String(idx + 1).padStart(2, '0')}. ${item.term} (${item.count})`),
  ]

  return lines.join('\n')
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  const args = process.argv.slice(2)
  const jsonMode = args.includes('--json')
  const fileArg = args.find((arg) => !arg.startsWith('--'))

  if (!fileArg) {
    console.error('用法: node skills/cross-border-review-miner/scripts/analyze_reviews.mjs <file.csv> [--json]')
    process.exitCode = 1
  } else {
    const resolvedPath = path.resolve(fileArg)
    if (!fs.existsSync(resolvedPath)) {
      console.error(`错误: 找不到文件 ${resolvedPath}`)
      process.exitCode = 1
    } else {
      const content = fs.readFileSync(resolvedPath, 'utf8')
      const rows = parseCsv(content)
      const summary = summarizeReviews(rows)
      if (jsonMode) {
        console.log(JSON.stringify(summary, null, 2))
      } else {
        console.log(formatReadableSummary(summary, fileArg))
      }
    }
  }
}
