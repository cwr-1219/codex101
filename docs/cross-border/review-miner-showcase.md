---
title: 竞品 1~3 星差评挖掘 Skill 实战与报告演示
description: 面向非程序员跨境运营的开源 Agent Skill 实战指南：自动解析竞品差评 CSV，零幻觉统计 Top 5 痛点、买家原声与反向合规五点卖点。
---

# 竞品 1~3 星差评挖掘 Skill 实战与报告演示

「**竞品差评挖掘 Skill（`cross-border-review-miner`）**」是与 `cross-border-listing-checker` 相互独立的纯业务执行技能。装进 **WorkBuddy / Codex / AGY** 后，只要把从插件或平台导出的竞品 **1~3 星差评 CSV 表格**拖进对话框，它就会先调用本地确定性脚本精确统计样本与星级分布，再为你直接输出结构化的 **Top 5 差评痛点、中英双语买家原声、反向五点卖点对比** 与 **产品改款止损清单**。

<SkillInstallCard skill-id="cross-border-review-miner" />

---

## 一、示例数据集与手动运行说明

### 1. 仓库定位与下载体验数据

- **Skill 目录路径**：`skills/cross-border-review-miner/`
  - 核心规范：`skills/cross-border-review-miner/SKILL.md`
  - 确定性统计脚本：`skills/cross-border-review-miner/scripts/analyze_reviews.mjs`
  - 示例数据集：`skills/cross-border-review-miner/examples/sample-reviews-1to3star.csv`
  - 完整对比报告：`skills/cross-border-review-miner/examples/sample-comparison-report.md`
- **在线下载示例 CSV（开箱体验）**：[下载示例 CSV 数据集（sample-reviews-1to3star.csv，含 30 条 1~3 星真实感差评）](/demos/sample-reviews-1to3star.csv)

### 2. 在 Codex / AGY 中启用本 Skill

- **方式 A（在本仓库内直接使用）**：用 Codex / AGY 打开本项目根目录，直接发送下方提示词即可触发。
- **方式 B（复制到你自己的跨境工作区）**：把整个 `skills/cross-border-review-miner/` 文件夹复制到你本地项目的 `.agents/skills/cross-border-review-miner/` 或个人全局 Skills 目录 `~/.agents/skills/cross-border-review-miner/`，即可在任意新项目中随时调用。

### 3. 一键复制调用 Prompt

把下面这段话直接发给 Codex / AGY（可把示例 CSV 路径换成你自己的差评表格路径）：

```text
/cross-border-review-miner 请读取 skills/cross-border-review-miner/examples/sample-reviews-1to3star.csv，先运行 scripts/analyze_reviews.mjs 获取精确统计结果，再严格按五板块结构输出：1) 样本与星级分布；2) Top 5 差评痛点聚类；3) 代表性中英买家原声；4) 优化前后对比的合规五点卖点（避开 MagSafe/iPhone/#1 等违禁词）；5) 产品改款与客服止损建议。
```

> **防幻觉核心机制**：Skill 内部约定必须先执行 `node skills/cross-border-review-miner/scripts/analyze_reviews.mjs <csv_path> --json`，所有总条数、1/2/3 星占比与变体计数均由零依赖 Node 脚本精确算出，杜绝模型目测数错或编造原声。

---

## 二、真实运行效果拆解（30 条差评完整对比演示）

以下所有统计数据、痛点占比、原声引文与五点优化对比，均 100% 来自 `skills/cross-border-review-miner/examples/sample-comparison-report.md` 对 **「三合一磁吸折叠无线充电支架（3-in-1 Magnetic Wireless Charging Stand）」** 30 条 1~3 星差评的实测跑出结果：

### 1. 样本概览与星级分布

| 指标维度 | 细分项 | 数量 | 占比 / 说明 |
| :--- | :--- | :---: | :--- |
| **样本总量** | 总输入行数 (`totalRows`) | **30** | 完整通过 RFC-4180 CSV 解析 |
| **有效差评** | 1~3 星差评 (`filteredCount`) | **30** | 100.0% 纳入痛点聚类 |
| **星级分布** | 1 星评论（致命硬伤/退货重灾区） | **12** | **40.0%** |
| | 2 星评论（体验落差/明显短板） | **10** | **33.3%** |
| | 3 星评论（局部抱怨/可改款挽回） | **8** | **26.7%** |
| **变体分布** | `Matte Black` | **12** | 40.0%（高频集中在滑落与发烫） |
| | `Space Gray` | **10** | 33.3% |
| | `Arctic White` | **8** | 26.7% |

