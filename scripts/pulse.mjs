// Builds the "commit pulse" card for the CURRENT calendar year (Jan to Dec), with a
// snake that crawls the grid and eats each day that has commits.
// Replaces third-party streak/snake widgets, which rate-limit, go offline or only show
// a rolling 12 months.
//
// Run: GH_TOKEN=... GH_USER=vivekbhadauriyadev node scripts/pulse.mjs [outDir]
// Private contributions only count if "Include private contributions" is on in profile settings.

import { writeFileSync, mkdirSync } from 'node:fs'
import { themes, BLACK, MONO } from './theme.mjs'

const token = process.env.GH_TOKEN
const login = process.env.GH_USER || 'vivekbhadauriyadev'
const outDir = process.argv[2] || 'dist'
if (!token) throw new Error('GH_TOKEN is required')

// India time decides "today", so a late-night commit lands on the right day.
const todayIso = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10)
const YEAR = Number(todayIso.slice(0, 4))

// thisYear: 1 Jan to now. past: the rolling year, only used so a streak that
// started in December keeps counting.
const query = `query($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    thisYear: contributionsCollection(from: $from, to: $to) {
      contributionCalendar { weeks { contributionDays { date contributionCount } } }
    }
    past: contributionsCollection {
      contributionCalendar { weeks { contributionDays { date contributionCount } } }
    }
  }
}`
const res = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'profile-pulse' },
  body: JSON.stringify({
    query,
    variables: { login, from: `${YEAR}-01-01T00:00:00Z`, to: new Date().toISOString() },
  }),
})
const json = await res.json()
if (!res.ok || json.errors) throw new Error(`GitHub API: ${JSON.stringify(json.errors ?? json)}`)

const count = new Map()
for (const key of ['past', 'thisYear'])
  for (const w of json.data.user[key].contributionCalendar.weeks)
    for (const d of w.contributionDays) count.set(d.date, Math.max(count.get(d.date) ?? 0, d.contributionCount))

// Every day from the oldest known date to today, in order.
const addDays = (iso, n) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10)
const known = [...count.keys()].sort()
const history = []
for (let d = known[0]; d <= todayIso; d = addDays(d, 1)) history.push([d, count.get(d) ?? 0])

// Streaks. Today may not have a commit yet, so the current streak can end yesterday.
let longest = 0
let run = 0
for (const [, c] of history) {
  run = c > 0 ? run + 1 : 0
  longest = Math.max(longest, run)
}
let current = 0
let i = history.length - 1
if (history[i]?.[1] === 0) i--
for (; i >= 0 && history[i][1] > 0; i--) current++

// The year grid: weeks start on Sunday, first column holds 1 Jan, last holds 31 Dec.
const jan1 = `${YEAR}-01-01`
const dec31 = `${YEAR}-12-31`
const start = addDays(jan1, -new Date(`${jan1}T00:00:00Z`).getUTCDay())
const weeks = []
for (let d = start; d <= dec31; d = addDays(d, 7))
  weeks.push(Array.from({ length: 7 }, (_, wd) => addDays(d, wd)))

const yearDays = history.filter(([d]) => d >= jan1)
const total = yearDays.reduce((a, [, c]) => a + c, 0)
const activeDays = yearDays.filter(([, c]) => c > 0).length
const best = yearDays.reduce((a, x) => (x[1] > a[1] ? x : a), [jan1, 0])

// Quartile levels over non-zero days, same idea as GitHub's own graph.
const counts = yearDays.map(([, c]) => c).filter(Boolean).sort((a, b) => a - b)
const q = (p) => counts[Math.floor((counts.length - 1) * p)] ?? 0
const cuts = [q(0.25), q(0.5), q(0.75)]
const level = (c) => (c === 0 ? 0 : c <= cuts[0] ? 1 : c <= cuts[1] ? 2 : c <= cuts[2] ? 3 : 4)

const fmt = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })

