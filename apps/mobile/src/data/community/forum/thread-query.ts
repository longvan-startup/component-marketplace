/** Filter and order of the sample threads, same rules as the API. */
import type { ForumCategorySlug, ForumSort, ThreadDetail } from '../types'

export interface ThreadQuery {
  category: ForumCategorySlug | 'all'
  componentSlug: string
  q: string
  sort: ForumSort
}

export function filterThreads(
  threads: readonly ThreadDetail[],
  { category, componentSlug, q, sort }: ThreadQuery,
): ThreadDetail[] {
  const needle = q.trim().toLowerCase()
  return threads
    .filter((thread) => {
      if (category !== 'all' && thread.categorySlug !== category) return false
      if (componentSlug && thread.componentSlug !== componentSlug) return false
      const text = [thread.title, thread.excerpt, ...thread.tags, thread.componentSlug ?? '']
      return text.join(' ').toLowerCase().includes(needle)
    })
    .sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1
      if (sort === 'top') return b.upvoteCount - a.upvoteCount
      if (sort === 'newest') return Date.parse(b.createdAt) - Date.parse(a.createdAt)
      return Date.parse(b.lastActivityAt) - Date.parse(a.lastActivityAt)
    })
}
