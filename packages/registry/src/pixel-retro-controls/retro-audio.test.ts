import { describe, expect, test } from 'bun:test'
import {
  PixelBadge,
  PixelButton,
  PixelProgress,
  PixelRetroControls,
  PixelSwitch,
} from './pixel-retro-controls'
import { applyXpDelta } from './retro-audio'

describe('pixel-retro-controls XP math and exports', () => {
  test('increments XP cleanly and levels up with remainder at 100', () => {
    expect(applyXpDelta(1, 40, 20)).toEqual({ level: 1, xp: 60, leveledUp: false })
    expect(applyXpDelta(1, 85, 25)).toEqual({ level: 2, xp: 10, leveledUp: true })
  })

  test('exports standalone composable pixel UI primitives', () => {
    expect(typeof PixelButton).toBe('function')
    expect(typeof PixelSwitch).toBe('function')
    expect(typeof PixelProgress).toBe('function')
    expect(typeof PixelBadge).toBe('function')
    expect(typeof PixelRetroControls).toBe('function')
  })
})
