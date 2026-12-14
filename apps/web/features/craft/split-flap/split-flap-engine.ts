/** Pure Solari split-flap wheel normalization and step-sequence planner. */

export const FLAP_ALPHABET = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.:/-'
export const FLAP_COLUMNS = 11

/** Normalizes arbitrary input to uppercase Solari wheel characters of fixed width. */
export function normalizeFlapRow(text: string, cols = FLAP_COLUMNS): string {
  const upper = text
    .normalize('NFD')
    .replaceAll(/[\u0300-\u036f]/g, '')
    .replaceAll('\u0111', 'D')
    .replaceAll('\u0110', 'D')
    .toUpperCase()
  let out = ''
  for (let i = 0; i < cols; i += 1) {
    const ch = upper[i] ?? ' '
    out += FLAP_ALPHABET.includes(ch) ? ch : ' '
  }
  return out
}

/** Builds a short mechanical intermediate character sequence ending at `target`. */
export function planFlapSequence(
  current: string,
  target: string,
  colIndex: number,
  rowIndex: number,
): string[] {
  if (current === target) return []
  const steps = 3 + ((colIndex * 2 + rowIndex * 3) % 7)
  let wheelIdx = Math.max(0, FLAP_ALPHABET.indexOf(current))
  const seq: string[] = []
  for (let i = 1; i < steps; i += 1) {
    wheelIdx = (wheelIdx + 3) % FLAP_ALPHABET.length
    seq.push(FLAP_ALPHABET[wheelIdx] ?? ' ')
  }
  seq.push(target)
  return seq
}

export interface FlapTileState {
  current: string
  next: string
  flipping: boolean
}

export function createEmptyFlapRow(): FlapTileState[] {
  return Array.from({ length: FLAP_COLUMNS }, () => ({ current: ' ', next: ' ', flipping: false }))
}

export function patchFlapTile(
  prev: [FlapTileState[], FlapTileState[]],
  r: number,
  c: number,
  nextTile: (cur: FlapTileState) => FlapTileState,
): [FlapTileState[], FlapTileState[]] {
  const copy: [FlapTileState[], FlapTileState[]] = [[...prev[0]], [...prev[1]]]
  const rowTarget = copy[r]
  const prevTile = rowTarget?.[c]
  if (!rowTarget || !prevTile) return prev
  rowTarget[c] = nextTile(prevTile)
  return copy
}

/** Splits custom input across both board rows so short inputs keep a status row. */
export function splitCustomFlapRows(raw: string): [string, string] {
  const clean = raw.trim() || 'HELLO LUVA'
  if (clean.length <= FLAP_COLUMNS) return [clean, 'CUSTOM FLIP']
  const row1 = clean.slice(FLAP_COLUMNS).trim()
  return [clean.slice(0, FLAP_COLUMNS), row1 || 'CUSTOM FLIP']
}
