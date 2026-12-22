/**
 * Pure query, mutation, and persistence helpers for Luva UI Community (Forum &
 * Live Chat) mock mode. Keeps RFC-01 invariants (category->threadType mapping,
 * reply depth cap <= 4, seq ordering) testable with zero React dependency.
 */
import { SEED_MESSAGES } from '../../mocks/community-chat'
import { SEED_REPLIES, SEED_THREADS } from '../../mocks/community-forum'
import {
  CATEGORY_TO_THREAD_TYPE,
  type ChatMessage,
  type ForumCategorySlug,
  type ForumReply,
  type ForumSort,
  type PublicAuthor,
  type ThreadDetail,
} from './community-types'

export { appendChatMessage, listChatChannels, messagesForChannel } from './community-chat-store'

export const MAX_REPLY_DEPTH = 4
const STORAGE_KEY = 'luva-community-mock-v1'
export interface CommunityState {
  threads: ThreadDetail[]
  replies: ForumReply[]
  messages: ChatMessage[]
  upvotedIds: string[]
}
export interface ThreadQuery {
  category?: ForumCategorySlug | 'all'
  componentSlug?: string
  q?: string
  sort?: ForumSort
}
export function createInitialCommunityState(): CommunityState {
  return {
    threads: SEED_THREADS.map((t) => ({ ...t, tags: [...t.tags] })),
    replies: SEED_REPLIES.map((r) => ({ ...r })),
    messages: SEED_MESSAGES.map((m) => ({ ...m })),
    upvotedIds: [],
  }
}
export function loadCommunityState(): CommunityState {
  if (typeof window === 'undefined') return createInitialCommunityState()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return createInitialCommunityState()
    const parsed = JSON.parse(raw) as Partial<CommunityState>
    if (!Array.isArray(parsed.threads) || !Array.isArray(parsed.replies)) {
      return createInitialCommunityState()
    }
    const replies = parsed.replies
    return {
      threads: parsed.threads.map((t) => ({
        ...t,
        replyCount: replies.filter((r) => r.threadId === t.id && !r.isDeleted).length,
      })),
      replies,
      messages: Array.isArray(parsed.messages) ? parsed.messages : [...SEED_MESSAGES],
      upvotedIds: Array.isArray(parsed.upvotedIds) ? parsed.upvotedIds : [],
    }
  } catch {
    return createInitialCommunityState()
  }
}

export function saveCommunityState(state: CommunityState): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {}
}

export function filterThreads(
  threads: readonly ThreadDetail[],
  query: ThreadQuery,
): ThreadDetail[] {
  const q = query.q?.trim().toLowerCase() ?? ''
  const filtered = threads.filter((thread) => {
    if (query.category && query.category !== 'all' && thread.categorySlug !== query.category) {
      return false
    }
    if (query.componentSlug && thread.componentSlug !== query.componentSlug) return false
    if (q) {
      const hay =
        `${thread.title} ${thread.excerpt} ${thread.tags.join(' ')} ${thread.componentSlug ?? ''}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })

  const sort = query.sort ?? 'active'
  return [...filtered].sort((a, b) => {
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1
    if (sort === 'top') return b.upvoteCount - a.upvoteCount
    if (sort === 'newest') return Date.parse(b.createdAt) - Date.parse(a.createdAt)
    return Date.parse(b.lastActivityAt) - Date.parse(a.lastActivityAt)
  })
}

export function toggleThreadUpvote(state: CommunityState, threadId: string): CommunityState {
  const already = state.upvotedIds.includes(threadId)
  const upvotedIds = already
    ? state.upvotedIds.filter((id) => id !== threadId)
    : [...state.upvotedIds, threadId]
  const threads = state.threads.map((t) =>
    t.id === threadId ? { ...t, upvoteCount: Math.max(0, t.upvoteCount + (already ? -1 : 1)) } : t,
  )
  return { ...state, threads, upvotedIds }
}

export function addThread(
  state: CommunityState,
  input: {
    title: string
    body: string
    categorySlug: ForumCategorySlug
    componentSlug?: string | null
    tags?: string[]
    author: PublicAuthor
  },
): { state: CommunityState; thread: ThreadDetail } {
  const now = new Date().toISOString()
  const cleanTitle = input.title.trim()
  const cleanBody = input.body.trim()
  const slug = cleanTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48)
  const thread: ThreadDetail = {
    id: crypto.randomUUID(),
    slug: slug || `thread-${Date.now()}`,
    title: cleanTitle,
    excerpt: cleanBody.slice(0, 180),
    body: cleanBody,
    categorySlug: input.categorySlug,
    threadType: CATEGORY_TO_THREAD_TYPE[input.categorySlug],
    author: input.author,
    componentSlug: input.componentSlug || null,
    tags: (input.tags ?? [])
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean)
      .slice(0, 8),
    ideaStatus: input.categorySlug === 'ideas' ? 'planned' : null,
    isLocked: false,
    isPinned: false,
    replyCount: 0,
    upvoteCount: 1,
    lastActivityAt: now,
    createdAt: now,
    updatedAt: now,
  }
  return {
    thread,
    state: {
      ...state,
      threads: [thread, ...state.threads],
      upvotedIds: [...state.upvotedIds, thread.id],
    },
  }
}

export function addReply(
  state: CommunityState,
  input: { threadId: string; parentReplyId?: string | null; body: string; author: PublicAuthor },
): { state: CommunityState; reply: ForumReply } {
  const parent = input.parentReplyId
    ? state.replies.find((r) => r.id === input.parentReplyId && r.threadId === input.threadId)
    : null
  const depth = parent ? Math.min(MAX_REPLY_DEPTH, parent.depth + 1) : 0
  const now = new Date().toISOString()
  const reply: ForumReply = {
    id: crypto.randomUUID(),
    threadId: input.threadId,
    parentReplyId: parent && !parent.isDeleted ? parent.id : null,
    author: input.author,
    body: input.body.trim(),
    depth,
    createdAt: now,
    updatedAt: now,
    isDeleted: false,
  }
  const threads = state.threads.map((t) =>
    t.id === input.threadId ? { ...t, replyCount: t.replyCount + 1, lastActivityAt: now } : t,
  )
  return { reply, state: { ...state, threads, replies: [...state.replies, reply] } }
}

export function setAcceptedReply(
  state: CommunityState,
  threadId: string,
  replyId: string | null,
): CommunityState {
  const threads = state.threads.map((t) => {
    if (t.id !== threadId || t.threadType !== 'question') return t
    return { ...t, acceptedReplyId: t.acceptedReplyId === replyId ? null : replyId }
  })
  return { ...state, threads }
}
