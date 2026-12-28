import { describe, expect, test } from 'bun:test'
import { clampVolume, DEFAULT_VOLUME, restoredVolume, volumeToGain } from './music-volume'

describe('music volume', () => {
  test('the default keeps the approved loudness and the ends are silent and loudest', () => {
    expect(volumeToGain(DEFAULT_VOLUME)).toBeCloseTo(0.08)
    expect(volumeToGain(0)).toBe(0)
    expect(volumeToGain(100)).toBeCloseTo(0.32)
  })

  test('a broken or out-of-range saved value still gives a usable volume', () => {
    expect(clampVolume(Number.NaN)).toBe(DEFAULT_VOLUME)
    expect(clampVolume(-5)).toBe(0)
    expect(clampVolume(250)).toBe(100)
  })

  test('turning the music back on is always audible', () => {
    expect(restoredVolume(0)).toBe(DEFAULT_VOLUME)
    expect(restoredVolume(5)).toBe(DEFAULT_VOLUME)
    expect(restoredVolume(30)).toBe(30)
  })
})