### 2. Top 5 核心差评痛点聚类（30 条 100% 互斥归口）

| 排名 | Top 5 差评痛点 | 提及条数 / 占比 | 涉及星级分布 | 对应 `review_id` | 根因归类 |
| :---: | :--- | :---: | :--- | :--- | :--- |
| **1** | **磁吸力不足，戴保护壳或震动/轻触易滑落断充** | **9 条 (30.0%)** | 1★×4 · 2★×3 · 3★×2 | `R101`–`R109` | 产品设计 + 预期管理 |
| **2** | **三台同充严重发烫，引发保护性断充且手表端极慢** | **7 条 (23.3%)** | 1★×3 · 2★×3 · 3★×1 | `R110`–`R116` | 产品设计（散热架构） |
| **3** | **未附带 20W+ PD 快充头且告知不清，插普通 USB 口频繁重启** | **6 条 (20.0%)** | 1★×3 · 2★×2 · 3★×1 | `R117`–`R122` | 说明书 / 包装预期管理 |
| **4** | **折叠铰链转轴用 3~4 周后松垂塌头，无法承托手机重量** | **5 条 (16.7%)** | 1★×2 · 2★×1 · 3★×2 | `R123`–`R127` | 品控 / 结构物料 |
| **5** | **状态指示灯夜间过亮刺眼且无开关，影响卧室睡眠** | **3 条 (10.0%)** | 1★×0 · 2★×1 · 3★×2 | `R128`–`R130` | 人机细节设计 |

### 3. 高点赞代表性买家原声（VOC 节选）

- **痛点 1 · [`R101` | 1★ | Matte Black | 42 人觉得有用]**：  
  *"Magnet is way too weak, phone slid right off"* — "Put my phone on the stand with a slim TPU case and it slid straight onto my wooden desk overnight. The magnet barely holds unless the phone is completely naked, which makes the stand useless for daily use."  
  > **中文提炼**：戴超薄 TPU 手机壳放上一夜直接滑落砸到桌面，裸机勉强吸住，日常根本无法带壳使用。
- **痛点 2 · [`R110` | 1★ | Matte Black | 39 人觉得有用]**：  
  *"Gets dangerously hot charging all three devices"* — "When I place my phone, smartwatch, and earbuds on it together, the back pad gets alarmingly hot to the touch and my phone actually paused charging due to overheating."  
  > **中文提炼**：同时充手机、手表与耳机时背板烫手，手机直接触发过热保护暂停充电。
- **痛点 3 · [`R117` | 1★ | Space Gray | 46 人觉得有用]**：  
  *"No wall adapter included, dead out of the box"* — "Opened the box only to find a USB-C cable with no power brick. Plugged it into my laptop USB port and my old 5W cube and it kept blinking and refused to charge anything."  
  > **中文提炼**：开箱发现只有一根线没有充电头，插电脑 USB 口和旧 5W 充电头后指示灯狂闪完全不工作。
- **痛点 4 · [`R123` | 1★ | Matte Black | 36 人觉得有用]**：  
  *"Folding hinge snapped loose after three weeks"* — "The folding neck felt stiff on day one, then by week three the hinge lost all friction and flops flat under the phone weight. Total waste of money."  
  > **中文提炼**：第一天转轴还很紧，第三周阻尼完全失效，在手机重量下直接瘫平。
- **痛点 5 · [`R128` | 2★ | Arctic White | 20 人觉得有用]**：  
  *"LED indicator light is blinding at night"* — "Why is the blue status LED as bright as a flashlight? In a dark bedroom it lights up the whole ceiling, and there is no button to turn the indicator off."  
  > **中文提炼**：蓝色指示灯在全黑卧室里亮得像手电筒照亮天花板，且没有关闭按钮。

---

## 三、反向生成的五点卖点（优化前后对比）

Skill 会将上述 5 大痛点逐条转化为**阻击差评 + 规避违禁词**的英文 Bullet Points：

### Bullet 1：对冲痛点 1（磁吸力弱 + 戴壳滑落）
- **优化前（平庸且侵权踩雷）**：  
  `STRONG MAGNETIC HOLD: Compatible with iPhone MagSafe, N52 magnets snap your phone securely in place for effortless wireless charging.`
