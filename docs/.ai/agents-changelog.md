---
title: AGENTS.md Changelog
type: agents-changelog
project: ThemeVault
updated: 2026-12-11
description: >
  AGENTS.md 的变更记录，AGENTS.md 每改动一次就追加一行，不随日常开发更新。
  只追加，不删除或改写历史。AI 在本文件新增或修改任何条目后，必须同步更新 frontmatter 的 updated 字段为当日日期（YYYY-MM-DD）。
---

# AGENTS.md Changelog

> **AGENTS.md 每改动一次，必须在此追加一行**；无对应记录即视为静默丢失。
> 模式：<全新初始化 | 半程合成 | 已初始化优化>
> 来源文件：<本次处置的旧 AGENTS.md / CLAUDE.md 路径；全新初始化写「无」>
> 格式：一行一条 `<旧值> → keep|update|drop|merge → <新值/去处/原因>`
> 全新初始化无旧约定可处置时，写一行 `<无旧约定> → 全新初始化 → 直建当前 AGENTS.md`

---

## 2026-08-07 · vibe-init（模式：已初始化优化）

来源文件：`AGENTS.md`（既有项目自建契约，非六节结构）；`.zcode/plans/*`（会话计划，非规则）

- `<既有「项目一句话 / 开始工作前 / 硬性规则 / 工作流 / 目录速览 / 约定」全文>` → keep → 原文保留，不整体重写
- `<无 mode 注释>` → update → 文件头追加 `<!-- mode: 已初始化优化 -->`
- `<无 Permissions 节>` → update → 新增 Permissions（接管义务 / 文档义务 / 常驻纪律 / 禁止项）
- `<「开始工作前」无 docs/.ai 义务>` → update → 追加过程文档与 handoff 最新指针
- `<无 Toolchain / Commands 表>` → update → 追加事实区（Python + gen_index 命令，与既有工作流一致）
- `<无 Conventions 中 docs/.ai 约定>` → update → 追加会话文档体系约定行
- `<无 References / Self-Maintenance>` → update → 追加指针节与自维护五条
- `.zcode/plans/plan-sess_*.md` → keep → 会话计划产物，不纳入 AGENTS.md 规则区
- `AI-MAP.md` / `docs/migration-guide.md` / `docs/adr/` → keep → 已有指针或正文引用，不复述

## 2026-08-07 · P0 L1-v4 + ErgeMD profile

- `<References 无 l1-roles/profiles>` → update → 追加 `docs/l1-roles.md`、`docs/profiles/` 指针
- `<其余 AGENTS.md 条目>` → keep → 硬性规则/工作流未改

## 2026-09-14 · P0 纳入 DoD

- `<S0 无 pin/默认值语义>` → update → 增加 pin 钉住与默认值语义声明
- `<S2 无值域诚实/映射可审>` → update → 增加 ADR-0008 值域三态与 reading 成套要求
- `<S5/自查清单>` → update → 升级为「纳入 DoD」：pin、豁免清单、契约兜底、映射可审
- `<其余条目>` → keep → 未改

## 2026-09-14 · P1 纳入中间产物

- `<S2 无 intent/extract>` → update → 新增强制 `intent.json`/`extract.json` 与规范指针
- `<DoD 清单>` → update → 增加中间产物勾选项
- `<References>` → update → 增加 `docs/intake-artifacts.md`

## 2026-09-14 · P2/P3 纳入工具与门禁

- `<Commands 表>` → update → 增加 lint_intake / extract_css_vars / scaffold_family
- `<DoD>` → keep → 值域由 lint 强制可回溯

## 2026-09-14 · 旧家族 IR 回填

- `<Commands>` → update → 增加 backfill_intake_ir
- `<其余>` → keep

## 2026-09-14 · Git 提交节奏

- `<Conventions>` → update → 每阶段/功能自行分批 commit+push，服务 git 留档

## 2026-09-14 · 整理 IR tokens.json

- `<Commands/References>` → update → gen_tokens 与 docs/organize-ir.md

## 2026-09-14 · 对抗修复 A1/A2/B1

- `<Commands mapping>` → update → --strict；mapping 定位改为 hints
- `<organize-ir>` → update → B1 负载语义字段

---

