// Runs the examples in Markdown pages: node scripts/guide-check.mjs [page...]
//
// Without pages, it checks README.md and everything in docs/guide. It needs .haemo/bin/haemo, which
// scripts/haemo builds, and `blood` on the PATH.
//
// Every page gets a project of its own, called `shop`, and its code blocks are used in order. Comments
// right above a block say how, and are not shown to readers:
//
//   <!-- project: init -->     start with what `haemo init` makes, `cart` for examples/cart, or `empty`
//                              for no features and steps. Without this, there is not even a haemo.toml
//   <!-- file: PATH -->        write the block to this file
//   <!-- append: PATH -->      add the block to the end of this file
//   <!-- exits: N -->          this `sh` block must exit with N instead of 0
//   <!-- output -->            the last `sh` block must have printed this. A line `...` skips lines
//   <!-- skip: REASON -->      do not check this block
//
// `sh` blocks are run. If files were written after the last one, `haemo test` is run at the end. A
// `blood`, `gherkin`, `sh`, `toml` or `yaml` block that nothing would check is an error.
import { spawn } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const bin = join(root, '.haemo/bin')
const CHECKED = ['blood', 'gherkin', 'sh', 'toml', 'yaml']
const DIRECTIVES = ['file', 'append', 'exits', 'output', 'skip']

