'use client'

import { IconChevronLeft, IconChevronRight } from '@marketplace/web-kit/ui/icons'
/**
 * Edge-mounted previous/next controls for FeaturedCarousel. Sit softly blurred
 * at the left and right edges while idle, then sharpen into elevated frosted
 * glass controls when the pointer approaches that side or keyboard focus enters.
 */
import { useEffect, useRef, useState } from 'react'
import { useMessages } from '../../../i18n/client'

type Edge = 'left' | 'right' | null

function EdgeArrowButton({
  side,
  active,
  disabled,
  label,
  onClick,
  onReveal,
}: {
  side: 'left' | 'right'
  active: boolean
  disabled: boolean
  label: string
  onClick: () => void
  onReveal: (edge: Edge) => void
}) {
  const isLeft = side === 'left'
  const visible = active && !disabled

  return (
    <div
      data-carousel-edge={side}
      className={`pointer-events-none absolute inset-y-0 z-20 flex w-20 items-center sm:w-28 ${
        isLeft ? 'left-0 justify-start pl-2 sm:pl-3' : 'right-0 justify-end pr-2 sm:pr-3'
      }`}
    >
      {/* Soft edge veil fades in behind the arrow so it stays legible over any card */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
          isLeft
            ? 'bg-linear-to-r from-background/75 via-background/30 to-transparent'
            : 'bg-linear-to-l from-background/75 via-background/30 to-transparent'
        } ${visible ? 'opacity-100' : 'opacity-0'}`}
      />

      <button
        type="button"
        data-carousel-arrow={side}
        aria-label={label}
        disabled={disabled}
        onClick={onClick}
        onFocus={() => onReveal(side)}
        onBlur={() => onReveal(null)}
        className={`pointer-events-auto relative inline-flex size-12 items-center justify-center rounded-2xl border backdrop-blur-md transition-all duration-300 ease-out focus-visible:scale-100 focus-visible:opacity-100 focus-visible:blur-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95 disabled:pointer-events-none disabled:opacity-0 [@media(hover:none)]:scale-100 [@media(hover:none)]:opacity-90 [@media(hover:none)]:blur-none ${
          visible
            ? 'scale-100 border-primary/50 bg-card/85 text-foreground opacity-100 blur-none shadow-[0_12px_30px_rgba(0,0,0,0.35),0_0_22px_color-mix(in_srgb,var(--color-violet-500)_28%,transparent)] hover:scale-108 hover:border-primary hover:bg-primary hover:text-primary-foreground'
            : 'scale-90 border-border/50 bg-card/45 text-foreground/75 opacity-30 blur-[2.5px]'
        }`}
      >
        {isLeft ? <IconChevronLeft /> : <IconChevronRight />}
      </button>
    </div>
  )
}

export function CarouselArrows({
  atStart,
  atEnd,
  onStep,
}: {
  atStart: boolean
  atEnd: boolean
  onStep: (direction: 1 | -1) => void
}) {
  const m = useMessages().home
  const anchorRef = useRef<HTMLDivElement>(null)
  const [edge, setEdge] = useState<Edge>(null)

  useEffect(() => {
    const container = anchorRef.current?.parentElement
    if (!container) return

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      const rect = container.getBoundingClientRect()
      const zone = Math.max(120, rect.width * 0.17)
      const x = event.clientX - rect.left
      if (x <= zone) setEdge('left')
      else if (rect.width - x <= zone) setEdge('right')
      else setEdge(null)
    }

    const onLeave = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      setEdge(null)
    }

    container.addEventListener('pointermove', onMove)
    container.addEventListener('pointerleave', onLeave)
    return () => {
      container.removeEventListener('pointermove', onMove)
      container.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return (
    <div ref={anchorRef} className="pointer-events-none absolute inset-0 z-20">
      <EdgeArrowButton
        side="left"
        active={edge === 'left'}
        disabled={atStart}
        label={m.previous}
        onClick={() => onStep(-1)}
        onReveal={setEdge}
      />
      <EdgeArrowButton
        side="right"
        active={edge === 'right'}
        disabled={atEnd}
        label={m.next}
        onClick={() => onStep(1)}
        onReveal={setEdge}
      />
    </div>
  )
}
