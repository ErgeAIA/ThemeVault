---
title: Project Progress
type: project-progress
project: ThemeVault
updated: 2026-12-21
description: >
  项目开发进度实时记录：阶段、分支、代码状态、最近进展。每次会话更新。
  AI 在本文件新增进展或修改当前状态后，必须同步更新 frontmatter 的 updated 字段为当日日期（YYYY-MM-DD）。
---

# Project Progress

> 记录当前任务状态、分支和最近进展。每次会话更新。
> 新进展插在「当前状态」之后、旧「最后更新」之前。

---

## 当前状态

- **今日（2026-12-21）统一对外作者/发布者元数据为 `ErgeAIA`**（Owner 2026-12-21 拍板）：`package.json` 顶层新增 `"author": "ErgeAIA"`（与 GitHub 仓库/组织一致，邮箱 `ergeaia@agent.qq.com`）；`宝藏二哥AIA` 仅保留为对外显示昵称/品牌（README 徽章、官网、眉标），不进入 author / publisher / copyright 元数据字段。
  - 全仓扫描 author / publisher / copyright 关键字：命中项均为第三方主题 `_source/` 署名（各 LICENSE、上游作者名、`one-dark-pro/_source/package.json` 的 `publisher: zhuangtongfa`、`falcon` / `dracula` / `omni` 等上游作者），属第三方署名，一律不动；`INDEX.json` / `preview/data.js` 无作者字段且是生成物，不手改。
  - 校验：`package.json` JSON 解析通过（`node -e "JSON.parse(...)"`）；本仓无 `Cargo.toml`，无需 TOML 校验；仓库无 check-version / check-config 类脚本，未跑全量测试与构建。
  - 分支 `chore/author-publisher-ergeaia`（基于 `origin/main` @ `cb30641`），提交 `87cbfa8`，开 Draft PR（base `main`）；版本号未动，CHANGELOG 留到下次发版。
- **今日（2026-12-10）测试体系补完（三项收尾）**：① `verify-app.mjs` 支持 CI——补 Linux/macOS 浏览器路径（`/usr/bin/google-chrome` 等）、CI 环境自动加 `--no-sandbox --disable-dev-shm-usage`，并把 `node tools/examples/verify-app.mjs` 接进 deploy workflow（build 之后、上传产物之前）；② 演示界面 59 个无行为按钮统一补 `tabIndex={-1}`（保留视觉、移出 Tab 序），`INV-7` 从「锁数量」升级为「零个可聚焦但无行为的按钮」，`INV-7b` 断言静态按钮均有 tabIndex；③ 新增 `tools/tests/number-stability.mjs`，调用 `gen_index.py` 的 `assign_numbers/renumber_themes`（二者改为可注入旧映射）验证 5 组编号不变式：首次 1..N、已有不随顺序变、新增 max+1、空洞不复用、重排可复现。
  - `pnpm test` 现为 4 个套件串联（invariants → property → number-stability → mutation），本地全绿；AGENTS Commands 描述同步。
  - **CI 接入踩到两个坑（均已修）**：① runner 镜像不再预装 Chrome（首次 CI 报「无浏览器」退出码 2）→ 加 `browser-actions/setup-chrome@v1` 并注入 `CHROME_PATH`；② 先用 `GITHUB_PAGES=1` 构建会让资源路径带 `/ThemeVault/` 前缀，而验收静态服务挂在根路径 → JS 请求落到 SPA 回退的 index.html，报 MIME 错误、34 项 FAIL。改为「先根基址 `pnpm build` → verify-app → 再 `GITHUB_PAGES=1 pnpm build` 出 Pages 产物」。最终 run `48608191440` success：测试 32/32、编号 5/5、变异 5/5、浏览器 **56 PASS / 0 FAIL**。
- **今日（2026-12-10）把历史 bug 转成性质测试 + 不变量清单**：新增 `tools/tests/property.mjs`（随机性质 + 全量主题穷举）、`tools/tests/invariants.mjs`（32 条静态不变量）、`tools/tests/mutation-smoke.mjs`（注入历史 bug 验证守卫）；`pnpm test` 串联三者，CI 在 build 前执行。清单与 bug→测试映射见 `docs/.ai/audit/invariants-2026-12-10.md`。
  - 为让测试跑生产代码，抽出 `src/data/color.ts`（normalizeHex / luminance / contrast / fgFor / inkOn / pickAccentText），`tv.ts` 与 `PaletteGallery.tsx` 改为共用并 re-export；顺带修复 3 位 hex（`#FFF`）无法解析导致兜底灰的问题。
  - 穷举结果：**151/151** 主题的 `--tv-accent-text` 对 bg/surface/card ≥4.5、对 surface-2 ≥3；`fgFor` 在 151 套卡片底上均 ≥4.5；accent 文字 0 处发明颜色；`textContrast` / `brand.contrast` 与源色 0 漂移（其中 ergemd 需按 `l1RoleMap` 取 `text-secondary`）。
  - 非 6 位 hex 底色（8 位 alpha / transparent / `color-mix`）不再跳过：测试按页面底色合成建模后纳入断言，覆盖 151/151，未证明区清零。
  - 变异验证：注入 Tab 写死、顶栏 overflow、accent 作文字、徽标硬编码、卡片跳转 5 类 bug，**5/5** 被对应不变量拦住。过程中修正 6 处测试自身误判（ergemd 映射、CRLF 锚点、`=>` 截断正则、`overflow-x` 匹配、分组选择器、`v1.4` 属演示内容）。
  - 遗留缺口（有意保留）：演示页 55 个可聚焦但无行为按钮（`INV-7b` 锁数量不增长）；`color-mix` 仅建模 `in srgb, hex, white N%`，其它形态显式失败；8 位 alpha 按 body `#101014` 合成；1px 焦点边框满足 2.4.7 不满足 2.4.11；弹窗无 focus trap；palette 值域由 `lint_intake` 负责；编号稳定性由 `gen_index` 保证。
  - 命令登记：`AGENTS.md` Commands 表新增 `pnpm test`，并在 `docs/.ai/agents-changelog.md` 留痕。
- **今日（2026-12-10）`$impeccable audit` 实现完整性维度复查**：源码 `detect` **0 条**；渲染扫描 329 条全部为主题源值（low-contrast 136 / gray-on-color 189 / tiny-text 4），无实现类发现。定向扫描硬编码激活态、无行为按钮、空链接、无名称按钮、过期文案。**结论通过，4/4**；报告存 `docs/.ai/audit/audit-2026-12-10-integrity.md`。
  - 修掉 3 处 P3：① 概览「主题总数」写死 152（含 1 个 skin），改为 `STATS(allThemes.length)` 取 151，与海选口径一致；② 演示通知文案残留「v0.1」，改为「「ThemeVault」新版已发布」；③ 删除 `CustomSelect` 迁移后不再命中的 `.fam-filter` 死样式。
  - 保留 1 处 P3：演示界面内 55 个可聚焦但无行为的按钮（`AppSim.tsx` 26 处、示例页 29 处）。判断为刻意取舍——它们属于标注了「演示数据」的界面示例，接上真实逻辑会让演示变成另一个产品；加 `disabled` 会破坏观感，加 `tabIndex=-1` 改动面大且当前无用户反馈。建议未来若把示例页当可交互 Demo，再走一次 `$impeccable harden`。
  - 正向确认：所有真实控件均有行为与可访问名称；无 `href="#"`；无控制台 error；`.on` 激活态全部由状态条件生成；概览统计与 `window.__TV` 的 value-theme 数一致（151）。
- **今日（2026-12-10）修复仿真视图 Tab 高亮错位**：`src/components/AppSim.tsx` 的视图切换里「▦ 海选」按钮写死 `className="on"`，而 `AppSim` 只在仿真模式渲染——于是整个仿真界面高亮一直停在「海选」，「仿真」永不高亮。海选页的表头按钮本身是对的（`on` 在「调色板海选」），所以只有切到仿真后错位。
  - 修复：仿真顶栏改为「◱ 仿真」带 `on` + `aria-current="page"`，「海选」不再带 `on`；海选页「调色板海选」补 `aria-current="page"`，两处激活态在视觉与语义上同步。
  - 验收：`verify-app.mjs` 新增 `[1j]`（海选视图 `.top-modes button.on` 恰好 1 个且文本含「调色板海选」）与 `[2.0b]`（仿真视图 `.sim-top .top-modes` 恰好 1 个 `on`、文本含「仿真」不含「海选」、`aria-current=page`）——**56 项 PASS / 0 FAIL**；build / lint-tokens-app / gen_index --check / detect（0 条）全绿。1080 截图确认仿真页高亮在「仿真」。
  - 踩坑：首次跑验收时 `[2.0b]` 仍读到旧的「海选」高亮——因为 `verify-app` 读的是 `dist/`，改完源码未重建。凡改前端后先 `pnpm build` 再跑本脚本。