- **优化后（痛点反向阻击 + 合规）**：  
  `UPGRADED DUAL-RING MAGNETIC GRIP & INCLUDED METAL RING: Engineered with a reinforced circular magnet array and anti-slip silicone pad to hold magnetic-ring compatible smartphones securely during taps or vibration—plus an included adhesive metal alignment ring in the box for standard non-magnetic cases.`

### Bullet 2：对冲痛点 2（三设备同充发烫 + 手表慢充）
- **优化前（多处商标 + `#1` 违禁词）**：  
  `3-IN-1 FAST CHARGING STATION: Charge your iPhone, Apple Watch, and AirPods all at once at #1 blazing speed without messy cables.`
- **优化后（散热控温 + 合规）**：  
  `VENTILATED 3-DEVICE SIMULTANEOUS CHARGING: Independent copper coils with rear heat-dissipation vents and smart thermal control power your phone, smartwatch, and wireless earbuds simultaneously while helping keep overnight operating temperatures comfortable and watch charging steady.`

### Bullet 3：对冲痛点 3（未配 20W+ 适配器导致误以为坏了）
- **优化前（隐瞒供电门槛导致 20% 假故障差评）**：  
  `TRAVEL-READY USB-C DESIGN: Compact charging stand with USB-C cable included, works anywhere at home, office, or hotel.`
- **优化后（前置明示 + 拦截伪故障退货）**：  
  `CLEAR 20W+ PD POWER REQUIREMENT (ADAPTER NOT INCLUDED): Includes a 5ft braided USB-C to USB-C cable; requires a 20W or higher PD wall adapter (sold separately) for stable 3-device output—avoid low-power 5W cubes or standard computer USB ports to avoid intermittent disconnects.`

### Bullet 4：对冲痛点 4（折叠铰链松垂塌头）
- **优化前（空洞描述便携）**：  
  `FOLDABLE & PORTABLE STAND: Folds flat in seconds to fit in any pocket or travel bag for hands-free viewing anywhere.`
- **优化后（材质与寿命背书）**：  
  `METAL DUAL-HINGE TESTED FOR DURABLE TILT SUPPORT: Built with precision aluminum-alloy friction hinges tested across repeated folding cycles to hold heavier phones firmly in portrait or landscape viewing angles without drooping over time.`

### Bullet 5：对冲痛点 5（夜间 LED 指示灯刺眼）+ 售后预期兜底
- **优化前（含 `lifetime warranty` 与 `money back guarantee` 违禁词）**：  
  `SLEEP-FRIENDLY LED & LIFETIME WARRANTY: Smart indicator shows charging status, backed by our 100% money back guarantee.`
- **优化后（物理熄灯开关 + 合规有限质保）**：  
  `TOUCH-OFF NIGHT MODE LED FOR DARK BEDROOMS: Features a subtle status indicator with a dedicated touch switch to turn the light completely off at bedtime, backed by an 18-month limited warranty and responsive customer support.`

---

## 四、闭环联动验证：送入「Listing 体检台」复检结果

将上面优化后的 5 条英文 Bullet Points 送入本站点内置的 [跨境 Listing 违禁词 + 埋词体检台](/cross-border/listing-checker) 实测验证：

| 校验维度 | 优化前（旧版/竞品常见写法） | 优化后（差评反向重构版） |
| :--- | :--- | :--- |
| **高危违禁词 / 敏感词** | 命中 **8 处**（覆盖 7 个违禁词条：`iPhone`×2、`MagSafe`、`Apple Watch`、`AirPods`、`#1`、`lifetime warranty`、`money back guarantee`） | **0 处命中**（FDA/医疗、商标侵权、夸张绝对化、平台禁限词全部清零） |
| **核心痛点场景词覆盖** | 仅覆盖基础泛词，缺少散热、20W PD、引磁环、折叠耐用与关灯夜用长尾词 | 精准自然埋入 `magnetic ring`、`wireless earbuds`、`smartwatch`、`20W PD wall adapter`、`foldable`、`hinges`、`night mode LED` 等高意图长尾词 |
| **退货与差评预期管理** | 过度承诺导致收货落差与 1 星差评反噬 | 提前劝退低功率插头与厚壳误买人群，同时给出开箱提示卡与改款抓手 |

👉 **立即联动体验**：点击前往 [跨境 Listing 违禁词 + 埋词体检台](/cross-border/listing-checker)，点击工具栏「填入合规优化样例」或「填入高危示例 Listing（一键看标红）」亲自体验一键替换与 250B 精简效果；或返回 [跨境 AI 工具库系列总览](/cross-border/) 查看后续方案 1 / 3 / 4 的演进蓝图。
