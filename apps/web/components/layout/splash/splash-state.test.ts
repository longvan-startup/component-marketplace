import { describe, expect, test } from 'bun:test'
import {
  RUNTIME_PREFIX,
  SPLASH_ATTR,
  SPLASH_INIT_SCRIPT,
  SPLASH_STORAGE_KEY,
  shouldShowSplash,
} from './splash-state'

describe('shouldShowSplash', () => {
  test('shows on a fresh visit to a standard page', () => {
    expect(shouldShowSplash({ pathname: '/', seenInSession: false, reducedMotion: false })).toBe(
      true,
    )
    expect(
      shouldShowSplash({ pathname: '/components', seenInSession: false, reducedMotion: false }),
    ).toBe(true)
  })

  test('skips once the splash has already played in the session', () => {
    expect(shouldShowSplash({ pathname: '/', seenInSession: true, reducedMotion: false })).toBe(
      false,
    )
  })

  test('skips when the user prefers reduced motion', () => {
    expect(shouldShowSplash({ pathname: '/', seenInSession: false, reducedMotion: true })).toBe(
      false,
    )
  })

  test('skips inside embedded demo runtime routes in either locale', () => {
    expect(
      shouldShowSplash({
        pathname: '/runtime/glass-bubble',
        seenInSession: false,
        reducedMotion: false,
      }),
    ).toBe(false)
    expect(
      shouldShowSplash({
        pathname: '/vi/runtime/image-accordion',
        seenInSession: false,
        reducedMotion: false,
      }),
    ).toBe(false)
  })
})

describe('SPLASH_INIT_SCRIPT', () => {
  test('references the storage key, attribute, and runtime exclusion', () => {
    expect(SPLASH_INIT_SCRIPT).toContain(SPLASH_STORAGE_KEY)
    expect(SPLASH_INIT_SCRIPT).toContain(SPLASH_ATTR)
    expect(SPLASH_INIT_SCRIPT).toContain(RUNTIME_PREFIX)
    expect(SPLASH_INIT_SCRIPT).toContain('prefers-reduced-motion: reduce')
  })
})
