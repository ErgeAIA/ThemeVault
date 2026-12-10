# 更新日志

本项目所有值得注意的变更都记录在此文件中。

本项目**无 release 产物**，变更按日期分隔，像日记一样记录一天的变更。分类习惯参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.0.0/)，不使用 SemVer 版本号。

## [Unreleased]

### 新增
- 浏览器验收接入 CI：`verify-app.mjs` 支持 Linux/macOS 浏览器路径，CI 自动加 `--no-sandbox`；deploy workflow 在 build 后执行，覆盖默认主题、卡片语义、下拉、Tab、焦点等 56 项
- 编号稳定性测试：验证「已有编号永不变、新增 max+1、空洞不复用、一次性重排可复现」
- 演示界面 59 个静态按钮补 `tabIndex={-1}`：保留视觉、移出 Tab 序，`INV-7` 要求零个可聚焦但无行为的按钮
- **性质测试与不变量守卫**（`pnpm test`）：`tools/tests/property.mjs` 对纯颜色函数做可复现随机性质测试，并对 **151 套主题 × 4 个表面**穷举验证 accent 文字可读性、卡片前景、配色来源；`tools/tests/invariants.mjs` 固化 32 条源码/数据/样式不变量；`tools/tests/mutation-smoke.mjs` 注入 5 类历史 bug 验证守卫非空转。CI 在 build 前执行，任一失败阻断发布
- 抽取 `src/data/color.ts`（对比度、前景选择、可读档位策略）供组件与测试共用，测试跑生产代码而非复制实现；顺带支持 3 位 hex（`#FFF`）解析

### 修复
- 概览「主题总数」由写死的 152 改为取 `allThemes.length`（151），与海选页口径一致，主题增删后会跟随；其余三项统计仍为演示数据
- 移除演示通知文案里残留的「v0.1」版本号（侧栏徽标此前已移除）
- 删除 `CustomSelect` 迁移后不再命中的 `.fam-filter` 死样式

### 修复
- 仿真视图的 Tab 高亮错位：`AppSim` 顶栏把「海选」按钮的 `className="on"` 写死了，导致整个仿真界面里高亮始终停在「海选」。改为「仿真」为激活项（`on` + `aria-current="page"`），「海选」不再带 `on`；海选页的「调色板海选」同步补 `aria-current="page"`

### 修复
- 搜索框聚焦时出现「双重边框」：全局 `:focus-visible` 的 2px outline 叠加在输入框自身的 1px 边框外。改为文本输入统一「只改边框色」的聚焦表现——`.gal-search` / `.sim-search` / `.input` / `.export-text` 聚焦时仅把 1px 边框换成 `--tv-focus`，宽度与圆角与默认态完全一致，并显式清除 outline；同时补齐 hover（`--tv-border-strong`）与 disabled（降透明度 + not-allowed）状态，过渡 0.12s

### 变更
- **下拉菜单统一为仿真页样式**：抽出共享组件 `src/components/CustomSelect.tsx`，海选顶栏的主题选择与家族筛选由原生 `<select>` 换成同一套自定义下拉（原生下拉的系统蓝色高亮不属于主题，且与仿真页观感割裂）；三处共用一个实现，样式随主题变化
- **窄屏「外观」弹层**：≤960px 时顶栏不再并排放「主题 / 字体」两个下拉（原先前者占宽、后者被隐藏，字体无法修改），改为一个「外观」按钮打开底部弹层，内含完整主题列表（151 项，可滚动、当前项高亮）与字体列表；选中即生效并关闭。桌面端仍保留两个下拉，按钮隐藏
- 修正海选页过期文案：原文写「点卡片即可在界面仿真里看真实界面效果」，与现行「点卡片只选中、底部『查看界面 →』跳转」不符

