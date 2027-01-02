// Generates the animated SVGs used by README.md, one dark + one light copy each.
// Run: node scripts/build.mjs
//
// GitHub serves README images through its camo proxy as <img>, so every SVG has to
// be self-contained: no web fonts, no scripts. CSS keyframes + SMIL do animate.

import { writeFileSync, mkdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { themes, SANS, BLACK, SERIF, MONO } from './theme.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const out = join(here, '..', 'assets')
// Real screenshots (demo school data), embedded so GitHub's <img> proxy can show them.
const shot = (name) => `data:image/jpeg;base64,${readFileSync(join(here, 'shots', `${name}.jpg`)).toString('base64')}`
mkdirSync(out, { recursive: true })

// Shared defs: signal gradient (animated like the portfolio's .text-signal),
// dot grid, edge stripes, glow filter.
const defs = (t, id) => `
  <defs>
    <linearGradient id="${id}-signal" x1="0" y1="0" x2="2" y2="0" gradientUnits="objectBoundingBox">
      <stop offset="0" stop-color="${t.amber}"/>
      <stop offset="0.25" stop-color="${t.green}"/>
      <stop offset="0.5" stop-color="${t.blue}"/>
      <stop offset="0.75" stop-color="${t.green}"/>
      <stop offset="1" stop-color="${t.amber}"/>
      <animateTransform attributeName="gradientTransform" type="translate"
        values="0 0; -0.5 0; 0 0" dur="6s" repeatCount="indefinite"/>
    </linearGradient>
    <linearGradient id="${id}-route" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${t.amber}"/>
      <stop offset="0.5" stop-color="${t.green}"/>
      <stop offset="1" stop-color="${t.blue}"/>
    </linearGradient>
    <pattern id="${id}-dots" width="22" height="22" patternUnits="userSpaceOnUse">
      <circle cx="1.5" cy="1.5" r="1.2" fill="${t.dot}"/>
    </pattern>
    <pattern id="${id}-stripes" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="4" height="10" fill="${t.stripe}"/>
    </pattern>
    <radialGradient id="${id}-fade" cx="0.5" cy="0.5" r="0.65">
      <stop offset="0.35" stop-color="#fff" stop-opacity="1"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${id}-glowblue"><stop offset="0" stop-color="${t.blue}" stop-opacity="${t.glow * 0.3}"/><stop offset="1" stop-color="${t.blue}" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}-glowamber"><stop offset="0" stop-color="${t.amber}" stop-opacity="${t.glow * 0.2}"/><stop offset="1" stop-color="${t.amber}" stop-opacity="0"/></radialGradient>
    <mask id="${id}-fademask"><rect width="100%" height="100%" fill="url(#${id}-fade)"/></mask>
    <filter id="${id}-glow" x="-200%" y="-200%" width="500%" height="500%">
      <feGaussianBlur stdDeviation="6" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>`

const baseStyle = `
    .reveal { opacity: 0; animation: fade-up .9s cubic-bezier(.22,1,.36,1) forwards; }
    @keyframes fade-up { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
    .draw { stroke-dasharray: 1; stroke-dashoffset: 1; animation: draw 2.4s cubic-bezier(.22,1,.36,1) .3s forwards; }
    @keyframes draw { to { stroke-dashoffset: 0; } }
    .road-dash { animation: dash 1.6s linear infinite; }
    @keyframes dash { to { stroke-dashoffset: -28; } }
    .ping { transform-box: fill-box; transform-origin: center; animation: ping 1.6s cubic-bezier(0,0,.2,1) infinite; }
    @keyframes ping { 0% { transform: scale(1); opacity: .7; } 80%,100% { transform: scale(3); opacity: 0; } }
    .bob { animation: bob 4s ease-in-out infinite; }
    @keyframes bob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
    .blink { animation: blink 1.1s steps(1) infinite; }
    @keyframes blink { 50% { opacity: 0; } }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { animation: none !important; }
      .reveal { opacity: 1; }
      .draw { stroke-dashoffset: 0; }
    }`

// Bus marker that rides a path. SMIL animateMotion, rotates with the road.
const bus = (t, id, pathId, dur, begin = '0s') => `
    <g>
      <animateMotion dur="${dur}" begin="${begin}" repeatCount="indefinite" rotate="auto" keyPoints="0;1" keyTimes="0;1" calcMode="linear">
        <mpath href="#${pathId}"/>
      </animateMotion>
      <circle r="16" fill="${t.green}" opacity="${t.glow * 0.5}" filter="url(#${id}-glow)"/>
      <rect x="-13" y="-8" width="26" height="16" rx="5" fill="${t.amber}"/>
      <rect x="4" y="-5.5" width="6" height="11" rx="1.5" fill="${t.bg}" opacity=".85"/>
      <rect x="-9" y="-5.5" width="10" height="4" rx="1" fill="${t.bg}" opacity=".55"/>
      <rect x="-9" y="1.5" width="10" height="4" rx="1" fill="${t.bg}" opacity=".55"/>
    </g>`

function header(t, mode) {
  const id = `h${mode}`
  const W = 1280
  const H = 460
  const route = 'M -40 392 C 180 392 250 300 430 318 S 720 420 900 330 S 1130 170 1320 190'
  const stops = [
    [430, 318],
    [900, 330],
  ]
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Vivek Bhadauriya — Software Engineer, Mobile, Backend and Web">
  <title>Vivek Bhadauriya — Software Engineer · Mobile · Backend · Web</title>
  ${defs(t, id)}
  <style>${baseStyle}</style>

  <clipPath id="${id}-clip"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="28"/></clipPath>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="28" fill="${t.bg}"/>

  <g clip-path="url(#${id}-clip)">
    <rect width="${W}" height="${H}" fill="url(#${id}-dots)" mask="url(#${id}-fademask)"/>
    <rect x="0" y="0" width="34" height="${H}" fill="url(#${id}-stripes)"/>
    <rect x="${W - 34}" y="0" width="34" height="${H}" fill="url(#${id}-stripes)"/>
    <line x1="34" y1="0" x2="34" y2="${H}" stroke="${t.line}"/>
    <line x1="${W - 34}" y1="0" x2="${W - 34}" y2="${H}" stroke="${t.line}"/>

    <ellipse cx="980" cy="130" rx="420" ry="220" fill="url(#${id}-glowblue)"/>
    <ellipse cx="250" cy="380" rx="380" ry="170" fill="url(#${id}-glowamber)"/>

    <!-- bus route motif -->
    <path id="${id}-road" d="${route}" fill="none"/>
    <path d="${route}" fill="none" stroke="${t.lineStrong}" stroke-width="26" stroke-linecap="round" opacity=".55"/>
    <path d="${route}" fill="none" stroke="${t.faint}" stroke-width="2" stroke-dasharray="14 14" class="road-dash" opacity=".6"/>
    <path d="${route}" pathLength="1" fill="none" stroke="url(#${id}-route)" stroke-width="3" stroke-linecap="round" class="draw" opacity=".9"/>
    ${stops
      .map(
        ([x, y]) => `
    <circle cx="${x}" cy="${y}" r="7" fill="${t.green}" class="ping"/>
    <circle cx="${x}" cy="${y}" r="7" fill="${t.bg}" stroke="${t.green}" stroke-width="3"/>`,
      )
      .join('')}
    ${bus(t, id, `${id}-road`, '11s', '1.2s')}
  </g>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="28" fill="none" stroke="${t.line}" stroke-width="1.5"/>

  <!-- top row -->
  <g class="reveal" style="animation-delay:.05s">
    <rect x="72" y="46" width="266" height="38" rx="19" fill="${t.card}" stroke="${t.line}"/>
    <circle cx="96" cy="65" r="5" fill="${t.green}" class="ping"/>
    <circle cx="96" cy="65" r="5" fill="${t.green}"/>
    <text x="112" y="70" font-family="${MONO}" font-size="13" letter-spacing="1.6" fill="${t.paper}">OPEN TO FREELANCE</text>
    <text x="${W - 72}" y="62" text-anchor="end" font-family="${MONO}" font-size="12.5" letter-spacing="2.4" fill="${t.muted}">SOFTWARE ENGINEER</text>
    <text x="${W - 72}" y="82" text-anchor="end" font-family="${MONO}" font-size="12.5" font-weight="700" letter-spacing="2.4" fill="${t.green}">MOBILE · BACKEND · WEB</text>
  </g>

  <!-- name -->
  <g class="reveal" style="animation-delay:.2s">
    <text x="64" y="252" font-family="${BLACK}" font-weight="900" font-size="186" letter-spacing="-7" textLength="690" lengthAdjust="spacingAndGlyphs" fill="${t.paper}">VIVEK</text>
  </g>
  <g class="reveal" style="animation-delay:.45s">
    <text x="784" y="248" font-family="${SERIF}" font-style="italic" font-size="104" textLength="430" lengthAdjust="spacingAndGlyphs" fill="url(#${id}-signal)">Bhadauriya</text>
  </g>

  <!-- tagline -->
  <g class="reveal" style="animation-delay:.7s">
    <text x="70" y="298" font-family="${MONO}" font-size="15" letter-spacing="5.5" fill="${t.muted}">I SHIP SYSTEMS THAT RUN IN PRODUCTION —</text>
    <text x="70" y="342" font-family="${SERIF}" font-style="italic" font-size="38" fill="${t.paper}">not prototypes.</text>
  </g>

  <!-- corners -->
  <g class="reveal" style="animation-delay:.9s">
    <path d="M78 398 c0 -8 6 -14 14 -14 s14 6 14 14 c0 10 -14 22 -14 22 s-14 -12 -14 -22z" fill="none" stroke="${t.amber}" stroke-width="2.2"/>
    <circle cx="92" cy="398" r="4" fill="${t.amber}"/>
    <text x="120" y="400" font-family="${MONO}" font-size="12.5" font-weight="700" letter-spacing="2" fill="${t.paper}">MAINPURI, INDIA</text>
    <text x="120" y="419" font-family="${MONO}" font-size="12.5" letter-spacing="2" fill="${t.muted}">REMOTE · WORLDWIDE</text>

    <text x="${W - 72}" y="400" text-anchor="end" font-family="${MONO}" font-size="12.5" font-weight="700" letter-spacing="2" fill="${t.paper}">FOUNDER, CVIANT TECHNOLOGIES</text>
    <text x="${W - 72}" y="419" text-anchor="end" font-family="${MONO}" font-size="12.5" letter-spacing="2" fill="${t.muted}">BUILDING SCHOOLTRACIFY</text>
  </g>
</svg>
`
}

function featured(t, mode) {
  const id = `f${mode}`
  const W = 1280
  const H = 560

  const chips = ['Android · Java', 'Firebase', 'Cloud Functions', 'Next.js', 'Google Maps', 'Razorpay', 'FCM']
  let cx = 64
  let cy = 452
  const chipSvg = chips
    .map((c, i) => {
      const w = c.length * 8.4 + 30
      if (cx + w > 640) {
        cx = 64
        cy += 44
      }
      const g = `<g class="reveal" style="animation-delay:${0.9 + i * 0.06}s">
      <rect x="${cx}" y="${cy}" width="${w}" height="32" rx="16" fill="${t.raised}" stroke="${t.line}"/>
      <text x="${cx + w / 2}" y="${cy + 21}" text-anchor="middle" font-family="${MONO}" font-size="13" fill="${t.paper}">${c}</text></g>`
      cx += w + 10
      return g
    })
    .join('\n    ')

  const stats = [
    ['34', 'modules, one app'],
    ['4', 'roles, one build'],
    ['0', 'GPS hardware per bus'],
  ]
  const statSvg = stats
    .map(
      ([n, l], i) => `<g class="reveal" style="animation-delay:${0.6 + i * 0.1}s">
      <rect x="${64 + i * 196}" y="318" width="182" height="104" rx="18" fill="${t.card}" stroke="${t.line}"/>
      <text x="${86 + i * 196}" y="374" font-family="${BLACK}" font-weight="900" font-size="44" letter-spacing="-1.5" fill="${i === 0 ? `url(#${id}-signal)` : t.paper}">${n}</text>
      <text x="${86 + i * 196}" y="402" font-family="${MONO}" font-size="12" fill="${t.muted}">${l}</text></g>`,
    )
    .join('\n    ')

  // Real app screens in phone frames. h/w = 892/420 (status bar cropped).
  const phone = (img, x, y, w, cls = '', delay = 0) => {
    const h = Math.round((w * 892) / 420)
    return `<g class="${cls}" style="animation-delay:${delay}s">
      <rect x="${x + 4}" y="${y + 12}" width="${w + 14}" height="${h + 14}" rx="30" fill="#2a0e00" opacity=".28"/>
      <rect x="${x}" y="${y}" width="${w + 14}" height="${h + 14}" rx="30" fill="#0b0b0d"/>
      <clipPath id="${id}-s${x}"><rect x="${x + 7}" y="${y + 7}" width="${w}" height="${h}" rx="24"/></clipPath>
      <image href="${img}" x="${x + 7}" y="${y + 7}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id}-s${x})"/>
    </g>`
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="SchoolTracify — school ERP with live bus tracking, live in production">
  <title>SchoolTracify — school ERP, live in production</title>
  ${defs(t, id)}
  <defs>
    <linearGradient id="${id}-panel" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFC53D"/>
      <stop offset="0.55" stop-color="#FF9A1F"/>
      <stop offset="1" stop-color="#E4570E"/>
    </linearGradient>
    <radialGradient id="${id}-blob" cx="0.2" cy="0.1" r="0.6">
      <stop offset="0" stop-color="#fff" stop-opacity=".55"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
    <pattern id="${id}-pdots" width="18" height="18" patternUnits="userSpaceOnUse">
      <circle cx="1.5" cy="1.5" r="1.3" fill="#fff" opacity=".22"/>
    </pattern>
    <clipPath id="${id}-panelclip"><rect x="704" y="32" width="544" height="496" rx="24"/></clipPath>
  </defs>
  <style>${baseStyle}</style>

  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="28" fill="${t.bg}" stroke="${t.line}" stroke-width="1.5"/>

  <!-- copy -->
  <g class="reveal" style="animation-delay:.05s">
    <circle cx="72" cy="68" r="5" fill="${t.green}" class="ping"/>
    <circle cx="72" cy="68" r="5" fill="${t.green}"/>
    <text x="88" y="73" font-family="${MONO}" font-size="13" letter-spacing="2.6" fill="${t.muted}">FEATURED · LIVE IN PRODUCTION</text>
  </g>
  <g class="reveal" style="animation-delay:.15s">
    <text x="60" y="148" font-family="${BLACK}" font-weight="900" font-size="72" letter-spacing="-3" fill="${t.paper}">SchoolTracify</text>
  </g>
  <g class="reveal" style="animation-delay:.28s">
    <text x="64" y="200" font-family="${SERIF}" font-style="italic" font-size="44" fill="url(#${id}-signal)">school runs, stress-free.</text>
  </g>
  <g class="reveal" style="animation-delay:.4s" font-family="${SANS}" font-size="19" fill="${t.muted}">
    <text x="64" y="250">School ERP for small Indian schools: attendance,</text>
    <text x="64" y="276">fees, exams and a live bus map, one app for all.</text>
    <text x="64" y="302" fill="${t.paper}">Built solo — every layer, app to infrastructure.</text>
  </g>
  ${statSvg}
  ${chipSvg}

  <!-- panel -->
  <g clip-path="url(#${id}-panelclip)">
    <rect x="704" y="32" width="544" height="496" fill="url(#${id}-panel)"/>
    <rect x="704" y="32" width="544" height="496" fill="url(#${id}-pdots)"/>
    <rect x="704" y="32" width="544" height="496" fill="url(#${id}-blob)"/>
    <circle cx="1210" cy="520" r="200" fill="#7a2300" opacity=".25"/>

    <!-- real screens: owner home, parent live bus map, parent home -->
    ${phone(shot('owner'), 724, 128, 160, 'bob', -1)}
    ${phone(shot('parent'), 1056, 128, 160, 'bob', -3)}
    ${phone(shot('map'), 871, 62, 196)}
    <g>
      <rect x="1024" y="494" width="206" height="26" rx="13" fill="#0b0b0d" opacity=".82"/>
      <text x="1127" y="511" text-anchor="middle" font-family="${MONO}" font-size="11" letter-spacing="1.2" fill="#ededed">REAL SCREENS · DEMO SCHOOL</text>
    </g>
  </g>
  <rect x="704" y="32" width="544" height="496" rx="24" fill="none" stroke="${t.line}"/>
</svg>
`
}

function portfolio(t, mode) {
  const id = `pf${mode}`
  const W = 1280
  const H = 560

  const chips = ['Next.js 14', 'TypeScript', 'Framer Motion', 'WebGL · GLSL', 'Firebase Auth', 'Firestore', 'Realtime DB']
  let cx = 64
  let cy = 452
  const chipSvg = chips
    .map((c, i) => {
      const w = c.length * 8.4 + 30
      if (cx + w > 640) {
        cx = 64
        cy += 44
      }
      const g = `<g class="reveal" style="animation-delay:${0.9 + i * 0.06}s">
      <rect x="${cx}" y="${cy}" width="${w}" height="32" rx="16" fill="${t.raised}" stroke="${t.line}"/>
      <text x="${cx + w / 2}" y="${cy + 21}" text-anchor="middle" font-family="${MONO}" font-size="13" fill="${t.paper}">${c}</text></g>`
      cx += w + 10
      return g
    })
    .join('\n    ')

  const stats = [
    ['22', 'worlds drawn in GLSL'],
    ['2', 'themes, one token set'],
    ['live', 'visitor dashboard'],
  ]
  const statSvg = stats
    .map(
      ([n, l], i) => `<g class="reveal" style="animation-delay:${0.6 + i * 0.1}s">
      <rect x="${64 + i * 196}" y="318" width="182" height="104" rx="18" fill="${t.card}" stroke="${t.line}"/>
      <text x="${86 + i * 196}" y="374" font-family="${BLACK}" font-weight="900" font-size="44" letter-spacing="-1.5" fill="${i === 0 ? `url(#${id}-signal)` : t.paper}">${n}</text>
      <text x="${86 + i * 196}" y="402" font-family="${MONO}" font-size="12" fill="${t.muted}">${l}</text></g>`,
    )
    .join('\n    ')

  // Browser window with a real screenshot (960x600 source).
  const win = (img, x, y, w, url, cls = '') => {
    const bar = w > 300 ? 34 : 24
    const h = Math.round((w * 600) / 960)
    return `<g class="${cls}">
      <rect x="${x}" y="${y + 10}" width="${w}" height="${h + bar}" rx="14" fill="#0b1466" opacity=".35"/>
      <clipPath id="${id}-w${x}"><rect x="${x}" y="${y}" width="${w}" height="${h + bar}" rx="14"/></clipPath>
      <g clip-path="url(#${id}-w${x})">
        <rect x="${x}" y="${y}" width="${w}" height="${bar}" fill="#141416"/>
        ${[0, 1, 2].map((k) => `<circle cx="${x + 16 + k * 15}" cy="${y + bar / 2}" r="${bar > 30 ? 5 : 4}" fill="${['#ff5f57', '#febc2e', '#28c840'][k]}"/>`).join('')}
        <text x="${x + w / 2 + 20}" y="${y + bar / 2 + 4}" text-anchor="middle" font-family="${MONO}" font-size="${bar > 30 ? 11 : 9.5}" fill="#8b8b92">${url}</text>
        <image href="${img}" x="${x}" y="${y + bar}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>
      </g>
      <rect x="${x}" y="${y}" width="${w}" height="${h + bar}" rx="14" fill="none" stroke="#ffffff" stroke-opacity=".14"/>
    </g>`
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Portfolio — Next.js site with a WebGL solar system, live">
  <title>Portfolio — live at portfolio.vivekbhadauriya.workers.dev</title>
  ${defs(t, id)}
  <defs>
    <linearGradient id="${id}-panel" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#8B7BFF"/>
      <stop offset="0.55" stop-color="#4F6BFF"/>
      <stop offset="1" stop-color="#1E3AD1"/>
    </linearGradient>
    <radialGradient id="${id}-blob" cx="0.2" cy="0.1" r="0.6">
      <stop offset="0" stop-color="#fff" stop-opacity=".5"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
    <pattern id="${id}-pdots" width="18" height="18" patternUnits="userSpaceOnUse">
      <circle cx="1.5" cy="1.5" r="1.3" fill="#fff" opacity=".2"/>
    </pattern>
    <clipPath id="${id}-panelclip"><rect x="704" y="32" width="544" height="496" rx="24"/></clipPath>
  </defs>
  <style>${baseStyle}</style>

  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="28" fill="${t.bg}" stroke="${t.line}" stroke-width="1.5"/>

  <!-- copy -->
  <g class="reveal" style="animation-delay:.05s">
    <circle cx="72" cy="68" r="5" fill="${t.green}" class="ping"/>
    <circle cx="72" cy="68" r="5" fill="${t.green}"/>
    <text x="88" y="73" font-family="${MONO}" font-size="13" letter-spacing="2.6" fill="${t.muted}">LIVE · ON THE WEB</text>
  </g>
  <g class="reveal" style="animation-delay:.15s">
    <text x="60" y="148" font-family="${BLACK}" font-weight="900" font-size="72" letter-spacing="-3" fill="${t.paper}">Portfolio</text>
  </g>
  <g class="reveal" style="animation-delay:.28s">
    <text x="64" y="200" font-family="${SERIF}" font-style="italic" font-size="44" fill="url(#${id}-signal)">built like a product.</text>
  </g>
  <g class="reveal" style="animation-delay:.4s" font-family="${SANS}" font-size="19" fill="${t.muted}">
    <text x="64" y="250">A solar system rendered in shaders, a real guestbook</text>
    <text x="64" y="276">with Google sign-in, and a guard for AI scrapers.</text>
    <text x="64" y="302" fill="${t.paper}">Designed, coded and motion-tuned from scratch.</text>
  </g>
  ${statSvg}
  ${chipSvg}

  <!-- panel -->
  <g clip-path="url(#${id}-panelclip)">
    <rect x="704" y="32" width="544" height="496" fill="url(#${id}-panel)"/>
    <rect x="704" y="32" width="544" height="496" fill="url(#${id}-pdots)"/>
    <rect x="704" y="32" width="544" height="496" fill="url(#${id}-blob)"/>
    <circle cx="1220" cy="530" r="210" fill="#0b1466" opacity=".3"/>

    <!-- real screenshots: home (solar system) + guestbook -->
    ${win(shot('solar'), 728, 64, 496, 'portfolio.vivekbhadauriya.workers.dev')}
    ${win(shot('guestbook'), 962, 318, 262, '/guestbook', 'bob')}
  </g>
  <rect x="704" y="32" width="544" height="496" rx="24" fill="none" stroke="${t.line}"/>
</svg>
`
}

function footer(t, mode) {
  const id = `ft${mode}`
  const W = 1280
  const H = 220
  const road = `M -40 150 C 240 150 360 90 640 90 S 1040 150 1320 150`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Thanks for stopping by">
  <title>Thanks for stopping by — next stop: something real.</title>
  ${defs(t, id)}
  <style>${baseStyle}</style>
  <clipPath id="${id}-clip"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="28"/></clipPath>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="28" fill="${t.bg}"/>
  <g clip-path="url(#${id}-clip)">
    <rect width="${W}" height="${H}" fill="url(#${id}-dots)" mask="url(#${id}-fademask)"/>
    <path id="${id}-road" d="${road}" fill="none"/>
    <path d="${road}" fill="none" stroke="${t.lineStrong}" stroke-width="22" stroke-linecap="round" opacity=".5"/>
    <path d="${road}" fill="none" stroke="${t.faint}" stroke-width="2" stroke-dasharray="14 14" class="road-dash" opacity=".55"/>
    ${bus(t, id, `${id}-road`, '9s')}
  </g>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="28" fill="none" stroke="${t.line}" stroke-width="1.5"/>
  <text x="640" y="58" text-anchor="middle" font-family="${MONO}" font-size="13" letter-spacing="4" fill="${t.muted}">THANKS FOR STOPPING BY</text>
  <text x="640" y="200" text-anchor="middle" font-family="${SERIF}" font-style="italic" font-size="30" fill="url(#${id}-signal)">next stop: something real.</text>
</svg>
`
}

for (const [mode, t] of Object.entries(themes)) {
  writeFileSync(join(out, `header-${mode}.svg`), header(t, mode))
  writeFileSync(join(out, `featured-${mode}.svg`), featured(t, mode))
  writeFileSync(join(out, `portfolio-${mode}.svg`), portfolio(t, mode))
  writeFileSync(join(out, `footer-${mode}.svg`), footer(t, mode))
}
console.log('built', out)
