import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  LEXICON_CATEGORIES,
  DEFAULT_PROHIBITED_LEXICON,
} from '../docs/.vitepress/theme/utils/listingLexicon.js'
import {
  scanProhibitedWords,
  analyzeSearchTerms,
  parseKeywordList,
  analyzeKeywordCoverage,
  analyzeFullListing,
  formatDiagnosticMarkdown,
} from '../docs/.vitepress/theme/utils/listingAnalyzer.js'

describe('listingLexicon 违禁词库契约校验', () => {
  it('应导出 4 大规范分类及对应元数据', () => {
    const requiredKeys = [
      'fda_medical',
      'ip_trademark',
      'exaggerated_claims',
      'restricted_policy',
    ]
    for (const key of requiredKeys) {
      const cat = LEXICON_CATEGORIES[key]
      assert.ok(cat, `缺少分类 ${key}`)
      assert.equal(cat.key, key)
      assert.ok(typeof cat.label === 'string' && cat.label.length > 0)
      assert.ok(typeof cat.badgeColor === 'string' && cat.badgeColor.length > 0)
    }
  })

  it('词库总条目不少于 60 条且 4 个分类均达标', () => {
    assert.ok(Array.isArray(DEFAULT_PROHIBITED_LEXICON))
    assert.ok(
      DEFAULT_PROHIBITED_LEXICON.length >= 60,
      `期望 >= 60 条，实际 ${DEFAULT_PROHIBITED_LEXICON.length}`,
    )

    const counts = {
      fda_medical: 0,
      ip_trademark: 0,
      exaggerated_claims: 0,
      restricted_policy: 0,
    }

    for (const rule of DEFAULT_PROHIBITED_LEXICON) {
      assert.ok(typeof rule.id === 'string' && rule.id.length > 0)
      assert.ok(typeof rule.term === 'string' && rule.term.length > 0)
      assert.ok(rule.category in counts, `未知分类: ${rule.category}`)
      assert.ok(rule.severity === 'high' || rule.severity === 'medium')
      assert.ok(typeof rule.reason === 'string' && rule.reason.length > 0)
      assert.ok(typeof rule.suggestion === 'string' && rule.suggestion.length > 0)
      counts[rule.category] += 1
    }

    assert.ok(counts.fda_medical >= 18, `fda_medical 应 >= 18，实际 ${counts.fda_medical}`)
    assert.ok(counts.ip_trademark >= 16, `ip_trademark 应 >= 16，实际 ${counts.ip_trademark}`)
    assert.ok(counts.exaggerated_claims >= 14, `exaggerated_claims 应 >= 14，实际 ${counts.exaggerated_claims}`)
    assert.ok(counts.restricted_policy >= 12, `restricted_policy 应 >= 12，实际 ${counts.restricted_policy}`)
  })
})

