---
title: 不变量清单与性质测试（bug → 测试映射）
type: audit
project: ThemeVault
updated: 2026-12-10
description: >
  把本次会话修过的每个 bug 转成可复跑的性质测试 / 不变量守卫，
  并逐条列出隐式不变量的状态：穷举证明、静态证明、UI 断言、已接受缺口或未证明。
---

# 不变量清单 · 2026-12-10

## 1. 测试结构

| 文件 | 作用 | 方式 |
|---|---|---|
| `tools/tests/property.mjs` | 纯函数性质测试 | 随机 + 全量主题穷举（151 套） |
| `tools/tests/invariants.mjs` | 源码/数据/样式不变量 | 静态解析，穷举 |
| `tools/tests/mutation-smoke.mjs` | 守卫有效性 | 注入已知 bug，断言对应 INV 变红 |
| `tools/tests/number-stability.mjs` | 编号不变式 | 注入旧映射，验证「已有不变、新增 max+1、空洞不复用、重排可复现」 |
| `tools/examples/verify-app.mjs` | 浏览器行为 | headless Chrome，56 项 |

测试直接 `import src/data/color.ts`——测的是生产代码本身，不复制实现。CI（`.github/workflows/deploy.yml`）在 `pnpm build` 前执行 `pnpm test`，任一失败即阻断发布。

## 2. Bug → 测试映射

| 已修 bug | 守卫 |
|---|---|
| AA 徽标硬编码 `#6ee787` / `#ff8a80` | `INV-17`（禁止这两个色值）+ 变异注入验证 |
| 色块标签 10px + 半透明 | `verify-app [1b]`（标签 11px，来自 build 断言）+ DESIGN 记录 |
| accent 亮色作小字仅 2.41:1 | `INV-18`（禁止 `color: var(--tv-accent)`）+ `P8`（151 套全量 ≥4.5） |
| 卡片点击任意位置跳转 | `INV-12b` + `verify-app [1b]` |
| 点色号复制丢失 | `INV-13` / `INV-13b` + `verify-app [1c]` |
| 主色按钮是死控件 | `INV-7`（外壳无死按钮） |
| 仿真顶栏下拉被 overflow 裁切 | `INV-2` + `verify-app [1f]` |
| 搜索框聚焦双边框 | `INV-3` / `INV-3b` + `verify-app [1i]` |
| Tab 高亮写死在「海选」 | `INV-1` / `INV-4` / `INV-4b` + `verify-app [1j]/[2.0b]` |
| 写死版本号 `v0.1` | `INV-5` |
| 概览主题总数写死 152 | `INV-6` + 渲染断言 |
| 窄屏改不了字体 | `INV-15` + `verify-app [1h]` |
| 原生 select 与仿真割裂 | `INV-14` + `verify-app [1g]` |
| 死样式 `.fam-filter` 残留 | `INV-1` 之外由 `INV-14` 间接覆盖（原生 select 不得回归） |

## 3. 不变量状态

### A. 穷举证明（全量数据）

| # | 不变量 | 证据 |
|---|---|---|
| P8 | 每套主题的 `--tv-accent-text` 对 bg/surface/card ≥4.5，对 surface-2 ≥3 | 151/151 通过，0 反例 |
| P9 | accent 文字只来自主题自身候选或黑白，不发明颜色 | 151 套，0 反例 |
| P10 | 每套主题卡片底色上 `fgFor` 前景 ≥4.5 | 151 套，0 反例 |
| INV-11 | 主题编号连续唯一（1..N） | 152 套 |
| INV-11b | required 角色无缺失 | 全量 |
| INV-11c | 无越界角色 | 全量 |
| INV-11d | `textContrast` 与 tokens 重算一致（按家族 `l1RoleMap` 口径） | 全量，0 漂移 |
| INV-11e | `brand.contrast` 与品牌色重算一致 | 全量，0 漂移 |

### B. 随机性质（可复现，seed=20261210）

