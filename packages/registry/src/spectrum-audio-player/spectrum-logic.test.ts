import { describe, expect, test } from 'bun:test'
import { formatTrackTime, sampleFrequencyBins, stepSpectrumPhysics } from './spectrum-logic'

describe('spectrum-audio-player pure helpers', () => {
  test('formats track durations as mm:ss', () => {
    expect(formatTrackTime(0)).toBe('00:00')
    expect(formatTrackTime(65)).toBe('01:05')
    expect(formatTrackTime(134)).toBe('02:14')
  })

  test('rises quickly on peaks and lets peak caps drift down smoothly', () => {
    const up = stepSpectrumPhysics([0.9, 0.5], [0.1, 0.1], [0.1, 0.1], 0.03)
    expect(up.nextBars[0]).toBeGreaterThan(0.5)
    expect(up.nextPeaks[0]).toBe(up.nextBars[0])

    const down = stepSpectrumPhysics([0.08, 0.08], [0.85, 0.85], [0.95, 0.95], 0.05)
    expect(down.nextBars[0]).toBeLessThan(0.85)
    expect(down.nextPeaks[0]).toBeGreaterThan(down.nextBars[0] ?? 0)
    expect(down.nextPeaks[0]).toBeLessThan(0.95)
  })

  test('samples AnalyserNode bytes into bounded normalized spectrum bars', () => {
    const bytes = new Uint8Array(64)
    bytes.fill(180)
    const bars = sampleFrequencyBins(bytes, 24)
    expect(bars.length).toBe(24)
    expect(bars.every((v) => v >= 0.06 && v <= 1)).toBe(true)
  })
})