describe('scanProhibitedWords 违禁词扫描与边界精度', () => {
  it('能准确识别 FDA approved、cure、MagSafe、#1、(#1) 并归入对应分类与等级', () => {
    const samples = [
      { text: 'This device is FDA approved for daily use.', term: 'fda approved', category: 'fda_medical' },
      { text: 'It can cure insomnia quickly.', term: 'cure', category: 'fda_medical' },
      { text: 'Compatible with MagSafe wireless charger.', term: 'magsafe', category: 'ip_trademark' },
      { text: 'Voted #1 choice for travelers.', term: '#1', category: 'exaggerated_claims' },
      { text: 'Top rated (#1) travel gadget.', term: '#1', category: 'exaggerated_claims' },
      { text: 'Strict FDA   approved standard with elastic spaces.', term: 'fda approved', category: 'fda_medical' },
    ]

    for (const sample of samples) {
      const res = scanProhibitedWords(sample.text)
      assert.ok(res.matches.length >= 1, `未能命中样例: ${sample.text}`)
      const hit = res.matches.find((m) => m.term.toLowerCase() === sample.term)
      assert.ok(hit, `未匹配到预期词条 ${sample.term}: ${JSON.stringify(res.matches)}`)
      assert.equal(hit.category, sample.category)
      assert.ok(hit.severity === 'high' || hit.severity === 'medium')
      assert.equal(sample.text.slice(hit.start, hit.end), hit.matchedText)
    }
  })

  it('不误伤子串词：secure、accurate、wholesale、order#123', () => {
    const cleanText = 'A secure, accurate wholesale solution for order#123 with reliable performance.'
    const res = scanProhibitedWords(cleanText)
    assert.equal(res.matches.length, 0, `误伤了正常词: ${JSON.stringify(res.matches)}`)
    assert.equal(res.summary.totalHits, 0)
    assert.equal(res.summary.highCount, 0)
    assert.equal(res.summary.mediumCount, 0)
  })

  it('正确消解重叠匹配且 segments 拼接 100% 还原原字符串', () => {
    const text = 'We offer 100% money back guarantee on this FDA approved #1 Best Seller item.'
    const customLexicon = [
      ...DEFAULT_PROHIBITED_LEXICON,
      {
        id: 'overlap-short-1',
        term: 'money back',
        category: 'exaggerated_claims',
        severity: 'medium',
        reason: '测试重叠短语',
        suggestion: '移除',
      },
      {
        id: 'overlap-short-2',
        term: 'guarantee',
        category: 'exaggerated_claims',
        severity: 'medium',
        reason: '测试重叠短语',
        suggestion: '移除',
      },
    ]

    const res = scanProhibitedWords(text, customLexicon)
    const mbgMatches = res.matches.filter((m) => m.matchedText.toLowerCase().includes('guarantee') || m.matchedText.toLowerCase().includes('money back'))
    assert.equal(mbgMatches.length, 1)
    assert.equal(mbgMatches[0].term.toLowerCase(), 'money back guarantee')

    for (let i = 1; i < res.matches.length; i += 1) {
      assert.ok(
        res.matches[i - 1].end <= res.matches[i].start,
        '命中区间必须严格互斥递增',
      )
    }

    const reconstructed = res.segments.map((seg) => seg.text).join('')
    assert.equal(reconstructed, text)

    for (const seg of res.segments) {
      if (seg.isMatch) {
        assert.ok(seg.match)
        assert.equal(seg.text, seg.match.matchedText)
      }
    }
  })

  it('含正则特殊字符的输入不抛出异常且 segments 可完整还原', () => {
    const specialText = 'Special $19.99 (pack of 2) for C++ [2026] ^new* ?v1 | \\path\\item.'
    const res = scanProhibitedWords(specialText)
    assert.ok(Array.isArray(res.matches))
    assert.equal(res.segments.map((s) => s.text).join(''), specialText)
  })

  it('含 \\r\\n 与 Emoji 代理对及重复违禁词时，按 [start, end] 顺序切片移除/替换无坐标错位', () => {
    const rawText =
      'First line 😴✨ can cure stress.\r\nSecond line ✨😴 also claims to cure pain.\r\nEnd.'

    // 1. 顺序切片移除直至清空违禁词
    let removedText = rawText
    let removeSteps = 0
    while (true) {
      const scan = scanProhibitedWords(removedText)
      if (scan.matches.length === 0) break
      const m = scan.matches[0]
      assert.equal(m.matchedText.toLowerCase(), 'cure')
      assert.equal(removedText.slice(m.start, m.end), m.matchedText)
      removedText = removedText.slice(0, m.start) + removedText.slice(m.end)
      removeSteps += 1
      assert.ok(removeSteps <= 5, '切片移除出现死循环或坐标错位')
    }
    assert.equal(removeSteps, 2)
    assert.equal(
      removedText,
      'First line 😴✨ can  stress.\r\nSecond line ✨😴 also claims to  pain.\r\nEnd.',
    )
    assert.equal(removedText.includes('\uFFFD'), false)

    // 2. 顺序切片替换为安全表达直至清空违禁词
    let replacedText = rawText
    let replaceSteps = 0
    while (true) {
      const scan = scanProhibitedWords(replacedText)
      if (scan.matches.length === 0) break
      const m = scan.matches[0]
      assert.equal(m.matchedText.toLowerCase(), 'cure')
      assert.equal(replacedText.slice(m.start, m.end), m.matchedText)
      replacedText = `${replacedText.slice(0, m.start)}ease${replacedText.slice(m.end)}`
      replaceSteps += 1
      assert.ok(replaceSteps <= 5, '切片替换出现死循环或坐标错位')
    }
    assert.equal(replaceSteps, 2)
    assert.equal(
      replacedText,
      'First line 😴✨ can ease stress.\r\nSecond line ✨😴 also claims to ease pain.\r\nEnd.',
    )
    assert.equal(replacedText.includes('\uFFFD'), false)
  })
})

