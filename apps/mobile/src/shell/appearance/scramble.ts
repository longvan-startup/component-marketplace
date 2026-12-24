/** Text that decodes left to right, for the language veil and the splash. */
import type { Locale } from '../../i18n/dictionary'

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

export function localeDisplayWord(next: Locale): string {
  return next === 'en' ? 'ENGLISH' : 'TIẾNG VIỆT'
}

/** One frame at `progress` 0..1; spaces and decoded letters stay put. */
export function scrambleFrame(target: string, progress: number, tick: number): string {
  const chars = Array.from(target)
  const locked = Math.floor(Math.max(0, Math.min(1, progress)) * chars.length)
  return chars
    .map((char, i) =>
      char === ' ' || i < locked ? char : (GLYPHS[(i * 7 + tick * 5) % GLYPHS.length] ?? char),
    )
    .join('')
}

/** The splash wordmark's version, one character at a time on the UI thread. */
export function cipherChar(target: string, index: number, progress: number): string {
  'worklet'
  const char = target[index] ?? ''
  if (char === ' ' || progress >= 0.99 || index < Math.floor(progress * target.length)) return char
  const step = Math.floor(progress * 24)
  return GLYPHS[(step * 7 + index * 11) % GLYPHS.length] ?? char
}
