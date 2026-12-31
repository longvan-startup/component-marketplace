/** EMVCo / NAPAS 247 VietQR TLV payload builder with standard CRC16-CCITT checksum. */
import { normalizeAccountNumber } from './vietqr-banks'

export const CURRENCY_CODES: Record<string, string> = {
  VND: '704',
  USD: '840',
}

function tlv(id: string, value: string): string {
  const len = String(value.length).padStart(2, '0')
  return `${id}${len}${value}`
}

/** Strips Vietnamese diacritics and non-ASCII characters for EMVCo field 62.08 compatibility. */
export function sanitizeMemo(memo: string): string {
  return memo
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^A-Za-z0-9 .\-_/]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 50)
}

/** Computes EMVCo CRC-16/CCITT-FALSE (poly 0x1021, init 0xFFFF) as 4 uppercase hex digits. */
export function crc16Ccitt(input: string): string {
  const bytes = new TextEncoder().encode(input)
  let crc = 0xffff
  for (const byte of bytes) {
    crc ^= byte << 8
    for (let bit = 0; bit < 8; bit++) {
      crc = (crc & 0x8000) !== 0 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0')
}

export interface VietQrPayloadInput {
  /** What `resolveBankBin` returned; `null` yields no payload. */
  bankBin: string | null
  accountNumber: string
  amount?: number
  memo?: string
  currency?: string
}

/**
 * Builds a scannable EMVCo / NAPAS 247 VietQR transfer-to-account payload string.
 * @returns `null` when the bank BIN or the account number is not valid.
 */
export function buildVietQrPayload({
  bankBin,
  accountNumber,
  amount = 0,
  memo = '',
  currency = 'VND',
}: VietQrPayloadInput): string | null {
  const account = normalizeAccountNumber(accountNumber)
  if (!bankBin || !/^\d{6}$/.test(bankBin) || !account) return null
  const safeAmount = Number.isFinite(amount) && amount > 0 ? Math.floor(amount) : 0
  const safeMemo = sanitizeMemo(memo)
  const currencyCode = CURRENCY_CODES[currency.toUpperCase()] ?? '704'

  const beneficiary = tlv('00', bankBin) + tlv('01', account)
  const napas = tlv('00', 'A000000727') + tlv('01', beneficiary) + tlv('02', 'QRIBFTTA')

  const parts = [
    tlv('00', '01'),
    tlv('01', safeAmount > 0 ? '12' : '11'),
    tlv('38', napas),
    tlv('53', currencyCode),
  ]
  if (safeAmount > 0) parts.push(tlv('54', String(safeAmount)))
  parts.push(tlv('58', 'VN'))
  if (safeMemo.length > 0) parts.push(tlv('62', tlv('08', safeMemo)))

  const body = `${parts.join('')}6304`
  return `${body}${crc16Ccitt(body)}`
}
