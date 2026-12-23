<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { analyzeFullListing, formatDiagnosticMarkdown } from '../utils/listingAnalyzer.js'
import type {
  ListingFields,
  ListingPlatform,
  ProhibitedMatch,
  FullAnalysisResult,
} from '../utils/listingAnalyzer'
import HighlightedTextPreview from './HighlightedTextPreview.vue'
import KeywordCoveragePanel from './KeywordCoveragePanel.vue'

const STORAGE_KEY = 'c101-listing-checker-draft-v1'

const PLATFORMS: Array<{ key: ListingPlatform; label: string; desc: string }> = [
  { key: 'amazon', label: 'Amazon（250B 严格）', desc: '严格校验 250 UTF-8 字节与医疗/侵权/排名红线' },
  { key: 'shopify', label: '独立站（SEO & 合规）', desc: '通用广告合规审查 + 250B Meta 标签精简参考' },
  { key: 'tiktok', label: 'TikTok Shop（高敏短文案）', desc: '重点拦截绝对化、医疗功效与站外引导高敏词' },
]

const SAMPLE_DANGER = {
  title:
    '#1 Best Seller 3-in-1 Magnetic Wireless Charging Stand Compatible with MagSafe & iPhone, FDA Approved Fast Charger',
  bullets: [
    'STRONG MAGNETIC HOLD: Compatible with iPhone MagSafe to hold your smartphone securely on your nightstand.',
    '3-IN-1 CHARGING STATION: Powers your smartphone, Apple Watch, and AirPods together at blazing speed.',
    'SLEEP-FRIENDLY DESIGN: Helps cure insomnia and relax your mind before bedtime without messy cables.',
    'TRAVEL READY & DURABLE: Compact folding stand backed by our lifetime warranty and 100% guarantee.',
    'WORRY-FREE SUPPORT: Includes free shipping note and dedicated warranty card inside the box.',
  ].join('\n'),
  description:
    'Upgrade your bedside setup with our clinically proven wireless charging stand for stress and pain relief. Unlike a cheap dupe, our secure aluminum frame folds flat for business trips. Contact us on WhatsApp for wholesale inquiries.',
  searchTerms:
    'wireless charger, charging stand, magnetic charger, wireless charger, foldable phone dock, bedside travel station, desktop nightstand charger, fast usb c dock, smartwatch earbuds stand, portable charging pad, office desk organizer, travel charger dock, magnetic pad',
  keywords: [
    'wireless charging stand',
    'magnetic charger',
    'foldable',
    'smartwatch',
    'charging stand',
    'travel charger',
    'nightstand',
    '20w pd adapter',
    'dual hinge',
    'anti-slip silicone',
  ].join('\n'),
}

const SAMPLE_SAFE = {
  title:
    '3-in-1 Foldable Magnetic Wireless Charging Stand with Dual Hinge & Night Mode LED, Compatible with Magnetic-Ring Smartphones, Smartwatch & Wireless Earbuds (Adapter Not Included)',
  bullets: [
    'UPGRADED DUAL-RING MAGNETIC GRIP & ANTI-SLIP SILICONE: Reinforced circular magnet array with anti-slip silicone pad holds magnetic-ring compatible smartphones firmly; includes an adhesive metal ring for standard cases.',
    'VENTILATED 3-DEVICE CHARGING: Independent coils with rear heat-dissipation vents charge your smartphone, smartwatch, and wireless earbuds simultaneously with steady thermal control.',
    'CLEAR 20W+ PD ADAPTER REQUIREMENT: Includes a 5ft USB-C cable; requires a 20W PD adapter (not included) for stable 3-device output—avoid low-power 5W bricks or laptop USB ports.',
    'DURABLE METAL DUAL HINGE: Precision aluminum-alloy dual hinge tested across repeated folds supports portrait or landscape viewing angles without drooping on your nightstand or desk.',
    'TOUCH-OFF NIGHT MODE LED: Dedicated touch switch turns off the status LED completely for dark bedrooms, backed by an 18-month limited warranty.',
  ].join('\n'),
  description:
    'Designed as a compact travel charger and bedside wireless charging stand, this foldable aluminum magnetic charger keeps your phone, smartwatch, and wireless earbuds organized on one nightstand or office desk. Pair with a 20W PD adapter for reliable overnight charging.',
  searchTerms:
    'wireless charging stand magnetic charger foldable portable travel bedside nightstand station smartwatch earbuds dock desktop phone holder aluminum dual hinge 20w pd adapter anti-slip silicone',
  keywords: [
    'wireless charging stand',
    'magnetic charger',
    'foldable',
    'smartwatch',
    'charging stand',
    'travel charger',
    'nightstand',
    '20w pd adapter',
    'dual hinge',
    'anti-slip silicone',
  ].join('\n'),
}

