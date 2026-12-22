/**
 * Community Forum & Live Chat types re-exported directly from `@marketplace/shared`
 * (RFC-01, PR #433). Zero hand-redeclared DTOs inside `apps/web`.
 */
import {
  CATEGORY_TO_THREAD_TYPE,
  type ChatChannel,
  type ChatChannelSlug,
  type ChatMessage,
  FORUM_LIMITS,
  type ForumCategory,
  type ForumCategorySlug,
  type ForumIdeaStatus,
  type ForumReply,
  type ForumSort,
  type ForumThreadType,
  type PublicAuthor,
  type ThreadDetail,
  type ThreadSummary,
} from '@marketplace/shared'

export {
  CATEGORY_TO_THREAD_TYPE,
  type ChatChannel,
  type ChatChannelSlug,
  type ChatMessage,
  FORUM_LIMITS,
  type ForumCategory,
  type ForumCategorySlug,
  type ForumIdeaStatus,
  type ForumReply,
  type ForumSort,
  type ForumThreadType,
  type PublicAuthor,
  type ThreadDetail,
  type ThreadSummary,
}

export const FORUM_CATEGORIES: readonly ForumCategory[] = [
  { slug: 'help', defaultThreadType: 'question' },
  { slug: 'showcase', defaultThreadType: 'showcase' },
  { slug: 'ideas', defaultThreadType: 'idea' },
  { slug: 'feedback', defaultThreadType: 'feedback' },
  { slug: 'announcements', defaultThreadType: 'announcement', modOnly: true },
]
