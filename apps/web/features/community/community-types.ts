/**
 * Community Forum & Live Chat client types aligned with RFC-01
 * (`docs/rfcs/community-chat-shared-contracts.md`). Kept isolated inside
 * `apps/web` until `@marketplace/shared` publishes the agreed Zod contracts.
 */

export type ForumCategorySlug = 'help' | 'showcase' | 'ideas' | 'feedback' | 'announcements'

export type ForumThreadType = 'question' | 'showcase' | 'idea' | 'feedback' | 'announcement'

export type ForumIdeaStatus = 'planned' | 'in_progress' | 'released' | 'rejected'

export type ForumSort = 'active' | 'newest' | 'top'

export interface PublicAuthor {
  id: string
  name: string
  image?: string | null
  badge?: 'core' | 'pro'
}

export interface ForumCategory {
  slug: ForumCategorySlug
  defaultThreadType: ForumThreadType
  modOnly?: boolean
}

export interface ThreadSummary {
  id: string
  slug: string
  title: string
  excerpt: string
  categorySlug: ForumCategorySlug
  threadType: ForumThreadType
  author: PublicAuthor | null
  componentSlug: string | null
  tags: string[]
  ideaStatus: ForumIdeaStatus | null
  releasedComponentSlug?: string | null
  acceptedReplyId?: string | null
  isLocked: boolean
  isPinned: boolean
  replyCount: number
  upvoteCount: number
  lastActivityAt: string
  createdAt: string
  updatedAt: string
}

export interface ThreadDetail extends ThreadSummary {
  body: string
}

export interface ForumReply {
  id: string
  threadId: string
  parentReplyId: string | null
  author: PublicAuthor | null
  body: string
  depth: number
  createdAt: string
  updatedAt: string
  isDeleted: boolean
}

export interface ChatChannel {
  id: string
  slug: 'general' | 'frontend-help' | 'showcase' | 'feedback'
  displayName: string
  description: string
  sortOrder: number
  isActive: boolean
  onlineCount: number
  unreadCount?: number
}

export interface ChatMessage {
  id: string
  channelId: string
  seq: string
  author: PublicAuthor | null
  body: string
  linkedThreadId?: string
  linkedComponentSlug?: string
  createdAt: string
  isDeleted: boolean
}

export const CATEGORY_TO_THREAD_TYPE: Record<ForumCategorySlug, ForumThreadType> = {
  help: 'question',
  showcase: 'showcase',
  ideas: 'idea',
  feedback: 'feedback',
  announcements: 'announcement',
}

export const FORUM_CATEGORIES: readonly ForumCategory[] = [
  { slug: 'help', defaultThreadType: 'question' },
  { slug: 'showcase', defaultThreadType: 'showcase' },
  { slug: 'ideas', defaultThreadType: 'idea' },
  { slug: 'feedback', defaultThreadType: 'feedback' },
  { slug: 'announcements', defaultThreadType: 'announcement', modOnly: true },
]
