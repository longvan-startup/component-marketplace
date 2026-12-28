'use client'

/**
 * The popup header's actions: stage light, save and copy link share one capsule
 * of icons, the same shape as the view tabs beside it. Community leads to
 * another page, so it stays apart and keeps its name.
 */
import type { CatalogItem } from '../../../../features/catalog/catalog-source'
import type { DemoTheme } from '../../../../features/demo/demo-bridge'
import { FavoriteButton } from '../../favorite-button'
import { CommunityButton } from './community-button'
import { ShareLinkButton } from './share-link-button'
import { StageThemeButton } from './stage-theme-button'

export function BenchActions({
  item,
  stageTheme,
  onToggleTheme,
}: {
  item: CatalogItem
  stageTheme: DemoTheme
  /** Absent for a component without a live demo, which has no stage to light. */
  onToggleTheme?: () => void
}) {
  return (
    <>
      <div className="flex gap-1 rounded-badge border border-border/80 bg-muted/80 p-1">
        {onToggleTheme ? <StageThemeButton theme={stageTheme} onToggle={onToggleTheme} /> : null}
        <FavoriteButton slug={item.slug} name={item.name} variant="bench" />
        <ShareLinkButton item={item} />
      </div>
      <CommunityButton item={item} />
    </>
  )
}
