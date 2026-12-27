'use client'

import { tweenTo } from '@marketplace/web-kit/lib/gsap'
import { buttonClasses } from '@marketplace/web-kit/ui/button'
import { IconClose } from '@marketplace/web-kit/ui/icons'
/**
 * Clean editorial header for /components. Shows live synchronized result count
 * alongside the heading, a removable search chip, and a standalone personal
 * Saved collection toggle kept cleanly separate from pricing tier filters.
 */
import { useRef } from 'react'
import { useMessages } from '../../../i18n/client'

/** The dashed box shown instead of the grid: catalog unavailable or no match. */
export function CatalogNotice({
  message,
  action,
  onAction,
}: {
  message: string
  action: string
  onAction: () => void
}) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-[24px] border border-dashed border-border bg-card p-10 text-center">
      <p className="text-sm text-muted-foreground">{message}</p>
      <button
        type="button"
        onClick={onAction}
        className={buttonClasses({ variant: 'secondary', size: 'sm' })}
      >
        {action}
      </button>
    </div>
  )
}

export function CatalogHeader({
  total,
  page,
  query,
  savedOnly = false,
  savedCount = 0,
  onToggleSaved,
  onClear,
}: {
  total: number
  page: number
  query: string
  savedOnly?: boolean
  savedCount?: number
  onToggleSaved?: () => void
  onClear: () => void
}) {
  const m = useMessages().catalog
  const activeQuery = query.trim() || undefined
  const heartRef = useRef<SVGSVGElement>(null)
  const ringRef = useRef<HTMLSpanElement>(null)

  const handleToggleSaved = () => {
    if (!onToggleSaved) return
    const nextOn = !savedOnly
    onToggleSaved()
    if (heartRef.current) {
      tweenTo(heartRef.current, {
        scale: nextOn ? 1.32 : 0.84,
        rotation: nextOn ? -10 : 0,
        duration: 0.14,
        ease: 'power2.out',
        onComplete: () => {
          if (heartRef.current) {
            tweenTo(heartRef.current, {
              scale: 1,
              rotation: 0,
              duration: 0.36,
              ease: 'back.out(2.8)',
            })
          }
        },
      })
    }
    if (nextOn && ringRef.current) {
      tweenTo(ringRef.current, { scale: 0.65, opacity: 0.75, duration: 0 })
      tweenTo(ringRef.current, { scale: 1.85, opacity: 0, duration: 0.42, ease: 'power2.out' })
    }
  }

  return (
    <header className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3.5">
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {m.title}
          </h1>
          <span aria-hidden="true" className="hidden h-6 w-px bg-border sm:block" />
          <span
            data-catalog-count=""
            className="whitespace-nowrap text-sm font-medium tabular-nums text-foreground/80 sm:text-base"
          >
            {m.summary(total, activeQuery, page)}
          </span>
          {activeQuery ? (
            <button
              type="button"
              data-clear-query=""
              onClick={onClear}
              aria-label={m.clearSearch}
              className="inline-flex h-7 items-center gap-1.5 rounded-badge border border-border bg-card px-2.5 text-xs font-medium text-foreground transition-colors hover:border-primary/60 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="max-w-[160px] truncate">“{activeQuery}”</span>
              <IconClose />
            </button>
          ) : null}
        </div>
        <p className="text-sm leading-6 text-muted-foreground sm:text-base">{m.metaDescription}</p>
      </div>

      {onToggleSaved ? (
        <button
          type="button"
          data-saved-filter=""
          aria-pressed={savedOnly}
          onClick={handleToggleSaved}
          className={`group relative inline-flex h-10 w-fit shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl border px-3.5 text-sm font-medium transition-[background-color,border-color,color,transform,box-shadow] duration-200 hover:-translate-y-0.5 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            savedOnly
              ? 'border-foreground bg-foreground text-background shadow-[0_10px_24px_-12px_rgba(0,0,0,0.45)]'
              : 'border-border bg-card text-foreground hover:border-foreground/30 hover:shadow-xs'
          }`}
        >
          <span className="relative grid size-4 place-items-center">
            <span
              ref={ringRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full border border-rose-500 opacity-0"
            />
            <svg
              ref={heartRef}
              viewBox="0 0 24 24"
              fill={savedOnly || savedCount > 0 ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className={`size-4 shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                savedOnly || savedCount > 0 ? 'text-rose-500' : 'text-muted-foreground'
              }`}
            >
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
            </svg>
          </span>
          <span>{m.tierSaved}</span>
          {savedCount > 0 ? (
            <>
              <span
                aria-hidden="true"
                className={`h-3.5 w-px ${savedOnly ? 'bg-background/25' : 'bg-border'}`}
              />
              <span
                className={`font-mono text-xs tabular-nums ${
                  savedOnly ? 'text-background/85' : 'text-muted-foreground'
                }`}
              >
                {savedCount}
              </span>
            </>
          ) : null}
        </button>
      ) : null}
    </header>
  )
}
