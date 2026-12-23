import DefaultTheme from 'vitepress/theme'
import { h } from 'vue'
import type { Theme } from 'vitepress'
import HomeLanding from './components/HomeLanding.vue'
import ListingCheckerTool from './components/ListingCheckerTool.vue'
import HighlightedTextPreview from './components/HighlightedTextPreview.vue'
import KeywordCoveragePanel from './components/KeywordCoveragePanel.vue'
import SkillInstallCard from './components/SkillInstallCard.vue'
import SkillVsRawCompare from './components/SkillVsRawCompare.vue'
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
    app.component('ListingCheckerTool', ListingCheckerTool)
    app.component('HighlightedTextPreview', HighlightedTextPreview)
    app.component('KeywordCoveragePanel', KeywordCoveragePanel)
    app.component('SkillInstallCard', SkillInstallCard)
    app.component('SkillVsRawCompare', SkillVsRawCompare)

    // 丝滑页面切换过渡 + 慢网/丢包超时兜底自救（避免地址栏变了但正文卡在上一页）
    if (typeof window !== 'undefined') {
      const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
      let enterTimer: ReturnType<typeof setTimeout> | undefined
      let stallTimer: ReturnType<typeof setTimeout> | undefined

      const clearLoading = () => {
        document.documentElement.classList.remove('c101-route-loading')
        if (stallTimer) {
          clearTimeout(stallTimer)
          stallTimer = undefined
        }
      }

      const prevBefore = router.onBeforeRouteChange
      router.onBeforeRouteChange = async (to) => {
        document.documentElement.classList.add('c101-route-loading')
        if (stallTimer) clearTimeout(stallTimer)
        // 若跨境网络丢包导致动态 chunk 加载超过 4.5s 未完成，自动回退原生导航，彻底避免死锁
        stallTimer = setTimeout(() => {
          if (document.documentElement.classList.contains('c101-route-loading')) {
            clearLoading()
            window.location.assign(to)
          }
        }, 4500)
        return prevBefore ? prevBefore(to) : undefined
      }

      const prevAfter = router.onAfterRouteChanged
      router.onAfterRouteChanged = (to) => {
        clearLoading()
        if (!reducedMotion()) {
          document.documentElement.classList.remove('c101-route-enter')
          void document.documentElement.offsetWidth
          document.documentElement.classList.add('c101-route-enter')
          if (enterTimer) clearTimeout(enterTimer)
          enterTimer = setTimeout(() => {
            document.documentElement.classList.remove('c101-route-enter')
          }, 400)
        }
        if (prevAfter) prevAfter(to)
      }
    }
  },
} satisfies Theme