- **今日（2026-12-10）修复搜索框聚焦双边框**：根因是 `src/index.css` 末尾的全局 `:focus-visible { outline: 2px solid var(--tv-focus); outline-offset: 2px }` 叠在输入框自身的 1px 边框外，形成「外橙环 + 内灰边」。受影响的不止截图里的海选搜索框：`.sim-search`、`.input`、`.export-text` 同样中招（它们各自写了 `outline: none`，但全局 `:focus-visible` 在文件更靠后、同特异性胜出）。
  - 修复：文件末尾追加统一状态块，`.gal-search / .sim-search / .sim-search-lg / .input / .export-text` 聚焦仅把 1px 边框改成 `--tv-focus`（宽度、圆角与默认态一致，实测均 1px / 8px），并显式 `:focus-visible { outline: none }`；补 hover（`--tv-border-strong`）与 disabled（`opacity .6` + `not-allowed`）；`transition: border-color 0.12s`。全局 `:focus-visible` 保留给按钮与链接（它们没有边框色变化，outline 是唯一焦点提示）。
  - 验证踩坑：聚焦后立刻读 `getComputedStyle` 会读到过渡起点（仍是默认边框色），必须等 0.12s 后再读；无头页面默认不持有焦点，`matches(:focus)` 为 false，需 `Emulation.setFocusEmulationEnabled` 才能测真实聚焦态。两点都写进了 `[1i]` 的实现方式。
  - 验收：`verify-app.mjs` 新增 `[1i]`（聚焦后 `outlineStyle=none`、边框宽/圆角与默认一致、边框色 = `--tv-focus` 换算后的 rgb）——**54 项 PASS / 0 FAIL**；build / lint-tokens-app / gen_index --check / detect（0 条）全绿。1440 截图核对：搜索框只余一条橙边；`.sim-search` 实测 `outline none`、边框 `rgb(217,92,30)`、圆角 7px 不变。
- **今日（2026-12-10）下拉菜单统一 + 窄屏「外观」弹层**：用户指出海选与仿真的下拉样式不一致（海选用原生 `<select>`，系统蓝色高亮；仿真用自定义列表），要求以仿真为准；并采纳「窄屏把主题 / 字体收进一个外观弹层」的建议。
  - 抽取 `src/components/CustomSelect.tsx`（含 `SelectOption` 类型、ESC 关闭、点击外部关闭），`AppSim.tsx` 改为导入；海选顶栏主题选择（`App.tsx`）与家族筛选（`PaletteGallery.tsx`）两处原生 `<select>` 全部替换为同一组件。副作用：主题标签现在也带 scheme（`#1 Dark · 夜灯 · dark`），与仿真一致。
  - 新增窄屏外观弹层：`AppSim.tsx` 增加 `appearanceOpen` 状态与 ESC 监听；顶栏 `.sim-appearance` 按钮（滑块图标）仅 ≤960px 显示，同时隐藏 `.sim-top .top-ctrls`；弹层含 151 项主题列表（可滚动、当前项 `--tv-accent` 14% 混底 + `--tv-accent-text`）与 8 项字体列表（描述省略号收束），选中即生效并关闭。桌面端不显示该按钮、保留原两个下拉。
  - 过程中修正两处：① `.appearance-backdrop` 初用 `rgba(0,0,0,0.45)` 被 token 门禁拦下（不在设计常量白名单），改为与 `.sim-backdrop` 一致的 `0.42`；② `.sim-appearance { display:none }` 被后置的 `.btn { display:inline-flex }` 覆盖（同特异性、后写者胜），改 `.sim-top .sim-appearance` 提高特异性。
  - 顺带修正过期文案：海选 hero 原写「点卡片即可在界面仿真里看真实界面效果」，改为「点卡片选中（点色号可复制色值），再用卡片底部『查看界面 →』」。
  - 验收：`verify-app.mjs` 更新 `[1a]`（改读自定义下拉文本）并新增 `[1g]`（海选顶栏与家族筛选均无原生 select、都有自定义下拉）、`[1h]`（桌面隐藏外观按钮、桌面保留下拉；点击后弹层 `role=dialog` 且含 151 主题 + 8 字体）——**53 项 PASS / 0 FAIL**；build / lint-tokens-app / gen_index --check / detect（0 条）全绿。1440 与 390 截图核对：海选下拉与仿真同款（当前项橙调 + ✓）、外观弹层底部抽屉、字体描述单行省略。
- **今日（2026-12-10）修复仿真顶栏下拉被裁切 + 移除写死版本号**：用户反馈「仿真」页主题/字体下拉被挡住，「调色板海选」页正常。根因是上一轮为防顶栏竖排加的 `.sim-top { overflow-x: auto }`——一轴设为 `auto` 后另一轴计算为 `auto`，把绝对定位的 `.sim-select-list`（151 项、高 360px）裁在 48px 高的顶栏内。
  - 修复：顶栏移除 overflow，宽度不足改 `flex-wrap: wrap` 换行（≤960px 生效）；≤620px 浮层改 `left: 0; right: auto` 并限宽 `min(320px, calc(100vw - 32px))`，避免右对齐时越出屏幕左侧。实测：1080px 主题下拉 bottom 402 远超顶栏 bottom 49（不裁切），字体下拉 left 693/right 953 在视口内；390px 浮层 left 42/right 362、顶栏 125px 高、无横向溢出。
  - 同时移除侧栏品牌区写死的 `v0.1` 徽标（`AppSim.tsx`，版本号无数据源）；概览页示例文案里的「ThemeVault v0.1」属演示内容，未动。
  - 验收：`verify-app.mjs` 新增 `[1f]`（点开顶栏主题下拉后：列表项 >0、底边低于顶栏底边、横向在视口内、高度 >100）——**51 项 PASS / 0 FAIL**；build / lint-tokens-app / gen_index --check / detect（0 条）全绿。
- **今日（2026-12-10）资产导出入口从概览页头移到仿真顶栏**：原入口是 `Overview` 的 `PageHead action="资产导出"`，位于滚动区内的页头，必须先滚到顶部才够得到。改为顶栏右侧常驻主按钮（箭头图标 + 文案），任意滚动位置直接打开导出弹窗（弹窗本身已是 `role="dialog"` 的既有实现，未重写）。
  - 实现：`AppSim.tsx` 顶栏 `.sim-top-right` 末尾加 `.sim-export` 按钮（内联 SVG，非 Unicode 图标）；移除 `Overview` 的 `onExport` prop 与页头 action，避免两个入口并存。CSS：`.sim-top` 常设 `overflow-x: auto` 防压扁、关键控件 `flex-shrink: 0` + `white-space: nowrap`、≤1200 隐藏演示搜索、≤960 导出只留图标、≤620 顶栏换行两行。
  - 过程中发现并修正的真实回归：首版加按钮后，1080px 下顶栏被挤成竖排文字（`.sim-top-right` 高度 69px、导航按钮逐字换行）、390px 下导出按钮被推到 x=571（需横向滚动才够得到）。测量后按宽度分层处理，最终 1080 显示完整文案、390 按钮 x=335/可见、`scrollWidth === clientWidth` 无横向溢出。
  - 验收：`verify-app.mjs` 新增 `[1e]`（顶栏有 `.sim-export`、点击后 `.export-box[role=dialog]` 出现）——**50 项 PASS / 0 FAIL**；`pnpm build`、`gen_token`/`gen_index --check`、`lint-tokens-app`（0 裸色值）全绿。1440 / 1080 / 390 三档截图核对：1440 有搜索框与完整文案，1080 隐藏搜索保留文案，390 图标化并换行。
  - 文档：CHANGELOG 中英同步；未改主题源值与生成物。
- **今日（2026-12-10）卡片交互语义重做：点击只选中，跳转落到底部动作行**：用户反馈「点任意位置就跳走」导致取色复制失效。核实两点事实：① 跳转来自 `src/App.tsx:126` 的 `onSelect` 同时做 `setNum` + `setMode('sim')`；② 「点色号复制」只存在于旧 `preview.html:610-621`，React 工作台**从未移植**，并非本次改动弄丢。另发现卡片里的主色按钮样本是 `<button>` 但 onClick 只写 `stopPropagation`，属**可聚焦却无行为的死控件**。
  - 方案取舍（双向钢人）：方案 2「Button 自己跳转」零新增 UI、顺手修死按钮，但标签与行为冲突（写着 Button 却导航），且样本行是展示 accent + accent-foreground 配色的地方，变成控件就失去样本意义；方案 3「只选中、手动切视图」语义最干净、一行改动，但核心任务「看主题落到真实界面」变成两步且第二步入口在顶栏 300px 外。选定**方案 1 的精修版**：卡片点击只选中；跳转放到卡片底部动作行（与「复制色板」并列，标签居左、动作居右）；样本按钮改非交互 `<span>`；补回色块点击复制 hex + toast。
  - 实现：`App.tsx` 拆出 `onSelect`（仅 setNum）与 `onOpen`（setNum + setMode sim）；`PaletteGallery.tsx` 新增 `onOpen` prop、`copyHex()` 与 `copied` 状态（1.2s 自动收起）、`.pg-sw-color` 点击复制（`stopPropagation`，避免顺带切主题）、`.pg-open` 动作按钮、`aria-live` toast；CSS 新增 `.pg-specimen` / `.pg-open` / `.pg-toast`，`.pg-copy` 补 `margin-left: auto` 与 `opacity` 0.7→0.9，`.pg-sw-color` 加 `cursor: copy` + hover 内描边。
  - 验收：`verify-app.mjs` 新增 `[1b]`（点卡片仍留海选且选中 1 张、底部有「查看界面 →」）、`[1c]`（点色块 toast 显示「已复制 #16120E」）、`[1d]`（点「查看界面 →」进入仿真）——**49 项 PASS / 0 FAIL**（原 46 项 + 3）。`pnpm build`、`gen_index --check`、`lint-tokens-app`（18 文件 0 裸色值）、`impeccable detect`（0 条）全绿。视觉经 1440px 截图核对：动作行右对齐、与标签分离，卡片信息密度未明显恶化。
  - 文档：`.impeccable/design-full.md` 的 Cards/Containers 补 Interaction 段（点击语义、复制、样本非交互、动作右对齐）；CHANGELOG 中英同步。**未改任何主题源值与生成物**。
