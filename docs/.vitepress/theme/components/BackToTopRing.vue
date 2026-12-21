<script setup lang="ts">
import { onMounted, onUnmounted, ref, computed } from 'vue'

const visible = ref(false)
const progress = ref(0)
let rafId = 0

const radius = 20
const circumference = 2 * Math.PI * radius
const dashOffset = computed(() => circumference * (1 - progress.value))

function update() {
  rafId = 0
  const doc = document.documentElement
  const top = window.scrollY || doc.scrollTop
  const maxScroll = Math.max(1, doc.scrollHeight - doc.clientHeight)
  progress.value = Math.max(0, Math.min(1, top / maxScroll))
  visible.value = top > 280
}

function onScroll() {
  if (!rafId) rafId = requestAnimationFrame(update)
}

function scrollToTop() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
}

onMounted(() => {
  update()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
  cancelAnimationFrame(rafId)
})
</script>

<template>
  <Transition name="c101-top-pop">
    <button
      v-if="visible"
      type="button"
      class="c101-back-top"
      aria-label="回到页面顶部"
      title="回到顶部"
      @click="scrollToTop"
    >
      <svg class="c101-ring" viewBox="0 0 48 48" aria-hidden="true">
        <circle class="c101-ring-track" cx="24" cy="24" :r="radius" />
        <circle
          class="c101-ring-fill"
          cx="24"
          cy="24"
          :r="radius"
          :stroke-dasharray="circumference"
          :stroke-dashoffset="dashOffset"
        />
      </svg>
      <span class="c101-top-arrow" aria-hidden="true">↑</span>
    </button>
  </Transition>
</template>

<style scoped>
.c101-back-top {
  position: fixed;
  right: 26px;
  bottom: 28px;
  z-index: 48;
  width: 48px;
  height: 48px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--vp-c-bg-elv);
  color: var(--vp-c-text-1);
  box-shadow: 0 10px 26px rgba(23, 21, 19, 0.14), 0 0 0 1px var(--vp-c-border);
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: transform 0.22s var(--cs-ease-out), box-shadow 0.22s ease, background-color 0.2s ease, color 0.2s ease;
}

.c101-back-top:hover {
  transform: translateY(-3px);
  background: #171513;
  color: #f5d896;
  box-shadow: 0 14px 32px rgba(23, 21, 19, 0.24);
}

.c101-ring {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
}

.c101-ring-track {
  fill: none;
  stroke: var(--vp-c-border);
  stroke-width: 2.5;
  opacity: 0.65;
}

.c101-ring-fill {
  fill: none;
  stroke: var(--vp-c-brand-1);
  stroke-width: 2.8;
  stroke-linecap: round;
  transition: stroke-dashoffset 0.1s linear;
}

.c101-top-arrow {
  position: relative;
  z-index: 1;
  font-size: 17px;
  font-weight: 800;
  line-height: 1;
}

.c101-top-pop-enter-active,
.c101-top-pop-leave-active {
  transition: opacity 0.24s ease, transform 0.28s var(--cs-ease-out);
}
.c101-top-pop-enter-from,
.c101-top-pop-leave-to {
  opacity: 0;
  transform: translateY(12px) scale(0.86);
}

@media (max-width: 760px) {
  .c101-back-top {
    right: 16px;
    bottom: 18px;
    width: 44px;
    height: 44px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .c101-back-top,
  .c101-top-pop-enter-active,
  .c101-top-pop-leave-active {
    transition: none;
  }
}
</style>
