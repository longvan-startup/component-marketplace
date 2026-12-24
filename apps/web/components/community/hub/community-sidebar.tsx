'use client'

/**
 * Clean Channel Sidebar for either the Luva UI Home Feed or a specific
 * Component Group — free of internal technical labels and duplicate controls.
 */
import { TIER_LABEL } from '../../../features/catalog/catalog-labels'
import type { CatalogItem } from '../../../features/catalog/catalog-source'
import type { ForumCategorySlug } from '../../../features/community/community-types'
import { useMessages } from '../../../i18n/client'
import { type ComponentChannelKey, ComponentChannels } from '../server/component-channels'
import { HomeChannels } from '../server/home-channels'
import { CloseIcon } from './community-icons'

export type HubView =
  { kind: 'chat'; channelId: string } | { kind: 'forum'; category: ForumCategorySlug | 'all' }

export function CommunitySidebar({
  activeComponent,
  componentChannel,
  view,
  exploreActive,
  onSelectForum,
  onSelectComponentChannel,
  onCloseMobile,
}: {
  activeComponent: CatalogItem | null
  componentChannel: ComponentChannelKey
  view: HubView
  exploreActive: boolean
  onSelectForum: (category: ForumCategorySlug | 'all') => void
  onSelectComponentChannel: (channel: ComponentChannelKey) => void
  onCloseMobile?: () => void
}) {
  const m = useMessages()
  const c = m.community

  return (
    <aside
      aria-label={c.hub.workspaceTag}
      className="flex h-full min-w-0 flex-1 flex-col bg-muted/35"
    >
      <div className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border/80 px-3.5">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <p className="truncate text-sm font-semibold leading-tight text-foreground">
              {activeComponent ? activeComponent.name : c.hub.workspaceTag}
            </p>
            {activeComponent?.accessTier ? (
              <span className="shrink-0 rounded bg-primary/14 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase text-primary">
                {TIER_LABEL[activeComponent.accessTier]}
              </span>
            ) : null}
          </div>
          {activeComponent ? (
            <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
              {m.catalog.categories[activeComponent.category]} · v{activeComponent.latestVersion}
            </p>
          ) : null}
        </div>
        {onCloseMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label={c.hub.closeChannels}
            className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
          >
            <CloseIcon />
          </button>
        ) : null}
      </div>

      {activeComponent ? (
        <ComponentChannels activeChannel={componentChannel} onSelect={onSelectComponentChannel} />
      ) : (
        <HomeChannels view={view} exploreActive={exploreActive} onSelectForum={onSelectForum} />
      )}
    </aside>
  )
}
