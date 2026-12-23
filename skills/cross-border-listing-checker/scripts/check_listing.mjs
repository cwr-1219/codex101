#!/usr/bin/env node
/**
 * 跨境 Listing 违禁词 + 250 UTF-8 字节 + 四区埋词体检 CLI
 * 零外部依赖，可随 Skill 文件夹独立移植至 WorkBuddy / Codex / AGY / Claude Code 等任意 Agent 环境。
 *
 * 用法示例：
 *   node scripts/check_listing.mjs --input examples/sample-listing-danger.json
 *   node scripts/check_listing.mjs --input examples/sample-listing-danger.json --json
 *   node scripts/check_listing.mjs --title "FDA Approved MagSafe Charger" --search-terms "charger, charger"
 *   cat listing.json | node scripts/check_listing.mjs --stdin --json
 */

import fs from 'node:fs'
import path from 'node:path'
import { analyzeFullListing, formatDiagnosticMarkdown } from './listingAnalyzer.js'

function parseArgs(argv) {
  const opts = {
    input: '',
    stdin: false,
    json: false,
    platform: '',
    title: '',
    bullets: '',
    description: '',
    searchTerms: '',
    keywords: '',
    customWords: '',
    help: false,
  }

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '--help' || arg === '-h') {
      opts.help = true
    } else if (arg === '--json') {
      opts.json = true
    } else if (arg === '--stdin') {
      opts.stdin = true
    } else if (arg === '--input' || arg === '-i') {
      opts.input = argv[++i] || ''
    } else if (arg === '--platform' || arg === '-p') {
      opts.platform = argv[++i] || ''
    } else if (arg === '--title') {
      opts.title = argv[++i] || ''
    } else if (arg === '--bullets') {
      opts.bullets = argv[++i] || ''
    } else if (arg === '--description') {
      opts.description = argv[++i] || ''
    } else if (arg === '--search-terms') {
      opts.searchTerms = argv[++i] || ''
    } else if (arg === '--keywords') {
      opts.keywords = argv[++i] || ''
    } else if (arg === '--custom-words') {
      opts.customWords = argv[++i] || ''
    } else if (!arg.startsWith('-') && !opts.input) {
      opts.input = arg
    }
  }
  return opts
}

function normalizeInputPayload(rawText) {
  const trimmed = rawText.trim()
  if (!trimmed) {
    return { platform: 'amazon', fields: {}, keywords: '', customStopWords: '' }
  }

  if (trimmed.startsWith('{')) {
    const parsed = JSON.parse(trimmed)
    const src = parsed.fields && typeof parsed.fields === 'object' ? parsed.fields : parsed
    const fields = {
      title: Array.isArray(src.title) ? src.title.join(' ') : src.title || '',
      bullets: Array.isArray(src.bullets) ? src.bullets.join('\n') : src.bullets || '',
      description: Array.isArray(src.description) ? src.description.join('\n') : src.description || '',
      searchTerms: Array.isArray(src.searchTerms || src.search_terms)
        ? (src.searchTerms || src.search_terms).join(' ')
        : src.searchTerms || src.search_terms || '',
    }
    const keywords = Array.isArray(parsed.keywords)
      ? parsed.keywords.join('\n')
      : parsed.keywords || ''
    const customStopWords = Array.isArray(parsed.customStopWords)
      ? parsed.customStopWords.join('\n')
      : parsed.customStopWords || ''

    return {
      platform: parsed.platform || 'amazon',
      fields,
      keywords,
      customStopWords,
    }
  }

  // 纯文本兜底：作为 description 整体扫描违禁词
  return {
    platform: 'amazon',
    fields: {
      title: '',
      bullets: '',
      description: rawText,
      searchTerms: '',
    },
    keywords: '',
    customStopWords: '',
  }
}

async function readStdin() {
  const chunks = []
  for await (const chunk of process.stdin) {
    chunks.push(chunk)
  }
  return Buffer.concat(chunks).toString('utf8')
}

async function main() {
  const opts = parseArgs(process.argv.slice(2))
  if (opts.help) {
    console.log(`跨境 Listing 违禁词 + 250B 校验 + 埋词体检脚本（零依赖）

用法:
  node scripts/check_listing.mjs --input <file.json|file.txt> [--platform amazon|shopify|tiktok] [--json]
  node scripts/check_listing.mjs --title "..." --bullets "..." --search-terms "..." --keywords "..." [--json]
  node scripts/check_listing.mjs --stdin [--json]
`)
    process.exit(0)
  }

  let payload = {
    platform: 'amazon',
    fields: { title: '', bullets: '', description: '', searchTerms: '' },
    keywords: '',
    customStopWords: '',
  }

  if (opts.input) {
    const absPath = path.resolve(opts.input)
    if (!fs.existsSync(absPath)) {
      console.error(`错误：找不到输入文件 ${absPath}`)
      process.exit(1)
    }
    payload = normalizeInputPayload(fs.readFileSync(absPath, 'utf8'))
  } else if (opts.stdin) {
    payload = normalizeInputPayload(await readStdin())
  }

  // 命令行显式参数优先级最高
  if (opts.platform) payload.platform = opts.platform
  if (opts.title) payload.fields.title = opts.title
  if (opts.bullets) payload.fields.bullets = opts.bullets
  if (opts.description) payload.fields.description = opts.description
  if (opts.searchTerms) payload.fields.searchTerms = opts.searchTerms
  if (opts.keywords) payload.keywords = opts.keywords
  if (opts.customWords) payload.customStopWords = opts.customWords

  const hasAnyContent =
    Boolean(payload.fields.title?.trim()) ||
    Boolean(payload.fields.bullets?.trim()) ||
    Boolean(payload.fields.description?.trim()) ||
    Boolean(payload.fields.searchTerms?.trim())

  if (!hasAnyContent) {
    console.error('错误：未提供任何 Listing 文案。请通过 --input、--stdin 或 --title/--bullets/--search-terms 传入。')
    process.exit(1)
  }

  const result = analyzeFullListing(payload)

  if (opts.json) {
    // 精简输出（去掉前端高亮渲染所需的冗长 segments，节省 Agent 上下文 Token）
    const compact = {
      platform: result.platform,
      overallRisk: result.overallRisk,
      prohibitedByField: {
        title: result.scans.title.summary,
        bullets: result.scans.bullets.summary,
        description: result.scans.description.summary,
        searchTerms: result.scans.searchTerms.summary,
      },
      searchTerms: result.searchTerms,
      coverage: result.coverage,
    }
    console.log(JSON.stringify(compact, null, 2))
  } else {
    console.log(formatDiagnosticMarkdown(result))
  }
}

main().catch((err) => {
  console.error('执行失败：', err?.message || err)
  process.exit(1)
})
