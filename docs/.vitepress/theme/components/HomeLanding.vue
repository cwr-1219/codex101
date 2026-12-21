<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { siteConfig } from '../../siteConfig'
import StudioWorkbench from './StudioWorkbench.vue'

type StudioCase = {
  id: string
  tab: string
  theme: string
  title: string
  meta: string
  summary: string
  prompt: string
  docLink: string
  demoLink?: string
  deliverables: string[]
}

const studioCases: StudioCase[] = [
  {
    id: 'ppt',
    tab: '职场复盘 PPT',
    theme: 'ppt',
    title: '一句话生成可翻页汇报 PPT（可导 PDF）',
    meta: '职场办公 · 约 8 分钟跑通',
    summary: '把零散会议纪要或周报丢进文件夹，直接产出 16:9 高颜值交互演示稿，浏览器全屏演讲或一键打印成横向 PDF 交差。',
    prompt:
      '基于我提供的 Q3 增长数据，在当前目录生成单文件 index.html 演示稿：暖白背景配琥珀橙重点色，支持键盘左右翻页，并自带打印横向 PDF 样式。先给我看 6 页大纲确认再动手。',
    docLink: '/cases/01-ppt-slides',
    demoLink: '/demos/ppt-demo.html',
    deliverables: ['可直接投屏的 HTML 演示稿', '支持一键另存为高清 PDF', '大白话随时微调页数与图表'],
  },
  {
    id: 'landing',
    tab: '副业接单官网',
    theme: 'landing',
    title: '0 代码做手机自适应服务落地页并上线',
    meta: '副业接单 · 约 12 分钟跑通',
    summary: '适合摄影、设计、私教、咨询、独立小店。生成含 3 档透明报价与微信预约弹窗的单页官网，拖拽即可免费上线发客户。',
    prompt:
      '我是一名独立摄影师，请生成手机和电脑都清晰的个人服务落地页 index.html：包含首屏定位、3 档套餐报价卡片、合作流程与微信预约弹窗，整体杂志极简风。先列规划再创建。',
    docLink: '/cases/02-landing-page-online',
    demoLink: '/demos/landing-demo.html',
    deliverables: ['手机端微信打开秒开不错位', '透明套餐对比提升成交率', '附免费静态托管上线步骤'],
  },
  {
    id: 'tool',
    tab: '轻创业小工具',
    theme: 'tool',
    title: '把行业公式变成能给客户用的在线计算器',
    meta: '一人公司 · 约 10 分钟跑通',
    summary: '把报价算法、利润测算或预算拆分做成真实可交互的小网页，既能自己提效，更能当小红书引流钩子获得高转发。',
    prompt:
      '帮我做一个自由职业智能报价计算器 index.html：支持调节工时、时薪、加急和商用系数，实时拆分 40/40/20 付款节点，并生成可一键复制的正式微信报价单。',
    docLink: '/cases/04-micro-tool-app',
    demoLink: '/demos/quote-tool-demo.html',
    deliverables: ['纯本地实时计算无需服务器', '一键复制规范报价单发微信', '极佳的垂直领域涨粉钩子'],
  },
  {
    id: 'wiki',
    tab: '本地 AI 知识库',
    theme: 'wiki',
    title: '自动清洗几十篇杂乱笔记，吐出本周选题库',
    meta: '内容效率 · 约 10 分钟跑通',
    summary: '把散落各处的灵感文档复制进文件夹，Codex 不动原稿，自动按主题归类建目录索引，无缝接入 Obsidian 长期复用。',
    prompt:
      '读取 raw-notes/ 里的全部笔记（不修改原文件），在新建的 wiki/ 目录按痛点、金句、案例分类整理成 Markdown，并生成总览索引表和 5 篇本周小红书爆款选题。',
    docLink: '/cases/03-local-knowledge-base',
    deliverables: ['100% 留在本地电脑保护隐私', '自动生成双向链接目录索引', '直接无缝接入 Obsidian 检索'],
  },
]

const activeStudioId = ref<string>('ppt')
const viewportMode = ref<'desktop' | 'mobile'>('desktop')
const copiedId = ref<string | null>(null)

const currentCase = computed(
  () => studioCases.find((c) => c.id === activeStudioId.value) ?? studioCases[0],
)

async function copyPrompt(item: StudioCase) {
  try {
    await navigator.clipboard.writeText(item.prompt)
    copiedId.value = item.id
    setTimeout(() => {
      if (copiedId.value === item.id) copiedId.value = null
    }, 2000)
  } catch {
    copiedId.value = null
  }
}

type LessonItem = {
  no: string
  title: string
  desc: string
  time: string
  link: string
  tag?: string
}

type ModuleGroup = {
  id: string
  stage: string
  shortLabel: string
  count: string
  title: string
  subtitle: string
  lessons: LessonItem[]
}

const curriculum: ModuleGroup[] = [
  {
    id: 'start',
    stage: '第一阶段',
    shortLabel: '零门槛用上',
    count: '8 课',
    title: '从装软件、订阅开通到做出第一个作品',
    subtitle: '含 Win/Mac 安装实拍、支付宝买美区苹果礼卡、第三方 API 与手机远程控电脑',
    lessons: [
      { no: '01', title: 'Codex 是什么？和 ChatGPT 的本质区别', desc: '6 类普通人岗位提效对照表与零基础入口减法', time: '5 分钟', link: '/start/01-what-is-codex' },
      { no: '02', title: 'Codex 桌面 App 下载、安装与首次登录', desc: 'Win/Mac/Linux 安装实拍 + 微软商店打不开离线救命法', time: '6 分钟', link: '/start/02-install-and-account', tag: '多图实拍' },
      { no: '03', title: '订阅 ChatGPT Plus / Pro 保姆级全攻略', desc: '支付宝买美区礼卡 + 苹果官网 6 步 + 安卓 Google Play 实拍', time: '10 分钟', link: '/start/02b-subscribe-plus', tag: '最全攻略' },
      { no: '04', title: '不想包月？连接第三方 API 完整图文配置', desc: '靠谱中转 4 标准 + config.toml 逐行模板与防刷爆限额', time: '8 分钟', link: '/start/02c-third-party-api' },
      { no: '05', title: '桌面 App 全景深度拆解（5 张实景图解）', desc: '左侧项目与最近区别、5 大输入控件、简体中文与权限设置', time: '8 分钟', link: '/start/03-interface-5-buttons', tag: '5 图精讲' },
      { no: '06', title: '第一个作品：10 分钟做出个人主页', desc: '新建目录到预览 5 步实拍 + 4 轮真实改稿对话实录', time: '10 分钟', link: '/start/04-first-project', tag: '实操必做' },
      { no: '07', title: '任务拆解与多任务排队并行', desc: '3 阶段拆分复杂项目，同时派 3 个活排队/跨目录并行干', time: '6 分钟', link: '/start/05-task-design-and-queue' },
      { no: '08', title: '用手机远程操控电脑上的 Codex', desc: '地铁/躺床上语音派活、远程点批准，到家直接验收成品', time: '6 分钟', link: '/start/06-mobile-remote-control', tag: '热门玩法' },
    ],
  },
  {
    id: 'playbook',
    stage: '第二阶段',
    shortLabel: '控盘与神技',
    count: '6 课',
    title: '把 AI 调教成懂规矩、每天自动打卡的数字员工',
    subtitle: '掌握 4 步指令公式、AGENTS.md 模板、Skills/MCP 生态与定时自动化',
    lessons: [
      { no: '09', title: '万能 4 步指令公式（直接抄作业）', desc: '背景 + 成品 + 审美 + 先方案后动手，含 3 组好坏指令对比', time: '6 分钟', link: '/playbook/01-four-step-prompt', tag: '高收藏' },
      { no: '10', title: '省额度与防翻车安全清单', desc: '避免超长对话烧光额度、防误删 4 条底线与 2 种回退法', time: '5 分钟', link: '/playbook/02-save-cost-and-safety' },
      { no: '11', title: 'AGENTS.md：给 Codex 写「员工入职手册」', desc: '附自媒体 / 副业建站 / 职场 PPT 3 套现成模板，一次生效', time: '8 分钟', link: '/playbook/03-agents-md-handbook', tag: '3 套模板' },
      { no: '12', title: 'Skills、Plugins 与 MCP 一文讲透', desc: '一图分清三大概念，学会用 / 和 @ 调技能与装开源 Skill', time: '8 分钟', link: '/playbook/04-skills-plugins-mcp' },
      { no: '13', title: '定时自动化（Scheduled Tasks）实操', desc: '含中文界面图 + 4 套模板：每日早 8 点简报、周五自动周报', time: '7 分钟', link: '/playbook/05-scheduled-automation', tag: '效率神器' },
      { no: '14', title: '长期记忆与 12 大高频翻车排障字典', desc: '白屏、乱码、按钮失效、NaN、手机错位、404 等 10 秒急救', time: '随时查阅', link: '/playbook/06-memories-and-troubleshooting' },
    ],
  },
  {
    id: 'cases',
    stage: '第三阶段',
    shortLabel: '10 大王牌案例',
    count: '10 课',
    title: '办公 · 副业 · 自媒体 · 轻创业直接复刻',
    subtitle: '每篇自带输入样例、完整可复制指令、真实官网/成品截图与变现思路',
    lessons: [
      { no: '15', title: '职场王牌：一句话生成可演示 HTML PPT', desc: '原始草稿进 → 16:9 演示稿出，支持键盘翻页与导出 PDF', time: '8 分钟', link: '/cases/01-ppt-slides', tag: '含 Demo' },
      { no: '16', title: '副业接单：零代码做产品落地页并上线', desc: '高转化 5 板块 + 接单定价参考 + Cloudflare 拖拽上线实拍', time: '12 分钟', link: '/cases/02-landing-page-online', tag: '含 Demo' },
      { no: '17', title: '内容效率：搭建自动整理的本地 AI 知识库', desc: '不动原稿归档笔记、生成总览索引与每周小红书选题池', time: '10 分钟', link: '/cases/03-local-knowledge-base' },
      { no: '18', title: '轻创业工具：自由职业智能报价计算器', desc: '附 4 大行业小工具公式库（报价/ROI/装修/刊例价）与引流法', time: '10 分钟', link: '/cases/04-micro-tool-app', tag: '含 Demo' },
      { no: '19', title: 'Codex × 开源 PPT Skill 自动安装实战', desc: '贴 GitHub 开源技能链接自动安装，一句话出设计级演示稿', time: '8 分钟', link: '/cases/05-ppt-skill-walkthrough' },
      { no: '20', title: 'Codex × Draw.io 一句话画高颜值流程图', desc: '直出可二次编辑的 .drawio 业务泳道图与商业闭环图', time: '8 分钟', link: '/cases/06-drawio-diagram-mcp' },
      { no: '21', title: 'Codex × 浏览器 / Playwright 自动做调研', desc: '批量阅读公开网页、提炼竞品卖点与定价表、双端巡检官网', time: '10 分钟', link: '/cases/07-browser-automation-chrome' },
      { no: '22', title: 'Codex × 飞书 / Notion 打通表格与知识库', desc: '清洗飞书导出订单 CSV 生成经营看板，或接入 Notion MCP', time: '10 分钟', link: '/cases/08-feishu-and-notion' },
      { no: '23', title: 'Codex × Obsidian 批量出 3:4 小红书卡片', desc: '干货长文一键转 7 张统一视觉 1080×1440 高清 PNG 卡片', time: '10 分钟', link: '/cases/09-obsidian-ai-cards', tag: '博主必看' },
      { no: '24', title: '3 分钟上线公网与副业接单交付全流程 SOP', desc: '3 种上线方案对比 + 5 步收定金防扯皮交付 SOP 图解', time: '8 分钟', link: '/cases/10-one-click-deploy-sop' },
    ],
  },
  {
    id: 'resources',
    stage: '第四阶段',
    shortLabel: '工具箱与共建',
    count: '2 课',
    title: '日常高频速查卡与持续共创路线',
    subtitle: '随时复制的高频指令库，按读者评论区反馈滚雪球加更',
    lessons: [
      { no: '25', title: '小白高频 Prompt 速查卡', desc: '立项、局部改稿、审美升级、手机适配、修 Bug 等 7 套模板', time: '随时查阅', link: '/resources/01-prompt-cheatsheet', tag: '建议书签' },
      { no: '26', title: '关于本项目、MIT 致谢与更新路线', desc: '开源许可声明、合规致谢与小红书评论区选题投票入口', time: '3 分钟', link: '/resources/02-about-and-credits' },
    ],
  },
]

