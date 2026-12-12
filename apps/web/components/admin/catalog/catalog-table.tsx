import type { AdminItem } from '../../../features/admin/admin-source'
import { TIER_LABEL, tierVariant } from '../../../features/catalog/catalog-labels'
import { useMessages } from '../../../i18n/client'
import { Badge } from '../../ui/badge'
import { IconButton } from '../../ui/icon-button'
import { useAdminData } from '../admin-data'
import { IconPencil } from '../admin-icons'
import { PublishSwitch } from '../publish-switch'

/* The components list: a table from md up, stacked cards on phones. Rows
   carry `data-row` so the page can stagger them in. */
export function CatalogTable({ rows }: { rows: AdminItem[] }) {
  const m = useMessages()
  const t = m.admin.catalog
  const { openEditor } = useAdminData()
  if (rows.length === 0) {
    return <p className="py-16 text-center text-sm text-muted-foreground">{t.empty}</p>
  }
  const edit = (item: AdminItem) => (
    <IconButton label={t.editLabel(item.name)} onClick={() => openEditor(item.slug)}>
      <IconPencil className="size-4" />
    </IconButton>
  )
  return (
    <>
      <table className="hidden w-full text-left text-sm md:table">
        <thead>
          <tr className="text-xs uppercase tracking-wide text-muted-foreground">
            <th className="whitespace-nowrap px-4 py-3 font-medium">{t.colName}</th>
            <th className="whitespace-nowrap px-4 py-3 font-medium">{t.colCategory}</th>
            <th className="whitespace-nowrap px-4 py-3 font-medium">{t.colTier}</th>
            <th className="whitespace-nowrap px-4 py-3 font-medium">{t.colVersion}</th>
            <th className="whitespace-nowrap px-4 py-3 font-medium">{t.colStatus}</th>
            <th className="px-4 py-3 text-right font-medium">
              <span className="sr-only">{t.colActions}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((item) => (
            <tr
              key={item.slug}
              data-row
              className="group border-t border-border/50 transition-colors hover:bg-primary/5"
            >
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <Monogram name={item.name} />
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate font-medium text-foreground">{item.name}</span>
                    <span className="truncate font-mono text-xs text-muted-foreground">
                      {item.slug}
                    </span>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3 text-muted-foreground">
                {m.catalog.categories[item.category]}
              </td>
              <td className="px-4 py-3">
                <Badge variant={tierVariant(item.accessTier)}>{TIER_LABEL[item.accessTier]}</Badge>
              </td>
              <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                v{item.latestVersion}
              </td>
              <td className="px-4 py-3">
                <PublishSwitch slug={item.slug} name={item.name} published={item.isPublished} />
              </td>
              <td className="px-4 py-2 text-right">{edit(item)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="flex flex-col gap-3 md:hidden">
        {rows.map((item) => (
          <li
            key={item.slug}
            data-row
            className="flex items-center gap-3 rounded-[18px] border border-border/50 bg-card/50 p-3"
          >
            <Monogram name={item.name} />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="truncate text-sm font-medium text-foreground">{item.name}</span>
              <span className="flex items-center gap-2 text-xs text-muted-foreground">
                <Badge variant={tierVariant(item.accessTier)}>{TIER_LABEL[item.accessTier]}</Badge>
                <span className="truncate">{m.catalog.categories[item.category]}</span>
              </span>
            </div>
            {edit(item)}
            <PublishSwitch slug={item.slug} name={item.name} published={item.isPublished} />
          </li>
        ))}
      </ul>
    </>
  )
}

function Monogram({ name }: { name: string }) {
  return (
    <span
      aria-hidden="true"
      className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-gradient-to-br from-primary-light/50 to-primary/40 text-sm font-semibold text-foreground transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6"
    >
      {name.slice(0, 1).toUpperCase()}
    </span>
  )
}