const platform = ref<ListingPlatform>('amazon')
const fields = ref<ListingFields>({
  title: SAMPLE_DANGER.title,
  bullets: SAMPLE_DANGER.bullets,
  description: SAMPLE_DANGER.description,
  searchTerms: SAMPLE_DANGER.searchTerms,
})
const keywords = ref<string>(SAMPLE_DANGER.keywords)
const customStopWords = ref<string>('')
const showCustomWords = ref<boolean>(false)
const reportCopied = ref<'idle' | 'copied' | 'error'>('idle')
const draftRestored = ref<boolean>(false)
const hydrated = ref<boolean>(false)

const analysis = computed<FullAnalysisResult>(() =>
  analyzeFullListing({
    fields: fields.value,
    keywords: keywords.value,
    platform: platform.value,
    customStopWords: customStopWords.value,
  }),
)

const activePlatformMeta = computed(
  () => PLATFORMS.find((p) => p.key === platform.value) ?? PLATFORMS[0],
)

const searchTermsBarWidth = computed(() => {
  const { bytes, maxBytes } = analysis.value.searchTerms
  if (maxBytes <= 0) return 0
  return Math.min(100, Math.round((bytes / maxBytes) * 100))
})

const canOptimizeSearchTerms = computed(() => {
  const st = analysis.value.searchTerms
  return (
    st.redundantPunctuation.length > 0 ||
    st.duplicateTokens.length > 0 ||
    (st.optimizedText !== st.rawText && st.rawText.trim().length > 0)
  )
})

const riskBadgeText = computed(() => {
  const level = analysis.value.overallRisk.level
  if (level === 'danger') return '高危拦截风险'
  if (level === 'warning') return '中低风险警告'
  return '合规通过'
})

function loadDangerSample() {
  fields.value = {
    title: SAMPLE_DANGER.title,
    bullets: SAMPLE_DANGER.bullets,
    description: SAMPLE_DANGER.description,
    searchTerms: SAMPLE_DANGER.searchTerms,
  }
  keywords.value = SAMPLE_DANGER.keywords
  draftRestored.value = false
}

function loadSafeSample() {
  fields.value = {
    title: SAMPLE_SAFE.title,
    bullets: SAMPLE_SAFE.bullets,
    description: SAMPLE_SAFE.description,
    searchTerms: SAMPLE_SAFE.searchTerms,
  }
  keywords.value = SAMPLE_SAFE.keywords
  draftRestored.value = false
}

function clearAll() {
  fields.value = {
    title: '',
    bullets: '',
    description: '',
    searchTerms: '',
  }
  keywords.value = ''
  customStopWords.value = ''
  draftRestored.value = false
}

function handleReplaceMatch(payload: {
  fieldKey: keyof ListingFields
  match: ProhibitedMatch
  replacement: string
}) {
  const current = fields.value[payload.fieldKey]
  fields.value[payload.fieldKey] =
    current.slice(0, payload.match.start) +
    payload.replacement +
    current.slice(payload.match.end)
}

function handleRemoveMatch(payload: { fieldKey: keyof ListingFields; match: ProhibitedMatch }) {
  const current = fields.value[payload.fieldKey]
  fields.value[payload.fieldKey] =
    current.slice(0, payload.match.start) + current.slice(payload.match.end)
}

function applyOptimizedSearchTerms() {
  fields.value.searchTerms = analysis.value.searchTerms.optimizedText
}

function applySafeTruncateSearchTerms() {
  fields.value.searchTerms = analysis.value.searchTerms.safeTruncatedText
}

async function copyMarkdownReport() {
  const markdown = formatDiagnosticMarkdown(analysis.value)
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(markdown)
    } else if (typeof document !== 'undefined') {
      const textarea = document.createElement('textarea')
      textarea.value = markdown
      textarea.setAttribute('readonly', '')
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
    }
    reportCopied.value = 'copied'
    setTimeout(() => {
      if (reportCopied.value === 'copied') reportCopied.value = 'idle'
    }, 2400)
  } catch {
    reportCopied.value = 'error'
    setTimeout(() => {
      if (reportCopied.value === 'error') reportCopied.value = 'idle'
    }, 2400)
  }
}

