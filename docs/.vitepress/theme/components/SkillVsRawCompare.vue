<script setup lang="ts">
defineProps<{
  compact?: boolean
}>()
</script>

<template>
  <section class="c101-ab-section" aria-label="有无 Skill 真实 A/B 效果对比">
    <div class="c101-ab-head">
      <div>
        <span class="c101-ab-eyebrow">同模型 · 同文案 · 真实 A/B 实测对比</span>
        <h2 class="c101-ab-title">直接裸问 AI vs 装上本 Skill，差距到底有多大？</h2>
        <p class="c101-ab-sub">
          我们在同一桌面 Agent（WorkBuddy）、同一轻量模型（Hy4 flash）下，发送<strong>完全相同的 5 条踩雷英文五点文案</strong>，实测对比「不装 Skill 裸跑」与「导入 <code>cross-border-listing-checker</code> Skill」的真实产出：
        </p>
      </div>
    </div>

    <div class="c101-ab-grid">
      <!-- 左栏：没装 Skill 裸问 AI -->
      <article class="c101-ab-col is-bad">
        <div class="c101-col-banner">
          <span class="c101-col-icon">✕</span>
          <div>
            <h3>没装 Skill · 直接裸问 AI</h3>
            <p>看似条理清晰，实际暗藏 5 颗封号/侵权雷</p>
          </div>
        </div>

        <ul class="c101-ab-list">
          <li>
            <strong>后台 Search Terms 自相矛盾踩大雷</strong>
            <span>上一行刚写着“不放竞品裸品牌”，下一行给出的后台词里直接塞进 <mark class="mk-red">iphone</mark>（商标侵权红线），且根本未计算字节数（实际仅 <code>99 / 250 B</code>，浪费 151B 免费流量位）。</span>
          </li>
          <li>
            <strong>「可直接上架终稿」仍残留 5 个高危词</strong>
            <span>标注可直接上架的五点里，赫然留着 <mark class="mk-red">warranty card</mark>（亚马逊严打随箱卡片红线）、<mark class="mk-red">MagSafe</mark>、<mark class="mk-red">iPhone</mark>、<mark class="mk-red">Apple Watch</mark>、<mark class="mk-red">AirPods</mark>，甚至建议可替换回 <mark class="mk-red">lifetime warranty</mark>。</span>
          </li>
          <li>
            <strong>无脚本校验，靠模型“凭感觉合规”</strong>
            <span>生成完直接交差，没有确定性字节计数，也没有二次违禁词复检，卖家照搬上架极易触发审核或下架。</span>
          </li>
        </ul>

        <div v-if="!compact" class="c101-ab-snippet is-bad">
          <div class="c101-snip-lbl">实测翻车节选（裸问产出的“最终定稿”）</div>
          <p>
            • 五点 5：...with a <mark class="mk-red">warranty card</mark> included in the box...<br />
            • 后台词：<code>portable charger dock multi device <mark class="mk-red">iphone</mark> 15 14 13 12...</code>（未算字节，仅 99B）
          </p>
        </div>
      </article>

      <!-- 右栏：装了本 Skill -->
      <article class="c101-ab-col is-good">
        <div class="c101-col-banner">
          <span class="c101-col-icon">✓</span>
          <div>
            <h3>装上 Skill · 带脚本确定性闭环</h3>
            <p>53 秒一句话自动导入，改完强制二次复检亮绿灯</p>
          </div>
        </div>

        <ul class="c101-ab-list">
          <li>
            <strong>首轮 10 处敏感词一网打尽，零漏检</strong>
            <span>调用本地零依赖脚本精确扫出全部 <strong>10 处命中（高危 6 / 警告 4）</strong>：从 <code>MagSafe / iPhone / cure / insomnia</code> 到隐蔽的 <mark class="mk-green">warranty card</mark> 无一遗漏。</span>
          </li>
          <li>
            <strong>后台 Search Terms 精准吃满 234 / 250 B</strong>
            <span>自动去除所有品牌词、多余逗号与重复词根，脚本实测 <strong><code>234 / 250 UTF-8 bytes</code></strong>（利用率 93.6%），零截断、零浪费。</span>
          </li>
          <li>
            <strong>改写后强制跑脚本二次复检再交差</strong>
            <span>不是口头承诺安全，而是用脚本给出可核验铁证：<mark class="mk-green">0 违禁词（高危 0 / 警告 0）· 覆盖率 100%</mark>，真正可直接复制上架。</span>
          </li>
        </ul>

        <div v-if="!compact" class="c101-ab-snippet is-good">
          <div class="c101-snip-lbl">实测脚本二次复检输出（可验证闭环）</div>
          <p>
            ✅ 复检通过：<strong>0 违禁词</strong>（高危 0 / 警告 0，level: safe）· Search Terms <strong>234 / 250 UTF-8 bytes</strong> · 关键词覆盖率 <strong>100%</strong> · 多余标点 0 · 重复词 0
          </p>
        </div>
      </article>
    </div>

    <div class="c101-ab-takeaway">
      <strong>核心结论：</strong>通用大模型擅长“写通顺英文”，但极易在<strong>商标侵权、随箱卡片红线、UTF-8 250 字节精确计数</strong>上翻车；把确定性检测脚本封装成标准 <code>Skill</code> 装进 Agent，才能实现「<strong>AI 负责改写 + 脚本负责把关复检</strong>」的可靠上架闭环。
    </div>
  </section>
