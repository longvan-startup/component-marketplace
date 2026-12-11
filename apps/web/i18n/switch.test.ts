import { describe, expect, test } from 'bun:test'
import { localeTransitionPair } from './switch'

describe('language switch transition helpers', () => {
  test('maps target locale to origin and destination labels for the floating pill', () => {
    expect(localeTransitionPair('en')).toEqual({ from: 'VI', to: 'EN' })
    expect(localeTransitionPair('vi')).toEqual({ from: 'EN', to: 'VI' })
  })
})