function saveDraftToStorage() {
  if (!hydrated.value) return
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const payload = {
        platform: platform.value,
        fields: fields.value,
        keywords: keywords.value,
        customStopWords: customStopWords.value,
      }
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    }
  } catch {
    // 忽略隐私模式或配额受限报错
  }
}

onMounted(() => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (parsed && typeof parsed === 'object') {
          if (
            parsed.platform === 'amazon' ||
            parsed.platform === 'shopify' ||
            parsed.platform === 'tiktok'
          ) {
            platform.value = parsed.platform
          }
          if (parsed.fields && typeof parsed.fields === 'object') {
            fields.value = {
              title: typeof parsed.fields.title === 'string' ? parsed.fields.title : '',
              bullets: typeof parsed.fields.bullets === 'string' ? parsed.fields.bullets : '',
              description:
                typeof parsed.fields.description === 'string' ? parsed.fields.description : '',
              searchTerms:
                typeof parsed.fields.searchTerms === 'string' ? parsed.fields.searchTerms : '',
            }
          }
          if (typeof parsed.keywords === 'string') {
            keywords.value = parsed.keywords
          }
          if (typeof parsed.customStopWords === 'string') {
            customStopWords.value = parsed.customStopWords
          }
          draftRestored.value = true
        }
      }
    }
  } catch {
    // 忽略解析异常或隐私模式报错
  }
  hydrated.value = true
})

watch([platform, fields, keywords, customStopWords], saveDraftToStorage, { deep: true })
</script>

