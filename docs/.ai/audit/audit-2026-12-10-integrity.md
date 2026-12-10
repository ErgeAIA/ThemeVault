---
title: ThemeVault 工作台「实现完整性」维度复查
type: audit
project: ThemeVault
updated: 2026-12-10
description: >
  针对 audit 维度 5（Implementation Integrity）的专项复查：检测器源码/渲染扫描、
  硬编码激活态排查、死控件与空链接扫描、内容一致性核对。只读扫描 + 三处小修。
---

# 实现完整性维度复查 · 2026-12-10

## 1. 范围与方法

- 源码：`src/` 全部 TSX/CSS + `index.html`，`impeccable detect --json`。
- 渲染：`http://127.0.0.1:4189/`（本地构建产物），`impeccable detect --json <url>`（1440×900）。
- 定向扫描：硬编码 `className="on|active|current|selected"`、无 `onClick` 的 `<button>`、`href="#"`、无可见文本且无 `aria-label` 的按钮、演示数据标识、过期文案关键词。
- 浏览器实测：控制台 error、概览统计与真实主题数比对、Tab 激活项数量。

## 2. 评分

| 维度 | 得分 | 结论 |
|---|---|---|
| Implementation Integrity | **4/4** | 结构自洽、数据单源、无检测器发现；仅剩「演示界面里的静态控件」一类已标注的取舍 |

评分标准：4 = coherent and intentional；3 = minor isolated issues（本项目未触及）。

## 3. 结论

**通过。** 工作台自身（顶栏、主题/字体下拉、导出、外观、侧栏导航、卡片动作）的所有真实控件都有行为与可访问名称；写死的激活态已清零；检测器源码扫描 **0 条**、渲染扫描 329 条全部指向主题源值（`low-contrast` 136 / `gray-on-color` 189 / `tiny-text` 4），无结构性或实现捷径类发现。

## 4. 本次发现与处理

### I-1（P3，已修）概览「主题总数」写死 152，与真实 151 不一致
- 位置：`src/components/AppSim.tsx` 的 `STATS` 常量。
- 影响：海选页写「收集 151 套」，仿真概览写「主题总数 152」——前者是 value theme 数，后者含 1 个 skin，口径不同但在同一产品里显得矛盾；且主题增删后不会跟随。
- 处理：`STATS` 改为 `STATS(themeTotal)`，取 `allThemes.length`；其余三项（下载量/待审核/平均构建）仍为演示数据，页面已标「演示数据」。

### I-2（P3，已修）演示通知文案仍自称「ThemeVault v0.1」
- 位置：`AppSim.tsx:429` 的通知文本。
- 影响：侧栏版本徽标已按用户要求移除，但这句文案仍带版本号，属同类写死。
- 处理：改为「「ThemeVault」新版已发布，示例与文档已同步更新。」

### I-3（P3，已修）`CustomSelect` 迁移后遗留死样式
- 位置：`src/index.css` 的 `.fam-filter` / `.fam-filter:focus`。
- 影响：家族筛选已换成 `CustomSelect`，这两条规则不再被任何元素命中，属死代码。
- 处理：删除（源码扫描无引用）。

### I-4（P3，保留）演示界面里有 55 个可聚焦但无行为的按钮
- 位置：`AppSim.tsx` 26 处（概览/设置/登录等示例页）、示例页组件 29 处（States 10 / Form 6 / Appearance 5 / Messages 4 / Pricing 3 / Detail 1）。
- 判断：它们位于「界面演示」内容里，页面顶部有「演示数据」徽标；这些界面的目的就是展示主题落在真实控件上的观感，把每个按钮接上真实逻辑会让演示变成另一个产品。
- 未修原因：加 `disabled` 会触发浏览器禁用样式、破坏观感；加 `tabIndex={-1}` 能让键盘跳过，但 55 处改动面大且当前无用户反馈。
- 建议：若未来把示例页当成可交互 Demo（而非静态展示），再走一次 `$impeccable harden`，统一给演示控件 `aria-hidden` 之外的降级方案（如 `tabIndex={-1}` + `role="presentation"` 包裹）。

## 5. 正向确认

- 检测器源码扫描 **0 条**；渲染 329 条全部为主题自身色值，无实现类发现。
- 所有 `.on` / `.active` 激活态均由状态条件生成；已无写死项（修复前的 `AppSim` 海选 Tab 是最后一处）。
- 所有真实控件具备可访问名称：无「无文本且无 aria-label」的按钮。
- 无 `href="#"` 空链接；无控制台 error。
- 单一数据源：海选卡片、示例页、导出弹窗共用 `preview/data.js`。
- 概览「主题总数」与 `window.__TV` 的 value-theme 数一致（151）。
