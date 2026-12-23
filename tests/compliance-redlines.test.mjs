import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')

const EXTERNAL_PLATFORM_REGEX =
  /(豆包|ChatGPT|DeepSeek|Kimi|Claude|Gemini|Grok|Perplexity|文心一言|通义千问|Copilot)/gi
const PROTOCOL_URL_REGEX = /(https?:\/\/|www\.)/gi
const BARE_DOMAIN_REGEX =
  /(?<![A-Za-z0-9_.-])[a-z0-9-]+\.(com|cn|vip|net|org|io|dev|app)(?![A-Za-z0-9_.-])/gi
const PRIVATE_TRAFFIC_REGEX =
  /(微信号|加V|加微信|微信|V信|绿泡泡|\bvx\b|wechat\s*id)/gi
const PRICE_REGEX = /([¥￥$]\s*\d+|\d+(\.\d+)?\s*(元|块|USD|RMB))/gi

const REDLINE_CHECKS = [
  { name: '外部 AI 平台名称', regex: EXTERNAL_PLATFORM_REGEX },
  { name: '协议网址 (http/https/www)', regex: PROTOCOL_URL_REGEX },
  { name: '裸域名', regex: BARE_DOMAIN_REGEX },
  { name: '私域与社交账号导流词', regex: PRIVATE_TRAFFIC_REGEX },
  { name: '价格与货币数字', regex: PRICE_REGEX },
]

function collectMatches(content, regex) {
  const freshRegex = new RegExp(regex.source, regex.flags)
  return [...content.matchAll(freshRegex)].map((m) => m[0])
}

describe('合规红线扫描正则准确性自检', () => {
  it('能准确捕获各类违规文本，且不误伤常见代码/文档文件后缀', () => {
    assert.deepEqual(collectMatches('用ChatGPT或豆包生成', EXTERNAL_PLATFORM_REGEX), ['ChatGPT', '豆包'])
    assert.deepEqual(collectMatches('访问 https://example.com 或 www.test.cn', PROTOCOL_URL_REGEX), ['https://', 'www.'])
    assert.deepEqual(collectMatches('去 example.com 或 test.vip 或 foo.io 查看', BARE_DOMAIN_REGEX), ['example.com', 'test.vip', 'foo.io'])
    assert.deepEqual(collectMatches('请加微信或联系vx', PRIVATE_TRAFFIC_REGEX), ['加微信', 'vx'])
    assert.deepEqual(collectMatches('仅需¥99或者19.9元或$12', PRICE_REGEX), ['¥99', '19.9元', '$12'])

    const safeFileNames =
      '参考 `SKILL.md`、`sample.csv`、`analyze_reviews.mjs`、`listingAnalyzer.js`、`config.ts`、`Tool.vue`、`index.html`、`package.json`。'
    for (const check of REDLINE_CHECKS) {
      assert.deepEqual(
        collectMatches(safeFileNames, check.regex),
        [],
        `正则「${check.name}」不应误伤常规文件名`,
      )
    }
  })
})

describe('小红书文案与方案 1/3/4 规划文档平台合规门禁', () => {
  it('所有目标文件均存在且内容非空，且全部 4 类合规红线命中数为 0', () => {
    const xhsFile = path.join(ROOT, 'xiaohongshu', '03-方案2-Listing体检与差评挖掘-发布文案.md')
    const plansDir = path.join(ROOT, 'docs', 'cross-border', 'plans')

    assert.ok(fs.existsSync(xhsFile), `缺少小红书发布文案: ${xhsFile}`)
    assert.ok(fs.existsSync(plansDir), `缺少规划文档目录: ${plansDir}`)

    const planFiles = fs
      .readdirSync(plansDir)
      .filter((name) => name.endsWith('.md'))
      .sort()
      .map((name) => path.join(plansDir, name))

    const expectedPlans = [
      '01-profit-and-selection.md',
      '03-pi-and-outreach.md',
      '04-image-compliance-studio.md',
    ]
    for (const expected of expectedPlans) {
      assert.ok(
        planFiles.some((p) => path.basename(p) === expected),
        `缺少预期规划文档: ${expected}`,
      )
    }

    const targets = [xhsFile, ...planFiles]
    for (const filePath of targets) {
      const relPath = path.relative(ROOT, filePath)
      const content = fs.readFileSync(filePath, 'utf8')
      assert.ok(content.trim().length > 100, `${relPath} 内容过短或为空`)

      for (const check of REDLINE_CHECKS) {
        const hits = collectMatches(content, check.regex)
        assert.equal(
          hits.length,
          0,
          `${relPath} 触发合规红线【${check.name}】，命中 ${hits.length} 处: ${JSON.stringify(hits)}`,
        )
      }
    }
  })
})