function card(t, mode) {
  const id = `p${mode}`
  const W = 1280
  const CELL = 17
  const GAP = 4.5
  const STEP = CELL + GAP
  const gridW = weeks.length * STEP - GAP
  const gx = Math.round((W - gridW) / 2)
  const gy = 250
  const H = Math.round(gy + 7 * STEP + 70)

  // Bright ramp: blue -> cyan -> green -> yellow. Empty days stay clearly visible.
  const ramp = {
    dark: { empty: '#1d1d22', edge: '#2a2a31', future: '#141418', lv: ['#3b82f6', '#22d3ee', '#34e89e', '#ffd43b'], snake: '#ff4fa3' },
    light: { empty: '#ebedf0', edge: '#dcdfe4', future: '#f4f5f7', lv: ['#3b82f6', '#06b6d4', '#10b981', '#f59e0b'], snake: '#e11d74' },
  }[mode]
  const levels = [ramp.empty, ...ramp.lv]
  const accents = [null, ramp.lv[0], ramp.lv[2], ramp.snake]

  const stats = [
    [total.toLocaleString('en-US'), `contributions in ${YEAR}`],
    [`${current}d`, 'current streak'],
    [`${longest}d`, 'longest streak'],
    [String(activeDays), `active days in ${YEAR}`],
  ]
  const boxW = (W - 128 - 3 * 16) / 4
  const statSvg = stats
    .map(([n, l], k) => {
      const x = 64 + k * (boxW + 16)
      return `<g class="reveal" style="animation-delay:${0.1 + k * 0.08}s">
    <rect x="${x}" y="96" width="${boxW}" height="116" rx="18" fill="${t.card}" stroke="${t.line}"/>
    <rect x="${x + 24}" y="96" width="44" height="3" rx="1.5" fill="${k === 0 ? ramp.lv[3] : accents[k]}"/>
    <text x="${x + 24}" y="160" font-family="${BLACK}" font-weight="900" font-size="46" letter-spacing="-1.5" fill="${k === 0 ? `url(#${id}-signal)` : accents[k]}">${n}</text>
    <text x="${x + 24}" y="190" font-family="${MONO}" font-size="12.5" letter-spacing="1" fill="${t.muted}">${l}</text></g>`
    })
    .join('\n  ')

  // Month label sits over the column that holds the 1st of that month.
  const monthLabels = weeks
    .map((w, wi) => {
      const first = w.find((d) => d.slice(8) === '01' && d.slice(0, 4) === String(YEAR))
      if (!first) return ''
      const name = new Date(`${first}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' })
      return `<text x="${gx + wi * STEP}" y="${gy - 12}" font-family="${MONO}" font-size="11.5" fill="${t.faint}">${name}</text>`
    })
    .join('')

  // Snake path: down the first column, up the next, and so on (equal steps, so the
  // speed is even). Head is BODY cells ahead of the tail.
  const BODY = 5
  const DT = 0.06
  const REGROW = 0.12
  const pts = weeks.flatMap((_, wi) =>
    Array.from({ length: 7 }, (_, r) => [wi, wi % 2 ? 6 - r : r]),
  )
  const N = pts.length
  const T = (N * DT).toFixed(2)
  const centre = ([wi, r]) => [gx + wi * STEP + CELL / 2, gy + r * STEP + CELL / 2]
  const pathD = pts.map((p, k) => `${k ? 'L' : 'M'}${centre(p).map((v) => v.toFixed(1)).join(' ')}`).join('')
  const order = new Map(pts.map(([wi, r], k) => [`${wi}:${r}`, k]))

  const base = []
  const active = []
  weeks.forEach((w, wi) =>
    w.forEach((d, r) => {
      if (d.slice(0, 4) !== String(YEAR)) return
      const x = gx + wi * STEP
      const y = gy + r * STEP
      if (d > todayIso) {
        base.push(`<rect x="${x}" y="${y}" width="${CELL}" height="${CELL}" rx="5" fill="${ramp.future}" stroke="${ramp.edge}" stroke-opacity=".6"/>`)
        return
      }
      const c = count.get(d) ?? 0
      const lv = level(c)
      base.push(`<rect x="${x}" y="${y}" width="${CELL}" height="${CELL}" rx="5" fill="${ramp.empty}" stroke="${ramp.edge}"><title>${c} on ${d}</title></rect>`)
      if (!lv) return
      // The head reaches this cell at ((k - BODY + 1) mod N) steps; the tile hides then
      // and grows back REGROW of a loop later, so a short year still shows its colours.
      const k = order.get(`${wi}:${r}`)
      const f0 = Math.max(0.001, ((k - BODY + 1 + N) % N) / N)
      const f1 = f0 + REGROW
      const [vals, times] = f1 < 1 ? [[1, 0, 1], [0, f0, f1]] : [[0, 1, 0], [0, f1 - 1, f0]]
      const eat = `<animate attributeName="fill-opacity" values="${vals.join(';')}" keyTimes="${times.map((v) => +v.toFixed(4)).join(';')}" calcMode="discrete" dur="${T}s" repeatCount="indefinite"/>`
      active.push(`<rect x="${x}" y="${y}" width="${CELL}" height="${CELL}" rx="5" fill="${levels[lv]}" class="cell" style="animation-delay:${(wi * 0.022).toFixed(3)}s"><title>${c} on ${d}</title>${eat}</rect>`)
    }),
  )

  const S = CELL - 3
  const snake = Array.from({ length: BODY }, (_, j) => {
    const begin = (-(BODY - 1 - j) * DT).toFixed(2)
    const op = (1 - (0.6 * j) / (BODY - 1)).toFixed(2) // j = 0 is the head
    return `<rect x="${-S / 2}" y="${-S / 2}" width="${S}" height="${S}" rx="${j === 0 ? 6 : 4.5}" fill="${ramp.snake}" opacity="${op}"><animateMotion dur="${T}s" begin="${begin}s" repeatCount="indefinite" calcMode="linear"><mpath href="#${id}-path"/></animateMotion></rect>`
  })
    .reverse()
    .join('\n    ')

  const legend = levels
    .map((c, k) => `<rect x="${W - 106 - (5 - k) * 22 + 7}" y="${H - 44}" width="15" height="15" rx="4.5" fill="${c}"/>`)
    .join('')

  const bestText = best[1] ? `best day ${best[1]} · ${fmt(best[0])}` : `${YEAR} just started`

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${total} contributions in ${YEAR}, current streak ${current} days, longest ${longest} days">
  <title>Commit pulse — ${total} contributions in ${YEAR}</title>
  <defs>
    <linearGradient id="${id}-signal" x1="0" y1="0" x2="2" y2="0">
      <stop offset="0" stop-color="${t.amber}"/><stop offset="0.25" stop-color="${t.green}"/>
      <stop offset="0.5" stop-color="${t.blue}"/><stop offset="0.75" stop-color="${t.green}"/>
      <stop offset="1" stop-color="${t.amber}"/>
      <animateTransform attributeName="gradientTransform" type="translate" values="0 0; -0.5 0; 0 0" dur="6s" repeatCount="indefinite"/>
    </linearGradient>
    <path id="${id}-path" d="${pathD}" fill="none"/>
    <filter id="${id}-glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="${mode === 'dark' ? 3.2 : 2}" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
  <style>
    .reveal { opacity: 0; animation: fade-up .9s cubic-bezier(.22,1,.36,1) forwards; }
    @keyframes fade-up { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
    .cell { opacity: 0; transform-box: fill-box; transform-origin: center; animation: pop .5s cubic-bezier(.22,1,.36,1) forwards; }
    @keyframes pop { from { opacity: 0; transform: scale(.4); } to { opacity: 1; transform: none; } }
    .ping { transform-box: fill-box; transform-origin: center; animation: ping 1.6s cubic-bezier(0,0,.2,1) infinite; }
    @keyframes ping { 0% { transform: scale(1); opacity: .7; } 80%,100% { transform: scale(3); opacity: 0; } }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } .reveal, .cell { opacity: 1; } .snake { display: none; } }
  </style>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="28" fill="${t.bg}" stroke="${t.line}" stroke-width="1.5"/>

  <circle cx="72" cy="56" r="5" fill="${t.green}" class="ping"/>
  <circle cx="72" cy="56" r="5" fill="${t.green}"/>
  <text x="88" y="61" font-family="${MONO}" font-size="13" letter-spacing="2.6" fill="${t.muted}">COMMIT PULSE · ${YEAR} · @${login.toUpperCase()}</text>
  <text x="${W - 64}" y="61" text-anchor="end" font-family="${MONO}" font-size="12.5" letter-spacing="1" fill="${t.faint}">${bestText}</text>

  ${statSvg}

  ${monthLabels}
  <g>${base.join('')}</g>
  <g filter="url(#${id}-glow)">${active.join('')}</g>
  <g class="snake">
    ${snake}
  </g>

  <text x="64" y="${H - 32}" font-family="${MONO}" font-size="11.5" fill="${t.faint}">updated ${fmt(todayIso)} · refreshed every 6h</text>
  <text x="${W - 106 - 5 * 22 - 2}" y="${H - 32}" text-anchor="end" font-family="${MONO}" font-size="11.5" fill="${t.faint}">less</text>
  ${legend}
  <text x="${W - 64}" y="${H - 32}" text-anchor="end" font-family="${MONO}" font-size="11.5" fill="${t.faint}">more</text>
</svg>
`
}

mkdirSync(outDir, { recursive: true })
for (const [mode, t] of Object.entries(themes)) writeFileSync(`${outDir}/pulse-${mode}.svg`, card(t, mode))
console.log(`pulse ${YEAR}: ${total} contributions, streak ${current}/${longest}, ${activeDays} active days`)