<template>
  <div class="c101-checker-root">
    <!-- 顶部场景切换 + 快捷示例栏 -->
    <div class="c101-toolbar">
      <div class="c101-platform-group">
        <div class="c101-platform-tabs" role="tablist" aria-label="目标电商平台模式">
          <button
            v-for="item in PLATFORMS"
            :key="item.key"
            type="button"
            role="tab"
            class="c101-platform-tab"
            :class="{ 'is-active': platform === item.key }"
            :aria-selected="platform === item.key"
            @click="platform = item.key"
          >
            {{ item.label }}
          </button>
        </div>
        <p class="c101-platform-desc">
          {{ activePlatformMeta.desc }}
          <span v-if="draftRestored" class="c101-draft-tag">已从本地草稿恢复</span>
        </p>
      </div>

      <div class="c101-sample-actions">
        <button type="button" class="c101-btn c101-btn-danger-soft" @click="loadDangerSample">
          填入高危示例 Listing（一键看标红）
        </button>
        <button type="button" class="c101-btn c101-btn-sage" @click="loadSafeSample">
          填入合规优化样例
        </button>
        <button type="button" class="c101-btn c101-btn-ghost" @click="clearAll">
          清空全部
        </button>
      </div>
    </div>

    <!-- 左右双栏主工作台 -->
    <div class="c101-workbench-grid">
      <!-- 左侧：输入编辑区 -->
      <div class="c101-panel c101-input-panel">
        <div class="c101-panel-header">
          <h2 class="c101-panel-title">1. 输入英文 Listing 与关键词</h2>
          <span class="c101-panel-sub">实时毫秒级响应 · 数据仅存本地浏览器</span>
        </div>

        <div class="c101-field">
          <div class="c101-field-label-row">
            <label for="c101-field-title" class="c101-field-label">Title（商品标题）</label>
            <span class="c101-field-counter" :class="{ 'is-warn': fields.title.length > 200 }">
              {{ fields.title.length }} / 200 字符参考
            </span>
          </div>
          <textarea
            id="c101-field-title"
            v-model="fields.title"
            rows="3"
            class="c101-textarea"
            placeholder="粘贴英文商品标题（建议控制在 200 字符以内，核心词前置）..."
          />
        </div>

        <div class="c101-field">
          <div class="c101-field-label-row">
            <label for="c101-field-bullets" class="c101-field-label">
              Bullet Points（五点卖点描述）
            </label>
            <span class="c101-field-counter">{{ fields.bullets.length }} 字符</span>
          </div>
          <textarea
            id="c101-field-bullets"
            v-model="fields.bullets"
            rows="7"
            class="c101-textarea"
            placeholder="粘贴五点描述（建议每点一行）..."
          />
        </div>

        <div class="c101-field">
          <div class="c101-field-label-row">
            <label for="c101-field-desc" class="c101-field-label">
              Description（商品详情描述）
            </label>
            <span class="c101-field-counter">{{ fields.description.length }} 字符</span>
          </div>
          <textarea
            id="c101-field-desc"
            v-model="fields.description"
            rows="4"
            class="c101-textarea"
            placeholder="粘贴商品详情页长文案或 A+ 文本..."
          />
        </div>

        <div class="c101-field">
          <div class="c101-field-label-row">
            <label for="c101-field-st" class="c101-field-label">
              Backend Search Terms（后台搜索词）
            </label>
            <span
              class="c101-field-counter"
              :class="`st-${analysis.searchTerms.status}`"
            >
              {{ analysis.searchTerms.bytes }} / {{ analysis.searchTerms.maxBytes }} UTF-8 字节
            </span>
          </div>
          <textarea
            id="c101-field-st"
            v-model="fields.searchTerms"
            rows="4"
            class="c101-textarea c101-mono"
            placeholder="输入后台搜索词（Amazon 推荐空格分隔，严格上限 250 UTF-8 字节）..."
          />
        </div>

        <div class="c101-field">
          <div class="c101-field-label-row">
            <label for="c101-field-kw" class="c101-field-label">
              目标关键词表（每行或逗号分隔）
            </label>
            <span class="c101-field-counter">
              已识别 {{ analysis.coverage.totalKeywords }} 个关键词
            </span>
          </div>
          <textarea
            id="c101-field-kw"
            v-model="keywords"
            rows="5"
            class="c101-textarea c101-mono"
            placeholder="输入希望核验埋词的核心词与长尾词（每行一个，或用逗号分隔）..."
          />
        </div>

        <div class="c101-collapse-box">
          <button
            type="button"
            class="c101-collapse-toggle"
            :aria-expanded="showCustomWords"
            @click="showCustomWords = !showCustomWords"
          >
            <span>自定义追加违禁词 / 品牌避嫌词（可选）</span>
            <span>{{ showCustomWords ? '收起 ▲' : '展开 ▼' }}</span>
          </button>
          <div v-if="showCustomWords" class="c101-collapse-body">
            <textarea
              v-model="customStopWords"
              rows="3"
              class="c101-textarea c101-mono"
              placeholder="输入额外需要拦截的词（每行或逗号分隔），如：competitor-brand, waterproof-ip68"
            />
          </div>
        </div>
      </div>

      <!-- 右侧：实时诊断输出区 -->
      <div class="c101-panel c101-output-panel">
        <div class="c101-panel-header">
          <h2 class="c101-panel-title">2. 实时合规体检与埋词诊断</h2>
          <button type="button" class="c101-report-btn" @click="copyMarkdownReport">
            <span v-if="reportCopied === 'copied'">✓ 已复制 Markdown 体检报告</span>
            <span v-else-if="reportCopied === 'error'">复制失败，请重试</span>
            <span v-else>一键复制 Markdown 体检报告</span>
          </button>
        </div>

        <!-- 违禁词总览 KPI -->
        <div class="c101-risk-banner" :class="`risk-${analysis.overallRisk.level}`">
          <div class="c101-risk-main">
            <span class="c101-risk-pill">{{ riskBadgeText }}</span>
            <span class="c101-risk-summary">
              共扫描命中 <strong>{{ analysis.overallRisk.totalHits }}</strong> 处敏感词（高危
              <strong>{{ analysis.overallRisk.highCount }}</strong> / 警告
              <strong>{{ analysis.overallRisk.mediumCount }}</strong>）
            </span>
          </div>
          <span class="c101-risk-tip">点击下方任一高亮词即可一键替换或移除</span>
        </div>

        <!-- 分模块高亮文本预览 -->
        <div class="c101-previews-stack">
          <HighlightedTextPreview
            label="Title（商品标题）"
            field-key="title"
            :raw-text="fields.title"
            :scan="analysis.scans.title"
            @replace-match="handleReplaceMatch"
            @remove-match="handleRemoveMatch"
          />
          <HighlightedTextPreview
            label="Bullet Points（五点卖点）"
            field-key="bullets"
            :raw-text="fields.bullets"
            :scan="analysis.scans.bullets"
            @replace-match="handleReplaceMatch"
            @remove-match="handleRemoveMatch"
          />
          <HighlightedTextPreview
            label="Description（商品详情）"
            field-key="description"
            :raw-text="fields.description"
            :scan="analysis.scans.description"
            @replace-match="handleReplaceMatch"
            @remove-match="handleRemoveMatch"
          />
          <HighlightedTextPreview
            label="Search Terms（后台搜索词）"
            field-key="searchTerms"
            :raw-text="fields.searchTerms"
            :scan="analysis.scans.searchTerms"
            @replace-match="handleReplaceMatch"
            @remove-match="handleRemoveMatch"
          />
        </div>

        <!-- Search Terms 250 UTF-8 字节卡片 -->
        <section class="c101-st-card" aria-label="Search Terms 250 字节精确校验">
          <div class="c101-st-head">
            <div>
              <h3 class="c101-st-title">Search Terms 250 UTF-8 字节校验</h3>
              <p class="c101-st-sub">
                <template v-if="platform === 'amazon'">
                  Amazon 后台按 UTF-8 字节严格限制 250B，超限整段可能不被索引
                </template>
                <template v-else>
                  独立站 / TikTok 标签仅作 250B 精简参考，避免冗余重复词
                </template>
              </p>
            </div>
            <span class="c101-st-badge" :class="`st-${analysis.searchTerms.status}`">
              {{ analysis.searchTerms.bytes }} / {{ analysis.searchTerms.maxBytes }} B
            </span>
          </div>

          <div class="c101-st-track">
            <div
              class="c101-st-fill"
              :class="`st-${analysis.searchTerms.status}`"
              :style="{ width: `${searchTermsBarWidth}%` }"
            />
          </div>

          <div class="c101-st-status-row">
            <span v-if="analysis.searchTerms.status === 'empty'" class="c101-st-msg">
              尚未输入后台搜索词。
            </span>
            <span v-else-if="analysis.searchTerms.status === 'exceeded'" class="c101-st-msg is-err">
              已超出 <strong>{{ analysis.searchTerms.overBytes }}</strong> 字节！建议先去重去逗号，或安全截断至 250B 以内。
            </span>
            <span v-else-if="analysis.searchTerms.status === 'warning'" class="c101-st-msg is-warn">
              接近 250B 上限，当前还剩 {{ analysis.searchTerms.remainingBytes }} 字节可用。
            </span>
            <span v-else class="c101-st-msg is-ok">
              长度安全，还剩 {{ analysis.searchTerms.remainingBytes }} 字节可补充长尾词。
            </span>
          </div>

          <div
            v-if="
              analysis.searchTerms.redundantPunctuation.length > 0 ||
              analysis.searchTerms.duplicateTokens.length > 0
            "
            class="c101-st-hints"
          >
            <p v-if="analysis.searchTerms.redundantPunctuation.length > 0">
              <strong>多余标点：</strong>检测到
              <code>{{ analysis.searchTerms.redundantPunctuation.join(' ') }}</code>
              （用空格分隔即可，逗号浪费宝贵字节）
            </p>
            <p v-if="analysis.searchTerms.duplicateTokens.length > 0">
              <strong>重复词根：</strong>检测到重复词
              <code>{{ analysis.searchTerms.duplicateTokens.join(', ') }}</code>
              （搜索引擎无需重复堆砌同一词根）
            </p>
          </div>

          <div class="c101-st-actions">
            <button
              v-if="canOptimizeSearchTerms"
              type="button"
              class="c101-btn c101-btn-sage"
              @click="applyOptimizedSearchTerms"
            >
              去除逗号与重复词（降至 {{ analysis.searchTerms.optimizedBytes }} B）
            </button>
            <button
              v-if="analysis.searchTerms.status === 'exceeded'"
              type="button"
              class="c101-btn c101-btn-danger-soft"
              @click="applySafeTruncateSearchTerms"
            >
              按完整词安全截断至 250B（{{ analysis.searchTerms.safeTruncatedBytes }} B）
            </button>
          </div>
        </section>

        <!-- 埋词覆盖率仪表盘 -->
        <KeywordCoveragePanel :coverage="analysis.coverage" />
      </div>
    </div>
  </div>
