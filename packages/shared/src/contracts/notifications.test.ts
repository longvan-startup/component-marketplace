import { describe, expect, test } from 'bun:test'
import { markNotificationsReadRequestSchema, notificationListQuerySchema } from './notifications'

const id = '11111111-1111-4111-8111-111111111111'
const accepts = (body: unknown) => markNotificationsReadRequestSchema.safeParse(body).success

describe('notification contracts', () => {
  test('mark-read takes exactly one of id or all', () => {
    expect(accepts({ id })).toBe(true)
    expect(accepts({ all: true })).toBe(true)
    expect(accepts({})).toBe(false)
    expect(accepts({ all: false })).toBe(false)
    expect(accepts({ id: 'not-a-uuid' })).toBe(false)
    expect(accepts({ id, all: true })).toBe(false)
  })

  test('list query has defaults and a page size cap', () => {
    expect(notificationListQuerySchema.parse({})).toEqual({ page: 1, pageSize: 12 })
    expect(notificationListQuerySchema.safeParse({ pageSize: '49' }).success).toBe(false)
  })
})
