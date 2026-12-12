/** Deterministic OHLC candlestick series, moving average, and live-tick math. */

export type Timeframe = '1D' | '1W' | '1M' | '1Y'

export interface Candle {
  label: string
  open: number
  high: number
  low: number
  close: number
  volume: number
}

const SEEDS: Record<Timeframe, { base: number; drift: number; seed: number; stepUnit: string }> = {
  '1D': { base: 184.2, drift: 0.22, seed: 109, stepUnit: 'h' },
  '1W': { base: 176.8, drift: 0.34, seed: 277, stepUnit: 'd' },
  '1M': { base: 162.5, drift: 0.52, seed: 419, stepUnit: 'd' },
  '1Y': { base: 128.0, drift: 1.15, seed: 863, stepUnit: 'w' },
}

function nextRand(state: { s: number }): number {
  state.s = (state.s * 1664525 + 1013904223) >>> 0
  return state.s / 0xffffffff
}

function formatLabel(tf: Timeframe, idx: number, total: number): string {
  if (tf === '1D') {
    const mins = 9 * 60 + 30 + Math.round((idx / Math.max(1, total - 1)) * 390)
    const h = String(Math.floor(mins / 60)).padStart(2, '0')
    const m = String(mins % 60).padStart(2, '0')
    return `${h}:${m}`
  }
  if (tf === '1W') return `D${(idx % 5) + 1} · ${9 + (idx % 7)}:00`
  if (tf === '1M') return `Day ${idx + 1}`
  return `W${idx + 1}`
}

/** Generates deterministic, realistic OHLCV candlestick series for a timeframe. */
export function buildCandleSeries(
  timeframe: Timeframe,
  count: number,
  volatility: number,
): Candle[] {
  const spec = SEEDS[timeframe]
  const rng = { s: spec.seed }
  const volScale = Math.max(0.4, volatility / 50)
  const candles: Candle[] = []
  let prevClose = spec.base

  for (let i = 0; i < count; i += 1) {
    const wave = Math.sin(i * 0.42 + spec.seed) * 0.85
    const delta = (nextRand(rng) - 0.46) * 4.2 * volScale + spec.drift * 0.35 + wave * 0.45
    const open = Number(prevClose.toFixed(2))
    const close = Number(Math.max(40, open + delta).toFixed(2))
    const wickUp = (0.35 + nextRand(rng) * 2.1) * volScale
    const wickDown = (0.35 + nextRand(rng) * 2.1) * volScale
    const high = Number((Math.max(open, close) + wickUp).toFixed(2))
    const low = Number(Math.max(20, Math.min(open, close) - wickDown).toFixed(2))
    const volume = Math.round(140 + Math.abs(delta) * 95 + nextRand(rng) * 220)
    candles.push({ label: formatLabel(timeframe, i, count), open, high, low, close, volume })
    prevClose = close
  }
  return candles
}

/** Computes a simple moving average (SMA) series of window `period`. */
export function computeSma(candles: readonly Candle[], period = 7): number[] {
  const result: number[] = []
  let sum = 0
  for (let i = 0; i < candles.length; i += 1) {
    sum += candles[i]?.close ?? 0
    if (i >= period) sum -= candles[i - period]?.close ?? 0
    result.push(Number((sum / Math.min(i + 1, period)).toFixed(2)))
  }
  return result
}

/** Applies one small live market tick to the final candle in the series. */
export function applyLiveTick(candles: readonly Candle[], impulse: number): Candle[] {
  if (candles.length === 0) return []
  const copy = [...candles]
  const last = copy[copy.length - 1]
  if (!last) return copy
  const close = Number(Math.max(20, last.close + impulse).toFixed(2))
  copy[copy.length - 1] = {
    ...last,
    close,
    high: Number(Math.max(last.high, close).toFixed(2)),
    low: Number(Math.min(last.low, close).toFixed(2)),
    volume: last.volume + Math.max(4, Math.round(Math.abs(impulse) * 42)),
  }
  return copy
}
