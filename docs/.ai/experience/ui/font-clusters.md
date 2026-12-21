---
title: UI 字体簇设计经验
type: experience-entry
project: ThemeVault
updated: 2026-10-15
description: 中文 Web UI 的字体簇设计：CJK 回退、三家族上限、同源等宽、语义角色化。
---

# UI 字体簇设计经验

## 🔴 R1 — 中文 UI 字体栈必须显式追加 CJK 回退家族

- **主张**：中文为主的 Web UI，纯拉丁字体（Inter / Geist 等）不含中文字形；不显式追加 CJK 回退家族，则「切换字体」在中文界面几乎看不出变化，字体选择器像坏了。
- **适用**：任何含中文文案的 Web 产品；纯拉丁语 / 纯英文界面不适用（可省略 CJK 段）。
- **Why**：拉丁字体 glyph 集不含 CJK，中文会一路回退到系统默认字体（Windows Segoe / macOS PingFang / Linux Noto），各 OS 不一致，且完全不受所选拉丁字体影响。结果是切换字体只改变了数字、英文与代码，中文纹丝不动。
- **How**：在每个字体类别的回退链**末尾**追加中文家族——无衬线：`"PingFang SC", "Microsoft YaHei", "Noto Sans SC"`；衬线：`"Songti SC", "SimSun", "Noto Serif SC"`；等宽中也补一份无衬线中文家族（中文极少出现在代码，但出现时也要落到一个确定字体）。本项目实现见 `src/data/fontThemes.ts` 的 `FALLBACK` 常量与 `src/data/tv.ts` 的 `themeFontStacks`。
- **反例**：只写 `Inter, system-ui, sans-serif` → 中文界面在 Inter / Geist / IBM Plex 之间切换视觉零差别，用户以为功能失效；且不同 OS 上中文观感漂移，主题/字体的一致性承诺落空。

## 🟡 T1 — UI 字体簇遵守「三家族上限」并优先同源等宽

- **主张**：一个界面 ≤3 个字体家族；正文无衬线与代码等宽尽量同源（Geist↔Geist Mono、IBM Plex Sans↔IBM Plex Mono）。
- **适用**：设计系统 / 组件库的字体规划；任何「换肤 + 换字体」类产品。
- **Why**：每加一款字族 = 一次网络请求 + 渲染阻塞，第三款是视觉与性能的崩溃临界点（Nature 2024 研究佐证：显示体 vs 正文的对比已足以建立最强层级，其余 95% 的强调用同族字重/字号变化即可解决）。正文与代码等宽若不同源（如 Inter 配 JetBrains Mono），在正文→代码的过渡处会产生细微「断裂感」。
- **How**：规划字体簇时先把家族数压到 ≤3：本项目把 `editorial-serif` 从 4 家族压到 3（ui 并入正文 Source Serif 4）；把重复的 `space-ibm` / `tokyo-night-ish` 合并为单一「IBM Plex 套装」；等宽优先选与无衬线同根的（Geist Mono、IBM Plex Mono）。见 `src/data/fontThemes.ts`。
- **反例**：原 `editorial-serif` 用 Playfair + Source Serif 4 + JetBrains Mono + Source Sans 3（4 家族），既超上限又让 ui 成为多余第四款；`inter-allround` 用 Inter + JetBrains Mono 出现正文/代码断裂感。

## 🟡 T2 — 字体系统按语义角色（heading/body/code/ui）而非仅字号组织

- **主张**：字体系统按**角色**分配（Display / Heading / Body / Label·UI / Caption / Mono），角色独立于字号与设备，不要用 h1/h2/body 这类纯字号命名。
- **适用**：需要可扩展排版系统的产品；换主题 / 换字体时要少改代码。
- **Why**：角色是「用途语义」，让设计与开发共用一套语言；Primitive（font-family/weight/size/line-height/letter-spacing）→ Role → Semantic 的分层可稳定演进，换肤换字时不牵一动百。
- **How**：本项目用 `--tv-font-{heading,body,code,ui}` 四条 CSS 变量承载四个角色通道，主题与字体簇只改这四个变量即可整体切换。
- **反例**：只用 `.h1/.h2/.body` 字号类命名 → 换主题或换字体时要在每一处字号规则里改字体，失去语义层，难以做全局字体簇实验。

## 🟢 G1 — 本项目 8 字体簇（主题无关，迁移须替换）

- **主张**：本项目字体选择器提供 8 个簇，是「跟随主题」之外的一组精选项，迁移到别的项目时**必须替换**，不可盲抄。
- **适用**：仅本项目（`src/data/fontThemes.ts` + `src/components/App.tsx` 的 `FONT_SCHEMES`）。
- **Why**：这些簇名、字体组合、描述都是为本项目的演示与主题体系定制的；直接抄到别的项目会带入不适用的预设与中文回退假设。
- **How**：8 簇 = `跟随主题`（用主题自带字体）/ `系统默认`（system-ui + 等宽，零负载基线）/ `Geist 现代` / `IBM Plex 套装` / `Space Grotesk 展示` / `编辑衬线` / `圆润亲和` / `等宽控`。字重统一请求 `400/500/600/700`（`src/lib/fontLoader.ts`），避免浏览器 faux-bold。
- **反例**：把这套簇名直接搬到另一个英文为主的项目，却保留中文回退段 → 浪费回退链且可能引入不存在的中文字体名；或照搬 `跟随主题` 概念到一个没有 `fonts` 字段主题数据的项目 → 该模式失效。
