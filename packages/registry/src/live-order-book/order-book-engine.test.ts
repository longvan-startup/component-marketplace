import { describe, expect, test } from 'bun:test'
import {
  buildExternalBook,
  buildInitialBook,
  formatBookPrice,
  inferPriceDecimals,
  stepOrderBook,
} from './order-book-engine'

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

  test('normalizes external bids and asks with cumulative depth, spread, and ratio', () => {
    const bids = [
      { id: 'b2', price: 99.0, size: 30, total: 0, depthPct: 0, flash: false },
      { id: 'b1', price: 99.5, size: 20, total: 0, depthPct: 0, flash: true },
      { id: 'b3', price: 98.5, size: 50, total: 0, depthPct: 0, flash: false },
    ]
    const asks = [
      { id: 'a2', price: 101.0, size: 25, total: 0, depthPct: 0, flash: false },
      { id: 'a1', price: 100.5, size: 15, total: 0, depthPct: 0, flash: false },
      { id: 'a3', price: 101.5, size: 10, total: 0, depthPct: 0, flash: false },
    ]
    const book = buildExternalBook(bids, asks, 'LUVA', 2)
    expect(book.asks.length).toBe(2)
    expect(book.bids.length).toBe(2)
    expect(book.asks[0]?.price).toBe(101.0)
    expect(book.asks[1]?.price).toBe(100.5)
    expect(book.asks[1]?.total).toBe(15)
    expect(book.asks[0]?.total).toBe(40)
    expect(book.bids[0]?.price).toBe(99.5)
    expect(book.bids[0]?.total).toBe(20)
    expect(book.bids[1]?.total).toBe(50)
    expect(book.bids[1]?.depthPct).toBe(100)
    expect(book.asks[0]?.depthPct).toBe(80)
    expect(book.midPrice).toBe(100)
    expect(book.spread).toBe(1)
    expect(book.spreadBps).toBe(100)
    expect(book.bidRatio).toBe(56)
  })

  test('respects explicit midPrice, handles empty sides, and infers price precision', () => {
    const bids = [{ id: 'b1', price: 1.0842, size: 10, total: 0, depthPct: 0, flash: false }]
    const asks = [{ id: 'a1', price: 1.0845, size: 10, total: 0, depthPct: 0, flash: false }]
    const book = buildExternalBook(bids, asks, 'LUVA', 6, 1.0844)
    expect(book.midPrice).toBe(1.0844)
    expect(book.spread).toBeCloseTo(0.0003, 6)
    const dec = inferPriceDecimals([1.0842, 1.0845, 1.0844], 2)
    expect(dec).toBe(4)
    expect(formatBookPrice('LUVA', 1.0842, dec)).toBe('1.0842')

    const empty = buildExternalBook([], [], 'BTC', 6, 94200)
    expect(empty.midPrice).toBe(94200)
    expect(empty.spread).toBe(0)
    expect(empty.spreadBps).toBe(0)
    expect(empty.bidRatio).toBe(50)
  })
})
