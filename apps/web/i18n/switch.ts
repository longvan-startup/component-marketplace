/**
 * Changes the language in place behind a smooth two-phase frosted veil and
 * centered `VI -> EN` / `EN -> VI` pill badge driven through `lib/gsap.ts`.
 * Avoiding `document.startViewTransition` here eliminates Chromium's full-page
 * GPU snapshot blink and main-thread stall while Next.js refreshes `[lang]`.
 */
import { prefersReducedMotion, tweenTo } from '../lib/gsap'
import { restoreTheme } from '../lib/theme'
import type { Locale } from './config'

/** Give up waiting for the server refresh after this long (slow network). */
const TIMEOUT_MS = 3000
const ENTER_S = 0.22
const MIN_HOLD_MS = 180
const EXIT_S = 0.3

let pending: { locale: Locale; done: () => void } | null = null
let running = false

/** LocaleProvider reports here once the page in `locale` is on screen. */
export function localeShown(locale: Locale): void {
  if (pending?.locale === locale) pending.done()
}

/** Upper-case origin and target codes displayed inside the floating switch pill. */
export function localeTransitionPair(next: Locale): { from: string; to: string } {
  return next === 'en' ? { from: 'VI', to: 'EN' } : { from: 'EN', to: 'VI' }
}

function nextFrame(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => resolve()))
}

function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

function tweenAsync(element: Element, vars: Parameters<typeof tweenTo>[1]): Promise<void> {
  return new Promise((resolve) => {
    tweenTo(element, { ...vars, onComplete: resolve })
  })
}

function createVeil(next: Locale, isDark: boolean) {
  const { from, to } = localeTransitionPair(next)
  const veil = document.createElement('div')
  veil.setAttribute('aria-hidden', 'true')
  veil.dataset.langVeil = ''
  const backdrop = isDark ? 'rgba(9, 8, 16, 0.84)' : 'rgba(248, 247, 253, 0.88)'
  veil.style.cssText = [
    'position:fixed',
    'inset:0',
    'z-index:2147483647',
    'display:flex',
    'align-items:center',
    'justify-content:center',
    'pointer-events:none',
    `background:${backdrop}`,
    'backdrop-filter:blur(10px)',
    '-webkit-backdrop-filter:blur(10px)',
    'opacity:0',
    'will-change:opacity',
  ].join(';')

  const pill = document.createElement('div')
  const cardBg = isDark ? 'rgba(20, 18, 32, 0.94)' : 'rgba(255, 255, 255, 0.96)'
  const border = isDark ? 'rgba(167, 139, 250, 0.45)' : 'rgba(124, 58, 237, 0.32)'
  const shadow = isDark
    ? '0 20px 50px rgba(0, 0, 0, 0.55), 0 0 36px rgba(124, 58, 237, 0.32)'
    : '0 18px 44px rgba(17, 15, 26, 0.14), 0 0 28px rgba(124, 58, 237, 0.16)'
  pill.style.cssText = [
    'display:flex',
    'flex-direction:column',
    'align-items:center',
    'gap:10px',
    'padding:14px 26px',
    'border-radius:9999px',
    `background:${cardBg}`,
    `border:1px solid ${border}`,
    `box-shadow:${shadow}`,
    'opacity:0',
    'transform:translateY(12px) scale(0.94)',
    'will-change:transform,opacity',
  ].join(';')

  const row = document.createElement('div')
  row.style.cssText =
    'display:flex;align-items:center;gap:12px;font-family:var(--font-sans,system-ui);font-size:15px;font-weight:700;letter-spacing:0.12em'

  const fromSpan = document.createElement('span')
  fromSpan.textContent = from
  fromSpan.style.color = isDark ? 'rgba(161, 161, 170, 0.85)' : 'rgba(113, 113, 122, 0.85)'

  const arrow = document.createElement('span')
  arrow.textContent = '→'
  arrow.style.color = isDark ? '#a78bfa' : '#7c3aed'

  const toSpan = document.createElement('span')
  toSpan.textContent = to
  toSpan.style.color = isDark ? '#ffffff' : '#18181b'

  const barTrack = document.createElement('div')
  barTrack.style.cssText = `position:relative;width:76px;height:2px;overflow:hidden;border-radius:9999px;background:${
    isDark ? 'rgba(255,255,255,0.12)' : 'rgba(24,24,27,0.1)'
  }`
  const barFill = document.createElement('div')
  barFill.style.cssText =
    'position:absolute;inset:0;width:100%;transform-origin:left center;transform:scaleX(0.15);border-radius:9999px;background:linear-gradient(90deg,#7c3aed,#c4b5fd)'
  barTrack.append(barFill)

  row.append(fromSpan, arrow, toSpan)
  pill.append(row, barTrack)
  veil.append(pill)
  return { veil, pill, barFill }
}

export async function switchLanguage(next: Locale, refresh: () => void): Promise<void> {
  if (running) return
  const scroll = window.scrollY
  const refreshAndWait = () =>
    new Promise<void>((resolve) => {
      const finish = () => {
        window.clearTimeout(timer)
        pending = null
        restoreTheme()
        window.setTimeout(() => {
          window.scrollTo({ top: scroll, behavior: 'instant' })
          resolve()
        })
      }
      const timer = window.setTimeout(finish, TIMEOUT_MS)
      pending = { locale: next, done: finish }
      refresh()
    })

  if (prefersReducedMotion()) {
    await refreshAndWait()
    return
  }

  running = true
  const isDark = document.documentElement.dataset.theme === 'dark'
  const { veil, pill, barFill } = createVeil(next, isDark)
  document.body.append(veil)

  try {
    // 1. Glide the frosted veil & floating locale pill in while the main thread is 100% idle.
    await Promise.all([
      tweenAsync(veil, { opacity: 1, duration: ENTER_S, ease: 'power2.out' }),
      tweenAsync(pill, { opacity: 1, y: 0, scale: 1, duration: ENTER_S, ease: 'back.out(1.6)' }),
      tweenAsync(barFill, { scaleX: 0.62, duration: ENTER_S, ease: 'power2.out' }),
    ])

    // 2. Refresh the [lang] route silently behind the veil, keeping a calm minimum hold.
    const started = performance.now()
    await refreshAndWait()
    if (!veil.isConnected) document.body.append(veil)
    restoreTheme()
    window.scrollTo({ top: scroll, behavior: 'instant' })

    const remaining = Math.max(0, MIN_HOLD_MS - (performance.now() - started))
    if (remaining > 0) await waitMs(remaining)
    await nextFrame()
    await nextFrame()

    // 3. Complete the shimmer bar and lift the veil cleanly once the new page is settled.
    tweenTo(barFill, { scaleX: 1, duration: 0.14, ease: 'power2.out' })
    await Promise.all([
      tweenAsync(pill, { opacity: 0, y: -10, scale: 1.03, duration: 0.2, ease: 'power2.in' }),
      tweenAsync(veil, { opacity: 0, duration: EXIT_S, delay: 0.04, ease: 'power2.out' }),
    ])
  } finally {
    veil.remove()
    running = false
  }
}
