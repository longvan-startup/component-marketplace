'use client'

import { type PointerEvent, useEffect, useRef, useState } from 'react'
import { playTactileClick } from '@/lib/luva/tactile-click'
import { FileStackCard, resolveStackItems } from './file-stack-card'
import { FileStackControls } from './file-stack-controls'
import {
  bringCardToFront,
  computeStackSlot,
  cycleStackOrder,
  type FileStackItem,
  reconcileStackOrder,
} from './file-stack-math'
import { DEFAULT_SPRING_STACK_LABELS, type SpringFileStackLabels } from './spring-stack-labels'
import './spring-file-stack.css'
import './spring-file-stack-theme.css'
import './spring-file-stack-tab.css'
import './spring-file-stack-folder.css'

export type { FileStackItem } from './file-stack-math'

export function SpringFileStack({
  items,
  spread,
  lift,
  stackSpread = 13,
  stackLift = 20,
  autoplayTick,
  theme = 'light',
  bare = false,
  labels,
  onSelectCard,
}: {
  items?: readonly FileStackItem[]
  spread?: number
  lift?: number
  stackSpread?: number
  stackLift?: number
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  labels?: Partial<SpringFileStackLabels>
  onSelectCard?: (id: string) => void
}) {
  const m: SpringFileStackLabels = { ...DEFAULT_SPRING_STACK_LABELS, ...labels }
  const effectiveSpread = spread ?? stackSpread
  const effectiveLift = lift ?? stackLift
  const resolvedItems = resolveStackItems(m, items)
  const availableIds = resolvedItems.map((item) => item.id)
  const itemsById = new Map(resolvedItems.map((item) => [item.id, item]))

  const [order, setOrder] = useState<string[]>(() => availableIds)
  const [hovered, setHovered] = useState(false)
  const [pinnedFan, setPinnedFan] = useState(false)
  const [dragX, setDragX] = useState(0)
  const [dragging, setDragging] = useState(false)
  const audioRef = useRef<AudioContext | null>(null)
  const dragRef = useRef({ active: false, startX: 0, moved: false })

  const activeOrder = reconcileStackOrder(order, availableIds)
  const activeOrderRef = useRef(activeOrder)
  activeOrderRef.current = activeOrder

  const fanned = hovered || pinnedFan

  useEffect(() => {
    if (!autoplayTick) {
      setPinnedFan(false)
      return
    }
    if (autoplayTick % 3 === 1) {
      setPinnedFan(true)
    } else {
      setPinnedFan(false)
      setOrder(cycleStackOrder(activeOrderRef.current, 'next'))
    }
  }, [autoplayTick])

  const onStep = (dir: 'next' | 'prev') => {
    if (activeOrder.length <= 1) return
    const next = cycleStackOrder(activeOrder, dir)
    setOrder(next)
    playTactileClick(audioRef, dir === 'next' ? 'on' : 'off')
    if (next[0] !== undefined) onSelectCard?.(next[0])
  }

  const onCardSelect = (id: string) => {
    if (dragRef.current.moved) {
      dragRef.current.moved = false
      return
    }
    if (activeOrder.length <= 1) {
      playTactileClick(audioRef, 'on')
      onSelectCard?.(id)
      return
    }
    if (activeOrder[0] === id) {
      onStep('next')
      return
    }
    setOrder(bringCardToFront(activeOrder, id))
    playTactileClick(audioRef, 'on')
    onSelectCard?.(id)
  }

  const onTopDown = (e: PointerEvent<HTMLButtonElement>) => {
    dragRef.current = { active: true, startX: e.clientX, moved: false }
    setDragging(true)
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const onTopMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (!dragRef.current.active) return
    const dx = e.clientX - dragRef.current.startX
    if (Math.abs(dx) > 6) dragRef.current.moved = true
    setDragX(Math.max(-130, Math.min(130, dx)))
  }

  const onTopUp = () => {
    if (!dragRef.current.active) return
    dragRef.current.active = false
    setDragging(false)
    if (Math.abs(dragX) > 62) {
      onStep(dragX < 0 ? 'next' : 'prev')
    }
    setDragX(0)
  }

  const deck = (
    <fieldset
      aria-label={m.heading}
      className="sfs-deck-field"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <div className="sfs-deck">
        {activeOrder.map((id, depth) => {
          const item = itemsById.get(id)
          if (!item) return null
          const isTop = depth === 0
          const slot = computeStackSlot(
            depth,
            activeOrder.length,
            fanned,
            effectiveSpread,
            effectiveLift,
            isTop ? dragX : 0,
          )
          return (
            <FileStackCard
              key={id}
              id={item.id}
              tone={item.tone}
              tabLayout={item.layout}
              theme={theme}
              tabLabel={item.tabLabel}
              title={item.title}
              summary={item.summary}
              footer={item.footer}
              tag={item.tag}
              isTop={isTop}
              dragging={isTop && dragging}
              slot={slot}
              onSelect={() => onCardSelect(id)}
              onPointerDown={isTop ? onTopDown : undefined}
              onPointerMove={isTop ? onTopMove : undefined}
              onPointerUp={isTop ? onTopUp : undefined}
            />
          )
        })}
      </div>
    </fieldset>
  )

  if (bare) {
    return (
      <section aria-label={m.stageLabel} data-theme={theme} className="sfs-stage">
        {deck}
      </section>
    )
  }

  return (
    <section aria-label={m.stageLabel} data-theme={theme} className="sfs-stage sfs-tray">
      {deck}
      <FileStackControls
        labels={m}
        pinnedFan={pinnedFan}
        onStep={onStep}
        onToggleFan={() => {
          setPinnedFan((v) => !v)
          playTactileClick(audioRef, 'on')
        }}
      />
    </section>
  )
}
