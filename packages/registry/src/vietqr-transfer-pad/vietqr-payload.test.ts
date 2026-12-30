import { describe, expect, test } from 'bun:test'
import { encodeQrMatrix } from './qr-matrix'
import { buildVietQrPayload, crc16Ccitt, resolveBankBin, sanitizeMemo } from './vietqr-payload'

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
    const dynamic = buildVietQrPayload({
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

    const staticQr = buildVietQrPayload({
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

    const vietqr = buildVietQrPayload({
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
