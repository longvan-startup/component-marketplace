'use client'

/* Warns that a component is deprecated. Installing stays possible. */
import type { CatalogItem } from '../../../features/catalog/catalog-source'
import { useMessages } from '../../../i18n/client'

export function DeprecationNotice({ item }: { item: CatalogItem }) {
  const m = useMessages().deprecation
  if (!item.isDeprecated) return null

  return (
    <p role="note" className="border-b border-border bg-danger/12 px-5 py-3 text-sm text-danger">
      {item.deprecationMessage ?? m.fallback}
    </p>
  )
}
