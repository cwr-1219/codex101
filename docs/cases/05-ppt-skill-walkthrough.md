---
title: Codex × 开源 PPT Skill：一句话自动装技能做演示稿
description: 演示新手最值得复刻的 Skill 工作流：直接把社区开源 PPT 技能仓库丢给 Codex 自动安装，安装完立刻一句话生成专业级演示文稿。
---

# 17 · Codex × 开源 PPT Skill：一句话自动装技能做演示稿

::: tip 官方核对：2026-12-18
本案例示范的社区开源 Skill 参考自 [guizang-ppt-skill](https://github.com/op7418/guizang-ppt-skill)。第三方 Skill 的具体依赖与输出格式以原仓库 README 为准。
:::

第 13 课我们教了“零依赖直接让 Codex 写单文件 HTML PPT”；而如果你想用**社区大神调教好的高级杂志风 / 视觉设计规范**，最好的方式就是直接装一个 **PPT Skill**！

---

## 第一步：打开开源仓库并把 GitHub 地址丢给 Codex 安装

打开社区开源 PPT Skill 仓库 [op7418/guizang-ppt-skill](https://github.com/op7418/guizang-ppt-skill)，确认 Star 数和 README 说明后，直接复制浏览器地址栏链接：

![GitHub 开源 PPT Skill 真实仓库页标注截图](/images/real/github-ppt-skill-annotated.png)

![零代码自动安装开源 PPT Skill 并敲斜杠调用示意图](/images/guides/step-07-skill-slash-install.png)

新建空文件夹 `codex-works/ppt-skill-demo`，选中工作目录后复制下面这段指令发送：

```text
请帮我安装这个开源 Skill：https://github.com/op7418/guizang-ppt-skill
安装完成后，请用大白话告诉我：
1. 这个 Skill 放在了哪里、需要我额外安装什么依赖吗？
2. 它支持哪些风格或输出格式？
3. 接下来我应该怎么调用它来生成一份演示稿？
```

> **背后发生了什么？** Codex 会自动读取该仓库的 `SKILL.md` 和说明文档，把技能按规范放进你的技能目录里，并把调用方法整理成大白话告诉你：

![发链接让 Codex 自动安装 PPT Skill 实拍](/images/mit-ref/ppt-skill-01-install.png)

![PPT Skill 安装成功后的反馈界面实拍](/images/mit-ref/ppt-skill-02-result.png)

---

## 第二步：先让它“反问你缺什么信息”，再动手生成

安装完毕后，你可以直接输入斜杠 **`/`** 选中刚装好的 PPT Skill，或者在句子里直接点名调用：

```text
请使用刚刚安装的 PPT Skill，根据「普通人如何用 AI 开启副业轻创业」这个主题，生成一份 8 页的分享演示稿。
在正式制作前，先对照这个 Skill 的操作手册，告诉我还缺少哪些关键信息（如受众、风格、页数重点）需要我补充。
```

**为什么一定要加“先反问我还缺什么信息”？**
- 优秀的社区 Skill 里通常预设了多种视觉模板和信息结构；
- 让它先向你弹出选项追问（如风格、受众、页数），你点选确认后，第一版出来的成片质感直接拉满：

![Codex 按 PPT Skill 手册追问受众与风格的交互界面实拍](/images/mit-ref/ppt-skill-03-ask.png)

---

## 第三步：浏览器验收与导出交付

1. 生成后在工作目录双击打开产物 HTML 演示稿（或在 Codex 内置浏览器直接预览）：

![PPT Skill 生成的 HTML 演示稿预览效果实拍](/images/mit-ref/ppt-skill-04-preview.png)
2. 逐页检查标题有没有换行断裂、配图占位是否完整、配色是否前后统一。
3. 需要发给客户或领导时，按 `Ctrl + P`（Mac 按 `Cmd + P`）选择 **另存为 PDF → 横向 → 勾选背景图形** 即可交付。

---

## 验收检查清单 & 避坑提醒

- [ ] 核对 Codex 安装的是你指定的原仓库，没有装错重名仓库。
- [ ] 如果生成过程中提示缺少 Python / Node 依赖，把报错原话粘回对话框让 Codex 告诉你怎么装。
- [ ] **先跑小任务再做大稿**：新装任何第三方 Skill，先用 4~6 页的小主题测通一遍，再拿去做 20 页的正式汇报！

## 下一步

做汇报和卖课除了 PPT，最提气的就是一张**结构清晰的业务流程图或商业架构图**——下一课用 Draw.io MCP 一句话自动画图：[18 · Codex × Draw.io MCP：一句话画高颜值业务流程图](/cases/06-drawio-diagram-mcp)。
