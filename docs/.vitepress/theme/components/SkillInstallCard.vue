<script setup lang="ts">
import { ref, computed } from 'vue'

interface SkillPreset {
  badge: string
  title: string
  subtitle: string
  repoPath: string
  zipHref: string
  zipName: string
  installPrompt: string
  usagePrompts: Array<{ label: string; text: string }>
}

const props = defineProps<{
  skillId: 'cross-border-listing-checker' | 'cross-border-review-miner'
}>()

const PRESETS: Record<string, SkillPreset> = {
  'cross-border-listing-checker': {
    badge: '独立开源 Skill · 纯业务执行（不是写网页）',
    title: '方式一：装进你的 Agent（WorkBuddy / Codex / AGY）直接对话干活',
    subtitle:
      '装好后直接把 Listing 文案、Word/Excel 或关键词表丢给 Agent，它会自动调用本地脚本扫 75 条违禁词、算死 250 字节、改写出 0 违禁词终稿并自动二次复检。',
    repoPath: 'skills/cross-border-listing-checker',
    zipHref: '/skills/cross-border-listing-checker.zip',
    zipName: 'cross-border-listing-checker.zip',
    installPrompt:
      '请从 GitHub 仓库 https://github.com/cwr-1219/codex101 下载 skills/cross-border-listing-checker 整个文件夹（包含 SKILL.md、scripts/check_listing.mjs 及内置词库），导入为我的本地技能（Skill）。导入完成后告诉我是否成功，不要写代码或建网页，等我发英文 Listing 文案给你体检。',
    usagePrompts: [
      {
        label: '① 贴文案一键排雷 + 改写终稿',
        text: '用 cross-border-listing-checker 技能检查下面这段英文 Listing 的违禁词、250 字节 Search Terms 和埋词覆盖率，然后直接帮我改写成 0 违禁词、可直接上架的终稿，改完再跑脚本复检一遍。',
      },
      {
        label: '② 只压缩后台 Search Terms 到 250 字节内',
        text: '用 cross-border-listing-checker 帮我把下面这串后台 Search Terms 去掉多余标点和重复词根，严格压进 250 UTF-8 字节以内，不要截断英文单词。',
      },
      {
        label: '③ 拖入本地 Excel / TXT 批量查漏',
        text: '读取我刚拖进来的新品文案文件和核心词表，用 cross-border-listing-checker 标出所有高危词和未埋入的关键词，给我中文整改清单和最终合规英文版。',
      },
    ],
  },
  'cross-border-review-miner': {
    badge: '独立开源 Skill · 纯业务执行（不是写网页）',
    title: '方式一：装进你的 Agent（WorkBuddy / Codex / AGY）直接对话挖差评',
    subtitle:
      '装好后把从卖家精灵/后台导出的竞品 1~3 星差评 CSV 拖进对话框，Agent 会先跑脚本精确算清星级与词频，再输出 Top 5 差评痛点、买家原声与反向合规五点卖点。',
    repoPath: 'skills/cross-border-review-miner',
    zipHref: '/skills/cross-border-review-miner.zip',
    zipName: 'cross-border-review-miner.zip',
    installPrompt:
      '请从 GitHub 仓库 https://github.com/cwr-1219/codex101 下载 skills/cross-border-review-miner 整个文件夹（包含 SKILL.md、scripts/analyze_reviews.mjs 及示例数据），导入为我的本地技能（Skill）。导入完成后告诉我是否成功，不要写代码或建网页，等我拖竞品差评 CSV 给你分析。',
    usagePrompts: [
      {
        label: '① 拖入差评 CSV 直接出五点卖点',
        text: '用 cross-border-review-miner 技能读取我刚拖进来的竞品差评 CSV，先运行脚本统计真实条数和星级分布，再输出 Top 5 差评痛点、高赞中英买家原声和 5 条避开侵权违禁词的反向五点卖点。',
      },
      {
        label: '② 先用内置 30 条示例数据测试效果',
        text: '用 cross-border-review-miner 技能读取它自带的 examples/sample-reviews-1to3star.csv，帮我完整跑一遍差评痛点挖掘和优化前后五点对比报告。',
      },
    ],
  },
}

const preset = computed(() => PRESETS[props.skillId] || PRESETS['cross-border-listing-checker'])
const copiedKey = ref<string>('')

async function copyText(key: string, text: string) {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
    } else if (typeof document !== 'undefined') {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    copiedKey.value = key
    setTimeout(() => {
      if (copiedKey.value === key) copiedKey.value = ''
    }, 2000)
  } catch {
    copiedKey.value = ''
  }
}
</script>

