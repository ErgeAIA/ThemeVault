/**
 * 纯颜色工具：WCAG 对比度、前景色选择、以及在主题色板上挑选「可读档位」。
 *
 * 这里刻意不依赖 React / 浏览器 / 主题数据，目的是让性质测试（tools/tests/）
 * 直接 import 同一份实现——测试跑的就是生产代码，不复制第二套逻辑。
 */

/** 统一 hex 形态：接受 3 位缩写并展开为 6 位小写；其它形态返回 null。 */
export function normalizeHex(hex: string): string | null {
  if (typeof hex !== 'string') return null
  const m = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.exec(hex.trim())
  if (!m) return null
  const h = m[1].toLowerCase()
  return '#' + (h.length === 3 ? h.split('').map((c) => c + c).join('') : h)
}

export function luminance(hex: string): number | null {
  const h = normalizeHex(hex)
  if (!h) return null
  const raw = h.slice(1)
  const rgb = [0, 2, 4].map((i) => parseInt(raw.slice(i, i + 2), 16) / 255)
  if (rgb.some((c) => Number.isNaN(c))) return null
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4))
  return 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2])
}

export function contrast(a: string, b: string): number | null {
  const la = luminance(a)
  const lb = luminance(b)
  if (la === null || lb === null) return null
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

/** 选与底色对比度更高的文字色（黑 / 白）。非 hex 底色退回中性灰。 */
export function fgFor(bg: string): string {
  if (!normalizeHex(bg || '')) return '#e5e5e5'
  const cDark = contrast('#101014', bg) ?? 0
  const cLight = contrast('#f5f5f7', bg) ?? 0
  return cDark >= cLight ? '#101014' : '#f5f5f7'
}

/**
 * 在候选色里挑一个对底色达 WCAG AA（4.5:1）的颜色；全不达标退回黑/白前景。
 * 用于「语义色作文字」的场景（AA 徽标、弱化文字）：主题自身的色值不保证在
 * 每张卡片底上都达标，因此逐张实测后再用。
 */
export function inkOn(bg: string, candidates: (string | null | undefined)[]): string {
  for (const c of candidates) {
    if (!c) continue
    const ratio = contrast(c, bg)
    if (ratio !== null && ratio >= 4.5) return c
  }
  return fgFor(bg)
}

export interface AccentSurfaces {
  bg: string
  surface: string
  surface2: string
  card: string
}

/**
 * 主题 accent 作文字色时的「可读档位」策略（从 themeVars 抽出的纯函数）：
 * 候选须对 bg / surface / card 全部 ≥4.5:1（正文场景），对 surface-2 ≥3:1
 * （落在其上的唯一场景是 hero 的 20px 粗体数字，属 WCAG large text）。
 * 全不达标退回黑/白前景。不修改主题源值。
 */
export function pickAccentText(
  surfaces: AccentSurfaces,
  candidates: (string | null | undefined)[],
): string {
  const main = [surfaces.bg, surfaces.surface, surfaces.card]
  for (const c of candidates) {
    if (!c) continue
    const allAA = main.every((s) => {
      const r = contrast(c, s)
      return r !== null && r >= 4.5
    })
    if (!allAA) continue
    const rS2 = contrast(c, surfaces.surface2)
    if (rS2 !== null && rS2 >= 3.0) return c
  }
  return fgFor(surfaces.card)
}
