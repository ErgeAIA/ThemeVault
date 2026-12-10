# Changelog

All notable changes to this project will be documented in this file.

This project has **no release artifacts**. Changes are separated by date, like a diary of one day's work. Category names follow [Keep a Changelog](https://keepachangelog.com/en/1.0.0/); SemVer version numbers are not used.

## [Unreleased]

### Added
- Browser verification in CI: `verify-app.mjs` now finds Linux/macOS browsers and adds `--no-sandbox` on CI; the deploy workflow runs it after the build, covering 56 checks (default theme, card semantics, dropdowns, tabs, focus)
- Number-stability test: existing numbers never change, new themes take max+1, gaps are never reused, and a one-shot renumber is reproducible
- 59 static demo buttons gain `tabIndex={-1}`: visuals stay, Tab order is cleared; `INV-7` now requires zero focusable no-op buttons
- **Property tests and invariant guards** (`pnpm test`): `tools/tests/property.mjs` runs reproducible randomized properties over the pure color functions and exhaustively checks accent-text readability, card foregrounds and color provenance across **151 themes × 4 surfaces**; `tools/tests/invariants.mjs` pins 32 source/data/style invariants; `tools/tests/mutation-smoke.mjs` injects five classes of historical bugs to prove the guards are not vacuous. CI runs it before the build and blocks release on failure
- Extracted `src/data/color.ts` (contrast, foreground choice, readable-tier policy) so components and tests share one implementation; 3-digit hex (`#FFF`) is now supported

### Fixed
- The overview's "主题总数" is now derived from `allThemes.length` (151) instead of the hard-coded 152, matching the gallery and following theme additions/removals; the other three stats remain demo data
- Removed the leftover "v0.1" version string from the demo notification copy (the sidebar badge was removed earlier)
- Dropped the dead `.fam-filter` rules left behind by the CustomSelect migration

### Fixed
- Misplaced tab highlight in the simulation view: the `AppSim` top bar hard-coded `className="on"` on the 海选 (gallery) button, so the highlight stayed on 海选 for the entire simulation screen. The 仿真 button is now the active one (`on` + `aria-current="page"`) and 海选 no longer carries `on`; the gallery's 调色板海选 button also gained `aria-current="page"`

### Fixed
- Double border on focused search fields: the global `:focus-visible` 2px outline stacked on top of the field's own 1px border. Text inputs now share one focus treatment — `.gal-search` / `.sim-search` / `.input` / `.export-text` only recolor their 1px border to `--tv-focus` (same width and radius as the default state) and explicitly clear the outline. Hover (`--tv-border-strong`) and disabled (reduced opacity + not-allowed) states were filled in too, with a 0.12s transition

### Changed
- **Dropdowns unified to the simulation style**: a shared `src/components/CustomSelect.tsx` replaces the native `<select>` used by the gallery header and family filter with the same custom dropdown (the native system blue highlight is off-theme and read as a different product); all three call sites now share one implementation that follows the active theme
- **Narrow-screen "Appearance" sheet**: at ≤960px the top bar no longer places the theme and font dropdowns side by side (the former took the width, the latter was hidden, so the font could not be changed). One "外观" button opens a bottom sheet containing the full theme list (151 items, scrollable, current item highlighted) and the font list; choosing applies immediately and closes the sheet. Desktop keeps both dropdowns and hides the button
- Fixed stale gallery copy that claimed clicking a card opened the simulation; cards now select, and the footer "查看界面 →" navigates

### Fixed
- The theme / font dropdowns in the simulation top bar were clipped: the `overflow-x: auto` added to `.sim-top` also clipped absolutely-positioned children (setting one overflow axis to auto makes the other compute to auto). The bar no longer sets overflow and wraps with `flex-wrap` when space runs out; at ≤620px the popover aligns left and is capped at `calc(100vw - 32px)` so it never runs off the left edge
- Removed the hard-coded `v0.1` badge in the sidebar brand block (the version had no data source)

