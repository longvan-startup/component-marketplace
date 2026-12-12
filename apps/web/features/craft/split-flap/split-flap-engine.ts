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
