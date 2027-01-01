import { describe, expect, test } from 'bun:test'

import { monogram, personInitials, shortDate, slugInitials } from './format'

describe('community labels', () => {
  test('groups are named by two letters', () => {
    expect(slugInitials(null)).toBe('LU')
    expect(slugInitials('vinyl-sleeve')).toBe('VS')
    expect(monogram('Hold to Confirm')).toBe('HT')
    expect(monogram('Knob')).toBe('KN')
  })

  test('people use their first and last name', () => {
    expect(personInitials('Dao Dung Van')).toBe('DV')
    expect(personInitials('Bạn')).toBe('B')
    expect(personInitials('  ')).toBe('L')
  })

  test('a broken date shows nothing', () => {
    expect(shortDate('nope', 'vi')).toBe('')
    expect(shortDate('2026-12-20T10:00:00Z', 'en')).toBe('Dec 20')
  })
})
