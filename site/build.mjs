// Builds the website: node build.mjs [--guide FOLDER] [--out FOLDER] [--released]
//
// Without --released, the landing page says that this version cannot be downloaded yet.
import { copyFileSync, cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { landingPage } from './landing.mjs'
import { layout } from './layout.mjs'
import { GROUPS, REPO, SITE, loadGuide } from './pages.mjs'

const here = import.meta.dirname
const root = resolve(here, '..')
const { values } = parseArgs({
  options: {
    guide: { type: 'string', default: join(root, 'docs/guide') },
    out: { type: 'string', default: join(here, 'dist') },
    released: { type: 'boolean', default: false },
  },
})
const guide = resolve(values.guide)
const out = resolve(values.out)

let pages
try {
  pages = loadGuide(guide)
} catch (error) {
  console.error(`site: ${error.message}`)
  process.exit(1)
}

// Only our own folders are cleared, so that a wrong --out cannot delete anything else.
for (const folder of ['docs', 'assets']) rmSync(join(out, folder), { recursive: true, force: true })
mkdirSync(join(out, 'docs'), { recursive: true })
cpSync(join(here, 'assets'), join(out, 'assets'), { recursive: true })
mkdirSync(join(out, 'assets/fonts'))
for (const font of ['red-hat-display', 'jetbrains-mono']) {
  const from = dirname(fileURLToPath(import.meta.resolve(`@fontsource-variable/${font}/index.css`)))
  copyFileSync(join(from, `files/${font}-latin-wght-normal.woff2`), join(out, `assets/fonts/${font}.woff2`))
  copyFileSync(join(from, 'LICENSE'), join(out, `assets/fonts/${font}-LICENSE.txt`))
}

function docPage(page, i) {
  const nav = GROUPS.map(([group, listed]) => `<strong>${group}</strong>${listed.map(([name, label]) =>
    `<a class="docs-nav-link" href="${name}.html"${name === page.name ? ' aria-current="page"' : ''}>${label}</a>`).join('')}`).join('')
  const contents = page.sections.map((s) => `<li><a class="toc-link" href="#${s.id}">${s.html.replace(/<\/?a\b[^>]*>/g, '')}</a></li>`).join('')
  const next = pages[i + 1]
  return layout({
    title: `${page.label} | Haemoglobin`,
    description: page.summary,
    root: '../',
    body: `<div class="wrap docs-layout">
<nav class="docs-nav" aria-label="Documentation">${nav}</nav>
<main id="content" class="prose">
${page.html}
<div class="doc-end"><span><a href="${REPO}/blob/main/docs/guide/${page.name}.md">View on GitHub</a> or <a href="${page.name}.md">as Markdown</a></span>${next ? `<a href="${next.name}.html">Next: ${next.label}</a>` : ''}</div>
</main>
${contents ? `<nav class="toc" aria-label="On this page"><details open><summary>On this page</summary><ul>${contents}</ul></details></nav>` : ''}
</div>`,
  })
}

const read = (path) => readFileSync(join(root, path), 'utf8')
const version = read('pkg/engine/runtime.blood').match(/VERSION: str = "([^"]+)"/)[1]
writeFileSync(join(out, 'index.html'), landingPage({
  pages,
  version,
  released: values.released,
  readme: read('README.md'),
  installation: read('docs/guide/installation.md'),
  properties: read('docs/guide/properties.md'),
  agents: read('docs/guide/agents.md'),
}))
pages.forEach((page, i) => {
  writeFileSync(join(out, 'docs', `${page.name}.html`), docPage(page, i))
  writeFileSync(join(out, 'docs', `${page.name}.md`), page.source)
})
writeFileSync(join(out, 'llms.txt'), `# Haemoglobin

> A Gherkin BDD framework for the Blood programming language. The \`haemo\` command turns feature files and annotated step functions into ordinary Blood tests, runs them and reports the results by scenario and step.

If you are a coding agent, start with the agent guide: ${SITE}docs/agents.md

${GROUPS.map(([group, listed]) => `## ${group}\n\n${listed.map(([name, label, summary]) => `- [${label}](${SITE}docs/${name}.md): ${summary}`).join('\n')}`).join('\n\n')}
`)
console.log(`site: ${pages.length + 1} pages in ${out}`)
