'use client'

import { TIER_LABEL } from '@marketplace/web-kit/catalog/labels'
/**
 * VIP showcase card built specifically for the Home featured carousel. Uses a
 * full-bleed dark studio stage with tier contrast, bottom scrim metadata, and
 * direct DemoBench Quick View on click.
 */
import { lazy, Suspense, useRef, useState } from 'react'
import type { ApiMode, CatalogItem } from '../../../features/catalog/catalog-source'
import type { DemoManifest } from '../../../features/demo/demo-manifest'
import { useMessages } from '../../../i18n/client'
import { CatalogStage } from '../../catalog/gallery/catalog-stage'

const DemoBench = lazy(() =>
  import('../../catalog/demo/demo-bench').then((mod) => ({ default: mod.DemoBench })),
)

export function FeaturedCard({
  item,
  demo = null,
  sourceMode,
}: {
  item: CatalogItem
  demo?: DemoManifest | null
  sourceMode: ApiMode
}) {
  const m = useMessages()
  const [open, setOpen] = useState(false)
  const openerRef = useRef<HTMLButtonElement>(null)
  const isPro = item.accessTier === 'pro'
  const tags = item.tags
    .slice(0, 2)
    .map((tag) => `#${tag}`)
    .join(' ')

  const closeBench = () => {
    setOpen(false)
    requestAnimationFrame(() => openerRef.current?.focus())
  }

  return (
    <>
      <article
        className={`group relative isolate flex h-[284px] flex-col overflow-hidden rounded-[20px] border bg-zinc-950 text-white transition-colors duration-200 sm:h-[300px] ${
          isPro
            ? 'border-violet-400/55 shadow-[0_14px_34px_rgba(124,58,237,0.22)] hover:border-violet-300'
            : 'border-white/12 shadow-lg hover:border-violet-400/60'
        }`}
      >
        <CatalogStage item={item} inset="overlay" />

        <div className="relative z-10 flex items-center justify-between gap-2 p-3.5">
          <span className="truncate rounded-badge border border-white/15 bg-zinc-950/75 px-2.5 py-1 font-mono text-[11px] font-medium text-zinc-200">
            {m.catalog.categories[item.category]}
          </span>
          <div className="flex shrink-0 items-center gap-1.5">
            {item.isPublished ? null : (
              <span className="rounded-badge border border-white/15 bg-zinc-900/90 px-2.5 py-1 text-[11px] font-medium text-zinc-300">
                {m.catalog.status.draft}
              </span>
            )}
            {item.accessTier ? (
              <span
                className={`rounded-badge px-2.5 py-1 font-mono text-[11px] font-semibold uppercase ${
                  isPro
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'border border-emerald-400/40 bg-emerald-950/85 text-emerald-300'
                }`}
              >
                {TIER_LABEL[item.accessTier]}
              </span>
            ) : null}
          </div>
        </div>

        <div className="relative z-10 mt-auto flex items-end justify-between gap-3 bg-gradient-to-t from-zinc-950 via-zinc-950/92 to-transparent px-4 pb-4 pt-12">
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-base font-semibold tracking-tight text-white">
              {item.name}
            </h3>
            <p className="mt-0.5 truncate font-mono text-xs text-zinc-300">
              @{item.author}
              {tags ? ` · ${tags}` : ''}
            </p>
          </div>
          <span
            aria-hidden="true"
            className="shrink-0 rounded-badge border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-white transition-colors duration-200 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground"
          >
            {m.home.previewAction}
          </span>
        </div>

        <button
          ref={openerRef}
          type="button"
          onClick={() => setOpen(true)}
          aria-label={m.demo.open(item.name)}
          className="absolute inset-0 z-20 rounded-[20px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        />
      </article>

      {open ? (
        <Suspense fallback={null}>
          <DemoBench
            demo={demo}
            item={item}
            sourceMode={sourceMode}
            originRef={openerRef}
            onClose={closeBench}
          />
        </Suspense>
      ) : null}
    </>
  )
}
