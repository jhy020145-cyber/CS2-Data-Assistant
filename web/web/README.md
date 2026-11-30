# CS2 赛后智能复盘 · 项目说明文档

一个纯静态的 CS2（Counter-Strike 2）赛后数据分析站点：把一场比赛拆成「团队赢在哪、每个人做对了什么、下一场练什么」，用可视化图表 + 自动生成的复盘评语呈现。

- 参赛背景：2026 高校创造力大赛 · 数字创意赛道
- 技术形态：HTML5 + TailwindCSS（CDN）+ 原生 JavaScript，零构建、零后端
- 页面数量：3 个静态页（项目介绍 / 5v5 团队分析 / 个人深度分析）

---

## 一、快速开始

### 1. 直接打开

双击 `index.html` 即可浏览。页面不依赖接口请求，数据都在 `js/` 里，`file://` 协议下也能正常渲染。

> 注意：Tailwind 与 Google 字体走 CDN，**首次打开需要联网**。断网时会变成无样式页面（见「常见问题」）。

### 2. 本地起服务（推荐）

```bash
cd web
python -m http.server 8080
# 浏览器打开 http://127.0.0.1:8080/index.html
```

### 3. 部署

整个 `web/` 目录就是产物，直接丢到任意静态托管（Nginx / GitHub Pages / OSS / Vercel）即可，无需 Node 环境与打包步骤。

---

## 二、目录结构

```
web/
├── index.html              项目介绍（背景 / 功能 / 创新点 / 场景与技术）
├── team.html               5v5 团队分析（团队看板 + 十人独立报告）
├── personal.html           个人深度分析（默认展示内置采集报告）
├── logo_04_dark.png        Logo
├── css/
│   ├── base.css            设计系统：主题色、面板、进度条、动效关键帧
│   ├── home.css            首页专属（目录导航、场景行、技术行等）
│   ├── team.css            团队页专属（选手切换、回合走势、胜率环）
│   ├── personal.css        个人页专属（单人上下文、折叠块、雷达/进度条入场）
│   └── mobile.css          三页共用的窄屏兜底
├── js/
│   ├── tailwind-config.js  Tailwind 主题扩展（颜色 / 字体）
│   ├── data.js             演示数据：29 回合比赛 + 10 位选手
│   ├── default-report.js   内置采集报告：单人页默认展示的 match.json
│   ├── render.js           团队页渲染 + 十人数据集导入 + 页面初始化
│   ├── solo.js             单人采集报告的校验与渲染（含三维雷达）
│   ├── home.js             首页目录跳转、右侧内容导航、滚动显现
│   └── effects.js          全站动效：滚动进度、数字滚动、面板显现
└── maps/                   40 张地图缩略图（按地图代号命名，约 19MB）
```

> `maps/` 体积最大。若只做部署优化，可只保留实际用到的地图图片，其余删除不影响功能（找不到图片会自动回退成占位框）。

---

## 三、页面说明

### 3.1 项目介绍（index.html）

面向评委/新用户的单页说明，右侧固定一组章节导航（首页 / 项目背景 / 核心功能 / 创新点 / 场景与技术），随滚动高亮当前章节。

| 区块 | 内容 |
|---|---|
| 首屏 | 主标题、项目一句话定位、四节目录（可点击跳转）、三页预览卡 |
| 01 项目背景 | 普通玩家复盘的五个痛点：只有结果没有过程、千人一面、门槛高、结论留不住、训练接不上 |
| 02 核心功能 | 六大模块：5v5 团队分析、十人独立分析、可视化图表、专属复盘评语、对位对比、经济/道具统计 |
| 03 项目创新点 | 对标王者营地的可视化 UI、十人差异化分析、普通人看得懂的数据、全自动复盘、轻量化静态部署 |
| 04 场景与技术 | 四种使用场景（训练复盘 / 比赛总结 / 个人提升 / 赛季存档）+ 技术实现清单 |

交互：`jumpTo()` 平滑跳转；`[data-reveal]` 元素进入视野后渐显；首屏预览卡跟随指针聚光。

### 3.2 5v5 团队分析（team.html）

