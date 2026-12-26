// What every page has: head, header and footer. The site is in a folder of its domain, so every address
// in it is relative.
import { GROUPS, REPO } from './pages.mjs'

export const DROP = 'M8.5 1C8.5 3.6 14 6.2 14 10.4C14 13.4 11.3 15.2 8 15.2S2 13.4 2 10.4C2 7 6.6 5 7 1.8C7.1.7 8.5.1 8.5 1Z'
const MARK = `<svg aria-hidden="true" width="26" height="26" viewBox="0 0 16 16"><path d="${DROP}" fill="#ff6f87"/><circle cx="5.9" cy="9.8" r="1.1" fill="#2b0f18"/><circle cx="10.1" cy="9.8" r="1.1" fill="#2b0f18"/><path d="M6.8 12Q8 13.2 9.2 12" fill="none" stroke="#2b0f18" stroke-width=".9" stroke-linecap="round"/></svg>`

/** `root` leads from the page to the top of the site: empty, or `../`. */
export function layout({ title, description, root, body }) {
  const home = root === '' ? '' : `${root}index.html`
  const link = (href, text) => `<li><a class="footer-link" href="${href}">${text}</a></li>`
  const docs = (names) => GROUPS.flatMap(([, pages]) => pages).filter(([n]) => names.includes(n)).map(([n, label]) => link(`${root}docs/${n}.html`, label)).join('')
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta name="theme-color" content="#14171c">
<link rel="icon" type="image/svg+xml" href="${root}assets/favicon.svg">
<link rel="stylesheet" href="${root}assets/site.css">
<script src="${root}assets/site.js" defer></script>
</head>
<body>
<a class="skip" href="#content">Skip to content</a>
<header class="wrap site-header">
<a class="brand" href="${root}index.html">${MARK}Haemoglobin</a>
<nav aria-label="Main"><a class="nav-link" href="${home}#use">How it works</a><a class="nav-link" href="${home}#agents">Agents</a><a class="nav-link" href="${home}#docs">Docs</a><a class="nav-link" href="${home}#faq">FAQ</a><a class="nav-link" href="${REPO}">GitHub</a><a class="pill small" href="${home}#setup">Install</a></nav>
</header>
${body}
<footer>
<div class="wrap footer">
<a class="brand" href="${root}index.html">${MARK}Haemoglobin</a>
<div><h2>Start</h2><ul>${docs(['installation', 'first-feature', 'agents'])}</ul></div>
<div><h2>Look up</h2><ul>${docs(['commands', 'matchers', 'limits'])}</ul></div>
<div><h2>Project</h2><ul>${link(REPO, 'GitHub')}${link(`${REPO}/blob/main/CHANGELOG.md`, 'Changelog')}${link(`${REPO}/blob/main/CONTRIBUTING.md`, 'Contributing')}${link(`${REPO}/blob/main/LICENSE`, 'License')}${link('https://nafiulis.me/pages/about-me.html', 'About me')}</ul></div>
</div>
</footer>
</body>
</html>
`
}
