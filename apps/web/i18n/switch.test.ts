import { describe, expect, test } from 'bun:test'
import { localeDisplayWord, localeTransitionPair, scrambleWordFrame } from './switch'

describe('language switch transition helpers', () => {
  test('maps target locale to origin, destination, and display word', () => {
    expect(localeTransitionPair('en')).toEqual({ from: 'VI', to: 'EN' })
    expect(localeTransitionPair('vi')).toEqual({ from: 'EN', to: 'VI' })
    expect(localeDisplayWord('en')).toBe('ENGLISH')
    expect(localeDisplayWord('vi')).toBe('TIẾNG VIỆT')
  })

  test('scrambles letters left-to-right while preserving spaces and settling cleanly at 1', () => {
    const mid = scrambleWordFrame('TIẾNG VIỆT', 0.5, 3)
    expect(Array.from(mid)).toHaveLength(Array.from('TIẾNG VIỆT').length)
    expect(Array.from(mid)[5]).toBe(' ')
    expect(mid.startsWith('TIẾNG')).toBe(true)
    expect(scrambleWordFrame('TIẾNG VIỆT', 1, 9)).toBe('TIẾNG VIỆT')
    expect(scrambleWordFrame('ENGLISH', 1, 9)).toBe('ENGLISH')
  })
})
