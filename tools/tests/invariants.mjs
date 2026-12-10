#!/usr/bin/env node
/**
 * tools/tests/invariants.mjs
 *
 * 隐式不变量的机械化检查（零依赖）。每条不变量对应一类已修 bug 或设计承诺；
 * 通过 = 在当前全量数据/源码上成立（穷举，不是抽样）；失败 = 给出反例位置。
 *
 * 用法：node tools/tests/invariants.mjs
 * 退出码：0 = 全部成立；1 = 存在反例。
 */
import fs from 'node:fs'
import path from 'node:path'
import { contrast, normalizeHex } from '../../src/data/color.ts'

const ROOT = path.resolve(import.meta.dirname, '..', '..')
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8')
const exists = (rel) => fs.existsSync(path.join(ROOT, rel))

let pass = 0
const fails = []
function check(id, ok, detail) {
  if (ok) { pass++; return }
  fails.push({ id, detail })
}

/* ---------- 1. 写死的激活态（Tab 高亮 bug 的守卫） ---------- */
{
  // App.tsx 只在海选模式渲染，它的字面量 on 是合法的（归属由 INV-4 校验），
  // 这里只守住可复用组件：它们不得把激活态写死。
  const files = ['src/components/PaletteGallery.tsx', 'src/components/CustomSelect.tsx']
  const offenders = []
  for (const f of files) {
    const s = read(f)
    const re = /className="([^"]*)"/g
    let m
    while ((m = re.exec(s)) !== null) {
      const cls = m[1]
      if (/(^|\s)(on|active|current|selected)(\s|$)/.test(cls)) {
        offenders.push(`${f}  className="${cls}"`)
      }
    }
  }
  check('INV-1 工作台外壳无字面量激活态', offenders.length === 0, offenders.join('; ') || '')
}

/* ---------- 2. 顶栏不得设置 overflow（下拉被裁切 bug 的守卫） ---------- */
{
  const css = read('src/index.css')
  const offenders = []
  for (const sel of ['.sim-top', '.top']) {
    const re = new RegExp('^' + sel.replace('.', '\\.') + '\\s*\\{([\\s\\S]*?)\\}', 'm')
    const m = re.exec(css)
    if (!m) { offenders.push(sel + ' 规则缺失'); continue }
    if (/overflow(-[xy])?\s*:/.test(m[1])) offenders.push(sel + ' 含 overflow: ' + m[1].replace(/\s+/g, ' ').slice(0, 80))
  }
  check('INV-2 顶栏不设置 overflow', offenders.length === 0, offenders.join('; ') || '')
}

/* ---------- 3. 文本输入聚焦只改边框色（双边框 bug 的守卫） ---------- */
{
  const css = read('src/index.css')
  const inputs = ['gal-search', 'sim-search', 'sim-search-lg', 'input', 'export-text']
  const missingOutline = []
  const widthChanges = []
  for (const name of inputs) {
    const sel = '.' + name
    // 我们的实现把 5 个输入写在同一个分组选择器里（末尾一项不带逗号），
    // 因此用「选择器出现 + 其后 400 字符内出现 outline: none」判断。
    const fv = new RegExp(sel.replace('.', '\\.') + ':focus-visible[\\s\\S]{0,400}?\\{[^}]*outline:\\s*none', 'm')
    if (!fv.test(css)) missingOutline.push(name)
    const focus = new RegExp(sel.replace('.', '\\.') + ':focus\\s*\\{([^}]*)\\}', 'm')
    const m = focus.exec(css)
    if (m && /border(-width)?\s*:/.test(m[1])) widthChanges.push(name)
  }
  check('INV-3 输入聚焦清除 outline', missingOutline.length === 0, 'missing: ' + missingOutline.join(','))
  check('INV-3b 输入聚焦不改边框宽度', widthChanges.length === 0, 'changed: ' + widthChanges.join(','))
}

/* ---------- 4. 两个视图各自的激活 Tab 正确（Tab 错位 bug 的守卫） ---------- */
{
  const app = read('src/App.tsx')
  const sim = read('src/components/AppSim.tsx')
  const galActive = /className="on"[\s\S]{0,80}?调色板海选/.test(app) || /aria-current="page"[\s\S]{0,80}?调色板海选/.test(app)
  // 必须同时满足：class 含 on、带 aria-current、按钮文本是「仿真」
  const simActive = /className="on"[\s\S]{0,200}?aria-current="page"[\s\S]{0,40}?仿真/.test(sim)
  const simGalleryNotOn = !/className="on"[\s\S]{0,120}?海选/.test(sim)
  check('INV-4 海选视图激活「调色板海选」', galActive, '')
  check('INV-4b 仿真视图激活「仿真」且海选不带 on', simActive && simGalleryNotOn, '')
}

