import { DEFAULT_PROHIBITED_LEXICON, LEXICON_CATEGORIES } from './listingLexicon.js'

const utf8Encoder = new TextEncoder()

const FIELD_KEYS = ['title', 'bullets', 'description', 'searchTerms']

const FIELD_LABELS = {
  title: 'Title（商品标题）',
  bullets: 'Bullet Points（五点描述）',
  description: 'Description（商品详情）',
  searchTerms: 'Search Terms（后台搜索词）',
}

const PLATFORM_LABELS = {
  amazon: 'Amazon（250B Search Terms 严格标准）',
  shopify: 'Shopify 独立站（SEO & 合规通用）',
  tiktok: 'TikTok Shop（短文案高敏词拦截）',
}

const RISK_LEVEL_LABELS = {
  safe: '低风险 / 合规通过',
  warning: '存在中低风险警告项，建议优化',
  danger: '存在高危违禁词，强烈建议立即整改',
}

const SEARCH_STATUS_LABELS = {
  empty: '未填写',
  ok: '正常（充裕）',
  warning: '接近 250B 上限（注意精简）',
  exceeded: '已超出 250B 上限（后台可能被截断）',
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * 构建具备词边界、弹性空白与大小写不敏感能力的匹配正则
 * @param {string} phrase
 * @returns {RegExp | null}
 */
function buildTermRegex(phrase) {
  if (typeof phrase !== 'string') return null
  const trimmed = phrase.trim()
  if (!trimmed) return null

  const parts = trimmed.split(/\s+/)
  const body = parts.map(escapeRegExp).join('\\s+')

  const firstChar = trimmed[0]
  const lastChar = trimmed[trimmed.length - 1]
  const leftBoundary = /^[A-Za-z0-9#$%@+]/.test(firstChar) ? '(?<![A-Za-z0-9])' : ''
  const rightBoundary = /[A-Za-z0-9]/.test(lastChar) ? '(?![A-Za-z0-9])' : ''

  return new RegExp(`${leftBoundary}${body}${rightBoundary}`, 'gi')
}

function createEmptySummary() {
  return {
    totalHits: 0,
    highCount: 0,
    mediumCount: 0,
    byCategory: {
      fda_medical: 0,
      ip_trademark: 0,
      exaggerated_claims: 0,
      restricted_policy: 0,
    },
    uniqueTerms: [],
  }
}

/**
 * 1. 扫描文本中的违禁词与敏感词，返回互斥不重叠的匹配区间与结构化片段
 * @param {string} text
 * @param {import('./listingLexicon.js').DEFAULT_PROHIBITED_LEXICON} [lexicon]
 */
export function scanProhibitedWords(text, lexicon = DEFAULT_PROHIBITED_LEXICON) {
  const safeText = typeof text === 'string' ? text : ''
  if (safeText.length === 0) {
    return {
      matches: [],
      segments: [],
      summary: createEmptySummary(),
    }
  }

  const activeLexicon = Array.isArray(lexicon) ? lexicon : DEFAULT_PROHIBITED_LEXICON
  const candidates = []

  for (let ruleIndex = 0; ruleIndex < activeLexicon.length; ruleIndex += 1) {
    const rule = activeLexicon[ruleIndex]
    if (!rule || typeof rule.term !== 'string') continue

    const rawPhrases = [rule.term, ...(Array.isArray(rule.aliases) ? rule.aliases : [])]
    const seenPhrase = new Set()

    for (const rawPhrase of rawPhrases) {
      if (typeof rawPhrase !== 'string') continue
      const normalized = rawPhrase.trim().toLowerCase()
      if (!normalized || seenPhrase.has(normalized)) continue
      seenPhrase.add(normalized)

      const regex = buildTermRegex(rawPhrase)
      if (!regex) continue

      for (const m of safeText.matchAll(regex)) {
        const matchedText = m[0]
        if (!matchedText) continue
        const start = m.index ?? 0
        const end = start + matchedText.length
        candidates.push({
          rule,
          ruleIndex,
          start,
          end,
          matchedText,
        })
      }
    }
  }

  // 排序：start 升序 -> 匹配长度降序 -> 高危优先 -> 词库原顺序
  candidates.sort((a, b) => {
    if (a.start !== b.start) return a.start - b.start
    const lenDiff = b.end - b.start - (a.end - a.start)
    if (lenDiff !== 0) return lenDiff
    if (a.rule.severity !== b.rule.severity) {
      return a.rule.severity === 'high' ? -1 : 1
    }
    return a.ruleIndex - b.ruleIndex
  })

  // 重叠消解：丢弃与已接受区间重叠的匹配
  const matches = []
  let lastEnd = 0
  for (const item of candidates) {
    if (item.start < lastEnd) continue
    lastEnd = item.end

    const matchRecord = {
      ruleId: item.rule.id,
      term: item.rule.term,
      matchedText: item.matchedText,
      category: item.rule.category,
      severity: item.rule.severity,
      reason: item.rule.reason,
      suggestion: item.rule.suggestion,
      start: item.start,
      end: item.end,
    }
    if (typeof item.rule.safeReplacement === 'string' && item.rule.safeReplacement.length > 0) {
      matchRecord.safeReplacement = item.rule.safeReplacement
    }
    matches.push(matchRecord)
  }

  // 构造无缝覆盖原文的 segments
  const segments = []
  let cursor = 0
  for (const match of matches) {
    if (match.start > cursor) {
      segments.push({
        text: safeText.slice(cursor, match.start),
        isMatch: false,
      })
    }
    segments.push({
      text: safeText.slice(match.start, match.end),
      isMatch: true,
      match,
    })
    cursor = match.end
  }
  if (cursor < safeText.length) {
    segments.push({
      text: safeText.slice(cursor),
      isMatch: false,
    })
  }

  // 聚合统计 summary
  const summary = createEmptySummary()
  summary.totalHits = matches.length

  const uniqueMap = new Map()
  for (const match of matches) {
    if (match.severity === 'high') {
      summary.highCount += 1
    } else {
      summary.mediumCount += 1
    }

    if (Object.prototype.hasOwnProperty.call(summary.byCategory, match.category)) {
      summary.byCategory[match.category] += 1
    }

    const existing = uniqueMap.get(match.ruleId)
    if (existing) {
      existing.count += 1
    } else {
      const entry = {
        ruleId: match.ruleId,
        term: match.term,
        category: match.category,
        severity: match.severity,
        count: 1,
        reason: match.reason,
        suggestion: match.suggestion,
      }
      if (match.safeReplacement) {
        entry.safeReplacement = match.safeReplacement
      }
      uniqueMap.set(match.ruleId, entry)
    }
  }

  summary.uniqueTerms = Array.from(uniqueMap.values())

  return {
    matches,
    segments,
    summary,
  }
}

/**
 * 2. Search Terms UTF-8 字节精确校验、标点与重复词清理及安全截断
 * @param {string} rawText
 * @param {number} [maxBytes=250]
 */
export function analyzeSearchTerms(rawText, maxBytes = 250) {
  const text = typeof rawText === 'string' ? rawText : ''
  const limit =
    typeof maxBytes === 'number' && Number.isFinite(maxBytes) && maxBytes >= 0
      ? Math.floor(maxBytes)
      : 250

  const bytes = utf8Encoder.encode(text).length
  const remainingBytes = Math.max(0, limit - bytes)
  const overBytes = Math.max(0, bytes - limit)

  let status = 'ok'
  if (bytes === 0) {
    status = 'empty'
  } else if (bytes > limit) {
    status = 'exceeded'
  } else if (bytes > limit * 0.85) {
    status = 'warning'
  }

  // 检测多余标点（如 , ; | 等）
  const punctuationMatches = text.match(/[,，;；|、!！?？"“”]/g) || []
  const redundantPunctuation = Array.from(new Set(punctuationMatches))

  // 清理多余标点并拆分 token 做大小写不敏感去重
  const cleanedText = text.replace(/[,，;；|、!！?？"“”]+/g, ' ').trim()
  const rawTokens = cleanedText ? cleanedText.split(/\s+/) : []

  const seenTokens = new Set()
  const dedupedTokens = []
  const duplicateSet = new Set()

  for (const token of rawTokens) {
    const lower = token.toLowerCase()
    if (seenTokens.has(lower)) {
      duplicateSet.add(lower)
    } else {
      seenTokens.add(lower)
      dedupedTokens.push(token)
    }
  }

  const duplicateTokens = Array.from(duplicateSet)
  const optimizedText = dedupedTokens.join(' ')
  const optimizedBytes = utf8Encoder.encode(optimizedText).length

  // 安全截断：优先按完整词累加；若首个单 token 已超过 limit，则按 Unicode 码点安全退让截断
  const keptTokens = []
  for (const token of dedupedTokens) {
    if (keptTokens.length === 0) {
      if (utf8Encoder.encode(token).length <= limit) {
        keptTokens.push(token)
      } else {
        let truncated = ''
        for (const codePoint of Array.from(token)) {
          const next = truncated + codePoint
          if (utf8Encoder.encode(next).length > limit) {
            break
          }
          truncated = next
        }
        if (truncated.length > 0) {
          keptTokens.push(truncated)
        }
        break
      }
    } else {
      const candidate = `${keptTokens.join(' ')} ${token}`
      if (utf8Encoder.encode(candidate).length <= limit) {
        keptTokens.push(token)
      } else {
        break
      }
    }
  }

  const safeTruncatedText = keptTokens.join(' ')
  const safeTruncatedBytes = utf8Encoder.encode(safeTruncatedText).length

  return {
    rawText: text,
    bytes,
    maxBytes: limit,
    remainingBytes,
    overBytes,
    status,
    redundantPunctuation,
    duplicateTokens,
    optimizedText,
    optimizedBytes,
    safeTruncatedText,
    safeTruncatedBytes,
  }
}

/**
 * 3. 解析关键词列表（支持换行、中英文逗号、分号、制表符），去空且按小写去重
 * @param {string} rawKeywords
 * @returns {string[]}
 */
export function parseKeywordList(rawKeywords) {
  if (typeof rawKeywords !== 'string' || !rawKeywords.trim()) {
    return []
  }

  const parts = rawKeywords.split(/[\r\n,，;；\t]+/)
  const seen = new Set()
  const keywords = []

  for (const part of parts) {
    const cleaned = part.trim()
    if (!cleaned) continue
    const key = cleaned.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    keywords.push(cleaned)
  }

  return keywords
}

/**
 * 4. 分析关键词在 Listing 四大区域的埋词覆盖情况
 * @param {{ title?: string, bullets?: string, description?: string, searchTerms?: string }} fields
 * @param {string} rawKeywords
 */
export function analyzeKeywordCoverage(fields, rawKeywords) {
  const safeFields = {
    title: typeof fields?.title === 'string' ? fields.title : '',
    bullets: typeof fields?.bullets === 'string' ? fields.bullets : '',
    description: typeof fields?.description === 'string' ? fields.description : '',
    searchTerms: typeof fields?.searchTerms === 'string' ? fields.searchTerms : '',
  }

  const keywords = parseKeywordList(rawKeywords)
  const items = []

  for (const keyword of keywords) {
    const regex = buildTermRegex(keyword)
    const hits = {
      title: 0,
      bullets: 0,
      description: 0,
      searchTerms: 0,
    }

    if (regex) {
      for (const fieldKey of FIELD_KEYS) {
        const fieldText = safeFields[fieldKey]
        if (!fieldText) continue
        regex.lastIndex = 0
        let count = 0
        for (const _ of fieldText.matchAll(regex)) {
          count += 1
        }
        hits[fieldKey] = count
      }
    }

    const matchedFields = FIELD_KEYS.filter((key) => hits[key] > 0)
    const totalHits = hits.title + hits.bullets + hits.description + hits.searchTerms

    items.push({
      keyword,
      covered: totalHits > 0,
      totalHits,
      hits,
      matchedFields,
    })
  }

  const totalKeywords = items.length
  const coveredCount = items.filter((item) => item.covered).length
  const uncoveredCount = totalKeywords - coveredCount
  const titleCoveredCount = items.filter((item) => item.hits.title > 0).length
  const coverageRate =
    totalKeywords === 0 ? 0 : Number(((coveredCount / totalKeywords) * 100).toFixed(1))
  const uncoveredKeywords = items.filter((item) => !item.covered).map((item) => item.keyword)

  return {
    totalKeywords,
    coveredCount,
    uncoveredCount,
    titleCoveredCount,
    coverageRate,
    items,
    uncoveredKeywords,
  }
}

/**
 * 5. 执行完整 Listing 体检分析（违禁词四区扫描 + Search Terms 250B + 埋词覆盖率）
 * @param {{ fields?: { title?: string, bullets?: string, description?: string, searchTerms?: string }, keywords?: string, platform?: 'amazon' | 'shopify' | 'tiktok', customStopWords?: string }} input
 */
export function analyzeFullListing(input = {}) {
  const rawPlatform = input?.platform
  const platform =
    rawPlatform === 'shopify' || rawPlatform === 'tiktok' || rawPlatform === 'amazon'
      ? rawPlatform
      : 'amazon'

  const safeFields = {
    title: typeof input?.fields?.title === 'string' ? input.fields.title : '',
    bullets: typeof input?.fields?.bullets === 'string' ? input.fields.bullets : '',
    description: typeof input?.fields?.description === 'string' ? input.fields.description : '',
    searchTerms: typeof input?.fields?.searchTerms === 'string' ? input.fields.searchTerms : '',
  }

  const customWords = parseKeywordList(input?.customStopWords || '')
  const customRules = customWords.map((word, idx) => ({
    id: `custom-${idx + 1}`,
    term: word.toLowerCase(),
    category: 'restricted_policy',
    severity: 'medium',
    reason: '用户自定义追加敏感词',
    suggestion: '请按运营规范移除或替换该自定义词',
  }))

  const combinedLexicon =
    customRules.length > 0
      ? [...DEFAULT_PROHIBITED_LEXICON, ...customRules]
      : DEFAULT_PROHIBITED_LEXICON

  const scans = {
    title: scanProhibitedWords(safeFields.title, combinedLexicon),
    bullets: scanProhibitedWords(safeFields.bullets, combinedLexicon),
    description: scanProhibitedWords(safeFields.description, combinedLexicon),
    searchTerms: scanProhibitedWords(safeFields.searchTerms, combinedLexicon),
  }

  let totalHits = 0
  let highCount = 0
  let mediumCount = 0

  for (const fieldKey of FIELD_KEYS) {
    totalHits += scans[fieldKey].summary.totalHits
    highCount += scans[fieldKey].summary.highCount
    mediumCount += scans[fieldKey].summary.mediumCount
  }

  let level = 'safe'
  if (highCount > 0) {
    level = 'danger'
  } else if (mediumCount > 0) {
    level = 'warning'
  }

  const searchTerms = analyzeSearchTerms(safeFields.searchTerms, 250)
  const coverage = analyzeKeywordCoverage(safeFields, input?.keywords || '')

  return {
    platform,
    scans,
    overallRisk: {
      totalHits,
      highCount,
      mediumCount,
      level,
    },
    searchTerms,
    coverage,
  }
}

/**
 * 6. 生成可直接复制的 Markdown 体检报告
 * @param {ReturnType<typeof analyzeFullListing>} result
 * @returns {string}
 */
export function formatDiagnosticMarkdown(result) {
  const platformLabel = PLATFORM_LABELS[result?.platform] || PLATFORM_LABELS.amazon
  const risk = result?.overallRisk || { totalHits: 0, highCount: 0, mediumCount: 0, level: 'safe' }
  const riskLabel = RISK_LEVEL_LABELS[risk.level] || RISK_LEVEL_LABELS.safe
  const search = result?.searchTerms || analyzeSearchTerms('', 250)
  const coverage = result?.coverage || {
    totalKeywords: 0,
    coveredCount: 0,
    uncoveredCount: 0,
    titleCoveredCount: 0,
    coverageRate: 0,
    items: [],
    uncoveredKeywords: [],
  }

  const lines = [
    '# 跨境 Listing 体检报告',
    '',
    `- **适用场景**：${platformLabel}`,
    `- **综合风险评级**：${riskLabel}（总命中 ${risk.totalHits} 处：高危 ${risk.highCount} / 警告 ${risk.mediumCount}）`,
    '',
    '## 一、违禁词与敏感词扫描明细',
    '',
  ]

  if (risk.totalHits === 0) {
    lines.push('- 未检测到内置词库及自定义词库中的违禁/敏感词。', '')
  } else {
    for (const fieldKey of FIELD_KEYS) {
      const scan = result?.scans?.[fieldKey]
      if (!scan || scan.summary.totalHits === 0) continue

      lines.push(`### ${FIELD_LABELS[fieldKey]}（命中 ${scan.summary.totalHits} 处）`, '')
      for (const item of scan.summary.uniqueTerms) {
        const categoryLabel = LEXICON_CATEGORIES[item.category]?.label || item.category
        const severityLabel = item.severity === 'high' ? '高危' : '警告'
        const replaceHint = item.safeReplacement
          ? `；安全替代词参考：\`${item.safeReplacement}\``
          : ''
        lines.push(
          `- **\`${item.term}\`**（${severityLabel} · ${categoryLabel} · 出现 ${item.count} 次）：${item.reason}。整改建议：${item.suggestion}${replaceHint}`,
        )
      }
      lines.push('')
    }
  }

  const searchStatusLabel = SEARCH_STATUS_LABELS[search.status] || search.status
  lines.push(
    '## 二、Search Terms 250 UTF-8 字节体检',
    '',
    `- **当前字节数**：${search.bytes} / ${search.maxBytes} bytes（状态：${searchStatusLabel}）`,
  )
  if (search.overBytes > 0) {
    lines.push(`- **超出字节数**：${search.overBytes} bytes`)
  } else {
    lines.push(`- **剩余可用字节**：${search.remainingBytes} bytes`)
  }
  if (search.redundantPunctuation.length > 0) {
    lines.push(
      `- **多余标点提示**：检测到 ${search.redundantPunctuation.map((p) => `\`${p}\``).join(' ')}（建议改用空格分隔以节省字节）`,
    )
  }
  if (search.duplicateTokens.length > 0) {
    lines.push(
      `- **重复词提示**：检测到 ${search.duplicateTokens.map((t) => `\`${t}\``).join('、')}`,
    )
  }
  if (search.optimizedText && search.optimizedBytes < search.bytes) {
    lines.push(
      `- **去标点去重后**：${search.optimizedBytes} bytes -> \`${search.optimizedText}\``,
    )
  }
  if (search.status === 'exceeded' && search.safeTruncatedText) {
    lines.push(
      `- **安全截断建议（<= ${search.maxBytes}B）**：${search.safeTruncatedBytes} bytes -> \`${search.safeTruncatedText}\``,
    )
  }

  lines.push(
    '',
    '## 三、关键词埋词覆盖率',
    '',
    `- **总关键词数**：${coverage.totalKeywords}`,
    `- **已埋入关键词**：${coverage.coveredCount}（总覆盖率 **${coverage.coverageRate}%**）`,
    `- **Title 核心词覆盖**：${coverage.titleCoveredCount} / ${coverage.totalKeywords}`,
  )

  if (coverage.uncoveredKeywords.length > 0) {
    lines.push(
      `- **未埋入关键词（${coverage.uncoveredCount} 个）**：${coverage.uncoveredKeywords.map((kw) => `\`${kw}\``).join('、')}`,
    )
  } else if (coverage.totalKeywords > 0) {
    lines.push('- **未埋入关键词**：0 个（全部目标词均已埋入）')
  }

  return lines.join('\n')
}
