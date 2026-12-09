---
title: Debug Log
type: debug-log
project: ThemeVault
updated: 2026-12-10
description: >
  反复调试的 bug 追加记录，优先级与实现事实对齐。只追加，不删除或改写历史。
  AI 在本文件新增或修改任何条目后，必须同步更新 frontmatter 的 updated 字段为当日日期（YYYY-MM-DD）。
---

# Debug Log

> 反复调试的 bug 记录。只追加，不删除历史。
> 格式：`## BUG-NNN: 标题` + 日期/现象/根因/修复/验证限制/教训。NNN 三位递增。
> 字段：`- **日期**：` / `- **现象**：` / `- **根因**：` / `- **修复**：` / `- **验证限制**：` / `- **教训**：`

***

## BUG-003: 工作台 AA 徽标硬编码色，浅色主题卡上对比度仅 1.4:1

- **日期**：2026-12-10
- **现象**：`/impeccable audit` 渲染扫描 1440×1000 线上页面，6620 条告警去重后归为 8 类；其中 215 条 `low-contrast`、189 条 `gray-on-color` 指向海选卡片的 AA 徽标——通过徽标在浅色卡（`#FAF1E9` 晨光、`#f7f7f8` 等）上仅 **1.4:1**，失败徽标 2.1:1，远低于 WCAG AA 的 4.5:1。
- **根因**：`src/components/PaletteGallery.tsx:224` 与 `:301` 用**内联 style** 写死 `#6ee787`（通过）/ `#ff8a80`（失败）。这两个色早于 `--tv-*` 主题变量体系写成，后续接入主题变量时未回补，是全站唯一残留的硬编码前景色——违反本仓 DESIGN.md 的 Source Is The Palette Rule。渲染扫描同时暴露第二类根因：`.pg-sw-label` 用 10px + `opacity: 0.85` 双重削弱，渲染出 6060 个低于 11px 下限的功能文字（承载的正是语义角色名）。
- **修复**：**已修（2026-12-10）**——`src/components/PaletteGallery.tsx` 新增 `inkOn(bg, candidates)`：按「`*-on-dark` → 原色 → `*-fill`」取候选，逐张卡片实测对当前底色的对比度，不达 4.5:1 就顺延，最后退回卡片前景色；徽标色由固定 2 色变为按主题逐卡计算（实测 48 种）。`.pg-sw-label` 由 10px 提到 11px、`opacity` 0.85 → 0.9。**根因一并堵上**：`tools/examples/lint-tokens-app.mjs` 的审计范围从示例页目录扩到工作台外壳（`PaletteGallery.tsx` / `AppSim.tsx` / `App.tsx` / `index.css`，16 → 18 文件），并引入 `DESIGN_CONSTANTS` 设计常量白名单（WCAG 基准黑白、浮层遮罩黑、柜体中性描边、中性占位兜底共 16 个）；白名单逻辑同时接入 `scanLiterals` 与 `analyzeTsx` 强匹配分支。**反向验证**：重新注入原硬编码色 → 门禁立刻报 4 处 FAIL，还原后 PASS。
- **验证限制**：修复后需在 `#001`（夜灯）与 `#002`（晨光）两套品牌主题下分别复测——浅色卡是本缺陷暴露面最大的一侧，只测深色会漏判。实测已覆盖：两套主题下 381 个徽标低于 4.5:1 者 **0 个**（最差 4.53），6060 个标签全 11px，触控目标低于 24px 者 0 个。审计本身已在 390×844 与 1440×1000 两个视口、真实线上产物上完成量测。
- **后续发现（同日）**：复测侧栏视觉权重时暴露同类系统性问题——亮主色作**文字色**不达标（晨光 `#FF6A2B` 作文字仅 2.41:1，影响 29 处；全仓 58 个 light 主题多数同病）。已修：`themeVars()` 新增 `--tv-accent-text`（候选 accent → hover → deep 须对 bg/surface/card 全 ≥4.5、对 surface-2 ≥3:1 大文字线，全不达标退黑白），CSS 29 处 `color: var(--tv-accent)` 切换完毕。教训同源：**门禁此前只查「裸色值」，不查「token 用在错误的对比度场景」**——`var(--tv-accent)` 语法完全合规，语义上却不可读。token 合规 ≠ 对比度合规，两者需要不同的检查。
- **教训**：**「零裸色值」的门禁只覆盖示例页目录**（`tools/examples/lint-tokens-app.mjs` 的审计范围是 `src/components/examples/**` + `src/styles/examples*.css`），顶栏、海选与侧栏不在门禁内——这解释了为何唯一一处硬编码色能长期存活且无人察觉。门禁的覆盖范围本身需要与「界面零裸色值」的承诺对齐；同类风险还有 placeholder 默认色与 `outline: none` 的焦点样式，两者本次实测均未出问题，但同样在门禁之外，现已一并纳入审计范围。

