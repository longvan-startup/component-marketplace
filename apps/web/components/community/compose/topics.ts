/** What a post can be about. Plain module, so pages on the server can use it too. */
import type { ForumCategorySlug } from '../../../features/community/community-types'

export type ComposeTopic = Exclude<ForumCategorySlug, 'announcements'>
export const COMPOSE_TOPICS: readonly ComposeTopic[] = ['help', 'showcase', 'ideas', 'feedback']

/** What the post starts with, e.g. the group it is written from. */
export interface ComposeStart {
  topic?: ComposeTopic
  componentSlug?: string
  body?: string
}

export function composeTopic(value: string | undefined): ComposeTopic | undefined {
  return COMPOSE_TOPICS.find((topic) => topic === value)
}