const activeModuleId = ref<string>('start')
const showAllModules = ref(false)
const currentModule = computed(
  () => curriculum.find((m) => m.id === activeModuleId.value) ?? curriculum[0],
)

/* 终端卡片逐字输出文本 */
const typedTicket = {
  title: '零门槛上手',
  subtitle: '10 分钟跑通第一个作品',
  body: '从下载安装、开通订阅到亲手交付你的第一个网页，全程大白话实拍。',
}
const ticketTypedStarted = ref(false)

/* 统一 requestAnimationFrame 滚动编排引擎（驱动 Hero 视差、Sticky 3D 翻牌、底部幕布拉开） */
const pageRef = ref<HTMLElement>()
let scrollRaf = 0
let resizeObserver: ResizeObserver | undefined
let motionQuery: MediaQueryList | undefined
let sections: Record<string, HTMLElement | null> = {}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v))

function updateScrollChoreography() {
  scrollRaf = 0
  const root = pageRef.value
  if (!root) return

  const reduced = motionQuery?.matches ?? false
  const mobile = window.innerWidth <= 820
  const vh = window.innerHeight

  root.classList.toggle('c101-motion', !reduced)

  const stage = root.querySelector<HTMLElement>('.c101-tickets-stage')
  const stageFits = !!stage && stage.offsetHeight + 130 < vh
  const stickyReady = !reduced && window.innerWidth >= 1040 && vh >= 740 && stageFits
  root.classList.toggle('c101-sticky-ready', stickyReady)

  const setVar = (name: string, val: number) => root.style.setProperty(name, val.toFixed(4))

  const heroRect = sections.hero?.getBoundingClientRect()
  const ticketsRect = sections.tickets?.getBoundingClientRect()
  const studioRect = sections.studio?.getBoundingClientRect()
  const communityRect = sections.community?.getBoundingClientRect()

  setVar('--hero-progress', reduced || mobile || !heroRect ? 0 : clamp01(-heroRect.top / heroRect.height))

  const routeProgress =
    reduced || !ticketsRect
      ? 1
      : clamp01(
          (vh * (stickyReady ? 0.56 : 0.92) - ticketsRect.top) /
            (vh * (mobile ? 0.45 : stickyReady ? 0.58 : 0.6)),
        )
  setVar('--route-progress', routeProgress)

  if (reduced || routeProgress > 0.25 || (ticketsRect && ticketsRect.top < vh * 0.85)) {
    ticketTypedStarted.value = true
  }

  setVar(
    '--show-progress',
    reduced || !studioRect ? 1 : clamp01((vh * 0.92 - studioRect.top) / (vh * 0.55)),
  )

  setVar(
    '--community-progress',
    reduced || !communityRect
      ? 1
      : clamp01((vh * 0.96 - communityRect.top) / Math.min(vh * 0.62, communityRect.height * 0.75)),
  )
}

function queueScrollUpdate() {
  if (!scrollRaf) scrollRaf = requestAnimationFrame(updateScrollChoreography)
}

onMounted(() => {
  motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  sections = {
    hero: pageRef.value?.querySelector('.c101-hero') ?? null,
    tickets: pageRef.value?.querySelector('.c101-tickets-band') ?? null,
    studio: pageRef.value?.querySelector('.c101-studio-band') ?? null,
    community: pageRef.value?.querySelector('.c101-community-band') ?? null,
  }
  window.addEventListener('scroll', queueScrollUpdate, { passive: true })
  window.addEventListener('resize', queueScrollUpdate)
  motionQuery.addEventListener('change', queueScrollUpdate)
  if ('ResizeObserver' in window && pageRef.value) {
    resizeObserver = new ResizeObserver(queueScrollUpdate)
    resizeObserver.observe(pageRef.value)
  }
  updateScrollChoreography()
})

onUnmounted(() => {
  window.removeEventListener('scroll', queueScrollUpdate)
  window.removeEventListener('resize', queueScrollUpdate)
  motionQuery?.removeEventListener('change', queueScrollUpdate)
  resizeObserver?.disconnect()
  cancelAnimationFrame(scrollRaf)
})
</script>