## BUG-002: opencode 家族 camelCase 角色被正则静默丢弃

- **日期**：2026-10-22
- **现象**：审 `scripts/` 性能时顺手对比「同一份 `palette.md` 被三个解析器解出的角色数」，发现 opencode 家族 72 套主题的 `tokens.json` 角色数远小于 `INDEX.tokenCount`——如 amoled 9 vs 28、aura 10 vs 50、orng 10 vs 51、onedarkpro 9 vs 28。其余家族（one-dark-pro 34/34、ayu 41/41）完全一致，说明缺陷只影响一类命名。**无任何报错、无任何门禁变红**，属静默数据丢失。
- **根因**：`scripts/gen_tokens.py` 的 `ROLE_RE` 写成 `(--[a-z0-9-]+)`，只匹配小写与连字符；opencode 原生变量名是 camelCase（`--backgroundElement` / `--backgroundPanel` / `--borderActive` / `--borderSubtle` / `--textMuted` / `--syntaxComment` / `--syntaxFunction` / `--selectedListItemText` 等），大写字母处匹配截断后整行不成立即被跳过。同仓库的 `gen_index.py` / `lint_intake.py` / `gen_family_mapping.py` / `gen_s2b_light.py` 用的都是 `[a-zA-Z0-9-]`，四份正则各自维护、漂移出一条漏网的。
- **修复**：`ROLE_RE` 统一收拢到 `scripts/_tvcommon.py`（`(--[a-zA-Z0-9-]+)`），五个脚本共用同一份；重跑 `python scripts/gen_tokens.py` 后 opencode 72 套 `tokens.json` 角色补齐（+27203/−15 行，全为新增角色），其余 79 个主题 `tokens.json` 逐字节未变。`themes/opencode/aura/palette.md` 三个解析器（gen_tokens / lint_intake / gen_family_mapping）现均为 50 角色，与 INDEX 一致。
- **验证限制**：`.tmp/probe-lintfix.py` 证实 `lint_intake --strict` 修复前后同为 0 error 0 warning——因为 lint 只校验「已被解析到」的角色，漏解析的角色它根本看不见。**门禁全绿并不能证明解析完整**，本次是靠跨解析器角色计数对照才发现。
- **教训**：**同一份数据被多份正则解析时，正则必须单点定义**。多个脚本各抄一份正则，漏字符集是必然结局，且因为没有断言，缺陷会一直静默；引入共享模块比逐个补正则可靠。另：门禁只校验它能看见的东西——「零告警」≠「零丢失」，跨实现的一致性对照（同输入、不同解析器、比输出规模）才是这类漏解析的检测手段。

## BUG-001: 预览色块把 var() 公式值画成透明块

- **日期**：2026-09-14
- **现象**：用户预览 #073/#074 报「彩色排版显示有异常」——「ANSI / 图谱」分区 graph-* 七角色渲染成透明色块 + 长公式文本溢出压住标签（#074 浅色下为看不见的白块）；onepage 的 bg-hover/accent-hover/accent-deep 三个 L1 角色同病（更早即存在）。
- **根因**：这些角色的色板值是 `var(--text-accent)` / `color-mix(... var(...) ...)` CSS 变量公式（palette.md:82-88 源码原文），而预览页没有这些 CSS 变量的定义上下文，浏览器无法把公式解析成颜色；数据侧（阶段 3 分区配置）误把公式角色当可上卡的展示色。
- **修复**：双保险——① 数据侧：graph-* 移出 onepage 卡片分区（提交 `ed933d4`，分区更名「ANSI 备查」）；② 渲染侧：`renderCard` 与对比矩阵通用过滤含 `var(` 的值（提交 `bf0c15c`，显示「—」）。公式角色在 INDEX.json tokens 与 palette.md 中原样保留。
- **验证限制**：预览渲染效果由用户人工复核（项目惯例不做 MCP 浏览器验证）；断言层确认全仓仅 onepage 存在 var( 值。
- **教训**：**公式值不是可渲染颜色**——「所见即数据」要求上卡的值必须是预览页可独立解析的纯色/独立 color-mix/rgba；新增家族分区时先检查角色值形态（含 `var(` 的派生公式只进 tokens），渲染侧再兜底过滤一次。

（此前无记录。）
