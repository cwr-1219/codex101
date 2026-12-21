---
title: 关于本项目、MIT 致谢与更新路线
description: 了解 Codex101 的创作初衷、小红书互动与交流方式、开源 MIT 协议声明及社区参考致谢，以及 V2 滚雪球更新计划。
---

<script setup>
import { siteConfig } from '../.vitepress/siteConfig'
</script>

# 26 · 关于本项目、MIT 致谢与更新路线

## 为什么要做「{{ siteConfig.brandName }}」？

当 AI 编程工具开始普及，我们发现一个很大的断层：**懂技术的人已经用 Codex 一人顶一支团队，而真正最需要提效的职场办公人、副业探索者、个体轻创业者，却被满屏的命令行和开发术语挡在了门外。**

所以我们决定把这套面向纯小白的实践路线 **100% 免费开源** 出来：不讲晦涩代码，不卖焦虑，只讲能立刻复刻、能交差、能变现的真实做法。

---

## 找到作者 & 加入交流群

本指南由 **{{ siteConfig.creator.name }}** 持续维护，采用 **「V1 先跑通闭环 → 按大家反馈滚雪球更新」** 的模式：

- **小红书主页**：**{{ siteConfig.creator.xiaohongshuName }}**（小红书号：`{{ siteConfig.creator.xiaohongshuId }}`）
- **GitHub 开源仓库**：<a :href="siteConfig.githubRepo" target="_blank" rel="noopener noreferrer">{{ siteConfig.githubRepo }}</a>（觉得有帮助，欢迎点亮一颗 **Star**！）

<div class="c101-wechat-card">
  <div class="c101-wechat-qr-box">
    <img :src="siteConfig.creator.wechatQr" alt="扫码添加作者阿雪个人微信进交流群" />
  </div>
  <div class="c101-wechat-info">
    <span class="c101-recharge-badge">个人微信 · 加交流群 / 联系作者</span>
    <h3>扫码添加「{{ siteConfig.creator.name }}」微信，拉你进 Codex101 交流群</h3>
    <p>
      无论是安装报错卡壳、想把 Codex 用到自己的真实办公 / 跨境 / 副业场景，还是需要协助快速直充 ChatGPT Plus，都可以直接扫码联系作者。
    </p>
    <p class="c101-wechat-note">添加时备注 <strong>「Codex101」</strong> 或 <strong>「交流群」</strong> 通过更快（点击二维码可高清放大）。</p>
  </div>
</div>

> **你想看我们下一篇实测什么？** 欢迎直接在小红书评论区、交流群或 GitHub Issues 留言点菜，呼声最高的需求我们会优先做成「可复刻案例 + 真成品 Demo」更新进本网站！

---

## V2 滚雪球更新路线图（规划中）

以下方向将根据读者评论区的呼声优先级陆续加更：

- [ ] **小红书/自媒体运营专场**：用 Codex 批量生成统一风格的 3:4 竖版干货信息卡片
- [ ] **电商与表格提效专场**：零代码清洗杂乱 Excel / CSV 订单表，自动生成可视化经营看板
- [ ] **副业接单全流程**：从客户需求沟通问卷、快速出 Demo 提案到交付上线的完整 SOP
- [ ] **手机随时控电脑**：出门在外用手机远程指挥家里电脑上的 Codex 干活
- [ ] **读者真实作品展**：收录普通人跟着本教程做出来的第一份办公/副业成品

---

## 官方来源与 MIT 开源致谢

本项目并非 OpenAI 官方项目，涉及软件版本、价格与订阅政策请始终以官方页面为准：

- [OpenAI Codex 产品介绍](https://openai.com/codex/)
- [Using Codex with your ChatGPT plan](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan)

### 社区开源致谢（MIT License）

- 本站部分入门步骤界面截图（位于 `docs/public/images/ref/` 与 `docs/public/images/mit-ref/`，已原样保留未抹除水印）参考并复用自开源社区项目 **[freestylefly/CodexGuide](https://github.com/freestylefly/CodexGuide)**（作者：苍何，基于 MIT License 开源）。特此依据 MIT License 保留原版权声明并致以诚挚感谢。
- 本站全部 26 篇面向非程序员与轻创业者的正文教程、深陶炭墨×暖亚麻纸前端主题与动态工作台组件、5 张实时访问官方公开网页自拍标注图（`docs/public/images/real/`）、16 张原创步骤图解（`docs/public/images/guides/`）、6 张原创矢量 SVG、3 个可交互成品 Demo 以及小红书 3:4 竖版图文模板均为独立原创制作。

### 开源协议

本仓库全部内容同样基于 **[MIT License](https://opensource.org/licenses/MIT)** 开源。你可以在保留许可声明的前提下自由学习、修改、部署与二次创作。
