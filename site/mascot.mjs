// Haemo, a small red drop. Each mood is what a scenario can be: one body, with other limbs and faces.

const INK = '#2b0f18'
const LEGS = 'M80 176V204H72M120 176V204H128'
const SMILE = 'M88 140Q100 160 112 140Z'
const BODY = 'M106 10C106 42 172 74 172 130C172 165 141 186 100 186C59 186 28 165 28 130C28 88 84 62 88 22C89 8 105 -1 106 10Z'

const line = (d, width = 5, fill = 'none') => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${width}"/>`

/** Open eyes that look `dx`, `dy` away from straight ahead. */
const eyes = (dx, dy) => [76, 124].map((x) =>
  `<ellipse cx="${x}" cy="116" rx="13" ry="16" fill="#fff"/><ellipse cx="${x + dx}" cy="${116 + dy}" rx="8" ry="10" fill="${INK}"/><circle cx="${x + dx + 3}" cy="${111 + dy}" r="3" fill="#fff"/>`).join('')

const hands = (d) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="16"/>`

/** A sheet of paper with one mark on it. */
const sheet = (at, mark, color) =>
  `<g transform="${at}"><rect x="-22" y="-26" width="44" height="52" rx="7" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="${mark}" fill="none" stroke="${color}" stroke-width="6"/></g>`

const MOODS = {
  // Holds a feature with three steps.
  hello: {
    arms: 'M36 140Q18 172 56 176M164 140Q182 172 144 176',
    front: eyes(0, 4) + line('M91 138Q100 148 109 138') +
      `<g><rect x="64" y="154" width="72" height="50" rx="8" fill="#fff" stroke="${INK}" stroke-width="3"/><g fill="none" stroke-width="5"><path d="M74 166l3 3 6-6M74 179l3 3 6-6M74 192l3 3 6-6" stroke="#0e8f68"/><path d="M92 167H124M92 180H116M92 193H126" stroke="#8b93a3"/></g></g>` +
      hands('M58 177H64M136 177H142'),
  },
  passed: {
    arms: 'M34 126L12 88M166 126L186 90',
    front: line('M64 120Q76 104 88 120M112 120Q124 104 136 120', 6) + line('M86 138Q100 166 114 138Z', 5, '#7a1230') +
      sheet('translate(184 60) rotate(12)', 'M-11 1L-3 9L11 -8', '#0e8f68') + hands('M186 90h.01'),
  },
  failed: {
    arms: 'M34 138L16 166M166 126L184 92',
    front: eyes(5, -4) + line('M63 98L84 92M116 92L137 98') + line('M90 150Q100 140 110 150') +
      sheet('translate(184 60) rotate(8)', 'M-9 -9L9 9M9 -9L-9 9', '#c92a4b') + hands('M184 92h.01'),
  },
  skipped: {
    legs: 'M80 178L68 204H54M120 178L132 204H146',
    arms: 'M34 138L14 158M166 138L186 158',
    front: line('M64 116Q76 126 88 116M112 116Q124 126 136 116', 6) + line('M95 146Q100 150 105 146') +
      '<path d="M150 30H166L150 48H166M172 4H182L172 16H182" fill="none" stroke="#ffc53d" stroke-width="5"/>',
  },
  // Wears a hard hat.
  wip: {
    arms: 'M34 138L14 156M166 134L188 112',
    front: eyes(3, 3) + line('M90 144H110') +
      `<path d="M52 80Q54 34 100 32Q146 34 148 80Z" fill="#ffc53d" stroke="${INK}" stroke-width="4"/><path d="M42 82H158" fill="none" stroke="${INK}" stroke-width="13"/><path d="M42 82H158" fill="none" stroke="#ffc53d" stroke-width="6"/><path d="M90 34V62M110 34V62" fill="none" stroke="#a87400" stroke-width="4"/>`,
  },
  property: {
    arms: 'M34 126L16 92M166 138L184 164',
    front: eyes(-4, -5) + line(SMILE, 5, '#7a1230') +
      `<g transform="translate(18 58) rotate(-14)"><rect x="-22" y="-22" width="44" height="44" rx="10" fill="#fff" stroke="${INK}" stroke-width="3"/><g fill="${INK}"><circle cx="-10" cy="-10" r="4.5"/><circle cx="10" cy="-10" r="4.5"/><circle r="4.5"/><circle cx="-10" cy="10" r="4.5"/><circle cx="10" cy="10" r="4.5"/></g></g>` + hands('M16 92h.01'),
  },
}

/** An SVG of Haemo. Give a label unless the text next to it says the same. */
export function mascot(mood, label = '', attributes = 'class="mascot"') {
  const m = MOODS[mood]
  const a11y = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'
  return `<svg ${attributes} ${a11y} viewBox="0 0 200 220"><g stroke-linecap="round" stroke-linejoin="round">` +
    `<path d="${m.legs ?? LEGS}" fill="none" stroke="currentColor" stroke-width="19"/><path d="${m.arms}" fill="none" stroke="currentColor" stroke-width="16"/>` +
    `<path d="${BODY}" fill="currentColor"/><path d="M50 112Q54 88 74 72" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="8"/>` +
    `<ellipse cx="54" cy="140" rx="9" ry="6" fill="#ffc2cd"/><ellipse cx="146" cy="140" rx="9" ry="6" fill="#ffc2cd"/>${m.front}</g></svg>`
}
