import { describe, expect, test } from 'bun:test'
import { encodeQrMatrix } from './qr-matrix'
import { BANK_BINS, resolveBankBin } from './vietqr-banks'
import {
  buildVietQrPayload,
  crc16Ccitt,
  sanitizeMemo,
  type VietQrPayloadInput,
} from './vietqr-payload'

function build(input: VietQrPayloadInput): string {
  const payload = buildVietQrPayload(input)
  if (payload === null) throw new Error('expected a payload')
  return payload
}

describe('vietqr-payload (EMVCo / NAPAS 247)', () => {
  test('crc16Ccitt matches the standard CCITT-FALSE check vector', () => {
    expect(crc16Ccitt('123456789')).toBe('29B1')
  })

  test('resolves Vietnamese bank BINs and sanitizes Vietnamese memos', () => {
    expect(resolveBankBin('MB Bank')).toBe('970422')
    expect(resolveBankBin('Techcombank')).toBe('970407')
    expect(resolveBankBin('Unknown Bank', '970436')).toBe('970436')
    expect(sanitizeMemo('Thanh toán đơn hàng #123')).toBe('Thanh toan don hang 123')
  })

  test('builds valid dynamic and static VietQR TLV strings with matching CRC16', () => {
    const dynamic = build({
      bankBin: '970422',
      accountNumber: '0988 123 456',
      amount: 500_000,
      memo: 'Tien ca phe',
      currency: 'VND',
    })
    expect(dynamic).toContain('000201')
    expect(dynamic).toContain('010212')
    expect(dynamic).toContain('A000000727')
    expect(dynamic).toContain('QRIBFTTA')
    expect(dynamic).toContain('5303704')
    expect(dynamic).toContain('5406500000')
    expect(dynamic).toContain('5802VN')
    expect(dynamic).toContain('62150811Tien ca phe')
    const body = dynamic.slice(0, -4)
    expect(body.endsWith('6304')).toBe(true)
    expect(dynamic.slice(-4)).toBe(crc16Ccitt(body))

    const staticQr = build({
      bankBin: '970407',
      accountNumber: '190388429910',
      amount: 0,
    })
    expect(staticQr).toContain('010211')
    expect(staticQr).not.toContain('540')
    expect(staticQr.slice(-4)).toBe(crc16Ccitt(staticQr.slice(0, -4)))
  })
})

describe('encodeQrMatrix (ISO/IEC 18004 ECL M)', () => {
  test('selects valid versions, exact finder/timing patterns, and dark module', () => {
    const small = encodeQrMatrix('HELLO WORLD')
    expect(small.version).toBe(1)
    expect(small.size).toBe(21)

    const vietqr = build({
      bankBin: '970422',
      accountNumber: '0988123456',
      amount: 500_000,
      memo: 'Coffee order',
    })
    const qr = encodeQrMatrix(vietqr)
    expect(qr.version).toBeGreaterThanOrEqual(5)
    expect(qr.size).toBe(17 + qr.version * 4)
    // Corner finder outer ring and center 3x3
    expect(qr.modules[0]?.[0]).toBe(true)
    expect(qr.modules[3]?.[3]).toBe(true)
    expect(qr.modules[1]?.[1]).toBe(false)
    // Dark module per ISO/IEC 18004
    expect(qr.modules[qr.size - 8]?.[8]).toBe(true)
    // Timing pattern alternates
    for (let i = 8; i < qr.size - 8; i++) {
      expect(qr.modules[6]?.[i]).toBe(i % 2 === 0)
      expect(qr.modules[i]?.[6]).toBe(i % 2 === 0)
    }
  })
})

describe('never sends money to a guessed bank or account (#569)', () => {
  test.each([
    ['Vietcombank', '970436'],
    ['Vietcombank - CN Hà Nội', '970436'],
    ['Ngân hàng Techcombank', '970407'],
    ['Ngân hàng lạ', null],
    ['', null],
    ['MB', '970422'],
    ['Ngân hàng MB - CN Sài Gòn', '970422'],
    ['VP Bank', '970432'],
    ['CAKE by VPBank', '546034'],
    ['VCB Neo', '970444'],
    ['Đại lý thu hộ ACB', '970416'],
    ['ACB hoặc Techcombank', null],
    ['Ngân hàng số MBX', null],
  ])('%s resolves to %s', (name, bin) => {
    expect(resolveBankBin(name)).toBe(bin)
  })

  test('every listed name resolves to its own BIN, also inside a longer name', () => {
    for (const [name, bin] of Object.entries(BANK_BINS)) {
      expect(resolveBankBin(name)).toBe(bin)
      expect(resolveBankBin(`Ngân hàng ${name.toUpperCase()} - CN Hà Nội`)).toBe(bin)
    }
  })

  test('an explicit BIN wins, and a malformed one is not replaced by the name', () => {
    expect(resolveBankBin('Ngân hàng lạ', ' 970436 ')).toBe('970436')
    expect(resolveBankBin('Vietcombank', '97043')).toBeNull()
    expect(resolveBankBin('Vietcombank', '9704x36')).toBeNull()
  })

  test.each(['VQR0988123456', '0988 123 45A', '', '0', '12345', '1'.repeat(20)])(
    'account "%s" yields no payload',
    (accountNumber) => {
      expect(buildVietQrPayload({ bankBin: '970436', accountNumber })).toBeNull()
    },
  )

  test('grouping characters in an account number are ignored', () => {
    const plain = build({ bankBin: '970436', accountNumber: '0988123456' })
    expect(build({ bankBin: '970436', accountNumber: '0988 123.456' })).toBe(plain)
    expect(plain).toContain('0006970436' + '01100988123456')
  })

  test.each([null, '', '97043', 'abcdef'])('bank BIN %p yields no payload', (bankBin) => {
    expect(buildVietQrPayload({ bankBin, accountNumber: '0988123456' })).toBeNull()
  })
})