<template>
  <section class="c101-skill-card" aria-label="Agent Skill 一键导入指南">
    <div class="c101-skill-head">
      <div class="c101-skill-head-text">
        <span class="c101-skill-badge">{{ preset.badge }}</span>
        <h2 class="c101-skill-title">{{ preset.title }}</h2>
        <p class="c101-skill-sub">{{ preset.subtitle }}</p>
      </div>
      <div class="c101-skill-downloads">
        <a
          class="c101-skill-zip-btn"
          :href="preset.zipHref"
          :download="preset.zipName"
        >
          下载 Skill 压缩包（.zip）
        </a>
        <a
          class="c101-skill-gh-link"
          :href="`https://github.com/cwr-1219/codex101/tree/main/${preset.repoPath}`"
          target="_blank"
          rel="noopener noreferrer"
        >
          查看 GitHub 源码 →
        </a>
      </div>
    </div>

    <div class="c101-skill-step">
      <div class="c101-step-bar">
        <span class="c101-step-label">第 1 步 · 复制下方「自动导入提示词」，直接发给 WorkBuddy / Codex / AGY</span>
        <button
          type="button"
          class="c101-copy-primary"
          @click="copyText('install', preset.installPrompt)"
        >
          {{ copiedKey === 'install' ? '已复制 ✓ 去粘贴发给 Agent' : '一键复制导入提示词' }}
        </button>
      </div>
      <pre class="c101-prompt-pre"><code>{{ preset.installPrompt }}</code></pre>
      <p class="c101-step-hint">
        💡 如果你的 Agent 暂未开启联网下载，直接点右上角 <strong>下载 .zip 压缩包</strong>，在 WorkBuddy「专家 · 技能 · 连接器」中手动上传导入，或解压到 <code>~/.agents/skills/</code> 即可。
      </p>
    </div>

    <div class="c101-skill-step">
      <div class="c101-step-bar">
        <span class="c101-step-label">第 2 步 · 导入成功后，直接把文案或表格丢给 Agent，发下面任意一句即可干活</span>
      </div>
      <div class="c101-usage-list">
        <div
          v-for="(item, idx) in preset.usagePrompts"
          :key="item.label"
          class="c101-usage-item"
        >
          <div class="c101-usage-top">
            <span class="c101-usage-label">{{ item.label }}</span>
            <button
              type="button"
              class="c101-copy-mini"
              @click="copyText(`use-${idx}`, item.text)"
            >
              {{ copiedKey === `use-${idx}` ? '已复制 ✓' : '复制指令' }}
            </button>
          </div>
          <p class="c101-usage-text">{{ item.text }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.c101-skill-card {
  margin: 20px 0 28px;
  padding: 20px 22px;
  border-radius: 16px;
  border: 1.5px solid rgba(207, 86, 31, 0.35);
  background: linear-gradient(180deg, rgba(255, 251, 245, 0.96) 0%, var(--vp-c-bg-elv) 100%);
  box-shadow: 4px 6px 0 rgba(29, 26, 23, 0.06);
}

.dark .c101-skill-card {
  background: var(--vp-c-bg-elv);
  border-color: rgba(242, 138, 84, 0.38);
}

.c101-skill-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 14px;
  padding-bottom: 16px;
  margin-bottom: 16px;
  border-bottom: 1px dashed var(--vp-c-border);
}

.c101-skill-head-text {
  flex: 1 1 360px;
  min-width: 0;
}

.c101-skill-badge {
  display: inline-block;
  padding: 3px 11px;
  border-radius: 999px;
  background: #171513;
  color: #f5d896;
  font-size: 11.5px;
  font-weight: 800;
  margin-bottom: 8px;
}

.c101-skill-title {
  margin: 0 0 6px !important;
  padding: 0 !important;
  border: 0 !important;
  font-size: 19px !important;
  font-weight: 900 !important;
  line-height: 1.35 !important;
  color: var(--vp-c-text-1);
}

.c101-skill-sub {
  margin: 0 !important;
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.c101-skill-downloads {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  flex-shrink: 0;
}

.c101-skill-zip-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 9px 15px;
  border-radius: 10px;
  background: var(--cs-sage-700, #1f5447);
  color: #ffffff !important;
  text-decoration: none !important;
  font-size: 13px;
  font-weight: 800;
  transition: transform 0.15s ease, opacity 0.15s ease;
}

.c101-skill-zip-btn:hover {
  transform: translateY(-1px);
  opacity: 0.92;
}

.c101-skill-gh-link {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--vp-c-brand-1);
  text-decoration: none;
}

.c101-skill-gh-link:hover {
  text-decoration: underline;
}

.c101-skill-step {
  margin-bottom: 16px;
}

.c101-skill-step:last-child {
  margin-bottom: 0;
}

.c101-step-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 8px;
}

.c101-step-label {
  font-size: 13.5px;
  font-weight: 850;
  color: var(--vp-c-text-1);
}

.c101-copy-primary {
  padding: 7px 14px;
  border-radius: 9px;
  border: 0;
  background: var(--vp-c-brand-1);
  color: #ffffff;
  font-size: 12.5px;
  font-weight: 800;
  cursor: pointer;
  transition: transform 0.15s ease, background-color 0.15s ease;
}

.c101-copy-primary:hover {
  background: var(--vp-c-brand-2);
  transform: translateY(-1px);
}

.c101-prompt-pre {
  margin: 0 !important;
  padding: 13px 15px !important;
  border-radius: 11px;
  background: #171513 !important;
  color: #f4efe4 !important;
  font-family: var(--vp-font-family-mono);
  font-size: 12.8px;
  line-height: 1.65;
  white-space: pre-wrap;
  word-break: break-word;
  overflow-x: auto;
}

.c101-prompt-pre code {
  background: transparent !important;
  color: inherit !important;
  padding: 0 !important;
  font-size: inherit !important;
}

.c101-step-hint {
  margin: 8px 0 0 !important;
  font-size: 12.5px;
  color: var(--vp-c-text-3);
  line-height: 1.55;
}

.c101-usage-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.c101-usage-item {
  padding: 11px 14px;
  border-radius: 11px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg-soft);
}

.c101-usage-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 4px;
}

.c101-usage-label {
  font-size: 12.5px;
  font-weight: 800;
  color: var(--vp-c-text-1);
}

.c101-copy-mini {
  padding: 3px 10px;
  border-radius: 7px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg-elv);
  color: var(--vp-c-text-2);
  font-size: 11.5px;
  font-weight: 750;
  cursor: pointer;
}

.c101-copy-mini:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.c101-usage-text {
  margin: 0 !important;
  font-size: 13px;
  line-height: 1.55;
  color: var(--vp-c-text-2);
}

@media (max-width: 640px) {
  .c101-skill-card {
    padding: 15px;
  }
  .c101-skill-downloads {
    align-items: flex-start;
  }
}
</style>
