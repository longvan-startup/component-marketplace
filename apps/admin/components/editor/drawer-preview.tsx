'use client'

import type { CatalogCategory } from '@marketplace/shared'
import { localizedDemoSrc } from '@marketplace/web-kit/i18n/config'
import { useLocale } from '@marketplace/web-kit/i18n/locale'
import { IconClose } from '@marketplace/web-kit/ui/icons'
import { useState } from 'react'
import { useMarketplaceUrl } from '../../features/config/marketplace-url'
import { useMessages } from '../../i18n/client'
import { IconPlay } from '../admin-icons'
import { AdminStageThumb, hasRuntimeStage } from '../admin-stage-thumb'

/* The marketplace dev server refuses assets asked for by an opaque origin. */
const DEMO_SANDBOX =
  process.env.NODE_ENV === 'development' ? 'allow-scripts allow-same-origin' : 'allow-scripts'

/* Docked inspector header bar showing create/edit title, slug and close. */
export function DrawerHeader({
  titleId,
  title,
  slug,
  closeLabel,
  onClose,
}: {
  titleId: string
  title: string
  slug: string | null
  closeLabel: string
  onClose: () => void
}) {
  return (
    <div className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border px-6">
      <div className="flex min-w-0 flex-col gap-0.5">
        <h2 id={titleId} className="text-base font-semibold tracking-tight text-foreground">
          {title}
        </h2>
        {slug ? <p className="truncate font-mono text-xs text-muted-foreground">{slug}</p> : null}
      </div>
      <button
        type="button"
        aria-label={closeLabel}
        onClick={onClose}
        className="inline-flex size-9 items-center justify-center rounded-md border border-transparent text-muted-foreground transition-colors hover:border-border hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <IconClose className="size-4" />
      </button>
    </div>
  )
}

/* Live specimen preview header inside the Inspector Drawer. Renders the static
   craft poster immediately (0% idle CPU) and lets the admin mount the real
   interactive /runtime/<slug> iframe on demand from the marketplace site. */
export function DrawerPreview({
  slug,
  name,
  category,
}: {
  slug: string
  name: string
  category: CatalogCategory
}) {
  const t = useMessages().catalog
  const locale = useLocale()
  const marketplaceUrl = useMarketplaceUrl()
  const [live, setLive] = useState(false)
  const canRun = hasRuntimeStage(slug)

  return (
    <div className="mb-5 overflow-hidden rounded-lg border border-border bg-zinc-950">
      <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-zinc-900/90 px-3 py-2">
        <span className="inline-flex items-center gap-2 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-zinc-300">
          <span
            aria-hidden="true"
            className={`size-1.5 rounded-[2px] ${live ? 'bg-emerald-400' : 'bg-zinc-500'}`}
          />
          {t.previewLabel}
        </span>
        {canRun ? (
          <button
            type="button"
            onClick={() => setLive((current) => !current)}
            className="inline-flex items-center gap-1.5 rounded-[4px] border border-white/15 bg-zinc-800 px-2 py-0.5 font-mono text-[10px] font-medium text-zinc-100 transition-colors hover:border-violet-400/60 hover:bg-violet-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <IconPlay className="size-3" />
            <span>{live ? t.previewStop : t.previewRun}</span>
          </button>
        ) : null}
      </div>
      <div className={`relative w-full overflow-hidden ${live && canRun ? 'h-[320px]' : 'h-52'}`}>
        {live && canRun ? (
          <iframe
            src={`${marketplaceUrl}${localizedDemoSrc(`/runtime/${slug}`, locale)}`}
            title={name}
            sandbox={DEMO_SANDBOX}
            className="h-full w-full border-0 bg-zinc-950"
          />
        ) : (
          <AdminStageThumb slug={slug} category={category} size="md" className="h-full w-full" />
        )}
      </div>
    </div>
  )
}
