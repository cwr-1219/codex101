<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

const activeSrc = ref<string | null>(null)
const activeAlt = ref<string>('')

function onDocClick(e: MouseEvent) {
  const target = e.target as HTMLElement | null
  if (!target || target.tagName !== 'IMG') return
  if (!target.closest('.vp-doc')) return
  const img = target as HTMLImageElement
  if (!img.src) return
  activeSrc.value = img.src
  activeAlt.value = img.alt || ''
}

function close() {
  activeSrc.value = null
  activeAlt.value = ''
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && activeSrc.value) close()
}

onMounted(() => {
  document.addEventListener('click', onDocClick)
  window.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  document.removeEventListener('click', onDocClick)
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="cs-lb-fade">
      <div
        v-if="activeSrc"
        class="cs-lightbox"
        role="dialog"
        aria-modal="true"
        :aria-label="activeAlt || '图片预览'"
        @click="close"
      >
        <button type="button" class="cs-lb-close" aria-label="关闭大图预览" @click.stop="close">
          <svg viewBox="0 0 20 20" fill="none">
            <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
        </button>
        <figure class="cs-lb-figure" @click.stop="close">
          <img :src="activeSrc" :alt="activeAlt" />
          <figcaption v-if="activeAlt">{{ activeAlt }}（点击任意处或按 Esc 关闭）</figcaption>
        </figure>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.cs-lightbox {
  position: fixed;
  inset: 0;
  z-index: 200;
  background: rgba(21, 19, 17, 0.84);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 28px;
  cursor: zoom-out;
}

.cs-lb-close {
  position: fixed;
  top: 20px;
  right: 22px;
  width: 40px;
  height: 40px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.24);
  background: rgba(255, 255, 255, 0.1);
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.2s ease, transform 0.2s ease;
}

.cs-lb-close:hover {
  background: rgba(207, 86, 31, 0.85);
  transform: scale(1.06);
}

.cs-lb-close svg {
  width: 18px;
  height: 18px;
}

.cs-lb-figure {
  margin: 0;
  max-width: min(1240px, 94vw);
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.cs-lb-figure img {
  max-width: 100%;
  max-height: calc(90vh - 44px);
  border-radius: 14px;
  box-shadow: 0 28px 80px rgba(0, 0, 0, 0.55);
  object-fit: contain;
  background: #ffffff;
}

.cs-lb-figure figcaption {
  font-size: 13.5px;
  color: rgba(246, 242, 235, 0.85);
  text-align: center;
}

.cs-lb-fade-enter-active,
.cs-lb-fade-leave-active {
  transition: opacity 0.24s cubic-bezier(0.16, 1, 0.3, 1);
}
.cs-lb-fade-enter-active .cs-lb-figure,
.cs-lb-fade-leave-active .cs-lb-figure {
  transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1);
}
.cs-lb-fade-enter-from,
.cs-lb-fade-leave-to {
  opacity: 0;
}
.cs-lb-fade-enter-from .cs-lb-figure {
  transform: scale(0.94);
}
.cs-lb-fade-leave-to .cs-lb-figure {
  transform: scale(0.96);
}
</style>