- **今日（2026-12-10）DESIGN.md map 化压缩（design-compact --write）**：doctor 提示 DESIGN.md 21.3KB 会随每次 `impeccable context` 全量进上下文，用户确认后执行。frontmatter（37 色 token + 19 排版角色 + 13 圆角档 + 8 组件变体）**完整保留**为机器层；正文压缩为 `impeccable:design-map` 标记的 map（北极星 / 颜色字体摘要 / Rules / Elevation / Don't / Full 指针），21280 → **9250 bytes**（省约 3007 tokens/次读取）；原文移入 `.impeccable/design-full.md`，map 内 `Full:` 行指向。
  - 副作用处理：doctor 报 `design-sidecar-stale`（sidecar 生成于排版角色补齐前）→ 从 design-full.md frontmatter 提取 19 个排版角色同步到 sidecar `typographyMeta`（purpose 全部人工核对填入）；复检 `No drift found`。检测器复测仍 **0 条**。
  - 结论：`DESIGN.md`（map）+ `.impeccable/design-full.md`（全文）+ `.impeccable/design.json`（sidecar）三者一致；后续设计任务默认读 map，需要某节细节时按 Full 指针去 design-full.md 读对应段。
- **今日（2026-12-10）按 audit 建议修复工作台 P1/P2/P3（9 条全部处理）**：审计报告 `docs/.ai/audit/audit-2026-12-10.md` 的 9 条发现逐条修复，**未改任何主题源值与生成物**（`themes/`、`INDEX.json`、`preview/data.js` 零改动）。
  - **P1-1 徽标硬编码色**：`src/components/PaletteGallery.tsx` 新增 `inkOn(bg, candidates)`——按「`*-on-dark` → 原色 → `*-fill`」顺序取候选，逐张卡片实测对当前底色的对比度，**不达 4.5:1 就顺延**，最后退回卡片前景色。徽标色从固定 2 色变为按主题逐卡计算（实测 48 种），彻底消除浅色卡上 1.4:1 的不可读。
  - **P1-2 色块标签**：`.pg-sw-label` 10px → **11px**，`opacity: 0.85` → `0.9`（弱化不再叠在字号上）。6060 个标签全部 11px。
  - **P2-1** `.pg-copy` 补 `min-height: 24px`（全站 151 个实例实测统一 24px）。**P2-2** `.gal-search::placeholder` 显式设 `var(--tv-dim)`（原为浏览器默认灰 3.5:1）。**P2-3** `.sim-nav-title` 改用 `--tv-muted`（原 `--tv-dim`）。
  - **P3-3** `.gal-hero-text h2` 17px → 19px，h1→h2 步进 1.15:1 → **1.267:1**（达 1.25 目标）。**P3-1** `side-tab` 登记为检测器豁免（`.impeccable/config.json` 的 `detector.ignoreRules`，格式须为字符串数组——先用对象数组时 `impeccable doctor` 会报 `detector-ignore-rules-unknown`）。**P3-2** 中性半透明描边登记为正式 token `cabinet-edge*` / `cabinet-rule`（frontmatter + sidecar colorMeta）。
  - **P2-4 文档补齐**：`DESIGN.md` frontmatter 的 `typography` 由 5 角色扩到 **16 角色**（补 caption/micro/nano/subhead/hero/hero-lg/metric/example-title/example-display/example-hero/base/base-lg/base-xl/tiny）、`rounded` 由 6 档扩到 **13 档**（补 sliver/dot/notch/hairline/micro/xs/sm/control/panel）。检测器 advisory 由 **84 → 0**，源码扫描总数 87 → **0**。
  - **门禁补强（堵住 BUG-003 根因）**：`tools/examples/lint-tokens-app.mjs` 审计范围从示例页目录扩到**工作台外壳**（新增 `PaletteGallery.tsx` / `AppSim.tsx` / `App.tsx` / `index.css`，16 → 18 个文件），并引入 `DESIGN_CONSTANTS` 白名单（16 个刻意固定的设计常量：WCAG 对比度基准黑白、浮层遮罩黑、柜体中性描边、主题缺值时的中性占位）。白名单逻辑同时接入 `scanLiterals` 与 `analyzeTsx` 的强匹配分支（只改前者会漏掉 TSX 兜底路径）。
  - **反向验证门禁有效**：把 P1-1 的原始硬编码 `#6ee787`/`#ff8a80` 重新注入 `PaletteGallery.tsx` → 门禁立刻报 4 处 FAIL；还原后 PASS。证明原缺陷从此可被自动拦截。
  - **验证**：`pnpm build` EXIT 0；`python scripts/gen_index.py --check` EXIT 0；`node tools/examples/verify-app.mjs` 46 项 PASS / 0 FAIL；`node tools/examples/lint-tokens-app.mjs` PASS（18 文件、0 裸色值、38 个 var 引用完整、42 个允许变量名）、`--selftest` 全通过；`impeccable detect --json src/ index.html` **0 条**。
  - **真实渲染量测（本地构建产物，1440×1000）**：`#001 夜灯` 与 `#002 晨光` 两套品牌主题下均为——381 个徽标**低于 4.5:1 者 0 个**（最差 4.53）、6060 个标签全 11px、复制按钮全 24px、**触控目标低于 24px 者 0 个**（31 个侧栏项亦全达标）、无横向溢出；侧栏分组标题实测取 `--tv-muted`（夜灯 `#C0B7A9` / 晨光 `#55524C`）。
  - **补充修复**：复测发现 `.pg-fontid-name`（字体身份标签）同属「10.5px + opacity 0.72」双重削弱且部分主题下对比度仅 3.6:1 → 提到 11px 并去掉 `opacity`（提交 `af730c0`）。
  - **线上终验**：部署 run `48355371848` success，线上 `assets/index-ZdOXSUpp.js` + `assets/index-C8W_z-mb.css` 与本地构建 SHA256 逐字节相同。390×844 渲染扫描 **6620 → 331 条**：`undersized-ui-text` **归零**、`pg-badge` 相关告警 **0 条**；剩余 331 条全部指向**主题自身源值**（solarized #035/#137、vue #060、falcon #064/#065 的上游原文色），属硬性规则 7「AA 标红项是源主题事实，不擅自改值」的保护范围，**不修**。
  - **导航权重复测暴露新缺陷（P1 级，既有实现）**：`#002 晨光` 的 accent 橙 `#FF6A2B` 作**文字色**在侧栏底仅 **2.41:1**（AA 需 4.5）——影响侧栏选中项、chip 选中态、下拉当前项、hero 数字、链接按钮、示例页组件等 **29 处**；全仓 58 个 light 主题多数同病（dracula/light 1.3、nord/light 1.81）。属「亮主色当小字」的系统性问题，非本次改动引入。
  - **修复：新增 `--tv-accent-text` 可读档**（`src/data/tv.ts` 的 `themeVars()`）：候选链 accent → accent-hover → accent-deep（同色相加深），须对 **bg / surface / card 全部 ≥4.5:1**（正文场景）、对 surface-2 ≥3:1（其上唯一场景是 hero 20px 粗体数字，属 WCAG large text）；全不达标退回黑/白前景（fgFor，必有一端 ≥4.5）。CSS 中 `color: var(--tv-accent)` **29 处**全部切换为 `var(--tv-accent-text)`（border-color 保留 accent，按 3:1 大块线）。全仓模拟：152 主题中 87 用原色、32 用 hover、1 用 deep、31 退黑白，**无 FAIL**（transparent/3位 hex 边界由运行时兜底）。
  - **精度修正过程**：第一版按 card 单底计算，实测晨光 `#B84A14` 对侧栏 surface 仅 4.39 漏判 → 改全表面全 AA；第二版把夜灯 accent 误退黑白（其对 surface-2 4.37 仅差 0.13）→ 区分正文 4.5 与大文字 3:1 两条线后，夜灯保留品牌橙（5.04）。线上终验：夜灯 `selectedContrast` 5.04（原色保留）、晨光 15.99（近黑 `#101014`），全部 AA。
  - 门禁全绿：build/tsc/lint-tokens-app（39 var 引用完整、43 允许变量名——accent-text 自动纳入）/verify-app 46 项/gen_index --check。
  - 待用户验证：实机观感——**晨光下选中态文字由橙变近黑是显眼的视觉变化**，需确认可接受；若想要「深一档的橙」而非近黑，需在主题层新增一个达标色（资产决策，须单独确认）。

