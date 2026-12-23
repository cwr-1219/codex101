# 竞品差评挖掘 Skill（cross-border-review-miner）

面向 **Amazon / 独立站 / TikTok Shop** 跨境运营与选品人员的开源 Agent Skill：输入导出的竞品 1~3 星差评 CSV，先通过零依赖 Node.js 脚本完成精确统计防幻觉，再输出包含 **Top 5 差评痛点、中英双语买家原声、反向合规五点卖点优化对比、改款与客服止损建议** 的完整诊断报告。

---

## 目录结构

```text
skills/cross-border-review-miner/
├── SKILL.md                               # 标准 AGY / Codex Skill 规范（含 YAML frontmatter）
├── README.md                              # 本说明文档与快速运行指南
├── scripts/
│   └── analyze_reviews.mjs                # 零依赖 ESM 确定性 CSV 清洗与词频统计脚本
└── examples/
    ├── sample-reviews-1to3star.csv        # 内置演示数据集：三合一磁吸折叠无线充支架（30 条 1~3 星差评）
    └── sample-comparison-report.md        # 基于真实统计输出编写的完整优化前后对比报告
```

---

## 在 Codex / AGY 中安装与调用

### 方式 1：在本仓库内直接调用
将本仓库作为工作区打开后，在对话中直接输入斜杠命令或自然语言指令：

```text
/cross-border-review-miner 请读取 skills/cross-border-review-miner/examples/sample-reviews-1to3star.csv，先运行 analyze_reviews.mjs 获取精确统计，再输出完整差评挖掘与五点卖点优化报告。
```

### 方式 2：复制到全局/其他项目的 Skills 目录独立复用
将整个 `skills/cross-border-review-miner/` 文件夹复制到你的个人或团队 Skills 目录（例如 `~/.agents/skills/cross-border-review-miner/` 或目标项目的 `.agents/skills/cross-border-review-miner/`），即可在任意跨境项目中独立引用。

---

## 快速体验辅助脚本（零外部依赖，Node >= 20）

无需安装任何第三方 npm 包，直接在仓库根目录运行：

```bash
# 查看中文可读统计摘要
node skills/cross-border-review-miner/scripts/analyze_reviews.mjs skills/cross-border-review-miner/examples/sample-reviews-1to3star.csv

# 输出结构化 JSON（供 Agent 消费或二次处理）
node skills/cross-border-review-miner/scripts/analyze_reviews.mjs skills/cross-border-review-miner/examples/sample-reviews-1to3star.csv --json
```

### 作为 ESM 模块导入
```js
import { parseCsv, summarizeReviews } from './skills/cross-border-review-miner/scripts/analyze_reviews.mjs'

const rows = parseCsv(csvText) // 自动剥离 UTF-8 BOM，支持引号内逗号与 "" 转义
const summary = summarizeReviews(rows) // 返回 totalRows, filteredCount, ratingDistribution, variantCounts, topKeywords, reviews
```

---

## 演示样例与闭环联动

- **演示数据集**：`examples/sample-reviews-1to3star.csv`（同步发布于 `docs/public/demos/sample-reviews-1to3star.csv`），包含 30 条真实感极强的「三合一磁吸折叠无线充电支架」1~3 星英文差评（1 星 12 条、2 星 10 条、3 星 8 条）。
- **演示对比报告**：`examples/sample-comparison-report.md` 严格基于 `analyze_reviews.mjs` 实测统计撰写，包含反向生成的合规五点卖点优化前后对比，并已完成「跨境 Listing 违禁词 + 埋词体检台」闭环合规验证。
