/** Normalization helpers for consumer-supplied live order-book feeds. */
import type { BookLevel, MarketPair, OrderBookState } from './order-book-engine'

function countDecimals(value: number): number {
  if (!Number.isFinite(value)) return 0
  const text = Number(value.toFixed(6)).toString()
  const expIdx = text.indexOf('e-')
  if (expIdx !== -1) {
    const exp = Number(text.slice(expIdx + 2))
    const mantissa = text.slice(0, expIdx)
    const dot = mantissa.indexOf('.')
    const mantissaFrac = dot === -1 ? 0 : mantissa.length - dot - 1
    return Number.isFinite(exp) ? exp + mantissaFrac : 0
  }
  const dot = text.indexOf('.')
  return dot === -1 ? 0 : text.length - dot - 1
}

/** Infers display decimal precision from consumer prices, bounded to [fallback, 6]. */
export function inferPriceDecimals(prices: readonly number[], fallback = 2): number {
  let maxFrac = fallback
  for (const price of prices) {
    const frac = countDecimals(price)
    if (frac > maxFrac) maxFrac = frac
  }
  return Math.max(0, Math.min(6, maxFrac))
}

function normalizeSide(
  rows: readonly BookLevel[],
  side: 'ask' | 'bid',
  maxLevels: number,
): BookLevel[] {
  const prefix = side === 'ask' ? 'a' : 'b'
  const sorted = [...rows]
    .filter((r) => Number.isFinite(r.price) && Number.isFinite(r.size) && r.size >= 0)
    .sort((a, b) => (side === 'ask' ? a.price - b.price : b.price - a.price))
    .slice(0, maxLevels)

  const seen = new Set<string>()
  let cum = 0
  return sorted.map((r, i) => {
    cum += r.size
    const baseId = r.id.trim() || `${prefix}-${i}-${r.price}`
    const id = seen.has(baseId) ? `${baseId}-${i}` : baseId
    seen.add(id)
    return {
      id,
      price: r.price,
      size: r.size,
      total: cum,
      depthPct: 0,
      flash: Boolean(r.flash),
    }
  })
}

/** Builds a normalized order-book snapshot directly from external bids and asks. */
export function buildExternalBook(
  rawBids: readonly BookLevel[],
  rawAsks: readonly BookLevel[],
  pair: MarketPair,
  levels = 6,
  explicitMidPrice?: number,
): OrderBookState {
  const safeLevels = Math.max(1, Math.round(levels))
  const asksAsc = normalizeSide(rawAsks, 'ask', safeLevels)
  const bids = normalizeSide(rawBids, 'bid', safeLevels)

  const askCum = asksAsc[asksAsc.length - 1]?.total ?? 0
  const bidCum = bids[bids.length - 1]?.total ?? 0
  const maxTotal = Math.max(askCum, bidCum, 0.001)
  for (const row of asksAsc) row.depthPct = Math.min(100, Math.round((row.total / maxTotal) * 100))
  for (const row of bids) row.depthPct = Math.min(100, Math.round((row.total / maxTotal) * 100))

  const bestAsk = asksAsc[0]?.price
  const bestBid = bids[0]?.price
  const hasBoth = bestAsk !== undefined && bestBid !== undefined
  const fallbackMid = hasBoth ? (bestAsk + bestBid) * 0.5 : (bestAsk ?? bestBid ?? 0)
  const midPrice =
    explicitMidPrice !== undefined && Number.isFinite(explicitMidPrice)
      ? explicitMidPrice
      : fallbackMid
  const spread = hasBoth ? Math.max(0, bestAsk - bestBid) : 0
  const spreadBps = midPrice > 0 ? (spread / midPrice) * 10000 : 0
  const combinedVol = bidCum + askCum
  const bidRatio = combinedVol > 0 ? Math.round((bidCum / combinedVol) * 100) : 50

  return {
    pair,
    asks: asksAsc.reverse(),
    bids,
    midPrice,
    spread,
    spreadBps,
    bidRatio,
    dir: 'up',
    seq: 0,
  }
}