- **今日（2026-12-10）`/impeccable audit` 技术质量审计（只读，未改任何实现）**：审计 GitHub Pages 工作台（1440×1000 与 390×844 真实渲染 + `impeccable detect` 源码扫描）。**总分 15/20（Good）**：A11y 2 / 性能 3 / 主题化 3 / 响应式 3 / 实现完整性 4。问题 9 条（P0 0 / P1 2 / P2 4 / P3 3），报告存 `.impeccable/audit/2026-12-09T16-41-13Z__project.md`。

- **今日（2026-12-10）`/impeccable audit` 技术质量审计（只读，未改任何实现）**：审计 GitHub Pages 工作台（1440×1000 与 390×844 真实渲染 + `impeccable detect` 源码扫描）。**总分 15/20（Good）**：A11y 2 / 性能 3 / 主题化 3 / 响应式 3 / 实现完整性 4。问题 9 条（P0 0 / P1 2 / P2 4 / P3 3），报告存 `.impeccable/audit/2026-12-09T16-41-13Z__project.md`。
  - **P1-1**：`src/components/PaletteGallery.tsx:224` 与 `:301` 用内联 `#6ee787`/`#ff8a80` 画 AA 通过/失败徽标——工作台唯一违反 Source Is The Palette Rule 处；在浅色卡上仅 1.4:1 / 2.1:1（WCAG SC 1.4.3 不达标）。
  - **P1-2**：`src/index.css:497` `.pg-sw-label` 用 10px + `opacity: 0.85` 双重削弱，渲染出 **6060 个** 低于 11px 下限的功能文字，且承载的正是语义角色名（选色时最该看清的一层）。
  - **P2**：`.pg-copy` 复制按钮高 20–21px（<24px，SC 2.5.8）；搜索框 placeholder 落到浏览器默认灰仅 3.5:1；侧栏分组标题用 `--tv-dim` 处于及格线边缘；`DESIGN.md` 阶梯比实现窄导致 84 条 advisory（属文档不全，非代码缺陷）。
  - **P3**：`side-tab` 竖条与中性半透明描边两处检测器噪声，建议登记豁免；h1/h2 相邻步进 1.15:1 偏小。
  - **已核实为健康项**：全站仅 2 处硬编码色；`lint-tokens-app.mjs` 门禁有效；390px 零横向溢出、单列正常；`header/main/nav` 地标齐全、h1 唯一；**0 个「无 outline 且无替代焦点样式」的可聚焦元素**；3 处 `prefers-reduced-motion` 已覆盖主要过渡；品牌主题 `#001`/`#002` 的 text/muted/dim 对比度 14.81/9.39/6.92 与 16.21/6.98/4.57 全达标。
  - 未改任何源码与生成物；仅新增审计报告与本进度记录。

- **今日（2026-12-10）`/impeccable document` 记录既有视觉系统**：扫描模式（非 seed 模式）——项目已有完整 CSS/组件代码，走「自动提取 → 确认定性语言 → 写文件」。提取事实：圆角 2/3/5/6/7/8/9/10/12/14px 与 999px 胶囊；字号 10–17px 为主、示例页 28–34px；字重 600/700 为主；阴影仅 4 处（浮层 0 8px 24px、对话框 0 20px 60px、侧栏 4px 0 24px、选中环 0 0 0 2px）；过渡 0.12/0.15/0.2s；断点 1120/960/900/620/520px；界面零裸色值、全部走 `--tv-*`。
  - 经结构化问答确认：Creative North Star＝「展柜」；配色性格＝「墨夜灯与晨曦」（`#16120E`/`#F2570F` 与 `#FAF1E9`/`#FF6A2B`）；层次口径＝**平面优先、只靠面色阶分层**。
  - 落盘 `DESIGN.md`（官方 DESIGN.md 规范：YAML frontmatter 33 个颜色 token + 5 个排版角色 + rounded/spacing + 8 个组件变体，正文严格按 Overview→Colors→Typography→Layout→Elevation & Depth→Shapes→Components→Do's and Don'ts 八节顺序；含 6 条 Named Rules）与 `.impeccable/design.json`（schemaVersion 2：33 条 colorMeta + 色调阶、4 个阴影 token、4 个动效 token、5 个断点、10 个自包含组件 HTML/CSS、narrative 映射）。
  - 自检：章节顺序与八节规范一致；northStar / keyCharacteristics / dos / donts / rules 与 sidecar 逐字对应；frontmatter 的 `{colors.*}` `{rounded.*}` 引用零缺失；sidecar colorMeta 与 frontmatter 颜色键双向一致；10 个组件片段静态检查全 PASS（类名 `ds-` 前缀、CSS 全覆盖、标签配平），并用 headless Chrome 实渲染验证 **10 项 / PASS 10 / FAIL 0**（底色、圆角、尺寸逐项符合规范）。
  - 未改任何 UI 源码（`src/`、`index.html` 与 HEAD 一致）；`previews/` 与 `preview/data.js` 未动。视觉观感仍需用户实机确认。

- **今日（2026-12-10）`/impeccable init` 捕获产品事实**：context 报告无 `PRODUCT.md` 但已有可运行 Web 界面，未创建 `DESIGN.md`、未做视觉改动。经结构化问答确认：主用户＝为外部项目取色迁移的开发者/设计师；不可替代机制＝可审计色板 + 即时仿真；必须保留＝原文色值与契约门禁 / `#001 夜灯`+`#002 晨光` 品牌口径 / 本仓不修改外部项目 / `INDEX.json`+迁移指南+复制色板可审计；新落地页/展示页构建路径＝`code-first`。
  - 落盘 `PRODUCT.md`（`impeccable:product-schema 1`，platform=web，含用户/目的/定位/约束/品牌承诺/证据/原则/无障碍）与 `.impeccable/config.json`（`buildPath: code`）。完成门禁确认 `PRODUCT.md` 存在且 schema/platform 正确。
  - live 首次配置生成 `.impeccable/live/config.json`；引导临时注入 `index.html` 后按技能 cleanup 执行 `impeccable live-server stop`，注入已剥离，`index.html` 与 HEAD 一致。`.gitignore` 补 Impeccable 运行时文件忽略，项目配置仍入库。
  - 未做 UI 编辑，故未运行 `impeccable detect`。待用户确认 `PRODUCT.md` 措辞是否有误；若需记录既有视觉系统，后续单独跑 `$impeccable document`。

- **今日（2026-12-10）工作台首访默认主题改为 #001 夜灯并上线**：用户确认后按最小补丁改 `src/App.tsx:22` 的 `DEFAULT_ENTRY`：`opensquilla/ember` → `erge/dark`（无 `localStorage` 时取默认，已有 `tvTheme` 仍恢复用户选择）。`tools/examples/verify-app.mjs` 新增 `[1a]` 断言固化「全新 profile 无 localStorage → 选中 `#1 Dark · 夜灯`」，避免静默回退；CHANGELOG 中英同步。
  - 本地门禁：`pnpm build` EXIT 0（JS `index-C74-YIRY.js` / CSS `index-L6uJ_M8k.css` 未变）、`python scripts/gen_index.py --check` EXIT 0；`node tools/examples/verify-app.mjs` **46 项 / PASS 46 / WARN 2 / FAIL 0 / 退出码 0**（WARN 仍为既有 Google Fonts 基线豁免）；`node tools/examples/lint-tokens-app.mjs` PASS 3 / WARN 2 / FAIL 0 / 退出码 0。
  - 已提交并推送：`f7262cf`（源码 + 验收脚本 + CHANGELOG 中英）。触发 `gh workflow run deploy.yml --repo ErgeAIA/ThemeVault --ref main`，run `48345108341` build/deploy 全绿。
  - 线上验收：`https://ergeaia.github.io/ThemeVault/` 已引用 `assets/index-C74-YIRY.js` + `assets/index-L6uJ_M8k.css`，下载 JS 与本地 dist SHA256 同为 `dbaabb2b…`；临时移除 `tvTheme` 后刷新，下拉选中 `#1 Dark · 夜灯`，计算变量 `--tv-bg #16120E / --tv-surface #201A15 / --tv-text #EDE4D8 / --tv-accent #F2570F / --tv-accent-fg #171614 / --tv-focus #D95C1E`，与本地 palette 一致。检查标签已恢复原 `tvTheme=6` 后关闭。
  - 待用户验证：实机打开线上页面（无历史选择的新访客或清掉 `tvTheme`）确认首访进入夜灯且观感可接受；视觉观感不由 AI 自行宣称通过。

