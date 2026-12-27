/**
 * Changes the language in place behind a 100% GPU-composited Prism Chromatic
 * Converge + Scramble Text veil (`switch.css`). Zero `backdrop-filter` and
 * pure compositor-thread CSS `@keyframes` keep the transition silky at
 * 60/120fps while Next.js reconciles `[lang]` invisibly underneath.
 */
import { prefersReducedMotion } from '../lib/gsap'
import { restoreTheme } from '../theme/theme'
import type { Locale } from './config'

/** Give up waiting for the server refresh after this long (slow network). */
const TIMEOUT_MS = 3000
const ENTER_WAIT_MS = 260
const SCRAMBLE_MS = 580
const SCRAMBLE_STEP_MS = 36
const MIN_TOTAL_HOLD_MS = 980
const EXIT_MS = 460
const SCRAMBLE_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

let pending: { locale: Locale; done: () => void } | null = null
let running = false

/** LocaleProvider reports here once the page in `locale` is on screen. */
export function localeShown(locale: Locale): void {
  if (pending?.locale === locale) pending.done()
}

/** Upper-case origin and target codes for tests and transition metadata. */
export function localeTransitionPair(next: Locale): { from: string; to: string } {
  return next === 'en' ? { from: 'VI', to: 'EN' } : { from: 'EN', to: 'VI' }
}

/** Full uppercase display word decoded during the prism language transition. */
export function localeDisplayWord(next: Locale): string {
  return next === 'en' ? 'ENGLISH' : 'TIẾNG VIỆT'
}

/** Pure deterministic scramble frame for `progress` in `[0, 1]`, preserving spaces. */
export function scrambleWordFrame(target: string, progress: number, tick: number): string {
  const chars = Array.from(target)
  const clamped = Math.max(0, Math.min(1, progress))
  const locked = Math.floor(clamped * chars.length)
  if (locked >= chars.length) return target
  return chars
    .map((ch, idx) => {
      if (ch === ' ' || idx < locked) return ch
      const glyphIndex = (idx * 7 + tick * 5) % SCRAMBLE_GLYPHS.length
      return SCRAMBLE_GLYPHS[glyphIndex] ?? ch
    })
    .join('')
}

const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()))
const waitMs = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms))
const PRISM_LAYERS = ['luva-lang-veil__ghost-l', 'luva-lang-veil__ghost-r', 'luva-lang-veil__main']

function createPrismVeil(next: Locale, isDark: boolean) {
  const target = localeDisplayWord(next)
  const { to } = localeTransitionPair(next)
  const veil = document.createElement('div')
  veil.className = 'luva-lang-veil'
  veil.setAttribute('aria-hidden', 'true')
  veil.setAttribute('lang', next)
  veil.dataset.langVeil = ''
  veil.dataset.veilTheme = isDark ? 'dark' : 'light'

  const bg = document.createElement('div')
  bg.className = 'luva-lang-veil__bg'
  const stack = document.createElement('div')
  stack.className = 'luva-lang-veil__stack'
  const prism = document.createElement('div')
  prism.className = 'luva-lang-veil__prism'

  const initialChars = Array.from(scrambleWordFrame(target, 0, 0))
  const targetChars = Array.from(target)
  const layerSlots = PRISM_LAYERS.map((cls) => {
    const el = document.createElement('div')
    el.className = `luva-lang-veil__layer ${cls}`
    const slots = targetChars.map((ch, i) => {
      const span = document.createElement('span')
      span.className = 'luva-lang-veil__ch'
      if (ch === ' ') {
        span.dataset.space = 'true'
        span.textContent = '\u00A0'
      } else span.textContent = initialChars[i] ?? ''
      el.append(span)
      return span
    })
    prism.append(el)
    return slots
  })

  const sub = document.createElement('div')
  sub.className = 'luva-lang-veil__sub'
  sub.textContent = `LUVA UI · ${to}`
  stack.append(prism, sub)
  veil.append(bg, stack)
  return { veil, layerSlots, target }
}

function writeScrambleSlots(layerSlots: HTMLSpanElement[][], text: string): void {
  const chars = Array.from(text)
  for (const slots of layerSlots) {
    for (let i = 0; i < slots.length; i += 1) {
      const slot = slots[i]
      if (!slot || slot.dataset.space === 'true') continue
      const ch = chars[i] ?? ''
      if (slot.textContent !== ch) slot.textContent = ch
    }
  }
}

function startScrambleLoop(layerSlots: HTMLSpanElement[][], target: string): () => void {
  const started = performance.now()
  let lastStep = -1
  let rafId = 0
  let stopped = false

  const frame = (now: number) => {
    if (stopped) return
    const elapsed = now - started
    const progress = Math.min(1, elapsed / SCRAMBLE_MS)
    const step = Math.floor(elapsed / SCRAMBLE_STEP_MS)
    if (step !== lastStep || progress >= 1) {
      lastStep = step
      writeScrambleSlots(layerSlots, scrambleWordFrame(target, progress, step))
    }
    if (progress < 1) rafId = requestAnimationFrame(frame)
  }

  rafId = requestAnimationFrame(frame)
  return () => {
    stopped = true
    cancelAnimationFrame(rafId)
    writeScrambleSlots(layerSlots, target)
  }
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
  const { veil, layerSlots, target } = createPrismVeil(next, isDark)
  document.body.append(veil)
  const stopScramble = startScrambleLoop(layerSlots, target)

  try {
    const started = performance.now()
    // 1. Let the opaque backdrop cover the viewport while the prism converges.
    await waitMs(ENTER_WAIT_MS)

    // 2. Refresh the [lang] route invisibly behind the 100% opaque curtain.
    await refreshAndWait()
    if (!veil.isConnected) document.body.append(veil)
    restoreTheme()
    window.scrollTo({ top: scroll, behavior: 'instant' })

    // 3. Hold until the decoded word settles crisply, then paint 2 settled frames.
    const remaining = Math.max(0, MIN_TOTAL_HOLD_MS - (performance.now() - started))
    if (remaining > 0) await waitMs(remaining)
    stopScramble()
    await nextFrame()
    await nextFrame()

    // 4. Lift the converged word like mist and fade the curtain on the GPU compositor.
    veil.dataset.phase = 'exit'
    await waitMs(EXIT_MS)
  } finally {
    stopScramble()
    veil.remove()
    running = false
  }
}
