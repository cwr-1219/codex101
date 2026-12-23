<script setup lang="ts">
import { ref, computed } from 'vue'
import type { CoverageResult, KeywordCoverageItem } from '../utils/listingAnalyzer'

const props = defineProps<{
  coverage: CoverageResult
}>()

type FilterMode = 'all' | 'uncovered' | 'title_missing'

const filterMode = ref<FilterMode>('all')
const copyStatus = ref<'idle' | 'copied' | 'empty' | 'error'>('idle')

const titleCoverageRate = computed(() => {
  if (props.coverage.totalKeywords === 0) return 0
  return Number(((props.coverage.titleCoveredCount / props.coverage.totalKeywords) * 100).toFixed(1))
})

const filteredItems = computed<KeywordCoverageItem[]>(() => {
  const items = props.coverage.items
  if (filterMode.value === 'uncovered') {
    return items.filter((item) => !item.covered)
  }
  if (filterMode.value === 'title_missing') {
    return items.filter((item) => item.hits.title === 0)
  }
  return items
})

const progressBarColorClass = computed(() => {
  if (props.coverage.totalKeywords === 0) return 'is-empty'
  if (props.coverage.coverageRate >= 80) return 'is-good'
  if (props.coverage.coverageRate >= 50) return 'is-warn'
  return 'is-low'
})

async function copyUncoveredKeywords() {
  if (props.coverage.uncoveredKeywords.length === 0) {
    copyStatus.value = 'empty'
    setTimeout(() => {
      if (copyStatus.value === 'empty') copyStatus.value = 'idle'
    }, 2000)
    return
  }

  const text = props.coverage.uncoveredKeywords.join('\n')
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
    } else if (typeof document !== 'undefined') {
      const textarea = document.createElement('textarea')
      textarea.value = text
      textarea.setAttribute('readonly', '')
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
    }
    copyStatus.value = 'copied'
    setTimeout(() => {
      if (copyStatus.value === 'copied') copyStatus.value = 'idle'
    }, 2200)
  } catch {
    copyStatus.value = 'error'
    setTimeout(() => {
      if (copyStatus.value === 'error') copyStatus.value = 'idle'
    }, 2200)
  }
}
</script>