/* ---------- 5. 版本号不得写死在源码（v0.1 bug 的守卫） ---------- */
{
  const files = ['src/App.tsx', 'src/components/AppSim.tsx', 'src/components/PaletteGallery.tsx']
  const offenders = []
  for (const f of files) {
    const s = read(f)
    const re = /ThemeVault\s+v\d+\.\d+/g
    let m
    while ((m = re.exec(s)) !== null) offenders.push(`${f}: ${m[0]}`)
  }
  check('INV-5 源码不写死版本号', offenders.length === 0, offenders.join('; '))
}

/* ---------- 6. 概览主题总数取自真实数据（152/151 bug 的守卫） ---------- */
{
  const sim = read('src/components/AppSim.tsx')
  const hardcoded = /label:\s*'主题总数'[\s\S]{0,40}?value:\s*'\d+'/.test(sim)
  const derived = /STATS\(allThemes\.length\)/.test(sim)
  check('INV-6 主题总数不写死且取 allThemes.length', !hardcoded && derived, '')
}

/* ---------- 7. 真实控件不得是死按钮；演示内容的死按钮数量有上限 ---------- */
{
  const strictFiles = ['src/App.tsx', 'src/components/PaletteGallery.tsx', 'src/components/CustomSelect.tsx']
  const offenders = []
  for (const f of strictFiles) {
    const s = read(f)
    const re = /<button([^>]*)>/g
    let m
    while ((m = re.exec(s)) !== null) {
      const attrs = m[1]
      if (/onClick|disabled|type="submit"/.test(attrs)) continue
      offenders.push(`${f} @${s.slice(0, m.index).split('\n').length}`)
    }
  }
  check('INV-7 工作台外壳无死按钮', offenders.length === 0, offenders.join('; '))

  // 演示界面（AppSim 的 mock 页 + examples）允许静态控件，但数量不得增长
  const allowed = { 'src/components/AppSim.tsx': 26 }
  const counted = {}
  for (const f of ['src/components/AppSim.tsx']) {
    const s = read(f)
    const re = /<button([^>]*)>/g
    let m
    let n = 0
    while ((m = re.exec(s)) !== null) if (!/onClick|disabled|type="submit"/.test(m[1])) n++
    counted[f] = n
  }
  const over = Object.entries(allowed).filter(([f, max]) => (counted[f] || 0) > max)
  check('INV-7b 演示页死按钮数量不增长', over.length === 0, over.map(([f, max]) => `${f}: ${counted[f]} > ${max}`).join('; '))
}

/* ---------- 8. 图标按钮必须有可访问名称；无空链接 ---------- */
{
  const files = []
  const walk = (dir) => {
    for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
      const rel = path.join(dir, e.name)
      if (e.isDirectory()) walk(rel)
      else if (/\.tsx$/.test(e.name)) files.push(rel)
    }
  }
  walk('src/components')
  files.push('src/App.tsx')

  const unnamed = []
  const emptyLinks = []
  for (const f of files) {
    const s = read(f)
    const re = /<button([^>]*)>([\s\S]*?)<\/button>/g
    let m
    while ((m = re.exec(s)) !== null) {
      const text = m[2].replace(/<[^>]+>/g, '').replace(/\{[^}]*\}/g, 'X').trim()
      if (!text && !/aria-label|aria-labelledby|title/.test(m[1])) {
        unnamed.push(`${f} @${s.slice(0, m.index).split('\n').length}`)
      }
    }
    const linkRe = /<a([^>]*)>/g
    while ((m = linkRe.exec(s)) !== null) {
      if (/href="#"/.test(m[1]) || /href=""/.test(m[1])) emptyLinks.push(`${f} @${s.slice(0, m.index).split('\n').length}`)
    }
  }
  check('INV-8 图标按钮有可访问名称', unnamed.length === 0, unnamed.slice(0, 5).join('; '))
  check('INV-8b 无空链接', emptyLinks.length === 0, emptyLinks.slice(0, 5).join('; '))
}

/* ---------- 9. 弹窗语义 ---------- */
{
  const sim = read('src/components/AppSim.tsx')
  check('INV-9 弹窗具备 dialog 语义', /role="dialog"/.test(sim) && /aria-modal="true"/.test(sim), '')
}