### 修复
- 仿真顶栏的「主题 / 字体」下拉浮层被裁切：`.sim-top` 上轮的 `overflow-x: auto` 会连带裁掉绝对定位的浮层（overflow 一轴设为 auto 后另一轴计算为 auto）。改为顶栏不设 overflow、宽度不足时 `flex-wrap` 换行；≤620px 时浮层改左对齐并限制为 `calc(100vw - 32px)`，避免越出屏幕左侧
- 移除侧栏品牌区写死的 `v0.1` 徽标（版本号无数据源，属硬编码文案）

### 变更
- **资产导出入口移到仿真顶栏**：原入口在「概览」页头、需要先滚动才够得到；现改为顶栏右侧常驻主按钮（带箭头图标），任意滚动位置都能直接打开导出弹窗。窄屏策略：≤1200px 隐藏演示搜索框、≤960px 导出按钮只留图标、≤620px 顶栏换行成两行（避免按钮被推到横向滚动之外）；顶栏控件禁止收缩，中文不再竖排
- **卡片交互语义重做**：点卡片本体只**选中**（原先任意位置都会跳到界面仿真），跳转改为卡片底部动作行的「查看界面 →」；补回点色块复制该色值（`cursor: copy` + toast「已复制 #hex」），该功能此前只存在于旧 `preview.html`。主色按钮样本由 `<button>` 改为 `<span>`——它只展示配色，原先是个可聚焦但无行为的死控件
- 工作台首访默认主题改为 **#001 夜灯**（`erge/dark`）：`src/App.tsx` 的 `DEFAULT_ENTRY` 从 `opensquilla/ember` 改为 `erge/dark`，无 `localStorage` 时首访进入夜灯；已有主题选择仍按 `tvTheme` 恢复
- `tools/examples/verify-app.mjs` 新增 `[1a]` 首访默认断言（全新 profile 无 `localStorage` 时必须选中 `#1 Dark · 夜灯`），以及 `[1b]`/`[1c]`/`[1d]` 卡片交互断言（点卡片不跳转、点色块复制并提示、「查看界面 →」进城仿真），防止该行为回退
- **可访问性修复**（依据 `docs/.ai/audit/audit-2026-12-10.md` 的 9 条审计发现）：
  - AA 徽标不再用硬编码 `#6ee787` / `#ff8a80`：改为按「`*-on-dark` → 原色 → `*-fill`」取主题语义色，并逐张卡片实测对比度，不达 4.5:1 自动顺延。浅色主题卡上原先仅 1.4:1 的不可读问题消除
  - 色块角色标签由 10px 提到 11px，`opacity` 由 0.85 提到 0.9（弱化层级不再叠在字号上）
  - 复制色板按钮补 `min-height: 24px`，满足 WCAG 2.5.8 最小目标尺寸
  - 搜索框 placeholder 显式设 `var(--tv-dim)`（原为浏览器默认灰，仅 3.5:1）
  - 侧栏分组标题改用 `--tv-muted`，把 `--tv-dim` 留给更次要信息
  - 海选 hero 的 h2 由 17px 提到 19px，h1→h2 步进达 1.267:1
  - 新增 `--tv-accent-text` 可读档：`themeVars()` 按 accent → hover → deep 取候选，须对 bg/surface/card ≥4.5:1、对 surface-2 ≥3:1（大文字线），全不达标退回黑白前景；CSS 29 处 `color: var(--tv-accent)` 已切换。亮主色作小字不可读的问题（如晨光 `#FF6A2B` 仅 2.41:1）就此消除
- `tools/examples/lint-tokens-app.mjs` 审计范围扩展到工作台外壳（新增顶栏 / 海选 / 侧栏与 `src/index.css`，16 → 18 个文件），并引入设计常量白名单——原硬编码色这类缺陷从此可被自动拦截
- `DESIGN.md` frontmatter 补全实际阶梯：`typography` 5 → 16 个角色、`rounded` 6 → 13 档；中性柜体描边登记为正式 token
- 检测器豁免登记：左侧强调竖条（`side-tab`）为既定视觉手法，记入 `.impeccable/config.json`