describe('analyzeSearchTerms 250 UTF-8 字节精确校验与安全截断', () => {
  it('空字符串判定为 empty 且指标归零', () => {
    const res = analyzeSearchTerms('')
    assert.equal(res.bytes, 0)
    assert.equal(res.maxBytes, 250)
    assert.equal(res.remainingBytes, 250)
    assert.equal(res.overBytes, 0)
    assert.equal(res.status, 'empty')
  })

  it('纯 ASCII 250 字节判定为 warning 且 overBytes === 0；251 字节判定为 exceeded 且 overBytes === 1', () => {
    const text250 = 'a'.repeat(250)
    const res250 = analyzeSearchTerms(text250)
    assert.equal(res250.bytes, 250)
    assert.equal(res250.status, 'warning')
    assert.equal(res250.overBytes, 0)
    assert.equal(res250.remainingBytes, 0)

    const text251 = 'a'.repeat(251)
    const res251 = analyzeSearchTerms(text251)
    assert.equal(res251.bytes, 251)
    assert.equal(res251.status, 'exceeded')
    assert.equal(res251.overBytes, 1)
    assert.equal(res251.remainingBytes, 0)
  })

  it('中文（3 字节）与 Emoji（4 字节）字节计算与 Buffer.byteLength 完全一致', () => {
    const text = '睡眠眼罩 😴 蓝牙遮光'
    const expectedBytes = Buffer.byteLength(text, 'utf8')
    const res = analyzeSearchTerms(text)
    assert.equal(res.bytes, expectedBytes)
    assert.equal(res.status, 'ok')
  })

  it('含重复词与逗号时优化后字节减少，且安全截断 <= 250B 不劈断英文单词', () => {
    const words = Array.from({ length: 30 }, (_, i) => `keyword${String(i + 1).padStart(2, '0')}`)
    const rawText = `${words.join(', ')}, keyword01; KEYWORD02 | bluetooth`
    const res = analyzeSearchTerms(rawText)

    assert.ok(res.bytes > 250)
    assert.equal(res.status, 'exceeded')
    assert.ok(res.redundantPunctuation.length > 0)
    assert.ok(res.duplicateTokens.length >= 2)
    assert.ok(res.optimizedBytes < res.bytes)
    assert.ok(!/[,;|]/.test(res.optimizedText))

    assert.ok(res.safeTruncatedBytes <= 250)
    assert.equal(Buffer.byteLength(res.safeTruncatedText, 'utf8'), res.safeTruncatedBytes)
    assert.ok(res.safeTruncatedText.length > 0)

    // 每个截断留下的 token 都应是完整词
    const truncatedTokens = res.safeTruncatedText.split(/\s+/).filter(Boolean)
    const optimizedTokens = res.optimizedText.split(/\s+/).filter(Boolean)
    for (let i = 0; i < truncatedTokens.length; i += 1) {
      assert.equal(truncatedTokens[i], optimizedTokens[i])
    }
  })

  it('单个超过 250 字节的超长词与连续中文/Emoji 能按 Unicode 码点安全截断 <= 250B 且非空', () => {
    const longAscii = 'x'.repeat(300)
    const resAscii = analyzeSearchTerms(longAscii)
    assert.equal(resAscii.status, 'exceeded')
    assert.ok(resAscii.safeTruncatedText.length > 0)
    assert.ok(resAscii.safeTruncatedBytes <= 250)
    assert.equal(Buffer.byteLength(resAscii.safeTruncatedText, 'utf8'), resAscii.safeTruncatedBytes)

    const longCjkEmoji = '睡眠'.repeat(30) + '😴'.repeat(30) // 180 + 120 = 300B
    const resMulti = analyzeSearchTerms(longCjkEmoji)
    assert.equal(resMulti.status, 'exceeded')
    assert.ok(resMulti.safeTruncatedText.length > 0)
    assert.ok(resMulti.safeTruncatedBytes <= 250)
    assert.equal(Buffer.byteLength(resMulti.safeTruncatedText, 'utf8'), resMulti.safeTruncatedBytes)
    assert.equal(
      Buffer.from(resMulti.safeTruncatedText, 'utf8').toString('utf8'),
      resMulti.safeTruncatedText,
    )
    assert.ok(!resMulti.safeTruncatedText.includes('\uFFFD'))
  })
})