| # | 不变量 | 样本 |
|---|---|---|
| P1/P1b | 3 位 hex 展开正确；非法 hex 被拒 | 定性 |
| P2 | `contrast(a,b) === contrast(b,a)` | 300 组 |
| P3 | 对比度 ∈ [1, 21] | 300 组 |
| P4 | 同色对比度恒为 1 | 150 组 |
| P5 | `fgFor` 取黑白中对比度更高的一端 | 300 组 |
| P6 | 3 位 hex 能算出前景（`#fff` 回归） | 30 组 |
| P7 | `inkOn` 命中候选，否则退回 `fgFor`；有达标候选时不得退回 | 300 组 |

### C. 静态不变量（32 条，全过）

`INV-1..18` 覆盖：激活态、顶栏 overflow、输入聚焦、Tab 归属、版本号、统计来源、死按钮、可访问名称、空链接、弹窗语义、`--tv-*` 引用完整性、数据一致性、默认主题、卡片语义、色块复制、下拉统一、窄屏外观、placeholder、硬编码语义色、accent 文字档。

### C2. 编号不变式（5 组行为断言）

| # | 不变量 | 证据 |
|---|---|---|
| N1 | 首次运行按遍历顺序分配 1..N | 2 家族 3 主题 |
| N2 | 已有编号不随遍历顺序变化 | 打乱家族顺序仍为 1/2/3 |
| N3 | 新增主题取 max+1 并依次递增 | 7/9 → 新主题 10、11 |
| N4 | 编号空洞不复用 | 存在 100 时新主题从 101 起 |
| N5 | 一次性重排可复现：置顶家族按 id、其余按旧号 | erge 1/2，其余 3/4/5；映射 151→1 |

### D. 接受的缺口（未证明，但有意保留）

| # | 缺口 | 判断 |
|---|---|---|
| G1 | ~~演示界面 55 个可聚焦但无行为的按钮~~ | **已解决（2026-12-10）**：59 个静态按钮统一补 `tabIndex={-1}`，保留视觉、移出 Tab 序；`INV-7` 升级为「零个可聚焦但无行为的按钮」，`INV-7b` 断言静态按钮均有 tabIndex |
| G2 | `color-mix` 只建模 `in srgb, <hex>, white N%` | 其它形态会让 P8 报「不可解析」而非静默通过；属显式失败而非假绿 |
| G3 | 8 位 hex 的 alpha 按页面底色合成（深色 `#101014`） | 仅 synthwave/jellyfish 使用；页面 body 恒为 `#101014`，假设成立 |
| G4 | 透明底主题（lucent-orng）按页面底色建模 | 与 `cardBg()` 的既有兜底一致 |
| G5 | 1px 边框色变化作为焦点指示 | 满足 WCAG 2.4.7「可见」；不满足 2.4.11（AAA）的面积要求，属已知取舍 |
| G6 | 弹窗无焦点陷阱（focus trap） | 属可访问性维度，未在本次实现；`[1e]/[1h]` 只验证 dialog 语义与可打开 |
| G7 | `palette.md` 值域 ⊆ `extract` 账本 | 由 `lint_intake` 门禁负责，本套测试不重复证明 |
| G8 | 主题编号在增删主题后保持稳定 | 由 `gen_index` 的 `assign_numbers` 保证；本测试只验证当前连续唯一 |

## 4. 反例搜索结论

- **0 个**真实反例（151 套主题 × 4 个表面 × accent 候选；151 套卡片前景；300 组随机 hex）。
- 过程中发现并修正的是**测试自身**的 6 处误判：ergemd 的 `textMutedOnBg` 实际取 `text-secondary`、CRLF 锚点、`=>` 里的 `>` 截断正则、`overflow-x` 未被匹配、分组选择器、`v1.4` 属演示内容。
- 变异测试证明守卫非空转：注入 5 类历史 bug（Tab 写死 / 顶栏 overflow / accent 作文字 / 徽标硬编码 / 卡片跳转），**5/5 被对应不变量拦住**。

## 5. 复跑

```bash
pnpm test          # invariants + property + mutation
node tools/tests/property.mjs --seed 12345   # 换种子复现
```
