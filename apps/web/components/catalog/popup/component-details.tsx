'use client'

/* The localized metadata footer integrated at the bottom of the component popup. */
import Link from 'next/link'
import type { CatalogItem } from '../../../features/catalog/catalog-source'
import { useMessages } from '../../../i18n/client'
import { buildCatalogUrl } from '../gallery/catalog-filter-state'

export function ComponentDetails({
  item,
  onSelectTag,
}: {
  item: CatalogItem
  onSelectTag?: (tag: string) => void
}) {
  const m = useMessages().catalog
  const description = m.componentCopy[item.slug]?.description ?? item.description

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between md:gap-8">
        <div className="min-w-0 flex-1 space-y-1.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {m.details}
          </h3>
          <p className="text-sm leading-6 text-foreground/90">{description}</p>
        </div>

        <dl className="flex shrink-0 flex-wrap gap-x-6 gap-y-2 text-sm md:pt-1">
          <div className="min-w-0">
            <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">
              {m.author}
            </dt>
            <dd className="mt-0.5 truncate font-mono text-xs font-medium text-foreground">
              @{item.author}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">
              {m.category}
            </dt>
            <dd className="mt-0.5 truncate text-xs font-medium text-foreground">
              {m.categories[item.category]}
            </dd>
          </div>
        </dl>
      </div>

      <ul className="flex flex-wrap gap-1.5">
        {item.tags.map((tag) => (
          <li key={tag}>
            <Link
              href={buildCatalogUrl('', undefined, undefined, tag)}
              aria-label={m.filterByTag(tag)}
              onClick={
                onSelectTag
                  ? (event) => {
                      event.preventDefault()
                      onSelectTag(tag)
                    }
                  : undefined
              }
              className="inline-flex min-h-7 items-center rounded-badge border border-border/70 bg-background/70 px-2.5 py-0.5 font-mono text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              #{tag}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
