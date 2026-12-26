// Builds the website and checks it in Chrome. Prints the title of each check that passes.
import { spawnSync } from 'node:child_process'
import { existsSync, cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, appendFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright-core'

const here = import.meta.dirname
const guide = join(here, '../docs/guide')
const work = mkdtempSync(join(tmpdir(), 'haemo-site-test.'))
const out = join(work, 'site')
const build = (...args) => spawnSync(process.execPath, [join(here, 'build.mjs'), ...args], { encoding: 'utf8' })
const need = (ok, message) => { if (!ok) throw new Error(message) }
const read = (path) => readFileSync(join(out, path), 'utf8')

let failures = 0
async function check(title, run) {
  try {
    await run()
    console.log(title)
  } catch (error) {
    failures += 1
    console.error(`failed: ${title}\n${error.message}`)
  }
}

const built = build('--out', out)
need(built.status === 0, built.stderr)
const names = readdirSync(guide).filter((f) => f.endsWith('.md') && f !== 'README.md').map((f) => f.slice(0, -3))
const pages = ['index.html', ...names.map((n) => `docs/${n}.html`)]

await check('[website] Landing page leads to the guide', () => {
  const landing = read('index.html')
  for (const name of names) need(landing.includes(`href="docs/${name}.html"`), `no link to ${name}`)
  need(/id="setup"[\s\S]*blood pkg add github:gamesbrainiac\/haemoglobin/.test(landing), 'no setup steps')
})

await check('[website] Agent instructions', () => {
  need(read('index.html').includes('docs/agents.md'), 'the landing page does not name the agent guide')
  const list = read('llms.txt')
  for (const name of names) {
    need(list.includes(`/docs/${name}.md)`), `llms.txt does not list ${name}`)
    need(!read(`docs/${name}.md`).includes('<!--'), `${name}.md shows comments for guide-check`)
  }
})

await check('[website] Broken link', () => {
  const copy = join(work, 'guide')
  cpSync(guide, copy, { recursive: true })
  appendFileSync(join(copy, 'tags.md'), '\n[nowhere](steps.md#no-such-part)\n')
  const { status, stderr } = build('--guide', copy, '--out', join(work, 'broken'))
  need(status !== 0 && stderr.includes('tags.md: steps.md#no-such-part'), `status ${status}: ${stderr}`)
})

await check('[website] Version that is not released', () => {
  need(read('index.html').includes('is not out yet'), 'the page does not say so')
  const released = join(work, 'released')
  need(build('--out', released, '--released').status === 0, 'cannot build')
  need(!readFileSync(join(released, 'index.html'), 'utf8').includes('is not out yet'), 'the notice stays')
})

const browser = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch())
const axe = createRequire(import.meta.url).resolve('axe-core/axe.min.js')

await check('[website] Nothing from other servers', async () => {
  const page = await browser.newPage()
  const bad = []
  page.on('request', (r) => { if (!/^(file|data):/.test(r.url())) bad.push(r.url()) })
  page.on('requestfailed', (r) => bad.push(`missing: ${r.url()}`))
  page.on('pageerror', (e) => bad.push(e.message))
  for (const path of pages) {
    await page.goto(pathToFileURL(join(out, path)).href)
    // Links inside the site have to lead to files too.
    const links = await page.locator('a[href]').evaluateAll((all) => all.map((a) => a.getAttribute('href')))
    for (const href of links.filter((h) => !/^(https?:|#)/.test(h))) {
      if (!existsSync(resolve(out, dirname(path), href.split('#')[0]))) bad.push(`${path} links to ${href}`)
    }
  }
  need(bad.length === 0, bad.join('\n'))
})

await check('[website] Readable by everyone', async () => {
  const bad = []
  for (const width of [390, 1280]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } })
    for (const path of pages) {
      await page.goto(pathToFileURL(join(out, path)).href)
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) bad.push(`${path} is wider than ${width}`)
      await page.addScriptTag({ path: axe })
      const { violations } = await page.evaluate(() => axe.run())
      for (const v of violations) bad.push(`${path} at ${width}: ${v.id}: ${v.nodes[0].html}`)
    }
  }
  need(bad.length === 0, bad.join('\n'))
})

await browser.close()
rmSync(work, { recursive: true, force: true })
process.exit(failures > 0 ? 1 : 0)
