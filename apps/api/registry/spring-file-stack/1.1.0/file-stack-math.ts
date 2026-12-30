/** Pure physical stack fan geometry and deck ordering helpers for SpringFileStack. */
export type FileCardId = 'spec' | 'receipt' | 'blueprint' | 'archive'

export interface StackTransform {
  x: number
  y: number
  rotate: number
  scale: number
  zIndex: number
}

/**
 * Computes physical position, tilt, and scale for a card at `depth` (0 = front).
 * When `fanned` is true, cards open into an archival fan arc so every tab and title
 * is clearly legible and clickable.
 */
export function computeStackSlot(
  depth: number,
  total: number,
  fanned: boolean,
  spreadDeg: number,
  liftPx: number,
  dragX: number,
): StackTransform {
  const zIndex = total - depth
  if (depth === 0) {
    const dragRot = Math.max(-14, Math.min(14, dragX * 0.08))
    return {
      x: dragX,
      y: fanned ? 6 : 0,
      rotate: dragRot,
      scale: 1,
      zIndex,
    }
  }

  if (fanned) {
    const sign = depth % 2 === 1 ? -1 : 1
    const tier = Math.ceil(depth / 2)
    return {
      x: sign * tier * Math.min(12, spreadDeg * 0.72),
      y: -depth * Math.min(28, liftPx * 1.15),
      rotate: sign * tier * (spreadDeg * 0.34),
      scale: Math.max(0.86, 1 - depth * 0.035),
      zIndex,
    }
  }

  return {
    x: (depth % 2 === 1 ? -1 : 1) * depth * 3.5,
    y: -depth * Math.min(18, liftPx * 0.75),
    rotate: (depth % 2 === 1 ? -1 : 1) * depth * 1.6,
    scale: Math.max(0.84, 1 - depth * 0.045),
    zIndex,
  }
}

/** Brings the clicked card ID cleanly to the front of the stack while preserving relative order. */
export function bringCardToFront(order: readonly FileCardId[], target: FileCardId): FileCardId[] {
  if (order[0] === target) return [...order]
  return [target, ...order.filter((id) => id !== target)]
}

/** Cycles the top card to the back ('next') or pulls the back card to the front ('prev'). */
export function cycleStackOrder(order: readonly FileCardId[], dir: 'next' | 'prev'): FileCardId[] {
  if (order.length <= 1) return [...order]
  if (dir === 'next') {
    const [head, ...rest] = order
    return head ? [...rest, head] : [...order]
  }
  const last = order[order.length - 1]
  return last ? [last, ...order.slice(0, -1)] : [...order]
}
