'use client'

/**
 * Floating macOS-inspired magnetic filmstrip dock below the 3D spatial arc.
 * Miniature live stage tiles magnify along a Gaussian wave under the pointer
 * and orbit the 3D ring directly to any chosen component.
 */
import { useState } from 'react'
import type { CatalogItem } from '../../../../features/catalog/catalog-source'
import type { DemoManifest } from '../../../../features/demo/demo-manifest'
import { useMessages } from '../../../../i18n/client'
import { FeaturedCardStage } from '../featured-card-stage'
import { dockWaveScale } from './featured-arc-math'

export function FeaturedDock({
  items,
  demos,
  activeIndex,
  onSelect,
  onStep,
}: {
  items: readonly CatalogItem[]
  demos: readonly (DemoManifest | null)[]
  activeIndex: number
  onSelect: (index: number) => void
  onStep: (delta: 1 | -1) => void
}) {
  const m = useMessages()
  const [hoverIdx, setHoverIdx] = useState<number | null>(null)

  return (
    <div className="flex justify-center">
      <div className="flex max-w-full items-center gap-1.5 sm:gap-3">
        <button
          type="button"
          aria-label={m.home.previous}
          onClick={() => onStep(-1)}
          className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full border border-border bg-card/95 text-foreground shadow-xs backdrop-blur-md transition-[border-color,color,transform] duration-150 hover:border-primary/50 hover:text-primary active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:size-9"
        >
          <svg
            aria-hidden="true"
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
          >
            <path d="m15 18-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        {/* Gaussian wave glass dock */}
        <div
          role="tablist"
          aria-label={m.home.featuredRailLabel}
          onPointerLeave={() => setHoverIdx(null)}
          className="flex items-end gap-1 rounded-full border border-border bg-card/95 px-2 py-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.12)] backdrop-blur-xl sm:gap-2 sm:px-3.5 sm:py-2"
        >
          {items.map((item, idx) => {
            const active = idx === activeIndex
            const wave = dockWaveScale(idx, hoverIdx)
            const liftPx = hoverIdx === null ? (active ? -3 : 0) : -Math.round((wave - 1) * 26)
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={item.name}
                data-featured-tab={item.slug}
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') setHoverIdx(idx)
                }}
                onClick={() => onSelect(idx)}
                style={{
                  transform: `translateY(${liftPx}px) scale(${wave.toFixed(3)})`,
                  transition: 'transform 220ms cubic-bezier(0.23, 1, 0.32, 1)',
                }}
                className={`group relative size-7 shrink-0 cursor-pointer overflow-hidden rounded-lg border bg-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-10 sm:w-14 sm:rounded-[10px] ${
                  active
                    ? 'border-primary ring-2 ring-primary/35'
                    : 'border-border/80 opacity-75 hover:opacity-100'
                }`}
              >
                <span className="pointer-events-none absolute left-1/2 top-1/2 h-[176px] w-[224px] -translate-x-1/2 -translate-y-1/2 scale-[0.19] sm:scale-[0.26]">
                  <FeaturedCardStage item={item} demo={demos[idx] ?? null} />
                </span>
                {active ? (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-1 bottom-0.5 h-[2px] rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)] sm:inset-x-1.5"
                  />
                ) : null}
              </button>
            )
          })}
        </div>

        <button
          type="button"
          aria-label={m.home.next}
          onClick={() => onStep(1)}
          className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full border border-border bg-card/95 text-foreground shadow-xs backdrop-blur-md transition-[border-color,color,transform] duration-150 hover:border-primary/50 hover:text-primary active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:size-9"
        >
          <svg
            aria-hidden="true"
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
          >
            <path d="m9 18 6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  )
}
