// Checks sites made by `haemo docs` in Chrome: node docs-check.mjs CART_SITE OUTCOMES_SITE
//
// It is run by scripts/e2e-test, in a folder that has playwright-core and axe-core. It prints the title
// of each check that passes. SCREENSHOTS=folder also saves pictures of the pages in both themes.
import { readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const require = createRequire(join(process.cwd(), 'x.js'))
const { chromium } = require('playwright-core')
const axe = require.resolve('axe-core/axe.min.js')

const [cart, outcomes] = process.argv.slice(2).map((path) => resolve(path))
const url = (path) => pathToFileURL(path).href
const pagesOf = (site) => readdirSync(site, { recursive: true }).filter((f) => f.endsWith('.html')).map((f) => join(site, f))
const all = [cart, outcomes].flatMap(pagesOf)

const browser = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch())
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
function same(what, got, want) {
  const [a, b] = [got, want].map((x) => JSON.stringify(x))
  if (a !== b) throw new Error(`${what}: wanted ${b}\ngot ${a}`)
}
async function open(path, options = {}) {
  const context = await browser.newContext(options)
  const page = await context.newPage()
  page.requests = []
  page.problems = []
  page.on('request', (r) => page.requests.push(r.url()))
  page.on('console', (m) => { if (m.type() === 'error') page.problems.push(m.text()) })
  page.on('pageerror', (e) => page.problems.push(e.message))
  await page.goto(url(path))
  return page
}

await check('[living-docs] Site for the example project', async () => {
  const page = await open(join(cart, 'index.html'))
  const links = await page.locator('h2 a').evaluateAll((all) => all.map((a) => [a.textContent, a.href]))
  same('links', links, [['Cart', url(join(cart, 'features/cart.html'))], ['Checkout', url(join(cart, 'features/checkout.html'))]])
  const text = {}
  for (const [name, link] of links) {
    await page.goto(link)
    text[name] = await page.locator('main').innerText()
  }
  const wanted = {
    Cart: ['Shoppers collect items before they pay.', 'An item can only be removed if it is there', 'Background', 'Adding an item', '@smoke',
      'I add a "tea" costing £3.00', 'coffee\t£4.50', 'there is no milk in the cart'],
    Checkout: ['Discount of <percent>%', '£0.05', '2 x green tea\ntotal 600', '@wip', 'skipped', 'passed'],
  }
  for (const [name, parts] of Object.entries(wanted)) {
    for (const part of parts) if (!text[name].includes(part)) throw new Error(`the page of ${name} does not have: ${part}\n${text[name]}`)
  }
  // Every link of the index leads to a scenario that is there.
  await page.goto(url(join(cart, 'index.html')))
  for (const link of await page.locator('.scenarios a').evaluateAll((all) => all.map((a) => a.href))) {
    await page.goto(link)
    same(link, await page.locator(new URL(link).hash).count(), 1)
  }
})

await check('[living-docs] No network requests', async () => {
  for (const path of all) {
    const page = await open(path)
    same(path, page.requests.filter((r) => !r.startsWith('data:')), [url(path)])
    same(path, page.problems, [])
    await page.context().close()
  }
})

const listed = (page) => page.locator('.scenarios li:visible .name').allTextContents()
const total = 'li[data-status]'

await check('[living-docs] Filter by tag', async () => {
  const page = await open(join(cart, 'index.html'))
  const everything = await listed(page)
  await page.getByLabel('Tag').selectOption('@smoke')
  same('smoke', await listed(page), ['Adding an item'])
  same('features', await page.locator('.feature:visible').count(), 1)
  same('count', await page.getByRole('status').innerText(), `1 of ${everything.length} scenarios`)
  // The tag of a feature is on all its scenarios.
  await page.getByLabel('Tag').selectOption('@checkout')
  same('features', await page.locator('.feature:visible h2').allTextContents(), ['Checkout'])
  await page.getByLabel('Status').selectOption('skipped')
  same('tag and status', await listed(page), ['Paying by card'])
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await page.waitForFunction(() => document.getElementById('shown').textContent === '')
  same('cleared', await listed(page), everything)
  await page.getByLabel('Text').fill('REMOVING')
  same('text', (await listed(page)).length, 2)
  await page.getByLabel('Text').fill('no such text')
  same('nothing', await listed(page), [])
})

await check('[living-docs] Scripts are turned off', async () => {
  for (const site of [cart, outcomes]) {
    const page = await open(join(site, 'index.html'), { javaScriptEnabled: false })
    same('filters', await page.locator('form').isVisible(), false)
    const [seen, there] = [await page.locator(`${total}:visible`).count(), await page.locator(total).count()]
    if (there === 0 || seen !== there) throw new Error(`${seen} of ${there} scenarios can be seen`)
    await page.locator('h2 a').first().click()
    if ((await page.locator('main .block:visible').count()) === 0) throw new Error('the page of the feature is empty')
  }
})

await check('[living-docs] Keyboard use', async () => {
  for (const path of all) {
    const page = await open(path)
    const wanted = await page.locator('a, input, select, button, [tabindex]').count()
    const reached = new Set()
    for (let i = 0; i < wanted; i += 1) {
      await page.keyboard.press('Tab')
      const [at, outline] = await page.evaluate(() => {
        const e = document.activeElement
        const style = getComputedStyle(e)
        return [[...document.querySelectorAll('*')].indexOf(e), style.outlineStyle === 'solid' ? parseFloat(style.outlineWidth) : 0]
      })
      if (outline < 2) throw new Error(`${path}: no focus mark on element ${at}`)
      reached.add(at)
    }
    same(`${path}: reached`, reached.size, wanted)
    await page.context().close()
  }
  const page = await open(join(cart, 'index.html'))
  await page.getByLabel('Status').focus()
  await page.keyboard.type('skipped')
  same('chosen by keyboard', await listed(page), ['Paying by card'])
})

await check('the docs have no accessibility problems, in light and dark', async () => {
  const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']
  const found = []
  for (const colorScheme of ['light', 'dark']) {
    for (const width of [1100, 360]) {
      for (const [i, path] of all.entries()) {
        // axe is added from outside, which the page's own rules would refuse.
        const page = await open(path, { colorScheme, viewport: { width, height: 800 }, bypassCSP: true })
        await page.addScriptTag({ path: axe })
        const result = await page.evaluate((values) => window.axe.run({ runOnly: { type: 'tag', values } }), tags)
        for (const v of result.violations) for (const n of v.nodes) found.push(`${colorScheme} ${width} ${path}: ${v.id}: ${n.html}\n${n.failureSummary}`)
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
        if (wide > 0) found.push(`${colorScheme} ${width} ${path}: ${wide} pixels too wide`)
        if (process.env.SCREENSHOTS) await page.screenshot({ path: join(process.env.SCREENSHOTS, `${colorScheme}-${width}-${i}.png`), fullPage: true })
        await page.context().close()
      }
    }
  }
  if (found.length) throw new Error(found.slice(0, 12).join('\n\n'))
})

await browser.close()
process.exit(failures ? 1 : 0)
