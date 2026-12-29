import { describe, expect, test } from 'bun:test'
import { buildVolumeBars, clampVolume, resolveVolumeTier, volumeToDecibels } from './volume-math'

describe('tactile-volume-slider pure helpers', () => {
  test('clamps volume safely into [0, 100] and resolves acoustic tiers', () => {
    expect(clampVolume(-15)).toBe(0)
    expect(clampVolume(140)).toBe(100)
    expect(resolveVolumeTier(0, false)).toBe('muted')
    expect(resolveVolumeTier(60, true)).toBe('muted')
    expect(resolveVolumeTier(25, false)).toBe('low')
    expect(resolveVolumeTier(55, false)).toBe('mid')
    expect(resolveVolumeTier(80, false)).toBe('high')
    expect(resolveVolumeTier(96, false)).toBe('peak')
  })

  test('formats decibels and computes graduated meter bars', () => {
    expect(volumeToDecibels(0, false)).toBe('-∞ dB')
    expect(volumeToDecibels(100, false)).toBe('0.0 dB')
    const bars = buildVolumeBars(50, false, 24)
    expect(bars.length).toBe(24)
    expect(bars.filter((b) => b.active).length).toBe(12)
    expect(buildVolumeBars(80, true, 24).every((b) => !b.active)).toBe(true)
  })
})