<template>
  <section class="c101-cov-card" aria-label="关键词埋词覆盖率仪表盘">
    <header class="c101-cov-head">
      <div>
        <h3 class="c101-cov-title">关键词埋词覆盖率仪表盘</h3>
        <p class="c101-cov-sub">
          精确词边界校验 Title / 五点 / 详情 / Search Terms 四区分布
        </p>
      </div>
      <button
        type="button"
        class="c101-copy-btn"
        :disabled="coverage.uncoveredKeywords.length === 0"
        @click="copyUncoveredKeywords"
      >
        <span v-if="copyStatus === 'copied'">已复制 {{ coverage.uncoveredCount }} 个未埋入词</span>
        <span v-else-if="copyStatus === 'error'">复制失败，请手动查看</span>
        <span v-else-if="coverage.uncoveredCount === 0 && coverage.totalKeywords > 0">
          已全部埋入（0 遗漏）
        </span>
        <span v-else>一键复制未埋入关键词（{{ coverage.uncoveredCount }}）</span>
      </button>
    </header>

    <div class="c101-cov-kpis">
      <div class="c101-cov-kpi">
        <span class="c101-kpi-label">总覆盖率</span>
        <strong class="c101-kpi-value">{{ coverage.coverageRate }}%</strong>
        <span class="c101-kpi-meta">
          {{ coverage.coveredCount }} / {{ coverage.totalKeywords }} 词已埋入
        </span>
      </div>
      <div class="c101-cov-kpi">
        <span class="c101-kpi-label">Title 核心词命中</span>
        <strong class="c101-kpi-value">{{ titleCoverageRate }}%</strong>
        <span class="c101-kpi-meta">
          {{ coverage.titleCoveredCount }} / {{ coverage.totalKeywords }} 词位于标题
        </span>
      </div>
      <div class="c101-cov-kpi">
        <span class="c101-kpi-label">待补全关键词</span>
        <strong
          class="c101-kpi-value"
          :class="{ 'text-danger': coverage.uncoveredCount > 0 }"
        >
          {{ coverage.uncoveredCount }}
        </strong>
        <span class="c101-kpi-meta">建议优先补充至 Title / 五点 / ST</span>
      </div>
    </div>

    <div class="c101-cov-progress-wrap">
      <div class="c101-cov-progress-track">
        <div
          class="c101-cov-progress-fill"
          :class="progressBarColorClass"
          :style="{ width: `${coverage.coverageRate}%` }"
        />
      </div>
    </div>

    <div class="c101-cov-filters" role="tablist" aria-label="关键词筛选">
      <button
        type="button"
        role="tab"
        class="c101-filter-pill"
        :class="{ 'is-active': filterMode === 'all' }"
        :aria-selected="filterMode === 'all'"
        @click="filterMode = 'all'"
      >
        全部（{{ coverage.totalKeywords }}）
      </button>
      <button
        type="button"
        role="tab"
        class="c101-filter-pill"
        :class="{ 'is-active': filterMode === 'uncovered' }"
        :aria-selected="filterMode === 'uncovered'"
        @click="filterMode = 'uncovered'"
      >
        未埋入（{{ coverage.uncoveredCount }}）
      </button>
      <button
        type="button"
        role="tab"
        class="c101-filter-pill"
        :class="{ 'is-active': filterMode === 'title_missing' }"
        :aria-selected="filterMode === 'title_missing'"
        @click="filterMode = 'title_missing'"
      >
        仅看 Title 未覆盖（{{ coverage.totalKeywords - coverage.titleCoveredCount }}）
      </button>
    </div>

    <div v-if="coverage.totalKeywords === 0" class="c101-cov-empty">
      尚未填入目标关键词。请在左侧「目标关键词表」每行输入一个核心词或长尾词。
    </div>

    <div v-else-if="filteredItems.length === 0" class="c101-cov-empty">
      当前筛选条件下没有需要展示的关键词。
    </div>

    <div v-else class="c101-matrix">
      <div class="c101-matrix-header" aria-hidden="true">
        <span>目标关键词</span>
        <span>四区命中分布</span>
        <span>状态</span>
      </div>
      <div
        v-for="item in filteredItems"
        :key="item.keyword"
        class="c101-matrix-row"
        :class="{ 'is-uncovered': !item.covered }"
      >
        <div class="c101-matrix-kw">
          <span class="c101-kw-text">{{ item.keyword }}</span>
          <span v-if="item.totalHits > 0" class="c101-kw-hits">共 {{ item.totalHits }} 次</span>
        </div>

        <div class="c101-zone-badges">
          <span
            class="c101-zone-chip"
            :class="{ 'is-hit': item.hits.title > 0 }"
            title="Title 标题命中次数"
          >
            Title<em>{{ item.hits.title }}</em>
          </span>
          <span
            class="c101-zone-chip"
            :class="{ 'is-hit': item.hits.bullets > 0 }"
            title="Bullet Points 五点命中次数"
          >
            五点<em>{{ item.hits.bullets }}</em>
          </span>
          <span
            class="c101-zone-chip"
            :class="{ 'is-hit': item.hits.description > 0 }"
            title="Description 详情命中次数"
          >
            详情<em>{{ item.hits.description }}</em>
          </span>
          <span
            class="c101-zone-chip"
            :class="{ 'is-hit': item.hits.searchTerms > 0 }"
            title="Search Terms 命中次数"
          >
            ST<em>{{ item.hits.searchTerms }}</em>
          </span>
        </div>

        <div class="c101-matrix-state">
          <span v-if="item.covered" class="c101-state-pill is-ok">已埋入</span>
          <span v-else class="c101-state-pill is-miss">未埋入</span>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.c101-cov-card {
  border: 1px solid var(--vp-c-border);
  border-radius: 14px;
  background: var(--vp-c-bg-elv);
  padding: 16px;
}

.c101-cov-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 14px;
}

.c101-cov-title {
  margin: 0 !important;
  font-size: 16px !important;
  font-weight: 850 !important;
  color: var(--vp-c-text-1);
}

.c101-cov-sub {
  margin: 3px 0 0 !important;
  font-size: 12.5px;
  color: var(--vp-c-text-3);
}

.c101-copy-btn {
  padding: 7px 12px;
  border-radius: 9px;
  border: 1px solid var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font-size: 12.5px;
  font-weight: 750;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.c101-copy-btn:hover:not(:disabled) {
  background: var(--vp-c-brand-1);
  color: #ffffff;
}

.c101-copy-btn:disabled {
  opacity: 0.55;
  cursor: default;
  border-color: var(--vp-c-border);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-3);
}

