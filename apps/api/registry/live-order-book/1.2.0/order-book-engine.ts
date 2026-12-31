/** Deterministic order-book liquidity engine for LiveOrderBook. */
export type MarketPair = 'LUVA' | 'BTC' | 'ETH'

export interface BookLevel {
  id: string
  price: number
  size: number
  total: number
  depthPct: number
  flash: boolean
}

export interface OrderBookState {
  pair: MarketPair
  asks: BookLevel[]
  bids: BookLevel[]
  midPrice: number
  spread: number
  spreadBps: number
  bidRatio: number
  dir: 'up' | 'down'
  seq: number
}

const PAIR_CONFIG: Record<
  MarketPair,
  { base: number; tick: number; dec: number; qtyScale: number }
> = {
  LUVA: { base: 198.42, tick: 0.04, dec: 2, qtyScale: 48 },
  BTC: { base: 94280.0, tick: 12.5, dec: 1, qtyScale: 2.8 },
  ETH: { base: 3412.6, tick: 0.8, dec: 2, qtyScale: 18 },
}

function pseudo(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453
  return x - Math.floor(x)
}

function recomputeTotals(
  rawAsks: { price: number; size: number; flash: boolean }[],
  rawBids: { price: number; size: number; flash: boolean }[],
  pair: MarketPair,
  dir: 'up' | 'down',
  seq: number,
): OrderBookState {
  // Asks start closest to spread (index 0 = best ask)
  let askCum = 0
  const asksAsc = rawAsks.map((r, i) => {
    askCum += r.size
    return {
      id: `a-${i}`,
      price: r.price,
      size: r.size,
      total: askCum,
      depthPct: 0,
      flash: r.flash,
    }
  })
  let bidCum = 0
  const bids = rawBids.map((r, i) => {
    bidCum += r.size
    return {
      id: `b-${i}`,
      price: r.price,
      size: r.size,
      total: bidCum,
      depthPct: 0,
      flash: r.flash,
    }
  })
  const maxTotal = Math.max(askCum, bidCum, 0.001)
  for (const row of asksAsc) row.depthPct = Math.min(100, Math.round((row.total / maxTotal) * 100))
  for (const row of bids) row.depthPct = Math.min(100, Math.round((row.total / maxTotal) * 100))

  const bestAsk = asksAsc[0]?.price ?? PAIR_CONFIG[pair].base
  const bestBid = bids[0]?.price ?? PAIR_CONFIG[pair].base
  const spread = Math.max(0, bestAsk - bestBid)
  const midPrice = (bestAsk + bestBid) * 0.5
  const spreadBps = midPrice > 0 ? (spread / midPrice) * 10000 : 0
  const bidRatio = Math.round((bidCum / Math.max(0.001, bidCum + askCum)) * 100)

  // Display asks top-down (highest price at top, best ask right above spread)
  return {
    pair,
    asks: asksAsc.reverse(),
    bids,
    midPrice,
    spread,
    spreadBps,
    bidRatio,
    dir,
    seq,
  }
}

/** Builds an initial balanced order book for a pair and visible depth level count. */
export function buildInitialBook(pair: MarketPair, levels = 6, groupMult = 1): OrderBookState {
  const cfg = PAIR_CONFIG[pair]
  const step = cfg.tick * Math.max(1, groupMult)
  const safeLevels = Math.max(4, Math.min(8, Math.round(levels)))
  const rawAsks = Array.from({ length: safeLevels }, (_, i) => ({
    price: cfg.base + step * (i + 0.5),
    size: Number((cfg.qtyScale * (0.35 + pseudo(i * 17 + cfg.base) * 1.45)).toFixed(2)),
    flash: false,
  }))
  const rawBids = Array.from({ length: safeLevels }, (_, i) => ({
    price: cfg.base - step * (i + 0.5),
    size: Number((cfg.qtyScale * (0.35 + pseudo(i * 31 + cfg.base + 9) * 1.45)).toFixed(2)),
    flash: false,
  }))
  return recomputeTotals(rawAsks, rawBids, pair, 'up', 1)
}

/** Advances live book liquidity and drifts mid-price smoothly without crossing bid/ask. */
export function stepOrderBook(book: OrderBookState, groupMult = 1): OrderBookState {
  const cfg = PAIR_CONFIG[book.pair]
  const nextSeq = book.seq + 1
  const r = pseudo(nextSeq * 13 + cfg.base)
  const dir: 'up' | 'down' = r >= 0.48 ? 'up' : 'down'
  const drift = (dir === 'up' ? 1 : -1) * cfg.tick * 0.25 * Math.max(1, groupMult)
  const askHit = nextSeq % book.asks.length
  const bidHit = (nextSeq * 3 + 1) % book.bids.length

  const asksAsc = [...book.asks].reverse().map((row, idx) => {
    const delta = idx === askHit ? (pseudo(nextSeq * 7 + idx) - 0.35) * cfg.qtyScale * 0.55 : 0
    return {
      price: Math.max(cfg.tick, row.price + drift),
      size: Number(Math.max(cfg.qtyScale * 0.12, row.size + delta).toFixed(2)),
      flash: idx === askHit,
    }
  })
  const bids = book.bids.map((row, idx) => {
    const delta = idx === bidHit ? (pseudo(nextSeq * 11 + idx) - 0.35) * cfg.qtyScale * 0.55 : 0
    return {
      price: Math.max(cfg.tick, row.price + drift),
      size: Number(Math.max(cfg.qtyScale * 0.12, row.size + delta).toFixed(2)),
      flash: idx === bidHit,
    }
  })
  return recomputeTotals(asksAsc, bids, book.pair, dir, nextSeq)
}

export { buildExternalBook, inferPriceDecimals } from './order-book-external'

export function formatBookPrice(pair: MarketPair, price: number, decimals?: number): string {
  const dec =
    decimals !== undefined && Number.isFinite(decimals)
      ? Math.max(0, Math.min(6, Math.round(decimals)))
      : PAIR_CONFIG[pair].dec
  return price.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec })
}

export function getPairDecimals(pair: MarketPair): number {
  return PAIR_CONFIG[pair].dec
}

export function formatBookSize(value: number): string {
  return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export function getPairTickLabel(pair: MarketPair, groupMult: number): string {
  const cfg = PAIR_CONFIG[pair]
  return (cfg.tick * Math.max(1, groupMult)).toFixed(cfg.dec)
}
