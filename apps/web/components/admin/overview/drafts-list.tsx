import Link from 'next/link'
import type { AdminItem } from '../../../features/admin/admin-source'
import { useMessages } from '../../../i18n/client'
import { IconButton } from '../../ui/icon-button'
import { useAdminData } from '../admin-data'
import { IconPencil } from '../admin-icons'
import { PublishSwitch } from '../publish-switch'
import { GlassPanel } from './glass-panel'

const SHOWN = 5

/* Drafts waiting to go live, with the publish switch right there so the admin
   can ship one without leaving the overview. */
export function DraftsList({ items }: { items: AdminItem[] }) {
  const m = useMessages()
  const t = m.admin.overview
  const { openEditor } = useAdminData()
  const drafts = items.filter((item) => !item.isPublished).slice(0, SHOWN)
  return (
    <GlassPanel className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-medium text-muted-foreground">{t.drafts}</h2>
        <Link
          href="/admin/components"
          className="rounded-badge px-2 py-1 text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {t.viewAll}
        </Link>
      </div>
      {drafts.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">{t.draftsEmpty}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-border/50">
          {drafts.map((item) => (
            <li key={item.slug} className="flex items-center gap-3 py-2.5">
              <span
                aria-hidden="true"
                className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-gradient-to-br from-primary-light/50 to-primary/40 text-sm font-semibold text-foreground"
              >
                {item.name.slice(0, 1).toUpperCase()}
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-medium text-foreground">{item.name}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {m.catalog.categories[item.category]} · v{item.latestVersion}
                </span>
              </div>
              <IconButton
                label={m.admin.catalog.editLabel(item.name)}
                onClick={() => openEditor(item.slug)}
              >
                <IconPencil className="size-4" />
              </IconButton>
              <PublishSwitch slug={item.slug} name={item.name} published={item.isPublished} />
            </li>
          ))}
        </ul>
      )}
    </GlassPanel>
  )
}
