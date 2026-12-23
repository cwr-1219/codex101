import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  parseCsv,
  summarizeReviews,
} from '../skills/cross-border-review-miner/scripts/analyze_reviews.mjs'
import { scanProhibitedWords } from '../docs/.vitepress/theme/utils/listingAnalyzer.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')

const SKILL_DIR = path.join(ROOT, 'skills', 'cross-border-review-miner')
const SKILL_MD_PATH = path.join(SKILL_DIR, 'SKILL.md')
const SKILL_CSV_PATH = path.join(SKILL_DIR, 'examples', 'sample-reviews-1to3star.csv')
const PUBLIC_CSV_PATH = path.join(ROOT, 'docs', 'public', 'demos', 'sample-reviews-1to3star.csv')
const REPORT_MD_PATH = path.join(SKILL_DIR, 'examples', 'sample-comparison-report.md')
const SHOWCASE_MD_PATH = path.join(ROOT, 'docs', 'cross-border', 'review-miner-showcase.md')

describe('cross-border-review-miner CSV 解析与统计脚本', () => {
  it('parseCsv 能正确剥离 UTF-8 BOM 并解析引号内逗号、转义双引号及 CRLF 换行', () => {
    const csvWithBom =
      '\uFEFFreview_id,rating,variant,title,body\r\n' +
      'R1,1,"Black, Pro","Weak ""magnet""","Phone fell off, even without case."\r\n' +
      '\r\n' +
      'R2,3,White,"Bright LED","Light is too bright at night."\n'

    const rows = parseCsv(csvWithBom)
    assert.equal(rows.length, 2)
    assert.ok('review_id' in rows[0], '表头不应残留 BOM \\uFEFF')
    assert.equal(rows[0].review_id, 'R1')
    assert.equal(rows[0].variant, 'Black, Pro')
    assert.equal(rows[0].title, 'Weak "magnet"')
    assert.equal(rows[0].body, 'Phone fell off, even without case.')
    assert.equal(rows[1].review_id, 'R2')
    assert.equal(rows[1].rating, '3')
  })

  it('summarizeReviews 能过滤 <= 3 星评论并兼容中英文别名', () => {
    const enRows = [
      { rating: '1', title: 'Overheats', body: 'Gets hot quickly', variant: 'Black' },
      { rating: '5', title: 'Great', body: 'Works nicely', variant: 'Black' },
      { rating: '2', title: 'Loose hinge', body: 'Hinge drops after 2 weeks', variant: 'Silver' },
    ]
    const enSummary = summarizeReviews(enRows)
    assert.equal(enSummary.totalRows, 3)
    assert.equal(enSummary.filteredCount, 2)
    assert.equal(enSummary.ratingDistribution['1'], 1)
    assert.equal(enSummary.ratingDistribution['2'], 1)
    assert.equal(enSummary.ratingDistribution['3'], 0)
    assert.equal(enSummary.reviews.length, 2)

    const zhRows = [
      { 评分: '1', 标题: '发烫', 评论内容: '充电发烫严重', 规格: '黑色' },
      { 评分: '4', 标题: '不错', 评论内容: '外观好看', 规格: '黑色' },
      { 评分: '3', 标题: '偏松', 评论内容: '支架角度偏松', 规格: '白色' },
    ]
    const zhSummary = summarizeReviews(zhRows)
    assert.equal(zhSummary.totalRows, 3)
    assert.equal(zhSummary.filteredCount, 2)
    assert.equal(zhSummary.ratingDistribution['1'], 1)
    assert.equal(zhSummary.ratingDistribution['3'], 1)
    assert.equal(zhSummary.reviews[0].variant, '黑色')
    assert.equal(zhSummary.reviews[1].body, '支架角度偏松')
  })
})

