/** Pure keypad state, formatting, and deterministic QR matrix helpers for VietQrTransferPad. */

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

/** Builds a deterministic 13x13 QR-style matrix seeded by account + amount for live previews. */
export function buildQrMatrix(payload: string): QrCell[] {
  let seed = 2166136261
  for (let i = 0; i < payload.length; i++) {
    seed ^= payload.charCodeAt(i)
    seed = Math.imul(seed, 16777619)
  }

  const size = 13
  const cells: QrCell[] = []
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const inTL = x < 4 && y < 4
      const inTR = x >= size - 4 && y < 4
      const inBL = x < 4 && y >= size - 4
      if (inTL || inTR || inBL) {
        const lx = inTR ? x - (size - 4) : x
        const ly = inBL ? y - (size - 4) : y
        const border = lx === 0 || lx === 3 || ly === 0 || ly === 3
        const core = (lx === 1 || lx === 2) && (ly === 1 || ly === 2)
        if (border || (core && lx === ly)) {
          cells.push({ x, y, finder: true })
        }
        continue
      }
      if (x === 4 || y === 4) {
        if ((x + y) % 2 === 0) cells.push({ x, y, finder: false })
        continue
      }
      const mix = Math.imul(seed ^ (x * 374761393 + y * 668265263), 1274126177) >>> 0
      if (mix % 100 < 54) {
        cells.push({ x, y, finder: false })
      }
    }
  }
  return cells
}
