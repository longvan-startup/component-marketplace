/** GF(256) Reed-Solomon error-correction codeword generator for ISO/IEC 18004 QR codes. */

const EXP = new Uint8Array(512)
const LOG = new Uint8Array(256)

let value = 1
for (let i = 0; i < 255; i++) {
  EXP[i] = value
  EXP[i + 255] = value
  LOG[value] = i
  value <<= 1
  if (value & 0x100) value ^= 0x11d
}

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0
  const logA = LOG[a] ?? 0
  const logB = LOG[b] ?? 0
  return EXP[logA + logB] ?? 0
}

function buildGenerator(degree: number): Uint8Array {
  let poly = new Uint8Array([1])
  for (let i = 0; i < degree; i++) {
    const next = new Uint8Array(poly.length + 1)
    const root = EXP[i] ?? 1
    for (let j = 0; j < poly.length; j++) {
      const coeff = poly[j] ?? 0
      next[j] = (next[j] ?? 0) ^ coeff
      next[j + 1] = (next[j + 1] ?? 0) ^ gfMul(coeff, root)
    }
    poly = next
  }
  return poly
}

/** Computes `ecCount` Reed-Solomon remainder bytes for a data block. */
export function rsComputeEcc(data: Uint8Array, ecCount: number): Uint8Array {
  const gen = buildGenerator(ecCount)
  const rem = new Uint8Array(ecCount)
  for (const byte of data) {
    const factor = byte ^ (rem[0] ?? 0)
    rem.copyWithin(0, 1)
    rem[ecCount - 1] = 0
    for (let i = 0; i < ecCount; i++) {
      rem[i] = (rem[i] ?? 0) ^ gfMul(gen[i + 1] ?? 0, factor)
    }
  }
  return rem
}
