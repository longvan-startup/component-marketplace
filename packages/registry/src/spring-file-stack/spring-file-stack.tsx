'use client'

/**
 * Spring File Stack — Tactile editorial dossier stack with hover fan arc,
 * horizontal drag-to-flick cycling, click-to-front spring lift, and subtle clicks.
 */
import { type PointerEvent, useEffect, useRef, useState } from 'react'
import { playTactileClick } from '../_shared/tactile-click'
import { cardCopyFor, FileStackCard } from './file-stack-card'
import {
  bringCardToFront,
  computeStackSlot,
  cycleStackOrder,
  type FileCardId,
} from './file-stack-math'
import { DEFAULT_SPRING_STACK_LABELS, type SpringFileStackLabels } from './spring-stack-labels'

const INITIAL_ORDER: FileCardId[] = ['spec', 'receipt', 'blueprint', 'archive']

export function SpringFileStack({
  spread,
  lift,
  stackSpread = 13,
  stackLift = 20,
  autoplayTick,
  theme = 'dark',
  bare = false,
  labels,
}: {
  spread?: number
  lift?: number
  stackSpread?: number
  stackLift?: number
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  labels?: Partial<SpringFileStackLabels>
}) {
  const m: SpringFileStackLabels = { ...DEFAULT_SPRING_STACK_LABELS, ...labels }
  const isLight = theme === 'light'
  const effectiveSpread = spread ?? stackSpread
  const effectiveLift = lift ?? stackLift

  const [order, setOrder] = useState<FileCardId[]>(INITIAL_ORDER)
  const [hovered, setHovered] = useState(false)
  const [pinnedFan, setPinnedFan] = useState(false)
  const [soundOn, setSoundOn] = useState(true)
  const [dragX, setDragX] = useState(0)
  const [dragging, setDragging] = useState(false)
  const audioRef = useRef<AudioContext | null>(null)
  const dragRef = useRef({ active: false, startX: 0, moved: false })

  const fanned = hovered || pinnedFan

  const tickSfx = (kind: 'on' | 'off' = 'on') => {
    if (soundOn) playTactileClick(audioRef, kind)
  }

  useEffect(() => {
    if (!autoplayTick) {
      setPinnedFan(false)
      return
    }
    if (autoplayTick % 3 === 1) {
      setPinnedFan(true)
    } else {
      setPinnedFan(false)
      setOrder((prev) => cycleStackOrder(prev, 'next'))
    }
  }, [autoplayTick])

  const onStep = (dir: 'next' | 'prev') => {
    setOrder((prev) => cycleStackOrder(prev, dir))
    tickSfx(dir === 'next' ? 'on' : 'off')
  }

  const onCardSelect = (id: FileCardId) => {
    if (dragRef.current.moved) {
      dragRef.current.moved = false
      return
    }
    if (order[0] === id) {
      onStep('next')
      return
    }
    setOrder((prev) => bringCardToFront(prev, id))
    tickSfx('on')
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

  const activeIdx = INITIAL_ORDER.indexOf(order[0] ?? 'spec') + 1

  const pill = (active: boolean) =>
    `inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 font-mono text-[11px] font-medium transition-colors ${
      active
        ? isLight
          ? 'border-[#18181b] bg-[#18181b] text-white'
          : 'border-white bg-white text-[#101116]'
        : isLight
          ? 'border-black/12 bg-black/[0.04] text-[#4b505d] hover:bg-black/[0.08] hover:text-[#18181b]'
          : 'border-white/14 bg-white/[0.04] text-[#b4b9c8] hover:bg-white/[0.1] hover:text-white'
    }`

  const deck = (
    <fieldset
      aria-label={m.heading}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      className="w-full max-w-[238px] border-0 p-0 pt-5 sm:max-w-[332px]"
    >
      <div className="relative h-[288px] w-full">
        {order.map((id, depth) => {
          const isTop = depth === 0
          const copy = cardCopyFor(m, id)
          const slot = computeStackSlot(
            depth,
            order.length,
            fanned,
            effectiveSpread,
            effectiveLift,
            isTop ? dragX : 0,
          )
          return (
            <FileStackCard
              key={id}
              id={id}
              theme={theme}
              tabLabel={copy.tab}
              title={copy.title}
              summary={copy.body}
              footer={copy.foot}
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
      <section aria-label={m.stageLabel} className="flex w-full select-none justify-center">
        {deck}
      </section>
    )
  }

  return (
    <section
      aria-label={m.stageLabel}
      className={`flex w-full select-none flex-col items-center gap-5 overflow-x-clip rounded-[22px] border px-3.5 py-5 transition-colors duration-200 sm:px-6 sm:py-6 ${
        isLight
          ? 'border-black/10 bg-[#faf9f5] text-[#18181b] shadow-[0_20px_48px_rgba(24,24,27,0.1)]'
          : 'border-white/10 bg-[#101117] text-[#f4f4f6] shadow-[0_20px_48px_rgba(0,0,0,0.48)]'
      }`}
    >
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <p
          className={`font-mono text-[10.5px] tracking-[0.14em] ${
            isLight ? 'text-[#6c707e]' : 'text-[#848a9c]'
          }`}
        >
          {m.heading} · 0{activeIdx}/0{order.length}
        </p>
        <button
          type="button"
          aria-pressed={soundOn}
          onClick={() => setSoundOn((s) => !s)}
          className={pill(false)}
        >
          {soundOn ? m.soundOn : m.soundOff}
        </button>
      </div>

      {deck}

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          data-stack-prev=""
          onClick={() => onStep('prev')}
          className={pill(false)}
        >
          <svg
            viewBox="0 0 16 16"
            className="size-3 shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M10 3.5 5.5 8 10 12.5" />
          </svg>
          <span>{m.prev}</span>
        </button>
        <button
          type="button"
          data-stack-fan=""
          aria-pressed={pinnedFan}
          onClick={() => {
            setPinnedFan((v) => !v)
            tickSfx('on')
          }}
          className={pill(pinnedFan)}
        >
          {pinnedFan ? m.collapse : m.fanOut}
        </button>
        <button
          type="button"
          data-stack-next=""
          onClick={() => onStep('next')}
          className={pill(false)}
        >
          <span>{m.next}</span>
          <svg
            viewBox="0 0 16 16"
            className="size-3 shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M6 3.5 10.5 8 6 12.5" />
          </svg>
        </button>
      </div>

      <p
        className={`text-center font-mono text-[11px] ${isLight ? 'text-[#6c707e]' : 'text-[#7c8192]'}`}
      >
        {m.hint}
      </p>
    </section>
  )
}
