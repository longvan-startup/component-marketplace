import { describe, expect, test } from 'bun:test'

import {
  clampDialValue,
  clampSheetOffset,
  resolveSwipeTabDelta,
  shouldDismissSheet,
} from './springs'

describe('mobile motion gesture math', () => {
  test('shouldDismissSheet dismisses on long drag or fast downward flick', () => {
    expect(shouldDismissSheet(120, 0.1)).toBe(true)
    expect(shouldDismissSheet(40, 1.1)).toBe(true)
    expect(shouldDismissSheet(60, 0.2)).toBe(false)
    expect(shouldDismissSheet(-20, 0.5)).toBe(false)
  })

  test('clampSheetOffset applies upward rubber-band resistance', () => {
    expect(clampSheetOffset(80)).toBe(80)
    expect(clampSheetOffset(-40)).toBe(-10)
    expect(clampSheetOffset(-400)).toBe(-36)
  })

  test('resolveSwipeTabDelta detects left/right tab swipes and ignores tiny drags', () => {
    expect(resolveSwipeTabDelta(-70, -0.2)).toBe(1)
    expect(resolveSwipeTabDelta(70, 0.2)).toBe(-1)
    expect(resolveSwipeTabDelta(-30, -0.5)).toBe(1)
    expect(resolveSwipeTabDelta(15, 0.1)).toBe(0)
  })

  test('clampDialValue bounds and rounds values into [0, 100]', () => {
    expect(clampDialValue(-12)).toBe(0)
    expect(clampDialValue(128.4)).toBe(100)
    expect(clampDialValue(49.6)).toBe(50)
  })
})
