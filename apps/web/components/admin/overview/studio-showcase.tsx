'use client'

import Link from 'next/link'
import type { AdminItem } from '../../../features/admin/admin-source'
import { TIER_LABEL } from '../../../features/catalog/catalog-labels'
import { useMessages } from '../../../i18n/client'
import { useAdminData } from '../admin-data'
import { IconPencil } from '../admin-icons'
import { AdminStageThumb, hasRuntimeStage } from '../admin-stage-thumb'
import { StudioSurface } from '../studio-surface'

const FEATURED_ORDER = ['vinyl-sleeve', 'market-candle-chart', 'metallic-card', 'glass-bubble']

/* Visual studio stage gallery on the Overview: displays real miniature posters
   of signature Luva UI components with direct Inspector editing on click. */
export function StudioShowcase({ items }: { items: AdminItem[] }) {
  const m = useMessages()
  const t = m.admin.overview
  const { openEditor } = useAdminData()

  const picked = [
    ...FEATURED_ORDER.map((slug) => items.find((item) => item.slug === slug)).filter(
      (item): item is AdminItem => Boolean(item),
    ),
    ...items.filter(
      (item) =>
        item.isPublished && hasRuntimeStage(item.slug) && !FEATURED_ORDER.includes(item.slug),
    ),
  ].slice(0, 4)

  if (picked.length === 0) return null

  return (
    <StudioSurface>
      <div className="flex items-center justify-between gap-3 border-b border-border bg-muted/35 px-5 py-3">
        <div className="flex items-center gap-2.5">
          <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
            {t.showcaseTitle}
          </h2>
          <span className="rounded-[4px] border border-border bg-card px-1.5 py-px font-mono text-[11px] tabular-nums text-foreground">
            {picked.length}
          </span>
        </div>
        <Link
          href="/admin/components"
          className="rounded-sm text-xs font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {t.viewAll}
        </Link>
      </div>
      <div className="grid grid-cols-1 gap-3.5 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-4">
        {picked.map((item) => (
          <article
            key={item.slug}
            className="group relative flex flex-col overflow-hidden rounded-lg border border-border bg-background transition-colors hover:border-foreground/30"
          >
            <div className="relative h-36 w-full overflow-hidden border-b border-border bg-zinc-950">
              <AdminStageThumb
                slug={item.slug}
                category={item.category}
                size="md"
                className="h-full w-full transition-transform duration-300 ease-out group-hover:scale-[1.03]"
              />
              <div className="pointer-events-none absolute inset-x-2 top-2 flex items-center justify-between gap-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-white/15 bg-zinc-950/80 px-2 py-0.5 font-mono text-[10px] font-medium text-zinc-100">
                  <span
                    aria-hidden="true"
                    className={`size-1.5 rounded-[2px] ${item.isPublished ? 'bg-emerald-400' : 'bg-zinc-400'}`}
                  />
                  {item.isPublished ? t.statusLive : t.statusDraft}
                </span>
                <span
                  className={`rounded-[4px] border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${item.accessTier === 'pro' ? 'border-violet-400/45 bg-violet-600/85 text-white' : 'border-white/15 bg-zinc-950/80 text-zinc-200'}`}
                >
                  {TIER_LABEL[item.accessTier]}
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2 bg-card px-3 py-2.5">
              <div className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-medium text-foreground">{item.name}</span>
                <span className="truncate font-mono text-[11px] text-muted-foreground">
                  v{item.latestVersion}
                </span>
              </div>
              <button
                type="button"
                aria-label={m.admin.catalog.editLabel(item.name)}
                onClick={() => openEditor(item.slug)}
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-md border border-border bg-muted/60 text-muted-foreground transition-colors hover:border-foreground/30 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <IconPencil className="size-3.5" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </StudioSurface>
  )
}
