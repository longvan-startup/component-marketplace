import { describe, expect, test } from 'bun:test'
import { THEME_INIT_SCRIPT } from './theme'

/** Runs the head script against stand-in browser globals and returns the theme it set. */
function run(stored: string | null | Error, systemDark: boolean): string | undefined {
  let theme: string | undefined
  const localStorage = {
    getItem: () => {
      if (stored instanceof Error) throw stored
      return stored
    },
  }
  const window = { matchMedia: () => ({ matches: systemDark }) }
  const document = {
    documentElement: {
      setAttribute: (_name: string, value: string) => {
        theme = value
      },
    },
  }
  new Function('localStorage', 'window', 'document', THEME_INIT_SCRIPT)(
    localStorage,
    window,
    document,
  )
  return theme
}

describe('theme head script', () => {
  test('a stored choice wins over the system preference', () => {
    expect(run('light', true)).toBe('light')
    expect(run('dark', false)).toBe('dark')
  })

  test('without a stored choice the system preference decides', () => {
    expect(run(null, true)).toBe('dark')
    expect(run(null, false)).toBe('light')
  })

  test('an unknown value or blocked storage falls back to the system preference', () => {
    expect(run('sepia', true)).toBe('dark')
    expect(run(new Error('blocked'), false)).toBe('light')
  })
})
