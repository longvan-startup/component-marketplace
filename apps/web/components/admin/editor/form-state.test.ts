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
    const errors = validate(
      filled({ name: ' ', description: '', version: '1.0', paid: true, amount: '0' }),
      true,
    )
    expect([...errors].sort()).toEqual(['description', 'name', 'price', 'version'])
    expect(validate(filled(), true).size).toBe(0)
    expect(
      validate(filled({ tags: Array.from({ length: 13 }, (_, i) => `t${i}`) }), true).has('tags'),
    ).toBe(true)
  })

  test('a draft whose description never loaded may stay empty', () => {
    expect(validate(filled({ description: '' }), false).has('description')).toBe(false)
  })

  test('a paid component sends its price in minor units and requires payment', () => {
    const usd = toCreateRequest(filled({ paid: true, amount: '4.99', currency: 'USD' }))
    expect(usd.price).toEqual({ amountMinor: 499, currency: 'USD' })
    expect(usd.requiresPaymentForUpdate).toBe(true)
    const vnd = toCreateRequest(filled({ paid: true, amount: '99000', currency: 'VND' }))
    expect(vnd.price).toEqual({ amountMinor: 99000, currency: 'VND' })
    const free = toCreateRequest(filled())
    expect(free.price).toBeNull()
    expect(free.requiresPaymentForUpdate).toBe(false)
  })

  test('an edit sends only what changed', () => {
    const initial = valuesFrom(item, null)
    expect(initial).toMatchObject({ name: 'Orbit Loader', tier: 'pro', description: '', tags: [] })
    expect(toUpdateRequest(initial, initial, false)).toEqual({})
    const edited = { ...initial, name: 'Orbit Loader 2', version: '0.2.0', tier: 'free' as const }
    expect(toUpdateRequest(edited, initial, false)).toEqual({
      name: 'Orbit Loader 2',
      latestVersion: '0.2.0',
      accessTier: 'free',
    })
  })

  test('loaded details fill the form, and clearing them is sent', () => {
    const details = {
      description: 'Dots orbit.',
      tags: ['loading'],
      price: { amountMinor: 1500, currency: 'USD' },
      requiresPaymentForUpdate: true,
    }
    const initial = valuesFrom(item, details)
    expect(initial).toMatchObject({ paid: true, amount: '15', currency: 'USD', tags: ['loading'] })
    const cleared = { ...initial, tags: [], paid: false }
    expect(toUpdateRequest(cleared, initial, true)).toEqual({
      tags: [],
      price: null,
      requiresPaymentForUpdate: false,
    })
  })
})
