import { describe, expect, test } from 'bun:test'
import type { DatabaseHandle } from '@marketplace/db'
import { checkoutMock } from './service'

interface SubscriptionRow {
  id: string
  userId: string
  plan: 'pro'
  billingInterval: 'month' | 'year'
  status: 'active' | 'canceled' | 'expired'
  currentPeriodEnd: Date
}

function makeTxMockDb(initialRows: SubscriptionRow[]) {
  const updates: Array<Record<string, unknown>> = []
  const inserts: Array<Record<string, unknown>> = []

  const dbHandle = {
    db: {
      transaction: async <T>(fn: (tx: unknown) => Promise<T>): Promise<T> => {
        const tx = {
          select: () => ({
            from: () => ({
              where: () => ({
                for: async () => initialRows,
              }),
            }),
          }),
          update: () => ({
            set: (values: Record<string, unknown>) => ({
              where: async () => {
                updates.push(values)
              },
            }),
          }),
          insert: () => ({
            values: async (values: Record<string, unknown>) => {
              inserts.push(values)
            },
          }),
        }
        return fn(tx)
      },
    },
    close: async () => undefined,
  } as unknown as DatabaseHandle

  return { dbHandle, updates, inserts }
}

describe('checkoutMock (#365)', () => {
  const now = new Date('2026-12-12T10:00:00.000Z')
  const futureEnd = new Date('2026-12-25T10:00:00.000Z')
  const pastEnd = new Date('2026-12-01T10:00:00.000Z')

  test('reactivates a canceled unexpired subscription with matching interval', async () => {
    const { dbHandle, updates, inserts } = makeTxMockDb([
      {
        id: 'sub-1',
        userId: 'user-1',
        plan: 'pro',
        billingInterval: 'month',
        status: 'canceled',
        currentPeriodEnd: futureEnd,
      },
    ])

    const result = await checkoutMock(dbHandle, 'user-1', 'month', now)
    expect(result).toEqual({
      status: 'active',
      currentPeriodEnd: futureEnd.toISOString(),
      changed: true,
    })
    expect(updates).toEqual([{ status: 'active', updatedAt: now }])
    expect(inserts).toHaveLength(0)
  })

  test('keeps an already active subscription idempotent without redundant writes', async () => {
    const { dbHandle, updates, inserts } = makeTxMockDb([
      {
        id: 'sub-1',
        userId: 'user-1',
        plan: 'pro',
        billingInterval: 'month',
        status: 'active',
        currentPeriodEnd: futureEnd,
      },
    ])

    const result = await checkoutMock(dbHandle, 'user-1', 'month', now)
    expect(result).toEqual({
      status: 'active',
      currentPeriodEnd: futureEnd.toISOString(),
      changed: false,
    })
    expect(updates).toHaveLength(0)
    expect(inserts).toHaveLength(0)
  })

  test('rejects interval change on canceled unexpired subscription', async () => {
    const { dbHandle, updates, inserts } = makeTxMockDb([
      {
        id: 'sub-1',
        userId: 'user-1',
        plan: 'pro',
        billingInterval: 'month',
        status: 'canceled',
        currentPeriodEnd: futureEnd,
      },
    ])

    await expect(checkoutMock(dbHandle, 'user-1', 'year', now)).rejects.toThrow(
      'INTERVAL_CHANGE_NOT_ALLOWED',
    )
    expect(updates).toHaveLength(0)
    expect(inserts).toHaveLength(0)
  })

  test('expires past-due canceled row and inserts a fresh active subscription', async () => {
    const { dbHandle, updates, inserts } = makeTxMockDb([
      {
        id: 'sub-old',
        userId: 'user-1',
        plan: 'pro',
        billingInterval: 'month',
        status: 'canceled',
        currentPeriodEnd: pastEnd,
      },
    ])

    const result = await checkoutMock(dbHandle, 'user-1', 'year', now)
    expect(result.status).toBe('active')
    expect(updates).toEqual([{ status: 'expired', updatedAt: now }])
    expect(inserts).toHaveLength(1)
    expect(inserts[0]?.status).toBe('active')
    expect(inserts[0]?.billingInterval).toBe('year')
  })
})