describe('parseKeywordList 与 analyzeKeywordCoverage 埋词覆盖率', () => {
  it('parseKeywordList 支持多种分隔符并保留首次出现的大小写进行去重', () => {
    const parsed = parseKeywordList('Sleep Mask, bluetooth\nSLEEP MASK；eye mask\tBluetooth')
    assert.deepEqual(parsed, ['Sleep Mask', 'bluetooth', 'eye mask'])
  })

  it('空关键词列表时 coverageRate 为 0 而非 NaN', () => {
    const res = analyzeKeywordCoverage(
      {
        title: 'Wireless Sleep Mask',
        bullets: 'Soft memory foam',
        description: 'Great for travel',
        searchTerms: 'eye cover',
      },
      '   \n , ',
    )
    assert.equal(res.totalKeywords, 0)
    assert.equal(res.coveredCount, 0)
    assert.equal(res.uncoveredCount, 0)
    assert.equal(res.titleCoveredCount, 0)
    assert.equal(res.coverageRate, 0)
    assert.equal(Number.isNaN(res.coverageRate), false)
    assert.deepEqual(res.uncoveredKeywords, [])
  })

  it('准确统计四区命中情况、Title 核心覆盖与 uncoveredKeywords', () => {
    const fields = {
      title: 'Bluetooth Sleep Mask for Side Sleepers',
      bullets: 'Soft eye mask for travel and blackout light blocking.',
      description: 'Wireless sleep mask with adjustable strap.',
      searchTerms: 'travel pillow alternative night mask',
    }
    const keywords = [
      'sleep mask',
      'eye mask',
      'night mask',
      'side sleepers',
      'noise cancelling',
    ].join('\n')

    const res = analyzeKeywordCoverage(fields, keywords)
    assert.equal(res.totalKeywords, 5)
    assert.equal(res.coveredCount, 4)
    assert.equal(res.uncoveredCount, 1)
    assert.equal(res.titleCoveredCount, 2)
    assert.equal(res.coverageRate, 80)
    assert.deepEqual(res.uncoveredKeywords, ['noise cancelling'])

    const sleepMaskItem = res.items.find((item) => item.keyword === 'sleep mask')
    assert.ok(sleepMaskItem)
    assert.equal(sleepMaskItem.covered, true)
    assert.equal(sleepMaskItem.hits.title, 1)
    assert.equal(sleepMaskItem.hits.description, 1)
    assert.equal(sleepMaskItem.hits.bullets, 0)
    assert.equal(sleepMaskItem.totalHits, 2)
    assert.deepEqual(sleepMaskItem.matchedFields, ['title', 'description'])
  })
})

describe('analyzeFullListing 与 formatDiagnosticMarkdown 完整分析与报告', () => {
  it('支持 customStopWords、多平台模式及 Markdown 体检报告生成', () => {
    const input = {
      platform: 'tiktok',
      customStopWords: 'forbiddenbrand, secretword',
      fields: {
        title: 'FDA approved Sleep Mask by forbiddenbrand',
        bullets: 'Helps cure restless nights with MagSafe pouch',
        description: 'Compatible with secretword charger',
        searchTerms: 'sleep mask travel gear',
      },
      keywords: 'sleep mask\nblackout\ntravel gear',
    }

    const result = analyzeFullListing(input)
    assert.equal(result.platform, 'tiktok')
    assert.ok(result.overallRisk.totalHits >= 4)
    assert.ok(result.overallRisk.highCount >= 1)
    assert.equal(result.overallRisk.level, 'danger')

    const customHitTitle = result.scans.title.matches.find(
      (m) => m.term === 'forbiddenbrand',
    )
    const customHitDesc = result.scans.description.matches.find(
      (m) => m.term === 'secretword',
    )
    assert.ok(customHitTitle)
    assert.equal(customHitTitle.category, 'restricted_policy')
    assert.equal(customHitTitle.severity, 'medium')
    assert.ok(customHitDesc)

    assert.equal(result.coverage.totalKeywords, 3)
    assert.equal(result.coverage.coveredCount, 2)

    const markdown = formatDiagnosticMarkdown(result)
    assert.ok(typeof markdown === 'string' && markdown.length > 50)
    assert.ok(markdown.includes('tiktok') || markdown.includes('TikTok'))
    assert.ok(markdown.includes('66.7') || markdown.includes('2/3') || markdown.includes('覆盖'))
  })

  it('无违禁词且 Search Terms 正常时整体风险为 safe', () => {
    const result = analyzeFullListing({
      fields: {
        title: 'Lightweight Breathable Silk Eye Cover for Travel',
        bullets: 'Contoured cup design fits comfortably around eyes.',
        description: 'Includes soft storage bag for flights and naps.',
        searchTerms: 'silk eye cover travel nap blackout',
      },
      keywords: 'silk eye cover\ntravel',
    })
    assert.equal(result.platform, 'amazon')
    assert.equal(result.overallRisk.totalHits, 0)
    assert.equal(result.overallRisk.level, 'safe')
  })
})