<template>
  <div
    ref="pageRef"
    class="c101-home"
    :class="{ 'c101-type-running': ticketTypedStarted }"
  >
    <!-- =========================================================
         第一幕：深陶炭墨开屏 Hero（八方飞入 + 滚动散开视差舞台）
         ========================================================= -->
    <section class="c101-hero">
      <div class="c101-backdrop-word" aria-hidden="true">101</div>
      <div class="c101-hero-orb c101-orb-1" aria-hidden="true"></div>
      <div class="c101-hero-orb c101-orb-2" aria-hidden="true"></div>

      <div class="c101-container c101-hero-grid">
        <div class="c101-hero-copy">
          <p class="c101-eyebrow">
            <span class="c101-live-dot" aria-hidden="true"></span>
            CODEX101 · 零基础中文实战指南
          </p>

          <h1 class="c101-poster-title">
            <span class="c101-t-line c101-t-1">不会写代码，也能</span>
            <span class="c101-t-line c101-t-2">
              <span class="c101-brush-highlight">真正用上 Codex</span>
            </span>
            <span class="c101-t-line c101-t-3 c101-outline-text">做出能变现的成品</span>
          </h1>

          <p class="c101-hero-lead">
            跳过命令行与开发黑话。用你熟悉的文件夹和中文大白话，把 PPT、副业官网、本地 AI 知识库和在线小工具直接做出来。
          </p>

          <div class="c101-hero-actions">
            <a class="c101-btn-capsule" href="/start/01-what-is-codex">
              <span>开始 10 分钟入门第一课</span>
              <span class="c101-cap-circle" aria-hidden="true">↗</span>
            </a>
            <a class="c101-btn-capsule-ghost" href="#live-studio">
              <span>在线试玩 3 个真成品</span>
              <span class="c101-cap-circle ghost" aria-hidden="true">↗</span>
            </a>
          </div>

          <div class="c101-hero-strip">
            <a href="#explore-tickets" class="c101-strip-item">
              <svg viewBox="0 0 64 26" fill="none" aria-hidden="true">
                <path d="M4 20L18 11L36 16L58 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
                <circle cx="4" cy="20" r="2.5" fill="currentColor" />
                <circle cx="18" cy="11" r="2.5" fill="currentColor" />
                <circle cx="36" cy="16" r="2.5" fill="currentColor" />
                <circle cx="58" cy="6" r="2.5" fill="#F2834B" />
              </svg>
              <strong>WORKFLOW</strong>
              <span>26 课保姆级路线</span>
            </a>
            <a href="#live-studio" class="c101-strip-item">
              <svg viewBox="0 0 64 26" fill="none" aria-hidden="true">
                <rect x="6" y="3" width="52" height="20" rx="4" stroke="currentColor" stroke-width="1.6" />
                <path d="M6 9h52" stroke="currentColor" stroke-width="1.4" />
                <circle cx="12" cy="6" r="1.2" fill="#F2834B" />
                <circle cx="17" cy="6" r="1.2" fill="currentColor" />
              </svg>
              <strong>PLAYGROUND</strong>
              <span>首页直接试玩成品</span>
            </a>
            <a href="/resources/02-about-and-credits" class="c101-strip-item">
              <svg viewBox="0 0 64 26" fill="none" aria-hidden="true">
                <path d="M10 6h24M10 13h18M10 20h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
                <circle cx="46" cy="14" r="8" stroke="#8DE0CB" stroke-width="1.8" />
                <path d="M46 10v4.5l3 1.8" stroke="#8DE0CB" stroke-width="1.8" stroke-linecap="round" />
              </svg>
              <strong>OPEN SOURCE</strong>
              <span>MIT 开源持续更新</span>
            </a>
          </div>
        </div>

        <StudioWorkbench />
      </div>

      <div class="c101-container c101-hero-foot">
        <span>LEARN · BUILD · SHIP · CODEX101</span>
        <a href="#explore-tickets">向下滑动探索你的下一步 <span aria-hidden="true">↓</span></a>
      </div>
    </section>

    <!-- 斜角焦糖橙无缝跑马丝带（视觉衔接，打破枯燥水平分割） -->
    <div class="c101-ribbon" aria-hidden="true">
      <div class="c101-ribbon-track">
        <div v-for="copy in 2" :key="copy" class="c101-ribbon-group">
          <span>MAKE SOMETHING REAL</span><b>✳</b>
          <span>CODEX101</span><b>✳</b>
          <span>ZERO CODE TO PRODUCT</span><b>✳</b>
        </div>
      </div>
    </div>

    <!-- =========================================================
         第二幕：暖亚麻纸点阵 · 桌面 Sticky 粘性 3D 翻牌入口舞台
         ========================================================= -->
    <section id="explore-tickets" class="c101-tickets-band">
      <div class="c101-container c101-tickets-stage">
        <span class="c101-stage-stamp" aria-hidden="true">YOUR NEXT MOVE ↙</span>

        <div class="c101-section-head">
          <div>
            <p class="c101-eyebrow dark">PICK YOUR STARTING POINT</p>
            <h2>今天，你想先搞定哪件事？</h2>
          </div>
          <p class="c101-head-aside">打开一个入口，<br />今天就能带走一个真实成品。</p>
        </div>

        <div class="c101-tickets-grid">
          <!-- 卡片 1：暗色终端打字卡 -->
          <a href="/start/01-what-is-codex" class="c101-ticket c101-ticket-start">
            <div class="c101-ticket-top">
              <span class="c101-dots" aria-hidden="true"><i></i><i></i><i></i></span>
              <small>01 · HELLO CODEX101</small>
            </div>
            <h3 class="c101-type-line" :aria-label="typedTicket.title">
              <span
                v-for="(ch, i) in Array.from(typedTicket.title)"
                :key="i"
                aria-hidden="true"
                :style="{ '--char': i }"
              >{{ ch }}</span>
            </h3>
            <strong class="c101-type-line" :aria-label="typedTicket.subtitle">
              <span
                v-for="(ch, i) in Array.from(typedTicket.subtitle)"
                :key="i"
                aria-hidden="true"
                :style="{ '--char': i + 5 }"
              >{{ ch }}</span>
            </strong>
            <p class="c101-type-line" :aria-label="typedTicket.body">
              <span
                v-for="(ch, i) in Array.from(typedTicket.body)"
                :key="i"
                aria-hidden="true"
                :style="{ '--char': i + 17 }"
              >{{ ch }}</span>
            </p>
            <div class="c101-ticket-art c101-terminal-art" aria-hidden="true">
              <span>&gt;_</span><i></i>
            </div>
            <div class="c101-ticket-foot">
              <small>8 课实拍 · 含订阅与手机远控</small>
              <span class="c101-round-arrow" aria-hidden="true">↗</span>
            </div>
          </a>

          <!-- 卡片 2：暖白手账本节点拓扑卡 -->
          <a href="/playbook/01-four-step-prompt" class="c101-ticket c101-ticket-build">
            <div class="c101-ticket-top">
              <span class="c101-notebook-mark" aria-hidden="true">✳</span>
              <small>02 · PLAYBOOK</small>
            </div>
            <h3>控盘心法</h3>
            <strong>把 AI 驯成懂规矩的数字员工</strong>
            <p>
              4 步大白话公式、AGENTS.md 手册、Skills/MCP 生态与每天早 8 点定时自动干活。
            </p>
            <div class="c101-ticket-art c101-nodes-art" aria-hidden="true">
              <svg viewBox="0 0 280 120">
                <path d="M44 64L140 32L236 78M140 32L134 102" />
                <circle cx="44" cy="64" r="24" />
                <circle cx="140" cy="32" r="30" />
                <circle cx="236" cy="78" r="24" />
                <circle cx="134" cy="102" r="12" />
                <text x="44" y="71">≡</text>
                <text x="140" y="40">101</text>
                <text x="236" y="85">✳</text>
              </svg>
            </div>
            <div class="c101-ticket-foot">
              <small>6 课心法 · 附 12 大翻车排障字典</small>
              <span class="c101-round-arrow" aria-hidden="true">↗</span>
            </div>
          </a>

          <!-- 卡片 3：深鼠尾草绿作品海报卡 -->
          <a href="/cases/01-ppt-slides" class="c101-ticket c101-ticket-make">
            <div class="c101-ticket-top">
              <span class="c101-poster-mark" aria-hidden="true">◈</span>
              <small>03 · REAL CASES</small>
            </div>
            <h3>10 大实战案例</h3>
            <strong>做出能交差、能接单的真作品</strong>
            <p>
              PPT、副业落地页、报价器、流程图、飞书看板、小红书批量出图与 3 分钟公网上线。
            </p>
            <div class="c101-ticket-art c101-cards-art" aria-hidden="true">
              <div class="c101-mini-fan c101-fan-1"><span>PPT 16:9</span><b>+182%</b></div>
              <div class="c101-mini-fan c101-fan-2"><span>接单官网</span><b>¥1,899</b></div>
              <div class="c101-mini-fan c101-fan-3"><span>小红书图</span><b>3:4 PNG</b></div>
            </div>
            <div class="c101-ticket-foot">
              <small>10 课实战 · 附 3 个可玩真 Demo</small>
              <span class="c101-round-arrow" aria-hidden="true">↗</span>
            </div>
          </a>
        </div>

        <a class="c101-path-bar" href="#curriculum-shelf">
          <span class="c101-path-icon" aria-hidden="true">⌘</span>
          <span class="c101-path-copy">
            <small>FULL ROADMAP · 26 LESSONS</small>
            <strong>想先看完整 26 课目录，按需挑着学？</strong>
          </span>
          <span class="c101-path-cta">直达分阶课程书架 <b aria-hidden="true">↓</b></span>
        </a>
      </div>
    </section>

    <!-- =========================================================
         第三幕：场景随动变色 · 真实成品体验室（THE MAKING ROOM）
         ========================================================= -->
    <section
      id="live-studio"
      class="c101-studio-band"
      :data-theme="currentCase.theme"
    >
      <div class="c101-studio-watermark" aria-hidden="true">BUILD</div>
      <div class="c101-container c101-studio-inner">
        <div class="c101-section-head light">
          <div>
            <p class="c101-eyebrow">
              THE MAKING ROOM <span class="c101-live-dot" aria-hidden="true"></span>
            </p>
            <h2>眼见为实：让想法<span>直接变成可交互成品。</span></h2>
          </div>
          <p class="c101-head-aside light">
            切换下方 4 个场景，整屏光影同步切换。<br />右侧是真正可翻页、可调价的实时页面。
          </p>
        </div>

        <div class="c101-studio-toolbar">
          <div class="c101-studio-tabs" role="tablist" aria-label="实战成品切换">
            <button
              v-for="item in studioCases"
              :key="item.id"
              type="button"
              role="tab"
              :aria-selected="activeStudioId === item.id"
              class="c101-tab"
              :class="{ active: activeStudioId === item.id }"
              @click="activeStudioId = item.id"
            >
              {{ item.tab }}
            </button>
          </div>

          <div v-if="currentCase.demoLink" class="c101-viewport-toggle" role="group" aria-label="预览视口切换">
            <button
              type="button"
              :class="{ active: viewportMode === 'desktop' }"
              @click="viewportMode = 'desktop'"
            >
              电脑视角
            </button>
            <button
              type="button"
              :class="{ active: viewportMode === 'mobile' }"
              @click="viewportMode = 'mobile'"
            >
              手机视角
            </button>
          </div>
        </div>

        <Transition name="c101-scene" mode="out-in">
          <div :key="currentCase.id" class="c101-studio-layout">
            <div class="c101-studio-copy">
              <div class="c101-meta-pill">{{ currentCase.meta }}</div>
              <h3>{{ currentCase.title }}</h3>
              <p class="c101-studio-summary">{{ currentCase.summary }}</p>

              <div class="c101-prompt-box">
                <div class="c101-prompt-head">
                  <span>发给 Codex 的大白话指令</span>
                  <button
                    type="button"
                    class="c101-copy-btn"
                    :class="{ copied: copiedId === currentCase.id }"
                    @click="copyPrompt(currentCase)"
                  >
                    {{ copiedId === currentCase.id ? '✓ 已复制' : '一键复制' }}
                  </button>
                </div>
                <p>{{ currentCase.prompt }}</p>
              </div>

              <ul class="c101-deliverables">
                <li v-for="(d, idx) in currentCase.deliverables" :key="idx">
                  <span class="c101-check" aria-hidden="true">✓</span>
                  <span>{{ d }}</span>
                </li>
              </ul>

              <div class="c101-studio-actions">
                <a class="c101-btn-warm" :href="currentCase.docLink">
                  查看保姆级复刻步骤 <span aria-hidden="true">↗</span>
                </a>
                <a
                  v-if="currentCase.demoLink"
                  class="c101-btn-dark-ghost"
                  :href="currentCase.demoLink"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  全屏打开试玩 ↗
                </a>
              </div>
            </div>

            <div class="c101-studio-stage">
              <div
                v-if="currentCase.demoLink"
                class="c101-browser-frame"
                :class="{ 'is-mobile': viewportMode === 'mobile' }"
              >
                <div class="c101-browser-chrome">
                  <span class="c101-dots dark" aria-hidden="true"><i></i><i></i><i></i></span>
                  <span class="c101-chrome-url">codex101{{ currentCase.demoLink }}</span>
                  <a :href="currentCase.demoLink" target="_blank" rel="noopener noreferrer" class="c101-chrome-open">全屏 ↗</a>
                </div>
                <div class="c101-iframe-wrap">
                  <iframe
                    :src="currentCase.demoLink"
                    :title="currentCase.title"
                    loading="lazy"
                    class="c101-live-iframe"
                  />
                </div>
              </div>

              <div v-else class="c101-wiki-mockup">
                <div class="c101-browser-chrome">
                  <span class="c101-dots dark" aria-hidden="true"><i></i><i></i><i></i></span>
                  <span class="c101-chrome-url">codex101/my-wiki/wiki/</span>
                  <span class="c101-chrome-tag">100% 本地隐私</span>
                </div>
                <div class="c101-wiki-split">
                  <div class="c101-wiki-tree">
                    <div class="c101-tree-title">自动归档目录</div>
                    <div class="c101-tree-item">raw-notes/ <small>原稿不动</small></div>
                    <div class="c101-tree-item active">wiki/总览索引.md</div>
                    <div class="c101-tree-item indent">01-痛点选题/ (8篇)</div>
                    <div class="c101-tree-item indent">02-金句素材/ (12条)</div>
                    <div class="c101-tree-item indent">03-方法拆解/ (5篇)</div>
                    <div class="c101-tree-item">本周选题清单.md</div>
                  </div>
                  <div class="c101-wiki-doc">
                    <h4>本周小红书爆款选题清单（自动提炼）</h4>
                    <div class="c101-wiki-row">
                      <strong>选题 01</strong>
                      <span>《别再手动整理会议纪要了，3 分钟搭本地 AI 选题库》</span>
                    </div>
                    <div class="c101-wiki-row">
                      <strong>选题 02</strong>
                      <span>《收藏夹吃灰 500 篇？让 Codex 自动按痛点分类》</span>
                    </div>
                    <div class="c101-wiki-row">
                      <strong>选题 03</strong>
                      <span>《自由职业接单报价总吃亏？附免费测算模板》</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Transition>
      </div>
    </section>

    <!-- =========================================================
         第四幕：象牙暖白 · 26 课清晰分阶书架（一次只看一阶段，零疲劳）
         ========================================================= -->
    <section id="curriculum-shelf" class="c101-shelf-band">
      <div class="c101-container">
        <div class="c101-shelf-top">
          <div class="c101-section-head compact">
            <div>
              <p class="c101-eyebrow dark">CURRICULUM ARCHIVE</p>
              <h2>26 课清晰分阶路线：一次只看一阶段</h2>
            </div>
          </div>

          <button
            type="button"
            class="c101-expand-btn"
            @click="showAllModules = !showAllModules"
          >
            {{ showAllModules ? '切回分阶段清爽视图' : '展开全部 26 课总览' }}
          </button>
        </div>

        <div v-if="!showAllModules" class="c101-stage-tabs" role="tablist" aria-label="课程阶段切换">
          <button
            v-for="group in curriculum"
            :key="group.id"
            type="button"
            role="tab"
            :aria-selected="activeModuleId === group.id"
            class="c101-stage-card"
            :class="{ active: activeModuleId === group.id }"
            @click="activeModuleId = group.id"
          >
            <div class="c101-stage-card-top">
              <span class="c101-stage-name">{{ group.stage }}</span>
              <span class="c101-stage-count">{{ group.count }}</span>
            </div>
            <strong>{{ group.shortLabel }}</strong>
          </button>
        </div>

        <Transition v-if="!showAllModules" name="c101-scene" mode="out-in">
          <div :key="currentModule.id" class="c101-shelf-panel">
            <div class="c101-shelf-intro">
              <h3>{{ currentModule.title }}</h3>
              <p>{{ currentModule.subtitle }}</p>
            </div>

            <div class="c101-lesson-grid">
              <a
                v-for="lesson in currentModule.lessons"
                :key="lesson.no"
                :href="lesson.link"
                class="c101-lesson-card"
              >
                <div class="c101-lc-top">
                  <span class="c101-lesson-no">{{ lesson.no }}</span>
                  <span v-if="lesson.tag" class="c101-lesson-tag">{{ lesson.tag }}</span>
                  <span class="c101-lc-time">{{ lesson.time }}</span>
                </div>
                <h4>{{ lesson.title }}</h4>
                <p>{{ lesson.desc }}</p>
              </a>
            </div>
          </div>
        </Transition>

        <div v-else class="c101-all-modules">
          <div v-for="group in curriculum" :key="group.id" class="c101-shelf-panel">
            <div class="c101-shelf-intro">
              <h3>{{ group.stage }} · {{ group.title }}</h3>
              <p>{{ group.subtitle }}</p>
            </div>
            <div class="c101-lesson-grid">
              <a
                v-for="lesson in group.lessons"
                :key="lesson.no"
                :href="lesson.link"
                class="c101-lesson-card"
              >
                <div class="c101-lc-top">
                  <span class="c101-lesson-no">{{ lesson.no }}</span>
                  <span v-if="lesson.tag" class="c101-lesson-tag">{{ lesson.tag }}</span>
                  <span class="c101-lc-time">{{ lesson.time }}</span>
                </div>
                <h4>{{ lesson.title }}</h4>
                <p>{{ lesson.desc }}</p>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- =========================================================
         第五幕：暖羊皮金杂志剪报风共创区 + 超大 Warp Type CODEX101 字标
         ========================================================= -->
    <section class="c101-community-band">
      <div class="c101-container c101-community-inner">
        <p class="c101-eyebrow dark">OPEN SOURCE · COMMUNITY DRIVEN</p>
        <h2 class="c101-community-title">
          <span>把好用的工作流开源出来，</span>
          <span class="c101-community-accent">和认真做事的人一起滚雪球</span>
        </h2>

        <div class="c101-community-grid">
          <div class="c101-community-left">
            <div class="c101-quote-card">
              <p>
                Codex101 坚持 <strong>100% 免费开源</strong>、零晦涩黑话。从第一个 10 分钟个人主页，到接单落地页、小红书批量出图和早 8 点定时自动化，所有案例都会跟着读者的真实需求持续加更。
              </p>
            </div>

            <div class="c101-pinned-note">
              <strong>{{ siteConfig.creator.xiaohongshuName }}</strong>
              <span>{{ siteConfig.creator.communityTip }}</span>
            </div>

            <ul class="c101-perk-tiles">
              <li><span>01</span><strong>全套 26 课免费开放，零付费墙</strong></li>
              <li><span>02</span><strong>3 个可交互真实 Demo 与指令模板</strong></li>
              <li><span>03</span><strong>小红书评论区点菜，高赞需求优先加更</strong></li>
              <li><span>04</span><strong>MIT 协议开源，可自由部署与二次共创</strong></li>
            </ul>

            <div class="c101-community-actions">
              <a class="c101-btn-ink" href="/start/01-what-is-codex">
                从第 01 课开始上手 <span aria-hidden="true">↗</span>
              </a>
              <a
                class="c101-btn-paper-outline"
                :href="siteConfig.githubRepo"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub 开源仓库 <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>

          <aside class="c101-reader-card">
            <span class="c101-reader-seal" aria-hidden="true">↗</span>
            <p class="c101-reader-tag">适合这 3 类朋友</p>
            <h3>不想学写代码，但想把 AI 变成真实生产力</h3>
            <ul>
              <li><span>01</span>职场人：周报、PPT、流程图与表格清洗想提效 10 倍</li>
              <li><span>02</span>副业与自由职业者：想 0 成本建官网、做报价器、接单变现</li>
              <li><span>03</span>一人公司 / 轻创业者：想快速把脑子里的点子做成能跑的产品</li>
            </ul>
            <a href="/resources/02-about-and-credits">
              了解 Codex101 共建路线与致谢
              <span aria-hidden="true">↗</span>
            </a>
          </aside>
        </div>

        <!-- 超大立体错落 Warp Type 品牌艺术字标 -->
        <div class="c101-wordmark" aria-hidden="true">
          <div class="c101-warp-type">
            <span
              v-for="(letter, idx) in 'CODEX101'"
              :key="idx"
              :style="{ '--letter': idx }"
            >{{ letter }}</span>
          </div>
          <span class="c101-wordmark-caption">ZERO CODE · REAL WORK · OPEN SOURCE</span>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.c101-home {
  --hero-progress: 0;
  --route-progress: 1;
  --show-progress: 1;
  --community-progress: 1;
  color: var(--vp-c-text-1);
  overflow-x: clip;
  width: 100%;
}