### Changed
- **Asset export moved into the simulation top bar**: it used to live in the Overview page header and required scrolling to reach; it is now a persistent primary button with an arrow icon at the top right, so the export dialog opens from any scroll position. Narrow-screen policy: ≤1200px hides the demo search, ≤960px keeps only the icon, ≤620px wraps the bar into two rows (so the button is never pushed outside horizontal scroll); top-bar controls no longer shrink, so Chinese text stops stacking vertically
- **Card interaction semantics reworked**: clicking a card body now only **selects** it (previously any click jumped to the interface simulation); jumping moved to a "查看界面 →" action in the card's footer action row. Clicking a swatch copies that hex again (`cursor: copy` + a "已复制 #hex" toast) — it previously existed only in the legacy `preview.html`. The primary-button specimen changed from `<button>` to `<span>`: it only demonstrates colors, and had been a focusable control that did nothing
- The workbench first-visit default theme is now **#001 夜灯** (`erge/dark`): `src/App.tsx`'s `DEFAULT_ENTRY` switches from `opensquilla/ember` to `erge/dark`; visitors without `localStorage` land on Night Lamp, while an existing `tvTheme` choice is still restored
- `tools/examples/verify-app.mjs` adds assertion `[1a]` for the first-visit default plus `[1b]`/`[1c]`/`[1d]` for card interaction (card click does not navigate, swatch click copies with feedback, "查看界面 →" enters simulation), guarding against regressions
- **Accessibility fixes** (per the 9 findings in `docs/.ai/audit/audit-2026-12-10.md`):
  - AA badges no longer hard-code `#6ee787` / `#ff8a80`: they now pick theme semantic colors via "`*-on-dark` → base → `*-fill`" and measure contrast against each card's own background, falling through when a color misses 4.5:1. The 1.4:1 unreadable case on light cards is gone
  - Swatch role labels move from 10px to 11px, with `opacity` raised from 0.85 to 0.9 (weakening is no longer stacked on top of small type)
  - The copy-palette button gains `min-height: 24px` to meet the WCAG 2.5.8 target-size minimum
  - The search field placeholder now sets `var(--tv-dim)` explicitly (it fell back to the browser's default grey at 3.5:1)
  - Sidebar group headings move to `--tv-muted`, leaving `--tv-dim` for less important text
  - The gallery hero h2 grows from 17px to 19px, putting the h1→h2 step at 1.267:1
  - New `--tv-accent-text` readable tier: `themeVars()` picks from accent → hover → deep, requiring ≥4.5:1 on bg/surface/card and ≥3:1 (large text) on surface-2, falling back to black/white; 29 CSS rules switched from `color: var(--tv-accent)`. Bright accents used as small text (e.g. Dawn `#FF6A2B` at 2.41:1) are now readable
- `tools/examples/lint-tokens-app.mjs` extends its audit scope to the workbench shell (top bar / gallery / sidebar plus `src/index.css`, 16 → 18 files) and adds a design-constant allowlist — hard-coded colors like the old badge colors are now caught automatically
- `DESIGN.md` frontmatter records the real scale: `typography` grows from 5 to 16 roles and `rounded` from 6 to 13 steps; the neutral cabinet stroke is registered as a proper token
- Detector exemption registered: the left accent bar (`side-tab`) is an established visual device, recorded in `.impeccable/config.json`

## 2026-10-20

### Added
- Chinese theme names: `erge/dark` = **夜灯** (night lamp), `erge/light` = **晨光** (morning light) via `scripts/zh_names.json`; cards render "Dark | 夜灯" and keep the English name

### Changed
- Global theme renumbering: the `erge` family is promoted to **#001** (`erge/dark`) / **#002** (`erge/light`) and the other 150 themes shift by `+2` (former #001–#150 → #003–#152); family display order moves `erge` to the front. Added a one-shot migration mode `python scripts/gen_index.py --renumber --write`; the old → new map is DEC-019 in `docs/.ai/decision-log.md`
- `INDEX.md` hand-written remarks are now preserved by theme path instead of theme number (`scripts/gen_docs_views.py`), so renumbering no longer mismatches them
- Manual number tables synced by `+2`: `docs/brand-colors.md`, `docs/profiles/ergemd.md`, and the "search tips" section of `INDEX.md`
- Historical logs (older CHANGELOG entries, `docs/.ai/decision-log.md`, `project-progress.md`, `debug-log.md`, `docs/.ai/audit/`) keep their old numbers under the append-only rule

## 2026-10-11

### Added
- Chinese theme names: added a curated translation table `scripts/zh_names.json` (113 unique theme names); `gen_index.py` emits `zhName`, card titles render as "English | Chinese", and search matches Chinese names
- Separator is `|` rather than `-`: several theme names contain hyphens (catppuccin-frappe / one-dark / osaka-jade), which would be ambiguous
- The `onepage` family already carries Chinese in its display name, so nothing is appended there
- Added a "copy palette" badge after the Chinese name on each card: clicking copies the theme's full palette info (metadata + every semantic role value + text contrast + brand color), ready to paste to an AI for color adaptation; falls back to `execCommand` when the clipboard is unavailable under `file://`

### Changed
- Preview readability: columns changed from 4 / 340px to 3 / 440px (fewer cards per row, wider cards), gutter 18 -> 22px
- Type scale lifted: theme name 14 -> 17px, swatch hex 9 -> 12px and role label 9 -> 11px, code block 11 -> 13px (line-height 1.7), meta and AA badges 10 -> 12px, tags 11 -> 12.5px; smallest size on the page raised from 9px to 11px
- Swatches 30 -> 38px tall, min column 72 -> 96px to fit larger hex labels; numerals use `tabular-nums`
- Browser surfaces themed: selection, focus ring, scrollbars; footer and empty-state low-contrast gray (#667, about 3.1:1) brightened
- Narrow screens (<=768px): code block wraps instead of overflowing horizontally (font size stays 13px)

## 2026-10-10

### Added
- Add the `opencode` family: DSH OpenCode theme collection (@`9839cb3`, MIT aggregation) — 72 theme variants (35 dual-scheme dark/light + 2 single-scheme), generated by `scripts/gen_opencode.py`, with family contract / intent / extract / mapping
- Add light schemes for 4 families (synthwave / tokyonight / nord / dracula) via `scripts/gen_s2b_light.py` (DSH OpenCode→L1 mapping, all 29 required roles filled + contract-fallback notes)
- Theme count 101 → 150, family count 22 → 23

### Changed
- `gen_opencode.py`: add the `AA_EXEMPTIONS` constant to inject AA contrast known-deviation notes (annotation only, no value changes)
- Register the AA contrast warnings of both solarized light themes (`solarized/light` #034, `opencode/solarized-light` #136, textOnBg 4.13) as known deviations — source values kept unchanged (DEC-015)
- one-dark-pro / shades stay dark-only: their DSH sources are a reduced 28-role variant missing text-muted + syntax*, which would require heavy contract fallbacks (DEC-014)
- Remove the "Current progress" section from root `README.md`; `docs/.ai/project-progress.md` is now the single source for progress, and open TODOs were migrated there
- opencode light variants whose values are identical to dark (catppuccin-frappe / catppuccin-macchiato / nightowl, 3 themes) are now archived as dark, so the Light filter no longer shows dark-looking themes; **no color values were changed**, only the archival label (noted in palette and README)

### Fixed
- Card background: the opencode family uses native `background`, not the L1 `bg`, so every card fell back to a placeholder dark tone (35 light themes rendered dark). Added `BG_TEXT_ROLES` / `BADGE_ROLES` entries
- Compare matrix: added an opencode -> L1 role mapping; the opencode family previously rendered as an entirely empty column
- Readability: AA badges and number / brand / font / scheme tags now pick the higher-contrast variant (dark or light) against the card background (was as low as 1.32 on light theme cards; now worst case 5.98 / 6.47)
- Preview polish: empty state when a filter matches nothing, Esc-to-close and `aria-expanded` on the family dropdown, press feedback on controls, unified radius scale (6 / 8 / 12), code sample no longer references a real theme name
- Cards whose background is `transparent` (lucent-orng / lucent-orng-light) fall back to a scheme-appropriate neutral base; previously the transparent card showed the page's dark background and, combined with dark theme text, was unreadable. The source value is labeled on the card

## 2026-09-24

### Added
- Define L1 v4 role layers and gap-honesty rules (`docs/l1-roles.md`, ADR-0008)
- Add ErgeMD adapter profile with core / reading mappings
- Add theme intake DoD: source pin, value honesty (verbatim / formula / explicit exemption), auditable mapping

### Changed
- Mark OnePage gap roles explicitly as contract fallbacks

## 2026-09-14

### Added
- Derive family preview section and badge config into `preview/data.js` (single source with the index)

### Changed
- Unify OnePage status and ANSI colors (26 rows) to HEX display (DEC-002)
- Align preview contrast guard with Python (show dash instead of a fake ratio)
- Harden generators and ensure byte-idempotent output

### Fixed
- Stop painting `var()` formula values as transparent swatches in preview
- Drop graph-* formula roles from OnePage card sections

## 2026-09-13

### Added
- Initial ThemeVault import: OnePage family (#073 warm-brown, #074 warm-paper) plus index / preview / docs skeleton
