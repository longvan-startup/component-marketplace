/** Where the hub is: feed, group explorer, or one component group and its channel. */
import type { CatalogComponent } from '@marketplace/shared'
import { useMemo, useState } from 'react'

import type { ForumCategorySlug } from '../../../data/community/types'
import { communityChat } from '../../../i18n/community/chat'
import { communityHubCopy } from '../../../i18n/community/hub'
import { useLocale } from '../../../i18n/locale-context'
import { useChat } from './use-chat'
import { useForumFeed } from './use-forum-feed'

export type GroupChannel = 'guide' | 'help' | 'showcase' | 'ideas' | 'chat'
/** How the hub opens: on a component group, or on the general chat room. */
export interface HubStart {
  slug?: string
  chat?: boolean
}

export function useHub(items: readonly CatalogComponent[], start: HubStart) {
  const { locale } = useLocale()
  const m = communityHubCopy[locale]
  const chat = useChat()
  const feed = useForumFeed(start.slug ?? '')
  const [slug, setSlug] = useState<string | null>(start.slug ?? null)
  const [exploring, setExploring] = useState(false)
  const [channel, setChannel] = useState<GroupChannel>('guide')
  const [mode, setMode] = useState<'chat' | 'forum'>(start.chat ? 'chat' : 'forum')
  const [threadId, setThreadId] = useState<string | null>(null)
  const [sheet, setSheet] = useState<'nav' | 'info' | null>(null)

  const group = useMemo(
    () => (slug ? (items.find((item) => item.slug === slug) ?? null) : null),
    [items, slug],
  )
  const messages = useMemo(
    () =>
      group
        ? chat.messages.filter((message) => message.linkedComponentSlug === group.slug)
        : chat.messages,
    [group, chat.messages],
  )

  /* picking a group keeps the drawer open: its channels are listed there */
  const goHome = () => {
    setExploring(false)
    setSlug(null)
    feed.change({ componentSlug: '' })
    setThreadId(null)
    setMode('forum')
  }
  const openGroup = (next: string) => {
    setExploring(false)
    setSlug(next)
    setChannel('guide')
    feed.change({ componentSlug: next, category: 'all' })
    setThreadId(null)
  }
  const explore = () => {
    setExploring(true)
    setThreadId(null)
    setSheet(null)
  }
  const openChannel = (next: GroupChannel) => {
    setExploring(false)
    setChannel(next)
    setThreadId(null)
    if (next !== 'guide' && next !== 'chat') feed.change({ category: next })
    setSheet(null)
  }
  const openForum = (category: ForumCategorySlug | 'all') => {
    setExploring(false)
    feed.change({ category })
    setMode('forum')
    setThreadId(null)
    setSheet(null)
  }

  const pane: 'explore' | 'guide' | 'chat' | 'forum' = exploring
    ? 'explore'
    : group
      ? channel === 'guide' || channel === 'chat'
        ? channel
        : 'forum'
      : mode
  const roomSlug = chat.channel?.slug ?? 'general'
  const title = exploring
    ? m.exploreTitle
    : group
      ? m.compChannels[channel]
      : mode === 'chat'
        ? (m.channelNames[roomSlug] ?? roomSlug)
        : feed.query.category === 'announcements'
          ? m.announcementsChannel
          : m.forumChannel
  const description = exploring
    ? m.exploreSubtitle
    : group
      ? m.compChannelDesc[channel](group.name)
      : mode === 'chat'
        ? (communityChat[locale].channelDescriptions[roomSlug] ?? '')
        : m.forumDescriptions[feed.query.category]

  return {
    chat,
    feed,
    messages,
    slug,
    group,
    exploring,
    channel,
    mode,
    pane,
    title,
    description,
    threadId,
    setThreadId,
    sheet,
    setSheet,
    hasMembers: !exploring && (group !== null || mode === 'chat'),
    goHome,
    openGroup,
    explore,
    openChannel,
    openForum,
  }
}
export type Hub = ReturnType<typeof useHub>
