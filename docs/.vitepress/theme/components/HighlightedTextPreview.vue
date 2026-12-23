<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { LEXICON_CATEGORIES } from '../utils/listingLexicon.js'
import type { ProhibitedMatch, ProhibitedScanResult, ListingFields } from '../utils/listingAnalyzer'

const props = defineProps<{
  label: string
  fieldKey: keyof ListingFields
  rawText: string
  scan: ProhibitedScanResult
}>()

const emit = defineEmits<{
  (
    e: 'replace-match',
    payload: { fieldKey: keyof ListingFields; match: ProhibitedMatch; replacement: string },
  ): void
  (e: 'remove-match', payload: { fieldKey: keyof ListingFields; match: ProhibitedMatch }): void
}>()

const selectedKey = ref<string | null>(null)

function getMatchKey(match: ProhibitedMatch): string {
  return `${match.ruleId}:${match.start}:${match.end}`
}

const selectedMatch = computed<ProhibitedMatch | null>(() => {
  if (!selectedKey.value) return null
  return props.scan.matches.find((m) => getMatchKey(m) === selectedKey.value) ?? null
})

watch(
  () => props.scan.matches,
  (matches) => {
    if (!selectedKey.value) return
    const stillExists = matches.some((m) => getMatchKey(m) === selectedKey.value)
    if (!stillExists) {
      selectedKey.value = null
    }
  },
)

function toggleMatch(match: ProhibitedMatch) {
  const key = getMatchKey(match)
  selectedKey.value = selectedKey.value === key ? null : key
}

function getCategoryLabel(category: ProhibitedMatch['category']): string {
  return LEXICON_CATEGORIES[category]?.label ?? category
}

function getCategoryColor(category: ProhibitedMatch['category']): string {
  return LEXICON_CATEGORIES[category]?.badgeColor ?? 'amber'
}

function handleReplace(match: ProhibitedMatch) {
  if (!match.safeReplacement) return
  emit('replace-match', {
    fieldKey: props.fieldKey,
    match,
    replacement: match.safeReplacement,
  })
  selectedKey.value = null
}

function handleRemove(match: ProhibitedMatch) {
  emit('remove-match', {
    fieldKey: props.fieldKey,
    match,
  })
  selectedKey.value = null
}
</script>

<template>
  <section class="c101-preview-card" :aria-label="label">
    <header class="c101-preview-head">
      <div class="c101-preview-title-wrap">
        <span class="c101-preview-title">{{ label }}</span>
        <span v-if="scan.summary.totalHits > 0" class="c101-preview-hint">
          点击标红词汇查看整改建议
        </span>
      </div>
      <div class="c101-preview-badges">
        <span v-if="scan.summary.totalHits === 0" class="c101-badge c101-badge-safe">
          0 命中 · 合规
        </span>
        <template v-else>
          <span v-if="scan.summary.highCount > 0" class="c101-badge c101-badge-high">
            高危 {{ scan.summary.highCount }}
          </span>
          <span v-if="scan.summary.mediumCount > 0" class="c101-badge c101-badge-medium">
            警告 {{ scan.summary.mediumCount }}
          </span>
        </template>
      </div>
    </header>

    <div v-if="!rawText.trim()" class="c101-preview-empty">
      暂无文本内容，请在左侧输入或点击上方「填入高危示例 Listing」。
    </div>

    <div v-else class="c101-preview-body">
      <template v-for="(seg, idx) in scan.segments" :key="`${fieldKey}-${idx}`">
        <span v-if="!seg.isMatch" class="c101-seg-plain">{{ seg.text }}</span>
        <button
          v-else-if="seg.match"
          type="button"
          class="c101-mark-trigger"
          :class="[
            `is-${seg.match.severity}`,
            { 'is-selected': selectedMatch && getMatchKey(selectedMatch) === getMatchKey(seg.match) },
          ]"
          :title="`${getCategoryLabel(seg.match.category)}：点击查看原因与改写方案`"
          @click="toggleMatch(seg.match)"
        >
          <mark class="c101-mark-text">{{ seg.text }}</mark>
        </button>
      </template>
    </div>

    <div v-if="selectedMatch" class="c101-match-popover" role="region" aria-live="polite">
      <div class="c101-popover-top">
        <div class="c101-popover-tags">
          <span
            class="c101-cat-pill"
            :class="`cat-${getCategoryColor(selectedMatch.category)}`"
          >
            {{ getCategoryLabel(selectedMatch.category) }}
          </span>
          <span
            class="c101-sev-pill"
            :class="selectedMatch.severity === 'high' ? 'sev-high' : 'sev-medium'"
          >
            {{ selectedMatch.severity === 'high' ? '高危红线' : '中低风险警告' }}
          </span>
          <code class="c101-hit-code">{{ selectedMatch.matchedText }}</code>
        </div>
        <button
          type="button"
          class="c101-popover-close"
          aria-label="关闭详情"
          @click="selectedKey = null"
        >
          ×
        </button>
      </div>

      <p class="c101-popover-line">
        <strong>风险原因：</strong>{{ selectedMatch.reason }}
      </p>
      <p class="c101-popover-line">
        <strong>修改建议：</strong>{{ selectedMatch.suggestion }}
      </p>

      <div class="c101-popover-actions">
        <button
          v-if="selectedMatch.safeReplacement"
          type="button"
          class="c101-action-btn c101-action-primary"
          @click="handleReplace(selectedMatch)"
        >
          一键替换为 "{{ selectedMatch.safeReplacement }}"
        </button>
        <button
          type="button"
          class="c101-action-btn"
          :class="selectedMatch.safeReplacement ? 'c101-action-ghost' : 'c101-action-danger'"
          @click="handleRemove(selectedMatch)"
        >
          移除该词
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.c101-preview-card {
  border: 1px solid var(--vp-c-border);
  border-radius: 12px;
  background: var(--vp-c-bg-elv);
  overflow: hidden;
}

