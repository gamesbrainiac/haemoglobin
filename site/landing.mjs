import { layout } from './layout.mjs'
import { mascot } from './mascot.mjs'
import { GROUPS, SITE, escapeHtml, example, highlight } from './pages.mjs'

const code = (text, language) => `<pre tabindex="0"><code>${highlight(text, language)}</code></pre>`

/** All panels show until site.js turns the list into tabs. */
function tabs(name, items) {
  const buttons = items.map(({ id, label }, i) => `<button type="button" role="tab" id="tab-${id}" aria-controls="panel-${id}" aria-selected="${i === 0}">${label}</button>`).join('')
  const panels = items.map(({ id, html }) => `<div role="tabpanel" id="panel-${id}" aria-labelledby="tab-${id}">${html}</div>`).join('\n')
  return `<div data-tabs><div class="tablist" role="tablist" aria-label="${name}" hidden>${buttons}</div>\n${panels}</div>`
}

const PROMPT = `Set up Haemoglobin in this Blood project and write a first feature with me. Follow ${SITE}docs/agents.md`
const copyBox = `<div class="copy"><code>${PROMPT}</code><button type="button" class="copy-button" data-copy="${PROMPT}" hidden>Copy</button></div>`

const LOOP = [
  ['green', 'Describe', 'Write what should happen, in plain language.', 'features/cart.feature'],
  ['blue', 'Connect', 'Run it. For each step without a function, you get one to paste.', 'haemo test'],
  ['yellow', 'Fix', 'See the step that failed, what it wanted and what it got. Run only that one again.', 'haemo test features/cart.feature:3'],
  ['red', 'Keep going', 'Every change runs the scenarios it affects.', 'haemo watch'],
]

const MOODS = [
  ['passed', 'Passed', 'Every step did what it says.'],
  ['failed', 'Failed', 'One step did not. You see which, and why.'],
  ['wip', 'In progress', 'Tagged <code>@wip</code>. Its steps may still be missing.'],
  ['skipped', 'Skipped', 'Tagged <code>@skip</code>. It rests until you remove the tag.'],
  ['property', 'Property', 'Tagged <code>@property</code>. It runs with many values.'],
]

const FAQ = [
  ['What is Blood?', 'A young systems programming language with tests, effects and capabilities built in. See <a href="https://github.com/anomalyco/blood">its repository</a>. Haemoglobin is a separate project, written in Blood.'],
  ['Which versions and systems work?', 'Blood 0.0.23, on macOS with Apple silicon, and on Linux with x86-64 or arm64. There is no Windows version. Blood is pre-alpha, so each release supports one version of it.'],
  ['Do my tests depend on the command?', 'The generated files are ordinary Blood tests. Commit them, and <code>blood test</code> runs them without <code>haemo</code>. They do need the small <code>haemo</code> package.'],
  ['Does my editor support it?', 'Features are standard Gherkin, so the usual editor plugins for it highlight them.'],
  ['Is it free?', 'Yes. It is open source under the MIT license.'],
]

const STEPS_ART = `<div class="steps-art" aria-hidden="true"><span><b>Given</b> a cart<i>✓</i></span><span><b>When</b> I add tea<i>✓</i></span><span><b>Then</b> it has 1 item<i>✓</i></span></div>`

