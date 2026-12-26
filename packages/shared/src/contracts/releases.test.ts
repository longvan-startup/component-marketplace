import { describe, expect, test } from 'bun:test'
import { updateReleaseNoteRequestSchema } from './releases'

const parse = (body: unknown) => updateReleaseNoteRequestSchema.safeParse(body)

describe('updateReleaseNoteRequestSchema', () => {
  test('keeps only the fields that were sent', () => {
    expect(parse({ isBreaking: true }).data).toEqual({ isBreaking: true })
    expect(parse({ changelog: '  Fix focus ring  ' }).data).toEqual({ changelog: 'Fix focus ring' })
  })

  test('stores blank notes as null', () => {
    expect(parse({ changelog: '   ' }).data).toEqual({ changelog: null })
    expect(parse({ changelog: null }).data).toEqual({ changelog: null })
  })

  test('rejects an empty body, unknown keys and long notes', () => {
    expect(parse({}).success).toBe(false)
    expect(parse({ version: '2.0.0' }).success).toBe(false)
    expect(parse({ changelog: 'a'.repeat(5001) }).success).toBe(false)
    expect(parse({ changelog: 'a'.repeat(5000) }).success).toBe(true)
  })
})
