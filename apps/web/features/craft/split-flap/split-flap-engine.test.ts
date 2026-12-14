import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import {
  FLAP_COLUMNS,
  normalizeFlapRow,
  planFlapSequence,
  splitCustomFlapRows,
} from './split-flap-engine'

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

  test('splits short and long custom input rows cleanly and avoids blocked <form> submission', () => {
    expect(splitCustomFlapRows('NAVGUND')).toEqual(['NAVGUND', 'CUSTOM FLIP'])
    expect(splitCustomFlapRows('   ')).toEqual(['HELLO LUVA', 'CUSTOM FLIP'])
    expect(splitCustomFlapRows('HELLO WORLD60FPS')).toEqual(['HELLO WORLD', '60FPS'])
    const source = readFileSync(new URL('./split-flap.tsx', import.meta.url), 'utf8')
    expect(source).not.toMatch(/<form[\s>]/)
    expect(source).not.toContain('type="submit"')
  })
})