## 2026-09-14 · 审计优化阶段 4（事实区回填）

- `Toolchain 表 Python 行「系统/环境 PATH（未锁版本）」` → update → 补 ≥3.10 下限（PEP 604 语法）与 pyyaml 依赖指针（新增 requirements.txt，仅 gen_vscode.py 需要；审计 F4）

## 2026-09-24 · README 不写进度

- `<Conventions 无 README 进度边界>` → update → 追加「README 不写当前进度/待办；进度唯一出处 docs/.ai/project-progress.md」
- `README.md「当前进度」清单（含已完项与待办）` → drop → 整节删除；进度归 project-progress.md 管理

## 2026-09-24 · References 补全指引

- `<References 仅「见 X」裸路径>` → update → 改为分组表（索引清单 / 契约规范 / 地图入口 / 过程记忆 / 变更记录），每项写「是什么 / 何时查」
- `<References 无 CHANGELOG、brand-colors、preview、TEMPLATE 要点>` → update → 补入 `CHANGELOG*.md`、`docs/brand-colors.md`、`preview.html`+`data.js`、`themes/_TEMPLATE/` 说明（原先散落硬性规则/目录速览）

## 2026-09-24 · References 省 token 简化

- `<References 五组宽表「是什么/何时查」>` → update → 压成「何时 → 路径」短列表；AGENTS 全文入上下文，不写人读说明
- `<纯裸指针>` → drop → 不退回无条件列表（保留触发条件）

## 2026-10-20 · 编号不变式增列外（DEC-019 迁移命令）

- `<S3「新增主题追加 max+1、已有编号永不变」无例外出口>` → update → 补「整体重编号是唯一例外，走 `python scripts/gen_index.py --renumber --write`（一次性迁移，见 DEC-019）」
- `<Commands 表缺重编号命令>` → update → 新增行 `| 一次性整体重编号 | python scripts/gen_index.py --renumber --write | 编号不变式的唯一例外（DEC-019；erge 置顶，其余顺延） |`

## 2026-10-21 · References 补配色判据去处

- `<References 只有 docs/brand-colors.md（按钮取色），无「数值达标但看着晃眼」类判据的去处>` → update → 新增一条「判『数值达标但看着晃眼』/ 立配色判据与文献出处 → 见 docs/color-comfort-criteria.md」
- `<无该文档>` → merge → 同批落 `docs/color-comfort-criteria.md`：可见/舒适/层次/识别/生理五层 × 八自变量（角色·极性·字号·字重·表面·彩度·空间频率·时间）、角色判据表、九条负向清单、机检十项、24 条文献分级清单、三个已知空白；实测锚点取自 AI Vault 夜灯(#001)/晨光(#002) 迁移（2026-10-21）。README 与 AI-MAP 的 docs 目录树同步登记

## 2026-10-22 · 目录速览登记 _tvcommon

- `<目录速览 scripts/ 行只列 gen_index / gen_catppuccin / gen_ergemd / gen_vscode>` → update → 追加一行 `_tvcommon.py：跨脚本只读缓存层（ROLE_RE / read_text / parse_palette / load_contract）`，避免后来者另起一份正则或重复解析（DEC-022 / BUG-002）

## 2026-12-10 · Commands 登记性质测试

- `<Commands 表只有生成/校验类命令，无测试入口>` → update → 追加 `pnpm test`（property + invariants + mutation），并说明 CI 在 build 前执行、失败阻断发布；原因：本轮把历史 bug 转成守卫，测试必须成为可发现的常规命令而不是藏在 tools/ 里

## 2026-12-11 · 规则瘦身：S0–S5 与 DoD 下沉迁移指南

- `AGENTS.md 237→52 行` → update → S0–S5 与纳入 DoD → relocate → `docs/migration-guide.md` 附录「新主题纳入工作流」；原 9 条硬性规则压成 8 条（「不改外部项目源码」并入生成物与资产边界），命令表、变更后必跑与判断类约束保留
- `<目录速览 / Toolchain / References / Self-Maintenance 散文>` → drop/merge → 生成物、编号分配、目录复述等机械散文删除；指针并入对应判断规则
- `<其余条目>` → keep → Permissions 义务、Conventions 与自维护纪律保留
