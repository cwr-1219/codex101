<script setup lang="ts">
import { siteConfig } from '../../siteConfig'
</script>

<template>
  <aside class="cs-follow-banner" aria-label="开源与互动提示">
    <div class="cs-follow-inner">
      <div class="cs-follow-copy">
        <h3>这一课对你有帮助吗？</h3>
        <p>
          {{ siteConfig.brandName }} 专为非程序员与轻创业者持续更新。欢迎在小红书评论区留言你最想复刻的办公或副业场景，下一篇优先安排实测。
        </p>
      </div>
      <div class="cs-follow-actions">
        <a class="cs-btn-primary" :href="siteConfig.githubRepo" target="_blank" rel="noopener noreferrer">
          GitHub 点 Star 收藏
        </a>
        <a class="cs-btn-ghost" href="/resources/02-about-and-credits">
          关注更新与参与共建 →
        </a>
      </div>
    </div>
  </aside>
</template>

<style scoped>
.cs-follow-banner {
  margin-top: 48px;
  padding: 24px 26px;
  border-radius: 16px;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-border);
}

.cs-follow-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
}

.cs-follow-copy {
  flex: 1 1 320px;
}

.cs-follow-badge {
  display: inline-block;
  font-size: 12px;
  font-weight: 700;
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  padding: 3px 10px;
  border-radius: 999px;
  margin-bottom: 10px;
}

.cs-follow-copy h3 {
  margin: 0 0 6px;
  font-size: 18px;
  font-weight: 700;
  color: var(--vp-c-text-1);
}

.cs-follow-copy p {
  margin: 0;
  font-size: 14px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}

.cs-follow-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.cs-btn-primary,
.cs-btn-ghost {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 10px 16px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  transition: transform 0.16s ease, background-color 0.16s ease, border-color 0.16s ease;
}

.cs-btn-primary {
  background: var(--vp-c-brand-1);
  color: #ffffff;
}

.cs-btn-primary:hover {
  background: var(--vp-c-brand-2);
  transform: translateY(-1px);
}

.cs-btn-ghost {
  background: var(--vp-c-bg-elv);
  color: var(--vp-c-text-1);
  border: 1px solid var(--vp-c-border);
}

.cs-btn-ghost:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}
</style>