| 模块 | 说明 |
|---|---|
| 比赛头图 | 双方队标、队名、比分、半场比分、MVP |
| 回合走势 | 逐回合胜负色块（悬停显示第几回合、谁赢） |
| 比赛信息 | 地图、时长、回合数/总击杀、总伤害 |
| 团队对比 | Rating / ADR / K-D / 爆头率 / 首杀 / 残局 / 道具有效率，双向拉锯条 |
| 胜率环 | 环形图 + 双方胜率、W-L |
| 经济局 | 长枪局 / 强起局 / 经济局三档的回合数与胜场对比 |
| 伤害构成 | 双方伤害来源堆叠条 |
| 道具使用 | 四类道具数量对比 + 每回合颗数 |
| 队伍总结 | 双方各三条文字结论 |
| 十人报告 | A/B 队各 5 人，切换 tab 查看单人完整卡片（基础数据、经济、五维雷达、伤害构成、对位对比、道具、复盘评语） |

导入入口在页面顶部的「数据源 / JSON 导入」栏：选择 `.json` 会重算全部团队汇总并刷新页面（详见第四节）。

### 3.3 个人深度分析（personal.html）

默认**不需要导入**，打开即是 `js/default-report.js` 里那份真实采集报告（de_dust2 · 16 回合 · 13:3）。

| 模块 | 说明 |
|---|---|
| 标题区 | 选手名、KDA、Rating 徽标、查看十人报告入口 |
| 比赛上下文 | 比分、上半/下半/加时比分 |
| 报告卡头部 | 姓名、采集状态、KPR/KAST/多杀/存活率速览、赛场等级、评分环、地图位 |
| 本场基础数据 | K/D/A/K-D 分隔条、四个关键格、装备收益条；「更多指标」折叠（多杀分布、稳定性、零击杀、CV、影响力、APR） |
| 经济与局势 | 平均装备价值、回合节奏、焦灼/宽松胜率条形；「经济分档明细」折叠 |
| 能力雷达 | 三维（输出 / 生存 / 协同），进入视野后从中心生长、点位依次弹出 |
| 武器分档表现 | 各武器档位的回合数、KPR、K/D、胜率与占比条 |
| CT / T 双边对比 | 蓝=CT 自中缝向左、红=T 自中缝向右的镜像拉锯条 |
| 道具配置率 | 闪光/烟雾/燃烧/高爆的库存携带率 |
| 复盘笔记 | 四张卡片：本场亮点 / 关键失误 / 能力短板 / 提升建议（来自报告 `ai.cards`，本地模型生成） |
| 采集范围与限制 | 卡片下方折叠块：来源、帧数、样本量、口径警告、原始警告 |

> 为什么是三维雷达：采集端会输出「输出/生存/协同/经济」四维，但经济维度的基线（0.5–2.0）对本场偏低，容易长期落在 0，故页面只展示前三项，数据仍保留在 JSON 中。

---

## 四、数据来源

站点支持三种数据状态，优先级从高到低：

### 4.1 内置采集报告（个人页默认）

`js/default-report.js`：

```js
var DEFAULT_SOLO_REPORT = { schemaVersion: 3, mode: "solo", meta: {...}, ... };
```

`render.js` 的 `init()` 在个人页首次加载、且尚未导入数据时自动调用 `applySoloReportFile(DEFAULT_SOLO_REPORT, '内置采集报告')`，走的是和手动导入完全相同的校验与渲染流程。

**换一份数据**：用 `csgo_data` 采集器重新导出 `match.json`，把整个对象覆盖进去即可。若选手名/地图/比分变了，记得同步 `personal.html` 里这几处静态文案（避免 JS 执行前闪旧值）：

- `#soloName`、`#soloSubtitle`
- `#soloKdaChip`、`#soloRatingChip`
- `#soloScoreA`、`#soloScoreB`、`#soloContextText`

### 4.2 演示数据（团队页；个人页的兜底）

`js/data.js` 定义了一份 29 回合的示例比赛：

