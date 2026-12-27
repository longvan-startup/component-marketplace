'use client'

import { type GsapScopeApi, useGsapScope } from '@marketplace/web-kit/lib/gsap'
import { type KeyboardEvent, useLayoutEffect, useRef } from 'react'

function place(plate: HTMLElement, x: number, width: number, gsap: GsapScopeApi['gsap'] | null) {
  if (gsap) return void gsap.set(plate, { x, width })
  plate.style.transform = `translateX(${x}px)`
  plate.style.width = `${width}px`
}

export type SegmentOption<T extends string> = { value: T; label: string; count?: number }

/* Architectural segmented rail: a recessed track with a sharp solid plate that
   slides crisply to the active choice without elastic overshoot. Arrow keys
   move between options. */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  size = 'md',
}: {
  label: string
  options: SegmentOption<T>[]
  value: T
  onChange: (value: T) => void
  size?: 'sm' | 'md'
}) {
  const rootRef = useRef<HTMLDivElement>(null)
  const plateRef = useRef<HTMLSpanElement>(null)
  const gsapRef = useRef<GsapScopeApi['gsap'] | null>(null)
  const placed = useRef(false)

  useGsapScope(rootRef, ({ gsap }) => {
    gsapRef.current = gsap
    return () => {
      gsapRef.current = null
    }
  })

  useLayoutEffect(() => {
    const plate = plateRef.current
    const target = rootRef.current?.querySelector<HTMLElement>(`[data-value="${value}"]`)
    if (!plate || !target) return
    const to = { x: target.offsetLeft, width: target.offsetWidth }
    const gsap = gsapRef.current
    if (!gsap || !placed.current) {
      place(plate, to.x, to.width, gsap)
      placed.current = true
      return
    }
    gsap.to(plate, { x: to.x, width: to.width, duration: 0.22, ease: 'power3.out' })
  }, [value])

  // Re-align immediately when a locale change or viewport resize alters widths.
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const observer = new ResizeObserver(() => {
      const plate = plateRef.current
      const target = root.querySelector<HTMLElement>('[aria-checked="true"]')
      if (!plate || !target) return
      gsapRef.current?.killTweensOf(plate)
      place(plate, target.offsetLeft, target.offsetWidth, gsapRef.current)
    })
    observer.observe(root)
    return () => observer.disconnect()
  }, [])

  const move = (event: KeyboardEvent) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    if (!step) return
    event.preventDefault()
    const at = options.findIndex((option) => option.value === value)
    const next = options[(at + step + options.length) % options.length]
    if (!next) return
    onChange(next.value)
    rootRef.current?.querySelector<HTMLElement>(`[data-value="${next.value}"]`)?.focus()
  }

  const pad = size === 'sm' ? 'h-8 px-2.5 text-xs' : 'h-9 px-2.5 text-xs sm:px-3.5 sm:text-sm'
  return (
    <div
      ref={rootRef}
      role="radiogroup"
      aria-label={label}
      onKeyDown={move}
      className="relative inline-flex w-fit max-w-full items-center rounded-md border border-border bg-muted p-0.5"
    >
      <span
        ref={plateRef}
        aria-hidden="true"
        className="absolute inset-y-0.5 left-0 rounded-[4px] border border-border/80 bg-card shadow-2xs [[data-theme=dark]_&]:border-foreground/15 [[data-theme=dark]_&]:bg-muted-pressed"
      />
      {options.map((option) => {
        const active = option.value === value
        return (
          // biome-ignore lint/a11y/useSemanticElements: styled segmented control with radiogroup arrow-key model
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            data-value={option.value}
            onClick={() => onChange(option.value)}
            className={`relative inline-flex items-center gap-1.5 whitespace-nowrap rounded-[4px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${pad} ${active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
          >
            {option.label}
            {option.count !== undefined ? (
              <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                {option.count}
              </span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
