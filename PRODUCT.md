# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary users are developers and designers who need to choose a theme for an external project, verify text contrast, and carry semantic color roles into their own app or component library. They arrive with a target project and a decision to make, not with a desire to browse theme screenshots.

Maintainers of the vault are a secondary operating audience: they intake themes, keep contracts and indexes valid, and protect source fidelity. Their workflow is a constraint on the product, not the primary user job.

## Product Purpose

ThemeVault collects, normalizes, validates, and exposes UI theme palettes so a theme can be selected and migrated without re-reading scattered upstream repositories. Success means a user can locate a theme by number or name, see source-faithful semantic roles and contrast data, preview it in a realistic interface, and copy a machine-readable palette that an external AI or developer can apply to a target project.

## Positioning

ThemeVault is a semantic-role palette vault with contracts, provenance, and script-enforced checks, paired with a live workbench where the same data drives the palette gallery, interface simulation, and copyable adaptation payload. A conventional theme gallery can list and preview themes; it cannot claim contract-backed role coverage, source-faithful values, recorded contrast, and real-UI preview on one authoritative dataset.

## Operating Context

- The repository is both a theme asset library and a small React/Vite web workbench; the latter is deployed to GitHub Pages at `https://ergeaia.github.io/ThemeVault/`.
- Users and AI agents reference themes by global number: `INDEX.json` maps `theme.number` to `palettePath`; `palette.md` is the human-readable source table.
- Theme intake follows an S0–S5 workflow recorded in `AGENTS.md`; upstream source snapshots, contract files, and decision records are part of normal use.
- Adaptation into target projects is deliberately external: this repository supplies data and guidance; other agents or developers apply them elsewhere.
- The workbench remembers mode, theme, and font in `localStorage`; a visitor without a stored theme now lands on `#001 夜灯`.

## Capabilities and Constraints

- Current index contains 24 families and 152 themes; counts are generated and must be read from `INDEX.json`, not hand-maintained.
- Each family has a `contract.json` defining required and derivedOptional roles; `palette.md` roles must stay within that contract.
- Palette values must remain source原文 or explicitly registered formulas/exemptions; do not silently “optimize” or unify colors.
- `INDEX.json` and `preview/data.js` are generated artifacts; edit sources and rerun `scripts/gen_index.py --write` instead of editing them directly.
- AA contrast guard reports text/background contrast below 4.5:1; known deviations are recorded as source facts, not quietly repaired.
- The web workbench consumes `preview/data.js` at runtime and maps theme roles to `--tv-*` CSS variables; it is a preview and decision tool, not a runtime theme SDK for target projects.
- This repository maintains only its own assets and workbench; it does not modify external project source code.
- Default brand themes are `#001 夜灯` (`erge/dark`) and `#002 晨光` (`erge/light`); first visit defaults to `#001`.

## Brand Commitments

- Product name: ThemeVault.
- Chinese is the primary documentation and interface language, with concise operational wording.
- Brand theme identity is anchored in `#001 夜灯` and `#002 晨光`; the night theme is the first-visit default.
- Licenses and required attribution from source themes must be preserved; Nord-derived arctic keeps Sven Greb attribution, and ErgeMD is labeled AGPL-3.0.

## Evidence on Hand

- `README.md` states the vault positioning and the boundary between repository assets and external adaptation.
- `AGENTS.md` and `AI-MAP.md` define the intake workflow, contract semantics, generated-artifact rules, and common pitfalls.
- `INDEX.json`, `INDEX.md`, `preview/data.js`, and `themes/<family>/<id>/palette.md` are the live data and human-readable evidence.
- `docs/migration-guide.md`, `docs/brand-colors.md`, `docs/l1-roles.md`, and `docs/adr/` are the adaptation and policy evidence.
- `src/App.tsx`, `src/components/PaletteGallery.tsx`, `src/components/AppSim.tsx`, and `src/data/tv.ts` implement the workbench and its runtime variable mapping.
- No customer quotes, pricing, benchmarks, or third-party endorsements are available; future work must not fabricate them.

## Product Principles

1. Source fidelity first: theme colors are evidence from upstream or explicitly owned design decisions, not values to tidy in transit.
2. Machine-auditable structure: contracts, generated indexes, contrast checks, and provenance must make every conclusion traceable.
3. Migration is the point: the product exists so another project can adopt a theme accurately and quickly, not merely to display palettes.
4. Keep boundaries clean: asset maintenance stays here; target-project adaptation stays external.
5. Preview is verification: the same authoritative data must drive palette cards and realistic interface simulation so a choice can be judged before migration.

## Accessibility & Inclusion

- Text/background contrast is checked against WCAG AA (4.5:1); results are exposed in `INDEX.json` and preview badges.
- Known low-contrast source values are preserved and explicitly annotated; users decide whether to accept them rather than having them silently changed.
- Theme selection must always pair light backgrounds with dark text and dark backgrounds with light text.
