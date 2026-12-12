import { describe, expect, test } from 'bun:test'
import { FLAP_COLUMNS, normalizeFlapRow, planFlapSequence } from './split-flap-engine'

describe('split-flap-engine', () => {
  test('normalizes Vietnamese diacritics, uppercases, and pads to fixed board width', () => {
    expect(normalizeFlapRow('đẹp quá')).toBe('DEP QUA    ')
    expect(normalizeFlapRow('deploy v2.4')).toHaveLength(FLAP_COLUMNS)
    expect(normalizeFlapRow('luva@#studio!')).toBe('LUVA  STUDI')
  })

  test('returns empty sequence when glyph is unchanged and ends cleanly at target otherwise', () => {
    expect(planFlapSequence('A', 'A', 0, 0)).toEqual([])
    const seq = planFlapSequence(' ', 'L', 2, 1)
    expect(seq.length).toBeGreaterThanOrEqual(3)
    expect(seq.at(-1)).toBe('L')
  })
})
