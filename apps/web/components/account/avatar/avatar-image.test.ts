import { describe, expect, test } from 'bun:test'
import { MAX_PHOTO_BYTES, photoProblem } from './avatar-image'

describe('photo checks', () => {
  test('only common image types up to 10 MB are taken', () => {
    expect(photoProblem({ type: 'image/png', size: 1000 })).toBeNull()
    expect(photoProblem({ type: 'image/svg+xml', size: 1000 })).toBe('not-image')
    expect(photoProblem({ type: 'application/pdf', size: 1000 })).toBe('not-image')
    expect(photoProblem({ type: 'image/jpeg', size: MAX_PHOTO_BYTES })).toBeNull()
    expect(photoProblem({ type: 'image/jpeg', size: MAX_PHOTO_BYTES + 1 })).toBe('too-large')
  })
})
