/**
 * Catalog card — Server Component (no state of its own). Shows only what the
 * owner chose for the card: the live demo, name, tags, tier and author. Version,
 * summary and the other details live in the popup the card opens. Used by both
 * the home page and the catalog.
 */

import { Badge } from '@marketplace/web-kit/ui/badge'
import { Card } from '@marketplace/web-kit/ui/card'
import { TIER_LABEL, tierVariant } from '../../features/catalog/catalog-labels'
import { type CatalogItem, resolveApiMode } from '../../features/catalog/catalog-source'
import type { DemoManifest } from '../../features/demo/demo-manifest'
import { getMessages } from '../../i18n/server'
import { DemoPreview } from './demo/demo-preview'

export async function ComponentCard({
  item,
  demo = null,
}: {
  item: CatalogItem
  demo?: DemoManifest | null
}) {
  const m = await getMessages()
  return (
    <Card interactive className="relative flex h-full flex-col overflow-hidden">
      <DemoPreview demo={demo} item={item} sourceMode={resolveApiMode()} />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <h3 className="font-semibold tracking-tight">{item.name}</h3>
        <p className="text-sm text-muted-foreground">{m.catalog.byAuthor(item.author)}</p>
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
          {item.accessTier ? (
            <Badge variant={tierVariant(item.accessTier)}>{TIER_LABEL[item.accessTier]}</Badge>
          ) : null}
          {item.isPublished ? null : <Badge variant="neutral">{m.catalog.status.draft}</Badge>}
          {item.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="font-mono text-xs text-muted-foreground">
              #{tag}
            </span>
          ))}
        </div>
      </div>
    </Card>
  )
}
