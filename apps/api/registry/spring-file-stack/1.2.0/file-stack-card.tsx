'use client'

import type { CSSProperties, PointerEvent } from 'react'
import {
  DEFAULT_CARD_TONES,
  type FileStackTone,
  type StackTransform,
  type TabLayout,
  TONE_TO_CARD_KEY,
} from './file-stack-math'

export { cardCopyFor, type ResolvedStackCard, resolveStackItems } from './file-stack-items'

const DEFAULT_TONE_LOOKUP: Record<string, FileStackTone> = DEFAULT_CARD_TONES

interface FolderStyle extends CSSProperties {
  '--sfs-tab-left'?: string
  '--sfs-tab-width'?: string
  '--sfs-jacket-tl'?: string
  '--sfs-jacket-tr'?: string
}

function ShoulderFillet({ side }: { side: 'left' | 'right' }) {
  const isLeft = side === 'left'
  return (
    <svg
      viewBox="0 0 9 9"
      aria-hidden="true"
      className={isLeft ? 'sfs-fillet sfs-fillet-left' : 'sfs-fillet sfs-fillet-right'}
    >
      <path
        className="sfs-fillet-fill"
        d={
          isLeft
            ? 'M9 0 L8 0 C8 5 4.5 8.5 0 8.5 L0 9 L9 9 Z'
            : 'M0 0 L1 0 C1 5 4.5 8.5 9 8.5 L9 9 L0 9 Z'
        }
      />
      <path
        className="sfs-fillet-stroke"
        d={isLeft ? 'M8.5 0 C8.5 4.8 4.8 8.5 0 8.5' : 'M0.5 0 C0.5 4.8 4.2 8.5 9 8.5'}
      />
    </svg>
  )
}

export function FileStackCard({
  id,
  tone,
  tabLayout,
  tabLabel,
  title,
  summary,
  footer,
  tag,
  isTop,
  dragging,
  slot,
  onSelect,
  onPointerDown,
  onPointerMove,
  onPointerUp,
}: {
  id: string
  tone?: FileStackTone
  tabLayout?: TabLayout
  theme?: 'dark' | 'light'
  tabLabel: string
  title: string
  summary: string
  footer: string
  tag?: string
  isTop: boolean
  dragging: boolean
  slot: StackTransform
  onSelect: () => void
  onPointerDown?: (e: PointerEvent<HTMLButtonElement>) => void
  onPointerMove?: (e: PointerEvent<HTMLButtonElement>) => void
  onPointerUp?: (e: PointerEvent<HTMLButtonElement>) => void
}) {
  const resolvedTone = tone ?? DEFAULT_TONE_LOOKUP[id] ?? 'ivory'
  const cardKey = TONE_TO_CARD_KEY[resolvedTone]
  const showLeftFillet = tabLayout ? tabLayout.showLeftFillet : id !== 'spec'
  const showRightFillet = tabLayout ? tabLayout.showRightFillet : id !== 'archive'
  const style: FolderStyle = {
    zIndex: slot.zIndex,
    transform: `translate3d(${slot.x.toFixed(1)}px, ${slot.y.toFixed(1)}px, 0) rotate(${slot.rotate.toFixed(2)}deg) scale(${slot.scale.toFixed(3)})`,
    ...(tabLayout
      ? {
          '--sfs-tab-left': tabLayout.left,
          '--sfs-tab-width': tabLayout.width,
          '--sfs-jacket-tl': tabLayout.jacketTl,
          '--sfs-jacket-tr': tabLayout.jacketTr,
        }
      : {}),
  }

  return (
    <button
      type="button"
      data-stack-card={id}
      data-card={cardKey}
      data-tone={resolvedTone}
      data-top={isTop}
      data-dragging={dragging}
      aria-pressed={isTop}
      onClick={onSelect}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className="sfs-folder"
      style={style}
    >
      <span className="sfs-sheet" aria-hidden="true" />
      <span className="sfs-tab">
        {showLeftFillet && <ShoulderFillet side="left" />}
        <span className="sfs-tab-label">{tabLabel}</span>
        {showRightFillet && <ShoulderFillet side="right" />}
      </span>
      <span className="sfs-jacket">
        <span className="sfs-crease" aria-hidden="true" />
        <span className="sfs-content">
          <span className="sfs-header">
            <span className="sfs-title">{title}</span>
            {tag && <span className="sfs-tag">{tag}</span>}
          </span>
          <span className="sfs-body">{summary}</span>
        </span>
        <span className="sfs-footer">
          <span className="sfs-date">{footer}</span>
          <span className="sfs-status-dot" aria-hidden="true" />
        </span>
      </span>
    </button>
  )
}
