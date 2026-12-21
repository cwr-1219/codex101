<h1 align="center">Codex101</h1>

<p align="center">
  <strong>不会写代码，也能用 OpenAI Codex 做 PPT、建官网、造副业小工具</strong>
</p>

<p align="center">
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-D95D24?style=flat-square" alt="MIT License" /></a>
  <a href="./CONTRIBUTING.md"><img src="https://img.shields.io/badge/PRs-Welcome-1C1917?style=flat-square" alt="PRs Welcome" /></a>
  <a href="./deploy/DEPLOY.md"><img src="https://img.shields.io/badge/Deploy-Static%20%2F%20Nginx-0D9488?style=flat-square" alt="Static Deploy" /></a>
</p>

---

## 为什么做这份开源指南？

网上大多数 Codex 教程都是写给程序员的——一上来就是命令行（CLI）、GitHub Actions、`config.toml`、WSL 和沙盒权限，让真正想用 AI 提效的**职场办公人、副业探索者、一人公司与轻创业者**望而却步。

**Codex101** 只做一件事：

> **去掉晦涩代码术语，用大白话带纯小白零门槛装上 Codex，直接做出能交差、能接单、能变现的真实成品。**

## 全景课程目录（26 篇保姆级实战闭环）

| 阶段 | 包含内容 | 你将收获 |
| :--- | :--- | :--- |
| **一、零门槛用上（8 课）** | Codex vs ChatGPT 区别 · 安装登录 · Plus/Pro 订阅攻略 · 第三方 API 配置 · 5 图精讲工作台 · 10 分钟个人主页 · 多任务排队 · 手机远程控电脑 | 彻底告别安装、订阅与登录焦虑，学会多任务与手机遥控 |
| **二、控盘与进阶神技（6 课）** | 万能 4 步指令公式 · 省额度与安全底线 · `AGENTS.md` 3 套模板 · Skills/Plugins/MCP · 定时自动化 · 长期记忆与 12 大排障 | 告别 AI 乱改，打造每天自动打卡的数字员工 |
| **三、办公/副业/轻创案例（10 课）** | HTML PPT · 副业落地页 · 本地知识库 · 报价计算器 · PPT Skill · Draw.io 画图 · 浏览器调研 · 飞书/Notion · Obsidian 批量出小红书图 · 接单交付 SOP | 直接复制 Prompt，产出可交付、可展示、可接单的成品 |
| **四、工具箱与共建（2 课）** | 小白高频 Prompt 速查卡 · 关于本项目、MIT 致谢与持续更新路线 | 收藏即用，按评论区高频需求持续加更 |

## 一键改成你自己的品牌与域名

所有品牌名、子域名、GitHub 链接、小红书/公众号引流位都集中在唯一配置文件中：

- 编辑 [`docs/.vitepress/siteConfig.ts`](./docs/.vitepress/siteConfig.ts) 即可全站生效。

## 本地运行与构建

```bash
# 安装依赖
pnpm install

# 本地预览（支持热更新）
pnpm dev

# 构建纯静态站点（产物在 docs/.vitepress/dist）
pnpm build
```

## 部署到自有服务器

本项目构建产物为 **100% 纯静态文件**（无数据库、无后端维护成本），直接上传至你的服务器并用 Nginx 托管即可。完整步骤、Nginx 配置模板和 GitHub Actions 自动同步脚本见：

- [`deploy/DEPLOY.md`](./deploy/DEPLOY.md)
- [`deploy/nginx.conf`](./deploy/nginx.conf)

## 致谢与开源协议

- 本项目基于 [MIT License](./LICENSE) 开源，欢迎自由学习、复用、二创与提交 PR。
- 站内部分通用 OpenAI 软件基础界面步骤图参考自社区 MIT 开源项目 [freestylefly/CodexGuide](https://github.com/freestylefly/CodexGuide) 并已在站点「关于与致谢」页规范注明来源；所有核心架构图解、交互成品示例、教程正文与小红书卡片均为原创制作。
