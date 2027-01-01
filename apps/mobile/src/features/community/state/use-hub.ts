/** Where the hub is: the feed, one kind of component, or a component group and its tab. */
import type { CatalogCategory, CatalogComponent } from '@marketplace/shared'
import { useMemo, useState } from 'react'

import type { ForumCategorySlug } from '../../../data/community/types'
import { catalogCopy } from '../../../i18n/catalog/catalog'
import { communityHubCopy } from '../../../i18n/community/hub'
import { useLocale } from '../../../i18n/locale-context'
import { type ComposeStart, composeTopic } from '../compose/use-compose'
import { groupName } from '../parts/group-name'
import { useGroupPeople } from './group-people'
import { useChat } from './use-chat'
import { useForumFeed } from './use-forum-feed'

export const GROUP_CHANNELS = ['guide', 'help', 'showcase', 'ideas', 'chat'] as const
export type GroupChannel = (typeof GROUP_CHANNELS)[number]
export type Place = 'feed' | 'announcements' | CatalogCategory
/** How the hub opens: on a component group, the general chat room or a new post. */
export interface HubStart {
  slug?: string
  chat?: boolean
  compose?: ComposeStart
}

export function useHub(items: readonly CatalogComponent[], start: HubStart) {
  const { locale } = useLocale()
  const m = communityHubCopy[locale]
  const kinds = catalogCopy[locale].categories
  const chat = useChat()
  const feed = useForumFeed(start.slug ?? '')
  const [slug, setSlug] = useState<string | null>(start.slug ?? null)
  const [kind, setKind] = useState<CatalogCategory | null>(null)
  const [channel, setChannel] = useState<GroupChannel>('guide')
  const [mode, setMode] = useState<'chat' | 'forum'>(start.chat ? 'chat' : 'forum')
  const [threadId, setThreadId] = useState<string | null>(null)
  const [sheet, setSheet] = useState<'places' | 'filters' | 'members' | null>(null)
  const [compose, setCompose] = useState<ComposeStart | null>(start.compose ?? null)

  const group = useMemo(
    () => (slug && !kind ? (items.find((item) => item.slug === slug) ?? null) : null),
    [items, slug, kind],
  )
  const messages = useMemo(
    () =>
      group
        ? chat.messages.filter((message) => message.linkedComponentSlug === group.slug)
        : chat.messages,
    [group, chat.messages],
  )

  const people = useGroupPeople(slug ?? '', chat.messages, feed.threads)

  const goHome = (category: ForumCategorySlug | 'all' = 'all') => {
    setKind(null)
    setSlug(null)
    setMode('forum')
    setThreadId(null)
    feed.change({ componentSlug: '', category })
  }
  const openKind = (next: CatalogCategory) => {
    setKind(next)
    setThreadId(null)
  }
  const openGroup = (next: string) => {
    setKind(null)
    setSlug(next)
    setChannel('guide')
    setThreadId(null)
    feed.change({ componentSlug: next, category: 'all', q: '' })
  }
  const openChannel = (next: GroupChannel) => {
    setChannel(next)
    setThreadId(null)
    if (next !== 'guide' && next !== 'chat') feed.change({ category: next })
  }
  /** One step up: post, group, kind, feed. */
  const goBack = () => {
    if (threadId) setThreadId(null)
    else if (group) openKind(group.category)
    else goHome()
  }
  /** Shows the new post where it landed, and reads the list behind it again. */
  const showPublished = (id: string) => {
    goHome()
    setThreadId(id)
    feed.reload()
  }

  const pane: 'kind' | 'guide' | 'chat' | 'forum' = kind
    ? 'kind'
    : group
      ? channel === 'guide' || channel === 'chat'
        ? channel
        : 'forum'
      : mode
  const onNews = feed.query.category === 'announcements'
  const roomSlug = chat.channel?.slug ?? 'general'
  const homeTitle =
    mode === 'chat' ? (m.channelNames[roomSlug] ?? roomSlug) : onNews ? m.announcements : m.feed
  const title = kind ? kinds[kind] : slug ? groupName(slug, items) : homeTitle
  const home: Place | null = mode === 'chat' ? null : onNews ? 'announcements' : 'feed'

  return {
    chat,
    feed,
    messages,
    people,
    slug,
    group,
    kind,
    channel,
    pane,
    title,
    place: kind ?? group?.category ?? home,
    /* false only on the feed itself, where back leaves the tab alone */
    nested: threadId !== null || kind !== null || slug !== null || home !== 'feed',
    canPost: pane === 'forum' && !threadId && !onNews,
    nameOf: (of: string) => groupName(of, items),
    threadId,
    setThreadId,
    sheet,
    setSheet,
    compose,
    setCompose,
    /** what a post written from here starts with */
    newPost: (): ComposeStart => ({
      topic: composeTopic(feed.query.category),
      component: slug ?? undefined,
    }),
    goHome,
    goBack,
    openKind,
    openGroup,
    openChannel,
    showPublished,
  }
}
export type Hub = ReturnType<typeof useHub>
