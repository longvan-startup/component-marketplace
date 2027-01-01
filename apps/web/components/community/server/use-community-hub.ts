'use client'

/** State and navigation of the Community Hub. */
import type { CatalogCategory } from '@marketplace/shared'
import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ApiMode, CatalogItem } from '../../../features/catalog/catalog-source'
import type {
  ChatChannel,
  ChatMessage,
  ForumCategorySlug,
  ThreadSummary,
} from '../../../features/community/community-types'
import { useChatWorkspace } from '../../../features/community/use-chat-workspace'
import { useForumFeed } from '../../../features/community/use-forum-feed'
import { useJoinedComponents } from '../../../features/community/use-joined-components'
import { useMessages } from '../../../i18n/client'
import type { ComposeStart } from '../compose/topics'
import type { SidebarPlace } from '../nav/community-sidebar'
import type { ComponentChannelKey } from './channels'
import { useGroupPeople } from './group-people'

export interface CommunityHubProps {
  sourceMode?: ApiMode
  catalogItems: readonly CatalogItem[]
  initialView?: 'chat' | 'forum'
  initialChannels?: readonly ChatChannel[]
  initialMessages?: readonly ChatMessage[]
  initialChannelSlug?: string
  initialThreads?: readonly ThreadSummary[]
  initialTotal?: number
  initialCategory?: ForumCategorySlug | 'all'
  initialComponent?: string
  initialQuery?: string
  /** Opens the page with the post popup over it. */
  initialCompose?: ComposeStart
}

export function useCommunityHub(props: CommunityHubProps) {
  const sourceMode = props.sourceMode ?? 'mock'
  const messages = useMessages()
  const m = messages.community
  const { joinedSlugs, isJoined, toggleJoin } = useJoinedComponents()
  const initialComp = props.initialComponent?.trim() || null
  const [serverSlug, setServerSlug] = useState<string | null>(initialComp)
  const [openKind, setOpenKind] = useState<CatalogCategory | null>(null)
  const [compChannel, setCompChannel] = useState<ComponentChannelKey>('guide')
  const [mode, setMode] = useState<'chat' | 'forum'>(props.initialView ?? 'forum')
  const activeComponent = serverSlug
    ? (props.catalogItems.find((item) => item.slug === serverSlug) ?? null)
    : null
  const chatOpen = !openKind && (activeComponent ? compChannel === 'chat' : mode === 'chat')
  const chat = useChatWorkspace({
    sourceMode,
    open: chatOpen,
    initialChannels: props.initialChannels,
    initialMessages: props.initialMessages,
    initialChannelSlug: props.initialChannelSlug,
    guestAuthorName: m.guestAuthor,
  })
  const feed = useForumFeed({
    sourceMode,
    initialThreads: props.initialThreads,
    initialTotal: props.initialTotal,
    initialCategory: props.initialCategory ?? 'all',
    initialComponent: props.initialComponent ?? '',
    initialQuery: props.initialQuery ?? '',
  })

  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [membersOpen, setMembersOpen] = useState(false)
  const [compose, setCompose] = useState<ComposeStart | null>(props.initialCompose ?? null)
  const closeCompose = useCallback(() => setCompose(null), [])

  useEffect(() => {
    if (!drawerOpen && !membersOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setDrawerOpen(false)
      setMembersOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [drawerOpen, membersOpen])

  const people = useGroupPeople(serverSlug ?? '', chat.messages, feed.visible)
  const channelSlug = chat.activeChannel?.slug ?? 'general'

  const visibleMessages = useMemo(
    () =>
      activeComponent
        ? chat.messages.filter((msg) => msg.linkedComponentSlug === activeComponent.slug)
        : chat.messages,
    [activeComponent, chat.messages],
  )

  const selectComponent = (slug: string) => {
    setOpenKind(null)
    setServerSlug(slug)
    setCompChannel('guide')
    feed.setComponentSlug(slug)
    feed.setCategory('all')
    setSelectedThreadId(null)
    setDrawerOpen(false)
  }
  const selectKind = (kind: CatalogCategory) => {
    setOpenKind(kind)
    setSelectedThreadId(null)
    setDrawerOpen(false)
  }
  const selectComponentChannel = (channel: ComponentChannelKey) => {
    setOpenKind(null)
    setCompChannel(channel)
    setSelectedThreadId(null)
    if (channel === 'help' || channel === 'showcase' || channel === 'ideas') {
      feed.setCategory(channel)
      setMode('forum')
    } else if (channel === 'chat') setMode('chat')
    setDrawerOpen(false)
  }
  const selectHome = (category: ForumCategorySlug | 'all' = 'all') => {
    setOpenKind(null)
    setServerSlug(null)
    feed.setComponentSlug('')
    feed.setCategory(category)
    setMode('forum')
    setSelectedThreadId(null)
    setDrawerOpen(false)
  }

  /** Shows the new post where it landed, and reads the list behind it again. */
  const showPublished = (thread: ThreadSummary) => {
    setCompose(null)
    selectHome()
    setSelectedThreadId(thread.id)
    if (sourceMode === 'live') void feed.reload()
  }

  const isFeed = activeComponent ? compChannel !== 'guide' && !chatOpen : mode === 'forum'
  const pane = openKind ? 'kind' : chatOpen ? 'chat' : isFeed ? 'feed' : 'guide'
  const onAnnouncements = feed.category === 'announcements'
  const homeTitle = chatOpen
    ? (m.hub.channelNames[channelSlug] ?? channelSlug)
    : onAnnouncements
      ? m.hub.announcements
      : m.hub.feed
  const homePlace = chatOpen ? null : onAnnouncements ? 'announcements' : 'feed'
  const place: SidebarPlace = openKind ?? activeComponent?.category ?? homePlace
  const title = openKind
    ? m.hub.groupsOf(messages.catalog.categories[openKind])
    : (activeComponent?.name ?? homeTitle)

  return {
    sourceMode,
    m,
    chat,
    feed,
    joinedSlugs,
    isJoined,
    toggleJoin,
    activeComponent,
    compChannel,
    visibleMessages,
    people,
    pane,
    place,
    openKind,
    title,
    selectedThreadId,
    setSelectedThreadId,
    drawerOpen,
    setDrawerOpen,
    membersOpen,
    setMembersOpen,
    selectHome,
    selectComponent,
    selectKind,
    compose,
    setCompose,
    closeCompose,
    showPublished,
    selectComponentChannel,
  }
}
