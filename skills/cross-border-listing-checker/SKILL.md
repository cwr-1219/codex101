---
name: cross-border-listing-checker
description: 跨境电商（Amazon / 独立站 / TikTok Shop）英文 Listing 违禁词排查、Search Terms 250 UTF-8 字节精确校验与关键词四区埋词覆盖率体检技能。当用户提供英文商品标题、五点卖点、详情描述、后台 Search Terms 或目标关键词表，要求查违禁词/侵权词/医疗词、压缩 250 字节搜索词、检查埋词覆盖率或直接改写为合规可上架 Listing 时使用本技能。
---

# 跨境 Listing 违禁词 + 250B 校验 + 埋词体检 Skill

本技能用于帮助跨境电商运营与卖家在 Agent 对话中直接完成英文 Listing 的**合规排雷、Search Terms 250 字节精确优化、核心关键词埋词核验与合规改写**。

> **核心定位（严禁跑偏）**：本技能是**纯业务执行技能**。当用户触发本技能时，你必须直接处理用户的商品文案并交付体检报告与合规改写终稿——**严禁把任务变成编写网页、开发工具或搭建前端应用**。

---

## 强制执行纪律（铁律）

1. **禁止靠肉眼数 250 字节或猜测违禁词**：
   - 必须先运行随附零依赖脚本 `scripts/check_listing.mjs` 完成确定性扫描（内置 4 大类 75 条高频违禁/敏感词库 + 精确词边界 + UTF-8 字节计算 + 四区埋词匹配）。
2. **禁止误伤合法单词**：
   - 遵循脚本的词边界结果（例如 `cure` 命中 `"cure insomnia"`，但绝不误伤 `"secure"` 或 `"accurate"`）。
3. **严禁凭空编造用户未提供的字段**：
   - 若用户只发了部分字段（例如只发了五点卖点，没有发 Title、Description、Search Terms 或目标关键词表），第 1 步传给脚本的 JSON 中未提供字段**必须留空字符串 `""`**，第 3 步首轮体检中对未提供项**如实标注「未提供，跳过首轮检测」**——**绝对禁止**自行假设或编造一段“示例踩雷 Search Terms / 示例关键词表”来凑首轮报错数字。
   - 在第 4 步输出合规终稿时，可以主动为用户**附赠补全**缺失的合规 Title 与 Search Terms（≤250B），并明确标明「附赠补全项」，再随完整终稿一起送入第 5 步二次复检。
4. **强制二次复检闭环**：
   - 若用户需要你直接改写 Listing（或优化 Search Terms / 补齐未埋关键词），改写完成后**必须把新文案再次送入 `scripts/check_listing.mjs` 复检**，确认 `overallRisk.totalHits === 0` 且 `searchTerms.bytes <= 250` 后再交付；如用户主动要求保留某特定词（如已获授权的品牌词），须在报告中明确标注原因。
5. **隐私与零联网原则**：
   - 脚本 100% 本地运行，不调用外部接口、不上传用户未发布新品文案。

---

## 标准执行步骤（5 步闭环）

### 第 1 步：解析用户输入并整理为标准四区结构
用户可能以任意形式提供素材：
- 直接在对话里粘贴整段英文 Listing + 关键词表；
- 拖入 `.txt` / `.md` / `.json` / `.csv` / `.xlsx` 等本地文件；
- 仅提供其中某一部分（例如只发了 Search Terms，或只发了 Title + 五点）。

请将用户内容准确提取为如下 JSON 结构（缺省字段留空字符串 `""`），写入临时文件（如 `./tmp-listing-input.json`，完成后删除）或通过 `--stdin` 传给脚本：

```json
{
  "platform": "amazon",
  "fields": {
    "title": "...",
    "bullets": "...",
    "description": "...",
    "searchTerms": "..."
  },
  "keywords": "keyword 1\nkeyword 2",
  "customStopWords": ""
}
```

- 平台选择规则：默认 `amazon`（250B 严格）；若用户说明用于独立站填 `shopify`，用于 TikTok Shop 填 `tiktok`。
- 若用户额外指定了类目避嫌词/品牌词，写入 `customStopWords`。

### 第 2 步：运行确定性体检脚本（首轮扫描）
在技能目录或项目目录下执行：

```bash
node <skill-dir>/scripts/check_listing.mjs --input ./tmp-listing-input.json --json
```

或直接通过管道传入：

```bash
node <skill-dir>/scripts/check_listing.mjs --stdin --json < ./tmp-listing-input.json
```

若只需快速查看中文 Markdown 诊断报告，去掉 `--json` 即可：

```bash
node <skill-dir>/scripts/check_listing.mjs --input ./tmp-listing-input.json
```

### 第 3 步：输出清晰、可执行的首轮体检结论
基于脚本返回的确定性数据，按以下 4 块向用户汇报（简洁直观，不堆砌废话；**用户未提供的字段直接写「未提供」即可，严禁编造基线报错**）：
1. **综合风险评级**：总命中数（高危 X / 警告 Y），是否可直接上架；
2. **违禁词与敏感词明细**：逐条列出命中的词、所在位置（Title / 五点 / 详情 / Search Terms）、风险分类（FDA 医疗 / 侵权品牌 / 夸张绝对化 / 站外与评论红线）及中文修改建议；
3. **Search Terms 250 UTF-8 字节诊断**：若用户提供了 Search Terms，汇报精确字节数、是否超限、多余标点与重复词及截断建议；若未提供，直接标注「未提供，将在终稿附赠一份 ≤250B 合规 Search Terms」；
4. **关键词埋词覆盖率**：若用户提供了目标关键词表，汇报总覆盖率、Title 命中率与未埋词清单；若未提供，直接标注「未提供词表，跳过首轮埋词率统计」。

### 第 4 步：直接产出「0 违禁词 + ≤250B + 高埋词」合规改写终稿
只要用户没有明确说“只查不改”，**主动一步到位帮用户改好可直接复制上架的英文终稿**：
- 替换/删除全部高危与警告敏感词（如 `MagSafe` → `magnetic alignment`、`iPhone` → `magnetic-ring smartphones`、`FDA approved` / `cure insomnia` → 合规物理特性与舒适体验表述）；
- 将未埋入的核心关键词自然融入 Title、Bullet Points 或优化后的 Search Terms；
- 确保 Search Terms 仅用单个半角空格分隔、无多余逗号、无重复词根、总字节严格 ≤ 250 UTF-8 bytes（优先利用到 210~248 bytes 提高词池利用率）。

### 第 5 步：二次复检脚本验证（必做）
将第 4 步改写后的完整文案再次传入 `scripts/check_listing.mjs --json` 运行校验：
- 若仍命中任何违禁词或 Search Terms 超过 250 字节，继续修正并重跑，直到验证通过；
- 在最终回复中附上复检数据摘要（例如：`✅ 复检通过：0 违禁词 · Search Terms 218 / 250 bytes · 关键词覆盖率 100%`），并清理临时文件。

---

## 快速验证命令（使用内置示例）

```bash
node <skill-dir>/scripts/check_listing.mjs --input <skill-dir>/examples/sample-listing-danger.json
```

预期可准确扫出 20 处敏感词（高危 15 / 警告 5）、识别 Search Terms `265 / 250 B` 超限并给出 `167 B` 优化版本，同时列出 3 个未埋入的核心关键词。
