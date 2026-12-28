import { TIER_LABEL } from '@marketplace/web-kit/catalog/labels'
import { useLocale } from '@marketplace/web-kit/i18n/locale'
import type { AdminItem } from '../../features/admin/admin-source'
import { useMarketplaceUrl } from '../../features/config/marketplace-url'
import { useMessages } from '../../i18n/client'
import { useAdminData } from '../admin-data'
import { IconExternal, IconPencil } from '../admin-icons'
import { AdminStageThumb } from '../admin-stage-thumb'
import { PublishSwitch } from '../publish-switch'
import { DeprecatedBadge } from './deprecated-badge'

/* Visual studio gallery view for /components: curates components by eye
   with authentic miniature stages, live status indicators, and direct toggles. */
export function CatalogGrid({ rows }: { rows: AdminItem[] }) {
  const m = useMessages()
  const t = m.catalog
  const locale = useLocale()
  const marketplaceUrl = useMarketplaceUrl()
  const { openEditor } = useAdminData()

  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card py-16 text-center text-sm text-muted-foreground">
        {t.empty}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {rows.map((item) => (
        <article
          key={item.slug}
          data-row
          className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_1px_3px_rgba(24,24,27,0.06)] transition-colors hover:border-foreground/30 [[data-theme=dark]_&]:shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_12px_28px_-18px_rgba(0,0,0,0.85)]"
        >
          <div className="relative h-44 w-full overflow-hidden border-b border-border bg-zinc-950">
            <AdminStageThumb
              slug={item.slug}
              category={item.category}
              size="md"
              className="h-full w-full transition-transform duration-300 ease-out group-hover:scale-[1.03]"
            />
            <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-white/15 bg-zinc-950/80 px-2 py-0.5 font-mono text-[10px] font-medium text-zinc-100">
                <span
                  aria-hidden="true"
                  className={`size-1.5 rounded-[2px] ${item.isPublished ? 'bg-emerald-400' : 'bg-zinc-400'}`}
                />
                {item.isPublished ? t.statusLive : t.statusDraft}
              </span>
              <span
                className={`rounded-[4px] border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${item.accessTier === 'pro' ? 'border-violet-400/45 bg-violet-600/85 text-white' : 'border-white/15 bg-zinc-950/80 text-zinc-200'}`}
              >
                {TIER_LABEL[item.accessTier]}
              </span>
            </div>
          </div>
          <div className="flex flex-1 flex-col gap-3 p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 flex-col gap-0.5">
                <h2 className="truncate text-sm font-semibold text-foreground">{item.name}</h2>
                <p className="truncate font-mono text-xs text-muted-foreground">
                  {m.categories[item.category]} · v{item.latestVersion}
                </p>
                <p className="flex items-center gap-2 text-xs text-muted-foreground tabular-nums">
                  {t.installs((item.installCount ?? 0).toLocaleString(locale))}
                  {item.isDeprecated ? <DeprecatedBadge /> : null}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {item.isPublished ? (
                  <a
                    href={`${marketplaceUrl}/components?open=${item.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={t.openLive(item.name)}
                    className="inline-flex size-9 items-center justify-center rounded-md border border-transparent text-muted-foreground transition-colors hover:border-border hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <IconExternal className="size-4" />
                  </a>
                ) : null}
                <button
                  type="button"
                  aria-label={t.editLabel(item.name)}
                  onClick={() => openEditor(item.slug)}
                  className="inline-flex size-9 items-center justify-center rounded-md border border-transparent text-muted-foreground transition-colors hover:border-border hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <IconPencil className="size-4" />
                </button>
              </div>
            </div>
            <div className="mt-auto flex items-center justify-between border-t border-border pt-2.5">
              <span className="truncate font-mono text-[11px] text-muted-foreground">
                {item.slug}
              </span>
              <PublishSwitch slug={item.slug} name={item.name} published={item.isPublished} />
            </div>
          </div>
        </article>
      ))}
    </div>
  )
}