.c101-cov-kpis {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 12px;
}

.c101-cov-kpi {
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg-soft);
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.c101-kpi-label {
  font-size: 12px;
  color: var(--vp-c-text-3);
  font-weight: 650;
}

.c101-kpi-value {
  font-size: 20px;
  font-weight: 900;
  color: var(--vp-c-text-1);
  line-height: 1.25;
}

.c101-kpi-value.text-danger {
  color: #dc2626;
}

.dark .c101-kpi-value.text-danger {
  color: #f87171;
}

.c101-kpi-meta {
  font-size: 11.5px;
  color: var(--vp-c-text-3);
}

.c101-cov-progress-wrap {
  margin-bottom: 12px;
}

.c101-cov-progress-track {
  width: 100%;
  height: 8px;
  border-radius: 999px;
  background: var(--vp-c-bg-alt);
  overflow: hidden;
}

.c101-cov-progress-fill {
  height: 100%;
  border-radius: 999px;
  transition: width 0.25s ease;
}

.c101-cov-progress-fill.is-good {
  background: var(--cs-sage-700, #1f5447);
}
.c101-cov-progress-fill.is-warn {
  background: #d97706;
}
.c101-cov-progress-fill.is-low {
  background: #dc2626;
}
.c101-cov-progress-fill.is-empty {
  background: var(--vp-c-border);
}

.c101-cov-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.c101-filter-pill {
  padding: 5px 11px;
  border-radius: 999px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease;
}

.c101-filter-pill.is-active {
  background: #171513;
  color: #f5d896;
  border-color: #171513;
}

.dark .c101-filter-pill.is-active {
  background: var(--vp-c-brand-1);
  color: #171513;
  border-color: var(--vp-c-brand-1);
}

.c101-cov-empty {
  padding: 16px;
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-3);
  font-size: 13px;
  text-align: center;
}

.c101-matrix {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--vp-c-border);
  border-radius: 10px;
  overflow: hidden;
}

.c101-matrix-header,
.c101-matrix-row {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 1.55fr) auto;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
}

.c101-matrix-header {
  background: var(--vp-c-bg-alt);
  font-size: 12px;
  font-weight: 800;
  color: var(--vp-c-text-2);
  border-bottom: 1px solid var(--vp-c-border);
}

.c101-matrix-row {
  border-bottom: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-elv);
}

.c101-matrix-row:last-child {
  border-bottom: 0;
}

.c101-matrix-row.is-uncovered {
  background: rgba(220, 38, 38, 0.04);
}

.c101-matrix-kw {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.c101-kw-text {
  font-size: 13px;
  font-weight: 700;
  color: var(--vp-c-text-1);
  word-break: break-word;
  overflow-wrap: anywhere;
}

.c101-kw-hits {
  font-size: 11px;
  color: var(--vp-c-text-3);
}

.c101-zone-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.c101-zone-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 7px;
  border-radius: 6px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-3);
  font-size: 11px;
  font-weight: 600;
}

.c101-zone-chip em {
  font-style: normal;
  font-family: var(--vp-font-family-mono);
  font-weight: 700;
}

.c101-zone-chip.is-hit {
  border-color: rgba(31, 84, 71, 0.35);
  background: var(--cs-sage-100, #e7f1ed);
  color: var(--cs-sage-700, #1f5447);
}

.c101-matrix-state {
  display: flex;
  justify-content: flex-end;
}

.c101-state-pill {
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 700;
  white-space: nowrap;
}

.c101-state-pill.is-ok {
  background: var(--cs-sage-100, #e7f1ed);
  color: var(--cs-sage-700, #1f5447);
}

.c101-state-pill.is-miss {
  background: rgba(220, 38, 38, 0.12);
  color: #b91c1c;
}

.dark .c101-state-pill.is-miss {
  background: rgba(248, 113, 113, 0.18);
  color: #fca5a5;
}

@media (max-width: 640px) {
  .c101-cov-kpis {
    grid-template-columns: 1fr;
  }
  .c101-matrix-header {
    display: none;
  }
  .c101-matrix-row {
    grid-template-columns: 1fr;
    gap: 8px;
  }
  .c101-matrix-state {
    justify-content: flex-start;
  }
}
</style>
