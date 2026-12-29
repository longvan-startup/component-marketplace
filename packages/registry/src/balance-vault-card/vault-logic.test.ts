import { describe, expect, test } from 'bun:test'
import {
  DEFAULT_VAULT_ACCOUNTS,
  filterTransactionsByCategory,
  maskBalanceString,
  scrambleBalanceFrame,
} from './vault-logic'

describe('balance-vault-card pure helpers', () => {
  test('masks balances to a fixed length without leaking digit count or commas', () => {
    expect(maskBalanceString('42,850,000 VND')).toBe('•••••••• VND')
    expect(maskBalanceString('125,000,000 VND')).toBe('•••••••• VND')
    expect(maskBalanceString('6,420,000 VND')).toBe('•••••••• VND')
  })

  test('scrambles progressively and settles to exact target at progress 1', () => {
    const mid = scrambleBalanceFrame('42,850,000 VND', 0.4, 3)
    expect(mid.length).toBe('42,850,000 VND'.length)
    expect(mid.endsWith('VND')).toBe(true)
    expect(scrambleBalanceFrame('42,850,000 VND', 1, 3)).toBe('42,850,000 VND')
  })

  test('filters transactions by category id or returns full list when null', () => {
    const checking = DEFAULT_VAULT_ACCOUNTS[0]
    expect(checking).toBeDefined()
    if (!checking) return
    expect(filterTransactionsByCategory(checking.transactions, null).length).toBe(4)
    const food = filterTransactionsByCategory(checking.transactions, 'food')
    expect(food.length).toBe(1)
    expect(food[0]?.merchant).toBe('Highlands Coffee')
  })
})