.c101-container {
  max-width: 1220px;
  margin: 0 auto;
  padding: 0 28px;
}

.c101-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  margin: 0 0 14px;
  font-family: var(--vp-font-family-mono);
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.14em;
  color: #f5c39c;
}

.c101-eyebrow.dark {
  color: #8f4722;
}

.c101-live-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #f2834b;
  box-shadow: 0 0 0 5px rgba(242, 131, 75, 0.22);
}

/* ==================== 第一幕：深陶炭墨 Hero ==================== */
.c101-hero {
  position: relative;
  overflow: hidden;
  background: var(--cs-ink-950);
  color: var(--cs-ink-text);
  padding: 58px 0 36px;
}

.c101-backdrop-word {
  position: absolute;
  bottom: -14%;
  left: -2%;
  font: 950 32vw/0.82 system-ui, sans-serif;
  letter-spacing: -0.07em;
  color: rgba(246, 242, 235, 0.032);
  pointer-events: none;
  user-select: none;
  transform: translateY(calc(var(--hero-progress) * 60px));
}

.c101-hero-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(88px);
  pointer-events: none;
  z-index: 0;
}

.c101-orb-1 {
  width: 540px;
  height: 540px;
  right: -90px;
  top: -130px;
  background: rgba(207, 86, 31, 0.22);
  animation: c101-orb-drift 13s ease-in-out infinite alternate;
}