- **今日（2026-12-10）默认品牌主题线上/线下一致性只读核对**：对象为 GitHub Pages 工作台 `https://ergeaia.github.io/ThemeVault/` 与本地 `main`（工作区无未提交主题改动，仅有未跟踪 `.ai/experience` 文档）。线上最近部署来自 `0b3f855`（run `39771433741` success），本地 HEAD 为 `d814575`；两者相隔只有 `686c691`（scripts 缓存/ROLE_RE）与 `d814575`（opencode `tokens.json` 角色补齐），不触达页面源码与调色数据。
  - 线上 HTML 引用 `assets/index-C4fRDCPf.js` + `assets/index-L6uJ_M8k.css`；从当前源码 `pnpm build` EXIT 0 重建得到同名同哈希（JS `e586ac2a…` / CSS `1bffc55b…`），与下载产物逐字节相同；`python scripts/gen_index.py --check` EXIT 0。
  - 线上包内嵌 `window.__TV` 与本地 `preview/data.js` 深度相等（generatedAt 同为 `2026-10-21T17:25:32+00:00`）。`#001 夜灯`（dark）与 `#002 晨光`（light）的 scheme、palette 全角色、`*-on-dark` color-mix 公式、38 个 `--tv-*` 变量差异均为 0；浏览器运行时计算样式实测逐项吻合（检查标签已恢复原 `tvTheme=6` 后关闭）。
  - 结论：品牌主题调色改动已全部同步线上，暂无页面侧待同步项；本地领先线上的是两项非页面改动（脚本层与 `tokens.json`，`tokens.json` 不被前端消费），以及未跟踪的 `.ai/experience` 文档。
  - 口径提醒：工作台首访默认主题仍是 `opensquilla/ember`（本地数据 `#006`，`src/App.tsx` 的 `DEFAULT_ENTRY`），线上同口径；若期望首访默认 `#001/#002`，那是本地代码尚未按该目标改动，不是同步缺失，须先改 `DEFAULT_ENTRY` 再部署。
- **今日（2026-10-22）scripts/ 性能审查与优化 + tokens.json 角色补齐（DEC-022 / BUG-002）**：按 python-performance-optimization 方法先 profile 后改——新建只读缓存层 `scripts/_tvcommon.py`（`ROLE_RE` / `read_text` / `parse_palette` / `load_contract` 均 `@lru_cache`），gen_index / gen_tokens / lint_intake / gen_family_mapping / gen_docs_views 五个脚本改为共用，重复解析与重复 I/O 大幅收敛。
  - 顺手修掉两处真实缺陷：① `scripts/gen_tokens.py` 的 `ROLE_RE` 原为 `[a-z0-9-]`，opencode 家族的 camelCase 角色（`--backgroundElement` / `--textMuted` / `--syntaxComment` 等）被静默丢弃 → 72 套 opencode `tokens.json` 角色补齐（+27203 行，全为新增角色，其余 79 个主题无变化）；② `scripts/extract_css_vars.py:131` 读 `doc['entries']` 崩溃 → 改为 value-ledger 的实际键 `doc['values']`。
  - 实测：`gen_index --check` 249.4ms → ~185ms；单次运行的 `read_text` 调用 1435 → 582 次、contract.json 读取 120 → 24 次（收敛为每家族恰好一次）；`tokens_equal` 去掉每主题两次 `json.dumps` 往返。
  - 门禁全绿：`gen_index --write` 退出 0 且四个产物哈希与优化前逐字节相同（INDEX.json `CAD60F92…` / INDEX.md `8961C94B…` / AI-MAP.md `9B602521…` / preview/data.js `D60E33D6…`）；`lint_intake --strict` 0 warning；`gen_tokens --check` / `gen_family_mapping --check` / `gen_docs_views --check` 均 OK；`.tmp/probe-drift.py` 校验 151 主题 `tokens.json` 角色数 == INDEX.tokenCount，mismatch 0。

- **今日（2026-10-22）新增「界面示例」9 页（DEC-021）**：9 页挂在既有「示例」菜单（手风琴）下，与原 6 项布局缩影合成**一条 15 项扁平列表、不分段**（按用户要求：示例就是各种场景的页面模板，按顺序排即可，不设「页面示例 / 结构示例」分隔标题）；顺序为界面示例页 9 项（外观设置页 → 状态页合集 → 表单状态穷举 → 详情主从布局 → 消息会话界面 → 图表专区 → 富文本 diff → 日历日程 → 营销定价页，按预览主题的使用顺序）+ 原布局缩影 6 项；15 项**每一项都配语义徽章 SVG 图标**（registry / EXAMPLES 的 `icon` 字段，currentColor 描边，侧栏与「示例」首页卡片共用），全部走 `themeVars()` 实时换肤、双方案自动成立、颜色零裸值。
  - 新增目录：`src/components/examples/`（shell.tsx + registry.tsx + 9 个页面组件）、`src/styles/`（examples.css / examples-p1.css / examples-p2.css）、`tools/examples/`（verify-app.mjs / lint-tokens-app.mjs / serve-dist.mjs）。
  - 改动：`src/components/AppSim.tsx` 最小接线（`exPage` 状态 + `EXAMPLE_ENTRIES` 扁平总表把 EXAMPLES 与 EXAMPLE_PAGES 合并为「示例」的 15 项 children 并带 `kind: 'page' | 'demo'` 与 `icon` + 面包屑 + `sim-content` 首分支）；`ExamplesPage` 改为单张「页面模板」卡（15 张卡片不分组）；`EXAMPLES` 6 项各补 `icon`；`shell.tsx` 新增 `ExampleGlyph`；`registry.tsx` 新增 `icon` 字段（9 条语义 path）；`src/index.css` 新增 `.sim-nav-icon.sub-icon` / `.ex-card-title` / `.ex-card-glyph`，删除已废弃的 `.sim-nav-sub-title` 与 `.no-icon`。未碰 INDEX.json / preview/data.js / themes/ / scripts/。
  - 验收：`npx tsc --noEmit` EXIT 0；`node dev.mjs build` EXIT 0（css 61.39 kB / js 704.45 kB 量级）；`node tools/examples/verify-app.mjs` **45 项 / PASS 45 / WARN 2 / FAIL 0 / 退出码 0**（WARN 全为既有 Google Fonts 基线豁免）；`node tools/examples/lint-tokens-app.mjs` PASS 3 / WARN 2 / FAIL 0 / 退出码 0（`--selftest` 34 项通过）；`python scripts/gen_index.py --check` EXIT 0（familyCount 24 / themeCount 152）。
  - 侧栏实测（CDP）：`内容` 分组下的 `示例` 手风琴展开后为一条 15 项扁平列表、零分隔标题、15 项全带徽章图标；9 个界面示例页逐一点击，h2 与侧栏项 100% 一致、面包屑为「首页 / 示例 / <页名>」、`.points li` 均 5 条；6 个布局缩影点开后走 `ExampleDetail`（`.mini-wrap` + 3 条结构要点）。（verify-app 断言：`[2.1]` 前 9 项顺序、`[2.1b]` 15 项全序、`[2.2a]` 15 项图标、`[2.2b]` 零分隔标题、`[2.6.1-6]` 布局缩影逐页。）
  - 废弃：早期单文件方案 `examples/page-gallery.html` 与配套 `token-lint.mjs` / `verify-page.mjs` 已移入 `.tmp/superseded/`（未入库），原因见 DEC-021。
  - 遗留 token 缺口（只记不改源值）：无 `--tv-divider`（用 `color-mix(border 60%/34%)` 派生）、无 disabled 主色语义、无 `--tv-queued-fill`、无 `--tv-shadow` / `--tv-accent-soft`；另 `accent` 对 `accent-fg` 无对比度数据字段，实测 151 套中可测 62 套里 18 套 < 4.5:1（light 最差 #149 dracula 1.30）。
  - 交付：已提交 `6b65dd3`（9 页源码）与 `6b0923f`（脚本 + DEC-021），已 `git push origin main`；`gh workflow run deploy.yml` 触发 run 39748769630，结论 success。
  - 线上验证：`https://ergeaia.github.io/ThemeVault/` 返回 200，index.html 引用 `assets/index-Cl9KCmkw.js` + `assets/index-DoYj7iEG.css`（与本地 dist 同 hash）；bundle 内 9 个侧栏 key 字符串全部命中；CDP 实截图确认「界面仿真 → 示例 → 页面示例」9 项可点、h2 与 key 一致、页面完整渲染。
  - 待办：无（剩余 token 缺口属「只记不改源值」的已知项，需用户决定是否补 token 角色）。

- **今日（2026-10-22）**：erge #001 夜灯 / #002 晨光配色优化值落盘（DEC-020，外部 shese 技能审查 + 用户对照页认可后执行）：dark 十处 / light 三处（bg/surface/text/muted/dim/focus/secondary/queued 及 queued-on-dark 基值），extract.json 值账本同步重建，INDEX.json / preview/data.js / tokens.json 再生；六项校验全绿（gen_index --write 与 --check、gen_tokens、gen_docs_views、gen_family_mapping、lint_intake）。机检外人眼四类待用户通过预览页复核；线上站点需手动 workflow_dispatch 跑 Deploy to GitHub Pages。

