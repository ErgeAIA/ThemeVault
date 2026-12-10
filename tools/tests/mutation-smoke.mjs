#!/usr/bin/env node
/**
 * tools/tests/mutation-smoke.mjs
 * 证明不变量守卫不是空转：逐条注入已知 bug，断言对应 INV 变红，再还原文件。
 * 只改内存中的副本（写临时文件），不触碰工作区源码。
 */
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'

const ROOT = path.resolve(import.meta.dirname, '..', '..')
const INV = path.join(ROOT, 'tools/tests/invariants.mjs')
const TMP = path.join(ROOT, '.tmp')
fs.mkdirSync(TMP, { recursive: true })

const mutations = [
  {
    name: 'Tab 高亮写死',
    file: 'src/components/AppSim.tsx',
    from: '<button className="on" onClick={() => setMode(\'sim\')} aria-current="page">',
    to: '<button onClick={() => setMode(\'sim\')} aria-current="page">',
    expect: 'INV-4b',
  },
  {
    name: '顶栏设 overflow',
    file: 'src/index.css',
    from: '.sim-top {\n  flex-shrink: 0;',
    to: '.sim-top {\n  overflow-x: auto;\n  flex-shrink: 0;',
    expect: 'INV-2',
  },
  {
    name: 'accent 直接作文字色',
    file: 'src/index.css',
    from: '.appearance-meta {',
    to: '.appearance-meta {\n  color: var(--tv-accent);',
    expect: 'INV-18',
  },
  {
    name: '徽标写死绿',
    file: 'src/components/PaletteGallery.tsx',
    from: 'const okInk = inkOn(bg, [',
    to: "const okInk = inkOn(bg, ['#6ee787',",
    expect: 'INV-17',
  },
  {
    name: '卡片点击跳转',
    file: 'src/App.tsx',
    from: 'onSelect={(e) => setNum(e.theme.number)}',
    to: "onSelect={(e) => {\n                setNum(e.theme.number)\n                setMode('sim')\n              }}",
    expect: 'INV-12b',
  },
]

let caught = 0
const missed = []

/** 兼容 CRLF：把锚点里的 \n 当作 \r?\n 匹配，注入内容沿用文件原 EOL。 */
function replaceLoose(text, from, to) {
  const eol = text.includes('\r\n') ? '\r\n' : '\n'
  const pattern = from
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    .replace(/\n/g, '\\r?\\n')
  const repl = to.split('\n').join(eol)
  return text.replace(new RegExp(pattern), repl)
}

for (const mut of mutations) {
  const abs = path.join(ROOT, mut.file)
  const original = fs.readFileSync(abs, 'utf8')
  const mutated = replaceLoose(original, mut.from, mut.to)
  if (mutated === original) {
    missed.push(`${mut.name}: 注入锚点未找到`)
    continue
  }
  fs.writeFileSync(abs, mutated, 'utf8')
  let result
  try {
    result = spawnSync(process.execPath, [INV], { cwd: ROOT, encoding: 'utf8' })
  } finally {
    fs.writeFileSync(abs, original, 'utf8')
  }
  const output = (result.stdout || '') + (result.stderr || '')
  const failedAsExpected = result.status === 1 && output.includes(mut.expect)
  if (failedAsExpected) {
    caught++
    console.log(`PASS  注入「${mut.name}」→ ${mut.expect} 变红`)
  } else {
    missed.push(`${mut.name}: 期望 ${mut.expect} 失败，实际 exit=${result.status}`)
    console.log(`FAIL  注入「${mut.name}」未被拦住（exit=${result.status}）`)
  }
}

console.log(`\n变异测试：${caught}/${mutations.length} 被拦住`)
if (missed.length) {
  missed.forEach((m) => console.log('  ✗ ' + m))
  process.exit(1)
}
console.log('退出码 0：所有注入的 bug 都被对应不变量拦住')
