import { describe, expect, test } from 'bun:test'
import { sanitizeOtpPaste } from './otp-vault-audio'

describe('kinetic-otp-vault helpers', () => {
  test('extracts only numeric digits and pads cleanly to 6 slots', () => {
    expect(sanitizeOtpPaste('12-34 56')).toEqual(['1', '2', '3', '4', '5', '6'])
    expect(sanitizeOtpPaste('ab98')).toEqual(['9', '8', '', '', '', ''])
    expect(sanitizeOtpPaste('987654321')).toEqual(['9', '8', '7', '6', '5', '4'])
  })
})
