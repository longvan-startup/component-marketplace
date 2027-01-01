/** State of the post being written: what is missing, sending it, and keeping it as a draft. */
import { useState } from 'react'

import { addDemoThread, demoAuthor } from '../../../data/community/demo-state'
import { communityProblem, type Problem } from '../../../data/community/forum/community-problem'
import { createThread } from '../../../data/community/forum/forum-api'
import { FORUM_LIMITS, type ForumCategorySlug } from '../../../data/community/types'
import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { usePictures } from '../media/use-pictures'
import { useCommunity } from '../state/community-context'

const MIN_TITLE = 8
const MIN_BODY = 20

export const COMPOSE_TOPICS = ['help', 'showcase', 'ideas', 'feedback'] as const
export type ComposeTopic = (typeof COMPOSE_TOPICS)[number]
export function composeTopic(value: ForumCategorySlug | 'all'): ComposeTopic | undefined {
  return COMPOSE_TOPICS.find((topic) => topic === value)
}

/** What the post starts with, e.g. the group it is written from. */
export interface ComposeStart {
  topic?: ComposeTopic
  component?: string
  body?: string
}

interface Post {
  topic: ComposeTopic
  component: string
  title: string
  body: string
  tags: readonly string[]
}

/** Closing by accident or leaving to sign in must not lose the text. It lasts until the app closes. */
let draft: Post | null = null

export function useCompose(start: ComposeStart, onPublished: (id: string) => void) {
  const { live, api, demo, changeDemo } = useCommunity()
  const { locale } = useLocale()
  const [post, setPost] = useState<Post>(
    () =>
      (start.body ? null : draft) ?? {
        topic: start.topic ?? 'help',
        component: start.component ?? '',
        title: '',
        body: start.body ?? '',
        tags: [],
      },
  )
  const [sending, setSending] = useState(false)
  const [problem, setProblem] = useState<Problem | null>(null)
  const pictures = usePictures()

  const change = (patch: Partial<Post>) => {
    const next = { ...post, ...patch }
    setPost(next)
    draft = next.title.trim() || next.body.trim() ? next : null
  }
  const titleMissing = Math.max(0, MIN_TITLE - post.title.trim().length)
  const bodyMissing =
    pictures.pictures.length > 0 ? 0 : Math.max(0, MIN_BODY - post.body.trim().length)

  const publish = async () => {
    if (sending || pictures.sending || titleMissing > 0 || bodyMissing > 0) return
    const input = {
      title: post.title.trim(),
      body: post.body.trim(),
      categorySlug: post.topic,
      componentSlug: post.component || null,
      tags: [...post.tags],
    }
    setProblem(null)
    if (!live) {
      const author = demoAuthor(communityCopy[locale].guestAuthor)
      const added = addDemoThread(demo, { ...input, attachments: pictures.attachments, author })
      changeDemo(() => added.state)
      draft = null
      return onPublished(added.thread.id)
    }
    setSending(true)
    try {
      const created = await createThread(
        { ...input, attachmentIds: pictures.attachments.map(({ id }) => id) },
        api,
      )
      draft = null
      onPublished(created.id)
    } catch (error) {
      setProblem(communityProblem(error))
      setSending(false)
    }
  }

  /** Takes one tag or several with commas between them. */
  const addTags = (raw: string) => {
    const typed = raw
      .split(',')
      .map((tag) => tag.trim().replace(/^#/, '').slice(0, FORUM_LIMITS.maxTagLength))
      .filter(Boolean)
    if (typed.length === 0) return
    const tags = [...new Set([...post.tags, ...typed])].slice(0, FORUM_LIMITS.maxThreadTags)
    change({ tags })
  }
  return {
    ...post,
    change,
    addTags,
    titleMissing,
    bodyMissing,
    sending,
    pictures,
    problem,
    publish,
  }
}