.c101-orb-2 {
  width: 460px;
  height: 460px;
  left: -110px;
  bottom: -140px;
  background: rgba(31, 84, 71, 0.3);
  animation: c101-orb-drift 16s ease-in-out infinite alternate-reverse;
}

@keyframes c101-orb-drift {
  0% { transform: translate3d(0, 0, 0) scale(1); }
  100% { transform: translate3d(26px, -22px, 0) scale(1.08); }
}

.c101-hero-grid {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: minmax(0, 1.02fr) minmax(0, 0.98fr);
  gap: 50px;
  align-items: center;
}

.c101-hero-copy {
  min-width: 0;
}

.c101-poster-title {
  margin: 0 0 22px;
  font-size: clamp(34px, 4.4vw, 56px);
  line-height: 1.24;
  font-weight: 900;
  letter-spacing: -0.03em;
  color: var(--cs-ink-text);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
}

.c101-t-line {
  display: inline-block;
  animation: c101-line-rise 0.72s var(--cs-ease-out) both;
}
.c101-t-1 { animation-delay: 0.04s; }
.c101-t-2 { animation-delay: 0.14s; }
.c101-t-3 { animation-delay: 0.24s; }

@keyframes c101-line-rise {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.c101-brush-highlight {
  position: relative;
  display: inline-block;
  padding: 2px 16px 5px;
  color: #171513;
  z-index: 1;
}

.c101-brush-highlight::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(95deg, #f6a76c, #f2834b);
  border-radius: 6px;
  box-shadow: 5px 5px 0 rgba(0, 0, 0, 0.36);
  transform: rotate(-1.4deg) scaleX(0);
  transform-origin: left center;
  z-index: -1;
  animation: c101-brush-sweep 0.72s cubic-bezier(0.16, 1, 0.3, 1) 0.22s forwards;
}

@keyframes c101-brush-sweep {
  to { transform: rotate(-1.4deg) scaleX(1); }
}

.c101-outline-text {
  color: transparent;
  -webkit-text-stroke: 1.6px rgba(246, 242, 235, 0.78);
  letter-spacing: 0.01em;
}

.c101-hero-lead {
  margin: 0 0 28px;
  font-size: 16px;
  line-height: 1.8;
  color: var(--cs-ink-muted);
  max-width: 520px;
}

.c101-hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin-bottom: 34px;
}

.c101-btn-capsule,
.c101-btn-capsule-ghost {
  display: inline-flex;
  align-items: center;
  gap: 14px;
  padding: 8px 8px 8px 22px;
  border-radius: 999px;
  font-size: 15px;
  font-weight: 800;
  text-decoration: none;
  transition: transform 0.22s var(--cs-ease-out), box-shadow 0.22s ease, background-color 0.2s ease, border-color 0.2s ease;
}

.c101-btn-capsule {
  background: #f5d896;
  color: #171513;
  box-shadow: 0 12px 28px rgba(245, 216, 150, 0.2);
}

.c101-btn-capsule:hover {
  background: #fbe6b6;
  transform: translateY(-2px);
  box-shadow: 0 16px 34px rgba(245, 216, 150, 0.3);
}

.c101-btn-capsule-ghost {
  background: rgba(255, 255, 255, 0.05);
  color: var(--cs-ink-text);
  border: 1px solid rgba(246, 242, 235, 0.28);
}

.c101-btn-capsule-ghost:hover {
  background: rgba(255, 255, 255, 0.11);
  border-color: rgba(246, 242, 235, 0.56);
  transform: translateY(-2px);
}

.c101-cap-circle {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #171513;
  color: #f5d896;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 17px;
  transition: transform 0.24s var(--cs-ease-out);
}

.c101-cap-circle.ghost {
  background: rgba(246, 242, 235, 0.15);
  color: #f6f2eb;
}

.c101-btn-capsule:hover .c101-cap-circle,
.c101-btn-capsule-ghost:hover .c101-cap-circle {
  transform: rotate(45deg);
}

.c101-hero-strip {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  padding-top: 22px;
  border-top: 1px solid rgba(246, 242, 235, 0.13);
}

.c101-strip-item {
  display: flex;
  flex-direction: column;
  gap: 5px;
  text-decoration: none;
  color: var(--cs-ink-muted);
  transition: transform 0.22s var(--cs-ease-out), color 0.2s ease;
}

.c101-strip-item svg {
  width: 56px;
  height: 24px;
  color: #f5d896;
  margin-bottom: 3px;
  transition: transform 0.3s var(--cs-ease-out);
}

.c101-strip-item strong {
  font-family: var(--vp-font-family-mono);
  font-size: 10.5px;
  letter-spacing: 0.1em;
  color: rgba(246, 242, 235, 0.55);
}

.c101-strip-item span {
  font-size: 13.5px;
  font-weight: 750;
  color: var(--cs-ink-text);
}

.c101-strip-item:hover {
  transform: translateY(-3px);
}
.c101-strip-item:hover svg {
  transform: translateX(4px);
}

.c101-hero-foot {
  position: relative;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-top: 40px;
  padding-top: 18px;
  padding-bottom: 34px;
  border-top: 1px solid rgba(246, 242, 235, 0.12);
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  letter-spacing: 0.14em;
  color: rgba(246, 242, 235, 0.55);
}

.c101-hero-foot a {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 8px 16px;
  border-radius: 999px;
  border: 1px solid rgba(245, 216, 150, 0.34);
  background: rgba(255, 255, 255, 0.05);
  color: #f6f2eb;
  font-family: var(--vp-font-family-base);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.02em;
  text-decoration: none;
  transition: background-color 0.2s ease, transform 0.2s ease;
}

.c101-hero-foot a:hover {
  background: #f2834b;
  border-color: #f2834b;
  color: #171513;
  transform: translateY(2px);
}

/* ==================== 斜角无缝跑马丝带 ==================== */
.c101-ribbon {
  position: relative;
  z-index: 5;
  margin: -26px -2% 0;
  padding: 15px 0;
  background: #f2834b;
  color: #171513;
  border-block: 2px solid #171513;
  transform: rotate(-1.6deg);
  overflow: hidden;
  box-shadow: 0 12px 28px rgba(23, 21, 19, 0.14);
}

.c101-ribbon-track {
  display: flex;
  width: max-content;
  animation: c101-ribbon-loop 26s linear infinite;
}

.c101-ribbon-group {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 44px;
  padding-right: 44px;
}

.c101-ribbon span {
  font-size: clamp(22px, 3.2vw, 44px);
  font-weight: 900;
  letter-spacing: -0.03em;
  white-space: nowrap;
}

.c101-ribbon b {
  font-size: clamp(20px, 2.8vw, 36px);
  font-weight: 400;
}

@keyframes c101-ribbon-loop {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}

/* ==================== 第二幕：Sticky 3D 翻牌入口舞台 ==================== */
.c101-tickets-band {
  position: relative;
  padding: 108px 0 92px;
  background-color: #f8f5ef;
  background-image: radial-gradient(rgba(169, 64, 18, 0.14) 1px, transparent 1px);
  background-size: 22px 22px;
  perspective: 1400px;
}

.c101-tickets-stage {
  position: relative;
}

.c101-stage-stamp {
  position: absolute;
  right: 28px;
  top: -10px;
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: #cf561f;
  background: #fffdf9;
  border: 1.5px solid #cf561f;
  padding: 7px 12px;
  transform: rotate(6deg);
  box-shadow: 3px 4px 0 rgba(207, 86, 31, 0.18);
}

.c101-section-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 42px;
}

.c101-section-head.compact {
  margin-bottom: 0;
}

.c101-section-head h2 {
  margin: 0;
  font-size: clamp(30px, 3.8vw, 52px);
  line-height: 1.18;
  font-weight: 900;
  letter-spacing: -0.035em;
  color: #1c1917;
}

.c101-section-head.light h2 {
  color: #f6f2eb;
  font-size: clamp(32px, 4.2vw, 58px);
}

.c101-section-head.light h2 span {
  display: block;
  color: #f5d896;
}

.c101-head-aside {
  margin: 0;
  font-size: 14.5px;
  line-height: 1.75;
  color: #575049;
  text-align: right;
}

.c101-head-aside.light {
  color: #c2cbc5;
}

.c101-tickets-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 32px;
  align-items: stretch;
  padding: 14px 4px 28px;
}

.c101-ticket {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 416px;
  padding: 26px 26px 22px;
  border-radius: 12px;
  border: 2px solid #1d1a17;
  text-decoration: none;
  box-shadow: 9px 11px 0 rgba(29, 26, 23, 0.12);
  transition: transform 0.32s var(--cs-ease-out), box-shadow 0.32s var(--cs-ease-out);
  will-change: transform;
}

.c101-ticket:hover {
  transform: translateY(-10px) rotate(0deg) !important;
  box-shadow: 12px 18px 0 rgba(29, 26, 23, 0.16);
  z-index: 6;
}

.c101-ticket-start {
  background: #171513;
  color: #f6f2eb;
  transform: rotate(-2.4deg);
}

.c101-ticket-build {
  background: #fffdf9;
  color: #1c1917;
  border-left: 9px solid #cf561f;
  transform: translateY(14px) rotate(1.8deg);
}

.c101-ticket-make {
  background: #163a31;
  color: #f4f7f2;
  border-color: #0e2620;
  transform: rotate(-1.6deg);
}

/* 桌面端 Sticky 粘性 3D 翻牌滚动驱动 */
.c101-home.c101-motion .c101-ticket-start {
  transform: translateY(calc((1 - var(--route-progress)) * 70px))
    rotateY(calc((1 - var(--route-progress)) * 52deg))
    rotate(-2.4deg);
  transform-origin: left center;
}

.c101-home.c101-motion .c101-ticket-build {
  transform: translateY(calc(14px + (1 - var(--route-progress)) * 90px))
    rotateX(calc((1 - var(--route-progress)) * -44deg))
    rotate(1.8deg);
  transform-origin: center bottom;
}

