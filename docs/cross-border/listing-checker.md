---
title: 跨境 Listing 违禁词 + 埋词体检台
description: 面向亚马逊、独立站与 TK 运营的纯前端在线工具：实时检测 FDA/医疗/侵权/夸张违禁词，精确校验 Search Terms 250 UTF-8 字节与关键词埋词覆盖率。
aside: false
pageClass: c101-tool-page
---

# 跨境 Listing 违禁词 + 埋词体检台

::: tip 隐私与纯前端承诺
本工具 **100% 在你的本地浏览器内存中运行**：零后端服务器、零外部 API、零大模型联网调用。你粘贴的未发布新品标题、卖点文案、核心词表及自定义敏感词**不会离开你的设备**，草稿仅保存在本地浏览器 `localStorage` 中。
:::

<ListingCheckerTool />

---

## 体检规则说明

### 一、内置四大违禁与敏感词库（60+ 条高频规则）

1. **FDA 与医疗宣称（高危红线）**：拦截 `FDA approved`、`cure`、`treat`、`prevent`、`heal`、`antibacterial`、`sterilize`、`clinically proven`、`medical grade`、`pain relief`、`insomnia` 等易触发医疗器械或消杀产品下架审核的表述。
2. **侵权与品牌风险（高危红线）**：拦截 `iPhone`、`iPad`、`AirPods`、`MagSafe`、`Apple Watch`、`Samsung`、`Velcro`、`Kevlar`、`Teflon`、`Lycra`、`dupe`、`replica` 等常见第三方商标与通用化商标陷阱词。
3. **夸张绝对化与误导**：拦截 `#1`、`No.1`、`Best Seller`、`100% guarantee`、`lifetime warranty`、`world's best`、`miracle`、`free shipping` 等平台禁止自行写在静态文案中的绝对化或促销用语。
4. **平台禁限与站外引导**：拦截 `Amazon`、`Prime`、`5 star`、`positive review`、`warranty card`、`WhatsApp`、`WeChat`、`CBD`、`THC` 等易触犯评论政策、站外导流或限售规则的词汇。

> **词边界精度保障**：引擎采用精确词边界匹配，例如 `cure` 会准确命中 `"cure insomnia"`，但**绝不会误伤** `"secure"` 或 `"accurate"`；点击高亮词汇时采用精确索引切片回写，同词多次出现也能精准定点修改。

### 二、为什么 Search Terms 要用 UTF-8 字节数（250B）而不是字符数？

- Amazon 后台 Search Terms 的硬性上限是 **250 字节（UTF-8 Bytes）**，而非 250 个字符：
  - 英文字母、数字与半角空格：每个占 **1 字节**；
  - 德/法/西语等重音字母：通常占 **2 字节**；
  - 中文汉字或全角符号：每个占 **3 字节**；
  - Emoji 表情符号：通常占 **4 字节**。
- 后台 Search Terms 只需用**单个空格**分隔关键词，添加英文逗号 `,` 或重复堆砌同一个词根只会白白浪费宝贵字节。一旦超出 250B，整段搜索词可能被系统判定无效或不被完整索引。

### 三、上下游联动：差评挖卖点 + 体检保合规

写不出高转化又合规的五点卖点？建议先用配套的 [竞品 1~3 星差评挖掘 Skill 演示](/cross-border/review-miner-showcase) 从竞品真实差评中提炼「Top 5 痛点与反向五点卖点」，再把生成的英文文案贴回本页体检台完成违禁词清零与埋词核验！
