import { defineConfig } from 'vitepress'
import { siteConfig } from './siteConfig'

export default defineConfig({
  lang: 'zh-CN',
  title: siteConfig.brandName,
  description: siteConfig.description,
  cleanUrls: true,
  lastUpdated: true,

  sitemap: {
    hostname: siteConfig.siteUrl,
  },

  head: [
    ['link', { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' }],
    ['meta', { name: 'theme-color', content: '#D95D24' }],
    [
      'meta',
      {
        name: 'keywords',
        content:
          'Codex101,Codex教程,OpenAI Codex小白入门,非程序员AI编程,Codex做PPT,Codex做网站,AI副业,一人公司工具,轻创业AI工作流',
      },
    ],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:locale', content: 'zh_CN' }],
    ['meta', { property: 'og:site_name', content: siteConfig.brandName }],
    ['meta', { property: 'og:title', content: `${siteConfig.brandName} · ${siteConfig.tagline}` }],
    ['meta', { property: 'og:description', content: siteConfig.description }],
  ],

  themeConfig: {
    logo: '/logo.svg',
    siteTitle: siteConfig.brandName,

    nav: [
      { text: '零门槛上手', link: '/start/01-what-is-codex' },
      { text: '控盘心法', link: '/playbook/01-four-step-prompt' },
      { text: '实战案例', link: '/cases/01-ppt-slides' },
      { text: '提示词速查', link: '/resources/01-prompt-cheatsheet' },
      { text: '关于与共建', link: '/resources/02-about-and-credits' },
      {
        text: '跨境工具库',
        items: [
          { text: '系列总览与路线图', link: '/cross-border/' },
          { text: 'Listing 违禁词与埋词体检台', link: '/cross-border/listing-checker' },
          { text: '竞品差评挖掘 Skill 演示', link: '/cross-border/review-miner-showcase' },
          { text: '方案 1 规划：利润核算台', link: '/cross-border/plans/01-profit-and-selection' },
          { text: '方案 3 规划：PI 报价与开发信', link: '/cross-border/plans/03-pi-and-outreach' },
          { text: '方案 4 规划：商品图合规工坊', link: '/cross-border/plans/04-image-compliance-studio' },
        ],
      },
    ],

    sidebar: [
      {
        text: '一、零门槛用上 Codex（8 课）',
        collapsed: false,
        items: [
          { text: '01 · Codex 是什么？和 ChatGPT 的区别', link: '/start/01-what-is-codex' },
          { text: '02 · Codex 桌面 App 下载、安装与登录', link: '/start/02-install-and-account' },
          { text: '03 · 订阅 ChatGPT Plus / Pro 保姆级攻略', link: '/start/02b-subscribe-plus' },
          { text: '04 · 连接第三方 API 完整图文配置指南', link: '/start/02c-third-party-api' },
          { text: '05 · 桌面 App 全景深度拆解（5 图精讲）', link: '/start/03-interface-5-buttons' },
          { text: '06 · 第一个作品：10 分钟做出个人主页', link: '/start/04-first-project' },
          { text: '07 · 任务拆解与多任务排队并行', link: '/start/05-task-design-and-queue' },
          { text: '08 · 用手机远程操控电脑上的 Codex', link: '/start/06-mobile-remote-control' },
        ],
      },
      {
        text: '二、小白控盘与进阶神技（6 课）',
        collapsed: false,
        items: [
          { text: '09 · 万能 4 步指令公式（直接抄）', link: '/playbook/01-four-step-prompt' },
          { text: '10 · 省额度与防翻车安全清单', link: '/playbook/02-save-cost-and-safety' },
          { text: '11 · AGENTS.md：员工入职手册模板', link: '/playbook/03-agents-md-handbook' },
          { text: '12 · Skills、Plugins 与 MCP 一文讲透', link: '/playbook/04-skills-plugins-mcp' },
          { text: '13 · 定时自动化：让 AI 每天定时干活', link: '/playbook/05-scheduled-automation' },
          { text: '14 · 长期记忆与 12 大高频翻车排障', link: '/playbook/06-memories-and-troubleshooting' },
        ],
      },
      {
        text: '三、办公 · 副业 · 轻创王牌案例（10 课）',
        collapsed: false,
        items: [
          { text: '15 · 职场王牌：一句话生成可演示 PPT', link: '/cases/01-ppt-slides' },
          { text: '16 · 副业接单：零代码做落地页并上线', link: '/cases/02-landing-page-online' },
          { text: '17 · 内容效率：自动整理本地 AI 知识库', link: '/cases/03-local-knowledge-base' },
          { text: '18 · 轻创业工具：自由职业报价计算器', link: '/cases/04-micro-tool-app' },
          { text: '19 · Codex × 开源 PPT Skill 实战', link: '/cases/05-ppt-skill-walkthrough' },
          { text: '20 · Codex × Draw.io 一句话画流程图', link: '/cases/06-drawio-diagram-mcp' },
          { text: '21 · Codex × 浏览器自动抓竞品调研', link: '/cases/07-browser-automation-chrome' },
          { text: '22 · Codex × 飞书 / Notion 打通表格', link: '/cases/08-feishu-and-notion' },
          { text: '23 · Codex × Obsidian 批量出小红书图', link: '/cases/09-obsidian-ai-cards' },
          { text: '24 · 3 分钟上线公网与副业接单 SOP', link: '/cases/10-one-click-deploy-sop' },
        ],
      },
      {
        text: '四、工具箱与开源共建（2 课）',
        collapsed: false,
        items: [
          { text: '25 · 小白高频 Prompt 速查卡', link: '/resources/01-prompt-cheatsheet' },
          { text: '26 · 关于本项目、MIT 致谢与更新路线', link: '/resources/02-about-and-credits' },
        ],
      },
      {
        text: '五、跨境电商 AI 工具库（系列专题）',
        collapsed: false,
        items: [
          { text: '00 · 跨境 AI 工具库总览（2→1→3→4）', link: '/cross-border/' },
          { text: '01 · 在线工具：Listing 违禁词 + 埋词体检台', link: '/cross-border/listing-checker' },
          { text: '02 · Skill 实战：竞品 1~3 星差评挖掘', link: '/cross-border/review-miner-showcase' },
          { text: '规划 · 方案 1：利润与选品生死核算台', link: '/cross-border/plans/01-profit-and-selection' },
          { text: '规划 · 方案 3：英文 PI 生成与背调开发信', link: '/cross-border/plans/03-pi-and-outreach' },
          { text: '规划 · 方案 4：商品图合规与批量出图', link: '/cross-border/plans/04-image-compliance-studio' },
        ],
      },
    ],

    outline: {
      level: [2, 3],
      label: '本页目录',
    },

    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: '搜索教程 / 模板',
            buttonAriaLabel: '搜索教程',
          },
          modal: {
            noResultsText: '没有找到相关内容，换个关键词试试',
            resetButtonTitle: '清除关键词',
            footer: {
              selectText: '打开',
              navigateText: '切换',
              closeText: '关闭',
            },
          },
        },
      },
    },

    socialLinks: [{ icon: 'github', link: siteConfig.githubRepo }],

    editLink: {
      pattern: siteConfig.githubEditBase,
      text: '在 GitHub 上纠错或补充本页',
    },

    docFooter: {
      prev: '上一课',
      next: '下一课',
    },

    lastUpdated: {
      text: '最近更新',
    },

    returnToTopLabel: '回到顶部',
    sidebarMenuLabel: '课程目录',
    darkModeSwitchLabel: '外观切换',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',

    footer: {
      message: `基于 MIT 协议开源 · 专为非程序员与轻创业者打造的 Codex 实战指南`,
      copyright: `Copyright © 2026 ${siteConfig.brandName} · ${siteConfig.brandSub}`,
    },
  },
})
