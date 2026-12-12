import { describe, expect, test } from 'bun:test'
import { applyLiveTick, buildCandleSeries, computeSma } from './market-candle-data'

describe('market-candle-data', () => {
  test('generates valid OHLC bounds where low <= open/close <= high', () => {
    const candles = buildCandleSeries('1D', 28, 55)
    expect(candles).toHaveLength(28)
    for (const c of candles) {
      expect(c.high).toBeGreaterThanOrEqual(Math.max(c.open, c.close))
      expect(c.low).toBeLessThanOrEqual(Math.min(c.open, c.close))
      expect(c.volume).toBeGreaterThan(0)
    }
  })

  test('computes SMA matching input length and updates final candle on live ticks', () => {
    const candles = buildCandleSeries('1M', 20, 45)
    const sma = computeSma(candles, 7)
    expect(sma).toHaveLength(20)
    expect(sma[0]).toBe(candles[0]?.close)

    const ticked = applyLiveTick(candles, 3.5)
    const prevLast = candles.at(-1)
    const nextLast = ticked.at(-1)
    expect(nextLast?.close).toBeCloseTo((prevLast?.close ?? 0) + 3.5, 2)
    expect(nextLast?.high).toBeGreaterThanOrEqual(nextLast?.close ?? 0)
  })
})