| 变量 | 含义 |
|---|---|
| `MATCH` | 赛事、阶段、地图、时长、半场回合数、MVP id |
| `TEAMS` | 双方队名、缩写、主题色（A 蓝 / B 红）、比分 |
| `TEAM_STATS` | 团队汇总（Rating、ADR、K-D、爆头率、首杀、残局、道具效率、伤害、花费、装备） |
| `TEAM_ECONOMY` | 三档经济的回合数与胜负 |
| `TEAM_UTILITY` | 四类道具总数 |
| `TEAM_SUMMARIES` | 双方各三条文字总结 |
| `ROUNDS` | 逐回合胜负序列（`"A"` / `"B"`） |
| `PLAYERS` | 10 位选手的完整数据（见下） |

选手字段：`id, name, cn, team, role, roleCn, badge, rating, grade, rank, k, d, a, hs, adr, kast, fk, clutch, share, comp{rifle,awp,pistol,util,wall}, money{spend,equip,survive}, util{flash,smoke,molotov,he,eff}, radar[5], vs, duelNote, ai{quote,good,bad,weak,tip}`。

### 4.3 手动导入 JSON

两个页面各有一个「导入 JSON」入口，按钮触发隐藏的 `<input type="file">`，由 `FileReader` 读取后交给 `applyDataset()`，按根节点字段自动分流：

#### A. 十人数据集（团队页 / 个人页均可）

```json
{
  "teams": {
    "A": { "en": "Neon Wolves", "cn": "霓虹狼", "tag": "NW", "color": "#3B82F6", "soft": "#93C5FD", "score": 16 },
    "B": { "en": "Crimson Vipers", "cn": "赤蝰", "tag": "CV", "color": "#FF3B4E", "soft": "#FF8A96", "score": 13 }
  },
  "match": {
    "event": "高校电竞联赛 · 八强赛", "stage": "BO1", "map": "Mirage",
    "duration": "48:12", "halfRounds": 15, "mvp": "frost",
    "score": [16, 13]
  },
  "rounds": ["A", "B", "A"],
  "players": [ /* 必须 10 条，A/B 各 5 人 */ ],
  "economy": {
    "A": [{ "name": "长枪局", "rounds": 15, "wins": 10, "losses": 5 }],
    "B": []
  },
  "teamSummaries": { "A": ["..."], "B": ["..."] }
}
```

校验规则：`players` 必须正好 10 人且 A/B 各 5 人、`id` 不重复；`rounds` 缺失时会用 `match.score` 合成走势。团队汇总（Rating/ADR/K-D 等）由 10 人数据实时重算，保证个人与团队口径一致。

#### B. 单人采集报告（`csgo_data` 导出）

```json
{
  "schemaVersion": 3,
  "mode": "solo",
  "meta": { "map": "de_dust2", "playerName": "智坚强", "status": "complete",
            "roundCount": 16, "metricsVersion": "2.2", "steamid": "...", "startedAt": "...", "endedAt": "..." },
  "groupA": { "score": {}, "rhythm": {}, "tight": {}, "halves": {} },
  "groupB": { "kda": {}, "multi": {}, "kdRatio": 0, "kpr": 0, "hs": 0, "apr": 0 },
  "groupC": { "avgEquip": 0, "equipYield": 0, "economy": [], "survival": 0 },
  "groupD": { "weapons": [], "utility": {}, "consistency": {} },
  "groupE": { "kast": 0, "impact": 0, "radar": [0,0,0,0], "radarLabels": ["输出","生存","协同","经济"] },
  "groupF": { "pir": {}, "grade": {} },
  "rounds": [ { "n": 0, "side": "CT", "kills": 0, "deaths": 0, "survived": true, "won": true, "nades": {} } ],
  "coverage": {}, "sampleSizes": {},
  "ai": { "status": "ok", "model": "Qwen3-1.7B-Q4_K_M",
          "cards": { "highlights": { "text": "..." }, "mistakes": {"text": "..."},
                     "weaknesses": {"text": "..."}, "advice": {"text": "..." } } }
}
```

`js/solo.js` 里的 `validateSoloReport()` 会逐字段校验：`schemaVersion` 必须是 3、`metricsVersion` 必须是 `2.2`、雷达维度与标签数量一致且至少 3 维、回合 `n` 不重复、PIR 分量与等级阈值自洽等。**校验不通过会在右下角 toast 里指出具体字段**（版本不匹配时还会附上采集器的重建命令），不会把脏数据画到页面上。

