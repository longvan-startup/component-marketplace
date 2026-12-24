import { describe, expect, test } from 'bun:test'

import { leavesPage } from './edge-back'

describe('edge swipe back', () => {
  test('leaves past a third of the screen, slowly or not', () => {
    expect(leavesPage(150, 0, 411)).toBe(true)
    expect(leavesPage(100, 0, 411)).toBe(false)
  })
  test('a quick flick is enough', () => {
    expect(leavesPage(40, 900, 411)).toBe(true)
  })
  test('flicking back to the left cancels it', () => {
    expect(leavesPage(300, -900, 411)).toBe(false)
  })
})
