import { describe, expect, test } from 'bun:test'
import { pickShowcase } from './showcase-pick'

const pool = Array.from({ length: 9 }, (_, index) => ({ id: `c${index}` }))

/* a fixed sequence, so each test is repeatable */
const sequence = (values: number[]) => {
  let index = 0
  return () => values[index++ % values.length] as number
}

describe('pickShowcase', () => {
  test('takes the requested number of different components when there are enough', () => {
    const picked = pickShowcase(pool, 6, Math.random)
    expect(picked).toHaveLength(6)
    expect(new Set(picked.map((card) => card.id)).size).toBe(6)
  })

  test('different draws give different picks', () => {
    const first = pickShowcase(pool, 6, sequence([0.1, 0.7, 0.3]))
    const second = pickShowcase(pool, 6, sequence([0.9, 0.2, 0.5]))
    expect(first.map((card) => card.id)).not.toEqual(second.map((card) => card.id))
  })

  test('repeats a small catalog with a unique key per card', () => {
    const picked = pickShowcase(pool.slice(0, 2), 6, Math.random)
    expect(picked).toHaveLength(6)
    expect(new Set(picked.map((card) => card.key)).size).toBe(6)
    expect(new Set(picked.map((card) => card.id)).size).toBe(2)
  })

  test('an empty catalog shows nothing, and the pool is left as it was', () => {
    expect(pickShowcase([], 6, Math.random)).toEqual([])
    const copy = [...pool]
    pickShowcase(pool, 6, Math.random)
    expect(pool).toEqual(copy)
  })
})
