import { describe, expect, test } from 'bun:test'
import { applyXpDelta } from './retro-audio'

describe('pixel-retro-controls XP math', () => {
  test('increments XP cleanly and levels up with remainder at 100', () => {
    expect(applyXpDelta(1, 40, 20)).toEqual({ level: 1, xp: 60, leveledUp: false })
    expect(applyXpDelta(1, 85, 25)).toEqual({ level: 2, xp: 10, leveledUp: true })
  })
})