- **今日（2026-10-20）**：erge 中文名 + 全局编号重排（方案 A，用户选定，见 DEC-019）——`python scripts/gen_index.py --renumber --write` 一次性迁移：`erge/dark` → **#001「夜灯」**、`erge/light` → **#002「晨光」**，其余 150 套 `+2`（原 #001–#150 → #003–#152）；`FAMILY_ORDER` 与家族分区前置 erge；修复 `gen_docs_views.py` 人工备注保留键（编号 → 主题目录），INDEX.md 152 行备注零错配；同步 `docs/brand-colors.md`（71 个表编号 + 散文引用）、`docs/profiles/ergemd.md`、INDEX.md 检索提示、AI-MAP/AGENTS/glossary 编号口径（新增 DEC-019 例外条款），CHANGELOG 中英各增 2026-10-20 段。append-only 日志保留旧编号不改写。**结果待用户验证**；线上站点需在 GitHub Actions 手动 `workflow_dispatch` 跑 Deploy to GitHub Pages 才会反映。
- **今日（2026-10-20）**：只读梳理会话——按 AGENTS 流程通读 AI-MAP / progress / decision-log / debug-log / 最新 handoff（2026-10-10 S2）与 INDEX.json，向用户复述项目现状与待确认项；未改动任何资产、脚本与生成物。
- **今日（2026-10-10）**：导入决策已下（4 条）：①全量导入，落盘加 `opencode` 前缀区分；②同名同色池者也保留为 OpenCode 变体；③为 TV 缺失 light 的现有同名家族补 light 方案（取自 DSH 对应主题 light 方案）；④先核查协议。
  - **S0 协议核查(完成)**：DSH 仓库 `LICENSE`=MIT（FeatherHunter 2026，聚合层明确）；`THIRD_PARTY_NOTICES.md` 不存在(404)；37 主 json 均无内置 license/author 字段→协议需从上游确认。结论：DSH 以 MIT 聚合分发；主题上游协议对 TV 已收录同名来源复用（MIT/Apache-2.0），新名字多为知名 MIT/Apache 主题，落盘逐主题标注上游协议+必要署名（如 nord 的 Sven Greb）。**整体可落盘**。pin=`9839cb3`（v2.0.26）。
  - **S1 设计(已定)**：单一 `opencode` 家族（用户确认），数据驱动 `scripts/gen_opencode.py` 生成。DSH 主题 JSON 实为 **VS Code 风格原生角色**（background/text/accent/error/warning/success/info/primary/secondary/border*/syntax*/diff*/markdown* 共 50）；35 双方案(dark+light)+2 单方案(aura/ayu)。desktop-2.0 的 4 个与主 json 重复已去重。
  - **S2 落盘(完成)**：**S2-A 已完成**——`gen_opencode.py` 生成 opencode 家族 72 套主题(dark+` -light` 变体)、contract/intent/extract/family README；放宽 3 个解析器 `ROLE_RE` 以支持 OpenCode 驼峰角色名；`gen_index.py --write` 全绿（familyCount=23, themeCount=146, opencode #107–#146, missing=0/out=0）。4 个精简主题(amoled/oc-2/onedarkpro/shadesofpurple, 28 角色)缺 textMuted+syntax*，已降级为 derivedOptional。AA 标红：`opencode/solarized-light` textOnBg=4.13（浅背景，不改值）。**S2-B 补 light（进行）**：已完成 **synthwave/tokyonight/nord/dracula** 4 个完整源家族的 light 变体（`scripts/gen_s2b_light.py` 数据驱动，DSH OpenCode→L1 映射，29 L1-core required 全填+契约兜底标注，gen_index 全绿 themeCount=150）；**one-dark-pro/shades 跳过（用户 2026-10-10 确认：DSH 精简源缺 text-muted+syntax*，补到 L1 会产生大量契约兜底/缺失，违反 ADR-0008；opencode 家族已含两者 light 可直接取用）。S2 全部完成（A+B）**。
  - **AA 已知偏差豁免(完成)**：用户 2026-10-10 确认「登记豁免·不改值」。实际 AA 标红 **2 个**（S5 初版漏报 `solarized/light` #034）：①`solarized/light` #034（TV 原有 L1 家族）②`opencode/solarized-light` #136（DSH 源）——两者同值（text `#657b83` / bg `#fdf6e3`，对比度 4.13），属 solarized 设计特征（柔和低对比），**不改值**；仅在 palette 顶部 + text 角色备注 + README「特殊点」登记「AA 已知偏差·源主题事实·不改值」。opencode 侧改 `gen_opencode.py` 加 `AA_EXEMPTIONS` 常量注入（避免重跑丢失标注）；solarized 侧手工落盘直接改（无生成脚本覆盖）。gen_index 仍 print AA-WARN（已决的信息提示）。见 DEC-015。
  - **待办（README 进度节清理后转入）**：`gen_index --write`（内联 gen_docs_views）已删除根目录 `README.md` 的「## 当前进度」整节（符合 AGENTS「README 不写当前进度/待办」）。其中未完成的两条转存于此：① ~~下一套主题（候选：shadcn）~~ **取消（用户 2026-10-10 决定不做）**；② 预览卡片元素细化（见 ADR-0006）：

  - **预览页审查与修复（2026-10-10，design-taste-frontend 审查后按 P0→P1 修复）**：审查发现 17 项问题，已修 —— **P0**：①opencode 家族卡片底色全走兜底（原生 `background` ≠ L1 `bg`，35 套 light 显示成深色）；②对比矩阵对 opencode 整列为空（补 `OPENCODE_L1_MAP` + `L1_MAPS`，`l1Value` 改为多家族）。**P1**：③徽标 / tag 固定色在浅色卡片上不可读（编号 tag 对比度低至 1.32）→ 改为按底色明暗择优取色，现最差 5.98（tag）/ 6.47（徽标）；④meta 不透明度 0.6→0.85。**P2/P3**：⑤筛选空状态；⑥下拉 Esc 关闭 + `aria-expanded`；⑦控件按下反馈；⑧圆角统一 6/8/12；⑨代码块示例去掉真实主题名 ember；⑩对比矩阵占位「—」→「无」、页脚分隔符收敛。取舍：未给全部色块加 `tabindex`（会产生数千个 tab 停靠点，反而不利于键盘导航），色块复制仍为鼠标操作。
  - **用户二次反馈「083/086/114 仍深色」调查（2026-10-11）**：已核实为**源数据事实，非渲染 bug** —— DSH 源 `catppuccin-frappe` / `catppuccin-macchiato` / `nightowl` 的 `background` 写作 `{"dark": X, "light": X}`（light 与 dark 同值，这些本质是 dark 主题），TV 忠实落盘，配色自洽（深底 + 浅字，对比度 8.06-13.54）。统计：opencode 35 个 light 变体中**仅 3 个**与 dark 差异 ≤2 个角色（nightowl 0、frappe 1、macchiato 1），其余 32 个差异 16-28 为真实双方案。另发现 `lucent-orng`（#103/#104）的 `background` 源值为 `transparent`（非深色）→ 透明底露出页面深色、与 light 方案深色文字叠加不可读，已修为按方案回退中性底（#104 现浅底 `#f5f5f7`、对比度 15.98）并标注源值。**用户决策（2026-10-11）：改为 dark 归档**（用户认为「light 主题中显示深色不合直觉」；改背景不可行——源无浅色值可借用，改即发明 hex，违反 ADR-0008）。已在 `gen_opencode.py` 加 `light_variant_scheme()`（阈值 `LIGHT_SAME_AS_DARK_MAX_DIFF=2`）：light 与 dark 差异 ≤2 个角色时按 dark 归档，仅改标注、色值不动，palette 顶部与 README 特殊点注明。结果：#083/#086/#114 scheme=dark（色值仍 #303446 / #24273a / #011627），Light 筛选 57 张不含它们、Dark 筛选 92 张含它们；#104 lucent-orng-light 为真实双方案（34 角色不同）仍归 light。
  - **预览易读性改造（2026-10-11，impeccable typeset + layout）**：用户反馈「字太小、人类阅读费劲」。改造：`main` 列数 4/340px → 3/440px（1920 下 4→3 列、1280 下 3→2 列、375 下 1 列），间距 18→22px；字号整体上移（主题名 17、色值 12、角色名 11、代码块 13/1.7、meta 与徽标 12、tag 12.5，页面最小字号 9→11px）；色块 38px 高、minmax 96px；数字 `tabular-nums`；页脚/空状态 #667（3.1:1）提亮；窄屏代码块换行消溢出。验证：1920 三列卡片 609px 零溢出、375 单列零溢出、代码块 0/149 溢出；`impeccable detect` 零发现。
  - **主题中文名（2026-10-11）**：新增 `scripts/zh_names.json`（人工核定 113 个唯一主题名译名），`gen_index.py` 输出 `zhName`，预览标题「英文名 | 中文名」（分隔符取 `|`，避免与名字内连字符混淆），搜索支持中文名；onepage 显示名已含中文故不追加。覆盖 147/149（缺 2 个 onepage，已含中文）。见 DEC-016。
  - **「复制色板」徽章（2026-10-11）**：卡片中文名后加徽章，点击复制该主题完整调色板信息（`#编号 英文名 | 中文名`、家族/ID/方案/协议/来源/色板路径/主背景、全部语义角色色值、文本对比度、品牌色与按钮文字建议、取色提示），供外部 AI 直接取色适配；`navigator.clipboard` 不可用时回退 `execCommand`。验证：149 个徽章均渲染，复制文本 49 行结构完整，点击提示「已复制调色板信息，可直接发给 AI」。**阶段1「代码块模拟」已实现**（2026-10-10）——卡片内新增代码块，底色（`bg-surface` / ergemd `bg-code` / opencode `backgroundPanel`）+ 边框 + 语法色均取主题角色，家族感知解析三套命名（L1 `syntax-*` / ergemd `code-*` / opencode 驼峰 `syntaxXxx`），公式值（含 `var(`）沿用色块区口径降级为 text。冒烟验证：149 张卡片均渲染代码块，三套命名体系均取到正确角色色。**待用户验证实际观感**。后续可选扩展：基础组件（面板 / 按钮 / 状态徽章 / 链接）、终端 ANSI 模拟。
