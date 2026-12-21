---
title: Skills 技能包、Plugins 插件与 MCP 一文讲透
description: 彻底终结名词焦虑！一图分清 Skills、Plugins、MCP 三者区别，学会用 / 和 @ 调取能力，以及一句话自动安装开源社区技能包。
---

# 10 · Skills 技能包、Plugins 插件与 MCP 一文讲透

::: tip 官方核对：2026-12-18
刷教程时经常看到 **Skills、Plugins、MCP** 三个英文词满天飞，小白看着就头晕。其实把 Codex 当成你招的**全能实习生**，1 分钟就能彻底分清！
:::

![一图分清 Skills、Plugins 与 MCP 区别](/images/svg/skills-plugins-mcp.svg)

## 一、大白话对照表：什么时候用哪一个？

| 名称 | 大白话类比 | 它解决什么问题 | 小白怎么用它 |
| :--- | :--- | :--- | :--- |
| **Skills（技能包）** | **岗位 SOP 操作手册** | 教 Codex 按一整套经过验证的专业步骤干活（比如做杂志级 PPT、做小红书视觉卡片、写合规综述） | 输入框敲 **`/`** 选技能，或直接说“用 XX Skill 帮我做…” |
| **Plugins（插件）** | **官方打包好的工具箱** | 直接赋予 Codex 操作文档、电子表格、演示稿、内置浏览器等现成能力 | 左侧点「插件」一键启用，输入框敲 **`@`** 直接点名调用 |
| **MCP（连接器）** | **跨软件通行证/数据线** | 让 Codex 连上你电脑或云端的第三方软件（如 **Draw.io 画图、Notion、Figma、Playwright 浏览器、飞书**） | 在「设置 → MCP 服务器」配置或让 Codex 协助安装后直接发中文指令 |

---

## 二、最爽的零基础玩法：让 Codex 自己帮你装开源 Skill！

![把 GitHub 链接丢给 Codex 自动安装 Skill 并敲斜杠调用全流程](/images/guides/step-07-skill-slash-install.png)

GitHub 上有大量博主和大神免费开源了做 PPT、画图、排版、剪视频的 **Skill 技能包**。你完全不需要懂怎么下代码、放哪个目录，**直接把 GitHub 仓库链接丢给 Codex，让它自己装！**

直接复制下面这段通用安装指令：

```text
请帮我安装这个开源 Skill：【贴上 GitHub 技能仓库地址，例如 https://github.com/op7418/guizang-ppt-skill】

安装完成后请用大白话告诉我 3 件事：
1. 它最擅长帮我做什么成品？
2. 我电脑上还缺什么依赖需要提前装吗？
3. 接下来我应该用什么指令调用它？
```

安装完成后，你只要在输入框里打一个斜杠 **`/`**，就能看到刚刚装好的技能出现在列表里，选中就能直接开工：

![输入框敲斜杠 / 唤出所有已安装 Skill 列表实拍](/images/mit-ref/skills-02-slash.png)

---

## 三、MCP 跨软件生态与官方内置高频能力

![Codex 通过 MCP 连接 Draw.io、浏览器、Notion 与飞书全景生态图](/images/guides/step-08-mcp-connect-ecosystem.png)

打开桌面 App 左侧的 **「插件 / 技能」**，可以看到官方内置的 PDF、Playwright、Image Gen 等技能卡片，点一下 `+` 号即可启用：

![桌面端插件与技能商店真实界面实拍](/images/mit-ref/skills-01-entry.png)

在对话输入框里打 **`@`**，就能一键调出文档、表格、演示稿、浏览器与电脑控制等已启用插件：

![输入框敲 @ 调出可用插件列表实拍](/images/mit-ref/skills-03-at-plugins.png)

这 4 个对职场和副业最实用：

1. **Documents / Spreadsheets / Presentations**：直接创建和编辑专业文档、表格与演示稿产物。
2. **Playwright / 浏览器控制**：让 Codex 自动打开网页、截取页面、帮你总结长文或做竞品信息收集。
3. **PDF 处理技能**：直接帮你提取 PDF 里的表格和重点摘要，告别手动一行行复制。
4. **Skill Creator（自制技能）**：当你跑通一套非常满意的专属工作流（比如“把客户录音文字转成我的小红书爆款脚本”），甚至可以对 Codex 说：“把我们刚才跑通的这套步骤打包成一个我专属的 Skill”，以后一键复用！

---

## 四、安装社区扩展必看的 3 条安全底线

::: warning 第三方 Skill / MCP 安全提醒
1. **只装知名、开源可见的仓库**：安装前点开 GitHub 链接看一眼 README 介绍和 Star 数，来路不明的压缩包或私发脚本不要随便装。
2. **留意权限申请**：某些 MCP 需要读取你的 Notion / 飞书 / 邮箱 Token，只给它最小必需权限（比如只授权某一个专门的测试空间，别一上来把公司全部机密目录交出去）。
3. **先拿小任务试跑**：装好新技能后，先用一个测试空文件夹跑一遍小例子，确认好用、无报错，再用于正式客户或工作项目。
:::

## 下一步

不仅能手动指挥它干活，你还可以给它定闹钟，让它**每天早上 8 点自动帮你整理热点、每周五自动出周报**：[11 · 定时自动化（Scheduled Tasks）：让 AI 每天定时干活](/playbook/05-scheduled-automation)。
