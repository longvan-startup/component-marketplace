'use client'

import { tweenTo } from '@marketplace/web-kit/lib/gsap'
/**
 * Heart favorite toggle shared by GalleryCard and DemoBench. Persists saved
 * component slugs via `useFavorites()` and plays a crisp spring pop on save.
 */
import { type MouseEvent, useRef } from 'react'
import { useFavorites } from '../../features/catalog/use-favorites'
import { useMessages } from '../../i18n/client'

export function FavoriteButton({
  slug,
  name,
  variant = 'card',
}: {
  slug: string
  name: string
  variant?: 'card' | 'bench'
}) {
  const m = useMessages().catalog
  const { isFavorite, toggleFavorite } = useFavorites()
  const iconRef = useRef<SVGSVGElement>(null)
  const saved = isFavorite(slug)
  const label = saved ? m.unsaveComponent(name) : m.saveComponent(name)

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation()
    const nowSaved = toggleFavorite(slug)
    const icon = iconRef.current
    if (!icon) return
    tweenTo(icon, {
      scale: nowSaved ? 1.32 : 0.85,
      duration: 0.14,
      ease: 'power2.out',
      onComplete: () => {
        tweenTo(icon, { scale: 1, duration: 0.32, ease: 'back.out(2.6)' })
      },
    })
  }

  const heart = (
    <svg
      ref={iconRef}
      viewBox="0 0 24 24"
      fill={saved ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={variant === 'card' ? 'size-3.5 shrink-0' : 'size-4 shrink-0'}
    >
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    </svg>
  )

  if (variant === 'bench') {
    return (
      <button
        type="button"
        data-favorite-toggle={slug}
        aria-pressed={saved}
        aria-label={label}
        title={label}
        onClick={handleClick}
        className={`inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-badge border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96] sm:h-10 sm:text-sm ${
          saved
            ? 'border-foreground bg-foreground text-background hover:opacity-90'
            : 'border-border bg-card text-foreground hover:border-foreground/30 hover:bg-muted'
        }`}
      >
        {heart}
        <span className="hidden sm:inline">{saved ? m.savedLabel : m.saveLabel}</span>
      </button>
    )
  }

  return (
    <button
      type="button"
      data-favorite-toggle={slug}
      aria-pressed={saved}
      aria-label={label}
      title={label}
      onClick={handleClick}
      className={`pointer-events-auto relative z-30 grid size-7 shrink-0 cursor-pointer place-items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-90 ${
        saved
          ? 'border-rose-400/70 bg-rose-500/90 text-white shadow-[0_4px_14px_rgba(244,63,94,0.45)] hover:bg-rose-500'
          : 'border-white/20 bg-zinc-950/80 text-white/85 hover:border-rose-400/60 hover:bg-zinc-900 hover:text-rose-300'
      }`}
    >
      {heart}
    </button>
  )
}
