/** Pure physical stack fan geometry and deck ordering helpers for SpringFileStack. */
export type FileCardId = 'spec' | 'receipt' | 'blueprint' | 'archive'

export const FILE_STACK_TONES = ['ivory', 'kraft', 'slate', 'terracotta'] as const
export type FileStackTone = (typeof FILE_STACK_TONES)[number]

export interface FileStackItem {
  id: string
  tabLabel: string
  title: string
  summary: string
  meta: string
  badge?: string
  tone?: FileStackTone
}

export interface StackTransform {
  x: number
  y: number
  rotate: number
  scale: number
  zIndex: number
}

export interface TabLayout {
  left: string
  width: string
  jacketTl: string
  jacketTr: string
  showLeftFillet: boolean
  showRightFillet: boolean
}

export const DEFAULT_CARD_TONES: Record<FileCardId, FileStackTone> = {
  spec: 'ivory',
  receipt: 'kraft',
  blueprint: 'slate',
  archive: 'terracotta',
}

export const TONE_TO_CARD_KEY: Record<FileStackTone, FileCardId> = {
  ivory: 'spec',
  kraft: 'receipt',
  slate: 'blueprint',
  terracotta: 'archive',
}

/** Resolves a card tone, cycling across the archival palette when omitted. */
export function resolveStackTone(tone: FileStackTone | undefined, index: number): FileStackTone {
  if (tone) return tone
  const normalized =
    ((index % FILE_STACK_TONES.length) + FILE_STACK_TONES.length) % FILE_STACK_TONES.length
  return FILE_STACK_TONES[normalized] ?? 'ivory'
}

/** Computes staggered die-cut tab offset, width, shoulder radii, and fillet visibility for 1..N cards. */
export function computeTabLayout(index: number, total: number): TabLayout {
  if (total <= 1) {
    return {
      left: '0%',
      width: '36%',
      jacketTl: '0px',
      jacketTr: '9px',
      showLeftFillet: false,
      showRightFillet: true,
    }
  }
  const widthPct =
    total === 2
      ? 38
      : total === 3
        ? 34
        : total === 4
          ? 31
          : Math.max(16, Math.round((100 / total) * 1.24 * 10) / 10)
  const maxLeft = 100 - widthPct
  const leftPct = Math.round(((index * maxLeft) / (total - 1)) * 10) / 10
  const isFirst = index === 0
  const isLast = index === total - 1
  return {
    left: `${leftPct}%`,
    width: `${widthPct}%`,
    jacketTl: isFirst ? '0px' : '9px',
    jacketTr: isLast ? '0px' : '9px',
    showLeftFillet: !isFirst,
    showRightFillet: !isLast,
  }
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
export function bringCardToFront<T extends string = FileCardId>(
  order: readonly T[],
  target: T,
): T[] {
  if (order[0] === target) return [...order]
  return [target, ...order.filter((id) => id !== target)]
}

/** Cycles the top card to the back ('next') or pulls the back card to the front ('prev'). */
export function cycleStackOrder<T extends string = FileCardId>(
  order: readonly T[],
  dir: 'next' | 'prev',
): T[] {
  if (order.length <= 1) return [...order]
  if (dir === 'next') {
    const [head, ...rest] = order
    return head !== undefined ? [...rest, head] : [...order]
  }
  const last = order[order.length - 1]
  return last !== undefined ? [last, ...order.slice(0, -1)] : [...order]
}

/** Preserves user-reordered positions while dropping removed IDs and appending newly added ones. */
export function reconcileStackOrder(
  order: readonly string[],
  availableIds: readonly string[],
): string[] {
  const availableSet = new Set(availableIds)
  const kept = order.filter((id) => availableSet.has(id))
  const keptSet = new Set(kept)
  const added = availableIds.filter((id) => !keptSet.has(id))
  return [...kept, ...added]
}