- **今日（2026-10-14）**：新增字体搭配仿真器（React + Vite 前端子项目）并迁移至 pnpm + 配置 GitHub Pages 自动部署。
  - 仿真器（`src/` + `index.html`）：切换标题/正文/代码/界面四类字体组合，实时预览真实渲染效果，支持逐角色微调与复制 CSS 变量；字体经 `src/lib/fontLoader.ts` 按需从 Google Fonts 加载。
  - 包管理从 npm 切 pnpm：`pnpm-lock.yaml` 入库，`package.json` 锁定 `packageManager: pnpm@12.11.2`；新建 `pnpm-workspace.yaml`（`minimumReleaseAge: 0` 放宽供应链年龄校验）+ `.npmrc`（`verify-deps-before-run=false`）规避 pnpm 12 默认拦截。
  - 部署：新增 `.github/workflows/deploy.yml`，push main 触发 `pnpm install --frozen-lockfile` + `GITHUB_PAGES=1 pnpm build`，发 GitHub Pages（`base=/ThemeVault/`，与仓库名一致）；Pages Source 已设为 GitHub Actions。
  - 校验：`pnpm build`（tsc --noEmit + vite build）本地通过；`.gitignore` 补 `*.tsbuildinfo`。
  - 后续：预览页「字体身份」与仿真器是否整合进 React 主页，待用户看 React 主页后定（preview.html 字体身份改动已单独提交）。
  - CI 修复：① `pnpm/action-setup@v4` 与 `package.json` 的 `packageManager` 版本冲突（删除 `version: 12`）；② pnpm 12 的构建脚本许可须写在 `pnpm-workspace.yaml` 的 `allowBuilds` 字段，已批准 `esbuild` 并推送修复。
  - **字体仿真器升级为「界面仿真工作台」（用户主导需求）**：参考 xieyi（本地项目，只读未改）examples#sidebar 骨架，重写为双视图 React SPA：
    - **调色板海选**（`src/components/PaletteGallery.tsx`）：移植 preview 卡片核心（编号/中文名/scheme 徽标/AA 徽标/9 关键角色色块），搜索 + light/dark 筛选；点击卡片 = 应用主题并跳转仿真。
    - **界面仿真**（`src/components/AppSim.tsx`）：可收起侧栏 + 分组导航 + 面包屑顶栏 + 内容区常用组件全集（统计卡/表格(状态徽章/标签页)/表单(输入/下拉/开关/复选/滑块)/Alert/进度条/按钮组/徽章/代码块(syntax-* 高亮)/动态流）。
    - **数据层**（`src/data/tv.ts`）：副作用导入生成物 `preview/data.js`（未改动），复刻 preview.html 的家族感知 L1 解析（l1RoleMap + ergemd/opencode 兜底映射）与 WCAG 对比度；`themeVars()` 产出 `--tv-*` CSS 变量表（含角色回退链），切主题 = 换变量全站即时重渲染；字体新增「跟随主题」方案（theme.fonts / fontStyle）。
    - Playwright 验收通过：ember 默认视图、海选网格、切 #44 Kanagawa 全站换肤、海选点卡跳仿真，均正常。
  - **本地 esbuild 构建被杀软锁定的绕过**：`vite build` 报 `remove %TEMP%\esbuild-<hex>: Access is denied`（esbuild.exe 启动时复制自身到临时目录、退出清理被安全软件锁文件）；node 直调 esbuild 一切正常，仅在 vite 构建时必现。绕过：复制 esbuild.exe 到仓库内 `.tmp/`（已 gitignore），构建前 `$env:ESBUILD_BINARY_PATH` 指向该副本。CI（Linux）不受影响。
- **当前分支**：main（已有提交，基线以 `git log` 为准）
- **阶段**：资产仓维护（非运行时项目）；协作记忆已初始化
- **代码**：`scripts/*.py` 生成器与校验器存在；无应用运行时
- **工具链**：Python 3 + `scripts/gen_index.py`；codegraph 1.6.0（若已建索引见 `.codegraph/`）
- **最后更新**：2026-09-14 整理对抗修复 A1/A2/B1
  - gen_index 校验路径强制 docs --check；mapping 降级 hints + --strict；tokens 负载语义拆分；DEC-013
- **上次更新**：2026-09-14 整理 P3：人读视图生成化
  - `gen_docs_views.py`；INDEX.md/AI-MAP 标记区与 INDEX.json 对齐；DEC-012
- **上次更新**：2026-09-14 整理 P1：family mapping.json
  - 22 族 `mapping.json`；同族 required 一致性门禁；gen_index 内联；DEC-011
- **上次更新**：2026-09-14 整理 P0：theme.tokens.json
  - 74 套 `tokens.json`（core/reading/family + fallback）；`gen_tokens.py`；gen_index 内联；DEC-010
- **上次更新**：2026-09-14 extract v2 值账本
  - `extract.json` 升 value-ledger；17MB→814KB（4.8%）；lint 兼容 v1；DEC-009
- **上次更新**：2026-09-24 References 省 token 简化
  - AGENTS `## References` 宽表压成「何时 → 路径」短列表（全文入上下文，token 宝贵）
  - agents-changelog 已留痕；待用户验证：条件式指针可读且够短
- **上次更新**：2026-09-14 旧家族 IR 回填
  - 21 家族 `intent.json`+`extract.json`；`backfill_intake_ir.py`；lint：legacy pin / alpha-hex / partial
  - everforest 快照无色值定义 → provenance=partial（WARN）；DEC-008；lint/gen_index 绿
- **上次更新**：2026-09-24 References 补全指引
  - AGENTS `## References` 由裸「见 X」改为分组表（索引 / 契约规范 / 地图入口 / 过程记忆 / 变更记录），每项「是什么 / 何时查」
  - 补入 `CHANGELOG*.md`、`docs/brand-colors.md`、`preview.html`+`data.js`、`themes/_TEMPLATE/`
  - agents-changelog 已留痕；待用户验证：References 一眼可知用途
- **上次更新**：2026-09-14 纳入 P2+P3
  - `extract_css_vars.py` / `scaffold_family.py` / `lint_intake.py`；`gen_index` 内联 provenance 门禁
  - onepage extract 重生成（136 条）lint OK；DEC-007；Commands 表已登记工具
- **上次更新**：2026-09-24 README 剥离进度 + 双语变更日志
  - README 删除「当前进度」清单；AGENTS Conventions 明确「进度唯一出处 project-progress.md」；agents-changelog 已留痕
  - 新增 `CHANGELOG.md` / `CHANGELOG.en.md` / `.changelog-manager.json`（日记式按日分隔，无 release）
  - 待用户验证：README 无进度残留；CHANGELOG 双语条目一一对应
- **上次更新**：2026-09-14 P1 纳入中间产物
  - `docs/intake-artifacts.md` + `_TEMPLATE` 示例；`themes/onepage/_source/{intent,extract}.json` 试点
  - AGENTS S2/DoD/References 接线；DEC-006
- **上次更新**：2026-09-14 P0 纳入 DoD
  - AGENTS.md：S0 增加 pin/默认值语义；S2 值域三态+映射可审；S5 自检升级为纳入 DoD 清单
  - DEC-005；agents-changelog 已留痕；`gen_index` 绿
- **上次更新**：2026-09-14 P0：L1-v4 + ErgeMD profile
  - 新增 `docs/l1-roles.md`、`docs/adr/0008-l1-v4-reading-and-honesty.md`、`docs/profiles/ergemd.md` + `ergemd.mapping.json`
  - OnePage accent 兜底备注改「契约兜底」；glossary/migration-guide/AGENTS References 同步；DEC-004
  - `gen_index.py --write` exit 0；与既有 DEC-002 HEX 豁免不冲突
