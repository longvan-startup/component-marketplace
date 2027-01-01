'use client'

/** The groups joined in one kind. The open one unfolds into its channels. */
import { useState } from 'react'
import type { CatalogItem } from '../../../features/catalog/catalog-source'
import { useMessages } from '../../../i18n/client'
import { ChevronRightIcon, HashIcon, PlusIcon } from '../hub/community-icons'
import { type ComponentChannelKey, GROUP_CHANNELS } from '../server/channels'
import { SidebarRow } from './sidebar-row'

export function GroupList({
  groups,
  openSlug,
  channel,
  browsing,
  onBrowse,
  onOpen,
  onChannel,
}: {
  groups: readonly CatalogItem[]
  openSlug: string | null
  channel: ComponentChannelKey
  /** The list of every group in this kind is showing. */
  browsing: boolean
  onBrowse: () => void
  onOpen: (slug: string) => void
  onChannel: (channel: ComponentChannelKey) => void
}) {
  const hub = useMessages().community.hub
  /* the open group can be folded away while its page stays */
  const [folded, setFolded] = useState(false)
  return (
    <ul className="flex flex-col gap-0.5">
      <li className="pb-2">
        <SidebarRow
          active={browsing}
          icon={<PlusIcon />}
          label={hub.findGroups}
          onClick={onBrowse}
        />
      </li>
      {groups.length === 0 ? (
        <li className="px-3 py-2 text-sm text-muted-foreground">{hub.noneJoined}</li>
      ) : null}
      {groups.map((group) => {
        const current = group.slug === openSlug
        const open = current && !folded
        return (
          <li key={group.slug}>
            <button
              type="button"
              aria-expanded={open}
              onClick={() => {
                setFolded(open)
                if (!current) onOpen(group.slug)
              }}
              className={`flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 text-left text-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring lg:min-h-9 ${
                current ? 'font-medium text-foreground' : 'text-muted-foreground'
              } ${current && folded ? 'bg-muted' : ''}`}
            >
              <ChevronRightIcon
                className={`shrink-0 transition-transform duration-200 ${open ? 'rotate-90' : ''}`}
              />
              <span className="truncate">{group.name}</span>
            </button>
            {open ? (
              <ul className="mb-2 flex flex-col gap-0.5 pl-5">
                {GROUP_CHANNELS.map((key) => (
                  <li key={key}>
                    <SidebarRow
                      active={channel === key}
                      icon={<HashIcon />}
                      label={hub.groupTabs[key]}
                      onClick={() => onChannel(key)}
                    />
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        )
      })}
    </ul>
  )
}
