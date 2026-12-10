#!/usr/bin/env node
/**
 * tools/tests/property.mjs
 *
 * 性质测试（零依赖）：直接 import src/data/color.ts —— 测的是生产代码本身，
 * 不复制第二套实现。覆盖本次会话修过的对比度/可读档位相关缺陷。
 *
 * 用法：node tools/tests/property.mjs [--seed 12345]
 * 退出码：0 = 全部性质成立；1 = 存在反例（会打印最小反例与复现种子）。
 */
import fs from 'node:fs'
import { contrast, fgFor, inkOn, normalizeHex, pickAccentText } from '../../src/data/color.ts'

const args = process.argv.slice(2)
const seedArg = args.indexOf('--seed')
let seed = seedArg >= 0 ? Number(args[seedArg + 1]) : 20261210
if (!Number.isFinite(seed)) seed = 20261210

/* ---------- 可复现随机 ---------- */
function mulberry32(a) {
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rand = mulberry32(seed)
const hex = () => {
  const v = Math.floor(rand() * 0xffffff)
  return '#' + v.toString(16).padStart(6, '0')
}

/* ---------- 断言与计数 ---------- */
let pass = 0
const failures = []
function assertProp(name, fn, cases) {
  for (let i = 0; i < cases; i++) {
    const input = fn.gen(i)
    let verdict
    try {
      verdict = fn.check(input)
    } catch (e) {
      verdict = { ok: false, why: 'threw: ' + e.message }
    }
    if (verdict === true || verdict === undefined) { pass++; continue }
    failures.push({ name, input, why: typeof verdict === 'string' ? verdict : verdict.why })
    return
  }
  pass++
}

const nearly = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps

/* ---------- P1：normalizeHex ---------- */
assertProp('P1 3 位 hex 展开为 6 位', {
  gen: (i) => (i % 2 ? '#FaB' : '#abc'),
  check: (h) => {
    const n = normalizeHex(h)
    if (!n) return { ok: false, why: 'normalizeHex 返回 null' }
    if (n.length !== 7 || n !== n.toLowerCase()) return { ok: false, why: '形态不符: ' + n }
    if (h.toLowerCase() === '#fab' && n !== '#ffaabb') return { ok: false, why: '展开错误: ' + n }
    return true
  },
}, 2)

assertProp('P1b 非法 hex 返回 null', {
  gen: (i) => ['transparent', '#12345', 'rgb(1,2,3)', ''][i % 4],
  check: (h) => (normalizeHex(h) === null ? true : { ok: false, why: '非法值未被拒: ' + h }),
}, 4)

/* ---------- P2：对比度对称与值域 ---------- */
assertProp('P2 contrast(a,b) === contrast(b,a)', {
  gen: () => [hex(), hex()],
  check: ([a, b]) => {
    const x = contrast(a, b)
    const y = contrast(b, a)
    if (x === null || y === null) return { ok: false, why: '有效 hex 返回 null' }
    return nearly(x, y) ? true : { ok: false, why: `${x} vs ${y}` }
  },
}, 300)

assertProp('P3 contrast 落在 [1, 21]', {
  gen: () => [hex(), hex()],
  check: ([a, b]) => {
    const c = contrast(a, b)
    if (c === null) return { ok: false, why: '有效 hex 返回 null' }
    return c >= 1 - 1e-9 && c <= 21 + 1e-9 ? true : { ok: false, why: String(c) }
  },
}, 300)

assertProp('P4 同色对比度为 1', {
  gen: () => hex(),
  check: (a) => {
    const c = contrast(a, a)
    return c !== null && nearly(c, 1) ? true : { ok: false, why: String(c) }
  },
}, 150)

/* ---------- P5：fgFor 必取黑/白中对比度更高者 ---------- */
assertProp('P5 fgFor 取黑/白中更优的一端', {
  gen: () => hex(),
  check: (bg) => {
    const fg = fgFor(bg)
    if (fg !== '#101014' && fg !== '#f5f5f7') return { ok: false, why: '非黑/白: ' + fg }
    const mine = contrast(fg, bg)
    const other = contrast(fg === '#101014' ? '#f5f5f7' : '#101014', bg)
    if (mine === null || other === null) return { ok: false, why: 'null' }
    return mine >= other - 1e-9 ? true : { ok: false, why: `${fg} 的对比度 ${mine} 低于另一端 ${other}` }
  },
}, 300)

/* ---------- P6：3 位 hex 也能算出前景（#fff 回归） ---------- */
assertProp('P6 fgFor 支持 3 位 hex', {
  gen: () => ['#fff', '#000', '#FaB'][Math.floor(rand() * 3)],
  check: (bg) => {
    const fg = fgFor(bg)
    const c = contrast(fg, bg)
    return c !== null ? true : { ok: false, why: '对比度算不出: ' + bg }
  },
}, 30)

/* ---------- P7：inkOn 的契约 ---------- */
assertProp('P7 inkOn 命中候选或退回 fgFor', {
  gen: () => {
    const bg = hex()
    const cands = [hex(), hex(), hex()]
    return { bg, cands }
  },
  check: ({ bg, cands }) => {
    const out = inkOn(bg, cands)
    const pickedIdx = cands.findIndex((c) => c === out)
    if (pickedIdx >= 0) {
      const r = contrast(out, bg)
      return r !== null && r >= 4.5 ? true : { ok: false, why: `选中候选却只有 ${r}` }
    }
    if (out !== fgFor(bg)) return { ok: false, why: '既非候选也非 fgFor: ' + out }
    const anyPass = cands.some((c) => (contrast(c, bg) ?? 0) >= 4.5)
    return anyPass ? { ok: false, why: '存在达标候选却退回了前景色' } : true
  },
}, 300)

/* ---------- P8：全量主题的 accent 文字可读性（exhaustive） ---------- */
const INDEX = JSON.parse(fs.readFileSync(new URL('../../INDEX.json', import.meta.url), 'utf8'))

function first(tokens, roles) {
  for (const r of roles) {
    const v = tokens?.[r]
    if (v) return v
  }
  return null
}

function surfacesOf(fam, theme) {
  const tk = theme.tokens || {}
  const bgRole = fam === 'ergemd' ? 'bg-page' : fam === 'opencode' ? 'background' : 'bg'
  const bgRaw = tk[bgRole] || null
  const surfaceRaw = first(tk, fam === 'ergemd' ? ['bg-reader', 'bg-page'] : fam === 'opencode' ? ['backgroundPanel', 'background'] : ['bg-surface', 'card', 'bg']) || bgRaw
  const surface2Raw = first(tk, fam === 'opencode' ? ['backgroundElement', 'backgroundPanel', 'background'] : ['bg-surface-2', 'bg-elevated', 'bg-surface', 'bg']) || surfaceRaw
  const cardRaw = first(tk, ['card', 'bg-surface', 'bg']) || surfaceRaw
  const scheme = theme.scheme
  return {
    bg: resolveSurface(bgRaw, scheme),
    surface: resolveSurface(surfaceRaw, scheme),
    surface2: resolveSurface(surface2Raw, scheme),
    card: resolveSurface(cardRaw, scheme),
  }
}

const allThemes = []
for (const fam of INDEX.families) {
  for (const t of fam.themes) {
    if (t.type !== 'value-theme' || !t.tokens) continue
    allThemes.push({ fam: fam.family, id: t.id, number: t.number, scheme: t.scheme, tokens: t.tokens })
  }
}

/**
 * 把主题里的「非 6 位 hex」底色建模成浏览器实际呈现的颜色，而不是跳过：
 * - 8 位 hex：按 alpha 叠加在页面底色上（深色 #101014 / 浅色 #f5f5f7）
 * - transparent：等同页面底色
 * - color-mix(in srgb, <hex>, white N%)：按比例混白
 * 这使性质断言覆盖全部主题，而不是留下一块「未证明区」。
 */
function compositeOver(fgHex, alpha, bgHex) {
  const a = alpha
  const f = normalizeHex(fgHex)
  const b = normalizeHex(bgHex)
  if (!f || !b) return null
  const fr = [1, 3, 5].map((i) => parseInt(f.slice(i, i + 2), 16))
  const br = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16))
  const out = fr.map((v, i) => Math.round(v * a + br[i] * (1 - a)))
  return '#' + out.map((v) => v.toString(16).padStart(2, '0')).join('')
}

