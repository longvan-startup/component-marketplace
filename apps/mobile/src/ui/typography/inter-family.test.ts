import { describe, expect, test } from 'bun:test'
import { resolveInterFamily } from './inter-family'

describe('resolveInterFamily', () => {
  test('maps weights to the bundled Inter files', () => {
    expect(resolveInterFamily('400', false)).toBe('Inter_400Regular')
    expect(resolveInterFamily('600', false)).toBe('Inter_600SemiBold')
    expect(resolveInterFamily('800', false)).toBe('Inter_700Bold')
    expect(resolveInterFamily('bold', true)).toBe('Inter_700Bold')
  })

  test('nested text without a weight keeps the parent font', () => {
    expect(resolveInterFamily(undefined, true)).toBeNull()
    expect(resolveInterFamily(undefined, false)).toBe('Inter_400Regular')
  })
})
