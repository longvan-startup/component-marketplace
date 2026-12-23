import { describe, expect, test } from 'bun:test'
import { advisoryExceptionErrors, blockingAdvisories } from './audit-policy'

const validRecord = {
  advisory: 'GHSA-1234-5678-abcd',
  package: 'example-pkg',
  version: '1.0.0',
  dependencyPath: 'root > example-pkg',
  exposure: 'dev-only CLI',
  reason: 'Upstream fix pending release',
  owner: '@NguyenTuMinhLong',
  issue: 'https://github.com/longvan-startup/component-marketplace/issues/1',
  expiry: '2027-01-31',
  approval: 'https://github.com/longvan-startup/component-marketplace/pull/1#pullrequestreview-123',
}

describe('audit-policy', () => {
  test('accepts a valid, non-expired advisory exception record', () => {
    expect(advisoryExceptionErrors([validRecord], new Date('2026-12-23T00:00:00Z'))).toEqual([])
  })

  test('rejects expired, duplicate, or incomplete exception records', () => {
    expect(
      advisoryExceptionErrors(
        [{ ...validRecord, expiry: '2026-12-01' }],
        new Date('2026-12-23T00:00:00Z'),
      ),
    ).toHaveLength(1)

    expect(
      advisoryExceptionErrors([validRecord, validRecord], new Date('2026-12-23T00:00:00Z')),
    ).toHaveLength(1)

    expect(
      advisoryExceptionErrors([{ ...validRecord, approval: '' }], new Date('2026-12-23T00:00:00Z')),
    ).toHaveLength(1)
  })

  test('blocks critical and high advisories while allowing moderate/low review items', () => {
    const blocked = blockingAdvisories({
      'pkg-a': [{ url: 'https://github.com/advisories/GHSA-aaaa', severity: 'critical' }],
      'pkg-b': [{ url: 'https://github.com/advisories/GHSA-bbbb', severity: 'high' }],
      'pkg-c': [{ url: 'https://github.com/advisories/GHSA-cccc', severity: 'moderate' }],
    })
    expect(blocked).toHaveLength(2)
    expect(blocked[0]).toContain('pkg-a')
    expect(blocked[1]).toContain('pkg-b')
  })
})
