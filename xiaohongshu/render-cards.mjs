/**
 * 一键把 xiaohongshu/cards-template.html 中的 7 张 3:4 卡片（1080x1440）
 * 批量导出为高清 PNG 图片到 xiaohongshu/output/ 目录。
 * 无需安装额外依赖，自动调用本机已安装的 Edge 或 Chrome 浏览器渲染！
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const templatePath = resolve(__dirname, 'cards-template.html')
const outputDir = resolve(__dirname, 'output')
const tmpDir = resolve(__dirname, '.tmp-cards')

const browserCandidates = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
]

const browserBin = browserCandidates.find((p) => existsSync(p))
if (!browserBin) {
  console.error('❌ 未找到本地 Edge 或 Chrome 浏览器，请手动在浏览器打开 cards-template.html 截图。')
  process.exit(1)
}

mkdirSync(outputDir, { recursive: true })
mkdirSync(tmpDir, { recursive: true })

const html = readFileSync(templatePath, 'utf-8')
const styleMatch = html.match(/<style>([\s\S]*?)<\/style>/i)
const styles = styleMatch ? styleMatch[1] : ''
const cardRegex = /<article\s+class="([^"]*)"\s+data-name="([^"]+)">([\s\S]*?)<\/article>/gi

let count = 0
let match
while ((match = cardRegex.exec(html)) !== null) {
  const [, cls, name, inner] = match
  const singleHtml = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <style>
    ${styles}
    body { padding: 0 !important; margin: 0 !important; background: transparent !important; display: block !important; }
    .xhs-card { border: none !important; }
  </style>
</head>
<body>
  <article class="${cls}">${inner}</article>
</body>
</html>`

  const tmpHtmlPath = resolve(tmpDir, `${name}.html`)
  const outPngPath = resolve(outputDir, `${name}.png`)
  writeFileSync(tmpHtmlPath, singleHtml, 'utf-8')

  execFileSync(
    browserBin,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--window-size=1080,1440',
      '--force-device-scale-factor=1',
      `--screenshot=${outPngPath}`,
      pathToFileURL(tmpHtmlPath).href,
    ],
    { stdio: 'pipe' }
  )

  console.log(`✓ 已导出: xiaohongshu/output/${name}.png`)
  count++
}

rmSync(tmpDir, { recursive: true, force: true })
console.log(`\n🎉 全部完成！共导出 ${count} 张 1080×1440 小红书 3:4 高清卡片。`)
