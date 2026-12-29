import { describe, expect, test } from 'bun:test'
import { buildEqCurveGeometry, clampGainDb, EQ_BANDS, EQ_PRESETS, formatGainDb } from './eq-logic'

describe('studio-eq-mixer pure helpers', () => {
  test('clamps gain dB into [-12, +12] and formats signed labels', () => {
    expect(clampGainDb(-25)).toBe(-12)
    expect(clampGainDb(18)).toBe(12)
    expect(formatGainDb(6)).toBe('+6dB')
    expect(formatGainDb(0)).toBe('0dB')
    expect(formatGainDb(-4)).toBe('-4dB')
  })

  test('builds smooth SVG curve points for all 5 frequency bands', () => {
    const geo = buildEqCurveGeometry(EQ_PRESETS.bass)
    expect(geo.points.length).toBe(EQ_BANDS.length)
    expect(geo.points[0]?.y).toBeLessThan(46)
    expect(geo.linePath).toContain('M 0')
    expect(geo.areaPath).toContain('L 500 92 L 0 92 Z')
  })
})