/** The code blocks of a page, with the directives above each. Lines count from 1. */
function readPage(text, problem) {
  const page = { project: 'new', blocks: [], links: [] }
  let directives = {}
  let block = null
  text.split('\n').forEach((line, i) => {
    const at = i + 1
    if (block) {
      if (line.trim() === '```') {
        page.blocks.push(block)
        block = null
      } else block.lines.push(line.startsWith(block.indent) ? line.slice(block.indent.length) : line)
      return
    }
    const fence = line.match(/^(\s*)```(\S*)/)
    if (fence) {
      block = { language: fence[2], indent: fence[1], line: at, lines: [], directives }
      directives = {}
      return
    }
    const comment = line.match(/^\s*<!--\s*(\w+)(?::\s*(.*?))?\s*-->\s*$/)
    if (comment) {
      const [, name, value = ''] = comment
      if (name === 'project') page.project = value
      else if (DIRECTIVES.includes(name)) directives[name] = value
      else problem(at, `there is no directive "${name}"`)
      return
    }
    if (line.trim() !== '' && Object.keys(directives).length > 0) {
      problem(at, 'the comment above belongs to a code block, but there is none here')
      directives = {}
    }
    for (const link of line.matchAll(/\]\(([^)\s]+)\)/g)) page.links.push({ line: at, target: link[1] })
  })
  if (block) problem(block.line, 'this code block has no end')
  return page
}

/** Runs a program, and returns its exit code and everything it printed. */
function run(command, args, cwd) {
  return new Promise((done) => {
    const env = { ...process.env, PATH: `${bin}${delimiter}${process.env.PATH}`, NO_COLOR: '1', PWD: cwd }
    const child = spawn(command, args, { cwd, env, stdio: ['ignore', 'pipe', 'pipe'] })
    let output = ''
    for (const stream of [child.stdout, child.stderr]) stream.setEncoding('utf8').on('data', (text) => (output += text))
    child.on('error', (e) => done({ code: 127, output: String(e) }))
    child.on('close', (code) => done({ code: code ?? 255, output }))
  })
}

/** Makes a workspace with the `haemo` package and a project, and returns the project's folder. */
async function makeProject(kind, workspace) {
  mkdirSync(join(workspace, 'pkg'), { recursive: true })
  cpSync(join(root, 'pkg/haemo'), join(workspace, 'pkg/haemo'), { recursive: true, filter: (path) => !path.endsWith('_tests.blood') })
  const toolchain = readFileSync(join(root, 'workspace.blood'), 'utf8').match(/toolchain: "[^"]*"/)[0]
  writeFileSync(join(workspace, 'workspace.blood'), `Workspace {\n    ${toolchain}\n    members: ["pkg/haemo", "shop"]\n}\n`)
  const project = join(workspace, 'shop')
  if (kind === 'cart') {
    cpSync(join(root, 'examples/cart'), project, { recursive: true })
  } else {
    mkdirSync(project)
    writeFileSync(join(project, 'package.blood'), 'Package {\n    name: "shop"\n    deps: [Dep { name: "haemo", caps: [] }]\n}\n')
    if (kind === 'init') {
      const made = await run('haemo', ['init'], project)
      if (made.code !== 0) throw new Error(`haemo init failed: ${made.output}`)
    } else if (kind === 'empty') writeFileSync(join(project, 'haemo.toml'), '')
    else if (kind !== 'new') throw new Error(`there is no project "${kind}"`)
  }
  return project
}

const trimLines = (text) => text.split('\n').map((l) => l.trimEnd()).join('\n').trim()

/** Whether `output` has every part of `wanted`, in order. Lines that are only `...` separate the parts. */
function hasOutput(output, wanted) {
  let at = 0
  const got = `\n${trimLines(output)}\n`
  for (const part of wanted.split(/^\s*\.\.\.\s*$/m)) {
    const lines = part.split('\n').map((l) => l.trimEnd()).join('\n').replace(/^\n+|\n+$/g, '')
    if (lines === '') continue
    const found = got.indexOf(`\n${lines}\n`, at)
    if (found < 0) return false
    at = found + lines.length + 1
  }
  return true
}

/** Checks a page, and returns its problems as `{ line, message }`. */
async function checkPage(path) {
  const problems = []
  const problem = (line, message) => problems.push({ line, message })
  const page = readPage(readFileSync(path, 'utf8'), problem)
  for (const { line, target } of page.links) {
    if (/^[a-z]+:/.test(target) || target.startsWith('#')) continue
    if (!existsSync(join(dirname(path), target.split('#')[0]))) problem(line, `the link to ${target} leads nowhere`)
  }
  for (const b of page.blocks) {
    const d = b.directives
    if (d.skip === '') problem(b.line, 'a skipped block needs a reason')
    if (b.language === '') problem(b.line, 'this code block does not say what language it is in')
    const used = 'file' in d || 'append' in d || 'skip' in d || b.language === 'sh'
    if (CHECKED.includes(b.language) && !used) problem(b.line, `nothing checks this ${b.language} block; say which file it is, or why it is skipped`)
  }
  const active = page.blocks.filter((b) => !('skip' in b.directives) && (b.language === 'sh' || Object.keys(b.directives).length > 0))
  if (problems.length > 0 || active.length === 0) return problems

  const workspace = mkdtempSync(join(tmpdir(), 'haemo-guide-'))
  try {
    const project = await makeProject(page.project, workspace)
    let folder = project
    /** Which lines of the page are in which file: `{ path, start, count, line }`. */
    const written = []
    let changed = null
    let last = null

    // The place on the page that `output` is about, if it names a line that came from the page.
    const placeOf = (output, otherwise) => {
      for (const [, file, number] of output.matchAll(/([\w./-]+\.(?:feature|blood|toml)):(\d+)/g)) {
        const n = Number(number)
        const from = written.findLast((w) => (file === w.path || file.endsWith(`/${w.path}`)) && n >= w.start && n < w.start + w.count)
        if (from) return from.line + n - from.start
      }
      return otherwise
    }
    const expectRun = async (command, args, wanted, line, what) => {
      last = await run(command, args, folder)
      if (last.code === wanted) return true
      problem(placeOf(last.output, line), `${what} exited with ${last.code}, not ${wanted}:\n${last.output.trim()}`)
      return false
    }

    for (const b of active) {
      const d = b.directives
      const text = `${b.lines.join('\n')}\n`
      if ('file' in d || 'append' in d) {
        const inner = d.file ?? d.append
        const full = join(project, inner)
        const before = 'append' in d && existsSync(full) ? `${readFileSync(full, 'utf8').trimEnd()}\n\n` : ''
        mkdirSync(dirname(full), { recursive: true })
        writeFileSync(full, before + text)
        if ('file' in d) for (let i = written.length - 1; i >= 0; i--) if (written[i].path === inner) written.splice(i, 1)
        written.push({ path: inner, start: before.split('\n').length, count: b.lines.length, line: b.line + 1 })
        changed = b
      } else if (b.language === 'sh') {
        // The folder is kept for the next block, as in a terminal.
        const kept = join(workspace, 'pwd.txt')
        if (!(await expectRun('sh', ['-c', `set -e\ntrap 'pwd > "${kept}"' EXIT\n${text}`], Number(d.exits ?? 0), b.line, 'this'))) return problems
        folder = readFileSync(kept, 'utf8').trim()
        changed = null
      } else if ('output' in d) {
        if (last === null) problem(b.line, 'no command comes before this output')
        else if (!hasOutput(last.output, text)) problem(b.line, `the command printed something else:\n${last.output.trim()}`)
      }
    }
    if (changed) {
      folder = project
      await expectRun('haemo', ['test'], 0, changed.line, '`haemo test` with these files')
    }
  } finally {
    rmSync(workspace, { recursive: true, force: true })
  }
  return problems
}

const guide = join(root, 'docs/guide')
const pages = process.argv.length > 2
  ? process.argv.slice(2).map((p) => resolve(p))
  : [join(root, 'README.md'), ...readdirSync(guide).filter((f) => f.endsWith('.md')).sort().map((f) => join(guide, f))]
if (!existsSync(join(bin, 'haemo'))) {
  console.error('guide-check: there is no .haemo/bin/haemo; run ./scripts/haemo --version, which builds it')
  process.exit(2)
}

// Some at a time, because each of them runs Blood.
const results = new Map()
const left = [...pages]
await Promise.all([1, 2, 3, 4].map(async () => {
  while (left.length > 0) {
    const path = left.shift()
    results.set(path, await checkPage(path).catch((e) => [{ line: 1, message: e.message }]))
  }
}))
let failed = 0
for (const path of pages) {
  for (const { line, message } of results.get(path)) {
    failed++
    console.error(`${relative(process.cwd(), path)}:${line}: ${message}`)
  }
}
console.log(`${pages.length} pages, ${failed} problems`)
process.exit(failed > 0 ? 1 : 0)
