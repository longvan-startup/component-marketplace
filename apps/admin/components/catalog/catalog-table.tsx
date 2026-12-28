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

/* Precision component ledger: displays authentic miniature visual stages for
   every row alongside tier tags, semver, status-labeled switches,
   and quick preview/edit triggers. */
export function CatalogTable({ rows }: { rows: AdminItem[] }) {
  const m = useMessages()
  const t = m.catalog
  const locale = useLocale()
  const marketplaceUrl = useMarketplaceUrl()
  const { openEditor } = useAdminData()
  if (rows.length === 0) {
    return <p className="py-16 text-center text-sm text-muted-foreground">{t.empty}</p>
  }

  const editButton = (item: AdminItem) => (
    <button
      type="button"
      aria-label={t.editLabel(item.name)}
      onClick={() => openEditor(item.slug)}
      className="inline-flex size-10 items-center justify-center rounded-md border border-transparent text-muted-foreground transition-colors hover:border-border hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:size-9"
    >
      <IconPencil className="size-4" />
    </button>
  )

  return (
    <>
      <table className="hidden w-full text-left text-sm md:table">
        <thead>
          <tr className="border-b border-border bg-muted/40 font-mono text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
            <th className="whitespace-nowrap px-5 py-3 font-medium">{t.colName}</th>
            <th className="whitespace-nowrap px-4 py-3 font-medium">{t.colCategory}</th>
            <th className="whitespace-nowrap px-4 py-3 font-medium">{t.colTier}</th>
            <th className="whitespace-nowrap px-4 py-3 font-medium">{t.colVersion}</th>
            <th className="whitespace-nowrap px-4 py-3 font-medium">{t.colStatus}</th>
            <th className="px-5 py-3 text-right font-medium">
              <span className="sr-only">{t.colActions}</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((item) => (
            <tr key={item.slug} data-row className="group transition-colors hover:bg-muted/35">
              <td className="px-5 py-3">
                <div className="flex items-center gap-3.5">
                  <AdminStageThumb
                    slug={item.slug}
                    category={item.category}
                    size="sm"
                    className="transition-transform duration-200 group-hover:scale-[1.04]"
                  />
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate font-medium text-foreground">{item.name}</span>
                    <span className="truncate font-mono text-xs text-muted-foreground">
                      {item.slug}
                    </span>
                    {item.isDeprecated ? (
                      <span className="mt-1 flex">
                        <DeprecatedBadge />
                      </span>
                    ) : null}
                  </div>
                </div>
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                {m.categories[item.category]}
              </td>
              <td className="px-4 py-3">
                <TierTag tier={item.accessTier} />
              </td>
              <td className="whitespace-nowrap px-4 py-3 font-mono text-xs tabular-nums text-muted-foreground">
                <span className="block">v{item.latestVersion}</span>
                <span className="block">
                  {t.installs((item.installCount ?? 0).toLocaleString(locale))}
                </span>
              </td>
              <td className="px-4 py-1.5">
                <span className="flex items-center gap-2 whitespace-nowrap text-xs">
                  <PublishSwitch slug={item.slug} name={item.name} published={item.isPublished} />
                  <StatusText published={item.isPublished} />
                </span>
              </td>
              <td className="px-5 py-2 text-right">
                <div className="inline-flex items-center justify-end gap-1">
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
                  {editButton(item)}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="divide-y divide-border md:hidden">
        {rows.map((item) => (
          <li key={item.slug} data-row className="flex items-center gap-3 px-4 py-3">
            <AdminStageThumb slug={item.slug} category={item.category} size="sm" />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="truncate text-sm font-medium text-foreground">{item.name}</span>
              <span className="flex items-center gap-2 text-xs text-muted-foreground">
                <TierTag tier={item.accessTier} />
                <span className="truncate">{m.categories[item.category]}</span>
              </span>
              <span className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span className="whitespace-nowrap tabular-nums">
                  {t.installs((item.installCount ?? 0).toLocaleString(locale))}
                </span>
                {item.isDeprecated ? <DeprecatedBadge /> : null}
              </span>
            </div>
            {editButton(item)}
            <PublishSwitch slug={item.slug} name={item.name} published={item.isPublished} />
          </li>
        ))}
      </ul>
    </>
  )
}

function TierTag({ tier }: { tier: AdminItem['accessTier'] }) {
  return (
    <span
      className={`inline-flex items-center rounded-[4px] border px-2 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider ${tier === 'pro' ? 'border-primary/35 bg-primary/10 text-primary' : 'border-border bg-muted text-muted-foreground'}`}
    >
      {TIER_LABEL[tier]}
    </span>
  )
}

function StatusText({ published }: { published: boolean }) {
  const t = useMessages().catalog
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 ${published ? 'text-accent' : 'text-muted-foreground'}`}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {published ? t.statusLive : t.statusDraft}
    </span>
  )
}
