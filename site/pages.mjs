// Reads the guide: which pages there are, in which order, and the examples that the landing page shows.
import { readFileSync, readdirSync } from 'node:fs'
import { join, posix } from 'node:path'
import { Marked } from 'marked'

export const REPO = 'https://github.com/gamesbrainiac/haemoglobin'
export const SITE = 'https://nafiulis.me/haemoglobin/'

/** Every page of the guide needs a place here. README.md is its index, which the website has already. */
export const GROUPS = [
  ['First steps', [
    ['installation', 'Installation', 'Get the command, set up a project and see a first scenario pass.'],
    ['first-feature', 'Your first feature', 'From a scenario to missing steps, a failure and a fix.'],
    ['steps', 'Step definitions', 'The functions behind the steps, and how they are matched.'],
    ['world-and-hooks', 'World and hooks', 'What a scenario remembers, and what runs around it.'],
    ['agents', 'Agent guide', 'The loop, the exit codes and the rules to brief a coding agent with.'],
  ]],
  ['Topics', [
    ['tables', 'Tables and doc strings', 'Pass rows or longer texts to a step.'],
    ['layers', 'Layers', 'Replace the file system, the clock and other services.'],
    ['properties', 'Property scenarios', 'Run a scenario with many generated values.'],
    ['reports', 'Reports', 'The console, JUnit XML and Cucumber JSON.'],
    ['ci', 'Continuous integration', 'A workflow for GitHub Actions, and what others need.'],
    ['watch', 'Watch mode', 'Run what is affected by each change.'],
    ['living-docs', 'Living docs', 'Your features and their results as a website.'],
    ['limits', 'Known limits', 'What does not work, and what to do instead.'],
  ]],
  ['Reference', [
    ['commands', 'Commands', 'Every command and option.'],
    ['settings', 'Settings', 'haemo.toml, and several suites in one project.'],
    ['expressions', 'Expressions', 'Parameters, optional text and types of your own.'],
    ['tags', 'Tags', 'Select scenarios, skip them or limit their time.'],
    ['matchers', 'Matchers', 'Compare values with messages that say what is wrong.'],
  ]],
]

export const escapeHtml = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

/** The ids that GitHub gives headings, so that links work in both places. */
function slugger() {
  const seen = new Map()
  return (text) => {
    const base = text.trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, '').replace(/ /g, '-')
    const n = seen.get(base) ?? 0
    seen.set(base, n + 1)
    return n === 0 ? base : `${base}-${n}`
  }
}

// These tell scripts/guide-check.mjs how to run an example, and mean nothing to readers.
const withoutDirectives = (text) => text.replace(/^<!--.*-->\n+/gm, '')

/** Colours a little of the code. It takes text that is not escaped. */
export function highlight(code, language) {
  return code.split('\n').map((raw) => {
    const line = escapeHtml(raw)
    if (language === 'gherkin') {
      return line.replace(/^(\s*)(@.*)$/, '$1<i class="note">$2</i>')
        .replace(/^(\s*)((?:Feature|Background|Rule|Scenario Outline|Scenario|Examples):|(?:Given|When|Then|And|But)\b)/, '$1<b>$2</b>')
    }
    if (language === 'blood') {
      return /^\s*\/\//.test(raw)
        ? line.replace(/(@\w+)/, '<b>$1</b>').replace(/^(.*)$/, '<i class="note">$1</i>')
        : line.replace(/\b(pub|fn|struct|enum|namespace|mut|fails|needs|let|if|else|for|in)\b/g, '<b>$1</b>')
    }
    if (language === 'text') return line.replace(/^(\s*)(✓.*)$/, '$1<i class="good">$2</i>').replace(/^(\s*)(✗.*)$/, '$1<i class="bad">$2</i>')
    return line
  }).join('\n')
}

/** Reads the guide in `folder`. It fails if a page has no place in GROUPS, or a link leads nowhere. */
export function loadGuide(folder) {
  const listed = GROUPS.flatMap(([, pages]) => pages)
  const found = readdirSync(folder).filter((f) => f.endsWith('.md') && f !== 'README.md').map((f) => f.slice(0, -3))
  const problems = []
  for (const name of found) if (!listed.some(([n]) => n === name)) problems.push(`${name}.md has no place in GROUPS in site/pages.mjs`)
  for (const [name] of listed) if (!found.includes(name)) problems.push(`${name}.md does not exist`)
  if (problems.length > 0) throw new Error(problems.join('\n'))

  const anchors = new Map()
  const links = []
  const pages = listed.map(([name, label, summary]) => {
    const source = withoutDirectives(readFileSync(join(folder, `${name}.md`), 'utf8'))
    const slug = slugger()
    const ids = new Set()
    const sections = []
    const marked = new Marked({
      walkTokens(token) {
        if (token.type !== 'link' || /^[a-z][a-z0-9+.-]*:/i.test(token.href)) return
        const [path, hash = ''] = token.href.split('#')
        const target = path === '' ? `${name}.md` : posix.normalize(path)
        if (target === 'README.md') {
          token.href = '../index.html#docs'
        } else if (target.startsWith('..') || !target.endsWith('.md')) {
          token.href = `${REPO}/blob/main/${posix.normalize(`docs/guide/${path}`)}${hash && `#${hash}`}`
        } else {
          links.push({ from: name, href: token.href, to: target.slice(0, -3), hash })
          token.href = (path === '' ? '' : `${target.slice(0, -3)}.html`) + (hash && `#${hash}`)
        }
      },
      renderer: {
        heading({ tokens, depth }) {
          const html = this.parser.parseInline(tokens)
          const id = slug(this.parser.parseInline(tokens, this.parser.textRenderer))
          ids.add(id)
          if (depth === 2) sections.push({ id, html })
          return `<h${depth} id="${id}">${html}</h${depth}>\n`
        },
        code({ text, lang = '' }) {
          return `<pre tabindex="0"${lang === 'markdown' ? ' class="wrapped"' : ''}><code>${highlight(text, lang)}</code></pre>\n`
        },
      },
    })
    const html = marked.parse(source).replaceAll('<table>', '<div class="table" tabindex="0"><table>').replaceAll('</table>', '</table></div>')
    anchors.set(name, ids)
    return { name, label, summary, html, sections, source }
  })
  const broken = links.filter(({ to, hash }) => !anchors.has(to) || (hash !== '' && !anchors.get(to).has(hash)))
  if (broken.length > 0) throw new Error(`broken links:\n${broken.map((l) => `  ${l.from}.md: ${l.href}`).join('\n')}`)
  return pages
}

/** The code block after the comment that holds `mark`. The guide's own checks run these examples. */
export function example(markdown, mark) {
  const at = markdown.indexOf(mark)
  const block = at < 0 ? null : markdown.slice(at).match(/^```\w+\n([\s\S]*?)\n```$/m)
  if (!block) throw new Error(`there is no example marked "${mark}"`)
  return block[1]
}
