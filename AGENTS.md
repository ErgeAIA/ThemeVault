# AGENTS.md — ThemeVault

> 本文件只保留 AI 工作约束；项目地图见 `AI-MAP.md`，S0–S5 纳入流程与 DoD 见 `docs/migration-guide.md` 附录。
> 本仓库只维护主题色板资产，不修改外部项目源码，也不手改 `INDEX.json` / `preview/data.js`。

## 开始工作前
- 先读 `docs/.ai/project-progress.md`、`docs/.ai/decision-log.md`、`docs/.ai/debug-log.md` 与 `docs/handoff/` 最新一份，复述现状与待确认项再动手；改码或入库前先读 `AI-MAP.md` 与 `docs/.ai/decision-log.md`，迁移适配类任务读 `docs/migration-guide.md`。
- 改对应领域前读 `docs/.ai/experience/<领域>/`（存在时）；每次只推进一个阶段，完成即停，等用户验证；禁止自行宣称已修复，修复结果须由用户验证；禁止整文件重写既有文件，只做最小精确补丁。
- 改 AGENTS.md 前先读并在改后向 `docs/.ai/agents-changelog.md` 追加留痕；过程文档只追加，更新 frontmatter `updated`，每会话更新进度。

## 硬性规则
1. **生成物与资产边界**：`INDEX.json`、`preview/data.js` 只能由 `gen_index.py --write` 生成；`preview.html` 是可手改的 SPA 源码，外部项目只读。
2. **契约唯一**：palette 角色必须 ⊆ 对应 `_source/contract.json`，required 不缺、无越界角色；结构令牌不进颜色契约（ADR-0001 / ADR-0006）。
3. **色值保真**：保留源码原文，不优化、统一或强转 hex；`rgba(...)`、`linear-gradient(...)`、`transparent` 均为合法值。
4. **禁止重分析**：opensquilla / catppuccin / ergemd 的结论以已入库 palette.md 与 `_source/` 为准，不联网重抓或重做。
5. **协议与署名**：协议不明确不落盘；跨项目使用保留协议与必需署名（如 Nord 衍生的 arctic 保留 Sven Greb 署名），ergemd 如实标 AGPL-3.0。
6. **AA 告警**：文本对背景 < 4.5 标红并报告，但不悄悄修源值；需改动必须显式取得用户确认。
7. **取色配对**：背景与文字成对取用（`bg`↔`text`；ergemd `bg-page`↔`text-primary`），浅底深字、深底浅字，取后按 `INDEX.json` 的 `textContrast` 校验文本 ≥4.5:1。
8. **职责与取色入口**：目标项目审查／修复由外部 AI 负责，本仓库 AI 只交付资产；外部 AI 读迁移指南标准取色片段、`INDEX.json` 的 `textContrast`/`brand` 与 `docs/brand-colors.md`。

## 工作流指针
- 新增主题：严格按 `docs/migration-guide.md` 附录的 S0–S5 与纳入 DoD 执行，协议／pin／intent/extract／值域／契约／预览逐项核对。
- 查编号取色：`INDEX.json` 的 `theme.number` → `palettePath` → `palette.md`；术语见 `docs/glossary.md`，决策见 `docs/adr/`。
- 每阶段或独立交付单元自行分批 commit + push，不提交无关工作区噪音，不改写已推送历史；本文件修改走 PR/Review。

## Commands
| 场景 | 命令原文 |
| ---- | -------- |
| 变更后校验与生成 | `python scripts/gen_index.py --write` |
| 仅校验不落盘 | `python scripts/gen_index.py` |
| 一次性整体重编号 | `python scripts/gen_index.py --renumber --write` |
| 纳入 provenance 门禁 | `python scripts/lint_intake.py [--strict]`（新纳入用 `--strict`） |
| 旧家族回填 IR | `python scripts/backfill_intake_ir.py [--family <id>] [--force]` |
| 生成 extract.json | `python scripts/extract_css_vars.py --src <css> --family <id> --pin <sha> --out themes/<id>/_source/extract.json` |
| 脚手架家族 | `python scripts/scaffold_family.py --family <id> --project <n> --repo <url> --license <spdx> --themes <ids…>` |
| 生成/校验 tokens.json | `python scripts/gen_tokens.py [--check]` |
| 生成/校验 family mapping | `python scripts/gen_family_mapping.py [--check] [--strict]` |
| 性质/不变量测试 | `pnpm test` |
| 生成/校验 INDEX.md·AI-MAP 视图 | `python scripts/gen_docs_views.py [--check]` |

## 变更后必跑
入库或改 palette／契约后运行下面命令并确认退出码 0：
```powershell
python scripts/gen_index.py --write   # 校验契约并生成 INDEX.json + preview/data.js；退出码 1 = 违规
```
- `INDEX.md` 与 `AI-MAP.md` 的生成区由 `gen_docs_views.py` 维护，备注可改，编号／计数不可手改；刷新预览即可读取新 data.js。
- 文档与代码注释用中文；脚本用 Python 3 + pathlib、UTF-8、幂等；Python ≥3.10，第三方依赖 `pyyaml` 仅 `gen_vscode.py` 使用，详见 `requirements.txt`；codegraph 1.6.0 索引在 `.codegraph/`。
- 跨脚本解析复用 `scripts/_tvcommon.py` 的只读缓存层（`ROLE_RE` / `read_text` / `parse_palette` / `load_contract`），不另起一份正则或重复解析（DEC-022 / BUG-002）。
- 角色命名沿用家族原生变量名，迁移映射见 migration-guide §4；改变规则的 PR 必须同步改本文件，否则视为规则漂移；规则写入错误发生处最近作用域，家族规则写 `themes/<family>/`；命令更名或重构后提交前核对本文件；随发布清除失效条目。
- README 不写进度或待办；bug 追加 `docs/.ai/debug-log.md`，交接写 `docs/handoff/handoff-YYYY-MM-DD-*.md`，经验落 `docs/.ai/experience/` 并同步该域 changelog。
- 其他指针：`SOURCES.md`（新家族登记／协议出处）、`themes/_TEMPLATE/`（S2 手工落盘起步）、`docs/l1-roles.md`（契约与角色缺口）、`docs/intake-artifacts.md`（intent/extract 规范）、`docs/profiles/`（目标分发映射）、`docs/organize-ir.md`、`docs/color-comfort-criteria.md`、`docs/.ai/init-report.md`（回溯 vibe-init）、`CHANGELOG.md` / `CHANGELOG.en.md`（对外变更说明）、`README.md`（对人说明）。
