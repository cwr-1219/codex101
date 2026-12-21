/**
 * Codex101 全站核心配置中心
 * 品牌名、域名、GitHub 仓库和作者联系方式均在此统一管理。
 */
export const siteConfig = {
  // 品牌与站点信息
  brandName: 'Codex101',
  brandEn: 'Codex101',
  brandSub: '零基础实战指南',
  tagline: '不会写代码，也能用 Codex 做 PPT、建官网、造副业小工具',
  description:
    'Codex101：面向零基础非程序员、职场办公与副业轻创业者的 OpenAI Codex 开源实战指南。不讲晦涩代码，只教怎么零门槛装上、怎么用大白话做出能交差、能接单、能变现的真实成品。',

  // 域名与开源仓库（推送到 GitHub 后替换为你仓库的真实地址）
  domain: 'codex101.example.com',
  siteUrl: 'https://codex101.example.com',
  githubRepo: 'https://github.com/your-username/codex101',
  githubEditBase: 'https://github.com/your-username/codex101/edit/main/docs/:path',

  // 创作者与交流入口
  creator: {
    name: '阿雪',
    xiaohongshuName: '小红书搜：阿雪',
    xiaohongshuId: '42226355981',
    xiaohongshuUrl: 'https://www.xiaohongshu.com/',
    wechatQr: '/images/wechat-qr.jpg',
    communityTip: '小红书号：42226355981 · 扫码加个人微信进 Codex101 交流群',
  },

  // 核对日期标记
  lastVerifiedDate: '2026-12-21',
} as const