/** `released` is whether this version can be downloaded yet. */
export function landingPage({ pages, readme, installation, properties, agents, version, released }) {
  const setup = (system) => example(installation, `as "${system}"`)
  const project = `${example(installation, 'as "path"')}\n\n${example(installation, 'as "project"')}\nhaemo test`
  const install = (system) => `<h3>Install the command</h3>${code(setup(system), 'sh')}<h3>Set up a project</h3>${code(project, 'sh')}`
  const demo = [
    { id: 'demo-feature', label: '1. A feature', html: `${code(example(readme, 'file: features/cart.feature'), 'gherkin')}<p>What the cart should do, in words that everyone on the team can read.</p>` },
    { id: 'demo-steps', label: '2. Its steps', html: `${code(example(readme, 'file: steps/cart.blood'), 'blood')}<p>A comment says which steps a function is for. There is a mistake in one of them.</p>` },
    { id: 'demo-result', label: '3. The result', html: `${code(`$ haemo test\n${example(readme, '<!-- output -->').replace(/\n\.\.\.$/, '')}`, 'text')}<p><code>haemo</code> writes ordinary Blood tests, runs them, and points at the step.</p>` },
    { id: 'demo-docs', label: '4. Living docs', html: '<img class="shot" src="assets/images/living-docs.png" width="1440" height="900" alt="A page made by haemo docs: the feature Cart, with its scenarios, steps, tables and a passed mark for each" loading="lazy"><p><code>haemo docs</code> writes your features and their latest results as a website.</p>' },
  ]
  const body = `<main id="content">
<div class="wrap hero">
<div class="hero-copy"><h1>Say what should happen.<br>See that it does.</h1>
<p>Haemoglobin runs Gherkin features as tests of your Blood project. Write scenarios in plain language and a function for each step. <code>haemo</code> does the rest.</p>
<div class="actions"><a class="pill" href="#setup">Install haemo</a><a class="pill outline" href="docs/first-feature.html">Write a first feature</a></div></div>
<div class="hero-art">${STEPS_ART}${mascot('hello', 'Haemo, a small red drop with a big smile, holding a list with three ticks')}</div>
</div>
<section id="use" class="wrap"><h2>From a sentence to a test</h2>${tabs('How it works', demo)}</section>
<section class="wrap"><h2>How you work with it</h2>
<ol class="loop">${LOOP.map(([color, name, text, command]) => `<li class="${color}"><h3>${name}</h3><p>${text}</p><code>${command}</code></li>`).join('')}</ol></section>
<section class="wrap"><h2>Haemo knows how it went</h2>
<ul class="moods">${MOODS.map(([mood, name, text]) => `<li>${mascot(mood)}<div><h3>${name}</h3><p>${text}</p></div></li>`).join('')}</ul></section>
<section class="wrap"><div class="file">${code(example(properties, 'file: features/discount.feature'), 'gherkin')}<div><h2>One scenario, many values</h2><p>Write a range instead of an example. Blood draws values from it, and if one fails, you get the smallest that does.</p><p><a href="docs/properties.html">Read about properties</a></p></div></div></section>
<section id="agents" class="wrap"><h2>Made for coding agents too</h2>
<p class="lead">Plain commands, exit codes that say what to do next, and a function to paste for every missing step. Tell your agent:</p>
${copyBox}
<div class="agent-rules"><h3>Or keep the rules in your <code>AGENTS.md</code></h3>${code(example(agents, 'Paste this into'), 'markdown')}
<p><a href="docs/agents.html">Read the agent guide</a>. The whole guide is also there as Markdown, listed in <a href="llms.txt">llms.txt</a>.</p></div></section>
<section id="setup" class="wrap"><h2>Set up in a few minutes</h2>
${released ? '' : `<p class="notice"><strong>Version ${version} is not out yet.</strong> The downloads below will work once it is. Until then, you can <a href="docs/installation.html#building-it-yourself">build it yourself</a> from the <code>main</code> branch.</p>\n`}<p class="lead">You need <a href="https://github.com/anomalyco/blood#get-started">Blood 0.0.23</a> first.</p>
${tabs('Setup', [{ id: 'setup-macos', label: 'macOS', html: install('macos') }, { id: 'setup-linux', label: 'Linux', html: install('linux') }])}</section>
<section id="docs" class="wrap"><h2>Documentation</h2>
${GROUPS.map(([group, listed]) => `<h3 class="doc-group">${group}</h3><div class="doc-cards">${listed.map(([name, label, summary]) => `<a class="doc-card" href="docs/${name}.html"><strong>${label}</strong><span>${escapeHtml(summary)}</span></a>`).join('')}</div>`).join('\n')}</section>
<section id="faq" class="wrap"><h2>Questions</h2>${FAQ.map(([q, a]) => `<details class="faq"><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>
<section class="wrap closing">${mascot('passed')}<div><h2>Get your first green scenario</h2><a class="pill" href="docs/installation.html">Start here</a></div></section>
</main>`
  return layout({
    title: 'Haemoglobin: Gherkin features for Blood',
    description: 'A Gherkin BDD framework for the Blood programming language. Write scenarios in plain language, and run them as ordinary Blood tests.',
    root: '',
    body,
  })
}
