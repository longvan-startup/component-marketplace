import { describe, expect, test } from 'bun:test'
import { buildInitialBook, stepOrderBook } from './order-book-engine'

describe('live-order-book engine', () => {
  test('maintains positive spread and monotonic cumulative depth', () => {
    const book = buildInitialBook('LUVA', 6, 1)
    expect(book.asks.length).toBe(6)
    expect(book.bids.length).toBe(6)
    const bestAsk = book.asks[book.asks.length - 1]?.price ?? 0
    const bestBid = book.bids[0]?.price ?? 0
    expect(bestAsk).toBeGreaterThan(bestBid)
    expect(book.spread).toBeGreaterThan(0)
    expect(book.bids[5]?.total ?? 0).toBeGreaterThan(book.bids[0]?.total ?? 0)
  })

  test('steps liquidity cleanly without crossing bid and ask sides', () => {
    let book = buildInitialBook('BTC', 5, 1)
    for (let i = 0; i < 8; i += 1) book = stepOrderBook(book, 1)
    const bestAsk = book.asks[book.asks.length - 1]?.price ?? 0
    const bestBid = book.bids[0]?.price ?? 0
    expect(bestAsk).toBeGreaterThan(bestBid)
    expect(book.seq).toBe(9)
  })
})