## 2026-10-22

### 变更
- `erge` 家族配色优化按 shese 机检审查落值（DEC-020）：dark **#001 夜灯** 8 键（`--bg` #1A1714→#16120E、`--bg-surface` #241F1B→#201A15、`--text` #F3EDE7→#EDE4D8、`--text-muted` #C9C2B8→#C0B7A9、`--text-dim` #858079→#A39D93、`--border-focus` #C2460B→#D95C1E、`--accent-secondary` #FF7A3D→#FFB380、`--queued` #6B51C6→#8D73E3）；light **#002 晨光** 3 键（`--border-focus` #C9A48C→#B06A3F、`--accent-secondary` #F07A3D→#8C3A12、`--queued` #6B51C6→#8D73E3）；dark `--queued-on-dark` 公式基值同步 #8D73E3。判读口径：APCA Lc 主档 + WCAG 记账双轨，语义色按四色盲象限 ΔE 成对判定
- `themes/erge/_source/extract.json` 值账本按 schemaVersion 2 全量重建（48 值，provenance 记 2026-10-22 shese 审查优化值更新）；`INDEX.json`、`preview/data.js`、`tokens.json` 均由脚本再生，六项校验全绿（`gen_index --write/--check`、`gen_tokens --check`、`gen_docs_views --check`、`gen_family_mapping --check`、`lint_intake`）

## 2026-10-20

### 新增
- 主题中文名：`erge/dark` = **夜灯**、`erge/light` = **晨光**（`scripts/zh_names.json`；预览卡片显示「Dark | 夜灯」，英文名保留）

### 变更
- 全局主题编号重排：`erge` 家族置顶为 **#001**（`erge/dark`）/ **#002**（`erge/light`），其余 150 套统一 `+2`（原 #001–#150 → #003–#152）；家族展示顺序同步前置。新增一次性迁移模式 `python scripts/gen_index.py --renumber --write`，旧 → 新映射见 `docs/.ai/decision-log.md` DEC-019
- `INDEX.md` 人工备注的保留键由「编号」改为「主题目录」（`scripts/gen_docs_views.py`）：重编号不再造成备注错配
- 人工速查表编号同步 `+2`：`docs/brand-colors.md`、`docs/profiles/ergemd.md`、`INDEX.md`「检索提示」
- 历史日志（CHANGELOG 早期条目、`docs/.ai/decision-log.md`、`project-progress.md`、`debug-log.md`、`docs/.ai/audit/`）按 append-only 约定保留旧编号，不改写

## 2026-10-11

### 新增
- 主题中文名：新增人工核定的译名表 `scripts/zh_names.json`（覆盖 113 个唯一主题名）；`gen_index.py` 输出 `zhName`，预览卡片标题以「英文名 | 中文名」显示，搜索支持中文名
- 分隔符取 `|` 而非 `-`：部分主题名自带连字符（catppuccin-frappe / one-dark / osaka-jade），用 `-` 会造成混淆
- `onepage` 家族显示名已自带中文（如「暖棕·冷锚」），不重复追加
- 预览卡片中文名后新增「复制色板」徽章：点击复制该主题完整调色板信息（元信息 + 全部语义角色色值 + 文本对比度 + 品牌色），可直接发给 AI 取色适配；`file://` 下剪贴板受限时回退到 `execCommand`

### 变更
- 预览页易读性改造：列数由 4 列 / 340px 改为 3 列 / 440px（一行少放一张、卡片更宽），列间距 18 → 22px
- 字号阶梯整体上移：主题名 14 → 17px，色值 9 → 12px、角色名 9 → 11px，代码块 11 → 13px（行高 1.7），元信息与 AA 徽标 10 → 12px，标签 11 → 12.5px；页面最小字号由 9px 提到 11px
- 色块 30 → 38px 高、最小列宽 72 → 96px 以容纳更大色值；数字启用 `tabular-nums` 对齐
- 浏览器表面主题化：选择色、焦点环、滚动条；页脚与空状态的低对比灰（#667，约 3.1:1）提亮
- 窄屏（≤768px）代码块改为换行，消除横向溢出（字号保持 13px）

