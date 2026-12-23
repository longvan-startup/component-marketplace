/**
 * Layout parity between languages. Every text block must take the same number of
 * lines in Vietnamese and English, so switching language never reshapes a page.
 * Run against a running web app:
 *
 *   bun run --cwd apps/web check:lines            # http://localhost:3000
 *   bun run --cwd apps/web check:lines <baseUrl>
 *
 * Uses a local Chrome (set CHROME_PATH if it is elsewhere). Exits 1 on any
 * difference or sideways overflow. Fix by shortening or lengthening the message.
 */
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { LOCALE_COOKIE, LOCALES, type Locale } from './config'

const BASE = process.argv[2] ?? 'http://localhost:3000'
const RUNTIME_SLUGS =
  'glass-bubble vernier-ruler vinyl-sleeve paper-fold command-vault split-flap market-candle-chart metallic-card sand-earth-globe glyph-morph-cube still-pond-ripple fluid-ink-ribbon mono-color-curtain kinetic-otp-vault tactile-controls sculpted-buttons rotary-knob hold-to-confirm live-order-book spring-file-stack stone-skip stacked-bars'.split(
    ' ',
  )
const PAGES = [
  '/',
  '/components',
  '/components?open=market-candle-chart',
  '/components?open=stone-skip',
  '/components?open=stacked-bars',
  '/components/stone-skp',
  ...RUNTIME_SLUGS.map((slug) => `/runtime/${slug}`),
  '/pricing',
  '/guides',
  '/faq',
  '/legal',
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/account',
  '/account/security',
  '/admin',
  '/admin/components',
  '/admin/users',
  '/verify-email/success?error=x',
  '/page-that-does-not-exist',
]
const WIDTHS = [1440, 1024, 768, 390, 360]

/* Runs in the page: the line count of each visible text block, in document order. */
const MEASURE = `(() => {
  const blocks = document.querySelectorAll('h1,h2,h3,p,li>a,li>span,dt,dd,label,legend,th,button,a,header span')
  const rows = []
  for (const el of blocks) {
    if (!el.offsetParent || el.closest('.sr-only,[aria-hidden="true"],[data-parity="off"]')) continue
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
    const tops = []
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!node.textContent.trim() || node.parentElement.closest('.sr-only')) continue
      const range = document.createRange()
      range.selectNodeContents(node)
      for (const rect of range.getClientRects()) if (rect.width > 1) tops.push([rect.top, rect.height])
    }
    if (!tops.length) continue
    tops.sort((a, b) => a[0] - b[0])
    let lines = 1
    let last = tops[0]
    for (const next of tops) if (next[0] - last[0] > last[1] * 0.6) { lines += 1; last = next }
    rows.push({ tag: el.tagName.toLowerCase(), lines, text: el.textContent.trim().slice(0, 70) })
  }
  const clipped = []
  if (location.pathname.includes('/runtime/')) {
    for (const ctrl of document.querySelectorAll('button,input')) {
      const r = ctrl.getBoundingClientRect()
      if (r.width > 0 && r.height > 0 && (r.right > window.innerWidth + 1 || r.left < -1)) {
        clipped.push((ctrl.textContent || ctrl.getAttribute('aria-label') || ctrl.tagName).trim().slice(0, 30))
      }
    }
  }
  return { rows, overflow: document.documentElement.scrollWidth - window.innerWidth, clipped }
})()`

type Measure = {
  rows: { tag: string; lines: number; text: string }[]
  overflow: number
  clipped: string[]
}

function chromePath(): string {
  const found = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ].find((path) => path && existsSync(path))
  if (!found) throw new Error('Chrome not found; set CHROME_PATH')
  return found
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
const port = 9800 + Math.floor(Math.random() * 100)
const profile = mkdtempSync(join(tmpdir(), 'parity-'))
const chrome = spawn(
  chromePath(),
  [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    'about:blank',
  ],
  { stdio: 'ignore' },
)

let target: { webSocketDebuggerUrl: string } | undefined
for (let i = 0; i < 60 && !target; i++) {
  await sleep(250)
  const list = await fetch(`http://127.0.0.1:${port}/json`)
    .then((r) => r.json() as Promise<{ type: string; webSocketDebuggerUrl: string }[]>)
    .catch(() => [])
  target = list.find((entry) => entry.type === 'page')
}
if (!target) throw new Error('Chrome did not start')
const socket = new WebSocket(target.webSocketDebuggerUrl)
await new Promise((resolve) => socket.addEventListener('open', resolve, { once: true }))
const waiting = new Map<number, (message: { result?: unknown }) => void>()
let id = 0
socket.addEventListener('message', (event) => {
  const message = JSON.parse(String(event.data))
  waiting.get(message.id)?.(message)
  waiting.delete(message.id)
})
const send = (method: string, params: object = {}) =>
  new Promise<{ result?: unknown }>((resolve) => {
    waiting.set(++id, resolve)
    socket.send(JSON.stringify({ id, method, params }))
  })

async function measure(path: string, width: number, locale: Locale): Promise<Measure> {
  await send('Network.setCookie', { name: LOCALE_COOKIE, value: locale, url: BASE })
  await send('Emulation.setDeviceMetricsOverride', {
    width,
    height: 900,
    deviceScaleFactor: 1,
    mobile: width < 600,
  })
  await send('Page.navigate', { url: `${BASE}${path}` })
  await sleep(1400)
  const reply = await send('Runtime.evaluate', { expression: MEASURE, returnByValue: true })
  return (reply.result as { result: { value: Measure } }).result.value
}

await send('Network.enable')
await send('Page.enable')
const failures: string[] = []
for (const width of WIDTHS) {
  for (const path of PAGES) {
    const [first, second] = [await measure(path, width, 'vi'), await measure(path, width, 'en')]
    const where = `${width}px ${path}`
    for (const [index, locale] of LOCALES.entries()) {
      const sample = [first, second][index]
      const overflow = sample?.overflow ?? 0
      if (overflow > 0) failures.push(`${where} [${locale}] overflows sideways by ${overflow}px`)
      if (sample?.clipped.length) {
        failures.push(`${where} [${locale}] clipped controls: ${sample.clipped.join(', ')}`)
      }
    }
    if (first.rows.length !== second.rows.length) {
      failures.push(`${where} blocks: vi ${first.rows.length}, en ${second.rows.length}`)
    }
    for (const [index, vi] of first.rows.entries()) {
      const en = second.rows[index]
      if (en && vi.lines !== en.lines) {
        failures.push(
          `${where} <${vi.tag}> vi ${vi.lines} / en ${en.lines}\n    vi: ${vi.text}\n    en: ${en.text}`,
        )
      }
    }
  }
}
socket.close()
chrome.kill()
console.log(failures.length ? failures.join('\n') : 'Same line counts in both languages.')
console.log(
  `${failures.length} difference(s) across ${PAGES.length} pages, ${WIDTHS.length} widths`,
)
process.exit(failures.length ? 1 : 0)
