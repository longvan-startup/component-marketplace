import type {
  ForumCategorySlug,
  MobileAuthor,
  MobileChatChannel,
  MobileChatMessage,
  MobileReply,
  MobileThread,
} from './community-fixtures'

export function toggleThreadUpvote(
  threads: readonly MobileThread[],
  threadId: string,
): MobileThread[] {
  return threads.map((thread) => {
    if (thread.id !== threadId) return thread
    const nextUpvoted = !thread.viewerUpvoted
    return {
      ...thread,
      viewerUpvoted: nextUpvoted,
      upvoteCount: Math.max(0, thread.upvoteCount + (nextUpvoted ? 1 : -1)),
    }
  })
}

export function appendThreadReply(
  threads: readonly MobileThread[],
  threadId: string,
  body: string,
  author: MobileAuthor,
  nowIso = new Date().toISOString(),
): MobileThread[] {
  const trimmed = body.trim()
  if (trimmed.length < 6) return [...threads]

  const reply: MobileReply = {
    id: `reply-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    threadId,
    author,
    body: trimmed,
    createdAt: nowIso,
  }

  return threads.map((thread) =>
    thread.id === threadId ? { ...thread, replies: [...thread.replies, reply] } : thread,
  )
}

export interface CreateThreadInput {
  title: string
  body: string
  categorySlug: ForumCategorySlug
  componentSlug: string | null
  author: MobileAuthor
}

export function prependThread(
  threads: readonly MobileThread[],
  input: CreateThreadInput,
  nowIso = new Date().toISOString(),
): MobileThread[] {
  const title = input.title.trim()
  const body = input.body.trim()
  if (title.length < 6 || body.length < 6) return [...threads]

  const nextThread: MobileThread = {
    id: `thread-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    title,
    excerpt: body.length > 110 ? `${body.slice(0, 107)}...` : body,
    body,
    categorySlug: input.categorySlug,
    author: input.author,
    componentSlug: input.componentSlug,
    tags: [input.categorySlug],
    ideaStatus: input.categorySlug === 'ideas' ? 'planned' : null,
    isSolved: false,
    isPinned: false,
    upvoteCount: 1,
    viewerUpvoted: true,
    createdAt: nowIso,
    replies: [],
  }

  return [nextThread, ...threads]
}

export function appendChatMessage(
  messages: readonly MobileChatMessage[],
  channelId: string,
  body: string,
  author: MobileAuthor,
  nowIso = new Date().toISOString(),
): MobileChatMessage[] {
  const trimmed = body.trim()
  if (trimmed.length === 0) return [...messages]

  const next: MobileChatMessage = {
    id: `msg-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    channelId,
    author,
    body: trimmed,
    createdAt: nowIso,
  }
  return [...messages, next]
}

export function clearChannelUnread(
  channels: readonly MobileChatChannel[],
  channelId: string,
): MobileChatChannel[] {
  return channels.map((ch) => (ch.id === channelId ? { ...ch, unreadCount: 0 } : ch))
}

export function filterThreadsByCategory(
  threads: readonly MobileThread[],
  category: ForumCategorySlug | 'all',
): MobileThread[] {
  const filtered = category === 'all' ? threads : threads.filter((t) => t.categorySlug === category)
  return [...filtered].sort((a, b) => Number(b.isPinned) - Number(a.isPinned))
}