## 2026-10-10

### 新增
- 新增 `opencode` 家族：DSH OpenCode 主题集（@`9839cb3`，MIT 聚合）72 套主题变体（35 双方案 dark/light + 2 单方案），由 `scripts/gen_opencode.py` 数据驱动生成，含家族 contract / intent / extract / mapping
- 为 synthwave / tokyonight / nord / dracula 4 个家族补充 light 方案（`scripts/gen_s2b_light.py`，DSH OpenCode→L1 映射，29 required 全填 + 契约兜底标注）
- 主题总数 101 → 150，家族数 22 → 23

### 变更
- `gen_opencode.py` 新增 `AA_EXEMPTIONS` 常量：为主题注入 AA 对比度已知偏差标注（仅标注，不改值）
- solarized 两个 light 主题（`solarized/light` #034、`opencode/solarized-light` #136）的 AA 对比度告警（textOnBg 4.13）登记为已知偏差豁免，保留源值不改（DEC-015）
- one-dark-pro / shades 维持仅 dark（不补 light）：DSH 对应源为精简 28 角色版，缺 text-muted + syntax*，补到 L1 会产生大量契约兜底（DEC-014）
- 根目录 `README.md` 移除「当前进度」节；进度唯一出处为 `docs/.ai/project-progress.md`，待办已转存
- opencode 家族中 light 与 dark 取值相同的变体（catppuccin-frappe / catppuccin-macchiato / nightowl，共 3 个）改按 dark 归档，避免 Light 筛选下出现深色主题；**色值未改写**，仅在 palette 与 README 注明归档依据

### 修复
- 预览卡片底色：opencode 家族用原生 `background` 而非 L1 `bg`，此前全部回退兜底色（35 套 light 主题显示成深色）；已补 `BG_TEXT_ROLES` / `BADGE_ROLES`
- 主题对比矩阵：新增 opencode → L1 角色映射，此前 opencode 家族整列为空
- 预览可读性：AA 徽标与编号 / 品牌 / 字体 / 方案 tag 改为按卡片底色明暗择优取色（此前浅色主题卡片上对比度低至 1.32，现最差 5.98 / 6.47）
- 预览补充：筛选无结果显示空状态提示；家族下拉支持 Esc 关闭与 `aria-expanded`；控件增加按下反馈；圆角体系统一为 6 / 8 / 12；代码块示例不再指向真实主题名
- 预览卡片背景为 `transparent` 的主题（lucent-orng / lucent-orng-light）回退为按方案中性的底色，此前透明底露出页面深色、与深色文字叠加不可读；卡片标注背景源值

## 2026-09-24

### 新增
- 定义 L1 v4 角色分层与缺口诚实规则（`docs/l1-roles.md`、ADR-0008）
- 新增 ErgeMD 适配 profile 与 core / reading 映射
- 新增主题纳入 DoD：来源 pin、值域三态（原文/公式/豁免）、映射可审

### 变更
- OnePage 缺口角色明确标注为「契约兜底」

## 2026-09-14

### 新增
- 预览家族分区与徽标配置生成化进 `preview/data.js`，与索引同源

### 变更
- OnePage 状态色与 ANSI 共 26 行统一为 HEX 显示（DEC-002）
- 预览对比度守卫与 Python 口径对齐，非纯色显示「—」
- 生成器增强健壮性并保证字节级幂等输出

### 修复
- 预览不再把 `var()` 公式值画成透明色块
- OnePage 卡片移除 graph-* 公式角色分区

## 2026-09-13

### 新增
- ThemeVault 初始入库：OnePage 家族（#073 warm-brown、#074 warm-paper）及索引 / 预览 / 文档骨架