/* ---------- 10. --tv-* 引用 ⊆ 定义（含 App 注入的字体变量） ---------- */
{
  const cssFiles = ['src/index.css', 'src/styles/examples.css', 'src/styles/examples-p1.css', 'src/styles/examples-p2.css']
  const refs = new Set()
  for (const f of cssFiles) {
    const s = read(f)
    const re = /var\((--tv-[a-zA-Z0-9-]+)/g
    let m
    while ((m = re.exec(s)) !== null) refs.add(m[1])
  }
  const tv = read('src/data/tv.ts')
  const returned = tv.slice(tv.indexOf('return {'), tv.indexOf('\n  }', tv.indexOf('return {')))
  const defined = new Set()
  const re = /'(--tv-[a-zA-Z0-9-]+)'/g
  let m
  while ((m = re.exec(returned)) !== null) defined.add(m[1])
  for (const v of ['--tv-font-heading', '--tv-font-body', '--tv-font-code', '--tv-font-ui']) defined.add(v)
  const missing = [...refs].filter((r) => !defined.has(r))
  check('INV-10 CSS 引用的 --tv-* 均有定义', missing.length === 0, missing.join(','))
}

/* ---------- 11. 主题数据不变量 ---------- */
{
  const INDEX = JSON.parse(read('INDEX.json'))
  const themes = INDEX.families.flatMap((f) => f.themes.map((t) => ({ fam: f.family, ...t })))
  const nums = themes.map((t) => t.number).sort((a, b) => a - b)
  const contiguous = nums.every((n, i) => n === i + 1)
  check('INV-11 主题编号连续且唯一', contiguous, `count=${nums.length}`)

  const missingReq = themes.filter((t) => (t.requiredMissing || []).length > 0)
  check('INV-11b required 角色无缺失', missingReq.length === 0, missingReq.slice(0, 5).map((t) => t.id).join(','))

  const outContract = themes.filter((t) => (t.outOfContractRoles || []).length > 0)
  check('INV-11c 无越界角色', outContract.length === 0, outContract.slice(0, 5).map((t) => t.id).join(','))

  // 对比度字段与 tokens 重算一致（允许 0.02 的舍入差）
  const drift = []
  const maps = {}
  for (const f of INDEX.families) maps[f.family] = f.l1RoleMap || null
  for (const t of themes) {
    const tk = t.tokens || {}
    const tc = t.textContrast || {}
    // textContrast 的口径由家族的 l1RoleMap 决定（ergemd 的 textMutedOnBg 取自 text-secondary）
    const map = maps[t.fam] || {}
    const roleOf = (l1) => map[l1] || l1
    const pairs = [
      [roleOf('text'), tc.textOnBg],
      [roleOf('text-muted'), tc.textMutedOnBg],
      [roleOf('text-dim'), tc.textDimOnBg],
    ]
    const bgRole = t.fam === 'ergemd' ? 'bg-page' : t.fam === 'opencode' ? 'background' : 'bg'
    const bg = tk[bgRole]
    if (!normalizeHex(bg || '')) continue
    for (const [role, stored] of pairs) {
      if (stored == null) continue
      const v = tk[role]
      if (!normalizeHex(v || '')) continue
      const actual = contrast(v, bg)
      if (actual === null) continue
      if (Math.abs(actual - stored) > 0.02) drift.push(`${t.fam}/${t.id}.${role}: stored=${stored} actual=${actual.toFixed(2)}`)
    }
  }
  check('INV-11d textContrast 与 tokens 重算一致', drift.length === 0, drift.slice(0, 5).join('; '))

  // 品牌色对比度一致
  const brandDrift = []
  for (const t of themes) {
    const b = t.brand
    if (!b || !normalizeHex(b.color || '')) continue
    const white = contrast(b.color, '#ffffff')
    const black = contrast(b.color, '#000000')
    if (white === null || black === null) continue
    if (Math.abs(white - b.contrast.white) > 0.02 || Math.abs(black - b.contrast.black) > 0.02) {
      brandDrift.push(`${t.fam}/${t.id}: white=${b.contrast.white}/${white.toFixed(2)} black=${b.contrast.black}/${black.toFixed(2)}`)
    }
  }
  check('INV-11e brand 对比度与源色一致', brandDrift.length === 0, brandDrift.slice(0, 5).join('; '))
}

/* ---------- 12. 首页默认主题 / 卡片交互语义 ---------- */
{
  const app = read('src/App.tsx')
  const defaultOk = /family === 'erge' && t\.theme\.id === 'dark'/.test(app)
  check('INV-12 首访默认 #001 夜灯', defaultOk, '')

  const cardJump = /onSelect=\{[^}]*setMode\('sim'\)/.test(app)
  check('INV-12b 卡片点击不再跳转', !cardJump, '')
  const openHandler = /onOpen=\{/.test(app) && /查看界面 →/.test(read('src/components/PaletteGallery.tsx'))
  check('INV-12c 跳转由「查看界面 →」承担', openHandler, '')
}

/* ---------- 13. 色块复制存在且不冒泡 ---------- */
{
  const pg = read('src/components/PaletteGallery.tsx')
  const hasCopy = /pg-sw-color[\s\S]{0,400}?copyHex\(v\)/.test(pg) && /stopPropagation/.test(pg)
  check('INV-13 点色块复制且不冒泡', hasCopy, '')
  const css = read('src/index.css')
  const swBlock = /\.pg-sw-color\s*\{([^}]*)\}/.exec(css)
  const cursor = !!(swBlock && /cursor:\s*copy/.test(swBlock[1]))
  check('INV-13b 色块有 copy 光标提示', cursor, '')
}

/* ---------- 14. 下拉统一（原生 select 不得回到工作台外壳） ---------- */
{
  for (const f of ['src/App.tsx', 'src/components/PaletteGallery.tsx']) {
    const s = read(f)
    const natives = (s.match(/<select\b/g) || []).length
    check(`INV-14 ${f} 不使用原生 select`, natives === 0, `count=${natives}`)
  }
  const cs = read('src/components/CustomSelect.tsx')
  check('INV-14b CustomSelect 支持 ESC 关闭', /key === 'Escape'/.test(cs), '')
}

/* ---------- 15. 窄屏外观弹层 ---------- */
{
  const css = read('src/index.css')
  const hidden = /\.sim-top \.sim-appearance\s*\{[^}]*display:\s*none/.test(css)
  const shown = /@media \(max-width: 960px\)[\s\S]*?\.sim-top \.sim-appearance\s*\{[^}]*display:\s*inline-flex/.test(css)
  const ctrlsHidden = /@media \(max-width: 960px\)[\s\S]*?\.sim-top \.top-ctrls\s*\{[^}]*display:\s*none/.test(css)
  check('INV-15 外观按钮桌面隐藏、窄屏显示且下拉收起', hidden && shown && ctrlsHidden, '')
  const sim = read('src/components/AppSim.tsx')
  check('INV-15b 外观弹层含主题与字体列表', /appearance-list/.test(sim) && /fontSchemes\.map/.test(sim), '')
}

/* ---------- 16. 搜索框 placeholder 已显式设色 ---------- */
{
  const css = read('src/index.css')
  check('INV-16 placeholder 使用主题色', /\.gal-search::placeholder\s*\{[^}]*color:\s*var\(--tv-dim\)/.test(css), '')
}

/* ---------- 17. 禁止回到硬编码语义色（AA 徽标 bug 的守卫） ---------- */
{
  const files = ['src/components/PaletteGallery.tsx', 'src/components/AppSim.tsx', 'src/App.tsx', 'src/index.css']
  const forbidden = ['#6ee787', '#ff8a80']
  const hits = []
  for (const f of files) {
    const s = read(f).toLowerCase()
    for (const c of forbidden) if (s.includes(c)) hits.push(`${f}: ${c}`)
  }
  check('INV-17 无写死的通过/失败绿红色', hits.length === 0, hits.join('; '))
}

/* ---------- 18. accent 作文字色必须走可读档（accent 对比度 bug 的守卫） ---------- */
{
  const cssFiles = ['src/index.css', 'src/styles/examples.css', 'src/styles/examples-p1.css', 'src/styles/examples-p2.css']
  const offenders = []
  for (const f of cssFiles) {
    const s = read(f)
    const re = /(^|\n)\s*color:\s*var\(--tv-accent\)\s*;/g
    let m
    while ((m = re.exec(s)) !== null) offenders.push(`${f} @${s.slice(0, m.index).split('\n').length}`)
  }
  check('INV-18 accent 不再直接作文字色（改用 --tv-accent-text）', offenders.length === 0, offenders.slice(0, 5).join('; '))
}

/* ---------- 汇总 ---------- */
console.log(`不变量检查：PASS ${pass} / FAIL ${fails.length}`)
if (fails.length) {
  console.log('\n反例：')
  for (const f of fails) console.log(`  ✗ ${f.id}  ${f.detail}`)
  console.log('\n退出码 1：存在不成立的不变量')
  process.exit(1)
}
console.log('退出码 0：所有不变量成立')
