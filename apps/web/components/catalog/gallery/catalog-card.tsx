'use client'

import { TIER_LABEL } from '@marketplace/web-kit/catalog/labels'
/**
 * Uniform full-bleed VIP Studio Gallery Card for /components. Uses solid
 * translucent overlays (avoiding expensive per-badge backdrop-blur compositing
 * layers), narrow GPU transitions, cursor spotlight, and lazy DemoBench popup.
 */
import { lazy, type PointerEvent, type RefObject, Suspense, useRef } from 'react'
import type { ApiMode, CatalogItem } from '../../../features/catalog/catalog-source'
import type { DemoManifest } from '../../../features/demo/demo-manifest'
import { useMessages } from '../../../i18n/client'
import { FavoriteButton } from '../favorite-button'
import { CatalogStage } from './catalog-stage'

const DemoBench = lazy(() =>
  import('../demo/demo-bench').then((mod) => ({ default: mod.DemoBench })),
)

type BenchProps = {
  item: CatalogItem
  demo: DemoManifest | null
  sourceMode: ApiMode
}

/** The lazy popup for one component. It grows out of `originRef`; without
 * one (a shared link to a card the filters hide) it opens in place. */
export function CardBench({
  originRef,
  onSelectTag,
  onClose,
  ...props
}: BenchProps & {
  originRef?: RefObject<HTMLElement | null>
  onSelectTag?: (tag: string) => void
  onClose: () => void
}) {
  const noOrigin = useRef<HTMLElement>(null)
  return (
    <Suspense fallback={null}>
      <DemoBench
        {...props}
        originRef={originRef ?? noOrigin}
        onSelectTag={onSelectTag}
        onClose={onClose}
      />
    </Suspense>
  )
}

/** One gallery card. The grid owns which popup is open, so it can mirror it
 * in the URL (`?open=<slug>`). */
export function GalleryCard({
  item,
  demo,
  sourceMode,
  open,
  activeTag,
  onSelectTag,
  onOpen,
  onClose,
}: BenchProps & {
  open: boolean
  activeTag?: string
  onSelectTag?: (tag: string) => void
  onOpen: () => void
  onClose: () => void
}) {
  const m = useMessages()
  const openerRef = useRef<HTMLButtonElement>(null)
  const cardRef = useRef<HTMLElement>(null)
  const summary = m.catalog.componentCopy[item.slug]?.summary ?? item.summary
  const isPro = item.accessTier === 'pro'

  const closeBench = () => {
    onClose()
    requestAnimationFrame(() => openerRef.current?.focus())
  }

  const onMove = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === 'touch' || !cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    cardRef.current.style.setProperty('--mx', `${event.clientX - rect.left}px`)
    cardRef.current.style.setProperty('--my', `${event.clientY - rect.top}px`)
  }

  return (
    <article
      ref={cardRef}
      data-gallery-card=""
      onPointerMove={onMove}
      className="group relative flex min-h-[340px] flex-col justify-end overflow-hidden rounded-[24px] border border-border/80 bg-zinc-950 shadow-[0_14px_30px_-16px_rgba(0,0,0,0.45)] transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-1 hover:border-primary/60 hover:shadow-[0_20px_44px_-14px_color-mix(in_srgb,var(--color-violet-600)_32%,transparent)]"
    >
      <CatalogStage item={item} inset="overlay" />

      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-200 group-hover:opacity-100 [background:radial-gradient(260px_circle_at_var(--mx,50%)_var(--my,50%),rgba(167,139,250,0.22),transparent_70%)]"
      />

      <div className="pointer-events-none absolute inset-x-3.5 top-3.5 z-30 flex items-center justify-between gap-2">
        <span className="inline-flex h-6 min-w-0 items-center rounded-badge border border-white/15 bg-zinc-950/80 px-2.5 text-[11px] font-medium text-white/95">
          <span className="truncate">{m.catalog.categories[item.category]}</span>
        </span>
        <div className="flex shrink-0 items-center gap-1.5">
          {item.isPublished ? null : (
            <span className="inline-flex h-6 items-center whitespace-nowrap rounded-badge border border-white/20 bg-zinc-950/88 px-2.5 text-[11px] font-medium text-zinc-200">
              {m.catalog.status.draft}
            </span>
          )}
          {item.isDeprecated ? (
            <span className="inline-flex h-6 items-center whitespace-nowrap rounded-badge border border-red-400/50 bg-red-950/92 px-2.5 text-[11px] font-medium text-red-300">
              {m.deprecation.badge}
            </span>
          ) : null}
          {item.accessTier ? (
            <span
              className={`inline-flex h-6 items-center whitespace-nowrap rounded-badge border px-2.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                isPro
                  ? 'border-violet-300/60 bg-violet-600/95 text-white'
                  : 'border-emerald-400/50 bg-emerald-950/92 text-emerald-300'
              }`}
            >
              {TIER_LABEL[item.accessTier]}
            </span>
          ) : null}
          <FavoriteButton slug={item.slug} name={item.name} variant="card" />
        </div>
      </div>

      <div className="pointer-events-none relative z-10 mt-auto bg-linear-to-t from-zinc-950 via-zinc-950/92 to-transparent px-4 pb-4 pt-14">
        <div className="flex items-center justify-between gap-2">
          <h2 className="truncate text-base font-semibold tracking-tight text-white">
            {item.name}
          </h2>
          <span className="shrink-0 rounded-md border border-white/15 bg-zinc-900/90 px-1.5 py-0.5 font-mono text-[10px] text-zinc-200">
            v{item.latestVersion}
          </span>
        </div>

        <p className="mt-1 truncate text-xs leading-5 text-zinc-300/90">{summary}</p>

        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5 overflow-hidden font-mono text-[11px] text-zinc-400">
            <span className="shrink-0">@{item.author}</span>
            {item.tags.length > 0 ? <span aria-hidden="true">·</span> : null}
            {item.tags.slice(0, 2).map((tag) => {
              const selected = activeTag?.toLowerCase() === tag.toLowerCase()
              return (
                <button
                  key={tag}
                  type="button"
                  aria-label={m.catalog.filterByTag(tag)}
                  onClick={() => onSelectTag?.(tag)}
                  className={`pointer-events-auto relative z-30 shrink-0 cursor-pointer rounded px-1 py-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    selected ? 'bg-primary/25 text-violet-200' : 'hover:text-violet-300'
                  }`}
                >
                  #{tag}
                </button>
              )
            })}
          </div>
          <span className="inline-flex h-7 shrink-0 items-center whitespace-nowrap rounded-lg border border-white/20 bg-zinc-900/85 px-3 text-xs font-medium text-white transition-colors duration-200 group-hover:border-violet-300/60 group-hover:bg-violet-600">
            {m.catalog.previewAction}
          </span>
        </div>
      </div>

      <button
        ref={openerRef}
        type="button"
        onClick={onOpen}
        aria-label={m.demo.open(item.name)}
        className="absolute inset-0 z-20 cursor-pointer rounded-[24px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      />

      {open ? (
        <CardBench
          item={item}
          demo={demo}
          sourceMode={sourceMode}
          originRef={openerRef}
          onSelectTag={onSelectTag}
          onClose={closeBench}
        />
      ) : null}
    </article>
  )
}
