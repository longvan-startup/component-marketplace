/** Pure ISO/IEC 18004 QR Code encoder (Byte mode, ECL M, Versions 1-10). */
import {
  buildCodewords,
  drawFormat,
  getCell,
  initFunctionModules,
  SPECS_M,
  setCell,
} from './qr-tables'

export interface QrMatrix {
  version: number
  size: number
  modules: boolean[][]
}

function maskHit(mask: number, r: number, c: number): boolean {
  switch (mask) {
    case 0:
      return (r + c) % 2 === 0
    case 1:
      return r % 2 === 0
    case 2:
      return c % 3 === 0
    case 3:
      return (r + c) % 3 === 0
    case 4:
      return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0
    case 5:
      return ((r * c) % 2) + ((r * c) % 3) === 0
    case 6:
      return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0
    default:
      return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0
  }
}

function penalty(grid: boolean[][], size: number): number {
  let score = 0
  let dark = 0
  for (let r = 0; r < size; r++) {
    let runH = 1
    let runV = 1
    for (let c = 0; c < size; c++) {
      const cur = getCell(grid, r, c)
      if (cur) dark++
      if (c > 0) {
        if (cur === getCell(grid, r, c - 1)) {
          runH += 1
          if (runH === 5) score += 3
          else if (runH > 5) score += 1
        } else {
          runH = 1
        }
        if (getCell(grid, c, r) === getCell(grid, c - 1, r)) {
          runV += 1
          if (runV === 5) score += 3
          else if (runV > 5) score += 1
        } else {
          runV = 1
        }
      }
      if (r < size - 1 && c < size - 1) {
        if (
          cur === getCell(grid, r, c + 1) &&
          cur === getCell(grid, r + 1, c) &&
          cur === getCell(grid, r + 1, c + 1)
        ) {
          score += 3
        }
      }
    }
  }
  const pctDiff = Math.abs(Math.round((dark * 100) / (size * size)) - 50)
  return score + Math.floor(pctDiff / 5) * 10
}

/** Encodes a UTF-8 string into a scannable ISO/IEC 18004 QR matrix (ECL M). */
export function encodeQrMatrix(text: string): QrMatrix {
  const bytes = new TextEncoder().encode(text)
  let version = 1
  for (; version <= SPECS_M.length; version++) {
    const spec = SPECS_M[version - 1]
    if (!spec) break
    const capBytes = spec[1] * spec[2] + spec[3] * spec[4] - (version < 10 ? 2 : 3)
    if (bytes.length <= capBytes) break
  }
  const chosenSpec = SPECS_M[version - 1]
  if (!chosenSpec) {
    throw new Error(`QR payload exceeds Version 10 ECL-M capacity (${bytes.length} bytes)`)
  }
  const size = 17 + version * 4
  const codewords = buildCodewords(bytes, version, chosenSpec)
  const { grid: base, isFunc } = initFunctionModules(version, size)
  let bitIdx = 0
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5
    for (let vert = 0; vert < size; vert++) {
      const y = ((right + 1) & 2) === 0 ? size - 1 - vert : vert
      for (let j = 0; j < 2; j++) {
        const x = right - j
        if (!getCell(isFunc, y, x) && bitIdx < codewords.length * 8) {
          const bit = (((codewords[bitIdx >>> 3] ?? 0) >>> (7 - (bitIdx & 7))) & 1) === 1
          setCell(base, y, x, bit)
          bitIdx++
        }
      }
    }
  }
  let bestScore = Number.POSITIVE_INFINITY
  let bestGrid = base
  for (let m = 0; m < 8; m++) {
    const cand = base.map((row, r) =>
      row.map((v, c) => (getCell(isFunc, r, c) ? v : v !== maskHit(m, r, c))),
    )
    drawFormat(cand, isFunc, size, m)
    const s = penalty(cand, size)
    if (s < bestScore) {
      bestScore = s
      bestGrid = cand
    }
  }
  return { version, size, modules: bestGrid }
}
