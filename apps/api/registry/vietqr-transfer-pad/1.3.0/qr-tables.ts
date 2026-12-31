/** ISO/IEC 18004 ECL-M tables, codeword interleaving, and function-pattern setup (Versions 1-10). */
import { rsComputeEcc } from './qr-reed-solomon'

export type VersionSpec = readonly [
  ec: number,
  g1Blocks: number,
  g1Data: number,
  g2Blocks: number,
  g2Data: number,
]

export const SPECS_M: readonly VersionSpec[] = [
  [10, 1, 16, 0, 0],
  [16, 1, 28, 0, 0],
  [26, 1, 44, 0, 0],
  [18, 2, 32, 0, 0],
  [24, 2, 43, 0, 0],
  [16, 4, 27, 0, 0],
  [18, 4, 31, 0, 0],
  [22, 2, 38, 2, 39],
  [22, 3, 36, 2, 37],
  [26, 4, 43, 1, 44],
]

export const ALIGN_M: readonly (readonly number[])[] = [
  [],
  [6, 18],
  [6, 22],
  [6, 26],
  [6, 30],
  [6, 34],
  [6, 22, 38],
  [6, 24, 42],
  [6, 26, 46],
  [6, 28, 50],
]

export function setCell(grid: boolean[][], r: number, c: number, value: boolean): void {
  const row = grid[r]
  if (row && c >= 0 && c < row.length) row[c] = value
}

export function getCell(grid: boolean[][], r: number, c: number): boolean {
  return grid[r]?.[c] ?? false
}

function pushBits(out: number[], val: number, len: number): void {
  for (let i = len - 1; i >= 0; i--) out.push((val >>> i) & 1)
}

export function buildCodewords(bytes: Uint8Array, version: number, spec: VersionSpec): number[] {
  const [ecPerBlock, g1Count, g1Data, g2Count, g2Data] = spec
  const totalData = g1Count * g1Data + g2Count * g2Data
  const bits: number[] = []
  pushBits(bits, 0b0100, 4)
  pushBits(bits, bytes.length, version < 10 ? 8 : 16)
  for (const b of bytes) pushBits(bits, b, 8)
  pushBits(bits, 0, Math.min(4, totalData * 8 - bits.length))
  while (bits.length % 8 !== 0) bits.push(0)
  const data = new Uint8Array(totalData)
  for (let i = 0; i < bits.length / 8; i++) {
    let byte = 0
    for (let j = 0; j < 8; j++) byte = (byte << 1) | (bits[i * 8 + j] ?? 0)
    data[i] = byte
  }
  const pad = [0xec, 0x11]
  for (let i = bits.length / 8, p = 0; i < totalData; i++, p ^= 1) data[i] = pad[p] ?? 0xec

  const dataBlocks: Uint8Array[] = []
  const eccBlocks: Uint8Array[] = []
  let offset = 0
  const counts = [...Array(g1Count).fill(g1Data), ...Array(g2Count).fill(g2Data)] as number[]
  for (const len of counts) {
    const slice = data.slice(offset, offset + len)
    offset += len
    dataBlocks.push(slice)
    eccBlocks.push(rsComputeEcc(slice, ecPerBlock))
  }
  const out: number[] = []
  const maxData = Math.max(g1Data, g2Data)
  for (let i = 0; i < maxData; i++) {
    for (const blk of dataBlocks) if (i < blk.length) out.push(blk[i] ?? 0)
  }
  for (let i = 0; i < ecPerBlock; i++) {
    for (const ecc of eccBlocks) out.push(ecc[i] ?? 0)
  }
  return out
}

export function drawFormat(grid: boolean[][], isFunc: boolean[][], size: number, mask: number) {
  let rem = mask // ECL M indicator bits are 0b00
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537)
  const bits = ((mask << 10) | rem) ^ 0x5412
  const set = (r: number, c: number, v: boolean) => {
    setCell(grid, r, c, v)
    setCell(isFunc, r, c, true)
  }
  for (let i = 0; i <= 5; i++) set(i, 8, ((bits >>> i) & 1) === 1)
  set(7, 8, ((bits >>> 6) & 1) === 1)
  set(8, 8, ((bits >>> 7) & 1) === 1)
  set(8, 7, ((bits >>> 8) & 1) === 1)
  for (let i = 9; i < 15; i++) set(8, 14 - i, ((bits >>> i) & 1) === 1)
  for (let i = 0; i < 8; i++) set(8, size - 1 - i, ((bits >>> i) & 1) === 1)
  for (let i = 8; i < 15; i++) set(size - 15 + i, 8, ((bits >>> i) & 1) === 1)
  set(size - 8, 8, true)
}

function drawVersion(grid: boolean[][], isFunc: boolean[][], version: number, size: number) {
  if (version < 7) return
  let rem = version
  for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25)
  const bits = (version << 12) | rem
  for (let i = 0; i < 18; i++) {
    const v = ((bits >>> i) & 1) === 1
    const a = size - 11 + (i % 3)
    const b = Math.floor(i / 3)
    setCell(grid, a, b, v)
    setCell(isFunc, a, b, true)
    setCell(grid, b, a, v)
    setCell(isFunc, b, a, true)
  }
}

export function initFunctionModules(version: number, size: number) {
  const grid = Array.from({ length: size }, () => Array<boolean>(size).fill(false))
  const isFunc = Array.from({ length: size }, () => Array<boolean>(size).fill(false))
  const set = (r: number, c: number, v: boolean) => {
    setCell(grid, r, c, v)
    setCell(isFunc, r, c, true)
  }
  const finder = (tr: number, tc: number) => {
    for (let dy = -1; dy <= 7; dy++) {
      for (let dx = -1; dx <= 7; dx++) {
        const dist = Math.max(Math.abs(dy - 3), Math.abs(dx - 3))
        set(tr + dy, tc + dx, dist !== 2 && dist !== 4)
      }
    }
  }
  finder(0, 0)
  finder(0, size - 7)
  finder(size - 7, 0)
  for (let i = 0; i < size; i++) {
    if (!getCell(isFunc, 6, i)) set(6, i, i % 2 === 0)
    if (!getCell(isFunc, i, 6)) set(i, 6, i % 2 === 0)
  }
  const centers = ALIGN_M[version - 1] ?? []
  for (const cy of centers) {
    for (const cx of centers) {
      if ((cy <= 8 && cx <= 8) || (cy <= 8 && cx >= size - 8) || (cy >= size - 8 && cx <= 8)) {
        continue
      }
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          set(cy + dy, cx + dx, Math.max(Math.abs(dy), Math.abs(dx)) !== 1)
        }
      }
    }
  }
  drawVersion(grid, isFunc, version, size)
  drawFormat(grid, isFunc, size, 0)
  return { grid, isFunc }
}
