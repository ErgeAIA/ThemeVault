#!/usr/bin/env node
/**
 * tools/tests/number-stability.mjs
 *
 * 编号不变量的行为测试：直接调用 scripts/gen_index.py 的 assign_numbers /
 * renumber_themes（注入旧编号映射），验证「已有编号永不变、新增取 max+1」。
 *
 * 用法：node tools/tests/number-stability.mjs
 * 退出码：0 = 全部成立；1 = 存在反例。
 */
import { spawnSync } from 'node:child_process'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..', '..')

const PROGRAM = String.raw`
import json, sys
sys.path.insert(0, 'scripts')
import gen_index as g

def fam(name, ids):
    return {"family": name, "themes": [{"id": i} for i in ids]}

cases = []

# 1) 首次运行：无旧编号 → 按遍历顺序 1..N
fams = [fam('a', ['x', 'y']), fam('b', ['z'])]
g.assign_numbers(fams, {})
cases.append({
    "name": "首次运行按遍历顺序 1..N",
    "numbers": [{f["family"]: [t["number"] for t in f["themes"]]} for f in fams],
})

# 2) 已有编号全部保留（即使遍历顺序变化）
fams = [fam('b', ['z']), fam('a', ['y', 'x'])]
old = {('a', 'x'): 1, ('a', 'y'): 2, ('b', 'z'): 3}
g.assign_numbers(fams, old)
cases.append({
    "name": "已有编号不随遍历顺序变化",
    "numbers": [{f["family"]: [t["number"] for t in f["themes"]]} for f in fams],
})

# 3) 新增主题取 max+1，依次递增，插在中间也不影响旧号
fams = [fam('a', ['new', 'x', 'y', 'another'])]
old = {('a', 'x'): 7, ('a', 'y'): 9}
g.assign_numbers(fams, old)
cases.append({
    "name": "新增取 max+1 并递增",
    "numbers": [{f["family"]: [t["number"] for t in f["themes"]]} for f in fams],
})

# 4) 编号有空洞时仍取 max+1（不填补空洞，避免复用已删除主题的编号）
fams = [fam('a', ['n1', 'n2'])]
old = {('a', 'gone'): 100, ('a', 'x'): 3}
g.assign_numbers(fams, old)
cases.append({
    "name": "空洞不复用，取 max+1",
    "numbers": [{f["family"]: [t["number"] for t in f["themes"]]} for f in fams],
})

# 5) 一次性重排：erge 置顶按 id 升序，其余按旧号升序
fams = [fam('erge', ['dark', 'light']), fam('x', ['a', 'b']), fam('y', ['c'])]
old = {('erge', 'dark'): 151, ('erge', 'light'): 152, ('x', 'a'): 1, ('x', 'b'): 2, ('y', 'c'): 3}
g.RENUMBER_HEAD_FAMILIES = ['erge']
moved = g.renumber_themes(fams, old=old)
cases.append({
    "name": "一次性重排",
    "numbers": [{f["family"]: [t["number"] for t in f["themes"]]} for f in fams],
    "moved": {f"{k[0]}/{k[1]}": list(v) for k, v in moved.items()},
})

print(json.dumps(cases, ensure_ascii=False))
`

const candidates = process.platform === 'win32' ? ['python', 'py'] : ['python3', 'python']
let out = null
for (const exe of candidates) {
  const r = spawnSync(exe, ['-c', PROGRAM], { cwd: ROOT, encoding: 'utf8' })
  if (r.status === 0) { out = r.stdout; break }
}
if (!out) {
  console.error('无法运行 Python（尝试: ' + candidates.join(', ') + '）')
  process.exit(2)
}

const cases = JSON.parse(out)
const fails = []
const expect = (name, actual, want) => {
  if (JSON.stringify(actual) !== JSON.stringify(want)) {
    fails.push(`${name}: 期望 ${JSON.stringify(want)} 实得 ${JSON.stringify(actual)}`)
  }
}

// 1) 1..3
expect('首次运行按遍历顺序 1..N', cases[0].numbers, [{ a: [1, 2] }, { b: [3] }])
// 2) b/z=3, a/y=2, a/x=1
expect('已有编号不随遍历顺序变化', cases[1].numbers, [{ b: [3] }, { a: [2, 1] }])
// 3) new=10, x=7, y=9, another=11
expect('新增取 max+1 并递增', cases[2].numbers, [{ a: [10, 7, 9, 11] }])
// 4) n1=101, n2=102
expect('空洞不复用，取 max+1', cases[3].numbers, [{ a: [101, 102] }])
// 5) erge 置顶 dark=1 light=2，其余按旧号 3/4/5
expect('一次性重排', cases[4].numbers, [{ erge: [1, 2] }, { x: [3, 4] }, { y: [5] }])
expect('重排映射记录旧→新', cases[4].moved['erge/dark'], [151, 1])

console.log(`编号不变量：检查 5 组，失败 ${fails.length}`)
if (fails.length) {
  fails.forEach((f) => console.log('  ✗ ' + f))
  process.exit(1)
}
console.log('退出码 0：编号分配保持「已有不变、新增 max+1、空洞不复用」')