.c101-preview-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  padding: 10px 14px;
  background: var(--vp-c-bg-soft);
  border-bottom: 1px solid var(--vp-c-border);
}

.c101-preview-title-wrap {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.c101-preview-title {
  font-size: 13.5px;
  font-weight: 800;
  color: var(--vp-c-text-1);
}

.c101-preview-hint {
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.c101-preview-badges {
  display: flex;
  align-items: center;
  gap: 6px;
}

.c101-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 700;
  line-height: 1.5;
}

.c101-badge-safe {
  background: var(--cs-sage-100, #e7f1ed);
  color: var(--cs-sage-700, #1f5447);
}

.c101-badge-high {
  background: rgba(220, 38, 38, 0.12);
  color: #b91c1c;
}

.dark .c101-badge-high {
  background: rgba(248, 113, 113, 0.18);
  color: #fca5a5;
}

.c101-badge-medium {
  background: rgba(217, 119, 6, 0.14);
  color: #b45309;
}

.dark .c101-badge-medium {
  background: rgba(251, 191, 36, 0.16);
  color: #fcd34d;
}

.c101-preview-empty {
  padding: 14px;
  font-size: 13px;
  color: var(--vp-c-text-3);
}

.c101-preview-body {
  padding: 14px;
  font-size: 14px;
  line-height: 1.75;
  color: var(--vp-c-text-1);
  white-space: pre-wrap;
  word-break: break-word;
  overflow-wrap: anywhere;
}

.c101-seg-plain {
  white-space: pre-wrap;
}

.c101-mark-trigger {
  display: inline;
  padding: 0;
  margin: 0 1px;
  border: 0;
  background: transparent;
  cursor: pointer;
  font: inherit;
  line-height: inherit;
  vertical-align: baseline;
}

.c101-mark-text {
  padding: 1px 5px;
  border-radius: 5px;
  font-weight: 700;
  transition: box-shadow 0.15s ease, transform 0.15s ease;
}

.c101-mark-trigger.is-high .c101-mark-text {
  background: rgba(220, 38, 38, 0.16);
  color: #991b1b;
  border-bottom: 2px solid #dc2626;
}

.dark .c101-mark-trigger.is-high .c101-mark-text {
  background: rgba(239, 68, 68, 0.26);
  color: #fecaca;
  border-bottom-color: #f87171;
}

.c101-mark-trigger.is-medium .c101-mark-text {
  background: rgba(217, 119, 6, 0.18);
  color: #92400e;
  border-bottom: 2px solid #d97706;
}

.dark .c101-mark-trigger.is-medium .c101-mark-text {
  background: rgba(245, 158, 11, 0.24);
  color: #fde68a;
  border-bottom-color: #fbbf24;
}

.c101-mark-trigger.is-selected .c101-mark-text {
  box-shadow: 0 0 0 2px var(--vp-c-brand-1);
}

.c101-match-popover {
  margin: 0 12px 12px;
  padding: 12px 14px;
  border-radius: 10px;
  border: 1px solid var(--vp-c-brand-1);
  background: var(--vp-c-bg);
  box-shadow: 0 8px 20px rgba(29, 26, 23, 0.08);
}

.c101-popover-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}

.c101-popover-tags {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.c101-cat-pill,
.c101-sev-pill {
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 11.5px;
  font-weight: 700;
}

.cat-red {
  background: rgba(220, 38, 38, 0.12);
  color: #b91c1c;
}
.cat-orange {
  background: rgba(234, 88, 12, 0.12);
  color: #c2410c;
}
.cat-amber {
  background: rgba(217, 119, 6, 0.14);
  color: #b45309;
}
.cat-purple {
  background: rgba(124, 58, 237, 0.12);
  color: #6d28d9;
}

.dark .cat-red {
  background: rgba(248, 113, 113, 0.18);
  color: #fca5a5;
}
.dark .cat-orange {
  background: rgba(251, 146, 60, 0.18);
  color: #fdba74;
}
.dark .cat-amber {
  background: rgba(251, 191, 36, 0.18);
  color: #fcd34d;
}
.dark .cat-purple {
  background: rgba(167, 139, 250, 0.18);
  color: #c4b5fd;
}

.sev-high {
  background: #dc2626;
  color: #ffffff;
}

.sev-medium {
  background: #d97706;
  color: #ffffff;
}

.c101-hit-code {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  padding: 2px 7px;
  border-radius: 5px;
  background: var(--vp-c-bg-alt);
  color: var(--vp-c-text-1);
}

.c101-popover-close {
  border: 0;
  background: transparent;
  color: var(--vp-c-text-3);
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
  padding: 2px 6px;
}

.c101-popover-close:hover {
  color: var(--vp-c-text-1);
}

.c101-popover-line {
  margin: 4px 0 !important;
  font-size: 13px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}

.c101-popover-line strong {
  color: var(--vp-c-text-1);
}

.c101-popover-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.c101-action-btn {
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  border: 1px solid transparent;
  transition: transform 0.15s ease, background-color 0.15s ease;
}

.c101-action-btn:hover {
  transform: translateY(-1px);
}

.c101-action-primary {
  background: var(--cs-sage-700, #1f5447);
  color: #ffffff;
}

.c101-action-danger {
  background: #dc2626;
  color: #ffffff;
}

.c101-action-ghost {
  background: transparent;
  border-color: var(--vp-c-border);
  color: var(--vp-c-text-2);
}

.c101-action-ghost:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}
</style>
