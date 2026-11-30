/* Name, version, plan and the one-line summary at the top of the controls box. */
import { TIER_LABEL, tierVariant } from '../../../features/catalog/catalog-labels'
import type { CatalogItem } from '../../../features/catalog/catalog-source'
import { Badge } from '../../ui/badge'

export function BenchHeading({ item }: { item: CatalogItem }) {
  return (
    <header className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <h2 id="demo-bench-title" className="text-lg font-semibold tracking-tight">
          {item.name}
        </h2>
        <span className="font-mono text-xs text-muted-foreground">v{item.latestVersion}</span>
        {item.accessTier ? (
          <Badge variant={tierVariant(item.accessTier)}>{TIER_LABEL[item.accessTier]}</Badge>
        ) : null}
      </div>
      <p className="text-sm leading-6 text-muted-foreground">{item.summary}</p>
    </header>
  )
}
