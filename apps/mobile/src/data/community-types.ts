import type { ForumCategorySlug, ForumIdeaStatus } from '@marketplace/shared'

export type { ForumCategorySlug }
export type IdeaStatus = ForumIdeaStatus | null

export interface MobileAuthor {
  id: string
  name: string
  badge?: 'core' | 'pro'
}

export interface MobileReply {
  id: string
  threadId: string
  author: MobileAuthor
  body: string
  createdAt: string
  isAccepted?: boolean
}

export interface MobileThread {
  id: string
  title: string
  excerpt: string
  body: string
  categorySlug: ForumCategorySlug
  author: MobileAuthor
  componentSlug: string | null
  tags: string[]
  ideaStatus: IdeaStatus
  isSolved: boolean
  isPinned: boolean
  upvoteCount: number
  viewerUpvoted: boolean
  createdAt: string
  replies: MobileReply[]
}

export interface MobileChatChannel {
  id: string
  slug: string
  displayName: string
  description: string
  unreadCount: number
  onlineCount?: number
}

export interface MobileChatMessage {
  id: string
  channelId: string
  seq?: string
  author: MobileAuthor
  body: string
  linkedComponentSlug?: string
  createdAt: string
  isDeleted?: boolean
}
