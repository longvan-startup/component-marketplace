import { describe, expect, test } from 'bun:test'

import { DEFAULT_VOLUME, parseVolume, playerLevel, restoredVolume, volumeAt } from './music-volume'

describe('music volume', () => {
  test('plays as loud as the web at the default and at both ends', () => {
    expect(playerLevel(DEFAULT_VOLUME)).toBeCloseTo(0.08)
    expect(playerLevel(0)).toBe(0)
    expect(playerLevel(100)).toBeCloseTo(0.32)
  })

  test('a missing, broken or out-of-range saved value still gives a usable volume', () => {
    expect(parseVolume(null)).toBe(DEFAULT_VOLUME)
    expect(parseVolume('loud')).toBe(DEFAULT_VOLUME)
    expect(parseVolume('-5')).toBe(0)
    expect(parseVolume('250')).toBe(100)
    expect(parseVolume('35')).toBe(35)
  })

  test('turning the music back on is always audible', () => {
    expect(restoredVolume(0)).toBe(DEFAULT_VOLUME)
    expect(restoredVolume(5)).toBe(DEFAULT_VOLUME)
    expect(restoredVolume(30)).toBe(30)
  })

  test('the finger picks the nearest step and never leaves the scale', () => {
    expect(volumeAt(100, 200)).toBe(50)
    expect(volumeAt(63, 200)).toBe(30)
    expect(volumeAt(-20, 200)).toBe(0)
    expect(volumeAt(260, 200)).toBe(100)
  })
})
