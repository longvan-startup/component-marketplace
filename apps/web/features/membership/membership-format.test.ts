import { expect, test } from 'bun:test'
import { formatPlanDay } from './membership-format'

test('a plan date reads in the language of the page', () => {
  const iso = '2027-01-06T13:35:32.606Z'
  expect(formatPlanDay(iso, 'en')).toBe('Jan 6, 2027')
  expect(formatPlanDay(iso, 'vi')).toContain('2027')
  expect(formatPlanDay(iso, 'vi')).not.toBe(formatPlanDay(iso, 'en'))
})
