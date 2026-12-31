import { describe, expect, test } from 'bun:test'
import {
  bringCardToFront,
  computeStackSlot,
  computeTabLayout,
  cycleStackOrder,
  type FileCardId,
  reconcileStackOrder,
  resolveStackTone,
} from './file-stack-math'

const BASE: FileCardId[] = ['spec', 'receipt', 'blueprint', 'archive']

describe('spring-file-stack geometry & order', () => {
  test('fans background cards wider than resting stack while keeping front card centered', () => {
    const restFront = computeStackSlot(0, 4, false, 13, 20, 0)
    const restBack = computeStackSlot(1, 4, false, 13, 20, 0)
    const fannedBack = computeStackSlot(1, 4, true, 13, 20, 0)
    expect(restFront.x).toBe(0)
    expect(restFront.zIndex).toBe(4)
    expect(Math.abs(fannedBack.x)).toBeGreaterThan(Math.abs(restBack.x))
    expect(fannedBack.y).toBeLessThan(restBack.y)
  })

  test('reorders stack cleanly via bringCardToFront and next/prev cycles', () => {
    expect(bringCardToFront(BASE, 'blueprint')).toEqual(['blueprint', 'spec', 'receipt', 'archive'])
    expect(cycleStackOrder(BASE, 'next')).toEqual(['receipt', 'blueprint', 'archive', 'spec'])
    expect(cycleStackOrder(BASE, 'prev')).toEqual(['archive', 'spec', 'receipt', 'blueprint'])
  })

  test('supports arbitrary consumer string IDs, tone cycling, and 1..6 tab layouts', () => {
    expect(resolveStackTone(undefined, 0)).toBe('ivory')
    expect(resolveStackTone(undefined, 1)).toBe('kraft')
    expect(resolveStackTone(undefined, 2)).toBe('slate')
    expect(resolveStackTone(undefined, 3)).toBe('terracotta')
    expect(resolveStackTone(undefined, 4)).toBe('ivory')
    expect(resolveStackTone('slate', 0)).toBe('slate')

    const four = [0, 1, 2, 3].map((i) => computeTabLayout(i, 4))
    expect(four.map((t) => t.left)).toEqual(['0%', '23%', '46%', '69%'])
    expect(four[0]?.showLeftFillet).toBe(false)
    expect(four[3]?.showRightFillet).toBe(false)

    const one = computeTabLayout(0, 1)
    expect(one.left).toBe('0%')
    expect(one.showLeftFillet).toBe(false)
    expect(one.showRightFillet).toBe(true)

    const six = [0, 1, 2, 3, 4, 5].map((i) => computeTabLayout(i, 6))
    expect(six[0]?.left).toBe('0%')
    expect(six[5]?.showRightFillet).toBe(false)

    expect(bringCardToFront(['inv-1', 'inv-2', 'inv-3'], 'inv-3')).toEqual([
      'inv-3',
      'inv-1',
      'inv-2',
    ])
    expect(cycleStackOrder(['inv-1', 'inv-2', 'inv-3'], 'next')).toEqual([
      'inv-2',
      'inv-3',
      'inv-1',
    ])
    expect(reconcileStackOrder(['inv-2', 'old', 'inv-1'], ['inv-1', 'inv-2', 'inv-3'])).toEqual([
      'inv-2',
      'inv-1',
      'inv-3',
    ])
  })
})