</template>

<style>
/* 非 scoped 样式：仅针对 pageClass: c101-tool-page 适度放宽桌面端内容宽度 */
.c101-tool-page .VPDoc .container {
  max-width: 1360px !important;
}

.c101-tool-page .VPDoc .content-container {
  max-width: 1320px !important;
}

.c101-tool-page,
.c101-tool-page #VPContent {
  overflow-x: clip;
}
</style>

<style scoped>
.c101-checker-root {
  margin: 20px 0 28px;
  max-width: 100%;
}

.c101-toolbar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 14px;
  padding: 16px;
  margin-bottom: 18px;
  border-radius: 14px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg-elv);
  box-shadow: 4px 5px 0 rgba(29, 26, 23, 0.05);
}

.c101-platform-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.c101-platform-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.c101-platform-tab {
  padding: 7px 13px;
  border-radius: 9px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  font-size: 13px;
  font-weight: 750;
  cursor: pointer;
  transition: all 0.16s ease;
}

.c101-platform-tab.is-active {
  background: #171513;
  color: #f5d896;
  border-color: #171513;
  box-shadow: 2px 3px 0 rgba(207, 86, 31, 0.35);
}

.dark .c101-platform-tab.is-active {
  background: var(--vp-c-brand-1);
  color: #171513;
  border-color: var(--vp-c-brand-1);
}