`ai` 段可选：缺省或 `status !== "ok"` 时，复盘四卡回落到「无对应数据」，抬头文案也切回「报告不含战术事件」。

---

## 五、指标与算法

个人页的核心指标来自采集报告，前端只做归一化与占比来画条；以下口径用于解释页面上的标签。

### 5.1 Rating（PIR v1.0，自定义）

0–2 刻度，1.00 为声明的参考画像，**不是 HLTV / Valve 官方评分**。

| 分量 | 权重 | 参考基线 | 说明 |
|---|---|---|---|
| 每回合击杀 KPR | 0.40 | 0.65 | 个人输出 |
| 每回合助攻 APR | 0.15 | 0.15 | 协同 |
| 存活率 | 0.25 | 0.40 | 生存 |
| 多杀回合占比 | 0.20 | 0.12 | 爆发力 |

`Rating = Σ(权重 × min(观测 / 基线, 2))`；缺失分量不补零，剔除后按已知权重重新归一。最终保留两位小数。

### 5.2 等级（自定义）

按显示的 Rating 匹配：`S ≥ 1.50`、`A ≥ 1.15`、`B ≥ 0.90`、`C ≥ 0.65`、`D ≥ 0`。启发式分段，不是官方段位。

### 5.3 能力雷达

0–100 归一，页面展示三维：

| 维度 | 计算 |
|---|---|
| 输出 | `blend(KPR 归一到 0.30–1.10, 爆头率归一到 15%–55%, 0.7)` |
| 生存 | `blend(存活率归一到 25%–70%, KAST 归一到 55%–85%, 0.6)` |
| 协同 | `blend(APR 归一到 0–0.30, KAST 归一到 55%–85%, 0.6)` |
| 经济（页面不展示） | `装备收益归一到 0.5–2.0` |

其中 `blend(a, b, w) = a × w + b × (1 − w)`；任一必需输入缺失则该维度为 `null`，不补零、不连成完整图形。

### 5.4 其他口径

| 指标 | 定义 |
|---|---|
| KAST（近似） | 有击杀 / 助攻 / 存活 / 回合胜利 的回合占比；缺 Trade 判定，用「回合胜利」替代，可能偏高 |
| 爆头率（近似） | 同回合 `round_killhs / round_kills` 配对求和，不是差分击杀 |
| 装备收益 | 配对回合击杀总数 ÷（装备总值 ÷ 1000），不是 ADR |
| 经济分档 | 装备 ≥ $3,500 全买；≥ $2,000 半买；≥ $1,000 强起；其余经济局 |
| 回合节奏 | 最长连胜 / 最长连败；条形 = 连胜 ÷（连胜 + 连败） |
| 道具配置率 | 该道具在已知回合中的库存存在率，不是投掷次数或效果 |

**报告里没有的字段不补造**：伤害、首杀、Trade、残局这四项 GSI 无法提供，页面对应位置改用已标注的替代指标。

---

## 六、交互与动效

| 动效 | 触发 | 实现 |
|---|---|---|
| 顶部滚动进度条 | 滚动 | `effects.js` 注入 `#scrollProgress`，`requestAnimationFrame` 节流 |
| 数字滚动 | 元素进入视野 | `[data-count-up]`，支持带 `$`/`%`/千分位的多段文本 |
| 面板滚动显现 | 进入视野 | `.auto-reveal` + IntersectionObserver（首页为 `[data-reveal]`） |
| 进度条生长 | 进入视野 | 报告卡加 `.solo-bars` 后，`.bar-fill` 先 `scaleX(0)`，命中后加 `.is-grown` 播放 `grow` |
| 雷达生长 | 进入视野 | `playSoloRadar()` 给 SVG 加 `.is-grown`，图形从圆心 `scale(.12) → 1`，点位延迟 0.78s 起依次弹出 |
| CT/T 拉锯条 | 进入视野 | `.cmp-fill-left/right` + `.play`，中缝向两侧生长并带同色辉光 |
| 复盘浮现 | 进入视野 | `.pf-review` 加 `.rv-in`，标题/引言/四卡分层入场 |
| 卡片微交互 | 悬停 | 边框提亮、轻微上浮、掠光 |
| 地图位流光 | 常驻 | `.map-slot::after` 循环扫光 |

