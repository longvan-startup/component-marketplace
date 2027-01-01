/** Sample community used while developing without an API. All changes are pure. */
import {
  type CommunityAttachment,
  type OwnReactions,
  type ReactionKind,
  withOwnReaction,
  withReaction,
} from '@marketplace/shared'

import { uuid } from '../uuid'
import { messagesOf } from './chat/chat-messages'
import { SEED_MESSAGES } from './seeds/chat'
import { SEED_REPLIES, SEED_THREADS } from './seeds/threads'
import {
  CATEGORY_TO_THREAD_TYPE,
  type ChatMessage,
  type ForumCategorySlug,
  type ForumReply,
  type PublicAuthor,
  type ThreadDetail,
} from './types'

/** Replies nest up to this level, then stay on it. */
export const MAX_REPLY_DEPTH = 4
const DEMO_AUTHOR_ID = '10000000-0000-4000-8000-000000000099'

export interface DemoState {
  threads: readonly ThreadDetail[]
  replies: readonly ForumReply[]
  messages: readonly ChatMessage[]
  reactions: OwnReactions
}

export const demoAuthor = (name: string): PublicAuthor => ({ id: DEMO_AUTHOR_ID, name })

export function initialDemoState(): DemoState {
  return {
    threads: SEED_THREADS,
    replies: SEED_REPLIES,
    messages: SEED_MESSAGES,
    reactions: {},
  }
}

function patchThread(
  state: DemoState,
  id: string,
  patch: (thread: ThreadDetail) => Partial<ThreadDetail>,
): DemoState {
  const threads = state.threads.map((item) => (item.id === id ? { ...item, ...patch(item) } : item))
  return { ...state, threads }
}

export function reactInDemo(state: DemoState, id: string, kind: ReactionKind | null): DemoState {
  const reactions = withOwnReaction(state.reactions, id, kind)
  return patchThread({ ...state, reactions }, id, (thread) =>
    withReaction(thread, state.reactions[id], kind),
  )
}

export function addDemoThread(
  state: DemoState,
  input: {
    title: string
    body: string
    categorySlug: ForumCategorySlug
    componentSlug: string | null
    tags: readonly string[]
    attachments?: CommunityAttachment[]
    author: PublicAuthor
  },
): { state: DemoState; thread: ThreadDetail } {
  const now = new Date().toISOString()
  const id = uuid()
  const body = input.body.trim()
  const thread: ThreadDetail = {
    id,
    slug: `thread-${id.slice(0, 8)}`,
    title: input.title.trim(),
    excerpt: body.slice(0, 180),
    body,
    categorySlug: input.categorySlug,
    threadType: CATEGORY_TO_THREAD_TYPE[input.categorySlug],
    author: input.author,
    componentSlug: input.componentSlug,
    tags: input.tags.map((tag) => tag.toLowerCase()).slice(0, 8),
    ideaStatus: input.categorySlug === 'ideas' ? 'planned' : null,
    isLocked: false,
    isPinned: false,
    replyCount: 0,
    attachments: input.attachments,
    upvoteCount: 0,
    lastActivityAt: now,
    createdAt: now,
    updatedAt: now,
  }
  return {
    thread,
    state: { ...state, threads: [thread, ...state.threads] },
  }
}

export function addDemoReply(
  state: DemoState,
  input: Pick<ForumReply, 'threadId' | 'body' | 'attachments'> & {
    parentReplyId: string | null
    author: PublicAuthor
  },
): DemoState {
  const now = new Date().toISOString()
  const parent = state.replies.find(
    (item) => item.id === input.parentReplyId && item.threadId === input.threadId,
  )
  const reply: ForumReply = {
    id: uuid(),
    threadId: input.threadId,
    parentReplyId: parent && !parent.isDeleted ? parent.id : null,
    author: input.author,
    body: input.body.trim(),
    attachments: input.attachments,
    depth: parent ? Math.min(MAX_REPLY_DEPTH, parent.depth + 1) : 0,
    createdAt: now,
    updatedAt: now,
    isDeleted: false,
  }
  return patchThread({ ...state, replies: [...state.replies, reply] }, input.threadId, (item) => ({
    replyCount: item.replyCount + 1,
    lastActivityAt: now,
  }))
}

/** Only questions have an accepted answer; picking it again clears it. */
export function toggleDemoAccepted(state: DemoState, id: string, replyId: string): DemoState {
  return patchThread(state, id, (thread) =>
    thread.threadType === 'question'
      ? { acceptedReplyId: thread.acceptedReplyId === replyId ? null : replyId }
      : {},
  )
}

export function addDemoMessage(
  state: DemoState,
  input: Pick<ChatMessage, 'channelId' | 'body' | 'linkedComponentSlug' | 'attachments'> & {
    author: PublicAuthor
  },
): DemoState {
  const last = messagesOf(state.messages, input.channelId).at(-1)
  const message: ChatMessage = {
    id: uuid(),
    channelId: input.channelId,
    seq: String(BigInt(last?.seq ?? '0') + BigInt(1)),
    author: input.author,
    body: input.body.trim().slice(0, 2000),
    linkedComponentSlug: input.linkedComponentSlug,
    attachments: input.attachments,
    createdAt: new Date().toISOString(),
    isDeleted: false,
  }
  return { ...state, messages: [...state.messages, message] }
}
