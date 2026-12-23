# 跨境 Listing 违禁词 + 250B 校验 + 埋词体检 Skill

面向 **Amazon / 独立站 / TikTok Shop** 运营的开源 Agent 业务技能，兼容 **WorkBuddy、Codex、AGY、Claude Code** 等主流桌面 Agent 工具。

> **它是什么？** 这是一个装进 Agent 里直接帮你干活的**技能（Skill）**——不是用来写网页的代码模板。装好后，你直接把 Listing 文案或表格发给 Agent，它会自动调用本地确定性脚本排雷、精确算死 250 UTF-8 字节、核对埋词覆盖率，并直接把改好的 0 违禁词终稿交给你。

## 10 秒导入到你的 Agent（任选一种）

### 方式 A：复制下面这段话直接发给 WorkBuddy / Codex / AGY（推荐）

```text
请从 GitHub 仓库 https://github.com/cwr-1219/codex101 下载 skills/cross-border-listing-checker 整个文件夹（包含 SKILL.md 和 scripts 目录），导入为我的本地技能（Skill）。导入完成后告诉我是否安装成功，并等我发 Listing 文案给你体检。
```

### 方式 B：下载 `.zip` 压缩包手动导入
在 Codex101 站点点击下载 `cross-border-listing-checker.zip`，在 WorkBuddy「专家 · 技能 · 连接器」中上传导入，或解压到 `~/.agents/skills/cross-border-listing-checker/`。

## 导入后怎么用（3 句直接抄的对话指令）

1. **直接贴文案排雷 + 改写**：
   > 用 cross-border-listing-checker 技能检查下面这段亚马逊 Listing 的违禁词、250 字节 Search Terms 和埋词覆盖率，然后直接帮我改写成 0 违禁词、可直接上架的终稿，改完再复检一遍。
2. **只优化后台 Search Terms**：
   > 用 cross-border-listing-checker 帮我把这串 Search Terms 去掉多余标点和重复词根，严格压进 250 UTF-8 字节以内，不要把英文单词截断。
3. **拖入 Excel / TXT 批量核查**：
   > 读取我刚拖进来的新品文案文件和核心词表，用 cross-border-listing-checker 标出所有高危词和未埋关键词，给我一份中文修改清单和最终英文版。

## 目录结构

- `SKILL.md`：标准 Agent 技能执行规范与闭环复检指令
- `scripts/check_listing.mjs`：零依赖确定性体检命令行脚本
- `scripts/listingLexicon.js`：内置 4 大类 75 条高频违禁/敏感词库
- `scripts/listingAnalyzer.js`：词边界违禁词扫描 + UTF-8 250B 计算 + 四区埋词分析引擎
- `examples/sample-listing-danger.json`：高危示例数据（可用作安装后首测）
