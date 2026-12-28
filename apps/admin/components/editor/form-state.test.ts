import { describe, expect, test } from 'bun:test'
import {
  emptyValues,
  type FormValues,
  toCreateRequest,
  toUpdateRequest,
  validate,
  valuesFrom,
} from './form-state'

const item = {
  slug: 'orbit-loader',
  name: 'Orbit Loader',
  category: 'animation' as const,
  accessTier: 'pro' as const,
  isPublished: false,
  latestVersion: '0.1.0',
}
const filled = (patch: Partial<FormValues> = {}): FormValues => ({
  ...emptyValues(),
  name: 'Glass Card',
  description: 'A card.',
  ...patch,
})

describe('component form', () => {
  test('flags each broken field', () => {
    const errors = validate(filled({ name: ' ', description: '', version: '1.0' }), true)
    expect([...errors].sort()).toEqual(['description', 'name', 'version'])
    expect(validate(filled(), true).size).toBe(0)
    expect(
      validate(filled({ tags: Array.from({ length: 13 }, (_, i) => `t${i}`) }), true).has('tags'),
    ).toBe(true)
  })

  test('a draft whose description never loaded may stay empty', () => {
    expect(validate(filled({ description: '' }), false).has('description')).toBe(false)
  })

  test('create payload sends accessTier and omits legacy per-version price fields', () => {
    const pro = toCreateRequest(filled({ tier: 'pro', version: '1.2.0', tags: ['glass'] }))
    expect(pro).toEqual({
      name: 'Glass Card',
      description: 'A card.',
      category: 'animation',
      tags: ['glass'],
      latestVersion: '1.2.0',
      accessTier: 'pro',
    })
    expect('price' in pro).toBe(false)
    expect('requiresPaymentForUpdate' in pro).toBe(false)
  })

  test('an edit sends only what changed and never touches price fields', () => {
    const initial = valuesFrom(item, null)
    expect(initial).toMatchObject({ name: 'Orbit Loader', tier: 'pro', description: '', tags: [] })
    expect(toUpdateRequest(initial, initial, false)).toEqual({})
    const edited = { ...initial, name: 'Orbit Loader 2', version: '0.2.0', tier: 'free' as const }
    const patch = toUpdateRequest(edited, initial, false)
    expect(patch).toEqual({
      name: 'Orbit Loader 2',
      latestVersion: '0.2.0',
      accessTier: 'free',
    })
    expect('price' in patch).toBe(false)
    expect('requiresPaymentForUpdate' in patch).toBe(false)
  })

  test('loaded details fill the form, and clearing tags is sent without price fields', () => {
    const details = { description: 'Dots orbit.', tags: ['loading'] }
    const initial = valuesFrom(item, details)
    expect(initial).toMatchObject({ description: 'Dots orbit.', tags: ['loading'] })
    const cleared = { ...initial, tags: [] }
    expect(toUpdateRequest(cleared, initial, true)).toEqual({ tags: [] })
  })
})

describe('deprecation fields', () => {
  const initial = emptyValues()
  const on = { ...initial, deprecated: true }

  test('sends the flag, with the message only when one is written', () => {
    expect(toUpdateRequest(on, initial, true)).toEqual({ isDeprecated: true })
    expect(
      toUpdateRequest({ ...on, deprecationMessage: '  Use Button v2 ' }, initial, true),
    ).toEqual({ isDeprecated: true, deprecationMessage: 'Use Button v2' })
  })

  test('clears a message with null, never with an empty string', () => {
    const saved = { ...on, deprecationMessage: 'Old' }
    expect(toUpdateRequest({ ...saved, deprecationMessage: '  ' }, saved, true)).toEqual({
      deprecationMessage: null,
    })
  })

  test('turning it off sends only the flag', () => {
    const saved = { ...on, deprecationMessage: 'Old' }
    expect(toUpdateRequest({ ...saved, deprecated: false }, saved, true)).toEqual({
      isDeprecated: false,
    })
  })
})