- **上次更新**：2026-09-14 审计优化方案 5 阶段全部完成
  - vibe-audit 审计落盘 `docs/.ai/audit/audit-2026-09-13.md`（问题 17 条：中 4 / 低 13）；优化方案分 5 阶段全部交付，每阶段独立提交
  - 阶段 1 ✅ `803359f`：#073/#074 状态色 + ANSI 26 行 rgb()→HEX（DEC-002 显式豁免）
  - 阶段 2 ✅ `168d47f`：预览对比度口径对齐 Python（非 6 位纯色显示「—」）；structural_of 不再伪造 fonts（nord/tokyonight×3 脏数据清除）
  - 阶段 3 ✅ `8b7399f` + 缺陷修复 `ed933d4`：家族分区/徽标/ergemd 映射生成化进 data.js（数据优先、常量兜底）；onepage 登记 OnePage + 卡片新分区（typo 8 + ANSI 备查 8）；graph-* 公式角色移出卡片
  - 用户追加决策 ✅ `bf0c15c`：含 var( 的值一律不上色块卡（卡片/对比矩阵通用过滤）
  - 阶段 4 ✅ `016136a`：F1 编号硬失败 · F5 字节幂等（unchanged skipped）· F4 requirements.txt + Toolchain · F8 jsonc 转义 · F9 参数/契约报错 · F17 死参
  - 阶段 5 ✅（本次）：DEC-003（vue 约定值边界）· BUG-001（预览公式色块）· glossary 001–074 · README 进度补 onepage · brand-colors.md 补 #073/#074（浅字 55 套，表内 71 编号自洽：73 value − 007 skin − shades 2）
  - 待用户验证：brand-colors 新增两行数值、README/glossary 改动；预览各阶段累积项复核
  - 待用户验证：预览刷新——① onepage 两卡片新分区与 OnePage 标签 ② 其余 21 家族卡片分区/徽标与此前一致 ③ ergemd 对比矩阵不回归 ④ 前两阶段遗留项（HEX 显示复制、5 套假对比度改「—」、nord/tokyonight 假字体 tag 消失）
- **上次更新**：2026-08-07 vibe-init + OnePage 入库
  - OnePage 家族入库：`themes/onepage/`（#073 warm-brown / #074 warm-paper）
  - `gen_index.py --write` 全绿；INDEX.md / SOURCES.md / AI-MAP.md 已同步
  - vibe-init：`git init`；补齐 `docs/.ai/` 与 `docs/handoff/`；AGENTS.md 增量补 Permissions 等节
- **下一步**：旧家族渐进补 intent/extract；或转整理/使用流程审查；另有并行会话 CHANGELOG/README 改动未提交
- **本阶段禁止**：手改 INDEX.json / preview/data.js；改外部项目源码；未确认协议不落盘

## ErgeAIA 品牌色原创入库（DEC-017 · 2026-10-14）

- **今日（2026-10-14）**：ErgeAIA 品牌色原创入库（用户自调橙红家族，非外部开源；huiyi 模板不动，仅参考）。新建 `erge` 家族（#24，`themes/erge/`）：复用 opensquilla L1 v4 契约；`intent.json`（原创派生 pin=DEC-017）、`extract.json`（value-ledger，46 唯一值）、`README.md`。
  - 两套主题 `erge/light`（#152，`#FF6A2B`）、`erge/dark`（#151，`#F2570F` 调沉）：`palette.md`（34 令牌，L1 标准角色）+ `README.md`。
  - `text-dim` 经 OKLCH 推导加深过 AA（Light `#706E69` 4.57 / Dark `#858079` 4.56）；`accent-foreground` 两版 `#171614`（近黑，主色块/按钮文字，WCAG 达标）。
  - `gen_index --write` 全绿：`missing=0/out=0/derived=5`；`familyCount=24`、`themeCount=152`。
  - `preview.html` 改造：accent 色块/按钮文字优先 `accent-foreground`（近黑）；新增「实心主色按钮」小样（用户验收近黑文字效果）。
  - `SOURCES.md` 登记 #24（协议 `Custom` 待最终确认）；`decision-log` 登记 DEC-017。
  - 已知不一致：`gen_index` 的 `brand.buttonText` 按 WCAG 亮度阈值判（`#F2570F` lum≈0.258→标「浅字」），与 `accent-foreground` 实际近黑不符——属仓库既有口径（brand_of 注释明确不采用 WCAG 推荐），适配时按 `accent-foreground` 取用。
- **待用户验收**：预览刷新 ErgeAIA 卡片，确认 Dark 主色按钮近黑文字效果；协议 `Custom` / 仓库「无外部开源仓库」为占位（用户授权「协议自定」），待最终确认。

## ErgeAIA 配色审查与 on-dark 提亮变体补丁（2026-10-14，impeccable + huashu-design 审查后）

- **审查结论**：用 impeccable（a11y/Theming）+ huashu-design（设计哲学）双视角审查 ErgeAIA Light/Dark 通用组件配色。
  - Light：文本 / 功能色对比度全过 AA（text 16.21、text-dim 4.57、accent-fg on accent 6.33、功能色 4.81–5.94）。
  - Dark：中性文本全过 AA，但**功能状态色（ok/warn/danger/info/queued）在深底 `#1A1714` 作前景对比度 2.69–3.32 全 FAIL**（沿用 opensquilla 浅底语义色，DEC-017 豁免值来源但未豁免深底适配）；白字 on accent 仍 FAIL（3.42），近黑按钮文字方案验证正确。
- **决策1（已落地）**：为 ErgeAIA Dark 补 5 个 `*-on-dark` 提亮变体（`color-mix(in srgb, <原功能色> N%, #FFFFFF (100-N)%)`，白 18–26%），深底对比度 ≥4.5（AA）。
  - `themes/erge/dark/palette.md` 功能段新增 5 行；`contract.json` `derivedOptional` 登记（避免契约外）。
  - 用 color-mix 公式而非裸 hex：`lint_intake` 对公式跳过账本校验（ADR-0008 公式原文豁免），不污染 extract 账本、可复算。
  - `gen_index --write` 全绿：`erge/dark #151 missing=0 out=0 derived=10` 退出码 0。
- **决策2（近黑按钮文字定稿）**：ErgeAIA Light/Dark 主色按钮 / 色块文字 = `accent-foreground` 近黑（实测 6.33 / 5.29 过 AA），定为规范。遗留（用户 2026-10-14 已决不改）：`gen_index` 的 `brand.buttonText` 仍按 `lum(accent)>0.55` 判为「浅字」（`erge/dark brand=#F2570F(light)`），与近黑实际矛盾且导致预览品牌色块显示白字——属全局 `brand_of` 逻辑（影响所有有 accent-foreground 的主题）；保留仓库既有口径，适配时按 `accent-foreground` 取用。
- **已决**：① 近黑按钮文字定稿，全局 `brand_of` 不修正（保留既有 WCAG 亮度口径，仅文档标注已知不一致）；② on-dark 补丁已 `git commit`；③ 不装 chromium 截图验证（暂缓）。

## 预览页 P0 阅读体验优化（2026-10-14，impeccable 第一性原理审查后）

- **定位共识**：`preview.html` 本质是「调色板」——作用是让人一眼扫过、知道采用某主题后界面大概什么样。
  用户另提「通用应用界面 + 切换主题即时预览」（需后端服务）为**单独方向**，本页保留，后续单论。
- **P0 优化（已落地，`preview.html` 应用源码手改，未动数据）**：
  - 浏览从「错落瀑布流 `columns:3 440px`」改为「对齐网格 `grid repeat(auto-fill,minmax(380px,1fr))` + `align-items:start`」——卡片按编号顺序规整排列，解决编号资产库的可寻址 / 顺序扫读问题。
  - 色块角色名（`.swatch-label`）由单行省略改为「可换行不截断」，长角色名（如 `accent-foreground`）完整可读。
  - 色块文字 `fgFor()` 由亮度阈值（`luminance>0.55`）改为 **WCAG 对比算法**（`contrast` 选深/浅字较高者），统一提升卡片色块 / 品牌色块 / 对比矩阵色块的小字可读性（与 AA 守卫口径一致）。
- **P1–P3 待办（未做，留待后续）**：操作层 UI 中性化（浅色卡上可读）、AA 徽标自解释 + 健康度摘要、对比视图差异高亮、代码块降噪、字体身份感知、阅读辅助控件（只看 ✗ / 按对比度排序）。
- **未提交**：本次 `preview.html` 改动尚未 `git commit`（待用户确认）。

## 预览页 P1–P4 阅读体验优化（2026-10-14，续 P0）

- **P1 操作层 UI 中性化（已落地）**：`.copy-palette` 改用 `currentColor` 边框 + 透明底（跟随卡片文字色，浅色卡上也可读）；`.card.cmp-selected` 选中态加粗描边 + 外发光（`0 0 0 2px #7c3aed` + `0 0 0 5px rgba`）。
- **P2 AA 徽标自解释 + 健康度摘要（已落地）**：徽标加 `title` 说明「r 对 bgr 的 WCAG 对比度,≥4.5 为 AA 通过」；卡片新增 `AA n/m · k✗` 健康度徽标（基于 badgePairs 实测计数，颜色按通过/失败自适应，浅深底均可读）。
- **P3 对比视图差异高亮 + 去重（已落地）**：移除与矩阵重复的完整卡片行；角色行若存在「仅部分主题含此角色」则加 `cg-diff` 左侧紫条标记（`box-shadow: inset 3px 0 0 #7c3aed`），凸显跨主题差异。
- **P4 代码块折叠 + 字体身份 + 阅读辅助（已落地）**：代码块改 `<details>` 默认折叠（点击「语法高亮演示」展开，降噪）；`fontStyle` 含 `mono` 的主题标题用等宽字体 + mono tag 加粗高亮；顶部新增「编号序 / 对比度最差」排序 chip 与「只看 ✗」过滤 chip（卡片记 `data-fail`，基于 `textContrast` 计算）。
- **校验**：Node `vm.Script` 编译内联脚本通过（无语法错误）；`preview.html` 为应用源码手改，未动数据 / 生成物。
- **未提交**：本次 P1–P4 改动（含本进度记录）待 `git commit` + `push`。
