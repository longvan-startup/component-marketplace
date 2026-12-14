import { describe, expect, test } from 'bun:test'
import {
  bringCardToFront,
  computeStackSlot,
  cycleStackOrder,
  type FileCardId,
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
})