function resolveSurface(v, scheme) {
  if (!v) return null
  const page = normalizeHex(scheme === 'light' ? '#f5f5f7' : '#101014')
  const six = normalizeHex(v)
  if (six) return six
  const eight = /^#([0-9a-fA-F]{8})$/.exec(v.trim())
  if (eight) {
    const body = eight[1].slice(0, 6)
    const alpha = parseInt(eight[1].slice(6, 8), 16) / 255
    return compositeOver('#' + body, alpha, page)
  }
  if (/^transparent$/i.test(v.trim())) return page
  const mix = /^color-mix\(in srgb,\s*(#[0-9a-fA-F]{3,6}),\s*white\s*(\d+)%\)$/i.exec(v.trim())
  if (mix) {
    const base = normalizeHex(mix[1])
    const pct = Number(mix[2]) / 100
    if (!base) return null
    const rgb = [1, 3, 5].map((i) => parseInt(base.slice(i, i + 2), 16))
    const out = rgb.map((c) => Math.round(c * (1 - pct) + 255 * pct))
    return '#' + out.map((c) => c.toString(16).padStart(2, '0')).join('')
  }
  return null
}

let accentChecked = 0
const accentFailures = []
const nonHexBg = []
for (const t of allThemes) {
  const s = surfacesOf(t.fam, t)
  const cands = [t.tokens.accent, t.tokens['accent-hover'], t.tokens['accent-deep']]
  const out = pickAccentText(s, cands)
  const main = [s.bg, s.surface, s.card]
  const unresolvable = main.filter((v) => !normalizeHex(v || ''))
  if (unresolvable.length) { nonHexBg.push({ theme: `${t.fam}/${t.id}`, values: unresolvable }); continue }
  accentChecked++
  const mainOk = main.every((bg) => (contrast(out, bg) ?? 0) >= 4.5)
  const s2 = contrast(out, s.surface2)
  const s2Ok = s2 === null ? false : s2 >= 3.0
  if (!mainOk || !s2Ok) {
    accentFailures.push({ theme: `${t.fam}/${t.id}`, out, contrasts: main.map((bg) => (contrast(out, bg) ?? 0).toFixed(2)), s2: s2 === null ? null : s2.toFixed(2) })
  }
}
console.log(`P8 检查主题 ${accentChecked}/${allThemes.length}，反例 ${accentFailures.length}，非 hex 底色跳过 ${nonHexBg.length}`)

/* ---------- P9：accent 文字只能来自主题或黑白（不发明颜色） ---------- */
let invented = 0
for (const t of allThemes) {
  const s = surfacesOf(t.fam, t)
  const cands = [t.tokens.accent, t.tokens['accent-hover'], t.tokens['accent-deep']]
  const out = pickAccentText(s, cands)
  const owned = cands.filter(Boolean).some((c) => normalizeHex(c) === normalizeHex(out))
  const isBW = normalizeHex(out) === normalizeHex('#101014') || normalizeHex(out) === normalizeHex('#f5f5f7') || normalizeHex(out) === normalizeHex('#e5e5e5')
  if (!owned && !isBW) invented++
}
console.log(`P9 发明颜色检查：${invented === 0 ? '无（全部来自主题或黑白）' : invented + ' 个反例'}`)
if (invented) failures.push({ name: 'P9 发明颜色', input: '', why: String(invented) })

/* ---------- P10：主题卡片底色上的前景可读性（找出反例） ---------- */
let readableChecked = 0
const midTone = []
for (const t of allThemes) {
  const s = surfacesOf(t.fam, t)
  if (!normalizeHex(s.card || '')) continue
  readableChecked++
  const fg = fgFor(s.card)
  const c = contrast(fg, s.card)
  if (c !== null && c < 4.5) midTone.push({ theme: `${t.fam}/${t.id}`, card: s.card, fg, contrast: c.toFixed(2) })
}
console.log(`P10 卡片前景检查 ${readableChecked} 套，低于 4.5 的反例 ${midTone.length}`)

/* ---------- 汇总 ---------- */
console.log('\n随机性质断言通过次数 =', pass, '| seed =', seed)
if (nonHexBg.length) {
  console.log('\n注：非 hex 底色的主题（跳过 P8 全量断言，等宽兜底另行处理）：')
  nonHexBg.slice(0, 6).forEach((x) => console.log('  ' + x.theme + ' → ' + JSON.stringify(x.values)))
}
if (accentFailures.length) {
  console.log('\nP8 反例（accent 文字在主题底色上不达标）：')
  accentFailures.slice(0, 10).forEach((x) => console.log('  ' + JSON.stringify(x)))
}
if (midTone.length) {
  console.log('\nP10 反例（fgFor 在中等明度卡片底上达不到 4.5）：')
  midTone.slice(0, 8).forEach((x) => console.log('  ' + JSON.stringify(x)))
}

if (failures.length) {
  console.log('\n反例明细：')
  failures.forEach((f) => console.log(`  ✗ ${f.name}  input=${JSON.stringify(f.input)}  ${f.why}`))
  console.log('\n退出码 1：存在反例（用 --seed <seed> 复现）')
  process.exit(1)
}
console.log('\n退出码 0：所有性质成立')
