'use client'

/** Navigation of Community in two columns, like Discord: the rail picks home or a kind of
 *  component, the list beside it shows what is inside. */
import type { CatalogCategory } from '@marketplace/shared'
import { CATEGORIES_IN_ORDER } from '@marketplace/web-kit/catalog/labels'
import { useMemo } from 'react'
import type { CatalogItem } from '../../../features/catalog/catalog-source'
import { useMessages } from '../../../i18n/client'
import { CloseIcon, ForumIcon, MegaphoneIcon } from '../hub/community-icons'
import type { ComponentChannelKey } from '../server/channels'
import { GroupList } from './group-list'
import { ServerRail } from './server-rail'
import { SidebarRow } from './sidebar-row'

export type SidebarPlace = 'feed' | 'announcements' | CatalogCategory | null

export function CommunitySidebar({
  place,
  items,
  joinedSlugs,
  openGroup,
  channel,
  onHome,
  onFeed,
  onAnnouncements,
  onKind,
  onBrowse,
  onGroup,
  onChannel,
  onClose,
}: {
  place: SidebarPlace
  items: readonly CatalogItem[]
  joinedSlugs: readonly string[]
  openGroup: CatalogItem | null
  channel: ComponentChannelKey
  onHome: () => void
  onFeed: () => void
  onAnnouncements: () => void
  onKind: (kind: CatalogCategory) => void
  /** The list of every group in the open kind. */
  onBrowse: (kind: CatalogCategory) => void
  onGroup: (slug: string) => void
  onChannel: (channel: ComponentChannelKey) => void
  onClose?: () => void
}) {
  const m = useMessages()
  const hub = m.community.hub
  const kind = CATEGORIES_IN_ORDER.find((key) => key === place) ?? null
  const joined = useMemo(
    () => items.filter((item) => joinedSlugs.includes(item.slug)),
    [items, joinedSlugs],
  )
  const joinedCounts = useMemo(() => {
    const counts: Record<CatalogCategory, number> = { animation: 0, 'react-component': 0, tool: 0 }
    for (const item of joined) counts[item.category] += 1
    return counts
  }, [joined])
  /* a group opened from a link is listed too, so the reader sees where they are */
  const groups = items.filter(
    (item) => item.category === kind && (joined.includes(item) || item.slug === openGroup?.slug),
  )

  return (
    <nav aria-label={hub.navLabel} className="flex h-full w-full">
      <ServerRail kind={kind} joinedCounts={joinedCounts} onHome={onHome} onKind={onKind} />
      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto px-2.5 pb-5 pt-4">
        <div className="flex min-h-11 items-center justify-between pl-2.5 pb-2">
          <h2 className="truncate text-base font-semibold text-foreground">
            {kind ? m.catalog.categories[kind] : hub.navLabel}
          </h2>
          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              aria-label={hub.closeMenu}
              className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
            >
              <CloseIcon />
            </button>
          ) : null}
        </div>
        {kind ? (
          <GroupList
            groups={groups}
            openSlug={openGroup?.slug ?? null}
            channel={channel}
            browsing={openGroup === null}
            onBrowse={() => onBrowse(kind)}
            onOpen={onGroup}
            onChannel={onChannel}
          />
        ) : (
          <ul className="flex flex-col gap-0.5">
            <li>
              <SidebarRow
                active={place === 'feed'}
                icon={<ForumIcon />}
                label={hub.feed}
                onClick={onFeed}
              />
            </li>
            <li>
              <SidebarRow
                active={place === 'announcements'}
                icon={<MegaphoneIcon />}
                label={hub.announcements}
                onClick={onAnnouncements}
              />
            </li>
          </ul>
        )}
      </div>
    </nav>
  )
}