</template>

<style scoped>
.c101-ab-section {
  margin: 24px 0 30px;
  padding: 22px;
  border-radius: 16px;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg-alt);
}

.c101-ab-eyebrow {
  display: inline-block;
  padding: 3px 11px;
  border-radius: 999px;
  background: rgba(207, 86, 31, 0.14);
  color: var(--vp-c-brand-2);
  font-size: 11.5px;
  font-weight: 800;
  margin-bottom: 8px;
}

.dark .c101-ab-eyebrow {
  color: #fdba8c;
}

.c101-ab-title {
  margin: 0 0 8px !important;
  padding: 0 !important;
  border: 0 !important;
  font-size: 20px !important;
  font-weight: 900 !important;
  line-height: 1.35 !important;
  color: var(--vp-c-text-1);
}

.c101-ab-sub {
  margin: 0 0 18px !important;
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.c101-ab-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.c101-ab-col {
  min-width: 0;
  border-radius: 14px;
  padding: 16px;
  border: 1.5px solid var(--vp-c-border);
  background: var(--vp-c-bg-elv);
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.c101-ab-col.is-bad {
  border-color: rgba(220, 38, 38, 0.32);
}

.c101-ab-col.is-good {
  border-color: rgba(31, 84, 71, 0.42);
  box-shadow: 0 8px 24px rgba(31, 84, 71, 0.08);
}

.c101-col-banner {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-bottom: 12px;
  border-bottom: 1px dashed var(--vp-c-border);
}

.c101-col-icon {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 17px;
  font-weight: 900;
  color: #ffffff;
}

.is-bad .c101-col-icon {
  background: #dc2626;
}

.is-good .c101-col-icon {
  background: var(--cs-sage-700, #1f5447);
}

.c101-col-banner h3 {
  margin: 0 0 2px !important;
  padding: 0 !important;
  border: 0 !important;
  font-size: 15.5px !important;
  font-weight: 850 !important;
  color: var(--vp-c-text-1);
}

.c101-col-banner p {
  margin: 0 !important;
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.c101-ab-list {
  margin: 0 !important;
  padding: 0 !important;
  list-style: none !important;
  display: flex;
  flex-direction: column;
  gap: 11px;
}

.c101-ab-list li {
  margin: 0 !important;
  display: flex;
  flex-direction: column;
  gap: 3px;
  font-size: 13px;
  line-height: 1.55;
  color: var(--vp-c-text-2);
}

.c101-ab-list li strong {
  color: var(--vp-c-text-1);
  font-weight: 800;
}

.mk-red {
  padding: 1px 6px;
  border-radius: 5px;
  background: rgba(220, 38, 38, 0.14);
  color: #b91c1c;
  font-weight: 800;
}

.dark .mk-red {
  background: rgba(248, 113, 113, 0.22);
  color: #fca5a5;
}

.mk-green {
  padding: 1px 6px;
  border-radius: 5px;
  background: var(--cs-sage-100, #e7f1ed);
  color: var(--cs-sage-700, #1f5447);
  font-weight: 800;
}

.dark .mk-green {
  background: rgba(52, 211, 153, 0.18);
  color: #6ee7b7;
}

.c101-ab-snippet {
  margin-top: auto;
  padding: 11px 13px;
  border-radius: 10px;
  font-size: 12.2px;
  line-height: 1.6;
}

.c101-ab-snippet.is-bad {
  background: rgba(220, 38, 38, 0.06);
  border: 1px solid rgba(220, 38, 38, 0.2);
}

.c101-ab-snippet.is-good {
  background: rgba(31, 84, 71, 0.08);
  border: 1px solid rgba(31, 84, 71, 0.24);
}

.c101-snip-lbl {
  font-size: 11.5px;
  font-weight: 800;
  color: var(--vp-c-text-1);
  margin-bottom: 4px;
}

.c101-ab-snippet p {
  margin: 0 !important;
  color: var(--vp-c-text-2);
  word-break: break-word;
}

.c101-ab-takeaway {
  margin-top: 16px;
  padding: 12px 15px;
  border-radius: 11px;
  background: #171513;
  color: #f4efe4;
  font-size: 13px;
  line-height: 1.6;
}

.c101-ab-takeaway strong {
  color: #f5d896;
}

.c101-ab-takeaway code {
  background: rgba(255, 255, 255, 0.12) !important;
  color: #f5d896 !important;
  padding: 1px 6px !important;
  border-radius: 5px;
}

@media (max-width: 860px) {
  .c101-ab-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .c101-ab-section {
    padding: 15px;
  }
}
</style>
