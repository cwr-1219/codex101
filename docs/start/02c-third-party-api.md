---
title: 连接第三方 API 完整图文配置指南
description: 不想每月固定花 $20 包月？手把手教你挑选靠谱第三方中转 API、定位并填写 ~/.codex/config.toml、配置环境变量与设置消费上限防刷爆。
---

# 04 · 连接第三方 API 完整图文配置指南

::: tip 官方核对：2026-12-18
如果你已经开通了 ChatGPT Plus 订阅，**可以直接跳过本课**，进入 [桌面 App 全景深度拆解](/start/03-interface-5-buttons)。本课专为**低频使用、想按量充 $5 慢慢用、或已有第三方 API Key** 的朋友准备。
:::

## 一、什么时候用第三方 API，什么时候选 Plus？

| 你的真实使用习惯 | 更划算的选择 | 原因 |
| :--- | :--- | :--- |
| 每周都要做 2~3 个 PPT / 落地页 / 笔记整理 | **直接买 Plus（$20/月）** | 综合成本更低、零配置、不操心单次长对话扣爆 |
| 一个月偶尔才用 1~2 次，或者想先花 ¥30 体验 | **连接第三方 API（按量扣费）** | 不用每月交固定月费，用多少扣多少 |

---

## 二、挑选第三方 API 服务商的 4 条避坑硬标准

市面上中转 API 鱼龙混杂，选之前务必核对这 4 点：
1. **必须支持 `Responses API` 协议（最新 Codex 必需）**：老旧只支持 chat/completions 的中转站连上 Codex 会直接报错。
2. **先充最小金额试水（如 $2~$5）**：切忌一上来充几百上千元，先测 3 天速度、稳定性和模型回复智商。
3. **支持在后台设置「消费额度上限 / Key 限额」**：防止误操作把整张余额一次烧干。
4. **隐私边界清晰**：第三方中转会经过服务商网关，只用来做公开作品、个人主页、日常学习，**绝不上传公司机密财务表、身份证号或未脱敏客户数据**。

---

## 三、3 步完成 `config.toml` 配置（Windows / macOS 通用）

![连接第三方 API 完整配置图解（config.toml 与防刷爆核对）](/images/guides/step-16-third-party-api-config.png)

### 第 1 步：找到配置文件 `config.toml`
你可以直接打开 Codex 桌面端 → 左下角头像 →「设置」→「配置」查看；或者在电脑文件夹直接打开：
- **Windows**：`C:\Users\你的电脑用户名\.codex\config.toml`（如果 `.codex` 文件夹还不存在，手动新建即可）
- **macOS**：`~/.codex/config.toml`（在访达按 `Cmd + Shift + .` 可显示隐藏文件夹）

### 第 2 步：填入服务商地址与模型配置
用记事本打开 `config.toml`，参考下方模板填入你服务商提供的 **Base URL** 和 **模型名**（具体模型名称以你服务商文档为准）：

```toml
# 告诉 Codex 默认使用下面自定义的第三方提供方
model_provider = "my_provider"
model = "gpt-5.4"

[model_providers.my_provider]
name = "MyAPI"
# 替换为你的第三方服务商提供的接口地址（通常以 /v1 结尾）
base_url = "https://你的服务商域名/v1"
# 告诉 Codex 去系统环境变量里读取 API Key（比明文写密钥更安全）
env_key = "MY_CODEX_API_KEY"
wire_api = "responses"
```

### 第 3 步：设置 API Key 环境变量并重启软件

把服务商后台生成的 `sk-xxxxxxxx` 密钥写进系统环境变量（注意替换成你自己的真实 Key）：

- **Windows（在 PowerShell 执行下面这行命令后重启 Codex）**：
  ```powershell
  [Environment]::SetEnvironmentVariable("MY_CODEX_API_KEY", "sk-替换成你的真实Key", "User")
  ```
- **macOS（在终端执行下面这行后重启 Codex）**：
  ```bash
  echo 'export MY_CODEX_API_KEY="sk-替换成你的真实Key"' >> ~/.zshrc && source ~/.zshrc
  ```

---

## 四、30 秒验收连通 & 按量付费省钱铁律

1. **连通验收**：彻底关闭并重新打开 Codex 桌面 App，新建一个对话发一句 `请用一句话回复：API 连通测试成功`。只要正常流式吐字，并且服务商后台消费日志里多了一条记录，就 100% 配置成功！
2. **按量付费省钱 2 条铁律**：
   - **聊满 10~15 轮务必新开对话**：按量模式下每发一句都会把历史记录重新计费一遍，开新对话直接省 70% 费用；
   - **把改文案、调字号的小活切成中/低思考强度**，只有从零建复杂网页或算账工具时再切高强度。

## 下一步

账号与额度彻底就绪！现在正式进入桌面工作台全景精讲（5 张高清实景图带你认全每一个功能区）：[05 · 桌面 App 全景深度拆解（图解版）](/start/03-interface-5-buttons)。