describe('cross-border-review-miner 示例数据集与交付文档完整性', () => {
  it('Skill 目录与站点 public 目录下的示例 CSV 均存在且内容完全一致', () => {
    assert.ok(fs.existsSync(SKILL_CSV_PATH), `缺少文件: ${SKILL_CSV_PATH}`)
    assert.ok(fs.existsSync(PUBLIC_CSV_PATH), `缺少文件: ${PUBLIC_CSV_PATH}`)

    const skillCsv = fs.readFileSync(SKILL_CSV_PATH, 'utf8')
    const publicCsv = fs.readFileSync(PUBLIC_CSV_PATH, 'utf8')
    assert.ok(skillCsv.trim().length > 0)
    assert.equal(skillCsv, publicCsv, '两处示例 CSV 文件内容必须保持完全一致')
  })

  it('示例 CSV 总条数 >= 25 且所有评论星级均在 1~3 之间', () => {
    const rawCsv = fs.readFileSync(SKILL_CSV_PATH, 'utf8')
    const rows = parseCsv(rawCsv)
    const summary = summarizeReviews(rows)

    assert.ok(summary.totalRows >= 25, `期望 >= 25 条评论，实际 ${summary.totalRows}`)
    assert.equal(summary.filteredCount, summary.totalRows, '示例集中全部评论都应为 1~3 星')
    assert.equal(summary.ratingDistribution.other, 0)

    for (const review of summary.reviews) {
      assert.ok(
        review.rating !== null && review.rating >= 1 && review.rating <= 3,
        `评论 ${review.reviewId} 星级异常: ${review.rating}`,
      )
      assert.ok(review.body.length > 0, `评论 ${review.reviewId} 正文不能为空`)
    }
  })

  it('SKILL.md 存在且包含标准 frontmatter name: cross-border-review-miner', () => {
    assert.ok(fs.existsSync(SKILL_MD_PATH), `缺少文件: ${SKILL_MD_PATH}`)
    const content = fs.readFileSync(SKILL_MD_PATH, 'utf8')
    assert.match(content, /^---\r?\n[\s\S]*?\bname:\s*cross-border-review-miner\b[\s\S]*?\r?\n---/)
  })

  it('sample-comparison-report.md 存在、结构完整且无 TODO/TBD 占位符', () => {
    assert.ok(fs.existsSync(REPORT_MD_PATH), `缺少文件: ${REPORT_MD_PATH}`)
    const report = fs.readFileSync(REPORT_MD_PATH, 'utf8')
    assert.ok(report.trim().length > 200)
    assert.ok(report.includes('Top 5 差评痛点'), '报告必须包含「Top 5 差评痛点」')
    assert.ok(report.includes('买家原声'), '报告必须包含「买家原声」')
    assert.ok(report.includes('反向生成的五点卖点'), '报告必须包含「反向生成的五点卖点」')
    assert.equal(/\b(TODO|TBD)\b/i.test(report), false, '示例报告中不得残留 TODO 或 TBD 占位符')
  })

  it('示例报告与站点展示页的「优化后五点卖点」通过违禁词库校验（0 命中），优化前 5 点为 8 处命中', () => {
    function extractBullets(markdown, label) {
      const regex = new RegExp(`- \\*\\*${label}[^\\n]*\\r?\\n\\s*\`([^\`]+)\``, 'g')
      return [...markdown.matchAll(regex)].map((m) => m[1])
    }

    assert.ok(fs.existsSync(SHOWCASE_MD_PATH), `缺少文件: ${SHOWCASE_MD_PATH}`)
    const reportMd = fs.readFileSync(REPORT_MD_PATH, 'utf8')
    const showcaseMd = fs.readFileSync(SHOWCASE_MD_PATH, 'utf8')

    const reportBefore = extractBullets(reportMd, '优化前')
    const reportAfter = extractBullets(reportMd, '优化后')
    const showcaseBefore = extractBullets(showcaseMd, '优化前')
    const showcaseAfter = extractBullets(showcaseMd, '优化后')

    assert.equal(reportBefore.length, 5, 'sample-comparison-report.md 应包含 5 条优化前 Bullet')
    assert.equal(reportAfter.length, 5, 'sample-comparison-report.md 应包含 5 条优化后 Bullet')
    assert.equal(showcaseBefore.length, 5, 'review-miner-showcase.md 应包含 5 条优化前 Bullet')
    assert.equal(showcaseAfter.length, 5, 'review-miner-showcase.md 应包含 5 条优化后 Bullet')
    assert.deepEqual(showcaseAfter, reportAfter, '两处文档的优化后五点卖点应完全一致')
    assert.deepEqual(showcaseBefore, reportBefore, '两处文档的优化前五点卖点应完全一致')

    const afterScanReport = scanProhibitedWords(reportAfter.join('\n'))
    assert.equal(
      afterScanReport.summary.totalHits,
      0,
      `示例报告优化后五点不应命中违禁词: ${JSON.stringify(afterScanReport.matches)}`,
    )

    const afterScanShowcase = scanProhibitedWords(showcaseAfter.join('\n'))
    assert.equal(
      afterScanShowcase.summary.totalHits,
      0,
      `站点展示页优化后五点不应命中违禁词: ${JSON.stringify(afterScanShowcase.matches)}`,
    )

    const beforeScan = scanProhibitedWords(reportBefore.join('\n'))
    assert.equal(
      beforeScan.summary.totalHits,
      8,
      `优化前 5 点预期命中 8 处违禁词，实际 ${beforeScan.summary.totalHits}: ${JSON.stringify(beforeScan.matches)}`,
    )
  })
})
