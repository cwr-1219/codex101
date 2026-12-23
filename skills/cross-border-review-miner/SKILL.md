---
name: cross-border-review-miner
description: 跨境电商竞品 1~3 星差评挖掘专家。自动读取并清洗导出的竞品差评 CSV（兼容 Amazon/独立站/TK 常见导出表头），量化聚类 Top 5 核心差评痛点、提取高代表性买家原声（中英双语），并反向推导出高转化且合规的五点卖点（Bullet Points）与产品/运营改进建议。
---

# 跨境电商竞品 1~3 星差评挖掘专家（cross-border-review-miner）

本 Skill 用于面向 Amazon、独立站及 TikTok Shop 运营团队，将导出的竞品 1~3 星差评数据转化为**可核验的量化痛点分布、原汁原味的买家原声（VOC）、痛点反向阻击的合规五点卖点（Bullet Points）**与产品/运营止损方案。

---

## 1. 触发条件

满足以下任一条件时立即启用本 Skill：
1. 用户显式调用 `/cross-border-review-miner` 或指名使用「竞品差评挖掘 Skill」。
2. 用户提供了竞品评论 CSV 文件路径（如卖家精灵、Helium 10、Jungle Scout 或后台导出的评论表）。
3. 用户直接粘贴多条英文或中文 1~3 星差评文本，要求提炼痛点并重写 Listing 五点卖点。

---

## 2. 输入 CSV 字段兼容与过滤规则

执行分析时，优先兼容以下不区分大小写的中英文表头别名：

| 规范字段 | 兼容别名（不区分大小写） | 说明 |
| :--- | :--- | :--- |
| `review_id` | `review_id`, `reviewid`, `id`, `评论ID`, `评论编号` | 缺失时按行号自动生成 `REV-001` |
| `rating` | `rating`, `stars`, `star`, `score`, `评分`, `星级` | 自动过滤 `<= 3` 星评论；若全表无星级字段，需提示用户确认后按全量差评处理 |
| `title` | `title`, `review_title`, `summary`, `标题`, `评论标题` | 评论标题 |
| `body` | `body`, `content`, `review_text`, `comment`, `评论内容`, `正文` | 评论正文 |
| `variant` | `variant`, `style`, `color`, `size`, `型号`, `规格`, `款式` | 用于识别高风险差评集中变体 |
| `date` | `date`, `review_date`, `日期`, `评论日期` | 辅助定位近期质量波动 |
| `helpful_votes` | `helpful_votes`, `helpful`, `votes`, `点赞数`, `有用数` | 用于加权筛选高共鸣代表原声 |

---

## 3. 确定性预处理联动（防幻觉铁律）

在处理 CSV 文件时，**必须先运行配套零依赖脚本获取确定性统计基线**：

```bash
node skills/cross-border-review-miner/scripts/analyze_reviews.mjs <csv_path> --json
```

若只需快速查看中文摘要，可省略 `--json` 参数：

```bash
node skills/cross-border-review-miner/scripts/analyze_reviews.mjs <csv_path>
```

### 防幻觉与事实核验规范
1. **数字严格对齐**：`totalRows`、`filteredCount`、1/2/3 星分布及百分比、各变体计数必须 100% 源自脚本实际输出，严禁目测估算或编造总数。
2. **聚类可追溯**：Top 5 差评痛点的「提及条数」与「占比」必须可逐条追溯到具体的 `reviewId`，所有主痛点计数之和应与口径说明自洽（如说明按主痛点互斥归类或允许单条评论命中多痛点）。
3. **原声逐字保真**：引用买家英文原声时必须逐字忠实于 `title` / `body` 原文，并标注 `[reviewId | X星 | 变体 | helpfulVotes]`，严禁篡改、拼接或捏造不存在的评论。
4. **五点卖点合规自检**：反向生成的英文五点卖点必须主动规避平台高危雷区——**严禁出现** FDA/医疗治疗宣称（如 `FDA approved`、`cure`、`treat`）、第三方品牌商标词（如 `MagSafe`、`iPhone`、`Apple Watch`、`AirPods` 等，须改用 `magnetic-ring compatible phones`、`smartwatch`、`wireless earbuds` 等通用兼容描述）以及绝对化误导词（如 `#1`、`Best Seller`、`100% guarantee`、`lifetime warranty`）。

---

## 4. 严格输出报告结构（必须完整包含以下 5 大板块）

每次输出完整分析报告时，必须严格包含以下 5 个一级板块，不得缺项或省略：

### 一、样本概览与星级分布
- 展示数据来源、总输入条数、有效差评数（`<= 3` 星）、1 / 2 / 3 星条数与占比表格。
- 列出变体（Variant）差评分布及脚本提取的高频问题词根 Top 10~20，点明异常集中的 SKU/颜色/规格。

### 二、Top 5 差评痛点聚类
- 按提及条数从高到低排列 Top 5 痛点，每项必须写明：
  - **痛点名称**
  - **提及次数与占有效差评比例**（列出对应 `review_id` 列表）
  - **涉及星级分布**（如 1 星几条 / 2 星几条 / 3 星几条，体现致命度）
  - **根因拆解**：明确归类属于 `产品设计`、`品控/物料`、`说明书/附件`、`预期管理` 或 `包装物流` 中的哪一类或复合原因。

### 三、代表性买家原声（Voice of Customer）
- 为 Top 5 每个痛点筛选 **2~3 条** `helpfulVotes` 较高且最具代表性的真实买家评论。
- 每条必须包含：**评论标号（`review_id` + 星级 + 变体 + 点赞数）**、**英文原文标题与关键原句**、**准确中文提炼/翻译**。

### 四、反向生成的五点卖点（Bullet Points 优化前后对比）
- 必须以「优化前（常见平庸/踩雷写法） vs 优化后（基于差评痛点反向阻击 + 合规无违禁词写法）」的**逐条对比**形式呈现完整 5 条英文 Bullet Points（附中文策略解析）。
- 每条优化后卖点需精准对应至少 1 个 Top 差评痛点（例如：用工程参数/实测场景重建信任、用前置兼容声明消除误解、用质保与材质升级对冲损耗担忧），并确保 0 违禁词、0 侵权词、高关键词埋词密度。

### 五、产品改款与客服/QA 止损建议
- 给出 **3~5 条** 可直接下发给供应链工厂、包装设计、Listing QA 或客服团队的落地动作（如包装盒内追加红字提示卡、硬件改款参数要求、前台 QA 预埋标准回复话术）。
