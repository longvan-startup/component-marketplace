import { describe, expect, test } from 'bun:test'
import type { DatabaseHandle } from '@marketplace/db'
import { createPatRequestSchema } from '@marketplace/shared'
import {
  authenticatePersonalAccessToken,
  createPersonalAccessToken,
  hashPersonalAccessToken,
  parseBearerToken,
} from './pat'

describe('parseBearerToken', () => {
  test('extracts token from valid Bearer authorization header', () => {
    expect(parseBearerToken('Bearer cmp_pat_abc123')).toBe('cmp_pat_abc123')
    expect(parseBearerToken('bearer   cmp_pat_xyz789  ')).toBe('cmp_pat_xyz789')
  })

  test('returns null for missing, empty, or non-Bearer headers', () => {
    expect(parseBearerToken(undefined)).toBeNull()
    expect(parseBearerToken('')).toBeNull()
    expect(parseBearerToken('Bearer ')).toBeNull()
    expect(parseBearerToken('Basic dXNlcjpwYXNz')).toBeNull()
    expect(parseBearerToken(['Bearer a'])).toBeNull()
  })
})

describe('hashPersonalAccessToken', () => {
  test('produces deterministic 64-char lowercase SHA-256 hex digest', () => {
    const hash = hashPersonalAccessToken('cmp_pat_sample_token')
    expect(hash).toMatch(/^[0-9a-f]{64}$/)
    expect(hash).toBe(hashPersonalAccessToken('cmp_pat_sample_token'))
    expect(hash).not.toBe(hashPersonalAccessToken('cmp_pat_other_token'))
  })
})

describe('createPatRequestSchema', () => {
  test('trims valid name and bounds expiresInDays', () => {
    expect(createPatRequestSchema.parse({ name: '  ci-runner  ', expiresInDays: 30 })).toEqual({
      name: 'ci-runner',
      expiresInDays: 30,
    })
    expect(() => createPatRequestSchema.parse({ name: '   ' })).toThrow()
    expect(() => createPatRequestSchema.parse({ name: 'ci', expiresInDays: 0 })).toThrow()
    expect(() => createPatRequestSchema.parse({ name: 'ci', expiresInDays: 366 })).toThrow()
  })
})

describe('PAT lifecycle with DB handle mock', () => {
  test('createPersonalAccessToken stores only SHA-256 hash and returns plaintext once', async () => {
    let insertedValues: Record<string, unknown> | null = null
    const now = new Date('2026-12-06T10:00:00.000Z')
    const mockHandle = {
      db: {
        insert: () => ({
          values: (values: Record<string, unknown>) => {
            insertedValues = values
            return {
              returning: async () => [
                {
                  id: '11111111-1111-4111-8111-111111111111',
                  userId: values.userId,
                  name: values.name,
                  tokenPrefix: values.tokenPrefix,
                  tokenHash: values.tokenHash,
                  expiresAt: values.expiresAt,
                  lastUsedAt: null,
                  revokedAt: null,
                  createdAt: now,
                },
              ],
            }
          },
        }),
      },
      close: async () => undefined,
    } as unknown as DatabaseHandle

    const result = await createPersonalAccessToken(
      mockHandle,
      '22222222-2222-4222-8222-222222222222',
      { name: 'ci-deploy', expiresInDays: 7 },
      now,
    )

    expect(result.token).toMatch(/^cmp_pat_[0-9a-f]{48}$/)
    expect(result.item.tokenPrefix).toBe(result.token.slice(0, 16))
    expect(result.item.expiresAt).toBe('2026-12-13T10:00:00.000Z')
    expect(insertedValues).not.toBeNull()
    expect((insertedValues as unknown as Record<string, unknown>).tokenHash).toBe(
      hashPersonalAccessToken(result.token),
    )
    expect(JSON.stringify(result.item)).not.toContain(result.token)
  })

  test('authenticatePersonalAccessToken rejects non-prefixed, revoked, and expired tokens', async () => {
    const now = new Date('2026-12-06T10:00:00.000Z')
    const neverCalledHandle = {} as DatabaseHandle
    expect(await authenticatePersonalAccessToken(neverCalledHandle, 'not_a_pat', now)).toBeNull()

    const makeLookupHandle = (record: Record<string, unknown> | undefined) =>
      ({
        db: {
          select: () => ({
            from: () => ({
              innerJoin: () => ({
                where: () => ({
                  limit: async () => (record ? [record] : []),
                }),
              }),
            }),
          }),
          update: () => ({
            set: () => ({
              where: async () => undefined,
            }),
          }),
        },
        close: async () => undefined,
      }) as unknown as DatabaseHandle

    expect(
      await authenticatePersonalAccessToken(makeLookupHandle(undefined), 'cmp_pat_abc', now),
    ).toBeNull()

    expect(
      await authenticatePersonalAccessToken(
        makeLookupHandle({
          tokenId: 't1',
          expiresAt: null,
          revokedAt: new Date('2026-12-06T09:00:00.000Z'),
          userId: 'u1',
          role: 'user',
        }),
        'cmp_pat_abc',
        now,
      ),
    ).toBeNull()

    expect(
      await authenticatePersonalAccessToken(
        makeLookupHandle({
          tokenId: 't1',
          expiresAt: new Date('2026-12-06T09:59:59.000Z'),
          revokedAt: null,
          userId: 'u1',
          role: 'user',
        }),
        'cmp_pat_abc',
        now,
      ),
    ).toBeNull()

    expect(
      await authenticatePersonalAccessToken(
        makeLookupHandle({
          tokenId: 't1',
          expiresAt: new Date('2026-12-07T10:00:00.000Z'),
          revokedAt: null,
          userId: 'u1',
          role: 'admin',
        }),
        'cmp_pat_abc',
        now,
      ),
    ).toEqual({ userId: 'u1', role: 'admin' })
  })
})