.c101-platform-desc {
  margin: 0 !important;
  font-size: 12.5px;
  color: var(--vp-c-text-3);
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.c101-draft-tag {
  padding: 1px 8px;
  border-radius: 999px;
  background: var(--cs-sage-100, #e7f1ed);
  color: var(--cs-sage-700, #1f5447);
  font-size: 11px;
  font-weight: 700;
}

.c101-sample-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.c101-btn {
  padding: 8px 13px;
  border-radius: 9px;
  font-size: 12.5px;
  font-weight: 750;
  cursor: pointer;
  border: 1px solid transparent;
  transition: transform 0.15s ease, background-color 0.15s ease;
}

.c101-btn:hover {
  transform: translateY(-1px);
}

.c101-btn-danger-soft {
  background: rgba(207, 86, 31, 0.12);
  border-color: rgba(207, 86, 31, 0.35);
  color: var(--vp-c-brand-2);
}

.dark .c101-btn-danger-soft {
  color: #fdba8c;
}

.c101-btn-danger-soft:hover {
  background: var(--vp-c-brand-1);
  color: #ffffff;
}

.c101-btn-sage {
  background: var(--cs-sage-100, #e7f1ed);
  border-color: rgba(31, 84, 71, 0.3);
  color: var(--cs-sage-700, #1f5447);
}

.c101-btn-sage:hover {
  background: var(--cs-sage-700, #1f5447);
  color: #ffffff;
}

.c101-btn-ghost {
  background: var(--vp-c-bg-soft);
  border-color: var(--vp-c-border);
  color: var(--vp-c-text-2);
}

.c101-btn-ghost:hover {
  border-color: var(--vp-c-text-2);
}

.c101-workbench-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
  gap: 18px;
  align-items: start;
}

.c101-panel {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px;
  border-radius: 14px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg-alt);
}

.c101-panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--vp-c-border);
}

.c101-panel-title {
  margin: 0 !important;
  border: 0 !important;
  padding: 0 !important;
  font-size: 17px !important;
  font-weight: 850 !important;
  color: var(--vp-c-text-1);
}

.c101-panel-sub {
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.c101-report-btn {
  padding: 7px 13px;
  border-radius: 9px;
  border: 0;
  background: var(--vp-c-brand-1);
  color: #ffffff;
  font-size: 12.5px;
  font-weight: 750;
  cursor: pointer;
  transition: background-color 0.15s ease, transform 0.15s ease;
}

.c101-report-btn:hover {
  background: var(--vp-c-brand-2);
  transform: translateY(-1px);
}

.c101-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.c101-field-label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px;
}

.c101-field-label {
  font-size: 13px;
  font-weight: 800;
  color: var(--vp-c-text-1);
}

.c101-field-counter {
  font-size: 12px;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-3);
}

.c101-field-counter.is-warn,
.c101-field-counter.st-warning {
  color: #b45309;
  font-weight: 700;
}

.c101-field-counter.st-exceeded {
  color: #dc2626;
  font-weight: 800;
}

.c101-field-counter.st-ok {
  color: var(--cs-sage-700, #1f5447);
  font-weight: 700;
}

.c101-textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg-elv);
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-base);
  font-size: 13.5px;
  line-height: 1.6;
  resize: vertical;
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}

.c101-textarea.c101-mono {
  font-family: var(--vp-font-family-mono);
  font-size: 12.8px;
}

