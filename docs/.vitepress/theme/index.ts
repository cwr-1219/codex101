import DefaultTheme from 'vitepress/theme'
import { h } from 'vue'
import type { Theme } from 'vitepress'
import HomeLanding from './components/HomeLanding.vue'
import FollowBanner from './components/FollowBanner.vue'
import ReadingProgress from './components/ReadingProgress.vue'
import ImageLightbox from './components/ImageLightbox.vue'
import BackToTopRing from './components/BackToTopRing.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'layout-top': () => h(ReadingProgress),
      'layout-bottom': () => [h(ImageLightbox), h(BackToTopRing)],
      'doc-after': () => h(FollowBanner),
    })
  },
  enhanceApp({ app, router }) {
    app.component('HomeLanding', HomeLanding)

    // 丝滑页面切换过渡动画（路由切换轻盈淡入微浮，支持 prefers-reduced-motion）
    if (typeof window !== 'undefined') {
      const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
      let enterTimer: ReturnType<typeof setTimeout> | undefined

      const prevBefore = router.onBeforeRouteChange
      router.onBeforeRouteChange = async (to) => {
        if (!reducedMotion()) {
          document.documentElement.classList.add('c101-route-changing')
        }
        return prevBefore ? prevBefore(to) : undefined
      }

      const prevAfter = router.onAfterRouteChanged
      router.onAfterRouteChanged = (to) => {
        if (!reducedMotion()) {
          document.documentElement.classList.remove('c101-route-changing')
          document.documentElement.classList.remove('c101-route-enter')
          // 强制回流以重播内容入场微动画
          void document.documentElement.offsetWidth
          document.documentElement.classList.add('c101-route-enter')
          if (enterTimer) clearTimeout(enterTimer)
          enterTimer = setTimeout(() => {
            document.documentElement.classList.remove('c101-route-enter')
          }, 420)
        }
        if (prevAfter) prevAfter(to)
      }
    }
  },
} satisfies Theme