**关闭动效**：地址栏加 `?motion=off`（且系统开启「减少动态效果」）时，数字滚动与入场动画会停用；默认情况下为保证投屏效果，动效强制播放。

---

## 七、设计系统

`js/tailwind-config.js` 扩展了主题色：

| Token | 值 | 用途 |
|---|---|---|
| `base` | `#050609` | 页面底色 |
| `panel` | `#0C0E14` | 面板底色 |
| `card` | `#10131A` | 卡片底色 |
| `line` | `#232733` | 分隔线 |
| `az` | `#3B82F6` / soft `#93C5FD` / deep `#1D4ED8` | 电光蓝：己方 / CT / 主数据 |
| `cr` | `#FF3B4E` / soft `#FF8A96` / deep `#B3122A` | 猩红：对方 / T / 强调 |

字体：正文 `Inter → Noto Sans SC → PingFang SC → 微软雅黑`；数字 `Rajdhani`。中文标题与正文共用 Noto Sans SC，数字单独用等宽感更强的 Rajdhani。

响应式断点沿用 Tailwind：`sm 640` / `md 768` / `lg 1024` / `xl 1280`。三栏报告在 `xl` 生效，窄屏自动堆叠；个人页四格在 `sm` 以下变两列。

---

## 八、常见问题

**打开后没有样式、卡片全白？**
Tailwind 与字体走 CDN，断网或 CDN 被拦截时会退化。解决：联网打开，或把 Tailwind 预编译成一份本地 CSS 替换 `<script src="https://cdn.tailwindcss.com">`。

**导入 JSON 提示失败？**
看右下角 toast 的具体字段。常见原因：`players` 不是 10 人 / A、B 不是各 5 人；单人报告 `schemaVersion` 不是 3 或 `metricsVersion` 不是 `2.2`；雷达维度与标签数量不一致。

**个人页为什么打开就有数据？**
`js/default-report.js` 内置了一份真实采集报告，`init()` 时自动加载。想恢复成纯演示数据，删除该文件与 `personal.html` 里的 `<script src="js/default-report.js">` 即可。

**地图图片不显示？**
`maps/` 里按 `de_xxx.png` 命名；`mapFileName()` 会把 `Mirage`、`dust2` 之类的别名转成 `de_mirage`、`de_dust2`。缺图时自动回退成「地图图片位」占位样式，不报错。

**数据能实时更新吗？**
不能。这是赛后复盘工具，数据由 `csgo_data` 采集器（GSI 监听 → 结算 → 生成 `match.json`）离线产出，页面只负责展示与导入。

---

## 九、二次开发提示

- **加一张地图**：把 `de_xxx.png` 丢进 `maps/`，`mapFileName()` 会自动匹配；别名不全时在 `render.js` 的 `MAP_ALIASES` 里补一行。
- **改主题色**：先改 `tailwind-config.js` 的 `az` / `cr`；再用 `solo.js` 顶部的 `SOLO_AZ` / `SOLO_CR`（雷达、进度条、CT/T 发光）和 `base.css` 里的少量内联色补齐，否则图表会与界面不同色。
- **加一个分析面板**：个人页在 `solo.js` 里 `panel(title, body)` 拼接，插进三列之一即可；进度条用 `meter(value)` 或 `row(label, value, note, amount)`，会自动继承入场动画。
- **改文案口径**：所有「自定义 / 非官方 / 近似」说明集中在 `solo.js` 的 `warningText`、`ratingDetails` 与各面板 `small()` 里，改一处不影响计算。

---

## 十、已知限制

1. 数据依赖 `csgo_data` 采集器，页面本身不采集、不计算原始指标。
2. GSI 拿不到伤害、首杀、Trade、残局，相关结论只能给替代指标。
3. PIR 基线未经大盘校准，跨选手比较仅供参考。
4. 地图图片共 19MB，全部随仓库分发，首屏只按需加载当前地图。
5. 无构建流程，所有 JS 为全局函数，适合小体量站点，不适合继续堆叠大型模块。
