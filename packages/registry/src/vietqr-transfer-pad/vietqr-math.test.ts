import { describe, expect, test } from 'bun:test'
import {
  applyKeypadInput,
  buildQrMatrix,
  formatCurrencyValue,
  formatMagnitudeHint,
} from './vietqr-math'

describe('vietqr-transfer-pad math helpers', () => {
  test('applies numeric keys, triple zero, delete, and clear without overflow', () => {
    expect(applyKeypadInput('0', '5')).toBe('5')
    expect(applyKeypadInput('5', '000')).toBe('5000')
    expect(applyKeypadInput('0', '000')).toBe('0')
    expect(applyKeypadInput('5000', 'del')).toBe('500')
    expect(applyKeypadInput('5', 'del')).toBe('0')
    expect(applyKeypadInput('987654', 'clear')).toBe('0')
    expect(applyKeypadInput('1234567890', '9')).toBe('1234567890')
  })

  test('formats currency amounts and magnitude hints', () => {
    expect(formatCurrencyValue(500_000, 'VND')).toBe('500,000 VND')
    expect(formatCurrencyValue(0, 'VND')).toBe('0 VND')
    const units = {
      zero: 'Enter amount',
      thousand: 'thousand VND',
      million: 'million VND',
      billion: 'billion VND',
      unit: 'VND',
    }
    expect(formatMagnitudeHint(0, units)).toBe('Enter amount')
    expect(formatMagnitudeHint(500_000, units)).toBe('500 thousand VND')
    expect(formatMagnitudeHint(2_500_000, units)).toBe('2.5 million VND')
  })

  test('builds deterministic QR matrix that changes when amount changes', () => {
    const a = buildQrMatrix('MB|0988123456|500000')
    const b = buildQrMatrix('MB|0988123456|500000')
    const c = buildQrMatrix('MB|0988123456|1500000')
    expect(a.length).toBeGreaterThan(30)
    expect(a).toEqual(b)
    expect(a).not.toEqual(c)
  })
})
