import { describe, expect, test } from 'bun:test'
import { missingMigrations } from './check-migrations'

describe('missingMigrations', () => {
  test('accepts a database that has every migration, in any order', () => {
    expect(missingMigrations([1, 2, 3], [3, 1, 2])).toEqual([])
  })

  test('names a migration that was skipped, not only the newest one', () => {
    expect(missingMigrations([1, 2, 3], [1, 3])).toEqual([2])
    expect(missingMigrations([1, 2, 3], [1, 2])).toEqual([3])
  })

  test('ignores migrations that only the database knows', () => {
    expect(missingMigrations([1, 2], [1, 2, 99])).toEqual([])
  })
})