.c101-home.c101-motion .c101-ticket-make {
  transform: translateY(calc((1 - var(--route-progress)) * 70px))
    rotateY(calc((1 - var(--route-progress)) * -52deg))
    rotate(-1.6deg);
  transform-origin: right center;
}

@media (min-width: 1040px) and (min-height: 740px) and (max-height: 1200px) and (prefers-reduced-motion: no-preference) {
  .c101-home.c101-motion.c101-sticky-ready .c101-tickets-band {
    min-height: calc(100svh + 200px);
  }
  .c101-home.c101-motion.c101-sticky-ready .c101-tickets-stage {
    position: sticky;
    top: 86px;
  }
}

.c101-ticket-top,
.c101-ticket-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.c101-ticket-top {
  padding-bottom: 14px;
  border-bottom: 1px solid currentColor;
  border-bottom-color: rgba(128, 128, 128, 0.28);
}

.c101-ticket-top small {
  font-family: var(--vp-font-family-mono);
  font-size: 10.5px;
  letter-spacing: 0.12em;
  opacity: 0.78;
}

.c101-dots {
  display: inline-flex;
  gap: 5px;
}
.c101-dots i {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #f2834b;
  display: block;
}
.c101-dots i:nth-child(2) { background: #f5d896; }
.c101-dots i:nth-child(3) { background: #8de0cb; }
.c101-dots.dark i { width: 7px; height: 7px; }

.c101-notebook-mark,
.c101-poster-mark {
  font-size: 20px;
  line-height: 1;
  color: #cf561f;
}
.c101-poster-mark {
  color: #f5d896;
}

.c101-ticket h3 {
  margin: 22px 0 6px;
  font-size: clamp(26px, 2.5vw, 34px);
  font-weight: 900;
  letter-spacing: -0.025em;
  line-height: 1.2;
}

.c101-ticket > strong {
  font-size: 16.5px;
  font-weight: 750;
  line-height: 1.45;
  opacity: 0.94;
}

.c101-ticket > p {
  margin: 12px 0 18px;
  font-size: 13.8px;
  line-height: 1.72;
  opacity: 0.8;
}

/* 终端逐字打字机特效 */
.c101-type-line > span {
  display: inline-block;
  white-space: pre-wrap;
}
.c101-ticket-start h3.c101-type-line::before {
  content: '> ';
  color: #f2834b;
  font-family: var(--vp-font-family-mono);
}
.c101-ticket-start > strong.c101-type-line::before {
  content: 'codex101.start()';
  display: block;
  margin-bottom: 5px;
  font-family: var(--vp-font-family-mono);
  font-size: 10.5px;
  color: #8de0cb;
}
.c101-home.c101-motion:not(.c101-type-running) .c101-type-line > span {
  opacity: 0.72;
}
.c101-home.c101-motion.c101-type-running .c101-type-line > span {
  animation: c101-char-in 0.08s steps(1, end) calc(var(--char) * 0.022s) both;
}
@keyframes c101-char-in {
  from { opacity: 0.2; transform: translateY(3px); }
  to { opacity: 1; transform: none; }
}

.c101-ticket-art {
  height: 112px;
  margin: auto 0 18px;
  display: flex;
  align-items: center;
}

.c101-terminal-art {
  gap: 10px;
}
.c101-terminal-art span {
  font: 800 54px/1 var(--vp-font-family-mono);
  color: #f2834b;
}
.c101-terminal-art i {
  display: block;
  width: 12px;
  height: 40px;
  background: #8de0cb;
  margin-top: 6px;
  animation: c101-blink 1s steps(2) infinite;
}
@keyframes c101-blink { 50% { opacity: 0; } }

.c101-nodes-art svg {
  width: 100%;
  height: 100%;
  overflow: visible;
}
.c101-nodes-art path {
  stroke: #cf561f;
  stroke-width: 2;
  fill: none;
  stroke-dasharray: 5 4;
}
.c101-nodes-art circle {
  fill: #f8efe4;
  stroke: #cf561f;
  stroke-width: 2;
}
.c101-nodes-art text {
  text-anchor: middle;
  fill: #1c1917;
  font: 800 16px var(--vp-font-family-mono);
}

.c101-cards-art {
  position: relative;
  width: 100%;
}
.c101-mini-fan {
  position: absolute;
  width: 112px;
  padding: 12px 11px;
  border-radius: 10px;
  border: 1.5px solid #0e2620;
  box-shadow: 4px 6px 0 rgba(0, 0, 0, 0.25);
  display: flex;
  flex-direction: column;
  gap: 5px;
  transition: transform 0.3s var(--cs-ease-out);
}
.c101-mini-fan span { font-size: 11px; font-weight: 700; opacity: 0.78; }
.c101-mini-fan b { font-size: 17px; font-weight: 900; }
.c101-fan-1 { left: 4px; top: 14px; background: #fffdf9; color: #1c1917; transform: rotate(-7deg); }
.c101-fan-2 { left: 78px; top: 6px; background: #f5d896; color: #171513; transform: rotate(2deg); z-index: 2; }
.c101-fan-3 { left: 152px; top: 18px; background: #f2834b; color: #171513; transform: rotate(7deg); }
.c101-ticket-make:hover .c101-fan-1 { transform: translate(-8px, -4px) rotate(-11deg); }
.c101-ticket-make:hover .c101-fan-2 { transform: translateY(-10px) rotate(0deg); }
.c101-ticket-make:hover .c101-fan-3 { transform: translate(8px, -4px) rotate(11deg); }

.c101-ticket-foot {
  padding-top: 14px;
  border-top: 1px solid rgba(128, 128, 128, 0.3);
}
.c101-ticket-foot small {
  font-size: 12px;
  font-weight: 650;
  opacity: 0.85;
}
.c101-round-arrow {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 18px;
  background: #f2834b;
  color: #171513;
  transition: transform 0.25s var(--cs-ease-out);
}
.c101-ticket-build .c101-round-arrow {
  background: #171513;
  color: #f5d896;
}
.c101-ticket-make .c101-round-arrow {
  background: #f5d896;
  color: #163a31;
}
.c101-ticket:hover .c101-round-arrow {
  transform: rotate(45deg);
}

.c101-path-bar {
  display: flex;
  align-items: center;
  gap: 20px;
  max-width: 860px;
  margin: 26px auto 0;
  padding: 20px 26px;
  border-block: 1.5px solid rgba(29, 26, 23, 0.24);
  background: rgba(255, 253, 249, 0.72);
  color: #1c1917;
  text-decoration: none;
  transition: background-color 0.22s ease, transform 0.22s var(--cs-ease-out);
}
.c101-path-bar:hover {
  background: #fffdf9;
  transform: translateY(-2px);
}
.c101-path-icon {
  font-size: 32px;
  color: #cf561f;
}
.c101-path-copy {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.c101-path-copy small {
  font-family: var(--vp-font-family-mono);
  font-size: 10.5px;
  letter-spacing: 0.14em;
  color: #787067;
}
.c101-path-copy strong {
  font-size: 18px;
  font-weight: 850;
}
.c101-path-cta {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 14px;
  font-size: 14px;
  font-weight: 750;
}
.c101-path-cta b {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: #171513;
  color: #f5d896;
  font-size: 18px;
}

/* ==================== 第三幕：场景随动变色成品体验室 ==================== */
.c101-studio-band {
  position: relative;
  overflow: clip;
  padding: 96px 0 108px;
  background: #102823;
  color: #f6f2eb;
  transition: background-color 0.72s cubic-bezier(0.22, 1, 0.36, 1);
}
.c101-studio-band[data-theme='landing'] { background: #162130; }
.c101-studio-band[data-theme='tool'] { background: #2b1b15; }
.c101-studio-band[data-theme='wiki'] { background: #17251e; }

.c101-studio-watermark {
  position: absolute;
  right: -12px;
  top: -28px;
  font: 950 26vw/0.9 system-ui, sans-serif;
  letter-spacing: -0.07em;
  color: rgba(255, 255, 255, 0.032);
  pointer-events: none;
  user-select: none;
}

.c101-studio-inner {
  position: relative;
  z-index: 2;
}

.c101-studio-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 14px;
  margin-bottom: 34px;
  padding-bottom: 14px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.16);
}

.c101-studio-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.c101-tab {
  padding: 10px 18px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  background: rgba(255, 255, 255, 0.05);
  color: #d6ddd8;
  font-size: 14px;
  font-weight: 750;
  cursor: pointer;
  transition: all 0.24s var(--cs-ease-out);
}
.c101-tab:hover {
  background: rgba(255, 255, 255, 0.12);
  color: #ffffff;
}
.c101-tab.active {
  background: #f5d896;
  border-color: #f5d896;
  color: #171513;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.28);
}

.c101-viewport-toggle {
  display: inline-flex;
  padding: 4px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.26);
  border: 1px solid rgba(255, 255, 255, 0.14);
}
.c101-viewport-toggle button {
  padding: 6px 14px;
  border-radius: 999px;
  border: 0;
  background: transparent;
  color: #c7d1cb;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
}
.c101-viewport-toggle button.active {
  background: #f2834b;
  color: #171513;
}

.c101-studio-layout {
  display: grid;
  grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
  gap: 40px;
  align-items: center;
}

.c101-meta-pill {
  display: inline-block;
  padding: 5px 12px;
  border-radius: 999px;
  background: rgba(245, 216, 150, 0.14);
  border: 1px solid rgba(245, 216, 150, 0.3);
  color: #f5d896;
  font-size: 12px;
  font-weight: 700;
  margin-bottom: 14px;
}

.c101-studio-copy h3 {
  margin: 0 0 12px;
  font-size: clamp(24px, 2.5vw, 32px);
  line-height: 1.28;
  font-weight: 850;
  color: #ffffff;
}

.c101-studio-summary {
  margin: 0 0 20px;
  font-size: 15px;
  line-height: 1.8;
  color: #c9d4ce;
}

.c101-prompt-box {
  background: rgba(0, 0, 0, 0.28);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 14px;
  padding: 15px 17px;
  margin-bottom: 18px;
}
.c101-prompt-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 12px;
  font-weight: 700;
  color: #f5c39c;
}
.c101-copy-btn {
  padding: 4px 11px;
  border-radius: 999px;
  border: 1px solid rgba(245, 216, 150, 0.35);
  background: rgba(245, 216, 150, 0.12);
  color: #f5d896;
  font-size: 11.5px;
  font-weight: 750;
  cursor: pointer;
  transition: all 0.2s ease;
}
.c101-copy-btn:hover,
.c101-copy-btn.copied {
  background: #f5d896;
  color: #171513;
}
.c101-prompt-box p {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.7;
  color: #eceae4;
}

.c101-deliverables {
  list-style: none;
  padding: 0;
  margin: 0 0 24px;
  display: grid;
  gap: 8px;
}
.c101-deliverables li {
  display: flex;
  align-items: center;
  gap: 9px;
  font-size: 14px;
  color: #dce4df;
}
.c101-check {
  color: #8de0cb;
  font-weight: 900;
}

.c101-studio-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
.c101-btn-warm {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 12px 22px;
  border-radius: 10px;
  background: #f2834b;
  color: #171513;
  font-size: 14.5px;
  font-weight: 850;
  text-decoration: none;
  transition: transform 0.22s var(--cs-ease-out), background-color 0.2s ease;
}
.c101-btn-warm:hover {
  background: #f79d6e;
  transform: translateY(-2px);
}
.c101-btn-dark-ghost {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 18px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.26);
  color: #f6f2eb;
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
  transition: background-color 0.2s ease, border-color 0.2s ease;
}
.c101-btn-dark-ghost:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.5);
}

.c101-studio-stage {
  display: flex;
  justify-content: center;
}

.c101-browser-frame,
.c101-wiki-mockup {
  width: 100%;
  background: #fffdf9;
  color: #1c1917;
  border-radius: 16px;
  border: 2px solid rgba(255, 255, 255, 0.22);
  overflow: hidden;
  box-shadow: 14px 18px 0 rgba(0, 0, 0, 0.34);
  transition: max-width 0.42s var(--cs-ease-out), transform 0.35s var(--cs-ease-out);
}
.c101-browser-frame.is-mobile {
  max-width: 390px;
}

.c101-browser-chrome {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  background: #ede7db;
  border-bottom: 1px solid #dbd3c4;
  font-family: var(--vp-font-family-mono);
  font-size: 11.5px;
  color: #575049;
}
.c101-chrome-url {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.c101-chrome-open {
  color: #cf561f;
  font-weight: 800;
  text-decoration: none;
  white-space: nowrap;
}
.c101-chrome-tag {
  background: #16362e;
  color: #f6f2eb;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 10.5px;
}

.c101-iframe-wrap {
  width: 100%;
  height: 452px;
  background: #ffffff;
}
.c101-live-iframe {
  width: 100%;
  height: 100%;
  border: 0;
  display: block;
}

.c101-wiki-split {
  display: grid;
  grid-template-columns: 205px minmax(0, 1fr);
  min-height: 452px;
}
.c101-wiki-tree {
  background: #f5f0e6;
  border-right: 1px solid #e2dacb;
  padding: 18px 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 12.5px;
}
.c101-tree-title {
  font-weight: 850;
  color: #787067;
  font-size: 11px;
  letter-spacing: 0.08em;
  margin-bottom: 4px;
}
.c101-tree-item {
  padding: 7px 10px;
  border-radius: 8px;
  color: #44403c;
  font-weight: 600;
}
.c101-tree-item small {
  color: #cf561f;
  font-size: 10.5px;
}
.c101-tree-item.indent { padding-left: 18px; }
.c101-tree-item.active {
  background: #171513;
  color: #f5d896;
}
.c101-wiki-doc {
  padding: 24px 22px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.c101-wiki-doc h4 {
  margin: 0;
  font-size: 17px;
  font-weight: 850;
  color: #1c1917;
}
.c101-wiki-row {
  padding: 14px 16px;
  border-radius: 10px;
  background: #f8f5ef;
  border: 1px solid #e2dacb;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.c101-wiki-row strong {
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  color: #cf561f;
}
.c101-wiki-row span {
  font-size: 14px;
  font-weight: 700;
  color: #1c1917;
}

/* 丝滑场景切换动画 */
.c101-scene-enter-active,
.c101-scene-leave-active {
  transition: opacity 0.28s ease, transform 0.34s var(--cs-ease-out);
}
.c101-scene-enter-from {
  opacity: 0;
  transform: translateY(14px) scale(0.985);
}
.c101-scene-leave-to {
  opacity: 0;
  transform: translateY(-10px) scale(0.99);
}

/* ==================== 第四幕：26 课清晰分阶书架 ==================== */
.c101-shelf-band {
  padding: 96px 0 100px;
  background: #fffdf9;
  border-top: 1px solid #e7e0d3;
}

.c101-shelf-top {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 18px;
  margin-bottom: 32px;
}

.c101-expand-btn {
  padding: 10px 18px;
  border-radius: 999px;
  border: 1.5px solid #1d1a17;
  background: #f8f5ef;
  color: #1d1a17;
  font-size: 13.5px;
  font-weight: 800;
  cursor: pointer;
  transition: all 0.2s ease;
}
.c101-expand-btn:hover {
  background: #1d1a17;
  color: #f5d896;
}

.c101-stage-tabs {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 28px;
}

.c101-stage-card {
  text-align: left;
  padding: 18px 20px;
  border-radius: 14px;
  border: 1.5px solid #e2dacb;
  background: #f8f5ef;
  color: #1c1917;
  cursor: pointer;
  transition: all 0.24s var(--cs-ease-out);
}
.c101-stage-card:hover {
  border-color: #cf561f;
  transform: translateY(-3px);
}
.c101-stage-card.active {
  background: #171513;
  border-color: #171513;
  color: #f6f2eb;
  box-shadow: 6px 7px 0 rgba(207, 86, 31, 0.28);
}
.c101-stage-card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-size: 12px;
  font-weight: 700;
  opacity: 0.72;
}
.c101-stage-count {
  font-family: var(--vp-font-family-mono);
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(207, 86, 31, 0.14);
  color: #cf561f;
}
.c101-stage-card.active .c101-stage-count {
  background: #f2834b;
  color: #171513;
}
.c101-stage-card strong {
  font-size: 18px;
  font-weight: 850;
}

.c101-shelf-panel {
  background: #f8f5ef;
  border: 1px solid #e2dacb;
  border-radius: 18px;
  padding: 28px;
}
.c101-all-modules {
  display: grid;
  gap: 24px;
}

.c101-shelf-intro {
  margin-bottom: 22px;
}
.c101-shelf-intro h3 {
  margin: 0 0 6px;
  font-size: 22px;
  font-weight: 850;
  color: #1c1917;
}
.c101-shelf-intro p {
  margin: 0;
  font-size: 14.5px;
  color: #575049;
}

.c101-lesson-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.c101-lesson-card {
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 18px 20px;
  border-radius: 14px;
  border: 1px solid #e2dacb;
  background: #fffdf9;
  color: #1c1917;
  text-decoration: none;
  transition: transform 0.22s var(--cs-ease-out), border-color 0.2s ease, box-shadow 0.22s ease;
}
.c101-lesson-card:hover {
  transform: translateY(-3px);
  border-color: #cf561f;
  box-shadow: 4px 6px 0 rgba(207, 86, 31, 0.12);
}

.c101-lc-top {
  display: flex;
  align-items: center;
  gap: 8px;
}
.c101-lesson-no {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  font-weight: 800;
  padding: 2px 8px;
  border-radius: 6px;
  background: #171513;
  color: #f5d896;
}
.c101-lesson-tag {
  font-size: 11px;
  font-weight: 750;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(207, 86, 31, 0.12);
  color: #b44312;
}
.c101-lc-time {
  margin-left: auto;
  font-size: 12px;
  color: #787067;
}
.c101-lesson-card h4 {
  margin: 0;
  font-size: 16px;
  font-weight: 800;
  line-height: 1.45;
  color: #1c1917;
}
.c101-lesson-card p {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.6;
  color: #575049;
}

/* ==================== 第五幕：暖羊皮金杂志剪报风收尾 + Warp Type ==================== */
.c101-community-band {
  background: #efe2c9;
  color: #1c1917;
  padding: 96px 0 42px;
  border-top: 2px solid #1d1a17;
  overflow-x: clip;
}

.c101-community-title {
  margin: 0 0 42px;
  font-size: clamp(32px, 4.4vw, 62px);
  line-height: 1.24;
  font-weight: 900;
  letter-spacing: -0.04em;
}
.c101-community-title > span {
  display: block;
}
.c101-community-accent {
  color: #b44312;
}

.c101-community-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.38fr) minmax(0, 1fr);
  gap: 54px;
  align-items: center;
}

.c101-quote-card {
  position: relative;
  padding: 30px 30px 28px;
  background: #171513;
  color: #f6f2eb;
  border-radius: 22px 4px 22px 4px;
  box-shadow: 7px 8px 0 rgba(29, 26, 23, 0.22);
}
.c101-quote-card::before {
  content: '“';
  position: absolute;
  top: -18px;
  right: 22px;
  font: 90px/1 Georgia, serif;
  color: #f2834b;
  pointer-events: none;
}
.c101-quote-card p {
  margin: 0;
  font-size: 16.5px;
  line-height: 1.9;
}
.c101-quote-card strong {
  color: #f5d896;
}

.c101-pinned-note {
  position: relative;
  margin: -10px 18px 26px;
  padding: 16px 22px;
  background: #fff9ec;
  border: 1.5px solid #1d1a17;
  box-shadow: 4px 5px 0 rgba(29, 26, 23, 0.16);
  transform: rotate(-1.5deg);
  display: flex;
  flex-wrap: wrap;
  gap: 6px 14px;
  align-items: baseline;
}
.c101-pinned-note::before {
  content: '';
  position: absolute;
  top: -6px;
  right: 22px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: radial-gradient(circle at 30% 30%, #f7b888, #cf561f 65%);
  box-shadow: 2px 3px 0 rgba(29, 26, 23, 0.4);
}
.c101-pinned-note strong {
  font-size: 15.5px;
  color: #171513;
}
.c101-pinned-note span {
  font-size: 13.5px;
  color: #575049;
}

.c101-perk-tiles {
  list-style: none;
  padding: 0;
  margin: 0 0 28px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.c101-perk-tiles li {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px 18px;
  border-radius: 4px 16px 4px 4px;
  border: 1.5px solid rgba(29, 26, 23, 0.25);
  background: #f8f2e4;
  transition: transform 0.22s var(--cs-ease-out), box-shadow 0.22s ease;
}
.c101-perk-tiles li:nth-child(2),
.c101-perk-tiles li:nth-child(3) {
  background: #e5d2b0;
}
.c101-perk-tiles li:hover {
  transform: translateY(-4px) rotate(-0.8deg);
  box-shadow: 4px 6px 0 rgba(29, 26, 23, 0.14);
}
.c101-perk-tiles span {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  font-weight: 800;
  color: #b44312;
  width: fit-content;
  border-bottom: 1.5px solid #cf561f;
  padding-bottom: 2px;
}
.c101-perk-tiles strong {
  font-size: 14.5px;
  line-height: 1.55;
  color: #1c1917;
}

.c101-community-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
}
.c101-btn-ink,
.c101-btn-paper-outline {
  display: inline-flex;
  align-items: center;
  gap: 14px;
  padding: 14px 22px;
  font-size: 15.5px;
  font-weight: 850;
  text-decoration: none;
  transition: transform 0.2s var(--cs-ease-out), box-shadow 0.2s ease;
}
.c101-btn-ink {
  background: #171513;
  color: #f5d896;
  border-radius: 4px 18px 4px 18px;
  box-shadow: 5px 5px 0 #cf561f;
}
.c101-btn-ink:hover {
  transform: translate(-2px, -2px);
  box-shadow: 7px 7px 0 #cf561f;
}
.c101-btn-paper-outline {
  background: #fffdf9;
  color: #171513;
  border: 1.5px solid #171513;
  border-radius: 18px 4px 18px 4px;
  box-shadow: 4px 4px 0 rgba(29, 26, 23, 0.24);
}
.c101-btn-paper-outline:hover {
  transform: translate(-2px, -2px);
  box-shadow: 6px 6px 0 rgba(29, 26, 23, 0.3);
}

/* 右侧倾斜邮戳风纸质读者邀请卡 */
.c101-reader-card {
  position: relative;
  padding: 36px 32px 28px;
  background: #fffdf7;
  border: 1.5px solid #1d1a17;
  border-radius: 4px 32px 4px 4px;
  box-shadow: 7px 8px 0 #d5bd96, 12px 13px 0 rgba(29, 26, 23, 0.14);
  transform: rotate(1.8deg);
}
.c101-reader-card::before {
  content: '';
  position: absolute;
  inset: 10px;
  border: 1px dashed rgba(29, 26, 23, 0.22);
  border-radius: 0 22px 0 0;
  pointer-events: none;
}
.c101-reader-card::after {
  content: '';
  position: absolute;
  top: -11px;
  left: 28px;
  width: 78px;
  height: 22px;
  background: rgba(207, 86, 31, 0.35);
  transform: rotate(-5deg);
}
.c101-reader-seal {
  position: absolute;
  top: -22px;
  right: 22px;
  width: 58px;
  height: 58px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: #f2834b;
  color: #171513;
  font-size: 32px;
  font-weight: 700;
  border: 1.5px solid #171513;
  box-shadow: inset 0 0 0 4px #f2834b, inset 0 0 0 5.5px #171513;
  transform: rotate(12deg);
}
.c101-reader-tag {
  display: inline-block;
  margin: 0 0 12px;
  padding: 5px 11px;
  background: #171513;
  color: #f5d896;
  font-size: 12px;
  font-weight: 800;
  transform: rotate(-1.5deg);
}
.c101-reader-card h3 {
  margin: 6px 0 20px;
  font-size: 22px;
  line-height: 1.45;
  font-weight: 900;
  color: #171513;
}
.c101-reader-card ul {
  list-style: none;
  padding: 0;
  margin: 0 0 22px;
}
.c101-reader-card li {
  display: grid;
  grid-template-columns: 28px minmax(0, 1fr);
  gap: 10px;
  padding: 12px 0;
  border-top: 1px solid rgba(29, 26, 23, 0.14);
  font-size: 14.5px;
  line-height: 1.65;
  color: #3a342e;
}
.c101-reader-card li span {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  font-weight: 800;
  color: #cf561f;
  padding-top: 2px;
}
.c101-reader-card > a {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 16px;
  border-top: 1.5px solid rgba(29, 26, 23, 0.24);
  color: #171513;
  font-size: 15px;
  font-weight: 850;
  text-decoration: none;
}
.c101-reader-card > a span {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: #171513;
  color: #f5d896;
  transition: transform 0.24s var(--cs-ease-out);
}
.c101-reader-card > a:hover span {
  transform: rotate(45deg);
}

/* 滚动驱动底部编排 */
.c101-home.c101-motion .c101-community-band {
  --inv-title: clamp(0, calc(var(--community-progress) * 2.2), 1);
  --inv-card: clamp(0, calc(var(--community-progress) * 2.2 - 0.35), 1);
}
.c101-home.c101-motion .c101-community-title {
  transform: translateY(calc((1 - var(--inv-title)) * 28px));
}
.c101-home.c101-motion .c101-reader-card {
  transform: translateY(calc((1 - var(--inv-card)) * 42px))
    rotate(calc(1.8deg + (1 - var(--inv-card)) * 6deg));
}

/* 超大立体错落 Warp Type CODEX101 字标 */
.c101-wordmark {
  margin-top: 64px;
  padding-top: 18px;
}
.c101-warp-type {
  display: flex;
  width: 100%;
  height: clamp(92px, 16vw, 220px);
  align-items: center;
  transform: skewX(-8deg);
}
.c101-warp-type span {
  display: block;
  flex: 1;
  text-align: center;
  font: 950 clamp(62px, 12.2vw, 178px) / 0.85 system-ui, sans-serif;
  letter-spacing: -0.08em;
  color: transparent;
  -webkit-text-stroke: 1.8px #171513;
  transform: scaleY(1.24) translateY(calc((var(--letter) - 3.5) * -1.8px));
}
.c101-warp-type span:nth-child(3n + 2) {
  color: #171513;
  transform: scaleY(1.06) rotate(-5deg);
}
.c101-warp-type span:nth-child(6),
.c101-warp-type span:nth-child(7),
.c101-warp-type span:nth-child(8) {
  color: #cf561f;
  -webkit-text-stroke: 1.8px #171513;
  transform: scaleY(1.32) rotate(4deg);
}
.c101-wordmark-caption {
  display: block;
  margin-top: 18px;
  text-align: right;
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.22em;
  color: #575049;
}

/* ==================== 响应式适配 ==================== */
@media (max-width: 1024px) {
  .c101-hero-grid,
  .c101-studio-layout,
  .c101-community-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 36px;
  }
  .c101-tickets-grid {
    grid-template-columns: minmax(0, 1fr);
    max-width: 520px;
    margin: 0 auto;
  }
  .c101-ticket-build {
    transform: rotate(1.2deg);
  }
  .c101-stage-tabs {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 760px) {
  .c101-container {
    padding: 0 18px;
    max-width: 100vw;
    box-sizing: border-box;
  }
  .c101-hero {
    padding: 32px 0 28px;
  }
  .c101-poster-title {
    font-size: clamp(28px, 8.4vw, 40px);
    max-width: 100%;
  }
  .c101-brush-highlight {
    padding: 2px 12px 4px;
  }
  .c101-hero-lead {
    font-size: 14.8px;
    line-height: 1.72;
    max-width: 100%;
    overflow-wrap: break-word;
  }
  .c101-hero-actions {
    margin-bottom: 24px;
  }
  .c101-btn-capsule,
  .c101-btn-capsule-ghost {
    font-size: 14px;
    padding: 7px 7px 7px 16px;
    gap: 10px;
  }
  .c101-hero-strip {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
    padding-top: 18px;
  }
  .c101-strip-item svg {
    width: 40px;
    height: 18px;
  }
  .c101-strip-item span {
    font-size: 12px;
    line-height: 1.4;
  }
  .c101-hero-foot {
    flex-direction: column;
    align-items: flex-start;
  }
  .c101-ribbon {
    margin: -18px 0 0;
    transform: rotate(-1.2deg) scaleX(1.04);
  }
  .c101-cards-art {
    overflow: hidden;
  }
  .c101-fan-1 { left: 0; width: 96px; }
  .c101-fan-2 { left: 68px; width: 96px; }
  .c101-fan-3 { left: 136px; width: 96px; }
  .c101-section-head {
    flex-direction: column;
    align-items: flex-start;
  }
  .c101-head-aside {
    text-align: left;
  }
  .c101-stage-stamp {
    display: none;
  }
  .c101-path-bar {
    flex-wrap: wrap;
    padding: 18px;
  }
  .c101-path-cta {
    margin-left: 0;
  }
  .c101-lesson-grid,
  .c101-perk-tiles,
  .c101-wiki-split {
    grid-template-columns: 1fr;
  }
  .c101-iframe-wrap {
    height: 390px;
  }
  .c101-reader-card {
    transform: rotate(0.5deg);
    padding: 28px 22px;
  }
  .c101-warp-type span {
    font-size: 11.5vw;
    -webkit-text-stroke-width: 1.2px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .c101-home *,
  .c101-home *::before,
  .c101-home *::after {
    animation: none !important;
    transition: none !important;
  }
  .c101-brush-highlight::before {
    transform: rotate(-1.4deg) scaleX(1) !important;
  }
  .c101-type-line > span {
    opacity: 1 !important;
  }
}
</style>
