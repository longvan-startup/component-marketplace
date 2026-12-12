'use client'

import { type KeyboardEvent, useLayoutEffect, useRef } from 'react'
import { type GsapScopeApi, useGsapScope } from '../../lib/gsap'

/* Puts the pill under an option without animating. GSAP keeps its own copy of
   the transform, so it sets it when it is running. */
function place(pill: HTMLElement, x: number, width: number, gsap: GsapScopeApi['gsap'] | null) {
  if (gsap) return void gsap.set(pill, { x, width, scaleY: 1 })
  pill.style.transform = `translateX(${x}px)`
  pill.style.width = `${width}px`
}

export type SegmentOption<T extends string> = { value: T; label: string; count?: number }

/* A row of choices with one glass pill behind the chosen one. When the choice
   changes the pill flows across like a drop of liquid: it stretches toward the
   new option, then settles with a little wobble. Arrow keys move the choice. */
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
  const pillRef = useRef<HTMLSpanElement>(null)
  const gsapRef = useRef<GsapScopeApi['gsap'] | null>(null)
  const placed = useRef(false)

  useGsapScope(rootRef, ({ gsap }) => {
    gsapRef.current = gsap
    return () => {
      gsapRef.current = null
    }
  })

  useLayoutEffect(() => {
    const pill = pillRef.current
    const target = rootRef.current?.querySelector<HTMLElement>(`[data-value="${value}"]`)
    if (!pill || !target) return
    const to = { x: target.offsetLeft, width: target.offsetWidth }
    const gsap = gsapRef.current
    if (!gsap || !placed.current) {
      place(pill, to.x, to.width, gsap)
      placed.current = true
      return
    }
    gsap
      .timeline()
      .to(pill, { scaleY: 0.82, duration: 0.12, ease: 'power2.out' })
      .to(pill, { x: to.x, width: to.width, duration: 0.55, ease: 'elastic.out(1, 0.75)' }, 0)
      .to(pill, { scaleY: 1, duration: 0.45, ease: 'elastic.out(1.2, 0.5)' }, 0.12)
  }, [value])

  // A new language or a resize changes the widths: re-place the pill at once.
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const observer = new ResizeObserver(() => {
      const pill = pillRef.current
      const target = root.querySelector<HTMLElement>('[aria-checked="true"]')
      if (!pill || !target) return
      gsapRef.current?.killTweensOf(pill)
      place(pill, target.offsetLeft, target.offsetWidth, gsapRef.current)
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

  const pad = size === 'sm' ? 'h-8 px-3 text-xs' : 'h-10 px-4 text-sm'
  return (
    <div
      ref={rootRef}
      role="radiogroup"
      aria-label={label}
      onKeyDown={move}
      className="relative inline-flex w-fit items-center rounded-badge border border-border/70 bg-muted/60 p-1 backdrop-blur-md"
    >
      <span
        ref={pillRef}
        aria-hidden="true"
        className="absolute inset-y-1 left-0 rounded-badge border border-border/60 bg-card shadow-[0_6px_18px_-8px_var(--color-primary)]"
      />
      {options.map((option) => {
        const active = option.value === value
        return (
          // biome-ignore lint/a11y/useSemanticElements: a styled segmented control; the radiogroup arrow-key model is implemented here
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            data-value={option.value}
            onClick={() => onChange(option.value)}
            className={`relative inline-flex items-center gap-1.5 whitespace-nowrap rounded-badge font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${pad} ${active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
          >
            {option.label}
            {option.count !== undefined ? (
              <span className="rounded-full bg-muted px-1.5 py-px text-[11px] tabular-nums text-muted-foreground">
                {option.count}
              </span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
