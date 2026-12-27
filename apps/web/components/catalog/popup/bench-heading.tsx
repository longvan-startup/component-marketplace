'use client'

import { Badge } from '@marketplace/web-kit/ui/badge'
/* Name, version, plan and optional localized one-line summary for the popup. */
import { TIER_LABEL, tierVariant } from '../../../features/catalog/catalog-labels'
import type { CatalogItem } from '../../../features/catalog/catalog-source'
import { useMessages } from '../../../i18n/client'

export function BenchHeading({
  item,
  showSummary = true,
}: {
  item: CatalogItem
  showSummary?: boolean
}) {
  const m = useMessages().catalog
  const summary = m.componentCopy[item.slug]?.summary ?? item.summary

  return (
    <header className="flex min-w-0 flex-col gap-1.5">
      <div className="flex flex-wrap items-center gap-2">
        <h2
          id="demo-bench-title"
          className="truncate text-base font-semibold tracking-tight sm:text-lg"
        >
          {item.name}
        </h2>
        <span className="rounded-badge border border-border bg-muted/70 px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
          v{item.latestVersion}
        </span>
        {item.accessTier ? (
          <Badge variant={tierVariant(item.accessTier)}>{TIER_LABEL[item.accessTier]}</Badge>
        ) : null}
      </div>
      {showSummary ? <p className="text-sm leading-6 text-muted-foreground">{summary}</p> : null}
    </header>
  )
}
