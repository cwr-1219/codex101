---
title: Codex 桌面 App 下载、安装与首次登录
description: 纯小白版 Windows / macOS Codex 桌面端完整下载安装步骤、首次登录验证、英文工作目录绑定，以及 6 大高频启动与登录报错 10 秒排查。
---

# 02 · Codex 桌面 App 下载、安装与首次登录

::: tip 官方核对：2026-12-18
官方下载地址：[https://openai.com/codex/](https://openai.com/codex/)。如果你还没搞定 ChatGPT Plus 订阅或想按量接第三方 API，装完本课软件后直接接着看下一课 [订阅 ChatGPT Plus / Pro 保姆级全攻略](/start/02b-subscribe-plus)。
:::

![零门槛装上 Codex 3 步流程图](/images/svg/install-flow.svg)

## 一、从官网下载对应系统的桌面客户端

打开 [openai.com/codex](https://openai.com/codex/)（或 [OpenAI 桌面 App 官方文档](https://learn.chatgpt.com/docs/app)），页面会提供 Windows、macOS 与 Linux 官方下载入口：

![Codex 官方中文下载入口页](/images/ref/chatgpt-codex-get-started-clean.png)

### Windows 用户（Windows 10 / 11）

![Windows 官方下载入口界面](/images/mit-ref/install-02.png)

1. 点击页面上的 Windows 下载按钮，下载完成后双击运行安装程序，按提示完成安装：

![Windows 安装程序界面](/images/mit-ref/install-03.png)

2. 如果点击后遇到**微软商店打不开、白屏或一直卡在「正在获取」**，可以用下面这个官方离线解析法绕开微软商店客户端（安装包仍来自微软官方服务器）：
   - 打开 `https://store.rg-adguard.net/`，左侧选 `ProductId`，输入 Codex 产品 ID：`9PLM9XGG6VKS`，右侧选 `RP`，点对勾解析；
   - 在结果中找到包含 `OpenAI.Codex` 且为 `x64` 架构的最新 `.msix` / `.msixbundle` 安装包下载；
   - 下载后双击安装；若双击报错，在安装包目录打开 PowerShell 执行：
     ```powershell
     Add-AppxPackage -Path ".\Codex.msix"
     ```

### macOS 用户（MacBook / iMac / Mac mini）

![macOS 官方下载入口界面](/images/mit-ref/install-01.png)

1. 先确认芯片：点屏幕左上角 **苹果图标  → 关于本机**（M1~M4 选 **Apple Silicon**，旧款选 **Intel**）。
2. 点击 **「Download for macOS」** 下载 `.dmg` 安装包并双击打开，**把图标拖进「Applications（应用程序）」文件夹**再运行。

### Linux 用户（预览版）

![Linux 官方安装说明入口](/images/mit-ref/install-04.png)

支持 Ubuntu 24.04/26.04 LTS、Debian 13、Fedora 43/44 与 Arch Linux（提供 `.deb` / `.rpm` 官方包）。

---

## 二、首次登录与建好专属工作目录

打开桌面端后，点击登录会跳转到默认浏览器完成 ChatGPT 账号授权，授权完成后自动跳回桌面客户端。

登录成功第一件事——在电脑建一个专属的纯英文总文件夹 **`codex-works`** 并绑定进项目：

![新建纯英文工作目录并绑定 Codex 实景三步图](/images/guides/step-01-select-folder.png)

### 首次登录后的 3 项必做“上线前体检”
1. **切到简体中文界面**：点击左下角头像 →「设置」→「常规」→「语言」选择 **简体中文**。
2. **发一句中文测试连通**：新建对话发 `你好，请用一句大白话告诉我你已就绪`，3 秒内正常回复即代表环境彻底打通。
3. **检查剩余额度位置**：点击左下角头像 →「使用情况和计费」，随时掌握可用额度。

---

## 三、6 大高频登录与启动报错 10 秒排查表

| 你看到的现象 | 90% 的真实原因 | 10 秒解决法 |
| :--- | :--- | :--- |
| 打开客户端一直白屏/转圈 | 网络工具没开系统级代理，桌面 App 没走通道 | 开启网络工具的 **TUN 模式 / 全局系统代理** 后彻底退出重启 App |
| 浏览器点完登录，桌面端没跳回去 | 默认浏览器拦截了本地回调弹窗 | 将 Chrome 或 Edge 设为系统默认浏览器，重新点登录并允许打开客户端 |
| 提示地区不支持（Unsupported region） | 当前节点落在了受限地区（如香港） | 切换至美、日、新、台等支持地区的稳定节点后刷新 |
| 界面全是英文找不到切换 | 部分版本默认跟随系统区域 | 先去「设置 → 常规 → 语言」选简体中文；即便不切，直接打中文它也全程用中文干活 |
| 创建文件报错找不到路径 | 文件夹路径含中文、空格或 OneDrive 云同步锁 | 把工作目录移到 `D:\codex-works\demo1` 这类纯英文短路径 |
| 提示无可用权限或需升级套餐 | 免费账号未开通 Plus / 未配置 API | 直接进入下一课搞定订阅或第三方 API |

## 下一步

软件已经装好，接下来彻底解决新手最大的拦路虎——怎么最稳妥地订阅开通 Plus：[03 · 订阅 ChatGPT Plus / Pro 保姆级全攻略](/start/02b-subscribe-plus)。
