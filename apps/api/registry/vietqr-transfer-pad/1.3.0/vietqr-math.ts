/** Pure keypad state, currency formatting, and real QR helpers for VietQrTransferPad. */
import { encodeQrMatrix } from './qr-matrix'

export { encodeQrMatrix, type QrMatrix } from './qr-matrix'
export { BANK_BINS, normalizeAccountNumber, resolveBankBin } from './vietqr-banks'
export {
  buildVietQrPayload,
  CURRENCY_CODES,
  crc16Ccitt,
  sanitizeMemo,
  type VietQrPayloadInput,
} from './vietqr-payload'

export type KeypadKey =
  '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '000' | 'del' | 'clear'

export const MAX_TRANSFER_DIGITS = 10

export function applyKeypadInput(current: string, key: KeypadKey): string {
  const clean = current.replace(/\D/g, '')
  if (key === 'clear') return '0'
  if (key === 'del') {
    const next = clean.slice(0, -1)
    return next.length > 0 ? next : '0'
  }
  const base = clean === '0' ? '' : clean
  if (key === '000' && base.length === 0) return '0'
  const candidate = base + key
  if (candidate.length > MAX_TRANSFER_DIGITS) {
    return candidate.slice(0, MAX_TRANSFER_DIGITS)
  }
  return candidate.length > 0 ? candidate : '0'
}

export function formatCurrencyValue(amount: number, currency: string): string {
  const safe = Number.isFinite(amount) && amount > 0 ? Math.floor(amount) : 0
  return `${safe.toLocaleString('en-US')} ${currency}`
}

export function formatMagnitudeHint(
  amount: number,
  units: { zero: string; thousand: string; million: string; billion: string; unit: string },
): string {
  if (!Number.isFinite(amount) || amount <= 0) return units.zero
  const trim = (n: number) => n.toFixed(2).replace(/\.?0+$/, '')
  if (amount >= 1_000_000_000) return `${trim(amount / 1_000_000_000)} ${units.billion}`
  if (amount >= 1_000_000) return `${trim(amount / 1_000_000)} ${units.million}`
  if (amount >= 1_000) return `${trim(amount / 1_000)} ${units.thousand}`
  return `${Math.floor(amount)} ${units.unit}`
}

export interface QrCell {
  x: number
  y: number
  finder: boolean
}

/** Encodes a payload string into dark modules of a real ISO/IEC 18004 QR matrix. */
export function buildQrMatrix(payload: string): QrCell[] {
  const qr = encodeQrMatrix(payload)
  const cells: QrCell[] = []
  for (let y = 0; y < qr.size; y++) {
    const row = qr.modules[y]
    if (!row) continue
    for (let x = 0; x < qr.size; x++) {
      if (!row[x]) continue
      const finder = (x < 7 && y < 7) || (x >= qr.size - 7 && y < 7) || (x < 7 && y >= qr.size - 7)
      cells.push({ x, y, finder })
    }
  }
  return cells
}