.c101-textarea:focus {
  outline: none;
  border-color: var(--vp-c-brand-1);
  box-shadow: 0 0 0 3px var(--vp-c-brand-soft);
}

.c101-collapse-box {
  border: 1px dashed var(--vp-c-border);
  border-radius: 10px;
  background: var(--vp-c-bg-elv);
  overflow: hidden;
}

.c101-collapse-toggle {
  width: 100%;
  padding: 10px 12px;
  border: 0;
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12.5px;
  font-weight: 750;
  color: var(--vp-c-text-2);
  cursor: pointer;
}

.c101-collapse-body {
  padding: 0 12px 12px;
}

.c101-risk-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid var(--vp-c-border);
}

.c101-risk-banner.risk-danger {
  background: rgba(220, 38, 38, 0.09);
  border-color: rgba(220, 38, 38, 0.32);
}

.c101-risk-banner.risk-warning {
  background: rgba(217, 119, 6, 0.1);
  border-color: rgba(217, 119, 6, 0.32);
}

.c101-risk-banner.risk-safe {
  background: var(--cs-sage-100, #e7f1ed);
  border-color: rgba(31, 84, 71, 0.3);
}

.c101-risk-main {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.c101-risk-pill {
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 800;
  color: #ffffff;
}

.risk-danger .c101-risk-pill {
  background: #dc2626;
}
.risk-warning .c101-risk-pill {
  background: #d97706;
}
.risk-safe .c101-risk-pill {
  background: var(--cs-sage-700, #1f5447);
}

.c101-risk-summary {
  font-size: 13.5px;
  color: var(--vp-c-text-1);
}

.c101-risk-tip {
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.c101-previews-stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.c101-st-card {
  border: 1px solid var(--vp-c-border);
  border-radius: 14px;
  background: var(--vp-c-bg-elv);
  padding: 16px;
}

.c101-st-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 10px;
}

.c101-st-title {
  margin: 0 !important;
  font-size: 15.5px !important;
  font-weight: 850 !important;
  color: var(--vp-c-text-1);
}

.c101-st-sub {
  margin: 2px 0 0 !important;
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.c101-st-badge {
  padding: 3px 10px;
  border-radius: 999px;
  font-family: var(--vp-font-family-mono);
  font-size: 12.5px;
  font-weight: 800;
}

.c101-st-badge.st-empty {
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-3);
}
.c101-st-badge.st-ok {
  background: var(--cs-sage-100, #e7f1ed);
  color: var(--cs-sage-700, #1f5447);
}
.c101-st-badge.st-warning {
  background: rgba(217, 119, 6, 0.14);
  color: #b45309;
}
.c101-st-badge.st-exceeded {
  background: rgba(220, 38, 38, 0.14);
  color: #b91c1c;
}

.c101-st-track {
  width: 100%;
  height: 9px;
  border-radius: 999px;
  background: var(--vp-c-bg-alt);
  overflow: hidden;
  margin-bottom: 10px;
}

.c101-st-fill {
  height: 100%;
  border-radius: 999px;
  transition: width 0.22s ease;
}

.c101-st-fill.st-empty {
  background: var(--vp-c-border);
}
.c101-st-fill.st-ok {
  background: var(--cs-sage-700, #1f5447);
}
.c101-st-fill.st-warning {
  background: #d97706;
}
.c101-st-fill.st-exceeded {
  background: #dc2626;
}

.c101-st-status-row {
  margin-bottom: 8px;
}

.c101-st-msg {
  font-size: 13px;
  color: var(--vp-c-text-2);
}

.c101-st-msg.is-err {
  color: #b91c1c;
}
.dark .c101-st-msg.is-err {
  color: #fca5a5;
}
.c101-st-msg.is-warn {
  color: #b45309;
}
.dark .c101-st-msg.is-warn {
  color: #fcd34d;
}
.c101-st-msg.is-ok {
  color: var(--cs-sage-700, #1f5447);
}

.c101-st-hints {
  padding: 10px 12px;
  border-radius: 9px;
  background: var(--vp-c-bg-soft);
  margin-bottom: 10px;
  font-size: 12.5px;
  color: var(--vp-c-text-2);
}

.c101-st-hints p {
  margin: 3px 0 !important;
  word-break: break-word;
}

.c101-st-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

@media (max-width: 1024px) {
  .c101-workbench-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .c101-toolbar,
  .c101-panel {
    padding: 12px;
  }
}
</style>
