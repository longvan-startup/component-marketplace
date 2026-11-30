'use client'

/* The facts about a component, shown in the box below the popup's demo. */
import type { CatalogItem } from '../../../features/catalog/catalog-source'
import { useMessages } from '../../../i18n/client'

export function ComponentDetails({ item }: { item: CatalogItem }) {
  const m = useMessages().catalog
  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-sm font-semibold">{m.details}</h3>
      <p className="text-sm leading-6 text-muted-foreground">{item.description}</p>
      <dl className="grid grid-cols-2 gap-3 text-sm">
        <div className="min-w-0">
          <dt className="text-xs text-muted-foreground">{m.author}</dt>
          <dd className="mt-1 truncate">@{item.author}</dd>
        </div>
        <div className="min-w-0">
          <dt className="text-xs text-muted-foreground">{m.category}</dt>
          <dd className="mt-1 truncate">{m.categories[item.category]}</dd>
        </div>
      </dl>
      <ul className="flex flex-wrap gap-2">
        {item.tags.map((tag) => (
          <li
            key={tag}
            className="rounded-badge bg-muted px-2.5 py-0.5 font-mono text-xs text-muted-foreground"
          >
            #{tag}
          </li>
        ))}
      </ul>
    </section>
  )
}
