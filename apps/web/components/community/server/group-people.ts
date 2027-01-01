import { useMemo, useRef } from 'react'
import type {
  ChatMessage,
  PublicAuthor,
  ThreadSummary,
} from '../../../features/community/community-types'

const RANK = { core: 0, pro: 1 } as const

/** Adds whoever wrote in this group. The API has no list of members, so these are the
 *  people it does show: authors of the group's posts and chat messages. */
export function addPeople(
  known: Map<string, PublicAuthor>,
  slug: string,
  messages: readonly Pick<ChatMessage, 'author' | 'linkedComponentSlug'>[],
  threads: readonly Pick<ThreadSummary, 'author' | 'componentSlug'>[],
): PublicAuthor[] {
  const authors = [
    ...threads.filter((thread) => thread.componentSlug === slug),
    ...messages.filter((message) => message.linkedComponentSlug === slug),
  ].flatMap((entry) => entry.author ?? [])
  for (const author of authors) known.set(author.id, author)
  return [...known.values()].sort(
    (a, b) => (a.badge ? RANK[a.badge] : 2) - (b.badge ? RANK[b.badge] : 2),
  )
}

/** Keeps everyone seen while the group is open: each channel loads only its own writers. */
export function useGroupPeople(
  slug: string,
  messages: readonly ChatMessage[],
  threads: readonly ThreadSummary[],
): PublicAuthor[] {
  const seen = useRef({ slug, people: new Map<string, PublicAuthor>() })
  return useMemo(() => {
    if (seen.current.slug !== slug) seen.current = { slug, people: new Map() }
    return addPeople(seen.current.people, slug, messages, threads)
  }, [slug, messages, threads])
}
