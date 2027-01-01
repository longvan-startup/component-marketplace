import { describe, expect, test } from 'bun:test'
import { groupName } from './group-name'

describe('groupName', () => {
  test('uses the catalog name when the component is known', () => {
    expect(groupName('otp-input', [{ slug: 'otp-input', name: 'OTP Input' }])).toBe('OTP Input')
  })

  test('reads the slug as words when it is not', () => {
    expect(groupName('vinyl-sleeve')).toBe('Vinyl Sleeve')
    expect(groupName('dock-', [{ slug: 'other', name: 'Other' }])).toBe('Dock')
  })
})
