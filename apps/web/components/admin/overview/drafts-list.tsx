import Link from 'next/link'
import type { AdminItem } from '../../../features/admin/admin-source'
import { TIER_LABEL } from '../../../features/catalog/catalog-labels'
import { useMessages } from '../../../i18n/client'
import { useAdminData } from '../admin-data'
import { IconPencil } from '../admin-icons'
import { AdminStageThumb } from '../admin-stage-thumb'
import { PublishSwitch } from '../publish-switch'
import { StudioSurface } from '../studio-surface'

const SHOWN = 5

/* Draft queue waiting to go live: renders each draft's visual schematic, edit
   trigger, and machined publish switch directly on the overview. */
export function DraftsList({ items }: { items: AdminItem[] }) {
  const m = useMessages()
  const t = m.admin.overview
  const { openEditor } = useAdminData()
  const drafts = items.filter((item) => !item.isPublished)
  const visible = drafts.slice(0, SHOWN)

  return (
    <StudioSurface>
      <div className="flex items-center justify-between gap-3 border-b border-border bg-muted/35 px-5 py-3">
        <div className="flex items-center gap-2.5">
          <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
            {t.drafts}
          </h2>
          <span className="rounded-[4px] border border-border bg-card px-1.5 py-px font-mono text-[11px] tabular-nums text-foreground">
            {drafts.length}
          </span>
        </div>
        <Link
          href="/admin/components"
          className="rounded-sm text-xs font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {t.viewAll}
        </Link>
      </div>
      {visible.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">{t.draftsEmpty}</p>
      ) : (
        <ul className="divide-y divide-border">
          {visible.map((item) => (
            <li
              key={item.slug}
              className="flex items-center gap-3.5 px-4 py-3 transition-colors hover:bg-muted/35 sm:px-5"
            >
              <AdminStageThumb slug={item.slug} category={item.category} size="sm" />
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="truncate text-sm font-medium text-foreground">{item.name}</span>
                  <span
                    className={`hidden shrink-0 rounded-[4px] border px-1.5 py-px font-mono text-[10px] font-medium uppercase tracking-wider sm:inline-flex ${item.accessTier === 'pro' ? 'border-primary/35 bg-primary/10 text-primary' : 'border-border bg-muted text-muted-foreground'}`}
                  >
                    {TIER_LABEL[item.accessTier]}
                  </span>
                </div>
                <span className="truncate font-mono text-xs text-muted-foreground">
                  {m.catalog.categories[item.category]} · v{item.latestVersion}
                </span>
              </div>
              <button
                type="button"
                aria-label={m.admin.catalog.editLabel(item.name)}
                onClick={() => openEditor(item.slug)}
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-md border border-transparent text-muted-foreground transition-colors hover:border-border hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:size-9"
              >
                <IconPencil className="size-4" />
              </button>
              <PublishSwitch slug={item.slug} name={item.name} published={item.isPublished} />
            </li>
          ))}
        </ul>
      )}
    </StudioSurface>
  )
}
