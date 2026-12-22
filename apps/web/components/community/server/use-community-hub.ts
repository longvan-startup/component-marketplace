'use client'

/** State & navigation controller for the Reddit-meets-Discord Community Hub. */
import { useEffect, useMemo, useState } from 'react'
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
import type { HubView } from '../hub/community-sidebar'
import type { ComponentChannelKey } from './component-channels'

export interface CommunityHubProps {
  sourceMode?: ApiMode
  catalogItems: readonly CatalogItem[]
  initialView?: 'chat' | 'forum'
  initialChannels?: readonly ChatChannel[]
  initialMessages?: readonly ChatMessage[]
  initialChannelSlug?: string
  initialThreads?: readonly ThreadSummary[]
  initialCategory?: ForumCategorySlug | 'all'
  initialComponent?: string
  initialQuery?: string
}

export function useCommunityHub(props: CommunityHubProps) {
  const sourceMode = props.sourceMode ?? 'mock'
  const m = useMessages().community
  const chatM = useMessages().communityChat
  const { joinedSlugs, isJoined, toggleJoin } = useJoinedComponents()
  const chat = useChatWorkspace({
    sourceMode,
    initialChannels: props.initialChannels,
    initialMessages: props.initialMessages,
    initialChannelSlug: props.initialChannelSlug,
    guestAuthorName: m.guestAuthor,
  })
  const feed = useForumFeed({
    sourceMode,
    initialThreads: props.initialThreads,
    initialCategory: props.initialCategory ?? 'all',
    initialComponent: props.initialComponent ?? '',
    initialQuery: props.initialQuery ?? '',
  })

  const initialComp = props.initialComponent?.trim() || null
  const [serverSlug, setServerSlug] = useState<string | null>(initialComp)
  const [exploreOpen, setExploreOpen] = useState(false)
  const [compChannel, setCompChannel] = useState<ComponentChannelKey>('guide')
  const [mode, setMode] = useState<'chat' | 'forum'>(props.initialView ?? 'forum')
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [desktopInfoOpen, setDesktopInfoOpen] = useState(true)
  const [mobileInfoOpen, setMobileInfoOpen] = useState(false)

  useEffect(() => {
    if (!drawerOpen && !mobileInfoOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setDrawerOpen(false)
      setMobileInfoOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [drawerOpen, mobileInfoOpen])

  const activeComponent = serverSlug
    ? (props.catalogItems.find((item) => item.slug === serverSlug) ?? null)
    : null
  const activeChannel = chat.activeChannel
  const activeSlug = activeChannel?.slug ?? 'general'
  const view: HubView =
    mode === 'chat'
      ? { kind: 'chat', channelId: activeChannel?.id ?? '' }
      : { kind: 'forum', category: feed.category }

  const visibleMessages = useMemo(
    () =>
      activeComponent
        ? chat.messages.filter((msg) => msg.linkedComponentSlug === activeComponent.slug)
        : chat.messages,
    [activeComponent, chat.messages],
  )

  const selectHome = () => {
    setExploreOpen(false)
    setServerSlug(null)
    feed.setComponentSlug('')
    setSelectedThreadId(null)
    setMode('forum')
  }
  const selectComponent = (slug: string) => {
    setExploreOpen(false)
    setServerSlug(slug)
    setCompChannel('guide')
    feed.setComponentSlug(slug)
    feed.setCategory('all')
    setSelectedThreadId(null)
  }
  const openExplore = () => {
    setExploreOpen(true)
    setSelectedThreadId(null)
    setDrawerOpen(false)
  }
  const selectComponentChannel = (channel: ComponentChannelKey) => {
    setExploreOpen(false)
    setCompChannel(channel)
    setSelectedThreadId(null)
    if (channel === 'help' || channel === 'showcase' || channel === 'ideas') {
      feed.setCategory(channel)
      setMode('forum')
    } else if (channel === 'chat') setMode('chat')
    setDrawerOpen(false)
  }
  const selectHomeChat = (channelId: string) => {
    setExploreOpen(false)
    chat.selectChannel(channelId)
    setMode('chat')
    setSelectedThreadId(null)
    setDrawerOpen(false)
  }
  const selectHomeForum = (category: ForumCategorySlug | 'all') => {
    setExploreOpen(false)
    feed.setCategory(category)
    setMode('forum')
    setSelectedThreadId(null)
    setDrawerOpen(false)
  }

  const stageKind: 'chat' | 'forum' = exploreOpen
    ? 'forum'
    : activeComponent
      ? compChannel === 'guide' || compChannel === 'chat'
        ? 'chat'
        : 'forum'
      : mode
  const topTitle = exploreOpen
    ? m.hub.exploreTitle
    : activeComponent
      ? m.hub.compChannels[compChannel]
      : mode === 'chat'
        ? (m.hub.channelNames[activeSlug] ?? activeSlug)
        : feed.category === 'announcements'
          ? m.hub.announcementsChannel
          : m.hub.forumChannel
  const topDescription = exploreOpen
    ? m.hub.exploreSubtitle
    : activeComponent
      ? m.hub.compChannelDesc[compChannel](activeComponent.name)
      : mode === 'chat'
        ? (chatM.channelDescriptions[activeSlug] ?? chatM.subtitle)
        : m.hub.forumDescriptions[feed.category]
  const newThreadHref = activeComponent
    ? `/community/new?component=${encodeURIComponent(activeComponent.slug)}`
    : feed.componentSlug
      ? `/community/new?component=${encodeURIComponent(feed.componentSlug)}`
      : '/community/new'

  return {
    sourceMode,
    m,
    chat,
    feed,
    joinedSlugs,
    isJoined,
    toggleJoin,
    serverSlug,
    exploreOpen,
    activeComponent,
    compChannel,
    mode,
    view,
    visibleMessages,
    stageKind,
    topTitle,
    topDescription,
    newThreadHref,
    selectedThreadId,
    setSelectedThreadId,
    drawerOpen,
    setDrawerOpen,
    desktopInfoOpen,
    setDesktopInfoOpen,
    mobileInfoOpen,
    setMobileInfoOpen,
    selectHome,
    selectComponent,
    openExplore,
    selectComponentChannel,
    selectHomeChat,
    selectHomeForum,
  }
}
